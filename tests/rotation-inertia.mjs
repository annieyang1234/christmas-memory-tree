import assert from 'node:assert/strict';
import {RotationInertia} from '../src/rotation-inertia.ts';
const idle=new RotationInertia();let angle=0;
for(let i=0;i<120;i++)angle+=idle.step(1/60,i/60);
assert.ok(angle>.22&&angle<.26,'no finger keeps the faster automatic rotation');
const wheel=new RotationInertia();
for(let i=0;i<30;i++){wheel.push(.075,i/30);wheel.step(1/30,i/30);}
const driven=wheel.velocity;let coast=0;
for(let i=0;i<60;i++)coast+=wheel.step(1/60,1+i/60);
assert.ok(driven>1&&coast>.5,'finger movement imparts momentum that persists after release');
assert.ok(wheel.velocity<driven&&wheel.velocity>.12,'coasting slows gradually instead of stopping');
for(let i=0;i<600;i++)wheel.step(1/60,2+i/60);
assert.ok(Math.abs(wheel.velocity-.12)<.01,'inertia settles to slow rotation');
const reverse=new RotationInertia();
for(let i=0;i<20;i++){reverse.push(-.06,i/30);reverse.step(1/30,i/30);}
assert.ok(reverse.step(.1,1)<0,'reverse motion keeps its direction while coasting');
console.log('inertial rotation: idle, driven, coasting, decay and reverse passed');
