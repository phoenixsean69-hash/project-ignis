import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareSelection,sourceAwareSegments,meshSelection} from '../apps/lab/src/terrain-core.ts';
import {selectedImageRect,imagePlan,imageUV} from '../apps/lab/src/satellite-core.ts';
const s=prepareSelection([[31.30,-17.30],[31.302,-17.30],[31.302,-17.302],[31.30,-17.302]],256);
test('source-aware mesh is bounded and avoids excessive oversampling',()=>{assert.equal(sourceAwareSegments(s,9.1),8);assert.equal(sourceAwareSegments(s,90),8);assert.throws(()=>sourceAwareSegments(s,0));const large={...s,width:45000,height:40000};assert.equal(sourceAwareSegments(large,9.1),256);assert.equal(sourceAwareSegments(large,200),225);});
test('north-up source crop matches the mesh corner UVs',()=>{const p=imagePlan(s),r=selectedImageRect(s,p),nw=imageUV(s,p,-s.width/2,-s.height/2),se=imageUV(s,p,s.width/2,s.height/2);assert.ok(Math.abs(r.x/p.width-nw[0])<1e-10);assert.ok(Math.abs(1-r.y/p.height-nw[1])<1e-10);assert.ok(Math.abs((r.x+r.width)/p.width-se[0])<1e-10);assert.ok(Math.abs(1-(r.y+r.height)/p.height-se[1])<1e-10);assert.ok(r.width<30&&r.height<30);});
test('surface selection does not alter elevations or triangle geometry',()=>{const grid=Array((s.nx+1)*(s.ny+1)).fill(1150);const mesh=meshSelection(s,grid);assert.equal(mesh.min,1150);assert.equal(mesh.max,1150);const src=readFileSync('apps/lab/src/TerrainView.tsx','utf8');assert.match(src,/new THREE.MeshBasicMaterial/);assert.match(src,/r.terrain.material=r.satelliteMaterial/);assert.match(src,/Source imagery crop/);assert.match(src,/sourceAwareSegments/);});
