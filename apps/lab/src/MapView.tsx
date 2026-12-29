import { useEffect, useRef, useState } from 'react';
import maplibregl, { type Map as LibreMap } from 'maplibre-gl';
const studyCenter: [number, number] = [31.33, -17.30];
export function MapView({showBase,onPosition,onStatus,reset}:{showBase:boolean;onPosition:(p:string)=>void;onStatus:(p:string)=>void;reset:number}){
 const node=useRef<HTMLDivElement>(null), map=useRef<LibreMap|null>(null), initialBase=useRef(showBase);
 const [failure,setFailure]=useState('');
 useEffect(()=>{if(!node.current)return;let instance:LibreMap;try{instance=new maplibregl.Map({container:node.current,center:studyCenter,zoom:10,style:{version:8,sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'}},layers:[{id:'background',type:'background',paint:{'background-color':'#212320'}},{id:'basemap',type:'raster',source:'osm',layout:{visibility:initialBase.current?'visible':'none'}}]},attributionControl:{compact:false}});}catch{setFailure('Map initialisation failed. Check WebGL and browser hardware acceleration.');onStatus('Map unavailable');return;}
 map.current=instance;instance.addControl(new maplibregl.NavigationControl({showCompass:true}),'top-right');instance.addControl(new maplibregl.ScaleControl({unit:'metric'}),'bottom-left');instance.on('load',()=>{onStatus('Map initialised');});instance.on('error',()=>{onStatus('Map source unavailable or interrupted');});instance.on('mousemove',e=>onPosition(`${e.lngLat.lat.toFixed(5)}°, ${e.lngLat.lng.toFixed(5)}°`));const observer=new ResizeObserver(()=>instance.resize());observer.observe(node.current);return()=>{observer.disconnect();instance.remove();map.current=null;};},[onPosition,onStatus]);
 useEffect(()=>{initialBase.current=showBase;const m=map.current;if(!m)return;const apply=()=>{if(m.getLayer('basemap'))m.setLayoutProperty('basemap','visibility',showBase?'visible':'none');};if(m.isStyleLoaded())apply();else m.once('load',apply);return()=>{m.off('load',apply);};},[showBase]);
 useEffect(()=>{if(reset)map.current?.jumpTo({center:studyCenter,zoom:10,bearing:0,pitch:0});},[reset]);
 return <div className="map-frame"><div className="map" ref={node}/>{failure&&<div className="map-error" role="alert">{failure}</div>}</div>
}
