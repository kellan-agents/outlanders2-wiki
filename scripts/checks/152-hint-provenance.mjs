// PR 152: every hint records where it came from (an issue number, or a source for maintainer-written hints)
// and when it was added; the page links the issue; a hint that disagrees with the data carries a disputed note.
import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {assembleContent,project} from '../compile-content.mjs';import {harness} from '../render-harness.mjs';
const dir=path.join(project,'content/strategies');
for(const f of fs.readdirSync(dir)){const s=JSON.parse(fs.readFileSync(path.join(dir,f)));assert.deepEqual(Object.keys(s).sort(),['hints','id'],f);
 for(const h of s.hints){assert.ok(h.issue||h.source,f+': provenance');assert.match(h.date,/^\d{4}-\d{2}-\d{2}$/,f)}}
const h=await harness(),cl=h.render('challenges/original/cookie-loops/');
assert.ok(cl.includes('href="https://github.com/kellan/outlanders2-wiki/issues/150">issue 150</a>, 13 Dec 2026'),'Cookie Loops hint links issue 150');
assert.ok(h.render('levels/the-end-of-the-world/').includes('Added 25 Oct 2026'),'maintainer hints show the date only');
assert.ok(!/From wiki maintainers/.test(cl),'no per-level attribution line');
// The validator: provenance and date are required, and a disputed note renders as such.
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'hints-'));
try{fs.cpSync(path.join(project,'content'),path.join(temp,'content'),{recursive:true});fs.copyFileSync(path.join(project,'CONTRIBUTING.md'),path.join(temp,'CONTRIBUTING.md'));
 const f=path.join(temp,'content/strategies/Single_W_Sweetroll-2025-12-12.json'),orig=JSON.parse(fs.readFileSync(f));
 const put=fn=>{const s=structuredClone(orig);fn(s);fs.writeFileSync(f,JSON.stringify(s))};
 put(s=>{delete s.hints[0].issue});assert.throws(()=>assembleContent(temp),/issue number or a source/);
 put(s=>{delete s.hints[0].date});assert.throws(()=>assembleContent(temp),/needs a date/);
 put(s=>{s.hints[0].issue='150'});assert.throws(()=>assembleContent(temp),/issue number in/);
 put(s=>{s.contributor='x'});assert.throws(()=>assembleContent(temp),/Unknown hints-record field/);
 put(s=>{s.hints[0].disputed='The level needs 17 Stone.'});const w=assembleContent(temp);assert.equal(w.datasets.world.strategies.find(x=>x.id===orig.id).hints[0].disputed,'The level needs 17 Stone.');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
const src=fs.readFileSync(path.join(project,'src/app.js'),'utf8');assert.ok(src.includes('<span class="tag amber">Disputed</span>'),'disputed renders');
const guide=fs.readFileSync(path.join(project,'CONTRIBUTING.md'),'utf8');assert.ok(/Checks every number in the hint/.test(guide)&&/`disputed`/.test(guide),'checking step documented');
console.log('PASS: hints record their issue or source and date; disputed hints are kept.');
