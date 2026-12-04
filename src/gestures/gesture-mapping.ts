export type GestureFrame={mode:'point'|'fist'|'compact'|'open'|'other';x:number;y:number;palmFacing:boolean;angle?:number};
export type GestureOutput={rotation:number;cue?:'fireworks'|'sleigh';direction?:{x:number;y:number};origin?:{x:number;y:number}};
export class GestureMapper{
 sensitive=false;
 private mode='';private since=0;private armedUntil=-1;private lastCue=-10000;private lastSwipe=-10000;private lastTime=-1;
 private path:{x:number;y:number;t:number;angle?:number}[]=[];
 private gatheredOrigin:{x:number;y:number}|undefined;
 step(frame:GestureFrame|null,time:number):GestureOutput{
  if(!frame||this.lastTime>=0&&time-this.lastTime>350){this.mode='';this.path=[];this.armedUntil=-1;this.gatheredOrigin=undefined;if(!frame){this.lastTime=time;return {rotation:0};}}
  const sampleInterval=this.lastTime<0?33:time-this.lastTime;this.lastTime=time;
  if(frame.mode!==this.mode){this.mode=frame.mode;this.since=time;this.path=[];}
  if(frame.mode==='fist'&&time-this.since>=70){this.armedUntil=time+1800;this.gatheredOrigin={x:1-frame.x,y:1-frame.y};}
  const result:GestureOutput={rotation:0};
  const window=frame.mode==='point'?Math.max(450,Math.min(1200,sampleInterval*6)):450;
  this.path.push({x:frame.x,y:frame.y,t:time,angle:frame.angle});this.path=this.path.filter(p=>time-p.t<window);
  if(frame.mode==='open'){
   if(time<=this.armedUntil&&this.gatheredOrigin&&time-this.since>=25&&time-this.lastCue>180){result.cue='fireworks';result.origin={...this.gatheredOrigin};this.gatheredOrigin=undefined;this.armedUntil=-1;this.lastCue=time;return result;}
   const start=this.path[0],dx=frame.x-start.x,dy=frame.y-start.y,length=Math.hypot(dx,dy),angleChange=frame.angle!==undefined&&start.angle!==undefined?Math.abs(Math.atan2(Math.sin(frame.angle-start.angle),Math.cos(frame.angle-start.angle))):0;
   if(frame.palmFacing&&time-this.since>140&&time-this.lastSwipe>1500&&time-this.lastCue>450&&(length>.14||angleChange>.4)){result.cue='sleigh';result.direction=length>.08?{x:-dx/length,y:-dy/length}:{x:-Math.cos(frame.angle??0),y:-Math.sin(frame.angle??0)};this.lastSwipe=time;this.path=[];}
  }
  if(frame.mode==='point'&&this.path.length>=(this.sensitive?3:4)){
   const points=this.path,n=points.length,mx=points.reduce((s,p)=>s+p.x,0)/n,my=points.reduce((s,p)=>s+p.y,0)/n;
   let xx=0,xy=0,yy=0,xq=0,yq=0;
   for(const p of points){const x=p.x-mx,y=p.y-my,q=x*x+y*y;xx+=x*x;xy+=x*y;yy+=y*y;xq+=x*q;yq+=y*q;}
   const determinant=xx*yy-xy*xy;
   if(determinant>(this.sensitive?1e-12:1e-8)){const cx=mx+(xq*yy-yq*xy)/(2*determinant),cy=my+(yq*xx-xq*xy)/(2*determinant);const radii=points.map(p=>Math.hypot(p.x-cx,p.y-cy)),radius=radii.reduce((a,b)=>a+b,0)/n,error=Math.sqrt(radii.reduce((s,r)=>s+(r-radius)**2,0)/n);
    if(radius>(this.sensitive?.012:.018)&&radius<.45&&error/radius<(this.sensitive?.38:.3)){const a=points.at(-2)!,b=points.at(-1)!;let delta=Math.atan2(b.y-cy,b.x-cx)-Math.atan2(a.y-cy,a.x-cx);delta=Math.atan2(Math.sin(delta),Math.cos(delta));if(Math.abs(delta)<(this.sensitive?1.2:.8))result.rotation=delta;}
   }
  }
  return result;
 }
}
type Point={x:number;y:number;z?:number};
export function describeHand(p:Point[],aspect=1):GestureFrame|null{
 if(p.length!==21)return null;
 const distance=(a:number,b:number)=>Math.hypot(p[a].x-p[b].x,p[a].y-p[b].y);
 const scale=Math.max(.025,distance(5,17));
 const extended=[8,12,16,20].map((tip,i)=>distance(tip,0)>distance([6,10,14,18][i],0)*1.12);
 const spread=(distance(8,12)+distance(12,16)+distance(16,20))/scale;
 const count=extended.filter(Boolean).length;
 const tips=[4,8,12,16,20],center={x:tips.reduce((s,i)=>s+p[i].x,0)/5,y:tips.reduce((s,i)=>s+p[i].y,0)/5};
 const maxTipGap=Math.max(...tips.flatMap(a=>tips.map(b=>distance(a,b))));
 const gathered=maxTipGap/scale<.78;
 const ax=p[5].x-p[0].x,ay=p[5].y-p[0].y,az=(p[5].z||0)-(p[0].z||0),bx=p[17].x-p[0].x,by=p[17].y-p[0].y,bz=(p[17].z||0)-(p[0].z||0);
 const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
 const palmFacing=Math.abs(nz)/Math.max(.00001,Math.hypot(nx,ny,nz))>.65;
 const pointing=extended[0]&&(count===1||count===2&&!extended[2]&&!extended[3]&&distance(8,0)>distance(12,0)+scale*.12);
 const palm={x:(p[0].x+p[9].x)/2,y:(p[0].y+p[9].y)/2};
 const nearPalm=(id:number)=>Math.hypot(p[id].x-palm.x,p[id].y-palm.y)/scale;
 const fist=count===0&&[8,12,16,20].every(id=>nearPalm(id)<1.05)&&nearPalm(4)<1.4;
 const mode=fist?'fist':gathered?'compact':pointing?'point':count>=3&&spread>.73?'open':'other';
 return {mode,x:mode==='compact'?center.x:mode==='point'?p[8].x*aspect:palm.x,y:mode==='compact'?center.y:mode==='point'?p[8].y:palm.y,palmFacing,angle:Math.atan2(p[9].y-p[0].y,p[9].x-p[0].x)};
}
