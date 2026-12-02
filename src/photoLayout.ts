import * as THREE from 'three';
export function threadPoint(t:number,k:number){
 const y=.1+t*6.5,a=t*Math.PI*(k%2?-9:11)+k*.94+Math.sin(t*19+k)*.26,r=(1-y/7)*(2.72+.12*Math.sin(t*26+k));
 return new THREE.Vector3(Math.cos(a)*r,y-3.24+Math.sin(t*22+k)*.1,Math.sin(a)*r);
}
export function photoAnchor(index:number,count:number){
 const strand=index%7,rank=Math.floor(index/7),onStrand=Math.ceil((count-strand)/7);
 return threadPoint((rank+.5)/onStrand,strand);
}
