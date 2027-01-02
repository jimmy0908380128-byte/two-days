// 豬狗不如：首頁、帳本、行程、旅遊、小窩。吃什麼、我家那隻、宜蘭在各自的資料夾，資料都走 cloud.js。
import { connect, asDb } from './cloud.js';
import { expand, hits, addDays, span } from './repeat.js';
import { QS } from './questions.js';
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const P={j:'我',n:'對方',b:'一起'},S={j:'我',n:'你',b:'倆'};
const short=n=>/^[\x00-\x7f]/.test(n)?n[0].toUpperCase():n.at(-1);
const setNames=n=>{for(const[k,f]of[['j','a'],['n','b']]){const t=String(n?.[f]||'').replace(/[<>&"'`]/g,'').trim();if(t){P[k]=t;S[k]=short(t)}}};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c)};
const off=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)},today=()=>off(0);
const diff=s=>Math.round((D(s)-D(today()))/864e5),md=s=>{const d=D(s);return d.getMonth()+1+'/'+d.getDate()};
const W='日一二三四五六',$$=n=>'$'+Math.round(n).toLocaleString('en-US');
const T=[['1','8:00'],['2','9:00'],['3','10:10'],['4','11:10'],['n','12:20'],['5','13:20'],['6','14:20'],['7','15:30'],['8','16:30'],['9','17:30'],['a','18:30'],['b','19:30'],['c','20:30']];
const IC=['薪水','家教','零用錢','獎金','投資','其他'];
const C=['吃喝','交通','購物','玩樂','生活','其他'];
const SP={half:'平分',other:'幫對方付',treat:'請客',own:'自己的'};
const WC=['去哪裡','吃什麼','看什麼','做什麼'];
const NS=[['note','便利貼'],['todo','新的待辦'],['ev','新的行程和考試'],['ex','分帳和存錢'],['post','分享和照片'],['wish','願望清單'],['ask','每日一問'],['pet','我家那隻撒嬌和紙條'],['due','到期和行程提醒']];
const EMB={eat:'今天吃什麼',pet:'我家那隻',trip:'宜蘭四天'};
// 題庫在 questions.js，一天一題不重複；1/3 以前的題目已經存在紀錄裡
const ask1=d=>{const n=Math.round((D(d)-D('2027-01-03'))/864e5);return n<0?'最近有什麼事需要對方幫忙？':QS[n%QS.length]};
/* ---------- 資料與同步 ----------
   s 是畫面用的資料。save() 會把和上次不一樣的欄位送上雲端；雲端有變化時再放回 s。 */
const KS=['ex','in','ev','tt','no','to','po','sg','dp','wi','xm','qa','nb'],LS={get(k){try{return JSON.parse(localStorage.getItem('td:'+k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem('td:'+k):localStorage.setItem('td:'+k,JSON.stringify(v))}catch{}}};
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const blank=()=>({...Object.fromEntries(KS.map(k=>[k,[]])),app:{xo:1},pj:{},pn:{}});
let code=LS.get('code'),s={...blank(),...(code&&LS.get('data:'+code)||{}),me:LS.get('me')};
let v={tab:'home',m:'split',c:'all',pl:'cal',tr:0,an:'month',ad:today(),as:'own',wc:'全部',day:today(),mon:today().slice(0,7),em:''};
let cloud=null,cloudP=null,tp=[];const base={};
const recs=()=>{const o={};for(const k of KS)for(const x of s[k])o[`d_${k}/${x.id}`]=x;o['d_app/main']=s.app;o['d_me/j']=s.pj;o['d_me/n']=s.pn;return o};
const cache=()=>{const{me,...d}=s;LS.set('data:'+code,{...d,po:d.po.map(({th,...p})=>p)})}; // 縮圖不重複存，照片多了才放得下
const save=()=>{const o=recs();for(const p in o){const t=JSON.stringify(o[p]);if(base[p]==t)continue;const old=base[p]?JSON.parse(base[p]):{},d={};for(const f in o[p])if(JSON.stringify(old[f])!=JSON.stringify(o[p][f]))d[f]=o[p][f];base[p]=t;send(c=>c.merge(p,d))}
 for(const p in base)if(!(p in o)){delete base[p];send(c=>c.del(p))}cache();return 1};
const send=f=>{join(code).then(f).catch(e=>{toast('這筆沒有同步出去：'+(e.code||e.message))})};
const same=(k,l)=>JSON.stringify(s[k])==JSON.stringify(l);
let later=0;const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')&&$('main').contains(document.activeElement);
const redraw=()=>{clearTimeout(later);later=setTimeout(()=>{if(typing())return redraw.wait=1;if(!V[v.tab])v.tab='home';draw()},60)};
document.addEventListener('focusout',()=>{if(redraw.wait){redraw.wait=0;redraw()}});
function listen(){
 for(const k of KS){let first=1;cloud.watch('d_'+k,(l,fromCache)=>{l=l.filter(x=>/^[\w-]+$/.test(x.id)).sort((a,b)=>a.id<b.id?-1:1);
   if(fromCache&&!l.length&&s[k].length)return;
   const had=new Set(s[k].map(x=>x.id)),ch=!same(k,l);s[k]=l;for(const p in base)if(p.startsWith(`d_${k}/`))delete base[p];for(const x of l)base[`d_${k}/${x.id}`]=JSON.stringify(x);
   if(ch){cache();redraw();if(k=='nb'&&!first&&l.some(n=>!had.has(n.id)&&n.to==s.me&&!n.rd))ban()}first=0},bad)}
 for(const[p,k]of[['d_app/main','app'],['d_me/j','pj'],['d_me/n','pn']])cloud.watchDoc(p,d=>{if(!d)return;base[p]=JSON.stringify(d);if(!same(k,d)){s[k]=d;cache();redraw()}},bad);
 cloud.watchDoc('',d=>{if(d?.names){setNames(d.names);LS.set('names',d.names);redraw()}},bad);
 cloud.watch('tripitems',l=>{tp=l.filter(x=>x.id.startsWith('photo_')&&x.v).map(x=>({id:x.id,w:x.v.by==0?'j':'n',t:x.v.c||'',d:ymd(new Date(x.v.d)),pc:1,src:'trippics/'+x.id}));if(/album|trip/.test(v.tab))redraw()},()=>{})}
const bad=e=>{$('main').dataset.err=e.code||'';toast(e.code=='permission-denied'?'雲端拒絕連線，請檢查配對代碼':'暫時連不上雲端，先存在這支手機')};
const join=c=>cloudP??=connect(c).then(x=>{cloud=x;return x},e=>{cloudP=null;throw e});
const ot=()=>s.me=='j'?'n':'j',dot=w=>`<span class="dot ${w}">${S[w]}</span>`;
let evc={};const ev=d=>evc[d]??=expand(s.ev,d,d).sort((a,b)=>(a.h||'')<(b.h||'')?-1:1); // 每次重畫前清掉
const RP={'':'不重複',day:'每天',week:'每週',week2:'每兩週',month:'每月',year:'每年'};
const rpText=e=>!e.rp?'':/week/.test(e.rp)?RP[e.rp]+[...String(e.wd||D(e.d).getDay())].map(x=>W[x]).join('、'):RP[e.rp];
const when=e=>e.e!=e.d?`${md(e.d)}${e.h?' '+e.h:''} – ${md(e.e)}${e.h2?' '+e.h2:''}`:`${md(e.d)}　${e.h?e.h+(e.h2?'–'+e.h2:''):'整天'}`;
const free=d=>{const r=[];let c=null;T.forEach((_,i)=>{if(s.tt.some(x=>x.d==d&&x.f<=i&&x.l>=i))c=null;else if(c)c[1]=i;else r.push(c=[i,i])});return r};
const endT=i=>{const[h,m]=T[i][1].split(':');return(+m+50>=60?+h+1:+h)+':'+String((+m+50)%60).padStart(2,'0')};
const fr=r=>T[r[0]][1]+'–'+endT(r[1]);
// 對方欠 Jimmy 為正
const owe=e=>{const x=e.s=='half'?Math.round(e.a/2):e.s=='other'?e.a:0;return e.p=='j'?x:-x};
const cost=(e,w)=>e.c=='還款'?0:e.s=='half'?(e.p==w?e.a-Math.round(e.a/2):Math.round(e.a/2)):e.s=='other'?(e.p==w?0:e.a):e.p==w?e.a:0;
// 收入算給誰：一起的各一半
const inc=(e,w)=>e.w==w?e.a:e.w!='b'?0:w=='j'?Math.round(e.a/2):e.a-Math.round(e.a/2);
const seg=(k,o)=>`<div class="seg">${o.map(([a,b])=>`<button data-a="seg" data-k="${k}" data-v="${a}" aria-pressed="${v[k]==a}">${b}</button>`).join('')}</div>`;
const head=(t,b,k)=>`<div class="x sp"><h1>${t}</h1><button class="btn" data-a="add" data-k="${k}">${b}</button></div>`;
const sub=(t,b,k)=>`<button class="back" data-a="go" data-v="nest">◀ 小窩</button>`+(b?head(t,b,k):`<h1>${t}</h1>`);
const I={pet:'M12 20C4 14 3 10 5 7c2-3 6-2 7 1 1-3 5-4 7-1 2 3 1 7-7 13z',eat:'M6 3v7a3 3 0 006 0V3M9 3v18M17 3c-3 3-3 8 0 10v8',ask:'M4 5h16v11H11l-5 4v-4H4zM9.500 9a2.500 2.500 0 113 2.400V13',wish:'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z',album:'M3 6h18v13H3zM3 16l5-5 4 4 3-3 6 5M16 9h.01',note:'M5 4h14v10l-5 6H5zM14 20v-6h5',todo:'M4 6l2 2 3-4M4 15l2 2 3-4M13 6h7M13 15h7',share:'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',bell:'M6 17V11a6 6 0 0112 0v6l2 1H4zM10 21h4'};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const isTrip=e=>e.w=='b'&&!e.rp&&e.e>e.d&&!!(e.tp||e.app||e.plan||!e.h||span(e.d,e.e)>1); // 跨夜的聚會不算旅行
const trips=()=>s.ev.filter(isTrip).sort((a,b)=>a.d<b.d?-1:1);
const on2=(x,w)=>x.w==w||x.w=='b',gap=(a,b)=>Math.round((D(a)-D(b))/864e5);
const busy=(w,d)=>{const g=s.xm.filter(x=>on2(x,w)).map(x=>gap(x.d,d)).filter(g=>g>=0&&g<=2);return g.length?(Math.min(...g)?1:2):0};
const exam=w=>s.app.xo&&s.xm.some(x=>on2(x,w)&&diff(x.d)>=0&&diff(x.d)<=7);
const unread=()=>s.nb.filter(n=>n.to==s.me&&!n.rd);
const tell=(ty,t)=>{const to=ot();if((s['p'+to].ns||{})[ty]===0)return 0;const q=exam(to)&&/post|wish|ask/.test(ty)?1:0;s.nb.push({id:nid(),to,ty,t,at:Date.now(),rd:0,q});s.nb=s.nb.slice(-60);if(!q)pushTo(to,t);return 1};
const pushUrl=()=>s.app.push||'https://two-days-push.jimmy0908380128.workers.dev';
const pushTo=(to,t)=>{const u=pushUrl();if(u)fetch(u,{method:'POST',body:JSON.stringify({room:code,to,title:'豬狗不如',body:t})}).catch(()=>{})};
const src=p=>p.src||'pics/'+p.id;
const pic=p=>p.pc?`<img data-p="${E(src(p))}" ${p.th?`src="${E(p.th)}"`:''} alt="${P[p.w]}的照片">`:'';
const full={};const load=async p=>full[p]??=(await(await join(code)).get(p).catch(()=>null))?.d;
const hydrate=(root=$('main'))=>root.querySelectorAll('img[data-p]').forEach(async g=>{if(g.closest('.alb')&&g.getAttribute('src'))return;const d=await load(g.dataset.p);if(d&&/^data:image\/jpeg/.test(d))g.src=d});
const shots=()=>[...s.po.filter(p=>p.pc),...tp];
const alb=l=>`<div class="alb">${l.map(p=>`<button data-a="big" data-i="${E(p.id)}" aria-label="${md(p.d)} ${E(p.t)}">${pic(p)}</button>`).join('')}</div>`;
const inRow=(e,amt)=>`<button class="row" data-a="ed" data-k="in" data-i="${e.id}">${dot(e.w)}<span class="g"><b>${E(e.t)}</b><span class="dim">${md(e.d)}　收入　${E(e.c)}${e.w=='b'?'　各一半':''}</span></span><span class="r" style="color:var(--inc)">+${$$(amt)}</span></button>`;
const exRow=(e,amt)=>`<button class="row" data-a="ed" data-k="ex" data-i="${e.id}">${dot(e.p)}<span class="g"><b>${E(e.t)}</b><span class="dim">${md(e.d)}　${e.c=='還款'?'還款':P[e.p]+'付　'+(e.s=='treat'?'請客':SP[e.s])}</span></span><span class="r">${$$(amt)}</span></button>`;
const evRow=e=>`<button class="row" data-a="ed" data-k="ev" data-i="${e.id}" data-o="${e.o||''}">${dot(e.w)}<span class="g"><b>${E(e.t)}</b><span class="dim">${E(when(e))}${e.rp?'　'+rpText(e):''}</span></span></button>`;
const toRow=t=>`<div class="row ${t.k?'done':''}"><button class="ck" role="checkbox" aria-checked="${!!t.k}" aria-label="完成 ${E(t.t)}" data-a="ck" data-i="${t.id}">${t.k?'✓':''}</button><button class="g" style="text-align:start" data-a="ed" data-k="to" data-i="${t.id}"><b>${E(t.t)}</b>${t.d?`<span class="dim">${md(t.d)} 前</span>`:''}</button>${dot(t.w)}</div>`;
const sort=a=>[...a].sort((x,y)=>x.d<y.d?1:x.d>y.d?-1:(x.id<y.id?1:-1));
const person=(x,c,h)=>`<g transform="translate(${x} 208)"><path d="M-25 52q-4-52 25-52t25 52z" fill="${c}"/><path d="M4 1q22 8 21 51h-14q4-34-7-51z" fill="#1f2147" opacity=".14"/><circle cy="-16" r="18" fill="#f7c9a4"/>${h}</g>`;
const scene=()=>`<svg viewBox="0 0 410 310" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="#8fd0ee"/><stop offset="1" stop-color="#ffe9b8"/></linearGradient><linearGradient id="se" x2="0" y2="1"><stop stop-color="#5db4d6"/><stop offset="1" stop-color="#2f7fb5"/></linearGradient></defs><path fill="url(#sk)" d="M0 0h410v180H0z"/><circle cx="318" cy="98" r="34" fill="#ffd447"/><path d="M20 158q24-24 50-9 26-26 56 1 22-5 30 10z" fill="#fff" opacity=".8"/><path d="M214 172q6-17 24-14 10 2 18 4 26-46 66-42 46 4 74 52z" fill="#4d8a86"/><path d="M322 120q46 4 74 52h-62q8-30-12-52z" fill="#3a6f74"/><path fill="url(#se)" d="M0 170h410v90H0z"/><path d="M292 180h60m-46 11h36m-24 11h20M40 192h44m60 14h34" stroke="#ffeebc" stroke-width="4" stroke-linecap="round" opacity=".75"/><path d="M0 246q110-28 220-16t190 0v80H0z" fill="#7dbb5c"/><path d="M0 274q130-26 250-8t160-2v46H0z" fill="#5f9f49"/>${person(196,'#2f62e0','<path d="M-19-14q-2-23 19-23t19 23q-4 16-19 16t-19-16z" fill="#2a2340"/>')}${person(243,'#ff7d61','<path d="M-20-14q-2-24 20-24t20 24q2 34-8 36h-24q-10-2-8-36z" fill="#5a3427"/>')}<path d="M60 296l5-18 4 18m254-6l5-20 5 20m44 8l4-15 4 15" stroke="#3f7c36" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
const goal=g=>{const l=sort(s.dp.filter(x=>x.g==g.id)),m=w=>l.filter(x=>x.w==w).reduce((a,x)=>a+x.a,0),t=m('j')+m('n'),L=Math.max(0,g.goal-t),n=g.d?diff(g.d):0;return `<section class="big s"><button class="x sp" style="width:100%;text-align:start" data-a="ed" data-k="sg" data-i="${g.id}"><h2>${E(g.t)}</h2><span class="dim">修改</span></button><strong>${$$(t)}</strong><div class="bar two" style="background:var(--bg);height:22px;border-radius:11px"><i class="j" style="width:${m('j')/Math.max(g.goal,t)*100}%"></i><i class="n" style="width:${m('n')/Math.max(g.goal,t)*100}%"></i></div><p style="margin:10px 0 14px">${P.j} ${$$(m('j'))}，${P.n} ${$$(m('n'))}。${L?`離 ${$$(g.goal)} 還差 ${$$(L)}${n>0?`，剩 ${n} 天，每人每天約 ${$$(Math.ceil(L/2/n))}`:''}。`:'存到了！'}</p><button class="btn" data-a="dep" data-i="${g.id}">存一筆</button><details style="margin-top:10px"><summary style="min-height:44px;display:flex;align-items:center;cursor:pointer">存錢紀錄 ${l.length} 筆</summary>${l.map(x=>`<button class="row" data-a="ed" data-k="dp" data-i="${x.id}">${dot(x.w)}<span class="g">${md(x.d)}</span><span class="r">${$$(x.a)}</span></button>`).join('')}</details></section>`};
const plan=()=>head('行程',{cal:'加行程',class:'加課',exam:'加考試'}[v.pl],{cal:'ev',class:'tt',exam:'xm'}[v.pl])+seg('pl',[['cal','行事曆'],['class','課表'],['exam','考試週']]);
const xmRow=x=>`<button class="row" data-a="ed" data-k="xm" data-i="${x.id}">${dot(x.w)}<span class="g"><b>${E(x.t)}</b><span class="dim">${md(x.d)}（${W[D(x.d).getDay()]}）　${E(x.h)}</span></span><span class="r">${diff(x.d)>0?diff(x.d)+' 天後':diff(x.d)?'考完了':'今天'}</span></button>`;
const tripCard=e=>`<button class="trip" data-a="trip" data-i="${e.id}">${scene()}<span>${E(e.t)}<small>${md(e.d)}–${md(e.e)}　${e.e<today()?'已經去過':e.d<=today()?'旅行中':'還有 '+diff(e.d)+' 天'}</small></span></button>`;
const X={
class(){
 const N=['j','n'],hr=w=>s.tt.filter(x=>x.w==w).reduce((a,x)=>a+x.l-x.f+1,0);
 const all=[1,2,3,4,5].flatMap(d=>free(d).map(r=>[d,...r])),tot=all.reduce((a,r)=>a+r[2]-r[1]+1,0),top=[...all].sort((a,b)=>b[2]-b[1]-a[2]+a[1]).slice(0,3);
 const blk=x=>`<button class="${x.w}" style="grid-area:${x.f+1}/${v.c=='all'?(x.w=='j'?1:2):1}/${x.l+2}/${v.c=='all'?(x.w=='j'?2:3):3}" data-a="ed" data-k="tt" data-i="${x.id}" aria-label="${P[x.w]} ${E(x.t)}">${E(x.t)}</button>`;
 return `<div class="pad">${plan()}${seg('c',[['all','疊在一起'],['j',P.j],['n',P.n]])}<div class="tt"><span></span>${[1,2,3,4,5].map(d=>`<span style="text-align:center">${W[d]}</span>`).join('')}<div class="hrs">${T.map(t=>`<span>${t[0]}<br>${t[1]}</span>`).join('')}</div>${[1,2,3,4,5].map(d=>`<div class="day" style="background:var(--soft);border-radius:8px">${v.c=='all'?free(d).map(r=>`<span class="b" style="grid-area:${r[0]+1}/1/${r[1]+2}/3;border-radius:7px;font-size:13px;display:grid;place-items:center">${r[1]>r[0]?'都有空':''}</span>`).join(''):''}${s.tt.filter(x=>x.d==d&&(v.c=='all'||x.w==v.c)).map(blk).join('')}</div>`).join('')}</div>
<section class="big b"><h2>課表報告</h2><p>一週有 ${tot} 節兩個人都沒課。${P.j} 上 ${hr('j')} 節，${P.n}上 ${hr('n')} 節。</p><h3 style="margin:14px 0 4px">最適合約的時段</h3>${top.map(r=>`<p>週${W[r[0]]} ${fr(r.slice(1))}，連續 ${r[2]-r[1]+1} 節</p>`).join('')||'<p>目前沒有共同空堂。</p>'}</section></div>`},
exam(){const l=[...s.xm].sort((a,b)=>a.d<b.d?-1:1),up=l.filter(x=>diff(x.d)>=0),ds=Array.from({length:14},(_,i)=>off(i)),ok=ds.slice(1).filter(d=>!busy('j',d)&&!busy('n',d)).map(d=>{const w=D(d).getDay(),f=free(w),r=w%6?f.reduce((a,c)=>!a||c[1]-c[0]>a[1]-a[0]?c:a,0):0;return w%6?r&&[d,fr(r),T[r[0]][1].padStart(5,'0')]:[d,'整天','']}).filter(Boolean).slice(0,3);
return `<div class="pad">${plan()}<div class="row"><span class="g"><b>考試週模式</b><span class="dim">考前 7 天，分享、願望和每日一問的通知會先安靜收著</span></span><button class="sw" role="switch" aria-checked="${!!s.app.xo}" aria-label="考試週模式" data-a="xo"></button></div>
<section><h2 style="margin-bottom:8px">接下來兩週</h2><div class="week"><span></span>${ds.map(d=>`<span>${D(d).getDate()}</span>`).join('')}${['j','n'].map(w=>`<span>${S[w]}</span>`+ds.map(d=>`<i class="${busy(w,d)?w:''} ${busy(w,d)==1?'pre':''}"></i>`).join('')).join('')}</div><p class="dim" style="margin-top:8px">深色是考試當天，淺色是考前兩天。</p></section>
<section><h2>考試和報告</h2>${up.map(xmRow).join('')||'<p class="dim">沒有考試，放心出去玩。</p>'}${l.length>up.length?`<p class="dim" style="margin-top:12px">已結束</p>${l.filter(x=>diff(x.d)<0).map(xmRow).join('')}`:''}</section>
<section class="big b"><h2>這幾天適合約會</h2>${ok.map(o=>`<div class="x sp" style="margin-top:8px"><span>${md(o[0])}（${W[D(o[0]).getDay()]}）${o[1]}</span><button class="btn" style="background:#1f2147;color:#fff" data-a="date" data-d="${o[0]}" data-h="${o[2]}">約這天</button></div>`).join('')||'<p>這兩週都有人要準備考試。</p>'}</section></div>`}};
// ---- 帳本的分析 ----
const sum3=(n,o)=>`<div class="s3"><div><span><i style="background:var(--inc)"></i>收入</span><b>${$$(n)}</b></div><div><span><i style="background:var(--out)"></i>支出</span><b>${$$(o)}</b></div><div><span>結餘</span><b>${n<o?'-':''}${$$(Math.abs(n-o))}</b></div></div>`;
const pad2=n=>String(n).padStart(2,'0'),mEnd=(y,m)=>`${y}-${pad2(m)}-${pad2(new Date(y,m,0).getDate())}`;
const PK={week:'週',month:'月',quarter:'季',year:'年',free:'自訂'},PB={week:'前一週',month:'前一個月',quarter:'前一季',year:'前一年'};
// 一段期間的頭尾；週是星期一到星期日
const rng=(k,d)=>{const[y,m]=d.split('-').map(Number),q=Math.floor((m-1)/3)*3+1;
 if(k=='week'){const a=addDays(d,-((D(d).getDay()+6)%7));return[a,addDays(a,6)]}
 return k=='month'?[d.slice(0,7)+'-01',mEnd(y,m)]:k=='quarter'?[`${y}-${pad2(q)}-01`,mEnd(y,q+2)]:k=='year'?[y+'-01-01',y+'-12-31']:[v.af,v.at]};
const stepP=(k,d,n)=>n>0?addDays(rng(k,d)[1],1):addDays(rng(k,d)[0],-1);
const nameP=(k,a,z)=>{const[y,m]=a.split('-').map(Number);return k=='month'?`${y} 年 ${m} 月`:k=='quarter'?`${y} 年第 ${(m+2)/3} 季`:k=='year'?y+' 年':a.slice(0,4)==z.slice(0,4)?`${y} 年 ${md(a)} – ${md(z)}`:`${a.replaceAll('-','/')} – ${z.replaceAll('-','/')}`};
// 我的：自己那份花費和收入。一起的：分帳項目的總額，不含各自的記帳
const exs=(a,z)=>s.ex.filter(e=>e.d>=a&&e.d<=z&&(v.as=='own'?cost(e,s.me):e.s!='own'&&e.c!='還款')),ins=(a,z)=>s.in.filter(e=>e.d>=a&&e.d<=z&&(v.as=='own'?inc(e,s.me):e.w=='b'));
const xa=e=>v.as=='own'?cost(e,s.me):e.a,na=e=>v.as=='own'?inc(e,s.me):e.a,tot=(l,f)=>l.reduce((a,e)=>a+f(e),0);
// 長條的刻度：短的看每天，長一點看每週、每月、每年
const bucks=(k,a,z)=>{const n=span(a,z)+1,t=k=='quarter'?'w':k=='year'?'m':n<=31?'d':n<=120?'w':n<=1100?'m':'y',o=[];
 for(let x=a;x<=z;){let e=t=='d'?x:rng(t=='w'?'week':t=='m'?'month':'year',x)[1];if(e>z)e=z;o.push({t,a:x,z:e,l:t=='d'?(k=='week'?W[D(x).getDay()]:String(+x.slice(8))):t=='w'?md(x):t=='m'?+x.slice(5,7)+'月':x.slice(0,4),
  n:t=='d'?`${md(x)}（${W[D(x).getDay()]}）`:t=='w'?`${md(x)} – ${md(e)}`:t=='m'?`${+x.slice(0,4)} 年 ${+x.slice(5,7)} 月`:x.slice(0,4)+' 年'});x=addDays(e,1)}
 return o};
const short$=n=>n>=1e4?+(n/1e4).toFixed(1)+'萬':n.toLocaleString('en-US');
const nice=n=>{if(n<=4)return 4;const p=10**Math.floor(Math.log10(n));for(const x of[1,1.2,1.6,2,3,4,5,6,8,10])if(x*p>=n)return x*p};
let bk=[];
// 收入和支出各一張、各自的刻度：一筆薪水才不會把每天的花費壓扁
const CL=40,CR=350,chart=(k,a,z)=>{const two=bk.some(b=>b.i),H=two?100:150,sl=(CR-CL)/bk.length,bw=Math.min(22,Math.max(3,sl-Math.max(2,sl*.3))),ev=Math.ceil(32/sl);let T=two?26:8,h='';
 for(const[f,c,n]of two?[['i','inc','收入'],['o','out','支出']]:[['o','out','']]){const top=nice(Math.max(...bk.map(b=>b[f]))),b0=T+H;
  h+=(n?`<text x="0" y="${T-12}" class="tt1">${n}</text>`:'')+`<rect class="hi" y="${T}" width="${sl}" height="${H}" rx="4" fill="var(--soft)" visibility="hidden"/>`+[0,.5,1].map(q=>`<path d="M${CL} ${b0-q*H}H${CR}" stroke="var(--line)"/><text x="${CL-6}" y="${b0-q*H+4}" text-anchor="end">${short$(top*q)}</text>`).join('')
  +bk.map((b,i)=>{if(!b[f])return'';const e=Math.max(2,b[f]/top*H),q=Math.min(4,bw/2,e),x=CL+sl*(i+.5)-bw/2;return`<path fill="var(--${c})" d="M${x} ${b0}V${b0-e+q}q0-${q} ${q}-${q}h${bw-2*q}q${q} 0 ${q} ${q}V${b0}z"/>`}).join('');T=b0+38}
 const y=T-38;h+=bk.map((b,i)=>i%ev==0?`<text x="${CL+sl*(i+.5)}" y="${y+17}" text-anchor="middle">${b.l}</text>`:'').join('');
 return`<p id="rd" class="dim" aria-live="polite">點長條或左右滑，看那段的金額</p><svg id="ch" viewBox="0 0 358 ${y+22}" role="img" aria-label="${nameP(k,a,z)}${two?'收入和支出':'支出'}長條圖，數字在下面的表格">${h}</svg>`};
const pickB=e=>{const g=$('ch');if(!g||!bk.length)return;const r=g.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*358,sl=(CR-CL)/bk.length,i=Math.max(0,Math.min(bk.length-1,Math.floor((x-CL)/sl))),b=bk[i];g.querySelectorAll('.hi').forEach(h=>{h.setAttribute('x',CL+sl*i);h.setAttribute('visibility','visible')});$('rd').innerHTML=`<b style="color:var(--ink)">${b.n}</b>　${bk.some(x=>x.i)?`收入 ${$$(b.i)}　`:''}支出 ${$$(b.o)}`};
for(const t of['pointerdown','pointermove'])document.addEventListener(t,e=>{if(e.target.closest?.('#ch'))pickB(e)},{passive:true});
document.addEventListener('change',e=>{if(!/^a[ft]$/.test(e.target.id)||!e.target.value)return;v[e.target.id]=e.target.value;if(v.af>v.at)[v.af,v.at]=[v.at,v.af];e.target.blur();draw()});
// 分類排行，點開看是哪幾筆
const cats=(l,f,c,row)=>{const t=tot(l,f),g={};for(const e of l)(g[e.c]??=[]).push(e);const o=Object.entries(g).map(([n,x])=>[n,x,tot(x,f)]).sort((a,b)=>b[2]-a[2]);
 return o.map(([n,x,a])=>`<details class="ct"><summary><span class="x sp"><span>${E(n)}</span><span>${$$(a)}<span class="dim">　${Math.round(a/t*100)}%</span></span></span><span class="bar"><i style="background:var(--${c});width:${a/o[0][2]*100}%"></i></span></summary>${sort(x).map(e=>row(e,f(e))).join('')}</details>`).join('')};
const ana=()=>{const k=v.an;if(k=='free'&&!v.af){v.af=today().slice(0,7)+'-01';v.at=today()}
 const[a,z]=rng(k,v.ad),x=exs(a,z),i=ins(a,z),o=tot(x,xa),n=tot(i,na),own=v.as=='own',t=today();
 bk=bucks(k,a,z).map(b=>({...b,o:tot(x.filter(e=>e.d>=b.a&&e.d<=b.z),xa),i:tot(i.filter(e=>e.d>=b.a&&e.d<=b.z),na)}));
 const days=span(a,z<t?z:a>t?a:t)+1,[pa,pz]=k=='free'?[]:rng(k,stepP(k,v.ad,-1)),po=pa?tot(exs(pa,pz),xa):0,ow=own?0:x.reduce((c,e)=>c+owe(e),0);
 // 每週、每月…的結算列表，從最早有紀錄的那段開始
 const first=[...exs('0',t),...ins('0',t)].map(e=>e.d).sort()[0],ps=[];if(k!='free'&&first)for(let d=t;rng(k,d)[1]>=first&&ps.length<200;d=stepP(k,d,-1)){const[f,g]=rng(k,d),O=tot(exs(f,g),xa),N=tot(ins(f,g),na);if(O||N||f==a)ps.push([f,g,N,O])}
 const more=v.al||12;
 return`${seg('an',Object.entries(PK))}${k=='free'?`<div class="x"><label class="g"><span class="dim">從</span><input id="af" type="date" value="${a}"></label><label class="g"><span class="dim">到</span><input id="at" type="date" value="${z}"></label></div>`:`<div class="x sp"><button data-a="ap" data-v="-1" style="width:44px" aria-label="上一段">◀</button><h2 style="text-align:center">${nameP(k,a,z)}</h2><button data-a="ap" data-v="1" style="width:44px" aria-label="下一段" ${z>=t?'disabled':''}>▶</button></div>`}
<div class="chips">${[['own','我的'],['all','一起的花費']].map(([c,l])=>`<button data-a="seg" data-k="as" data-v="${c}" aria-pressed="${v.as==c}">${l}</button>`).join('')}</div>
${k=='free'?'':`<h2>${PK[k]}結算${z>=t?'<span class="dim">　還沒結束，先算到今天</span>':''}</h2>`}${own||n?sum3(n,o):`<div class="s3" style="grid-template-columns:1fr"><div><span>一起花了</span><b>${$$(o)}</b></div></div>`}
<p class="dim">平均每天支出 ${$$(o/days)}${pa?`，${PB[k]}支出 ${$$(po)}`:''}${own?'。分帳的項目只算自己那一份。':`。${P.j}付 ${$$(tot(x.filter(e=>e.p=='j'),e=>e.a))}，${P.n}付 ${$$(tot(x.filter(e=>e.p=='n'),e=>e.a))}${ow?`，這段的帳 ${P[ow>0?'n':'j']}要給${P[ow>0?'j':'n']} ${$$(Math.abs(ow))}（不含還款）`:''}。`}</p>
${o||n?`<section><h2>每${{d:'天',w:'週',m:'月',y:'年'}[bk[0].t]}的變化</h2>${chart(k,a,z)}<details class="tb"><summary>看數字表格</summary><table><tr><th>日期</th><th>收入</th><th>支出</th></tr>${bk.filter(b=>b.i||b.o).map(b=>`<tr><td>${b.n}</td><td>${$$(b.i)}</td><td>${$$(b.o)}</td></tr>`).join('')}</table></details></section>${o?`<section><h2>錢花在哪裡</h2><p class="dim">點一類可以看是哪幾筆</p>${cats(x,xa,'out',exRow)}</section>`:''}${n?`<section><h2>收入來源</h2>${cats(i,na,'inc',inRow)}</section>`:''}`:'<p class="dim" style="padding:20px 0;text-align:center">這段期間沒有紀錄。</p>'}
${ps.length?`<section><h2>每${PK[k]}結算</h2><div class="tb"><table><tr><th>期間</th><th>收入</th><th>支出</th><th>結餘</th></tr>${ps.slice(0,more).map(([f,g,N,O])=>`<tr ${f==a?'class="on"':''}><td><button data-a="ago" data-v="${k}" data-d="${f}">${k=='week'?f.slice(2,4)+'/'+md(f)+' – '+md(g):k=='month'?f.slice(0,4)+'/'+ +f.slice(5,7):k=='quarter'?f.slice(0,4)+' 第 '+(+f.slice(5,7)+2)/3+' 季':f.slice(0,4)+' 年'}</button></td><td>${$$(N)}</td><td>${$$(O)}</td><td>${N<O?'-':''}${$$(Math.abs(N-O))}</td></tr>`).join('')}</table></div>${ps.length>more?'<button data-a="almore" style="width:100%;text-decoration:underline">看更早的</button>':''}</section>`:''}`};
const V={
home(){
 const nxm=s.xm.filter(x=>diff(x.d)>=0&&diff(x.d)<=7).sort((a,b)=>a.d<b.d?-1:1)[0],t=today(),nx=expand(s.ev.filter(e=>e.w=='b'&&(!e.rp||e.rp=='year')),off(1),off(400)).filter(e=>e.d>t),big=nx.find(isTrip)||nx[0],wd=new Date().getDay(),n=s.no.filter(x=>x.w==ot()).at(-1),b=s.ex.reduce((a,e)=>a+owe(e),0);
 const f=wd%6?free(wd):null,seen={},ev3=expand(s.ev,t,off(400)).filter(e=>e.rp?!seen[e.id]&&(seen[e.id]=1):1).slice(0,3);
 return `<div class="hero" id="hero"><div class="top"><button class="who" data-a="go" data-v="set" aria-label="設定">${dot(s.me)}${E(P[s.me])}</button><span class="x" style="gap:8px"><button class="ic" data-a="go" data-v="bell" aria-label="通知，${unread().length} 則未讀">${ico('bell')}${unread().length?`<em>${unread().length}</em>`:''}</button><button class="who" style="padding:4px 16px" data-a="miss">想你了</button></span></div>${scene()}<div class="t">${big?`<p>${E(big.t)}還有</p><p class="r"><b>${diff(big.d)}</b>天</p>`:'<p class="r" style="font-size:26px">下次要去哪？</p>'}</div></div>
<div class="pad">${s["p"+ot()].mi?.d==t?`<p class="r" style="font-size:20px">${P[ot()]}今天想你 ${s["p"+ot()].mi.c} 次</p>`:""}${start0()}${s.app.xo&&nxm?`<button class="big j" style="padding:14px 18px;text-align:start" data-a="go" data-v="exam"><span class="r" style="font-size:20px">考試週</span><span style="display:block;font-size:15px">${nxm.w=='b'?'你們':P[nxm.w]} ${diff(nxm.d)?diff(nxm.d)+' 天後':'今天'}：${E(nxm.t)}</span></button>`:''}<div class="tiles">${[['eat','b','今天吃什麼'],['ask','n','每日一問']].map(t=>`<button class="tile ${t[1]}" style="min-height:88px" data-a="${t[0]=='eat'?'emb':'go'}" data-v="${t[0]}">${ico(t[0])}${t[2]}</button>`).join('')}</div>
${n?`<button class="note ${n.w}" style="min-height:90px;rotate:0deg" data-a="go" data-v="note">${E(n.t)}<small>${P[n.w]}貼的</small></button>`:''}
<div class="x" style="align-items:stretch"><button class="big b g" style="padding:16px;text-align:start" data-a="go" data-v="class"><span style="font-size:14px">今天共同空堂</span><span class="r" style="display:block;font-size:20px;margin-top:4px">${!s.tt.length?'先填課表':!f?'週末沒課':f.length?fr(f.reduce((a,c)=>c[1]-c[0]>a[1]-a[0]?c:a)):'今天沒有'}</span></button><button class="big g" style="padding:16px;text-align:start;background:var(--soft)" data-a="go" data-v="money"><span style="font-size:14px">${b?P[b>0?'n':'j']+'要給'+P[b>0?'j':'n']:'分帳'}</span><span class="r" style="display:block;font-size:20px;margin-top:4px">${b?$$(Math.abs(b)):'已結清'}</span></button></div>
<section><h2>接下來</h2>${ev3.map(evRow).join('')||'<p class="dim">還沒有行程。</p>'}</section>
<section><h2>待辦</h2>${s.to.filter(x=>!x.k&&x.w!=ot()).slice(0,3).map(toRow).join('')||'<p class="dim">都做完了。</p>'}</section>
<button class="row" data-a="since"><span class="g"><b>${s.app.since?'在一起 '+(1-diff(s.app.since))+' 天':'設定在一起的日子'}</b><span class="dim">${s.app.since?s.app.since.replaceAll('-','/')+' 開始':'設定後這裡會顯示天數'}</span></span></button></div>`},
money(){
 const mons=(v.em||(v.em=[...s.ex,...s.in.filter(e=>inc(e,s.me))].map(e=>e.d.slice(0,7)).sort().at(-1)||today().slice(0,7)));
 let h=head('帳本',v.m=='save'?'新目標':'記一筆',v.m=='save'?'sg':'ex')+seg('m',[['split','分帳'],['own','我的記帳'],['ana','分析'],['save','一起存錢']]);
 if(v.m=='split'){const b=s.ex.reduce((a,e)=>a+owe(e),0),l=sort(s.ex.filter(e=>e.s!='own'));
 h+=`<div class="big ${b>0?'n':b<0?'j':'b'}">${b?`${P[b>0?'n':'j']}要給${P[b>0?'j':'n']}<strong>${$$(Math.abs(b))}</strong><button class="btn" style="background:#1f2147;color:#fff" data-a="settle">已經給了，結清</button>`:'<strong style="margin:0">都結清了</strong>'}</div><section><h2>一起的花費</h2>${l.map(e=>exRow(e,e.a)).join('')||'<p class="dim">還沒有分帳紀錄。</p>'}</section>`}
 else if(v.m=='ana')h+=ana();
 else if(v.m=='save')h+=s.sg.map(goal).join('')||'<p class="dim">還沒有目標。按「新目標」開始存第一筆。</p>';
 else{const[y,m]=mons.split('-'),me=s.me,l=sort([...s.ex.filter(e=>e.d.startsWith(mons)&&cost(e,me)),...s.in.filter(e=>e.d.startsWith(mons)&&inc(e,me))]),o=l.reduce((a,e)=>a+('p'in e?cost(e,me):0),0),n=l.reduce((a,e)=>a+('p'in e?0:inc(e,me)),0);
 h+=`<div class="x sp"><button data-a="em" data-v="-1" style="width:44px" aria-label="上個月">◀</button><h2>${y} 年 ${+m} 月</h2><button data-a="em" data-v="1" style="width:44px" aria-label="下個月">▶</button></div>${sum3(n,o)}<button class="btn" data-a="ago" data-v="month" data-d="${mons}-01">看這個月的分析</button><section><h2>明細</h2><p class="dim">分帳的項目只算自己那一份。</p>${l.map(e=>'p'in e?exRow(e,cost(e,me)):inRow(e,inc(e,me))).join('')||'<p class="dim">這個月還沒有紀錄。</p>'}</section>`}
 return `<div class="pad">${h}</div>`},
cal(){
 if(v.pl!='cal')return X[v.pl]();
 const[y,m]=v.mon.split('-').map(Number);
 return `<div class="pad" style="gap:12px">${plan()}<div class="x sp"><button data-a="mon" data-v="-1" style="width:44px" aria-label="上個月">◀</button><h2>${y} 年 ${m} 月</h2><span class="x" style="gap:0">${v.mon==today().slice(0,7)?'':'<button data-a="now" style="padding:0 10px;text-decoration:underline">今天</button>'}<button data-a="mon" data-v="1" style="width:44px" aria-label="下個月">▶</button></span></div>${month(y,m)}
<div class="x dim" style="flex-wrap:wrap">${['j','n','b'].map(w=>`<span class="x" style="gap:5px"><i class="${w}" style="width:18px;height:9px;border-radius:3px"></i>${P[w]}</span>`).join('')}<span>點日期看細節</span></div></div>`},
travel(){const l=trips(),up=l.filter(e=>e.e>=today()),old=l.filter(e=>e.e<today()).reverse(),w=s.wi.filter(x=>x.c=='去哪裡'&&!x.k);
return `<div class="pad">${head('旅遊','新旅行','tr')}${up.map(tripCard).join('')||'<p>還沒有下一趟。從下面的願望挑一個，或按「新旅行」。</p>'}<section><h2>想去的地方</h2>${w.map(x=>`<div class="row">${dot(x.w)}<b class="g">${E(x.t)}</b><button class="btn" data-a="wtrip" data-i="${x.id}">排旅行</button></div>`).join('')||'<p class="dim">在願望清單加「去哪裡」，就會出現在這裡。</p>'}</section>${old.length?`<section style="display:grid;gap:12px"><h2>去過的旅行</h2>${old.map(tripCard).join('')}</section>`:''}</div>`},
trip(){const e=s.ev.find(x=>x.id==v.tr);if(!e)return V.travel();const x=sort(s.ex.filter(a=>a.r==e.id)),sum=w=>x.reduce((a,b)=>a+cost(b,w),0),ph=shots().filter(p=>p.src?e.app=='yilan':p.d>=e.d&&p.d<=e.e),n=gap(e.e,e.d)+1,pl=(e.plan||'').split('\n');
return `<div class="pad"><button class="back" data-a="go" data-v="travel">◀ 旅遊</button>${tripCard(e)}${e.app?`<button class="btn" style="min-height:54px;font-size:17px" data-a="emb" data-v="trip">打開完整行程、地圖和手帳</button>`:''}
<section><div class="x sp"><h2>每天的安排</h2><button data-a="ed" data-k="tr" data-i="${e.id}" style="padding-left:16px;text-decoration:underline">修改</button></div>${Array.from({length:Math.min(n,31)},(_,i)=>{const d=D(e.d);d.setDate(d.getDate()+i);return `<div class="row"><span class="r" style="width:48px;font-size:18px">${md(ymd(d))}</span><span class="g">${E(pl[i])||'<span class="dim">還沒安排</span>'}</span></div>`}).join('')}</section>
<section><div class="x sp"><h2>旅費</h2><button class="btn" data-a="tex" data-i="${e.id}">記一筆</button></div><p class="r" style="font-size:40px;line-height:1.3">${$$(sum('j')+sum('n'))}</p><p class="dim">${P.j} ${$$(sum('j'))}，${P.n} ${$$(sum('n'))}。這裡記的也會算進帳本。</p>${x.map(a=>exRow(a,a.a)).join('')}</section>
${s.sg.filter(g=>g.r==e.id).map(goal).join('')}<section><h2 style="margin-bottom:8px">照片</h2>${ph.length?alb(ph):'<p class="dim">旅行那幾天分享的照片會自動收到這裡。</p>'}</section></div>`},
nest(){const q=s.qa.find(a=>a.d==today()),td=s.to.filter(t=>!t.k&&t.w!=ot()).length;return `<div class="pad"><h1>小窩</h1><div class="tiles"><button class="tile petb" data-a="emb" data-v="pet">我家那隻<small>餵牠、摸牠、幫牠洗澡</small><svg viewBox="0 0 160 126" aria-hidden="true"><ellipse cx="82" cy="122" rx="74" ry="16" fill="#9fc9a2"/><path d="M50 40q-10-34 6-36 14 4 12 34zM112 40q10-34-6-36-14 4-12 34z" fill="#5a3427"/><path d="M54 122q-2-44 27-44t27 44z" fill="#ff7d61"/><circle cx="81" cy="58" r="33" fill="#f7c9a4"/><path d="M46 62q-4-42 35-42t35 42q-8-22-24-26-20 18-46 26z" fill="#5a3427"/><circle cx="69" cy="62" r="4" fill="#1f2147"/><circle cx="95" cy="62" r="4" fill="#1f2147"/><path d="M76 72q6 6 12 0" fill="none" stroke="#1f2147" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="72" r="5" fill="#ff7d61" opacity=".5"/><circle cx="103" cy="72" r="5" fill="#ff7d61" opacity=".5"/></svg></button>
${[['eat','b','今天吃什麼','直接選，或轉盤抽'],['ask','n','每日一問',q&&q[s.me]?'今天答過了':'今天還沒回答'],['wish','j','願望清單',s.wi.filter(w=>!w.k).length+' 個還沒實現'],['album','b','回憶相簿',shots().length+' 張照片'],['note','n','便利貼',s.no.length+' 張'],['todo','j','待辦',td+' 件跟你有關'],['share','s','分享','照片、連結、碎念'],['bell','s','通知',unread().length+' 則未讀']].map(t=>`<button class="tile ${t[1]}" data-a="${t[0]=='eat'?'emb':'go'}" data-v="${t[0]}">${ico(t[0])}<span>${t[2]}<small>${t[3]}</small></span></button>`).join('')}</div><button class="btn" data-a="go" data-v="set">設定</button></div>`},
ask(){const t=today(),a=s.qa.find(x=>x.d==t)||{},q=a.q||ask1(t),o=ot(),both=a.j&&a.n,old=s.qa.filter(x=>x.d<t&&(x.j||x.n)).sort((a,b)=>a.d<b.d?1:-1),n=v.ql||30,me=s.me,two=s.qa.filter(x=>x.j&&x.n).length;let mo='';
 return `<div class="pad">${sub('每日一問')}<section class="big n"><p>${md(t)} 的問題</p><h2 style="font-size:28px;margin-top:6px">${q}</h2></section>${a[s.me]?`<section><p class="dim">你的回答</p><p class="r" style="font-size:21px;line-height:1.45;overflow-wrap:anywhere">${E(a[s.me])}</p></section>`:`<form id="qf" style="padding:0"><label><span>你的回答</span><textarea id="qt" rows="4" required></textarea></label><button class="btn">送出</button></form>`}<section class="big s"><p class="dim">${P[o]}的回答</p><p class="r" style="font-size:21px;line-height:1.45;overflow-wrap:anywhere">${both?E(a[o]):a[o]?'已經寫好了，你回答後才會打開。':'還沒回答。'}</p></section>${old.length?`<section><h2>回答紀錄</h2><p class="dim">${two?`你們一起答過 ${two} 天，`:''}每天的回答都會留在這裡</p>${old.slice(0,n).map(x=>{const m=x.d.slice(0,7),h=m==mo?'':`<h3 style="font-size:16px;font-weight:500;padding-top:20px">${+m.slice(0,4)} 年 ${+m.slice(5)} 月</h3>`;mo=m;
  const an=w=>`<div style="display:flex;gap:10px;padding-top:8px">${dot(w)}<p style="flex:1;min-width:0;white-space:pre-line;overflow-wrap:anywhere">${x[w]?w==me||x[me]?E(x[w]):'<span class="dim">已經寫好了，你補答後才會打開</span>':'<span class="dim">這天沒有回答</span>'}</p></div>`;
  return h+`<div class="row" style="display:block"><p class="dim">${md(x.d)}（${W[D(x.d).getDay()]}）</p><b>${E(x.q)}</b>${an('j')}${an('n')}${x[me]?'':v.qd==x.d?`<form id="qo" style="padding:10px 0 4px"><label><span>補上我的回答</span><textarea id="qot" rows="3" required></textarea></label><button class="btn">送出</button></form>`:`<button data-a="qd" data-v="${x.d}" style="text-decoration:underline;min-height:44px">補上我的回答</button>`}</div>`}).join('')}${old.length>n?'<button data-a="qmore" style="width:100%;text-decoration:underline;min-height:48px">看更早的</button>':''}</section>`:''}</div>`},
wish(){const l=s.wi.filter(w=>v.wc=='全部'||w.c==v.wc),row=w=>`<div class="row ${w.k?'done':''}"><button class="ck" role="checkbox" aria-checked="${!!w.k}" aria-label="實現了 ${E(w.t)}" data-a="wk" data-i="${w.id}">${w.k?'✓':''}</button><button class="g" style="text-align:start" data-a="ed" data-k="wi" data-i="${w.id}"><b>${E(w.t)}</b><span class="dim">${w.c}${w.k?'　'+md(w.k)+' 實現':''}</span></button>${w.k?'':`<button data-a="wev" data-i="${w.id}" style="text-decoration:underline;padding:0 4px">排時間</button>`}${dot(w.w)}</div>`;
 return `<div class="pad">${sub('願望清單','許願','wi')}<div class="chips">${['全部',...WC].map(c=>`<button data-a="seg" data-k="wc" data-v="${c}" aria-pressed="${v.wc==c}">${c}</button>`).join('')}</div><div>${l.filter(w=>!w.k).map(row).join('')||'<p class="dim">還沒有願望，許一個吧。</p>'}</div>${l.some(w=>w.k)?`<section><h2>已經實現</h2>${l.filter(w=>w.k).map(row).join('')}</section>`:''}</div>`},
album(){const l=sort(shots()),g={},y=today().slice(0,4),was=l.filter(p=>p.d.slice(5)==today().slice(5)&&p.d.slice(0,4)<y);l.forEach(p=>{const t=trips().find(e=>p.src?e.app=='yilan':p.d>=e.d&&p.d<=e.e),k=t?t.t:+p.d.slice(0,4)+' 年 '+ +p.d.slice(5,7)+' 月';(g[k]=g[k]||[]).push(p)});
 return `<div class="pad">${sub('回憶相簿','加照片','po')}${was.length?`<section class="big b"><h2 style="margin-bottom:8px">往年的今天</h2>${alb(was)}</section>`:''}${Object.entries(g).map(([k,a])=>`<section><h2 style="margin-bottom:8px">${E(k)}</h2>${alb(a)}</section>`).join('')||'<p class="dim">還沒有照片。</p>'}<p class="dim">分享過的照片會自動收進來，旅行期間的會歸到那趟旅行。</p></div>`},
note(){return `<div class="pad">${sub('便利貼','貼一張','no')}<div class="notes">${[...s.no].reverse().map(n=>`<button class="note ${n.w}" data-a="ed" data-k="no" data-i="${n.id}">${E(n.t)}<small>${P[n.w]}</small></button>`).join('')||'<p class="dim">還沒有便利貼。</p>'}</div></div>`},
todo(){return `<div class="pad">${sub('待辦','加待辦','to')}${['b','j','n'].map(w=>{const l=s.to.filter(t=>t.w==w).sort((a,b)=>a.k-b.k);return `<section><h2>${w=='b'?'一起做':P[w]}</h2>${l.map(toRow).join('')||'<p class="dim">沒有待辦。</p>'}</section>`}).join('')}</div>`},
share(){return `<div class="pad">${sub('分享','分享','po')}${sort(s.po.filter(p=>!p.gp||p.id==s.po.find(x=>x.gp==p.gp).id)).map(p=>{const g=p.gp?s.po.filter(x=>x.gp==p.gp):[];return `<article class="post"><button class="x" style="text-align:start" data-a="ed" data-k="po" data-i="${p.id}" data-g="1">${dot(p.w)}<span>${P[p.w]}　<span class="dim">${md(p.d)}${g.length>1?`　${g.length} 張`:""}</span></span></button>${p.t?`<p>${E(p.t)}</p>`:""}${g.length>1?alb(g):pic(p)}<button class="like" data-a="like" data-i="${p.id}" aria-pressed="${p.l.includes(s.me)}">♥ ${p.l.length?p.l.map(w=>P[w]).join('、')+'喜歡':'喜歡'}</button></article>`}).join('')||'<p class="dim">還沒有分享。</p>'}</div>`},
bell(){const m=s.me,l=s.nb.filter(n=>n.to==m).reverse().slice(0,20),due=(s['p'+m].ns||{}).due===0?[]:[...s.to.filter(t=>!t.k&&t.d&&on2(t,m)&&diff(t.d)<=1).map(t=>[t.d,'待辦：'+t.t]),...expand(s.ev.filter(e=>on2(e,m)),today(),off(1)).filter(e=>diff(e.d)>=0).map(e=>[e.d,(e.h?e.h+' ':'')+e.t]),...s.xm.filter(x=>on2(x,m)&&diff(x.d)>=0&&diff(x.d)<=3).map(x=>[x.d,'考試：'+x.t])].sort((a,b)=>a[0]<b[0]?-1:1);
 const h=`<div class="pad">${sub('通知')}${pushBox()}<section><h2>快到了</h2>${due.map(d=>`<div class="row"><span class="r" style="width:60px">${diff(d[0])<0?'過期':['今天','明天','後天'][diff(d[0])]||diff(d[0])+' 天後'}</span><span class="g">${E(d[1])}</span></div>`).join('')||'<p class="dim">今天和明天沒有要提醒的事。</p>'}</section><section><h2>${P[ot()]}那邊的動態</h2>${l.map(n=>`<div class="row">${dot(ot())}<span class="g">${n.rd?E(n.t):`<b>${E(n.t)}</b>`}<span class="dim" style="display:block">${md(ymd(new Date(n.at)))} ${new Date(n.at).toTimeString().slice(0,5)}${n.q?'　考試週，沒有跳出來':''}</span></span></div>`).join('')||'<p class="dim">還沒有通知。</p>'}</section><section><h2>${P[m]}要收哪些通知</h2>${NS.map(([k,t])=>`<div class="row"><span class="g">${t}</span><button class="sw" role="switch" aria-checked="${(s['p'+m].ns||{})[k]!==0}" aria-label="${t}" data-a="ns" data-v="${k}"></button></div>`).join('')}<div class="row"><span class="g">想你了<span class="dim" style="display:block">不會通知，打開首頁才看得到次數</span></span></div></section></div>`;
 if(s.nb.some(n=>n.to==m&&!n.rd)){s.nb.forEach(n=>{if(n.to==m)n.rd=1});setTimeout(save)}return h},
set(){return setView()}
};
const NAV=[['home','首頁','M4 11l8-7 8 7v9H4z'],['money','帳本','M5 4h14v16l-3-2-2 2-2-2-2 2-2-2-3 2zM9 9h6M9 13h6'],['cal','行程','M4 6h16v14H4zM4 11h16M8 3v4M16 3v4'],['travel','旅遊','M3 13l18-9-6 17-4-7zM11 14l10-10'],['nest','小窩','M5 4h14v10l-5 6H5zM14 20v-6h5']];
const PAR=t=>({trip:'travel'})[t]||(NAV.some(n=>n[0]==t)?t:'nest');
const draw=t=>{evc={};$('main').innerHTML=V[v.tab]();hydrate();$('nav').innerHTML=NAV.map(n=>`<button data-a="go" data-v="${n[0]}" ${PAR(v.tab)==n[0]?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${n[2]}"/></svg>${n[1]}</button>`).join('');if(t)$('main').scrollTop=0};
let tm;const toast=(t,undo)=>{const x=$('toast');x.innerHTML=`<span>${E(t)}</span>`;if(undo){const b=document.createElement('button');b.textContent='復原';b.onclick=()=>{undo();save();draw();x.hidden=true};x.append(b)}x.hidden=false;clearTimeout(tm);tm=setTimeout(()=>x.hidden=true,5000)};
const wh=(l,b)=>({k:'w',l,o:(b?['b','j','n']:['j','n']).map(w=>[w,P[w]])});
const rs=l=>({k:'r',l,sel:[['','沒有'],...trips().map(e=>[e.id,E(e.t)])]}),LK={tr:'ev'};
const F={
sg:['存錢目標',()=>[{k:'t',l:'為了什麼存',r:1},{k:'goal',l:'目標金額',y:'number',r:1},{k:'d',l:'什麼時候要（可不填）',y:'date'},rs('哪趟旅行')],()=>({r:''})],
dp:['存錢',()=>[wh('誰存的'),{k:'a',l:'金額',y:'number',r:1},{k:'d',l:'日期',y:'date',r:1}],()=>({w:s.me,d:today()})],
wi:['願望',()=>[{k:'t',l:'想做的事',r:1},{k:'c',l:'分類',o:WC.map(c=>[c,c])},wh('誰的願望',1)],()=>({w:'b',k:'',c:WC.includes(v.wc)?v.wc:'去哪裡'})],
xm:['考試或報告',()=>[{k:'t',l:'科目',r:1},wh('誰的',1),{k:'d',l:'日期',y:'date',r:1},{k:'h',l:'時間（可不填）',y:'time'}],()=>({w:s.me})],
tr:['旅行',()=>[{k:'t',l:'去哪裡',r:1},{k:'d',l:'出發',y:'date',r:1},{k:'e',l:'回來',y:'date',r:1},{k:'plan',l:'每天的安排，一行寫一天（可不填）',area:1}],()=>({w:'b',h:'',tp:1})],
ex:['一筆花費',()=>[{k:'t',l:'項目',r:1},{k:'a',l:'金額',y:'number',r:1},{k:'p',l:'誰付的',o:[['j',P.j],['n',P.n]]},{k:'s',l:'怎麼算',o:Object.entries(SP)},{k:'c',l:'分類',o:C.map(c=>[c,c])},{k:'d',l:'日期',y:'date',r:1},rs('算進哪趟旅行')],()=>({r:'',p:s.me,s:/own|ana/.test(v.m)&&v.tab=='money'&&!(v.m=='ana'&&v.as!='own')?'own':'half',c:'吃喝',d:today()})],
in:['一筆收入',()=>[{k:'t',l:'項目',r:1},{k:'a',l:'金額',y:'number',r:1},{k:'c',l:'分類',o:IC.map(c=>[c,c])},{k:'w',l:'誰的',o:[[s.me,'我的'],['b','一起的，各一半']]},{k:'d',l:'日期',y:'date',r:1}],()=>({w:s.me,c:'薪水',d:today()})],
ev:['行程',o=>[{k:'t',l:'要做什麼',r:1},{k:'d',l:'開始日期',y:'date',r:1,hf:1},{k:'h',l:'開始時間',y:'time',hf:1},{k:'e',l:'結束日期',y:'date',r:1,hf:1},{k:'h2',l:'結束時間',y:'time',hf:1},{html:'<p class="dim" style="margin-top:-8px">時間不填就是整天。</p>'},wh('誰的行程',1),{k:'rp',l:'重複',sel:Object.entries(RP)},
 {html:`<fieldset id="wdw"><legend>星期幾，可以選很多天</legend><div class="ch">${[...W].map((w,i)=>`<label><input type="checkbox" value="${i}" ${String(o.wd||D(o.d).getDay()).includes(i)?'checked':''}><em style="padding:0 11px">${w}</em></label>`).join('')}</div></fieldset>`},{k:'ru',l:'重複到哪一天（不填就一直重複）',y:'date'},
 {html:o.x?.length?`<div id="xw"><span class="dim">已經排除的日子，點一下可以加回來</span><div class="chips" style="margin-top:6px">${[...o.x].sort().map(x=>`<button type="button" data-x="${E(x)}">${md(x)}（${W[D(x).getDay()]}） ✕</button>`).join('')}</div></div>`:''}],()=>({d:v.day,e:v.day,w:'b',h:'',h2:'',rp:'',wd:'',ru:''})],
tt:['課程',()=>[{k:'t',l:'課名',r:1},wh('誰的課'),{k:'d',l:'星期',o:[1,2,3,4,5].map(d=>[d,W[d]])},{k:'f',l:'從第幾節',sel:T.map((t,i)=>[i,t[0]+'（'+t[1]+'）'])},{k:'l',l:'到第幾節',sel:T.map((t,i)=>[i,t[0]+'（'+endT(i)+' 下課）'])}],()=>({w:v.c=='all'?s.me:v.c,d:1,f:0,l:1})],
no:['便利貼',()=>[{k:'t',l:'想說什麼',area:1,r:1}],()=>({w:s.me})],
to:['待辦',()=>[{k:'t',l:'要做什麼',r:1},wh('誰來做',1),{k:'d',l:'期限（可不填）',y:'date'}],()=>({w:'b',k:0})],
po:['分享',()=>[{k:'t',l:'說點什麼，也可以貼連結（有照片就可以不寫）',area:1},{k:'pic',l:'照片，可以一次選很多張',y:'file'},{k:'d',l:'日期',y:'date',r:1}],()=>({w:s.me,d:today(),l:[]})]};
const MAXP=50;
const shrink=async f=>{const im=await createImageBitmap(f),mk=(m,Q)=>{const r=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*r));c.height=Math.max(1,Math.round(im.height*r));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',Q)};
 let d,m=1400,Q=.82;do{d=mk(m,Q);m*=.85;Q=Math.max(.6,Q-.05)}while(d.length>680000);const th=mk(260,.7);im.close();return{d,th}};
const upPic=(id,d)=>{full['pics/'+id]=d;send(c=>c.set('pics/'+id,{d}))};
const dropPic=l=>setTimeout(()=>l.forEach(o=>{if(!s.po.some(x=>x.id==o.id))send(c=>c.del('pics/'+o.id))}),7000);
// grp：一次傳很多張的那一組，一起改文字、日期或一起刪
const open=(k,id,pre,grp)=>{const ls=LK[k]||k,[title,fs,def]=F[k];let o=id?s[ls].find(x=>x.id==id):{...def(),...pre};if(!o)return;const from=o.from;delete o.from; // 從重複行程拆出來單獨改的那一天
 const mates=grp&&o.gp?s.po.filter(x=>x.gp==o.gp):[];const was=JSON.parse(JSON.stringify(o)),d=$('dlg');
 d.innerHTML=`<form id="f"><div class="x sp"><h2>${from?'只改 '+md(from.o)+' 這天':(id?'修改':'新增')+title+(k=='ev'&&o.rp?'（整個重複）':'')}</h2><button type="button" id="cl" style="padding:0 8px">取消</button></div>${!id&&/^(ex|in)$/.test(k)?`<div class="seg">${[['ex','支出'],['in','收入']].map(([a,b])=>`<button type="button" data-io="${a}" aria-pressed="${a==k}">${b}</button>`).join('')}</div>`:''}${fs(o).map(f=>'html'in f?f.html:f.o?`<fieldset><legend>${f.l}</legend><div class="ch">${f.o.map(([a,b])=>`<label><input type="radio" name="${f.k}" value="${a}" ${o[f.k]==a?'checked':''}><em>${b}</em></label>`).join('')}</div></fieldset>`:`<label ${f.hf?'class="hf"':''}><span>${f.l}</span>${f.sel?`<select id="f-${f.k}" name="${f.k}">${f.sel.map(([a,b])=>`<option value="${a}" ${o[f.k]==a?'selected':''}>${b}</option>`).join('')}</select>`:f.area?`<textarea id="f-${f.k}" name="${f.k}" rows="${f.r?3:5}" ${f.r?'required':''}>${E(o[f.k])}</textarea>`:`<input id="f-${f.k}" name="${f.k}" type="${f.y||'text'}" ${f.r?'required':''} ${f.y=='number'?'min="1" step="1" inputmode="numeric"':''} ${f.y=='file'?'accept="image/*"'+(id?'':' multiple'):`value="${E(o[f.k])}"`}>`}</label>`).join('')}<p id="er" role="alert" style="color:light-dark(#b3261e,#ffb4a9)"></p><div class="x"><button class="btn g">儲存</button>${id?'<button type="button" id="rm" style="padding:0 12px">'+(mates.length>1?`刪除這 ${mates.length} 張`:'刪除')+'</button>':''}</div></form>`;
 $('cl').onclick=()=>d.close();
 d.querySelectorAll('[data-io]').forEach(b=>b.onclick=()=>{if(b.dataset.io!=k)open(b.dataset.io,0,{t:$('f-t').value,a:$('f-a').value,d:$('f-d').value||today()})});
 $('f').addEventListener('input',()=>$('er').textContent='');
 const back=new Set();if(k=='ev')evForm(back);
 if(id)$('rm').onclick=()=>{if(mates.length>1){const l=s.po.filter(x=>x.gp==o.gp);s.po=s.po.filter(x=>x.gp!=o.gp);save();d.close();draw();dropPic(l);return toast(`已刪除 ${l.length} 張`,()=>s.po.push(...l))}const i=s[ls].findIndex(x=>x.id==id);if(i<0)return d.close();o=s[ls][i];s[ls].splice(i,1);save();d.close();draw();if(o.pc)dropPic([o]);toast('已刪除',()=>s[ls].splice(i,0,o))};
 $('f').onsubmit=async e=>{e.preventDefault();const q=Object.fromEntries(new FormData(e.target));const files=k=='po'?[...$('f-pic').files]:[];if('t'in q&&!q.t.trim()&&!files.length&&!(k=='po'&&o.pc))return $('er').textContent='還沒有寫內容。';
  let img='';for(const x of['a','f','l','goal'])if(x in q)q[x]=+q[x];if(k=='tt')q.d=+q.d;
  if(k=='tr'&&q.e<=q.d)return $('er').textContent='回來的日期要在出發之後。當天來回請加在行事曆。';
  if(k=='ev'){const no=t=>$('er').textContent=t;if(q.e<q.d)return no('結束日期不能早於開始日期。');if(q.h2&&!q.h)return no('有結束時間，也要填開始時間。');if(q.h2&&q.e==q.d&&q.h2<=q.h)return no('結束時間要比開始時間晚。跨過半夜的話，結束日期請選隔天。');
   if(!q.rp){q.wd='';q.ru='';q.x=[]}else{q.wd=/week/.test(q.rp)?[...$('wdw').querySelectorAll(':checked')].map(c=>c.value).join(''):'';if(/week/.test(q.rp)&&!q.wd)return no('選一下要在星期幾重複。');if(q.ru&&q.ru<q.d)return no('重複的最後一天不能早於開始日期。');
    const n=span(q.d,q.e),mx={day:1,week:q.wd.length>1?1:6,week2:q.wd.length>1?1:13,month:27,year:364}[q.rp];if(n>mx)return no('這個行程太長，會和下一次重疊。請縮短，或改成不重複。');
    q.x=(was.x||[]).filter(x=>!back.has(x));let f=q.d,i=0;while(!hits({...q,x:[]},f)&&i++<400)f=addDays(f,1);if(i>400)return no('這段期間裡沒有符合的日子，檢查一下星期幾和最後一天。');q.d=f;q.e=addDays(f,n)}}
  if(k=='tt'){if(q.l<q.f)return $('er').textContent='下課的節次要在上課之後。';if(s.tt.some(x=>x!=o&&x.w==q.w&&x.d==q.d&&x.f<=q.l&&x.l>=q.f))return $('er').textContent='這個時段已經有課了。'}
  let pics=[],bad=0;if(k=='po'){delete q.pic;if(files.length>MAXP)return $('er').textContent=`一次最多 ${MAXP} 張，你選了 ${files.length} 張。`;const fm=e.target,bt=fm.querySelector('.btn');bt.disabled=true;
   for(const[i,f]of files.entries()){if(!fm.isConnected||!d.open)return;$('er').textContent=files.length>1?`正在處理第 ${i+1} 張，共 ${files.length} 張…`:'正在處理照片…';try{pics.push(await shrink(f))}catch{bad++}}
   if(!fm.isConnected||!d.open)return;bt.disabled=false;if(files.length&&!pics.length)return $('er').textContent=files.length>1?'這些照片都讀不到，換成 JPG 或 PNG 試試。':'這張照片讀不到，換一張 JPG 或 PNG 試試。';if(pics.length==1||id&&pics.length){img=pics[0].d;q.th=pics[0].th;q.pc=1}}
  if(id){const c=s[ls].find(x=>x.id==id);c?o=c:s[ls].push(o);for(const x in q)if(String(q[x])===String(was[x]??''))delete q[x]; // 只存自己改過的欄位，才不會蓋掉對方剛改的
   Object.assign(o,q);for(const m of mates){const c=s.po.find(x=>x.id==m.id);if(c&&c!=o)for(const x of['t','d'])if(x in q)c[x]=q[x]}}
  else if(pics.length>1){const gp=nid();pics.forEach((p,i)=>{const n={...o,...q,l:[],gp,id:gp+'-'+String(i).padStart(2,'0'),th:p.th,pc:1};s.po.push(n);upPic(n.id,p.d)})}
  else s[ls].push(Object.assign(o,q,{id:nid()}));
  if(img)upPic(o.id,img);
  const z={...o,...q},tl=id?0:{no:()=>['note',P[s.me]+'貼了便利貼：'+q.t],to:()=>z.w!=s.me&&['todo','新待辦：'+q.t],ev:()=>z.w=='b'&&['ev','新行程：'+q.t+'，'+(z.rp?rpText(z):md(z.d)+(z.h?' '+z.h:''))],tr:()=>['ev','新旅行：'+q.t+'，'+md(q.d)+' 出發'],xm:()=>['ev',q.t+'是 '+md(q.d)],ex:()=>z.s!='own'&&['ex',P[s.me]+'記了一筆：'+q.t+' '+$$(q.a)],in:()=>z.w=='b'&&['ex',P[s.me]+'記了一筆一起的收入：'+q.t+' '+$$(q.a)],dp:()=>['ex',P[z.w]+'存了 '+$$(q.a)],sg:()=>['ex','新的存錢目標：'+q.t],po:()=>['post',P[s.me]+(pics.length?`分享了 ${pics.length} 張照片`:'分享')+(q.t.trim()?'：'+q.t:'')],wi:()=>['wish','新願望：'+q.t]}[k]?.(),sent=tl&&tell(...tl);
  if(from){const c=s.ev.find(x=>x.id==from.id);if(c)c.x=[...new Set([...(c.x||[]),from.o])]}
  if(/^(ex|in)$/.test(k))v.em=o.d.slice(0,7);if(k=='tr'){v.tab='trip';v.tr=o.id}if(k=='ev'&&!(id&&o.rp)){v.day=o.d;v.mon=o.d.slice(0,7)}
  const ok=save();d.close();draw(k=='tr');toast(bad?`加好 ${pics.length} 張，有 ${bad} 張讀不到`:pics.length>1?`加好 ${pics.length} 張照片，正在背景上傳`:sent?'已儲存，'+P[ot()]+'會收到通知':'已儲存')};
 if(!d.open)d.showModal()};
// 行程表單：改開始日期時結束日期跟著走；選了重複才出現星期和最後一天
const evForm=back=>{const g=n=>$('f-'+n),box=[...$('wdw').querySelectorAll('input')];let d0=g('d').value;
 const sync=()=>{const r=g('rp').value;$('wdw').hidden=!/week/.test(r);g('ru').closest('label').hidden=!r;if($('xw'))$('xw').hidden=!r};g('rp').onchange=sync;sync();
 g('d').onchange=()=>{const d=g('d').value;if(!d)return;const n=d0&&g('e').value?Math.max(0,span(d0,g('e').value)):0;g('e').value=addDays(d,n);const on=box.filter(b=>b.checked);if(d0&&on.length==1&&+on[0].value==D(d0).getDay()){on[0].checked=false;box[D(d).getDay()].checked=true}d0=d};
 document.querySelectorAll('#xw [data-x]').forEach(b=>b.onclick=()=>{const x=b.dataset.x;back.has(x)?back.delete(x):back.add(x);b.style.textDecoration=back.has(x)?'line-through':''})};
// 點重複行程的某一天
// 月曆：一週一列，行程直接寫在格子裡。整天和跨天的是色塊，有時間的是左邊一條色線
const ROWS=4;
const month=(y,m)=>{const st=new Date(y,m-1,1).getDay(),n=new Date(y,m,0).getDate(),first=ymd(new Date(y,m-1,1-st)),T0=today();let h=`<div class="wd">${[...W].map(w=>`<span>${w}</span>`).join('')}</div>`;
 for(let k=0;k<Math.ceil((st+n)/7);k++){const a=addDays(first,k*7),z=addDays(a,6),at=d=>span(a,d),L=[],hid=Array(7).fill(0);
  const its=[...expand(s.ev,a,z).map(e=>({t:e.t,w:e.w,a:Math.max(0,at(e.d)),z:Math.min(6,at(e.e)),bar:e.e!=e.d||!e.h,h:e.h||''})),...s.xm.filter(x=>x.d>=a&&x.d<=z).map(x=>({t:'考'+x.t,w:'x',a:at(x.d),z:at(x.d),bar:1,h:x.h||''})),...s.to.filter(x=>!x.k&&x.d&&x.d>=a&&x.d<=z).map(x=>({t:'□'+x.t,w:x.w,a:at(x.d),z:at(x.d),bar:0,h:'99'}))].sort((p,q)=>(q.z>q.a)-(p.z>p.a)||p.a-q.a||(q.z-q.a)-(p.z-p.a)||q.bar-p.bar||(p.h<q.h?-1:1));
  const names=Array.from({length:7},()=>[]);
  for(const t of its){let l=0;const busy=l=>{for(let c=t.a;c<=t.z;c++)if(L[l]?.[c])return 1};while(busy(l))l++;t.l=l;(L[l]=L[l]||[]);for(let c=t.a;c<=t.z;c++){L[l][c]=1;names[c].push(t.t);if(l>=ROWS)hid[c]++}}
  for(const t of its)if(t.a==t.z&&t.l<ROWS-1&&t.t.length>4&&!L[t.l+1]?.[t.a]){t.s=2;(L[t.l+1]=L[t.l+1]||[])[t.a]=1}
  const more=hid.some(Boolean);
  h+=`<div class="wk" style="grid-template-rows:27px repeat(${ROWS},19px)${more?' 16px':''}">${names.map((nm,c)=>{const d=addDays(a,c),dd=+d.slice(8);return `<button data-a="day" data-v="${d}" style="grid-column:${c+1}" class="${d==T0?'now ':''}${d.slice(0,7)==v.mon?'':'off'}" aria-label="${md(d)}，${E(nm.join('、'))||'沒有行程'}"><span>${dd==1&&d.slice(0,7)!=v.mon?md(d):dd}</span></button>`}).join('')}${its.filter(t=>t.l<ROWS).map(t=>`<i class="${t.bar?t.w:'ln '+t.w} ${addDays(a,t.z).slice(0,7)<v.mon||addDays(a,t.a).slice(0,7)>v.mon?'off':''}" style="grid-area:${t.l+2}/${t.a+1}/span ${t.s||1}/${t.z+2}${t.z>t.a?';text-align:center':''}" aria-hidden="true">${E(t.t)}</i>`).join('')}${hid.map((n,c)=>n?`<em style="grid-area:${ROWS+2}/${c+1}" aria-hidden="true">+${n}</em>`:'').join('')}</div>`}
 return `<div class="mon" id="mon">${h}</div>`};
// 點一天：整天的放上面，有時間的照時間排
const lunar=d=>{try{const p=new Intl.DateTimeFormat('zh-TW-u-ca-chinese',{month:'long',day:'numeric'}).formatToParts(D(d)),g=t=>p.find(x=>x.type==t)?.value||'',n=parseInt(g('day')),N='十一二三四五六七八九十';return n&&/月/.test(g('month'))?'農曆 '+g('month')+(n<11?'初'+N[n]:n<20?'十'+N[n-10]:n==20?'二十':n<30?'廿'+N[n-20]:'三十'):''}catch{return''}};
const daySheet=dd=>{v.day=dd;const wd=D(dd).getDay(),td=s.to.filter(t=>t.d==dd),f=wd%6&&s.tt.length?free(wd):[],d=$('dlg'),
  its=[...ev(dd).map(e=>({e,k:'ev',h:e.e==e.d?e.h||'':'',h2:e.h2,t:e.t,w:e.w,sub:e.e!=e.d?when(e):'整天',rp:rpText(e)})),...s.xm.filter(x=>x.d==dd).map(e=>({e,k:'xm',h:e.h||'',t:'考'+e.t,w:e.w,sub:'考試',rp:''}))],
  at=x=>`data-a="ed" data-k="${x.k}" data-i="${x.e.id}" data-o="${x.e.o||''}"`,all=its.filter(x=>!x.h),tm=its.filter(x=>x.h).sort((a,b)=>a.h<b.h?-1:1);
 d.innerHTML=`<div class="dy" id="dy"><div class="x sp"><h2 class="${['su','','','','','','sa'][wd]}"><b>${D(dd).getDate()}</b> 週${W[wd]}</h2><span class="x" style="gap:0"><button data-a="day" data-v="${addDays(dd,-1)}" style="width:44px" aria-label="前一天">◀</button><button data-a="day" data-v="${addDays(dd,1)}" style="width:44px" aria-label="後一天">▶</button><button id="cl" style="padding:0 0 0 10px">關閉</button></span></div><p class="dim">${D(dd).getMonth()+1} 月${lunar(dd)?'　'+lunar(dd):''}</p>
 <div class="dl">${all.map(x=>`<button class="ad ${x.w}" ${at(x)}><b>${E(x.t)}</b><span>${E(x.sub)}${x.rp?'　'+x.rp:''}　${P[x.w]}</span></button>`).join('')}${tm.map(x=>`<button class="tm" ${at(x)}><time>${E(x.h)}</time><i class="${x.w}"></i><span class="g"><b>${E(x.t)}</b><span class="dim">${E(x.h)}${x.h2?' – '+E(x.h2):''}${x.rp?'　'+x.rp:''}　${P[x.w]}</span></span></button>`).join('')}${td.map(toRow).join('')}${its.length+td.length?'':'<p class="dim" style="padding:28px 0;text-align:center">這天還沒有安排</p>'}${f.length?`<p class="dim" style="padding-top:14px">共同空堂：${f.map(fr).join('、')}</p>`:''}</div>
 <button class="nw" data-a="add" data-k="ev"><span>在 ${md(dd)} 新增</span><span aria-hidden="true" style="font-size:26px">＋</span></button></div>`;$('cl').onclick=()=>d.close();if(!d.open)d.showModal()};
let tx=null;document.addEventListener('touchstart',e=>{tx=e.target.closest('#mon,#dy')&&e.touches.length==1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
document.addEventListener('touchend',e=>{if(!tx)return;const t=e.changedTouches[0],x=t.clientX-tx[0],y=t.clientY-tx[1];tx=null;if(Math.abs(x)>70&&Math.abs(y)<45)$('dlg').open?daySheet(addDays(v.day,x<0?1:-1)):A.mon({v:x<0?1:-1})},{passive:true});
const evMenu=(id,o)=>{const e=s.ev.find(x=>x.id==id);if(!e)return;const n=span(e.d,e.e),day=`${md(o)}（${W[D(o).getDay()]}）`,d=$('dlg'),get=()=>s.ev.find(x=>x.id==id),said=t=>{if(e.w=='b')tell('ev',t)};
 d.innerHTML=`<div style="padding:20px 18px;display:grid;gap:10px"><div class="x sp"><h2 style="overflow-wrap:anywhere">${E(e.t)}</h2><button id="cl" style="padding:0 8px">取消</button></div><p class="dim">${E(when({...e,d:o,e:addDays(o,n)}))}<br>${rpText(e)}${e.ru?'，到 '+e.ru.replaceAll('-','/'):''}</p>${[['e1','只改這一天'],['e2','修改整個重複'],['d1',`只刪 ${day}`],['d2','刪掉這天和之後的'],['d3','全部刪掉']].map(([k,t])=>`<button id="${k}" class="btn" style="${k[0]=='d'?'background:var(--soft);color:var(--ink)':''}">${t}</button>`).join('')}</div>`;
 const on=(k,f)=>$(k).onclick=()=>{d.close();f()};on('cl',()=>{});
 on('e1',()=>{const{id:_,x,...c}=e;open('ev',0,{...c,d:o,e:addDays(o,n),rp:'',wd:'',ru:'',from:{id,o}})});on('e2',()=>open('ev',id));
 on('d1',()=>{const c=get();if(!c)return;c.x=[...new Set([...(c.x||[]),o])];said(`${md(o)} 的「${e.t}」取消了`);save();draw();toast(`已刪除 ${md(o)} 這天`,()=>{const c=get();if(c)c.x=c.x.filter(y=>y!=o)})});
 const all=()=>{const i=s.ev.findIndex(x=>x.id==id);if(i<0)return;const[c]=s.ev.splice(i,1);said(`「${e.t}」全部取消了`);save();draw();toast('已全部刪除',()=>s.ev.push(c))};
 on('d2',()=>{const c=get();if(!c)return;if(!expand([c],c.d,addDays(o,-1)).some(y=>y.o<o))return all();const ru=c.ru||'';c.ru=addDays(o,-1);said(`「${e.t}」從 ${md(o)} 開始取消`);save();draw();toast(`${md(o)} 和之後的都刪了`,()=>{const c=get();if(c)c.ru=ru})});
 on('d3',all);d.showModal()};
const shift=(m,n)=>{const[y,a]=m.split('-');return ymd(new Date(+y,a-1+ +n,1)).slice(0,7)};
const ban=()=>{const l=unread().filter(n=>!n.q),b=$('ban');if(!l.length)return b.hidden=true;b.innerHTML=`${dot(ot())}<span class="g"><b>豬狗不如</b>${E(l.at(-1).t)}${l.length>1?`，還有 ${l.length-1} 則`:''}</span>`;b.onclick=()=>{b.hidden=true;v.tab='bell';draw(1)};b.hidden=true;void b.offsetWidth;b.hidden=false;clearTimeout(ban.t);ban.t=setTimeout(()=>b.hidden=true,4500)};
let eh,tok=0;
const wi=i=>s.wi.find(w=>w.id==i);
const b64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-t.length%4)%4)),c=>c.charCodeAt(0));
const SA={
 iam(b){const first=!s.me||!code;s.me=b.v;LS.set('me',b.v);if(first||W2.room){LS.set('code',W2.code||code);return location.reload()}const p=LS.get('push');const go=()=>location.reload();if(p)join(code).then(c=>c.merge('d_push/'+p,{w:b.v})).then(go,go);else go()},
 recode(){W2.room=null;W2.ask=0;W2.err='';setup()},
 copy(){navigator.clipboard.writeText(code).then(()=>toast('複製好了'),()=>toast('複製不了，請長按代碼'))},
 async pon(){try{if(await Notification.requestPermission()!='granted'){draw();return toast('沒有開啟通知')}toast('開啟中…');const r=await navigator.serviceWorker.ready,kr=await fetch(pushUrl());if(!kr.ok)throw new Error('通知服務還在準備，過一下再試');const key=(await kr.text()).trim(),old=await r.pushManager.getSubscription();await old?.unsubscribe();const u=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key)}),id=LS.get('push')||nid();await(await join(code)).set('d_push/'+id,{w:s.me,sub:u.toJSON(),at:Date.now()});LS.set('push',id);draw();toast('通知開好了，按「傳一則測試」看看')}catch(e){toast('開啟失敗：'+(e.message||e))}},
 async poff(){const id=LS.get('push');try{await(await(await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe()}catch{}LS.set('push',null);send(c=>c.del('d_push/'+id));draw();toast('這支手機不會再收到通知')},
 async ptest(){try{const r=await fetch(pushUrl(),{method:'POST',body:JSON.stringify({room:code,to:s.me,title:'豬狗不如',body:'通知設定成功'})}),t=await r.json();toast(t.sent?'送出了，幾秒內會跳出來':'沒有送成功：'+(t.error||'找不到這支手機'))}catch{toast('連不上通知服務，請檢查網址')}},
 async exp(){toast('整理中…');try{const c=await join(code),cols={};for(const k of COLS){const l=await c.list(k);if(l.length)cols[k]=l}const n=`豬狗不如備份-${today()}.json`,f=new File([JSON.stringify({v:1,at:today(),cols})],n,{type:'application/json'});if(iOS&&navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);toast('備份檔下載好了')}catch{toast('匯出失敗，請確認有網路')}},
 leave(b){const e=$('main').querySelector('[data-a=leave]');if(!e.dataset.s){e.dataset.s=1;e.textContent='確定解除？雲端資料不會刪掉，再按一次';return}const id=LS.get('push'),go=()=>{localStorage.removeItem('td:data:'+code);for(const k of['code','me','push','names'])LS.set(k,null);location.reload()};id?join(code).then(c=>c.del('d_push/'+id)).then(go,go):go()},
 hide0(){LS.set('hide0',1);draw()}};
const A={...SA,go(b){if(b.v!='home'&&!history.state)history.pushState('tab','');if(b.v=='class'||b.v=='exam'){v.pl=b.v;v.tab='cal'}else{if(b.v=='cal'&&v.tab=='cal')v.pl='cal';v.tab=b.v}draw(1)},
trip(b){if(v.tab!='trip'||v.tr!=b.i){v.tr=b.i;v.tab='trip';draw(1)}},dep(b){open('dp',0,{g:b.i})},tex(b){open('ex',0,{r:b.i})},
wtrip(b){open('tr',0,{t:wi(b.i).t})},wev(b){open('ev',0,{t:wi(b.i).t,d:today(),e:today()})},date(b){open('ev',0,{t:'約會',d:b.d,e:b.d,h:b.h})},
wk(b){const w=wi(b.i);w.k=w.k?'':today();if(w.k)tell('wish','願望實現了：'+w.t);save();draw()},
xo(){s.app.xo=s.app.xo?0:1;save();draw()},ns(b){const m=s['p'+s.me];m.ns={...m.ns,[b.v]:m.ns?.[b.v]===0?1:0};save();draw()},
emb(b){const k=b.v,e=$('emb');let f=e.querySelector(`iframe[data-k=${k}]`);if(!e.firstChild)e.innerHTML='<div class="x"><button data-a="unemb" style="padding-right:16px">◀ 返回</button><h3 id="et"></h3></div>';$('et').textContent=EMB[k];if(!f){f=document.createElement('iframe');f.dataset.k=k;f.title=EMB[k];f.allow='geolocation; clipboard-write';f.src=k+'/index.html';e.append(f)}e.querySelectorAll('iframe').forEach(x=>x.hidden=x!=f);e.hidden=false;if(history.state!='emb')history.pushState('emb','')},
unemb(){if($('emb').hidden)return;if(history.state=='emb'){skip=1;history.back()}closeEmb()},
qd(b){v.qd=b.v;draw();$('qot')?.focus()},qmore(){v.ql=(v.ql||30)+60;draw()},ap(b){v.ad=stepP(v.an,v.ad,+b.v);draw()},ago(b){v.m='ana';v.an=b.v;v.ad=b.d>today()?today():b.d;v.as=v.as||'own';draw(1)},almore(){v.al=(v.al||12)+24;draw()},seg(b){if(b.k=='an'&&b.v!='free'&&v.an!='free'&&rng(v.an,v.ad)[1]>=today())v.ad=today();v[b.k]=b.v;draw()},add(b){open(b.k)},ed(b){b.k=='ev'&&b.o&&s.ev.find(e=>e.id==b.i)?.rp?evMenu(b.i,b.o):open(b.k,b.i,0,b.g)},
big(b){const L=sort(shots()),at=L.findIndex(x=>x.id==b.i),p=L[at];if(!p)return;const d=$('dlg');d.innerHTML=`<div style="padding:14px;display:grid;gap:12px"><img class="bigpic" data-p="${E(src(p))}" src="${E(p.th||'')}" alt=""><p style="overflow-wrap:anywhere">${E(p.t)}</p><div class="x sp"><span class="dim">${P[p.w]}　${p.d.replaceAll('-','/')}</span><span class="x">${p.src?'':'<button id="ed2" style="padding:0 12px">修改</button>'}<button class="btn" id="cl">關閉</button></span></div>${L.length>1?`<div class="x sp"><button id="pv" ${at?"":"disabled"} style="padding:0 12px">◀ 上一張</button><span class="dim">${at+1} / ${L.length}</span><button id="nx" ${at<L.length-1?"":"disabled"} style="padding:0 12px">下一張 ▶</button></div>`:""}</div>`;$('cl').onclick=()=>d.close();for(const[x,n]of[["pv",-1],["nx",1]])if($(x))$(x).onclick=()=>A.big({i:L[at+n].id});if($('ed2'))$('ed2').onclick=()=>{d.close();open('po',p.id)};if(!d.open)d.showModal();hydrate(d)},
miss(){const m=s['p'+s.me],t=today();m.mi={d:t,c:(m.mi?.d==t?m.mi.c:0)+1};save();for(let i=0;i<7;i++){const h=document.createElement('span');h.className='heart';h.style.cssText=`--dx:${(i-3)*22}px;animation-delay:${i*90}ms`;h.innerHTML=`<svg width="26" height="24" viewBox="0 0 26 24"><path d="M13 23C-8 9 4-5 13 5c9-10 21 4 0 18z" fill="${i%2?'#ff7d61':'#2f62e0'}"/></svg>`;$('hero').append(h);setTimeout(()=>h.remove(),2600)}toast('記下來了，'+P[ot()]+'打開首頁就會看到')},
settle(){const b=s.ex.reduce((a,e)=>a+owe(e),0),o={id:nid(),t:P[b>0?'n':'j']+'還款',a:Math.abs(b),p:b>0?'n':'j',s:'other',c:'還款',d:today()};s.ex.push(o);tell('ex',P[s.me]+'按了結清，'+$$(o.a));save();draw();toast('已結清',()=>s.ex.splice(s.ex.findIndex(x=>x.id==o.id),1))},
em(b){v.em=shift(v.em,b.v);draw()},mon(b){v.mon=shift(v.mon,b.v);v.day=v.mon==today().slice(0,7)?today():v.mon+'-01';draw()},day(b){daySheet(b.v)},now(){v.mon=today().slice(0,7);v.day=today();draw()},
ck(b){const t=s.to.find(x=>x.id==b.i);t.k=t.k?0:1;save();draw()},like(b){const l=s.po.find(x=>x.id==b.i).l,i=l.indexOf(s.me);i<0?l.push(s.me):l.splice(i,1);save();draw()},
since(){const d=$('dlg');d.innerHTML=`<form id="f"><h2>在一起的日子</h2><label><span>日期</span><input id="f-since" type="date" max="${today()}" value="${E(s.app.since)}"></label><div class="x"><button class="btn g">儲存</button><button type="button" id="cl" style="padding:0 12px">取消</button></div></form>`;$('cl').onclick=()=>d.close();$('f').onsubmit=e=>{e.preventDefault();s.app.since=$('f-since').value;save();d.close();draw()};d.showModal()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const dl=b.closest('#dlg');if(dl)dl.close();A[b.dataset.a](b.dataset);if(dl&&b.dataset.a=='ck')daySheet(v.day)});

/* ---------- 第一次使用：配對 ---------- */
const W2={code:LS.get('code')||(()=>{try{return localStorage.getItem('eat.code')}catch{}})()||'',room:null,ask:0,err:'',busy:0};
const setup=()=>{$('nav').hidden=true;$('main').innerHTML=`<div class="hero" style="height:220px">${scene()}</div><div class="setup" style="min-height:0"><h1>豬狗不如</h1>${W2.room?`<h2>這支手機是誰的？</h2><div class="x">${[['j','a'],['n','b']].map(([w,f])=>`<button class="btn g ${w}" style="min-height:64px;font-size:19px" data-a="iam" data-v="${w}">${E(W2.room.names?.[f]||P[w])}</button>`).join('')}</div><button data-a="recode" class="dim" style="text-decoration:underline">代碼打錯了，重新輸入</button>`
 :W2.ask?`<p>「<b>${E(W2.code)}</b>」還沒有人用過。如果對方已經配對好了，代表代碼打錯了。</p><form id="newroom" style="padding:0"><label><span>你的名字</span><input id="n-a" maxlength="12" required></label><label><span>對方的名字</span><input id="n-b" maxlength="12" required></label><button class="btn">用這組代碼建立新的</button></form><button data-a="recode" class="dim" style="text-decoration:underline">重新輸入代碼</button>`
 :`<p>兩支手機輸入同一組配對代碼，資料就會同步。用「今天吃什麼」原本那組，店家和紀錄會直接帶進來。</p><form id="pairf" style="padding:0"><label><span>配對代碼，至少 8 個字</span><input id="p-code" value="${E(W2.code)}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" required></label><button class="btn" ${W2.busy?'disabled':''}>${W2.busy?'連線中…':'下一步'}</button></form><p class="dim">代碼就是你們的密碼，知道的人看得到全部內容，只傳給對方就好。</p>`}<p role="alert" style="color:light-dark(#b3261e,#ffb4a9)">${E(W2.err)}</p></div>`};
const forms={
 async pairf(){const c=$('p-code').value.trim();W2.code=c;W2.err='';if(c.length<8||/[\/.]/.test(c)){W2.err=c.length<8?'配對代碼至少 8 個字。':'代碼不能有 / 或 . 。';return setup()}
  W2.busy=1;setup();try{const x=await connect(c),r=await x.get('');W2.c=x;if(r)W2.room=r;else W2.ask=1}catch(e){W2.err=e.code=='permission-denied'?'雲端拒絕連線，請檢查代碼。':'連不上雲端，請確認有網路再試一次。'}W2.busy=0;setup()},
 async newroom(){const a=$('n-a').value.trim(),b=$('n-b').value.trim();if(!a||!b)return;W2.room={names:{a,b},createdAt:Date.now()};try{await W2.c.set('',W2.room);SA.iam({v:'j'})}catch{W2.room=null;W2.err='建立失敗，請確認網路再試一次。';setup()}},
 names(){const a=$('s-a').value.trim(),b=$('s-b').value.trim();if(!a||!b)return toast('兩個名字都要填');setNames({a,b});send(c=>c.merge('',{names:{a,b}}));draw();toast('名字改好了')},
 pushf(){const u=$('s-push').value.trim();if(u&&!/^https:\/\//.test(u))return toast('網址要以 https:// 開頭');s.app.push=u.replace(/\/$/,'');save();draw();toast(u?'存好了，兩支手機都會用這個':'已清除')},
 qo(){const x=$('qot').value.trim(),a=s.qa.find(q=>q.d==v.qd);if(!x||!a)return;a[s.me]=x;v.qd='';tell('ask',P[s.me]+'補答了 '+md(a.d)+' 的問題');save();document.activeElement.blur();draw();toast('已補上')},
 qf(){const x=$('qt').value.trim(),t=today();if(!x)return;let a=s.qa.find(q=>q.d==t);if(!a)s.qa.push(a={id:t,d:t,q:ask1(t)});a[s.me]=x;tell('ask',P[s.me]+'回答了今天的問題');save();document.activeElement.blur();draw();toast('已送出')}};
document.addEventListener('submit',e=>{const f=forms[e.target.id];if(f){e.preventDefault();f()}});

/* ---------- 設定 ---------- */
const COLS=[...KS.map(k=>'d_'+k),'d_app','d_me','pics','trips','tripitems','trippics','pets','petnotes','restaurants','history'];
const sect=(t,h)=>`<section><h2 style="margin-bottom:8px">${t}</h2>${h}</section>`;
const setView=()=>`<div class="pad">${sub('設定')}${pushBox()}
${sect('名字',`<form id="names" style="padding:0"><div class="x" style="flex-wrap:wrap"><input id="s-a" aria-label="第一個人的名字" maxlength="12" style="flex:1 1 110px" value="${E(P.j)}"><input id="s-b" aria-label="第二個人的名字" maxlength="12" style="flex:1 1 110px" value="${E(P.n)}"><button class="btn">儲存</button></div></form>`)}
${sect('這支手機是誰的',`<div class="seg">${['j','n'].map(w=>`<button data-a="iam" data-v="${w}" aria-pressed="${s.me==w}">${E(P[w])}</button>`).join('')}</div>`)}
<button class="row" data-a="since"><span class="g"><b>在一起的日子</b><span class="dim">${s.app.since?s.app.since.replaceAll('-','/'):'還沒設定'}</span></span></button>
${sect('配對代碼',`<p class="code">${E(code)}</p><div class="x" style="margin-top:10px"><button class="btn" data-a="copy">複製</button></div><p class="dim" style="margin-top:8px">在另一支手機打開 App，輸入這組就會同步。</p>`)}
${sect('搬家和備份',`<p class="dim">匯入只會補上沒有的資料，不會蓋掉現在的。</p><label><span>匯入搬家檔或備份檔</span><input id="s-imp" type="file" accept=".json,application/json"></label><button class="btn" style="margin-top:12px" data-a="exp">匯出備份</button>`)}
<details><summary style="min-height:44px;display:flex;align-items:center;cursor:pointer">進階</summary><form id="pushf" style="padding:0"><label><span>通知服務的網址，已經設定好，不用填</span><input id="s-push" inputmode="url" autocapitalize="off" value="${E(s.app.push||'')}" placeholder="https://…workers.dev"></label><button class="btn">儲存</button></form><button data-a="leave" style="margin-top:14px;text-decoration:underline">這支手機解除配對</button></details></div>`;
document.addEventListener('change',async e=>{if(e.target.id!='s-imp'||!e.target.files[0])return;const f=e.target.files[0];e.target.value='';let j;try{j=JSON.parse(await f.text());if(j.v!=1||!j.cols)throw 0}catch{return toast('這個檔案讀不出來，請選 .json 的搬家檔或備份檔')}
 toast('匯入中…');let n=0,k=0;try{const c=await join(code);for(const col of COLS){const l=j.cols[col];if(!Array.isArray(l)||!l.length)continue;const has=new Set((await c.list(col)).map(x=>x.id));for(const{id,...d}of l){if(!/^[\w-]+$/.test(id))continue;if(has.has(id)){k++;continue}await c.set(col+'/'+id,d);n++}}toast(`帶入 ${n} 筆${k?`，${k} 筆原本就有，沒有動`:''}`)}catch(e){toast(`匯入到一半斷線了，已帶入 ${n} 筆，再選一次會接著補`)}});
// 有寫入雲端後等雲端確認，所以匯入需要網路

/* ---------- 手機通知 ---------- */
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const iOS=/iPhone|iPad/.test(navigator.userAgent),canPush=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const pushOn=()=>canPush()&&Notification.permission=='granted'&&LS.get('push');
const pushBox=()=>{const box=(t,b='')=>`<section class="big ${pushOn()?'s':'b'}"><h2>手機通知</h2><p style="margin:6px 0 ${b?12:0}px">${t}</p>${b}</section>`,dk='style="background:#1f2147;color:#fff"';
 if(!pushUrl())return box('通知服務還沒設定，現在只有打開 App 才看得到新動態。照安裝說明第 4 步做好後，把網址貼在設定的「進階」。');
 if(iOS&&!standalone())return box('iPhone 要先把 App 加到主畫面，再從主畫面打開，才能開啟通知。');
 if(!canPush())return box('這個瀏覽器不支援通知。');
 if(Notification.permission=='denied')return box('通知被關掉了。請到手機的設定，把「豬狗不如」的通知打開。');
 return pushOn()?box('這支手機已經開啟。',`<div class="x"><button class="btn" data-a="ptest">傳一則測試</button><button data-a="poff" style="padding:0 12px;text-decoration:underline">關閉</button></div>`):box(`開啟後，${E(P[ot()])}新增東西時會跳通知。`,`<button class="btn" ${dk} data-a="pon">開啟通知</button>`)};
const start0=()=>{if(LS.get('hide0'))return'';const l=[];if(!standalone())l.push(`<p>${iOS?'加到主畫面：用 Safari 打開，按下方的分享，再選「加入主畫面」。':'加到主畫面：按瀏覽器右上角的選單，選「安裝應用程式」或「加到主畫面」。'}</p>`);if(pushUrl()&&!pushOn())l.push('<button class="btn" data-a="go" data-v="set">開啟手機通知</button>');if(!s.tt.some(x=>x.w==s.me))l.push('<button class="btn" data-a="go" data-v="class">填我的課表</button>');
 return l.length?`<section class="big s" style="display:grid;gap:12px"><div class="x sp"><h2>還沒設定好的</h2><button data-a="hide0" class="dim" style="padding-left:16px">不用提醒</button></div>${l.join('')}</section>`:''};

/* ---------- 內建的三頁（吃什麼、我家那隻、宜蘭）會用到的 ---------- */
let skip=0;
const closeEmb=()=>{const e=$('emb');if(e.hidden)return 0;e.hidden=true;draw();return 1};
const MAP={pet:{pets:'pets',notes:'petnotes'},trip:{items:'tripitems'}};
window.APP={get code(){return code},get me(){return s.me},P,ot,cloud:()=>join(code),db:k=>join(code).then(c=>asDb(c,MAP[k])),tell:(ty,t)=>{tell(ty,t);save()},
 ate(t){A.unemb();open('ex',0,{t,c:'吃喝',s:'half'});toast('記下來了。要順便記帳嗎？')},
 openTrip(app){const e=s.ev.find(x=>x.app==app);A.unemb();v.tab=e?'trip':'travel';v.tr=e?.id;draw(1)}};
window.addEventListener('popstate',()=>{if(skip)return skip=0;if($('dlg').open)$('dlg').close();if(!closeEmb()&&v.tab!='home'&&code){v.tab='home';draw(1)}});
if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{if(e.data=='bell'&&code){closeEmb();v.tab='bell';draw(1)}})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&code&&s.me){redraw();ban()}});
if(code&&s.me){setNames(LS.get('names'));for(const p in recs())if(!p.startsWith('d_app')&&!p.startsWith('d_me'))base[p]=JSON.stringify(recs()[p]);if(location.hash=='#bell'){v.tab='bell';history.replaceState(null,'','./')}draw();join(code).then(listen,()=>toast('連不上雲端，重新打開 App 試試'))}else setup();
