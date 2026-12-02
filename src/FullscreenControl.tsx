import {useEffect,useState} from 'react';

export function FullscreenControl(){
 const [active,setActive]=useState(Boolean(document.fullscreenElement));
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  const update=()=>setActive(Boolean(document.fullscreenElement));
  document.addEventListener('fullscreenchange',update);
  return()=>document.removeEventListener('fullscreenchange',update);
 },[]);
 const toggle=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
   setFailed(false);
  }catch{setFailed(true);}
 };
 return <button className="fullscreen-control" type="button" onClick={toggle} aria-label={active?'退出全屏':'进入全屏'} aria-pressed={active} title={failed?'请按 F11 进入浏览器全屏':active?'退出全屏':'全屏录制'}>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
   <path d={active?'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5':'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5'}/>
  </svg>
 </button>;
}
