// "What you'll build" on level pages, from src/planner.js via plannerInput() in src/app.js.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' ');
const html=h.render('challenges/original/cookie-loops/'),sec=(html.match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[''])[0],t=strip(sec);
assert.ok(t.includes('What you’ll build'),'section present');
assert.ok(t.includes('Winter Cabin ×6'),'6 Winter Cabins');
const row=n=>(sec.match(new RegExp(`<tr><td[^>]*>(?:<a[^>]*>)?${n}(?:</a>)?</td>([\\s\\S]*?)</tr>`))||[])[1]||'',cells=n=>strip(row(n)).trim().split(' ');
assert.deepEqual(cells('Stone').slice(0,2),['41','0'],'Stone 41, start 0: '+strip(row('Stone')));
assert.deepEqual(cells('Clay').slice(0,2),['39','8'],'Clay 39, start 8');
assert.deepEqual(cells('Plank').slice(0,2),['61','0'],'Plank 61, start 0 (no salvage)');
assert.deepEqual(cells('Log').slice(0,2),['140','8'],'Log 140, start 8');
assert.ok(/Build order: Lumberjacks’ Base|Build order: Lumberjacks' Base/.test(t),'build order starts with the Lumberjacks’ Base: '+t.slice(t.indexOf('Build order'),t.indexOf('Build order')+80));
const table1=(sec.match(/<tbody>([\s\S]*?)<\/tbody>/)||[])[1]||'';for(const tr of table1.split('</tr>').filter(x=>x.includes('<td')))assert.ok(/<td[^>]*><a href="[^"]*\/buildings\//.test(tr),'building rows link to building pages: '+strip(tr));
assert.ok(!strip(h.render('challenges/redux/incredible-fruit-race-redux/')).includes('What you’ll build'),'no section when no objective is covered (Review Focus 3)');
console.log('PASS: What you’ll build on Cookie Loops (41 Stone, 39 Clay, 61 Plank, 140 Log) and omitted where no objective is covered.');
