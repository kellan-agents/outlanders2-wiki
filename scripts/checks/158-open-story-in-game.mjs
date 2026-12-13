import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const storyLinks = (page) => {
  const html = readFileSync(new URL(`../../dist/${page}/index.html`, import.meta.url), 'utf8');
  return [...html.matchAll(/href="(outlanders2:[^"]+)">Open story in game<\/a>/g)].map((match) => match[1]);
};

const cory = 'outlanders2://story/2/2';
assert.deepEqual(storyLinks('levels/dad-s-woodlot'), [cory]);
assert.deepEqual(storyLinks('levels/mom-s-gardens'), [cory]);
assert.deepEqual(storyLinks('levels/storefront'), ['outlanders2://story/1/6']);
assert.deepEqual(storyLinks('levels/seventeen'), ['outlanders2://story/3/1']);
assert.ok(storyLinks('campaigns/campaign-2').includes(cory));
assert.deepEqual(storyLinks('challenges/original/holiday-shores'), []);

console.log('PASS: campaign pages and level guides link to the matching game story.');
