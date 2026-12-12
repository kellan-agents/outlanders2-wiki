// PR 144: "What you'll build" lists only what the main objectives require (maintainer feedback on Cookie Loops).
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/&#39;/g,"'").replace(/\s+/g,' ');
const t=strip((h.render('challenges/original/cookie-loops/').match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[''])[0]);
assert.ok(!/for housing|for Food|for Fun|Community|Wellness|Zen Garden|Communal Plaza|\+ 1 spare/.test(t),'no house pick and no need buildings: '+t.slice(0,300));
for(const n of ['Cookie Shop','Windmill','Trading Outpost','Stone Mine'])assert.ok(t.includes(n),n+' required');
assert.ok(/Stone 17 0 17/.test(t)&&/Clay 39 8 31/.test(t),'17 Stone, 39 Clay');
assert.ok(t.includes('beds for 20 villagers')&&t.includes('Houses aren’t in the totals'),'population stated, no house chosen');
console.log('PASS: Cookie Loops plan lists only what the objectives require: 17 Stone, 39 Clay.');
