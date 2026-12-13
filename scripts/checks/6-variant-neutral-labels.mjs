// PR 6 (fork): variant rows do not leak internal debug names onto reader pages.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
for(const r of ['brick-road-116136','fountain-105739','playground']){
 const s=strip(h.render('buildings/'+r+'/'));
 assert.ok(s.includes('Variant · '),r+': neutral variant label kept');
 assert.ok(!/zNonRecycle|zFake|zWatch|_Halloween ·|_base ·/.test(s),r+': no internal name');
}
console.log('PASS: variant rows use neutral labels, no internal names');
