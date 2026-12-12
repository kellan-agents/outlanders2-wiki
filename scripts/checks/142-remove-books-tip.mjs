// PR 142: the "Books alone will not do it" tip is off level pages; the Book, Newspaper and Fun pages keep the facts.
import assert from 'node:assert/strict';import fs from 'node:fs';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
assert.ok(!fs.readFileSync(new URL('../../src/app.js',import.meta.url),'utf8').includes('mapNeedTip'),'tip generator removed');
for(const p of ['challenges/original/cookie-loops/','challenges/redux/legally-safe-ape-island-redux/']){const t=strip(h.render(p));
 assert.ok(!t.includes('Books alone')&&!t.includes('Newspapers can do it without Books'),'no Books tip on '+p);
 assert.ok(/Fun Yes [^]*?Book \(carried\)/.test(t),'needs table still lists Book on '+p)}
assert.ok(strip(h.render('resources/book/')).includes('A Book alone cannot meet Fun.'),'Book page keeps the fact');
assert.ok(strip(h.render('resources/newspaper/')).includes('Newspapers can meet Fun on their own'),'Newspaper page keeps the fact');
console.log('PASS: Books tip removed from level pages; Book and Newspaper pages keep it.');
