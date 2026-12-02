export function mixMemories<T extends {date:string|null}>(photos:T[]):T[]{
 const dated=photos.filter(p=>p.date),undated=photos.filter(p=>!p.date);
 let seed=photos.length*7919+193;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=undated.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[undated[i],undated[j]]=[undated[j],undated[i]];}
 const slots=Array.from({length:photos.length},(_,i)=>i);
 for(let i=slots.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]];}
 const unknownSlots=new Set(slots.slice(0,undated.length));let d=0,u=0;
 return photos.map((_,i)=>unknownSlots.has(i)?undated[u++]:dated[d++]);
}
