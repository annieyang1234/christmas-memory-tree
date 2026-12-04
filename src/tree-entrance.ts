import {useEffect,useMemo,useRef} from 'react';
import type {RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';

export function useTreeEntrance(tree:RefObject<THREE.Group|null>,motion:RefObject<{opening:boolean;forming:boolean;frozen:boolean}>){
 const height=useMemo(()=>({value:-5}),[]),elapsed=useRef(0);
 useEffect(()=>{
  const restorers:(()=>void)[]=[];
  tree.current?.traverse(object=>{
   const material=(object as THREE.Mesh).material;
   for(const mat of Array.isArray(material)?material:material?[material]:[]){
    const previous=mat.onBeforeCompile,cache=mat.customProgramCacheKey,transparent=mat.transparent;
    mat.transparent=true;
    mat.onBeforeCompile=(shader,renderer)=>{
     previous.call(mat,shader,renderer);
     shader.uniforms.uEntranceHeight=height;
     const position=mat.type==='LineMaterial'?'(position.y<.5?instanceStart:instanceEnd)':'position';
     shader.vertexShader='varying float vEntranceHeight;\n'+shader.vertexShader;
     shader.vertexShader=shader.vertexShader.replace('void main() {',`void main() { vEntranceHeight=(modelMatrix*vec4(${position},1.)).y;`).replace('void main(){',`void main(){ vEntranceHeight=(modelMatrix*vec4(${position},1.)).y;`);
     shader.fragmentShader='uniform float uEntranceHeight; varying float vEntranceHeight;\n'+shader.fragmentShader;
     shader.fragmentShader=shader.fragmentShader.replace(/void main\(\)\s*\{/,`void main(){ float entrance=smoothstep(vEntranceHeight-.2,vEntranceHeight+.2,uEntranceHeight);if(entrance<.005)discard;`);
     shader.fragmentShader=shader.fragmentShader.replace(/}\s*$/,`gl_FragColor.a*=entrance; }`);
    };
    mat.customProgramCacheKey=()=>cache.call(mat)+'-tree-entrance-v1';mat.needsUpdate=true;
    restorers.push(()=>{mat.onBeforeCompile=previous;mat.customProgramCacheKey=cache;mat.transparent=transparent;mat.needsUpdate=true;});
   }
  });
  return()=>restorers.forEach(restore=>restore());
 },[tree,height]);
 useFrame((_,dt)=>{
  const m=motion.current;
  if(m.opening)elapsed.current=0;else if(!m.frozen)elapsed.current+=Math.min(dt,.1);
  const p=Math.min(1,elapsed.current/4.2);
  m.forming=!m.opening&&p<1;
  height.value=m.opening?-5:p>=1?6:-3.6+8*p;
  if(tree.current)tree.current.visible=!m.opening;
  const root=document.querySelector('main');if(root)root.dataset.entranceProgress=p.toFixed(3);
 });
}
