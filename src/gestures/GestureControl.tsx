import {useEffect,useRef,useState} from 'react';
import {GestureMapper,describeHand} from './gesture-mapping';
import {drawHands} from './draw-hands';
import {CameraFrame} from './CameraFrame';
import type {SceneCue} from '../effects/types';
import type {HandLandmarkerResult} from '@mediapipe/tasks-vision';
export function GestureControl({onRotate,onCue,onActive,onFreeze,enableRequest,sensitive}:{onRotate:(r:number)=>void;onCue:(c:SceneCue)=>void;onActive:(active:boolean)=>void;onFreeze:(frozen:boolean)=>void;enableRequest:number;sensitive:boolean}){
 const [gain,setGain]=useState(1);
 const [panel,setPanel]=useState(false),[enabled,setEnabled]=useState(false),[status,setStatus]=useState('摄像头尚未开启');
 const actions=useRef({onRotate,onCue,onActive,onFreeze,gain,sensitive}),video=useRef<HTMLVideoElement>(null),overlay=useRef<HTMLCanvasElement>(null);actions.current={onRotate,onCue,onActive,onFreeze,gain,sensitive};
 useEffect(()=>{if(enableRequest>0){setPanel(true);setEnabled(true);}},[enableRequest]);
 useEffect(()=>{
  if(!enabled)return;let cancelled=false,stream:MediaStream|undefined,worker:Worker|undefined,busy=false,ready=false,startup:ReturnType<typeof setTimeout>|undefined,raf=0,lastFrame=-1,lastRun=0,lastBurst=-10000,lastFlight=-10000,lastBoth=-10000;
  const mappers=new Map<string,GestureMapper>();
  const stop=()=>{actions.current.onFreeze(false);actions.current.onActive(false);cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());clearTimeout(startup);worker?.terminate();worker=undefined;const element=video.current;if(element&&element.srcObject===stream)element.srcObject=null;};
  (async()=>{try{
   setStatus('正在准备摄像头');stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'},audio:false});
   stream.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>{if(!cancelled){setStatus('摄像头已停止，请重新开启');setEnabled(false);}},{once:true}));
   if(cancelled){stop();return;}const element=video.current!;element.srcObject=stream;await element.play();
   const fail=()=>{if(cancelled)return;setStatus('识别暂时中断，请重新开启');setEnabled(false);stop();};
   const consume=(result:HandLandmarkerResult,time:number)=>{const frames=result.landmarks.map(p=>describeHand(p,element.videoWidth/element.videoHeight));
    if(frames.filter(f=>f?.mode==='open'&&f.palmFacing).length>=2)lastBoth=time;
    const frozen=time-lastBoth<300;actions.current.onFreeze(frozen);
    if(frozen){mappers.clear();drawHands(overlay.current,result.landmarks,new Set(),element.videoWidth,element.videoHeight);setStatus('双掌定住 · 收起一只手恢复');return;}
    const seen=new Set<string>();let description='未检测到手 · 慢速自转';const pointing=new Set<number>();let following=false;
     result.landmarks.forEach((points,i)=>{const key=result.handedness[i]?.[0]?.categoryName||String(i);seen.add(key);if(!mappers.has(key))mappers.set(key,new GestureMapper());const frame=describeHand(points,element.videoWidth/element.videoHeight);if(frame?.mode==='point')pointing.add(i);mappers.get(key)!.sensitive=actions.current.sensitive;const output=mappers.get(key)!.step(frame,time);if(output.rotation)following=true;if(output.rotation)actions.current.onRotate(-output.rotation*actions.current.gain);if(output.cue&&time-(output.cue==='fireworks'?lastBurst:lastFlight)>(output.cue==='fireworks'?180:1200)){if(output.cue==='fireworks')lastBurst=time;else lastFlight=time;actions.current.onCue({type:output.cue,direction:output.direction,origin:output.origin});description=output.cue==='fireworks'?'已识别：握拳后张开':'已识别：张掌移动';}else if(frame)description=frame.mode==='point'?'食指转圈控制旋转':frame.mode==='fist'?'握拳已准备 · 张掌放烟花':frame.mode==='open'?'张掌已识别':'手已检测到';});
     drawHands(overlay.current,result.landmarks,pointing,element.videoWidth,element.videoHeight);if(pointing.size)description=following?'转圈跟随中 · 松手后惯性旋转':'食指已锁定 · 请缓慢画圈';
     for(const [key,mapper] of mappers)if(!seen.has(key))mapper.step(null,time);
     setStatus(previous=>previous===description?previous:description);

   };
   worker=new Worker('/tracking/hand-worker.js');
   worker.onmessage=({data})=>{
    if(cancelled)return;
    if(data.type==='ready'){
     clearTimeout(startup);ready=true;
     if(overlay.current)overlay.current.dataset.inferenceThread='worker';
     setStatus('可以伸手了');actions.current.onActive(true);setPanel(false);
    }else if(data.type==='result'){busy=false;consume(data.result,data.time);}
    else if(data.type==='error')fail();
   };
   worker.onerror=fail;
   startup=setTimeout(fail,30000);
   worker.postMessage({type:'init'});
   const run=(time:number)=>{
    if(cancelled)return;raf=requestAnimationFrame(run);
    if(!ready||busy||!worker||element.readyState<2||element.currentTime===lastFrame||time-lastRun<33)return;
    busy=true;lastRun=time;lastFrame=element.currentTime;
    // Only one frame can be in flight: slow inference never builds a stale queue.
    void createImageBitmap(element).then(bitmap=>{
     if(cancelled||!worker){bitmap.close();return;}
     worker.postMessage({type:'frame',bitmap,time},[bitmap]);
    }).catch(()=>{busy=false;fail();});
   };raf=requestAnimationFrame(run);
  }catch(error){if(!cancelled){setStatus(error instanceof DOMException&&error.name==='NotAllowedError'?'摄像头未获允许，可继续使用鼠标':'摄像头无法开启，请检查设备后重试');setEnabled(false);}stop();}})();
  return()=>{cancelled=true;stop();};
 },[enabled]);
 return <aside className="gesture-control"><button className="gesture-icon" aria-label="手势控制" aria-expanded={panel} onClick={()=>setPanel(!panel)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M7 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7c0 4-2 6-6 6-3 0-4-2-6-4l-3-4a1.5 1.5 0 0 1 2-2l3 3"/></svg></button><CameraFrame enabled={enabled}><video ref={video} playsInline muted aria-label="本机摄像头预览"/><canvas ref={overlay} className="hand-overlay" aria-label="手部识别标记"/></CameraFrame><section className={panel?'gesture-panel':'gesture-panel hidden'} aria-label="手势设置"><p role="status">{status}</p><button onClick={()=>setEnabled(!enabled)}>{enabled?'关闭摄像头':'开启手势'}</button><label className="gesture-gain">旋转跟手幅度 <output>{gain.toFixed(1)}×</output><input aria-label="旋转跟手幅度" type="range" min="0.4" max="1.8" step="0.1" value={gain} onChange={e=>setGain(Number(e.target.value))}/></label><div className="effect-previews"><button onClick={()=>onCue({type:'fireworks',origin:{x:.25,y:.7}})}>预览烟花</button><button onClick={()=>onCue({type:'sleigh',direction:{x:1,y:.12}})}>预览星鹿细雪</button><button aria-label="预览向左星鹿" title="向左预览" onClick={()=>onCue({type:'sleigh',direction:{x:-1,y:.12}})}>←</button></div><p className="gesture-help">食指画圈旋转 · 握拳再张掌放烟花 · 张掌移动唤星鹿</p></section></aside>;
}
