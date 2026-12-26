// 3.0: adada iki araçlı tür. Büyük savaş (beş bölge, 16'ya 16) ve ralli (yolda tur atılan araba yarışı).
import {S,W,HOOK,MODES,BOTN,botAdlari,ev,foe,inv,finish,put,stat,n2,move,hurt,angd,strip} from './game.js';
import {N,S as CS,K,floorAt} from './world.js';
import {gen,POI,adaNo} from './brmap.js';
import {near,sync} from './modes.js';
import {botsuz,NET} from './net.js';
import {toward} from './br.js';
import {TT,cars,vOf,seat,seatPos,inCar,carNear,enter,exit,drive,aracCtl,aracAdim,aracNet,aracOn,botSur,botAra,kaydir,zrh,aracEk,it2,hal,tazele,kopukYakin,paletOnar,benNis} from './tasitk.js';
const R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,up=e=>e.alive&&!e.down;
const vEv=v=>ev('vh',{i:v.id,s:hal(v)});
/* ---------- büyük savaş ---------- */
MODES.buyuk={team:1,resp:1,free:1,tk:1,veh:1,maps:['ada','ada2'],map:'ada',ts:8,ks:'16’ya 16',lim:[150,300,500],def:300,ln:'Puan limiti',time:1500,frz:6,n:'Büyük savaş',d:'Adada 16’ya 16. Beş bölge için savaş, tanka, zırhlıya, helikoptere, cipe bin. Tuttuğun bölge puan yazar ve orada doğarsın.'};
const D_={};
/* üsler birbirinden en uzak iki yer, bölgeler aradakiler */
function duzen(){const a=adaNo();if(D_[a])return D_[a];const P=POI.map((p,i)=>[(p[1]+.5)*CS,(p[2]+.5)*CS,i,p[3]*CS]);let bd=0,u=[P[0],P[1]];for(const p of P)for(const q of P){const d=hyp(p[0]-q[0],p[1]-q[1]);if(d>bd){bd=d;u=[p,q]}}const[A,B]=u,dx=(B[0]-A[0])/bd,dz=(B[1]-A[1])/bd,L=P.filter(p=>p!==A&&p!==B).map(p=>[p,((p[0]-A[0])*dx+(p[1]-A[1])*dz)/bd,Math.abs((p[0]-A[0])*-dz+(p[1]-A[1])*dx)]).sort((p,q)=>p[2]-q[2]).slice(0,5).sort((p,q)=>p[1]-q[1]);return D_[a]={u:[A,B],z:L.map(q=>q[0])}}
const HB='ABCDE';
export const ARC={arac:1,ctl:(e,x,z,dt)=>e.veh?aracCtl(e,x,z,dt):0,net:(e,m)=>{aracNet(e,m)},on:aracOn};
const botAz=(b,v,dt,hx,hz,r)=>{/* araçtaki botun sürüşü ya da silah kullanması */const at=botAra(b,v,dt);if(seat(b)===0){const d=hyp(hx-v.x,hz-v.z);b.ct=(b.ct||0)+dt;if(d<r||b.sk3>1.6||b.ct>70){b.sk3=0;b.ct=0;b.cc=S.time+45;for(const q of inCar(v))if(q.bot)exit(q);return true}if(at&&TT[v.t].zr||TT[v.t].pal&&S.ents.some(q=>q.alive&&q.veh===(v.id+1)*8+1&&q.atg?.veh>0))drive(v,0,0,1,dt,b);else botSur(b,v,hx,hz,dt);if(b.veh>0){b.x=v.x;b.y=v.y;b.z=v.z;if(!at)b.yaw=v.yaw}}else{[b.x,b.y,b.z]=seatPos(v,seat(b));if(!S.ents.some(q=>q.alive&&q.veh===(v.id+1)*8)){exit(b);return true}if(!at)b.yaw=v.yaw}b.spd=0;return true};
/* listeyi yalnız ev sahibi kurar: isimler ve kişi sayısı iki tarafta aynı olur */
const liste=o=>{if(o.dolu)return;const sz=S.brN<40?12:16,hu=[0,1].map(g=>o.R.filter(r=>r.g===g&&!r.b)),nm=botAdlari(BOTN.filter(n=>!o.R.some(r=>!r.b&&r.n===n))),L=[];if(o.R.length<sz*2){let k=0;for(const g of[0,1])for(let i=0;i<sz;i++){const h=hu[g][i];L.push(h?{...h,g,i}:{g,i,sl:-1,n:nm[k%nm.length]+(k>=nm.length?' '+((k/nm.length|0)+1):''),b:1,pid:-1});if(!h)k++}o.R=L}o.dolu=1};
const fl0=NET.fill;NET.fill=(c,L)=>{fl0?.(c,L);if(c.mode==='buyuk'){if(botsuz(L)){c.R=c.R.filter(r=>!r.b);c.dolu=1}else liste(c)}};
HOOK.buyuk={...ARC,
 roster(o){liste(o);o.side=['T','CT']},
 setup(){cars();const q=duzen();for(const g of[0,1]){const[x,z]=q.u[g],o=q.u[1-g],y=Math.atan2(-(o[0]-x),-(o[1]-z));for(const[t,a,b]of[[0,12,6],[0,-12,6],[2,18,-8],[3,-18,-8],[1,6,14],[4,0,-22],[6,-5,-14]])aracEk(t,x+a,z+b,y)}for(const v of S.veh)v.o=[v.x,v.y,v.z,v.yaw];S.boomV=null},
 round(){const q=duzen();S.md={z:q.z.map((p,i)=>({n:HB[i],x:n2(p[0]),z:n2(p[1]),y:n2(floorAt(p[0],p[1],99)),r:14,o:-1,p:0,g:-1})),t:''};this.acc=this.pt=0;sync(1)},
 spot(e){const q=duzen(),Z=(S.md.z||[]).filter(z=>z.o===e.g&&!S.ents.some(p=>p.alive&&p.g!==e.g&&hyp(p.x-z.x,p.z-z.z)<34)),on=S.md.z?.filter(z=>z.o!==e.g)||[],s=z=>Math.min(...on.map(p=>hyp(p.x-z.x,p.z-z.z)),999);Z.sort((a,b)=>s(a)-s(b));const z=Z.length&&R()<.8?Z[R()<.65?0:R()*Z.length|0]:0,c=z?[z.x,z.z]:q.u[e.g],a=R()*6.28,r=z?9+R()*9:4+R()*14;return near(c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r)},
 goal(b){const L=S.md.z;if(b.hz===undefined||S.time>(b.hzT||0)||L[b.hz].o===b.g&&!(L[b.hz].g>=0&&L[b.hz].g!==b.g)&&R()<.7){b.hzT=S.time+45+R()*20;b.hz=L.map((z,i)=>[i,hyp(z.x-b.x,z.z-b.z)+(z.o===b.g?z.g>=0?-40:260:0)+R()*120]).sort((p,q)=>p[1]-q[1])[0][0]}const z=L[b.hz],d=hyp(z.x-b.x,z.z-b.z);if(d<22){const a=R()*6.28,r=R()*9;return near(z.x+Math.cos(a)*r,z.z+Math.sin(a)*r)}return toward(b,z.x,z.z)},hold:1.6,
 see:(a,b)=>hyp(a.x-b.x,a.z-b.z)<(W[a.w[a.slot]]?.scope?150:a.bot?78:140),
 hurt(v,d,by,k){if(zrh(v)&&k!=='bogul')return 0;return v.veh>0?d*.75:d},hide:(e,d)=>zrh(e)||d>150,
 kill(v){v.veh=0;v.resp=4.5;v.hz=undefined},
 pn:'Palet takılıyor',use(e,dt){paletOnar(e,dt)},
 tip(e){if(e.veh>0)return'araçtan in';if(kopukYakin(e))return'basılı tut, paleti tak';const c=!e.veh&&carNear(e);return c?TT[c.t].b.toLocaleLowerCase('tr'):''},
 useT(e){if(e.veh>0){exit(e);return true}if(kopukYakin(e))return true;const v=carNear(e);return!!v&&enter(e,v)},
 bot(b,dt){if(b.veh===-2){move(b,0,0,dt);if(!b.air)b.veh=0;return true}const v=vOf(b);if(!v)return false;const z=S.md.z[b.hz??0];return botAz(b,v,dt,z.x,z.z,TT[v.t].zr?24:20)},
 step(dt){S.adt=dt;aracAdim();const T=S.time,Z=S.md.z;this.acc+=dt;if(this.acc>.3){const d=this.acc;this.acc=0;let ch=0;for(const q of Z){let a=[0,0];for(const e of S.ents)if(up(e)&&e.veh>=0&&hyp(e.x-q.x,e.z-q.z)<q.r&&Math.abs(e.y-q.y)<9)a[e.g]++;const g=a[0]>a[1]?0:a[1]>a[0]?1:-1,k=Math.abs(a[0]-a[1]);if(g>=0&&q.o!==g){if(q.g!==g){q.g=g;q.p=0}q.p=Math.min(1,q.p+d/11*Math.min(4,k));ch=1;if(q.p>=1){q.o=g;q.p=0;q.g=-1;ev('zon',{n:q.n,g});for(const e of S.ents)if(e.alive&&e.g===g&&hyp(e.x-q.x,e.z-q.z)<q.r)e.a++}}else if(q.p>0){q.p=Math.max(0,q.p-d/9);if(!q.p)q.g=-1;ch=1}}if(ch)sync()}
  this.pt+=dt;if(this.pt>4){this.pt=0;let ch=0;for(const q of Z)if(q.o>=0){S.score[q.o]++;ch=1}for(const g of[0,1])if(S.score[g]>=S.limit){stat();finish(g,'Puan limitine ulaşıldı');return}if(ch)stat()}
  for(const v of S.veh){if(v.on){const bos=!inCar(v).length;if(!bos||hyp(v.x-v.o[0],v.z-v.o[2])<4)v.bs=T;else if(T-(v.bs||T)>70&&!S.ents.some(e=>!e.bot&&hyp(e.x-v.x,e.z-v.z)<60)){v.bs=T;[v.x,v.y,v.z,v.yaw]=v.o;v.v=v.p=v.rl=0;v.hp=TT[v.t].hp;tazele(v);vEv(v)}continue}v.oT=v.oT||T+38;if(T>v.oT&&!S.ents.some(e=>e.alive&&hyp(e.x-v.o[0],e.z-v.o[2])<5)){v.oT=0;[v.x,v.y,v.z,v.yaw]=v.o;v.v=v.p=v.rl=v.vy=v.dv=0;v.hp=TT[v.t].hp;tazele(v);v.on=1;v.bs=T;vEv(v)}}
  for(const b of S.ents){if(!b.bot||!up(b)||b.veh||b.tg||(b.aT||0)>T||b.cc>T)continue;b.aT=T+1+R()*.6;const z=Z[b.hz??0];if(hyp(z.x-b.x,z.z-b.z)<95)continue;let c=null,m=46;for(const v of S.veh){if(!v.on||v.t>3&&v.t!==6||Math.abs(v.v)>3||Math.abs(v.y-b.y)>6)continue;const L=inCar(v);if(L.some(e=>foe(e,b))||L.length>=TT[v.t].se.length)continue;const d=hyp(v.x-b.x,v.z-b.z)+(L.length?-6:0);if(d<m){m=d;c=v}}if(!c)continue;if(hyp(c.x-b.x,c.z-b.z)<6){if(enter(b,c)){b.ct=0;const s=S.ents.find(e=>e.veh===(c.id+1)*8);if(s&&s!==b&&s.bot)b.hz=s.hz}}else if(b.cg!==c.id||!b.plan.length){b.cg=c.id;b.plan=[toward(b,c.x+Math.cos(c.yaw)*2,c.z-Math.sin(c.yaw)*2)];b.path=null;b.hold=0;b.wait=0;b.ck=T}else if(T-(b.ck||T)>16)b.cc=T+40}},
 msg:()=>'Bölgeleri al, araçları kullan',top(e){const g=e.g,Z=S.md.z||[];return`<div class="sc t${S.side[g]}">${S.score[g]}</div><div class="tm">${Z.map(q=>`<i class="bg ${q.o>=0?'t'+S.side[q.o]:''}${q.g>=0?' y':''}">${q.n}</i>`).join('')}<small>${S.phase==='freeze'?'Hazırlan':S.limit+' puana ilk ulaşan kazanır'}</small></div><div class="sc t${S.side[1-g]}">${S.score[1-g]}</div>`},
 radar(c,f){for(const v of S.veh)if(v.on){c.fillStyle='#c9d49a';c.fillRect(v.x*f-2.5,v.z*f-2.5,5,5)}}};
/* ---------- ralli ---------- */
MODES.yaris={solo:1,cus:1,veh:1,maps:['ada','ada2'],map:'ada',pn:'Kapı',lim:[1,2,3],def:2,ln:'Tur',time:900,frz:6,n:'Ada rallisi',d:'Araba yarışı. Kapılardan sırayla geç, turları ilk bitiren kazanır. Takılırsan Kullan tuşu seni son kapıya koyar.'};
const Y_={};
/* yollardan kapalı bir pist: en uygun döngü, hücre hücre yol */
export function rota(){const a=adaNo();if(Y_[a])return Y_[a];const d=gen(),I=(x,z)=>z*N+x,ok=i=>!K[i]&&!d.rb[i]&&d.te[i]>.1,
 yol=(A,B)=>{/* kova kuyruklu en kısa yol; yol dışı pahalı */const g=new Float32Array(N*N).fill(1e9),pr=new Int32Array(N*N).fill(-1),Q=[[]],s=I(...A),e=I(...B);g[s]=0;Q[0].push(s);for(let c=0;c<Q.length;c++)for(const i of Q[c]||[]){if(g[i]<c)continue;if(i===e){c=1e9;break}const x=i%N,z=i/N|0;for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+p,Z=z+q,j=I(X,Z);if(X<4||Z<4||X>N-5||Z>N-5||!ok(j)||Math.abs(d.te[j]-d.te[i])>.7)continue;const G=c+(d.gt[j]===2?1:7);if(G<g[j]){g[j]=G;pr[j]=i;(Q[G]||(Q[G]=[])).push(j)}}}const L=[];if(g[e]>1e8)return null;for(let i=e;i>=0;i=pr[i])L.push(i);return L.reverse()},
 yk=p=>{let b=null,m=1e9;for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const x=p[1]+i,z=p[2]+j,q=I(x,z);if(ok(q)&&d.gt[q]===2&&i*i+j*j<m){m=i*i+j*j;b=[x,z]}}return b},P=POI.map(yk);
 const YL={},yl=(i,j)=>{const a=Math.min(i,j),b=Math.max(i,j),k=a*99+b;if(!(k in YL))YL[k]=yol(P[a],P[b]);const L=YL[k];return L&&(i<j?L:[...L].reverse())},kes=C=>{for(let ch=1;ch;){ch=0;for(let i=0;i<C.length&&C.length>40;i++){const n=C.length;if(C[i]===C[(i+2)%n]){const a=(i+1)%n,b=(i+2)%n;C=C.filter((_,k)=>k!==a&&k!==b);ch=1;break}}}return C};
 const ad=[];const n=P.length;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){if(!P[i]||!P[j]||!P[k])continue;const u=(p,q)=>hyp(p[0]-q[0],p[1]-q[1]),t=u(P[i],P[j])+u(P[j],P[k])+u(P[k],P[i]),c=Math.min(u(P[i],P[j]),u(P[j],P[k]),u(P[k],P[i])),s=Math.abs(t-250)+Math.max(0,60-c)*3;ad.push([s,i,j,k])}ad.sort((a,b)=>a[0]-b[0]);
 let C=null,bs=1e9;for(const[s,...q]of ad.slice(0,16)){let D=[];for(let k=0;k<3;k++){const L=yl(q[k],q[(k+1)%3]);if(!L){D=null;break}D.push(...L.slice(1))}if(!D)continue;D=kes(D);if(D.length<150)continue;/* aynı yoldan geri dönülen ve yol dışı kalan kısım kötü */const st=new Map();D.forEach((i,k)=>st.set(i,k));let u=0,o=0;const n=D.length;D.forEach((i,k)=>{if(d.gt[i]!==2)o++;for(const j of[i,i+1,i-1,i+N,i-N]){const w=st.get(j);if(w!==undefined&&Math.min(Math.abs(w-k),n-Math.abs(w-k))>8){u++;break}}});const c=u*3+o*1.5+Math.abs(n-300)*.25+s*.05;if(c<bs){bs=c;C=D}}
 /* 2 hücre geniş yolun ortasına çek ve yumuşat */const pt=C.map(i=>{const x=i%N,z=i/N|0;let sx=0,sz=0,c=0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const q=I(x+k,z+j);if(d.gt[q]===2&&ok(q)){sx+=k;sz+=j;c++}}return[(x+.5+(c?sx/c:0))*CS,(z+.5+(c?sz/c:0))*CS]}),m=pt.length,T=pt.map((_,i)=>{let x=0,z=0;for(let k=-1;k<=1;k++){const q=pt[(i+k+m)%m];x+=q[0]/3;z+=q[1]/3}return[x,z]});
 /* düz bir yerden başlat */let s=0,sm=1e9;for(let i=0;i<m;i++){let v=0;for(let k=-9;k<5;k++){const a=T[(i+k+m)%m],b=T[(i+k+1+m)%m],c=T[(i+k+2+m)%m];v+=Math.abs(angd(Math.atan2(c[0]-b[0],c[1]-b[1]),Math.atan2(b[0]-a[0],b[1]-a[1])))}if(v<sm){sm=v;s=i}}const Q=[...T.slice(s),...T.slice(0,s)],adet=Math.max(6,Math.round(m*CS/95)),kp=Array.from({length:adet},(_,i)=>Math.round(i*m/adet)%m);
 return Y_[a]={p:Q,kp,L:m*CS}}
const yon=i=>{const P=rota().p,n=P.length,a=P[(i+n)%n],b=P[(i+2)%n];return Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]))};
const koy=(v,i,yn=0)=>{const P=rota().p,n=P.length,j=((i%n)+n)%n,q=P[j],y=yon(j);v.x=q[0]+Math.cos(y)*yn;v.z=q[1]-Math.sin(y)*yn;v.y=floorAt(v.x,v.z,99);v.yaw=y;v.v=v.p=v.rl=0};
const kalan=e=>{const Y=rota(),q=Y.p[Y.kp[((e.cs||0)+1)%Y.kp.length]];return hyp(q[0]-e.x,q[1]-e.z)};
export const sira=()=>S.ents.filter(e=>!e.npc).sort((a,b)=>(a.fin||99)-(b.fin||99)||(b.cs||0)-(a.cs||0)||kalan(a)-kalan(b));
HOOK.yaris={...ARC,noend:1,rank:(a,b)=>(a.fin||99)-(b.fin||99)||(b.cs||0)-(a.cs||0)||kalan(a)-kalan(b),can:()=>false,hide:()=>false,spd:()=>1,
 setup(){S.boomV=null;S.veh=S.ents.map((e,i)=>{const v={id:i,t:0,x:0,z:0,y:0,yaw:0,v:0,hp:TT[0].hp,on:1,p:0,rl:0,sv:0,vy:0};koy(v,-3-(i>>1)*3-(i&1?1:0),i&1?1.55:-1.55);return v});S.ents.forEach(e=>{e.cs=0;e.fin=0;e.wi=2})},
 round(){const Y=rota();S.md={z:Y.kp.map((i,k)=>({n:k?String(k):'Bitiş',x:n2(Y.p[i][0]),z:n2(Y.p[i][1]),y:n2(floorAt(...Y.p[i],99)),r:9,a:n2(yon(i)),o:-1})),t:'',fn:0};sync(1);S.ents.forEach((e,i)=>enter(e,S.veh[i]))},
 arm(e){strip(e);e.w={3:e.mel};e.am={};e.slot=3},spot:e=>{const v=S.veh[e.id];return[v.x,v.z]},yaw:e=>S.veh[e.id].yaw,
 hurt:()=>0,ctl(e,x,z,dt){if(!e.veh)return 1;if(S.phase!=='live'||e.fin){x=0;z=0;S.hb=1}const r=aracCtl(e,x,z,dt);if(r===1){const v=vOf(e);if(v){it2(v);e.x=v.x;e.z=v.z}}return r},
 tip:e=>e.veh>0&&!e.fin&&Math.abs(vOf(e)?.v||0)<3.5&&S.live>4?'son kapıya dön':'',useT(e){const v=vOf(e);if(v&&!e.fin&&(e.gdT||0)<S.time&&Math.abs(v.v)<4&&S.phase==='live')this.geri(e,v);return true},
 geri(e,v){e.gdT=S.time+4;const Y=rota(),k=Y.kp[(e.cs||0)%Y.kp.length];koy(v,k+1,(e.id%3-1)*1.4);e.wi=k+2;e.sk4=0;vEv(v);e.x=v.x;e.y=v.y;e.z=v.z;if(e.pid>0)S.send({t:'gd',s:[v.x,v.y,v.z,v.yaw].map(n2),v:v.id,e:e.id},e)},
 on(d){aracOn(d);if(d.t==='gd'){const v=S.veh[d.v];[v.x,v.y,v.z,v.yaw]=d.s;v.v=0}},
 kill(v){v.resp=1},
 bot(b,dt){const v=vOf(b);if(!v)return true;if(S.phase!=='live'||b.fin){drive(v,0,0,1,dt,b)}else{const P=rota().p,n=P.length;b.wi=b.wi??2;for(let k=0;k<6;k++){const q=P[b.wi%n];if(hyp(q[0]-v.x,q[1]-v.z)<9)b.wi++;else break}const a=P[(b.wi+(Math.abs(v.v)>12?1:0))%n],f=P[(b.wi+5)%n],yn=((b.id%4)-1.5)*.5,y=yon(b.wi%n),h=angd(Math.atan2(-(a[0]+Math.cos(y)*yn-v.x),-(a[1]-Math.sin(y)*yn-v.z)),v.yaw),g=Math.abs(angd(Math.atan2(-(f[0]-v.x),-(f[1]-v.z)),v.yaw)),mx=Math.min([14.5,16.8,19.2][S.diff]+((b.id*7)%10)*.22+Math.sin(S.time*.13+b.id*2.1)*.9,g>.9?8.5:g>.5?12:g>.25?16:99);
   drive(v,cl(-h*2.8,-1,1),b.gr>0?-1:v.v>mx+2?-.5:v.v>mx?0:1,0,dt,b);b.gr=Math.max(0,(b.gr||0)-dt);b.sk4=Math.abs(v.v)<1.2?(b.sk4||0)+dt:Math.max(0,(b.sk4||0)-dt*2);if(b.sk4>1&&!b.gr&&!b.grN){b.gr=.9;b.grN=1;b.sk4=0}if(b.sk4>1.6&&b.grN){b.grN=0;this.geri(b,v)}if(v.v>8)b.grN=0;it2(v)}
  b.x=v.x;b.y=v.y;b.z=v.z;b.yaw=v.yaw;b.spd=0;return true},
 step(dt){S.adt=dt;aracAdim();const Y=rota(),C=Y.kp.length,top=C*S.limit,T=S.time;S.tm=Math.max(0,(S.md.son||MODES.yaris.time+(S.md.t0??(S.md.t0=T)))-T);
  for(const e of S.ents){const v=S.veh[e.id];if(!e.alive)continue;if(!vOf(e)){e.arT=e.arT||T+2;if(T>e.arT){e.arT=0;v.on=1;v.hp=TT[0].hp;enter(e,v);this.geri(e,v)}continue}if(!e.fin&&v.hp<TT[0].hp)v.hp=Math.min(TT[0].hp,v.hp+dt*14);if(v.y<-.7&&(e.gdT||0)<T)this.geri(e,v);if(e.fin)continue;const z=S.md.z[((e.cs||0)+1)%C];if(hyp(v.x-z.x,v.z-z.z)<z.r){e.cs=(e.cs||0)+1;e.k=e.cs;ev('yc',{e:e.id,i:e.cs,n:top,c:C});if(e.cs>=top){e.fin=++S.md.fn;ev('yb',{e:e.id,s:e.fin,T:n2(T-S.md.t0)});if(!S.md.son){S.md.son=T+30;sync(1)}}stat()}}
  const hu=S.ents.filter(e=>!e.bot);if(S.md.son&&(T>S.md.son||hu.length&&hu.every(e=>e.fin)||S.ents.every(e=>e.fin))||S.tm<=0){const b=sira()[0];finish(b.g,b.fin?'Ralliyi ilk bitiren':'Süre doldu, en önde',b)}},
 zg(i){const c=S.md.z.length,n=((S.me?.cs||0)+1)%c;return S.me?.fin?-1:i===n?1:i===(n+1)%c?0:-1},msg:()=>'Kapılardan sırayla geç',
 top(e){const L=sira(),p=L.indexOf(e)+1,C=(S.md.z||[]).length||1;return`<div class="sc">${p}.<small>${L.length} araç</small></div><div class="tm">${S.md.son?mm_(S.tm):mm_(S.live||0)}<small>${S.phase==='freeze'?'Motorları çalıştırın':S.md.son?'Bitişe kalan süre':e.fin?'Bitirdin':`Tur ${Math.min(S.limit,((e.cs||0)/C|0)+1)} / ${S.limit}`}</small></div><div class="sc">${(e.cs||0)%C}<small>${C} kapı</small></div>`},
 mon:e=>{const v=vOf(e);return v?`<b class="hiz">${Math.round(Math.abs(v.v)*5.6)}</b> <small>km/sa</small>`:''},
 radar(c,f){const P=rota().p;c.strokeStyle='rgba(255,201,74,.9)';c.lineWidth=2.6;c.beginPath();P.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0]*f,q[1]*f));c.closePath();c.stroke()},
 fx(d){const e=S.ents[d.e];if(d.t==='yc'&&e)e.cs=d.i;if(d.t==='yb'&&e){e.fin=d.s}}};
const mm_=t=>{t=Math.max(0,Math.floor(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
