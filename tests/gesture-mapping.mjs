import assert from 'node:assert/strict';
import {GestureMapper,describeHand} from '../src/gestures/gesture-mapping.ts';
const frame=(mode,x=.5,y=.5)=>({mode,x,y,palmFacing:true});
{
 const m=new GestureMapper();let bursts=0;
 for(let t=0;t<300;t+=33)m.step(frame('fist'),t);
 for(let t=300;t<1500;t+=33)bursts+=m.step(frame('open'),t).cue==='fireworks';
 assert.equal(bursts,1,'compact then open fires once, not every frame');
}
{
 const m=new GestureMapper();for(let t=0;t<300;t+=33)m.step(frame('fist'),t);
 m.step(null,350);let bursts=0;
 for(let t=500;t<1200;t+=33)bursts+=m.step(frame('open'),t).cue==='fireworks';
 assert.equal(bursts,0,'lost tracking cannot arm a delayed burst');
}
{
 const m=new GestureMapper();let sleighs=0;
 for(let t=0;t<1400;t+=33)sleighs+=m.step(frame('open',.15+t*.00045),t).cue==='sleigh';
 assert.equal(sleighs,1,'open palm swipe fires once with cooldown');
}
{
 const m=new GestureMapper();let total=0;
 for(let i=0;i<80;i++){const a=i*.18;total+=m.step(frame('point',.5+Math.cos(a)*.12,.5+Math.sin(a)*.12),i*33).rotation;}
 assert.ok(total>.3,'circular pointing motion rotates the tree');
 const n=new GestureMapper();let straight=0;
 for(let i=0;i<60;i++)straight+=Math.abs(n.step(frame('point',.2+i*.004,.5),i*33).rotation);
 assert.equal(straight,0,'a straight sweep is not circular rotation');
}
console.log('gesture mapping: 5 scenarios passed');
{
 const m=new GestureMapper();let bursts=0,time=0;
 for(let cycle=0;cycle<3;cycle++){
  for(let j=0;j<6;j++,time+=33)m.step(frame('fist'),time);
  for(let j=0;j<6;j++,time+=33)bursts+=m.step(frame('open'),time).cue==='fireworks';
 }
 assert.equal(bursts,3,'every deliberate compact-open cycle triggers a burst');
}
{
 const run=dt=>{const m=new GestureMapper();let total=0;for(let t=0;t<=2600;t+=dt){const a=t/2600*Math.PI*4;total+=m.step(frame('point',.5+Math.cos(a)*.12,.5+Math.sin(a)*.12),t).rotation;}return total;};
 const a=run(33),b=run(66);
 assert.ok(a>9&&a<13,'two hand circles produce close to two tree turns after acquisition');
 assert.ok(Math.abs(a-b)<1.2,'rotation gain is consistent across tracking sample rates');
}
{
 const m=new GestureMapper();let output;
 for(let t=0;t<700;t+=33){const r=m.step(frame('open',.5,.2+t*.0005),t);if(r.cue)output=r;}
 assert.equal(output?.cue,'sleigh','vertical palm motion can launch the procession');
 assert.ok(output.direction.y<-.8,'downward image motion carries an explicit downward world direction');
}
console.log('repeated bursts, proportional circles and directional swipes passed');
{
 const m=new GestureMapper();let cue;
 for(let t=0;t<800;t+=33){const out=m.step({...frame('open'),angle:t*.0013},t);if(out.cue)cue=out;}
 assert.equal(cue?.cue,'sleigh','rotating an open palm also launches a directional procession');
}
{
 const p=Array.from({length:21},()=>({x:.5,y:.8,z:0}));
 const set=(i,x,y)=>p[i]={x,y,z:0};
 set(0,.5,.9);set(5,.45,.65);set(6,.43,.48);set(8,.4,.2);
 set(9,.5,.62);set(10,.5,.54);set(12,.5,.48);
 set(13,.55,.64);set(14,.56,.7);set(16,.55,.79);
 set(17,.62,.69);set(18,.61,.75);set(20,.59,.82);
 assert.equal(describeHand(p).mode,'point','index remains recognizable when middle finger is partially relaxed');
}
{
 const m=new GestureMapper();let burst;
 for(let t=0;t<300;t+=33)m.step(frame('fist',.22,.74),t);
 for(let t=300;t<500;t+=33){const out=m.step(frame('open',.8,.2),t);if(out.cue==='fireworks')burst=out;}
 assert.ok(Math.abs(burst.origin.x-.78)<1e-9&&Math.abs(burst.origin.y-.26)<1e-9,'firework stays at the gathering location even if the hand opens elsewhere');
}
{
 const p=Array.from({length:21},()=>({x:.5,y:.6,z:0}));p[0]={x:.5,y:.9,z:0};p[5]={x:.4,y:.65,z:0};p[17]={x:.6,y:.65,z:0};
 [4,8,12,16,20].forEach((tip,i)=>p[tip]={x:.45+i*.005,y:.35+(i%2)*.005,z:0});
 assert.equal(describeHand(p).mode,'compact','all five gathered tips arm the firework');
 p[4]={x:.9,y:.3,z:0};
 assert.notEqual(describeHand(p).mode,'compact','four close fingers with the thumb apart do not count as five gathered tips');
}

{
 const m=new GestureMapper();let turns=0;
 for(let i=0;i<30;i++){const a=i*.3;turns+=m.step(frame('point',.5+Math.cos(a)*.12,.5+Math.sin(a)*.12),i*166).rotation;}
 assert.ok(turns>5,'finger circles still rotate with six tracking results per second, as on a busy fullscreen display');
}
{
 const m=new GestureMapper();let bursts=0;
 for(let t=0;t<=100;t+=50)m.step(frame('fist'),t);
 for(let t=150;t<=450;t+=50)bursts+=m.step({...frame('open'),palmFacing:false},t).cue==='fireworks';
 assert.equal(bursts,1,'brief fist then opening triggers once even with a tilted palm');
}
{
 const p=Array.from({length:21},()=>({x:.5,y:.7,z:0}));
 p[0]={x:.5,y:.9,z:0};p[5]={x:.38,y:.6,z:0};p[9]={x:.47,y:.57,z:0};p[13]={x:.56,y:.6,z:0};p[17]={x:.64,y:.65,z:0};
 [6,10,14,18].forEach((id,i)=>p[id]={x:.38+i*.08,y:.49+i*.015,z:0});
 [8,12,16,20].forEach((id,i)=>p[id]={x:.38+i*.08,y:.72+i*.015,z:0});
 p[4]={x:.57,y:.74,z:0};
 assert.equal(describeHand(p).mode,'fist','curled fingers across palm are a fist even though tips are not gathered together');
 const m=new GestureMapper();let bursts=0;
 for(let t=0;t<250;t+=50)m.step(frame('compact'),t);
 for(let t=250;t<650;t+=50)bursts+=m.step(frame('open'),t).cue==='fireworks';
 assert.equal(bursts,0,'gathered fingertips alone no longer arm fireworks');
}

{
 const mapper=new GestureMapper();mapper.sensitive=true;let rotation=0;
 for(let i=0;i<3;i++){const a=i*.3;rotation+=mapper.step(frame('point',.5+Math.cos(a)*.025,.5+Math.sin(a)*.025),i*50).rotation;}
 assert.ok(rotation>.1,'opening responds to the first small circular arc');
 const straight=new GestureMapper();straight.sensitive=true;let noise=0;
 for(let i=0;i<15;i++)noise+=Math.abs(straight.step(frame('point',.3+i*.003,.5),i*50).rotation);
 assert.equal(noise,0,'sensitive opening still rejects a straight sweep');
}
