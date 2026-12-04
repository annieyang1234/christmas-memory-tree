import {portrait} from './layout';
import {useTreeEntrance} from './tree-entrance';
import {photoInterval,drawProgress} from './spin-memories';
import {Opening} from './Opening';
import {useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useFrame} from '@react-three/fiber';
import {Billboard,Line,Sparkles} from '@react-three/drei';
import {Bloom,EffectComposer} from '@react-three/postprocessing';
import * as THREE from 'three';
import './style.css';
import {Atmosphere,Crown} from './Atmosphere';
import {PhotoReveal} from './PhotoReveal';
import {mixMemories} from './mix-memories';
import {GestureControl} from './gestures/GestureControl';
import {GestureEffects} from './effects/GestureEffects';
import {RotationInertia} from './rotation-inertia';
import {BackgroundMusic} from './BackgroundMusic';
import {FullscreenControl} from './FullscreenControl';
import type {SceneCue,SceneEvent} from './effects/types';
import {threadPoint} from './photoLayout';
type Photo={id:number;file:string;date:string|null;width:number;height:number};
type Reveal={index:number;x:number;y:number;distance:number};
type Motion={forming:boolean;frozen:boolean;opening:boolean;x:number;y:number;inside:boolean;drag:boolean;delta:number;lastX:number;hold:boolean;zoom:number;gestureDelta:number;gestureMode:boolean;gestureUntil:number};
function rng(seed:number){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}}
function World({photos,motion,onReveal,open,effects,onDone,cursor}:{photos:Photo[];motion:React.RefObject<Motion>;onReveal:(v:Reveal[])=>void;open:boolean;effects:SceneEvent[];onDone:(id:number)=>void;cursor:React.RefObject<HTMLDivElement|null>}){
 const tree=useRef<THREE.Group>(null),flash=useRef<THREE.Points>(null),angle=useRef(0),timer=useRef(0);
 useTreeEntrance(tree,motion);
 const inertia=useRef(new RotationInertia()),rotationReport=useRef(0),previousGestureMode=useRef(false);
 const photoClock=useRef(100),randomPhoto=useRef(-1);
 const pending=useRef({index:-1,since:0,empty:0});
 const liveTouch=useRef<THREE.ShaderMaterial>(null);
 const touch=useMemo(()=>({uTime:{value:0},uTouch:{value:new THREE.Vector3(99,99,99)},uActive:{value:0}}),[]);
 const plane=useMemo(()=>new THREE.Plane(new THREE.Vector3(0,0,1),0),[]);
 const ray=useMemo(()=>new THREE.Raycaster(),[]);
 const hit=useMemo(()=>new THREE.Vector3(),[]);
 const flicker=useMemo(()=>({uTime:{value:0}}),[]);
 const glow=useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d')!,g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'white');g.addColorStop(.12,'#ffffffdd');g.addColorStop(.38,'#ffffff38');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);},[]);
 const anchors=useMemo(()=>photos.map((_,i)=>{const y=.15+(1-Math.sqrt(1-(i+.5)/photos.length))*6.3,a=i*2.399963,r=(1-y/7)*2.65+.13;return new THREE.Vector3(Math.cos(a)*r,y-3.24,Math.sin(a)*r);}),[photos]);
 const particles=useMemo(()=>{const r=rng(37),p=new Float32Array(24000*3),c=new Float32Array(24000*3);for(let i=0;i<24000;i++){const y=r()*6.7,a=r()*6.28,rad=(1-y/7)*2.62*(.7+.3*Math.sqrt(r()))*(.85+.15*Math.cos(y*7));p.set([Math.cos(a)*rad,y-3.24,Math.sin(a)*rad],i*3);const col=new THREE.Color(r()>.95?'#dbc38c':r()>.5?'#3b9774':'#15543e').multiplyScalar(.55+r()*.8);c.set([col.r,col.g,col.b],i*3);}return {p,c};},[]);
 const threads=useMemo(()=>Array.from({length:7},(_,k)=>Array.from({length:430},(_,i)=>threadPoint(i/429,k))),[]);
 const bulbs=useMemo(()=>{const p:number[]=[],c:number[]=[];threads.forEach((line,k)=>line.forEach((v,i)=>{if(i%(k%2?4:6)===0){p.push(v.x,v.y,v.z);const color=new THREE.Color(k%3?'#d7b679':'#fff0c7').multiplyScalar(i%7===0?3.4:1.4);c.push(color.r,color.g,color.b);}}));return {p:new Float32Array(p),c:new Float32Array(c)};},[threads]);
 const spark=useMemo(()=>{const r=rng(98),p=new Float32Array(900*3);for(let i=0;i<900;i++){const y=r()*6.6,a=r()*6.28,rad=(1-y/7)*2.7;p.set([Math.cos(a)*rad,y-3.24,Math.sin(a)*rad],i*3);}return p;},[]);
 const star=useMemo(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.1:.24;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r);}s.closePath();return s;},[]);
 const v=useMemo(()=>new THREE.Vector3(),[]);
 // A small, steady highlight follows the pointer only across the tree silhouette.
 useFrame(({size},dt)=>{
  const dot=cursor.current;if(!dot)return;const m=motion.current;
  const p=touch.uTouch.value,radius=(1-(p.y+3.24)/7)*2.65+.18;
  const edge=1-THREE.MathUtils.smoothstep(Math.hypot(p.x,p.z),radius-.16,radius+.16);
  const active=m.inside&&!open&&!m.hold&&p.y>-3.24&&p.y<3.46?edge*.82:0;
  dot.style.opacity=String(THREE.MathUtils.damp(Number(dot.style.opacity)||0,active,14,Math.min(dt,.04)));
  dot.style.transform=`translate3d(${(m.x+1)*size.width/2+size.left}px,${(1-m.y)*size.height/2+size.top}px,0)`;
 });
 useFrame(({camera,size,clock},dt)=>{if(!tree.current)return;const m=motion.current,d=Math.min(dt,.04);if(m.gestureMode&&!previousGestureMode.current)inertia.current.resetToSlow();previousGestureMode.current=m.gestureMode;if(m.gestureDelta){inertia.current.push(m.gestureDelta,clock.elapsedTime);m.gestureDelta=0;}if(m.frozen)inertia.current.resetToSlow();if(m.frozen||m.opening){angle.current=tree.current.rotation.y;m.gestureDelta=0;m.delta=0;}if(m.forming&&!m.frozen)angle.current+=d*.34;if(!open&&!m.frozen&&!m.opening&&!m.forming){const mouseSpeed=!m.gestureMode&&m.inside&&Math.abs(m.x)>.25?m.x*.32:undefined;angle.current+=inertia.current.step(d,clock.elapsedTime,mouseSpeed)+m.delta*.006;}m.delta=0;tree.current.rotation.y=THREE.MathUtils.damp(tree.current.rotation.y,angle.current,performance.now()<m.gestureUntil?16:5,d);camera.position.z=THREE.MathUtils.damp(camera.position.z,m.zoom,5,d);camera.position.y=THREE.MathUtils.damp(camera.position.y,.45-m.y*.12,3,d);camera.lookAt(0,.05,0);rotationReport.current+=dt;if(rotationReport.current>.1){const root=document.querySelector("main");if(root){root.dataset.treeAngle=tree.current.rotation.y.toFixed(5);root.dataset.treeVelocity=inertia.current.velocity.toFixed(4);}rotationReport.current=0;}tree.current.updateWorldMatrix(true,false);touch.uTime.value=clock.elapsedTime;touch.uActive.value=THREE.MathUtils.damp(touch.uActive.value,m.inside&&!open?1:0,4,d);if(liveTouch.current){liveTouch.current.uniforms.uTime.value=touch.uTime.value;liveTouch.current.uniforms.uActive.value=touch.uActive.value;}ray.setFromCamera(new THREE.Vector2(m.x,m.y),camera);if(ray.ray.intersectPlane(plane,hit)){tree.current.worldToLocal(hit);if(touch.uTouch.value.length()>50)touch.uTouch.value.copy(hit);else touch.uTouch.value.lerp(hit,1-Math.exp(-d*12));}photoClock.current+=d;
 if(open||m.frozen||m.opening||m.forming||!photos.length){photoClock.current=100;onReveal([]);return;}
 const speed=Math.abs(inertia.current.velocity);
 if(speed<.005){onReveal([]);return;}
 if(photoClock.current>=photoInterval(speed)){
  photoClock.current=0;const eligible=anchors.map((anchor,index)=>{v.copy(anchor).applyMatrix4(tree.current!.matrixWorld);const front=v.z>-.25;v.project(camera);return {index,x:(v.x+1)*size.width/2,y:(1-v.y)*size.height/2+(portrait?size.height/2:0),distance:0,front};}).filter(p=>p.front&&p.x>50&&p.x<size.width-50&&p.y>100&&p.y<size.height*(portrait?1.5:1)-100&&p.index!==randomPhoto.current);
  const pick=eligible[Math.floor(Math.random()*eligible.length)];if(pick){randomPhoto.current=pick.index;onReveal([pick]);}
 }
});
 return <><color attach="background" args={['#01130e']}/><ambientLight intensity={.65}/><directionalLight position={[4,6,6]} color="#e6dfc8" intensity={2.4}/><Atmosphere/><Sparkles count={650} size={1.2} scale={[20,17,14]} color="#c3c3a5" speed={0} opacity={.42}/><group ref={tree}>
 <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[particles.p,3]}/><bufferAttribute attach="attributes-color" args={[particles.c,3]}/></bufferGeometry><shaderMaterial ref={liveTouch} uniforms={touch} vertexColors transparent depthWrite={false} vertexShader={`uniform float uTime;uniform vec3 uTouch;uniform float uActive;varying vec3 vColor;varying float vNear;void main(){float dist=distance(position,uTouch);float near=exp(-dist*dist*1.3)*uActive;vec3 displaced=position+normalize(position-uTouch+vec3(.001))*near*.14;vNear=near;vColor=mix(color,vec3(.34,.67,.46),near*.08)*(1.+near*.3);vec4 mv=modelViewMatrix*vec4(displaced,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.7+near*.2)*min(1.5,12./-mv.z);}`} fragmentShader={`varying vec3 vColor;varying float vNear;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,r);gl_FragColor=vec4(vColor,a*(.6+vNear*.3));}`}/>
</points>
 {threads.map((p,i)=><Line key={i} points={p} color={i%3?'#ac915e':'#e8d7af'} lineWidth={i%2?.4:.7} transparent opacity={i%3?.25:.48}/>)}
 <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[bulbs.p,3]}/><bufferAttribute attach="attributes-color" args={[bulbs.c,3]}/></bufferGeometry><pointsMaterial map={glow} vertexColors size={.085} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false}/></points>
 <points ref={flash} ><bufferGeometry><bufferAttribute attach="attributes-position" args={[spark,3]}/></bufferGeometry><shaderMaterial uniforms={flicker} transparent depthWrite={false} blending={THREE.AdditiveBlending} vertexShader={`uniform float uTime; varying float vLight; void main(){ float seed=dot(position,vec3(17.3,9.7,21.1)); vLight=pow(max(0.0,sin(seed)),22.0); vec4 mv=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=(5.0+vLight*13.0)*min(1.4,12.0/-mv.z); }`} fragmentShader={`varying float vLight; void main(){vec2 p=gl_PointCoord-0.5;float core=exp(-length(p)*27.0);float rays=exp(-abs(p.x)*95.0-abs(p.y)*8.0)+exp(-abs(p.y)*95.0-abs(p.x)*8.0);float alpha=(core+rays*0.42)*(0.04+vLight);gl_FragColor=vec4(vec3(3.8,3.15,2.1),alpha);}`}/></points>
 {Array.from({length:35},(_,i)=>{const y=.3+i/35*5.8,a=i*2.4,r=(1-y/7)*2.6;return <mesh key={i} position={[Math.cos(a)*r,y-3.24,Math.sin(a)*r]}><sphereGeometry args={[.045+i%3*.022,14,14]}/><meshStandardMaterial color={i%3?'#c5ac78':'#1b6b50'} metalness={.9} roughness={.2}/></mesh>;})}
 <Crown/></group><GestureEffects events={effects} onDone={onDone}/><EffectComposer multisampling={0}><Bloom luminanceThreshold={1.15} intensity={.85} mipmapBlur/></EffectComposer></>;
}
function App(){
 const [photos,setPhotos]=useState<Photo[]>([]),[reveals,setReveals]=useState<Reveal[]>([]),[selected,setSelected]=useState<number|null>(null),[failed,setFailed]=useState(false);
 const motion=useRef<Motion>({forming:false,frozen:false,opening:true,x:0,y:0,inside:false,drag:false,delta:0,lastX:0,hold:false,zoom:12.3,gestureDelta:0,gestureMode:false,gestureUntil:0}),wheel=useRef(0);
 const step=(d:number)=>{if(photos.length)setSelected(s=>((s??0)+d+photos.length)%photos.length);};
 useEffect(()=>{fetch('/memories.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>setPhotos(mixMemories(data as Photo[]))).catch(()=>setFailed(true));},[]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setSelected(null);motion.current.hold=false;}if(selected!==null){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);}};const up=()=>motion.current.drag=false;window.addEventListener('keydown',key);window.addEventListener('pointerup',up);return()=>{window.removeEventListener('keydown',key);window.removeEventListener('pointerup',up);};},[selected,photos.length]);
 const [opening,setOpening]=useState(true),[progress,setProgress]=useState(0),[enableRequest,setEnableRequest]=useState(0);
 const progressRef=useRef(0);
 const finishOpening=()=>{motion.current.opening=false;setOpening(false);};
 const cursor=useRef<HTMLDivElement>(null);
 const current=selected===null?null:photos[selected];
 const [gestureCue,setGestureCue]=useState('');
 const [effects,setEffects]=useState<SceneEvent[]>([]);const nextEffect=useRef(0);
 const triggerEffect=(cue:SceneCue)=>{setGestureCue(cue.type);setEffects(old=>[...old.slice(-7),{...cue,id:++nextEffect.current}]);};
 return <main className={opening?"drawing-tree":""} data-active-fireworks={effects.filter(e=>e.type==='fireworks').length} data-active-sleighs={effects.filter(e=>e.type==='sleigh').length} data-gesture-cue={gestureCue} data-photo-count={photos.length} data-reveal-count={reveals.length} onPointerMove={e=>{const m=motion.current;const bounds=e.currentTarget.querySelector(".scene")!.getBoundingClientRect();m.x=(e.clientX-bounds.left)/bounds.width*2-1;m.y=1-(e.clientY-bounds.top)/bounds.height*2;m.inside=true;if(m.drag)m.delta+=e.clientX-m.lastX;m.lastX=e.clientX;}} onPointerLeave={()=>{motion.current.inside=false;motion.current.drag=false;motion.current.hold=false;setReveals([]);}} onPointerDown={e=>{if((e.target as HTMLElement).tagName==='CANVAS'){motion.current.drag=true;motion.current.lastX=e.clientX;}}} onWheel={e=>{if(current){if(Date.now()-wheel.current>100){step(e.deltaY>0?1:-1);wheel.current=Date.now();}}else motion.current.zoom=THREE.MathUtils.clamp(motion.current.zoom+e.deltaY*.003,9.5,16);}}>
 <div className="scene"><Canvas camera={{position:[0,.45,12.3],fov:43}} dpr={[1,1.5]} gl={{antialias:true}}><World cursor={cursor} photos={photos} motion={motion} onReveal={r=>setReveals(old=>old.length===r.length&&old.every((v,i)=>v.index===r[i].index&&Math.hypot(v.x-r[i].x,v.y-r[i].y)<1)?old:r)} open={selected!==null} effects={effects} onDone={id=>setEffects(old=>old.filter(e=>e.id!==id))}/></Canvas></div>
 {opening&&<Opening progress={progress} onEnable={()=>setEnableRequest(v=>v+1)} onDone={finishOpening}/>}
 <BackgroundMusic/>
 <FullscreenControl/>
 <div ref={cursor} className="cursor-point" aria-hidden="true"/>
 {!current&&<PhotoReveal target={reveals[0]} photos={photos} onHold={v=>motion.current.hold=v} onPick={i=>{setSelected(i);motion.current.hold=false;}}/>}
 {!current&&<GestureControl sensitive={opening} enableRequest={enableRequest} onFreeze={value=>{motion.current.frozen=value;if(value){motion.current.gestureDelta=0;setReveals([]);}}} onRotate={r=>{if(motion.current.frozen)return;if(motion.current.opening){progressRef.current=drawProgress(progressRef.current,r);setProgress(progressRef.current);return;}motion.current.gestureDelta+=r;motion.current.gestureUntil=performance.now()+300;}} onActive={value=>{motion.current.gestureMode=value;motion.current.gestureDelta=0;}} onCue={triggerEffect}/>}
 {failed&&<button className="retry" aria-label="重新加载" onClick={()=>location.reload()}>↻</button>}
 {current&&<div className="viewer" role="dialog" aria-modal="true" aria-label="照片" onClick={e=>{if(e.target===e.currentTarget)setSelected(null);}}><button className="close icon" aria-label="关闭" autoFocus onClick={()=>setSelected(null)}>×</button><button className="prev icon" aria-label="上一张" onClick={()=>step(-1)}>‹</button><figure className="original"><img src={'/'+current.file} alt=""/>{current.date&&<time>{current.date.slice(0,10).replaceAll('-','.')}</time>}</figure><button className="next icon" aria-label="下一张" onClick={()=>step(1)}>›</button><input className="scrub" type="range" aria-label="定位照片" min={0} max={photos.length-1} value={selected??0} onChange={e=>setSelected(Number(e.target.value))}/></div>}
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);





