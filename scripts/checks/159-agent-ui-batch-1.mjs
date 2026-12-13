// PR 159: UI clean-up agent batch 1. Recipe ratios show at most one decimal; level tables print a dash for
// unknown cells. (Gear wording moved to check 160.)
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const stew=strip(h.render('food/stew/'));
assert.ok(stew.includes('for every 15 Stew')&&!stew.includes('14.993'),'stew: stick ratio rounds to a whole number');
assert.ok(!/\d+\.\d{2,}/.test(stew),'stew: no multi-decimal quantity');
const hide=strip(h.render('resources/animal-hide/'));assert.ok(hide.includes('1.3 Glass Pane (each)')&&!hide.includes('1.333'),'outpost amounts: one decimal');
for(const r of ['levels/','campaigns/campaign-1/','campaigns/campaign-2/']){const s=strip(h.render(r));
 for(const w of ['Not recorded','Not decoded','Not set'])assert.ok(!s.includes(w),r+': no "'+w+'" cells')}
console.log('PASS: one-decimal ratios, dashes in level tables.');
