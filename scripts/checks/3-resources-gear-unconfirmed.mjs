// PR 3 (fork): gear infoboxes mark uncertainty in one word, not a method note.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
for(const r of ['book','canteen','coat','pendant','ukulele']){
 const s=strip(h.render('resources/'+r+'/'));
 assert.ok(s.includes('unconfirmed'),r+': unconfirmed marker kept');
 assert.ok(!s.includes('how it applies is unverified'),r+': no method note');
 assert.ok(!s.includes('stored value '),r+': no stored-value narration');
}
console.log('PASS: gear infoboxes mark unconfirmed effects in one word');
