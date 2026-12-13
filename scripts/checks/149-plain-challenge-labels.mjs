// PR 149: challenge pages use plain labels: no "Ran live · in the archive" or "Downloaded challenge" tags,
// a correct article, no repeated first-run date, and "running now" mid-line.
import assert from 'node:assert/strict';import fs from 'node:fs';import {harness} from '../render-harness.mjs';
const dist=p=>fs.readFileSync(new URL('../../dist/'+p,import.meta.url),'utf8'),h=await harness();
assert.ok(!/Ran live|in the archive<\/span>|Downloaded challenge/.test(dist('levels/index.html')+h.render('challenges/original/cookie-loops/')),'old labels gone');
assert.ok(/<td><span class="tag ">Released<\/span><\/td>/.test(dist('levels/index.html')),'table says Released');
const cl=h.render('challenges/original/cookie-loops/');assert.ok(cl.includes('Cookie Loops is an Original challenge. It comes back every 364 days.'),'intro');
assert.ok(!/is a Original|is a Redux/.test(cl),'article');
const stf=h.render('challenges/redux/save-the-forests-redux/');assert.ok(stf.includes('data-inline="1">next run ')||/data-inline="1">running now/.test(stf),'inline next run');
assert.ok(!/next run (<[^>]+>)?Running now/.test(cl+stf),'no "next run Running now"');
assert.ok(/txt=r<=t\?'r'\+txt\.slice\(1\):'next run '\+txt/.test(fs.readFileSync(new URL('../../src/page.js',import.meta.url),'utf8')),'browser refresh matches');
console.log('PASS: plain labels on challenge pages.');
