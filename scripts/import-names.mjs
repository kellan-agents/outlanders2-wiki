// Import the game's own names in every language it ships, for the language picker and search.
// Input: the research export (research repo tools/export_names.py → data/names-<version>.json).
// Output: content/reference/names.json, kept to objects the wiki already publishes in English:
//  - names: per object, its forms (name, then plural and counted plural where the game has them),
//    each {en, de-DE, …}; the first form's English is the wiki's own page name.
//  - objects: which object each wiki record is ("buildings/104202", "biomes/Desert", "levels/<id>", …).
// Usage: node scripts/import-names.mjs PATH/TO/names-32-257.json "32 build 257" [ARCHIVE_NAMES_JSON]
import fs from 'node:fs';
import path from 'node:path';
import {project} from './compile-content.mjs';

// Endonyms, in the order shown in the picker. Canadian French is kept only where it differs from French.
export const LANGUAGES=[
 {code:'de-DE',lang:'de',label:'Deutsch',english:'German'},
 {code:'es-ES',lang:'es',label:'Español',english:'Spanish'},
 {code:'fr-FR',lang:'fr',label:'Français',english:'French'},
 {code:'fr-CA',lang:'fr-CA',label:'Français (Canada)',english:'Canadian French'},
 {code:'it-IT',lang:'it',label:'Italiano',english:'Italian'},
 {code:'nl-NL',lang:'nl',label:'Nederlands',english:'Dutch'},
 {code:'pt-PT',lang:'pt-PT',label:'Português',english:'Portuguese'},
 {code:'tr-TR',lang:'tr',label:'Türkçe',english:'Turkish'},
 {code:'ru-RU',lang:'ru',label:'Русский',english:'Russian'},
 {code:'ar',lang:'ar',label:'العربية',english:'Arabic',dir:'rtl'},
 {code:'ja-JP',lang:'ja',label:'日本語',english:'Japanese'},
 {code:'ko-KR',lang:'ko',label:'한국어',english:'Korean'},
 {code:'zh-Hans',lang:'zh-Hans',label:'简体中文',english:'Simplified Chinese'},
 {code:'zh-Hant',lang:'zh-Hant',label:'繁體中文',english:'Traditional Chinese'}
];
// Need pages and the game's concern each one is (the game has no name for Energy).
export const NEED_KEYS={food:'Concern.Nutrition',hydration:'Concern.Hydration',heat:'Concern.Heat',community:'Concern.Community',fun:'Concern.Entertainment',wellness:'Concern.Wellness',cooling:'Concern.Refreshment'};

if(import.meta.url===`file://${process.argv[1]}`){
 const [input,version,archiveInput]=process.argv.slice(2);
 if(!input||!version)throw new Error('Usage: node scripts/import-names.mjs NAMES_JSON "32 build 257" [ARCHIVE_NAMES_JSON]');
 const src=JSON.parse(fs.readFileSync(input,'utf8')),E=src.entries,names={},objects={};
 const output=path.join(project,'content/reference/names.json');
 const archive=archiveInput?JSON.parse(fs.readFileSync(archiveInput,'utf8')).entries:null;
 const previous=!archive&&fs.existsSync(output)?JSON.parse(fs.readFileSync(output,'utf8')).names:{};
 const read=dir=>fs.readdirSync(path.join(project,'content',dir)).filter(f=>f.endsWith('.json')).sort().map(f=>JSON.parse(fs.readFileSync(path.join(project,'content',dir,f),'utf8')));
 const form=(m,en)=>{if(!m)return null;const out={en:en??m['en-US']};for(const {code}of LANGUAGES){const v=m[code];if(v&&!(code==='fr-CA'&&v===m['fr-FR']))out[code]=v}return out.en?out:null};
 const add=(key,wikiName,objs)=>{const e=E[key];if(!e)return false;if(!names[key]){const forms=[form(e.name,wikiName),form(e.plural),form(e.counted_plural)].filter(Boolean);const seen=new Set;names[key]={forms:forms.filter(f=>!seen.has(f.en)&&seen.add(f.en))}}for(const o of objs)objects[o]=key;return true};
 // Buildings and plants, resources: by localization key. Where two records share a key, the first non-variant name wins.
 for(const b of read('buildings'))if(b.localization_key&&E[b.localization_key]){if(!names[b.localization_key]||/Variant/.test(names[b.localization_key].forms[0].en))delete names[b.localization_key];add(b.localization_key,b.name,[`buildings/${b.gameobject_id}`,`plants/${b.gameobject_id}`])}
 for(const r of read('resources'))if(r.localization_key)add(r.localization_key,names[r.localization_key]?undefined:r.name,[`resources/${r.id}`]);
 // Biomes and leaders: by the key their name was read from.
 for(const b of read('biomes'))add(b.source?.key,b.name,[`biomes/${b.id}`]);
 for(const l of read('leaders'))add((l.source_entries||[]).find(x=>x.key.startsWith('Names.Leader.'))?.key,l.name,[`heroes/${l.id}`]);
 // Levels: packaged levels by their name key; "…" Redux challenges of a packaged level through the game's Redux title.
 const levelByName=new Map;
 for(const s of read('scenarios')){const k=(s.source_entries||[]).find(x=>/^Level\..+\.Name$/.test(x.key))?.key?.slice(0,-5);if(k&&add(k,s.name,[`levels/${s.id}`]))levelByName.set(E[k].name['en-US'],k)}
 const T=src.templates?.redux||{};
 for(const c of read('challenges')){const m=c.name.match(/^"(.+)" Redux$/),k=m&&levelByName.get(m[1]);if(!k)continue;const key='Redux.'+k.slice(6),title={};for(const [code,t] of Object.entries(T)){const lv=E[k].name[code]||E[k].name['en-US'];title[code]=t.replace('[{LevelName}]',lv)}if(title['en-US']!==c.name)continue;if(!names[key])names[key]={forms:[form(title,c.name)]};objects[`levels/${c.id}`]=key}
 // The downloaded archive has its own title tables. Its dated page IDs distinguish repeated level assets.
 for(const c of read('challenges')){
  if(!c.live_challenge)continue;
  const key=`Archive.${c.id}`,row=archive?.[c.id],existing=previous[key]?.forms[0];
  const title=row?form(row,c.name):existing&&{...existing,en:c.name};
  if(title){names[key]={forms:[title]};objects[`levels/${c.id}`]=key}
 }
 // Needs.
 for(const [id,key] of Object.entries(NEED_KEYS))add(key,undefined,[`need/${id}`]);
 const used=new Set(Object.values(objects));
 const file={game_version:version,source:'The game’s localization tables, read from resources.assets and the dated challenge cache by the research repo’s name exporters.',languages:LANGUAGES,names:Object.fromEntries(Object.entries(names).filter(([key])=>used.has(key)).sort()),objects:Object.fromEntries(Object.entries(objects).sort())};
 fs.writeFileSync(output,JSON.stringify(file,null,1)+'\n');
 console.log(Object.keys(names).length,'objects named,',Object.keys(objects).length,'wiki records mapped');
}
