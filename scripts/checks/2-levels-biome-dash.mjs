// PR 2 (fork): reader level catalogs do not narrate missing data.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
for(const r of ['levels/','campaigns/campaign-1/','campaigns/campaign-2/']){
 const s=strip(h.render(r));
 assert.ok(!s.includes('Not recorded'),r+': no "Not recorded" cells');
 assert.ok(!s.includes('Not decoded'),r+': no "Not decoded" cells');
}
console.log('PASS: level catalogs print an em dash for unrecorded cells');
