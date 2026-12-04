import {portrait} from '../layout';
import {useEffect,useRef,useState} from 'react';
import type {ReactNode,PointerEvent} from 'react';

type Rect={x:number;y:number;width:number};
const storageKey=portrait?'christmas-camera-portrait-v1':'christmas-camera-frame-v1';
function fit(rect:Rect):Rect{
 const width=Math.max(80,Math.min(rect.width,640,innerWidth-16,(innerHeight-16)*4/3));
 return {width,x:Math.max(8,Math.min(rect.x,innerWidth-width-8)),y:Math.max(8,Math.min(rect.y,innerHeight-width*.75-8))};
}
function initial():Rect{
 try{const saved=JSON.parse(localStorage.getItem(storageKey)||'null');if(saved&&['x','y','width'].every(k=>Number.isFinite(saved[k])))return fit(saved);}catch{/* Storage may be unavailable. */}
 const width=innerWidth<600?112:Math.min(176,Math.max(120,innerWidth*.12));
 return fit({x:24,y:innerHeight-width*.75-24,width});
}
export function CameraFrame({enabled,children}:{enabled:boolean;children:ReactNode}){
 const [rect,setRect]=useState<Rect>(initial);
 const drag=useRef<{id:number;x:number;y:number;rect:Rect;resize:boolean}|null>(null);
 useEffect(()=>{const resize=()=>setRect(r=>fit(r));window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize);},[]);
 useEffect(()=>{const timer=setTimeout(()=>{try{localStorage.setItem(storageKey,JSON.stringify(rect));}catch{/* Private browsing may disable storage. */}},150);return()=>clearTimeout(timer);},[rect]);
 const begin=(event:PointerEvent<HTMLElement>,resize:boolean)=>{
  if(portrait||event.button!==0)return;event.preventDefault();event.stopPropagation();
  event.currentTarget.setPointerCapture(event.pointerId);
  drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,rect,resize};
 };
 const move=(event:PointerEvent<HTMLDivElement>)=>{
  event.stopPropagation();const start=drag.current;if(!start||start.id!==event.pointerId)return;
  const dx=event.clientX-start.x,dy=event.clientY-start.y;
  if(start.resize){
   const delta=(dx+dy*.75)/(1+.75*.75);
   const max=Math.min(innerWidth-start.rect.x-8,(innerHeight-start.rect.y-8)*4/3);
   setRect(fit({...start.rect,width:Math.max(80,Math.min(start.rect.width+delta,max))}));
  }else setRect(fit({...start.rect,x:start.rect.x+dx,y:start.rect.y+dy}));
 };
 return <div className={'gesture-video camera-frame'+(enabled?'':' hidden')} style={{left:rect.x,top:rect.y,width:rect.width,height:rect.width*.75,bottom:'auto'}} title="拖动画面移动位置，拖右下角调整大小" onPointerDown={e=>begin(e,false)} onPointerMove={move} onPointerUp={e=>{e.stopPropagation();drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}} onClick={e=>e.stopPropagation()}>
  {children}
  <button className="camera-resize" type="button" aria-label="调整人像框大小" title="拖动调整大小" onPointerDown={e=>begin(e,true)} onKeyDown={e=>{if(['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(e.key)){e.preventDefault();e.stopPropagation();setRect(r=>fit({...r,width:r.width+(['ArrowRight','ArrowDown'].includes(e.key)?16:-16)}));}}}>
   <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="m5 13 8-8m-4 8 4-4"/></svg>
  </button>
 </div>;
}
