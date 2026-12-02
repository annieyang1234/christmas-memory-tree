import assert from 'node:assert/strict';
import {flightFacing} from '../src/effects/flight-facing.ts';
for(const d of [{x:1,y:0},{x:-1,y:0},{x:-1,y:.4},{x:-1,y:-.4},{x:.2,y:1}]){
 const pose=flightFacing(d);
 assert.ok(Math.cos(pose.rotationZ)>.8,'head-to-feet axis must stay upright');
 assert.equal(Math.sign(pose.scaleX*Math.cos(pose.rotationZ)),Math.sign(d.x),'face the travel direction');
}
console.log('flight facing: right, left and diagonal directions stay upright');
