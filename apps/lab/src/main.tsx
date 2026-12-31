import { useEffect, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { createRoot } from 'react-dom/client';
import 'maplibre-gl/dist/maplibre-gl.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '../../../packages/design-system/tokens/theme.css';
import sprite from '../../../packages/design-system/icons/sprite.svg?raw';
import './workspace.css';
import { MapView, type FitRequest, type MapPick } from './MapView';
import { TerrainView } from './TerrainView';
import { emptyGeo, restoreGeo, coordinate, boundaryData, bounds, type Coord, type GeoState, type Tool } from './geospatial';
import { initialState, saveScenario } from './workspace-model';
import type { LabState, Scenario } from './workspace-model';
import { Glyph, IconLabel } from './workspaces/shared';
import { GeographyExplorer, GeographyInspector } from './workspaces/Geography';
import { ScenarioExplorer, SimulationInspector } from './workspaces/Simulation';
import { Atmosphere } from './workspaces/Atmosphere';
import { Analysis } from './workspaces/Analysis';
import { Validation } from './workspaces/Validation';
const tabs = ['Geography','Simulation','Atmosphere','Analysis','Validation'] as const;
type Workspace = typeof tabs[number];
const tabGlyphs: Record<Workspace,string>={Geography:'terrain',Simulation:'simulation-run',Atmosphere:'wind-field',Analysis:'chart',Validation:'model-validation'};
const toolGlyphs: Record<Tool,string>={inspect:'search',distance:'ruler',boundary:'observed-perimeter'};
const storageKey='ignis-nexus.lab.n02';
function restoreState():LabState {try {const raw=localStorage.getItem(storageKey);if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed.weather)&&Array.isArray(parsed.scenarios)&&typeof parsed.draft?.name==='string')return parsed as LabState;}}catch{}return initialState;}
function App(){
 const [left,setLeft]=useState(true),[right,setRight]=useState(true),[timeline,setTimeline]=useState(true),[base,setBase]=useState(true),[reset,setReset]=useState(0),[position,setPosition]=useState('—'),[status,setStatus]=useState('Initialising map'),[workspace,setWorkspace]=useState<Workspace>('Geography'),[lw,setLw]=useState(244),[rw,setRw]=useState(294),[hour,setHour]=useState(0),[state,setState]=useState<LabState>(restoreState),[storageError,setStorageError]=useState(false);
 const [geo,setGeo]=useState<GeoState>(()=>{try{return restoreGeo(localStorage.getItem('ignis-nexus.geo.n03'));}catch{return emptyGeo;}}),[geoError,setGeoError]=useState(false),[tool,setTool]=useState<Tool>('inspect'),[measurement,setMeasurement]=useState<Coord[]>([]),[pick,setPick]=useState<MapPick|null>(null),[fit,setFit]=useState<FitRequest>();
 useEffect(()=>{try{localStorage.setItem('ignis-nexus.geo.n03',JSON.stringify(geo));setGeoError(false);}catch{setGeoError(true);}},[geo]);
 function fitMap(b:[Coord,Coord]){setFit({bounds:b,nonce:Date.now()});}
 function mapPick(p:MapPick){if(!coordinate(p.coord))return;if(tool==='distance')setMeasurement(v=>[...v,p.coord]);else if(tool==='boundary')setGeo(v=>({...v,boundary:[...v.boundary,p.coord]}));else setPick(p);}
 function frameStudy(){const b=bounds(boundaryData(geo.boundary,true));if(b)fitMap(b);else setReset(n=>n+1);}
 const [terrainOpen,setTerrainOpen]=useState(false);
 const terrainActive=workspace==='Geography'&&terrainOpen;
 function closeTerrain(){setTerrainOpen(false);frameStudy();}
 const mapWorkspace=workspace==='Geography'||workspace==='Simulation';
 const simulation=workspace==='Simulation';
 const horizon=Number.isInteger(state.draft.hours)&&state.draft.hours>=1&&state.draft.hours<=24?state.draft.hours:6;
 const currentHour=Math.min(hour,horizon);
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));setStorageError(false);}catch{setStorageError(true);}},[state]);
 function updateDraft(draft:Scenario){setState(s=>({...s,draft}));}
 function loadScenario(s:Scenario){updateDraft({name:s.name,hours:s.hours,weatherId:s.weatherId});setHour(0);setWorkspace('Simulation');}
 function resize(side:'left'|'right',e:ReactPointerEvent<HTMLDivElement>){e.preventDefault();const start=e.clientX,original=side==='left'?lw:rw;const move=(event:PointerEvent)=>{const next=Math.max(190,Math.min(420,original+(event.clientX-start)*(side==='left'?1:-1)));side==='left'?setLw(next):setRw(next);};const stop=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',stop);window.removeEventListener('pointercancel',stop);};window.addEventListener('pointermove',move);window.addEventListener('pointerup',stop);window.addEventListener('pointercancel',stop);}
 function splitter(side:'left'|'right'){return <div className="splitter" onPointerDown={e=>resize(side,e)} role="separator" aria-label={`Resize ${side==='left'?'explorer':'inspector'}`} aria-orientation="vertical" tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const delta=(e.key==='ArrowLeft'?-10:10)*(side==='left'?1:-1);(side==='left'?setLw:setRw)(v=>Math.max(190,Math.min(420,v+delta)));}}}/>;}
 return <div className="shell"><div aria-hidden="true" style={{display:'none'}} dangerouslySetInnerHTML={{__html:sprite}}/><header><div className="brand"><Glyph name="wildfire-incident" size={18}/><strong>IGNIS NEXUS</strong><span className="sep"/>Lab</div><span className="muted">Research workspace</span><div className="head-actions">{mapWorkspace&&<><button onClick={()=>setLeft(v=>!v)} aria-pressed={left}>Explorer</button><button onClick={()=>setRight(v=>!v)} aria-pressed={right}>Inspector</button>{simulation&&<button onClick={()=>setTimeline(v=>!v)} aria-pressed={timeline}>Timeline</button>}</>}</div></header><nav className="tabs" aria-label="Workspace">{tabs.map(t=><button key={t} aria-pressed={workspace===t} onClick={()=>{setTerrainOpen(false);setWorkspace(t);}}><IconLabel name={tabGlyphs[t]}>{t}</IconLabel></button>)}</nav>{(storageError||geoError)&&<div className="storage-warning" role="alert">Browser storage is unavailable. Changes will be lost when you reload.</div>}
 {mapWorkspace?<div className="work-area" data-workspace={workspace}>
 {left&&<><aside className="panel explorer" style={{width:lw}}><div className="panel-head"><strong>{simulation?'Scenarios':'Explorer'}</strong><button onClick={()=>setLeft(false)} aria-label="Collapse explorer">−</button></div><div className="panel-body">{simulation?<ScenarioExplorer state={state} onDraft={updateDraft} onSave={()=>setState(s=>({...s,scenarios:[...s.scenarios,saveScenario(s.draft,s.weather,crypto.randomUUID(),new Date().toISOString())]}))} onLoad={loadScenario} onAtmosphere={()=>setWorkspace('Atmosphere')}/>:<GeographyExplorer base={base} onBase={setBase} onReset={frameStudy} geo={geo} onGeo={setGeo} onFit={fitMap}/>}</div></aside>{splitter('left')}</>}
 <main><div className="map-tools"><span className="muted">{simulation?'Scenario study area':terrainActive?'Geography / Terrain':'Geography / Map'}</span><button onClick={terrainActive?closeTerrain:frameStudy}><IconLabel name="study-area">{terrainActive?'Back to map':'Frame study area'}</IconLabel></button>{!simulation&&!terrainActive&&<><span className="geo-tools">{(['inspect','distance','boundary'] as Tool[]).map(t=><button key={t} aria-pressed={tool===t} onClick={()=>setTool(t)}><IconLabel name={toolGlyphs[t]}>{t==='inspect'?'Inspect':t==='distance'?'Distance':'Draw boundary'}</IconLabel></button>)}</span>{tool!=='inspect'&&<><button onClick={()=>tool==='distance'?setMeasurement(v=>v.slice(0,-1)):setGeo(v=>({...v,boundary:v.boundary.slice(0,-1)}))}><IconLabel name="undo">Undo point</IconLabel></button><button onClick={()=>tool==='distance'?setMeasurement([]):setGeo(v=>({...v,boundary:[]}))}><IconLabel name="trash">Clear</IconLabel></button><button onClick={()=>setTool('inspect')}><IconLabel name="check">Finish</IconLabel></button></>}</>}{!simulation&&!terrainActive&&<button className="extract-terrain" disabled={geo.boundary.length<3||tool!=='inspect'} title="Draw a boundary and finish selection before extracting" onClick={()=>setTerrainOpen(true)}><IconLabel name="terrain">Extract 3D</IconLabel></button>}{simulation&&<button aria-pressed={base} onClick={()=>setBase(v=>!v)}><IconLabel name="layers">Basemap</IconLabel></button>}<span className="push muted">{terrainActive?'3D · Local metres':'2D · WGS 84'}</span></div>{terrainActive?<TerrainView boundary={geo.boundary}/>:<MapView showBase={base} onPosition={setPosition} onStatus={setStatus} reset={reset} layers={geo.layers} boundary={geo.boundary} measurement={simulation?undefined:measurement} tool={simulation?'inspect':tool} onPick={simulation?undefined:mapPick} fit={fit}/>} {simulation&&<div className="scenario-caption">Scenario preparation only · No computed fire progression</div>}</main>
 {right&&<>{splitter('right')}<aside className="panel inspector" style={{width:rw}}><div className="panel-head"><strong>{simulation?'Model readiness':'Inspector'}</strong><button onClick={()=>setRight(false)} aria-label="Collapse inspector">−</button></div><div className="panel-body">{simulation?<SimulationInspector state={state} onValidation={()=>setWorkspace('Validation')}/>:<GeographyInspector geo={geo} tool={tool} measurement={measurement} pick={pick}/>}</div></aside></>}
 </div>:workspace==='Atmosphere'?<Atmosphere weather={state.weather} onAdd={w=>setState(s=>({...s,weather:[...s.weather,w]}))} onUse={id=>{setState(s=>({...s,draft:{...s.draft,weatherId:id}}));setWorkspace('Simulation');}}/>:workspace==='Analysis'?<Analysis state={state} onLoad={loadScenario}/>:<Validation state={state} onSimulation={()=>setWorkspace('Simulation')}/>}
 {simulation&&timeline&&<section className="timeline" aria-label="Timeline"><div className="panel-head"><strong><IconLabel name="clock">Scenario timeline</IconLabel></strong><span className="muted">Navigation only · No computed run</span><button onClick={()=>setTimeline(false)} aria-label="Collapse timeline">−</button></div><div className="time-controls"><button onClick={()=>setHour(0)} aria-label="First hour" title="First hour"><Glyph name="first"/></button><button onClick={()=>setHour(Math.max(0,currentHour-1))} aria-label="Previous hour" title="Previous hour"><Glyph name="previous"/></button><button onClick={()=>setHour(Math.min(horizon,currentHour+1))} aria-label="Next hour" title="Next hour"><Glyph name="next"/></button><button onClick={()=>setHour(horizon)} aria-label="Last hour" title="Last hour"><Glyph name="last"/></button><output>T + {String(currentHour).padStart(2,'0')}:00:00</output><div className="time-range"><div className="ticks">{Array.from({length:Math.min(horizon,6)+1},(_,i)=> <span key={i}>{Math.round(i*horizon/Math.min(horizon,6))}h</span>)}</div><input aria-label="Scenario hour" type="range" min={0} max={horizon} step={1} value={currentHour} onChange={e=>setHour(Number(e.target.value))}/></div></div></section>}
 <footer><span>{terrainActive?'Terrain extraction':mapWorkspace?status:workspace}</span><span className="muted">N03B.2 · Research only</span><span className="push mono">{mapWorkspace?position:`${state.weather.length} weather records · ${state.scenarios.length} drafts`}</span></footer></div>
}
createRoot(document.getElementById('root')!).render(<App/>);
