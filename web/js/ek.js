// 3.0 ek kuralları: tekme, sınıf yetenekleri (kanca, cephane, iyileştirme, tarama), öldürme serisi ödülleri, yüzme. Kararı oda sahibi verir.
import {S,W,MD,HK,ev,foe,gr,cur,eye,inv,hurt,n2,wp,dirOf,angd,boomAt,climb} from './game.js';
import {cast,floorAt,hW,blocked,BG} from './world.js';
const R=Math.random,auth=()=>S.role!==2,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,fl=(x,z,y)=>BG?floorAt(x,z,y):hW(x,z);
S.ek=[];S.dro={};
export const YET=[['Kanca','Baktığın yere iple çeker',12],['Cephane sandığı','Yakındakilere mermi ve zırh verir',28],['İyileştirme','Çevresindeki takımı iyileştirir',26],['Tarama','Yakındaki düşmanları gösterir',24]];
export const SERI=[[3,'drone','Keşif dronu'],[5,'hava','Hava saldırısı'],[7,'taret','Taret']];
const YOK=['parkur','saklambac','nisan','range','tek','yaris','ogren','katil'];
export const yetVar=()=>!YOK.includes(S.mode),seriVar=()=>['dm','ffa','dom','koth','ctf','kunye','ay','buyuk','hafta'].includes(S.mode);
const on=(e,r,h=1)=>{const f=dirOf(e.yaw,0),t=cast(e.x,e.y+h,e.z,f[0],0,f[2],r+.4),l=t.none?r:Math.max(0,t.t-.4);return[e.x+f[0]*l,e.z+f[2]*l]};
const koy=(e,k,hp)=>{const[x,z]=on(e,1.3),o={id:++S.nid,k,x:n2(x),y:n2(fl(x,z,e.y+.5)),z:n2(z),g:gr(e),by:e.id,t:0,hp,yaw:n2(e.yaw)};S.ek.push(o);ev('ekk',{o:{...o}});return o};
export const ekKoy=koy;
export function yetenek(e){const c=e.cls;if(!yetVar()||!e.alive||e.down||e.veh||e.yuz||S.phase!=='live'||(e.yT||0)>S.time||!(c>=0)||HK().froz?.(e)||e.npc)return false;
 if(c===0){const d=dirOf(e.yaw,e.pitch),y=eye(e),h=cast(e.x,y,e.z,d[0],d[1],d[2],30);if(h.none||h.t<2.6)return false;const p=[e.x+d[0]*h.t,y+d[1]*h.t,e.z+d[2]*h.t].map(n2);kanca(e,p);if(S.role===2)S.send({t:'ek',a:'kan',p})}
 else if(!auth())S.send({t:'ek',a:'yet'});else if(c===1)koy(e,'cephane',60);else if(c===2)koy(e,'saglik',60);else tara(e);e.yT=S.time+YET[c][2];return true}
function kanca(e,p){e.kan={p,t:0,sk:0};e.kanT=S.time+3.2;e.clb=0;ev('kan',{e:e.id,p})}
function tara(e){const L=S.ents.filter(q=>q.alive&&foe(q,e)&&hyp(q.x-e.x,q.z-e.z)<48).map(q=>q.id);ev('tar',{e:e.id,g:gr(e),L})}
/* ---------- tekme ---------- */
const TQ=[];export function tekme(e){if(!e.alive||e.down||e.veh||e.yuz||e.prone>.3||e.clb>0||e.pl>0||e.def>0||S.phase==='freeze'||S.phase==='over'||HK().froz?.(e)||S.time-(e.tkT??-9)<.95)return false;e.tkT=S.time;ev('tkm',{e:e.id});if(auth())TQ.push([S.time+.17,e]);else S.send({t:'ek',a:'tek'});return true}
function vur(e){if(!e.alive)return;const f=dirOf(e.yaw,0);S.tekDy?.(e.x+f[0]*1.1,e.y+1,e.z+f[2]*1.1,e);let v=null,bd=2.25;for(const q of S.ents)if(q.alive&&q!==e&&foe(q,e)&&Math.abs(q.y-e.y)<1.5){const d=hyp(q.x-e.x,q.z-e.z);if(d<bd&&Math.abs(angd(Math.atan2(-(q.x-e.x),-(q.z-e.z)),e.yaw))<.85&&cast(e.x,e.y+1,e.z,(q.x-e.x)/(d||1),0,(q.z-e.z)/(d||1),d).none){bd=d;v=q}}if(!v)return;const bk=Math.abs(angd(v.yaw,e.yaw))<.95;it(v,f[0]*9,f[2]*9);ev('itl',{v:v.id,x:n2(f[0]*9),z:n2(f[2]*9)});hurt(v,(bk?62:36)*(e.npc?.6:1),e,'tekme')}
const it=(v,x,z)=>{v.itx=x;v.itz=z;v.itT=.3;if(!v.air){v.vy=2.2;v.air=true}};
/* ---------- seri ödülleri ---------- */
S.onKill=(v,by,k)=>{v.seri=0;v.odul=[];if(!by||by===v||!foe(by,v)||k==='taret'||k==='hava'||by.npc)return;by.seri=(by.seri||0)+1;if(!seriVar())return;for(const[n,o]of SERI)if(by.seri%8===n){(by.odul||(by.odul=[])).push(o);ev('odul',{e:by.id,k:o,n:by.seri});if(by.bot)by.odT=S.time+1.5+R()*2}};
export function odulKullan(e,p){const L=e.odul;if(!L?.length||!e.alive||e.down||S.phase!=='live')return false;const k=L[0];if(k==='hava'&&!p){const d=dirOf(e.yaw,e.pitch),h=cast(e.x,eye(e),e.z,...d,140);if(h.none)return false;p=[e.x+d[0]*h.t,eye(e)+d[1]*h.t,e.z+d[2]*h.t].map(n2)}L.shift();if(!auth()){S.send({t:'ek',a:'odul',p});return true}
 if(k==='drone')ev('dro',{e:e.id,g:gr(e),T:16});else if(k==='taret')koy(e,'taret',170);else{const f=dirOf(e.yaw,0);ev('jet',{e:e.id,p,y:n2(e.yaw)});for(let i=0;i<7;i++){const s=(i-3)*3.1;BQ.push([S.time+2.1+i*.16,p[0]+f[0]*s+(R()-.5)*2,p[2]+f[2]*s+(R()-.5)*2,e])}}return true}
const BQ=[];
/* taret ve sandıklar vurulabilir */
const cr0=S.cross,bl0=S.blast;S.cross=(e,w,o,pts)=>{cr0?.(e,w,o,pts);if(!S.ek.length||!w.mag)return;let a=o;for(const p of pts){const dx=p[0]-a[0],dy=p[1]-a[1],dz=p[2]-a[2],L=dx*dx+dy*dy+dz*dz||1;for(const q of S.ek)if(q.g!==gr(e)){const u=cl(((q.x-a[0])*dx+(q.y+.6-a[1])*dy+(q.z-a[2])*dz)/L,0,1);if(hyp(a[0]+dx*u-q.x,a[1]+dy*u-q.y-.6,a[2]+dz*u-q.z)<.55)q.hp-=w.dmg}a=p}};
S.blast=(x,y,z,r,by)=>{bl0?.(x,y,z,r,by);for(const q of S.ek)if(hyp(q.x-x,q.y-y,q.z-z)<r)q.hp-=120};
const OMR={cephane:15,saglik:11,taret:42};
S.ekStep=dt=>{const T=S.time,me=S.me;if(me&&S.dro[gr(me)]>T)for(const q of S.ents)if(q.alive&&foe(q,me))q.spot=T;
 for(const q of S.ents)if(q.kan&&(!q.alive||T>q.kanT))q.kan=null;for(const o of S.ek)o.t+=dt;if(!auth())return;
 for(let i=TQ.length;i--;)if(TQ[i][0]<=T)vur(TQ.splice(i,1)[0][1]);
 for(let i=BQ.length;i--;)if(BQ[i][0]<=T){const[,x,z,e]=BQ.splice(i,1)[0];if(S.phase!=='live')continue;const y=BG?floorAt(x,z,99):Math.max(0,hW(x,z)>18?0:hW(x,z));ev('pop',{i:-1,k:'he',p:[x,y+.2,z].map(n2)});boomAt(x,y+.3,z,7.5,125,e,'hava')}
 for(const o of[...S.ek]){const by=S.ents[o.by];if(o.t>OMR[o.k]||o.hp<=0||S.phase==='over'){S.ek.splice(S.ek.indexOf(o),1);ev('eks',{i:o.id,b:o.hp<=0?1:0,p:[o.x,o.y,o.z]});continue}if((o.q=(o.q||0)-dt)>0)continue;
  if(o.k==='saglik'){o.q=.5;for(const e of S.ents)if(e.alive&&gr(e)===o.g&&!e.down&&hyp(e.x-o.x,e.z-o.z)<4.6&&Math.abs(e.y-o.y)<2.5)e.hp=Math.min(Math.max(100,e.hp),e.hp+5)}
  else if(o.k==='cephane'){o.q=.6;for(const e of S.ents)if(e.alive&&gr(e)===o.g&&hyp(e.x-o.x,e.z-o.z)<3.6&&Math.abs(e.y-o.y)<2.5){let d=0;for(const s of[1,2]){const k=e.w[s],w=k&&W[k];if(w?.mag&&e.am[k][1]<w.res){e.am[k][1]=Math.min(w.res,e.am[k][1]+Math.ceil(w.mag/2));d=1}}if(e.arm<100){e.arm=Math.min(100,e.arm+8);d=1}if(d)inv(e)}}
  else{o.q=.13;let t=null,bd=27;for(const e of S.ents)if(e.alive&&gr(e)!==o.g&&!(e.prot>0)&&!e.down){const x=e.x-o.x,y=e.y+1-o.y-.95,z=e.z-o.z,d=hyp(x,y,z);if(d<bd&&cast(o.x,o.y+.95,o.z,x/d,y/d,z/d,d).none){bd=d;t=e}}if(!t){o.q=.3;o.n=0;continue}const w=Math.atan2(-(t.x-o.x),-(t.z-o.z)),da=angd(w,o.yaw);o.yaw+=cl(da,-.55,.55);if(Math.abs(da)>.5)continue;const vr=R()<.62-bd*.012;ev('tat',{i:o.id,v:t.id,h:vr?1:0});if(vr)hurt(t,9,by,'taret')}}
 /* botlar */for(const b of S.ents){if(!b.bot||!b.alive||b.npc||b.dum||S.phase!=='live')continue;if((b.eq=(b.eq??R()*2)-dt)>0)continue;b.eq=.5+R()*.5;if(b.odul?.length&&b.odT<T){const k=b.odul[0],t=b.tg||S.ents.filter(q=>q.alive&&foe(q,b)).sort(()=>R()-.5)[0];if(k!=='hava'||t)odulKullan(b,t&&[t.x,t.y,t.z].map(n2))}
  if((b.yT||0)<T&&yetVar()){if(b.cls===2&&S.ents.some(q=>q.alive&&!foe(q,b)&&q.hp<60&&hyp(q.x-b.x,q.z-b.z)<6)||b.cls===1&&b.am[b.w[1]]&&b.am[b.w[1]][1]<W[b.w[1]].mag||b.cls===3&&!b.tg&&R()<.06)yetenek(b)}
  if(b.tg&&!W[cur(b)]?.melee){const t=b.tg,d=hyp(t.x-b.x,t.z-b.z);if(d<1.9&&R()<.5)tekme(b)}}};
S.ekClr=()=>{S.ek=[];S.dro={};TQ.length=BQ.length=0;for(const e of S.ents){e.kan=null;e.yT=S.time;e.itT=0}};
S.ekNet=(e,m)=>{const p=Array.isArray(m.p)&&m.p.length===3&&m.p.every(Number.isFinite)?m.p:null;if(!e.alive)return;if(m.a==='tek')tekme(e);else if(m.a==='yet'&&e.cls>0)yetenek(e);else if(m.a==='kan'&&p&&e.cls===0&&yetVar()&&(e.yT||0)<S.time+1&&hyp(p[0]-e.x,p[1]-e.y,p[2]-e.z)<34){e.yT=S.time+11;kanca(e,p);e.kan=null}else if(m.a==='odul'){if(p&&hyp(p[0]-e.x,p[2]-e.z)>170)return;odulKullan(e,p)}};
/* misafir: ağdan gelen */
S.ekOn=d=>{const e=S.ents[d.e];if(d.t==='ekk')S.ek.push(d.o);else if(d.t==='eks')S.ek=S.ek.filter(o=>o.id!==d.i);else if(d.t==='dro')S.dro[d.g]=S.time+d.T;else if(d.t==='itl'){const v=S.ents[d.v];if(v===S.me)it(v,d.x,d.z)}else if(d.t==='odul'&&e)(e.odul||(e.odul=[])).push(d.k);else if(d.t==='tkm'&&e&&e!==S.me)e.tkT=S.time;else if(d.t==='kan'&&e&&e!==S.me){e.kan={p:d.p,t:0};e.kanT=S.time+2}else if(d.t==='kill'){const v=S.ents[d.v];if(v){v.seri=0;v.odul=[]}}else if(d.t==='clear')S.ek=[]};
/* ---------- kanca ve yüzme: hareketi sahibi hesaplar ---------- */
export const SU=.12,derin=e=>BG?floorAt(e.x,e.z,e.y):9;
S.ozelMove=(e,vx,vz,dt,jump)=>{
 if(e.itT>0){e.itT-=dt;const k=e.itT/.3;if(!blocked(e.x+e.itx*k*dt,e.z,e.y))e.x+=e.itx*k*dt;if(!blocked(e.x,e.z+e.itz*k*dt,e.y))e.z+=e.itz*k*dt}
 if(e.kan&&e.kan.sk!==undefined){const k=e.kan,dx=k.p[0]-e.x,dy=k.p[1]-e.y-1.1,dz=k.p[2]-e.z,l=hyp(dx,dy,dz)||.01;k.t+=dt;if(k.t<.12)return false;if(l<1.25||k.t>2.8||jump&&k.t>.3||k.sk>.45||e.down){e.kan=null;e.vy=jump?6.4:cl(e.vy,0,3.5);e.air=true;S.fx({t:'kanb',e:e.id});if(!jump)climb(e);return false}
  const v=Math.min(17,3+k.t*30),sx=dx/l*v,sy=dy/l*v,sz=dz/l*v;let b=0;if(!blocked(e.x+sx*dt,e.z,e.y))e.x+=sx*dt;else b++;if(!blocked(e.x,e.z+sz*dt,e.y))e.z+=sz*dt;else b++;const y0=e.y;e.y+=(b?Math.max(sy,5):sy)*dt;const f=floorAt(e.x,e.z,e.y);if(e.y<f)e.y=f;if(b&&Math.abs(e.y-y0)<.5*dt||b>1&&k.p[1]<e.y+.4)k.sk+=dt;else k.sk=Math.max(0,k.sk-dt);e.vx=sx;e.vz=sz;e.vy=sy;e.air=true;e.spd=0;return true}
 if(!BG)return false;const f=floorAt(e.x,e.z,e.y),was=e.yuz;if(f>-1.02||e.y>SU-1.0||e.veh){if(was){e.yuz=0;e.nef=undefined;S.fx({t:'su',e:e.id,g:0})}return false}
 if(!was){e.yuz=1;e.prone=0;e.sld=0;e.spr=false;S.fx({t:'su',e:e.id,g:1,v:-e.vy})}const ust=SU-1.4,a=1-Math.exp(-3.4*dt),dv=e===S.me&&!e.bot;e.vx+=(vx*.62-e.vx)*a;e.vz+=(vz*.62-e.vz)*a;
 const up=dv?(S.hb?2.5:e.crouch>.5?-2.3:e.y<ust-.12?.35:0):e.y<ust?1.5:0;e.vy+=(up-e.vy)*(1-Math.exp(-4*dt));if(!blocked(e.x+e.vx*dt,e.z,e.y))e.x+=e.vx*dt;else e.vx=0;if(!blocked(e.x,e.z+e.vz*dt,e.y))e.z+=e.vz*dt;else e.vz=0;e.y+=e.vy*dt;if(e.y>ust){e.y=ust;if(e.vy>0)e.vy=0}const g=floorAt(e.x,e.z,e.y);if(e.y<g+.05)e.y=g+.05;e.air=false;e.spd=0;return true};
/* nefes: 18 saniye */
S.nefes=(e,dt)=>{if(!BG||!e.alive)return;const alt=e.y+1.5<SU&&floorAt(e.x,e.z,e.y)<-1.02&&!e.veh;e.nef=alt?(e.nef??18)-dt:Math.min(18,(e.nef??18)+dt*7);if(e.nef<0&&auth()&&(e.nfT=(e.nfT||0)-dt)<=0){e.nfT=.7;hurt(e,12,null,'bogul')}};
