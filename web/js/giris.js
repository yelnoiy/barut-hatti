// Maç girişi: sokak seviyesinde haritayı tanıtan kayan çekim, takımın kameraya yürüyüşü, arkadan takip, kararıp birinci şahsa geçiş.
// Kamera yolunun her noktası önceden yoklanır: duvarın, eşyanın ya da bir başın içinden geçmez, hep insan boyunda kalır.
import {G} from './gfx.js';
import {S,W,dirOf,mk} from './game.js';
import {tone} from './audio.js';
import {S as CS,N,K,MAP,cast,blocked,floorAt,roofAt,hW} from './world.js';
import {Soldier} from './human.js';
import {V,held} from './show.js';
import {esyaGh,esyaGhAd,esyaGhSil,esyaAd} from './mshow.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,yum=t=>{t=cl(t,0,1);return t*t*(3-2*t)},YUR=1.55;
let Q=null,ac=0;
export const introOn=()=>!!Q,girGh=()=>Q&&Q.gh&&Q.L[Q.no].k?Q.gh:null;
/* ekranı örten karartma, 0..1 */
export function perde(dt){if(Q){const c=Q.L[Q.no],t=Q.t,son=Q.no===Q.L.length-1;return Math.max(1-t/(Q.no?.1:.55),son?(t-c.D+.3)/.26:0,0)}if(ac>0){ac-=dt;return cl(ac/.28,0,1)}return 0}
/* takımın duracağı açık yer ve önünde hiçbir şeyin kapatmadığı kamera yolu */
const YOL=[[[-1.5,.85,.62],[.45,-.35,1.42]],[[1.5,.85,.62],[-.45,-.35,1.42]],[[-.5,1,.7],[.1,-.2,1.4]],[[.12,.75,1.1],[0,-.1,1.4]]];
const kon=(b,o,f)=>[b.x+b.d[0]*f-b.d[2]*o,b.z+b.d[2]*f+b.d[0]*o];
function alan(t,n){const A=[],sa=Math.atan2(-G.sunDir.x,-G.sunDir.z);const m0=[Math.floor(S.me.x/CS),Math.floor(S.me.z/CS)];for(const q of MAP.big?[-6,-3,0,3,6].flatMap(a=>[-6,-3,0,3,6].map(b=>[m0[0]+a,m0[1]+b])):MAP.sp[t]||MAP.sp.T)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const x=(q[0]+.5+i)*CS,z=(q[1]+.5+j)*CS,y=floorAt(x,z,MAP.big?S.me.y+1.5:2);if(y<-1||blocked(x,z,y+.05))continue;for(let k=0;k<16;k++){const a=k/16*6.283,d=dirOf(a,0),b={x,y,z,a,d};let ok=0;for(let m=0;m<n;m++){const[o,g]=yer(m,n),[X,Z]=kon(b,o,g);if(!blocked(X,Z,y+.05,.3)&&Math.abs(floorAt(X,Z,y+1)-y)<.35)ok++}if(ok<n)continue;b.s=Math.min(24,cast(x,y+1.3,z,...d,24).t)*.35-Math.cos(a-sa)*3+(roofAt(x,z)?0:2);A.push(b)}}
 A.sort((a,b)=>b.s-a.s);let e=null;for(const b of A.slice(0,14)){for(const[p,q]of YOL){let g=0,m=0;for(const u of[0,.33,.66,1]){const o=mix(p[0],q[0],u),f=mix(p[1],q[1],u),h=b.y+mix(p[2],q[2],u),[X,Z]=kon(b,o,f);m+=n*2;if(blocked(X,Z,b.y+.05,.22)||cast(b.x,b.y+1.1,b.z,(X-b.x)||1e-4,0,(Z-b.z)||1e-4,1).t<1)continue;for(let k=0;k<n;k++){const[a,c]=yer(k,n),[x,z]=kon(b,a,c);for(const y of[.5,1.6]){const dx=x-X,dy=b.y+y-h,dz=z-Z,l=Math.hypot(dx,dy,dz);if(cast(X,h,Z,dx/l,dy/l,dz/l,l).t>=l-.05)g++}}}const s=g/m*30+b.s*.5;if(g/m>.93&&(!e||s>e.s))e={...b,s,p,q}}}
 if(e){e.ar=Infinity;for(let m=0;m<n;m++){const[o,g]=yer(m,n),[X,Z]=kon(e,o,g);let r=0;while(r<2.4){const[x,z]=kon(e,o,g+r+.3);if(blocked(x,z,e.y+.05,.3)||Math.abs(floorAt(x,z,e.y+1)-e.y)>.3)break;r+=.3}e.ar=Math.min(e.ar,r)}}return e}
/* ok ucu dizilişi: ortadaki önde */
const yer=(i,n)=>{const o=i-(n-1)/2;return[o*1.06+(n%2?0:.2),3.25+Math.abs(o)*.62]};
/* haritayı tanıtan çekim: önü açık, iki yanı dolu bir sokakta yana kayan kamera */
function cadde(){const A=[],big=MAP.big,mx=S.me.x/CS|0,mz=S.me.z/CS|0,r=Math.random;for(let t=0;t<900&&A.length<70;t++){const i=big?mx+(r()*30-15|0):1+(r()*(N-2)|0),j=big?mz+(r()*30-15|0):1+(r()*(N-2)|0);if(i<1||j<1||i>N-2||j>N-2||K[j*N+i])continue;const x=(i+.5)*CS,z=(j+.5)*CS,y=big?floorAt(x,z,hW(x,z)+.6):hW(x,z);if(y<-1||blocked(x,z,y+.05,.5))continue;const a=r()*6.283,d=dirOf(a,0),D=cast(x,y+1.6,z,...d,60).t;if(D<13)continue;
  let n=0;for(const q of[-.55,-.3,.3,.55]){const e=dirOf(a+q,0),l=cast(x,y+1.6,z,...e,60).t;if(l<3.2){n=-9;break}if(l<34)n++}if(n<0)continue;const sx=-d[2],sz=d[0];let ok=1;for(let u=-1.5;u<=1.5&&ok;u+=.3){const X=x+sx*u,Z=z+sz*u;if(blocked(X,Z,y+.05,.42)||Math.abs(floorAt(X,Z,y+1)-y)>.3||cast(X,y+1.5,Z,...d,8).t<7)ok=0}if(!ok)continue;const gun=d[0]*G.sunDir.x+d[2]*G.sunDir.z;A.push({x,y,z,a,sx,sz,y_:r()<.5?1:-1,s:n*6+Math.min(D,38)*.35-gun*5+r()*7})}
 return A.sort((a,b)=>b.s-a.s)[0]||null}
/* arkadan takip için: takımın önünde yürüyecek, arkasında kameranın duracağı yer var mı */
function arkaYer(b,n){const g0=Math.min(b.ar,1.4);for(let m=0;m<n;m++){const[o,f]=yer(m,n);for(let w=0;w<=2.4;w+=.4){const[x,z]=kon(b,o,f+g0-w);if(blocked(x,z,b.y+.05,.28)||Math.abs(floorAt(x,z,b.y+1)-b.y)>.35)return null}}
 for(const s of[-1,1]){let ok=1;for(let u=0;u<=1&&ok;u+=.2){const[x,z]=kon(b,s*mix(1.5,.75,u),3.25+g0+mix(3,2.1,u)-1.1*u);if(blocked(x,z,b.y+.05,.3)||Math.abs(floorAt(x,z,b.y+1)-b.y)>.35)ok=0;else{const[X,Z]=kon(b,0,3.4+g0-1.5*u),l=Math.hypot(X-x,Z-z);if(cast(x,b.y+1.2,z,(X-x)/l,0,(Z-z)/l,l).t<l-.05)ok=0}}if(ok)return{g0,s}}return null}
/* ilk: maçın ilk raundu. Giriş süresini döndürür, 0 ise giriş yok */
export function startGir(ilk){stopIntro(1);if(!S.me?.alive||S.me.veh||S.mode==='br')return 0;ac=.28;if(!ilk)return 0;const Z=S.tm-1;if(Z<1.5)return 0;const L=S.ents.filter(e=>e.g===S.me.g&&e.alive&&!e.npc&&!e.dum&&e!==S.me).slice(0,4);L.splice(L.length>>1,0,S.me);
 const b=alan(S.side[S.me.g],L.length),h=Z>=3.6||!b?cadde():null,ar=b&&Z>=6?arkaYer(b,L.length):null;if(!b&&!h)return 0;const c=[];let gh=null;if(h)c.push({D:b?Math.min(2.3,Z*.36):Z,h});if(b){const T=Z-(c[0]?.D||0),A=ar?Math.min(1.9,T*.38):0;c.push({D:T-A,k:1});if(ar)c.push({D:A,k:2,ar});
  gh=L.map((e,i)=>{const s=new Soldier(e.lk||e.team,V.lo,V.snow,e.out);s.weapon(mk(e,held(e)),e.skin||'fabrika');s.e=e;esyaGh(s,esyaAd(e));s.r=b.ar;s.v=0;s.sr_=1;s.i_=i;s.g.visible=false;G.scene.add(s.g);return s})}
 Q={L:c,b,gh,no:0,t:0};vur(0);return c.reduce((a,x)=>a+x.D,0)}
/* çekim değişince kısa, pes bir vuruş */
const vur=i=>{tone(i?62:48,.55,.11,0,'sine');tone(i?124:96,.22,.04,.01,'triangle')};
export function stopIntro(sus){if(!Q)return;for(const s of Q.gh||[]){esyaGhSil(s);s.dispose()};Q=null;V.gir=0;S.ents.forEach((e,i)=>{const s=V.sol[i];if(s)s.g.visible=e.alive||!!s.rag});if(!sus){ac=.28;V.view.k=''}}
function takim(dt,c,t){for(const s of V.sol)if(s)s.g.visible=false;const{b,gh}=Q,n=gh.length;for(const s of gh){const i=s.i_,g=t-.05-Math.abs(i-(n-1)/2)*.12;let v=0;if(g>0&&s.r>0){v=Math.min(YUR,Math.sqrt(4.4*s.r)+.12);s.r=Math.max(0,s.r-v*dt);if(!s.r)s.ok=t}else if(g>0&&s.ok===undefined)s.ok=t;const[o,f]=yer(i,n),[x,z]=kon(b,o,f+s.r),q=s.ok===undefined?-1:t-s.ok;s.g.visible=true;s.g.position.set(x,floorAt(x,z,b.y+1),z);
  /* durunca: biri şarjörüne bakar, biri çevresini tarar */const w=W[s.e.w?.[1]||s.e.w?.[2]],or=s.e===S.me,h=i%3,rl=!or&&h===0&&w?.mag&&q>.25&&q<2.05?(q-.25)/1.8:-1,ba=!or&&h!==0&&q>0?Math.sin(q*1.9+i)*.3*yum(q*2):0;s.g.rotation.y=b.a+Math.PI-(i-(n-1)/2)*.07*yum(q)+ba*.6;s.pose({vx:0,vz:v,crouch:0,pitch:-.1+Math.sin(t*1.2+i*2)*.02,lean:0,reload:rl,swing:-1,spr:rl<0?1:0},dt);if(s.esG)esyaGhAd(s,v>0?t*9+i:0)}
 const k=yum(t/c.D*.94+.03),o=mix(b.p[0],b.q[0],k),f=mix(b.p[1],b.q[1],k),[X,Z]=kon(b,o,f),[x,z]=kon(b,o*.25,3.9),h=b.y+mix(b.p[2],b.q[2],k),m=G.cam;m.position.set(X,h,Z);m.rotation.set(Math.atan2(b.y+mix(1.15,1.28,k)-h,Math.hypot(x-X,z-Z)),Math.atan2(X-x,Z-z),mix(.03,-.01,k),'YXZ');return mix(44,49,k)}
function sokak(c,t){for(const s of V.sol)if(s)s.g.visible=false;for(const s of Q.gh||[])s.g.visible=false;const h=c.h,k=t/c.D,u=mix(-1.25,1.25,yum(k*.86+.07))*h.y_,m=G.cam;m.position.set(h.x+h.sx*u,h.y+mix(1.25,1.75,yum(k)),h.z+h.sz*u);m.rotation.set(mix(.09,.03,yum(k)),h.a+u*.05,mix(.012,-.012,k)*h.y_,'YXZ');return mix(52,48,k)}
function arka(dt,c,t){for(const s of V.sol)if(s)s.g.visible=false;const{b,gh}=Q,n=gh.length,{g0,s:y}=c.ar,w=Math.min(2.3,1.35*t);for(const s of gh){const i=s.i_,[o,f]=yer(i,n),[x,z]=kon(b,o,f+g0-w);s.g.visible=true;s.g.position.set(x,floorAt(x,z,b.y+1),z);s.g.rotation.y=b.a+Math.PI+(i-(n-1)/2)*.05;s.pose({vx:0,vz:1.35,crouch:0,pitch:-.05,lean:0,reload:-1,swing:-1,spr:0},dt);if(s.esG)esyaGhAd(s,t*9+i)}
 const k=t/c.D,o=y*mix(1.5,.75,k),f=3.25+g0+mix(3,2.1,k)-1.1*k,[X,Z]=kon(b,o,f),[x,z]=kon(b,-o*.2,-2),h=b.y+mix(1.15,1.5,k),m=G.cam;m.position.set(X,h,Z);m.rotation.set(Math.atan2(b.y+1.45-h,Math.hypot(x-X,z-Z)),Math.atan2(X-x,Z-z),0,'YXZ');return mix(50,56,k)}
export function introCam(dt){if(!Q)return false;if(S.phase!=='freeze'||!S.me.alive){stopIntro();return false}const c=Q.L[Q.no],m=G.cam;if(Q.t>=c.D){Q.t=0;if(++Q.no>=Q.L.length){stopIntro();return false}vur(Q.no)}else Q.t+=dt;const a=Q.L[Q.no],f=a.h?sokak(a,Q.t):a.ar?arka(dt,a,Q.t):takim(dt,a,Q.t);if(Math.abs(m.fov-f)>.02){m.fov=f;m.updateProjectionMatrix()}m.updateMatrixWorld();return true}
