// PR 7 (fork): recipe infoboxes do not print internal data-model vocabulary.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
for(const r of ['sawmill','windmill','gingerbread-man-shop']){
 const s=strip(h.render('buildings/'+r+'/'));
 assert.ok(s.includes('per unit'),r+': plain annotation kept');
 assert.ok(!s.includes('>ratio</span>'),r+': no internal vocabulary');
}
console.log('PASS: recipe annotations say per unit, not ratio');
