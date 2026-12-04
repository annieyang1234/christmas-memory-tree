export function photoInterval(speed:number){return Math.max(.32,2.4/(1+Math.abs(speed)*1.8));}
export function drawProgress(progress:number,rotation:number){return Math.min(1,progress+Math.abs(rotation)/(Math.PI*2.8));}
