type Point={x:number;y:number};
export function drawHands(canvas:HTMLCanvasElement|null,hands:Point[][],pointing:Set<number>,width:number,height:number){
 if(!canvas)return;
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
 const ctx=canvas.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,width,height);
 const chains=[[0,1,2,3,4],[0,5,6,7,8],[5,9,13,17,0],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
 hands.forEach((hand,index)=>{if(hand.length!==21)return;ctx.lineWidth=2;ctx.strokeStyle='#79988a99';for(const chain of chains){ctx.beginPath();chain.forEach((i,j)=>{const p=hand[i];j?ctx.lineTo(p.x*width,p.y*height):ctx.moveTo(p.x*width,p.y*height);});ctx.stroke();}
  hand.forEach((p,j)=>{const tip=[4,8,12,16,20].includes(j);ctx.beginPath();ctx.arc(p.x*width,p.y*height,tip?5:3.5,0,Math.PI*2);ctx.fillStyle=tip?'#edddb0':'#b3c9ad';ctx.fill();ctx.strokeStyle='#203b2a';ctx.lineWidth=1;ctx.stroke();});
  if(pointing.has(index)){ctx.strokeStyle='#e1d1a0';ctx.lineWidth=4;ctx.beginPath();[0,5,6,7,8].forEach((i,j)=>{const p=hand[i];j?ctx.lineTo(p.x*width,p.y*height):ctx.moveTo(p.x*width,p.y*height);});ctx.stroke();const p=hand[8],x=p.x*width,y=p.y*height;ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fillStyle='#f1e0ab';ctx.fill();}
 });canvas.dataset.pointingCount=String(pointing.size);canvas.dataset.jointCount=String(hands.filter(h=>h.length===21).length*21);
}
