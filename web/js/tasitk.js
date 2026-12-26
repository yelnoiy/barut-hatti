// Araç kuralları: cip, motosiklet, kamyon, zırhlı araç, helikopter, tekne. Sürücü kendi aracını yürütür, hasarı oda sahibi hesaplar.
import {S,W,MODES,ev,foe,cur,hurt,n2,wp,dirOf,angd,boomAt,aimAt,sees,fire,reload,eye} from './game.js';
import {N,S as CS,K,cast,blocked,floorAt} from './world.js';
import {gen} from './brmap.js';
const R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,auth=()=>S.role!==2,hyp=Math.hypot;
/* mx: yolda, of: yol dışında hız; ac: hızlanma; dn: dönüş; L, w: yarı boy ve en; k: mermi hasarı payı; se: koltuklar [x, z, taban, yön] */
export const TT=[
{n:'Cip',b:'Cipe bin',hp:320,mx:21,of:14.5,ac:8,dn:1.55,L:1.75,w:.7,r:1.3,f:1.3,k:.45,se:[[-.49,.44,.53],[.4,.44,.53],[-.28,1.42,.53],[.2,1.42,.53]]},
{n:'Motosiklet',b:'Motosiklete bin',hp:150,mx:27,of:19,ac:12,dn:2.1,L:.95,w:.2,r:.7,f:.75,k:.8,se:[[0,.08,.36],[0,.42,.48]]},
{n:'Kamyon',b:'Kamyona bin',hp:620,mx:17,of:11.5,ac:5,dn:1,L:2.9,w:.95,r:2.1,f:2.2,k:.35,se:[[-.44,-.92,.7],[.44,-.92,.7],[-.72,.45,1.12,-1.57],[.72,.45,1.12,1.57],[-.72,1.4,1.12,-1.57],[.72,1.4,1.12,1.57],[-.72,2.35,1.12,-1.57],[.72,2.35,1.12,1.57]]},
{n:'Zırhlı araç',b:'Zırhlı araca bin',hp:900,mx:15,of:12,ac:5,dn:.95,L:2.8,w:1.1,r:2.1,f:2.1,k:.04,zr:1,mm:140,fz:8,se:[[-.46,-1.6,.5],[.5,-1.75,1.3],[-.5,.75,1.3],[.5,.75,1.3]]},
{n:'Helikopter',b:'Helikoptere bin',hp:420,mx:26,of:26,ac:7,dn:1.3,L:2.4,w:1,r:1.9,f:1.4,k:.4,hv:1,se:[[.4,-1.75,.62],[-.6,-.66,.68,1.57],[.6,-.66,.68,-1.57],[-.6,.12,.68,1.57],[.6,.12,.68,-1.57]]},
{n:'Tekne',b:'Tekneye bin',hp:260,mx:20,of:20,ac:6,dn:1.25,L:2.2,w:.95,r:1.8,f:2,k:.5,su:1,se:[[.42,.82,.32],[-.76,-.7,.36,-1.57],[.76,-.7,.36,1.57],[-.76,.2,.36,-1.57],[.76,.2,.36,1.57]]}];
S.veh=[];
export const aracli=()=>!!MODES[S.mode]?.veh,tip=v=>TT[v.t]||TT[0];
const kose=(x,z,yaw,T,y)=>{const s=-Math.sin(yaw),c=-Math.cos(yaw);for(const a of T.L>2?[T.L,0,-T.L]:[T.L,-T.L])for(const b of[-T.w,T.w]){const px=x+s*a+c*b,pz=z+c*a-s*b;if(px<6||pz<6||px>N*CS-6||pz>N*CS-6)return true;if(T.su){const i=(pz/CS|0)*N+(px/CS|0);if(gen().te[i]>-.42)return true}else if(blocked(px,pz,y+(T.L>2?.6:.45),.25))return true}return false};
export function cars(){S.veh=gen().vs.map(([x,z,yaw,,t=0],i)=>{const T=TT[t];let y=T.su?-.12:floorAt(x,z,99);if(t>1&&!T.su&&kose(x,z,yaw,T,y))t=0;return{id:i,t,x,z,y,yaw,v:0,hp:TT[t].hp,on:1,p:0,rl:0,sv:0,vy:0}})}
/* haritaya ek araç: verilen yerin yakınındaki ilk boş düzlük; her ekranda aynı sonucu verir */
/* önü açık bir yer ve yön arar, yoksa yalnız sığan yere razı olur */
export function aracEk(t,x,z,yw){const T=TT[t],yol=T.hv?0:12;for(const ac of yol?[yol,0]:[0])for(let k=0;k<(ac?1100:160);k++){const a=k*2.4,r=1.7*Math.sqrt(k),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,i=(Z/CS|0)*N+(X/CS|0);if(K[i]||gen().rb[i])continue;const y=floorAt(X,Z,99);let yaw=null;for(const d of ac?[0,.785,-.785,1.571,-1.571,2.356,-2.356,3.142]:[0]){const Y=yw+d,s=-Math.sin(Y),c=-Math.cos(Y);let ok=y>=.3;for(let m=0;ok&&m<=ac;m+=.4){const u=X+s*m,v=Z+c*m;const o=(floorAt(u+s*T.f,v+c*T.f,y+2)+floorAt(u-s*T.f,v-c*T.f,y+2))/2;if(kose(u,v,Y,T,floorAt(u,v,y+2))||kose(u,v,Y,T,o)||S.veh.some(q=>hyp(q.x-u,q.z-v)<tip(q).r+T.r+.6))ok=false}if(ok){yaw=Y;break}}if(yaw===null||S.veh.some(q=>hyp(q.x-X,q.z-Z)<tip(q).r+T.r+1.2||q.yl&&[4,8,12].some(m=>hyp(q.x-Math.sin(q.yaw)*m-X,q.z-Math.cos(q.yaw)*m-Z)<tip(q).r+T.r+.6)))continue;S.veh.push({yl:ac,id:S.veh.length,t,x:X,z:Z,y,yaw,v:0,hp:T.hp,on:1,p:0,rl:0,sv:0,vy:0});return true}return false}
export const vOf=e=>e.veh>0?S.veh[(e.veh>>3)-1]:null,seat=e=>e.veh%8;
export const koltuk=(v,s)=>{const L=tip(v).se;return L[s]||L[0]};
export const seatPos=(v,s)=>{const[a,b,y]=koltuk(v,s),c=Math.cos(v.yaw),q=Math.sin(v.yaw);return[v.x+a*c+b*q,v.y+y-.5,v.z-a*q+b*c]};
export const inCar=v=>S.ents.filter(e=>e.alive&&vOf(e)===v),vEv=v=>ev('vh',{i:v.id,s:hal(v)});
/* zırhlı aracın içindekine mermi işlemez */
export const zrh=e=>{const v=vOf(e);return!!v&&!!tip(v).zr&&!seat(e)};S.zrh=zrh;
/* kim silahını kullanabilir: bütün yolcular ve motosikletin sürücüsü */
S.arAt=e=>e.veh>0&&(seat(e)>0||vOf(e)?.t===1);
/* zırhlının cephanesi: top mermisi ve füze; tazele depoyu doldurur */
export const cep=v=>{const T=tip(v);if(T.mm&&v.mm===undefined){v.mm=T.mm;v.fz=T.fz}return v},tazele=v=>{v.mm=v.fz=undefined;cep(v)};
export const hal=v=>[v.x,v.y,v.z,v.yaw,v.v,v.hp,v.on,...(tip(v).mm?[cep(v).mm,v.fz]:[])].map(n2);
const koyHal=(v,s)=>{[v.x,v.y,v.z,v.yaw,v.v,v.hp,v.on]=s;if(s.length>8){v.mm=s[7];v.fz=s[8]}};
/* ışının değdiği ilk araç: uzaklığı */
export const arIs=(o,d,L,ex)=>{let b=L;const h=d[0]*d[0]+d[2]*d[2]||1e-6;for(const v of S.veh)if(v.on&&v!==ex){const T=tip(v),m=((v.x-o[0])*d[0]+(v.z-o[2])*d[2])/h,r=T.r+T.L;if(m<-r||m-r>b)continue;for(let t=Math.max(0,m-r);t<Math.min(b,m+r);t+=.2){const Y=o[1]+d[1]*t-v.y;if(Y>.1&&Y<(T.hv?2.9:T.t===1?1.3:2.1)&&uz(v,o[0]+d[0]*t,o[2]+d[2]*t)<.05){b=t;break}}}return b};
/* uçan roket araca değince patlar */
S.nadeV=(n,o)=>{if(!aracli())return false;const dx=n.x-o[0],dy=n.y-o[1],dz=n.z-o[2],l=hyp(dx,dy,dz);if(l<1e-4)return false;const by=S.ents[n.by],d=[dx/l,dy/l,dz/l],t=arIs(o,d,l+.05,by&&vOf(by));if(t>=l+.05)return false;n.x=o[0]+d[0]*t;n.y=o[1]+d[1]*t;n.z=o[2]+d[2]*t;return true};
/* noktanın araca uzaklığı: dikdörtgenin dışına ne kadar taştığı */
const uz=(v,x,z)=>{const T=tip(v),c=Math.cos(v.yaw),q=Math.sin(v.yaw),dx=x-v.x,dz=z-v.z,a=Math.abs(dx*c-dz*q)-T.w,b=Math.abs(dx*q+dz*c)-T.L;return hyp(Math.max(0,a),Math.max(0,b))};
export const carNear=e=>{let b=null,bd=2;for(const v of S.veh)if(v.on&&Math.abs(v.y-e.y)<2.6&&hyp(v.x-e.x,v.z-e.z)<7){const d=uz(v,e.x,e.z);if(d<bd&&Math.abs(v.v)<5){bd=d;b=v}}return b};
export function enter(e,v){const u=inCar(v);if(u.some(q=>foe(q,e)))return false;const s=tip(v).se.findIndex((_,s)=>!u.some(q=>seat(q)===s));if(s<0)return false;e.veh=(v.id+1)*8+s;e.x=v.x;e.z=v.z;e.y=v.y;e.rl=0;e.hl=0;e.vx=e.vz=0;e.yuz=0;cep(v);ev('bin',{e:e.id,v:v.id});return true}
/* koltuk değiştir: boş olan sıradaki yere geçer */
export function kaydir(e){const v=vOf(e);if(!v)return;if(!auth())return S.send({t:'br',a:'kay'});const u=inCar(v),n=tip(v).se.length;for(let i=1;i<n;i++){const s=(seat(e)+i)%n;if(!u.some(q=>seat(q)===s)){e.veh=(v.id+1)*8+s;ev('bin',{e:e.id,v:v.id});return}}}
export function exit(e){const v=vOf(e);if(!v)return;const T=tip(v),c=Math.cos(v.yaw),q=Math.sin(v.yaw),yan=T.w+1,zem=floorAt(v.x,v.z,v.y+.5);e.ezT=S.time+2.5;
 if(T.hv&&v.y-Math.max(zem,0)>3){const p=[v.x-c*2.4,v.y-1.4,v.z+q*2.4];[e.x,e.y,e.z]=p;e.air=true;e.vy=-2;e.vx=e.vz=0;e.veh=v.y-zem>10?-2:0;if(e.pid>0)S.send({t:'pos',p:p.map(n2)},e);vEv(v);return}
 let p=null;for(const[a,b]of[[-yan,0],[yan,0],[-yan,1.6],[yan,1.6],[0,T.L+1.3],[0,-T.L-1.3]]){const x=v.x+a*c+b*q,z=v.z-a*q+b*c;let y=floorAt(x,z,v.y+1);if(T.su&&y<-1.1)y=-1.2;if(!blocked(x,z,y+.05)&&Math.abs(y-v.y)<1.8){p=[x,y,z];break}}p=p||[v.x,v.y+1.6,v.z];e.veh=0;[e.x,e.y,e.z]=p;e.vx=e.vz=e.vy=0;e.air=false;if(e.pid>0)S.send({t:'pos',p:p.map(n2)},e);if(!inCar(v).length)v.st=1;vEv(v)}
/* çarpma hasarı: misafir sürücü bildirir, sınırı oda sahibi koyar */
const cz=(v,d)=>{v.hp-=d;if(S.role===2)S.send({t:'br',a:'cr',d:Math.round(Math.min(d,90))})};
const carpan=(v,X,Z)=>S.mode!=='yaris'&&S.veh.some(q=>q!==v&&q.on&&Math.abs(q.y-v.y)<2.4&&hyp(q.x-X,q.z-Z)<tip(q).r+tip(v).r&&hyp(q.x-X,q.z-Z)<hyp(q.x-v.x,q.z-v.z));
/* yarışta araçlar birbirini durdurmaz, yana iter */
export function it2(v){for(const q of S.veh)if(q!==v&&q.on){const dx=v.x-q.x,dz=v.z-q.z,d=hyp(dx,dz);if(d<2.5&&d>.01&&Math.abs(q.y-v.y)<2){const k=(2.5-d)*.12,X=v.x+dx/d*k,Z=v.z+dz/d*k;if(!kose(X,Z,v.yaw,tip(v),v.y)){v.x=X;v.z=Z}if(d<1.9&&Math.abs(v.v-q.v)>5&&(v.itT||0)<S.time){v.itT=S.time+.6;S.fx({t:'carp',v:v.id})}}}}
/* gaz, direksiyon; köşelerden çarpışma */
export function drive(v,x,z,br,dt,e){const T=tip(v);if(T.hv)return ucur(v,x,z,dt,e);const i=(v.z/CS|0)*N+(v.x/CS|0),rd=gen().gt[i]===2,mx=rd?T.mx:T.of,t=z>0?mx:z<0?-6:0,fr=T.su?.45:1;v.v+=cl(t-v.v,-(br?26:z*v.v<0?20:z?9:5)*fr*dt,(z*v.v<0?20*fr:T.ac)*dt);if(br&&Math.abs(v.v)<1)v.v=0;v.str=(v.str||0)+((x||0)-(v.str||0))*Math.min(1,dt*6);v.yaw-=v.str*cl(v.v/7,-1,1)*T.dn*dt*(1-.35*Math.abs(v.v)/21);
 const s=-Math.sin(v.yaw),c=-Math.cos(v.yaw),X=v.x+s*v.v*dt,Z=v.z+c*v.v*dt,hit=kose(X,Z,v.yaw,T,v.y)||carpan(v,X,Z);
 if(hit){if(Math.abs(v.v)>7){cz(v,Math.abs(v.v)*(T.zr?.5:1.6));S.fx({t:'carp',v:v.id})}v.v*=-.3;if(Math.abs(v.v)<.6)v.v=0}else{v.x=X;v.z=Z}
 if(T.su){v.y+=(-.12-v.y)*Math.min(1,dt*4);v.p=v.rl=0;return hit}
 const f=floorAt(v.x+s*T.f,v.z+c*T.f,v.y+1),b=floorAt(v.x-s*T.f,v.z-c*T.f,v.y+1),w=Math.max(.3,T.w),l=floorAt(v.x+c*w,v.z-s*w,v.y+1),r=floorAt(v.x-c*w,v.z+s*w,v.y+1);v.y+=((f+b)/2-v.y)*Math.min(1,dt*14);v.p+=(Math.atan2(f-b,2*T.f)-v.p)*Math.min(1,dt*10);v.rl+=(Math.atan2(r-l,2*w)-v.rl)*Math.min(1,dt*10);if(v.y<-.8){v.v*=Math.max(0,1-dt*2.4);cz(v,40*dt)}return hit}
/* helikopter: burun bakışı izler, ileri geri ve yana gider, zıpla yükseltir, eğil alçaltır */
function ucur(v,x,z,dt,e){const T=tip(v),me=e===S.me&&!e?.bot,up=!e?-1:me?(S.hb?1:S.cb?-1:0):e.hvU||0,su=floorAt(v.x,v.z,v.y+.8),g=Math.max(su,.05),yer=v.y<=g+.06,fy=e&&!yer?angd(e.yaw,v.yaw):0;v.gy=g;v.v+=cl((yer?0:z)*T.mx-v.v,-9*dt,T.ac*dt);v.sv=(v.sv||0)+cl((yer?0:x)*10-(v.sv||0),-9*dt,9*dt);v.vy=(v.vy||0)+cl((e?up>0?8.5*(v.hz===undefined?1:cl(v.hz*1.6-.6,0,1)):up*7:-9)-(v.vy||0),-9*dt,7*dt);v.yaw+=cl(fy*1.9,-T.dn,T.dn)*dt;v.str=cl(x*.8-fy*.9,-1,1);
 const s=-Math.sin(v.yaw),c=-Math.cos(v.yaw),X=v.x+(s*v.v-c*v.sv)*dt,Z=v.z+(c*v.v+s*v.sv)*dt;let hit=kose(X,Z,v.yaw,T,v.y)||blocked(X-s*5.6,Z-c*5.6,v.y+1.4,.2)||carpan(v,X,Z);const h=hyp(v.v,v.sv);if(hit){if(h>5){cz(v,h*4);S.fx({t:'carp',v:v.id})}v.v*=-.35;v.sv*=-.35}else{v.x=X;v.z=Z}
 v.y=Math.min(84,v.y+v.vy*dt);if(v.y<g){if(v.vy<-6.8){cz(v,(-v.vy-6.8)*70);S.fx({t:'carp',v:v.id})}v.y=g;if(v.vy<0)v.vy=0}if(su<-.5&&v.y<.3)cz(v,30*dt);return hit}
export function wreck(v,by){if(!v.on)return;v.on=0;v.v=0;const L=inCar(v);for(const e of L){exit(e);e.prot=0}vEv(v);boomAt(v.x,v.y+.6,v.z,7,150,by,'jeep');ev('pop',{i:-1,k:'he',p:[v.x,v.y+.5,v.z].map(n2)})}
const cross0=S.cross,blast0=S.blast;
S.cross=(e,w,o,pts)=>{cross0?.(e,w,o,pts);if(!aracli()||!w.mag)return;let a=o;for(const p of pts){const dx=p[0]-a[0],dy=p[1]-a[1],dz=p[2]-a[2],L=dx*dx+dy*dy+dz*dz||1;for(const v of S.veh)if(v.on&&vOf(e)!==v){const T=tip(v),h=T.hv||T.zr?1.4:T.t===2?1.5:.7,u=cl(((v.x-a[0])*dx+(v.y+h-a[1])*dy+(v.z-a[2])*dz)/L,0,1),X=a[0]+dx*u,Y=a[1]+dy*u,Z=a[2]+dz*u;if(uz(v,X,Z)<.45&&Math.abs(Y-v.y-h)<h+.5){v.hp-=w.dmg*T.k*(w.lmg||w.cat===4?1.5:1);if(v.hp<=0)S.boomV=[v,e]}}a=p}};
S.blast=(x,y,z,r,by)=>{blast0?.(x,y,z,r,by);if(!aracli()||!auth())return;for(const v of S.veh)if(v.on){const d=hyp(uz(v,x,z),Math.max(0,Math.abs(v.y+1-y)-1));if(d<r&&!(by&&vOf(by)===v)){v.hp-=(r<4?95:280)*(1-d/r);if(v.hp<=0)S.boomV=[v,by]}}};
/* ---------- zırhlının topu ---------- */
export function topAt(e,p){const v=vOf(e);if(!v||!v.on||!tip(v).zr||seat(e)!==0||S.phase!=='live'||(e.tpT||0)>S.time||!p)return false;if(cep(v).mm<=0){e.tpT=S.time+.4;if(e===S.me)S.fx({t:'dry'});return false}e.tpT=S.time+(e.pid>0&&auth()?.36:.42);if(!auth()){v.mm--;S.send({t:'br',a:'top',p:p.map(n2)});return true}
 const y=v.y+2.07,kx=v.x-Math.sin(v.yaw)*.78,kz=v.z-Math.cos(v.yaw)*.78,dx=p[0]-kx,dy=p[1]-y,dz=p[2]-kz,l=hyp(dx,dy,dz)||1,sp=e.bot?.03:.008,d=[dx/l+(R()-.5)*sp,dy/l+(R()-.5)*sp,dz/l+(R()-.5)*sp],o=[kx+d[0]*1.9,y+d[1]*1.9,kz+d[2]*1.9];if(l<4)return false;v.mm--;v.cpT=S.time+9;const q=aimAt(e,o,d);{const L=hyp(q[0]-o[0],q[1]-o[1],q[2]-o[2]),t=arIs(o,d,L,v);if(t<L)for(let i=0;i<3;i++)q[i]=o[i]+d[i]*t}S.noises.push({x:v.x,z:v.z,g:-1,r:60,t:S.time});ev('top',{v:v.id,o:o.map(n2),p:q.map(n2)});boomAt(q[0]-d[0]*.25,q[1]-d[1]*.25,q[2]-d[2]*.25,2.9,68,e,'top');return true}
/* zırhlının füzesi: sayılı, havada uçar, araca ve duvara değince patlar */
export function fuzeAt(e,p){const v=vOf(e);if(!v||!v.on||!tip(v).fz||seat(e)!==0||S.phase!=='live'||(e.fzT||0)>S.time||!p)return false;if(cep(v).fz<=0){e.fzT=S.time+.5;if(e===S.me)S.fx({t:'dry'});return false}
 const c=Math.cos(e.yaw),s=Math.sin(e.yaw),yn=v.fz%2?.62:-.62,kx=v.x-Math.sin(v.yaw)*.78+c*yn,kz=v.z-Math.cos(v.yaw)*.78-s*yn,y=v.y+2.35,dx=p[0]-kx,dy=p[1]-y,dz=p[2]-kz,l=hyp(dx,dy,dz)||1;if(l<7)return false;v.fz--;v.cpT=S.time+9;e.fzT=S.time+(e.pid>0&&auth()?2.2:2.5);if(!auth()){S.send({t:'br',a:'fuz',p:p.map(n2)});return true}
 S.noises.push({x:v.x,z:v.z,g:-1,r:60,t:S.time});ev('fuz',{v:v.id,o:[kx,y,kz].map(n2),y:n2(Math.atan2(-dx,-dz))});S.roket(e,[kx+dx/l*1.3,y+dy/l*1.3,kz+dz/l*1.3],[dx/l,dy/l+l*.00014,dz/l],74);return true}
/* ---------- botlar ---------- */
export function botAra(b,v,dt){/* araçtaki bot: hedef arar, silahı ya da topu kullanır */const T=tip(v),sr=seat(b)===0;b.aq=(b.aq??R())-dt;if(b.aq<=0){b.aq=.35+R()*.3;let t=null,bd=T.zr?95:60;for(const q of S.ents)if(q.alive&&foe(q,b)&&!(q.prot>0)&&!q.down&&q.veh>=0){const d=hyp(q.x-b.x,q.z-b.z);if(d<bd&&sees(b,q,0)){bd=d;t=q}}if(t!==b.atg)b.ats=S.time;b.atg=t}const t=b.atg;if(!t?.alive){b.atg=null;return false}const dx=t.x-b.x,dz=t.z-b.z,d=hyp(dx,dz)||1,y=Math.atan2(-dx,-dz),p=Math.atan2(t.y+1.1-eye(b),d);b.yaw+=cl(angd(y+Math.sin(S.time*2+b.id)*.035,b.yaw),-5*dt,5*dt);b.pitch+=cl(p-b.pitch,-4*dt,4*dt);if(S.time-b.ats<.5)return true;
 if(sr&&T.zr){const p=[t.x+(R()-.5)*1.6,t.y+.9,t.z+(R()-.5)*1.6];if(!(t.veh>0&&d>14&&fuzeAt(b,p)))topAt(b,p)}else if(S.arAt(b)){const k=cur(b),w=W[k];if(w?.mag){if(b.am[k]?.[0]<=0)reload(b);else if(Math.abs(angd(y,b.yaw))<.12&&S.time%1.3<.7)fire(b)}}return true}
/* yolda en uzun açık yönü seçerek hedefe sürer */
export function botSur(b,v,gx,gz,dt){let by=v.yaw,bs=-1e9;const w=Math.atan2(-(gx-v.x),-(gz-v.z));for(let i=-5;i<=5;i++){const y=v.yaw+i*.24,f=dirOf(y,0);let L=22;for(const o of[-tip(v).w-.2,0,tip(v).w+.2])L=Math.min(L,cast(v.x-f[2]*o,v.y+.9,v.z+f[0]*o,f[0],0,f[2],22).t);for(const r of[7,14]){const X=v.x+f[0]*r,Z=v.z+f[2]*r;if(K[(Z/CS|0)*N+(X/CS|0)]===8)L=Math.min(L,r-3)}const c=L*1.4-Math.abs(angd(y,w))*9-Math.abs(i)*.5;if(c>bs){bs=c;by=y;b.cl_=L}}
 drive(v,cl(-angd(by,v.yaw)*2.6,-1,1),b.cl_<4?-.6:Math.abs(v.v)>b.cl_*.9+3?0:1,b.cl_<7&&v.v>9,dt,b);b.sk3=Math.abs(v.v)<1?(b.sk3||0)+dt:0}
/* ---------- yerel oyuncu ---------- */
export function aracCtl(e,x,z,dt){const v=vOf(e);if(!v)return 0;if(seat(e)===0){const y=v.yaw,T=tip(v);drive(v,x,z,!!S.hb,dt,e);if(!T.hv&&!T.zr)e.yaw+=v.yaw-y;e.x=v.x;e.y=v.y;e.z=v.z;e.vy_=v.yaw;e.vx=-Math.sin(v.yaw)*v.v;e.vz=-Math.cos(v.yaw)*v.v;e.spd=0;if(T.zr){if(S.fr)topAt(e,S.nisP);if(S.fzB){S.fzB=0;fuzeAt(e,S.nisP)}return 1}S.fzB=0;return v.t===1?2:1}S.fzB=0;[e.x,e.y,e.z]=seatPos(v,seat(e));e.spd=0;return 2}
/* ---------- oda sahibinin adımı ---------- */
export function aracAdim(){const T=S.time,dt=S.adt||.016;if(S.boomV){const[v,b]=S.boomV;S.boomV=null;wreck(v,b)}
 for(const v of S.veh){if(!v.on)continue;const T_=tip(v),L=inCar(v),d=L.find(e=>seat(e)===0);if(!d&&(Math.abs(v.v)>.05||T_.hv&&v.y>Math.max(floorAt(v.x,v.z,v.y+.8),.05)+.08)){drive(v,0,0,1,dt,null);if(Math.abs(v.v)<=.05||v.v===0){v.v=0;if(!T_.hv||(v.eT||0)<T){v.eT=T+.2;vEv(v)}}}if(v.hp<=0){wreck(v,null);continue}if(T_.mm&&v.o&&Math.abs(v.v)<2&&(v.mm<T_.mm||v.fz<T_.fz)&&hyp(v.x-v.o[0],v.z-v.o[2])<16&&(v.cpT||0)<T){/* üssünde ateş etmeden durunca cephane yavaş yavaş dolar */v.cpT=T+2;v.mm=Math.min(T_.mm,v.mm+10);if((v.fzS=(v.fzS||0)+1)%3===0)v.fz=Math.min(T_.fz,v.fz+1);v.hs=-1}if(S.role===1&&Math.round(v.hp)+(v.mm||0)*1e4+(v.fz||0)*1e7!==v.hs&&(v.hT||0)<T){v.hT=T+.5;v.hs=Math.round(v.hp)+(v.mm||0)*1e4+(v.fz||0)*1e7;vEv(v)}
  /* ezme: hız yetince doğrudan öldürür; beden aracın gittiği yöne savrulur, tekerler üstünden geçerken kalkar */
  const hz=Math.abs(v.v);if(hz>4)for(const e of S.ents)if(e.alive&&!e.veh&&Math.abs(e.y-v.y)<1.6&&hyp(e.x-v.x,e.z-v.z)<5&&uz(v,e.x,e.z)<.4&&!(e.ezT>T)&&(!d||foe(e,d))){e.ezT=T+.8;const c=Math.cos(v.yaw),q=Math.sin(v.yaw),g=Math.sign(v.v)*Math.min(hz*.55,9),y=(e.x-v.x)*c-(e.z-v.z)*q;S.ezY=[-q*g+c*y*1.2,-c*g-q*y*1.2];hurt(e,hz*(T_.L>2?16:v.t===1?9:11.5)*(e.prone>.5||e.down?1.5:1),d||null,'jeep');S.ezY=null;ev('ez',{v:v.id,e:e.id,y:n2(y),h:n2(v.v),o:e.alive?0:1});if(!d||!(d.pid>0))v.v*=T_.L>2?.93:v.t===1?.72:.84}}}
/* düşen enkaz; her ekranda aynı işler */
export const enkaz=dt=>{for(const v of S.veh)if(!v.on&&tip(v).hv){const g=Math.max(-2,floorAt(v.x,v.z,v.y+.5));if(v.y>g+.05){v.dv=(v.dv||0)+14*dt;v.y=Math.max(g,v.y-v.dv*dt);if(v.y<=g)S.fx({t:'pop',i:-1,k:'he',p:[v.x,v.y+.5,v.z]})}}};
/* ağ */
export const aracNet=(e,m)=>{const v=vOf(e);if(!v)return false;if(m.a==='cr'&&seat(e)===0&&m.d>0){v.hp-=Math.min(90,+m.d);return true}if(m.a==='top'&&Array.isArray(m.p)&&m.p.length===3&&m.p.every(Number.isFinite)){topAt(e,m.p);return true}if(m.a==='fuz'&&Array.isArray(m.p)&&m.p.length===3&&m.p.every(Number.isFinite)){fuzeAt(e,m.p);return true}if(m.a==='kay'){kaydir(e);return true}return false};
export const aracOn=d=>{if(d.t!=='vh')return;const v=S.veh[d.i];if(!v)return;const s=d.s;if(s[6]&&vOf(S.me)===v&&seat(S.me)===0){v.hp=s[5];if(s.length>8){v.mm=Math.min(s[7],(S.me.tpT||0)>S.time-.6?v.mm??s[7]:s[7]);v.fz=s[8]}return}koyHal(v,s)};
export const aracDurum=()=>S.veh.map(hal),aracAl=L=>L?.forEach((s,i)=>{const v=S.veh[i];if(v)koyHal(v,s)});
/* misafir ekranında sürücüsü olan araç, sürücünün anlık konumunu izler */
export function carFollow(){if(S.role!==2)return;for(const e of S.ents)if(e.alive&&e.veh>0&&seat(e)===0&&e!==S.me){const v=vOf(e);if(v){v.x=e.x;v.y=e.y;v.z=e.z;v.yaw=e.vy_||0;v.v=hyp(e.vx,e.vz)}}}
