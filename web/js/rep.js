// Kayıt ve tekrar: ölüm kamerası, son leş, kazananlar sahnesi, maç başı uçuşu.
import {G,T} from './gfx.js';
import {S,W,angd,dirOf,mk,cur,eye} from './game.js';
import {N,S as CS,MAP,cast,blocked,floorAt,roofAt} from './world.js';
import {Soldier} from './human.js';
import {V,held,ghostShot} from './show.js';
import {DANS,DK} from './cos.js';
import {C} from './store.js';
import {play} from './audio.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,R=Math.random;
let F=[],SH=[],recT=0,RP=null,WN=null,IN=0,last=null;
export const repOn=()=>!!RP||!!WN,winOn=()=>!!WN,replaying=()=>RP;
export function repReset(){stopRep();stopWin();F=[];SH=[];last=null;IN=0;recT=0}
/* saniyede 30 kare, son altı saniye */
export function record(dt){if(S.mode==='range')return;recT-=dt;if(recT<=0){recT=Math.max(recT+1/30,0);F.push({T:S.time,E:S.ents.map(e=>[e.x,e.y,e.z,e.yaw,e.pitch,e.crouch,e.prone||0,e.ln,held(e),e.vx,e.vz,e.alive?1:0,e.air?1:0,e.veh,e.spr?1:0,e.down?1:0])});while(F.length>190)F.shift();while(SH.length&&SH[0].T<S.time-7)SH.shift()}}
export function recEv(d){if(d.t==='shot')SH.push({T:S.time,d});else if(d.t==='kill'&&d.b>=0&&d.b!==d.v)last={T:S.time,k:d.b,v:d.v,w:d.k,i:d.i,h:d.h};else if(d.t==='round'){F=[];SH=[];last=null}}
export const lastKill=()=>last;
/* q: {T,k,v,i,h}; son: bitince çağrılır */
export function startRep(q,n,son){stopRep();if(!F.length||!q||F[0].T>q.T-1||!F[F.length-1].E[q.k])return false;let fr=F.filter(f=>f.T>q.T-n-.3&&f.T<q.T+1.1);let c=0;fr.forEach((f,i)=>{if(f.T<q.T-.05&&!(f.E[q.k]?.[11]&&f.E[q.v]?.[11]))c=i+1});fr=fr.slice(c);if(fr.length<12||fr[0].T>q.T-.5)return false;const kp=fr[0].E[q.k];const near=S.ents.map((e,i)=>[i,Math.min(...[q.k,q.v].map(j=>Math.hypot(fr[0].E[i][0]-fr[0].E[j][0],fr[0].E[i][2]-fr[0].E[j][2])))]).filter(([i,d])=>i===q.k||i===q.v||d<45&&fr[0].E[i][11]).sort((a,b)=>(a[0]===q.k||a[0]===q.v?-1:a[1])-(b[0]===q.k||b[0]===q.v?-1:b[1])).slice(0,8);
 const gh=near.map(([i])=>{const e=S.ents[i],s=new Soldier(e.lk||e.team,V.lo,V.snow,e.out);s.id=i;s.g.visible=true;G.scene.add(s.g);return s});RP={q,t:Math.max(fr[0].T,q.T-n),end:q.T+1,fr,sh:SH.filter(s=>s.T>q.T-n&&s.T<q.T+.6),gh,son,y:kp[3],p:kp[4],dead:0};return true}
export function stopRep(ok){if(!RP)return;const r=RP;RP=null;for(const s of r.gh)s.dispose();S.ents.forEach((e,i)=>{const s=V.sol[i];if(s)s.g.visible=e.alive||!!s.rag});if(ok)r.son?.()}
function at(t){const L=RP.fr;let i=0;while(i<L.length-2&&L[i+1].T<t)i++;const a=L[i],b=L[i+1]||a,u=b===a?0:cl((t-a.T)/(b.T-a.T),0,1);return j=>{const p=a.E[j],q=b.E[j]||p;return[...[0,1,2].map(k=>Math.abs(q[k]-p[k])>6?q[k]:mix(p[k],q[k],u)),p[3]+angd(q[3],p[3])*u,mix(p[4],q[4],u),...q.slice(5)]}}
/* tekrar kamerası: katilin omzu arkasında, leş anında yavaşlar */
export function repCam(dt){const r=RP;if(!r)return false;for(const s of V.sol)if(s)s.g.visible=false;const slow=r.t>r.q.T-.35&&r.t<r.q.T+.45?.38:1,t0=r.t;r.t+=dt*slow;const g=at(r.t);
 for(const s of r.gh){const a=g(s.id);if(s.id===r.q.v&&r.t>=r.q.T){if(!r.dead){r.dead=1;s.die(...(r.q.i?[r.q.i[0],.3,r.q.i[1]]:[0,.3,0]),r.q.h);play('body',.5,[a[0],a[1],a[2]],{far:40,at:.4})}s.pose(null,dt*slow);continue}if(!a[11]&&!s.rag){s.g.visible=false;continue}s.g.position.set(a[0],a[1],a[2]);s.g.rotation.y=a[3];const c=Math.cos(a[3]),q=Math.sin(a[3]),e=S.ents[s.id];s.weapon(mk(e,a[8]),e.skin||'fabrika');s.gun.visible=!(e.npc||e.lk==='Z');s.pose({vx:a[13]?0:a[9]*c-a[10]*q,vz:a[13]?0:-a[9]*q-a[10]*c,crouch:a[5],pitch:a[4],lean:a[7],air:a[12],reload:-1,swing:-1,prone:a[15]?1:a[6],spr:a[14]},dt*slow)}
 for(const s of r.sh)if(s.T>t0&&s.T<=r.t){const q=r.gh.find(x=>x.id===s.d.e);if(q)ghostShot(s.d,q)}
 const k=g(r.q.k),v=g(r.q.v),f=1-Math.exp(-dt*12);r.y+=angd(k[3],r.y)*f;r.p+=(k[4]-r.p)*f;const d=dirOf(r.y,r.p),c=G.cam,ey=k[1]+1.62-k[5]*.45-k[6]*1.1,sx=Math.cos(r.y)*.5,sz=-Math.sin(r.y)*.5,l=Math.min(1.7,Math.max(.2,cast(k[0]+sx,ey+.12,k[2]+sz,-d[0],-d[1],-d[2],2).t-.25));c.position.set(k[0]+sx-d[0]*l,ey+.12-d[1]*l,k[2]+sz-d[2]*l);c.rotation.set(r.p,r.y,0);const w=W[k[8]],dist=Math.hypot(v[0]-k[0],v[2]-k[2]),fv=dist>30?Math.max(18,C.fov-dist*.8):C.fov;if(Math.abs(c.fov-fv)>.1){c.fov+=(fv-c.fov)*Math.min(1,dt*5);c.updateProjectionMatrix()}c.updateMatrixWorld();if(r.t>=r.end)stopRep(1);return true}
/* ---------- kazananlar sahnesi ---------- */
function spot(){const c=[];if(MAP.big){const e=S.ents.find(e=>e.alive&&!e.veh)||S.me;for(let k=0;k<30;k++)c.push([e.x+(R()-.5)*k*2,e.z+(R()-.5)*k*2])}else for(const q of[...MAP.hold.M,...MAP.hold.A,...MAP.hold.B,...MAP.sp.CT,...MAP.sp.T])c.push([(q[0]+.5)*CS,(q[1]+.5)*CS]);let b=null;for(const[x,z]of c){const y=floorAt(x,z,MAP.big?99:2);if(blocked(x,z,y+.05))continue;for(let i=0;i<16;i++){const a=i/16*6.283,d=dirOf(a,0),t=Math.min(9,cast(x,y+1.2,z,...d,9).t);let ok=0;for(const o of[-1.7,0,1.7]){const X=x+d[0]*3.6-d[2]*o,Z=z+d[2]*3.6+d[0]*o;if(!blocked(X,Z,y+.05,.3)&&Math.abs(floorAt(X,Z,y+1)-y)<.35)ok++}const s=t+ok*5+(roofAt(x,z)?0:4)-Math.cos(a-Math.atan2(-G.sunDir.x,-G.sunDir.z))*2;if(!b||s>b.s)b={s,x,y,z,a,d}}}return b}
export function startWin(L){stopWin();stopRep();const b=spot();if(!b||!L.length)return false;const P=L.slice(0,4),gh=P.map((e,i)=>{const o=(i-(P.length-1)/2)*1.35,s=new Soldier(e.lk||e.team,V.lo,V.snow,e.out),x=b.x+b.d[0]*(3.6+Math.abs(o)*.25)-b.d[2]*o,z=b.z+b.d[2]*(3.6+Math.abs(o)*.25)+b.d[0]*o;s.g.position.set(x,floorAt(x,z,b.y+1),z);s.g.rotation.y=b.a+Math.PI;s.weapon(e.w[1]||e.w[2]||e.mel,e.skin||'fabrika');s.gun.visible=false;s.e=e;s.dk=e.dns&&DANS[e.dns]?e.dns:DK[(e.id*3+1)%DK.length];G.scene.add(s.g);return s});WN={b,gh,t:0};return true}
export function stopWin(){if(!WN)return;for(const s of WN.gh)s.dispose();WN=null;S.ents.forEach((e,i)=>{const s=V.sol[i];if(s)s.g.visible=e.alive||!!s.rag})}
export const winners=()=>WN?WN.gh.map(s=>({n:s.e.name,me:s.e===S.me,x:s.g.position.x,y:s.g.position.y+2.12,z:s.g.position.z})):[];
export function winCam(dt){if(!WN)return false;for(const s of V.sol)if(s)s.g.visible=false;WN.t+=dt;const{b,gh,t}=WN,c=G.cam;for(const s of gh){const d=DANS[s.dk].f(t);s.g.rotation.y=b.a+Math.PI+d.ry;s.pose({vx:0,vz:0,crouch:0,pitch:0,lean:0,reload:-1,swing:-1,dans:d},dt)}const o=Math.sin(t*.35)*.7;c.position.set(b.x-b.d[2]*o,b.y+1.35+Math.max(0,1-t)*.5,b.z+b.d[0]*o);const m=[b.x+b.d[0]*3.8,b.z+b.d[2]*3.8];c.rotation.set(-.06,Math.atan2(-(m[0]-c.position.x),-(m[1]-c.position.z)),0);if(Math.abs(c.fov-58)>.1){c.fov=58;c.updateProjectionMatrix()}c.updateMatrixWorld();return true}
/* ---------- maç başı: yukarıdan oyuncunun gözüne iner ---------- */
export const startIntro=()=>{IN=roofAt(S.me.x,S.me.z)||MAP.big||!S.me.alive?0:2.6};export const introOn=()=>IN>0;
export function introCam(dt){if(IN<=0)return false;IN-=dt;if(S.phase!=='freeze'||IN<=0){IN=0;return false}const c=G.cam,u=1-IN/2.6,k=u*u*u*(u*(u*6-15)+10),e=S.me,d=dirOf(e.yaw,0),h=22*(1-k)*(1-k*.3);c.position.set(e.x-d[0]*16*(1-k),eye(e)+h,e.z-d[2]*16*(1-k));c.rotation.set(mix(-.95,e.pitch,k),e.yaw,0);if(Math.abs(c.fov-C.fov)>.1){c.fov=C.fov;c.updateProjectionMatrix()}c.updateMatrixWorld();return true}
