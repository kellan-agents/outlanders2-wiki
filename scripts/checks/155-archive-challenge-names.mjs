import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const names = read('../../content/reference/names.json');
const picker = read('../../dist/lang.json');
const pages = read('../../dist/pages.json').canonical_pages;
const id = 'Single_W_Sweetroll-2025-12-12';
const page = pages.find(p => p.type === 'levels' && p.id === id);
assert.ok(page, 'Cookie Loops has a published level page');
const key = names.objects[`levels/${id}`];
assert.equal(names.names[key].forms[0]['es-ES'], 'Vueltas de Galleta');
assert.equal(picker.paths[page.path], key, 'the language picker maps the dated challenge page');
assert.equal(picker.names[key].forms[0]['es-ES'], 'Vueltas de Galleta');
assert.equal(Object.keys(names.names).filter(k => k.startsWith('Archive.')).length, 260);
console.log('PASS: dated Archive challenges are indexed by ID and Cookie Loops has its Spanish name.');
