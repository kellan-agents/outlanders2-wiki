// PR 5 (fork): objectives backlink sections do not narrate themselves.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
for(const r of ['manchamanteles','mead','fondue-312275','stick']){
 const s=strip(h.render('resources/'+r+'/'));
 assert.ok(!s.includes('Required amounts as set in each of'),r+': no meta line');
 assert.ok(s.includes('Level objectives that need'),r+': list kept');
}
console.log('PASS: objectives backlinks carry no meta line');
