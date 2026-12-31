import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {imagePlan,imagePixel,imageUV} from '../apps/lab/src/satellite-core.ts';
const b={west:31.30,east:31.32,north:-17.30,south:-17.32,width:2120,height:2224};
test('imagery tile coordinates, tile budget and URL order',()=>{const p=imagePlan(b);assert.ok(p.tiles.length<=24&&p.tiles.length>0);assert.ok(p.z<=14);for(const t of p.tiles)assert.ok(t.url.endsWith(`/${p.z}/${t.y}/${t.x}.jpg`));const big=imagePlan({...b,east:31.75,south:-17.75,width:48000,height:50000});assert.ok(big.tiles.length<=24&&big.width<=2048&&big.height<=2048);});
test('north-up texture UVs exactly match Web Mercator pixels',()=>{const p=imagePlan(b),nw=imageUV(b,p,-b.width/2,-b.height/2),se=imageUV(b,p,b.width/2,b.height/2),[x,y]=imagePixel(b.west,b.north,p.z);assert.ok(Math.abs(nw[0]-(x-p.x0*256)/p.width)<1e-10);assert.ok(Math.abs(nw[1]-(1-(y-p.y0*256)/p.height))<1e-10);assert.ok(nw[0]<se[0]&&nw[1]>se[1]);for(const v of [...nw,...se])assert.ok(v>=-1e-9&&v<=1+1e-9);});
test('reject invalid imagery bounds',()=>{assert.throws(()=>imagePlan({...b,east:b.west}));assert.throws(()=>imagePlan({...b,north:Infinity}));});
test('satellite presentation preserves source terrain geometry and attribution',()=>{const map=readFileSync('apps/lab/src/MapView.tsx','utf8'),view=readFileSync('apps/lab/src/TerrainView.tsx','utf8');assert.match(map,/Satellite<\/button>/);assert.match(map,/SATELLITE_CREDIT/);assert.match(view,/imageUV\(selection,imagery.plan,mesh.positions\[i\],mesh.positions\[i\+2\]\)/);assert.match(view,/imagery\?\.result===result/);assert.match(view,/Elevation colours until imagery loads/);assert.match(view,/SATELLITE_CREDIT/);});
