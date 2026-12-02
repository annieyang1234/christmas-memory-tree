export type SceneCue={type:'fireworks'|'sleigh';direction?:{x:number;y:number};origin?:{x:number;y:number}};
export type SceneEvent=SceneCue&{id:number};
