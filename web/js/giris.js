// Maç girişi: takım kameraya doğru yürür, sonra omuz çekimi, kararıp birinci şahsa geçiş. Kamera hiçbir başın içinden geçmez.
import {G} from './gfx.js';
import {S,W,dirOf,mk,eye} from './game.js';
import {S as CS,MAP,cast,blocked,floorAt,roofAt} from './world.js';
import {Soldier} from './human.js';
import {V,held} from './show.js';
import {C} from './store.js';
import {esyaGh,esyaGhAd,esyaGhSil,esyaAd} from './mshow.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,yum=t=>{t=cl(t,0,1);return t*t*(3-2*t)},YUR=1.55;
let Q=null,ac=0;
export const introOn=()=>!!Q,girGh=()=>Q&&Q.gh&&Q.no===Q.tk?Q.gh:null;
/* ekranı örten karartma, 0..1 */
export function perde(dt){if(Q){const c=Q.L[Q.no],t=Q.t;return Math.max(1-t/(Q.no?.2:.4),(t-c.D+.2)/.17,0)}if(ac>0){ac-=dt;return cl(ac/.28,0,1)}return 0}
/* takımın duracağı açık yer ve önünde hiçbir şeyin kapatmadığı kamera yolu */
const YOL=[[[-1.5,.85,.62],[.45,-.35,1.42]],[[1.5,.85,.62],[-.45,-.35,1.42]],[[-.5,1,.7],[.1,-.2,1.4]],[[.12,.75,1.1],[0,-.1,1.4]]];
const kon=(b,o,f)=>[b.x+b.d[0]*f-b.d[2]*o,b.z+b.d[2]*f+b.d[0]*o];
function alan(t,n){const A=[],sa=Math.atan2(-G.sunDir.x,-G.sunDir.z);for(const q of MAP.sp[t]||MAP.sp.T)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const x=(q[0]+.5+i)*CS,z=(q[1]+.5+j)*CS,y=floorAt(x,z,2);if(blocked(x,z,y+.05))continue;for(let k=0;k<16;k++){const a=k/16*6.283,d=dirOf(a,0),b={x,y,z,a,d};let ok=0;for(let m=0;m<n;m++){const[o,g]=yer(m,n),[X,Z]=kon(b,o,g);if(!blocked(X,Z,y+.05,.3)&&Math.abs(floorAt(X,Z,y+1)-y)<.35)ok++}if(ok<n)continue;b.s=Math.min(24,cast(x,y+1.3,z,...d,24).t)*.35-Math.cos(a-sa)*3+(roofAt(x,z)?0:2);A.push(b)}}
 A.sort((a,b)=>b.s-a.s);let e=null;for(const b of A.slice(0,14)){for(const[p,q]of YOL){let g=0,m=0;for(const u of[0,.33,.66,1]){const o=mix(p[0],q[0],u),f=mix(p[1],q[1],u),h=b.y+mix(p[2],q[2],u),[X,Z]=kon(b,o,f);m+=n*2;if(blocked(X,Z,b.y+.05,.22)||cast(b.x,b.y+1.1,b.z,(X-b.x)||1e-4,0,(Z-b.z)||1e-4,1).t<1)continue;for(let k=0;k<n;k++){const[a,c]=yer(k,n),[x,z]=kon(b,a,c);for(const y of[.5,1.6]){const dx=x-X,dy=b.y+y-h,dz=z-Z,l=Math.hypot(dx,dy,dz);if(cast(X,h,Z,dx/l,dy/l,dz/l,l).t>=l-.05)g++}}}const s=g/m*30+b.s*.5;if(g/m>.93&&(!e||s>e.s))e={...b,s,p,q}}}
 if(e){e.ar=Infinity;for(let m=0;m<n;m++){const[o,g]=yer(m,n),[X,Z]=kon(e,o,g);let r=0;while(r<2.4){const[x,z]=kon(e,o,g+r+.3);if(blocked(x,z,e.y+.05,.3)||Math.abs(floorAt(x,z,e.y+1)-e.y)>.3)break;r+=.3}e.ar=Math.min(e.ar,r)}}return e}
/* ok ucu dizilişi: ortadaki önde */
const yer=(i,n)=>{const o=i-(n-1)/2;return[o*1.06+(n%2?0:.2),3.25+Math.abs(o)*.62]};
function omuz(){const e=S.me,d=dirOf(e.yaw,0),rx=Math.cos(e.yaw),rz=-Math.sin(e.yaw),y=eye(e)+.2,s=Math.min(.7,cast(e.x,y,e.z,rx||1e-4,0,rz||1e-4,1).t-.25);if(s<.42)return 0;const l=cast(e.x+rx*s,y,e.z+rz*s,-d[0],0,-d[2],3).t-.3;return l<1.35?0:{B:Math.min(2.5,l),s}}
/* ilk: maçın ilk raundu. Giriş süresini döndürür, 0 ise giriş yok */
export function startGir(ilk){stopIntro(1);if(MAP.big||!S.me?.alive||S.me.veh)return 0;ac=.28;if(!ilk)return 0;const Z=S.tm-1;if(Z<1.5)return 0;const L=S.ents.filter(e=>e.g===S.me.g&&e.alive&&!e.npc&&!e.dum&&e!==S.me).slice(0,4);L.splice(L.length>>1,0,S.me);
 const om=omuz(),b=Z>2.4||!om?alan(S.side[S.me.g],L.length):null;if(!b&&!om)return 0;const c=[];let gh=null;if(b){c.push({D:Math.min(4.4,om&&Z>3.4?Z-Math.min(1.9,Z*.34):Z)});gh=L.map((e,i)=>{const s=new Soldier(e.lk||e.team,V.lo,V.snow,e.out);s.weapon(mk(e,held(e)),e.skin||'fabrika');s.e=e;esyaGh(s,esyaAd(e));s.r=b.ar;s.v=0;s.sr_=1;s.i_=i;G.scene.add(s.g);return s})}
 if(om)c.push({D:Math.min(2.1,Z-(c[0]?.D||0)),om});Q={L:c,b,gh,no:0,t:0,tk:b?0:-1};return c.reduce((a,x)=>a+x.D,0)}
export function stopIntro(sus){if(!Q)return;for(const s of Q.gh||[]){esyaGhSil(s);s.dispose()};Q=null;V.gir=0;S.ents.forEach((e,i)=>{const s=V.sol[i];if(s)s.g.visible=e.alive||!!s.rag});if(!sus){ac=.28;V.view.k=''}}
function takim(dt,c,t){for(const s of V.sol)if(s)s.g.visible=false;const{b,gh}=Q,n=gh.length;for(const s of gh){const i=s.i_,g=t-.05-Math.abs(i-(n-1)/2)*.12;let v=0;if(g>0&&s.r>0){v=Math.min(YUR,Math.sqrt(4.4*s.r)+.12);s.r=Math.max(0,s.r-v*dt);if(!s.r)s.ok=t}else if(g>0&&s.ok===undefined)s.ok=t;const[o,f]=yer(i,n),[x,z]=kon(b,o,f+s.r),q=s.ok===undefined?-1:t-s.ok;s.g.position.set(x,floorAt(x,z,b.y+1),z);
  /* durunca: biri şarjörüne bakar, biri çevresini tarar */const w=W[s.e.w?.[1]||s.e.w?.[2]],or=s.e===S.me,h=i%3,rl=!or&&h===0&&w?.mag&&q>.25&&q<2.05?(q-.25)/1.8:-1,ba=!or&&h!==0&&q>0?Math.sin(q*1.9+i)*.3*yum(q*2):0;s.g.rotation.y=b.a+Math.PI-(i-(n-1)/2)*.07*yum(q)+ba*.6;s.pose({vx:0,vz:v,crouch:0,pitch:-.1+Math.sin(t*1.2+i*2)*.02,lean:0,reload:rl,swing:-1,spr:rl<0?1:0},dt);if(s.esG)esyaGhAd(s,v>0?t*9+i:0)}
 const k=yum(t/c.D*.94+.03),o=mix(b.p[0],b.q[0],k),f=mix(b.p[1],b.q[1],k),[X,Z]=kon(b,o,f),[x,z]=kon(b,o*.25,3.9),h=b.y+mix(b.p[2],b.q[2],k),m=G.cam;m.position.set(X,h,Z);m.rotation.set(Math.atan2(b.y+mix(1.15,1.28,k)-h,Math.hypot(x-X,z-Z)),Math.atan2(X-x,Z-z),mix(.03,-.01,k),'YXZ');return mix(44,49,k)}
function omuzK(c,t){const e=S.me,{B,s}=c.om,k=yum(t/c.D),y=e.yaw+mix(-.2,0,k),d=dirOf(y,0),l=Math.max(1.25,mix(B,1.3,k)),a=mix(s,.52,k),D=dirOf(e.yaw,0),rx=Math.cos(e.yaw),rz=-Math.sin(e.yaw);V.gir=1;S.ents.forEach((q,i)=>{const o=V.sol[i];if(o)o.g.visible=q.alive});G.cam.position.set(e.x+rx*a-D[0]*l,eye(e)+mix(.3,.1,k),e.z+rz*a-D[2]*l);G.cam.rotation.set(mix(-.07,e.pitch,k),y,0,'YXZ');return mix(54,C.fov*.92,k)}
export function introCam(dt){if(!Q)return false;if(S.phase!=='freeze'||!S.me.alive){stopIntro();return false}const c=Q.L[Q.no],m=G.cam;if(Q.t>=c.D){Q.t=0;if(++Q.no>=Q.L.length){stopIntro();return false}}else Q.t+=dt;const a=Q.L[Q.no],f=a.om?omuzK(a,Q.t):takim(dt,a,Q.t);if(Math.abs(m.fov-f)>.02){m.fov=f;m.updateProjectionMatrix()}m.updateMatrixWorld();return true}
