import { imagePlan, type SatelliteBounds } from './satellite-core';
export async function loadSatellite(bounds:SatelliteBounds,signal:AbortSignal,onProgress:(done:number,total:number)=>void){
 const plan=imagePlan(bounds),canvas=document.createElement('canvas');canvas.width=plan.width;canvas.height=plan.height;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Satellite texture canvas unavailable.');
 const ctrl=new AbortController(),stop=()=>ctrl.abort();signal.addEventListener('abort',stop,{once:true});if(signal.aborted)ctrl.abort();const timer=setTimeout(stop,45000);
 let done=0;try{onProgress(0,plan.tiles.length);for(let i=0;i<plan.tiles.length;i+=4){await Promise.all(plan.tiles.slice(i,i+4).map(async tile=>{const response=await fetch(tile.url,{mode:'cors',signal:ctrl.signal});if(!response.ok)throw Error(`Satellite tile HTTP ${response.status}`);const bmp=await createImageBitmap(await response.blob());try{if(ctrl.signal.aborted)throw Error('Imagery request cancelled.');if(bmp.width!==256||bmp.height!==256)throw Error('Unexpected satellite tile dimensions.');ctx.drawImage(bmp,(tile.x-plan.x0)*256,(tile.y-plan.y0)*256);onProgress(++done,plan.tiles.length);}finally{bmp.close();}}));}return {canvas,plan};}finally{ctrl.abort();clearTimeout(timer);signal.removeEventListener('abort',stop);}
}
export type SatelliteImage=Awaited<ReturnType<typeof loadSatellite>>;
