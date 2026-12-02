import {useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Line} from '@react-three/drei';
import * as THREE from 'three';
export function Atmosphere(){
 const uniforms=useMemo(()=>({uTime:{value:0}}),[]);

 return <mesh position={[0,1,-9]}><planeGeometry args={[32,23]}/><shaderMaterial transparent depthWrite={false} uniforms={uniforms} vertexShader={`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`} fragmentShader={`varying vec2 vUv;uniform float uTime;void main(){vec2 p=vUv;float wave=.70+.04*sin(p.x*8.+uTime*.06)+.025*sin(p.x*17.-uTime*.08);float curtain=exp(-pow((p.y-wave)*22.,2.))*(.45+.3*sin(p.x*25.+uTime*.09));curtain*=smoothstep(0.,.2,p.x)*smoothstep(1.,.7,p.x);float mist=exp(-pow((p.y-.24)*9.,2.))*(.6+.15*sin(p.x*13.+uTime*.05));vec3 color=vec3(.22,.43,.34)*curtain+vec3(.22,.31,.26)*mist;gl_FragColor=vec4(color,curtain*.38+mist*.27);}`}/></mesh>;
}
export function Crown(){
 const group=useRef<THREE.Group>(null);
 const outline=useMemo(()=>Array.from({length:11},(_,i)=>{const a=(i%10)*Math.PI/5+Math.PI/2,r=i%2?.135:.32;return new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0);}),[]);

 return <group ref={group} position={[0,3.65,0]}><Line points={outline} color={new THREE.Color(1.8,1.35,.65)} lineWidth={1.5}/><group position={[0,0,-.085]} rotation={[0,0,.08]}><Line points={outline} color="#a58e5e" lineWidth={.65}/></group>{outline.slice(0,10).filter((_,i)=>i%2===0).map((p,i)=><Line key={i} points={[p,new THREE.Vector3(0,0,-.085)]} color="#d2bc87" lineWidth={.4} transparent opacity={.5}/>)}<mesh><sphereGeometry args={[.035,12,12]}/><meshBasicMaterial color={[2.1,1.8,1.15]}/></mesh></group>;
}
