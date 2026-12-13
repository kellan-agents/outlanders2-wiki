import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';
import {assembleContent,project} from './compile-content.mjs';import {harness} from './render-harness.mjs';
const baseline=assembleContent();assert.ok(baseline.count>=561);
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'outlands-content-'));
try{
 fs.cpSync(path.join(project,'content'),path.join(temp,'content'),{recursive:true});fs.copyFileSync(path.join(project,'CONTRIBUTING.md'),path.join(temp,'CONTRIBUTING.md'));
 const manifest=JSON.parse(fs.readFileSync(path.join(temp,'content/collections.json'))),file=path.join(temp,'content',manifest.rules.buildings[0]),original=fs.readFileSync(file,'utf8'),x=JSON.parse(original);
 x.max_workers=-1;fs.writeFileSync(file,JSON.stringify(x));assert.throws(()=>assembleContent(temp),/invalid max_workers/);fs.writeFileSync(file,original);
 const level=path.join(temp,'content',manifest.world.levels[0]),oldLevel=fs.readFileSync(level,'utf8'),l=JSON.parse(oldLevel);l.scenario.primary_objective_count+=1;fs.writeFileSync(level,JSON.stringify(l));assert.throws(()=>assembleContent(temp),/primary count/);fs.writeFileSync(level,oldLevel);
 const observation=path.join(temp,'content/observations/clay-pit-late-start.json'),oldObs=fs.readFileSync(observation,'utf8'),o=JSON.parse(oldObs);o.target.id='missing';fs.writeFileSync(observation,JSON.stringify(o));assert.throws(()=>assembleContent(temp),/Unknown observation target/);fs.writeFileSync(observation,oldObs);
 const bakery=path.join(temp,'content/buildings/57395.json'),oldBakery=fs.readFileSync(bakery,'utf8'),bk=JSON.parse(oldBakery);bk.gameplay.output_capacity.count=0;fs.writeFileSync(bakery,JSON.stringify(bk));assert.throws(()=>assembleContent(temp),/output_capacity/);const bk2=JSON.parse(oldBakery);bk2.gameplay.recipe_per_cycle.evidence.kind='guess';fs.writeFileSync(bakery,JSON.stringify(bk2));assert.throws(()=>assembleContent(temp),/gameplay evidence/);fs.writeFileSync(bakery,oldBakery);
 {const ch=await import(new URL('./changelog.mjs',import.meta.url));assert.ok(ch.validate(),'current fragments validate');const udir=path.join(temp,'changelog/unreleased');fs.mkdirSync(udir,{recursive:true});fs.writeFileSync(path.join(udir,'99-bad.md'),'one\n\ntwo\n');assert.throws(()=>ch.validate(temp),/one paragraph/);fs.writeFileSync(path.join(udir,'99-bad.md'),'');assert.throws(()=>ch.validate(temp),/Empty changelog fragment/);fs.renameSync(path.join(udir,'99-bad.md'),path.join(udir,'Bad Name.md'));fs.writeFileSync(path.join(udir,'Bad Name.md'),'fine');assert.throws(()=>ch.validate(temp),/must be <pr>-<slug>/);fs.writeFileSync(path.join(udir,'7-good.md'),'- Added a thing.');fs.unlinkSync(path.join(udir,'Bad Name.md'));assert.ok(ch.assemble({root:temp}).includes('## Unreleased\n\n- Added a thing.'));assert.equal(ch.release('2030-01-01',temp),1);assert.ok(fs.readFileSync(path.join(temp,'changelog/2030-01-01.md'),'utf8').includes('- Added a thing.'));assert.ok(!fs.existsSync(path.join(udir,'7-good.md')))}
 {const links=path.join(temp,'content/links.json'),oldLinks=fs.readFileSync(links,'utf8'),L=JSON.parse(oldLinks);L.entries[0].type='blog';fs.writeFileSync(links,JSON.stringify(L));assert.throws(()=>assembleContent(temp),/Invalid link type/);const L2=JSON.parse(oldLinks);L2.entries[0].url='http://example.com';fs.writeFileSync(links,JSON.stringify(L2));assert.throws(()=>assembleContent(temp),/must be https/);fs.writeFileSync(links,oldLinks)}
 const strategy=path.join(temp,'content/strategies/Level01A.json'),oldStrategy=fs.readFileSync(strategy,'utf8'),st=JSON.parse(oldStrategy);st.hints[0].text='';fs.writeFileSync(strategy,JSON.stringify(st));assert.throws(()=>assembleContent(temp),/needs text/);fs.writeFileSync(strategy,oldStrategy);
 const hist=path.join(temp,'content/history.json'),oldHist=fs.readFileSync(hist,'utf8'),hj=JSON.parse(oldHist);hj.entries[0].id='missing';fs.writeFileSync(hist,JSON.stringify(hj));assert.throws(()=>assembleContent(temp),/Unknown history target/);fs.writeFileSync(hist,oldHist);
 const policy=path.join(temp,'content/spoilers.json'),sp=JSON.parse(fs.readFileSync(policy));sp.entries[0].id='missing';fs.writeFileSync(policy,JSON.stringify(sp));assert.throws(()=>assembleContent(temp),/Unknown (spoiler target|tournament season)/);
}finally{fs.rmSync(temp,{recursive:true,force:true})}
const h=await harness();const guide=h.render('contribute/');assert.ok(guide.includes('content/scenarios/'));assert.ok(guide.includes('pull request'));assert.ok(guide.includes('npm run build'));
for(const p of ['', 'heroes/','levels/','biomes/','index/','campaigns/campaign-3/'])assert.ok(!/Egyptian|Arctic/.test(h.render(p)),p+' leaked spoiler names');
assert.ok(h.query('Egyptian').includes('0 matches'));assert.ok(h.render('spoilers/').includes('Egyptian'));assert.ok(h.render('spoilers/').includes('Not seen in game yet'));
assert.ok(!h.query('Oona').includes('0 matches')&&!h.render('spoilers/').includes('spoilers/heroes/oona'),'Oona released (PR 119): searchable, off the spoiler index');
assert.ok(h.lookup['spoilers/tournament/']);assert.ok(!h.render('tournament/').includes('Egyptian'));assert.ok(!h.render('heroes/oona/').includes('Spoiler warning'));assert.ok(h.render('verification/buildings/clay-pit/').includes('Contributed observations'));

// Spoiler visibility and the home teaser are independent requirements.
const spoilerNames=['Egyptian','Arctic'];
for(const route of ['', 'buildings/', 'food/', 'resources/', 'production-chains/', 'index/', 'resources/stick/']){
 const html=h.render(route);for(const name of spoilerNames)assert.ok(!html.includes(name),route+' leaked '+name);
}
const spoilerIndex=h.render('spoilers/');for(const name of spoilerNames)assert.ok(spoilerIndex.includes(name),'Spoiler index missing '+name);
assert.ok(h.query('Chinese').includes('0 matches'),'Search leaked a held-back season');
assert.ok(h.render('spoilers/tournament/').includes('Egyptian'));
const home=h.query('');assert.ok(home.includes('Looking to look ahead?'));assert.ok(home.lastIndexOf('<h2>Spoilers</h2>')>home.indexOf('<h2>Reference</h2>'));
assert.ok(!/href="\/spoilers\/[a-z]/.test(home));assert.ok(!home.includes('field-orchard-base'));

console.log('PASS: contribution guide, invalid-content rejection, observation references, spoiler classification, navigation, search and old URLs.');

const clean=await harness();
for(const route of ['', 'buildings/','resources/','food/','production-chains/','index/'])assert.ok(!/href="\/spoilers\/[a-z]/.test(clean.render(route)),route+' links a held-back page');
assert.ok(clean.render('').includes('Browse Spoilers'));
assert.ok(!clean.render('').includes('Verification status'));
assert.ok(!clean.render('tournament/').includes('Egyptian'));assert.ok(!clean.render('resources/mushroom/').includes('Spoiler warning'),'mushroom chain released (PR 119)');
assert.ok(clean.render('production-chains/advanced-warehouse/').includes('Production steps'));
assert.ok(!/<details(?![^>]*\bopen\b)/.test(clean.render('verification/')));
{const navHtml=clean.elements['#nav'].innerHTML;assert.ok(navHtml.lastIndexOf('Spoilers')>navHtml.indexOf('Sources &amp; artwork'),'Spoilers is the last navigation entry')}
console.log('PASS: mushroom chain isolation, demoted spoiler navigation, expanded evidence and clean home page.');
