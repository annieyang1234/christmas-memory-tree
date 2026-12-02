import {useEffect,useRef,useState} from 'react';
import type {CSSProperties} from 'react';

const track='/music/'+encodeURIComponent('Mariah Carey - All I Want For Christmas Is You.mp3');
const clock=(seconds:number)=>`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;

export function BackgroundMusic(){
 const audio=useRef<HTMLAudioElement>(null);
 const manuallyPaused=useRef(false);
 const [playing,setPlaying]=useState(false),[failed,setFailed]=useState(false);
 const [position,setPosition]=useState(0),[duration,setDuration]=useState(0);
 const sync=()=>{const player=audio.current;if(player){setPosition(player.currentTime);setDuration(Number.isFinite(player.duration)?player.duration:0);}};

 useEffect(()=>{
  const player=audio.current!;
  player.volume=.45;
  let disposed=false;
  const removeUnlock=()=>{
   window.removeEventListener('pointerdown',unlock,true);
   window.removeEventListener('keydown',unlock,true);
  };
  const start=()=>{
   void player.play().then(()=>{if(!disposed)removeUnlock();}).catch((error:unknown)=>{
    if(!disposed&&error instanceof DOMException&&error.name!=='NotAllowedError'&&error.name!=='AbortError')setFailed(true);
   });
  };
  function unlock(event:Event){
   if(event.target instanceof Element&&event.target.closest('[data-bgm-control]'))return;
   if(!manuallyPaused.current)start();
  }
  window.addEventListener('pointerdown',unlock,true);
  window.addEventListener('keydown',unlock,true);
  start();
  return()=>{disposed=true;removeUnlock();player.pause();};
 },[]);

 const toggle=()=>{
  const player=audio.current;if(!player)return;
  if(!player.paused){manuallyPaused.current=true;player.pause();}
  else{manuallyPaused.current=false;setFailed(false);void player.play().catch(()=>setFailed(true));}
 };

 return <>
  <audio ref={audio} src={track} loop preload="auto" onTimeUpdate={sync} onLoadedMetadata={sync} onDurationChange={sync} onSeeked={sync} onPlay={()=>{setPlaying(true);setFailed(false);}} onPause={()=>setPlaying(false)} onError={()=>setFailed(true)}/>
  <div className="bgm-player" data-bgm-control="" onPointerDown={e=>e.stopPropagation()} onPointerMove={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()}>
  <button className="bgm-control" data-bgm-control="" type="button" onClick={toggle} aria-label={playing?'暂停背景音乐':'播放背景音乐'} aria-pressed={playing} title={failed?'音乐暂时无法播放，点击重试':playing?'暂停背景音乐':'播放背景音乐'}>
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    {playing?<><path d="M9 6v12M15 6v12"/></>:<path d="m9 5 10 7-10 7Z"/>}
   </svg>
  </button>
  <div className="bgm-timeline">
   <input className="bgm-progress" type="range" aria-label="音乐播放进度" aria-valuetext={`${clock(position)} / ${clock(duration)}`} title={`${clock(position)} / ${clock(duration)}`} min="0" max={duration||1} step="0.1" value={Math.min(position,duration||1)} disabled={!duration} style={{'--progress':`${duration?position/duration*100:0}%`} as CSSProperties} onChange={event=>{const seconds=Number(event.target.value);if(audio.current){audio.current.currentTime=seconds;setPosition(seconds);}}}/>
   <span className="bgm-timing" aria-hidden="true">{clock(position)} / {clock(duration)}</span>
  </div>
  </div>
 </>;
}
