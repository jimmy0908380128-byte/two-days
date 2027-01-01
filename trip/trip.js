
window.ARTS={"0":["0,0","0,0.42","0,0.3","0,0.2","0,0.11","0,0.05","0,0","0.22,-0.04"],"1":["0,0","0,0.42","0,0.3","0,0.2","0,0.1","0,0","0,-0.09","0,0.001","0,-0.14"],"2":["0,0","0,0.3","0,0.1","0,0","0,-0.07","0.4,0.12","0,-0.15"],"3":["0,0","0,0.3","0,0.17","0,0.07","0,0.16","0,0","0,-0.14"],"c":["0,0","0,0.34","-0.18,0.3","0,0.1","0,0","0.12,0","-0.03,-0.1"]};
{
const $=q=>document.querySelector(q),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// 行程內容（時間、店家、地點）不寫在程式裡，從你們的雲端資料讀，欄位依序是：
// 時間, 名稱, 營業, 提醒, 地圖搜尋字, Google place id, 是否為移動
const A=parent.APP,TK='td-trip:'+A.code;
let TRIP=null;try{TRIP=JSON.parse(localStorage.getItem(TK+':plan'))}catch{}
A.cloud().then(c=>c.watchDoc('trips/yilan',d=>{if(!d?.json||d.json==JSON.stringify(TRIP))return;const first=!TRIP;localStorage.setItem(TK+':plan',d.json);if(first)location.reload()}));
if(!TRIP)document.querySelector('main').innerHTML='<p style="padding:40px 22px">正在拿行程資料。如果一直停在這裡，請先到「小窩」的設定匯入搬家檔。</p>';
else{
const{DAYS,TODO,PACK}=TRIP;

/* 儲存：每一項一個 key。手機本機一定會存；在 Claude 裡打開時另外同步到雲端。 */
const KEY=TK;const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},wr=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
const code=A.code,me=A.me=='j'?0:1,FB=null;let stat='';
let S={},db=null,view='home',day=0,open=null;const dirty=new Set(rd(KEY+'-dirty',[])),timers={};
try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const keep=()=>wr(KEY+'-dirty',[...dirty]);
const push=k=>{if(!db)return;clearTimeout(timers[k]);timers[k]=setTimeout(async()=>{const v=S[k]??null;try{await db.doc('items/'+k).set({v});if((S[k]??null)===v){dirty.delete(k);keep()}}catch(e){stat='err'}},500)};
const put=(k,v)=>{if(v==null||v===''||v===false)delete S[k];else S[k]=v;local();dirty.add(k);keep();push(k)};
const list=p=>Object.keys(S).filter(k=>k.startsWith(p)).sort().map(k=>({k,...S[k]}));

const m=t=>+t.slice(0,2)*60+ +t.slice(3),hm=x=>String(Math.floor(x/60)%24).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
const at=(i,min)=>Date.parse(DAYS[i].iso+'T00:00:00+08:00')+min*6e4;
const id=(i,j)=>i+'-'+j,late=i=>S['late_'+i]||0,done=(i,j)=>!!S['done_'+id(i,j)];
const eff=(i,j)=>m(DAYS[i].s[j][0])+(done(i,j)?0:late(i));
const today=()=>DAYS.findIndex((x,i)=>Date.now()>=at(i,0)&&Date.now()<at(i,1440));
const map=s=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s[4])+(s[5]?'&query_place_id='+s[5]:'');
const cur=()=>{const i=today();if(i<0)return null;const j=DAYS[i].s.findIndex((_,j)=>!done(i,j));return j<0?{i,j:-1}:{i,j}};
// 會動的圖層直接放進頁面（Safari 的 <use> 裡動畫不可靠），其他用 <use>
const raw=k=>document.getElementById(k).innerHTML,lay=(n,i,l)=>{const y=document.getElementById(`a${n}_${i}`);return y.innerHTML.includes('class="')?`<svg data-l="${l}" viewBox="${y.getAttribute('viewBox')}" preserveAspectRatio="${y.getAttribute('preserveAspectRatio')}">${y.innerHTML}</svg>`:`<svg data-l="${l}"><use href="#a${n}_${i}"/></svg>`};
const art=n=>`<div class="art" data-art="${n}" aria-hidden="true">${ARTS[n].map((l,i)=>`${lay(n,i,l)}${n=='c'&&!i?'<i class="dusk"></i>':''}`).join('')}</div>`;
/* 視差：每層依遠近移動不同距離。封面和每日大圖跟著頁面捲動；首頁四張小圖看它離畫面中央多遠。 */
const still=matchMedia('(prefers-reduced-motion:reduce)');let tick=0;
const para=()=>{tick=0;if(still.matches)return;const y=Math.max(0,scrollY),mid=innerHeight/2;
  for(const [a,r] of [...document.querySelectorAll('.art')].map(a=>[a,a.getBoundingClientRect()])){const off=r.bottom<-40||r.top>innerHeight+40;a.classList.toggle('off',off);if(off)continue;
    const s=a.closest('.dcard')?(mid-(r.top+r.bottom)/2)*.3:a.closest('.pg')?a.closest('.pg').scrollTop*1.2:a.dataset.art=='c'?y:y*1.4;
    for(const g of a.querySelectorAll('svg')){const [x,v]=g.dataset.l.split(',');if(+x||+v)g.style.transform=`translate3d(${(x*s).toFixed(1)}px,${(v*s).toFixed(1)}px,0)`}
    if(a.dataset.art=='c'){a.children[1].style.opacity=Math.min(.85,s/200);const h=a.parentNode;h.children[1].style.transform=h.children[2].style.transform=`translate3d(0,${(s*.35).toFixed(1)}px,0)`}}};
const slide=()=>{if(still.matches)return;document.querySelectorAll('.dh .art svg').forEach(g=>{const [x,v]=g.dataset.l.split(',').map(Number);if(!x&&!v)return;const d=x?46:v<0?34:Math.max(4,20-v*40),t=g.style.transform||'translate3d(0,0,0)';g.animate([{transform:`translateX(${d}px) ${t}`},{transform:t}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'})})};
const ask=()=>{tick||=requestAnimationFrame(para)};addEventListener('scroll',ask,{passive:true,capture:true});addEventListener('resize',ask);

function home(){
  const c=cur(),t0=at(0,560),n=Date.now();let h;
  const left=TODO.filter(x=>!S['chk_'+x[0]]).length;
  if(n<at(0,0)){const d=Math.ceil((at(0,0)-n)/864e5);
    h=`<p class="k">離出發</p><p class="big">還有 ${d} 天</p><div class="row"><button class="btn" data-go="list">${left?`還有 ${left} 件事要先辦`:'都辦好了，看清單'}</button></div>`}
  else if(!c)h='<p class="k">'+DAYS[0].d+' 到 '+DAYS.at(-1).d+'</p><p class="big">這趟玩完了</p><div class="row"><button class="btn" data-go="cost">看花費</button></div>';
  else if(c.j<0)h='<p class="k">今天</p><p class="big">都走完了，早點休息</p>';
  else{const s=DAYS[c.i].s[c.j],e=eff(c.i,c.j),g=Math.round((at(c.i,e)-n)/6e4);
    h=`<p class="k">${g>0?`下一站，${g>=60?Math.floor(g/60)+' 小時 '+(g%60)+' 分':g+' 分鐘'}後`:'現在'}　${hm(e)}</p><p class="big">${s[1]}</p><p>${s[3]||''}</p><div class="row">${s[4]?`<a class="btn" href="${map(s)}" target="_blank" rel="noopener">導航</a>`:''}<button class="btn o" data-done="${id(c.i,c.j)}">完成了</button></div>`}
  return `<header class="hero">${art('c')}<h1>宜蘭四天</h1><p>${DAYS[0].iso.slice(0,4)} 年 ${DAYS[0].d}（${DAYS[0].w.slice(-1)}）到 ${DAYS.at(-1).d}（${DAYS.at(-1).w.slice(-1)}）</p></header><section class="now">${h}</section><section class="days">`+DAYS.map((x,i)=>{const k=x.s.filter((_,j)=>done(i,j)).length;return `<button class="dcard" style="--c:${x.c}" data-day="${i}">${art(i)}<span><b>${x.d}</b><em>${x.a}</em></span><i>${k?`完成 ${k}／${x.s.length}`:x.s.length+' 站'}</i></button>`}).join('')+'</section>'+(FB?`<section class="sync"><p><b>${code?'兩支手機同步中':'兩支手機一起用'}</b>${code?(stat=='err'?'暫時連不上，有網路時會自動補上':'打勾、手帳、照片、花費都會同步'):'配對後，手帳、照片和花費會同步'}</p><button class="btn o" data-go="pair">${code?'配對設定':'開始配對'}</button></section>`:'')}

function plan(){
  const x=DAYS[day],c=cur(),L=late(day);
  return `<div class="tabs" role="tablist">${DAYS.map((y,i)=>`<button role="tab" aria-selected="${i==day}" style="--c:${y.c}" data-day="${i}">${y.d}<small>${y.w}</small></button>`).join('')}</div>
  <header class="dh">${art(day)}<div><h2>${x.d}</h2><p>${x.a}</p></div></header>
  <div class="late"><span>${L?`後面的行程已順延 ${L} 分鐘`:'晚了嗎？把後面的時間往後推'}</span>${L?'<button data-late="0">還原</button>':''}<button data-late="15">晚 15 分</button></div>
  <section class="pad" style="padding-top:12px">`+x.s.map((s,j)=>{const k=id(day,j),e=eff(day,j),D=done(day,j),note=S['note_'+k]||'',isC=c&&c.i==day&&c.j==j;let w='';
    if(s[2]&&!D){const cl=m(s[2].slice(6));if(e>=cl)w=`${hm(e)} 到的話已經打烊了`;else if(L&&cl-e<=40)w=`到的時候離打烊只剩 ${cl-e} 分鐘`}
    return `<article class="st ${s[6]?'mv':''} ${D?'dn':''} ${isC?'cur':''}"><time>${hm(e)}${e!=m(s[0])?`<s>${s[0]}</s>`:''}</time><button class="dot" aria-pressed="${D}" aria-label="${D?'取消完成':'標記完成'}：${s[1]}" data-done="${k}"></button><div class="bd"><h3>${s[1]}${isC?'<span class="tag">下一個</span>':''}</h3><p>${s[2]?`<b>${s[2].replace(/^0/,'').replace('-','–').replace('–0','–')}</b>`:''}${s[3]||''}</p>${w?`<p class="warn">${w}</p>`:''}${note&&open!=k?`<p style="white-space:pre-wrap;color:var(--ink);margin-top:6px">${esc(note)}</p>`:''}${open==k?`<textarea id="note_${k}" rows="3" maxlength="800" aria-label="${s[1]}的備註" placeholder="寫點什麼">${esc(note)}</textarea>`:''}${s[6]&&!note&&open!=k?'':'<div class="act">'+(s[4]?`<a href="${map(s)}" target="_blank" rel="noopener">導航</a>`:'')+(ALL[k]?`<button data-page="${k}">手帳${phs(k).length?`・${phs(k).length} 張`:''}</button></div>`:`<button data-note="${k}">${open==k?'寫好了':note?'改備註':'寫備註'}</button></div>`)}</div></article>`}).join('')+'</section>'}

const ck=(k,t,on,del)=>`<div class="ck"><label><input type="checkbox" id="c_${k}" data-chk="${k}" ${on?'checked':''}><span>${esc(t)}</span></label>${del?`<button class="x" data-del="${k}" aria-label="刪除 ${esc(t)}">×</button>`:''}</div>`;
function lists(){const ex=list('extra_'),all=[...TODO,...PACK].map(x=>!!S['chk_'+x[0]]).concat(ex.map(x=>x.on));
  return `<header class="sh" style="--c:#23505f"><h2>出發前清單</h2><p>完成 ${all.filter(Boolean).length}／${all.length}</p></header><section class="pad lst" style="--c:#23505f"><h3>要先辦的事</h3>${TODO.map(x=>ck('chk_'+x[0],x[1],S['chk_'+x[0]])).join('')}<h3>要帶的東西</h3>${PACK.map(x=>ck('chk_'+x[0],x[1],S['chk_'+x[0]])).join('')}${ex.map(x=>ck(x.k,x.t,x.on,1)).join('')}<form id="fx"><input id="xt" maxlength="60" placeholder="還要帶什麼" aria-label="新增項目"><button class="btn">加入</button></form></section>`}

/* ===== 地圖手帳 ===== */
// 站 id: [貼圖, x, y, 短名]；座標依實際方位擺放，擠在一起的有稍微挪開
const SPOT={'2-4':['wave',282,56,'外澳觀景台'],'2-3':['castle',214,54,'伯朗二館'],'2-5':['ice',250,112,'阿宗芋冰城'],'3-6':['foot',188,146,'礁溪泡腳'],'2-6':['sausage',246,192,'玉田香腸'],'0-2':['duck',122,222,'望龍埤'],'3-4':['jelly',66,346,'豐盛愛玉'],'3-3':['fall',34,424,'九寮溪'],'1-2':['onion',98,440,'羅家蔥捲餅'],'1-1':['egg',68,512,'清水地熱'],'1-5':['tree',166,362,'羅東運動公園'],'1-3':['kueh',166,428,'廣興做粿'],'1-6':['redbean',240,398,'紅豆湯圓'],'1-4':['plum',182,496,'梅花湖']};
const CITY={'2-1':['picnic',62,82,'堤防野餐'],'0-6':['soup',164,62,'蒜味肉羹'],'0-4':['drink',258,70,'北門綠豆沙'],'0-3':['noodle',200,152,'汕頭餛飩麵'],'3-1':['bowl2',72,186,'湯城麵食'],'0-5':['bed',282,150,'住宿'],'0-1':['bun',290,244,'正常小籠包'],'1-7':['hotpot',206,234,'富美火鍋']};
const ALL={...SPOT,...CITY},CXY=[196,276],STK=['heart','star','sun','rain','turtle','train','duck','ice'];
let mday=-1,mv='map',page=null,big=null;
const ic=(n,z=48)=>`<svg viewBox="0 0 48 48" width="${z}" height="${z}" aria-hidden="true">${raw('i_'+n)}</svg>`;
const st=k=>{const [i,j]=k.split('-').map(Number);return {i,j,s:DAYS[i].s[j],c:DAYS[i].c}};
const phs=k=>list('photo_'+k+'_');
/* 照片：原圖縮小後存在手機裡（IndexedDB）；配對後再傳一份給另一支手機 */
let idb;const IDB=()=>idb??=new Promise((ok,no)=>{const r=indexedDB.open('td-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>{idb=null;no(r.error)}});
const idbDo=async(m,f)=>{const d=await IDB();return new Promise((ok,no)=>{const t=d.transaction('p',m),q=f(t.objectStore('p'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
const mem=new Map(),upq=new Set(rd(KEY+'-up',[]));let blobs=null,flushing=false;
const keepUp=()=>wr(KEY+'-up',[...upq]);
async function flush(){if(!blobs||flushing)return;flushing=true;for(const k of [...upq]){try{const d=await idbDo('readonly',s=>s.get(k));if(d&&S[k])await blobs.up(k,d);upq.delete(k);keepUp()}catch{break}}flushing=false}
async function photo(k){if(mem.has(k))return mem.get(k);let d=null;try{d=await idbDo('readonly',s=>s.get(k))}catch{}
  if(!d&&blobs){try{d=await blobs.get(k)}catch{}if(d?.startsWith('data:'))idbDo('readwrite',s=>s.put(d,k)).catch(()=>{})}
  if(d)mem.set(k,d);return d}
const SAFE=/^(data:image\/jpeg;base64,|\/_blob\/)/;
function hydrate(){document.querySelectorAll('img[data-p]:not([src])').forEach(async g=>{const d=await photo(g.dataset.p);if(d&&SAFE.test(d))g.src=d;else g.closest('.pol')?.classList.add('wait')})}
async function shrink(file){const u=URL.createObjectURL(file);try{const im=new Image();im.src=u;await im.decode();let m=1280,q=.8,d;for(let n=0;n<6;n++){const z=Math.min(1,m/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*z));c.height=Math.max(1,Math.round(im.naturalHeight*z));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q);if(d.length<680000)break;m*=.8;q=Math.max(.6,q-.06)}return d}finally{URL.revokeObjectURL(u)}}
async function addPhotos(k,files){let ok=0,bad=0;toast('正在貼照片…');for(const f of files){try{const d=await shrink(f),p='photo_'+k+'_'+Date.now()+Math.random().toString(36).slice(2,5);await idbDo('readwrite',s=>s.put(d,p));mem.set(p,d);upq.add(p);keepUp();put(p,{c:'',by:me,d:Date.now()});ok++}catch{bad++}}
  draw();sheet();toast(bad?`貼好 ${ok} 張，${bad} 張打不開或存不下`:`貼好 ${ok} 張照片`);flush()}
const pin=(k,H,off)=>{const [n,x,y,t]=ALL[k],{i,j,c}=st(k),p=phs(k),D=done(i,j);return `<button class="pin ${D?'got':''} ${off?'off':''}" style="left:${x/3.6}%;top:${y/H*100}%;--c:${c}" data-page="${k}" aria-label="打開 ${DAYS[i].s[j][1]} 的手帳${p.length?`，${p.length} 張照片`:''}">${p.length?`<span class="ph pol"><img data-p="${p[0].k}" alt=""></span>`:`<span class="stk">${ic(n,42)}</span>`}<b>${t}</b></button>`};
const route=()=>{if(mday<0)return'';const L=[];DAYS[mday].s.forEach((_,j)=>{const k=mday+'-'+j,q=SPOT[k]?SPOT[k].slice(1,3):CITY[k]?CXY:null;if(q&&(!L.length||L.at(-1)[0]!=q[0]||L.at(-1)[1]!=q[1]))L.push(q)});
  if(L.length<2)return'';let d=`M${L[0]}`;for(let n=1;n<L.length;n++){const [a,b]=L[n-1],[x,y]=L[n],s=n%2?1:-1;d+=`Q${(a+x)/2+(b-y)*.16*s},${(b+y)/2+(x-a)*.16*s} ${x},${y}`}
  return `<svg class="route" viewBox="0 0 360 580" aria-hidden="true"><path d="${d}" stroke="#fff" stroke-width="7" opacity=".85"/><path class="dash" d="${d}" stroke="${DAYS[mday].c}" stroke-width="3.4" stroke-dasharray="1 9"/></svg>`};
function mapv(){const tot=list('photo_').length,keys=Object.keys(ALL),off=k=>mday>=0&&k[0]!=mday,cn=Object.keys(CITY).filter(k=>!off(k)).length;
  const chips=`<div class="chips">${['全部',...DAYS.map(d=>d.d)].map((t,n)=>`<button aria-pressed="${mday==n-1}" data-mday="${n-1}" style="--c:${n?DAYS[n-1].c:'#23505f'}">${t}</button>`).join('')}</div>`;
  const head=`<header class="mh"><h2>宜蘭手帳</h2><p>走過 ${keys.filter(k=>S['done_'+k]).length}／${keys.length} 個地方，貼了 ${tot} 張照片</p><div class="who" style="--c:#C44A32"><button data-mv="map" aria-pressed="${mv=='map'}">地圖</button><button data-mv="book" aria-pressed="${mv=='book'}">一頁一頁看</button></div></header>${chips}`;
  if(mv=='book')return head+`<section class="book">${DAYS.map((d,i)=>mday>=0&&mday!=i?'':d.s.map((_,j)=>i+'-'+j).filter(k=>ALL[k]).map(k=>leaf(k,1)).join('')).join('')}</section>`;
  return head+`<div class="map" style="aspect-ratio:360/580"><svg viewBox="0 0 360 580" aria-hidden="true">${raw('m_main')}</svg>${route()}<i class="cloud c1"></i><i class="cloud c2"></i>${Object.keys(SPOT).map(k=>pin(k,580,off(k))).join('')}<button class="pin city ${cn?'':'off'}" style="left:${CXY[0]/3.6}%;top:${CXY[1]/5.8}%;--c:#23505f" data-city="1" aria-label="看宜蘭市放大圖"><span class="stk">${ic('city',50)}</span><b>宜蘭市 ${cn} 站</b></button></div>
  <h3 class="cty" id="city">宜蘭市放大圖</h3><div class="map" style="aspect-ratio:360/310"><svg viewBox="0 0 360 310" aria-hidden="true">${raw('m_city')}</svg>${Object.keys(CITY).map(k=>pin(k,310,off(k))).join('')}</div><p class="tiny">手繪示意圖，距離不照比例；要找路請按各站的「導航」。</p>`}
const rot=k=>{let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))%997;return h%7-3};
/* 手帳的一頁 */
function leaf(k,mini){const [n]=ALL[k],{i,j,s,c}=st(k),p=phs(k),note=S['note_'+k]||'',sk=S['stk_'+k]||[],D=done(i,j);
  if(mini&&!p.length&&!note&&!sk.length&&!D)return `<button class="todo" data-page="${k}" style="--c:${c}">${ic(n,38)}<span>${s[1]}<small>${DAYS[i].d}　還沒寫</small></span></button>`;
  return `<article class="leaf" style="--c:${c}"><i class="tape"></i><header>${ic(n,58)}<div><p>${DAYS[i].d} ${DAYS[i].w}　${hm(eff(i,j))}</p><h3>${s[1]}</h3></div>${D?'<span class="stamp">到此<br>一遊</span>':''}</header>
  ${p.length?`<div class="pols n${Math.min(p.length,3)}">${p.map(x=>`<button class="pol" data-big="${x.k}" style="transform:rotate(${rot(x.k)}deg)" aria-label="放大照片${x.c?'：'+esc(x.c):''}"><img data-p="${x.k}" alt=""><span>${esc(x.c)||'&nbsp;'}</span></button>`).join('')}</div>`:mini?'':`<label class="empty" for="pf">${ic('heart',44)}<span>這頁還是空的，貼一張照片吧</span></label>`}
  ${mini?(note?`<p class="hand">${esc(note)}</p>`:''):`<textarea class="hand" id="note_${k}" rows="4" maxlength="800" aria-label="手帳文字" placeholder="今天吃了什麼、發生什麼好笑的事…">${esc(note)}</textarea>`}
  ${sk.length?`<div class="stks">${sk.filter(x=>STK.includes(x)).map((x,n)=>`<span style="transform:rotate(${[-9,7,-4,11,-7,5,9,-6][n%8]}deg)">${ic(x,46)}</span>`).join('')}</div>`:''}
  ${mini?`<div class="act"><button data-page="${k}">打開這頁</button></div>`:''}</article>`}
function sheet(){const o=$('#sheet');document.documentElement.classList.toggle('lock',!!(page||big));
  if(big&&S[big]){o.hidden=false;o.className='dark';o.innerHTML=`<div class="bigp"><div class="pol"><img data-p="${big}" alt=""><input id="cap" maxlength="40" value="${esc(S[big].c)}" placeholder="幫這張照片寫一句話" aria-label="照片說明"></div><div class="act"><button data-bigx="1">寫好了</button><button data-pdel="${big}">刪掉照片</button></div></div>`;hydrate();return}
  big=null;if(!page){o.hidden=true;o.innerHTML='';return}
  const {i,j,s,c}=st(page),sk=S['stk_'+page]||[];o.hidden=false;o.className='';o.style.setProperty('--c',c);const y=o.firstElementChild?.scrollTop||0;
  o.innerHTML=`<div class="pg" role="dialog" aria-modal="true" aria-label="${s[1]} 的手帳"><div class="top">${art(i)}<svg class="edge" viewBox="0 0 390 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0,14Q16,2 32,12T64,12T96,12T128,12T160,12T192,12T224,12T256,12T288,12T320,12T352,12T390,12V27H0Z"/></svg><div class="bar"><button data-px="1">關上</button><button data-done="${page}">${done(i,j)?'取消到此一遊':'蓋章：到此一遊'}</button></div></div>${leaf(page)}<input type="file" id="pf" accept="image/*" multiple class="vh"><div class="act big"><label class="btn" for="pf">貼照片</label>${s[4]?`<a href="${map(s)}" target="_blank" rel="noopener">導航</a>`:''}</div><h4>貼紙</h4><div class="pick">${STK.map(x=>`<button data-stk="${x}" aria-pressed="${sk.includes(x)}" aria-label="貼紙">${ic(x,40)}</button>`).join('')}</div></div>`;o.firstElementChild.scrollTop=y;para();hydrate()}

const V={home,map:mapv,plan,list:lists};
function draw(top){$('main').innerHTML=V[view]();$('main').style.setProperty('--c',view=='plan'?DAYS[day].c:'#1F6F78');document.querySelectorAll('nav button').forEach(b=>b.dataset.go==view?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(top)scrollTo(0,0);para();hydrate();if(top&&view=='plan')slide()}
let tt;function toast(t,undo){const o=$('#toast');o.hidden=false;o.innerHTML=`<span></span>${undo?'<button>復原</button>':''}`;o.firstChild.textContent=t;if(undo)o.lastChild.onclick=()=>{undo();o.hidden=true;draw()};else o.style.paddingRight='';clearTimeout(tt);tt=setTimeout(()=>o.hidden=true,5000)}
addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.page){page=d.page;sheet();$('#sheet .bar button')?.focus({preventScroll:true})}
  else if(d.px){const k=page;page=null;sheet();draw();document.querySelector(`[data-page="${k}"]`)?.focus({preventScroll:true})}
  else if(d.big){big=d.big;sheet()}
  else if(d.bigx){big=null;sheet();if(!page)draw()}
  else if(d.pdel){const k=d.pdel,v=S[k];put(k,null);big=null;sheet();draw();const T=setTimeout(()=>{blobs?.del?.(k,v)?.catch?.(()=>{});idbDo('readwrite',s=>s.delete(k)).catch(()=>{});mem.delete(k);upq.delete(k);keepUp()},6000);toast('照片刪掉了',()=>{clearTimeout(T);put(k,v);sheet()})}
  else if(d.stk){const a=S['stk_'+page]||[];put('stk_'+page,a.includes(d.stk)?a.filter(x=>x!=d.stk):[...a,d.stk]);if(!S['stk_'+page]?.length)put('stk_'+page,null);sheet()}
  else if(d.mday){mday=+d.mday;draw()}
  else if(d.mv){mv=d.mv;draw()}
  else if(d.city)$('#city').scrollIntoView({behavior:still.matches?'auto':'smooth',block:'start'})
  else if(d.go=='cost')A.openTrip('yilan');
  else if(d.go){view=d.go;if(view=='plan'&&today()>=0)day=today();draw(1)}
  else if(d.day){day=+d.day;view='plan';open=null;draw(1)}
  else if(d.done){const k='done_'+d.done,v=!S[k];put(k,v);draw();if(page){sheet();if(v)$('#sheet .stamp')?.classList.add('new')}if(view=='home'&&v)toast('完成一站',()=>put(k,false))}
  else if(d.late!=null){put('late_'+day,+d.late?late(day)+15:null);draw()}
  else if(d.note){open=open==d.note?null:d.note;draw();if(open)$('textarea')?.focus()}
  else if(d.del){const v=S[d.del];put(d.del,null);draw();toast('已刪除',()=>put(d.del,v))}});
addEventListener('keydown',e=>{if(e.key!='Escape')return;if(big){big=null;sheet()}else if(page){page=null;sheet();draw()}});
addEventListener('change',e=>{if(e.target.id=='pf'){const f=[...e.target.files];if(f.length)addPhotos(page,f);return}const k=e.target.dataset?.chk;if(!k)return;put(k,k.startsWith('extra_')?{...S[k],on:e.target.checked}:e.target.checked);draw()});
addEventListener('input',e=>{if(e.target.matches('textarea'))put(e.target.id,e.target.value);if(e.target.id=='cap'&&S[big])put(big,{...S[big],c:e.target.value})});
addEventListener('submit',e=>{e.preventDefault();const f=e.target.id;
  if(f=='fx'){const t=$('#xt').value.trim();if(!t)return;put('extra_'+Date.now()+Math.random().toString(36).slice(2,5),{t,on:false});draw();$('#xt').focus()}
});
draw();
const typing=()=>/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')&&document.activeElement.type!='checkbox';
setInterval(()=>{flush();if(!typing()&&view=='home')draw()},30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!typing())draw()});
const attach=x=>{db=x;[...dirty].forEach(push);
  return db.collection('items').onSnapshot(q=>{let ch=stat?1:0;stat='';q.docs.forEach(s=>{const k=s.id,v=s.data()?.v??null;if(dirty.has(k)||JSON.stringify(S[k]??null)==JSON.stringify(v))return;v==null?delete S[k]:S[k]=v;ch=1});if(ch){local();if(!typing()){draw();if(page||big)sheet()}}flush()},()=>{stat='err';if(!typing())draw()})};
A.db('trip').then(async x=>{const c=await A.cloud();blobs={del:k=>c.del('trippics/'+k),up:(k,d)=>c.set('trippics/'+k,{d}),get:async k=>(await c.get('trippics/'+k))?.d};attach(x);flush()}).catch(()=>{stat='err'});
}
}
