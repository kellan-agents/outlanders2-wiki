// PR 159: UI clean-up agent batch 1. Recipe ratios show at most one decimal; level tables print a dash for
// unknown cells; gear rows say "raises base X by N (unconfirmed)".
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const stew=strip(h.render('food/stew/'));
assert.ok(stew.includes('for every 15 Stew')&&!stew.includes('14.993'),'stew: stick ratio rounds to a whole number');
assert.ok(!/\d+\.\d{2,}/.test(stew),'stew: no multi-decimal quantity');
const hide=strip(h.render('resources/animal-hide/'));assert.ok(hide.includes('1.3 Glass Pane (each)')&&!hide.includes('1.333'),'outpost amounts: one decimal');
for(const r of ['levels/','campaigns/campaign-1/','campaigns/campaign-2/']){const s=strip(h.render(r));
 for(const w of ['Not recorded','Not decoded','Not set'])assert.ok(!s.includes(w),r+': no "'+w+'" cells')}
const gear=h.pages.filter(p=>p.type==='resources').map(p=>strip(h.render(p.route||('resources/'+p.id+'/')))).filter(s=>s.includes('raises base'));
assert.ok(gear.length>=3,'gear pages found: '+gear.length);
for(const s of gear){assert.ok(/raises base \w+ by \d+(\.\d+)? \(unconfirmed\)/.test(s),'gear wording');assert.ok(!/stored value|how it applies is unverified|\(\d+; unconfirmed\)/.test(s),'old gear wording')}
console.log('PASS: one-decimal ratios, dashes in level tables, plain gear wording.');
