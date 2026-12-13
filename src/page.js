// Runs on every static page (the site does not load app.js there): click-to-sort table headers and the light/dark toggle.
(function(){
// Click-to-sort for every table header: numeric-aware, keeps blank cells last, works on static and re-rendered pages.
function sortTable(th){const table=th.closest('table'),tbody=table&&table.tBodies[0];if(!tbody)return;const idx=[...th.parentNode.children].indexOf(th),dir=th.getAttribute('aria-sort')==='ascending'?'descending':'ascending';for(const x of th.parentNode.children)x.removeAttribute('aria-sort');th.setAttribute('aria-sort',dir);const text=tr=>{const td=tr.children[idx];return td?(td.getAttribute('data-sort')??td.textContent).replace(/\s+/g,' ').trim():''},num=t=>{const m=t.replace(/,/g,'').match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):null};const rows=[...tbody.rows],blank=t=>!t||t==='—'||t==='-';const numeric=rows.filter(r=>!blank(text(r))).every(r=>num(text(r))!==null)&&rows.some(r=>num(text(r))!==null);const filled=rows.filter(r=>!blank(text(r))),empty=rows.filter(r=>blank(text(r)));filled.sort((a,b)=>numeric?num(text(a))-num(text(b)):text(a).localeCompare(text(b),undefined,{numeric:true,sensitivity:'base'}));if(dir==='descending')filled.reverse();for(const r of [...filled,...empty])tbody.appendChild(r)}
function enhanceTables(){if(typeof document.querySelectorAll!=='function')return;for(const th of document.querySelectorAll('thead th')){if(th.dataset&&th.dataset.sortable)continue;if(th.dataset)th.dataset.sortable='1';th.tabIndex=0;th.title='Sort by this column';th.setAttribute('role','button')}}
if(typeof document.addEventListener==='function'){document.addEventListener('click',e=>{const th=e.target.closest&&e.target.closest('thead th');if(!th||e.target.closest('a,button,input,select'))return;sortTable(th)});document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const th=e.target.closest&&e.target.closest('thead th');if(!th)return;e.preventDefault();sortTable(th)});if(typeof MutationObserver==='function'&&document.getElementById('content'))new MutationObserver(enhanceTables).observe(document.getElementById('content'),{childList:true,subtree:true});enhanceTables()}
// The Needs page was split into one page per need: forward its old section anchors.
if(/\/needs\/$/.test(location.pathname)&&location.hash){var map={'#need-food':'food/','#need-hydration':'hydration/','#need-heat':'heat/','#need-energy-sleep':'energy/','#need-fun':'fun/','#need-cooling':'cooling/','#need-wellness':'wellness/','#need-community':'community/','#need-housing':'../houses/','#eating':'../eating/','#need-model':'food/#meter'};if(map[location.hash])location.replace(map[location.hash])}
var b=document.getElementById('theme-toggle');if(b)b.addEventListener('click',function(){var r=document.documentElement,cur=r.dataset.theme||(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),next=cur==='dark'?'light':'dark';r.dataset.theme=next;try{localStorage.setItem('theme',next)}catch(e){}});
})();
// Challenge dates, recomputed in the reader's browser (the page carries the build-day values as a fallback): a day's
// challenge starts at 18:00 UTC, an Original runs Friday to Sunday, and the cycle repeats every 364 days from 2 April 2025.
(function(){
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],START='2025-04-02';
function dn(i){return Date.UTC(+i.slice(0,4),+i.slice(5,7)-1,+i.slice(8,10))/864e5}
function iso(n){return new Date(n*864e5).toISOString().slice(0,10)}
function wd(n){return new Date(n*864e5).getUTCDay()}
function short(n){var d=new Date(n*864e5);return d.getUTCDate()+' '+MON[d.getUTCMonth()]+' '+d.getUTCFullYear()}
function esc(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
var t=dn(new Date(Date.now()-18*36e5).toISOString().slice(0,10));
document.querySelectorAll('[data-next-run]').forEach(function(el){var b=dn(el.getAttribute('data-next-run')),len=+el.getAttribute('data-run-days')||1,r=b+364*Math.max(0,Math.ceil((t-b-(len-1))/364));var txt=r<=t?'Running now, until 18:00 UTC '+short(r+len):short(r)+' (in '+(r-t)+' day'+(r-t===1?'':'s')+')';if(el.hasAttribute('data-inline'))txt=r<=t?'r'+txt.slice(1):'next run '+txt;el.textContent=txt;var td=el.closest('td');if(td)td.setAttribute('data-sort',iso(r))});
var sc=document.getElementById('challenge-schedule');if(!sc)return;var list;try{list=JSON.parse(sc.textContent)}catch(e){return}
var js=document.querySelector('script[src$="page.js"]'),base=js?new URL('.',js.src):new URL('/',location.href);
function on(n){var w=wd(n);if(w===6)n-=1;else if(w===0)n-=2;var diff=n-dn(START);if(diff<0)return null;var b=iso(dn(START)+diff%364);for(var i=0;i<list.length;i++)if(list[i].d===b)return list[i];return null}
function link(c){return '<a href="'+esc(new URL(c.u,base).href)+'">'+esc(c.n)+'</a>'}
var now=on(t);if(!now)return;
var len=now.t==='Original'?3:1,start=dn(now.d)+364*Math.max(0,Math.ceil((t-dn(now.d)-(len-1))/364)),end=start+len,up=[];for(var i=1;up.length<5&&i<10;i++){var w=wd(t+i),c=on(t+i);if(w===0||w===6||!c||c===now)continue;up.push({n:t+i,c:c})}
var until=' <span class="objective-note">'+(now.n.slice(-now.t.length)===now.t?'':esc(now.t)+' · ')+'until 18:00 UTC ';
var home=document.getElementById('home-today');if(home){var hm=home.querySelector('.cc-main'),hn=home.querySelector('.cc-next a');if(hm)hm.innerHTML=link(now)+until+DAY[wd(end)].slice(0,3)+' '+short(end)+'</span>';if(hn&&up[0]&&home.querySelector('.cc-next').textContent.indexOf('Next:')===0)home.querySelector('.cc-next').innerHTML='Next: '+link(up[0].c)+(up[0].c.n.slice(-up[0].c.t.length)===up[0].c.t?'':' ('+esc(up[0].c.t)+')')+' · '+home.querySelector('.cc-next').lastElementChild.outerHTML}
var box=document.getElementById('today-challenge');if(box){var m=box.querySelector('.today-main');if(m)m.innerHTML=link(now)+until+'on '+DAY[wd(end)]+' '+short(end)+'</span>';var smalls=box.querySelectorAll('p.small');if(smalls[0])smalls[0].innerHTML='Coming up, each from 18:00 UTC: '+up.map(function(u){return DAY[wd(u.n)].slice(0,3)+' '+short(u.n)+': '+link(u.c)+' ('+esc(u.c.t)+')'}).join(' · ')}
})();

// Language picker: shows building, plant and resource names as the game shows them in the chosen language.
// lang.json (written by the build) is fetched only once a language is picked; English needs nothing.
(function(){var s=document.getElementById('lang-pick'),me=document.querySelector('script[src*="page.js"]');if(!s||!me||!window.fetch||!document.createTreeWalker)return;
var base=new URL('.',me.src),data=null,cur='';try{cur=localStorage.getItem('o2-lang')||''}catch(e){}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function pathOf(href){try{var u=new URL(href,location.href);if(u.origin!==base.origin||u.pathname.indexOf(base.pathname)!==0)return null;return decodeURIComponent(u.pathname.slice(base.pathname.length))}catch(e){return null}}
// Matches the bare name, or one after a count or an English article ("9 Clay", "a Bakery"), and changes only the name.
function swapText(el,from,to){var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,t;while((n=w.nextNode())){t=n.nodeValue.trim();if(t===from||t.slice(-from.length-1)===' '+from&&/^(?:[\d.,×x+ ]+|an?|the|←)$/i.test(t.slice(0,-from.length-1).trim())){var i=n.nodeValue.lastIndexOf(from);n.nodeValue=n.nodeValue.slice(0,i)+to+n.nodeValue.slice(i+from.length);return true}}return false}
function roots(){return ['#content','#nav'].map(function(q){return document.querySelector(q)}).filter(Boolean)}
function reset(){roots().forEach(function(r){r.querySelectorAll('[data-lang-added]').forEach(function(e){e.remove()});r.querySelectorAll('[data-loc]').forEach(function(e){swapText(e,e.dataset.loc,e.dataset.en);e.removeAttribute('lang');e.removeAttribute('dir');delete e.dataset.loc;delete e.dataset.en})})}
function apply(){reset();if(!data||!cur)return;var L=data.languages.filter(function(l){return l.code===cur})[0];if(!L)return;var here=data.paths[pathOf(location.href)];
 // Each object has forms (name, plural, counted plural); the first one that matches is swapped for the same form.
 function swap(el,key){var forms=(data.names[key]||{}).forms||[];for(var i=0;i<forms.length;i++){var f=forms[i],to=f[L.code];if(to&&f.en&&to!==f.en&&swapText(el,f.en,to)){el.dataset.en=f.en;el.dataset.loc=to;el.lang=L.lang;if(L.dir)el.dir=L.dir;return true}}return false}
 roots().forEach(function(r){r.querySelectorAll('a[href]').forEach(function(a){var k=data.paths[pathOf(a.getAttribute('href'))];if(k)swap(a,k)});if(here)r.querySelectorAll('h1,.infobox-title,.crumbs>span:last-child').forEach(function(h){if(swap(h,here)&&h.tagName==='H1')h.insertAdjacentHTML('afterend','<p class="en-name" data-lang-added>'+esc(data.names[here].forms[0].en)+'</p>')})})}
function load(){if(data||!cur)return Promise.resolve();return fetch(new URL('lang.json',base)).then(function(r){return r.json()}).then(function(d){data=d})}
s.value=cur;if(s.value!==cur)cur='';s.addEventListener('change',function(){cur=s.value;try{cur?localStorage.setItem('o2-lang',cur):localStorage.removeItem('o2-lang')}catch(e){}load().then(apply,function(){})});
if(cur)load().then(apply,function(){});})();
