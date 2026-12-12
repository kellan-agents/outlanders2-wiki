// Level planner: works out what a level's objectives take to build, from plain name-keyed data.
// No site globals and no DOM, so the same file can run in the browser, the build and the "Ask about this level" service.
// Input and output shapes: docs/superpowers/specs/2026-12-12-level-planner-agent-design.md and the level-planner plan.
function plannerIsSource(rec){const ins=Object.keys(rec.inputs||{});return !ins.length||ins.every(k=>k in (rec.outputs||{}))}
function plannerProducers(input,res){const out=[];for(const b of input.buildings)for(const rec of b.recipes||[])if(rec.outputs&&rec.outputs[res]>0)out.push({building:b,recipe:rec});return out}
// Cost of a set of materials in source units: each material expanded through the map's recipes down to things gathered or dug.
function rawCost(cost,input,memo={},seen=new Set()){let total=0;for(const [res,n] of Object.entries(cost||{}))total+=n*plannerUnitCost(res,input,memo,seen);return total}
function plannerUnitCost(res,input,memo,seen){if(res in memo)return memo[res];if((input.gathered||[]).includes(res))return memo[res]=1;if(seen.has(res))return 1;seen.add(res);const ps=plannerProducers(input,res).filter(p=>!p.recipe.trade);let best=1;
 if(ps.length&&!ps.some(p=>plannerIsSource(p.recipe))){best=Math.min(...ps.map(p=>rawCost(p.recipe.inputs,input,memo,seen)/p.recipe.outputs[res]))}
 seen.delete(res);memo[res]=best;return best}
function plannerChooseProducer(input,res){const ps=plannerProducers(input,res);if(!ps.length)return null;const memo={},rank=p=>[plannerIsSource(p.recipe)?0:1,p.recipe.trade?1:0,rawCost(p.building.cost,input,memo)];
 return ps.map(p=>({p,k:rank(p)})).sort((a,b)=>a.k[0]-b.k[0]||a.k[1]-b.k[1]||a.k[2]-b.k[2])[0].p}
function plannerAdd(map,res,n){if(n)map[res]=(map[res]||0)+n}
function plannerOrder(plan,chosen,materials,start){const need=Object.fromEntries(materials.map(m=>[m.name,m.needed])),firsts=['Log','Clay','Brick','Plank','Stone'].map(r=>chosen[r]?.building.name).filter(Boolean),
  prio=[...new Set([...firsts.filter(n=>plan.some(e=>e.name===n)),...plan.map(e=>e.name)])],deps={};
 for(const e of plan)deps[e.name]=new Set(Object.keys(e.cost).filter(r=>(need[r]||0)>(start[r]||0)&&chosen[r]&&chosen[r].building.name!==e.name).map(r=>chosen[r].building.name));
 const done=[],left=[...prio];while(left.length){const k=left.findIndex(n=>[...deps[n]].every(d=>done.includes(d)||!left.includes(d)));const n=left.splice(k<0?0:k,1)[0];done.push(n)}return done}
function planLevel(input){const start=input.start||{},goods=input.goals?.goods||{},plan=[],chosen={},unresolved=new Set();
 const standing=input.startBuildings||{},addBuilding=(b,count,why)=>{const hit=plan.find(x=>x.name===b.name);if(hit){if(count>hit.count)hit.count=count;return hit}const e={name:b.name,count,why,cost:{...b.cost}};plan.push(e);return e};
 let demand={},runs={};
 const compute=()=>{runs={};for(let pass=0;pass<50;pass++){const d={};for(const [r,n] of Object.entries(goods))plannerAdd(d,r,n);for(const e of plan)for(const [r,n] of Object.entries(e.cost))plannerAdd(d,r,n*e.count);
   for(const [r,k] of Object.entries(runs)){const rec=chosen[r].recipe;for(const [i,n] of Object.entries(rec.inputs))plannerAdd(d,i,n*k)}
   let changed=false;for(const [r,c] of Object.entries(chosen)){if(plannerIsSource(c.recipe))continue;const k=Math.ceil(Math.max(0,(d[r]||0)-(start[r]||0))/c.recipe.outputs[r]);if((runs[r]||0)!==k){runs[r]=k;changed=true}}
   demand=d;if(!changed)break}};
 const settle=()=>{for(let pass=0;pass<20;pass++){compute();let added=false;
  for(const [r,n] of Object.entries(demand)){if(n<=(start[r]||0)||chosen[r]||unresolved.has(r))continue;if((input.gathered||[]).includes(r))continue;const p=plannerChooseProducer(input,r);if(!p){unresolved.add(r);continue}
   chosen[r]=p;added=true;if(standing[p.building.name])continue;const ins=Object.keys(p.recipe.inputs);addBuilding(p.building,1,p.recipe.trade?`trades ${ins.join(' + ')} for ${r}`:`makes ${r}`)}
  if(!added)break}};
 const byName=n=>input.buildings.find(b=>b.name===n),memo={},choices={house:null,needs:{}};
 for(const [n,k] of Object.entries(input.goals?.buildings||{})){const b=byName(n),more=k-(standing[n]||0);if(!b)unresolved.add(n);else if(more>0)addBuilding(b,more,'objective')}
 settle();
 const needs=input.needs||[],heat=needs.includes('Heat'),pop=input.goals?.population;
 if(pop){const have=Object.entries(input.startBuildings||{}).reduce((t,[n,k])=>t+(byName(n)?.beds||0)*k,0),want=pop+1-have;
  const homes=input.buildings.filter(b=>b.beds>0),pick=(heat&&homes.some(b=>b.heatHouse)?homes.filter(b=>b.heatHouse):homes).map(b=>({b,c:rawCost(b.cost,input,memo)/b.beds})).sort((a,b)=>a.c-b.c)[0]?.b;
  if(pick){choices.house=pick.name;if(want>0)addBuilding(pick,Math.ceil(want/pick.beds),`beds for ${pop} + 1 spare${pick.heatHouse&&heat?', Heat':''}`);if(pick.heatHouse&&heat)choices.needs.Heat=pick.name}}
 const made=new Set([...Object.keys(goods),...Object.values(chosen).flatMap(c=>Object.keys(c.recipe.outputs)),...Object.keys(standing).flatMap(n=>(byName(n)?.recipes||[]).flatMap(rec=>Object.keys(rec.outputs)))]);
 for(const need of needs){if(choices.needs[need])continue;const item=(input.needItems?.[need]||[]).find(r=>made.has(r));if(item){choices.needs[need]=item;continue}
  const opts=input.buildings.filter(b=>(b.meets||[]).includes(need)).map(b=>({b,c:standing[b.name]||plan.some(e=>e.name===b.name)?-1:rawCost(b.cost,input,memo)})).sort((a,b)=>a.c-b.c);if(!opts.length)continue;
  choices.needs[need]=opts[0].b.name;if(!standing[opts[0].b.name])addBuilding(opts[0].b,1,need)}
 settle();
 const materials=Object.entries(demand).filter(([,n])=>n>0).map(([r,n])=>{const c=chosen[r],src=c?plannerIsSource(c.recipe):false,k=c&&!src?runs[r]||0:null,runInputs={};
   if(k)for(const [i,m] of Object.entries(c.recipe.inputs))runInputs[i]=Math.ceil(m*k-1e-9);const needed=Math.ceil(n),have=start[r]||0;
   return {name:r,needed,start:have,make:Math.max(0,needed-have),runs:k,trade:!!c?.recipe.trade,gathered:!c&&(input.gathered||[]).includes(r),madeAt:c?c.building.name:null,runInputs}}).sort((a,b)=>b.needed-a.needed);
 return {buildings:plan,materials,order:plannerOrder(plan,chosen,materials,start),choices,unresolved:[...unresolved]}}
