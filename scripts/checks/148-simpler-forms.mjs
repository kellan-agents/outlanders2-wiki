// PR 148: the correction, observation and link forms ask only what a maintainer needs; evidence is optional
// and no form prefills a game version. The ids the site's prefilled links use still exist.
import assert from 'node:assert/strict';import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../../.github/ISSUE_TEMPLATE/'+f,import.meta.url),'utf8');
const fields=y=>y.split(/\n  - type: /).slice(1).map(b=>({id:b.match(/id: (\w+)/)[1],required:/required: true/.test(b)}));
const want={'content-correction.yml':['page','current','proposed','evidence_kind','evidence','spoilers'],'gameplay-observation.yml':['target','claim','evidence_kind','evidence','terms'],'external-link.yml':['url','title','type','levels','why','terms']};
for(const [f,ids]of Object.entries(want)){const y=read(f),fs_=fields(y);assert.deepEqual(fs_.map(x=>x.id),ids,f);
 assert.ok(!/game_version|value: "\d/.test(y),f+' prefills a game version');const ev=fs_.find(x=>x.id==='evidence');if(ev)assert.ok(!ev.required,f+' evidence optional')}
console.log('PASS: contribution forms are short, evidence optional, no prefilled game version.');
