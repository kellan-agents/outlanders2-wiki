// PR 4 (fork): level map captions do not narrate how the map was drawn.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
for(const r of ['levels/Level06A/','levels/FAST_Tutorial01/']){
 const s=strip(h.render(r));
 assert.ok(!s.includes('Our own drawing from the level file'),r+': no method note');
 assert.ok(s.includes('Map redrawn from the level file.'),r+': one-line caption');
}
console.log('PASS: level map captions are one line');
