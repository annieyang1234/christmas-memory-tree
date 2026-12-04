import {portrait} from './layout';
import {useEffect,useState} from 'react';
type Photo={id:number;file:string;date:string|null;width:number;height:number};
type Target={index:number;x:number;y:number;distance:number};
export function PhotoReveal({target,photos,onHold,onPick}:{target?:Target;photos:Photo[];onHold:(v:boolean)=>void;onPick:(i:number)=>void}){
 const [display,setDisplay]=useState<Target|undefined>(target),[leaving,setLeaving]=useState(false),[ready,setReady]=useState<Record<number,boolean>>({});
 useEffect(()=>{let timer:ReturnType<typeof setTimeout>;if(target){setDisplay(target);setLeaving(false);}else if(display){setLeaving(true);timer=setTimeout(()=>{setDisplay(undefined);onHold(false);},200);}return()=>clearTimeout(timer);},[target?.index]);
 const stage=document.querySelector("main");const stageWidth=stage?.clientWidth||window.innerWidth,stageHeight=stage?.clientHeight||window.innerHeight;
 if(!display)return null;const location=target?.index===display.index?target:display,photo=photos[display.index];
 const width=Math.min(236,236*photo.width/photo.height,stageWidth*.44);
 const side=location.x>stageWidth*.62?-1:1;
 const x=Math.max(width/2+16,Math.min(stageWidth-width/2-16,location.x+side*(width/2+38)));
 const y=Math.max(portrait?stageHeight/3+90:150,Math.min(stageHeight-100,location.y-35));
 return <div className={'memories '+(leaving?'departing':'')}><div className="focus-field" aria-hidden="true" style={{'--focus-x':`${location.x}px`,'--focus-y':`${location.y}px`} as React.CSSProperties}/><svg className="thread" aria-hidden="true"><path d={`M ${location.x} ${location.y} Q ${location.x+side*40} ${location.y-50} ${x} ${y}`} /></svg><div className="source-glow" style={{left:location.x,top:location.y}}>{Array.from({length:12},(_,i)=><i key={i} style={{'--angle':`${i*30}deg`,'--reach':`${25+i%4*11}px`,'--delay':`${i*.025}s`} as React.CSSProperties}/>)}</div><button className="memory" key={photo.id} style={{left:x,top:y,width,transformOrigin:side>0?'left center':'right center','--entry-x':`${-side*16}px`,'--reveal-origin':side>0?'0% 55%':'100% 55%'} as React.CSSProperties} onPointerEnter={()=>onHold(true)} onPointerLeave={()=>onHold(false)} onClick={()=>onPick(display.index)} aria-label={'查看照片 '+(display.index+1)}><span className="photo-depth" aria-hidden="true"/><span className="photo-surface"><img className="instant-photo" src={'/thumbs/'+photo.file.split('/').pop()} alt="" draggable={false}/><img className="sharp-photo" src={'/'+photo.file} alt="" draggable={false} style={{opacity:ready[photo.id]?1:0}} onLoad={()=>setReady(all=>({...all,[photo.id]:true}))}/></span>{photo.date&&<time>{photo.date.slice(0,10).replaceAll('-','.')}</time>}</button></div>;
}
