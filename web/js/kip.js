// 3.0 oyun türleri: banka soygunu, katil kim, dev boss ve haftanın modu. Kurallar modes.js ile aynı HOOK düzenini kullanır.
import {S,W,HOOK,MODES,ev,foe,give,strip,inv,hurt,finish,win,put,respawn,stat,n2,mkEnt,sees,sel,move,boomAt,ranked} from './game.js';
import {MAP,hW,cast,DY} from './world.js';
import {near,sync,jit,free,kit,ctr,base,zone} from './modes.js';
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),L2=q=>[q.x,q.z],live=g=>S.ents.filter(e=>e.alive&&(g===undefined||e.g===g));
export const mm=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
const yenile=f=>{for(const e of S.ents)if(e.bot&&(!f||f(e))){e.plan=[];e.path=null;e.hold=0}};
/* yedek düşman kadrosu: ölünce yeniden kullanılır */
export const havuz=(n,ad,o={})=>{for(let i=0;i<n;i++){const e=mkEnt(i,1,ad,{npc:1,sil:1,...o});e.id=S.ents.length;e.cls=-1;e.team=S.side[1];S.ents.push(e)}};
/* oyunculardan d metre uzakta, görünmeyen bir yer */
export function uzak(d,g=0,c0){let b=null,bs=-1e9;const L=live(g);for(let i=0;i<16;i++){const c=c0?jit(c0,d):free(),y=hW(...c),m=Math.min(...L.map(q=>Math.hypot(q.x-c[0],q.z-c[1])),200),t=c0?Math.hypot(c0[0]-c[0],c0[1]-c[1]):d;let s=-Math.abs(m-d)-Math.abs(t-d)*.4;if(m<9)s-=60;if(L.some(q=>{const x=q.x-c[0],h=q.y-y,z=q.z-c[1],l=Math.hypot(x,h,z)||1;return cast(c[0],y+1.5,c[1],x/l,h/l,z/l,l).none}))s-=25;if(s>bs){bs=s;b=c}}return b}
export const coopR=o=>{o.R=o.R.map((r,i)=>({...r,g:0,i}));o.side=['CT','T']};
export const enyakin=(b,g)=>live(g).filter(e=>!e.down).sort((p,q)=>dist(p,b)-dist(q,b))[0];
/* ---------- banka soygunu ----------
 İki yarı oynanır, yarıda taraflar değişir. Soyguncular matkapla kasa kapısını deler, içerideki çantaları kamyonete taşır.
 Çantaların değeri ve ağırlığı farklıdır; iki yarının sonunda daha çok kaçıran takım kazanır. Ölen birkaç saniye sonra geri gelir. */
MODES.soygun={team:1,rounds:1,alt:1,resp:1,free:1,items:1,win:2,cus:1,ilk:'banka',time:210,frz:8,n:'Banka soygunu',d:'Kasa kapısını matkapla del, para, altın ve elmas çantalarını kamyonete taşı. Yarıda taraflar değişir, daha çok kaçıran kazanır.'};
const T_=()=>S.side.indexOf('T'),CT_=()=>S.side.indexOf('CT'),MAT=42,TUR=[['Para',1,.94],['Altın',2,.76],['Elmas',3,.97]];
export const CAN_AD=TUR.map(q=>q[0]+' çantası');
const BK=()=>MAP.banka,tas=e=>S.md.o?.find(q=>q.k==='canta'&&q.by===e.id),sure=t=>{if(S.tm<t){S.tm=t;ev('live',{tm:S.tm})}},ykn=(e,q,r)=>Math.hypot(q.x-e.x,q.z-e.z)<r&&Math.abs(q.y-e.y)<1.7;
HOOK.soygun={tn:g=>S.side[g]==='T'?'Soyguncular':'Polis',
 round(){const B=BK(),o=[];let c,r;if(B){c=B.mat;r=Math.PI}else{/* kasa ile matkap yan yana düz ve boş yere sığmalı */const b=base('T'),k0=ctr(pick(['A','B'])),c0=near(k0[0]+(b[0]-k0[0])*.42,k0[1]+(b[1]-k0[1])*.42);let bs=-1e9;for(let i=0;i<60;i++){const k=i?jit(c0,4):c0,a=R()*6.283,X=k[0]+Math.sin(a)*1.55,Z=k[1]+Math.cos(a)*1.55,y=hW(...k),d=Math.max(...[[1.55,0],[3,0],[2,1],[2,-1],[0,1.3],[0,-1.3]].map(([f,g])=>Math.abs(hW(k[0]+Math.sin(a)*f+Math.cos(a)*g,k[1]+Math.cos(a)*f-Math.sin(a)*g)-y))),q=near(X,Z),n=(d>.1?-50:0)-Math.hypot(q[0]-X,q[1]-Z)*20+Math.cos(a-Math.atan2(b[0]-k[0],b[1]-k[1]))-i*.02;if(n>bs){bs=n;c=k;r=a}}o.push({k:'kasa',n:0,x:n2(c[0]),y:n2(hW(...c)),z:n2(c[1]),r:n2(r),a:0,by:-1});c=[c[0]+Math.sin(r)*1.55,c[1]+Math.cos(r)*1.55];r+=Math.PI}
  o.push({k:'matkap',n:0,x:n2(c[0]),y:n2(hW(...c)),z:n2(c[1]),r:n2(r),a:0,by:-1});
  /* a: 0 matkap yok, 1 çalışıyor, 2 ısındı, 3 kapı açık. p ilerleme, s sıradaki arıza */
  S.md={a:0,p:0,s:n2(.28+R()*.12),al:0,cs:0,o,z:[zone('Kamyonet',B?B.teslim:base('T'),{o:T_(),r:B?3.9:4.4})]};if(S.round<2)this.sz=[0,0];S.ents.forEach(e=>{e.rol=e.i%5;e.hz=0});sync(1)},
 spot(e){const B=BK();return B?jit(pick(B[e.team]),1.6):jit(base(e.team),5)},yaw:e=>MAP.yaw[e.team],
 yer:(e,i)=>{const B=BK();return B?near(...B[e.team][i%5]):null},
 kap(v){for(const o of DY)if(o.t==='surkapi'&&!!o.on!==!v)S.dynSet_(o.id,v?0:1)},
 ac(){const m=S.md,B=BK();m.a=3;m.p=1;this.kap(1);const M=m.o.find(q=>q.k==='matkap'),L=B?B.canta:[0,0,0,0,1,1,2,2].map((t,i)=>{const c=jit([M.x,M.z],2.6);return[c[0],c[1],t]});
  L.forEach(([x,z,t],i)=>m.o.push({k:'canta',n:i+1,t,x:n2(x),y:n2(hW(x,z)),z:n2(z),r:n2(R()*6),by:-1,dt:0,ev:1}));const K=m.o.find(q=>q.k==='kasa');if(K)K.a=2;ev('soy',{a:'acik'});sure(95);yenile();sync(1)},
 ver(q,e){const m=S.md,d=TUR[q.t][1],g=T_();m.o.splice(m.o.indexOf(q),1);m.al+=d;m.cs++;S.score[g]+=d;if(e){e.cap=(e.cap||0)+1;e.mvp++}this.sz[g]=S.live;ev('soy',{a:'tes',e:e?e.id:-1,k:q.t,d});stat();sync(1);
  if(S.round>1&&(S.score[g]>S.score[1-g]||S.score[g]===S.score[1-g]&&S.live<this.sz[1-g])){this.bit(e?e.name+' son çantayı da kaçırdı':'Soyguncular öne geçti',e);return true}if(!m.o.some(o=>o.k==='canta')){this.bit('Kasa boşaltıldı',e);return true}if(e)yenile(b=>b===e);return false},
 step(dt){const m=S.md,M=m.o.find(q=>q.k==='matkap'),z=m.z[0];if(!M)return;
  if(m.a===1){m.p=Math.min(1,m.p+dt/(BK()?MAT:28));if(m.p>=1){this.ac();return}if(m.p>=m.s&&m.p<.93){m.a=2;m.s=n2(m.p+.26+R()*.14);ev('soy',{a:'ari'});yenile(b=>b.team==='T');sync(1);return}sync()}
  for(const q of[...m.o]){if(q.k!=='canta')continue;if(q.by>=0){const e=S.ents[q.by];if(!e.alive){this.drop(e);continue}if(Math.hypot(e.x-z.x,e.z-z.z)<z.r&&Math.abs(e.y-z.y)<2&&this.ver(q,e))return;continue}
   if(S.time>q.dt&&Math.hypot(q.x-z.x,q.z-z.z)<z.r){if(this.ver(q,S.ents[q.at]))return;continue}
   for(const e of S.ents)if(e.alive&&e.team==='T'&&S.time>q.dt&&ykn(e,q,1.35)&&!tas(e)){q.by=e.id;q.ev=0;ev('soy',{a:'al',e:e.id,k:q.t});yenile(b=>b===e);sync(1);break}}},
 drop(e){const q=tas(e);if(q){Object.assign(q,{by:-1,x:n2(e.x),y:n2(Math.max(0,hW(e.x,e.z))),z:n2(e.z),dt:S.time+.7,at:e.id});ev('soy',{a:'dus',e:e.id,k:q.t});yenile(b=>dist(b,e)<30);sync(1)}},
 kill(v){v.resp=v.team==='T'?6:S.md.a===3?8:7;v.rev=0;this.drop(v)},
 /* çantayı ileri fırlatır; kamyonete düşerse sayılır */
 toss(e){const q=tas(e);if(!q||S.phase!=='live')return;const a=e.yaw,f=[-Math.sin(a),-Math.cos(a)],d=TUR[q.t][2]<.8?4.5:7.5,h=cast(e.x,e.y+1.3,e.z,f[0],0,f[1],d),l=h.none?d:Math.max(0,h.t-.6);let x=e.x+f[0]*l,z=e.z+f[1]*l;if(hW(x,z)>e.y+.6){x=e.x;z=e.z}
  const s=[n2(e.x+f[0]*.4),n2(e.y+1.35),n2(e.z+f[1]*.4)];Object.assign(q,{by:-1,x:n2(x),y:n2(Math.max(0,hW(x,z))),z:n2(z),dt:S.time+.55,at:e.id});ev('soy',{a:'at',e:e.id,n:q.n,s});sync(1)},
 useT(e){if(!tas(e)||this.at(e)||S.kapiYakin(e))return false;this.toss(e);return true},
 /* 1 matkabı kur, 2 arızayı gider, 3 matkabı sök, 4 çantayı kasaya geri götür */
 at(e){const m=S.md,M=m.o?.find(q=>q.k==='matkap');if(!M||S.phase!=='live')return 0;const y=ykn(e,M,2.3);if(e.team==='T')return y?m.a===0?1:m.a===2?2:0:0;if(y&&(m.a===1||m.a===2))return 3;return m.o.some(q=>q.k==='canta'&&q.by<0&&!q.ev&&S.time>q.dt&&ykn(e,q,1.7))?4:0},
 use(e,dt){const a=this.at(e);if(!a||!(e.use||e.bot&&(!e.tg||a<3&&dist(e.tg,e)>16))){e.rev=0;return}e.rev=(e.rev||0)+dt/[0,2.6,2.2,4.2,2][a];if(e.rev<1)return true;e.rev=0;const m=S.md;
  if(a===1){m.a=1;ev('soy',{a:'mat',e:e.id})}else if(a===2){m.a=1;ev('soy',{a:'tamir',e:e.id})}else if(a===3){m.a=0;m.p=n2(Math.max(0,m.p-.1));m.s=n2(Math.max(m.s,m.p+.2));e.mvp++;ev('soy',{a:'sok',e:e.id})}
  else{const q=m.o.find(q=>q.k==='canta'&&q.by<0&&!q.ev&&ykn(e,q,1.7)),B=BK(),M=m.o.find(q=>q.k==='matkap'),c=B?B.canta[q.n-1]:jit([M.x,M.z],2);Object.assign(q,{x:n2(c[0]),z:n2(c[1]),y:n2(hW(c[0],c[1])),dt:S.time+3,ev:1});e.a++;ev('soy',{a:'geri',e:e.id,k:q.t})}
  yenile();sync(1);stat();return true},
 hint(e){return['','basılı tut, matkabı kapıya kur','basılı tut, ısınan matkabı onar','basılı tut, matkabı sök','basılı tut, çantayı kasaya geri götür'][this.at(e)]||(tas(e)&&!S.kapiYakin(e)?'çantayı ileri fırlat':'')},pn:'Uğraşıyorsun',
 goal(b){const m=S.md,M=m.o.find(q=>q.k==='matkap'),z=m.z[0],k=L2(M),bag=m.o.filter(q=>q.k==='canta'),c=bag.filter(q=>q.by>=0).sort((p,q)=>dist(S.ents[p.by],b)-dist(S.ents[q.by],b))[0],B=BK();
  if(b.team==='T'){if(tas(b))return[z.x,z.z];
   if(m.a===0||m.a===2)return b.rol<3||dist(b,M)<12?jit(k,1):jit(k,8);
   if(m.a===1)return b.rol===0?jit(k,2.4):B?jit(pick([[25,43],[74,42],[57,43],[36,50],[66,50]]),3):jit(k,8);
   const f=bag.filter(q=>q.by<0).sort((p,q)=>dist(p,b)-TUR[p.t][1]*4-dist(q,b)+TUR[q.t][1]*4);if(f.length&&(b.rol!==4||!c))return[f[Math.min(f.length-1,b.rol%2)].x,f[Math.min(f.length-1,b.rol%2)].z];return c?jit(L2(S.ents[c.by]),4):jit([z.x,z.z],7)}
  if(m.a===1||m.a===2)return b.rol<4?jit(k,1):jit(k,9);if(m.a===0)return b.rol<2?jit(k,7):B?jit(pick([[51,54],[37,50],[65,50],[25,44],[76,44]]),4):jit(k,12);
  const d=bag.filter(q=>q.by<0&&!q.ev).sort((p,q)=>dist(p,b)-dist(q,b))[0];if(d&&dist(d,b)<26)return[d.x,d.z];if(c&&b.rol<3)return jit(L2(S.ents[c.by]),2);return B?jit(pick([[73,30],[73,20],[66,25],[49.5,38]]),4):jit([z.x,z.z],11)},
 rush:b=>b.team==='CT'?S.md.a===1||S.md.a===2:!!S.md.o&&!!tas(b),see(a,b){/* çanta taşıyan çatışmaya takılmaz */return!tas(a)||dist(a,b)<11},hold:2.6,spd:e=>{const q=tas(e);return q?TUR[q.t][2]:1},
 bit(why,who){if(S.phase!=='live')return;const g=T_(),A=S.score;if(S.round>1){const es=A[0]===A[1],w=es?A[0]?this.sz[0]<this.sz[1]?0:1:-1:A[0]>A[1]?0:1,l=S.ents.filter(e=>e.g===w).sort((a,b)=>(b.cap||0)-(a.cap||0)||b.k-a.k)[0];finish(w,es&&w>=0?'Aynı parayı daha hızlı kaçırdılar':why,l);return}S.phase='over';S.tm=7;ev('win',{g,why,sc:[...A],m:who?who.id:-1,x:'',o:0,yr:1});stat()},
 timeout(){this.bit(S.md.a===3?'Süre doldu':'Kasa kapısı dayandı')},
 msg:e=>e.team==='T'?'Matkabı kasa kapısına kur, çantaları kamyonete taşı':'Matkabı sök, düşen çantaları kasaya geri götür',
 top(e){const m=S.md||{},g=e.g,p=Math.round((m.p||0)*100),n=(m.o||[]).filter(q=>q.k==='canta').length,a=m.a|0,c=q=>`<div class="sc t${S.side[q]}">${S.score[q]}<small>${this.tn(q)}</small></div>`;return`${c(g)}<div class="tm ${S.tm<21&&S.phase==='live'?'r':''}">${mm(S.phase==='done'?0:S.tm)}<small>${S.phase==='freeze'?S.round+'. yarı':a===3?`Kasada ${n} çanta`:a===2?'Matkap ısındı':a===1?`Kapı yüzde ${p}`:'Kapı kapalı'}</small>${a<3?`<i class="kpb ${a===2?'ari':''}"><u style="width:${p}%"></u></i>`:''}</div>${c(1-g)}`}};
/* ---------- katil kim ---------- */
MODES.katil={solo:1,cus:1,pn:'Puan',lim:[3,5,7],def:3,ln:'El sayısı',time:150,frz:6,n:'Katil kim?',d:'Aranızdan biri katil. Dedektifin tek silahı var, masumlar ipucu toplayıp silah kazanır. Masumu vuran dedektif de ölür.'};
const kat=()=>S.ents.find(e=>e.rol==='katil');
const KS=150;HOOK.katil={gizli:1,noend:1,can:()=>false,
 first(){for(const e of S.ents){e.k=e.d=0}S.md={n:0,o:[]};this.el()},
 el(){const n=(S.md.n||0)+1,L=[...S.ents].sort(()=>R()-.5),k=L.sort((a,b)=>(a.kn||0)-(b.kn||0)+(R()-.5)*.8)[0],dd=pick(L.filter(e=>e!==k));k.kn=(k.kn||0)+1;S.md={n,o:[],bek:0,t:'Roller dağıtılıyor'};S.round=n;const yr=[];
  for(const e of S.ents){e.rol=e===k?'katil':e===dd?'dedektif':'masum';e.ip=0;e.bil=0;e.ceza=0;e.alive=false;strip(e);e.w={3:'musta'};e.am={};e.nd=[];e.slot=3;if(e===k){e.w[2]='bicak';e.nd=['fbicak','fbicak']}if(e===dd)give(e,'magnum');e.slot=3;let c=null;for(let i=0;i<20;i++){c=free();if(!yr.some(q=>Math.hypot(q[0]-c[0],q[1]-c[1])<7))break}yr.push(c);put(e,c,R()*6.28);if(!e.bot)ev('rol',{r:e.rol,e:e.id},e)}
  for(let i=0;i<6;i++)this.ipucu();S.phase='freeze';S.tm=MODES.katil.frz;if(n>1)ev('round',{n,ph:'freeze',tm:S.tm});sync(1);stat()},
 ipucu(){const c=free();S.md.o.push({k:'ipucu',id:++S.nid,x:n2(c[0]),y:n2(hW(...c)),z:n2(c[1]),r:n2(R()*6),by:-1})},
 live(){S.md.t1=S.time+KS;S.md.t='Kimseye güvenme';this.nt=S.time+10;sync(1)},
 step(dt){const m=S.md;if(m.bek){S.tm=Math.max(0,m.bek-S.time);if(S.time>m.bek){if(m.n>=S.limit){const b=ranked()[0];finish(b.g,b.k+' puan topladı',b)}else this.el()}return}
  for(const e of S.ents)if(e.ceza&&e.alive){e.ceza=0;e.prot=0;hurt(e,999,null,'dus')}
  S.tm=Math.max(0,m.t1-S.time);const k=kat(),sag=live().filter(e=>e!==k);if(!k?.alive)return this.son(0,'Katil yakalandı');if(!sag.length)return this.son(1,'Kimse kalmadı');if(S.tm<=0)return this.son(0,'Süre doldu, masumlar kurtuldu');
  if(S.time>this.nt){this.nt=S.time+9;if(m.o.filter(q=>q.k==='ipucu').length<8){this.ipucu();sync(1)}}
  for(const q of[...m.o]){const e=S.ents.find(e=>e.alive&&e.rol!=='katil'&&Math.hypot(e.x-q.x,e.z-q.z)<1.3&&Math.abs(e.y-q.y)<1.5&&(q.k==='ipucu'?!e.w[2]:!e.w[2]&&!e.suc));if(!e)continue;m.o.splice(m.o.indexOf(q),1);if(q.k==='ipucu'){e.ip++;ev('ipu',{e:e.id,n:e.ip},e);if(e.ip>=4){e.ip=0;this.ver(e)}}else this.ver(e);sync(1)}
  /* gören bot katili tanır */if((this.gt=(this.gt||0)-dt)<=0){this.gt=.4;const w=S.time-(k.kT||-9)<1.6||k.slot===2;if(w)for(const b of S.ents)if(b.bot&&b!==k&&b.alive&&!b.bil&&dist(b,k)<26&&sees(b,k))b.bil=S.time}},
 ver(e){give(e,'magnum');e.slot=2;inv(e);ev('ipu',{e:e.id,n:-1},e);if(e===S.me)S.fx({t:'slot'})},
 son(kz,why){const m=S.md,k=kat();m.bek=S.time+6;m.t=why;for(const e of S.ents){if(kz&&e===k)e.k+=3;if(!kz&&e!==k&&e.alive)e.k+=2}stat();ev('kson',{k:k.id,w:kz,why});sync(1)},
 hurt(v,d,by,k){if(S.md.bek)return 0;if(!by||by===v)return d;if(by.rol==='katil')return k==='bicak'||k==='fbicak'?250:0;return k==='magnum'?250:0},
 kill(v,by){v.resp=0;if(v.w[2]==='magnum')S.md.o.push({k:'silah',id:++S.nid,x:n2(v.x),y:n2(Math.max(0,hW(v.x,v.z))),z:n2(v.z),r:n2(R()*6),by:-1});if(!by||by===v)return sync(1);if(by.rol==='katil'){by.kT=S.time;by.lost=-9}else if(v.rol==='katil'){by.k+=3}else{by.k=Math.max(0,by.k-3);by.ceza=1;ev('yazi',{a:'Masum birini vurdun',b:v.name+' katil değildi',c:'tT'},by)}stat();sync(1)},
 see(a,b){const k=kat();if(S.md.bek)return false;if(a===k){const d=dist(a,b);if(d>30)return false;const s=live().filter(q=>q!==a&&q!==b&&Math.min(dist(q,b),dist(q,a))<17).length;return S.tm<40||s===0||s<2&&d<5}return b===k&&!!a.bil&&!!a.w[2]},
 rush:b=>b.rol==='katil'||b.bil&&!b.w[2],bot(b){if(b.rol==='katil'){const s=b.tg&&dist(b.tg,b)<7||S.time-(b.kT||-9)<.7?2:3;if(b.slot!==s)sel(b,s)}else{const s=b.w[2]&&(b.tg||b.bil&&dist(b,kat())<30)?2:3;if(b.slot!==s)sel(b,s)}return false},
 goal(b){const k=kat();if(b===k){if(S.time-(b.kT||-9)<5)return free();const v=live().filter(e=>e!==b).map(e=>[e,dist(e,b)+live().filter(q=>q!==e&&q!==b&&dist(q,e)<15).length*26]).sort((p,q)=>p[1]-q[1])[0];return v&&jit(L2(v[0]),1)}
  if(b.bil&&!b.w[2]&&dist(b,k)<30){let p=null,d=-1;for(let i=0;i<7;i++){const c=free(),l=Math.hypot(c[0]-k.x,c[1]-k.z);if(l>d){d=l;p=c}}const g=S.md.o.find(q=>q.k==='silah');return g&&dist(g,b)<dist(g,k)?[g.x,g.z]:p}if(b.bil&&b.w[2])return jit(L2(k),6);
  const q=S.md.o.filter(q=>!b.w[2]&&(q.k==='silah'||b.id%3!==0||R()<.3)).sort((p,q)=>dist(p,b)-dist(q,b))[0];return q&&dist(q,b)<60?[q.x,q.z]:free()},hold:1.1,
 spd:e=>e.rol==='katil'&&e.slot===2?1.1:1,msg:()=>'Rolün birazdan belli olacak',
 top(e){const r=e.rol,m=S.md||{};return`<div class="sc ${r==='katil'?'tT':r==='dedektif'?'tCT':''}">${r==='katil'?'Katil':r==='dedektif'?'Dedektif':'Masum'}<small>${e.k} puan</small></div><div class="tm ${S.tm<31&&S.phase==='live'&&!m.bek?'r':''}">${mm(S.tm)}<small>El ${m.n||1} / ${S.limit}</small></div><div class="sc">${S.ents.filter(q=>q.alive).length}<small>kişi sağ</small></div>`}};
/* ---------- dev boss ---------- */
/* takımın can hakkı: yanında gerçek oyuncu varsa botların ölümü haktan düşmez */
const sayan=()=>{const L=S.ents.filter(e=>!e.npc),h=L.filter(e=>!e.bot);return h.length?h:L};
export function canDus(v,sn){if(!sayan().includes(v))v.resp=sn+3;else if(S.md.can>0){S.md.can--;v.resp=sn}sync(1)}
export const canBit=()=>sayan().every(e=>!e.alive&&!(e.resp>0));
MODES.boss={team:1,coop:1,resp:1,free:1,cus:1,lim:[5,10,20],def:10,ln:'Can hakkı',time:900,frz:6,n:'Dev boss',d:'Takımca dev bir düşmana karşı. Üç aşaması var, yere işaretlenen yerlere havan düşer, yanında adam çağırır.'};
const BN=['Balyoz','Kasap','Demirbaş','Kara Tank'],boss=()=>S.ents.find(e=>e.bz&&e.npc);
const vur=(x,y,z,r,d,by)=>{boomAt(x,y,z,r,d,by,'he');ev('pop',{i:-1,k:'he',p:[x,y,z].map(n2)})};
HOOK.boss={noend:1,roster:coopR,rush:b=>b.npc,tn:g=>g?'Düşman':'Takımın',setup(){havuz(1,BN[(S.ents.length+(MAP.n||'').length)%BN.length],{bz:2.05,out:''});havuz(9,'Koruma')},
 first(){S.md={can:S.limit,as:0,z:[],mh:5000+S.ents.filter(e=>!e.npc).length*2900*[.75,1,1.3][S.diff]};for(const e of S.ents){e.alive=false;if(!e.npc)respawn(e)}respawn(boss());sync(1)},
 arm(e){if(!e.npc)return true;if(e.bz)kit(e,'minigun',0);else kit(e,pick(['mp5','ak','ump','nova','galil']),0);e.arm=0;e.helm=false},
 spot(e){if(e.bz)return ctr('M');if(!e.npc)return jit(base('CT'),7);const b=boss();return uzak(16,0,b?[b.x,b.z]:0)},
 put(e){if(e.bz){e.hp=e.mhp=Math.round(S.md.mh);e.zs=1.2}else if(e.npc){e.hp=80;e.zs=1}},
 /* iki buçuk saniye ateş, iki buçuk saniye nefes */bot(b,dt){if(b.bz){b.spT=S.time;b.stp=0;b.blind=0;if(S.time%5>2.4)b.bt=-.2}else if(!b.npc)for(const z of S.md.z){/* bot kırmızı halkadan çıkar */const x=b.x-z.x,q=b.z-z.z,d=Math.hypot(x,q)||.1;if(d<z.r+1){b.ck??=R();if(b.ck<.8)move(b,x/d*5,q/d*5,dt)}}return false},
 live(){this.hv=S.time+7;this.st=S.time+5;ev('bos',{a:'gel'})},
 step(dt){const m=S.md,b=boss(),P=live(0),T=S.time;if(canBit())return finish(1,'Canlarınız bitti, '+b.name+' ayakta');if(!b.alive)return;if(b.am.minigun)b.am.minigun[0]=300;m.t=`${m.can} can kaldı`;
  const o=b.hp/m.mh,as=o<.25?3:o<.5?2:o<.75?1:0;if(as>m.as){m.as=as;b.zs=1.2+as*.22;ev('bos',{a:'as',n:as});let n=2+as;for(const e of S.ents)if(e.npc&&!e.bz&&!e.alive&&n-->0)respawn(e);this.hv=T+1.5;sync(1)}
  if(T>this.hv&&P.length){this.hv=T+8.5-as*1.6;for(const e of[...P].sort(()=>R()-.5).slice(0,2+as)){const c=near(e.x+e.vx*.8+(R()-.5)*3,e.z+e.vz*.8+(R()-.5)*3);m.z.push({n:'',c:'#ff3a1c',x:n2(c[0]),z:n2(c[1]),y:n2(hW(...c)),r:4,o:-1,p:0,T:T+1.9+R()*.4})}ev('bos',{a:'hav'});sync(1)}
  for(const z of[...m.z])if(T>z.T){m.z.splice(m.z.indexOf(z),1);vur(z.x,z.y+.35,z.z,4.6,88,b);sync(1)}else z.p=1;
  if(T>this.st&&P.some(e=>dist(e,b)<6.5&&Math.abs(e.y-b.y)<3)){this.st=T+6.5-as;ev('bos',{a:'sok',p:[b.x,b.y,b.z].map(n2)});for(const e of P){const d=dist(e,b);if(d<8.5&&Math.abs(e.y-b.y)<2.5&&!e.air)hurt(e,40*(1-d/12),b,'he')}}sync()},
 hurt(v,d,by,k,hs){if(by?.bz&&k==='minigun')return d*[.09,.14,.24][S.diff]*(v.npc?0:1);if(by?.npc&&!by.bz)return d*.45;if(by?.npc&&v.npc)return 0;if(v.bz){if(!by||by===v)return 0;return Math.min(d*(hs?.55:1),420)}return d},
 kill(v,by){v.resp=0;if(v.bz){ev('bos',{a:'son'});for(let i=0;i<3;i++)vur(v.x+(R()-.5)*2,v.y+.6+i*.7,v.z+(R()-.5)*2,1,1,null);S.score[0]=1;for(const e of S.ents)if(e.npc&&e!==v)e.alive=false;finish(0,v.name+' devrildi',by);return}if(!v.npc)canDus(v,6)},
 goal(b){const B=boss();if(b.npc){const e=enyakin(b,0);return e&&L2(e)}return jit(L2(B),B.hp/S.md.mh<.25?20:15)},hold:.5,msg:()=>'Kırmızı halkadan kaç, kafasına ateş et',
 top(){const b=boss(),m=S.md;return b?`<div class="bos"><b>${b.name}</b><div><i style="width:${Math.max(0,Math.min(100,b.hp/(m.mh||1)*100)).toFixed(1)}%"></i><u></u><u></u><u></u></div><small>${m.can??''} can kaldı</small></div>`:''}};
/* ---------- haftanın modu: temel tür, bir silah kuralı ve bir oyun kuralı her pazartesi değişir ---------- */
const TB=['dm','ffa','kunye','dom','koth','ctf'];
const SL=[['Yalnız pompalı',['nova','xm','spas','cifte','aa12']],['Yalnız tabanca',0,['deagle','magnum','g18c','m1911','five7']],['Yalnız keskin nişancı',['awp','ssg','bora','kar98','mosin']],['Yalnız makineli',['negev','m249','pkm','p90']],['Bombaatar ve roket',['gl','rpg']],['Yay ve arbalet',['yay','arbalet']],['Serbest silah',null]];
const KU=[['Düşük yerçekimi',{grav:5.2}],['Yalnız kafadan',{hurt:(v,d,by,k,hs)=>hs||!by||by===v||W[k]?.proj?d:0}],['Vampir: leş can verir',{kill(v,by){if(by&&by!==v&&by.alive){by.hp=Math.min(150,by.hp+50);inv(by)}}}],['Ölen patlar',{kill(v,by){S.hfP=[...(S.hfP||[]),{x:v.x,y:v.y+.6,z:v.z,t:S.time+.35,by}]}}],['Çift hasar',{hurt:(v,d)=>d*2}],['Hızlı ayaklar',{spd:1.38}],['Minik askerler',{bz:.62}],['Dev askerler',{bz:1.32}]];
export const haftaNo=()=>Math.floor((Date.now()/864e5+3)/7);let HF=-1;
export function haftaKur(w=haftaNo()){if(HF===w)return;HF=w;const h=Math.imul(w,2654435761)>>>0,b=TB[w%TB.length],s=SL[(h>>>7)%SL.length],k=KU[(h>>>13)%KU.length],q=k[1],B=HOOK[b]||{};
 for(const x in MODES.hafta||{})delete MODES.hafta[x];MODES.hafta=Object.assign(MODES.hafta||{},MODES[b],{cus:1,grav:q.grav,n:'Haftanın modu',d:`Bu hafta: ${MODES[b].n}. ${s[0]}. ${k[0]}. Kurallar pazartesi değişir.`,hf:b});
 HOOK.hafta={...B,roster(o){haftaKur(o.hf||haftaNo());B.roster?.(o)},arm(e){if(s[1]===null)return B.arm?B.arm(e):true;kit(e,s[1]?pick(s[1]):0,s[2]?pick(s[2]):s[1]?'p250':0,['he'])},can:s[1]===null?B.can:()=>false,put(e){B.put?.(e);e.bz=q.bz||0},
  hurt(v,d,by,k_,hs){if(B.hurt)d=B.hurt(v,d,by,k_,hs);return d>0&&q.hurt?q.hurt(v,d,by,k_,hs):d},kill(v,by,k_){B.kill?.call(this,v,by,k_);q.kill?.(v,by)},step(dt){for(const p of[...(S.hfP||[])])if(S.time>p.t){S.hfP.splice(S.hfP.indexOf(p),1);vur(p.x,p.y,p.z,3.6,75,p.by)}B.step?.call(this,dt)},spd:e=>(B.spd?.(e)||1)*(q.spd||1),msg:()=>s[0]+'. '+k[0]};if(!B.goal)delete HOOK.hafta.goal}
haftaKur();
