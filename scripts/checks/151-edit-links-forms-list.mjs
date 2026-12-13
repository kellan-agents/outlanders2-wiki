// PR 151: every "Suggest an edit" / blob link to this repo on a built page points at a file that exists,
// and the contribute page opens with a list of the forms.
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
const root=new URL('../../',import.meta.url).pathname,dist=path.join(root,'dist'),bad=[];let n=0,challenges=0;
const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(e.name==='index.html'){
 for(const [,kind,f]of fs.readFileSync(p,'utf8').matchAll(/href="https:\/\/github\.com\/kellan\/outlanders2-wiki\/(edit|blob)\/main\/([^"#?]+)/g)){n++;if(f.startsWith('content/challenges/'))challenges++;if(!fs.existsSync(path.join(root,f)))bad.push(path.relative(dist,p)+' → '+f)}}}};
walk(dist);assert.deepEqual(bad.slice(0,5),[],bad.length+' broken repo links');assert.ok(n>3000&&challenges>=250,'links checked: '+n+', challenges '+challenges);
assert.ok(fs.readFileSync(path.join(dist,'challenges/original/cookie-loops/index.html'),'utf8').includes('/edit/main/content/challenges/Single_W_Sweetroll-2025-12-12.json'),'Cookie Loops edit link');
const c=fs.readFileSync(path.join(dist,'contribute/index.html'),'utf8'),list=c.match(/<h2>Forms<\/h2><ul>([\s\S]*?)<\/ul>/);assert.ok(list,'forms list');
for(const t of ['content-correction','gameplay-observation','level-strategy','external-link'])assert.ok(list[1].includes('template='+t+'.yml'),t);
assert.ok(c.indexOf('<h2>Forms</h2>')<c.indexOf('<h2>Report a correction</h2>'),'list comes first');
const cl=fs.readFileSync(path.join(dist,'challenges/original/cookie-loops/index.html'),'utf8'),hints=cl.match(/<section class="rule-section strategy">[\s\S]*?<\/section>/)[0];
assert.ok(hints.includes('Build the Stone Mine at the very top of the mountain')&&!hints.includes('Evidence:'),'Cookie Loops hint (issue 150)');
console.log('PASS: repo edit links exist; contribute page lists the forms; Cookie Loops hint.');
