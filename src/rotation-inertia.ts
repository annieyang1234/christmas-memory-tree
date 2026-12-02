export const AUTO_ROTATION_SPEED=.12;
export class RotationInertia{
 velocity=AUTO_ROTATION_SPEED;
 private target=AUTO_ROTATION_SPEED;private lastPush=-Infinity;private direction=1;
 resetToSlow(){this.lastPush=-Infinity;this.target=this.direction*AUTO_ROTATION_SPEED;this.velocity=this.target;}
 push(delta:number,time:number){
  if(Math.abs(delta)<.001)return;
  const interval=time-this.lastPush;
  const dt=interval>.015&&interval<.6?interval:1/30;
  this.target=Math.max(-7.5,Math.min(7.5,delta/dt));
  this.lastPush=time;this.direction=Math.sign(delta);
 }
 step(dt:number,time:number,mouseSpeed?:number):number{
  dt=Math.max(0,Math.min(.1,dt));
  const driven=time-this.lastPush<.17;
  const target=driven?this.target:mouseSpeed??this.direction*AUTO_ROTATION_SPEED;
  const rate=driven?15:mouseSpeed!==undefined?5:.85;
  this.velocity+=(target-this.velocity)*(1-Math.exp(-rate*dt));
  return this.velocity*dt;
 }
}
