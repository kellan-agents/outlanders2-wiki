// PR 143, reworked in PR 144: level planner (src/planner.js) and “What you’ll build”. Only what the main objectives require: no house type or need buildings chosen, and where the map offers several producers they are shown as options outside the totals.
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {harness} from '../render-harness.mjs';
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(new URL('../../src/planner.js',import.meta.url),'utf8'),ctx);
const planLevel=i=>JSON.parse(JSON.stringify(vm.runInContext('planLevel',ctx)(JSON.parse(JSON.stringify(i)))));
const B=(name,cost,recipes=[],extra={})=>({name,cost,beds:0,heatHouse:false,meets:[],recipes,...extra}),R=(inputs,outputs,trade=false)=>({inputs,outputs,trade});
const chain=[B('Cookie Shop',{Brick:8,Plank:3},[R({Flour:1,Egg:2,Stick:1},{Cookie:8})]),B('Windmill',{Stone:5,Clay:15},[R({Wheat:1},{Flour:1})]),
 B('Trading Outpost',{Stone:12,Plank:6},[R({'Animal Hide':4},{'Glass Pane':3},true),R({'Animal Hide':8},{Wheat:9},true)]),B("Trappers' Hut",{Log:4,Stick:8},[R({},{Meat:2,'Animal Hide':1})]),
 B('Chicken Coop',{Plank:9},[R({Egg:1},{Egg:1})]),B("Lumberjacks' Base",{Stick:6},[R({},{Log:1})]),B("Foresters' Hub",{Plank:10},[R({},{Log:1})]),B('Sawmill',{Log:9},[R({Log:1},{Plank:1})]),
 B('Clay Pit',{Stick:10},[R({},{Clay:1})]),B('Brickyard',{Stick:9},[R({Clay:8,Stick:1},{Brick:8})]),B('Stone Mine',{Brick:12,Plank:18},[R({Log:6},{Stone:4})])];
const base={buildings:chain,start:{Log:8,Clay:8,Stick:87},startBuildings:{},villagers:8,goals:{goods:{Cookie:200},population:null,buildings:{}},needs:[],needItems:{}};
const p=planLevel(base),m=n=>p.materials.find(x=>x.name===n),names=p.buildings.filter(b=>!b.options).map(b=>b.name);
assert.equal(m('Cookie').runs,25,'25 Cookie Shop batches');assert.equal(m('Cookie').madeAt,'Cookie Shop');
assert.equal(m('Flour').runs,25,'25 Windmill runs');assert.equal(m('Wheat').runs,3,'3 trades');assert.equal(m('Wheat').madeAt,'Trading Outpost');
assert.equal(m('Animal Hide').needed,24,'24 hides for 3 trades');assert.equal(m('Animal Hide').madeAt,"Trappers' Hut");
const logs=p.buildings.find(b=>b.options);assert.deepEqual(logs?.options.map(o=>o.name).sort(),["Foresters' Hub","Lumberjacks' Base"],'two Log producers are options, not a pick');
assert.ok(!names.includes("Lumberjacks' Base")&&!names.includes("Foresters' Hub"),'neither Log producer is listed as required');
for(const n of ['Cookie Shop','Windmill','Trading Outpost',"Trappers' Hut",'Chicken Coop','Stone Mine','Brickyard','Clay Pit','Sawmill'])assert.equal(names.filter(x=>x===n).length,1,n+' required once');
assert.equal(names.length,9,'nothing else required: '+names.join(', '));
for(const [n,v] of Object.entries({Stone:17,Clay:39,Brick:20,Plank:36,Log:79,Stick:55}))assert.equal(m(n).needed,v,`golden ${n}: ${m(n).needed}`);
assert.equal(m('Log').start,8);assert.equal(m('Plank').start,0);assert.equal(m('Stick').start,87,'start shows the whole stockpile');assert.equal(m('Stick').make,0);
assert.equal(m('Egg').make,50,'50 Eggs');assert.equal(m('Egg').runs,null,'Egg→Egg coop is a source');
for(const x of p.materials){for(const k of ['needed','start','make'])assert.ok(Number.isInteger(x[k])&&x[k]>=0,`${x.name}.${k}=${x[k]}`);assert.ok(x.runs===null||Number.isInteger(x.runs),`${x.name}.runs`)}
const noMine=planLevel({...base,buildings:chain.filter(b=>b.name!=='Stone Mine')});
assert.ok(noMine.unresolved.includes('Stone'),'Stone unresolved without a Stone Mine');assert.ok(noMine.buildings.some(b=>b.name==='Cookie Shop'),'rest of plan still there');
assert.ok(noMine.materials.every(x=>Number.isFinite(x.needed)),'no NaN without a producer');
const quarry=planLevel({...base,buildings:[...chain,B('Quarry',{Log:6},[R({},{Stone:1})])]}),qs=quarry.materials.find(x=>x.name==='Stone');
assert.ok(!quarry.buildings.some(b=>b.name==='Stone Mine'||b.name==='Quarry')&&quarry.buildings.some(b=>b.options?.some(o=>o.name==='Quarry')),'Stone Mine or Quarry is an option');
assert.equal(qs.make,17);assert.equal(qs.madeAt,null);assert.equal(quarry.materials.find(x=>x.name==='Log').needed,79-30-18,'no Stone Mine runs or cost counted when Stone has two producers');
console.log('PASS: planner core: only required buildings, options outside the totals, Cookie Loops 17 Stone and 39 Clay.');
// Population and needs: nothing is chosen.
const homes=[B('Winter Cabin',{Stone:3,Plank:3},[],{beds:4}),B('Basic House',{Log:6},[],{beds:4}),B('Two-Story House',{Stone:8,Brick:8},[],{beds:8}),B('Zen Garden',{Stone:6},[],{meets:['Wellness']})];
const full={...base,buildings:[...chain,...homes],goals:{goods:{Cookie:200},population:20,buildings:{}},needs:['Food','Wellness','Heat'],needItems:{Food:['Cookie']}};
const q=planLevel(full),qm=n=>q.materials.find(x=>x.name===n);
assert.ok(!q.buildings.some(b=>/Cabin|House|Zen/.test(b.name||'')),'no house type and no need building picked');
assert.deepEqual(q.housing,{population:20,standingBeds:0,options:[{name:'Winter Cabin',beds:4,cost:{Stone:3,Plank:3}},{name:'Basic House',beds:4,cost:{Log:6}},{name:'Two-Story House',beds:8,cost:{Stone:8,Brick:8}}]},'housing options, none chosen');
assert.equal(qm('Stone').needed,17,'houses not in the totals');
const at=n=>q.order.findIndex(x=>x.includes(n));for(const [a,b] of [["Lumberjacks' Base",'Sawmill'],['Clay Pit','Brickyard'],['Brickyard','Stone Mine'],['Sawmill','Stone Mine'],['Stone Mine','Windmill']])assert.ok(at(a)>=0&&at(a)<at(b),`${a} before ${b}: ${q.order.join(', ')}`);
assert.equal(new Set(q.order).size,q.buildings.length,'every listed building once in the order');
const housed=planLevel({...full,startBuildings:{'Two-Story House':3}});assert.equal(housed.housing.standingBeds,24,'starting houses counted');
const goalB=planLevel({...base,goals:{goods:{},population:null,buildings:{'Chicken Coop':3}}});assert.equal(goalB.buildings.find(b=>b.name==='Chicken Coop')?.count,3,'Have 3 Chicken Coops');
const picked=planLevel({...base,start:{Log:8,Clay:8,Stick:5},gathered:['Stick']}),ps=picked.materials.find(x=>x.name==='Stick');
assert.ok(!picked.unresolved.includes('Stick')&&ps.gathered===true&&ps.madeAt===null,'Sticks short of the start stock are picked up, not unbuildable');
const frac=planLevel({...base,buildings:[...chain,B('Open Kitchen',{Stick:6},[R({Stick:0.2},{Stew:1})])],goals:{goods:{Stew:29},population:null,buildings:{}}});
assert.ok(frac.materials.every(x=>Object.values(x.runInputs).every(Number.isInteger)),'run inputs are whole numbers');
const pre=planLevel({...base,startBuildings:{Sawmill:1}});assert.ok(!pre.buildings.some(b=>b.name==='Sawmill'),'buildings the map starts with are not built again');
assert.equal(pre.materials.find(x=>x.name==='Log').needed,70,'no second Sawmill: 79 - 9 Log');
const stood=planLevel({...base,startBuildings:{"Lumberjacks' Base":1}});assert.ok(!stood.buildings.some(b=>b.options),'a standing Log producer settles the choice');
const fp=planLevel({...base,buildings:[...chain,B('Fitness Park',{Stone:6,Plank:10},[],{meets:['Wellness']})],startBuildings:{'Fitness Park':1},goals:{goods:{},population:null,buildings:{'Fitness Park':4}}});
assert.equal(fp.buildings.find(b=>b.name==='Fitness Park')?.count,3,'Have 4 with 1 standing: build 3');
console.log('PASS: planner population, build order and standing buildings, with nothing chosen for the player.');

const h=await harness(),strip=s=>s.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' ');
const html=h.render('challenges/original/cookie-loops/'),sec=(html.match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[''])[0],t=strip(sec);
assert.ok(t.includes('What you’ll build'),'section present');
for(const n of ['Winter Cabin ×','Zen Garden','Communal Plaza','for housing','Cookies for','Heat'])assert.ok(!t.includes(n),'not required, not listed: '+n);
assert.ok(t.includes('Reach a Population of 20')&&t.includes('beds for 20 villagers'),'population line');
const row=n=>(sec.match(new RegExp(`<tr><td[^>]*>(?:<a[^>]*>)?${n}(?:</a>)?</td>([\\s\\S]*?)</tr>`))||[])[1]||'',cells=n=>strip(row(n)).trim().split(' ');
assert.deepEqual(cells('Stone').slice(0,2),['17','0'],'Stone 17, start 0: '+strip(row('Stone')));
assert.deepEqual(cells('Clay').slice(0,2),['39','8'],'Clay 39, start 8');
assert.deepEqual(cells('Plank').slice(0,2),['36','0'],'Plank 36, start 0 (no salvage)');
assert.deepEqual(cells('Log').slice(0,2),['79','8'],'Log 79, start 8');
assert.ok(t.includes("Lumberjacks' Base or Foresters' Hub")||t.includes("Foresters' Hub or Lumberjacks' Base"),'Log producers as options');
const table1=(sec.match(/<tbody>([\s\S]*?)<\/tbody>/)||[])[1]||'';for(const tr of table1.split('</tr>').filter(x=>x.includes('<td')))assert.ok(/<td[^>]*><a href="[^"]*\/buildings\//.test(tr),'building rows link to building pages: '+strip(tr));
assert.ok(!strip(h.render('challenges/redux/incredible-fruit-race-redux/')).includes('What you’ll build'),'no section when no objective is covered');
for(const [path,res] of [['levels/morrigwyn-stones/','Wheat'],['levels/an-apple-a-day/','Fruit']]){const sp=(h.render(path).match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[''])[0];assert.ok(sp&&!new RegExp(`starting build list:.*${res}`).test(strip(sp)),`${res} grows on ${path}`)}
// Second hand-checked level (content-notes 144): Edgar Relapses, Have 4 Fitness Parks; Sawmill and Quarry standing.
{const eh=(h.render('levels/edgar-relapses/').match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[''])[0],et=strip(eh),ec=n=>strip((eh.match(new RegExp(`<tr><td[^>]*>(?:<a[^>]*>)?${n}(?:</a>)?</td>([\\s\\S]*?)</tr>`))||[])[1]||'').trim().split(' ');
 assert.deepEqual(ec('Plank').slice(0,2),['40','6'],'Edgar Plank 40/6: '+et);assert.deepEqual(ec('Stone').slice(0,2),['24','0']);assert.deepEqual(ec('Log').slice(0,2),['34','10']);
 const firstTable=strip((eh.match(/<tbody>([\s\S]*?)<\/tbody>/)||[])[1]||'');assert.ok(firstTable.includes('Fitness Park ×4')&&!/Sawmill|Quarry|Communal Plaza|Playground/.test(firstTable),'only required, new buildings listed: '+firstTable)}
console.log('PASS: What you’ll build on Cookie Loops (17 Stone, 39 Clay, 36 Plank, 79 Log) and Edgar Relapses, required buildings only.');
// Sweep: every scenario level either has no plan or a plan with whole numbers and no empty tables.
{const links=vm.runInContext(`W.levels.filter(x=>x.scenario).map(x=>(levelLink(x).match(/href="\\/([^"]*)"/)||[])[1]).filter(Boolean)`,h.ctx);let n=0;
 for(const path of links){const sec=(h.render(path).match(/<section class="rule-section" id="plan">[\s\S]*?<\/section>/)||[])[0];if(!sec)continue;n++;
  assert.ok(!/NaN|Infinity|undefined|<tbody><\/tbody>/.test(sec),'broken plan on '+path);assert.ok(!/\b\d+\.\d+\b/.test(strip(sec)),'fractions on '+path)}
 assert.ok(n>250,'plans on most levels: '+n);console.log(`PASS: ${n} of ${links.length} level pages have a plan; none broken.`)}
