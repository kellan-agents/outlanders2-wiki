// PR 97: player report that a Book holds Fun at about 80 and that Newspapers alone take 18 days to meet Fun; both fit the stored values.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const fun=strip(h.render('needs/fun/')),gear=strip(h.render('gear/'));
assert.ok(fun.includes('One a day adds only 5 a day net (about 18 days from empty)')&&fun.includes('which is 55 a day net and under two days from empty'),'worked example from stored values');
assert.ok(fun.includes('Seen in play')&&fun.includes('about 18 days to reach the 90 needed'),'newspaper report on the Fun page');
assert.ok(!strip(h.render('eating/')).includes('about 18 days to reach the 90'),'kept off the eating page');
assert.ok(gear.includes('Gear sets a floor, and every floor is 79.')&&gear.includes('gear alone never meets a need')&&gear.includes('A Book carried by a villager gives a base Fun level of about 80'),'decoded floor rule and the player report on the Gear page');
assert.ok(!gear.includes('raises its cap or slows its fall')&&!gear.includes('has not been read'),'old open wording replaced');
assert.ok(!/about 80/.test(fun)&&!/about 80/.test(strip(h.render('resources/book/'))),'pages use the decoded 79, not the reported 80');
// Level pages: what can meet each need on the map (the Books-alone warning was removed in PR 142) (today's "Legally Safe Ape Island" Redux).
const ape=strip(h.render('challenges/redux/legally-safe-ape-island-redux/'));
assert.ok(/Fun Yes Newspaper , Book \(carried\)/.test(ape),'fun sources on the map');
assert.ok(!ape.includes('Books alone will not do it'),'level pages carry no Books tip (PR 142)');
assert.ok(/Heat Yes [^]*?Bonfire/.test(ape.slice(ape.indexOf('What can meet it here'),ape.indexOf('Available buildings'))),'heat sources include the Bonfire');
const orig=strip(h.render('challenges/original/legally-safe-ape-island/'));
assert.ok(!orig.includes('Books alone will not do it'),'no tip where Books are not buildable');
const book=strip(h.render('resources/book/')),paper=strip(h.render('resources/newspaper/'));
assert.ok(book.includes('A Book alone cannot meet Fun.')&&paper.includes('Newspapers can meet Fun on their own if you make enough'),'tips on the Book and Newspaper pages');
assert.ok(fun.includes('Books alone cannot meet it:')&&fun.includes('one was seen reading three in a day'),'Fun page leads with the insight and shows the newer report');
console.log('PASS: Book base Fun ~80, the 18-day Newspaper sum, and the Books-alone notes on item and Fun pages.');
