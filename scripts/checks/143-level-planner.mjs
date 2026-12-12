// PR 143: level planner (src/planner.js) and the “What you’ll build” section on level pages. Golden case Cookie Loops, worked by hand 12 December 2026; second hand check Edgar Relapses (content-notes).
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {harness} from '../render-harness.mjs';
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(new URL('../../src/planner.js',import.meta.url),'utf8'),ctx);
const planLevel=i=>vm.runInContext('planLevel',ctx)(JSON.parse(JSON.stringify(i)));
const B=(name,cost,recipes=[],extra={})=>({name,cost,beds:0,heatHouse:false,meets:[],recipes,...extra}),R=(inputs,outputs,trade=false)=>({inputs,outputs,trade});
const chain=[B('Cookie Shop',{Brick:8,Plank:3},[R({Flour:1,Egg:2,Stick:1},{Cookie:8})]),B('Windmill',{Stone:5,Clay:15},[R({Wheat:1},{Flour:1})]),
 B('Trading Outpost',{Stone:12,Plank:6},[R({'Animal Hide':4},{'Glass Pane':3},true),R({'Animal Hide':8},{Wheat:9},true)]),B("Trappers' Hut",{Log:4,Stick:8},[R({},{Meat:2,'Animal Hide':1})]),
 B('Chicken Coop',{Plank:9},[R({Egg:1},{Egg:1})]),B("Lumberjacks' Base",{Stick:6},[R({},{Log:1})]),B("Foresters' Hub",{Plank:10},[R({},{Log:1})]),B('Sawmill',{Log:9},[R({Log:1},{Plank:1})]),
 B('Clay Pit',{Stick:10},[R({},{Clay:1})]),B('Brickyard',{Stick:9},[R({Clay:8,Stick:1},{Brick:8})]),B('Stone Mine',{Brick:12,Plank:18},[R({Log:6},{Stone:4})])];
const base={buildings:chain,start:{Log:8,Clay:8,Stick:87},startBuildings:{},villagers:8,goals:{goods:{Cookie:200},population:null,buildings:{}},needs:[],needItems:{}};
const p=planLevel(base),m=n=>p.materials.find(x=>x.name===n),names=p.buildings.map(b=>b.name);
assert.equal(m('Cookie').runs,25,'25 Cookie Shop batches');assert.equal(m('Cookie').madeAt,'Cookie Shop');
assert.equal(m('Flour').runs,25,'25 Windmill runs');assert.equal(m('Wheat').runs,3,'3 trades');assert.equal(m('Wheat').madeAt,'Trading Outpost');
assert.equal(m('Animal Hide').needed,24,'24 hides for 3 trades');assert.equal(m('Animal Hide').madeAt,"Trappers' Hut");
assert.ok(names.includes("Lumberjacks' Base")&&!names.includes("Foresters' Hub"),'cheaper Log source');
for(const n of ['Stone Mine','Brickyard','Clay Pit','Sawmill'])assert.equal(names.filter(x=>x===n).length,1,n+' once');
assert.equal(m('Stone').needed,17,'Windmill 5 + Outpost 12');assert.equal(m('Brick').needed,20,'Cookie Shop 8 + Stone Mine 12');
assert.ok(m('Plank').needed>=3+6+9+18,'Plank includes the Stone Mine 18 (Review Focus 5)');
assert.equal(m('Egg').make,50,'50 Eggs');assert.equal(m('Egg').runs,null,'Egg→Egg coop is a source (Review Focus 2)');
for(const x of p.materials){for(const k of ['needed','start','make'])assert.ok(Number.isInteger(x[k])&&x[k]>=0,`${x.name}.${k}=${x[k]}`);assert.ok(x.runs===null||Number.isInteger(x.runs),`${x.name}.runs`)}
const noMine=planLevel({...base,buildings:chain.filter(b=>b.name!=='Stone Mine')});
assert.ok(noMine.unresolved.includes('Stone'),'Stone unresolved without a Stone Mine (Review Focus 1)');assert.ok(noMine.buildings.some(b=>b.name==='Cookie Shop'),'rest of plan still there');
assert.ok(noMine.materials.every(x=>Number.isFinite(x.needed)),'no NaN without a producer');
console.log('PASS: planner core: Cookie chain, material buildings, totals, sources and missing producers.');
// Task 2: housing, needs and build order.
const homes=[B('Winter Cabin',{Stone:3,Plank:3},[],{beds:4,heatHouse:true}),B('Basic House',{Log:6},[],{beds:4}),B('Two-Story House',{Stone:8,Brick:8},[],{beds:8}),
 B('Communal Plaza',{Plank:7},[],{meets:['Community']}),B('Open Kitchen',{Stick:6,Clay:8},[],{meets:['Community']}),B('Zen Garden',{Stone:6},[],{meets:['Wellness']}),B('Fitness Park',{Stone:6,Plank:10},[],{meets:['Wellness']})];
const full={...base,buildings:[...chain,...homes],goals:{goods:{Cookie:200},population:20,buildings:{}},needs:['Food','Community','Fun','Heat','Wellness'],needItems:{Food:['Cookie'],Fun:['Cookie']}};
const q=planLevel(full),qm=n=>q.materials.find(x=>x.name===n),qb=n=>q.buildings.find(x=>x.name===n);
assert.equal(qb('Winter Cabin')?.count,6,'6 Winter Cabins: 21 beds, Heat house preferred');assert.equal(q.choices.house,'Winter Cabin');
assert.ok(qb('Communal Plaza')&&qb('Zen Garden')&&!qb('Open Kitchen')&&!qb('Fitness Park'),'cheapest Community and Wellness buildings');
assert.equal(q.choices.needs.Fun,'Cookie');assert.equal(q.choices.needs.Food,'Cookie');assert.equal(q.choices.needs.Heat,'Winter Cabin');
for(const [n,v] of Object.entries({Stone:41,Clay:39,Brick:20,Plank:61,Log:140,Stick:61}))assert.equal(qm(n).needed,v,`golden ${n}`);
assert.equal(qm('Log').start,8);assert.equal(qm('Plank').start,0);assert.equal(qm('Stick').start,87,'start shows the whole stockpile');assert.equal(qm('Stick').make,0);
const at=n=>q.order.indexOf(n);for(const [a,b] of [["Lumberjacks' Base",'Sawmill'],['Clay Pit','Brickyard'],['Brickyard','Stone Mine'],['Sawmill','Stone Mine'],['Stone Mine','Windmill']])assert.ok(at(a)>=0&&at(a)<at(b),`${a} before ${b}: ${q.order.join(', ')}`);
assert.equal(new Set(q.order).size,q.buildings.length,'every building once in the order');
const housed=planLevel({...full,startBuildings:{'Two-Story House':3}});assert.ok(!housed.buildings.some(b=>/House|Cabin/.test(b.name)),'starting houses already have 24 beds (Review Focus 4)');
const mild=planLevel({...full,needs:['Food','Community','Fun','Wellness']});assert.equal(mild.choices.house,'Basic House','lowest raw cost per bed without Heat');
const goalB=planLevel({...base,goals:{goods:{},population:null,buildings:{'Chicken Coop':3}}});assert.equal(goalB.buildings.find(b=>b.name==='Chicken Coop')?.count,3,'Have 3 Chicken Coops');
const picked=planLevel({...base,start:{Log:8,Clay:8,Stick:5},gathered:['Stick']}),ps=picked.materials.find(x=>x.name==='Stick');
assert.ok(!picked.unresolved.includes('Stick')&&ps.gathered===true&&ps.madeAt===null,'Sticks short of the start stock are picked up, not unbuildable');
const frac=planLevel({...base,buildings:[...chain,B('Open Kitchen',{Stick:6},[R({Stick:0.2},{Stew:1})])],goals:{goods:{Stew:29},population:null,buildings:{}}});
assert.ok(frac.materials.every(x=>Object.values(x.runInputs).every(Number.isInteger)),'run inputs are whole numbers: '+JSON.stringify(frac.materials.find(x=>x.name==='Stew')));
const pre=planLevel({...full,startBuildings:{Sawmill:1}}),pm=n=>pre.materials.find(x=>x.name===n);
assert.ok(!pre.buildings.some(b=>b.name==='Sawmill'),'buildings the map starts with are not built again');
const zen=planLevel({...full,startBuildings:{'Zen Garden':1}});assert.ok(!zen.buildings.some(b=>b.name==='Zen Garden')&&zen.choices.needs.Wellness==='Zen Garden','standing Zen Garden covers Wellness');assert.equal(pm('Plank').madeAt,'Sawmill','existing Sawmill still makes Plank');
assert.equal(pm('Log').needed,131,'no second Sawmill: 140 - 9 Log');
const fed=planLevel({...base,buildings:[...chain,B("Foragers' Hut",{Log:4},[R({},{Fruit:1})]),B('Fitness Park',{Stone:6,Plank:10},[],{meets:['Wellness']})],startBuildings:{"Foragers' Hut":2,'Fitness Park':1},goals:{goods:{},population:null,buildings:{'Fitness Park':4}},needs:['Food','Wellness'],needItems:{Food:['Fruit']}});
assert.equal(fed.choices.needs.Food,'Fruit','Food met by a starting building');assert.equal(fed.buildings.find(b=>b.name==='Fitness Park')?.count,3,'Have 4 with 1 standing: build 3');
console.log('PASS: planner housing, needs, build order and the Cookie Loops golden totals.');

const h=await harness(),strip=s=>s.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' ');
const html=h.render('challenges/original/cookie-loops/'),sec=(html.match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[''])[0],t=strip(sec);
assert.ok(t.includes('What you’ll build'),'section present');
assert.ok(t.includes('Winter Cabin ×6'),'6 Winter Cabins');
const row=n=>(sec.match(new RegExp(`<tr><td[^>]*>(?:<a[^>]*>)?${n}(?:</a>)?</td>([\\s\\S]*?)</tr>`))||[])[1]||'',cells=n=>strip(row(n)).trim().split(' ');
assert.deepEqual(cells('Stone').slice(0,2),['41','0'],'Stone 41, start 0: '+strip(row('Stone')));
assert.deepEqual(cells('Clay').slice(0,2),['39','8'],'Clay 39, start 8');
assert.deepEqual(cells('Plank').slice(0,2),['61','0'],'Plank 61, start 0 (no salvage)');
assert.deepEqual(cells('Log').slice(0,2),['140','8'],'Log 140, start 8');
assert.ok(/Build order: Lumberjacks’ Base|Build order: Lumberjacks' Base/.test(t),'build order starts with the Lumberjacks’ Base: '+t.slice(t.indexOf('Build order'),t.indexOf('Build order')+80));
const table1=(sec.match(/<tbody>([\s\S]*?)<\/tbody>/)||[])[1]||'';for(const tr of table1.split('</tr>').filter(x=>x.includes('<td')))assert.ok(/<td[^>]*><a href="[^"]*\/buildings\//.test(tr),'building rows link to building pages: '+strip(tr));
assert.ok(!strip(h.render('challenges/redux/incredible-fruit-race-redux/')).includes('What you’ll build'),'no section when no objective is covered (Review Focus 3)');
for(const [path,res] of [['levels/morrigwyn-stones/','Wheat'],['levels/an-apple-a-day/','Fruit']]){const sp=(h.render(path).match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[''])[0];assert.ok(sp&&!new RegExp(`starting build list:.*${res}`).test(strip(sp)),`${res} grows in fields on ${path}`)}
{const mw=strip((h.render('levels/morrigwyn-stones/').match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[''])[0]);assert.ok(!/\b\d+\.\d+\b/.test(mw),'whole numbers only: '+(mw.match(/.{30}\b\d+\.\d+\b.{10}/)||[''])[0]);assert.ok(mw.includes('Wheat grows Wheat')||/Wheat field/.test(mw)||mw.includes('Wheat grows'),'fields grow, not make')}
// Second hand-checked level (content-notes): Edgar Relapses, Have 4 Fitness Parks, no Heat, Sawmill and Quarry standing.
{const eh=(h.render('levels/edgar-relapses/').match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[''])[0],et=strip(eh),ec=n=>strip((eh.match(new RegExp(`<tr><td[^>]*>(?:<a[^>]*>)?${n}(?:</a>)?</td>([\\s\\S]*?)</tr>`))||[])[1]||'').trim().split(' ');
 assert.deepEqual(ec('Log').slice(0,2),['50','10'],'Edgar Log 50/10: '+et);assert.deepEqual(ec('Plank').slice(0,2),['47','6']);assert.deepEqual(ec('Stone').slice(0,2),['24','0']);
 const firstTable=strip((eh.match(/<tbody>([\s\S]*?)<\/tbody>/)||[])[1]||'');assert.ok(firstTable.includes('Fitness Park ×4')&&firstTable.includes("Lumberjacks' Base")&&!/Sawmill|Quarry/.test(firstTable),'only new buildings listed: '+firstTable);
 assert.ok(et.includes('Fruits for Food'),'Food from the standing Foragers’ Huts')}
console.log('PASS: What you’ll build on Cookie Loops (41 Stone, 39 Clay, 61 Plank, 140 Log) and omitted where no objective is covered.');
// Sweep: every scenario level either has no plan or a plan with whole numbers and no empty tables.
{const links=vm.runInContext(`W.levels.filter(x=>x.scenario).map(x=>(levelLink(x).match(/href="\\/([^"]*)"/)||[])[1]).filter(Boolean)`,h.ctx);let n=0;
 for(const path of links){const sec=(h.render(path).match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[])[0];if(!sec)continue;n++;
  assert.ok(!/NaN|Infinity|undefined|<tbody><\/tbody>/.test(sec),'broken plan on '+path);assert.ok(!/\b\d+\.\d+\b/.test(strip(sec)),'fractions on '+path)}
 assert.ok(n>250,'plans on most levels: '+n);console.log(`PASS: ${n} of ${links.length} level pages have a plan; none broken.`)}
