import {useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
type Motion={x:number;y:number;inside:boolean;hold:boolean};
export function PointerWater({motion,open}:{motion:React.RefObject<Motion>;open:boolean}){
 const lastDrop=useRef(0);
 const material=useRef<THREE.ShaderMaterial>(null);
 const u=useMemo(()=>({uTime:{value:0},uResolution:{value:new THREE.Vector2(1,1)},uPointer:{value:new THREE.Vector2(.5,.5)},uTrail:{value:new THREE.Vector2(.5,.5)},uActive:{value:0},uRipples:{value:Array.from({length:6},()=>new THREE.Vector3(.5,.5,-100))}}),[]);
 useFrame(({clock,size,gl},dt)=>{const m=motion.current,t=clock.elapsedTime;u.uTime.value=t;if(material.current)material.current.uniforms.uTime.value=t;u.uResolution.value.set(size.width*gl.getPixelRatio(),size.height*gl.getPixelRatio());const d=Math.min(dt,.05);u.uTrail.value.lerp(u.uPointer.value,1-Math.exp(-d*2.5));u.uPointer.value.lerp(new THREE.Vector2((m.x+1)/2,(m.y+1)/2),1-Math.exp(-d*26));u.uActive.value=THREE.MathUtils.damp(u.uActive.value,m.inside&&!open?1:0,m.inside?12:2,d);if(material.current)material.current.uniforms.uActive.value=u.uActive.value;if(m.inside&&!open&&t-lastDrop.current>.16){u.uRipples.value.pop();u.uRipples.value.unshift(new THREE.Vector3(u.uPointer.value.x,u.uPointer.value.y,t));lastDrop.current=t;}});

 return <mesh position={[0,0,6]} renderOrder={5} frustumCulled={false}><planeGeometry args={[40,30]}/><shaderMaterial ref={material} uniforms={u} transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} vertexShader={`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`} fragmentShader={`
 uniform float uTime,uActive;uniform vec2 uResolution,uPointer,uTrail;uniform vec3 uRipples[6];
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){vec2 uv=gl_FragCoord.xy/uResolution;vec2 ratio=vec2(uResolution.x/uResolution.y,1.);vec2 p=(uv-uPointer)*ratio;vec2 tail=(uv-uTrail)*ratio;
 float t=uTime;vec2 warp=p+vec2(sin(p.y*15.+t*.8),cos(p.x*13.-t*.6))*.016;
 float spread=exp(-dot(warp*vec2(4.3,5.7),warp*vec2(4.3,5.7)));float linger=exp(-dot(tail*vec2(4.,5.),tail*vec2(4.,5.)));
 float lace=sin(warp.x*66.+sin(warp.y*37.-t*.7)*2.)*sin(warp.y*58.+sin(warp.x*29.+t*.6)*2.);
 float caustic=pow(max(lace,0.),4.5)*spread;float waves=0.;
 for(int i=0;i<6;i++){float age=t-uRipples[i].z;vec2 q=(uv-uRipples[i].xy)*ratio;float radius=age*.22;float dist=length(q+vec2(sin(q.y*28.+t),cos(q.x*25.-t))*.007);float ring=exp(-pow((dist-radius)*115.,2.));float arc=.68+.32*sin(atan(q.y,q.x)*5.+t*.8+float(i));waves+=ring*arc*exp(-age*1.45)*exp(-dist*dist*42.)*smoothstep(0.,.06,age);}
 vec2 cell=floor(uv*uResolution/8.);vec2 grainUV=fract(uv*uResolution/8.)-.5;float grain=exp(-dot(grainUV,grainUV)*40.)*step(.94,hash(cell))*pow(max(sin(t*3.1+hash(cell+1.)*6.28),0.),10.)*spread;
 float core=exp(-dot(p,p)*48000.);float innerHalo=exp(-dot(p,p)*2100.);
 float haze=(spread*.09+linger*.055);vec3 light=vec3(2.8,2.4,1.65)*core+vec3(.62,.69,.43)*innerHalo*.27+vec3(.18,.43,.30)*haze+vec3(.65,.73,.47)*(caustic*.28+waves*.38)+vec3(1.,.88,.58)*grain*.36;
 gl_FragColor=vec4(light,uActive);}`}/></mesh>;
}



