// Oyun kuralları. Rol 0: tek kişilik, 1: oda sahibi (yetkili), 2: misafir. Yetkili taraf canı, skoru, parayı, botları ve bombayı yürütür.
import {W as GUNS,GG,DUM} from './data.js';
import {MELEE,NADES} from './guns.js';
import {N,S as CS,K,MAP,hW,cast,path,blocked,floorAt,inB,siteAt} from './world.js';
export {GG};
export const W={...GUNS},ND=NADES;for(const k in MELEE)W[k]={slot:3,melee:1,pen:.85,spd:1.12,money:1500,...MELEE[k]};
export const S={role:0,ents:[],me:null,phase:'menu',tm:0,time:0,mode:'bomb',diff:1,score:[0,0],loss:[0,0],side:['T','CT'],round:0,bomb:null,plant:null,nades:[],smokes:[],items:[],noises:[],over:false,limit:0,ord:null,site:'A',nid:0,fx:()=>{},send:()=>{},paused:false};
const R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[Math.floor(R()*a.length)];
export const angd=(a,b)=>{let d=(a-b)%6.283185;if(d>Math.PI)d-=6.283185;if(d<-Math.PI)d+=6.283185;return d};
export const dirOf=(y,p)=>[-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)];
export const DIFF=[{react:.75,err:.1,turn:4.5,hs:.06},{react:.42,err:.058,turn:7,hs:.18},{react:.23,err:.032,turn:11,hs:.38}];
export const TN={T:'Teröristler',CT:'Anti teröristler'},BOTN=['Baran','Deniz','Ece','Mert','Kuzgun','Yaman','Selin','Atlas','Rüya','Umut'];
export const MODES={bomb:{n:'Bomba',d:'Bombayı kur ya da çöz. Yedi raundu ilk alan kazanır.'},dm:{n:'Takım savaşı',d:'Ölünce hemen dönersin, silahlar ücretsiz. Limite ilk ulaşan takım kazanır.',lim:[30,50,75],def:50},ffa:{n:'Herkes tek',d:'Takım yok, herkes düşman. Limite ilk ulaşan kazanır.',lim:[15,30,50],def:30},gg:{n:'Silah yarışı',d:'Her leşte sıradaki silaha geçersin. Son leş bıçakla alınır.'},range:{n:'Atış poligonu',d:'Hedeflere atış yap, silahları dene. Süre ve para yok.'}};
const auth=()=>S.role!==2;
/* olay: kendi ekranına ve (odayı kuransa) herkese */
export function ev(t,d={},to){d.t=t;if(!to||to===S.me)S.fx(d);if(S.role===1)S.send(d,to)}
export const id=e=>S.ents.indexOf(e);
export const gr=e=>S.mode==='ffa'?e.id:e.g,foe=(a,b)=>gr(a)!==gr(b),isM=k=>!!W[k]?.melee,isDM=()=>S.mode==='dm'||S.mode==='ffa';
export const cur=e=>e.slot===4?(e.nd[0]||e.w[3]):e.slot===5?'bomb':e.w[e.slot]||e.w[3];
export const eye=e=>e.y+1.62-e.crouch*.52;
const pistolOf=e=>e.team==='T'?'g18':'usp';
export const give=(e,k)=>{const w=W[k];e.w[w.slot]=k;e.am[k]=[w.mag,w.res]};
export function mkEnt(i,g,name,o={}){return{id:0,i,g,team:S.side[g],name,bot:true,pid:-1,mel:pick(Object.keys(MELEE)),skin:R()<.45?pick(['col','orman','sehir','kizil','mavi','karbon']):'fabrika',x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,hp:0,arm:0,helm:false,money:800,w:{},slot:2,am:{},nd:[],k:0,d:0,a:0,mvp:0,dmg:0,hsk:0,sh:0,ht:0,kw:{},rk:0,rd:0,lv:0,alive:false,crouch:0,ln:0,lnT:0,heat:0,px:0,py:0,cd:0,rl:0,blind:0,spd:0,stp:0,air:false,fired:-9,hurtBy:{},lif:0,hist:[],use:0,cr:0,...o}}
export function strip(e){e.w={3:e.mel};e.am={};e.nd=[];e.arm=0;e.helm=false;give(e,pistolOf(e));e.slot=2}
export function sel(e,s){if(s===e.slot&&s!==4)return false;if(s===4){if(!e.nd.length)return false;if(e.slot===4)e.nd.push(e.nd.shift())}else if(s===5){if(!S.bomb||S.bomb.by!==e.id)return false}else if(!e.w[s])return false;if(e.slot!==s)e.last=e.slot;e.slot=s;e.rl=0;e.rs='';e.cd=Math.max(e.cd,.38);e.thr=0;return true}
const lnO=e=>{const L=e.ln*.31;return L?[Math.cos(e.yaw)*L,-Math.sin(e.yaw)*L]:[0,0]};export const leanOff=lnO;
/* ---------- görüş ve isabet ---------- */
export function smoked(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,L=dx*dx+dy*dy+dz*dz||1e-6;for(const s of S.smokes){if(s.t<.5||s.t>15)continue;const u=cl(((s.x-ax)*dx+(s.y+1.3-ay)*dy+(s.z-az)*dz)/L,0,1);if(Math.hypot(ax+dx*u-s.x,(ay+dy*u-s.y-1.3)*.9,az+dz*u-s.z)<2.9)return true}return false}
export function sees(a,b,fov=1.05){if(!b.alive||a.blind>.4)return false;const la=lnO(a),lb=lnO(b),ex=a.x+la[0],ey=eye(a),ez=a.z+la[1],dx=b.x+lb[0]-ex,dz=b.z+lb[1]-ez,d=Math.hypot(dx,dz);if(fov&&d>2.5&&Math.abs(angd(Math.atan2(-dx,-dz),a.yaw))>fov)return false;
 for(const h of[eye(b)-.02,b.y+.95]){const dy=h-ey,l=Math.hypot(dx,dy,dz)||1e-6;if(cast(ex,ey,ez,dx/l,dy/l,dz/l,l).none&&!smoked(ex,ey,ez,b.x,h,b.z))return true}return false}
const rayS=(o,d,x,y,z,r)=>{const lx=x-o[0],ly=y-o[1],lz=z-o[2],b=lx*d[0]+ly*d[1]+lz*d[2],c=lx*lx+ly*ly+lz*lz-b*b;return c>r*r||b<0?1e9:Math.max(0,b-Math.sqrt(r*r-c))};
const rayC=(o,d,x,z,r,y0,y1)=>{const a=d[0]*d[0]+d[2]*d[2];if(a<1e-9)return 1e9;const lx=x-o[0],lz=z-o[2],b=(lx*d[0]+lz*d[2])/a,c=lx*lx+lz*lz-b*b*a;if(c>r*r||b<0)return 1e9;const t=Math.max(0,b-Math.sqrt((r*r-c)/a)),y=o[1]+d[1]*t,ym=o[1]+d[1]*b;return y>=y0&&y<=y1||ym>=y0&&ym<=y1?t:1e9};
function hitTest(e,q,o,d){const k=1-q.crouch*.3,L=[Math.cos(q.yaw)*q.ln*.31,-Math.sin(q.yaw)*q.ln*.31],h=rayS(o,d,q.x+L[0]-Math.sin(q.yaw)*.05,q.y+1.66*k,q.z+L[1]-Math.cos(q.yaw)*.05,.155),b=rayC(o,d,q.x+L[0]*.5,q.z+L[1]*.5,.29,q.y+.86*k,q.y+1.5*k),l=rayC(o,d,q.x,q.z,.23,q.y,q.y+.86*k),t=Math.min(h,b,l);return t>1e8?null:{t,p:t===h?'head':t===b?'body':'leg'}}
const past=(e,T)=>{const h=e.hist;if(!T||!h.length)return e;let i=h.length-1;while(i>0&&h[i].T>T)i--;const a=h[i],b=h[i+1]||a,u=b===a?0:cl((T-a.T)/(b.T-a.T),0,1);return{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u,crouch:a.c,ln:a.l,yaw:a.w}};
const mul=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export function spread(e,w){const A=e.ads||0;return w.sp*(e.crouch>.5?.7:1)*(w.pel?1-.25*A:1-.6*A)+w.mv*cl(e.spd/5.5-.25,0,1)*(1-.45*A)+(e.air?.09:0)+Math.min(e.heat*.0022,.028)*(1-.5*A)+(w.scope&&!(e.bot||A>.7)?.06:0)}
/* mermi izi: {pts, acc} . T verilirse hedefler o ana geri sarılır */
export function trace(e,k,o,yaw,pitch,sp,seed,T){const w=W[k],rn=mul(seed),pts=[],acc=new Map();
 for(let i=0;i<(w.pel||1);i++){const a=rn()*6.283,r=Math.sqrt(rn())*sp,d=dirOf(yaw+Math.cos(a)*r,pitch+Math.sin(a)*r),c=cast(...o,...d,w.range||150);let best=c.t,h=null,v=null;
  for(const q of S.ents)if(q.alive&&q!==e&&foe(q,e)){const s=hitTest(q,past(q,T),o,d);if(s&&s.t<best){best=s.t;h=s;v=q}}
  pts.push([o[0]+d[0]*best,o[1]+d[1]*best,o[2]+d[2]*best,v?1:c.none?2:0,c.nx,c.ny,c.nz,c.none||v?-1:c.cz*N+c.cx]);
  if(v){let dm=w.dmg*(h.p==='head'?(w.mag?4:1.6):h.p==='leg'?.75:1)*(w.pel?Math.max(.15,1-best/22):w.fo?1-Math.min(.35,best/w.fo):1);const A=acc.get(v)||{d:0,hs:false,arm:0},pr=h.p==='head'?v.helm:h.p==='body'&&v.arm-A.arm>0;if(pr&&v.arm-A.arm>0){A.arm+=dm*(1-w.pen)*.6;dm*=w.pen}A.d+=dm;A.hs=A.hs||h.p==='head';acc.set(v,A)}}
 return{pts,acc}}
export function reload(e){const k=cur(e),w=W[k];if(!w||!w.mag||e.rl>0||e.am[k][0]>=w.mag||e.am[k][1]<=0)return false;e.rem=e.am[k][0]===0;e.rs=w.pel?'in':'';e.rlT=e.rl=w.pel?.4:w.rl*(e.rem?1:.84);if(auth())ev('rl',{e:e.id,d:e.rl});return true}
/* ateş: yerel oyuncu ve botlar. Misafirde yalnızca iz çizilir, hasarı oda sahibi hesaplar */
export function fire(e){const k=cur(e);if(S.phase==='freeze'||S.phase==='over'||e.cd>0||!e.alive)return false;if(k==='bomb'||ND[k])return false;
 const w=W[k];if(e.rl>0){if(!w.pel||e.am[k][0]<1)return false;e.rl=0;e.rs=''}if(w.mag){if(e.am[k][0]<=0){e.cd=.25;if(!reload(e)&&!e.bot)S.fx({t:'dry'});return false}e.am[k][0]--}
 e.prot=0;e.cd=60/w.rpm;e.fired=S.time;const L=lnO(e),o=[e.x+L[0],eye(e),e.z+L[1]],sp=w.mag?spread(e,w):0,seed=R()*1e9|0,yaw=e.yaw+e.py,pitch=e.pitch+e.px;
 if(S.role===2)S.send({t:'f',k,o,y:yaw,p:pitch,s:sp,r:seed,T:S.view});
 shot(e,k,o,yaw,pitch,sp,seed);if(w.mag){recoil(e,w,k);e.sh++}return true}
function recoil(e,w,k){e.heat=Math.min(e.heat+1,14);const z=e.bot?.35:w.scope?1:1-.28*(e.ads||0),n=e.heat,sd=k.length*1.7+k.charCodeAt(0);e.px+=w.rec*(n<9?.78+n*.045:.5)*z;e.py+=(Math.sin(n*.62+sd)*cl((n-2)/5,.12,1)*.95+(R()-.5)*.28)*w.rec*z}
function shot(e,k,o,yaw,pitch,sp,seed,T){const w=W[k],{pts,acc}=trace(e,k,o,yaw,pitch,sp,seed,T);S.noises.push({x:e.x,z:e.z,g:gr(e),r:w.sil||!w.mag?9:45,t:S.time});
 const d={t:'shot',e:e.id,k,p:pts.map(p=>[...p.slice(0,3).map(n2),...p.slice(3)])};S.fx(d);if(S.role===1)S.send(d,null,e);if(!auth())return;if(acc.size&&w.mag)e.ht++;for(const[v,A]of acc){v.arm=Math.max(0,v.arm-A.arm);hurt(v,A.d,e,k,A.hs)}}
export const n2=v=>Math.round(v*100)/100;
/* oda sahibi: misafirin atışı */
export function remoteFire(e,m){const w=W[m.k];if(!e.alive||!w||S.phase==='freeze'||S.phase==='over'||!Array.isArray(m.o)||m.o.length!==3||![...m.o,m.y,m.p,m.s,m.r].every(Number.isFinite))return;if(e.w[w.slot]!==m.k||S.time-e.fired<60/w.rpm*.72)return;
 if(Math.hypot(m.o[0]-e.x,m.o[1]-eye(e),m.o[2]-e.z)>2.2)return;if(w.mag){const a=e.am[m.k];if(e.rl>0&&e.rl<.45&&!w.pel)endReload(e,m.k);if(!a||a[0]<=0)return;if(w.pel){e.rl=0;e.rs=''}a[0]--;e.sh++}e.slot=w.slot;e.fired=S.time;e.prot=0;shot(e,m.k,m.o,m.y,m.p,cl(m.s,w.mag?w.sp*.35:0,.3),m.r|0,cl(+m.T||S.time,S.time-.45,S.time))}
function endReload(e,k){const w=W[k],a=e.am[k];e.rl=0;if(!w||!a)return;const n=Math.min(w.mag-a[0],a[1]);a[0]+=n;a[1]-=n}
/* ---------- hasar ---------- */
export function hurt(v,d,by,k,hs){if(!auth()||!v.alive||S.phase==='over'&&k!=='bomb'||v.prot>0||S.god&&v===S.me)return;
 if(by&&foe(by,v)){const q=Math.min(d,v.hp);by.dmg+=q;by.rd+=q}v.hp-=d;v.stp=.25;if(by)v.hurtBy[by.id]=(v.hurtBy[by.id]||0)+d;
 if(v.bot&&by&&foe(by,v)&&!v.tg){v.look=Math.atan2(-(by.x-v.x),-(by.z-v.z));v.lookT=1.6}
 ev('hurt',{v:v.id,b:by?by.id:-1,d:Math.round(d),h:hs?1:0,k,hp:Math.max(0,Math.ceil(v.hp)),a:Math.round(v.arm),kl:v.hp<=0?1:0});if(v.hp<=0)kill(v,by,k,hs)}
function kill(v,by,k,hs){v.alive=false;v.hp=0;v.d++;v.rl=0;v.pl=v.def=0;v.diedAt=S.time;let dx=0,dz=0;if(by&&by!==v){dx=v.x-by.x;dz=v.z-by.z;const l=Math.hypot(dx,dz)||1,p=W[k]&&(W[k].bolt||W[k].pel)?3.4:k==='he'?5:1.9;dx*=p/l;dz*=p/l}
 if(by&&by!==v&&foe(by,v)){by.k++;by.rk++;if(hs)by.hsk++;by.kw[k]=(by.kw[k]||0)+1;by.money=Math.min(16000,by.money+(W[k]?W[k].money:300))}for(const q of S.ents)if(q!==by&&foe(q,v)&&(v.hurtBy[q.id]||0)>40)q.a++;
 ev('kill',{v:v.id,b:by?by.id:-1,k,h:hs?1:0,i:[n2(dx),n2(dz)]});stat();
 if(S.mode!=='bomb'){v.resp=v.dum?1.3:3;score(v,by,k);return}
 for(const s of[1,2])if(v.w[s]&&!(s===2&&v.w[1]))dropGun(v,v.w[s]);if(S.bomb&&S.bomb.by===v.id)dropBomb(v);if(by&&by.pid>0)inv(by);check()}
export const stat=()=>{if(S.role===1)S.send({t:'st',sc:S.score,rn:S.round,e:S.ents.map(e=>[e.k,e.d,e.a,e.money,e.mvp,e.lv,Math.round(e.ping||0)])})};
export const inv=e=>{if(S.role===1&&e.pid>0)S.send({t:'inv',w:e.w,am:e.am,nd:e.nd,arm:Math.round(e.arm),helm:e.helm,money:e.money,lv:e.lv,s:e.slot},e)};
/* ---------- eşyalar ---------- */
export function dropGun(e,k,toss){const a=e.am[k]||[W[k].mag,W[k].res];let x=e.x+(R()-.5),z=e.z+(R()-.5);if(toss){const f=dirOf(e.yaw,0),t=cast(e.x,e.y+1.2,e.z,f[0],0,f[2],2.6),l=t.none?2.6:Math.max(0,t.t-.4);x=e.x+f[0]*l;z=e.z+f[2]*l}if(hW(x,z)>e.y+.4){x=e.x;z=e.z}const it={id:++S.nid,k,am:[...a],x:n2(x),y:n2(hW(x,z)),z:n2(z),by:toss?e.id:-1,bt:S.time+1.2,r:n2(R()*6)};S.items.push(it);ev('item',{i:{...it}});delete e.w[W[k].slot];delete e.am[k]}
export function dropBomb(e,toss){const b=S.bomb;b.by=-1;let x=e.x,z=e.z;if(toss){const f=dirOf(e.yaw,0),t=cast(e.x,e.y+1.2,e.z,f[0],0,f[2],2.6),l=t.none?2.6:Math.max(0,t.t-.4);x+=f[0]*l;z+=f[2]*l}b.x=n2(x);b.z=n2(z);b.y=n2(hW(x,z));b.at=toss?e.id:-1;b.bt=S.time+1.3;ev('bomb',{b:{...b}})}
export function toss(e){if(S.mode!=='bomb'||!e.alive)return;if(!auth())return S.send({t:'toss',s:e.slot});if(e.slot===5&&S.bomb?.by===e.id)dropBomb(e,1);else if(e.slot<3&&e.w[e.slot])dropGun(e,e.w[e.slot],1);else return;e.slot=e.w[1]?1:e.w[2]?2:3;e.cd=.35;inv(e);if(e===S.me)S.fx({t:'slot'})}
function takeItem(e,it){const s=W[it.k].slot;if(e.w[s])dropGun(e,e.w[s]);e.w[s]=it.k;e.am[it.k]=[...it.am];S.items.splice(S.items.indexOf(it),1);ev('noitem',{i:it.id,e:e.id});e.slot=s;e.rl=0;inv(e);if(e===S.me)S.fx({t:'slot'})}
export const nearItem=e=>{let b=null,bd=1.9;for(const i of S.items){const d=Math.hypot(i.x-e.x,i.z-e.z);if(d<bd&&Math.abs(i.y-e.y)<1.2){bd=d;b=i}}return b};
export function useItem(e){if(!e.alive||S.mode!=='bomb')return;if(!auth())return S.send({t:'use'});const i=nearItem(e);if(i)takeItem(e,i)}
function pickups(e){if(S.mode!=='bomb')return;for(const i of[...S.items])if(!e.w[W[i.k].slot]&&(i.by!==e.id||S.time>i.bt)&&Math.hypot(i.x-e.x,i.z-e.z)<1&&Math.abs(i.y-e.y)<1){takeItem(e,i);break}
 const b=S.bomb;if(b&&b.by<0&&e.team==='T'&&(b.at!==e.id||S.time>b.bt)&&Math.hypot(b.x-e.x,b.z-e.z)<1.1&&Math.abs(b.y-e.y)<1.2){b.by=e.id;ev('bomb',{b:{...b}})}}
/* ---------- bombalar ---------- */
export function throwNade(e,yaw=e.yaw,pitch=e.pitch){const k=e.nd[0];if(!k||e.slot!==4)return;if(!auth()){S.send({t:'n',k,y:yaw,p:pitch});e.nd.shift();e.slot=e.nd.length?4:e.w[1]?1:e.w[2]?2:3;return}
 e.nd.shift();e.cd=.5;const d=dirOf(yaw,pitch+.12),v=e.bot?15:16.5,n={id:++S.nid,k,by:e.id,x:e.x+d[0]*.45,y:eye(e),z:e.z+d[2]*.45,vx:d[0]*v+e.vx*.5,vy:d[1]*v+1.5,vz:d[2]*v+e.vz*.5,t:0};S.nades.push(n);ev('nade',{n:Object.fromEntries(Object.entries(n).map(([a,b])=>[a,typeof b==='number'?n2(b):b]))});if(!e.nd.length||e.pid>0)e.slot=e.nd.length?4:e.w[1]?1:e.w[2]?2:3;inv(e)}
export function nadeMove(n,dt,bounce){n.t+=dt;n.vy-=15*dt;const b=()=>{if(Math.hypot(n.vx,n.vy,n.vz)>2)bounce?.(n)};if(hW(n.x+n.vx*dt,n.z)>n.y){n.vx*=-.45;b()}else n.x+=n.vx*dt;if(hW(n.x,n.z+n.vz*dt)>n.y){n.vz*=-.45;b()}else n.z+=n.vz*dt;n.y+=n.vy*dt;const h=hW(n.x,n.z)+.06;if(n.y<h){n.y=h;b();n.vy*=-.42;n.vx*=.62;n.vz*=.62;if(Math.abs(n.vy)<1)n.vy=0}}
function pop(n){const by=S.ents[n.by];S.nades.splice(S.nades.indexOf(n),1);ev('pop',{i:n.id,k:n.k,p:[n.x,n.y,n.z].map(n2)});
 if(n.k==='he')boom(n.x,n.y,n.z,8.5,98,by,'he');else if(n.k==='flash')for(const e of S.ents){if(!e.alive||e.dum)continue;const dx=n.x-e.x,dy=n.y+.2-eye(e),dz=n.z-e.z,d=Math.hypot(dx,dy,dz)||.01;if(d>32||!cast(e.x,eye(e),e.z,dx/d,dy/d,dz/d,d-.1).none)continue;const an=Math.abs(angd(Math.atan2(-dx,-dz),e.yaw)),b=(an<.95?3.4:an<1.6?1.4:.35)*(1-d/45);if(b>e.blind){e.blind=b;ev('blind',{e:e.id,b:n2(b)})}}
 else S.smokes.push({x:n.x,y:n.y,z:n.z,t:0})}
function boom(x,y,z,r,dmg,by,k){S.noises.push({x,z,g:-1,r:40,t:S.time});for(const e of[...S.ents])if(e.alive&&(k==='bomb'||e===by||!by||foe(e,by))){const dx=e.x-x,dy=e.y+1-y-.3,dz=e.z-z,d=Math.hypot(dx,dy,dz)||.01;if(d>r)continue;if(k!=='bomb'&&!cast(x,y+.3,z,dx/d,dy/d,dz/d,d).none)continue;hurt(e,dmg*(1-d/r)*(e.arm>0?.65:1),by,k)}}
/* ---------- hareket ---------- */
export function move(e,vx,vz,dt,jump){e.stp=Math.max(0,e.stp-dt);const sl=e.stp>0?.62:1;vx*=sl;vz*=sl;const a=1-Math.exp(-(e.air?2.5:vx||vz?14:11)*dt);e.vx+=(vx-e.vx)*a;e.vz+=(vz-e.vz)*a;
 if(!blocked(e.x+e.vx*dt,e.z,e.y))e.x+=e.vx*dt;else e.vx=0;if(!blocked(e.x,e.z+e.vz*dt,e.y))e.z+=e.vz*dt;else e.vz=0;
 const f=floorAt(e.x,e.z,e.y);if(!e.air&&jump&&e.crouch<.6){e.vy=6.1;e.air=true}if(e.air||e.y>f+.36){e.air=true;e.vy-=15.5*dt;e.y+=e.vy*dt;if(e.y<=f&&e.vy<=0){if(e.vy<-5)S.fx({t:'land',e:e.id,v:-e.vy});if(e.vy<-11&&auth())hurt(e,(-e.vy-11)*9,null,'dus');e.y=f;e.vy=0;e.air=false}}else{e.vy=0;e.y+=(f-e.y)*Math.min(1,dt*16)}e.spd=Math.hypot(e.vx,e.vz)}
export function lean(e,dt){const t=e.lnT||0;e.ln+=(t-e.ln)*Math.min(1,dt*9);if(!t&&Math.abs(e.ln)<.003)e.ln=0;else if(e.ln){const s=Math.sign(e.ln),w=Math.abs(e.ln)*.31,c=cast(e.x,eye(e),e.z,Math.cos(e.yaw)*s,0,-Math.sin(e.yaw)*s,w+.22);e.ln=s*Math.max(0,Math.min(w,c.t-.22))/.31}}
export function tick(e,dt){if(e.prot>0)e.prot-=dt;if(S.mode!=='bomb'){const k=cur(e);if(W[k]?.mag&&e.am[k])e.am[k][1]=W[k].res}e.cd=Math.max(0,e.cd-dt);e.blind=Math.max(0,e.blind-dt);
 if(e.rl>0){e.rl-=dt;if(e.rl<=0){const k=cur(e),w=W[k],a=e.am[k];if(w&&a&&w.pel){const nx=(s,d)=>{e.rs=s;e.rlT=e.rl=d};if(e.rs==='shell'){a[0]++;a[1]--;if(e===S.me)S.fx({t:'shell'})}if(e.rs!=='out'){if(a[0]<w.mag&&a[1]>0)nx('shell',w.pump?.5:.46);else nx('out',e.rem?.7:.38)}else e.rs=''}else if(w&&w.mag)endReload(e,k)}}
 if(e.cd<=0||e.heat>0&&S.time-e.fired>.16)e.heat=Math.max(0,e.heat-dt*16);const r=Math.exp(-dt*(S.time-e.fired<.14?2.2:9));e.px*=r;e.py*=r}
/* ---------- market ---------- */
export const canBuy=e=>e.alive&&(S.mode==='range'||isDM()||S.mode==='bomb'&&(S.phase==='freeze'||S.phase==='live'&&S.live<20)&&inB(e.x,e.z,MAP.buy[e.team]));
export function price(k){return isDM()||S.mode==='range'?0:k==='vest'?650:k==='helm'?1000:(ND[k]||W[k]).p}
export function why(e,k){const p=price(k);if(S.mode==='bomb'&&W[k]?.side&&W[k].side!==e.team)return'Diğer takımın silahı';if(k==='vest'&&e.arm>=100)return'Zaten var';if(k==='helm'&&e.helm&&e.arm>=100)return'Zaten var';if(ND[k]&&(e.nd.length>=4||e.nd.filter(q=>q===k).length>=(k==='flash'?2:1)))return'Dolu';if(W[k]&&e.w[W[k].slot]===k)return'Sende var';if(e.money<p)return'Para yetmiyor';return''}
export function buy(e,k){if(!(W[k]?.p>0||ND[k]||k==='vest'||k==='helm')||!canBuy(e)||why(e,k))return false;if(!auth()){S.send({t:'buy',k});return true}e.money-=price(k);if(k==='vest')e.arm=100;else if(k==='helm'){e.arm=100;e.helm=true}else if(ND[k])e.nd.push(k);else{const s=W[k].slot;if(e.w[s]&&S.mode==='bomb'&&!(s===2&&W[e.w[s]].p<=200))dropGun(e,e.w[s]);delete e.am[e.w[s]];give(e,k);e.slot=s;e.rl=0;e.cd=.35;(e.dmw||(e.dmw={}))[s]=k}inv(e);stat();ev('buy',{e:e.id});if(e===S.me)S.fx({t:'slot'});return true}
function botBuy(b){const T=b.team==='T',rf=R()<.16?'mpt76':T?'ak':R()<.5?'m4':'m4s',g=k=>{give(b,k);b.money-=W[k].p},m=b.money;if(!b.w[1]){if(m>=6200&&R()<.3)g(R()<.3?'bora':'awp');else if(m>=W[rf].p+650)g(R()<.75?rf:m>=4000?(T?'sg':'aug'):rf);else if(m>=2600)g(R()<.8?(m>=2800&&R()<.35?'mpt55':T?'galil':'famas'):'ssg');else if(m>=2200&&R()<.8)g(pick([T?'mac10':'mp9','ump','nova','mp5','mp7']));else if(m<1300&&m>=700&&R()<.4)g(pick(['p250',T?'tec9':'five7','canik','sar9']))}
 if((b.w[1]||b.money<1100)&&b.arm<60){if(b.money>=1000){b.arm=100;b.helm=true;b.money-=1000}else if(b.money>=650){b.arm=100;b.money-=650}}if(b.money>=600&&R()<.6&&!b.nd.length){b.nd.push(pick(['he','smoke','flash']));b.money-=300}b.slot=b.w[1]?1:2;b.cd=0}
/* ---------- raunt ---------- */
const C=(x,z)=>[(x+.5)*CS,(z+.5)*CS],free=c=>C(c[0],c[1]),alive=t=>S.ents.filter(e=>e.alive&&e.team===t);
const plan=(b,p)=>{b.plan=p.map(q=>[...q]);b.path=null;b.hold=0};
export function addSmoke(p){S.smokes.push({x:p[0],y:p[1],z:p[2],t:0})}
function put(e,c,yw){e.lif++;Object.assign(e,{resp:0,prot:0,rk:0,rd:0,x:c[0],z:c[1],y:Math.max(0,K[Math.floor(c[1]/CS)*N+Math.floor(c[0]/CS)]?0:hW(c[0],c[1])),vx:0,vy:0,vz:0,yaw:yw,pitch:0,hp:100,alive:true,heat:0,px:0,py:0,cd:0,rl:0,rs:'',blind:0,crouch:0,ln:0,lnT:0,air:false,tg:null,lost:-9,lookT:0,def:0,pl:0,path:null,plan:[],goalB:null,hurtBy:{},hold:0,wait:0,hist:[],use:0,stp:0});for(const k in e.am)if(e.w[W[k].slot]===k)e.am[k]=[W[k].mag,W[k].res];else delete e.am[k];
 ev('spawn',{e:e.id,p:[n2(e.x),n2(e.y),n2(e.z)],y:n2(yw),l:e.lif,tm:e.team,pr:e.prot||0});inv(e)}
function clr(){S.items=[];S.nades=[];S.smokes=[];S.plant=null;S.bomb=null;S.noises=[];S.ord=null;ev('clear')}
const okW=(e,k)=>W[k]&&(isDM()||!W[k].side||W[k].side===e.team);
export function ggK(e){const k=GG[e.lv];return k==='bicak'||!k?null:k==='m4'&&e.team==='CT'?'m4s':k}
function arm(e){strip(e);if(S.mode==='gg'){const k=ggK(e);e.w={3:e.w[3]};if(k){give(e,k);e.slot=W[k].slot}else e.slot=3}else{const T=e.team==='T';let a,b;if(!e.bot){const D=e.dmw||{};a=okW(e,D[1])?D[1]:T?'ak':'m4s';b=okW(e,D[2])?D[2]:'deagle'}else{a=pick(['ak','ak','m4','m4s','galil','sg','famas','aug','mpt55','mpt76','mac10','mp9','ump','p90','mp5','mp7','awp','ssg','bora','nova','xm']);b=pick(['p250','deagle','canik','sar9'])}give(e,a);give(e,b);e.slot=1;e.nd=['he']}e.arm=S.mode==='gg'?50:100;e.helm=S.mode!=='gg'}
function spot(e){const L=[...MAP.sp.T,...MAP.sp.CT,...MAP.hold.A,...MAP.hold.B,...MAP.hold.M].map(c=>C(...c)).filter(c=>!blocked(c[0],c[1],hW(c[0],c[1])>1?0:hW(c[0],c[1]))&&!S.ents.some(q=>q.alive&&Math.hypot(q.x-c[0],q.z-c[1])<1.5));let b=C(...MAP.sp[e.team][e.i%MAP.sp[e.team].length]),bs=-1e9;for(const c of L){let s=R()*14,n=40;for(const q of S.ents)if(q.alive&&foe(q,e)){const dx=q.x-c[0],dz=q.z-c[1],d=Math.hypot(dx,dz)||.1;n=Math.min(n,d);if(d<45&&cast(c[0],1.6,c[1],dx/d,0,dz/d,d).none)s-=18}s+=n;if(s>bs){bs=s;b=c}}return b}
const longLook=b=>{let bs=-1,by=b.yaw;for(let i=0;i<9;i++){const y=R()*6.283,d=dirOf(y,0),l=cast(b.x,eye(b),b.z,...d,45).t*(.5+R());if(l>bs){bs=l;by=y}}return by};
function respawn(e){if(e.dum){e.w={3:'bicak'};e.slot=3;put(e,[e.dum[0],e.dum[1]],Math.PI);return}if(S.mode==='range'){strip(e);const D=e.dmw||{};give(e,D[2]||'deagle');give(e,D[1]||'m4');e.slot=1;put(e,C(...MAP.sp.T[0]),0);return}arm(e);const c=spot(e);put(e,c,0);e.yaw=longLook(e);e.prot=1.5;ev('spawn',{e:e.id,p:[n2(e.x),n2(e.y),n2(e.z)],y:n2(e.yaw),l:e.lif,tm:e.team,pr:1.5})}
/* R_: [{g,i,n,b,pid,mel,skin}] */
export function start(o){Object.assign(S,{mode:o.mode,diff:o.diff??1,limit:o.limit||MODES[o.mode].def||0,score:[0,0],loss:[0,0],round:0,over:false,side:o.side||['T','CT'],time:0,ord:null,nid:0,live:0});S.ents=o.R.map((r,i)=>{const e=mkEnt(r.i,r.g,r.n,{bot:!!r.b,pid:r.b?-1:r.pid});e.id=i;if(r.mel)e.mel=r.mel;if(r.skin)e.skin=r.skin;strip(e);return e});if(S.mode==='range')DUM.forEach((d,i)=>{const e=mkEnt(i,1,'Hedef '+(i+1),{dum:d});e.id=S.ents.length;S.ents.push(e)});
 S.me=S.ents.find(e=>!e.bot&&!e.dum&&e.pid===(o.pid??0))}
export function begin(){newRound()}
function newRound(){clr();if(S.mode!=='bomb'){S.round=1;for(const e of S.ents)e.alive=false;for(const e of S.ents){if(S.mode==='ffa'||S.mode==='range'||e.dum)respawn(e);else{arm(e);const L=MAP.sp[e.team];put(e,C(...L[e.i%L.length]),MAP.yaw[e.team])}}S.phase=S.mode==='range'?'live':'freeze';S.tm=S.mode==='range'?1:4;ev('round',{n:1,ph:S.phase,tm:S.tm});stat();return}
 S.round++;const half=S.round===7;if(half){S.loss=[0,0];S.side.reverse();for(const e of S.ents){e.team=S.side[e.g];e.money=800;e.alive=false}}
 for(const g of[0,1]){const o=[0,1,2,3,4].sort(()=>R()-.5);S.ents.filter(e=>e.g===g).forEach((e,i)=>{if(!e.alive)strip(e);else if(!e.w[2])give(e,pistolOf(e));put(e,C(...MAP.sp[e.team][o[i%5]]),MAP.yaw[e.team]);if(e.bot)botBuy(e);else e.slot=e.w[1]?1:2;inv(e)})}
 const T=alive('T'),hu=T.filter(e=>!e.bot),c=hu.length&&R()<.5?pick(hu):pick(T);S.bomb={by:c?c.id:-1,x:0,y:0,z:0};S.phase='freeze';S.tm=8;S.live=0;strategy();ev('bomb',{b:{...S.bomb}});ev('round',{n:S.round,half:half?1:0,ph:'freeze',tm:8,sd:S.side});stat()}
function strategy(){S.site=pick(['A','B']);const T=S.ents.filter(e=>e.team==='T'&&e.bot),Q=S.ents.filter(e=>e.team==='CT'&&e.bot),sp=R()<.45;T.forEach((b,i)=>{const L=MAP.rt[S.site],rt=L[sp&&i%3===1||R()<.12?Math.min(1+Math.floor(R()*(L.length-1)),L.length-1):0];plan(b,[...rt.map(c=>C(...c)),free(pick(MAP.hold[S.site]))]);b.wait=i*.5});const o=['A','B','M','A','B'];Q.forEach((b,i)=>{b.post=o[i%5];plan(b,[free(pick(MAP.hold[b.post]))]);b.wait=0})}
function check(){if(S.mode!=='bomb'||S.phase!=='live')return;const t=alive('T').length,c=alive('CT').length;if(!c)win('T','Anti teröristler elendi');else if(!t&&!S.plant)win('CT','Teröristler elendi')}
function win(t,why,p){if(S.phase==='over')return;S.phase='over';S.tm=5.5;const g=S.side.indexOf(t),l=1-g;S.score[g]++;S.loss[g]=0;S.loss[l]=Math.min(5,S.loss[l]+1);for(const e of S.ents)e.money=Math.min(16000,e.money+(e.g===g?3250:1000+S.loss[l]*400+(S.plant&&e.team==='T'?800:0)));
 const L=S.ents.filter(e=>e.g===g),b=p&&p.g===g?p:[...L].sort((a,c)=>c.rk-a.rk||c.rd-a.rd)[0];if(b)b.mvp++;if(S.score[g]>=7){S.over=true;S.tm=8}ev('win',{g,why,sc:[...S.score],m:b?b.id:-1,x:b?(p===b?(t==='T'?'Bombayı kurdu':'Bombayı çözdü'):b.rk+' leş, '+Math.round(b.rd)+' hasar'):'',o:S.over?1:0});stat();for(const e of S.ents)inv(e)}
function finish(g,why,who){if(S.over)return;S.over=true;S.phase='over';S.tm=8;ev('win',{g,why,sc:[...S.score],m:who?who.id:-1,x:who?who.k+' leş':'',o:1,w:who?who.id:-1})}
const rank=()=>[...S.ents].filter(e=>!e.dum).sort((a,b)=>S.mode==='gg'&&b.lv-a.lv||b.k-a.k||a.d-b.d||b.dmg-a.dmg);
function score(v,by,k){if(S.mode==='range'||!by||!foe(by,v)||S.phase!=='live')return;if(S.mode==='ffa'){if(by.k>=S.limit)finish(by.g,'Limite ulaşıldı',by);return}if(S.mode==='dm'){if(++S.score[by.g]>=S.limit)finish(by.g,'Limite ulaşıldı');stat();return}
 if(!isM(k)&&k!==ggK(by))return;if(isM(k)){if(by.lv===GG.length-1)return finish(by.g,'Silah yarışı bitti',by);if(v.lv>0)v.lv--}by.lv++;const n=ggK(by);by.w={3:by.w[3]};by.am={};by.rl=0;if(n){give(by,n);by.slot=W[n].slot}else by.slot=3;by.cd=.4;inv(by);stat();ev('lvl',{e:by.id,l:by.lv,k:n||by.w[3]})}
function planted(b){const s=siteAt(b.x,b.z);S.plant={x:n2(b.x),y:n2(b.y),z:n2(b.z),s};S.bomb=null;b.money=Math.min(16000,b.money+300);b.pl=0;S.tm=40;S.ord=null;if(b.slot===5)b.slot=b.w[1]?1:2;b.planter=S.round;S.planter=b;ev('plant',{p:S.plant,e:b.id});inv(b);if(b===S.me)S.fx({t:'slot'});for(const e of S.ents)if(e.bot){if(e.team==='CT')e.wait=R()*1.2;plan(e,e.team==='CT'?[[S.plant.x,S.plant.z]]:[free(pick(MAP.hold[s]))]);e.goalB=S.plant}}
function defused(b){b.money=Math.min(16000,b.money+300);b.def=0;ev('defused',{e:b.id});win('CT',b.name+' bombayı çözdü',b);S.plant=null}
/* kurma ve çözme: insanlar Kullan tuşunu basılı tutar */
function objective(e,dt){if(e.bot||S.mode!=='bomb'||S.phase!=='live'){return}const p=S.plant,b=S.bomb;if(e.use&&b&&b.by===e.id&&siteAt(e.x,e.z)&&!e.air&&K[Math.floor(e.z/CS)*N+Math.floor(e.x/CS)]===0){e.pl=(e.pl||0)+dt;if(e.pl>=3)planted(e)}else e.pl=0;if(e.use&&p&&e.team==='CT'&&Math.hypot(p.x-e.x,p.z-e.z)<1.7&&Math.abs(p.y-e.y)<1.2){e.def=(e.def||0)+dt;if(e.def>=6)defused(e)}else e.def=0}
/* ---------- bot emirleri ---------- */
export function order(o){if(!auth())return'Emirleri odayı kuran verir';if(S.mode==='ffa'||S.mode==='range')return'Bu modda takım botu yok';const L=S.ents.filter(e=>e.bot&&e.alive&&e.g===S.me.g);if(!L.length)return'Emir verecek bot kalmadı';const me=S.me;S.ord=o==='serbest'?null:{t:o,x:me.x,z:me.z};if((o==='A'||o==='B')&&me.team==='T'&&!S.plant)S.site=o;L.forEach((b,i)=>{b.goalB=null;if(!S.ord)plan(b,[]);else if(o==='A'||o==='B'){b.post=o;plan(b,[free(pick(MAP.hold[o]))])}else if(o==='tut')plan(b,[[me.x+(i%2?2:-2),me.z+(i<2?2:-2)]]);else plan(b,[[me.x,me.z]]);b.wait=i*.25});return''}
/* ---------- botlar ---------- */
function think(b,dt){const me=S.me;if(b.dum){const[x,z,a,s]=b.dum,q=a?cl((x+Math.sin(S.time*s)*a-b.x)*4,-5,5):0;b.yaw=Math.atan2(-(me.x-b.x),-(me.z-b.z));move(b,q,0,dt);return}
 const D=DIFF[S.diff];b.tk=(b.tk||0)-dt;
 if(b.tk<=0){b.tk=.09+R()*.07;let t=null,bd=1e9;for(const e of S.ents)if(e.alive&&foe(e,b)&&!(e.prot>0)&&sees(b,e,b.tg===e?1.5:1)){const d=Math.hypot(e.x-b.x,e.z-b.z);if(d<bd){bd=d;t=e}if(S.phase!=='freeze')e.spot=S.time}
  if(t!==b.tg){if(t&&S.time-(b.lost||-9)>1.2){b.seen=0;b.es=R()*99}if(!t&&b.tg){b.lost=S.time;b.lx=b.tg.x;b.lz=b.tg.z}b.tg=t;if(t&&b.team==='CT'&&!S.plant&&S.time-(b.call||-9)>6){b.call=S.time;const m=S.ents.filter(q=>q.bot&&q.alive&&!foe(q,b)&&q!==b&&!q.tg).sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z))[0];if(m&&(m.post==='M'||R()<.3)&&S.mode==='bomb'&&!S.ord)plan(m,[[b.x,b.z]])}}}
 let vx=0,vz=0,wy=b.yaw,wp=0,cr=0;const k=cur(b),w=W[k];if(b.blind>.4)b.tg=null;
 if(b.tg){const t=b.tg;b.seen=(b.seen||0)+dt;b.def=0;b.pl=0;const dx=t.x-b.x,dz=t.z-b.z,d=Math.hypot(dx,dz)||.1;if(b.aimT!==t){b.aimT=t;b.head=R()<D.hs||k==='deagle'}
  const er=D.err*(.32+Math.exp(-b.seen*1.7))*(w&&w.scope?.6:1),n=S.time*2.2+(b.es||0),ty=b.head?eye(t)+.02:t.y+1.2-t.crouch*.36;wy=Math.atan2(-dx,-dz)+Math.sin(n)*er+Math.sin(n*2.7)*er*.5-b.py;wp=Math.atan2(ty-eye(b),d)+Math.cos(n*1.3)*er*.6-b.px;
  if(b.w[1]&&b.slot!==1&&!(b.am[b.w[1]][0]<=0&&b.am[b.w[1]][1]<=0))sel(b,1);
  if(b.seen>D.react&&S.phase!=='freeze'){const o=Math.abs(angd(wy,b.yaw));b.bt=(b.bt||0)-dt;if(b.bt<-.35-R()*.25)b.bt=d>22?.22:d>11?.42:1.2;if(w&&o<.05+.35/d&&(b.bt>0||!w.auto)&&(w.auto||R()<dt*(d>15?9:14))&&(!w.melee||d<w.range))fire(b);if(w&&w.mag&&b.am[k]?.[0]<=0){if(b.slot===1&&d<14&&b.w[2]&&b.am[b.w[2]][0]>0)sel(b,2);else reload(b)}}
  b.st=(b.st||0)-dt;if(b.st<0){b.st=.35+R()*.6;b.sd=pick([-1,1,0,0]);b.cq=R()<.2&&d>8}const far=w&&(w.pel||w.melee||w.smg&&d>14),s=b.bt>0&&w?.auto&&d>9?0:b.sd*3.1;vx=-dz/d*s;vz=dx/d*s;if(far){vx+=dx/d*4.4;vz+=dz/d*4.4}cr=b.cq?1:0}
 else if(S.phase!=='freeze'){
  if(w&&w.mag&&b.am[k][0]<w.mag*.45&&S.time-(b.lost||-9)>1)reload(b);if(b.slot!==1&&b.slot!==4&&b.w[1]&&b.rl<=0&&(b.am[b.w[1]][0]>0||b.am[b.w[1]][1]>0))sel(b,1);
  // kaybolan düşmana bomba at
  if(b.nd.length&&!(b.nt>S.time)&&S.time-(b.lost??-9)<1.5){const d=Math.hypot(b.lx-b.x,b.lz-b.z);b.nt=S.time+9;if(d>9&&d<27&&R()<.6){b.slot=4;throwNade(b,Math.atan2(-(b.lx-b.x),-(b.lz-b.z)),cl(d*.018-.05,.05,.45))}}
  const P=S.plant,B=S.bomb,car=B&&B.by===b.id;let act=false;
  if(P&&b.team==='CT'){const d=Math.hypot(P.x-b.x,P.z-b.z);if(d<1.9){if(!S.ents.some(q=>q!==b&&q.alive&&q.def>0)){act=true;cr=1;b.def=(b.def||0)+dt;wy=Math.atan2(-(P.x-b.x),-(P.z-b.z));wp=-.6;if(b.def>=6)defused(b)}}else{b.def=0;if(!b.plan.length&&!b.path||b.goalB!==P){b.goalB=P;plan(b,[[P.x,P.z]])}if(d<4&&!b.path&&!K[Math.floor(b.z/CS)*N+Math.floor(b.x/CS)]){vx=(P.x-b.x)/d*3;vz=(P.z-b.z)/d*3}}}
  else if(car&&siteAt(b.x,b.z)&&!b.air&&K[Math.floor(b.z/CS)*N+Math.floor(b.x/CS)]===0){act=true;cr=1;wp=-.6;b.pl=(b.pl||0)+dt;if(b.pl>=3)planted(b)}
  else if(B&&B.by<0&&!P&&b.team==='T'){const n=S.ents.filter(q=>q.alive&&q.bot&&q.team==='T').sort((p,q)=>Math.hypot(p.x-B.x,p.z-B.z)-Math.hypot(q.x-B.x,q.z-B.z))[0];if(n===b&&b.goalB!==B.x){b.goalB=B.x;plan(b,[[B.x,B.z],free(pick(MAP.hold[S.site]))]);b.last_=1}if(n===b&&Math.hypot(B.x-b.x,B.z-b.z)<3.4&&Math.hypot(B.x-b.x,B.z-b.z)>.5){const d=Math.hypot(B.x-b.x,B.z-b.z);vx=(B.x-b.x)/d*4;vz=(B.z-b.z)/d*4;act=2}}
  if(!act){const O=!foe(b,me)?S.ord:null;if(O&&O.t==='takip'&&me.alive){b.ot=(b.ot||0)-dt;if(b.ot<=0){b.ot=.6+R()*.3;const d=Math.hypot(me.x-b.x,me.z-b.z);if(d>4.5){plan(b,[[me.x,me.z]]);b.wait=0}else if(d<3.4){b.plan=[];b.path=null;b.hold=1}}}
   if(car&&!(O&&(O.t==='takip'||O.t==='tut')&&S.tm>35)&&b.plan.length<2&&b.goalB!==S.site){b.goalB=S.site;plan(b,[free(pick(MAP.pl[S.site]))])}b.pl=0;b.wait-=dt;
   if(b.wait<=0&&!b.path&&b.plan.length){const g=b.plan[0];b.path=path(b.x,b.z,g[0]+(R()-.5)*.1,g[1])}
   if(b.wait<=0&&b.path){const g=b.path[0];if(!g){b.path=null;b.plan.shift();b.hold=S.mode==='bomb'?4+R()*6:.4+R()*1.4}else{const ox=(b.i-2)*.32,dx=g[0]+ox-b.x,dz=g[1]+ox*.6-b.z,d=Math.hypot(dx,dz);if(d<.75)b.path.shift();else{const sp=5.3*(w?w.spd:1);vx=dx/d*sp;vz=dz/d*sp;const a=b.path[Math.min(3,b.path.length-1)];wy=Math.atan2(-(a[0]-b.x),-(a[1]-b.z))}
     b.sk=(b.sk||0)+(b.spd<.6?dt:-dt*2);if(b.sk>.8){b.sk=0;b.path=path(b.x,b.z,...b.plan[0]);b.wait=R()*.3;b.nud=.5}if(b.sk<0)b.sk=0}}
   else if(!b.path){b.hold-=dt;b.lt=(b.lt||0)-dt;if(b.lt<=0){b.lt=1.4+R()*2.2;b.hy=longLook(b)}wy=b.hy??b.yaw;if(b.hold<=0&&!b.plan.length){if(O&&!P){if(O.t==='tut'){if(Math.hypot(O.x-b.x,O.z-b.z)>4)plan(b,[[O.x+(R()-.5)*4,O.z+(R()-.5)*4]]);else b.hold=2}else if(O.t==='takip')b.hold=.5;else plan(b,[free(pick(MAP.hold[O.t]))])}else if(S.mode!=='bomb')plan(b,[free(pick(MAP.hold[pick(['A','B','M'])]))]);else if(P)plan(b,[free(pick(MAP.hold[P.s]))]);else if(b.team==='T')plan(b,[free(pick(MAP.hold[S.site]))]);else plan(b,[free(pick(MAP.hold[S.tm<40&&R()<.3?'M':b.post||'M']))])}}
   if(b.nud>0){b.nud-=dt;const a=b.yaw+1.57;vx+=-Math.sin(a)*3;vz+=-Math.cos(a)*3}}
  if(act!==true){if(S.time-(b.lost??-9)<2.2)wy=Math.atan2(-(b.lx-b.x),-(b.lz-b.z));else for(const n of S.noises)if(n.g!==gr(b)&&n.g>=0&&S.time-n.t<.2&&Math.hypot(n.x-b.x,n.z-b.z)<n.r*.75&&b.lookT<=0){b.look=Math.atan2(-(n.x-b.x),-(n.z-b.z));b.lookT=1.1}b.lookT=(b.lookT||0)-dt;if(b.lookT>0)wy=b.look}}
 for(const q of S.ents)if(q!==b&&q.alive){const dx=b.x-q.x,dz=b.z-q.z,d=Math.hypot(dx,dz);if(d<.8&&d>.01){vx+=dx/d*2.2;vz+=dz/d*2.2}}
 const mx=D.turn*dt,q=1-Math.exp(-D.turn*1.6*dt);b.yaw+=cl(angd(wy,b.yaw)*q,-mx,mx);b.pitch+=cl((wp-b.pitch)*q,-mx,mx);b.crouch+=(cr-b.crouch)*Math.min(1,dt*10);if(b.crouch>.5){vx*=.45;vz*=.45}const fr=S.phase==='freeze';move(b,fr?0:vx,fr?0:vz,dt)}
/* ---------- yetkili adım ---------- */
export function step(dt){S.time+=dt;if(!auth()){S.tm=Math.max(0,S.tm-dt);for(const n of S.nades)nadeMove(n,dt,S.bounce);for(const s of S.smokes)s.t+=dt;S.smokes=S.smokes.filter(s=>s.t<17);return}
 for(const e of S.ents){if(!e.alive){if(e.resp>0){e.resp-=dt;if(e.resp<=0&&!S.over)respawn(e)}continue}tick(e,dt);if(e.bot)think(e,dt);objective(e,dt);pickups(e);const h=e.hist;h.push({T:S.time,x:e.x,y:e.y,z:e.z,c:e.crouch,l:e.ln,w:e.yaw});if(h.length>75)h.shift()}
 for(const n of[...S.nades]){nadeMove(n,dt,S.bounce);if(n.t>=(n.k==='smoke'?1.9:1.6))pop(n)}for(const s of S.smokes)s.t+=dt;S.smokes=S.smokes.filter(s=>s.t<17);S.noises=S.noises.filter(n=>S.time-n.t<.5);
 if(S.phase==='live')S.live+=dt;if(S.mode==='range')return;S.tm-=dt;if(S.tm>0)return;
 if(S.phase==='freeze'){S.phase='live';S.tm=S.mode==='bomb'?115:600;ev('live',{tm:S.tm})}
 else if(S.phase==='live'){if(S.mode==='bomb'){if(S.plant){const p=S.plant,b=S.planter;ev('boom',{p:[p.x,p.y,p.z]});win('T','Bomba patladı',b);boom(p.x,p.y,p.z,19,240,null,'bomb')}else win('CT','Süre doldu')}else if(S.mode==='dm')finish(S.score[0]===S.score[1]?-1:S.score[0]>S.score[1]?0:1,'Süre doldu');else{const b=rank()[0];finish(b.g,'Süre doldu',b)}}
 else if(S.over){S.phase='done';ev('end')}else if(S.phase==='over')newRound()}
export const ranked=rank;
