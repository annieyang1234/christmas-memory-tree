export function flightFacing(direction:{x:number;y:number}){
 const facing=direction.x<0?-1:1;
 const bank=Math.atan2(direction.y,Math.abs(direction.x))*facing;
 return {scaleX:.68*facing,rotationZ:Math.max(-.38,Math.min(.38,bank))};
}
