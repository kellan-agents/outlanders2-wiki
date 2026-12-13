import assert from 'node:assert/strict';
import {harness} from '../render-harness.mjs';

const site=await harness();
const plant=site.render('plants/cypress-tree/');
assert.match(plant,/<a href="#level-availability">3 levels<\/a>/);
const availability=plant.match(/<section class="rule-section" id="level-availability">[\s\S]*?<\/section>/)?.[0];
assert.ok(availability);
assert.match(availability,/Oona(?:&[a-z#0-9]+;|')s Potion/);
for(const [slug,name] of [['clause','Clause'],['copies','Copies'],['chaos','Chaos']]){
 assert.ok(availability.includes(`href="/levels/${slug}/">${name}</a>`));
 assert.match(site.render(`levels/${slug}/`),/You can also plant <a href="\/plants\/cypress-tree\/">Cypress Tree<\/a>/);
}
assert.doesNotMatch(site.render('levels/seventeen/'),/You can also plant/);
assert.match(site.render('verification/plants/cypress-tree/'),/Maintainer report in chat, 13 December 2026/);
console.log('PASS: Cypress planting backlinks match the three reported story levels.');
