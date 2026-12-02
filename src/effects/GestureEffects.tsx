import {useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Line} from '@react-three/drei';
import * as THREE from 'three';
import type {SceneEvent} from './types';
import {flightFacing} from './flight-facing';
import {fireworkOrigin} from './firework-origin';
function random(seed:number){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}}
const clamp=THREE.MathUtils.clamp;
const smooth=(a:number,b:number,x:number)=>THREE.MathUtils.smoothstep(x,a,b);
function Firework({event,done}:{event:SceneEvent;done:(id:number)=>void}){
 const camera=useThree(state=>state.camera);
 const birth=useRef<number|null>(null),material=useRef<THREE.ShaderMaterial>(null),ended=useRef(false);
 const origin=useMemo(()=>fireworkOrigin(camera,event.origin),[camera,event]);
 const data=useMemo(()=>{const r=random(event.id),v:number[]=[],delay:number[]=[],trail:number[]=[],life:number[]=[],kind:number[]=[];for(let i=0;i<190;i++){const a=r()*Math.PI*2,z=r()*2-1,s=Math.sqrt(1-z*z),speed=i%4===0?2.5:4.7+r()*.8;for(let j=0;j<15;j++){v.push(Math.cos(a)*s*speed,Math.sin(a)*s*speed,z*speed*.5);delay.push(i%4===0?.1:.22);trail.push(j/14);life.push(3.5+r()*.8);kind.push(1);}}for(let j=0;j<35;j++){v.push(0,0,0);delay.push(0);trail.push(j/34);life.push(1);kind.push(0);}return {v:new Float32Array(v),delay:new Float32Array(delay),trail:new Float32Array(trail),life:new Float32Array(life),kind:new Float32Array(kind),p:new Float32Array(kind.length*3)};},[event.id]);
 const uniforms=useMemo(()=>({uTime:{value:0},uOrigin:{value:origin}}),[origin]);
 useFrame(({clock})=>{if(birth.current===null)birth.current=clock.elapsedTime;const t=clock.elapsedTime-birth.current;if(material.current)material.current.uniforms.uTime.value=t;if(t>6.2&&!ended.current){ended.current=true;done(event.id);}});
 return <points name="gesture-fireworks" frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[data.p,3]}/><bufferAttribute attach="attributes-aVelocity" args={[data.v,3]}/><bufferAttribute attach="attributes-aDelay" args={[data.delay,1]}/><bufferAttribute attach="attributes-aTrail" args={[data.trail,1]}/><bufferAttribute attach="attributes-aLife" args={[data.life,1]}/><bufferAttribute attach="attributes-aKind" args={[data.kind,1]}/></bufferGeometry><shaderMaterial ref={material} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} vertexShader={`uniform float uTime;uniform vec3 uOrigin;attribute vec3 aVelocity;attribute float aDelay,aTrail,aLife,aKind;varying float vAlpha,vWarm;
 void main(){vec3 p;float age=uTime-.62-aDelay-aTrail*.24;vWarm=aTrail;
 if(aKind<.5){float launch=uTime-aTrail*.18;float f=clamp(launch/.62,0.,1.);p=mix(vec3(uOrigin.x*.8,-4.2,uOrigin.z),uOrigin,f);p.x+=sin(f*3.14159)*.2;vAlpha=step(0.,launch)*(1.-smoothstep(.62,.86,uTime))*(1.-aTrail)*.8;}
 else{float a=max(0.,age);p=uOrigin+aVelocity*(1.-exp(-a*1.1))/1.1;p.y-=a*a*.23;vAlpha=step(0.,age)*(1.-smoothstep(aLife-1.7,aLife,a))*pow(1.-aTrail*.85,1.8);}
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(aKind<.5?5.:3.4-aTrail*1.8)*min(1.5,12./-mv.z);}
 `} fragmentShader={`varying float vAlpha,vWarm;void main(){float r=length(gl_PointCoord-.5);float a=exp(-r*13.)+.12*exp(-r*5.);vec3 c=mix(vec3(2.7,2.05,1.15),vec3(1.3,.75,.3),vWarm);gl_FragColor=vec4(c,a*vAlpha);}`}/></points>;
}
function curve(points:number[][]){return new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p as [number,number,number]))).getPoints(32);}
function Deer({offset}:{offset:number}){
 const legs=useRef<THREE.Group[]>([]);
 const body=useMemo(()=>Array.from({length:49},(_,i)=>{const t=i/48*Math.PI*2;return new THREE.Vector3(Math.cos(t)*.47,Math.sin(t)*.22,0);}),[]);
 useFrame(({clock})=>legs.current.forEach((g,i)=>{if(g)g.rotation.z=Math.sin(clock.elapsedTime*3.2+i*Math.PI+offset)*.23;}));
 return <group position={[offset,0,0]}>
 <mesh scale={[.45,.2,.15]}><sphereGeometry args={[1,14,10]}/><meshStandardMaterial color="#173b2c" metalness={.6} roughness={.5} transparent opacity={.65} depthWrite={false}/></mesh>
 <Line points={body} color="#c8b580" lineWidth={.8} transparent opacity={.75}/><group position={[0,0,.13]}><Line points={body} color="#817754" lineWidth={.4} transparent opacity={.55}/></group>
 <Line points={curve([[.24,.06,0],[.46,.22,0],[.51,.57,0],[.69,.63,0],[.89,.52,0],[.65,.43,0],[.48,.05,0]])} color="#d5c18b" lineWidth={.9}/>
 <Line points={[[.52,.59,0],[.42,.9,0],[.43,1.18,0]]} color="#dac995" lineWidth={.65}/><Line points={[[.64,.61,.07],[.71,.94,.07],[.68,1.22,.07]]} color="#c4b17d" lineWidth={.6}/>
 {[0,1,2].map(i=><group key={i}><Line points={[[.43,.85+i*.12,0],[.26-i*.018,.96+i*.13,0],[.22-i*.018,1.04+i*.12,0]]} color="#b5a577" lineWidth={.45}/><Line points={[[.7,.88+i*.1,.07],[.83+i*.03,.99+i*.1,.07]]} color="#c3b183" lineWidth={.45}/></group>)}
 {[[-.3,-.13,0],[-.2,-.15,.12],[.25,-.13,0],[.33,-.14,.13]].map((p,i)=><group key={i} ref={g=>{if(g)legs.current[i]=g;}} position={p as [number,number,number]} rotation={[0,0,i%2?.25:-.25]}><Line points={[[0,0,0],[i%2?.18:-.13,-.27,0],[i%2?.07:-.23,-.55,0],[i%2?.22:-.13,-.56,0]]} color="#c4b284" lineWidth={.6}/></group>)}
 <Line points={[[-.42,.09,0],[-.65,.25,0],[-.56,.26,0]]} color="#baa678" lineWidth={.6}/>
 </group>;
}
function SleighModel(){
 const runner=useMemo(()=>curve([[-.6,-.18,0],[-.53,-.39,0],[.5,-.39,0],[.75,-.28,0],[.68,-.12,0],[.52,-.12,0]]),[]);
 return <group><Line points={runner} color="#ddc58d" lineWidth={1}/><group position={[0,0,-.25]}><Line points={runner} color="#9b8b65" lineWidth={.7}/></group><Line points={[[-.5,-.25,0],[-.55,.25,0],[-.36,.05,0],[.4,.04,0],[.6,.26,0],[.62,-.19,0],[-.5,-.25,0]]} color="#c9b680" lineWidth={.9}/><mesh position={[.05,.22,-.08]} scale={[.13,.2,.12]}><sphereGeometry args={[1,12,10]}/><meshStandardMaterial color="#544630" transparent opacity={.8}/></mesh><mesh position={[.1,.49,-.07]}><sphereGeometry args={[.11,12,10]}/><meshStandardMaterial color="#b8a57c" transparent opacity={.75}/></mesh><mesh position={[.07,.61,-.08]} rotation={[0,0,.3]}><coneGeometry args={[.12,.24,10]}/><meshStandardMaterial color="#7d6b46" transparent opacity={.8}/></mesh><Line points={[[.15,.28,.02],[.34,.18,.04],[1.4,.2,.02],[3.8,.1,0]]} color="#b8a775" lineWidth={.4} transparent opacity={.6}/></group>;
}
function pathAt(p:number,d:THREE.Vector2){const distance=(p-.5)*23;return new THREE.Vector3(d.x*distance-d.y*Math.sin(p*Math.PI)*.8,1.6+d.y*distance+Math.sin(p*Math.PI*2)*.55,-1.3-Math.sin(p*Math.PI)*.7);}
function Flight({event,done}:{event:SceneEvent;done:(id:number)=>void}){
 const birth=useRef<number|null>(null),group=useRef<THREE.Group>(null),river=useRef<THREE.Points>(null),snow=useRef<THREE.ShaderMaterial>(null),ended=useRef(false);
 const direction=useMemo(()=>new THREE.Vector2(event.direction?.x??1,event.direction?.y??0).normalize(),[event]);
 const trails=useMemo(()=>{const r=random(event.id),count=1500,p=new Float32Array(count*3),c=new Float32Array(count*3),seed=new Float32Array(count*3);for(let i=0;i<count;i++){seed.set([r(),(r()-.5)*.55,(r()-.5)*1.2],i*3);const k=(1-i/count)*.8+.2;c.set([k*.7,k*.61,k*.4],i*3);}return {p,c,seed};},[event]);
 const flakes=useMemo(()=>{const r=random(event.id+12),p:number[]=[],s:number[]=[];for(let i=0;i<95;i++){const seed=[r(),(r()-.5)*5,(r()-.5)*4];const size=.025+r()*.035;for(let k=0;k<3;k++){const a=k*Math.PI/3;for(const sign of [-1,1]){p.push(Math.cos(a)*size*sign,Math.sin(a)*size*sign,0);s.push(...seed);}}}return {p:new Float32Array(p),s:new Float32Array(s)};},[event]);
 const uniforms=useMemo(()=>({uTime:{value:0},uFade:{value:0},uHead:{value:new THREE.Vector3()},uDirection:{value:direction}}),[direction]);
 useFrame(({clock})=>{if(birth.current===null)birth.current=clock.elapsedTime;const t=clock.elapsedTime-birth.current,p=t/7.5,fade=smooth(0,.7,t)*(1-smooth(5.5,8,t));const head=pathAt(p,direction);
  if(group.current){group.current.position.copy(head);const facing=flightFacing(direction);group.current.scale.x=facing.scaleX;group.current.rotation.z=facing.rotationZ;group.current.rotation.y=.16*Math.sin(p*Math.PI);group.current.traverse(obj=>{if('material' in obj){const materials=Array.isArray(obj.material)?obj.material:[obj.material];for(const mat of materials as THREE.Material[]){if(mat.userData.baseOpacity===undefined)mat.userData.baseOpacity=mat.opacity;mat.opacity=mat.userData.baseOpacity*fade;}}});}
  if(river.current){const pos=river.current.geometry.attributes.position;for(let i=0;i<trails.p.length/3;i++){const along=trails.seed[i*3],point=pathAt(p-along*.38,direction),side=trails.seed[i*3+1];point.x-=direction.y*side;point.y+=direction.x*side+Math.sin(along*30+t*.5)*.05;point.z+=trails.seed[i*3+2];pos.setXYZ(i,point.x,point.y,point.z);}pos.needsUpdate=true;(river.current.material as THREE.PointsMaterial).opacity=fade*.65;}
  if(snow.current){snow.current.uniforms.uTime.value=t;snow.current.uniforms.uFade.value=fade;snow.current.uniforms.uHead.value.copy(head);}
  if(t>8.2&&!ended.current){ended.current=true;done(event.id);}
 });
 return <group name="gesture-sleigh"><group ref={group} scale={.68}><SleighModel/><Deer offset={1.6}/><Deer offset={2.9}/><Deer offset={4.2}/></group><points ref={river} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[trails.p,3]}/><bufferAttribute attach="attributes-color" args={[trails.c,3]}/></bufferGeometry><pointsMaterial size={.018} vertexColors transparent opacity={.5} depthWrite={false} blending={THREE.AdditiveBlending}/></points><lineSegments frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[flakes.p,3]}/><bufferAttribute attach="attributes-aSeed" args={[flakes.s,3]}/></bufferGeometry><shaderMaterial ref={snow} uniforms={uniforms} transparent depthWrite={false} vertexShader={`uniform float uTime,uFade;uniform vec3 uHead;uniform vec2 uDirection;attribute vec3 aSeed;varying float vAlpha;void main(){vec3 p=position;float angle=aSeed.x*6.28+uTime*.14;p.xy=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p.xy;vec2 side=vec2(-uDirection.y,uDirection.x);p+=uHead;p.xy-=uDirection*aSeed.x*7.;p.xy+=side*(aSeed.y+sin(uTime*.6+aSeed.x*8.)*.18);p.z+=aSeed.z;p.y-=uTime*.07;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);vAlpha=uFade*(.25+aSeed.x*.35);}`} fragmentShader={`varying float vAlpha;void main(){gl_FragColor=vec4(.65,.74,.68,vAlpha);}`}/></lineSegments></group>;
}
export function GestureEffects({events,onDone}:{events:SceneEvent[];onDone:(id:number)=>void}){
 return <group>{events.map(event=>event.type==='fireworks'?<Firework key={event.id} event={event} done={onDone}/>:<Flight key={event.id} event={event} done={onDone}/>)}</group>;
}
