// Level planner: what a level's main objectives require, from plain name-keyed data.
// It lists only what the objectives force. Where the map offers several buildings that make the same thing, it shows them as
// options and leaves them out of the totals; it never picks a house type or a building for a villager need.
// No site globals and no DOM, so the same file can run in the browser, the build and the "Ask about this level" service.
function plannerIsSource(rec){const ins=Object.keys(rec.inputs||{});return !ins.length||ins.every(k=>k in (rec.outputs||{}))}
function plannerProducers(input,res){const out=[];for(const b of input.buildings)for(const rec of b.recipes||[])if(rec.outputs&&rec.outputs[res]>0)out.push({building:b,recipe:rec});return out}
function plannerAdd(map,res,n){if(n)map[res]=(map[res]||0)+n}
function plannerOrder(plan,producerOf,materials,start){const need=Object.fromEntries(materials.map(m=>[m.name,m.needed])),firsts=['Log','Clay','Brick','Plank','Stone'].map(r=>producerOf(r)).filter(n=>n&&plan.some(e=>e.name===n)),
  prio=[...new Set([...firsts,...plan.map(e=>e.name)])],deps={};
 for(const e of plan)deps[e.name]=new Set(Object.keys(e.cost).filter(r=>(need[r]||0)>(start[r]||0)).map(producerOf).filter(n=>n&&n!==e.name));
 const done=[],left=[...prio];while(left.length){const k=left.findIndex(n=>[...deps[n]].every(d=>done.includes(d)||!left.includes(d)));done.push(left.splice(k<0?0:k,1)[0])}return done}
function planLevel(input){const start=input.start||{},goods=input.goals?.goods||{},standing=input.startBuildings||{},gathered=new Set(input.gathered||[]),plan=[],chosen={},options={},unresolved=new Set();
 const byName=n=>input.buildings.find(b=>b.name===n);
 const addBuilding=(b,count,why)=>{const hit=plan.find(x=>x.name===b.name);if(hit){if(count>hit.count)hit.count=count;return hit}const e={name:b.name,count,why,cost:{...b.cost}};plan.push(e);return e};
 let demand={},runs={};
 const compute=()=>{runs={};for(let pass=0;pass<50;pass++){const d={};for(const [r,n] of Object.entries(goods))plannerAdd(d,r,n);for(const e of plan)for(const [r,n] of Object.entries(e.cost))plannerAdd(d,r,n*e.count);
   for(const [r,k] of Object.entries(runs))for(const [i,n] of Object.entries(chosen[r].recipe.inputs))plannerAdd(d,i,n*k);
   let changed=false;for(const [r,c] of Object.entries(chosen)){if(plannerIsSource(c.recipe))continue;const k=Math.ceil(Math.max(0,(d[r]||0)-(start[r]||0))/c.recipe.outputs[r]);if((runs[r]||0)!==k){runs[r]=k;changed=true}}
   demand=d;if(!changed)break}};
 const settle=()=>{for(let pass=0;pass<20;pass++){compute();let added=false;
  for(const [r,n] of Object.entries(demand)){if(n<=(start[r]||0)||chosen[r]||options[r]||unresolved.has(r)||gathered.has(r))continue;added=true;
   const ps=plannerProducers(input,r);if(!ps.length){unresolved.add(r);continue}
   const up=ps.find(p=>standing[p.building.name]);if(up){chosen[r]=up;continue}
   const distinct=[...new Map(ps.map(p=>[p.building.name,p])).values()];
   if(distinct.length===1){const p=distinct[0];chosen[r]=p;addBuilding(p.building,1,p.recipe.trade?`trades ${Object.keys(p.recipe.inputs).join(' + ')} for ${r}`:`makes ${r}`);continue}
   const e={name:distinct.map(p=>p.building.name).join(' or '),count:1,why:`makes ${r}`,cost:{},options:distinct.map(p=>({name:p.building.name,cost:{...p.building.cost}}))};options[r]=e;plan.push(e)}
  if(!added)break}};
 for(const [n,k] of Object.entries(input.goals?.buildings||{})){const b=byName(n),more=k-(standing[n]||0);if(!b)unresolved.add(n);else if(more>0)addBuilding(b,more,'objective')}
 settle();
 const pop=input.goals?.population,housing=pop?{population:pop,standingBeds:Object.entries(standing).reduce((t,[n,k])=>t+(byName(n)?.beds||0)*k,0),options:input.buildings.filter(b=>b.beds>0).map(b=>({name:b.name,beds:b.beds,cost:{...b.cost}}))}:null;
 const materials=Object.entries(demand).filter(([,n])=>n>0).map(([r,n])=>{const c=chosen[r],src=c?plannerIsSource(c.recipe):false,k=c&&!src?runs[r]||0:null,runInputs={};
   if(k)for(const [i,m] of Object.entries(c.recipe.inputs))runInputs[i]=Math.ceil(m*k-1e-9);const needed=Math.ceil(n),have=start[r]||0;
   return {name:r,needed,start:have,make:Math.max(0,needed-have),runs:k,trade:!!c?.recipe.trade,gathered:!c&&!options[r]&&gathered.has(r),options:options[r]?options[r].options.map(o=>o.name):null,madeAt:c?c.building.name:null,runInputs}}).sort((a,b)=>b.needed-a.needed);
 const producerOf=r=>chosen[r]?chosen[r].building.name:options[r]?.name;
 return {buildings:plan,materials,order:plannerOrder(plan,producerOf,materials,start),housing,unresolved:[...unresolved]}}
