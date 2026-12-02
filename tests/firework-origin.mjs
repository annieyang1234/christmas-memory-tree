import assert from 'node:assert/strict';
import * as THREE from 'three';
import {fireworkOrigin} from '../src/effects/firework-origin.ts';
for(const aspect of [1.44,.46])for(const zoom of [9.5,12.3,16]){
 const camera=new THREE.PerspectiveCamera(43,aspect,.1,100);camera.position.set(0,.45,zoom);camera.lookAt(0,.05,0);camera.updateMatrixWorld();
 for(const point of [{x:.5,y:.5},{x:.15,y:.8},{x:.85,y:.2}]){
  const projected=fireworkOrigin(camera,point).project(camera);
  assert.ok(Math.abs((projected.x+1)/2-point.x)<1e-6);
  assert.ok(Math.abs((projected.y+1)/2-point.y)<1e-6);
 }
}
console.log('firework position: exact gather screen location across aspect ratios and zoom levels');
