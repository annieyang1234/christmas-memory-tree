import {useEffect} from 'react';

export function Opening({progress,onEnable,onDone}:{progress:number;onEnable:()=>void;onDone:()=>void}){
 useEffect(()=>{if(progress<1)return;const timer=setTimeout(onDone,1000);return()=>clearTimeout(timer);},[progress>=1]);
 return <div className={'opening gesture-opening'+(progress>=1?' completed':'')} aria-label="手势绘制圣诞树" data-progress={progress.toFixed(3)} style={{'--draw':progress} as React.CSSProperties}>
  <svg className="opening-light" viewBox="0 0 600 800" fill="none" aria-hidden="true">
   <defs><linearGradient id="opening-gold" x1="150" y1="700" x2="330" y2="100" gradientUnits="userSpaceOnUse"><stop stopColor="#7e7950"/><stop offset=".55" stopColor="#ceb682"/><stop offset="1" stopColor="#fff1ce"/></linearGradient></defs>
   <path pathLength="1" className="opening-trail opening-trail-soft" d="M160 710C-40 660 620 610 440 555S60 530 178 467S489 442 390 380S153 355 232 290S372 261 333 205S281 169 300 115"/>
   <path pathLength="1" className="opening-trail" d="M160 710C-40 660 620 610 440 555S60 530 178 467S489 442 390 380S153 355 232 290S372 261 333 205S281 169 300 115"/>
   <path className="opening-star" d="m300 71 10 28 30 1-24 18 8 29-24-17-24 17 8-29-24-18 30-1Z"/>
  </svg>
  <div className="opening-instruction"><button type="button" onClick={onEnable}>开启摄像头，用食指画圈</button><span>金光会随你的动作生长</span></div>
  <button className="opening-skip" aria-label="跳过开场" title="跳过开场" onClick={onDone}>›</button>
 </div>;
}
