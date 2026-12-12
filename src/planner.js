// Level planner: works out what a level's objectives take to build, from plain name-keyed data.
// No site globals and no DOM, so the same file can run in the browser, the build and the "Ask about this level" service.
// Input and output shapes: docs/superpowers/specs/2026-12-12-level-planner-agent-design.md and the level-planner plan.
function plannerIsSource(rec){const ins=Object.keys(rec.inputs||{});return !ins.length||ins.every(k=>k in (rec.outputs||{}))}
function plannerProducers(input,res){const out=[];for(const b of input.buildings)for(const rec of b.recipes||[])if(rec.outputs&&rec.outputs[res]>0)out.push({building:b,recipe:rec});return out}
// Cost of a set of materials in source units: each material expanded through the map's recipes down to things gathered or dug.
function rawCost(cost,input,memo={},seen=new Set()){let total=0;for(const [res,n] of Object.entries(cost||{}))total+=n*plannerUnitCost(res,input,memo,seen);return total}
function plannerUnitCost(res,input,memo,seen){if(res in memo)return memo[res];if(seen.has(res))return 1;seen.add(res);const ps=plannerProducers(input,res).filter(p=>!p.recipe.trade);let best=1;
 if(ps.length&&!ps.some(p=>plannerIsSource(p.recipe))){best=Math.min(...ps.map(p=>rawCost(p.recipe.inputs,input,memo,seen)/p.recipe.outputs[res]))}
 seen.delete(res);memo[res]=best;return best}
function plannerChooseProducer(input,res){const ps=plannerProducers(input,res);if(!ps.length)return null;const memo={},rank=p=>[plannerIsSource(p.recipe)?0:1,p.recipe.trade?1:0,rawCost(p.building.cost,input,memo)];
 return ps.map(p=>({p,k:rank(p)})).sort((a,b)=>a.k[0]-b.k[0]||a.k[1]-b.k[1]||a.k[2]-b.k[2])[0].p}
function plannerAdd(map,res,n){if(n)map[res]=(map[res]||0)+n}
function planLevel(input){const start=input.start||{},goods=input.goals?.goods||{},plan=[],chosen={},unresolved=new Set();
 const addBuilding=(b,count,why)=>{const hit=plan.find(x=>x.name===b.name);if(hit){if(count>hit.count)hit.count=count;return hit}const e={name:b.name,count,why,cost:{...b.cost}};plan.push(e);return e};
 let demand={},runs={};
 const compute=()=>{runs={};for(let pass=0;pass<50;pass++){const d={};for(const [r,n] of Object.entries(goods))plannerAdd(d,r,n);for(const e of plan)for(const [r,n] of Object.entries(e.cost))plannerAdd(d,r,n*e.count);
   for(const [r,k] of Object.entries(runs)){const rec=chosen[r].recipe;for(const [i,n] of Object.entries(rec.inputs))plannerAdd(d,i,n*k)}
   let changed=false;for(const [r,c] of Object.entries(chosen)){if(plannerIsSource(c.recipe))continue;const k=Math.ceil(Math.max(0,(d[r]||0)-(start[r]||0))/c.recipe.outputs[r]);if((runs[r]||0)!==k){runs[r]=k;changed=true}}
   demand=d;if(!changed)break}};
 for(let pass=0;pass<20;pass++){compute();let added=false;
  for(const [r,n] of Object.entries(demand)){if(n<=(start[r]||0)||chosen[r]||unresolved.has(r))continue;const p=plannerChooseProducer(input,r);if(!p){unresolved.add(r);continue}
   chosen[r]=p;const ins=Object.keys(p.recipe.inputs);addBuilding(p.building,1,p.recipe.trade?`trades ${ins.join(' + ')} for ${r}`:`makes ${r}`);added=true}
  if(!added)break}
 const materials=Object.entries(demand).filter(([,n])=>n>0).map(([r,n])=>{const c=chosen[r],src=c?plannerIsSource(c.recipe):false,k=c&&!src?runs[r]||0:null,runInputs={};
   if(k)for(const [i,m] of Object.entries(c.recipe.inputs))runInputs[i]=m*k;const needed=Math.ceil(n),have=Math.min(start[r]||0,needed);
   return {name:r,needed,start:have,make:needed-have,runs:k,madeAt:c?c.building.name:null,runInputs}}).sort((a,b)=>b.needed-a.needed);
 return {buildings:plan,materials,order:plan.map(b=>b.name),choices:{house:null,needs:{}},unresolved:[...unresolved]}}
