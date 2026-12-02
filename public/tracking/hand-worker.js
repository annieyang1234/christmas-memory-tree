/* MediaPipe runs in a classic worker so its local WASM loader can use importScripts. */
let task;
self.onmessage=async({data})=>{
 if(data.type==='init'){
  try{
   importScripts('/tracking/vision_bundle.js');
   const files=await Vision.FilesetResolver.forVisionTasks('/tracking/wasm');
   task=await Vision.HandLandmarker.createFromOptions(files,{
    canvas:new OffscreenCanvas(640,480),
    baseOptions:{modelAssetPath:'/tracking/hand_landmarker.task',delegate:'CPU'},
    runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.6,minHandPresenceConfidence:.6,minTrackingConfidence:.6
   });
   self.postMessage({type:'ready'});
  }catch(error){self.postMessage({type:'error',message:String(error)});}
 }else if(data.type==='frame'){
  try{
   const result=task.detectForVideo(data.bitmap,data.time);
   self.postMessage({type:'result',result,time:data.time});
  }catch(error){self.postMessage({type:'error',message:String(error)});}
  finally{data.bitmap.close();}
 }
};
