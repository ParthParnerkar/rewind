{
// ============ helpers ============
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const IN=!!window.claude?.use;               // true only while running inside Claude, where outside sites are blocked
const VERSION='1.7, 30 Dec 2026';            // shown at the bottom of Stats
const YEAR=new Date().getFullYear();
const KIND={h:'Movie',b:'Bollywood',t:'TV show'};
const GENRES=['Action','Animation','Comedy','Crime','Drama','Fantasy','Horror','Musical','Romance','Sci-Fi','Thriller'];
const TAGS=['Plot','Acting','Characters','Direction','Music','Visuals','Dialogue','Pacing','Humor','Emotion','Ending','Twists'];
const plain=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const slug=(t,y)=>{const s=plain(t).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90);return (s||'x'+[...t].reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,7).toString(36))+'-'+y};
const nm=new Map(),norm=s=>{let v=nm.get(s);if(v===undefined){v=plain(s).replace(/&/g,'and').replace(/[^a-z0-9\u0900-\u097f]+/g,' ').trim();if(nm.size>40000)nm.clear();nm.set(s,v)}return v};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return (h^h>>>15)>>>0};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v));return true}catch{return null}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const http=u=>/^https:\/\//.test(u||'')?u:'';
const base=Object.entries(window.CATALOG||{}).flatMap(([k,s])=>s.trim().split('\n').map(l=>{const [t,y,g,w]=l.split('|');return{id:k+'-'+slug(t,y),t,y:+y,g,w,k}}));
const baseMap=new Map(base.map(x=>[x.id,x]));

// ============ state ============
let lib=new Map(),found=new Map(),ready=false;
const ui={tab:'movies',world:'m',lib:'rank',kind:'all',genre:'',era:'',sort:'top',n:30,sheet:null,friend:'',fsort:'top',ost:'all',on:30};
const get=id=>lib.get(id)||found.get(id)||baseMap.get(id);
const all=()=>{const m=new Map(base.map(x=>[x.id,x]));for(const[i,x]of found)m.set(i,x);for(const[i,x]of lib)m.set(i,{...m.get(i),...x});return[...m.values()]};
const rated=x=>x?.s==='watched'&&typeof x.r==='number';
const fmt=r=>Number.isInteger(+r)?String(+r):(+r).toFixed(1);
const verdict=r=>r>=8.5?['Loved it','Yes, you loved it.']:r>=6.5?['Liked it','Yes, you liked it.']:r>=4.5?['It was okay','Sort of. You found it okay.']:["Didn't like it","No, you didn't like it."];
const group=x=>x.k==='t'?'shows':'movies';
const ranked=()=>[...lib.values()].filter(rated).sort((a,b)=>b.r-a.r||(b.at||0)-(a.at||0));
const home=()=>ui.tab==='movies'||ui.tab==='shows',inWorld=x=>(x.k==='t')===(ui.world==='s');
const sv=r=>r>=8.5?'#f0c65f':r>=6.5?'#7fcfae':r>=4.5?'#b3b3c2':'#e98795';      // score colours: loved, liked, okay, didn't
const inKind=x=>inWorld(x)&&(ui.kind==='all'||(ui.kind==='new'?x.y===YEAR:x.k===ui.kind));
const tidy=o=>{const x={...o};if(typeof x.p==='number'){if(typeof x.r!=='number')x.r=Math.round(x.p/5)/2;delete x.p}if(x.sr){const l=seasonScores(x.sr);if(l.length)x.sr=Object.fromEntries(l);else{delete x.sr;delete x.rs}}return x}; // older 0–100 scores become 0–10
// A show is always one entry. sr holds season scores, sn how many seasons are out, and rs marks a show score that is the average of its seasons.
const seasonScores=sr=>Object.entries(sr&&typeof sr==='object'?sr:{}).filter(([n,r])=>/^\d{1,4}$/.test(n)&&typeof r==='number'&&r>=0&&r<=10).map(([n,r])=>[+n,r]).sort((a,b)=>a[0]-b[0]);
const seasonAvg=sr=>{const l=seasonScores(sr);return l.length?Math.round(l.reduce((a,x)=>a+x[1],0)/l.length*10)/10:null};
const seasonNote=x=>{const n=seasonScores(x?.sr).length,t=+x?.sn||0;return!n?'':t&&n>=t?(t===1?'Season 1 rated':`All ${t} seasons rated`):`${n}${t?' of '+t:''} season${(t||n)===1?'':'s'} rated`};
const good=o=>o&&typeof o.t==='string'&&o.t&&KIND[o.k];

// ============ covers ============
const PAL=[['#2a1620','#c0566f'],['#141d2e','#5a86c4'],['#13231f','#4f9c84'],['#291d12','#c08a4a'],['#1f1830','#8a72c4'],['#12232a','#4b9bb0'],['#2a1814','#c46a52'],['#22222a','#8f8fa3']];
const ART={Action:h=>Array.from({length:9},(_,i)=>`<path d="M50 48L${50+110*Math.cos(i*.7+h%7)} ${48+110*Math.sin(i*.7+h%7)}L${50+110*Math.cos(i*.7+.32+h%7)} ${48+110*Math.sin(i*.7+.32+h%7)}Z"/>`).join(''),
Drama:h=>`<circle cx="${30+h%40}" cy="62" r="30"/><path d="M0 62H100V68H0ZM0 74H100V78H0ZM0 84H100V86H0Z"/>`,
Comedy:h=>[0,1,2,3,4].map(i=>`<circle cx="${(h>>i*3)%90+5}" cy="${12+i*17}" r="${7+(h>>i)%11}"/>`).join(''),
'Sci-Fi':h=>[40,30,20].map(r=>`<circle cx="${40+h%25}" cy="48" r="${r}" fill="none" stroke="currentColor" stroke-width="3"/>`).join('')+`<circle cx="${40+h%25}" cy="48" r="9"/>`,
Crime:h=>Array.from({length:9},(_,i)=>`<path d="M0 ${i*10+4}L100 ${i*10-8+h%9}v${1.5+i*.6}L0 ${i*10+6+i*.6}Z"/>`).join(''),
Romance:h=>`<circle cx="38" cy="48" r="25"/><circle cx="64" cy="${42+h%12}" r="25" fill="none" stroke="currentColor" stroke-width="4"/>`,
Horror:h=>`<path d="M0 0H100V30L88 66 76 28 64 ${74+h%14} 50 30 38 60 25 26 12 ${66+h%16} 0 30Z"/>`,
Fantasy:h=>`<circle cx="${66+h%14}" cy="24" r="12"/><path d="M-6 92L30 34 52 70 70 46 108 92Z"/>`,
Animation:h=>`<rect x="14" y="20" width="34" height="34" rx="6" transform="rotate(${h%40-20} 31 37)"/><circle cx="70" cy="34" r="17"/><path d="M34 88L54 56 74 88Z"/>`,
Musical:h=>Array.from({length:7},(_,i)=>{const v=16+(h>>i*2)%56;return`<rect x="${8+i*12.5}" y="${88-v}" width="8" height="${v}"/>`}).join(''),
Thriller:h=>`<path d="M4 48Q50 ${4+h%10} 96 48Q50 ${92-h%10} 4 48Z"/><circle cx="50" cy="48" r="15" fill="var(--f)"/><circle cx="50" cy="48" r="6"/>`};
const art=ls('rw-art')||{};                                   // id -> [cover url, page name or show number]
const cover=x=>http(x.img)||http(art[x.id]?.[0]);
const poster=(x,tag='span',attr='')=>{const h=hash(x.t+x.y),[f,a]=PAL[h%PAL.length],long=Math.max(...x.t.split(/[\s–-]+/).map(w=>w.length),1),size=Math.min(x.t.length>34?11.5:x.t.length>20?14:18,80/(long*.62)),c=cover(x);
 return`<${tag} class="p" data-art="${esc(x.id)}" ${attr} style="--f:${f};--g:${f};background:${f}"><svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMin slice" aria-hidden="true" fill="currentColor" style="color:${a};opacity:.5">${(ART[x.g]||ART.Drama)(h)}</svg><b style="font-size:${size.toFixed(1)}cqw">${esc(x.t)}</b>${c?`<img class="cv" src="${esc(c)}" alt="" loading="lazy" decoding="async">`:''}</${tag}>`};
document.addEventListener('error',e=>{if(e.target.classList?.contains('cv'))e.target.remove()},true);
let artT;
function setArt(id,img,ref){
  art[id]=[img||'',ref||''];clearTimeout(artT);artT=setTimeout(()=>ls('rw-art',art),800);
  if(http(img))document.querySelectorAll(`[data-art="${CSS.escape(id)}"]`).forEach(el=>{if(el.querySelector('img'))return;const i=new Image();i.className='cv';i.alt='';i.decoding='async';i.src=img;el.append(i)});
}
const filmQ=new Map(),tvQ=new Map();let filmT,tvOn=false;
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);wantArt(get(e.target.dataset.art))}},{rootMargin:'350px'});
const arts=(root=document)=>{if(!IN)root.querySelectorAll('[data-art]').forEach(el=>{if(!el.querySelector('img'))io.observe(el)})};
function wantArt(x){if(!x||IN||x.img||art[x.id])return Promise.resolve();
  const q=x.k==='t'?tvQ:filmQ,was=q.get(x.id);if(was)return was.p;let done;const p=new Promise(r=>done=r);q.set(x.id,{x,p,done});
  if(x.k==='t')runTv();else{clearTimeout(filmT);filmT=setTimeout(runFilms,70)}return p}

// ============ Wikipedia (movies) and TVMaze (shows) ============
const WIKI='https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&';
let online=true;
async function getJson(u,signal){for(let i=0;;i++){let r;try{r=await fetch(u,{signal});online=true}catch(e){if(e.name!=='AbortError')online=false;throw e}if(r.status===429&&i<2){await sleep(3500);continue}if(r.status===404)return null;if(!r.ok)throw Error('http '+r.status);return r.json()}}
const wiki=(p,signal)=>getJson(WIKI+new URLSearchParams(p),signal);
const CARD={prop:'pageimages|description|extracts',piprop:'thumbnail',pithumbsize:500,pilicense:'any',pilimit:50,exintro:1,explaintext:1,exsentences:2,exlimit:20};
const genreOf=s=>{s=s.toLowerCase();const R=[['Animation',/animat|anime/],['Horror',/horror|slasher/],['Sci-Fi',/science fiction|sci-fi|science-fiction|dystopian/],['Musical',/musical|music/],['Romance',/romantic|romance/],['Action',/superhero|action|martial|spy|war film|\bwar\b/],['Crime',/crime|heist|gangster|detective|police/],['Thriller',/thriller|mystery/],['Fantasy',/fantasy|mytholog/],['Comedy',/comedy|sitcom|satir/]];return(R.find(r=>r[1].test(s))||['Drama'])[0]};
const BAD=/\b(series of films|film series|franchise|trilogy|soundtrack|album|song|single|episode|season|character|novel|book|video game|company|studio|award|festival|actor|actress|singer|genre|topics)\b/i;
function fromWiki(p){
  const ext=p.extract||'',d=(p.description||ext.split('. ')[0]).replace(/\b(based on|about|by|directed by|starring)\b.*$/i,''),t0=p.title;
  if(/^(List of|Category:)/.test(t0)||BAD.test(d)||/\((soundtrack|film series|franchise|season \d|character)/i.test(t0))return null;
  const film=/\b(film|movie)\b/i.test(d),tv=!film&&/\b(television|tv|web series|miniseries|sitcom|streaming|drama series|animated series)\b/i.test(d);if(!film&&!tv)return null;
  const y=p.fy||(/\bupcoming\b/i.test(p.description+' '+ext)&&YEAR+1)||+((p.description||'').match(/\b(19|20)\d\d\b/)||t0.match(/\b(19|20)\d\d\b/)||ext.match(/\b(19|20)\d\d\b/)||[0])[0];if(!y)return null;
  const t=t0.replace(/ \([^)]*(film|TV series|series|miniseries|movie)\)$/i,''),k=tv?'t':/hindi/i.test(ext)?'b':'h';
  return{id:k+'-'+slug(t,y),t,y,g:genreOf(d+' '+ext.split('. ')[0]),w:'',k,img:tv?'':http(p.thumbnail?.source),ref:tv?'':t0,i:p.index||0,ext};
}
const strip=h=>new DOMParser().parseFromString(String(h||''),'text/html').body.textContent.trim();
function fromTv(o){const y=+(o.premiered||'').slice(0,4);if(!o.name||!y)return null;return{id:'t-'+slug(o.name,y),t:o.name,y,g:genreOf((o.genres||[]).join(' ')+' '+(o.type||'')),w:'',k:'t',img:http(o.image?.medium),ref:String(o.id)}}
// one entry per title: a web result that is already known keeps the known entry
function adopt(x){
  if(!x)return null;const n=norm(x.t),same=y=>group(y)===group(x)&&Math.abs(y.y-x.y)<2&&norm(y.t.endsWith(' (US)')?y.t.slice(0,-5):y.t)===n;
  const e=[...lib.values()].find(same)||base.find(same)||[...found.values()].find(same);
  if(e){if(x.img&&!cover(e))setArt(e.id,x.img,x.ref);return get(e.id)}
  const{i,ext,...o}=x;found.set(o.id,o);return o}
async function runFilms(){
  const batch=[...filmQ.values()].slice(0,15);if(!batch.length)return;batch.forEach(b=>filmQ.delete(b.x.id));
  if(filmQ.size)filmT=setTimeout(runFilms,250);
  const cand=x=>[`${x.t} (${x.y} film)`,`${x.t} (film)`,x.t].map(s=>s.replace(/[|#<>[\]{}]/g,''));
  try{
    const r=await wiki({titles:batch.flatMap(b=>cand(b.x)).join('|'),redirects:1,...CARD,prop:'pageimages|description'}),go={};
    for(const m of[...(r.query?.normalized||[]),...(r.query?.redirects||[])])go[m.from]=m.to;
    const pages=new Map((r.query?.pages||[]).map(p=>[p.title,p]));
    for(const b of batch){let hit=null;for(const[i,c]of cand(b.x).entries()){let t=c;for(let j=0;j<3&&go[t];j++)t=go[t];const p=pages.get(t),d=p?.description||'';if(!p||p.missing||!/film|movie/i.test(d+(i<2?p.title:'')))continue;const y=+(d.match(/\b(19|20)\d\d\b/)||[0])[0];if(y?Math.abs(y-b.x.y)<2:i===0){hit=p;break}}
      if(!hit)try{const s=await wiki({generator:'search',gsrsearch:`${b.x.t} ${b.x.y} film`,gsrlimit:4,...CARD});const f=(s.query?.pages||[]).sort((a,c)=>a.index-c.index).map(o=>fromWiki(o)).find(f=>f&&f.k!=='t'&&Math.abs(f.y-b.x.y)<2&&(norm(f.t).includes(norm(b.x.t).slice(0,8))));if(f)hit={title:f.ref,thumbnail:{source:f.img}}}catch{}
      if(hit)setArt(b.x.id,http(hit.thumbnail?.source),hit.title);b.done()}
  }catch{batch.forEach(b=>b.done())}
}
async function runTv(){
  if(tvOn)return;tvOn=true;
  while(tvQ.size){const[id,b]=tvQ.entries().next().value;tvQ.delete(id);
    try{const r=await getJson('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(b.x.t.replace(/ \(US\)$/,''))),l=(r||[]).map(o=>o.show),n=norm(b.x.t.replace(/ \(US\)$/,'')),near=o=>Math.abs(+(o.premiered||'0').slice(0,4)-b.x.y)<2;
      const o=l.find(o=>norm(o.name)===n&&near(o))||l.find(near)||l.find(o=>norm(o.name)===n);if(o)setArt(id,http(o.image?.medium),String(o.id))}catch{}
    b.done();await sleep(tvQ.size?480:0)}
  tvOn=false}

// type-ahead: known titles at once, then the web
const fit=(x,q)=>{const n=norm(x.t),k=norm(q);return n===k?100:n.startsWith(k)?70:(' '+n).includes(' '+k)?50:k.split(' ').every(w=>(' '+n).includes(' '+w))?35:(' '+norm(x.w||'')).includes(' '+k)&&k.length>3?20:0};
const local=q=>norm(q)?all().map(x=>[x,fit(x,q)+(lib.has(x.id)?12:0)]).filter(a=>a[1]>12).sort((a,b)=>b[1]-a[1]||b[0].y-a[0].y).map(a=>a[0]):[];
async function webFind(q,signal){
  const S=p=>p.then(r=>(r?.query?.pages||[]).sort((a,b)=>a.index-b.index).map(o=>fromWiki(o)).filter(x=>x&&x.k!=='t'),e=>{if(e.name==='AbortError')throw e;return null});
  const[a,b,c]=await Promise.all([S(wiki({generator:'prefixsearch',gpssearch:q,gpslimit:20,...CARD},signal)),S(wiki({generator:'search',gsrsearch:q+' film',gsrlimit:10,...CARD},signal)),getJson('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q),signal).then(r=>(r||[]).map(o=>fromTv(o.show)).filter(Boolean),e=>{if(e.name==='AbortError')throw e;return null})]);
  if(!a&&!b&&!c)throw Error('offline');
  const seen=new Set(),out=[];for(const x of[...(a||[]),...(c||[]).slice(0,6),...(b||[])]){const e=adopt(x);if(e&&!seen.has(e.id)){seen.add(e.id);out.push(e)}}return out}

// explore: movies come from Wikipedia three years at a time, shows come from TVMaze 250 at a time, most popular first
const br={key:''};
const GW={'Sci-Fi':'"science fiction"',Animation:'animated',Romance:'romantic',Musical:'musical'};
const FOREIGN=/\b(Indian|Japanese|South Korean|Korean|Chinese|Hong Kong|Taiwanese|French|German|Italian|Spanish|Russian|Nigerian|Turkish|Bangladeshi|Pakistani|Philippine|Filipino|Iranian|Mexican|Brazilian|Thai|Indonesian|Polish|Swedish|Danish|Norwegian|Dutch|Tamil|Telugu|Malayalam|Kannada|Bengali|Punjabi)\b/;
const bkey=()=>[ui.world,ui.kind,ui.genre,ui.era].join();
const kindsNow=()=>ui.kind==='soon'?[]:ui.world==='s'?['t']:ui.kind==='h'||ui.kind==='b'?[ui.kind]:['h','b'];
const span=k=>{const from=+ui.era||0,lo=ui.kind==='new'?YEAR:Math.max(from,k==='b'?2000:1990),hi=ui.kind==='new'?YEAR:Math.min(from?from+9:YEAR,YEAR);return[lo,hi]};
function resetBrowse(){const f={};for(const k of kindsNow())f[k]={turn:0,q:[],end:false,dry:0};Object.assign(br,{key:bkey(),f,items:[],have:new Set(),idle:0,busy:false,end:!kindsNow().length,err:false})}
async function fillFilms(k,f){
  const[lo,hi]=span(k),wins=Math.ceil((hi-lo+1)/3);if(wins<1){f.end=true;return[]}
  const w=f.turn%wins,page=Math.floor(f.turn/wins);f.turn++;
  const ys=[0,1,2].map(i=>hi-w*3-i).filter(y=>y>=lo),r=await wiki({generator:'search',gsrsearch:`incategory:"${ys.map(y=>y+' films').join('|')}" ${k==='h'?'"American"':'"Hindi-language"'} ${ui.genre?GW[ui.genre]||ui.genre.toLowerCase():''}`.trim(),gsrsort:'incoming_links_desc',gsrlimit:20,gsroffset:page*20,...CARD});
  const pages=r.query?.pages||[];f.dry=pages.length?0:f.dry+1;if(f.dry>=wins)f.end=true;
  return pages.sort((a,b)=>a.index-b.index).map(p=>fromWiki(p)).filter(x=>x&&x.k===k&&x.img&&x.y>=lo&&x.y<=hi&&(k==='b'||/American|Hollywood/.test(x.ext)||!FOREIGN.test(x.ext)))}
async function fillTv(f){
  // older pages hold the best known shows; pages from about 170 on hold the 2020s
  const late=ui.kind==='new'||+ui.era>=2020,n=f.turn++,page=ui.kind==='new'?355-n+(n>14?1000:0):late?170+n:ui.era?n:n%2?170+(n-1)/2:n/2;
  if(page<0||page>1000){f.end=true;return[]}
  const r=await getJson('https://api.tvmaze.com/shows?page='+page);if(!r){if(late||!(n%2)||ui.era)f.end=true;return[]}
  const from=+ui.era;return r.filter(o=>o.image&&/^(English|Hindi)$/.test(o.language)&&/^(Scripted|Animation|Reality|Documentary)$/.test(o.type)&&(o.weight||0)>=(ui.kind==='new'?25:45)).sort((a,b)=>b.weight-a.weight).map(fromTv).filter(x=>x&&x.y<=YEAR&&(ui.kind!=='new'||x.y===YEAR)&&(!from||(x.y>=from&&x.y<from+10)))}
async function browse(){
  if(IN)return;if(br.key!==bkey())resetBrowse();if(br.busy||br.end)return;
  const me=br.key,f=br.f;br.busy=true;br.err=false;paintMore();let bad=0,tried=0;
  await Promise.all(Object.keys(f).filter(k=>f[k].q.length<10&&!f[k].end).map(async k=>{tried++;try{f[k].q.push(...await(k==='t'?fillTv(f[k]):fillFilms(k,f[k])))}catch{f[k].turn=Math.max(0,f[k].turn-1);bad++}}));
  if(br.key!==me)return;                       // filters changed meanwhile
  const had=br.items.length;for(let i=0;i<(ui.world==='s'?20:10);i++)for(const k in f){const x=f[k].q.shift();if(!x||(ui.genre&&x.g!==ui.genre))continue;const e=adopt(x);if(!br.have.has(e.id)&&!baseMap.has(e.id)&&!lib.has(e.id)){br.have.add(e.id);br.items.push(e)}}
  br.busy=false;br.err=tried>0&&bad===tried;br.idle=br.items.length>had||br.err?0:br.idle+1;br.end=br.idle>24||Object.values(f).every(v=>v.end&&!v.q.length);
  if(home())growGrid()}
// how much there is to explore: search totals per decade measured 30 Dec 2026, trimmed for entries without a usable cover
const POOL={h:{1990:6749,2000:10320,2010:12049,2020:6948},b:{2000:1018,2010:1506,2020:1062}};
function poolText(){
  const n=k=>Object.entries(POOL[k]).reduce((a,[d,v])=>a+(!ui.era||ui.era===d?v:0),0)*(k==='h'?.8:.9),nice=v=>v<1000?Math.floor(v/50)*50:Math.floor(v/500)*500;
  if(IN)return`${gridList.length} built-in ${ui.world==='s'?'shows':'movies'} here, the full catalog in Safari`;
  if(ui.kind==='soon')return'Announced movies, covers first';if(ui.kind==='new')return`Released in ${YEAR}`;
  if(ui.genre)return ui.genre+(ui.world==='s'?' shows':' movies');if(ui.world==='s')return'Best known first';
  const v=ui.kind==='all'?n('h')+n('b'):n(ui.kind);return v?`About ${nice(v).toLocaleString()} movies`:'No Bollywood titles before 2000'}
let soon=null,soonErr=false;
async function upcoming(){
  if(soon||IN)return;soon=[];soon.busy=true;
  try{const ask=(l,o)=>wiki({generator:'search',gsrsearch:`incategory:"${YEAR+1} films" ${l}`,gsrsort:'incoming_links_desc',gsrlimit:20,gsroffset:o,...CARD}),[a,b,c]=await Promise.all([ask('"American"',0),ask('"Hindi-language"',0),ask('"American"',20)]);
    const f=r=>(r.query?.pages||[]).sort((a,b)=>a.index-b.index).map(o=>fromWiki({...o,fy:YEAR+1})).filter(x=>x&&x.k!=='t');const A=[...f(a),...f(c)],B=f(b),seen=new Set();
    for(let i=0;i<40;i++)for(const x of[A[i],B[i]])if(x){const e=adopt(x);if(!seen.has(e.id)){seen.add(e.id);soon.push(e)}}
    soon.sort((a,b)=>!!cover(b)-!!cover(a))
  }catch{soon=null;soonErr=true}
  if(soon)soon.busy=false;if(home()&&ui.kind==='soon')growGrid(true)
}

// ============ plot, cast, director ============
const infoMem=new Map(Object.entries(ls('rw-info')||{}));
const sentences=(s,n,max)=>{const parts=s.replace(/\s+/g,' ').match(/[^.!?]+[.!?]+["”’']*(?=\s|$)/g)||[s],o=[];let cur='';for(const p of parts){cur+=p;if(/\b(Mr|Mrs|Ms|Dr|St|Jr|Sr|Lt|Col|Sgt|Capt|Gen|Prof|vs|No|[A-Z])\.$/.test(cur.trim()))continue;o.push(cur.trim());cur='';if(o.length>=n||o.join(' ').length>max)break}return(o.length?o:[cur.trim()]).join(' ')};
const field=(w,name)=>{const m=w.match(new RegExp('\\|\\s*'+name+'\\s*=([\\s\\S]*?)(?=\\n\\s*\\|\\s*[a-z_ ]+\\d*\\s*=|\\n\\s*\\}\\})','i'));if(!m)return[];
  let s=m[1].replace(/<!--[\s\S]*?-->/g,'').replace(/<ref[^>]*\/>/g,'').replace(/<ref[\s\S]*?<\/ref>/g,'').replace(/\{\{(efn|refn|sfn|nbsp)[^}]*\}\}/gi,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/\{\{\s*(ubl|plain ?list|unbulleted list|hlist|flatlist|based on|cast listing|nowrap|small)\s*/gi,'|').replace(/\{\{[^}]*?\|/g,'|').replace(/\}\}/g,'').replace(/'{2,}/g,'').replace(/&nbsp;/g,' ');
  return s.split(/<br\s*\/?>|\n\s*\*|\||\n/i).map(v=>v.replace(/<[^>]*>/g,'').replace(/^\s*[*:]\s*/,'').replace(/\s+as [A-Z].*$/,'').trim()).filter(v=>v&&!/^[a-z_]+\s*=/.test(v)&&!/:$/.test(v)&&v.length<50)};
async function info(x){
  if(infoMem.has(x.id))return infoMem.get(x.id);let o=null;
  if(IN){
    const s=await sampler();if(!s)throw{code:'not_granted'};
    const r=await s.json(`Give basic facts about this title: ${JSON.stringify({title:x.t,year:x.y,type:KIND[x.k],cast:x.w})}. Search the web if you aren't sure of it. Reply with only JSON: {"syn":"2 or 3 sentences in your own words with the premise and main characters, no twists or ending","dir":["director or creator"],"cast":["up to 6 actors"],"run":minutes as number or 0}. If you can't identify it reply {"syn":""}.`,{webSearch:true});
    const L=a=>(Array.isArray(a)?a:[]).filter(v=>typeof v==='string').slice(0,8);o={syn:String(r?.syn||'').slice(0,900),dir:L(r?.dir),cast:L(r?.cast),run:+r?.run||0,src:'Written by Claude'};
  }else{
    await wantArt(x);const ref=x.ref||art[x.id]?.[1];if(!ref){if(!online)throw Error('offline');return{syn:'',cast:[],dir:[]}}
    if(x.k==='t'){const r=await getJson(`https://api.tvmaze.com/shows/${encodeURIComponent(ref)}?embed=cast`),s=strip(r?.summary);
      o={syn:sentences(s,3,430),cast:(r?._embedded?.cast||[]).map(c=>c.person?.name).filter(Boolean).slice(0,8),dir:[],run:r?.averageRuntime||0,net:r?.webChannel?.name||r?.network?.name||'',st:r?.status||'',link:http(r?.url),src:'TVMaze'}}
    else{const r=await wiki({titles:ref,redirects:1,prop:'extracts|revisions',explaintext:1,exsectionformat:'wiki',rvprop:'content',rvslots:'main',rvsection:0}),p=r.query?.pages?.[0]||{},e=p.extract||'',w=p.revisions?.[0]?.slots?.main?.content||'';
      const plot=(e.match(/\n==\s*(?:Plot|Plot summary|Synopsis|Premise|Story|Summary)\s*==\s*\n([\s\S]*?)(?=\n==[^=]|$)/i)?.[1]||'').replace(/\n?===?[^=\n]+===?\n?/g,'\n').trim(),intro=e.split(/\n==/)[0].trim(),i2=sentences(intro,6,1400).replace(/^.*?[.!?]\s+/,'');
      o={syn:plot?sentences(plot.split('\n')[0].length>140?plot.split('\n')[0]:plot,3,430):sentences(i2||intro,3,430),full:plot.length>500?plot.slice(0,7000):'',cast:field(w,'starring').slice(0,8),dir:field(w,'director').slice(0,3),run:+(field(w,'runtime').join(' ').match(/\d{2,3}/)||[0])[0],link:'https://en.wikipedia.org/wiki/'+encodeURIComponent((p.title||ref).replace(/ /g,'_')),src:'Wikipedia'}}
  }
  if(o.syn){infoMem.set(x.id,o);while(infoMem.size>90)infoMem.delete(infoMem.keys().next().value);ls('rw-info',Object.fromEntries(infoMem))}
  return o}
const seaMem=new Map(Object.entries(ls('rw-sea')||{}));      // show id -> {at, l:[[season, year, episodes]]}, only seasons that have started
async function seasonsOf(x,force){
  const c=seaMem.get(x.id);if(c&&!force&&Date.now()-c.at<3*864e5)return c.l;if(IN||x.k!=='t')return[];
  try{await wantArt(x);const ref=get(x.id)?.ref||x.ref||art[x.id]?.[1];if(!ref)throw Error('no show number');
    const now=today(),all=(await getJson(`https://api.tvmaze.com/shows/${encodeURIComponent(ref)}/seasons`)||[]).filter(s=>Number.isInteger(s.number)&&s.number>0),out=all.filter(s=>s.premiereDate&&s.premiereDate<=now),l=(out.length?out:all.slice(0,1)).map(s=>[s.number,+(s.premiereDate||'').slice(0,4)||0,s.episodeOrder||0]);
    seaMem.set(x.id,{at:Date.now(),l});while(seaMem.size>300)seaMem.delete(seaMem.keys().next().value);ls('rw-sea',Object.fromEntries(seaMem));
    const m=lib.get(x.id);if(m&&l.length&&m.sn!==l.length){m.sn=l.length;try{store===localStore&&ls('rw-lib',Object.fromEntries(lib));shareSoon()}catch{}}
    return l
  }catch(e){if(c)return c.l;throw e}}
let sampleP;const sampler=()=>sampleP||=claude.use('sample');

// ============ pieces ============
const card=x=>{const m=lib.get(x.id);return`<div class="card">${poster(x,'button',`data-open="${esc(x.id)}" aria-label="${esc(x.t)}"`)}<button class="plus" data-rate="${esc(x.id)}" aria-label="${rated(m)?`Your score ${fmt(m.r)}. Change it`:'Score '+esc(x.t)}"><span class="${rated(m)?'d':''}" style="--c:${rated(m)?sv(m.r):''}">${rated(m)?fmt(m.r):'+'}</span></button><p>${esc(x.t)}</p><p class="s">${esc(x.y)}, ${esc(x.g)}</p></div>`};
const chips=()=>`<div class="chips" role="group" aria-label="Show">${(ui.world==='s'?[['all','All shows'],['new',`New in ${YEAR}`]]:[['all','All movies'],['h','Hollywood'],['b','Bollywood'],['new',`New in ${YEAR}`],...(IN?[]:[['soon',`Coming in ${YEAR+1}`]])]).map(([k,t])=>`<button data-kind="${k}" aria-pressed="${ui.kind===k}">${t}</button>`).join('')}</div>`;
const GC={Action:['#ff5a1f','#ffb01f'],Animation:['#00b3a4','#8be04e'],Comedy:['#ff9d00','#ffd84d'],Crime:['#3b3bd6','#8f5bff'],Drama:['#d6246e','#ff7a9c'],Fantasy:['#7a2cff','#d65bff'],Horror:['#b3122f','#ff5147'],Musical:['#e0218a','#ff8a5c'],Romance:['#ff4f8b','#ffa3c4'],'Sci-Fi':['#0077ff','#2fe0ff'],Thriller:['#0a7d6c','#2fc9a0']};
const genres=()=>`<div class="scr" role="group" aria-label="Genre">${GENRES.map(g=>`<button class="gen" data-genre="${g}" aria-pressed="${ui.genre===g}" style="--x:${GC[g][0]};--y:${GC[g][1]}"><svg viewBox="0 0 100 100" fill="currentColor" style="color:${GC[g][1]};--f:#14141a" aria-hidden="true">${ART[g](7)}</svg><span>${g}</span></button>`).join('')}</div>`;
const worlds=()=>{const c=w=>[...lib.values()].filter(x=>x.s==='watched'&&(x.k==='t')===(w==='s')).length;return`<div class="seg" role="group" aria-label="Movies or shows">${[['m','Movies'],['s','Shows']].map(([w,t])=>`<button data-world="${w}" aria-pressed="${ui.world===w}">${t}${c(w)?` (${c(w)})`:''}</button>`).join('')}</div>`};
const opts=(a,v)=>a.map(([k,t])=>`<option value="${k}" ${k===v?'selected':''}>${t}</option>`).join('');
const say=x=>x.like||x.note||(x.likeT?.length?'Liked: '+x.likeT.join(', ').toLowerCase():'');
const sc=x=>rated(x)?`<span class="sc" style="--c:${sv(x.r)}"><span class="d">${fmt(x.r)}</span></span>`:x.s==='want'?'<span></span>':'<span class="sc"><span class="add">Score</span></span>';
const row=(x,n)=>`<button class="row" data-open="${esc(x.id)}"><span class="n">${n}</span>${poster(x)}<span><strong>${esc(x.t)}</strong><span class="s">${esc(x.y)}, ${KIND[x.k]}</span>${seasonNote(x)?`<span class="s ssn">${seasonNote(x)}</span>`:''}${say(x)?`<span class="s say">${esc(say(x))}</span>`:''}</span>${sc(x)}</button>`;
const crow=(x,n)=>`<button class="crow" data-open="${esc(x.id)}"><span class="cp">${poster(x)}<span class="n">${n}</span></span><span><strong>${esc(x.t)}</strong><span class="s">${esc(x.y)}</span>${rated(x)?`<span class="d" style="--c:${sv(x.r)}">${fmt(x.r)}</span>`:'<span class="s">No score yet</span>'}</span></button>`;
const KSVG='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 27C6 26 5 17 12 15 12 7 22 5 25 10 31 6 39 11 37 17 44 19 43 28 36 28 35 34 28 36 25 33 20 37 13 34 13 27Z" fill="#fff6e2"/><path d="M13 27c1 3 5 4 8 2m4 4c4 1 9-1 11-5" stroke="#e9bd69" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="20.500" cy="19.500" r="2.300" fill="#2b0a05"/><circle cx="29.500" cy="19.500" r="2.300" fill="#2b0a05"/><path d="M21.500 24.500q3.500 3 7 0" stroke="#2b0a05" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const ICON={movies:'<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="12" rx="2.500"/><path d="M3 9 20 4.500M8 7.700l2.500-3M14 6l2.500-3M3 9l-.8-3L18.500 1.800"/></svg>',shows:'<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="m8 2.500 4 4.500 4-4.500"/></svg>',library:'<svg viewBox="0 0 24 24"><path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8Z"/></svg>',music:'<svg viewBox="0 0 24 24"><path d="M9 18V5.500L20 3v12.500"/><circle cx="6.200" cy="18" r="2.800"/><circle cx="17.200" cy="15.500" r="2.800"/></svg>',stats:'<svg viewBox="0 0 24 24"><path d="M5 20v-7M12 20V4M19 20v-11"/></svg>'};

// ============ screens ============
const day=new Date().toDateString();
function starter(){
  const taste={};for(const x of lib.values())if(rated(x)){const g=taste[x.g]||=[0,0];g[0]+=x.r-6;g[1]++}
  const s=x=>hash(day+x.id)%100+(taste[x.g]?taste[x.g][0]/(taste[x.g][1]+1)*12:0);
  return base.filter(x=>!lib.has(x.id)).map(x=>[x,s(x)]).sort((a,b)=>b[1]-a[1]).map(a=>a[0])}
const filt=l=>l.filter(inKind).filter(x=>!ui.genre||x.g===ui.genre).filter(x=>!ui.era||Math.floor(x.y/10)*10===+ui.era);
let gridList=[];
let stars=[];
function homeView(){
  const st=starter().filter(inWorld);stars=st.filter(x=>x.y>=(ui.world==='s'?2005:2000)).slice(0,9);
  gridList=filt([...st].sort((a,b)=>hash(b.id+day)%997-hash(a.id+day)%997));
  return`<div class="hi"><div class="glow" id="glow"></div>${IN?'':'<button class="fbb" data-feedback>Feedback</button>'}<h1>${ui.world==='s'?'Shows':'Movies'}</h1><div class="flow" id="flow" aria-label="Today's picks">${stars.map(x=>poster(x,'button',`data-open="${esc(x.id)}" aria-label="${esc(x.t)}"`)).join('')}</div><div class="now" id="now"></div></div>
  <section class="w"><h2>Pick a mood</h2>${genres()}</section>
  <section class="w" id="everything"><div class="ex"><div><h2>Explore</h2><p class="s" id="pool"></p></div><select id="era" aria-label="Years">${opts([['','Any year'],['2020','2020s'],['2010','2010s'],['2000','2000s'],['1990','1990s']],ui.era)}</select></div>${chips()}<div class="grid" id="grid"></div><div id="more"></div></section>`}
function flow(){
  const f=$('#flow'),b=[...f.children];let at=-1,due=0;if(!b.length)return;
  const paint=()=>{due=0;const mid=f.scrollLeft+f.clientWidth/2;let best=0,bd=1e9;b.forEach((e,i)=>{const d=(e.offsetLeft+e.offsetWidth/2-mid)/e.offsetWidth,c=Math.max(-1,Math.min(1,d));e.style.setProperty('--d',c.toFixed(3));e.style.setProperty('--m',Math.abs(c).toFixed(3));if(Math.abs(d)<bd){bd=Math.abs(d);best=i}});
    if(best!==at){at=best;const x=stars[at];$('#glow').innerHTML=poster(x);arts($('#glow'));$('#now').innerHTML=`<h2>${esc(x.t)}</h2><p class="s">${esc(x.y)}, ${x.k==='t'?'':KIND[x.k]+', '}${esc(x.g)}</p><div class="acts"><button class="go" data-rate="${esc(x.id)}">I’ve seen it</button><button class="alt" data-want="${esc(x.id)}">Watch later</button></div>`}};
  f.addEventListener('scroll',()=>{due||=requestAnimationFrame(paint)},{passive:true});const c=b[Math.min(2,b.length-1)];f.scrollLeft=c.offsetLeft+c.offsetWidth/2-f.clientWidth/2;paint()}
const gridAll=()=>ui.kind==='soon'?soon||[]:[...gridList,...(br.key===bkey()?br.items:[])];
const moreIO=new IntersectionObserver(es=>{const g=$('#grid');if(es.some(e=>e.isIntersecting)&&g&&g.n>=ui.n){ui.n+=30;growGrid()}},{rootMargin:'900px'});
function growGrid(reset){const g=$('#grid');if(!g)return;if(reset){g.innerHTML='';g.n=0;$('#pool').textContent=poolText();$('#era').hidden=ui.kind==='new'||ui.kind==='soon'}
  const l=gridAll().slice(g.n||0,ui.n);if(l.length){g.insertAdjacentHTML('beforeend',l.map(x=>card(get(x.id)||x)).join(''));g.n=(g.n||0)+l.length;arts(g)}
  if(!IN&&ui.kind!=='soon'&&g.n<ui.n&&!(br.key===bkey()&&(br.busy||br.end||br.err)))browse();paintMore()}
function paintMore(){const m=$('#more'),g=$('#grid');if(!m)return;const left=gridAll().length>(g.n||0),now=br.key===bkey();
  m.innerHTML=ui.kind==='soon'?(soonErr?'<p class="s">Couldn’t reach the movie database.</p><button class="alt" data-more>Try again</button>':soon?.busy?'<p class="s">Loading titles…</p>':'')
   :left?'':IN?'<p class="s">That’s the built-in list.</p>':now&&br.err?'<p class="s">Couldn’t reach the movie database.</p><button class="alt" data-more>Try again</button>':now&&br.end?`<p class="s">${g.n?'You’ve reached the end.':'Nothing matches these filters.'}</p>`:'<p class="s">Loading more titles…</p>';
  // watch the bottom afresh so the next batch loads as you scroll
  moreIO.disconnect();moreIO.observe(m)}
function library(){
  const mine=[...lib.values()].filter(inWorld),seen=mine.filter(x=>x.s==='watched'),later=mine.filter(x=>x.s==='want').sort((a,b)=>(b.at||0)-(a.at||0)),what=ui.world==='s'?'shows':'movies';
  if(!ready)return'';
  let h=`<div class="tabs" role="group" aria-label="View">${[['rank','Ranking'],['diary','Diary'],['later','Watch later']].map(([k,t])=>`<button data-lib="${k}" aria-pressed="${ui.lib===k}">${t}</button>`).join('')}</div>`;
  if(ui.lib==='later')h+=later.length?`${later.length>1?'<p style="margin-bottom:16px"><button class="go" data-pick>Pick one for me</button></p>':''}<div class="grid">${later.map(card).join('')}</div>`:`<div class="empty"><h2>Nothing saved yet</h2><p>Tap “Watch later” on any title and it waits for you here.</p><button class="go" data-tab="${what}">Find ${what}</button></div>`;
  else if(!seen.length)h+=`<div class="empty"><h2>Which ${what} have you seen?</h2><p>Tap + and give it a score out of 10. Your ranking builds itself.</p></div><div class="grid">${(ui.world==='s'?['t-friends-1994','t-breaking-bad-2008','t-stranger-things-2016','t-game-of-thrones-2011','t-mirzapur-2018','t-panchayat-2020','t-the-office-us-2005','t-money-heist-2017','t-the-last-of-us-2023']:['h-titanic-1997','b-3-idiots-2009','h-inception-2010','b-dangal-2016','h-the-dark-knight-2008','b-zindagi-na-milegi-dobara-2011','h-avengers-endgame-2019','b-yeh-jawaani-hai-deewani-2013','h-interstellar-2014']).map(get).filter(Boolean).map(card).join('')}</div>`;
  else if(ui.lib==='diary'){
    const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),when=x=>x.d||iso(new Date(x.at||0));let mo='';
    for(const x of seen.sort((a,b)=>when(b).localeCompare(when(a))||(b.at||0)-(a.at||0))){const d=new Date(when(x)+'T12:00'),m=d.toLocaleDateString(undefined,{month:'long',year:'numeric'});if(m!==mo){h+=`<h2 class="h" style="margin-top:20px">${esc(m)}</h2>`;mo=m}h+=row(x,`${d.getDate()}<small>${esc(d.toLocaleDateString(undefined,{weekday:'short'}))}</small>`)}
  }else{
    const un=seen.filter(x=>!rated(x)),r=seen.filter(rated).sort({top:(a,b)=>b.r-a.r||(b.at||0)-(a.at||0),low:(a,b)=>a.r-b.r,az:(a,b)=>a.t.localeCompare(b.t),new:(a,b)=>b.y-a.y}[ui.sort]);
    if(un.length)h+=`<h2 class="h">Waiting for a score</h2>${un.map(x=>row(x,'')).join('')}<div style="height:18px"></div>`;
    let i=0;if(ui.sort==='top'&&r.length>2){const P=(x,n)=>`<button data-open="${esc(x.id)}" style="--c:${sv(x.r)}"><span class="n">${n}</span>${poster(x)}<strong>${esc(x.t)}</strong><span class="d">${fmt(x.r)}</span></button>`;h+=`<div class="pod">${P(r[1],2)}${P(r[0],1)}${P(r[2],3)}</div>`;i=3}
    h+=(r.length>1?`<div class="sel"><select id="sort" aria-label="Order">${opts([['top','Highest score first'],['low','Lowest score first'],['new','Newest release first'],['az','A to Z']],ui.sort)}</select></div>`:'')+r.slice(i).map((x,j)=>row(x,ui.sort==='top'?i+j+1:'')).join('');
  }
  return`<div class="w">${worlds()}${h}</div>`}
const alone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
// the titles behind any number on the Stats screen
function statList(key){
  const seen=[...lib.values()].filter(x=>x.s==='watched'&&inWorld(x)).sort((a,b)=>(b.r??-1)-(a.r??-1)||(b.at||0)-(a.at||0)),r=seen.filter(rated),what=ui.world==='s'?'shows':'movies',v=key.slice(2);
  if(key==='all')return['All '+what+' watched',seen];
  if(key==='avg')return['Counted in your average',r];
  if(key==='loved')return[(what==='shows'?'Shows':'Movies')+' you loved',r.filter(x=>x.r>=8.5)];
  if(key[0]==='b')return[+v?`Scored above ${v}, up to ${+v+1}`:'Scored 0 to 1',r.filter(x=>Math.max(0,Math.ceil(x.r)-1)===+v)];
  if(key[0]==='g')return[`${v} ${what}`,r.filter(x=>x.g===v)];
  return['You liked: '+v.toLowerCase(),seen.filter(x=>x.likeT?.includes(v))]}
const lst=$('#lst');let statKey='';
function drawStat(){const[t,l]=statList(statKey),n=l.length,msg=lst.contains(tb);lst.dataset.w=ui.world;
  lst.innerHTML=`<button class="x" data-close aria-label="Close">×</button><div class="lw"><h2>${esc(t)}</h2><p class="s">${n} ${ui.world==='s'?n===1?'show':'shows':n===1?'movie':'movies'}</p>${!n?'<p>Nothing here any more.</p>':ui.world==='s'?l.map((x,i)=>row(x,i+1)).join(''):`<div class="two">${[['b','Bollywood'],['h','Hollywood']].map(([k,t])=>{const p=l.filter(x=>x.k===k);return`<section class="ind"><h3>${t} <span>${p.length}</span></h3>${p.length?p.map((x,i)=>crow(x,i+1)).join(''):'<p class="s">None here yet.</p>'}</section>`}).join('')}</div>`}</div>`;if(msg)lst.append(tb);arts(lst)}
function stats(){
  const seen=[...lib.values()].filter(x=>x.s==='watched'&&inWorld(x)),r=seen.filter(rated),avg=l=>l.reduce((a,x)=>a+x.r,0)/l.length,N=(n,t,x,k)=>`<button data-stat="${k}" ${seen.length&&n!==0&&n!=='–'?'':'disabled'} style="--x:${x}"><span class="d">${n}</span><span class="s">${t}</span></button>`;
  let h=`${worlds()}<div class="nums">${N(seen.length,'watched','#f0c65f','all')}${N(r.length?avg(r).toFixed(1):'–','average','#7fcfae','avg')}${N(r.filter(x=>x.r>=8.5).length,'loved','var(--a)','loved')}</div>`;
  if(r.length){
    const b=Array(10).fill(0);r.forEach(x=>b[Math.max(0,Math.ceil(x.r)-1)]++);const top=Math.max(...b);
    h+=`<section><h2>How you score</h2><div class="hist">${b.map((n,i)=>`<button data-stat="b:${i}" ${n?'':'disabled'} aria-label="${n} scored ${i?'above '+i+', up to '+(i+1):'0 to 1'}"><span>${n||''}</span><i style="height:${n/top*118}px;--c:${sv(i+1)}"></i><span>${i+1}</span></button>`).join('')}</div></section>`;
    const g={};r.forEach(x=>(g[x.g]||=[]).push(x));const gl=Object.entries(g).map(([k,l])=>[k,avg(l),l.length]).sort((a,b)=>b[1]-a[1]);
    h+=`<section><h2>Average by genre</h2><div class="bars">${gl.map(([k,a,n])=>`<button data-stat="g:${esc(k)}"><span>${esc(k)}</span><i style="width:${a*10}%;--y:${GC[k]?.[1]}"></i><span class="d">${a.toFixed(1)}</span><span class="go2" aria-hidden="true">›</span></button>`).join('')}</div></section>`;
    const t={};seen.forEach(x=>(x.likeT||[]).forEach(k=>t[k]=(t[k]||0)+1));const tl=Object.entries(t).sort((a,b)=>b[1]-a[1]).slice(0,6);
    if(tl.length)h+=`<section><h2>What wins you over</h2><div class="tags">${tl.map(([k,n])=>`<button data-stat="t:${esc(k)}">${esc(k)}, ${n}</button>`).join('')}</div></section>`;
  }else h+=`<p class="s">Score a few titles and your averages show up here.</p>`;
  h+=slackPanel()+`<section><h2>Your data</h2><div class="panel"><p>${IN?'Your list is saved privately to your Claude account.':'Your list is saved on this phone, in this app. Keep a backup in case you change phones.'}${me&&!me.off?' Your friends can see your titles and scores.':''}</p><div class="acts">${IN?'':'<button class="alt" data-backup>Save backup file</button>'}<button class="alt" data-copy>Copy backup</button></div><label class="s" for="rest">To restore, paste a backup here${IN?'':' or choose the file'}.</label><textarea id="rest" rows="2" placeholder="Paste backup"></textarea><div class="acts">${IN?'':'<input type="file" id="file" accept=".json,application/json,text/plain" aria-label="Backup file">'}<button class="go" data-restore>Restore</button></div></div></section>`;
  if(!IN&&!alone())h+=`<section><h2>Put it on your Home Screen</h2><div class="panel"><ol><li>In Safari, tap Share.</li><li>Choose “Add to Home Screen”, then Add.</li><li>Open Rewind from the new icon and use it there.</li></ol><p class="s">The Home Screen app keeps its own list, separate from Safari. If you already scored titles here, copy a backup first.</p></div></section>`;
  h+=`<p class="s" style="margin-top:28px">${IN?'Covers load in the version you open in Safari.':'Movie covers, plots and cast come from <a href="https://en.wikipedia.org" target="_blank" rel="noopener">Wikipedia</a>. Show covers and details come from <a href="https://www.tvmaze.com" target="_blank" rel="noopener">TVMaze</a>. Text is under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA</a>.'}</p><p class="s" style="margin-top:10px">Rewind ${VERSION}</p>`;
  return`<div class="w">${h}</div>`}
function render(){
  document.body.dataset.w=ui.tab==='music'?'o':ui.world;document.body.classList.toggle('mus',ui.tab==='music');dot();
  $('#nav').innerHTML=[['movies','Movies'],['shows','Shows'],['music','Music'],0,['library','My list'],['stats','Stats']].map(a=>a?`<button data-tab="${a[0]}" ${ui.tab===a[0]?'aria-current="page"':''}>${ICON[a[0]]}${a[1]}</button>`:`<button class="bot" data-bot aria-label="Ask Kernel for a synopsis"><span class="kern">${KSVG}</span>Kernel</button>`).join('');
  $('#view').innerHTML=(home()?homeView:ui.tab==='stats'?stats:ui.tab==='friends'?friendsView:ui.tab==='music'?musicView:library)();
  if(home()){growGrid(true);flow()}if(ui.tab==='music')musicOn();
  arts();snap()}
// after a save, refresh the badges on Discover without losing the place on the page
function refresh(){if(lst.open){const y=lst.scrollTop;drawStat();lst.scrollTop=y}if(!home())return render();document.querySelectorAll('.plus').forEach(b=>{const m=lib.get(b.dataset.rate),s=b.firstElementChild;s.className=rated(m)?'d':'';s.style.setProperty('--c',rated(m)?sv(m.r):'');s.textContent=rated(m)?fmt(m.r):'+'})}

// ============ title page and scoring ============
const dlg=$('#dlg'),botD=$('#bot'),fbD=$('#fbk');
const head=x=>`<button class="x" data-close aria-label="Close">×</button><div class="top"><span class="bk">${poster(x)}</span>${poster(x)}<div><h2>${esc(x.t)}</h2><p class="s">${esc(x.y)}, ${KIND[x.k]}, ${esc(x.g)}</p></div></div>`;
function openSheet(id,mode,d,season){const x=get(id);if(!x)return;ui.sheet={id,mode,d:d||{sr:Object.fromEntries(seasonScores(x.sr)),whole:rated(x)&&!x.rs,by:x.rs||season?'season':'show',os:season||0,r:rated(x)?Math.round(x.r*2)/2:7,like:x.like||'',bad:x.bad||'',plot:x.plot||'',note:x.note||'',d:x.d||'',upto:x.upto||'',likeT:[...(x.likeT||[])],badT:[...(x.badT||[])],again:!!x.again}};draw();if(!dlg.open)dlg.showModal();dlg.scrollTop=0;snap()}
const tagRow=(k,l)=>`<div class="tags ${k==='badT'?'bad':''}" data-set="${k}">${TAGS.map(t=>`<button data-tag="${t}" aria-pressed="${l.includes(t)}">${t}</button>`).join('')}</div>`;
const SEAS=x=>x.k==='t'&&!IN;
const seaRow=([n,y,e],r,attr,open)=>`<button type="button" class="sea" ${attr} ${open===undefined?'':`aria-expanded="${open}"`}><span><strong>Season ${n}</strong><span class="s">${[y||'',e&&plural(e,'episode')].filter(Boolean).join(', ')}</span></span>${typeof r==='number'?`<span class="d" style="--c:${sv(r)}">${fmt(r)}</span>`:'<span class="add">Score</span>'}</button>`;
// scored seasons always show, even if the season list can't be loaded
const withScored=(l,sr)=>[...l,...seasonScores(sr).filter(([n])=>!l.some(a=>a[0]===n)).map(([n])=>[n,0,0])].sort((a,b)=>a[0]-b[0]);
async function seasonList(){                                    // the By season half of the score screen
  const id=ui.sheet?.id,x=get(id),paint=(l,msg='')=>{const s=ui.sheet,box=$('#sl');if(!box||s?.id!==id)return;const d=s.d,L=withScored(l,d.sr);
    box.innerHTML=L.map(a=>{const n=a[0],r=d.sr[n],open=d.os===n;return`<div class="sb" data-sb="${n}">${seaRow(a,r,`data-sea="${n}"`,open)}${open?`<div class="so"><input type="range" data-sr="${n}" min="0" max="10" step="0.5" value="${r}" style="--c:${sv(r)};--v:${r*10}%" aria-label="Season ${n} score out of 10"><button type="button" class="txt" data-unsea="${n}">Remove this score</button></div>`:''}</div>`}).join('')+msg};
  const c=seaMem.get(id);if(c)paint(c.l);else paint([],'<p class="s">Getting the seasons…</p>');
  try{const l=await seasonsOf(x);if(ui.sheet?.id===id){ui.sheet.n=l.length;paint(l,l.length?'':'<p class="s">No season list for this one. Score the whole show instead.</p>');score()}}
  catch{paint([],'<p class="s">Couldn’t load the seasons. Check your connection.</p><button type="button" class="alt" data-seas>Try again</button>')}}
async function seasonInfo(x){                                   // the Seasons part of a show's page
  const put=(l,msg='')=>{const b=$('#seas');if(!b||ui.sheet?.id!==x.id)return;const m=lib.get(x.id),L=withScored(l,m?.sr);if(L.length<2&&!seasonScores(m?.sr).length&&!msg)return void(b.hidden=true);
    b.innerHTML=`<h3>Seasons</h3>${L.length?`<p class="s" style="margin-bottom:10px">${seasonNote(m)||plural(L.length,'season')+'. Tap one to score it.'}</p>`:''}${L.map(a=>seaRow(a,m?.sr?.[a[0]],`data-season="${a[0]}"`)).join('')}${msg}`};
  const c=seaMem.get(x.id);put(c?.l||[],c?'':'<p class="s">Getting the seasons…</p>');try{put(await seasonsOf(x))}catch{put([],'<p class="s">Couldn’t load the seasons. Check your connection.</p>')}}
function draw(){
  const{id,mode,d}=ui.sheet,x=get(id),m=lib.get(id),w=m?.s==='watched';dlg.dataset.w=x.k==='t'?'s':'m';
  if(mode==='rate'){
    dlg.innerHTML=`${head(x)}<div class="body"><div>${SEAS(x)?`<div class="seg" style="margin-top:0" role="group" aria-label="What to score">${[['show','Whole show'],['season','By season']].map(([k,t])=>`<button type="button" data-by="${k}" aria-pressed="${d.by===k}">${t}</button>`).join('')}</div>`:''}${SEAS(x)&&d.by==='season'?'<div class="rate avg"><output id="out"></output><strong id="word"></strong><p class="s" id="land"></p></div><div id="sl"></div>':`<div class="rate"><output id="out" for="pts"></output><strong id="word"></strong><input type="range" id="pts" min="0" max="10" step="0.5" value="${+d.r}" aria-label="Score out of 10"><p class="s" id="land"></p>${SEAS(x)&&seasonScores(d.sr).length?`<p class="s" style="margin-top:12px">Your seasons average ${fmt(seasonAvg(d.sr))}.</p><button type="button" class="txt" data-useavg>Use that as the show’s score</button>`:''}</div>`}</div>
    <div class="fld"><h3 style="margin:0">What I liked</h3>${tagRow('likeT',d.likeT)}<textarea id="f-like" rows="2" maxlength="1500" aria-label="What I liked" placeholder="The train scene, the soundtrack, how it ended">${esc(d.like)}</textarea></div>
    <div class="fld"><h3 style="margin:0">What didn't work</h3>${tagRow('badT',d.badT)}<textarea id="f-bad" rows="2" maxlength="1500" aria-label="What didn't work" placeholder="Dragged in the middle">${esc(d.bad)}</textarea></div>
    <label class="fld">The plot, in my words<textarea id="f-plot" rows="3" maxlength="3000" placeholder="So future you remembers which one this was">${esc(d.plot)}</textarea></label>
    <label class="fld">Anything else<textarea id="f-note" rows="2" maxlength="1500" placeholder="Watched with family, saw it in the theatre">${esc(d.note)}</textarea></label>
    ${x.k==='t'?`<label class="fld">Seen up to<input id="f-upto" maxlength="60" placeholder="Season 2, or finished" value="${esc(d.upto)}"></label>`:''}
    <label class="fld">Watched on<input type="date" id="f-d" max="${today()}" value="${esc(d.d)}"></label>
    <label class="tick"><input type="checkbox" id="f-again" ${d.again?'checked':''}>I'd watch it again</label></div>
    <div class="foot"><button class="go" data-save>Save</button>${w?'':'<button class="alt" data-later>Score later</button>'}</div>`;score();if(SEAS(x)&&d.by==='season')seasonList();
  }else{
    const v=rated(m)&&verdict(m.r),r=v?ranked().filter(o=>group(o)===group(m)):[],n=r.findIndex(o=>o.id===id)+1;
    const mine=(h,t,tags)=>t||tags?.length?`<div><h3>${h}</h3>${tags?.length?`<div class="tags" style="margin-bottom:${t?10:0}px">${tags.map(g=>`<span>${esc(g)}</span>`).join('')}</div>`:''}${t?`<p class="pre">${esc(t)}</p>`:''}</div>`:'';
    dlg.innerHTML=`${head(x)}<div class="body">${v?`<div class="ver" style="--c:${sv(m.r)}"><span class="d">${fmt(m.r)}</span><div><strong>${v[1]}</strong><span class="s">${m.rs?`Average of the season${seasonScores(m.sr).length===1?'':'s'} you scored. `:''}Number ${n} of your ${r.length} ${group(m)}${m.again?'. You’d watch it again.':''}</span></div></div>`:w?'<p>You’ve seen this but haven’t scored it yet.</p>':''}
    ${SEAS(x)?'<div id="seas"></div>':''}
    ${m?mine('What I liked',m.like,m.likeT)+mine('What didn’t work',m.bad,m.badT)+mine('The plot, in my words',m.plot)+mine('My notes',m.note):''}
    ${friendScores(id)}
    ${w&&(m.d||m.upto)?`<p class="s">${[m.upto&&'Seen up to: '+esc(m.upto),m.d&&'Watched '+esc(new Date(m.d+'T12:00').toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}))].filter(Boolean).join('. ')}</p>`:''}
    ${IN||x.y>YEAR?'':`<div class="wh" data-watch="${esc(id)}"></div>`}
    ${x.k!=='t'&&!IN?`<div><button class="alt" data-ost="${esc(id)}">Listen to the soundtrack</button></div>`:''}
    <div id="facts">${IN&&!infoMem.has(id)?'<h3>Plot</h3><button class="alt" data-facts>Look up the plot and cast</button>':'<p class="s">Getting the plot and cast…</p>'}</div>
    ${m?`<div><button class="txt" data-del>${w?'Remove from my list':'Remove from Watch later'}</button></div>`:''}</div>
    <div class="foot"><button class="go" data-edit>${v?'Edit score and notes':w?'Score it':'I’ve seen it'}</button>${m?'':'<button class="alt" data-keep>Watch later</button>'}</div>`;
    if(SEAS(x))seasonInfo(x);showWatch(x);if(!IN||infoMem.has(id))facts(x);
  }arts(dlg)}
async function facts(x){
  const put=h=>{if(ui.sheet?.id===x.id&&ui.sheet.mode==='info'&&$('#facts'))$('#facts').innerHTML=h};
  if(IN)put('<p class="s">Looking it up…</p>');
  try{const o=await info(x),cast=o.cast?.length?o.cast:(x.w||'').split(', ').filter(Boolean),bits=[o.dir?.length&&'Directed by '+o.dir.join(', '),o.run&&o.run+(x.k==='t'?' minutes an episode':' minutes'),o.net&&'On '+o.net,o.st&&o.st!=='To Be Determined'&&o.st].filter(Boolean);
    put(`<div style="display:grid;gap:26px"><div><h3>Plot</h3><p>${o.syn?esc(o.syn):'No summary found for this one.'}</p>${o.full?`<details><summary>Read the full plot, spoilers included</summary>${o.full.split('\n').filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('')}</details>`:''}</div>${cast.length?`<div><h3>Cast</h3><div class="tags">${cast.map(c=>`<span>${esc(c)}</span>`).join('')}</div></div>`:''}${bits.length?`<p>${esc(bits.join('. '))}.</p>`:''}${o.link?`<p class="s">From <a href="${esc(o.link)}" target="_blank" rel="noopener">${esc(o.src)}</a>, CC BY-SA</p>`:''}</div>`)
  }catch{put('<h3>Plot</h3><p class="s" style="margin-bottom:10px">Couldn’t load the plot. Check your connection.</p><button class="alt" data-facts>Try again</button>')}}
function score(){
  const s=ui.sheet,x=get(s.id),by=SEAS(x)&&s.d.by==='season',cnt=by&&seasonScores(s.d.sr).length,v=by?seasonAvg(s.d.sr):s.d.r;
  if(v===null){$('#out').textContent='–';$('#word').textContent='Score any seasons you’ve seen';$('.rate').style.setProperty('--c','#8d8d99');$('#land').textContent='The show’s score will be their average.';return}
  $('#out').textContent=fmt(v);$('#word').textContent=verdict(v)[0];$('.rate').style.setProperty('--c',sv(v));$('#pts')?.style.setProperty('--v',v*10+'%');
  const r=ranked().filter(o=>o.id!==s.id&&group(o)===group(x)),i=r.filter(o=>o.r>v).length,up=r[i-1],dn=r[i];
  $('#land').textContent=(by?s.d.whole?`Season average, ${cnt}${s.n?' of '+s.n:''} scored. The whole show stays at ${fmt(s.d.r)}. `:`Average of ${cnt}${s.n?' of '+s.n:''} season${(s.n||cnt)===1?'':'s'}. `:'')+(by&&s.d.whole?'':!r.length?`This starts your ${group(x)} ranking.`:`Lands at number ${i+1} of ${r.length+1} ${group(x)}`+(up&&dn?`, between ${up.t} and ${dn.t}`:dn?`, above ${dn.t}`:`, below ${up.t}`))}
const read=()=>{const s=ui.sheet;if(s?.mode!=='rate'||!$('#f-like'))return;for(const k of['like','bad','plot','note','d','upto']){const f=$('#f-'+k);if(f)s.d[k]=f.value}s.d.again=$('#f-again').checked};
const core=x=>{const o={id:x.id,t:x.t,y:x.y,g:x.g,w:x.w||'',k:x.k},a=art[x.id];if(cover(x))o.img=cover(x);if(x.ref||a?.[1])o.ref=x.ref||a[1];return o};
dlg.addEventListener('close',()=>{ui.sheet=null;dlg.innerHTML='';refresh();snap()});
lst.addEventListener('close',()=>{if(lst.contains(tb))document.body.append(tb);lst.innerHTML=''});
dlg.addEventListener('input',e=>{if(e.target.id==='pts'){ui.sheet.d.r=+e.target.value;ui.sheet.d.whole=true;score()}else if(e.target.dataset.sr){const n=e.target.dataset.sr,r=+e.target.value,o=e.target.closest('.sb').querySelector('.sea .d');ui.sheet.d.sr[n]=r;e.target.style.setProperty('--v',r*10+'%');e.target.style.setProperty('--c',sv(r));o.textContent=fmt(r);o.style.setProperty('--c',sv(r));score()}else read();snap()});

// ============ where to watch ============
// Our own api/watch looks it up, so the key never reaches the phone. Rentals and paid extra channels are already left out there.
const wMem=new Map(Object.entries(ls('rw-watch')||{})),wBusy=new Map(),BRAND={netflix:'#e50914',prime:'#1a98ff',disney:'#2f6bff',hulu:'#1ce783',hbo:'#8a5cff',apple:'#d5d5dc',peacock:'#ffd23d',paramount:'#3d7bff',hotstar:'#4a8bff',zee5:'#a24bff',sonyliv:'#ff9f2e',tubi:'#ffe04a',plutotv:'#fff14a',crunchyroll:'#ff7a1c',starz:'#4cc3c7',plex:'#ebaf00',roku:'#9a63ff',pbs:'#5d7bff',mubi:'#8fb3ff'};
function streams(x){
  const c=wMem.get(x.id);if(c&&Date.now()-c.got<3*864e5)return Promise.resolve(c);if(wBusy.has(x.id))return wBusy.get(x.id);
  const p=(async()=>{const k=me?me.id+'.'+me.key:slackKey();let r;try{r=await fetch('api/watch?'+new URLSearchParams({t:x.t.replace(/ \(US\)$/,''),y:x.y,k:x.k==='t'?'t':'m'}),{headers:k?{authorization:'Bearer '+k}:{}})}catch(e){if(c)return c;throw{code:'offline'}}
    const o=await r.json().catch(()=>null);if(!r.ok||!Array.isArray(o?.on)){if(c)return c;throw{code:o?.error||'busy'}}
    const v={got:o.old?0:Date.now(),at:o.at,c:o.c,known:o.known,on:o.on.filter(s=>http(s.link))};wMem.delete(x.id);wMem.set(x.id,v);while(wMem.size>250)wMem.delete(wMem.keys().next().value);ls('rw-watch',Object.fromEntries(wMem));return v})().finally(()=>wBusy.delete(x.id));
  wBusy.set(x.id,p);return p}
const place=c=>{try{const n=new Intl.DisplayNames(['en'],{type:'region'}).of(c.toUpperCase());return/^(United|Netherlands|Philippines|Czech)/.test(n)?'the '+n:n}catch{return'your country'}};
const ytFind=x=>`<a class="txt2" href="https://www.youtube.com/results?search_query=${encodeURIComponent(`${x.t} ${x.y} ${x.k==='t'?'show':'movie'}`)}" target="_blank" rel="noopener">Look for it on YouTube</a>`;
async function showWatch(x){
  if(IN||x.y>YEAR)return;const put=h=>document.querySelectorAll(`[data-watch="${CSS.escape(x.id)}"]`).forEach(e=>e.innerHTML='<h3>Where to watch</h3>'+h);
  const credit='<p class="s cr">Streaming details from <a href="https://www.movieofthenight.com/about/api" target="_blank" rel="noopener">Streaming Availability API by Movie of the Night</a></p>';
  put('<p class="s">Checking the streaming services…</p>');
  try{const o=await streams(x),ends=s=>s.ends&&s.ends>Date.now()?`Leaves ${new Date(s.ends).toLocaleDateString(undefined,{day:'numeric',month:'short'})}`:s.free?'Free':'';
    put(`${o.on.length?`<div class="on">${o.on.map(s=>`<a href="${esc(s.link)}" target="_blank" rel="noopener" style="--b:${BRAND[s.id]||'#9a9aa8'}"><strong>${esc(s.name)}</strong>${ends(s)?`<span class="s">${ends(s)}</span>`:''}</a>`).join('')}</div><p class="s">${o.on.every(s=>s.free)?'Free to watch':o.on.some(s=>s.free)?'Free, or included with a normal subscription,':'Included with a normal subscription'} in ${esc(place(o.c))}. Rentals and extra channels are left out.</p>`:`<p>${o.known?`Not included with any streaming service in ${esc(place(o.c))} right now. You may need to rent it.`:'No streaming details for this one.'}</p>`}${ytFind(x)}${credit}`)
  }catch(e){const c=e?.code;put(`<p>${c==='signed_out'?'Join Friends to see where titles are streaming.':c==='not_set_up'||c==='bad_key'?'Streaming links aren’t switched on yet.':c==='enough'?'That’s all the lookups for now. Titles you’ve checked before still work.':'Couldn’t check the streaming services right now.'}</p>${/busy|offline/.test(c||'busy')?`<button class="alt" data-rewatch="${esc(x.id)}">Try again</button>`:''}${ytFind(x)}`)}}

// ============ Kernel, the movie bot ============
// ask.js works out what a sentence means. Everything here finds the answer and shows it.
const SAY=['Chris Evans best performances','Best thrillers of the 2010s','Movies like Interstellar','Where can I watch Dangal?','Surprise me'];
const askChips=l=>`<div class="acts">${l.map(t=>`<button class="alt" data-say="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
function openBot(){
  if(!botD.innerHTML){botD.innerHTML=`<button class="x" data-close aria-label="Close">×</button><div class="bw"><div class="face"><span>${KSVG}</span><div><h2>Kernel</h2><p class="s">Short plots, no endings</p></div></div><div id="log" aria-live="polite"><div class="it"><p>${IN?"Name a movie or show and I'll tell you what it's about.":'Name a movie or show, or just ask. I can find someone’s best work, lists by genre or year, movies like one you love, and where to watch them.'}</p>${askChips(IN?['Inception','Dangal','Dark']:SAY)}</div></div><form class="ask" id="ask"><div class="find"><input id="bq" type="search" enterkeyhint="send" autocomplete="off" autocorrect="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="bd" aria-label="Ask Kernel" placeholder="${IN?'Movie or show':'Title, person, genre…'}"><div class="dd" id="bd" role="listbox" hidden></div></div><button class="go">Ask</button></form></div>`;
    combo($('#bq'),$('#bd'),x=>tell(x));$('#ask').addEventListener('submit',e=>{e.preventDefault();const q=$('#bq').value.trim();if(q)askText(q)})}
  if(!botD.open)botD.showModal();$('#bq').focus()}
// the phone's keyboard covers the bottom of the screen, so Kernel shrinks to the part that can be seen
if(window.visualViewport){const vv=visualViewport,fitKb=()=>{const kb=vv.scale>1.05?0:Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop));botD.style.setProperty('--kb',(kb>80?kb:0)+'px');botD.classList.toggle('kb',kb>80)};vv.addEventListener('resize',fitKb);vv.addEventListener('scroll',fitKb)}
const add=h=>{const d=document.createElement('div');d.innerHTML=h;const n=d.firstElementChild;$('#log').append(n);n.scrollIntoView({block:'nearest',behavior:'smooth'});return n};
const mine=q=>add(`<p class="me">${esc(q)}</p>`),wait=t=>add(`<div class="it"><p class="s">${t}</p></div>`),sayIt=h=>{add(`<div class="it">${h}</div>`);return true};
const DOWN='<p>I can’t reach the movie database right now. Check your connection and ask again.</p>';
async function askText(q){
  $('#bq').value='';$('#bd').hidden=true;$('#bq').setAttribute('aria-expanded','false');if(matchMedia('(pointer:coarse)').matches)$('#bq').blur();
  const a=ASK.understand(q);let l=local(q).filter(x=>fit(x,q)>=50);if(l[0]&&fit(l[0],q)===100){if(!a?.bare)return tell(l[0]);a.also=l[0]}
  if(a&&(a.sure||/^(pick|mine|help|thanks|service)$/.test(a.do))&&(!IN||/^(pick|mine|help|thanks)$/.test(a.do))&&await answer(a,q))return;
  if(!IN){const w=wait('Looking…');let f;try{f=await webFind(q)}catch{w.innerHTML=DOWN;return}w.remove();l=[...new Set([...l,...f])].sort((x,y)=>fit(y,q)-fit(x,q))}
  else if(!l.length)return tell({id:'x-'+slug(q,0),t:q,y:'',g:'Drama',k:'h',w:'',loose:1});
  const top=l[0]?fit(l[0],q):0;if(top===100)return tell(l[0]);
  if(!IN&&a&&!a.sure&&await answer(a,q))return;
  if(!IN&&!a&&top<70&&norm(q).includes(' ')&&await answer({do:'person',name:q,lang:'',tv:false,role:'',sort:'top',n:10,g:[],y:null},q,true))return;
  if(top>=50)return tell(l[0]);
  const typo=near1(q,[...l,...all()]);if(typo)return tell(typo);
  mine(q);if(l.length&&!IN)return void rows('I’m not sure which one you mean',l.slice(0,5).map(x=>({x})),'These are the closest titles. You can also ask in other words.');
  sayIt(`<p>I couldn’t find “${esc(q)}”. Check the spelling, or ask in another way:</p>${askChips(SAY.slice(0,4))}`)}
const alike=(a,b)=>{a=norm(a);b=norm(b);return 1-ASK.lev(a,b)/Math.max(a.length,b.length,1)},near1=(q,l)=>{if(norm(q).length<4)return null;const b=l.map(x=>[x,alike(x.t,q)]).sort((x,y)=>y[1]-x[1])[0];return b&&b[1]>=.8?b[0]:null};
async function findTitle(t,tv){                                    // the title someone named inside a question
  const y=+(t.match(/\s\(?((?:19|20)\d\d)\)?$/)||[0,0])[1],q=y&&t.length>6?t.replace(/\s\(?\d{4}\)?$/,''):t,ok=x=>(!tv||x.k==='t')&&(!y||q===t||Math.abs(x.y-y)<2),pickOne=l=>l.filter(ok).map(x=>[x,fit(x,q)]).sort((a,b)=>b[1]-a[1])[0];
  const a=pickOne(local(q));if(a?.[1]===100)return a[0];const all1=near1(q,all().filter(ok));
  let w=[];try{w=await webFind(q)}catch(e){if(a?.[1]>=50)return a[0];if(all1)return all1;throw e}
  const b=pickOne(w);if(b?.[1]===100)return b[0];if(all1&&alike(all1.t,q)>.86)return all1;if(a?.[1]>=70)return a[0];if(b?.[1]>=50)return b[0];return a?.[1]>=50?a[0]:near1(q,w)||all1||(b?.[1]>=20?b[0]:null)}
async function critics(x){                                       // [percent, reviews] for one movie
  await wantArt(x);const ref=x.ref||art[x.id]?.[1];if(!ref||x.k==='t')return null;const id=(await wiki({titles:ref,redirects:1})).query?.pages?.[0]?.pageid;if(!id)return null;
  for(const p of['"Rotten Tomatoes"','"Rotten Tomatoes" "approval rating"','"Rotten Tomatoes" "reviews are positive"']){const s=(await wiki({list:'search',srlimit:1,srprop:'snippet',srsearch:`pageid:${id} ${p}`})).query?.search?.[0],v=s&&tomato(s.snippet);if(v)return v}return null}
const mins=n=>n<60?`${n} minutes`:`${Math.floor(n/60)} hour${n>=120?'s':''}${n%60?` ${n%60} minutes`:''}`,and=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
async function lead(f,x,o){                                      // one plain sentence that answers the question
  const m=lib.get(x.id),t=`<strong>${esc(x.t)}</strong>`,tv=x.k==='t',you=rated(m)?` You gave it <strong style="color:${sv(m.r)}">${fmt(m.r)}</strong>.`:'';
  if(f==='dir')return o.dir?.length?`${t} was directed by ${esc(and(o.dir))}.`:tv?`Shows have many directors, so I don’t have one name for ${t}.`:`I couldn’t find who directed ${t}.`;
  if(f==='cast'){const c=o.cast?.length?o.cast:(x.w||'').split(', ').filter(Boolean);return c.length?`${t} stars ${esc(and(c.slice(0,8)))}.`:`I couldn’t find the cast of ${t}.`}
  if(f==='year')return x.y>YEAR?`${t} is due in ${x.y}.`:`${t} ${tv?'started':'came out'} in ${x.y}.`;
  if(f==='run')return o.run?`${t} runs ${mins(o.run)}${tv?' an episode':''}.`:`I couldn’t find how long ${t} is.`;
  if(f==='mine')return rated(m)?`Yes.${you}`:m?.s==='watched'?`You’ve seen ${t}, but haven’t scored it yet.`:m?`${t} is on your Watch later list.`:`${t} isn’t on your list yet.`;
  if(f==='end')return`I don’t give endings away. Open ${t} and tap “Read the full plot” if you want the spoilers.`;
  if(f==='rate'){if(tv)return you?`For ${t}, the score I have is yours.${you}`:`I only have critics’ scores for movies, but here’s what ${t} is about.`;const c=await critics(x).catch(()=>null);return c?`${c[0]}% of critics liked ${t} on Rotten Tomatoes${c[1]>10?`, from ${c[1].toLocaleString()} reviews`:''}.${you}`:`I couldn’t find a critics’ score for ${t}.${you}`}
  return''}
const SERV=[['netflix',/netflix/,'Netflix'],['prime',/prime|amazon/,'Prime Video'],['disney',/disney/,'Disney+'],['hulu',/hulu/,'Hulu'],['hbo',/hbo|^max/,'HBO Max'],['peacock',/peacock/,'Peacock'],['paramount',/paramount/,'Paramount+'],['apple',/apple/,'Apple TV'],['hotstar',/hotstar/,'Hotstar'],['zee5',/zee/,'Zee5'],['sonyliv',/sony/,'SonyLIV'],['tubi',/tubi/,'Tubi']];
async function onService(x,on){                                 // "is Inception on Netflix?" gets a yes or no
  if(/youtube/.test(on))return'I can’t check YouTube, but you can look for it there.';const v=SERV.find(a=>a[1].test(on));if(!v)return'';let o;try{o=await streams(x)}catch{return''}if(!o.known)return'';
  return o.on.some(a=>a.id===v[0])?`Yes, <strong>${esc(x.t)}</strong> is on ${v[2]}.`:`No, ${v[2]} doesn’t include <strong>${esc(x.t)}</strong> right now${o.on.length?`, but ${o.on.length>1?'these do':'this one does'}`:''}.`}
async function tell(x,ask={}){
  $('#bq').value='';mine(ask.q||x.t+(x.y?` (${x.y})`:''));const n=wait('Rewinding the tape…'),f=ask.f||'';
  try{const o=await info(x),m=lib.get(x.id),first=f?await lead(f,x,o):'',short=/^(dir|cast|year|run|mine|ost|where|end)$/.test(f);
    n.innerHTML=x.loose?`<p>${o.syn?esc(o.syn):'I couldn’t find that one. Try a different spelling.'}</p>`:`${first?`<p class="ans">${first}</p>`:''}<div class="g">${poster(x,'button',`data-open="${esc(x.id)}" aria-label="Open ${esc(x.t)}"`)}<div><h2>${esc(x.t)}</h2><p class="s">${esc(x.y)}, ${KIND[x.k]}, ${esc(x.g)}</p>${rated(m)&&!/^(rate|mine)$/.test(f)?`<p style="margin-top:6px">You gave it <strong style="color:${sv(m.r)}">${fmt(m.r)}</strong></p>`:''}</div></div>${f==='where'?`<div class="wh" data-watch="${esc(x.id)}"></div>`:short?'':`<p style="margin-top:12px">${o.syn?esc(o.syn):'I know the title, but I couldn’t find a summary.'}</p>`}<div class="acts">${f==='ost'&&x.k!=='t'?`<button class="go" data-ost="${esc(x.id)}">Listen to the soundtrack</button><button class="alt" data-open="${esc(x.id)}">Open</button>`:`<button class="go" data-open="${esc(x.id)}">Open</button>`}${m?'':`<button class="alt" data-want="${esc(x.id)}">Watch later</button>`}${IN||f==='like'?'':`<button class="alt" data-say="${esc((x.k==='t'?'Shows':'Movies')+' like '+x.t)}">More like this</button>`}</div>${o.link&&f!=='where'?`<p class="s" style="margin-top:10px">From <a href="${esc(o.link)}" target="_blank" rel="noopener">${esc(o.src)}</a>, CC BY-SA</p>`:''}`;arts(n);if(f==='where'){await showWatch(x);if(ask.on){const v=await onService(x,ask.on);if(v)n.insertAdjacentHTML('afterbegin',`<p class="ans">${v}</p>`)}}
  }catch(e){n.innerHTML=`<p>${e?.code==='not_granted'?'Lookups aren’t available in this view.':'I couldn’t load that one. Check your connection and ask again.'}</p>`}
  n.scrollIntoView({block:n.offsetHeight>innerHeight*.7?'start':'nearest',behavior:'smooth'})}

const near=(a,b)=>{a=norm(a).replace(/ /g,'');b=norm(b).replace(/ /g,'');let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return 1-p[b.length]/Math.max(a.length,b.length,1)};
const bare=t=>t.replace(/ \([^)]*\)$/,'');
async function findPerson(name,music){
  const screen=music?/\b(composer|musician|singer|songwriter|music director|record producer|conductor)\b/i:/\b(actor|actress|film-?maker|director|film producer|comedian|screenwriter|martial artist|entertainer)\b/i,ok=o=>screen.test(o.description||'')&&/\(.*\d{3,4}.*\)|\bborn\b/.test(o.description)&&!/^(List of|Cinematic style)|filmography|awards/i.test(o.title);
  const r=await wiki({generator:'prefixsearch',gpssearch:name,gpsprofile:'fuzzy',gpslimit:10,redirects:1,prop:'description'}),from=t=>(r.query?.redirects||[]).filter(x=>x.to===t).map(x=>x.from);
  const like=o=>Math.max(...[bare(o.title),...from(o.title)].map(t=>near(t,name)));
  const l=(r.query?.pages||[]).filter(ok).map(o=>[o,like(o)]).filter(a=>a[1]>=.72).sort((a,b)=>(b[1]>.98)-(a[1]>.98)||a[0].index-b[0].index);
  let hit=l[0]?.[0];
  if(!hit){const words=norm(name).split(' '),s=await wiki({generator:'search',gsrsearch:name+(music?' film composer':' film director actor'),gsrlimit:12,prop:'description'}),P=s.query?.pages||[],named=o=>P.filter(x=>x!==o&&(x.description||'').includes(bare(o.title))).length;
    hit=P.filter(o=>ok(o)&&(words.every(w=>norm(bare(o.title)).split(' ').includes(w))||near(bare(o.title),name)>.72)).sort((a,b)=>named(b)-named(a)||a.index-b.index)[0]}
  return hit?{title:hit.title,name:bare(hit.title),d:hit.description.replace(/\s*\(.*$/,'')}:null}
// Rotten Tomatoes scores, read from the sentence Wikipedia's search returns: [percent, number of reviews]
const tomato=h=>{const t=strip(h).replace(/\s+/g,' '),i=t.indexOf('Rotten Tomatoes');if(i<0)return null;const pre=t.slice(0,i),post=t.slice(i),m=pre.match(/(\d{1,3}) ?(?:%|percent)[^.%]*$/)||post.match(/(\d{1,3}) ?(?:%|percent)/);if(!m||+m[1]>100)return null;const n=t.match(/(?:based on|from|of|reviews of) (?:the aggregated reviews of )?([\d,]+) (?:critic|review)/);return[+m[1],n?+n[1].replace(/,/g,''):10]};
const rx=t=>t.replace(/[^\p{L}\p{N} ]/gu,'\\$&'),qt=t=>t.replace(/"/g,'');
// one Wikipedia search for films, with how well known each one is and its Rotten Tomatoes score
async function pool(scope,rel){
  const f=await wiki({generator:'search',gsrsearch:scope,...(rel?{}:{gsrsort:'incoming_links_desc'}),gsrlimit:50,prop:'description',gsrinfo:''}),l=(f.query?.pages||[]).sort((a,b)=>a.index-b.index),ids=l.map(o=>o.pageid).join('|');
  const S=x=>ids?wiki({list:'search',srlimit:50,srprop:'snippet',srinfo:'',srsearch:`pageid:${ids} "Rotten Tomatoes"${x}`}).then(r=>r.query?.search||[],()=>[]):[],[x,y,z]=await Promise.all([S(''),S(' "approval rating"'),S(' "reviews are positive"')]);
  const rt=new Map();for(const o of[...x,...y,...z]){const v=tomato(o.snippet);if(v)rt.set(o.title,v)}
  return l.map((o,i)=>({t:o.title,d:o.description||'',y:+((o.description||'').match(/\b(19|20)\d\d\b/)||o.title.match(/\b(19|20)\d\d\b(?=[^)]*\))/)||[0])[0],fame:1-i/Math.max(l.length,12),rt:rt.get(o.title)||null}))}
function weigh(got){                                             // a score from very few reviews counts for less
  const m=new Map();for(const o of got){const e=m.get(o.t);if(!e||o.fame>e.fame)m.set(o.t,{...o,rt:o.rt||e?.rt||null})}
  const l=[...m.values()],w=l.filter(o=>o.rt),avg=w.length?w.reduce((a,o)=>a+o.rt[0],0)/w.length:60;
  for(const o of l){const c=o.rt?(o.rt[0]*o.rt[1]+avg*10)/(o.rt[1]+10):avg-6;o.c=c;o.pts=c*.65+Math.sqrt(o.fame)*35}return l}
const FILM='hastemplate:"Infobox film"',starIn=p=>`linksto:"${qt(p.title)}" insource:/starring *=[^=]*${rx(p.name)}/`,by=(p,w)=>`incategory:"Films ${w==='m'?'scored':'directed'} by ${qt(p.title)}"`;
const rolesOf=(p,role)=>{const act=/\b(actor|actress|comedian|entertainer|martial artist)\b/i.test(p.d),dir=/\b(film-?maker|director)\b/i.test(p.d);return role?[role]:act&&dir?['a','d']:dir?['d']:['a']};
async function filmsOf(p,role,more=''){const roles=rolesOf(p,role);return{l:weigh((await Promise.all(roles.map(w=>pool((w==='a'?`${FILM} ${starIn(p)}`:by(p,w))+more)))).flat()),roles}}
async function filmCards(l,lang,tv){                                    // turns article names into titles with covers
  const r=await wiki({titles:l.map(o=>o.t).join('|'),...CARD,prop:'pageimages|description|extracts'}),P=new Map((r.query?.pages||[]).map(p=>[p.title,p]));
  return l.map(o=>{const x=P.get(o.t)&&fromWiki({...P.get(o.t),...(o.y?{fy:o.y}:{})});return x&&(x.k==='t')===!!tv&&x.y<=YEAR&&(!lang||x.k===lang)?{x:adopt(x),rt:o.rt?.[0]}:null}).filter(Boolean)}
async function showsOf(name){
  const r=await getJson('https://api.tvmaze.com/search/people?q='+encodeURIComponent(name)),p=(r||[]).map(o=>o.person).find(o=>near(o.name,name)>.72);if(!p)return null;
  const C=k=>getJson(`https://api.tvmaze.com/people/${p.id}/${k}credits?embed=show`).then(l=>l||[]),[a,b]=await Promise.all([C('cast'),C('crew')]),m=new Map();
  for(const o of[...a.filter(o=>!o.self),...b.filter(o=>/creator|director|executive producer|developer/i.test(o.type||''))]){const s=o._embedded?.show;if(s&&/^(Scripted|Animation)$/.test(s.type)&&s.image&&!m.has(s.id)){const x=fromTv(s);if(x&&x.y<=YEAR)m.set(s.id,{x,av:s.rating?.average||0,w:s.weight||0,y:x.y})}}
  return{name:p.name,l:[...m.values()].map(tvPts)}}
const tvPts=o=>({...o,c:o.av*10||50,pts:(o.av||5.5)*6+o.w*.4});
const tvPages=new Map();
async function showList(a){                                      // the best known shows, by genre and year
  const y=a.y||[1950,YEAR],n=y[1]<2012?[0,1,2,3]:y[0]>=2020?[172,180,190,205,225,250]:[0,1,2,30,172,190],W=(a.g||[]).map(ASK.tvGenres),m=new Map();
  const P=await Promise.all(n.map(async p=>{if(!tvPages.has(p))tvPages.set(p,(await getJson('https://api.tvmaze.com/shows?page='+p))||[]);return tvPages.get(p)}));
  for(const s of P.flat())if(s.image&&(s.weight||0)>=60&&/^(Scripted|Animation|Documentary)$/.test(s.type)&&(a.lang==='b'?s.language==='Hindi':/Korean/.test(a.lang)?s.language==='Korean':/Japanese/.test(a.lang)?s.language==='Japanese':a.lang&&a.lang!=='h'?a.lang.includes(s.language):s.language==='English')&&W.every(g=>g.some(k=>(s.genres||[]).includes(k)))){const x=fromTv(s);if(x&&x.y>=y[0]&&x.y<=y[1])m.set(s.id,tvPts({x,av:s.rating?.average||0,w:s.weight||0,y:x.y}))}
  return[...m.values()]}
const pickRow=(o,i)=>{const m=lib.get(o.x.id);return`<button class="pk" data-open="${esc(o.x.id)}"><span class="n">${i+1}</span>${poster(o.x)}<span><strong>${esc(o.x.t)}</strong><span class="s">${esc(o.x.y)}${o.rt!==undefined?`, critics ${o.rt}%`:o.av?`, TVMaze ${o.av}`:''}</span></span>${rated(m)?`<span class="d" style="--c:${sv(m.r)}" aria-label="You gave it ${fmt(m.r)}">${fmt(m.r)}</span>`:''}</button>`};
const gemPts=o=>(o.av?o.av*10-o.w*.5:(o.rt?o.c:40)-(o.fame||0)*35-(o.off?40:0));
const sorted=(l,s)=>s==='new'?[...l].filter(o=>o.y&&o.y<=YEAR).sort((a,b)=>b.y-a.y||b.pts-a.pts):s==='low'?l.filter(o=>o.rt?o.rt[1]>4:o.av).sort((a,b)=>a.c-b.c):s==='gem'?[...l].sort((a,b)=>gemPts(b)-gemPts(a)):[...l].sort((a,b)=>b.pts-a.pts);
async function morePicks(k){const out=[];while(out.length<k.step&&k.left.length){const b=k.left.splice(0,k.tv?k.step:Math.min(20,k.step-out.length+2)),got=b[0].x?b.map(o=>({x:adopt(o.x),av:o.av})):await filmCards(b,/^[hb]$/.test(k.lang)?k.lang:'',k.tv);for(const g of got)if(!k.all.some(a=>a.x.id===g.x.id)&&!out.some(a=>a.x.id===g.x.id)&&!(k.fresh&&lib.get(g.x.id)?.s==='watched'&&++k.skip.n))out.length<k.step?out.push(g):k.spare.push(g)}
  return out}
const nextPicks=async k=>{const s=k.spare.splice(0,k.step),r=s.length<k.step?await morePicks({...k,step:k.step-s.length,all:[...k.all,...s]}):[];return[...s,...r]};
function rows(title,l,foot,after='',n=add('<div class="it"></div>')){n.classList.add('wide');n.innerHTML=`<h2>${esc(title)}</h2><p class="s">${foot}</p><div class="pks">${l.map(pickRow).join('')}</div>${after}`;arts(n);n.scrollIntoView({block:'start',behavior:'smooth'});return true}

const DULL=new Set('a an the and or of to in on at by for with from who whom whose that which this these those is are was were be been being has have had do does did get gets got getting go goes going gone went come comes make makes made take takes took keep keeps find finds found want wants try tries trying he she it they them his her their him its one two three some someone somebody people person man men guy guys woman women lady boy boys girl girls kid main character characters story movie movies film films show shows series stuck lost left alone very really just then when where while after before into out up down over under about like named called can cant cannot must new old young big little all only again back other another life'.split(' '));
async function about(a){                                         // a subject ("time travel") or a half remembered story
  const words=norm(a.t).split(' ').filter(w=>w.length>1&&!DULL.has(w)),C=s=>s[0].toUpperCase()+s.slice(1),forms=w=>[...new Set([w,w.replace(/ies$/,'y').replace(/([^s])s$/,'$1'),/s$/.test(w)?w:w+'s'])];
  const topic=p=>`incategory:"${forms(p).flatMap(w=>[`Films about ${w}`,`American films about ${w}`,`${C(w)} films`,`American ${w} films`,`Indian ${w} films`,...[1980,1990,2000,2010,2020].flatMap(d=>[`${d}s films about ${w}`,`${d}s ${w} films`]),`Films set in ${C(w)}`,`Films set on ${C(w)}`,`Films set in the ${C(w)}`,...(p.includes(' ')?[`Films set in ${w.replace(/\b[a-z]/g,c=>c.toUpperCase())}`]:[])]).join('|')}"`,Yq=a.y?' '+ASK.cats({y:a.y,w:'any',g:[]}):'';
  if(!words.length)return[];const phrase=words.join(' '),subj=words.length>1&&words.length<4?[phrase,...words]:words.slice(0,5),none=()=>[];
  const[text,rel,...cat]=await Promise.all([pool(`${FILM} ${phrase}${Yq}`).catch(none),pool(`${FILM} ${phrase}${Yq}`,true).catch(none),...subj.map(w=>pool(`${FILM} ${topic(w)}${Yq}`).catch(none))]),m=new Map();
  const put=(l,v)=>{for(const o of l){const e=m.get(o.t)||{...o,hit:0};e.hit+=v;e.fame=Math.max(e.fame,o.fame);m.set(o.t,e)}};put(text,words.length>1?1:.4);put(rel.slice(0,15),.5);cat.forEach((l,i)=>{put(l,i===0&&subj[0].includes(' ')?2:1.2);for(const o of l)m.get(o.t).cat=true});
  const l=weigh([...m.values()]);for(const o of l){const e=m.get(o.t),named=words.every(w=>norm(o.t).split(' ').includes(w));o.sure=named||e.cat;o.pts+=(e.hit+(named?3:0))*22}return l}

async function gather(a,quiet){                                  // -> {l, title, note} or null if the person or title doesn't exist
  const word={top:'Best',new:'Latest',low:'Lowest rated',gem:'Underrated'}[a.sort],mid=[ASK.langName(a.lang),a.w,...(a.g||[])].filter(Boolean).join(' '),kind=a.tv?'shows':'movies',Y=l=>a.y?l.filter(o=>o.y>=a.y[0]&&o.y<=a.y[1]):l,rt=a.sort==='new'?'Newest first.':a.sort==='low'?'Lowest critics’ score first.':a.sort==='gem'?'Critics liked these, but fewer people know them.':'Ordered by critics’ scores and how well known each one is.',tvn=a.sort==='new'?'Newest first.':a.sort==='low'?'Lowest TVMaze rating first.':'Ordered by TVMaze rating and popularity.';
  const g=(a.g||[]).map(k=>' '+ASK.anyCats(k)).join('');
  if(a.do==='person'){
    if(a.tv){const r=await showsOf(a.name);return r&&{l:Y(r.l),who:r.name,title:`${word} shows with ${r.name}${ASK.span(a.y)}`,note:tvn}}
    const p=await findPerson(a.name,a.role==='m');if(!p||quiet&&near(p.name,a.name)<=.72)return null;const r=await filmsOf(p,a.role,g);
    return{l:Y(r.l),who:p.name,title:`${word} ${mid?mid+' ':''}movies ${r.roles.length>1?'by':r.roles[0]==='d'?'directed by':r.roles[0]==='m'?'with music by':'with'} ${p.name}${ASK.span(a.y)}`,note:rt}}
  if(a.do==='both'){
    const P=await Promise.all(a.names.map(n=>findPerson(n)));if(P.some(p=>!p))return null;const[p,q]=P,R=P.map(p=>rolesOf(p,''));
    const S=[];for(const i of R[0])for(const j of R[1])if(!(i==='d'&&j==='d'&&R.some(r=>r.length>1)))S.push([[p,i],[q,j]].map(([p,w])=>w==='d'?by(p,'d'):starIn(p)).join(' '));
    return{l:Y(weigh((await Promise.all(S.slice(0,3).map(s=>pool(`${FILM} ${s}${g}`).catch(()=>[])))).flat())),who:`${p.name} and ${q.name}`,title:`Movies with ${p.name} and ${q.name}`,note:rt}}
  if(a.do==='list'){
    if(a.tv)return{l:await showList(a),title:`${word} ${mid?mid+' ':''}shows${ASK.span(a.y)}`,note:tvn+' Picked from the best known shows.'};
    const c=`${FILM} ${ASK.cats(a)}`,b=a.lang==='b',core=(a.g||[]).map(ASK.core).filter(Boolean),nil=()=>[],prize=b?'"Filmfare Awards" "Best Film"':a.lang&&a.lang!=='h'?'"Best Film"':'"Academy Award" "Best Picture"';
    const L=await Promise.all([core.length?pool(`${c} ${core.map(k=>`"${k[0]}"`).join(' ')}`):pool(c),core.length&&a.sort!=='top'?pool(c).catch(nil):[],!a.w&&a.sort==='top'?pool(`${c} ${prize}`).catch(nil):[]]);let l=weigh(L.flat());
    if(core.length){                                             // Wikipedia files The Avengers under thrillers, so its opening sentence has the last word
      const say=new Map(),t=l.map(o=>o.t);await Promise.all(Array.from({length:Math.ceil(t.length/20)},(_,i)=>wiki({titles:t.slice(i*20,i*20+20).join('|'),prop:'extracts',exintro:1,explaintext:1,exsentences:1,exlimit:20}).then(r=>{for(const p of r.query?.pages||[])say.set(p.title,(p.extract||'').toLowerCase())},()=>{})));
      for(const o of l)if(say.has(o.t)&&!core.every(k=>k[1].test(say.get(o.t)))){o.off=true;o.pts-=45}
      if(a.sort!=='top'&&l.filter(o=>!o.off).length>7)l=l.filter(o=>!o.off)}
    if(!a.y)for(const o of l)o.pts-=o.y&&o.y<1980?14:o.y&&o.y<1990?6:0;if(a.fresh)for(const o of l)o.pts+=Math.random()*12;      // suggestions change a little each time
    return{l:Y(l),title:`${word} ${mid?mid+' ':''}movies${ASK.span(a.y)}`,note:rt,after:!a.lang&&!a.w?`${word} ${[...(a.g||[]),'bollywood'].join(' ')} movies${ASK.span(a.y)}`:''}}
  if(a.do==='about'){const l=await about(a);return{l,title:a.fuzzy?`Closest matches for ${a.t}`:ASK.label({...a,tv:false}),note:'Closest and best known first.'}}
  if(a.do==='like'){
    const x=await findTitle(a.t,a.tv);if(!x)return null;let ref=x.ref||art[x.id]?.[1];const tv=x.k==='t';if(!ref&&!tv){await wantArt(x);ref=art[x.id]?.[1]}
    if(tv){const r=await wiki({generator:'search',gsrsearch:`${x.t.replace(/ \(US\)$/,'')} television series`,gsrlimit:8,prop:'description'});ref=(r.query?.pages||[]).sort((p,q)=>p.index-q.index).find(p=>norm(bare(p.title))===norm(x.t.replace(/ \(US\)$/,''))&&/television|series|show|sitcom/i.test(p.description||'')&&!/season|episode|soundtrack/i.test(p.description))?.title}
    if(!ref)return{l:[],who:x.t,title:''};
    const l=weigh((await pool(`morelikethis:"${qt(ref)}" ${tv?'hastemplate:"Infobox television"':FILM}`,true)).filter(o=>o.t!==ref&&!/talk ?show|after ?show|reality|documentary|remake|web series|season/i.test(o.d+o.t.replace(/^.*?(?=\(|$)/,''))&&!/^Talking /.test(o.t)));for(const o of l)o.pts=o.fame*70+o.c*.4;return{l,tv,who:x.t,title:`${tv?'Shows':'Movies'} like ${x.t}`,note:'Matched on story, themes and people.'}}
}
async function answer(a,q,quiet){                                // quiet: only answer if the text really is someone's name. Returns false if it isn't the right kind of question
  if(a.do==='help'){mine(q);return sayIt(`<p>You can ask me things like:</p>${askChips(['Best movies of Christopher Nolan','Tom Hanks movies from the 90s','Movies with Tom Hanks and Meg Ryan','Best Bollywood comedies','Best movies of 2019','Movies about time travel','Movies like 3 Idiots','Who directed Sholay?','Is Dune good?','How long is Interstellar?','Where can I watch Inception?','What should I watch tonight?','Suggest some good thrillers','Sci-fi'])}`)}
  if(a.do==='thanks'){mine(q);return sayIt('<p>Any time. What’s next?</p>')}
  if(a.do==='service'){mine(q);return sayIt(`<p>I can’t list everything on one service, but I can tell you where a title is streaming.</p>${askChips(['Where can I watch Inception?','Where can I watch 3 Idiots?'])}`)}
  if(a.do==='mine'){mine(q);return myList(a)}
  if(a.do==='pick'){mine(q);return something(a)}
  if(a.do==='where'||a.do==='fact'){
    const n=wait('Looking…');let x;try{x=await findTitle(a.t)}catch{n.remove();mine(q);return sayIt(DOWN)}n.remove();
    if(x){await tell(x,{q,on:a.on,f:a.do==='where'?'where':a.f});return true}
    if(a.f==='plot'&&await answer({do:'person',name:a.t,lang:'',tv:false,role:'',sort:'top',n:10,g:[],y:null},q,true))return true;
    if(!a.sure)return false;mine(q);return sayIt(`<p>I couldn’t find a movie or show called “${esc(a.t)}”. Check the spelling and try again.</p>`)}
  if(!quiet)mine(q);const n=wait(quiet?'Looking…':a.do==='person'?'Looking through the credits…':'Going through the archive…');
  try{
    let r=await gather(a,quiet);
    if(!r&&(quiet||!a.sure&&a.do!=='person')){n.remove();if(!quiet)[...document.querySelectorAll('#log .me')].pop()?.remove();return false}
    if(!r&&a.do!=='like'){const w=a.words||a.name||a.t;r=await gather({...a,do:'about',t:ASK.nice(w),fuzzy:true,sort:'top'});if(r&&!r.l.some(o=>o.sure))r=null;                             // "fast and furious movies" isn't two people
      if(!r&&!a.sure){n.remove();[...document.querySelectorAll('#log .me')].pop()?.remove();return false}}
    if(!r){n.innerHTML=`<p>I couldn’t find ${a.do==='like'?`a title called “${esc(a.t)}”`:a.do==='both'?`both ${esc(a.names.map(ASK.nice).join(' and '))}`:`anyone called “${esc(a.name)}”`}. Check the spelling, or try one of these:</p>${askChips(SAY.slice(0,3))}`;return true}
    const tv=r.tv??(a.tv&&a.do!=='about'),k={title:r.title,left:/^(like|about)$/.test(a.do)?r.l.sort((x,y)=>y.pts-x.pts):sorted(r.l,a.sort),all:[],spare:[],step:a.n||10,tv,lang:a.lang||'',fresh:!!a.fresh,skip:{n:0}},first=await nextPicks(k);
    if(quiet)n.insertAdjacentHTML('beforebegin',`<p class="me">${esc(q)}</p>`);
    if(!first.length){n.innerHTML=k.skip.n?'<p>You’ve seen everything I found for that. Try a wider ask.</p>':`<p>${r.who&&r.title?`I found ${esc(r.who)}, but no matching ${tv?'shows':'movies'} to list.`:'Nothing matched that.'} Try asking in a wider way.</p>${askChips(SAY.slice(0,3))}`;return true}
    k.all=first;const seen=first.filter(o=>lib.get(o.x.id)?.s==='watched').length;
    rows(r.title,first,`${k.skip.n?'I left out the ones you’ve seen. ':seen?`You’ve seen ${seen} of these ${first.length}. `:''}Tap one for the plot or to score it.`,`${k.left.length||k.spare.length||r.after||a.also?`<div class="acts">${k.left.length||k.spare.length?'<button class="alt" data-picks>Show more</button>':''}${r.after?`<button class="alt" data-say="${esc(r.after)}">Bollywood instead</button>`:''}${a.also?`<button class="alt" data-open="${esc(a.also.id)}">The ${a.also.k==='t'?'show':'movie'} “${esc(a.also.t)}”</button>`:''}</div>`:''}<p class="s src">${r.note} ${first[0].av!==undefined?'From <a href="https://www.tvmaze.com" target="_blank" rel="noopener">TVMaze</a>, CC BY-SA':`${tv?'From':'Scores are Rotten Tomatoes, from'} <a href="https://en.wikipedia.org" target="_blank" rel="noopener">Wikipedia</a>, CC BY-SA`}</p>`,n);n.k=k;return true
  }catch{n.innerHTML=DOWN;if(quiet)n.insertAdjacentHTML('beforebegin',`<p class="me">${esc(q)}</p>`);return true}}
async function showMore(b){const n=b.closest('.it'),k=n.k;if(!k)return;b.disabled=true;b.textContent='Loading…';
  try{const l=await nextPicks(k),at=k.all.length;k.all.push(...l);n.querySelector('.pks').insertAdjacentHTML('beforeend',l.map((o,i)=>pickRow(o,at+i)).join(''));arts(n);if(!l.length||!(k.left.length||k.spare.length))b.parentElement.remove();else{b.disabled=false;b.textContent='Show more'}}catch{b.disabled=false;b.textContent='Try again'}}
function myList(a){
  const w=[...lib.values()].filter(x=>x.s==='watched'),M=w.filter(x=>x.k!=='t'),S=w.filter(x=>x.k==='t'),r=w.filter(rated);
  if(a.k==='count')return sayIt(w.length?`<p>You’ve watched <strong>${plural(M.length,'movie')}</strong>${M.length?` (${M.filter(x=>x.k==='h').length} Hollywood, ${M.filter(x=>x.k==='b').length} Bollywood)`:''} and <strong>${plural(S.length,'show')}</strong>.${r.length?` Your average score is ${fmt(Math.round(r.reduce((s,x)=>s+x.r,0)/r.length*10)/10)}.`:''}</p>`:'<p>Nothing yet. Score something and I’ll keep count.</p>');
  let l=a.k==='want'?[...lib.values()].filter(x=>x.s==='want').sort((x,y)=>(y.at||0)-(x.at||0)):a.sort==='new'?[...w].sort((x,y)=>(y.at||0)-(x.at||0)):a.sort==='low'?ranked().reverse():ranked();if(a.tv)l=l.filter(x=>x.k==='t');else if(a.film)l=l.filter(x=>x.k!=='t');
  if(!l.length)return sayIt(`<p>${a.k==='want'?'Your Watch later list is empty.':'You haven’t scored any yet.'}</p>${askChips(['Surprise me'])}`);
  return rows(a.k==='want'?'Your Watch later list':a.sort==='new'?'Watched most recently':a.sort==='low'?'Your lowest scores':'Your top scores',l.slice(0,10).map(x=>({x})),l.length>10?`The first 10 of ${l.length}.`:'Tap one to open it.')}
function something(a){                                           // Watch later first, then unseen titles in the genres they score highest
  const ok=x=>a.tv?x.k==='t':a.film?x.k!=='t':true,mix=l=>l.map(x=>[x,Math.random()]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]),G={},K={};for(const x of lib.values())if(rated(x)&&x.r>=7){G[x.g]=(G[x.g]||0)+x.r-6;K[x.k]=(K[x.k]||0)+1}
  const want=mix([...lib.values()].filter(x=>x.s==='want'&&ok(x))).slice(0,2),rest=base.filter(x=>ok(x)&&!lib.has(x.id)).map(x=>[x,Math.random()**(1/(1+(G[x.g]||0)+(K[x.k]||0)*.5))]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
  const l=[...want,...rest].slice(0,5);if(!l.length)return sayIt('<p>You’ve seen everything I had in mind. Ask me for a genre or a person instead.</p>');
  return rows('Something to watch',l.map(x=>({x})),`${want.length?'From your Watch later list, plus picks':'Picks'} ${Object.keys(G).length?'close to what you score highly':'most people know'}.`,`<div class="acts"><button class="alt" data-say="${a.tv?'Suggest a show':a.film?'Suggest a movie':'Surprise me'}">Pick again</button></div>`)}

// ============ dropdown ============
function combo(inp,box,pick,only=()=>true){
  let t,ctl,items=[],at=-1,live='';
  let hint='';
  const show=(msg='')=>{const q=inp.value.trim();if(!q){box.hidden=true;inp.setAttribute('aria-expanded','false');return}
    box.innerHTML=(hint?`<button type="button" class="aq" data-askit><strong>${esc(hint)}</strong><span class="s">Ask Kernel</span></button>`:'')+items.map((x,i)=>{const m=lib.get(x.id);return`<button type="button" role="option" id="${box.id}-${i}" data-i="${i}" aria-selected="${i===at}">${poster(x)}<span><strong>${esc(x.t)}</strong><span class="s">${esc(x.y)}, ${KIND[x.k]}${rated(m)?', '+verdict(m.r)[0].toLowerCase():m?.s==='want'?', saved for later':''}</span></span><span class="d" style="--c:${rated(m)?sv(m.r):''}">${rated(m)?fmt(m.r):''}</span></button>`}).join('')+(msg?`<p class="s">${msg}</p>`:'');
    box.hidden=!box.innerHTML;inp.setAttribute('aria-expanded',String(!box.hidden));at>=0?inp.setAttribute('aria-activedescendant',box.id+'-'+at):inp.removeAttribute('aria-activedescendant');arts(box)};
  const none=q=>`Nothing found for “${esc(q)}”. Check the spelling.`;
  const run=()=>{const q=inp.value.trim();live=q;at=-1;clearTimeout(t);ctl?.abort();hint='';if(box.id==='bd'){const a=ASK.understand(q);if(a&&(a.bare||a.do==='list'&&a.sure||!local(q).some(x=>fit(x,q)>=(q.length>6?70:50)))&&(!IN||/^(pick|mine)$/.test(a.do))){hint=ASK.label(a);if(a.sure&&!a.bare){items=[];return show(hint?'':'Press Ask and I’ll answer.')}}}items=local(q).filter(only).slice(0,7);
    if(IN||norm(q).length<2)return show(!items.length&&q.length>1?(box.id==='bd'?'Press Ask and I’ll look it up.':none(q)):'');
    show(items.length<3?'Searching…':'');
    t=setTimeout(async()=>{ctl=new AbortController();try{const w=(await webFind(q,ctl.signal)).filter(only);if(live!==q)return;const keep=at>=0?items[at]:null,i=new Map([...items,...w].map((x,n)=>[x.id,[x,fit(x,q)+(lib.has(x.id)?12:0)-n*.6]]));let l=[...i.values()].sort((a,b)=>b[1]-a[1]);const near=l.filter(a=>a[1]>12);if(near.length>2)l=near;items=l.map(a=>a[0]).slice(0,9);at=keep?items.indexOf(keep):-1;show(items.length||hint?'':none(q))}catch(e){if(e.name!=='AbortError'&&live===q)show('Can’t reach the movie database. Showing built-in titles only.')}},230)};
  const choose=x=>{clearTimeout(t);ctl?.abort();live='';items=[];inp.value='';box.hidden=true;inp.setAttribute('aria-expanded','false');inp.blur();pick(x)};
  inp.addEventListener('input',run);inp.addEventListener('focus',()=>inp.value&&run());
  inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!items.length)return;e.preventDefault();at=(at+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;show()}else if(e.key==='Enter'&&items.length&&(at>=0||box.id!=='bd')){e.preventDefault();choose(items[Math.max(at,0)])}else if(e.key==='Escape'&&!box.hidden){e.preventDefault();box.hidden=true}});
  box.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()});
  box.addEventListener('click',e=>{if(e.target.closest('[data-askit]')){e.stopPropagation();clearTimeout(t);ctl?.abort();live='';return inp.form?.requestSubmit()}const b=e.target.closest('[data-i]');if(b){e.stopPropagation();choose(items[+b.dataset.i])}});
  document.addEventListener('pointerdown',e=>{if(!box.contains(e.target)&&e.target!==inp)box.hidden=true})}

// ============ saving ============
let store;
const localStore={load(cb){cb(Object.values(ls('rw-lib')||{}));try{navigator.storage?.persist?.()}catch{}},save(){if(!ls('rw-lib',Object.fromEntries(lib)))throw{code:'quota_exceeded'};shareSoon()},async put(){this.save()},async del(){this.save()}};
async function cloudStore(){const[db,u]=await Promise.all([claude.use('db'),claude.use('user')]),id=await u?.id?.();if(!db||!id)return null;const c=db.collection('data/users/'+id),f=db.collection('data/users/'+id+'/lists/found');
  return{load(cb,err){c.limit(1000).onSnapshot(s=>cb(s.docs.map(d=>({...d.data(),id:d.id})),s.metadata.fromCache),err);f.limit(1000).get().then(s=>s.docs.forEach(d=>{const o=d.data();if(good(o))found.set(d.id,{...o,id:d.id})}),()=>{})},put:o=>c.doc(o.id).set(o),del:id=>c.doc(id).delete()}}
const usable=()=>ready||(toast('Your list is still loading. Try again in a moment.'),false);
async function put(o){if(!usable())return false;const was=lib.get(o.id);lib.set(o.id,o);try{await store?.put(o)}catch(e){was?lib.set(o.id,was):lib.delete(o.id);oops(e);return false}refresh();return true}
async function drop(id){if(!usable())return false;const was=lib.get(id);lib.delete(id);try{await store?.del(id)}catch(e){if(was)lib.set(id,was);oops(e);return false}refresh();return true}
const oops=e=>toast(e?.code==='quota_exceeded'?'Storage is full or blocked, so that didn’t save. Turn off Private Browsing and try again.':'That didn’t save. Check your connection and try again.');
const tb=$('#toast');let tt;const hide=()=>{tb.hidden=true;document.body.append(tb)};
function toast(t,undo){clearTimeout(tt);tb.firstElementChild.textContent=t;const b=tb.lastElementChild;b.hidden=!undo;b.onclick=()=>{hide();undo()};(fbD.open?fbD:dlg.open?dlg:botD.open?botD:lst.open?lst:document.body).append(tb);tb.hidden=false;tt=setTimeout(hide,5000)}
const backup=()=>JSON.stringify({app:'Rewind',saved:today(),items:[...lib.values()]});
async function restore(text){
  let l;try{const o=JSON.parse(text);l=Array.isArray(o)?o:o.items}catch{}
  l=(Array.isArray(l)?l:[]).filter(o=>good(o)&&/^[\w.~:@+-]+$/.test(o.id||'')).map(tidy);if(!l.length)return toast('That isn’t a Rewind backup. Copy the whole text and try again.');
  if(!usable())return;let n=0;for(const o of l){if(store===localStore)lib.set(o.id,o),n++;else try{await store?.put(o);lib.set(o.id,o);n++}catch(e){oops(e);break}}
  if(store===localStore)try{store.save()}catch(e){return oops(e)}
  render();toast(`${n} titles restored`)}

// ============ movies typed in Slack ============
let pulling=false;
const slackKey=()=>ls('rw-slack')||'';
async function slackCall(body){const r=await fetch('api/inbox',{method:body?'POST':'GET',cache:'no-store',headers:{'content-type':'application/json',authorization:'Bearer '+slackKey()},body:body&&JSON.stringify(body)});const o=await r.json().catch(()=>({}));if(!r.ok)throw{code:o.error||'http_'+r.status};return o}
async function pullSlack(tell){
  if(IN||pulling||!ready||!slackKey())return;pulling=true;
  try{
    const{ops=[]}=await slackCall();
    if(!ops.length){if(tell)toast('Nothing new from Slack');return}
    const before=new Map(lib),names=[];
    for(const o of ops){
      if(o.type==='undo'){const x=[...lib.values()].find(x=>x.slack===o.of);if(x){if(x.old)lib.set(x.id,x.old);else lib.delete(x.id);names.push(x.t+' taken back')}continue}
      const i=o.item||{};if(!good(i)||!Number.isInteger(i.y)||!(o.r>=0&&o.r<=10))continue;
      const e=adopt({id:i.k+'-'+slug(i.t,i.y),t:String(i.t).slice(0,150),y:i.y,k:i.k,g:GENRES.includes(i.g)?i.g:'Drama',w:'',img:http(i.img),ref:String(i.ref||'').slice(0,200)});
      const was=lib.get(e.id);if(was?.slack===o.id)continue;
      const n={...(was||{}),...core(e),s:'watched',r:o.r,at:was?.s==='watched'?was.at:o.at||Date.now(),slack:o.id};
      if(e.k==='t'){const k=Number.isInteger(o.season)&&o.season>0&&o.season<10000?o.season:0;if(Number.isInteger(i.sn)&&i.sn>0)n.sn=i.sn;if(k){n.sr={...Object.fromEntries(seasonScores(was?.sr)),[k]:o.r};if(rated(was)&&!was.rs)n.r=was.r;else{n.r=seasonAvg(n.sr);n.rs=true}}else delete n.rs}
      if(!n.ref&&i.ref)n.ref=String(i.ref);if(!n.img&&http(i.img))n.img=i.img;
      if(o.note)n.note=was?.note&&was.note!==o.note?was.note+'\n'+String(o.note):String(o.note);
      delete n.old;if(was){const{old,...w}=was;n.old=w}
      lib.set(n.id,n);names.push(`${n.t}${o.season&&n.k==='t'?' season '+o.season:''}, ${fmt(o.r)}`)}
    try{store.save()}catch(e){lib=before;oops(e);return}
    await slackCall({done:ops[ops.length-1].id}).catch(()=>{});       // if this fails the same ones come again and are skipped
    if(names.length){dlg.open||botD.open||lst.open?refresh():render();toast(names.length===1?'From Slack: '+names[0]:names.length+' updates from Slack')}
  }catch(e){if(e.code==='not_paired'){ls('rw-slack','');toast('Slack needs connecting again. Open Stats.')}else if(tell)toast('Couldn’t reach Slack updates. Try again in a minute.')}
  finally{pulling=false}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)share();else{pullSlack();share();loadFriends()}});
const slackPanel=()=>IN||(me&&!me.owner&&!slackKey())?'':`<section><h2>Add from Slack</h2><div class="panel">${slackKey()?'<p>Connected. Type a title and score in your Slack channel, like <strong>Interstellar, 10</strong>, then open Rewind.</p><div class="acts"><button class="go" data-pull>Check now</button><button class="alt" data-unslack>Disconnect</button></div>':'<p>For the owner of this Rewind. Type <strong>connect</strong> in your Slack channel, then enter the code you get back.</p><label class="s" for="code">Code from Slack</label><input id="code" maxlength="12" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="8 letters and numbers"><div class="acts"><button class="go" data-pair>Connect</button></div>'}</div></section>`;
async function pair(){const c=$('#code').value.trim();if(!c)return toast('Enter the code from Slack first.');
  try{const{key}=await slackCall({pair:c});if(!ls('rw-slack',key))return oops({code:'quota_exceeded'});render();toast('Connected to Slack');setTimeout(()=>pullSlack(),900)}
  catch(e){toast(e.code==='bad_code'?'That code didn’t work. Type “connect” in Slack for a new one.':e.code==='not_set_up'?'The Slack bot isn’t set up yet.':'Couldn’t connect. Check your connection and try again.')}}

// ============ friends ============
// Each phone writes only its own list. Friends' lists are copies to look at.
let me=ls('rw-me'),fr=ls('rw-fr')||{},who=null,frAt=0,frBusy=false,shareT,inv=null,here=false;   // me {id,key,name,owner,off,sig,seen}; fr: id -> {id,name,at,n,items}
const FERR={bad_code:'That code didn’t work. Codes work once and last 7 days, so ask for a new one.',own_code:'That’s your own invite. Send it to a friend.',no_name:'Enter your name first.',full:'This group is full.',slack:'Connect Slack again in Stats, then set up Friends.'};
const ferr=e=>toast(FERR[e?.code]||'Couldn’t reach Friends. Check your connection and try again.');
async function frCall(body,token=me?me.id+'.'+me.key:''){
  const r=await fetch('api/friends',{method:'POST',cache:'no-store',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify(body)}),o=await r.json().catch(()=>({}));
  if(!r.ok){if(o.error==='signed_out'&&me&&token===me.id+'.'+me.key){forget();toast('Friends needs setting up again on this phone.')}throw{code:o.error||'http_'+r.status}}return o}
function forget(){me=null;fr={};who=null;inv=null;ui.friend='';ls('rw-me',null);ls('rw-fr',{});if(ui.tab==='friends')render();dot()}
const shareSoon=()=>{if(me){clearTimeout(shareT);shareT=setTimeout(share,2500)}};
// sends titles and scores only; notes, tags, dates and Watch later stay on the phone
async function share(){
  if(!me||IN||!ready)return false;clearTimeout(shareT);const id=me.id,l=me.off?[]:[...lib.values()].filter(rated),sig=me.off?'off':hash(l.map(x=>x.id+x.r+(x.sr?JSON.stringify(x.sr)+(x.sn||''):'')).sort().join())+'/'+l.length;if(sig===me.sig)return true;
  try{await frCall({do:'share',items:l.map(x=>({id:x.id,t:x.t,y:+x.y,k:x.k,g:x.g,r:x.r,...(x.sr?{sr:x.sr,sn:x.sn||0,rs:!!x.rs}:{}),at:x.at||0,img:cover(x),ref:x.ref||art[x.id]?.[1]||''}))});if(me?.id===id){me.sig=sig;ls('rw-me',me)}return true}catch{return false}}
async function loadFriends(force){
  if(!me||IN||frBusy||(!force&&Date.now()-frAt<20000))return;frBusy=true;const id=me.id;
  try{const{friends=[],name}=await frCall({do:'friends'}),next={};
    await Promise.all(friends.map(async f=>{const old=fr[f.id];next[f.id]={...f,items:old?.items||[]};if(old&&old.at===f.at)return;
      try{const l=f.at?await frCall({do:'list',id:f.id}):{items:[]};next[f.id].items=(l.items||[]).filter(x=>good(x)&&typeof x.r==='number')}catch{next[f.id].at=old?.at||0}}));
    if(me?.id!==id)return;if(name)me.name=name;if(friends.some(f=>!fr[f.id]))inv=null;fr=next;who=null;frAt=Date.now();if(ui.tab==='friends')me.seen=frAt;ls('rw-me',me);const t=JSON.stringify(fr);ls('rw-fr',t.length<1500000?fr:{});    // never crowd out your own list
    if(ui.friend&&!fr[ui.friend])ui.friend='';dot();if(ui.tab==='friends'&&!document.activeElement?.matches('input,textarea')&&!dlg.open)render()
  }catch{if(force||ui.tab==='friends'&&!Object.keys(fr).length)ferr()}finally{frBusy=false}}
function dot(){const b=$('#fb');b.toggleAttribute('data-new',!!me&&ui.tab!=='friends'&&Object.values(fr).some(f=>f.at>(me.seen||0)));ui.tab==='friends'?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')}
const known=x=>get(x.id)||adopt({...x,w:''});             // so a friend's title opens like any other
function friendScores(id){
  if(!who){who=new Map();for(const f of Object.values(fr))for(const x of f.items){const k=known(x)?.id;if(k)who.has(k)?who.get(k).push([f,x.r,x]):who.set(k,[[f,x.r,x]])}}
  const l=(who.get(id)||[]).sort((a,b)=>b[1]-a[1]);return l.length?`<div><h3>Friends</h3>${l.map(([f,r,x])=>`<p class="fs">${face(f)}<span>${esc(f.name)}${seasonScores(x.sr).length?`<span class="s" style="display:block">${seasonScores(x.sr).slice(0,12).map(([n,v])=>`S${n} ${fmt(v)}`).join(', ')}</span>`:''}</span><span class="d" style="--c:${sv(r)}">${fmt(r)}</span></p>`).join('')}</div>`:''}
const face=f=>{const[a,c]=PAL[hash(f.id)%PAL.length];return`<span class="av" style="background:${a};color:${c}" aria-hidden="true">${esc([...f.name][0]?.toUpperCase()||'?')}</span>`};
const latest=l=>[...l].sort((a,b)=>b.at-a.at),plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const NAME='maxlength="24" autocomplete="given-name" autocorrect="off" spellcheck="false"',CODE='maxlength="12" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="8 letters and numbers"';
const nice=c=>c.slice(0,4)+'-'+c.slice(4),link=()=>location.origin+location.pathname;
const inviteText=()=>`Join me on Rewind and we can see each other’s movie and show scores.\n\n1. Open ${link()} in Safari (or Chrome on Android)\n2. Tap Share, then Add to Home Screen\n3. Open Rewind from its icon, tap the friends button at the top, and enter this code: ${nice(inv.code)}\n\nThe code works once and lasts 7 days.`;
function friendsView(){
  if(!me){const safari='standalone' in navigator&&!alone()&&!here;
    return`<div class="w fv"><h1>Friends</h1><p class="lead">See what your friends have watched and how they scored it.</p>${safari?`<div class="panel"><h2>Add Rewind to your Home Screen first</h2><ol><li>In Safari, tap Share.</li><li>Choose “Add to Home Screen”, then Add.</li><li>Open Rewind from the new icon and come back here.</li></ol><p class="s">The Home Screen app keeps its own list, and an invite code works only once.</p><div class="acts"><button class="alt" data-fr="here">Use this browser instead</button></div></div>`
     :`<form class="panel" id="fj"><label class="fl">Your name<input id="f-name" ${NAME}></label>${slackKey()?'':`<label class="fl">Invite code<input id="f-code" ${CODE}></label><p class="s">Ask a friend who uses Rewind for a code.</p>`}<p class="s">Your friends will see your titles, your scores and when you added them. Your notes stay on this phone.</p><button class="go">${slackKey()?'Set up Friends':'Join'}</button></form>`}</div>`}
  const f=fr[ui.friend];if(f)return friendPage(f);const l=Object.values(fr).sort((a,b)=>b.at-a.at);
  return`<div class="w fv"><div class="fh"><h1>Friends</h1>${l.length||inv?'<button class="go" data-fr="invite">Invite a friend</button>':''}</div>
  ${inv?`<div class="panel"><p>Send this to one friend. It works once and lasts 7 days.</p><p class="d code">${nice(inv.code)}</p><div class="acts">${navigator.share?'<button class="go" data-fr="send">Send invite</button>':''}<button class="${navigator.share?'alt':'go'}" data-fr="copy">Copy invite</button></div></div>`:''}
  ${l.map(f=>{const n=f.items.filter(x=>x.k!=='t').length,s=f.items.length-n,x=latest(f.items)[0];return`<button class="row fr" data-friend="${esc(f.id)}">${face(f)}<span><strong>${esc(f.name)}</strong><span class="s">${f.items.length?[n&&plural(n,'movie'),s&&plural(s,'show')].filter(Boolean).join(', '):'No scores yet'}</span>${x?`<span class="s say">Latest: ${esc(x.t)}, ${fmt(x.r)}</span>`:''}</span><span class="go2" aria-hidden="true">›</span></button>`}).join('')}
  ${l.length||inv?'':'<div class="empty"><h2>Watch along with friends</h2><p>Send an invite, and their scores show up here.</p><button class="go" data-fr="invite">Invite a friend</button></div>'}
  <section><h2>Have a code?</h2><form class="panel" id="fa"><label class="fl">Code from a friend<input id="f-code" ${CODE}></label><div class="acts"><button class="alt">Add friend</button></div></form></section>
  <section><h2>You</h2><div class="panel"><form id="fn"><label class="fl">Your name<input id="f-name" value="${esc(me.name)}" ${NAME}></label><div class="acts"><button class="alt">Save name</button></div></form><label class="tick"><input type="checkbox" id="f-share" ${me.off?'':'checked'}>Friends can see my scores</label><p class="s">They see your titles, your scores and when you added them. They never see your notes, and only you can change your list.</p><div><button class="txt" data-fr="leave">Leave Friends</button></div></div></section></div>`}
function friendPage(f){
  const c=w=>f.items.filter(x=>(x.k==='t')===(w==='s')).length,mine=x=>{const m=lib.get(known(x)?.id);return rated(m)?m:null},l=f.items.filter(inWorld),both=l.filter(mine),gap=both.reduce((a,x)=>a+Math.abs(x.r-mine(x).r),0)/both.length,what=ui.world==='s'?'show':'movie';
  const o=ui.fsort==='new'?latest(l):[...l].sort((a,b)=>b.r-a.r||b.at-a.at);
  return`<div class="w fv"><button class="back" data-friend=""><span aria-hidden="true">‹</span> Friends</button><div class="fh">${face(f)}<h1>${esc(f.name)}</h1></div>
  <div class="seg" role="group" aria-label="Movies or shows">${[['m','Movies'],['s','Shows']].map(([w,t])=>`<button data-world="${w}" aria-pressed="${ui.world===w}">${t}${c(w)?` (${c(w)})`:''}</button>`).join('')}</div>
  ${l.length?`<div class="tabs" role="group" aria-label="Order">${[['top','Top scores'],['new','Latest']].map(([k,t])=>`<button data-fsort="${k}" aria-pressed="${ui.fsort===k}">${t}</button>`).join('')}</div>${both.length?`<p class="s cmp">You’ve both scored ${plural(both.length,what)}, ${gap?`${gap.toFixed(1)} points apart on average`:'with the same scores'}.</p>`:''}
  ${o.map((x,i)=>{const k=known(x),m=mine(x);return`<button class="row" data-open="${esc(k.id)}"><span class="n">${ui.fsort==='top'?i+1:''}</span>${poster(k)}<span><strong>${esc(k.t)}</strong><span class="s">${esc(k.y)}, ${KIND[k.k]}</span>${seasonNote(x)?`<span class="s ssn">${seasonNote(x)}</span>`:''}${m?`<span class="s say">You gave it ${fmt(m.r)}</span>`:''}</span>${sc({s:'watched',r:x.r})}</button>`}).join('')}`:`<div class="empty"><h2>No ${what}s yet</h2><p>When ${esc(f.name)} scores one, it shows up here.</p></div>`}
  <p style="margin-top:22px"><button class="txt" data-fr="remove">Remove ${esc(f.name)}</button></p></div>`}
const sure=(b,t)=>{if(b.dataset.sure)return true;b.dataset.sure=1;b.textContent=t;return false};
async function friendTap(b,k){
  if(k==='here'){here=true;return render()}
  if(k==='send')return void navigator.share({text:inviteText()}).catch(()=>{});
  if(k==='copy')return void navigator.clipboard.writeText(inviteText()).then(()=>toast('Invite copied. Paste it in a message.'),()=>toast('Couldn’t copy. Send the code yourself: '+nice(inv.code)));
  if(k==='leave'&&!sure(b,'Tap again to leave. Friends will stop seeing your scores.'))return;
  if(k==='remove'&&!sure(b,'Tap again to remove. You’ll both disappear from each other’s lists.'))return;
  b.disabled=true;
  try{
    if(k==='invite'){inv=await frCall({do:'invite'});render();scrollTo(0,0)}
    if(k==='leave'){await frCall({do:'leave'});forget();toast('You left Friends. Your own list is unchanged.')}
    if(k==='remove'){const f=fr[ui.friend];await frCall({do:'remove',id:f.id});delete fr[f.id];who=null;ls('rw-fr',fr);ui.friend='';render();scrollTo(0,0);toast(f.name+' removed')}
  }catch(e){b.disabled=false;ferr(e)}}
document.addEventListener('submit',async e=>{
  const id=e.target.id;if(!['fj','fa','fn'].includes(id))return;e.preventDefault();const b=e.target.querySelector('button'),name=$('#f-name')?.value.trim(),code=$('#f-code')?.value.trim();
  if(id!=='fa'&&!name)return ferr({code:'no_name'});if((id==='fa'||id==='fj'&&!slackKey())&&!code)return toast('Enter the invite code first.');
  document.activeElement?.blur();b.disabled=true;
  try{
    if(id==='fj'){if(!ls('rw-me',null))return oops({code:'quota_exceeded'});const o=await frCall({do:'join',name,code},slackKey());me={id:o.id,key:o.key,name:o.name,owner:o.owner,seen:Date.now()};ls('rw-me',me);fr={};who=null;await share();await loadFriends(true);render();scrollTo(0,0);toast(`You’re in, ${o.name}`)}
    if(id==='fa'){const o=await frCall({do:'accept',code});await loadFriends(true);render();scrollTo(0,0);toast(`${o.name} added`)}
    if(id==='fn'){const o=await frCall({do:'rename',name});me.name=o.name;ls('rw-me',me);toast('Name saved')}
  }catch(e){ferr(id==='fj'&&slackKey()&&e.code==='bad_code'?{code:'slack'}:e)}finally{b.disabled=false}});

// ============ soundtracks ============
// The exact album comes from MusicBrainz, an open music database. If it has no match, the buttons search by title instead.
let mbQ=Promise.resolve();
const mb=path=>mbQ=mbQ.catch(()=>{}).then(async()=>{for(let i=0;;i++){let r;try{r=await fetch('https://musicbrainz.org/ws/2/'+path+'&fmt=json')}catch(e){if(i>2)throw e}
  await sleep(1100+i*900);if(r?.ok)return r.json();if(r&&r.status!==503&&r.status!==429)throw Error('http '+r.status);if(i>3)throw Error('busy')}});      // it allows one question a second
const FILL=/\b(the|a|an|original|official|motion|picture|pictures|film|movie|soundtrack|soundtracks|score|ost|music|musical|songs|album|from|by|of|in|to|and|inspired|deluxe|expanded|complete|extended|special|collectors|anniversary|edition|version|hindi|cast|recording|feature)\b/g;
const bareOst=t=>norm(t).replace(FILL,' ').replace(/\s+/g,' ').trim()||norm(t);
function pickAlbums(groups,x){                                  // only a real title match counts, so another album with a similar name is never used
  const t=bareOst(x.t);return groups.map(g=>{const b=bareOst(g.title),rest=b.startsWith(t+' ')?b.slice(t.length+1):'';let s=b===t?100:/^(awesome mix|vol(ume)? ?\d*|\d{4}$)/.test(rest)?70:0;
    if(s){if(/\b(remix|remixes|karaoke|tribute|piano|live|instrumental|lofi|lullaby|sketchbook)\b/i.test(g.title))s-=60;if(g['primary-type']!=='Album')s-=25;s+=Math.min(g.count||0,9);const y=+(g['first-release-date']||'').slice(0,4);if(y===x.y)s+=6}return[g,s]}).filter(a=>a[1]>40).sort((a,b)=>b[1]-a[1]).map(a=>a[0])}
const ostMem=new Map(Object.entries(ls('rw-ost')||{})),ostBusy=new Map();
function album(x){                                               // -> {sp, yt, by} with whatever could be found
  const c=ostMem.get(x.id);if(c&&Date.now()-c.at<(c.sp&&c.yt?90:7)*864e5)return Promise.resolve(c);if(ostBusy.has(x.id))return ostBusy.get(x.id);
  const p=(async()=>{const q=x.t.replace(/["\\]/g,' ').trim(),r=await mb(`release-group?query=${encodeURIComponent(`releasegroup:"${q}" AND secondarytype:soundtrack AND firstreleasedate:[${x.y-1} TO ${x.y+2}]`)}&limit=25`),o={at:Date.now(),sp:'',yt:'',by:''};
    for(const g of pickAlbums(r['release-groups']||[],x).slice(0,2)){
      const l=await mb(`release?release-group=${g.id}&inc=url-rels&limit=50`),u=(l.releases||[]).flatMap(a=>(a.relations||[]).filter(v=>!v.ended).map(v=>v.url?.resource||''));
      o.sp||=u.map(v=>v.match(/^https:\/\/open\.spotify\.com\/album\/(\w{22})/)?.[1]).find(Boolean)||'';o.yt||=u.map(v=>v.match(/^https:\/\/(?:music|www)\.youtube\.com\/playlist\?list=([\w-]{10,60})/)?.[1]).find(Boolean)||'';
      if(!o.by){const n=(g['artist-credit']||[]).map(a=>a.name+(a.joinphrase||'')).join('').trim();if(!/^various artists$/i.test(n))o.by=n.slice(0,120)}if(o.sp&&o.yt)break}
    ostMem.set(x.id,o);while(ostMem.size>300)ostMem.delete(ostMem.keys().next().value);ls('rw-ost',Object.fromEntries(ostMem));return o})().finally(()=>ostBusy.delete(x.id));
  ostBusy.set(x.id,p);return p}
const OSTS=new Map((window.OST||'').split('\n').filter(Boolean).map(l=>{const[t,y,sp,yt,by]=l.split('|');return[norm(t),{y:+y,sp,yt,by}]}));      // built in, so these open at once
const known1=x=>{const o=OSTS.get(norm(x.t));return o&&x.k!=='t'&&Math.abs(o.y-x.y)<2?o:null};
const spLink=(x,o)=>o?.sp?'https://open.spotify.com/album/'+o.sp:`https://open.spotify.com/search/${encodeURIComponent(x.t+(x.k==='b'?'':' soundtrack'))}/albums`;
const ytLink=(x,o)=>o?.yt?'https://www.youtube.com/playlist?list='+o.yt:`https://www.youtube.com/results?search_query=${encodeURIComponent(`${x.t} ${x.y} ${x.k==='b'?'full album songs':'full soundtrack'}`)}`;
const ymLink=(x,o)=>o?.yt?'https://music.youtube.com/playlist?list='+o.yt:`https://music.youtube.com/search?q=${encodeURIComponent(x.t+(x.k==='b'?' songs':' soundtrack'))}`;
const ostD=$('#ost');let ostId='';
async function openOst(id){
  const x=get(id);if(!x)return;ostId=id;
  const paint=(o,msg)=>{if(ostId!==id)return;const B=(k,name,href)=>`<a class="btn ${k==='sp'?'go':'alt'}" href="${esc(href)}" target="_blank" rel="noopener">${o?.[k]?'Open on':'Search'} ${name}</a>`;$('#ob').innerHTML=`${o?.by?`<p>Music by ${esc(o.by)}</p>`:''}<div class="lk">${B('sp','Spotify',spLink(x,o))}${B('yt','YouTube Music',ymLink(x,o))}${B('yt','YouTube',ytLink(x,o))}</div><p class="s" role="status">${msg}</p>`};
  ostD.innerHTML=`<button class="x" data-close aria-label="Close">×</button><div class="ow"><span class="bk">${poster(x)}</span>${poster(x)}<h2>${esc(x.t)}</h2><p class="s">${esc(x.y)}, ${KIND[x.k]}</p><div id="ob"></div><button class="txt2" data-open="${esc(id)}">See the movie</button></div>`;
  const own=known1(x),c=own||ostMem.get(id),done=o=>o.sp&&o.yt?'These all go straight to the album.':o.sp?'Only the Spotify album was found, so the other two search for it.':o.yt?'Only the YouTube album was found, so Spotify searches for it.':'No exact album found, so these search for it.';paint(c,c?done(c):'Finding the exact album… You can already search for it.');
  if(!ostD.open)ostD.showModal();ostD.scrollTop=0;arts(ostD);if(own)return;
  try{const o=await album(x);paint(o,done(o))}catch{paint(c,'Couldn’t look up the exact album right now, so these search for it.')}}
ostD.addEventListener('close',()=>{ostId='';ostD.innerHTML=''});
const HITS=['Interstellar|2014','Zindagi Na Milegi Dobara|2011','Titanic|1997','Dhurandhar|2025','Guardians of the Galaxy|2014','Yeh Jawaani Hai Deewani|2013','La La Land|2016','Rockstar|2011','Inception|2010','Kal Ho Naa Ho|2003','The Lion King|1994','Aashiqui 2|2013','The Greatest Showman|2017','Rang De Basanti|2006','Black Panther|2018','Jab We Met|2007','Pulp Fiction|1994','Dil Chahta Hai|2001','Frozen|2013','Om Shanti Om|2007','Spider-Man: Into the Spider-Verse|2018','Ae Dil Hai Mushkil|2016','Barbie|2023','Lagaan|2001','Gladiator|2000','Kabir Singh|2019','The Dark Knight|2008','Devdas|2002','Top Gun: Maverick|2022','3 Idiots|2009'];
const hitAt=new Map(HITS.map((h,i)=>[h,i])),films=base.filter(x=>x.k!=='t').map(x=>[x,hitAt.get(x.t+'|'+x.y)??100+(x.g==='Musical'?0:1000)+hash(x.id)%997]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
const ostCard=x=>`<div class="card">${poster(x,'button',`data-ost="${esc(x.id)}" aria-label="${esc(x.t)} soundtrack"`)}<p>${esc(x.t)}</p><p class="s">${esc(x.y)}</p></div>`;
const ostList=()=>films.filter(x=>ui.ost==='all'||x.k===ui.ost);
function musicView(){
  const mine=[...lib.values()].filter(x=>x.s==='watched'&&x.k!=='t').sort((a,b)=>(b.r??-1)-(a.r??-1)||(b.at||0)-(a.at||0)).slice(0,15),l=ostList();
  return`<div class="w mv"><h1>Soundtracks</h1><div id="sslot"></div>${mine.length?`<section><h2>From your list</h2><div class="scr ml">${mine.map(ostCard).join('')}</div></section>`:''}<section><h2>Popular movies</h2><div class="chips" role="group" aria-label="Show">${[['all','All movies'],['b','Bollywood'],['h','Hollywood']].map(([k,t])=>`<button data-okind="${k}" aria-pressed="${ui.ost===k}">${t}</button>`).join('')}</div><div class="grid" id="og">${l.slice(0,ui.on).map(ostCard).join('')}</div><div id="om"></div></section><p class="s" style="margin-top:20px">Album details come from <a href="https://musicbrainz.org" target="_blank" rel="noopener">MusicBrainz</a>.</p></div>`}
let sbox;const ostIO=new IntersectionObserver(es=>{const g=$('#og');if(!g||!es.some(e=>e.isIntersecting))return;const l=ostList(),n=g.children.length;if(n>=l.length)return;ui.on=n+30;g.insertAdjacentHTML('beforeend',l.slice(n,ui.on).map(ostCard).join(''));arts(g);const m=$('#om');ostIO.unobserve(m);ostIO.observe(m)},{rootMargin:'900px'});
function musicOn(){
  if(!sbox){sbox=document.createElement('div');sbox.className='find';sbox.innerHTML='<input id="sq" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="sd" aria-label="Search a movie’s soundtrack" placeholder="Type a movie name"><div class="dd" id="sd" role="listbox" hidden></div>';combo(sbox.firstElementChild,sbox.lastElementChild,x=>openOst(x.id),x=>x.k!=='t')}
  $('#sslot').append(sbox);ostIO.disconnect();ostIO.observe($('#om'))}

// ============ feedback ============
let fbk={kind:'idea',text:''};
function openFeedback(){const on=me||slackKey();
  fbD.innerHTML=`<button class="x" data-close aria-label="Close">×</button><div class="lw"><h2>Feedback and improvements</h2>${on?`<form id="ff"><div class="tags" role="group" aria-label="Type">${[['idea','Idea'],['bug','Something’s broken'],['other','Other']].map(([k,t])=>`<button type="button" data-fbk="${k}" aria-pressed="${fbk.kind===k}">${t}</button>`).join('')}</div><textarea id="ft" rows="6" maxlength="2000" aria-label="Your feedback" placeholder="What would make Rewind better?">${esc(fbk.text)}</textarea><p class="s">${slackKey()?'This goes to #rewind-movies in your Slack.':'This goes to the person who runs this Rewind, with your name.'}</p><button class="go">Send</button></form>`:'<p style="margin:14px 0">Join Friends first, so we know who it’s from.</p><button class="go" data-tab="friends">Go to Friends</button>'}</div>`;
  if(!fbD.open)fbD.showModal()}
fbD.addEventListener('close',()=>{if(fbD.contains(tb))document.body.append(tb)});
fbD.addEventListener('input',e=>{if(e.target.id==='ft')fbk.text=e.target.value});
document.addEventListener('submit',async e=>{if(e.target.id!=='ff')return;e.preventDefault();const b=e.target.querySelector('.go');if(!fbk.text.trim())return toast('Write something first.');b.disabled=true;b.textContent='Sending…';
  try{const r=await fetch('api/feedback',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+(me?me.id+'.'+me.key:slackKey())},body:JSON.stringify({kind:fbk.kind,text:fbk.text,version:VERSION})}),o=await r.json().catch(()=>({}));if(!r.ok)throw{code:o.error};
    fbk={kind:'idea',text:''};fbD.close();toast('Feedback sent. Thank you!')}
  catch(x){b.disabled=false;b.textContent='Send';toast(x.code==='enough'?'That’s the limit for today. Try again tomorrow.':'That didn’t send. Your text is still here, so try again in a minute.')}});

// ============ taps ============
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||tb.contains(b))return;const d=b.dataset,s=ui.sheet,x=s&&get(s.id),m=s&&lib.get(s.id);
  if(d.tab){if(fbD.open)fbD.close();ui.tab=d.tab;ui.friend='';ui.on=30;if(home())ui.world=d.tab==='shows'?'s':'m';ui.kind='all';ui.genre=ui.era='';ui.n=30;render();scrollTo(0,0);if(d.tab==='friends')loadFriends()}
  else if(d.world){ui.world=d.world;render()}
  else if(d.genre){ui.genre=ui.genre===d.genre?'':d.genre;if(ui.kind==='new'||ui.kind==='soon')ui.kind='all';marks();regrid();const e=$('#everything');if(ui.genre&&e.getBoundingClientRect().top>innerHeight*.55)scrollTo({top:scrollY+e.getBoundingClientRect().top-90,behavior:'smooth'})}
  else if(d.lib){ui.lib=d.lib;render()}
  else if(d.kind){ui.kind=d.kind;regrid();marks()}
  else if('more' in d){br.err=false;if(ui.kind==='soon'){soonErr=false;soon=null;upcoming();paintMore()}else growGrid()}
  else if('bot' in d)openBot();
  else if(d.say)askText(d.say);
  else if(d.stat){statKey=d.stat;drawStat();if(!lst.open)lst.showModal();lst.scrollTop=0}
  else if(d.friend!==undefined){ui.friend=d.friend;const f=fr[d.friend];if(f?.items?.length&&!f.items.some(inWorld))ui.world=ui.world==='s'?'m':'s';render();scrollTo(0,0)}
  else if(d.fsort){ui.fsort=d.fsort;render()}
  else if(d.fr)friendTap(b,d.fr);
  else if('picks' in d)showMore(b);
  else if('feedback' in d)openFeedback();
  else if(d.ost)openOst(d.ost);
  else if(d.rewatch)showWatch(get(d.rewatch));
  else if(d.okind){ui.ost=d.okind;ui.on=30;render()}
  else if(d.fbk){fbk.kind=d.fbk;b.parentElement.querySelectorAll('button').forEach(c=>c.setAttribute('aria-pressed',String(c===b)))}
  else if('pair' in d)pair();
  else if('pull' in d)pullSlack(true);
  else if('unslack' in d){ls('rw-slack','');render();toast('Slack disconnected')}
  else if('close' in d)b.closest('dialog').close();
  else if(d.open){if(ostD.open)ostD.close();openSheet(d.open,'info')}
  else if(d.rate)openSheet(d.rate,'rate');
  else if(d.want){const w=get(d.want),had=lib.get(d.want);if(had)return toast(had.s==='want'?'Already saved for later':'You’ve already seen this one');if(await put({...core(w),s:'want',at:Date.now()}))toast('Saved for later',()=>drop(w.id))}
  else if('pick' in d){const l=[...lib.values()].filter(o=>o.s==='want'&&inWorld(o));openSheet(l[Math.floor(Math.random()*l.length)].id,'info')}
  else if(d.tag){const k=b.parentElement.dataset.set,l=s.d[k],i=l.indexOf(d.tag);i<0?l.push(d.tag):l.splice(i,1);b.setAttribute('aria-pressed',String(i<0));snap()}
  else if('edit' in d)openSheet(s.id,'rate');
  else if(d.season)openSheet(s.id,'rate',null,+d.season),startSeason(+d.season),$('#sl')?.scrollIntoView({block:'nearest'});
  else if(d.by){read();s.d.by=d.by;s.d.os=0;const y=dlg.scrollTop;draw();dlg.scrollTop=y}
  else if('useavg' in d){read();s.d.whole=false;s.d.by='season';draw()}
  else if(d.sea){const n=+d.sea;if(s.d.os===n)s.d.os=0;else startSeason(n);seasonList();score();snap()}
  else if(d.unsea){delete s.d.sr[d.unsea];s.d.os=0;seasonList();score();snap()}
  else if('seas' in d)seasonList();
  else if('facts' in d)facts(x);
  else if('save' in d||'later' in d){read();const o={...core(x),s:'watched',at:m?.s==='watched'?m.at:Date.now()};const sl=SEAS(x)?seasonScores(s.d.sr):seasonScores(m?.sr),whole=!SEAS(x)||s.d.by==='show'||s.d.whole;
    if('save' in d){if(whole)o.r=s.d.r;else{if(!sl.length)return toast('Score at least one season first.');o.r=seasonAvg(s.d.sr);o.rs=true}}if(sl.length)o.sr=Object.fromEntries(sl);const sn=seaMem.get(x.id)?.l.length||m?.sn;if(x.k==='t'&&sn)o.sn=sn;for(const k of['like','bad','plot','note','d','upto'])if(s.d[k]?.trim())o[k]=s.d[k].trim();for(const k of['likeT','badT'])if(s.d[k].length)o[k]=s.d[k];if(s.d.again)o.again=true;
    if(await put(o)){dlg.close();toast('save' in d?`${x.t}: ${fmt(o.r)} out of 10${o.rs?', '+seasonNote(o).toLowerCase():''}`:`${x.t} added. Score it any time.`,()=>m?put(m):drop(o.id))}}
  else if('keep' in d){if(await put({...core(x),s:'want',at:Date.now()})){dlg.close();toast('Saved for later',()=>drop(x.id))}}
  else if('del' in d){if(await drop(x.id)){dlg.close();toast(`${x.t} removed`,()=>put(m))}}
  else if('copy' in d)navigator.clipboard.writeText(backup()).then(()=>toast('Backup copied. Paste it somewhere safe.'),()=>{$('#rest').value=backup();$('#rest').select();toast('Copy the selected text')});
  else if('backup' in d){const f=new File([backup()],`rewind-${today()}.json`,{type:'application/json'});if(navigator.canShare?.({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}}
  else if('restore' in d){const f=$('#file')?.files[0];restore(f?await f.text():$('#rest').value)}
});
const startSeason=n=>{const d=ui.sheet.d;d.os=n;if(typeof d.sr[n]!=='number')d.sr[n]=7;score();seasonList()};
const marks=()=>{document.querySelectorAll('[data-kind]').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.kind===ui.kind)));document.querySelectorAll('[data-genre]').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.genre===ui.genre)))};
const regrid=()=>{ui.n=30;if(ui.kind==='new'||ui.kind==='soon'){ui.genre=ui.era='';$('#era').value='';marks()}if(ui.kind==='soon'&&!soon){soonErr=false;upcoming()}const st=starter().filter(inWorld);gridList=filt(st.sort((a,b)=>hash(b.id+day)%997-hash(a.id+day)%997));growGrid(true)};
document.addEventListener('change',e=>{const i=e.target.id;if(i==='era'){ui.era=e.target.value;regrid()}else if(i==='sort'){ui.sort=e.target.value;render()}else if(i==='f-share'){me.off=!e.target.checked;ls('rw-me',me);share().then(ok=>toast(ok?(me.off?'Your scores are hidden from friends':'Friends can see your scores'):'Couldn’t update that yet. It will try again when you reopen Rewind.'))}});

// ============ start ============
// opening a page shouldn't put a focus ring on its close button
for(const d of document.querySelectorAll('dialog')){const show=d.showModal.bind(d);d.tabIndex=-1;d.showModal=()=>{show();d.focus({preventScroll:true})}}
const hot=window.claude?.hot,note=t=>{$('#note').hidden=!t;$('#note').textContent=t||''};
function snap(){hot?.snapshot?.(()=>({tab:ui.tab,world:ui.world,lib:ui.lib,sheet:ui.sheet}))}
let pend=null;
async function start(d){
  if(d?.tab&&ICON[d.tab])Object.assign(ui,{tab:d.tab,world:d.world==='s'?'s':'m',lib:d.lib||'rank'});pend=d?.sheet?.d?.likeT?d.sheet:null;
  document.querySelector('claude-share').hidden=!IN;$('#fb').hidden=IN;document.body.classList.toggle('in',IN);combo($('#q'),$('#qd'),x=>openSheet(x.id,'info'));
  if(!IN){store=localStore;store.load(l=>{for(const o of l)if(good(o))lib.set(o.id,tidy(o));ready=true});if(lib.size&&!d?.tab)ui.tab='library';render();if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});pullSlack();share();loadFriends();return}
  render();const slow=setTimeout(()=>{if(!ready)note('Your saved list can’t be reached yet. You can still browse.')},10000);
  try{store=await cloudStore()}catch{store=null}
  if(!store){clearTimeout(slow);ready=true;note('Saving isn’t available in this view, so changes last until you close it.');return render()}
  store.load((l,cached)=>{lib=new Map(l.filter(good).map(o=>[o.id,tidy(o)]));if(!cached){clearTimeout(slow);if(!ready){ready=true;note('Preview only. Claude blocks covers here; they show once the app is online.');render()}}refresh();if(pend&&get(pend.id)){const p=pend;pend=null;openSheet(p.id,p.mode,p.d)}},()=>{clearTimeout(slow);ready=false;note('Your saved list stopped loading. Close this and open it again.')})}
hot?.ready?hot.ready(start):start(hot?.data);
}
