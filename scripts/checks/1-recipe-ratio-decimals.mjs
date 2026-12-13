// PR 1 (fork): reader pages show recipe ratios with at most one decimal.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const stew=strip(h.render('food/stew/'));
assert.ok(stew.includes('for every 15 Stew'),'stew: stick ratio rounds to whole');
assert.ok(!stew.includes('14.993'),'stew: no thousandth-precision ratio');
assert.ok(!/\d+\.\d{2,}/.test(stew),'stew: no multi-decimal quantity on the page');
const hide=strip(h.render('resources/animal-hide/'));
assert.ok(hide.includes('1.3 Glass Pane (each)'),'trading outpost infobox: one decimal');
assert.ok(!hide.includes('1.333'),'no thousandth-precision amounts');
console.log('PASS: recipe ratios on reader pages show one decimal');
