{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.random()*a.length|0],now=()=>Date.now();
const uid=()=>now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0'),day=(t=now())=>{const d=new Date(t);return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const parseD=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3],12):null};
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('td-pet:'+parent.APP.code+':'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('td-pet:'+parent.APP.code+':'+k,JSON.stringify(v))}catch{}}};

/* ---------- 個性與台詞 ---------- */
const PER=['黏人','傲嬌','慵懶','貪吃','天然呆'];
const LINE={
 idle:[['你剛剛跑去哪了','再陪我一下','我有乖乖等你喔','可以抱一個嗎'],['喔，你來了喔','我才沒有在等你','看什麼看','算了，坐過來一點'],['再五分鐘⋯⋯','今天就躺著吧','動不了，來搬我','好睏喔'],['有吃的嗎','我聞到味道了','等一下吃什麼','肚子在叫，你聽'],['欸？我剛剛要講什麼','那朵雲好像雞腿','我鞋子穿反了嗎','哈囉哈囉']],
 pat:[['再摸一下嘛','嘿嘿，不要停','你的手好暖'],['頭、頭髮會亂啦','只准摸三下','⋯⋯繼續啊'],['摸到快睡著了','嗯⋯⋯舒服','手不要停'],['摸頭有點心吃嗎','嘿嘿','摸完去吃飯'],['欸嘿','我的頭很好摸吧','我會長高嗎']],
 cheek:[['嗚，會痛啦','臉要被你捏大了','換我捏你'],['放手喔','捏什麼捏','只有你可以捏'],['隨便你⋯⋯','軟嗎','別吵我啦'],['裡面有藏東西啦','不是肥，是嬰兒肥','捏了要賠我一塊肉'],['ㄋㄧ ㄗㄞˋ ㄍㄢˋ ㄇㄚˊ','ㄟ ㄟ ㄟ','臉臉變形了']],
 belly:[['哈哈哈不要啦','好癢好癢','投降投降'],['哈、我才不怕癢','住手哈哈哈','給我記住'],['哈⋯⋯好累','笑一下就想睡','不要逼我動'],['剛吃飽不要按','裡面都是飯','會吐出來啦'],['哈哈哈哈哈','你按到開關了','再一次']],
 hand:[['牽好，不要放','十指緊扣','走，去散步'],['⋯⋯手借你一下','你手好冰喔','不是我要牽的喔'],['牽著一起躺','拉我起來','好暖'],['牽去買吃的','這隻手等等要拿雞腿','走吧走吧'],['咦，你的手比我大','握手！','轉圈圈']],
 foot:[['踩到我了啦','鞋帶幫我綁'],['幹嘛踩我','踩回去喔'],['懶得躲'],['鞋子不能吃'],['我以為是地震']]};
const LOVEF=['是我最愛的！','再來一口','你怎麼知道我想吃這個','今天是什麼日子','好吃到想轉圈'],OKF=['嗯，好吃','還不錯','謝謝招待','吃完了','有飽到'],
 EATB=['⋯⋯因為是你餵的我才吃','我吞下去了，你要負責','下次換你吃','眼淚快掉下來了'],SPIT=['呸呸呸','我不要！','你是不是想分手','把它拿走'];
const LV=['剛撿回家','願意靠近你','會認門了','跟前跟後','黏人精','專屬飼主','趕都趕不走','老夫老妻'];
const SCT=[['剛洗好的衣服','#8CC4CF'],['曬過太陽的棉被','#F6C667'],['牛奶','#FFF3E0'],['柑橘','#F29A4A'],['木頭','#B98A5E'],['花','#F0A0B0'],['剛洗完澡','#A9D8D0'],['海風','#6BAFC6'],['奶油餅乾','#E8C27A'],['炸雞','#D98A3A']];
const WALK=[['巷口',3],['公園',15],['好遠的地方',60]];
const COUP=[['一個抱抱',15],['按摩十分鐘',40],['今天餐廳你選',50],['幫你吹頭髮',40],['碗我來洗',60]];
const WISH=[['pat','想被摸頭'],['wash','想洗個香香的澡'],['love','想吃愛吃的東西'],['game','想玩接食物'],['walk','想出門散步'],['scent','想讓整間都是自己的味道'],['hand','想牽手'],['belly','想被搔癢']];

/* ---------- 資料 ---------- */
const DEF={name:'',call:'牠',owner:'',bd:'',z:3,zm:0,h:165,f:0,sk:1,eye:0,ec:EC[1],br:0,mo:0,bl:1,fr:0,mole:[],th:0,ba:0,hc:HC[1],to:0,tc:CC[5],bo:1,bc:CC[9],sc:CC[0],num:'7',gl:0,ha:0,hac:CC[3],nk:0,nc:CC[3],pa:0,pc:CC[0],ou:0,oc:CC[9],sh:0,so:0,kc:CC[0],bg:0,gc:CC[11],sd:0,cl:[],ears:1,per:0,says:[],scent:SCT[0][0],anni:'',love:[],hate:[],cus:[],
 full:70,joy:70,clean:80,pow:80,t:0,exp:0,heart:20,ate:{},log:[],sou:{},coup:[],used:[],sleep:0,walk:0,wk:0,wish:'',aro:0,born:0};
const col=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d,int=(v,m,d=0)=>Number.isInteger(+v)&&+v>=0&&+v<m?+v:d,num=(v,d,a=0,b=1e15)=>Number.isFinite(+v)?clamp(+v,a,b):d,str=(v,n)=>typeof v=='string'?v.slice(0,n):'',arr=v=>Array.isArray(v)?v:[],obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:{};
function norm(r){r=obj(r);const p={...DEF};
 for(const[k,n]of[['name',12],['owner',12],['bd',10],['anni',10],['scent',14],['num',2],['wish',10]])p[k]=str(r[k]??DEF[k],n);
 p.call=['他','她','牠'].includes(r.call)?r.call:'牠';if(!parseD(p.bd))p.bd='';if(!parseD(p.anni))p.anni='';
 for(const[k,m]of[['z',12],['zm',2],['f',6],['sk',6],['eye',6],['br',5],['mo',5],['bl',2],['fr',2],['th',11],['ba',12],...Object.entries(WI),['sd',4],['ears',2],['per',5],['wk',3]])p[k]=int(r[k],m,DEF[k]);
 for(const k of['ec','hc',...WC])p[k]=col(r[k],DEF[k]);
 p.h=num(r.h,165,120,215);for(const k of['full','joy','clean','pow'])p[k]=num(r[k],DEF[k],0,100);for(const k of['t','exp','heart','sleep','walk','aro','born'])p[k]=num(r[k],DEF[k]);
 p.mole=arr(r.mole).slice(0,14).map(m=>({x:num(m?.x,0,-60,60),y:num(m?.y,0,-60,60),s:int(m?.s,5)}));
 p.says=arr(r.says).map(s=>str(s,30)).filter(Boolean).slice(0,12);p.cus=arr(r.cus).map(c=>({n:str(c?.n,12),s:int(c?.s,CUS.length)})).filter(c=>c.n).slice(0,120);
 const ok=n=>typeof n=='string'&&(CATALOG[n]||p.cus.some(c=>c.n==n));p.love=arr(r.love).filter(ok);p.hate=arr(r.hate).filter(n=>ok(n)&&!p.love.includes(n));
 p.log=arr(r.log).map(l=>({t:num(l?.t,0),x:str(l?.x,90)})).slice(0,50);p.used=arr(r.used).map(l=>({t:num(l?.t,0),x:str(l?.x,30),d:int(l?.d,2)})).slice(0,40);
 p.cl=arr(r.cl).map(c=>{c=obj(c);const o={n:str(c.n,12)};for(const k in WI)o[k]=int(c[k],WI[k],W0[k]);for(const k of WC)o[k]=col(c[k],W0[k]);return o}).filter(c=>c.n).slice(0,12);
 p.coup=arr(r.coup).map(c=>({x:str(c?.x,30),c:num(c?.c,30,1,999)})).filter(c=>c.x).slice(0,30);
 p.ate={};for(const[k,v]of Object.entries(obj(r.ate)))if(ok(k))p.ate[k]=num(v,0);p.sou={};SOU.forEach(([n])=>{const v=num(obj(r.sou)[n],0);if(v)p.sou[n]=v});return p}
const look=p=>({...p,sk:SK[p.sk]}); // 畫圖用
let first=0,pets={},notes={},dirty=LS.get('dirty',{}),cur=LS.get('cur',''),me=LS.get('me',''),sound=LS.get('snd',1),db=null,syncing=false,view='home';
for(const[k,v]of Object.entries(obj(LS.get('pets',{}))))pets[k]=norm(v);
const normN=n=>({pet:str(n?.pet,40),x:str(n?.x,300),w:str(n?.w,12),t:num(n?.t,0),b:n?.b?1:0});for(const[k,v]of Object.entries(obj(LS.get('notes',{}))))notes[k]=normN(v);
const keep=()=>{LS.set('pets',pets);LS.set('notes',notes);LS.set('dirty',dirty);LS.set('cur',cur)};
const timers={},busy={};
function save(c,id,wait=900){const k=c+'/'+id;dirty[k]=1;keep();clearTimeout(timers[k]);timers[k]=setTimeout(()=>push(k),wait)}
async function push(k){if(!db)return;if(busy[k]){timers[k]=setTimeout(()=>push(k),600);return}
 const[c,id]=k.split('/'),v=(c=='pets'?pets:notes)[id];busy[k]=1;delete dirty[k];
 try{if(v)await db.doc(k).set(JSON.parse(JSON.stringify(v)));else await db.doc(k).delete()}catch(e){dirty[k]=1;if(!push.told){push.told=1;toast('還沒同步出去，先存在這支手機')}}
 busy[k]=0;keep()}
async function connect(){const d=await parent.APP.db('pet').catch(()=>null);if(!d)return;db=d;syncing=true;
 for(const[c,get,nm]of[['pets',()=>pets,norm],['notes',()=>notes,normN]])db.collection(c).onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length)return;const m=get(),seen={};let ch=0;
  for(const x of s.docs){seen[x.id]=1;const k=c+'/'+x.id;if(!dirty[k]&&!busy[k]){const v=nm(x.data());if(JSON.stringify(v)!=JSON.stringify(m[x.id])){m[x.id]?Object.assign(m[x.id],v):m[x.id]=v;ch=1}}}
  if(!s.metadata?.fromCache)for(const id in m)if(!seen[id]&&!dirty[c+'/'+id]&&!busy[c+'/'+id]){delete m[id];ch=1}
  for(const k in dirty)if(k.startsWith(c+'/')&&!timers[k])push(k);keep();if(c=='pets'&&view=='wait'){cur=mineId()||Object.keys(pets)[0]||'';return cur?show('home'):start()}if(ch&&view!='wait')onRemote()},()=>{syncing=false})}
function onRemote(){if(!pets[cur])cur=Object.keys(pets)[0]||'';if(view=='edit'&&isNew&&first&&cur&&!D.name){first=0;return show('home')}if(view=='edit'||game)return;if(!cur&&!Object.keys(pets).length)return start(true);
 if(view=='home'){if(!$('#stage'))show('home');else{scene();if(!ex)chr();if(panel=='main')draw()}}else if(view=='book'&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))show('book')}
const P0=()=>pets[cur];

/* ---------- 互相養 ---------- */
let side=parent.APP.me=='n'?1:2,pend=0; // 第一隻由 n 養（1），第二隻由 j 養（2）
const idOf=k=>Object.keys(pets).find(i=>pets[i].sd==k),mineId=()=>side&&idOf(side),meId=()=>side&&idOf(3-side);
const vis=()=>!!side&&P0()?.sd==3-side; // 正在看「對方養的我」
const myName=()=>pets[meId()]?.name||parent.APP.P[parent.APP.me],yourName=()=>pets[mineId()]?.name||parent.APP.P[parent.APP.ot()];
const begOf=id=>Object.entries(notes).filter(([,n])=>n.b&&n.pet==id).sort((a,b)=>b[1].t-a[1].t)[0];
function claim(own){const p=P0(),all=Object.keys(pets);if(!p.sd||p.sd==3){const u=all.map(i=>pets[i].sd);p.sd=u.includes(1)?2:1;save('pets',cur,50)}
 side=own?p.sd:3-p.sd;LS.set('side',side);const o=all.find(i=>!pets[i].sd);if(o&&!idOf(3-p.sd)){pets[o].sd=3-p.sd;save('pets',o,50)}home();toast(own?`好，${p.name}是你在養的`:`嗨${p.name}，這隻是對方養的你`)}
function adopt(k){const o=pets[idOf(3-k)];edit(true,false,k);if(o){D.anni=o.anni}const A=parent.APP,own=k==side;D.name=A.P[own?A.ot():A.me];D.owner=A.P[own?A.me:A.ot()];body();prev()}
function duo(){const e=$('#duo'),p=P0();if(!e||!p)return;
 if(!side){e.className='ask1';e.innerHTML=`<p>兩個人可以互相養。你是誰？</p><div class="row"><button class="btn" data-d="own">${p.owner?esc(p.owner)+'，':''}我在養${esc(p.name)}</button><button class="btn o" data-d="me">我就是${esc(p.name)}</button></div>`}
 else{e.className='';const m=mineId(),y=meId(),ex3=Object.keys(pets).filter(i=>i!=m&&i!=y);e.innerHTML=`<button data-d="${m||'new'}" aria-pressed="${cur==m}"><small>我養的</small>${m?esc(pets[m].name):'＋ 養'+esc(yourName())}</button><button data-d="${y||'self'}" aria-pressed="${cur==y}"><small>${y?esc(pets[y].owner||'對方')+'養的':'對方養的'}</small>${y?esc(pets[y].name):'＋ 捏一個我'}</button>`+ex3.map(i=>`<button data-d="${i}" aria-pressed="${cur==i}"><small>一起養的</small>${esc(pets[i].name)}</button>`).join('')}
 e.querySelectorAll('button').forEach(b=>b.onclick=()=>{const d=b.dataset.d;if(d=='own'||d=='me')return claim(d=='own');if(d=='new')return adopt(side);if(d=='self')return adopt(3-side);if(d==cur||game)return;cur=d;keep();ex='';panel='main';washN=0;home()})}
const BEG=['肚子餓了，快來餵我','想被摸頭','幫我洗澡','今天多陪我一點'];
function beg(x){const o=begOf(cur);if(o){delete notes[o[0]];save('notes',o[0],50)}const k=uid();notes[k]={pet:cur,x,w:P0().name,t:now(),b:1};save('notes',k,50);face('love',1800,'hop','hug');say(x);tone([659,784]);draw();parent.APP.tell('pet',`${P0().name}撒嬌：${x}`);toast('送出了')}

/* ---------- 隨時間變化 ---------- */
function tick(p){const t=now();if(!p.t){p.t=t;return}let h=(t-p.t)/36e5;if(h<=0)return;p.t=t;
 if(p.sleep){const need=(100-p.pow)/18,a=Math.min(h,need);p.pow=clamp(p.pow+a*18,0,100);if(h>=need){p.sleep=0}p.full=Math.max(12,p.full-h*2);p.clean=Math.max(10,p.clean-h);if(p.sleep)return;h-=a}
 p.full=Math.max(10,p.full-h*4.200);p.joy=Math.max(12,p.joy-h*3);p.clean=Math.max(6,p.clean-h*2.600);p.pow=Math.max(10,p.pow-h*3.500)}
const lvOf=e=>{let l=1;while(e>=30*l*(l+1))l++;return l};
function gain(p,{exp=0,heart=0,joy=0,full=0,clean=0,pow=0}){const a=lvOf(p.exp);p.exp+=exp;p.heart+=heart;for(const[k,v]of Object.entries({joy,full,clean,pow}))p[k]=clamp(p[k]+v,0,100);
 const b=lvOf(p.exp);if(b>a){p.heart+=20;logs(p,`親密度升到 ${b} 級「${LV[Math.min(b,LV.length)-1]}」`);setTimeout(()=>{toast(`升到 ${b} 級：${LV[Math.min(b,LV.length)-1]}，多了 20 顆愛心`);tone([523,659,784,1047])},700)}}
const logs=(p,x)=>{p.log.unshift({t:now(),x});p.log.length=Math.min(p.log.length,50)};
const wishOf=p=>{let s=0;for(const c of day()+cur)s=(s*31+c.charCodeAt(0))%9973;const o=WISH.filter(w=>w[0]!='love'||p.love.length);return o[s%o.length]};
function did(p,k){if(p.wish!=day()&&wishOf(p)[0]==k){p.wish=day();gain(p,{exp:20,heart:15,joy:10});logs(p,`${p.name}今天的小心願完成了`);setTimeout(()=>toast('小心願完成，多了 15 顆愛心'),1200)}}
const zOf=s=>{const d=parseD(s);if(!d)return null;let y;try{y=+new Intl.DateTimeFormat('en-u-ca-chinese',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(d).find(e=>e.type=='relatedYear').value}catch{}if(!y)y=d.getFullYear()-(d.getMonth()<1||(d.getMonth()==1&&d.getDate()<4)?1:0);return((y-4)%12+12)%12};
const starOf=d=>{const v=(d.getMonth()+1)*100+d.getDate();let n='摩羯座';for(const[a,b]of[[120,'水瓶座'],[219,'雙魚座'],[321,'牡羊座'],[420,'金牛座'],[521,'雙子座'],[622,'巨蟹座'],[723,'獅子座'],[823,'處女座'],[923,'天秤座'],[1024,'天蠍座'],[1123,'射手座'],[1222,'摩羯座']])if(v>=a)n=b;return n};
const isBD=p=>p.bd&&p.bd.slice(5)==day().slice(5);
const until=s=>{const d=parseD(s);if(!d)return null;const t=new Date();t.setHours(12,0,0,0);let n=new Date(t.getFullYear(),d.getMonth(),d.getDate(),12);if(n<t)n=new Date(t.getFullYear()+1,d.getMonth(),d.getDate(),12);return Math.round((n-t)/864e5)};
const since=s=>{const d=parseD(s);if(!d)return null;const t=new Date();t.setHours(12,0,0,0);return Math.round((t-d)/864e5)+1};

/* ---------- 小工具 ---------- */
let tt;function toast(x){const e=$('#toast');e.textContent=x;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,2600)}
let ac;function tone(f,d=.09){if(!sound)return;try{ac??=new(window.AudioContext||window.webkitAudioContext);ac.resume();f.forEach((q,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*d;o.type='triangle';o.frequency.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.11,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d*1.900);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d*2)})}catch{}}
const HEART='M0,10C-16,-1 -9,-12 0,-4C9,-12 16,-1 0,10Z';
const icon=d=>`<svg viewBox="0 0 40 40" aria-hidden="true">${d}</svg>`;
const heartI=`<svg width="17" height="17" viewBox="-13 -12 26 24" aria-hidden="true">${P(HEART,'#C44A32')}</svg>`;

/* ---------- 小窩 ---------- */
const K=1.15,FY=478;let vb={x:0,y:0,w:390,h:460},ex='',exT,panel='main',cat='愛吃的',game=null,washN=0,pose='';
const M={get c(){return SC[P0().z]}};
function home(){const p=P0(),s=M.c;$('#view').innerHTML=`<div id="duo"></div><div id="stage" style="--dk:${s.dk}" class="${isNight()||p.z==3||s.ht?'nt':''}"><svg id="sc" aria-hidden="true"><g id="bg"></g><g id="obj"></g><g id="cr"></g><g id="ch"></g><g id="fr"></g><g id="fx"></g></svg>
<div class="hd"><div><h1></h1><p></p></div><div class="rt"><span class="pill" id="ht"></span></div></div><div id="say" role="status" hidden></div><button class="vh" id="kpat">摸頭</button></div><div id="panel" style="--pl:${s.pl};--dk:${dk2(s.dk)}"></div>`;
 const st=$('#stage');fit();st.onpointerdown=down;st.onpointermove=move;st.onpointerup=st.onpointercancel=()=>{hold=null};$('#kpat').onclick=()=>touch('pat');
 duo();
 scene();chr();draw();ro.disconnect();ro.observe(st);if(isBD(P0()))setTimeout(()=>say('今天我生日！'),600);else if(!P0().sleep&&!P0().walk)setTimeout(()=>{if(view!='home')return;const b=!vis()&&begOf(cur);b?say(b[1].x,3600):idle()},900)}
const dk2=c=>c=='#ffffff'?'#3a3f73':c;
const ro=new ResizeObserver(()=>{if($('#stage'))fit()});
function fit(){const r=$('#stage').getBoundingClientRect();if(!r.width)return;const k=Math.min(r.height/400,r.width/360),w=r.width/k,h=r.height/k;vb={x:195-w/2,y:530-h,w,h,k};$('#sc').setAttribute('viewBox',`${vb.x} ${vb.y} ${w} ${h}`);place()}
function place(){const p=P0(),e=$('#say');if(!p||!e)return;const top=FY+(dims(p).head-62-(p.ears&&p.z==3?46:p.ears?22:0))*K;e.style.top=Math.max(120,(top-vb.y)*vb.k-6)+'px'}
let sceneKey='';
function scene(){const p=P0(),s=M.c,bd=isBD(p);
 const key=[cur,p.z,new Date().getHours(),bd]+'';if(key!=sceneKey||!$('#bg').firstChild){sceneKey=key;$('#bg').innerHTML=s.d()+(p.z==3?'':daylight())+particles(p.z)+(bd?L('M-60,190Q60,250 195,200T450,190','#fff',2.500)+[...Array(15)].map((_,i)=>P(`M${-50+i*34},${205+Math.sin(i*.75)*16}l22,3l-13,24Z`,['#C44A32','#F6C667','#3FA08C','#F0A08C'][i%4])).join(''):'');
 $('#obj').innerHTML=`<g transform="translate(${325},468)"><g class="ob">${s.b()}</g></g>`}
 $('.hd h1').textContent=p.name;const l=lvOf(p.exp),n=since(p.anni);$('.hd p').textContent=`${s.n}・${LV[Math.min(l,LV.length)-1]}`+(n>0?`・第 ${n} 天`:'');
 duo();hearts();place()}
const hearts=()=>{const e=$('#ht');if(e)e.innerHTML=heartI+Math.floor(P0().heart)};
function chr(cls=''){const p=P0(),q=look(p),c=$('#ch');if(!c)return;const d=dims(p);let fr='';
 if(p.walk){c.innerHTML=`<g transform="translate(195,${FY})">`+R(-4,-74,8,74,'#8A5F3C',2)+R(-66,-116,132,56,'#C98F55',8)+R(-60,-110,120,44,'#F7E8C6',5)+`<text x="0" y="-81" text-anchor="middle" font-size="19" fill="#5b3a22" font-family="Huninn,sans-serif">${now()>=p.walk?'回來了！':'散步中'}</text></g>`;$('#fr').innerHTML='';return}
 const o={ex:ex||(p.sleep?'sleep':p.full<22||p.joy<22?'sad':''),party:isBD(p)&&!p.sleep,arm:pose};
 if(p.sleep){c.innerHTML=`<g transform="translate(195,${FY})">${R(-92,-126,184,120,'#A2723F',22)+R(-60,-116,120,60,'#FFFDF6',22)}</g><g transform="translate(195,${FY-42}) scale(${K})"><g transform="translate(0,${-d.neck-22})"><g class="br">${person(q,{...o,half:1})}</g></g></g>`;
  fr=`<g transform="translate(195,${FY})">${P('M-100,14V-34Q-100,-52 -70,-50Q0,-40 70,-50Q100,-52 100,-34V14Z',s2(p))+P('M-100,-26V-34Q-100,-52 -70,-50Q0,-40 70,-50Q100,-52 100,-34V-26Q60,-38 0,-26Q-60,-20 -100,-26Z','#FFFDF6')+[[-60,-6],[-20,2],[24,-8],[64,0]].map(([x,y])=>C(x,y,5,'#ffffff','opacity=".5"')).join('')+R(-106,8,212,14,'#8A5F3C',5)}</g>`+[0,.9,1.800].map((t,i)=>`<g transform="translate(${255+i*7},${FY-150-i*7})"><text class="zz" style="animation-delay:${t}s" font-size="${22+i*4}" fill="#fff" stroke="#3a3f73" stroke-width="4" paint-order="stroke" font-family="Huninn,sans-serif">Z</text></g>`).join('')}
 else if(panel=='wash'){c.innerHTML=`<g transform="translate(195,${FY-30}) scale(${K})"><g transform="translate(0,${-d.neck-30})"><g class="br">${person(q,{...o,ex:ex||'happy',half:1})}</g></g></g>`;
  const r=rnd(7);fr=`<g transform="translate(195,${FY})">${P('M-104,-52H104Q104,14 62,18H-62Q-104,14 -104,-52Z','#FFFDF6')+P('M-104,-52H104L102,-36H-102Z','#E3EBEA')+R(-112,-60,224,14,'#fff',7)+C(-60,22,8,'#F6C667')+C(60,22,8,'#F6C667')+[...Array(12)].map((_,i)=>C(-92+i*17,-62-r()*10,13+r()*7,i%3?'#fff':'#DDF0F2')).join('')+[...Array(washN)].map((_,i)=>C(-60+(i*47)%120,-96-(i*31)%80,7+(i*5)%9,'#ffffff','opacity=".85"')).join('')}</g>`}
 else{const dirt=p.clean<28?[[-34,-8],[28,10],[12,34],[-20,30]].map(([x,y])=>E(x,y+d.head+4,7,4,'#7A5238','opacity=".5"')).join(''):'';
  c.innerHTML=E(195,FY+2,54,9,'#1f2b2c','opacity=".18"')+`<g id="pp" transform="translate(195,${FY}) scale(${K})"><g class="${cls}"><g class="br">${person(q,o)}${dirt}</g></g></g>`}
 $('#fr').innerHTML=fr}
const s2=p=>['#C9553D','#7D9646','#E8933A','#8E7BB5','#3FA08C','#4FAA78','#4E9DB2','#E58A8F','#E3B94E','#F0765A','#2F7F98','#E98B90'][p.z];
function face(e,ms=1500,cls='',po=''){ex=e;pose=po;chr(cls);clearTimeout(exT);exT=setTimeout(()=>{ex='';pose='';if(view=='home'&&!game)chr()},ms)}
let sT;function say(x,ms=2600){const e=$('#say');if(!e)return;e.textContent=x;e.hidden=false;place();clearTimeout(sT);sT=setTimeout(()=>e.hidden=true,ms)}
const talk=(k,p=P0())=>say(p.says.length&&Math.random()<.34?pick(p.says):pick(LINE[k][p.per]));
function idle(){const p=P0();if(p.full<25)say(pick(['肚子扁扁的','你是不是忘記餵我','好餓喔']));else if(p.clean<28)say(pick(['我是不是有點臭','想洗澡']));else if(p.pow<22)say(pick(['眼睛快張不開了','好睏']));else talk('idle',p)}
function fxp(s,x,y,n=1,cls='up'){const g=$('#fx');if(!g)return;for(let i=0;i<n;i++){const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.setAttribute('transform',`translate(${x+(Math.random()-.5)*n*18},${y+(Math.random()-.5)*20})`);e.innerHTML=`<g class="${cls}" style="animation-delay:${i*.09}s">${s}</g>`;g.append(e);setTimeout(()=>e.remove(),1900+i*90)}}
const hearty=(n=3)=>fxp(P(HEART,'#E2524A'),195,FY+(dims(P0()).head-40)*K,n);
const pt=e=>{const r=$('#stage').getBoundingClientRect();return[vb.x+(e.clientX-r.left)/vb.k,vb.y+(e.clientY-r.top)/vb.k]};
let hold=null,lastT=0;
function zone(x,y){const d=dims(P0()),dx=(x-195)/K,dy=(y-FY)/K,hy=dy-d.head;if(Math.abs(dx)<66&&hy>-90&&hy<48)return hy<-6?'pat':'cheek';if(Math.abs(dx)<46&&dy>=d.neck&&dy<-d.leg)return Math.abs(dx)>25?'hand':'belly';if(Math.abs(dx)<34&&dy>=-d.leg&&dy<12)return'foot';return''}
function down(e){if(e.target.closest('button'))return;const p=P0(),[x,y]=pt(e);if(game){game.x=x;hold=[x,y,0];return}
 if(p.walk){if(now()>=p.walk&&!vis())homeAgain();else say('還在外面逛，晚點回來',1800);return}
 hold=[x,y,0];if(panel=='wash')return rub(x,y);const z=zone(x,y);if(z)return touch(z);
 if(Math.abs(x-325)<66&&y>330&&y<490)return play()}
function move(e){if(!hold)return;const[x,y]=pt(e);if(game){game.x=x;return}const q=Math.hypot(x-hold[0],y-hold[1]);hold=[x,y,hold[2]+q];if(panel=='wash'){if(hold[2]>70){hold[2]=0;rub(x,y)}}else if(hold[2]>90&&!P0().walk&&zone(x,y)=='pat'){hold[2]=0;touch('pat')}}
function touch(z){const p=P0();if(panel=='wash'||game||p.walk||now()-lastT<420)return;lastT=now();tick(p);
 if(p.sleep&&vis()){say('zzz⋯⋯',1400);return}
 if(p.sleep){touch.n=(touch.n||0)+1;if(touch.n<3){say(pick(['嗯⋯⋯再五分鐘','不要吵','zzz⋯⋯']),1500);return}touch.n=0;p.sleep=0;gain(p,{joy:-6});face('yuck',1800,'shake');say('被你吵醒了！');draw();save('pets',cur);return}
 if(vis()){face('happy',1400,'hop');say(pick(['那是我耶','摸自己不算啦','叫對方來摸']));return}
 const e={pat:['happy','hop',''],cheek:['wow','',''],belly:['happy','shake','up'],hand:['love','hop','hug'],foot:['wow','shake','']}[z];
 touch.m=(touch.d==day()?touch.m||0:0)+1;touch.d=day();gain(p,{joy:2,exp:touch.m<40?2:0,heart:touch.m<40&&touch.m%4==0?1:0});did(p,z);face(e[0],1500,e[1],e[2]);talk(z);if(z!='foot')hearty(z=='hand'?4:2);tone(z=='pat'?[660,880]:z=='belly'?[700,620,780,680]:[520,700]);meters();save('pets',cur)}
function play(){const p=P0(),s=M.c;if(p.sleep||p.walk)return;const o=$('.ob');o.classList.remove('pop');o.getBoundingClientRect();o.classList.add('pop');if(now()-lastT<900)return;lastT=now();if(!vis())gain(p,{joy:4,exp:2});face('happy',1700,'hop','up');say(s.t);tone([440,554,659]);fxp(P('M0,-9L3,-3L9,0L3,3L0,9L-3,3L-9,0L-3,-3Z','#F6C667'),325,430,4);meters();if(!vis())save('pets',cur)}

/* ---------- 下方面板 ---------- */
const AI={food:FI.bow('#C44A32','#fff'),wash:P('M4,20H36Q36,33 26,33H14Q4,33 4,20Z','#4E9DB2')+R(2,17,36,5,'#fff',2.500)+C(13,12,5,'#fff')+C(22,9,6,'#fff')+C(29,14,4,'#fff')+L('M12,34v3M28,34v3','#2F5D74',3),game:C(20,20,15,'#E2674C')+P('M5,20A15,15 0 0 1 20,5Q14,20 20,35A15,15 0 0 1 5,20Z','#F6C667')+C(20,20,4,'#fff'),walk:P('M6,8H18V22Q30,22 34,28Q36,34 34,34H6Z','#3E7F7C')+R(4,31,32,5,'#F4F1E6',2)+L('M19,16h5M19,21h6','#fff',2),sleep:P('M27,5A16,16 0 1 0 35,27A13,13 0 0 1 27,5Z','#F6C667')+P('M29,10l1.500,3.500l3.500,1.500l-3.500,1.500l-1.500,3.500l-1.500,-3.500l-3.500,-1.500l3.500,-1.500Z','#fff')};
function meters(){const p=P0();tick(p);$$('.mt b').forEach((b,i)=>{const v=p[['full','joy','clean','pow'][i]];b.style.width=v+'%';b.style.background=v<25?'#C44A32':['#F0943A','#E58A8F','#4E9DB2','#7D9646'][i]});hearts();const w=$('.wish'),bg=begOf(cur);if(w&&bg){w.innerHTML=`<b>${esc(bg[1].w||p.name)}</b><span style="flex:1;overflow-wrap:anywhere">${esc(bg[1].x)}</span><button style="min-height:34px;color:var(--c)">知道了</button>`;w.querySelector('button').onclick=()=>{delete notes[bg[0]];save('notes',bg[0],50);meters()}}else if(w){const k=p.wish==day();w.innerHTML=`<b>${k?'今天':'小心願'}</b><span>${k?'心願完成了，明天再許':wishOf(p)[1]}</span>`}}
function draw(){const p=P0(),b=$('#panel');if(!b)return;
 if(vis()){panel='main';const l=p.log[0],g=begOf(cur),own=esc(p.owner||'對方');if(b.contains(document.activeElement)&&document.activeElement.id=='bi2')return meters();
  b.innerHTML=`<div class="mt">${['飽足','心情','乾淨','體力'].map(n=>`<div>${n}<i><b></b></i></div>`).join('')}</div><p style="font-size:15px;line-height:1.35;overflow:hidden;max-height:2.7em">${g?`你說「${esc(g[1].x)}」，${own}還沒看到`:`這是${own}養的你。${l?'最近：'+esc(l.x):''}`}</p><div class="chips">${BEG.map(x=>`<button>${x}</button>`).join('')}</div><div class="row" style="flex-wrap:nowrap"><input type="text" id="bi2" maxlength="40" placeholder="跟${own}撒嬌" aria-label="撒嬌的話"><button class="btn r" id="bs2" style="flex:none">送出</button></div>`;
  b.querySelectorAll('.chips button').forEach((e,i)=>e.onclick=()=>beg(BEG[i]));$('#bs2').onclick=()=>{const x=$('#bi2').value.trim();if(!x)return toast('先寫一句話');$('#bs2').focus();beg(x)};meters();return}
 if(panel=='main'||p.walk||(p.sleep&&panel!='main')){if(p.walk||p.sleep)panel='main';
  if(p.walk){const back=now()>=p.walk;b.innerHTML=`<div class="ask"><p>${back?`${esc(p.name)}散步回來了，好像帶了東西`:`${esc(p.name)}去${WALK[p.wk][0]}散步，還要 <span id="wl"></span>`}</p><div class="row"><button class="btn ${back?'r':'o'}" id="wb">${back?'開門':'叫'+p.call+'先回來'}</button></div></div>`;$('#wb').onclick=()=>homeAgain();wl();return}
  b.innerHTML=`<div class="mt">${['飽足','心情','乾淨','體力'].map(n=>`<div>${n}<i><b></b></i></div>`).join('')}</div><div class="wish"></div><div class="acts">${[['food','餵食'],['wash','洗澡'],['game','接食物'],['walk','散步'],['sleep',p.sleep?'叫醒':'睡覺']].map(([k,n])=>`<button data-a="${k}">${icon(AI[k])}${n}</button>`).join('')}</div><button class="aro" data-a="scent"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path d="M6,23q-5,-5 0,-10t0,-10M13,23q-5,-5 0,-10t0,-10M20,23q-5,-5 0,-10t0,-10"/></svg>散播${p.call}的香味</button>`;
  b.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>act(e.dataset.a));meters();return}
 const top=(t,x='')=>`<div class="ph"><h2>${t}</h2>${x}<button class="btn o" id="bk">好了</button></div>`,bk=()=>$('#bk').onclick=()=>{panel='main';washN=0;chr();draw()};
 if(panel=='food'){const cats=['愛吃的',...CATS,'自己加的','討厭的'];const L0=cat=='愛吃的'?p.love:cat=='討厭的'?p.hate:cat=='自己加的'?p.cus.map(c=>c.n):FOOD[cat];
  b.innerHTML=top('要餵什麼')+`<div class="chips">${cats.map(c=>`<button aria-pressed="${c==cat}">${c}</button>`).join('')}</div>${L0.length?`<div class="tray">${L0.map(n=>fcard(p,n)).join('')}</div>`:`<div class="ask"><p style="font-size:16px">這裡還沒有東西，去加幾樣吧</p><div class="row"><button class="btn" id="tof">打開食物清單</button></div></div>`}`;bk();
  b.querySelectorAll('.chips button').forEach((e,i)=>e.onclick=()=>{const s=$('#panel .chips').scrollLeft;cat=cats[i];draw();$('#panel .chips').scrollLeft=s});b.querySelectorAll('.fd').forEach((e,i)=>e.onclick=()=>feed(L0[i]));if($('#tof'))$('#tof').onclick=()=>show('food');return}
 if(panel=='wash'){b.innerHTML=top('洗澡中')+`<div class="ask"><p>在${p.call}身上搓一搓</p><div class="mt" style="display:block"><i style="height:14px"><b id="wp" style="background:#4E9DB2;width:${washN/12*100}%"></b></i></div><div class="row"><button class="btn o" id="rb">搓一下</button></div></div>`;bk();$('#rb').onclick=()=>rub(195,FY-120);return}
 if(panel=='walk'){b.innerHTML=top('要去哪裡散步')+`<div class="ask"><div class="row">${WALK.map(([n,m])=>`<button class="btn">${n} ${m} 分鐘</button>`).join('')}</div><p style="font-size:15px;color:#566263">走越遠，越容易帶沒看過的東西回來。</p></div>`;bk();b.querySelectorAll('.ask .btn').forEach((e,i)=>e.onclick=()=>{p.walk=now()+WALK[i][1]*6e4;p.wk=i;gain(p,{pow:-8});did(p,'walk');logs(p,`${p.name}去${WALK[i][0]}散步`);panel='main';tone([523,440,392]);save('pets',cur);$('#say').hidden=true;chr();draw()})}}
const fcard=(p,n)=>`<button class="fd ${p.love.includes(n)?'l':p.hate.includes(n)?'h':''}">${ficon(p,n)}<span>${esc(n)}</span>${p.love.includes(n)?`<u><svg viewBox="-13 -12 26 24">${P(HEART,'#C44A32')}</svg></u>`:p.hate.includes(n)?`<u><svg viewBox="0 0 20 20">${L('M5,5L15,15M15,5L5,15','#566263',3.500)}</svg></u>`:''}</button>`;
const wl=()=>{const e=$('#wl'),p=P0();if(!e||!p)return;const s=Math.max(0,Math.ceil((p.walk-now())/1000));e.textContent=`${Math.floor(s/60)}:${pad(s%60)}`;if(!s){chr();draw()}};
function act(k){const p=P0();tick(p);if(p.sleep&&k!='sleep'&&k!='scent'){say('zzz⋯⋯',1400);return}
 if(k=='sleep'){if(p.sleep){p.sleep=0;face('wow',1400,'hop');say(p.pow>80?'睡得好飽':'還想再睡')}else{p.sleep=now();ex='';touch.n=0;tone([392,330,262],.16);say('晚安，你也早點睡')}save('pets',cur);chr();draw();return}
 if(k=='game')return startGame();if(k=='scent')return scent();if(k=='food'&&cat=='愛吃的'&&!p.love.length)cat=CATS[0];
 panel=k;if(k=='wash'){washN=0;chr()}draw()}

/* ---------- 餵食 ---------- */
let eating=0;
function feed(n){const p=P0();if(eating||now()-lastT<300)return;tick(p);if(p.full>=97){say(pick(['吃不下了啦','肚子要爆炸了','留著等一下吃']));face('yuck',1200);return}
 if(p.hate.includes(n)){const b=$('#panel');b.innerHTML=`<div class="ask"><div class="row" style="flex-wrap:nowrap;justify-content:center">${`<div style="width:56px;flex:none">${ficon(p,n)}</div>`}<p style="text-align:left">${esc(n)}是${esc(p.name)}討厭的，真的要餵？</p></div><div class="row"><button class="btn r">硬餵一口</button><button class="btn y">幫${p.call}挑掉</button><button class="btn o">算了</button></div></div>`;
  face('yuck',2200,'shake');say('⋯⋯那是什麼味道');const[a,c,d]=b.querySelectorAll('.btn');a.onclick=()=>{draw();fly(n,()=>{if(Math.random()<.5){gain(p,{joy:-9,full:1});face('yuck',2200,'shake');say(pick(SPIT));fxp(`<svg width="26" height="26" viewBox="0 0 40 40">${fsvg(p,n)}</svg>`,230,FY+(dims(p).head+20)*K,2);logs(p,`硬餵${n}，被${p.name}吐出來`);tone([220,180],.14)}else{gain(p,{joy:-4,full:9,exp:4});p.ate[n]=(p.ate[n]||0)+1;face('sad',2200);say(pick(EATB));logs(p,`${p.name}含淚吃了${n}`);tone([330,294,262])}done()})};
  c.onclick=()=>{draw();gain(p,{joy:9,heart:3,exp:6});face('love',2200,'hop');say(`${n}都挑掉了，你最好了`);hearty(5);logs(p,`幫${p.name}把${n}挑掉了`);tone([659,784,988]);done()};d.onclick=draw;return}
 const lv=p.love.includes(n);fly(n,()=>{gain(p,lv?{full:15,joy:12,heart:3,exp:8,clean:-1}:{full:13,joy:3,heart:1,exp:4,clean:-1});p.ate[n]=(p.ate[n]||0)+1;face('chew',1100);tone([300,360,300,360],.13);
  setTimeout(()=>{if(view!='home')return;face(lv?'love':'happy',1700,lv?'hop':'');say(lv?(Math.random()<.5?n:'')+pick(LOVEF):pick(OKF));if(lv){hearty(5);tone([659,784,988,1175])}},1000);if(lv){logs(p,`餵了愛吃的${n}`);did(p,'love')}done()})}
const done=()=>{meters();save('pets',cur)};
function fly(n,cb){eating=1;const p=P0(),g=document.createElementNS('http://www.w3.org/2000/svg','g'),y1=FY+(dims(p).head+26)*K,y0=vb.y+vb.h+20;g.innerHTML=`<svg x="-24" y="-24" width="48" height="48" viewBox="0 0 40 40">${fsvg(p,n)}</svg>`;$('#fx').append(g);const t0=performance.now();
 const f=t=>{const u=Math.min(1,(t-t0)/520),e=1-(1-u)**2;g.setAttribute('transform',`translate(${250-55*e},${y0+(y1-y0)*e-Math.sin(u*3.140)*24}) scale(${u<.8?1.150:1.150-(u-.8)*3.500})`);if(u<1&&g.isConnected)requestAnimationFrame(f);else{g.remove();eating=0;if(view=='home')cb()}};requestAnimationFrame(f)}

/* ---------- 洗澡 ---------- */
function rub(x,y){if(panel!='wash')return;washN++;fxp(C(0,0,9,'#ffffff','opacity=".9"')+C(-3,-3,2.500,'#CFE6EA'),x,y,2);tone([700+Math.random()*300],.06);const p=P0();if($('#wp'))$('#wp').style.width=washN/12*100+'%';
 if(washN%3==0){chr();if(washN<12)say(pick(['泡泡跑進眼睛了','那邊那邊','水溫剛好','背後也要']),1500)}
 if(washN>=12){washN=0;panel='main';gain(p,{clean:100,joy:8,heart:3,exp:10});logs(p,`幫${p.name}洗了澡`);did(p,'wash');draw();face('happy',2200,'hop','up');say('香香的，你聞聞看');hearty(4);tone([523,659,784]);save('pets',cur)}}

/* ---------- 散步 ---------- */
function homeAgain(){const p=P0(),back=now()>=p.walk;p.walk=0;if(back){const r=[.7,1,1][p.wk],nw=SOU.filter(s=>!p.sou[s[0]]);const s=Math.random()<[.4,.7,1][p.wk]&&nw.length?pick(nw):Math.random()<r?pick(SOU):null;
  gain(p,{joy:14,exp:[6,14,30][p.wk],heart:[2,6,15][p.wk],clean:-10});if(s){p.sou[s[0]]=(p.sou[s[0]]||0)+1;logs(p,`${p.name}散步撿到${s[0]}送你`);setTimeout(()=>{say(`這個${s[0]}送你`,3600);fxp(`<svg x="-30" y="-30" width="60" height="60" viewBox="0 0 40 40">${s[1]}</svg>`,195,FY+(dims(p).neck+20)*K,1)},300)}else say('外面好熱鬧，下次一起去')}else say('好啦我回來了');
 save('pets',cur);draw();face('happy',2600,'hop','up');tone([523,659,784])}

/* ---------- 香味 ---------- */
function scent(){const p=P0();if($('#aroma'))return;const bad=p.clean<25,c=bad?'#8C8A3A':(SCT.find(s=>s[0]==p.scent)||[0,'#F0A0B0'])[1],a=document.createElement('div');a.id='aroma';const S=$('#stage'),oy=p.walk?S.offsetHeight*.7:(FY+dims(p).neck*K-vb.y)*vb.k,W=$('#app').offsetWidth,H=$('#app').offsetHeight,ln=c=='#FFF3E0'?'#E8C9A0':dk(c,.08);let h='';
 for(let i=0;i<14;i++){const t=i/14*6.283,r=.55+Math.random()*.6;h+=`<i style="left:50%;top:${oy}px;background:${c};--x:${Math.cos(t)*W*.6*r}px;--y:${Math.sin(t)*H*.6*r}px;animation-delay:${Math.random()*.7}s"></i>`}
 for(let i=0;i<18;i++){const t=i/18*6.283+.2,r=.6+Math.random()*.5;h+=`<svg viewBox="0 0 60 110" style="left:50%;top:${oy}px;--x:${Math.cos(t)*W*.52*r}px;--y:${Math.sin(t)*H*.56*r}px;--r:${(Math.random()-.5)*60}deg;animation-delay:${Math.random()*.9}s">${L('M30,104q-24,-24 0,-48t0,-48',ln,8)+L('M30,104q-24,-24 0,-48t0,-48','#fff',3,'opacity=".7"')}</svg>`;h+=`<em style="left:50%;top:${oy}px;background:${bad?'#6B6A2A':'#fff'};--x:${Math.cos(t+.3)*W*.55}px;--y:${Math.sin(t+.3)*H*.55}px;--r:260deg;animation-delay:${Math.random()}s"></em>`}
 a.innerHTML=h+`<p style="top:${Math.max(76,oy-190*vb.k)}px"></p>`;a.querySelector('p').textContent=bad?`${p.name}的⋯⋯臭味`:`${p.name}牌・${p.scent}香`;$('#app').append(a);setTimeout(()=>a.remove(),4300);
 $('#say').hidden=true;const g=$('#cr');g.innerHTML=[0,1,2,3,4].map(i=>{const x=[62,112,284,28,362][i],y=[FY+16,FY+38,FY+40,FY+50,FY+44][i],l=i<2||i==3;return`<g class="cw" transform="translate(${bad?x:l?-90:480},${y})"><g transform="scale(${.4})"><g class="hop" style="animation-iteration-count:infinite;animation-duration:.6s;animation-delay:${i*.1}s"><g transform="translate(0,-45)">${E(0,52,30,16,CB[p.z])+critter(p.z,bad?'x':'')}</g></g></g></g>`}).join('');
 const cs=[...g.children],t0=performance.now(),mv=t=>{const u=(t-t0)/4300;cs.forEach((e,i)=>{const x=[62,112,284,28,362][i],y=[16,38,40,50,44][i]+FY,l=i<2||i==3,off=l?vb.x-60:vb.x+vb.w+60,k=bad?clamp(u*2.500-.3,0,1):1-clamp(u*3.200-i*.1,0,1);e.setAttribute('transform',`translate(${x+(off-x)*k*k},${y})`)});if(u<1&&g.isConnected)requestAnimationFrame(mv);else if(g.isConnected)setTimeout(()=>{if($('#cr')==g)g.innerHTML=''},bad?0:3500)};requestAnimationFrame(mv);
 if(bad){tone([200,170,140],.2);if(!p.walk&&!p.sleep){face('yuck',3000);setTimeout(()=>say('先幫我洗澡啦'),3000)}gain(p,{joy:-2})}else{tone([523,587,659,784,880,1047],.12);const first=now()-p.aro>6e5;if(first){p.aro=now();gain(p,{joy:12,exp:8,heart:2});logs(p,`整間都是${p.name}的味道`)}did(p,'scent');if(!p.walk&&!p.sleep){face('happy',3200,'hop','up');setTimeout(()=>view=='home'&&say(pick(['有聞到我嗎','這樣你就會想我了','過來，靠近一點聞','大家都跑來了'])),3300)}}
 meters();save('pets',cur)}

/* ---------- 接食物 ---------- */
function startGame(){const p=P0();if(p.pow<14){say('沒力氣玩了，先讓我睡一下');return}panel='main';const all=Object.keys(CATALOG),good=p.love.length?p.love:all.filter(n=>!p.hate.includes(n)).sort(()=>Math.random()-.5).slice(0,8),bad=p.hate.length?p.hate:['蒜頭','苦瓜','辣椒'].filter(n=>!p.love.includes(n));
 $('#say').hidden=true;$('.hd').hidden=true;$('#obj').style.display='none';ex='';chr();const h=document.createElement('div');h.id='gm';$('#stage').append(h);
 $('#panel').innerHTML=`<div class="ask"><p>左右拖，接住愛吃的，閃開討厭的</p><div class="row" style="flex-wrap:nowrap;justify-content:center"><button class="btn" id="gl" aria-label="往左" style="width:30%;font-size:24px">←</button><button class="btn o" id="gq">不玩了</button><button class="btn" id="gr" aria-label="往右" style="width:30%;font-size:24px">→</button></div></div>`;
 game={x:195,px:195,s:0,t:30,it:[],nx:0,n:0};const g=game;let last=performance.now(),kd=0;for(const[i,d]of[['#gl',-1],['#gr',1]]){const e=$(i);e.onpointerdown=()=>kd=d;e.onpointerup=e.onpointerleave=e.onpointercancel=()=>kd=0;e.onkeydown=v=>{if(v.key==' '||v.key=='Enter')g.x+=d*40}}
 onkeydown=e=>{if(!game)return;if(e.key=='ArrowLeft')g.x-=34;if(e.key=='ArrowRight')g.x+=34};$('#gq').onclick=()=>end(true);
 const end=q=>{if(game!=g)return;game=null;onkeydown=null;h.remove();$('.hd').hidden=false;$('#obj').style.display='';$('#fx').innerHTML='';const s=Math.max(0,g.s);if(!q||s>4){gain(p,{joy:Math.min(24,s*1.500),exp:Math.min(30,s*2),heart:Math.min(12,s/2|0),pow:-12,full:Math.min(12,s/2)});logs(p,`接食物拿了 ${s} 分`);did(p,'game')}chr();draw();if(!q){face(s>9?'love':'happy',2400,'hop','up');say(s>17?`${s} 分，我太厲害了吧`:s>9?`${s} 分，再玩一次`:`${s} 分，剛剛是熱身`);tone([523,659,784,1047])}save('pets',cur)};
 const loop=t=>{if(game!=g||!h.isConnected)return;const dt=Math.min(.05,(t-last)/1000);last=t;g.t-=dt;if(g.t<=0)return end();h.innerHTML=`<span>${g.s} 分・${Math.ceil(g.t)} 秒</span>`;
  const lo=vb.x+45,hi=vb.x+vb.w-45;g.x=clamp(g.x+kd*330*dt,lo,hi);g.px+=(g.x-g.px)*Math.min(1,dt*14);const pp=$('#pp');if(pp)pp.setAttribute('transform',`translate(${g.px},${FY}) scale(${K}) rotate(${clamp((g.x-g.px)*.08,-9,9)})`);
  g.nx-=dt;if(g.nx<=0){g.nx=Math.max(.36,.85-(30-g.t)*.016);const b=Math.random()<.32&&bad.length,n=pick(b?bad:good),e=document.createElementNS('http://www.w3.org/2000/svg','g');e.innerHTML=(b?C(0,0,29,'#4d5655','opacity=".55"'):C(0,0,29,'#ffffff','opacity=".8"'))+`<svg x="-22" y="-22" width="44" height="44" viewBox="0 0 40 40">${fsvg(p,n)}</svg>`;$('#fx').append(e);g.it.push({e,b,x:lo+Math.random()*(hi-lo),y:vb.y-30,v:120+Math.random()*60+(30-g.t)*4.500})}
  const hy=FY+(dims(p).head-10)*K;g.it=g.it.filter(o=>{o.y+=o.v*dt;o.e.setAttribute('transform',`translate(${o.x},${o.y})`);if(Math.abs(o.x-g.px)<58&&Math.abs(o.y-hy)<44){o.e.remove();g.s+=o.b?-2:1;ex=o.b?'yuck':'happy';chr();clearTimeout(exT);exT=setTimeout(()=>{ex='';if(game==g)chr()},450);tone(o.b?[190]:[784,988],.06);return false}if(o.y>FY+30){o.e.remove();return false}return true});requestAnimationFrame(loop)};clearTimeout(exT);requestAnimationFrame(loop)}

/* ---------- 食物清單 ---------- */
let fcat=CATS[0],cs=0;
function foods(root,p,ch){const cats=[...CATS,'自己加的'];const list=()=>{const q=root.querySelector('#fq').value.trim(),L0=q?[...Object.keys(CATALOG),...p.cus.map(c=>c.n)].filter(n=>n.includes(q)):fcat=='自己加的'?p.cus.map(c=>c.n):FOOD[fcat],g=root.querySelector('#fg');
  g.innerHTML=L0.map(n=>fcard(p,n)).join('')||`<p class="emp" style="grid-column:1/-1">${q?`清單裡沒有「${esc(q)}」，按上面的按鈕就會加進去。`:'還沒有自己加的食物。'}</p>`;g.querySelectorAll('.fd').forEach((e,i)=>e.onclick=()=>{const n=L0[i],l=p.love.includes(n),h=p.hate.includes(n);p.love=p.love.filter(x=>x!=n);p.hate=p.hate.filter(x=>x!=n);if(!l&&!h)p.love.push(n);else if(l)p.hate.push(n);ch();const y=e.closest('.eb,.page').scrollTop;list();sum();root.querySelectorAll('#fg .fd')[i]?.focus({preventScroll:true})});
  root.querySelector('#cp').hidden=!q||!!CATALOG[q]||p.cus.some(c=>c.n==q)};
 const sum=()=>{root.querySelector('#fs').innerHTML=[['love','愛吃'],['hate','討厭']].map(([k,t])=>`<p style="font-size:15px;margin-top:6px;overflow-wrap:anywhere"><span style="color:${k=='love'?'#C44A32':'#566263'}">${t} ${p[k].length} 樣</span> ${esc(p[k].join('、'))}</p>`).join('')};
 root.innerHTML=`<div class="f">打字找食物，清單沒有的也能自己加</div><input type="text" id="fq" maxlength="12" placeholder="例如 香菜、麻辣鍋" aria-label="食物名字"><div id="cp" hidden><div class="f">新食物長什麼樣子</div><div class="ops" id="cg">${CUS.map((c,i)=>`<button aria-pressed="${i==cs}">${icon(FI[c[1]](c[2],c[3])).replace('<svg','<svg style="height:40px"')}${c[0]}</button>`).join('')}</div></div><div class="row" style="margin-top:10px"><button class="btn r" id="fl">加到愛吃</button><button class="btn o" id="fh">加到討厭</button></div><div id="fs"></div><div class="f">點一下是愛吃，再點一下是討厭，第三下取消</div><div class="chips" id="fc" style="margin:4px 0 10px">${cats.map(c=>`<button aria-pressed="${c==fcat}">${c}</button>`).join('')}</div><div class="grid" id="fg"></div>`;
 const q=root.querySelector('#fq');q.oninput=list;root.querySelectorAll('#cg button').forEach((e,i)=>e.onclick=()=>{cs=i;root.querySelectorAll('#cg button').forEach((x,j)=>x.setAttribute('aria-pressed',j==i))});root.querySelectorAll('#fc button').forEach((e,i)=>e.onclick=()=>{fcat=cats[i];q.value='';root.querySelectorAll('#fc button').forEach((x,j)=>x.setAttribute('aria-pressed',j==i));list()});
 for(const[id,k,o]of[['#fl','love','hate'],['#fh','hate','love']])root.querySelector(id).onclick=()=>{const n=q.value.trim();if(!n){toast('先打食物的名字');q.focus();return}if(!CATALOG[n]&&!p.cus.some(c=>c.n==n))p.cus.push({n,s:cs});p[o]=p[o].filter(x=>x!=n);if(!p[k].includes(n))p[k].push(n);q.value='';ch();list();sum();toast(`${n}放進${k=='love'?'愛吃':'討厭'}了`)};list();sum()}
function foodPage(){const p=P0(),t=Object.entries(p.ate).sort((a,b)=>b[1]-a[1]).slice(0,8);$('#view').innerHTML=`<div class="page"><div class="sh" style="--dk:${dk2(M.c.dk)}"><h2>${esc(p.name)}的菜單</h2><p>一共 ${Object.keys(CATALOG).length} 種原型食物，標好愛吃和討厭的</p></div><div class="sec" id="fd"></div>${t.length?`<div class="sec"><h3>最常被餵的</h3><div class="grid">${t.map(([n,c])=>`<div class="fd">${ficon(p,n)}<span>${esc(n)}<br>${c} 次</span></div>`).join('')}</div></div>`:''}</div>`;foods($('#fd'),p,()=>save('pets',cur))}

/* ---------- 小本子 ---------- */
const when=t=>{const d=new Date(t);return`${d.getMonth()+1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`};
function book(){const p=P0(),n=since(p.anni),b=until(p.bd),a=until(p.anni),ns=Object.entries(notes).filter(([,x])=>x.pet==cur&&!x.b).sort((x,y)=>y[1].t-x[1].t),cp=[...COUP.map(([x,c])=>({x,c})),...p.coup];
 $('#view').innerHTML=`<div class="page"><div class="sh" style="--dk:${dk2(M.c.dk)}"><h2>小本子</h2><p>紙條、兌換券，還有${esc(p.name)}撿回來的東西</p></div>
<div class="big"><div><b>${n>0?n:'–'}</b><span>${n>0?'在一起的天數':'還沒填在一起的日期'}</span></div><div><b>${a??'–'}</b><span>天後紀念日</span></div><div><b>${b??'–'}</b><span>${b===0?'今天生日':'天後生日'}</span></div></div>
<div class="paper" style="margin-top:0"><h3 style="font-size:20px;color:#7a3a1e;margin-bottom:8px">貼一張紙條</h3><textarea id="nt" rows="3" maxlength="300" placeholder="寫給對方看的"></textarea><div class="row" style="margin-top:8px;flex-wrap:nowrap"><input type="text" id="nw" maxlength="12" placeholder="你的名字" aria-label="你的名字"><button class="btn r" id="ns" style="flex:none">貼上去</button></div>${ns.map(([k,x])=>`<div class="note">${esc(x.x)}<small><span>${esc(x.w||'沒署名')}・${when(x.t)}</span><button data-n="${esc(k)}">撕掉</button></small></div>`).join('')}</div>
<div class="sec"><h3>兌換券</h3><p class="emp">照顧${esc(p.name)}會存到愛心，換真的可以用的券。現在有 ${Math.floor(p.heart)} 顆。</p>${cp.map((c,i)=>`<div class="li"><span>${esc(c.x)}<small>${c.c} 顆愛心</small></span>${i>=COUP.length?`<button data-dc="${i-COUP.length}" aria-label="刪除這張券" style="width:44px;color:#566263">刪除</button>`:''}<button class="btn ${p.heart>=c.c?'y':'o'}" data-c="${i}">兌換</button></div>`).join('')}<div class="row" style="margin-top:12px;flex-wrap:nowrap"><input type="text" id="cx" maxlength="30" placeholder="自己寫一張券" aria-label="券的內容"><input type="number" id="cc" min="1" max="999" value="30" aria-label="需要幾顆愛心" style="width:84px;flex:none"><button class="btn" id="ca" style="flex:none">新增</button></div>
${p.used.length?`<h3 style="margin-top:22px">手上的券</h3>${p.used.map((c,i)=>`<div class="li"><span style="${c.d?'text-decoration:line-through;color:#566263':''}">${esc(c.x)}<small>${when(c.t)} 換的</small></span><button class="btn o" data-u="${i}">${c.d?'還沒用':'用掉了'}</button></div>`).join('')}`:''}</div>
<div class="sec"><h3>散步撿回來的</h3><div class="sou">${SOU.map(([n,d])=>`<div class="${p.sou[n]?'':'no'}">${icon(d)}${p.sou[n]?`${n}${p.sou[n]>1?' ×'+p.sou[n]:''}`:'還沒撿到'}</div>`).join('')}</div></div>
<div class="sec"><h3>最近發生的事</h3>${p.log.slice(0,20).map(l=>`<div class="li"><span>${esc(l.x)}<small>${when(l.t)}</small></span></div>`).join('')||'<p class="emp">還沒發生什麼事，去摸摸頭吧。</p>'}</div>
<div class="sec"><h3>設定</h3><div class="row"><button class="btn o" id="so">聲音：${sound?'開':'關'}</button><button class="btn o" id="np">一起多養一隻</button></div><p class="emp" style="margin-top:14px">${syncing?'資料會自動同步到兩支手機。':'現在只存在這支手機。要搬到另一支，就複製下面的搬家碼。'}</p><div class="row" style="margin-top:8px"><button class="btn o" id="bc">複製${esc(p.name)}的搬家碼</button></div><textarea id="bx" rows="3" style="margin-top:8px;font-size:16px" placeholder="把搬家碼貼在這裡" aria-label="搬家碼"></textarea><div class="row" style="margin-top:8px"><button class="btn o" id="bi">用搬家碼接回家</button><button class="btn o" id="rm" style="color:#C44A32;box-shadow:inset 0 0 0 1.5px #C44A32">送走${esc(p.name)}</button></div></div></div>`;
 const re=()=>{const y=$('.page').scrollTop;book();$('.page').scrollTop=y},v=$('#view');$('#nw').value=me;$('#nt').value=LS.get('nt','');$('#nt').oninput=e=>LS.set('nt',e.target.value);
 $('#ns').onclick=()=>{const x=$('#nt').value.trim();me=$('#nw').value.trim();LS.set('me',me);if(!x)return toast('先寫點什麼');const k=uid();notes[k]={pet:cur,x,w:me,t:now()};parent.APP.tell('pet',`${P0().name}那裡多了一張紙條：${x}`);LS.set('nt','');$('#nt').value='';save('notes',k,50);re()};
 v.querySelectorAll('[data-n]').forEach(e=>e.onclick=()=>{if(e.dataset.s){delete notes[e.dataset.n];save('notes',e.dataset.n,50);re()}else{e.dataset.s=1;e.textContent='確定撕掉'}});
 v.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{const c=cp[e.dataset.c];if(vis())return toast(`這些愛心是${p.owner||'對方'}照顧你存的，要由對方來換`);if(p.heart<c.c)return toast(`還差 ${Math.ceil(c.c-p.heart)} 顆愛心`);p.heart-=c.c;p.used.unshift({x:c.x,t:now(),d:0});logs(p,`換了一張「${c.x}」`);tone([784,988,1175]);save('pets',cur);re();toast(`換到「${c.x}」`)});
 v.querySelectorAll('[data-dc]').forEach(e=>e.onclick=()=>{p.coup.splice(+e.dataset.dc,1);save('pets',cur);re()});v.querySelectorAll('[data-u]').forEach(e=>e.onclick=()=>{const u=p.used[e.dataset.u];u.d=u.d?0:1;save('pets',cur);re()});
 $('#ca').onclick=()=>{const x=$('#cx').value.trim();if(!x)return toast('先寫券的內容');p.coup.push({x,c:clamp(+$('#cc').value||30,1,999)});save('pets',cur);re()};
 $('#so').onclick=e=>{sound=sound?0:1;LS.set('snd',sound);e.target.textContent='聲音：'+(sound?'開':'關');tone([660])};$('#np').onclick=()=>edit(true,false,3);
 $('#bc').onclick=async()=>{const s=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(p))));try{await navigator.clipboard.writeText(s);toast('複製好了，傳給另一支手機')}catch{$('#bx').value=s;$('#bx').select();toast('長按下面的文字複製')}};
 $('#bi').onclick=()=>{try{const q=norm(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob($('#bx').value.trim()),c=>c.charCodeAt(0)))));if(!q.name)throw 0;const k=uid();pets[k]=q;cur=k;save('pets',k,50);toast(`${q.name}到家了`);show('home')}catch{toast('這串搬家碼讀不出來，再複製一次看看')}};
 $('#rm').onclick=e=>{const b=e.target;if(!b.dataset.s){b.dataset.s=1;b.textContent='確定送走，救不回來';return}const id=cur;delete pets[id];for(const k in notes)if(notes[k].pet==id){delete notes[k];save('notes',k,50)}save('pets',id,50);cur=Object.keys(pets)[0]||'';keep();cur?show('home'):start(true)}}

/* ---------- 造型 ---------- */
const TABS=['基本','臉','痣','頭髮','衣服','配件','食物','個性'];let D=null,tab=0,isNew=false,ms=0,wt=0;
function edit(n,keepD,k){isNew=n;if(!keepD)pend=n?k||0:0;if(!keepD){D=n?norm({}):norm(JSON.parse(JSON.stringify(P0())));tab=0}view='edit';$('#nav').hidden=n;marks();
 $('#view').innerHTML=`<div class="pv"><svg id="pv" role="img" aria-label="造型預覽"></svg><h1>${n?({1:'養對方',2:'養對方'}[pend]?(pend==side?'養'+esc(yourName()):'捏一個自己'):'我家那隻'):'換造型'}</h1><p id="ph"></p></div><div class="etab chips">${TABS.map(t=>`<button>${t}</button>`).join('')}</div><div class="eb" id="eb"></div><div class="go">${n&&!Object.keys(pets).length?'':'<button class="btn o" id="ec">取消</button>'}<button class="btn r" id="es">${n?'帶回家養':'存起來'}</button></div>`;
 $$('.etab button').forEach((e,i)=>e.onclick=()=>{tab=i;tabs()});if($('#ec'))$('#ec').onclick=()=>show('home');$('#es').onclick=fin;$('#pv').onclick=mole;tabs()}
function fin(){if(!D.name.trim()){tab=0;tabs();toast('先幫'+D.call+'取個名字');$('#e_name').focus();return}D.name=D.name.trim();D.owner=D.owner.trim();
 if(isNew){const k=uid();D.sd=pend||(idOf(side)?3:side);pend=0;D.t=D.born=now();logs(D,`${D.name}搬進${SC[D.z].n}了`);pets[k]=D;cur=k}else{const o=P0();for(const k of['full','joy','clean','pow','t','exp','heart','ate','log','sou','coup','used','sleep','walk','wk','wish','aro','born'])D[k]=o[k];pets[cur]=D}
 if(D.owner){me=D.owner;LS.set('me',me)}save('pets',cur,50);const n=isNew;D=null;show('home');tone([523,659,784,1047]);if(n)setTimeout(()=>{face('love',2400,'hop','up');say('以後就請你照顧了',3200)},500)}
const tabs=()=>{$$('.etab button').forEach((e,i)=>{e.setAttribute('aria-pressed',i==tab);if(i==tab)e.parentNode.scrollTo({left:e.offsetLeft-120,behavior:'smooth'})});body();$('#eb').scrollTop=0;prev()};
const zoom=()=>tab>0&&tab<4;
function prev(){const s=$('#pv');if(!s)return;const q=look(D),c=SC[D.z],d=dims(D);$('.pv').style.setProperty('--dk',zoom()?dk2(c.dk):c.dk);$('.pv h1').hidden=zoom();$('#ph').style.cssText=zoom()?'top:calc(14px + env(safe-area-inset-top,0px));max-width:24%':'';$('.pv').style.background=c.pl;
 if(zoom()){s.setAttribute('viewBox',tab==3?'-130 -112 260 236':'-115 -98 230 156');s.innerHTML=R(-900,-600,1800,1500,c.pl)+(tab==3?`<g transform="translate(0,0)">${hairBack(D.ba,D.hc)+R(-9,36,18,40,dk(q.sk,.12))+P('M-48,140V84Q-46,54 0,54Q46,54 48,84V140Z',D.tc)}</g>`:hairBack(D.ba,D.hc))+head(tab==2?{...q,gl:0}:q)}
 else{const H=300;s.setAttribute('viewBox',`-20 ${500-H} 430 ${H}`);s.innerHTML=c.d()+E(195,480,54,9,'#1f2b2c','opacity=".18"')+`<g transform="translate(195,478)">${person(q,{arm:tab==4||tab==5?'':'up'})}</g>`+L(`M290,478V${478-(d.leg+d.tor+90)}m-6,0h12`,'#fff',3)+`<text x="304" y="${484-(d.leg+d.tor+90)}" font-size="17" fill="${dk2(c.dk)}" stroke="#fff" stroke-width="4" paint-order="stroke" font-family="Huninn,sans-serif">${D.h} cm</text>`}
 $('#ph').textContent=tab==2?'點臉上放痣，再點一次拿掉':tab==0?`會住在${c.n}`:''}
const face1=o=>`<svg viewBox="-80 -100 160 160" aria-hidden="true">${hairBack((o.ba??D.ba),D.hc)+head({...look(D),mole:[],ears:0,ha:0,nk:0,...o})}</svg>`;
const bod=o=>{const q={...look(D),...o},d=dims(q);return`<svg viewBox="-62 ${-(d.leg+d.tor+14)} 124 ${d.leg+d.tor+18}" aria-hidden="true">${person({...q,ears:0,ba:0})}</svg>`};
const leg2=o=>{const q={...look(D),...o},d=dims(q);return`<svg viewBox="-34 ${-d.leg+2} 68 ${d.leg+4}" aria-hidden="true">${person({...q,ears:0,ba:0,bo:isDress(q)||q.bo>10?3:0,to:0,ou:0,bg:0})}</svg>`};
const wear=o=>{for(const k in WI)D[k]=int(o[k],WI[k],W0[k]);for(const k of WC)D[k]=col(o[k],W0[k])};
const shuffle=()=>{const o={};for(const k in WI)o[k]=Math.random()*WI[k]|0;for(const k of WC)o[k]=pick(CC);for(const[k,c]of[['pa',.5],['ou',.55],['ha',.5],['gl',.7],['nk',.65],['bg',.6]])if(Math.random()<c)o[k]=0;if(o.pc==o.tc)o.pc=o.tc=='#FFFFFF'?CC[3]:CC[0];return o};
const ops=(k,names,th)=>`<div class="${th?'ops':'txt'}">${names.map((n,i)=>`<button data-k="${k}" data-i="${i}" aria-pressed="${D[k]==i}">${th?th({[k]:i}):''}${n}</button>`).join('')}</div>`;
const sw=(k,cs0,lab)=>`<div class="f">${lab}</div><div class="sw">${cs0.map((c,i)=>`<button data-k="${k}" data-c="${k=='sk'?i:c}" style="background:${c}" aria-label="${lab} ${i+1}" aria-pressed="${k=='sk'?D.sk==i:D[k]==c}"></button>`).join('')}${k=='sk'?'':`<label title="自己調顏色"><input type="color" data-col="${k}" value="${D[k]}" aria-label="${lab} 自己調"></label>`}</div>`;
const F=t=>`<div class="f">${t}</div>`;
function body(){const b=$('#eb'),d=parseD(D.bd);
 b.innerHTML=[()=>`<label class="f" for="e_name">名字</label><input type="text" id="e_name" maxlength="12" placeholder="對方的名字或小名">${F('怎麼稱呼')}<div class="txt">${['牠','他','她'].map(c=>`<button data-call="${c}" aria-pressed="${D.call==c}">${c}</button>`).join('')}</div><label class="f" for="e_bd">出生日期</label><input type="date" id="e_bd" min="1920-01-01" max="${day()}">${F(`生肖，決定${D.call}住的地方${d?`(${starOf(d)}，生肖照農曆年算)`:''}`)}<div class="ops">${ZN.map((n,i)=>`<button data-z="${i}" aria-pressed="${D.z==i}"><svg viewBox="-85 -125 170 180" aria-hidden="true">${critter(i)}</svg>${n}<br><span style="font-size:13px">${SC[i].n}</span></button>`).join('')}</div>${F('生肖耳朵和尾巴')}<div class="txt"><button data-k="ears" data-i="1" aria-pressed="${D.ears==1}">長出來</button><button data-k="ears" data-i="0" aria-pressed="${D.ears==0}">不要</button></div><label class="f" for="e_h">身高 <span id="hv">${D.h}</span> 公分</label><input type="range" id="e_h" min="130" max="205"><label class="f" for="e_anni">在一起的日期(可以不填)</label><input type="date" id="e_anni" max="${day()}"><label class="f" for="e_owner">飼主，也就是你的名字(可以不填)</label><input type="text" id="e_owner" maxlength="12">`,
 ()=>F('臉型')+ops('f',FACE.map(f=>f[0]),o=>face1({...o,th:10,ba:0}))+sw('sk',SK,'膚色')+F('眼睛')+ops('eye',EYE,face1)+sw('ec',EC,'眼睛顏色')+F('眉毛')+ops('br',BROW)+F('嘴巴')+ops('mo',MOUTH)+F('腮紅')+ops('bl',['淡淡的','明顯'])+F('雀斑')+ops('fr',['沒有','有']),
 ()=>F('先選樣式，再點上面的臉')+`<div class="txt">${MOLE.map((n,i)=>`<button data-m="${i}" aria-pressed="${ms==i}" style="display:flex;align-items:center;gap:7px"><svg width="20" height="20" viewBox="-6 -6 12 12" aria-hidden="true">${moleArt({x:0,y:0,s:i})}</svg>${n}</button>`).join('')}</div>${F('或直接選位置(左右是畫面上的左右)')}<div class="txt">${SPOT.map(([n],i)=>`<button data-sp="${i}">${n}</button>`).join('')}</div>${F(`現在有 ${D.mole.length} 顆`)}<div class="row"><button class="btn o" id="mu">拿掉上一顆</button><button class="btn o" id="mc">全部清掉</button></div>`,
 ()=>F('瀏海')+ops('th',TOPH,o=>face1({...o,ba:o.th==10?0:D.ba}))+F('後面的頭髮')+ops('ba',BACK,face1)+sw('hc',HC,'髮色'),
 ()=>`<div class="chips" style="padding:8px 2px 2px">${['整套','上衣','外套','下身','鞋襪'].map((n,i)=>`<button data-wt="${i}" aria-pressed="${wt==i}">${n}</button>`).join('')}</div>`+[
  ()=>`<div class="row" style="margin-top:12px"><button class="btn y" data-rnd="1">隨機配一套</button>${isNew?'':'<button class="btn o" data-back="1">穿回原本的</button>'}</div>${F('挑一套，再慢慢改')}<div class="ops">${SETS.map(([n,o],i)=>`<button data-set="${i}">${bod({...W0,...o,num:D.num})}${n}</button>`).join('')}</div>${F(`${esc(D.name||D.call)}的衣櫃，最多 12 套`)}${D.cl.length?`<div class="ops">${D.cl.map((o,i)=>`<div><button data-cl="${i}" style="width:100%">${bod({...o,n:undefined})}${esc(o.n)}</button><button data-cd="${i}" style="width:100%;background:none;color:#566263">拿掉</button></div>`).join('')}</div>`:''}<div class="row" style="margin-top:8px;flex-wrap:nowrap"><input type="text" id="e_cn" maxlength="12" placeholder="幫現在這套取名字" aria-label="這套衣服的名字"><button class="btn" id="cs2" style="flex:none">收進衣櫃</button></div>`,
  ()=>F('款式')+ops('to',TOP,bod)+sw('tc',CC,'衣服顏色')+([9,18].includes(D.to)?`<label class="f" for="e_num">背號</label><input type="text" id="e_num" maxlength="2" inputmode="numeric">`:'')+F('花色')+ops('pa',PAT,bod)+sw('pc',CC,'花色和滾邊的顏色'),
  ()=>F('外套')+ops('ou',OUT,bod)+sw('oc',CC,'外套顏色'),
  ()=>isDress(D)?`<p class="emp" style="margin-top:16px">現在穿的是連身的${TOP[D.to]}，換成一般上衣就能挑褲子和裙子。</p>`:F('褲子和裙子')+ops('bo',BOT,bod)+sw('bc',CC,'下身顏色'),
  ()=>F('鞋子')+ops('sh',SHO,leg2)+sw('sc',CC,'鞋子顏色')+F('襪子')+ops('so',SOC,leg2)+sw('kc',CC,'襪子顏色')][wt](),
 ()=>F('眼鏡')+ops('gl',GLS,face1)+F('頭上')+ops('ha',HAT,face1)+sw('hac',CC,'頭飾顏色')+F('脖子')+ops('nk',NEK,o=>o.nk==4?face1(o):bod(o))+sw('nc',CC,'脖子配件顏色')+F('包包')+ops('bg',BAG,bod)+sw('gc',CC,'包包顏色'),
 ()=>'<div id="ef"></div>',
 ()=>F('個性，會影響講話的樣子')+ops('per',PER)+`${F(`${D.call}的口頭禪，會自己冒出來講`)}<div id="sl">${D.says.map((s,i)=>`<div class="li"><span>${esc(s)}</span><button data-ds="${i}" style="width:52px;color:#C44A32">拿掉</button></div>`).join('')}</div><div class="row" style="margin-top:8px;flex-wrap:nowrap"><input type="text" id="e_say" maxlength="30" placeholder="平常最愛講的一句話" aria-label="口頭禪"><button class="btn" id="as" style="flex:none">加入</button></div>${F(`${D.call}身上的味道`)}<div class="txt">${SCT.map(([n,c],i)=>`<button data-s="${i}" aria-pressed="${D.scent==n}" style="display:flex;align-items:center;gap:7px"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">${C(7,7,6.500,c,'stroke="#cdd8d5"')}</svg>${n}</button>`).join('')}</div><label class="f" for="e_scent">或自己形容</label><input type="text" id="e_scent" maxlength="14" placeholder="例如 某牌洗髮精">`][tab]();
 const txt=(i,k,f)=>{const e=$(i);if(e){e.value=D[k];e.oninput=()=>{D[k]=e.value;f?.()}}};txt('#e_name','name');txt('#e_owner','owner');txt('#e_num','num',prev);
 const again=()=>{const y=b.scrollTop;body();b.scrollTop=y;prev()};
 if($('#e_bd')){const e=$('#e_bd'),a=$('#e_anni'),h=$('#e_h');e.value=D.bd;a.value=D.anni;h.value=clamp(D.h,130,205);e.onchange=()=>{D.bd=parseD(e.value)?e.value:'';const z=zOf(D.bd);if(z!=null)D.z=z;again()};a.onchange=()=>D.anni=parseD(a.value)?a.value:'';h.oninput=()=>{D.h=+h.value;$('#hv').textContent=D.h;prev()}}
 if($('#e_scent')){const e=$('#e_scent');e.value=SCT.some(s=>s[0]==D.scent)?'':D.scent;e.oninput=()=>{D.scent=e.value.trim()||SCT[0][0];$$('[data-s]').forEach((x,i)=>x.setAttribute('aria-pressed',SCT[i][0]==D.scent))};$('#as').onclick=()=>{const v=$('#e_say').value.trim();if(v&&D.says.length<12){D.says.push(v);again()}}}
 if($('#cs2'))$('#cs2').onclick=()=>{const n=$('#e_cn').value.trim();if(!n)return toast('先幫這套取名字');if(D.cl.length>11)return toast('衣櫃滿了，先拿掉一套');const o={n};for(const k of[...Object.keys(WI),...WC])o[k]=D[k];D.cl.push(o);again();toast('收好了，記得按下面的存起來')};
 if($('#ef'))foods($('#ef'),D,()=>{});
 if($('#mu')){$('#mu').onclick=()=>{D.mole.pop();again()};$('#mc').onclick=()=>{D.mole=[];again()}}
 b.onclick=e=>{const t=e.target.closest('button');if(!t||t.closest('#ef'))return;const s=t.dataset;if(s.k){D[s.k]=s.c!==undefined&&s.k!='sk'?s.c:+(s.c??s.i)}else if(s.wt)wt=+s.wt;else if(s.set)wear({...W0,...SETS[s.set][1]});else if(s.rnd)wear(shuffle());else if(s.back)wear(P0());else if(s.cl)wear(D.cl[s.cl]);else if(s.cd)D.cl.splice(+s.cd,1);else if(s.call)D.call=s.call;else if(s.z)D.z=+s.z;else if(s.m)ms=+s.m;else if(s.sp){if(D.mole.length<14)D.mole.push({x:SPOT[s.sp][1],y:SPOT[s.sp][2],s:ms})}else if(s.ds)D.says.splice(+s.ds,1);else if(s.s)D.scent=SCT[s.s][0];else return;const id=['k','i','c','call','z','m','sp','s','wt','set','rnd','cl'].filter(k=>s[k]!==undefined).map(k=>`[data-${k}="${s[k]}"]`).join('');again();if(id)b.querySelector(id)?.focus({preventScroll:true})};
 b.querySelectorAll('[data-col]').forEach(e=>{e.oninput=()=>{D[e.dataset.col]=e.value;prev()};e.onchange=again})}
const SPOT=[['左眼下',-28,20],['右眼下',28,20],['左嘴角',-15,29],['右嘴角',15,29],['嘴唇上',5,18],['鼻尖',2,12],['左臉頰',-38,14],['右臉頰',38,14],['下巴',4,39],['左眼尾',-37,2],['右眼尾',37,2]];
function mole(e){if(tab!=2)return;const s=$('#pv'),m=s.getScreenCTM().inverse(),x=m.a*e.clientX+m.e,y=m.d*e.clientY+m.f,i=D.mole.findIndex(o=>Math.hypot(o.x-x,o.y-y)<5);if(i>=0)D.mole.splice(i,1);else{if((x/52)**2+(y/50)**2>1)return;if(D.mole.length>13)return toast('放太多顆了');D.mole.push({x:Math.round(x*10)/10,y:Math.round(y*10)/10,s:ms})}const t=$('#eb').scrollTop;body();$('#eb').scrollTop=t;prev()}

/* ---------- 開始 ---------- */
const marks=()=>$$('#nav button').forEach(b=>b.dataset.v==view?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
function show(v){if(game){const g=$('#gq');g?.click()}clearTimeout(exT);ex='';pose='';panel='main';washN=0;view=v;$('#nav').hidden=false;$('#aroma')?.remove();if(v=='edit')return edit(false);marks();({home,food:foodPage,book})[v]()}
$$('#nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));
function start(n){if(n&&view=='edit'&&isNew)return;adopt(side)}
setInterval(()=>{const p=P0();if(view!='home'||!p||document.hidden)return;if(p.walk)return wl();if(!game){const s=p.sleep;tick(p);if(s&&!p.sleep){save('pets',cur);chr();draw();say('睡得好飽')}}},1000);
setInterval(()=>{if(view=='home'&&P0()&&!document.hidden&&!game&&panel!='wash'&&!P0().sleep&&!P0().walk&&$('#say')?.hidden){meters2();if(Math.random()<.6)idle()}},9000);
const meters2=()=>{if(panel=='main')meters()};
const boot=d=>{d=d||{};if(d.cat)cat=d.cat;if(!pets[cur])cur=Object.keys(pets)[0]||'';if(d.view=='edit'&&d.D&&(d.isNew||cur)){D=norm(d.D);tab=int(d.tab,TABS.length);wt=int(d.wt,5);pend=int(d.pend,4);edit(!!d.isNew,true)}else if(cur){if(mineId()&&!LS.get('cur',''))cur=mineId();show(['home','food','book'].includes(d.view)?d.view:'home')}else{view='wait';$('#view').innerHTML='<p style="padding:40px 22px">正在接牠回家…</p>'}
 connect().catch(()=>{})};
boot();
}
