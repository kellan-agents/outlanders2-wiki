// PR 161: UI clean-up agent batch 2. Short map caption that keeps the orientation; no "Required amounts as set
// in each of N levels" line; building variants labelled by what differs, never by internal names.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const all=h.pages.map(p=>[p,strip(h.render(p.route||(p.type+'/'+p.id+'/')))]);
for(const [p,s] of all){assert.ok(!s.includes('Our own drawing from the level file'),p.id+': old map caption');assert.ok(!s.includes('Required amounts as set in each of'),p.id+': objectives meta line')}
const map=strip(h.render('levels/FAST_Tutorial01/'));assert.ok(map.includes('Seen from above, facing the same way as the game’s camera at the start.'),'map caption keeps orientation');
let variants=0;for(const [p,s] of all.filter(([p])=>p.type==='buildings')){const i=s.indexOf('Other versions of this building');if(i<0)continue;variants++;const seg=s.slice(i,i+200);
 assert.ok(/(Halloween version|Older version|Birds of Paradise|Other version) · \d+/.test(seg),p.id+': variant label');assert.ok(!/\bz(NonRecycle|NR|Fake)\b|_base|_Halloween/.test(seg),p.id+': internal name in variant row')}
assert.ok(variants>=20,'variant pages: '+variants);
console.log('PASS: short map caption, no objectives meta line, plain variant labels.');
