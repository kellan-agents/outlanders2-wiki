// PR 128: the Spoilers page leads with what each unseen tournament season brings; the method note is short and at the end.
import fs from 'node:fs';
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),html=h.render('spoilers/'),t=html.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
assert.ok(t.indexOf('Tournament seasons waiting in the files')<t.indexOf('How we tell'),'seasons before the method note');
const {last_updated: date}=JSON.parse(fs.readFileSync(new URL('../../content/spoilers.json',import.meta.url),'utf8'));
const lastUpdated=html.match(/Last updated <time datetime="([^"]+)">\d{1,2} [A-Z][a-z]{2} \d{4}<\/time>/);
assert.equal(lastUpdated?.[1],date,'last-updated date from the spoiler policy');
assert.ok(t.indexOf('Last updated')<t.indexOf('Tournament seasons waiting in the files'),'date before the spoiler list');
assert.doesNotMatch(t,/Holiday/);
assert.match(t,/Imperial Not seen in game yet Imperial-styled Plank House/);assert.match(t,/Egyptian-styled Lumberjacks’ Base/);
console.log('PASS: Spoilers page leads with what each unseen season brings.');
