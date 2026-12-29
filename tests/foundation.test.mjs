import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
test('custom glyph inventory',()=>{const names=readdirSync('packages/design-system/icons/icons').filter(x=>x.endsWith('.svg'));assert.equal(names.length,24);const sprite=readFileSync('packages/design-system/icons/sprite.svg','utf8');for(const name of names){assert.ok(sprite.includes(`id="nexus-${name.slice(0,-4)}"`),name);}});
test('base map attribution and disabled unimplemented simulation',()=>{const app=readFileSync('apps/lab/src/main.tsx','utf8');assert.match(app,/openstreetmap.org\/copyright/);assert.match(app,/<button disabled className="run"/);assert.match(app,/No numerical engine/);});
