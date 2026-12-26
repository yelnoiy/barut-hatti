// 3.4 oyun türleri: çöken zemin, sıcak patates ve kale kuşatması. Kurallar kip.js ile aynı HOOK düzenini kullanır; görüntüsü kipyenis.js içinde.
import {S,W,HOOK,MODES,ev,foe,cur,eye,give,strip,inv,hurt,finish,win,put,respawn,stat,n2,wp,fire,sees,sel,move,stance,reload,boomAt,addFire,ranked,angd} from './game.js';
import './maps3.js';
import './maps4.js';
import {MAP,DY,hW,cast} from './world.js';
import {sync,jit,free,kit,ctr,near} from './modes.js';
import {KAT,KR,KS,HL,katIx,katVar,katNo,katDolu} from './kat.js';
import {mm} from './kip.js';
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),live=g=>S.ents.filter(e=>e.alive&&(g===undefined||e.g===g)),cl=(v,a,b)=>v<a?a:v>b?b:v,L2=q=>[q.x,q.z],auth=()=>S.role!==2;
/* ---------- el el oynanan, son kalanın kazandığı türler ---------- */
const EL=o=>({noend:1,can:()=>false,mute:()=>true,
 first(){for(const e of S.ents)e.k=e.d=0;S.md={n:0,o:[]};this.el()},
 el(){const n=(S.md.n||0)+1;S.md={n,o:[],bek:0,t:''};S.round=n;for(const e of S.ents){e.alive=false;e.sir=0}S.dynClear?.();o.kur.call(this);S.phase='freeze';S.tm=o.frz;if(n>1)ev('round',{n,ph:'freeze',tm:S.tm});sync(1);stat()},
 live(){S.md.t0=S.time;o.basla?.call(this);sync(1)},
 step(dt){const m=S.md;if(m.bek){S.tm=Math.max(0,m.bek-S.time);if(S.time>m.bek){if(m.n>=S.limit){const b=ranked()[0];finish(b.g,b.k+' puan topladı',b)}else this.el()}return}
  const L=live();S.tm=Math.max(0,o.sure-(S.time-m.t0));if(L.length<2||S.tm<=0)return this.son(L);o.adim.call(this,dt,L)},
 son(L){const m=S.md;m.bek=S.time+5;let k=L[0];if(L.length>1)k=null;for(const e of L)e.k+=L.length>1?1:3;stat();ev('elson',{e:k?k.id:-1,n:L.length});sync(1)},
 kill(v,by){v.resp=0;/* düşen her rakip, ayakta kalanlara değil düşürene yazar */const s=S.ents[v.sB];if(s&&s!==v&&S.time-(v.sT||-9)<4){s.k++;ev('dusur',{e:s.id,v:v.id})}v.sB=-1;stat();o.olum?.call(this,v,by)},
 top(e){const m=S.md||{};return`<div class="sc">${e.k}<small>puan</small></div><div class="tm ${S.tm<11&&S.phase==='live'&&!m.bek?'r':''}">${o.ust?.(e)||mm(S.tm)}<small>El ${m.n||1} / ${S.limit}</small></div><div class="sc">${S.ents.filter(q=>q.alive).length}<small>kişi kaldı</small></div>`}});
/* ---------- çöken zemin ---------- */
MODES.cokus={solo:1,cus:1,map:'cokus',lim:[3,5,7],def:5,ln:'El sayısı',time:150,frz:4,n:'Çöken zemin',d:'Gökyüzünde üç kat. Bastığın karo az sonra düşer. Pompalıyla rakibin altındaki zemini kır, en son sen kal.'};
const kir=(L,by)=>{const T=n2(S.time),A=[];for(const i of L)if(i>=0&&!KAT.T[i]){KAT.T[i]=T;A.push(i)}if(A.length)ev('kat',{i:A,T});return A.length};
const GR=1.35,kDur=(k,i)=>{if(i<0||!katVar(k,i))return 0;const t=KAT.T[k*KAT.n+i];return t?.25:1};
HOOK.cokus={...EL({frz:4.5,sure:150,
 kur(){const n=S.ents.length,p=R()*6.28;S.ents.forEach((e,i)=>{const a=p+i/n*6.283,r=n>1?11.5:0,x=KAT.m+Math.cos(a)*r,z=KAT.m+Math.sin(a)*r,c=KAT.C[katIx(x,z)];kit(e,'nova',0);e.w={1:'nova',3:'musta'};e.arm=0;e.helm=false;e.sB=-1;put(e,[c[0],c[1]],Math.atan2(c[0]-KAT.m,c[1]-KAT.m))})},
 adim(dt,L){/* basılan karo çatlar */const A=[];for(const e of L){if(e.air)continue;const k=katNo(e.y);if(k<0)continue;const i=katIx(e.x,e.z);if(i>=0&&S.time-S.md.t0>1)A.push(k*KAT.n+i)}kir(A);/* yükleme sırasında olay kaçıran konuk için arada bütün düşmüş karolar gider */if((this.es=(this.es||0)-dt)<0){this.es=4;const m=[];for(let i=0;i<KAT.T.length;i++)if(KAT.T[i]&&S.time-KAT.T[i]>1.2)m[i>>5]=(m[i>>5]||0)|1<<(i&31);ev('kat',{i:[],T:0,m:Array.from({length:Math.ceil(KAT.T.length/32)},(_,i)=>m[i]|0)})}},
 olum(v){if(v.bot)v.hd=null}}),
 put(e){e.y=KAT.Y[0];e.hd=null},gorulen:1,
 /* saçmalar karoyu kırar: üç saçma yeter, can götürmez */
 isin(e,w,o,pts){if(S.phase!=='live'||S.md.bek)return;const C={};let y0=o[1];for(const p of pts){const k=KAT.Y.findIndex(h=>Math.abs(p[1]-h)<.03||Math.abs(p[1]-h+.34)<.03);if(k<0||p[3])continue;const i=katIx(p[0],p[2]);if(i>=0)C[k*KAT.n+i]=(C[k*KAT.n+i]||0)+1}const A=Object.keys(C).filter(i=>C[i]>2).map(Number);if(kir(A))this.suc(e,A)},
 suc(by,A){for(const v of live())if(v!==by&&v.y>-1)for(const i of A){const k=i/KAT.n|0,c=KAT.C[i%KAT.n];if(Math.abs(v.y-KAT.Y[k])<1.6&&Math.hypot(v.x-c[0],v.z-c[1])<2.2){v.sB=by.id;v.sT=S.time}}},
 hurt(v,d,by,k){if(k==='dus')return d>500?d:0;if(by&&by!==v&&S.phase==='live'){const q=katNo(v.y),i=katIx(v.x,v.z);if(q>=0&&i>=0&&kir([q*KAT.n+i]))this.suc(by,[q*KAT.n+i])}return 0},
 /* karodan karoya koşan bot: sağlam komşusu çok olan tarafa gider, boşluğun üstünden zıplar */
 bot(b,dt){if(S.phase!=='live'||S.md.bek){stance(b,{},dt);move(b,0,0,dt);return true}const k=katNo(b.y),D=S.diff;b.ht=(b.ht||0)-dt;const i0=katIx(b.x,b.z);
  if(k>=0&&!b.air&&(b.ht<=0||!b.hd||b.hd[0]!==k||!kDur(k,b.hd[1]))){b.ht=.18+R()*.2+(D<1?R()*.35:0);let e=null,s=-1e9;for(let i=0;i<KAT.n;i++){const c=KAT.C[i],l=Math.hypot(c[0]-b.x,c[1]-b.z);if(l>5||i===i0||kDur(k,i)<1)continue;let q=0;for(const n of c[4])q+=kDur(k,n);for(const o of S.ents)if(o!==b&&o.alive&&Math.abs(o.y-b.y)<2&&Math.hypot(o.x-c[0],o.z-c[1])<2.4)q-=2.2;const a=Math.abs(angd(Math.atan2(-(c[0]-b.x),-(c[1]-b.z)),b.hy??b.yaw));q+=-l*.75-a*.5+R()*(D<1?2.6:1.2);if(q>s){s=q;e=i}}b.hd=e===null?null:[k,e]}
  let vx=0,vz=0,zip=false;const w=W.nova;if(b.hd&&k>=0||b.hd&&b.air){const c=KAT.C[b.hd[1]],x=c[0]-b.x,z=c[1]-b.z,l=Math.hypot(x,z)||.1;if(l>.25){vx=x/l*5.6;vz=z/l*5.6;b.hy=Math.atan2(-x,-z)}if(!b.air&&l>1&&!katDolu(k,b.x+x/l*1.05,b.z+z/l*1.05))zip=true}
  /* ateş: rakibin bastığı karoya */if((b.ft=(b.ft??2+R()*3)-dt)<=0){const T=S.ents.filter(o=>o.alive&&o!==b&&dist(o,b)<20&&katNo(o.y)>=0&&Math.abs(o.y-b.y)<9).sort((p,q)=>dist(p,b)-dist(q,b)).slice(0,3),t=T.length?pick(T):null;b.ft=[4.5,3,1.9][D]*(.7+R()*.7);if(t){b.hT=t;b.hs=S.time+.45}}
  let yw=b.hy??b.yaw,pt=0;if(b.hT&&S.time<b.hs+.25&&b.hT.alive){const t=b.hT,kk=katNo(t.y),y=(kk>=0?KAT.Y[kk]:t.y)-(t.y>b.y+2?.34:0),h=[1.5,.8,.4][D],f=.22+(D<1?0:.18),x=t.x+t.vx*f-b.x,z=t.z+t.vz*f-b.z,l=Math.hypot(x,z)||.1;yw=Math.atan2(-x,-z)+Math.sin(b.hs*9)*h/Math.max(l,3);pt=Math.atan2(y-eye(b),l);if(S.time>=b.hs&&b.sf!==b.hs){b.sf=b.hs;b.yaw=yw;b.pitch=pt;b.px=b.py=0;fire(b)}}else b.hT=null;
  if(b.am.nova?.[0]<2&&!b.hT)reload(b);b.yaw+=cl(angd(yw,b.yaw)*Math.min(1,dt*14),-dt*11,dt*11);b.pitch+=(pt-b.pitch)*Math.min(1,dt*14);stance(b,{fwd:true},dt);move(b,vx,vz,dt,zip);return true},
 msg:()=>'Durma. Bastığın karo düşer, ateş ettiğin karo da'};
if(!HOOK.cokus.on)HOOK.cokus.on=d=>{if(d.t==='kat'&&KAT){for(const i of d.i)KAT.T[i]=d.T;if(d.m)katEsle(d.m)}};
/* ---------- sıcak patates ---------- */
W.patates={slot:3,melee:1,pen:1,spd:1.1,money:0,n:'Sıcak patates',dmg:10,rpm:70,range:2.1};
MODES.patates={solo:1,cus:1,lim:[3,5,7],def:3,ln:'El sayısı',time:300,frz:5,n:'Sıcak patates',d:'Bomba birinin elinde ve sayaç işliyor. Dokunduğuna geçer, süre bitince kimdeyse o patlar. Son kalan kazanır.'};
const ele=(e,k)=>{e.w={3:k};e.am={};e.nd=[];e.slot=3;e.rl=0;e.cd=.25;inv(e);if(e===S.me)S.fx({t:'slot'})},tasi=e=>(S.md.b||[]).find(q=>q.e===e.id);
const gec=(q,e)=>{const o=S.ents[q.e];q.f=q.e;q.nr=S.time+1.1;q.e=e.id;if(o?.alive)ele(o,'musta');ele(e,'patates');e.sB=o?o.id:-1;e.sT=1e9;for(const b of S.ents)if(b.bot){b.plan=[];b.path=null;b.hold=0;b.wait=0}ev('pat',{a:'gec',e:e.id,f:o?.id??-1});sync(1)};
HOOK.patates={...EL({frz:5,sure:600,
 kur(){const c=ctr('M'),Y=[];for(const e of S.ents){let p=null;for(let i=0;i<24;i++){p=near(c[0]+(R()-.5)*(18+i),c[1]+(R()-.5)*(18+i));if(!Y.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<2.8))break}Y.push(p);strip(e);e.w={3:'musta'};e.am={};e.nd=[];e.slot=3;e.arm=0;e.helm=false;e.sB=-1;put(e,p,Math.atan2(p[0]-c[0],p[1]-c[1]))}S.md.b=[];S.md.nx=0},
 basla(){this.dagit()},
 adim(dt,L){const m=S.md;for(const q of[...m.b]){const h=S.ents[q.e];if(!h.alive){m.b.splice(m.b.indexOf(q),1);m.nx=S.time+2;sync(1);continue}
   if(S.time>q.T){m.b.splice(m.b.indexOf(q),1);m.nx=S.time+2.6;h.prot=0;ev('pat',{a:'pat',e:h.id});ev('pop',{i:-1,k:'he',p:[h.x,h.y+1,h.z].map(n2)});hurt(h,999,null,'bomb');sync(1);continue}
   if(S.time>q.nr){let y=null,d=1.45;for(const e of L)if(e!==h&&e.alive&&!tasi(e)&&Math.abs(e.y-h.y)<1.5&&!(e.id===q.f&&S.time<q.nr+1.2)){const l=dist(e,h);if(l<d){d=l;y=e}}if(y)gec(q,y)}}
  if(!m.b.length&&S.time>m.nx&&live().length>1)this.dagit()},
 ust(e){const q=tasi(e)||(S.md.b||[])[0];return q&&S.phase==='live'&&!S.md.bek?`<b class="${tasi(e)?'pt':''}">${Math.max(0,q.T-S.time).toFixed(1).replace('.',',')}</b>`:''}}),
 /* bomba en uzağa kaçana verilir, köşede saklanmak işe yaramaz */
 dagit(){const m=S.md,L=live(),n=L.length>7?2:1,s=Math.max(13,24-(S.ents.length-L.length)*1.2);const A=L.map(e=>[e,Math.min(...L.filter(q=>q!==e).map(q=>dist(q,e)))+R()*14]).sort((a,b)=>b[1]-a[1]);for(let i=0;i<n;i++){const q={e:A[i][0].id,T:S.time+s+i*3,nr:0,f:-1};m.b.push(q);gec(q,A[i][0])}for(const q of m.b)S.ents[q.e].sB=-1},
 hurt(v,d,by,k){if(k==='bomb'||k==='dus')return d;if(by&&k==='patates'){const q=tasi(by);if(q&&!tasi(v)&&S.time>q.nr)gec(q,v)}return 0},
 spd:e=>tasi(e)?1.04:1,see:(a,b)=>!!tasi(a)&&!tasi(b)&&dist(a,b)<16,
 rush(b){return!!tasi(b)||(S.md.b||[]).some(q=>dist(S.ents[q.e],b)<13)},
 goal(b){const B=(S.md.b||[]).map(q=>S.ents[q.e]);if(tasi(b)){const t=live().filter(e=>e!==b&&!tasi(e)).sort((p,q)=>dist(p,b)-dist(q,b))[0];return t&&L2(t)}if(!B.length||!B.some(h=>dist(h,b)<18))return jit(ctr('M'),16);let g=null,s=-1e9;for(let i=0;i<9;i++){const p=jit(L2(b),16),q=Math.min(...B.map(h=>Math.hypot(h.x-p[0],h.z-p[1])))-Math.min(...B.map(h=>{const x=(p[0]+b.x)/2,z=(p[1]+b.z)/2;return Math.max(0,7-Math.hypot(h.x-x,h.z-z))}))*2+R()*3;if(q>s){s=q;g=p}}return g},hold:.4,
 msg:()=>'Bomba sendeyse birine dokun, değilse kaç'};
/* ---------- kale kuşatması ---------- */
MODES.fetih={team:1,rounds:1,alt:1,resp:1,free:1,win:2,cus:1,map:'kale',time:240,frz:7,n:'Kale kuşatması',d:'Kuşatanlar koçbaşı ve mancınıkla kapıyı kırıp burca sancak diker. Müdafiler süre dolana dek kaleyi tutar. Kılıç, kalkan ve yay.'};
const KP=1300,F=()=>MAP.kale,kapi=()=>DY.find(o=>o.t==='surkapi'),acik=()=>S.md.kp<=0,siy=(e,q,r)=>Math.hypot(q.x-e.x,q.z-e.z)<r&&Math.abs(q.y-e.y)<1.8;
const kvur=(d,by,a)=>{const m=S.md;if(m.kp<=0||S.phase!=='live')return;m.kp=Math.max(0,Math.round(m.kp-d));ev('kal',{a,h:m.kp});if(m.kp<=0){const o=kapi();if(o)S.dynSet_(o.id,0,by?.id);S.tm=Math.min(240,S.tm+60);ev('live',{tm:S.tm});ev('kal',{a:'kir'});for(const b of S.ents)if(b.bot){b.plan=[];b.path=null;b.hold=0;b.wait=R()}}sync(1)};
HOOK.fetih={can:()=>false,tn:g=>S.side[g]==='T'?'Kuşatanlar':'Müdafiler',goalOnly:1,
 round(){const f=F();S.md={kp:KP,t:'',sn:0,o:[{k:'kocbasi',n:0,x:f.yol[0],y:0,z:f.yol[1],r:0,p:0},...f.man.map(([x,z],i)=>({k:'mancinik',n:i,x,y:n2(hW(x,z)),z,r:0,f:-9})),...f.yag.map(([x,z],i)=>({k:'kazan',n:i,x,y:f.h,z,r:0,f:-99})),{k:'sancak',n:0,x:f.san[0],y:n2(hW(...f.san)),z:f.san[1],r:0,p:0}]};this.vt=0;S.ents.forEach(e=>{e.rol=e.i%5});sync(1)},
 arm(e){const T=e.team==='T',ok=!e.bot||(T?e.i%5>2:e.i%2===0),k=e.bot&&!ok&&e.i%3===1?'yatagan':'kalkan';strip(e);e.w={3:k};e.am={};e.nd=[];e.slot=3;if(ok){give(e,'yay');e.slot=1}e.arm=50;e.helm=false},
 spot(e){const f=F();return jit(e.team==='T'?acik()?[f.yol[0]+(R()-.5)*26,f.kz+27]:pick(f.t):pick(f.ct),4)},yaw:e=>e.team==='T'?0:Math.PI,
 kill(v){v.resp=v.team==='T'?5:acik()?10:7;v.rev=0},
 hurt(v,d,by,k,hs){if(by&&by!==v&&by.g===v.g)return 0;return k==='yay'?hs?d:d*.52:k==='molotof'?d*.8:k==='dus'&&d<500?d*.4:d},
 step(dt){const m=S.md,K=m.o[0],f=F();
  /* koçbaşı: yanındaki kuşatanlar iter, kapıya varınca vurur */const Y=S.ents.filter(e=>e.alive&&e.team==='T'&&siy(e,K,3.4)),N_=Y.length,z1=f.kz+f.kl;
  if(m.kp>0){if(K.z>z1){if(N_){K.z=n2(Math.max(z1,K.z-dt*[0,.85,1.2,1.5][Math.min(3,N_)]));K.p=1;sync()}else if(K.p){K.p=0;sync(1)}}else if(N_){K.p=2;if((this.vt+=dt)>2.1){this.vt=0;K.v=n2(S.time);ev('kal',{a:'koc'});sync(1);S.kq=S.time+.42}}else if(K.p){K.p=0;this.vt=0;sync(1)}
   if(S.kq&&S.time>S.kq){S.kq=0;kvur(46+Math.min(3,N_)*8,Y[0],'vur')}}
  /* mancınık taşları */for(const q of[...(this.ts||(this.ts=[]))])if(S.time>q.T){this.ts.splice(this.ts.indexOf(q),1);const by=S.ents[q.e],p=q.p;ev('kal',{a:'dustu',p});boomAt(p[0],p[1]+.4,p[2],4.2,95,by,'tas');if(Math.hypot(p[0]-f.yol[0],p[2]-f.kz)<4.6&&p[1]<f.h+.5)kvur(95,by,'tas')}
  m.t=m.kp>0?`Kapı yüzde ${Math.ceil(m.kp/KP*100)}`:'Sancağı dik';
  if(!live().length)return},
 /* kullanma işi: 1 mancınık, 2 kazan, 3 sancak */
 at(e){const m=S.md;if(!m.o||S.phase!=='live')return 0;for(const q of m.o){if(q.k==='mancinik'&&e.team==='T'&&m.kp>0&&siy(e,q,3.7))return S.time-q.f>5?1:0;if(q.k==='kazan'&&e.team==='CT'&&m.kp>0&&siy(e,q,2.1))return S.time-q.f>18?2:0;if(q.k==='sancak'&&e.team==='T'&&m.kp<=0&&siy(e,q,3))return 3}return 0},
 is(e,a){const k=['','mancinik','kazan','sancak'][a];return S.md.o.filter(q=>q.k===k).sort((p,q)=>dist(p,e)-dist(q,e))[0]},
 use(e,dt){const a=this.at(e);if(!a||!(e.use||e.bot&&(!e.tg||a===3&&dist(e.tg,e)>9)&&(a!==2||this.yakin()))){if(e.rev){e.rev=0;if(e.sd_){e.sd_=0;const q=this.is(e,3);q.p=0;sync(1)}}return}e.rev=(e.rev||0)+dt/[0,1.6,1.1,4.5][a];const q=this.is(e,a);if(a===3){e.sd_=1;q.p=n2(Math.max(q.p||0,e.rev));sync()}if(e.rev<1)return true;e.rev=0;
  if(a===3){q.p=1;sync(1);ev('kal',{a:'sancak',e:e.id});win('T',e.name+' burca sancağı dikti',e);return true}q.f=n2(S.time);
  if(a===2){const f=F();ev('kal',{a:'yag',n:q.n});for(const s of[0,1.9,3.8]){const p=[n2(q.x+(q.x<f.yol[0]?s:-s)),.05,n2(f.kz+2.4+Math.abs(s)*.3)];addFire(p,e.id);ev('pop',{i:-1,k:'molotof',p})}sync(1);return true}
  /* taş baktığı yere, botta kapıya ya da surun üstüne düşer */const f=F();let p;if(e.bot){const o=R()<.7?[f.yol[0]+(R()-.5)*3,1.4,f.kz+.4]:[f.yol[0]+(R()-.5)*40,f.h,f.kz-3];p=o}else{const y=e.yaw,b=cl(e.pitch+(e.px||0),-.35,.6),d=[-Math.sin(y)*Math.cos(b),Math.sin(b),-Math.cos(y)*Math.cos(b)],h=cast(e.x,eye(e),e.z,...d,110),t=Math.max(12,h.t);p=[e.x+d[0]*t,Math.max(0,eye(e)+d[1]*t),e.z+d[2]*t];if(h.none||t>h.t)p[1]=Math.max(0,hW(p[0],p[2]))}
  p=p.map(n2);const s=[q.x,q.y+4.4,q.z],l=Math.hypot(p[0]-s[0],p[2]-s[2]),D=n2(1.1+l/34);this.ts=this.ts||[];this.ts.push({T:S.time+.28+D,p,e:e.id});ev('kal',{a:'at',n:q.n,p,D});sync(1);return true},
 yakin(){const f=F();return S.ents.some(e=>e.alive&&e.team==='T'&&Math.abs(e.x-f.yol[0])<5&&e.z-f.kz<5.5&&e.z>f.kz)},
 hint(e){return['','basılı tut, mancınığı baktığın yere at','basılı tut, kızgın yağı dök','basılı tut, sancağı dik'][this.at(e)]},pn:'Çalışıyorsun',
 see(a,b){/* kılıçlı, sura tırmanamayacağı rakibin peşine düşmez */if(!a.w[1]){const h=Math.abs(a.y-b.y);return h<1.6&&dist(a,b)<(a.rol<2&&a.team==='T'&&!acik()?5:15)}return dist(a,b)<(a.team==='T'&&acik()&&a.i%5!==4?13:48)},
 rush(b){return b.team==='T'&&(acik()||b.rol<3)},
 goal(b){const f=F(),m=S.md,K=m.o[0],s=m.o[m.o.length-1];if(b.team==='T'){if(acik())return b.rol<3||R()<.7?jit(L2(s),1.6):jit([s.x,s.z+6],5);if(b.rol<2)return[K.x+(b.rol?2.1:-2.1),K.z+1.2];if(b.rol===2){const q=m.o.filter(q=>q.k==='mancinik')[b.i%2];return[q.x,q.z+2.85]}return jit([f.yol[0]+(b.rol===3?-16:16),f.kz+22],6)}
  if(acik())return b.rol<3?jit([s.x,s.z+3],3):jit([f.yol[0],f.kz-14],8);if(b.w[1]){const p=f.sur[(b.i+(b.lif||0))%f.sur.length];return[p[0]+(R()-.5)*3,p[1]]}if(b.rol===1){const q=m.o.filter(q=>q.k==='kazan')[b.i%2];return[q.x+(q.x<f.yol[0]?-.9:.9),q.z-1]}return jit([f.yol[0],f.kz-9],4)},hold:3.2,
 timeout(){win('CT',S.md.kp>0?'Kapı dayandı':'Sancak dikilemedi')},
 msg:e=>e.team==='T'?'Koçbaşını it, mancınığı at, kapıyı kır':'Kapıyı koru, kızgın yağı dök, sancağı diktirme',
 top(e){const m=S.md||{},g=e.g,p=Math.round((m.kp??KP)/KP*100);return`<div class="sc t${S.side[g]}">${S.score[g]}<small>${this.tn(g)}</small></div><div class="tm ${S.tm<21&&S.phase==='live'?'r':''}">${mm(S.tm)}<small>${S.phase==='freeze'?'Hazırlan':m.kp>0?'Kapı':'Kapı kırıldı'}</small>${m.kp>0?`<i class="kpb"><u style="width:${p}%"></u></i>`:''}</div><div class="sc t${S.side[1-g]}">${S.score[1-g]}<small>${this.tn(1-g)}</small></div>`}};
/* maça sonradan katılan da düşmüş karoları bilir */
export const katEsle=m=>{if(KAT&&Array.isArray(m))for(let i=0;i<KAT.T.length;i++)if(m[i>>5]>>(i&31)&1&&!KAT.T[i])KAT.T[i]=Math.max(.01,S.time-9)};
S.katState=()=>KAT?Array.from(KAT.T):undefined;S.katApply=L=>{if(KAT&&Array.isArray(L))for(let i=0;i<KAT.T.length;i++)KAT.T[i]=+L[i]||0};
