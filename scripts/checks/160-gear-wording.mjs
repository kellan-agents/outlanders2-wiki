// PR 160: gear rows say "raises Fun by 79", with no "base" and no "(unconfirmed)" note.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const gear=h.pages.filter(p=>p.type==='resources').map(p=>strip(h.render(p.route||('resources/'+p.id+'/')))).filter(s=>s.includes('Gear effect')&&!s.includes('Gear effect walk'));
assert.ok(gear.length>=3,'gear pages found: '+gear.length);
for(const s of gear){assert.ok(/raises \w+ by \d+(\.\d+)?/.test(s),'gear wording');assert.ok(!/raises base|\(unconfirmed\)|stored value|how it applies is unverified/.test(s),'old gear wording')}
console.log('PASS: gear rows read "raises <need> by <n>".');
