// PR 154: plant pages don't explain how their Biomes table was built, don't show an empty planting-list
// section, and give wild density in grid units in both the infobox and the table.
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
const dist=new URL('../../dist/buildings/',import.meta.url).pathname;let plants=0;
for(const d of fs.readdirSync(dist)){const f=path.join(dist,d,'index.html');if(!fs.existsSync(f))continue;const s=fs.readFileSync(f,'utf8');if(!s.includes('id="biomes"'))continue;plants++;
 assert.ok(!/Sandbox biomes that let you plant it|No matching scenario planting list|sandbox build list/.test(s),d);
 assert.ok(!/\d per tile\)/.test(s),d+': wild density per tile')}
assert.ok(plants>=30,'plant pages checked: '+plants);
const c=fs.readFileSync(path.join(dist,'cypress-tree/index.html'),'utf8');assert.ok(c.includes('Wetlands')&&c.includes('0.12 per grid unit'),'Cypress Tree');
const willow=fs.readFileSync(path.join(dist,'willow-tree/index.html'),'utf8');
assert.ok(!willow.includes('Where it can be planted'),'plant with no planting scenarios');
console.log('PASS: plant Biomes sections without method notes or empty planting lists.');
