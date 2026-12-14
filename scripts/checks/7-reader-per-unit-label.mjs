// PR 7 (fork): recipe infoboxes carry no internal data-model vocabulary.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
for(const r of ['sawmill','windmill','gingerbread-man-shop','canteen-factory']){
 const s=strip(h.render('buildings/'+r+'/'));
 assert.ok(!s.includes('>ratio</span>'),r+': no internal vocabulary');
 assert.ok(!s.includes('>per unit</span>'),r+': ratio recipes carry no wrong unit label');
}
const ck=strip(h.render('buildings/cookie-shop/'));assert.ok(ck.includes('per cycle'),'cycle recipes keep “per cycle”');
console.log('PASS: recipe annotations carry no internal vocabulary');
