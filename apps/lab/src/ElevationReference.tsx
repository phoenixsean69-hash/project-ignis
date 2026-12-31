import { useEffect, useRef, useState } from 'react';
export type ElevationPick={lat:number;lon:number;height:number};
export function ElevationReference({point}:{point:ElevationPick}){
 const [status,setStatus]=useState(''),[busy,setBusy]=useState(false);const pending=useRef<AbortController|null>(null);
 useEffect(()=>()=>pending.current?.abort(),[]);
 async function compare(){pending.current?.abort();const c=new AbortController();pending.current=c;setBusy(true);setStatus('');const timer=setTimeout(()=>c.abort(),12000);
 try{const u=new URL('https://api.open-meteo.com/v1/elevation');u.searchParams.set('latitude',String(point.lat));u.searchParams.set('longitude',String(point.lon));const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(`HTTP ${r.status}`);const data=await r.json();const h=data?.elevation?.[0];if(typeof h!=='number'||!Number.isFinite(h))throw Error('No valid reference elevation');if(pending.current===c)setStatus(`Copernicus: ${h.toFixed(1)} m | Mesh − reference: ${(point.height-h).toFixed(1)} m`);}
 catch(e){if(pending.current===c)setStatus(`Reference unavailable: ${e instanceof Error?e.message:'request failed'}`);}
 finally{clearTimeout(timer);if(pending.current===c){pending.current=null;setBusy(false);}}}
 return <div className="terrain-reference"><span>Mesh: {point.height.toFixed(1)} m · {point.lat.toFixed(5)}°, {point.lon.toFixed(5)}°</span><button disabled={busy} onClick={()=>void compare()}>{busy?'Checking…':'Compare elevation'}</button>{status&&<span role="status">{status}</span>}<span>Optional research-only lookup sends the selected coordinates to <a href="https://open-meteo.com/en/docs/elevation-api" target="_blank" rel="noreferrer">Open-Meteo</a> / <a href="https://doi.org/10.5270/ESA-c5d3d65" target="_blank" rel="noreferrer">Copernicus GLO-90 (90 m)</a>. Different resolution, surface and vertical datum may contribute to differences; this is not ground-truth validation.</span></div>;
}
