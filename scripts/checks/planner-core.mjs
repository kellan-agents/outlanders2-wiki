// Level planner core (src/planner.js) on a hand-written fixture shaped like Cookie Loops.
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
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
