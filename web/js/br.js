// Battle royale kuralları: uçak, paraşüt, ganimet, daralan alan, hava desteği, araç, yere düşme ve canlandırma.
// Kararı oda sahibi verir. Ganimet tohumdan kurulur; ağdan yalnızca alınan ve bırakılanlar geçer.
import {S,W,ND,HOOK,MODES,ev,foe,cur,give,inv,hurt,finish,put,stat,n2,wp,BOTW,BOTN,attOk,sel,move,dirOf,angd,boomAt,stance,eye} from './game.js';
import {N,S as CS,K,cast,blocked,floorAt} from './world.js';
import {gen,POI} from './brmap.js';
import {near} from './modes.js';
import {NET} from './net.js';
const R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[Math.floor(R()*a.length)],auth=()=>S.role!==2,hyp=Math.hypot,E3=N=>N;
const mul=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
MODES.br={br:1,coop:1,cus:1,items:1,noend:1,map:'ada',frz:5,time:9999,lim:[1,2,4],def:4,ln:'Takımdaki kişi',n:'Battle royale',d:'Uçaktan ada üstüne atla, silah topla, daralan alanda son ayakta kalan takım ol.'};
const sync=()=>ev('md',{m:S.md}),mates=e=>S.ents.filter(q=>q!==e&&q.g===e.g),up=e=>e.alive&&!e.down;
/* ---------- kadro: insanlar önce, boş yerleri botlar doldurur ---------- */
function fill(R_,sz,n){const hu=R_.filter(r=>!r.b),used=new Set(hu.map(r=>r.n)),nm=[...BOTN].filter(x=>!used.has(x)).sort(()=>R()-.5),L=[];for(let i=0;i<n;i++){const h=hu[i],g=i/sz|0;L.push(h?{...h,g,i:i%sz}:{g,i:i%sz,sl:-1,n:nm[i%nm.length]+(i>=nm.length?' '+(i/nm.length+1|0):''),b:1,pid:-1})}return L}
const count=sz=>{const n=S.brN||48;return n-n%sz};
NET.fill=c=>{if(c.mode==='br'){c.limit=[1,2,4].includes(c.limit)?c.limit:4;c.R=fill(c.R,c.limit,count(c.limit));c.dolu=1}};
/* ---------- alan ---------- */
const PH=[[80,45,215,1],[50,35,125,2],[40,30,66,3],[30,25,32,5],[25,20,13,8],[20,25,0,12]];
export const ring=(t=S.time)=>{const s=S.md?.s;if(!s)return{x:360,z:360,r:900};const u=cl((t-s.a)/(s.b-s.a||1),0,1);return{x:s.x0+(s.x1-s.x0)*u,z:s.z0+(s.z1-s.z0)*u,r:s.r0+(s.r1-s.r0)*u}};
function nextRing(){const s=S.md.s,i=s?s.i+1:0,p=PH[i];if(!p)return;const c=s?{x:s.x1,z:s.z1,r:s.r1}:{x:360,z:360,r:430},te=gen().te;let x=c.x,z=c.z;for(let k=0;k<60;k++){const a=R()*6.283,q=Math.sqrt(R())*Math.max(0,(s?c.r:250)-p[2])*.9,X=c.x+Math.cos(a)*q,Z=c.z+Math.sin(a)*q;if(te[(Z/CS|0)*N+(X/CS|0)]>1&&!K[(Z/CS|0)*N+(X/CS|0)]){x=X;z=Z;break}}
 S.md.s={i,x0:n2(c.x),z0:n2(c.z),r0:c.r,x1:n2(x),z1:n2(z),r1:p[2],a:n2(S.time+p[0]),b:n2(S.time+p[0]+p[1])};if(i===1||i===3)airdrop();ev('alan',{i});sync()}
/* ---------- ganimet ---------- */
export const loot={sd:0,m:new Map(),g:new Map(),gone:new Set()};
export const IT={vest:'Çelik yelek',helm:'Kask',med:'Sağlık çantası',ammo:'Mermi kutusu',a1:'Kırmızı nokta',a2:'Dürbün',a4:'Susturucu',a8:'Lazer',a16:'Uzun şarjör',a32:'Ön kabza'};
export const itName=k=>IT[k]||(W[k]||ND[k])?.n||k;
const gk=(x,z)=>(x/12|0)*1000+(z/12|0),addL=o=>{loot.m.set(o.id,o);const k=gk(o.x,o.z);let c=loot.g.get(k);if(!c)loot.g.set(k,c=new Set());c.add(o)},delL=i=>{const o=loot.m.get(i);if(!o)return;loot.m.delete(i);loot.g.get(gk(o.x,o.z))?.delete(o);if(i<5000)loot.gone.add(i)};
export function lootReady(){const sd=S.md?.sd;if(!sd||loot.sd===sd)return!!sd;loot.sd=sd;loot.m.clear();loot.g.clear();loot.gone.clear();const r=mul(sd),d=gen(),pk=a=>a[r()*a.length|0],G1=BOTW.filter(k=>!['fal'].includes(k)),G2=['deagle','p250','usp','g18c','m1911','b92','magnum','sar9'].filter(k=>W[k]);
 d.lo.forEach(([x,z],i)=>{const q=r(),k=q<.36?pk(G1):q<.43?pk(G2):q<.56?'ammo':q<.65?'vest':q<.73?'helm':q<.84?'med':q<.92?pk(['he','he','smoke','flash','molotof','yapiskan']):pk(['a1','a2','a4','a8','a16','a32']),o={id:i,k,x,z,y:floorAt(x,z,d.te[(z/CS|0)*N+(x/CS|0)]+1),r:r()*6};if(W[k])o.am=[W[k].mag,Math.round(W[k].res*.6)];addL(o)});return true}
export function lootIn(x,z,r,f){let b=null,bd=r;const a=Math.ceil(r/12);for(let j=-a;j<=a;j++)for(let i=-a;i<=a;i++){const c=loot.g.get(gk(x+i*12,z+j*12));if(c)for(const o of c){const d=hyp(o.x-x,o.z-z);if(d<bd&&f(o)){bd=d;b=o}}}return b}
export function lootAll(x,z,r){const L=[],a=Math.ceil(r/12);for(let j=-a;j<=a;j++)for(let i=-a;i<=a;i++){const c=loot.g.get(gk(x+i*12,z+j*12));if(c)for(const o of c)if(hyp(o.x-x,o.z-z)<r)L.push(o)}return L}
const lt=(a,d)=>{for(const i of d)delL(i);for(const o of a)addL(o);ev('lt',{a,d})};
function dropL(e,k,o={},toss){let x=e.x+(R()-.5)*1.6,z=e.z+(R()-.5)*1.6;if(toss){const f=dirOf(e.yaw,0),t=cast(e.x,e.y+1,e.z,f[0],0,f[2],2.2);x=e.x+f[0]*Math.max(0,t.t-.4);z=e.z+f[2]*Math.max(0,t.t-.4)}if(blocked(x,z,e.y+.2,.1)){x=e.x;z=e.z}return{id:5000+ ++S.nid,k,x:n2(x),z:n2(z),y:n2(floorAt(x,z,e.y+.5)),r:n2(R()*6),...o}}
/* e bu parçadan yararlanır mı */
export function want(e,o){const k=o.k,w=W[k];if(w)return!e.w[w.slot];if(ND[k])return e.nd.length<4;if(k==='vest')return e.arm<70;if(k==='helm')return!e.helm;if(k==='med')return(e.med||0)<3;const g=e.w[1];if(k==='ammo')return[1,2].some(s=>e.w[s]&&e.am[e.w[s]][1]<W[e.w[s]].res*1.6);const b=+k.slice(1);return!!g&&attOk(g,b)&&!((e.at[g]||0)&b)&&!(b===1&&e.at[g]&2)&&!(b===2&&e.at[g]&1)}
function take(e,o){if(!loot.m.has(o.id))return;const k=o.k,w=W[k],a=[];if(w){const s=w.slot,p=e.w[s];if(p){a.push(dropL(e,p,{am:[...e.am[p]],at:e.at[p]||0}));delete e.am[p];delete e.at[p]}e.w[s]=k;e.am[k]=[...o.am];if(o.at)e.at[k]=o.at;e.slot=s;e.rl=0;e.cd=.4}else if(!want(e,o))return;else if(ND[k])e.nd.push(k);else if(k==='vest')e.arm=100;else if(k==='helm'){e.helm=true;e.arm=Math.max(e.arm,50)}else if(k==='med')e.med=(e.med||0)+1;else if(k==='ammo'){for(const s of[1,2]){const g=e.w[s];if(g)e.am[g][1]=Math.min(W[g].res*2,e.am[g][1]+W[g].mag*(s===1?2:1))}}else{const g=e.w[1];e.at[g]=(e.at[g]||0)|+k.slice(1)}
 lt(a,[o.id]);inv(e);ev('al',{e:e.id,k},e.pid>0||e===S.me?e:undefined);if(e===S.me)S.fx({t:'slot'})}
function spill(v){const a=[];for(const s of[1,2])if(v.w[s])a.push(dropL(v,v.w[s],{am:[...(v.am[v.w[s]]||[0,0])],at:v.at[v.w[s]]||0}));for(const k of v.nd)a.push(dropL(v,k));for(let i=0;i<(v.med||0);i++)a.push(dropL(v,'med'));if(v.arm>45)a.push(dropL(v,'vest'));if(v.helm)a.push(dropL(v,'helm'));if(v.w[1])a.push(dropL(v,'ammo'));v.w={3:v.mel};v.am={};v.nd=[];v.med=0;if(a.length)lt(a,[])}
/* ---------- hava desteği ---------- */
function airdrop(){const s=S.md.s;let p=null;for(let k=0;k<80&&!p;k++){const a=R()*6.283,q=Math.sqrt(R())*s.r1*.85,x=s.x1+Math.cos(a)*q,z=s.z1+Math.sin(a)*q,i=(z/CS|0)*N+(x/CS|0);if(!K[i]&&!gen().rb[i]&&gen().te[i]>.9)p=[x,z]}if(!p)return;S.md.a.push({id:++S.nid,x:n2(p[0]),z:n2(p[1]),y:n2(floorAt(p[0],p[1],99)),t:n2(S.time+18),o:0});ev('destek',{p:p.map(n2)})}
export const dropY=(a,t=S.time)=>a.y+Math.max(0,a.t-t)*6;
function dropOpen(a){a.o=1;const c={x:a.x,z:a.z,y:a.y,yaw:0},g=pick(['awp','m249','hk416','scar','bora','aa12']),L=[[g,{am:[W[g].mag,W[g].res],at:attOk(g,2)?2:attOk(g,16)?16:0}],['rpg'],['vest'],['helm'],['med'],['med'],['ammo'],['he']].filter(q=>!W[q[0]]||W[q[0]].mag).map(([k,o])=>dropL(c,k,o||(W[k]?{am:[W[k].mag,W[k].res]}:{})));L.forEach((o,i)=>{const q=i/L.length*6.283,x=a.x+Math.cos(q)*1.5,z=a.z+Math.sin(q)*1.5;if(!blocked(x,z,a.y+.2,.1)){o.x=n2(x);o.z=n2(z);o.y=n2(floorAt(x,z,a.y+.5))}});lt(L,[]);sync()}
/* ---------- uçak ve paraşüt ---------- */
export const plane=(t=S.time)=>{const p=S.md?.p;if(!p)return null;const u=p.t0?Math.max(0,t-p.t0)*p.v:0;return{x:p.x+p.dx*u,y:p.y,z:p.z+p.dz*u,yaw:Math.atan2(-p.dx,-p.dz),u,L:p.L}};
function eject(e){if(e.veh!==-1)return;const q=plane();e.veh=-2;e.x=cl(q.x+(R()-.5)*8,8,N*CS-8);e.y=q.y-3;e.z=cl(q.z+(R()-.5)*8,8,N*CS-8);e.vx=e.vz=0;e.vy=-4;e.air=true;e.prot=0;if(e.pid>0)S.send({t:'pos',p:[e.x,e.y,e.z].map(n2)},e)}
export const canopy=e=>e.veh===-2&&e.y-floorAt(e.x,e.z,e.y)<46;
function fall(e,wx,wz,dt){const g=floorAt(e.x,e.z,e.y),c=e.y-g<46,v=c?11.5:17,a=1-Math.exp(-dt*(c?2.2:1.6));e.vx+=(wx*v-e.vx)*a;e.vz+=(wz*v-e.vz)*a;e.vy+=((c?-6.4:-24)-e.vy)*(1-Math.exp(-dt*2.6));e.x=cl(e.x+e.vx*dt,6,N*CS-6);e.z=cl(e.z+e.vz*dt,6,N*CS-6);e.y+=e.vy*dt;e.air=true;e.spd=0;if(e.y<=g+.05){let i=(e.z/CS|0)*N+(e.x/CS|0),x=e.x,z=e.z;for(let k=0;k<60&&(K[i]||blocked(x,z,floorAt(x,z,99)+.1)&&k<60);k++){const q=near(x,z);if(!K[(q[1]/CS|0)*N+(q[0]/CS|0)]){[x,z]=q;break}x+=(360-x)*.05;z+=(360-z)*.05;i=(z/CS|0)*N+(x/CS|0)}e.x=x;e.z=z;e.y=floorAt(x,z,gen().rb[(z/CS|0)*N+(x/CS|0)]?e.y+1:99);e.vx=e.vz=e.vy=0;e.air=false;e.ind=1;if(auth())e.veh=0;S.fx({t:'land',e:e.id,v:6})}}
/* ---------- araçlar ---------- */
S.veh=[];
const cars=()=>{S.veh=gen().vs.map(([x,z,yaw],i)=>({id:i,x,z,y:floorAt(x,z,99),yaw,v:0,hp:320,on:1,p:0,rl:0}))};
export const vOf=e=>e.veh>0?S.veh[(e.veh>>3)-1]:null,seat=e=>e.veh%8;
const SE=[[-.42,.1],[.42,.1],[-.42,1],[.42,1]];
export const seatPos=(v,s)=>{const[a,b]=SE[s]||SE[0],c=Math.cos(v.yaw),q=Math.sin(v.yaw);return[v.x+a*c+b*q,v.y+.32,v.z-a*q+b*c]};
const inCar=v=>S.ents.filter(e=>e.alive&&vOf(e)===v),vEv=v=>ev('vh',{i:v.id,s:[v.x,v.y,v.z,v.yaw,v.v,v.hp,v.on].map(n2)});
export const carNear=e=>{let b=null,bd=3;for(const v of S.veh)if(v.on&&Math.abs(v.y-e.y)<2.5){const d=hyp(v.x-e.x,v.z-e.z);if(d<bd&&Math.abs(v.v)<5){bd=d;b=v}}return b};
function enter(e,v){const u=inCar(v);if(u.some(q=>foe(q,e)))return false;const s=[0,1,2,3].find(s=>!u.some(q=>seat(q)===s));if(s===undefined)return false;e.veh=(v.id+1)*8+s;e.x=v.x;e.z=v.z;e.y=v.y;e.rl=0;e.hl=0;e.vx=e.vz=0;ev('bin',{e:e.id,v:v.id});return true}
export function exit(e){const v=vOf(e);if(!v)return;const c=Math.cos(v.yaw),q=Math.sin(v.yaw);let p=null;for(const[a,b]of[[-1.7,0],[1.7,0],[-1.7,1.6],[1.7,1.6],[0,3],[0,-3]]){const x=v.x+a*c+b*q,z=v.z-a*q+b*c,y=floorAt(x,z,v.y+1);if(!blocked(x,z,y+.05)&&Math.abs(y-v.y)<1.6){p=[x,y,z];break}}p=p||[v.x,v.y+1.4,v.z];e.veh=0;e.ezT=S.time+2.5;[e.x,e.y,e.z]=p;e.vx=e.vz=e.vy=0;e.air=false;if(e.pid>0)S.send({t:'pos',p:p.map(n2)},e);if(!inCar(v).length)v.st=1;vEv(v)}
/* gaz, direksiyon; dört köşeden çarpışma */
function drive(v,x,z,br,dt){const i=(v.z/CS|0)*N+(v.x/CS|0),rd=gen().gt[i]===2,mx=rd?21:14.5,t=z>0?mx:z<0?-6:0;v.v+=cl(t-v.v,-(br?26:z*v.v<0?20:z?9:5)*dt,(z*v.v<0?20:8)*dt);if(br&&Math.abs(v.v)<1)v.v=0;v.str=(v.str||0)+((x||0)-(v.str||0))*Math.min(1,dt*6);v.yaw-=v.str*cl(v.v/7,-1,1)*1.55*dt*(1-.35*Math.abs(v.v)/21);
 const s=-Math.sin(v.yaw),c=-Math.cos(v.yaw),X=v.x+s*v.v*dt,Z=v.z+c*v.v*dt;let hit=false;for(const a of[1.75,-1.75])for(const b of[-.7,.7]){const px=X+s*a+c*b,pz=Z+c*a-s*b;if(blocked(px,pz,v.y+.45,.25)||px<6||pz<6||px>N*CS-6||pz>N*CS-6){hit=true;break}}if(!hit)for(const q of S.veh)if(q!==v&&q.on&&hyp(q.x-X,q.z-Z)<2.6&&hyp(q.x-X,q.z-Z)<hyp(q.x-v.x,q.z-v.z))hit=true;
 if(hit){if(Math.abs(v.v)>7){v.hp-=Math.abs(v.v)*1.6;S.fx({t:'carp',v:v.id})}v.v*=-.3;if(Math.abs(v.v)<.6)v.v=0}else{v.x=X;v.z=Z}
 const f=floorAt(v.x+s*1.3,v.z+c*1.3,v.y+1),b=floorAt(v.x-s*1.3,v.z-c*1.3,v.y+1),l=floorAt(v.x+c*.75,v.z-s*.75,v.y+1),r=floorAt(v.x-c*.75,v.z+s*.75,v.y+1);v.y+=((f+b)/2-v.y)*Math.min(1,dt*14);v.p+=(Math.atan2(f-b,2.6)-v.p)*Math.min(1,dt*10);v.rl+=(Math.atan2(r-l,1.5)-v.rl)*Math.min(1,dt*10);return hit}
function wreck(v,by){if(!v.on)return;v.on=0;v.v=0;const L=inCar(v);for(const e of L){exit(e);e.prot=0}vEv(v);boomAt(v.x,v.y+.6,v.z,7,150,by,'jeep');ev('pop',{i:-1,k:'he',p:[v.x,v.y+.5,v.z].map(n2)})}
const cross0=S.cross,blast0=S.blast;
S.cross=(e,w,o,pts)=>{cross0?.(e,w,o,pts);if(S.mode!=='br'||!w.mag)return;let a=o;for(const p of pts){const dx=p[0]-a[0],dy=p[1]-a[1],dz=p[2]-a[2],L=dx*dx+dy*dy+dz*dz||1;for(const v of S.veh)if(v.on){const u=cl(((v.x-a[0])*dx+(v.y+.7-a[1])*dy+(v.z-a[2])*dz)/L,0,1);if(hyp(a[0]+dx*u-v.x,a[1]+dy*u-v.y-.7,a[2]+dz*u-v.z)<1.25&&vOf(e)!==v){v.hp-=w.dmg*.45;if(v.hp<=0)S.boomV=[v,e]}}a=p}};
S.blast=(x,y,z,r,by)=>{blast0?.(x,y,z,r,by);if(S.mode!=='br'||!auth())return;for(const v of S.veh)if(v.on){const d=hyp(v.x-x,v.y-y,v.z-z);if(d<r&&d>.6){v.hp-=260*(1-d/r);if(v.hp<=0)S.boomV=[v,by]}}};
/* ---------- düşme, canlandırma, telsiz ---------- */
const TWR=6;export const tower=e=>gen().tw.find(t=>hyp(t[0]-e.x,t[1]-e.z)<3.2),downNear=e=>mates(e).find(q=>q.alive&&q.down&&hyp(q.x-e.x,q.z-e.z)<1.9&&Math.abs(q.y-e.y)<1.6);
const deadMates=e=>mates(e).filter(q=>!q.alive&&(S.md.kt||[]).includes(q.id));
function out(g){const L=S.ents.filter(e=>e.g===g);for(const e of L)if(e.alive&&e.down){const b=S.ents[e.dwB];e.down=false;hurt(e,999,b,e.dwK||'dus')}}
function check(){if(S.over||S.phase!=='live')return;const al=new Set(S.ents.filter(e=>e.alive).map(e=>e.g)),pl=S.md.pl;let ch=0;for(const e of S.ents)if(!al.has(e.g)&&pl[e.g]===undefined){pl[e.g]=al.size+1;ch=1;ev('elen',{g:e.g,n:al.size+1})}if(ch)sync();if(al.size<=1){const g=[...al][0];if(g===undefined)return finish(-1,'Ayakta kimse kalmadı');pl[g]=1;sync();finish(g,'Son ayakta kalan takım',S.ents.filter(e=>e.g===g).sort((a,b)=>b.k-a.k)[0])}}
/* ---------- botlar ---------- */
const leader=b=>S.ents.find(e=>e.g===b.g&&up(e)&&!e.bot)||S.ents.find(e=>e.g===b.g&&up(e)),inN=(x,z,k=.85)=>{const s=S.md.s;return!s||hyp(x-s.x1,z-s.z1)<Math.max(4,s.r1*k)};
const press=()=>{const s=S.md.s;return s&&(S.time>s.a-40||s.i>0&&s.r1<130)};
function toward(b,x,z,L=66){const d=hyp(x-b.x,z-b.z);if(d<=L)return near(x,z);for(let k=0;k<5;k++){const a=Math.atan2(z-b.z,x-b.x)+(k?(R()-.5)*k*.6:0),X=b.x+Math.cos(a)*L,Z=b.z+Math.sin(a)*L,i=(Z/CS|0)*N+(X/CS|0);if(!K[i]&&!gen().rb[i])return near(X,Z)}return near(b.x+(x-b.x)/d*L*.5,b.z+(z-b.z)/d*L*.5)}
function goal(b){const s=S.md.s,dm=mates(b).filter(q=>q.alive&&q.down&&hyp(q.x-b.x,q.z-b.z)<70)[0];if(dm)return toward(b,dm.x,dm.z);
 if(s&&!inN(b.x,b.z)&&press()){const a=(b.id*2.4)%6.283,q=s.r1*(.2+.5*((b.id*.37)%1));return toward(b,s.x1+Math.cos(a)*q,s.z1+Math.sin(a)*q)}
 if(deadMates(b).length){const t=gen().tw.filter(t=>inN(t[0],t[1],1)&&hyp(t[0]-b.x,t[1]-b.z)<170)[0];if(t)return toward(b,t[0]+1.8,t[1])}
 if(!b.w[1]||b.arm<40||!b.helm||!(b.med>0)||b.am[b.w[1]]?.[1]<W[b.w[1]].mag){const o=lootIn(b.x,b.z,b.w[1]?45:90,o=>want(b,o)&&(b.w[1]||W[o.k]?.slot===1||hyp(o.x-b.x,o.z-b.z)<14)&&b.bl!==o.id&&(!press()||inN(o.x,o.z,1)));if(o){if(b.lg===o.id&&hyp(o.x-b.x,o.z-b.z)<4)b.bl=o.id;b.lg=o.id;return toward(b,o.x,o.z)}}
 const L=leader(b);if(L&&L!==b&&hyp(L.x-b.x,L.z-b.z)>13)return toward(b,L.x+(R()-.5)*9,L.z+(R()-.5)*9);
 const lo=gen().lo;let p=null,bd=1e9;for(let k=0;k<14;k++){const q=pick(lo),d=hyp(q[0]-b.x,q[1]-b.z);if(d>16&&d<bd&&inN(q[0],q[1])){bd=d;p=q}}if(!p||bd>140){const a=R()*6.283,q=12+R()*22;return near(cl(b.x+Math.cos(a)*q,20,700),cl(b.z+Math.sin(a)*q,20,700))}return toward(b,p[0],p[1])}
function botCar(b,v,dt){const s=S.md.s,g=[s.x1,s.z1],d=hyp(g[0]-b.x,g[1]-b.z);b.ct=(b.ct||0)+dt;if(inN(b.x,b.z,.6)||b.ct>40||b.tg||b.sk3>1.6){b.sk3=0;b.ct=0;b.cc=S.time+60;for(const q of inCar(v))if(q.bot)exit(q);return}
 /* yolda en uzun açık yönü seçer */let by=v.yaw,bs=-1e9;const w=Math.atan2(-(g[0]-v.x),-(g[1]-v.z));for(let i=-5;i<=5;i++){const y=v.yaw+i*.24,f=dirOf(y,0);let L=22;for(const o of[-.9,0,.9])L=Math.min(L,cast(v.x-f[2]*o,v.y+.9,v.z+f[0]*o,f[0],0,f[2],22).t);for(const r of[7,14]){const X=v.x+f[0]*r,Z=v.z+f[2]*r;if(K[(Z/CS|0)*N+(X/CS|0)]===8)L=Math.min(L,r-3)}const c=L*1.4-Math.abs(angd(y,w))*9-Math.abs(i)*.5;if(c>bs){bs=c;by=y;b.cl_=L}}
 drive(v,cl(-angd(by,v.yaw)*2.6,-1,1),b.cl_<4?-.6:Math.abs(v.v)>b.cl_*.9+3?0:1,b.cl_<7&&v.v>9,dt);b.sk3=Math.abs(v.v)<1?(b.sk3||0)+dt:0}
HOOK.br={pn:'',hold:.7,noend:1,
 roster(o){if(!o.dolu&&o.R.length<20)o.R=fill(o.R,[1,2,4].includes(o.limit)?o.limit:4,count([1,2,4].includes(o.limit)?o.limit:4));const n=Math.max(...o.R.map(r=>r.g))+1;o.side=Array.from({length:n},(_,i)=>i%2?'T':'CT')},
 setup(){loot.sd=0;loot.m.clear();loot.g.clear();cars();S.boomV=null;S.score=[0,0];for(const e of S.ents){e.at={};e.med=0;e.w={3:e.mel};e.slot=3;e.nd=[];e.am={}}},
 first(){const a=R()*6.283,dx=Math.cos(a),dz=Math.sin(a),o=(R()-.5)*150,cx=360-dz*o,cz=360+dx*o;S.md={sd:1+(R()*1e9|0),p:{x:n2(cx-dx*420),z:n2(cz-dz*420),dx,dz,y:118,v:34,L:840,t0:0},a:[],o:[],kt:[],pl:{},s:null};lootReady();const T_=[],ev_=gen().hs;for(const e of S.ents){e.w={3:e.mel};e.am={};e.nd=[];e.arm=0;e.helm=false;e.slot=3;e.at={};e.med=e.bot?0:1;e.k=e.d=e.a=0;if(e.bot&&!T_[e.g]){/* öbür takımlardan en uzak, uçak yoluna yakın ev */let p=[360,360],bs=-1e9;for(let k=0;k<26;k++){const h=pick(ev_),x=(h.x+h.w/2)*3,z=(h.z+h.d/2)*3,l=Math.abs((x-cx)*-dz+(z-cz)*dx);let m=170;for(const t of T_)if(t)m=Math.min(m,hyp(t[0]-x,t[1]-z));const c=m-Math.max(0,l-170)*3+R()*45;if(c>bs){bs=c;p=[x,z]}}T_[e.g]=p}e.dt=T_[e.g]&&[T_[e.g][0]+(R()-.5)*18,T_[e.g][1]+(R()-.5)*18];put(e,[cl(cx,9,700),cl(cz,9,700)],Math.atan2(-dx,-dz))}sync()},
 put(e){if(S.phase==='freeze'||e.back){const p=plane();e.veh=e.back?-2:-1;if(!e.back){e.x=p.x;e.y=p.y;e.z=p.z}else{e.y=floorAt(e.x,e.z,99)+75;e.vy=-4;e.air=true;e.back=0}}},
 live(){S.md.p.t0=n2(S.time);sync();const h=S.ents.filter(e=>!e.bot);for(const e of S.ents)if(e.bot&&h.some(q=>q.g===e.g))e.dt=null},
 kill(v,by){v.resp=0;v.down=false;v.veh=0;spill(v);const m=mates(v);if(m.some(up))S.md.o.push({k:'kunye',id:++S.nid,g:v.g,e:v.id,x:n2(v.x),y:n2(floorAt(v.x,v.z,v.y+.5)),z:n2(v.z),t:S.time});else out(v.g);sync();check()},
 hurt(v,d,by,k,hs){if(v.veh===-1)return 0;if(v.veh>0)d*=.75;if(by&&!foe(by,v)&&by!==v)return 0;v.hl=0;if(v.down||d<v.hp||!mates(v).some(up)||k==='alan'&&v.hp<=0)return d;if(v.veh>0)exit(v);v.down=true;v.hp=100;v.dwB=by?by.id:-1;v.dwK=k;v.rl=0;v.rev=0;v.prone=1;v.tg=null;v.dwT=S.time;ev('hurt',{v:v.id,b:by?by.id:-1,d:Math.round(d),h:hs?1:0,k,hp:100,a:Math.round(v.arm),kl:0});ev('yikil',{e:v.id,b:by?by.id:-1});return 0},
 see(a,b){if(b.veh===-1||a.veh<0)return false;const d=hyp(a.x-b.x,a.z-b.z);if(b.down&&a.bot&&d>9||a.bot&&!a.w[1]&&!a.w[2]&&d>5)return false;return d<(W[cur(a)]?.scope||(a.at?.[cur(a)]||0)&2?150:a.bot?88:120)},
 spd:e=>e.hl>0||e===S.me&&S.role===2&&e.rev>0&&!e.use?.45:1,goal,
 /* basılı tutulan işler: canlandırma ve telsiz */
 use(e,dt){if(e.hl>0){e.hl+=dt;e.rev=Math.min(1,e.hl/4);if(e.hl>=4){e.hl=0;e.rev=0;e.med--;e.hp=Math.min(100,e.hp+65);inv(e);ev('iyi',{e:e.id})}return}if(!up(e)||e.veh||!(e.use||e.bot&&!e.tg)){e.rev=0;return}const q=downNear(e),sp=e.cls===2?1.6:1;if(q){e.rev+=dt/5*sp;e.rvT=q.id;if(e.rev>=1){e.rev=0;q.down=false;q.hp=35;q.prone=0;q.prot=1;q.path=null;ev('kalk',{e:q.id,b:e.id})}return}
  const dm=tower(e)&&deadMates(e);if(dm?.length){e.rev+=dt/TWR;if(e.rev>=1){e.rev=0;for(const m of dm){m.w={3:m.mel};m.am={};m.nd=[];m.arm=0;m.helm=false;m.slot=3;m.med=1;m.back=1;m.dt=null;put(m,[cl(e.x+(R()-.5)*30,9,700),cl(e.z+(R()-.5)*30,9,700)],e.yaw)}S.md.kt=S.md.kt.filter(i=>!dm.some(m=>m.id===i));sync();ev('geldi',{e:e.id,n:dm.length})}return}e.rev=0},
 hint(e){if(!up(e)||e.veh)return'';const q=downNear(e);if(q)return'basılı tut, '+q.name+' kalksın';return tower(e)&&deadMates(e).length?'basılı tut, takım arkadaşını geri çağır':''},
 tip(e){if(e.down||S.phase!=='live')return'';if(e.veh===-1)return'uçaktan atla';if(e.veh<0)return'';if(e.veh>0)return'araçtan in';const o=lootReady()&&lootIn(e.x,e.z,1.9,o=>Math.abs(o.y-e.y)<1.5&&(!!W[o.k]||want(e,o)));if(o)return itName(o.k)+' al';return carNear(e)?'araca bin':''},
 useT(e){if(e.down||S.phase!=='live')return true;if(e.veh===-1){eject(e);return true}if(e.veh<0)return true;if(e.veh>0){exit(e);return true}const o=lootIn(e.x,e.z,1.9,o=>Math.abs(o.y-e.y)<1.5&&(!!W[o.k]||want(e,o)));if(o){take(e,o);return true}const v=carNear(e);if(v&&enter(e,v))return true;return false},
 toss(e){const k=e.w[e.slot];if(e.slot<3&&k){const o=dropL(e,k,{am:[...e.am[k]],at:e.at[k]||0,bt:S.time+1.5,by:e.id},1);delete e.w[e.slot];delete e.am[k];delete e.at[k];lt([o],[]);e.slot=e.w[1]?1:e.w[2]?2:3;inv(e);if(e===S.me)S.fx({t:'slot'})}},
 heal(e){if(!auth())return S.send({t:'br',a:'can'});if(!up(e)||e.veh||!(e.med>0)||e.hp>=100||e.hl>0)return;e.hl=.01},
 net(e,m){if(m.a==='can')this.heal(e);else if(m.a==='atla')eject(e)},
 /* yerel oyuncu: 1 tamamen burada, 2 yalnız hareket burada */
 ctl(e,x,z,dt,ed){if(!e.veh)return 0;if(e.veh===-1){const p=plane();if(p){e.x=p.x;e.y=p.y;e.z=p.z}e.vx=e.vz=0;e.spd=0;if(ed.jump&&S.phase==='live'){if(auth())eject(e);else S.send({t:'br',a:'atla'})}return 1}
  if(e.veh===-2){if(e.ind&&S.role===2){e.vx=e.vz=0;return 1}const c=Math.cos(e.yaw),q=Math.sin(e.yaw);fall(e,x*c-z*q,-x*q-z*c,dt);return 1}
  const v=vOf(e);if(!v)return 0;if(seat(e)===0){const y=v.yaw;drive(v,x,z,!!S.hb,dt);e.yaw+=v.yaw-y;e.x=v.x;e.y=v.y;e.z=v.z;e.vy_=v.yaw;e.vx=-Math.sin(v.yaw)*v.v;e.vz=-Math.cos(v.yaw)*v.v;e.spd=0;return 1}[e.x,e.y,e.z]=seatPos(v,seat(e));e.spd=0;return 2},
 bot(b,dt){if(b.veh===-1){const p=plane(),q=S.md.p,g=b.dt;if(!p)return true;b.x=p.x;b.y=p.y;b.z=p.z;if(S.phase!=='live')return true;const u=g?(g[0]-q.x)*q.dx+(g[1]-q.z)*q.dz:0,h=S.ents.find(e=>e.g===b.g&&!e.bot&&e.alive);if(h&&h.veh!==-1){if((b.jd=(b.jd??R()*1.2)-dt)<=0){eject(b);b.fl=h}}else if(p.u>q.L-90||!h&&g&&p.u>u-22+b.i*3)eject(b);return true}
  if(b.veh===-2){const g=b.fl?.alive?[b.fl.x+(b.i-1.5)*5,b.fl.z+(b.i%2)*6]:b.dt||[360,360],X=g[0]-b.x,Z=g[1]-b.z,d=hyp(X,Z)||1,k=Math.min(1,d/9);fall(b,X/d*k,Z/d*k,dt);if(d>2)b.yaw+=angd(Math.atan2(-X,-Z),b.yaw)*Math.min(1,dt*3);return true}
  if(b.down){b.prone=1;b.crouch=0;b.tg=null;b.spr=false;move(b,0,0,dt);return true}
  const v=vOf(b);if(v){if(seat(b)===0){botCar(b,v,dt);if(b.veh>0){b.x=v.x;b.y=v.y;b.z=v.z;b.yaw=v.yaw}}else{[b.x,b.y,b.z]=seatPos(v,seat(b));const d=S.ents.find(q=>q.alive&&q.veh===(v.id+1)*8);if(!d){exit(b);return true}b.yaw=v.yaw}b.spd=0;return true}
  if(b.hl>0){if(b.tg&&b.hp>30){b.hl=0;b.rev=0}else{stance(b,{cro:1},dt);move(b,0,0,dt);return true}}
  if(!b.tg&&S.time-(b.hT||-9)>3&&b.hp<55&&b.med>0&&!(b.lost>S.time-3))this.heal(b);
  if(!b.tg&&(downNear(b)||tower(b)&&deadMates(b).length)){stance(b,{cro:1},dt);move(b,0,0,dt);return true}return false},
 step(dt){lootReady();const T=S.time,p=plane();if(p&&p.u>p.L){for(const e of S.ents)if(e.veh===-1)eject(e)}if(p&&p.u>p.L+200){S.md.p=null;sync()}if(!S.md.s&&T-S.md.p?.t0>20)nextRing();const s=S.md.s;if(s){S.tm=T<s.a?s.a-T:Math.max(0,s.b-T);if(T>=s.b&&PH[s.i+1])nextRing();if(T>=s.a&&s.sn!==1){s.sn=1;ev('dar',{})}}
  if(S.boomV){const[v,b]=S.boomV;S.boomV=null;wreck(v,b)}
  for(const a of S.md.a)if(!a.o&&T>=a.t)dropOpen(a);
  for(const e of S.ents){if(!e.alive)continue;const v=vOf(e);if(e.pid>0){if(e.veh===-1&&p){e.x=p.x;e.y=p.y;e.z=p.z}else if(v&&seat(e)>0)[e.x,e.y,e.z]=seatPos(v,seat(e))}if(e.veh<0)continue;
   if(e.down&&(e.dq=(e.dq||0)-dt)<=0&&!S.ents.some(q=>q.rev>0&&q.rvT===e.id)){e.dq=1;const b=S.ents[e.dwB];hurt(e,2.4,b,e.dwK||'dus');if(!e.alive)continue}
   if((e.zq=(e.zq??R())-dt)<=0){e.zq=1;const r=ring();if(s&&hyp(e.x-r.x,e.z-r.z)>r.r){hurt(e,PH[s.i][3],null,'alan');if(!e.alive)continue}
    if(e.bot&&press()&&!inN(e.x,e.z)&&!e.veh&&!e.down&&!e.tg){const g=e.plan[0];if(!g||hyp(g[0]-s.x1,g[1]-s.z1)>hyp(e.x-s.x1,e.z-s.z1)-8){e.plan=[goal(e)];e.path=null;e.hold=0;e.wait=0}}
    if(s&&e.bot&&!e.veh&&!e.down&&!e.tg&&!(e.cc>T)&&e.w[1]&&hyp(e.x-s.x1,e.z-s.z1)>s.r1+45&&leader(e)===e){let c=null,m=75;for(const v of S.veh){const d=hyp(v.x-e.x,v.z-e.z);if(v.on&&d<m&&!inCar(v).length&&Math.abs(v.y-e.y)<9){m=d;c=v}}
     if(c&&m<5.5){if(enter(e,c))for(const q of mates(e))if(q.bot&&up(q)&&!q.veh&&hyp(q.x-e.x,q.z-e.z)<18)enter(q,c)}else if(c&&(e.cg!==c.id||!e.plan.length)){e.cg=c.id;e.ck=T;e.plan=[toward(e,c.x+Math.cos(c.yaw)*2,c.z-Math.sin(c.yaw)*2)];e.path=null;e.hold=0;e.wait=0}else if(c&&T-e.ck>25){e.cc=T+60;e.cg=-1}}}
   if(!e.down&&!e.veh&&(e.lq=(e.lq??0)-dt)<=0){e.lq=e.bot?.5+R()*.4:.15;const o=lootIn(e.x,e.z,e.bot?1.9:1.1,o=>Math.abs(o.y-e.y)<1.5&&want(e,o)&&!(o.by===e.id&&o.bt>T));if(o)take(e,o)}}
  for(const v of S.veh){if(!v.on)continue;const L=inCar(v),d=L.find(e=>seat(e)===0);if(!d&&Math.abs(v.v)>.05){drive(v,0,0,1,dt);if(Math.abs(v.v)<=.05||v.v===0){v.v=0;vEv(v)}}if(v.hp<=0){wreck(v,null);continue}if(Math.abs(v.v)>6)for(const e of S.ents)if(e.alive&&!e.veh&&hyp(e.x-v.x,e.z-v.z)<1.9&&Math.abs(e.y-v.y)<1.6&&!(e.ezT>T)&&(!d||foe(e,d))){e.ezT=T+.8;hurt(e,Math.abs(v.v)*7,d||null,'jeep')}}
  let ch=0;for(const q of[...S.md.o]){if(T-q.t>120||S.ents[q.e].alive){S.md.o.splice(S.md.o.indexOf(q),1);ch=1;continue}const e=S.ents.find(e=>up(e)&&e.g===q.g&&!e.veh&&hyp(e.x-q.x,e.z-q.z)<1.6);if(e){S.md.o.splice(S.md.o.indexOf(q),1);S.md.kt.push(q.e);ch=1;ev('kun',{e:e.id,g:q.g})}}if(ch)sync();
  if((this.ckT=(this.ckT||0)-dt)<=0){this.ckT=1;check();stat()}},
 rank:(a,b)=>{const p=S.md.pl||{};return(p[a.g]||0)-(p[b.g]||0)||b.k-a.k},
 /* misafir: ağdan gelen */
 on(d){if(d.t==='md'){lootReady();for(const e of S.ents)if(e.veh!==-2)e.ind=0}else if(d.t==='lt'){lootReady();for(const i of d.d)delL(i);for(const o of d.a)addL(o)}else if(d.t==='vh'){const v=S.veh[d.i];if(v)[v.x,v.y,v.z,v.yaw,v.v,v.hp,v.on]=d.s}else if(d.t==='spawn'){const e=S.ents[d.e];if(e)e.ind=0}else if(d.t==='yikil'){const e=S.ents[d.e];if(e)e.down=true}}};
Object.defineProperty(HOOK.br,'pn',{get(){const e=S.me;return e&&!e.use?'Sağlık çantası kullanılıyor':e&&downNear(e)?'Kaldırılıyor':'Telsizle çağrılıyor'}});
S.xState=()=>S.mode==='br'?{g:[...loot.gone],a:[...loot.m.values()].filter(o=>o.id>=5000),v:S.veh.map(v=>[v.x,v.y,v.z,v.yaw,v.v,v.hp,v.on].map(n2))}:undefined;
S.xApply=x=>{if(!x||S.mode!=='br')return;lootReady();for(const i of x.g)delL(i);for(const o of x.a)addL(o);x.v.forEach((s,i)=>{const v=S.veh[i];if(v)[v.x,v.y,v.z,v.yaw,v.v,v.hp,v.on]=s})};
/* misafir ekranında sürücüsü olan araç, sürücünün anlık konumunu izler */
export function carFollow(){if(S.role!==2)return;for(const e of S.ents)if(e.alive&&e.veh>0&&seat(e)===0&&e!==S.me){const v=vOf(e);if(v){v.x=e.x;v.y=e.y;v.z=e.z;v.yaw=e.vy_||0;v.v=Math.hypot(e.vx,e.vz)}}}

/* mod listesinde ikinci sırada dursun */
{const o={...MODES},br=o.br;for(const k in MODES)delete MODES[k];for(const k in o)if(k!=='br'){MODES[k]=o[k];if(k==='bomb')MODES.br=br}}
