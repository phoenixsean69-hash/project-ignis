import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { checkWeather, emptyWeather, makeWeather, inputChecks, saveScenario } from '../apps/lab/src/workspace-model.ts';
test('custom glyph inventory',()=>{const names=readdirSync('packages/design-system/icons/icons').filter(x=>x.endsWith('.svg'));assert.equal(names.length,24);const sprite=readFileSync('packages/design-system/icons/sprite.svg','utf8');for(const name of names){assert.ok(sprite.includes(`id="nexus-${name.slice(0,-4)}"`),name);}});
test('base map attribution and disabled unimplemented simulation',()=>{const map=readFileSync('apps/lab/src/MapView.tsx','utf8');const sim=readFileSync('apps/lab/src/workspaces/Simulation.tsx','utf8');assert.match(map,/openstreetmap.org\/copyright/);assert.match(sim,/<button disabled className="run"/);assert.match(sim,/No numerical engine/);});
test('five workspace modules are wired',()=>{const app=readFileSync('apps/lab/src/main.tsx','utf8');for(const name of ['Geography','Simulation','Atmosphere','Analysis','Validation'])assert.match(app,new RegExp(`workspaces/${name}`));for(const name of ['GeographyExplorer','ScenarioExplorer','Atmosphere','Analysis','Validation'])assert.ok(app.includes(`<${name} `)||app.includes(`<${name}/>`));});
const sample={temperature:'25',humidity:'40',windSpeed:'3',windDirection:'180',observedAt:'2026-12-29T10:00:00Z',source:'Field station'};
test('invalid or empty weather inputs are rejected',()=>{assert.equal(checkWeather(emptyWeather).length,6);assert.ok(checkWeather({...sample,humidity:'101'}).length);assert.ok(checkWeather({...sample,windDirection:'360'}).length);assert.ok(checkWeather({...sample,windSpeed:'-1'}).length);assert.throws(()=>makeWeather(emptyWeather,'w'));});
test('valid observation is converted to a typed record',()=>{assert.deepEqual(checkWeather(sample),[]);const w=makeWeather(sample,'w');assert.equal(w.temperature,25);assert.equal(w.windDirection,180);assert.equal(w.observedAt,'2026-12-29T10:00:00.000Z');});
test('scenario draft requires actual observation and valid horizon',()=>{const w=makeWeather(sample,'w');const s={name:'Study',hours:6,weatherId:'w'};assert.throws(()=>saveScenario(s,[],'s','time'));assert.throws(()=>saveScenario({...s,hours:0},[w],'s','time'));assert.equal(saveScenario(s,[w],'s','time').id,'s');});
test('input readiness cannot claim scientific model is ready',()=>{const w=makeWeather(sample,'w');const checks=inputChecks({name:'Study',hours:6,weatherId:'w'},[w]);assert.equal(checks.filter(x=>x.ok).length,3);assert.equal(checks.find(x=>x.label==='Numerical engine')?.ok,false);});
import { parseGeoJSON, bounds, distance, length, area, boundaryData, moveLayer, restoreGeo } from '../apps/lab/src/geospatial.ts';
const point=(x,y)=>({type:'Feature',geometry:{type:'Point',coordinates:[x,y]},properties:{name:'Field record'}});
test('GeoJSON validates and preserves actual properties',()=>{const d=parseGeoJSON(JSON.stringify({type:'FeatureCollection',features:[point(31,-17),point(32,-18)]}));assert.deepEqual(bounds(d),[[31,-18],[32,-17]]);assert.equal(d.features[0].properties.name,'Field record');});
test('invalid coordinates, CRS and open rings rejected',()=>{assert.throws(()=>parseGeoJSON(JSON.stringify(point(200,-17))));assert.throws(()=>parseGeoJSON(JSON.stringify({...point(31,-17),crs:{}})));assert.throws(()=>parseGeoJSON(JSON.stringify({type:'Polygon',coordinates:[[[31,-17],[32,-17],[32,-18],[31,-18]]]})));});
test('distance and area use geographic units',()=>{assert.ok(Math.abs(distance([0,0],[1,0])-111195)<10);assert.ok(Math.abs(length([[0,0],[1,0],[2,0]])-222390)<20);assert.ok(area([[0,0],[1,0],[1,1],[0,1]])>12e9);assert.equal(area([[0,0]]),0);});
test('boundary closes and measurement stays a line',()=>{const p=[[31,-17],[32,-17],[32,-18]];assert.deepEqual(boundaryData(p,true).features[0].geometry.coordinates[0].at(-1),p[0]);assert.equal(boundaryData(p,false).features[0].geometry.type,'LineString');});
test('saved layers validate and reorder',()=>{const a={id:'a',name:'A',source:'Local',visible:true,opacity:.5,data:parseGeoJSON(JSON.stringify(point(31,-17)))};const b={...a,id:'b'};const s=restoreGeo(JSON.stringify({layers:[a,b],boundary:[]}));assert.deepEqual(moveLayer(s.layers,'b',-1).map(x=>x.id),['b','a']);assert.throws(()=>restoreGeo(JSON.stringify({layers:[a,a],boundary:[]})));});

test('workspace and tool icon mappings preserve accessible text',()=>{
 const app=readFileSync('apps/lab/src/main.tsx','utf8');
 const shared=readFileSync('apps/lab/src/workspaces/shared.tsx','utf8');
 assert.match(app,/tabGlyphs\[t\]/); assert.match(app,/toolGlyphs\[t\]/);
 assert.match(shared,/aria-hidden="true" focusable="false"/);
 for(const label of ['First hour','Previous hour','Next hour','Last hour'])assert.ok(app.includes(`aria-label="${label}" title="${label}"`));
});
test('all literal glyph references resolve to an existing symbol or utility path',()=>{
 const shared=readFileSync('apps/lab/src/workspaces/shared.tsx','utf8');
 const sprite=readFileSync('packages/design-system/icons/sprite.svg','utf8');
 const utility=new Set([...shared.matchAll(/^\s+(\w+):'/gm)].map(m=>m[1]));
 const names=new Set([...sprite.matchAll(/id="nexus-([^"]+)"/g)].map(m=>m[1]));
 for(const u of utility)names.add(u);
 const files=['main.tsx',...readdirSync('apps/lab/src/workspaces').filter(x=>x.endsWith('.tsx')).map(x=>'workspaces/'+x)];
 for(const file of files){const source=readFileSync('apps/lab/src/'+file,'utf8');for(const m of source.matchAll(/(?:<Glyph|<IconLabel) name="([^"]+)"|<EmptyState icon="([^"]+)"/g)){assert.ok(names.has(m[1]??m[2]),`${file}: ${m[1]??m[2]}`);}}
 for(const name of ['terrain','simulation-run','wind-field','chart','model-validation','search','ruler','observed-perimeter','temperature','droplet','compass','calendar','file','check','clock'])assert.ok(names.has(name),name);
});
