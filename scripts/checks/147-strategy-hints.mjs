// PR 147: the level strategy template is a list of hints, each with optional evidence.
import assert from 'node:assert/strict';import fs from 'node:fs';import {harness} from '../render-harness.mjs';
const root=new URL('../../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8');
const form=read('.github/ISSUE_TEMPLATE/level-strategy.yml'),ids=[...form.matchAll(/^\s+id: (\w+)/gm)].map(m=>m[1]);
assert.deepEqual(ids,['level','hints','evidence','terms'],'form fields');
assert.ok(!/id: evidence[\s\S]*?required: true[\s\S]*?id: terms/.test(form),'evidence is optional');
for(const f of fs.readdirSync(new URL('content/strategies/',root))){const s=JSON.parse(read('content/strategies/'+f));
 assert.ok(s.hints.length&&s.hints.every(h=>h.text.trim()),f);for(const k of ['summary','build_order','pitfalls','status'])assert.ok(!(k in s),f+' still has '+k)}
const h=await harness(),page=h.render('levels/the-end-of-the-world/'),sec=page.match(/<section class="rule-section strategy">[\s\S]*?<\/section>/)[0];
assert.equal((sec.match(/<li>/g)||[]).length,3,'three hints');assert.equal((sec.match(/Evidence: /g)||[]).length,2,'evidence only where given');
assert.ok(!/Suggested build order|Watch out for|Community · /.test(sec),'old layout gone');
assert.ok(sec.includes('title=Hints%3A%20The%20End%20of%20the%20World'),'form title');
assert.ok(h.render('levels/middle-ground/').includes('Share a hint for this level'),'empty state');
// Hints sit at the very end of the page, below the edit links, like comments.
const tail=page.slice(page.indexOf('Suggest an edit'));assert.ok(page.indexOf('Suggest an edit')>0&&tail.includes('<h2>Hints</h2>'),'hints below the edit links');
assert.ok(page.indexOf('<h2>Hints</h2>')>page.indexOf('Sources & research notes for this page'),'hints below the sources link');
console.log('PASS: level hints with optional evidence.');
