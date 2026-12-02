import * as THREE from 'three';
export function fireworkOrigin(camera:THREE.Camera,origin={x:.25,y:.7}){
 camera.updateMatrixWorld();
 const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(origin.x*2-1,origin.y*2-1),camera);
 return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,0,1),.5),new THREE.Vector3())||new THREE.Vector3(0,0,-.5);
}
