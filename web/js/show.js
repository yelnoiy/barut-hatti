// Oyun durumunu sahneye çevirir: askerler, silahlar, mermi izleri, patlamalar, kan, kovanlar, sesler.
import {G,T,gunMat,flashAt} from './gfx.js';
import {Soldier,View} from './human.js';
import {gunGeo,gunWhole,gunTx} from './guns.js';
import {HK,S,W,cur,eye,leanOff,angd,isM,wp,mk as gk,dirOf} from './game.js';
import {floorAt,ground,hW,cast,MAP,MID,N,S as CS,K} from './world.js';
import {play,shotSnd,listener,ring} from './audio.js';
import {C} from './store.js';
import {DANS} from './cos.js';
import {modeShow,clearModes,isProp} from './mshow.js';
export const V={view:null,sol:[],shake:0,cam:null,snow:false};
const fl_=(x,z,y)=>MAP.big?floorAt(x,z,y):hW(x,z);
const R=Math.random,v3=()=>new T.Vector3(),tA=v3(),tB=v3(),far=(x,y,z)=>Math.hypot(x-G.cam.position.x,y-G.cam.position.y,z-G.cam.position.z);
export const held=e=>S.role===2&&e!==S.me?e.held||cur(e):cur(e);
const occ=p=>{const c=G.cam.position,dx=p[0]-c.x,dy=p[1]-c.y,dz=p[2]-c.z,l=Math.hypot(dx,dy,dz);return l>1.5&&!cast(c.x,c.y,c.z,dx/l,dy/l,dz/l,l-.6).none};
/* ---------- havuzlar ---------- */
let lasM=null,trM,trG,trs=[],cas,cl=[],ci=0,nadeM=new Map(),itemM=new Map(),bombM=null,bombL=null,beepT=0;const O3=new T.Object3D();
export function initShow(){V.view=new View();trM=new T.MeshBasicMaterial({color:new T.Color(5,3.4,1.6),transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false,toneMapped:true});trG=new T.CylinderGeometry(.011,.004,1,5,1).rotateX(Math.PI/2);
 for(let i=0;i<26;i++){const m=new T.Mesh(trG,trM);m.visible=false;m.frustumCulled=false;G.scene.add(m);trs.push({m,t:0})}
 cas=new T.InstancedMesh(new T.CylinderGeometry(.0055,.006,.034,7).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:'#d9a441',metalness:.95,roughness:.3}),48);cas.frustumCulled=false;cas.castShadow=false;const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<48;i++){cas.setMatrixAt(i,z);cl.push({t:0})}G.scene.add(cas);
 bombL=V.bombL=new T.PointLight(0xff2010,0,5,1.8);G.scene.add(bombL)}
function tracer(a,b,sp=230){const q=trs.reduce((x,y)=>x.t<y.t?x:y);q.a=a.clone();q.d=b.clone().sub(a);q.L=q.d.length();if(q.L<4)return;q.d.normalize();q.s=0;q.v=sp;q.t=q.L/sp+.02;q.m.quaternion.setFromUnitVectors(tA.set(0,0,1),q.d)}
function shell(p,rx,rz,big){const c=cl[ci],i=ci;ci=(ci+1)%48;Object.assign(c,{i,t:4,x:p.x,y:p.y,z:p.z,vx:rx*(1.7+R())+(R()-.5)*.6,vy:1.7+R(),vz:rz*(1.7+R())+(R()-.5)*.6,a:R()*6,b:R()*6,w:18+R()*14,s:big?1.7:1,n:0})}
/* ---------- askerler ---------- */
export function makeSoldiers(lo){for(const s of V.sol)s?.dispose();V.lo=lo;V.snow=MID==='us';V.sol=S.ents.map(e=>mk(e));for(const m of[nadeM,itemM])for(const[k,o]of m){G.scene.remove(o);m.delete(k)}if(bombM)bombM.visible=false}
const mk=e=>{const s=new Soldier(e.lk||e.team,V.lo,V.snow,e.out);s.sw_=-1;s.stp=0;s.g.visible=false;G.scene.add(s.g);return s};
export function clearShow(){for(const s of V.sol)s?.dispose();V.sol=[];for(const m of[nadeM,itemM]){for(const o of m.values())G.scene.remove(o);m.clear()}if(bombM)bombM.visible=false;bombL.intensity=0;G.smoke.L.length=G.fire.L.length=0;clearModes();G.decals.clear();for(const t of trs){t.t=0;t.m.visible=false}V.shake=0}
function spawn(d){const e=S.ents[d.e];let s=V.sol[d.e];if(!s)return;if(s.team!==(e.lk||e.team)||s.out!==(e.out||'')){s.dispose();s=V.sol[d.e]=mk(e)}s.up();s.g.visible=true;s.sw_=-1;s.g.position.set(e.x,e.y,e.z)}
const mesh=(k,skin='fabrika')=>{const m=new T.Mesh(gunWhole(k),gunMat(skin,0,gunTx(k)));m.castShadow=G.q>0;return m};
const FWD={x:0,z:-1,c:.3},fv=new T.Vector3();
export function showStep(dt){V.fr=(V.fr||0)+1;G.cam.getWorldDirection(fv);const fl=Math.hypot(fv.x,fv.z)||1;FWD.x=fv.x/fl;FWD.z=fv.z/fl;FWD.c=Math.cos(Math.min(1.5,Math.atan(Math.tan(G.cam.fov*Math.PI/360)*G.cam.aspect)+.25));
 S.ents.forEach((e,i)=>{const s=V.sol[i];if(!s||!s.g.visible)return;if(!e.alive&&s.rag){s.pose(null,dt);return}if(!e.alive)return;const me=e===V.hide,k=held(e);
  if(S.role===2&&e!==S.me){if(e.rl>0)e.rl-=dt;const h=V.rs?.[i];}
  s.g.position.set(e.x,e.y,e.z);s.g.rotation.y=e.yaw;if(e.veh>0)HK().sit?.(e,s.g);const ds_=N>60?Math.hypot(e.x-G.cam.position.x,e.z-G.cam.position.z):0;if(ds_&&!me&&HK().hide?.(e,ds_)){s.mesh.visible=s.gun.visible=false;return}const hid=me||isProp(e);s.mesh.visible=!hid;const dn=e.em&&DANS[e.em.k]?DANS[e.em.k].f(S.time-e.em.t):null;if(dn)s.g.rotation.y+=dn.ry;s.gun.visible=!hid&&!e.npc&&e.lk!=='Z'&&!dn;const c=Math.cos(e.yaw),q=Math.sin(e.yaw);s.wvx=e.vx;s.wvz=e.vz;
  if(s.sw_>=0){s.sw_+=dt/.5;if(s.sw_>=1)s.sw_=-1}s.weapon(gk(e,k),e.skin||'fabrika');const w=W[k];
  const cx=e.x-G.cam.position.x,cz=e.z-G.cam.position.z,ds=Math.hypot(cx,cz);s.lod(ds);s.skip=!me&&(V.lo||N>60)&&ds>3&&cx*FWD.x+cz*FWD.z<ds*FWD.c||ds>60&&(V.fr+i)%3>0;if((!me||S.role)&&!s.skip)s.pose({vx:e.veh?0:e.vx*c-e.vz*q,vz:e.veh?0:-e.vx*q-e.vz*c,crouch:e.veh>0?1:e.crouch,pitch:e.pitch,lean:e.ln,air:e.air,reload:e.rl>0&&w&&w.mag?(w.shl?.4:1-e.rl/(e.rlT||w.rl)):-1,swing:s.sw_,act:e.pl>0||e.def>0||e.rev>0?1:0,prone:e.down?1:e.prone,sld:e.sld>0,spr:e.spr,sho:e.sho,ofh:e.ofh,down:e.down,dans:dn},dt);
  // adım sesi
  if(e.spd>2.9&&!e.air&&e.crouch<.4&&!(e.prone>.3)&&!e.veh){s.stp+=e.spd*dt;if(s.stp>2.05){s.stp=0;const p=[e.x,e.y+.1,e.z];play({snow:'stepS',grass:'stepG',wood:'stepW',metal:'stepM'}[ground(e.x,e.z)]||'step',me?(e.spr?.24:.16):e.spr?.8:.62,me?null:p,{far:e.spr?34:26,ref:2.2,r:.9+R()*.2,occ:!me&&far(...p)<26&&occ(p)})}}});
 for(const q of trs){if(q.t<=0){q.m.visible=false;continue}q.t-=dt;q.s+=q.v*dt;const l=Math.min(7,q.L*.6),h=Math.min(q.L,q.s+l*.5),b=Math.max(0,h-l);if(h-b<.05||b>=q.L-.1){q.t=0;q.m.visible=false;continue}q.m.visible=true;q.m.scale.set(1,1,h-b);q.m.position.copy(q.a).addScaledVector(q.d,(h+b)/2)}
 let ch=false;for(const c of cl){if(c.t<=0||c.i===undefined)continue;ch=true;c.t-=dt;if(!c.r){c.vy-=9.8*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.a+=c.w*dt;const f=hW(c.x,c.z)+.008;if(c.y<f&&f-c.y<1){c.y=f;c.vy*=-.35;c.vx*=.5;c.vz*=.5;c.w*=.5;if(!c.n++){if(far(c.x,c.y,c.z)<7)play('brass',.1,[c.x,c.y,c.z],{j:.3})}if(c.n>3){c.r=1;c.a=0}}}O3.position.set(c.x,c.y,c.z);O3.rotation.set(c.r?0:c.a,c.b,0);O3.scale.setScalar(c.t<=0?0:c.s);O3.updateMatrix();cas.setMatrixAt(c.i,O3.matrix);if(c.t<=0)c.r=0}if(ch)cas.instanceMatrix.needsUpdate=true;
 sync(nadeM,S.nades,n=>mesh(n.k),(m,n)=>{m.position.set(n.x,n.y,n.z);m.rotation.x+=dt*(Math.abs(n.vx)+Math.abs(n.vz))*.9;m.rotation.z+=dt*4*Math.min(1,Math.abs(n.vx));const fly=n.k==='ok'||n.k==='roket'||n.k==='gl40'||n.k==='fbicak';if(fly){m.lookAt(n.x-n.vx,n.y-n.vy,n.z-n.vz);if(n.k==='fbicak')m.rotateX(n.st?-1.57:-n.t*22);if(n.k==='roket'&&!n.st)for(let i=0;i<2;i++){G.smoke.add({x:n.x-n.vx*dt*i*.5,y:n.y,z:n.z-n.vz*dt*i*.5,vx:(R()-.5)*.6,vy:.2,vz:(R()-.5)*.6,t:.9+R()*.6,s0:.12,s1:.6+R()*.3,a:.5,c:[.72,.7,.68],d:2,f:i,r:R()*6});G.fire.add({x:n.x,y:n.y,z:n.z,vx:0,vy:0,vz:0,t:.08,s0:.3,s1:.1,a:1,c:[5,2.6,.8],f:3})}}else if(n.st)m.rotation.set(0,n.id,0);if(n.k==='mayin')m.position.y-=.04;if(n.k==='molotof'&&R()<dt*40)G.fire.add({x:n.x,y:n.y+.05,z:n.z,vx:0,vy:.6,vz:0,t:.25,s0:.12,s1:.04,a:.9,c:[4,1.8,.4],f:R()*3|0});if((n.k==='c4'||n.k==='yapiskan'||n.k==='mayin')&&n.st&&(n.bp=(n.bp||0)-dt)<=0){n.bp=n.k==='yapiskan'?.18:1.1;play('beep',n.k==='mayin'?.1:.3,[n.x,n.y,n.z],{far:n.k==='mayin'?7:22,j:0})}});
 for(const f of S.fires){f.e=(f.e||0)+dt*(G.q>1?60:G.q?38:20);while(f.e>1){f.e--;const a=R()*6.28,r=Math.sqrt(R())*2.5*Math.min(1,.3+f.t*2),x=f.x+Math.cos(a)*r,z=f.z+Math.sin(a)*r,y=fl_(x,z,f.y+.5);if(y>f.y+.6)continue;const o=Math.min(1,(7-f.t)/1.2);G.fire.add({x,y:y+.08,z,vx:(R()-.5)*.4,vy:1.1+R()*1.5,vz:(R()-.5)*.4,t:.4+R()*.4,s0:.38*o,s1:.12,a:.75,c:[3.2,1.2+R()*.6,.25],d:1,f:R()*3|0,r:R()*6,w:R()*2-1});if(R()<.16)G.smoke.add({x,y:y+.9,z,vx:0,vy:1.3,vz:0,t:1.4+R(),s0:.25,s1:1+R()*.6,a:.28,c:[.09,.085,.08],d:.6,f:R()*3|0,r:R()*6})}if((f.s=(f.s||0)-dt)<=0){f.s=.9;play('alev',.45,[f.x,f.y+.3,f.z],{far:26})}if((f.l=(f.l||0)-dt)<=0){f.l=.12;flashAt(f.x,f.y+1,f.z,26+R()*14,11)}}
 for(const e of S.ents)if(e.alive&&e.brn>0&&R()<dt*30)G.fire.add({x:e.x+(R()-.5)*.4,y:e.y+.4+R()*1.1,z:e.z+(R()-.5)*.4,vx:0,vy:1.4,vz:0,t:.35,s0:.25,s1:.06,a:.7,c:[3.4,1.3,.3],f:R()*3|0,r:R()*6});
 {const e=S.me,on=e?.alive&&(e.at?.[cur(e)]&8)&&e.rl<=0&&!e.spr&&V.hide;if(!lasM&&on){lasM=new T.Mesh(new T.SphereGeometry(.012,8,6),new T.MeshBasicMaterial({color:new T.Color(9,.5,.35)}));G.scene.add(lasM)}if(lasM){lasM.visible=!!on;if(on){const c=G.cam.position,d=G.cam.getWorldDirection(tA),h=cast(c.x,c.y,c.z,d.x,d.y,d.z,80);lasM.visible=!h.none;lasM.position.set(c.x+d.x*(h.t-.02),c.y+d.y*(h.t-.02),c.z+d.z*(h.t-.02));lasM.scale.setScalar(.6+h.t*.09)}}}
 sync(itemM,S.items,n=>{const m=mesh(n.k);m.position.set(n.x,n.y+.03,n.z);m.rotation.set(0,n.r||0,Math.PI/2,'YXZ');return m},()=>{});
 const b=S.plant||(S.bomb&&S.bomb.by<0?S.bomb:null);if(b){if(!bombM){bombM=mesh('bomb');G.scene.add(bombM)}bombM.visible=true;bombM.position.set(b.x,b.y+.07,b.z);bombM.rotation.set(0,b.x,0)}else if(bombM)bombM.visible=false;
 bombL.intensity*=Math.exp(-dt*9);if(S.plant&&S.phase==='live'){beepT-=dt;if(beepT<=0){beepT=Math.max(.11,Math.min(1,S.tm/40)*.95+.05);play('beep',.5,[b.x,b.y+.2,b.z],{far:70,ref:6,j:0});bombL.position.set(b.x,b.y+.35,b.z);bombL.intensity=7}}
 modeShow(dt);V.shake*=Math.exp(-dt*5)}
function sync(M,L,mk,up){if(!L.length&&!M.size)return;for(const[k,o]of M)if(!L.some(n=>n.id===k)){G.scene.remove(o);M.delete(k)}for(const n of L){let m=M.get(n.id);if(!m){m=mk(n);M.set(n.id,m);G.scene.add(m)}up(m,n)}}
/* ---------- efektler ---------- */
const DUST={toz:[.78,.66,.48],kervan:[.66,.5,.4],carsi:[.68,.6,.5],liman:[.52,.52,.52],us:[.86,.9,.95],poligon:[.55,.55,.55]};
const metal=c=>c>=0&&(MAP.cont||[]).some(([x,z,w,d])=>{const X=c%N,Z=c/N|0;return X>=x&&X<x+w&&Z>=z&&Z<z+d}),wood=c=>c>=0&&K[c]===2;
function impact(p,q,w){const[x,y,z,h,nx,ny,nz,c]=p,D=DUST[MID]||DUST[MAP.like];
 if(h===1){for(let i=0;i<5;i++)G.smoke.add({x,y,z,vx:(R()-.5)*1.6,vy:R()*1.1,vz:(R()-.5)*1.6,t:.35+R()*.2,s0:.04,s1:.2+R()*.12,a:.75,c:[.28,.015,.012],g:3,d:2,f:i%3,r:R()*6});play('flesh',.5,[x,y,z],{far:32});
  const d=tA.set(x-q.x,y-q.y,z-q.z).normalize(),t=cast(x,y,z,d.x,d.y,d.z,2.6);if(!t.none)G.decals.add(x+d.x*t.t,y+d.y*t.t,z+d.z*t.t,t.nx,t.ny,t.nz,.35+R()*.5,1);else{const f=fl_(x+d.x*.7,z+d.z*.7,y);if(f<y)G.decals.add(x+d.x*.7,f,z+d.z*.7,0,1,0,.3+R()*.45,1)}return}
 if(h===2)return;const m=metal(c),wd=wood(c),col=m?[.6,.58,.55]:wd?[.5,.36,.22]:D;if(!w.melee)G.decals.add(x,y,z,nx,ny,nz,.11+R()*.05,0);
 const n=w.pel?2:G.q>0?5:3;for(let i=0;i<n;i++)G.smoke.add({x:x+nx*.04,y:y+ny*.04,z:z+nz*.04,vx:nx*(1+R()*2)+(R()-.5)*1.1,vy:ny*2+.5+R()*.8,vz:nz*(1+R()*2)+(R()-.5)*1.1,t:.45+R()*.5,s0:.05,s1:.28+R()*.3,a:m?.18:.42,c:col,d:3.5,f:i%3,r:R()*6,w:R()-.5});
 if(!m)for(let i=0;i<(w.pel?1:4);i++)G.smoke.add({x,y,z,vx:nx*2.4+(R()-.5)*2.4,vy:1+R()*2.2,vz:nz*2.4+(R()-.5)*2.4,t:.5+R()*.3,s0:.013,s1:.013,a:1,hold:.1,c:col.map(v=>v*.5),g:9.8,f:3,fl:hW(x+nx*.1,z+nz*.1)});
 if(m||!wd&&R()<.4){for(let i=0;i<(m?6:2);i++)G.fire.add({x,y,z,vx:nx*4+(R()-.5)*5,vy:ny*4+R()*3,vz:nz*4+(R()-.5)*5,t:.12+R()*.2,s0:.02,s1:.008,a:1,c:[4,2.6,1],g:9,f:3})}
 if(R()<(w.pel?.25:1))play(m?'impM':'imp',.4,[x,y,z],{far:34,j:.25})}
export function explode(x,y,z,big){const s=big===.5?1.5:big?2.6:1,D=DUST[MID]||DUST[MAP.like];flashAt(x,y+.8,z,big?400:130,big?60:26);for(let i=0;i<(big?26:12);i++)G.fire.add({x:x+(R()-.5)*s,y:y+.3+R()*s*.6,z:z+(R()-.5)*s,vx:(R()-.5)*9*s,vy:R()*6*s,vz:(R()-.5)*9*s,t:.22+R()*.3*s,s0:.4*s,s1:1.7*s,a:.9,c:[3.4,1.5+R()*.5,.45],d:5,f:i%3,r:R()*6,w:R()*2-1});
 for(let i=0;i<(big?48:20);i++){const a=R()*6.28,q=R()*4*s;G.smoke.add({x:x+(R()-.5)*s,y:y+.3+R()*s,z:z+(R()-.5)*s,vx:Math.cos(a)*q,vy:1+R()*3.2*s,vz:Math.sin(a)*q,t:1.6+R()*2.2*s,s0:.5*s,s1:(1.6+R()*1.3)*s,a:.6,c:i%3?[.12,.11,.1]:D.map(v=>v*.7),d:2.2,f:i%3,r:R()*6,w:R()-.5})}
 for(let i=0;i<22;i++)G.smoke.add({x,y:y+.2,z,vx:(R()-.5)*13,vy:3+R()*7,vz:(R()-.5)*13,t:.8+R()*.8,s0:.035,s1:.035,a:1,hold:.2,c:[.1,.09,.08],g:11,f:3,fl:y});
 G.decals.add(x,fl_(x,z,y+.4),z,0,1,0,big?7:2.6,0);const d=far(x,y,z);V.shake=Math.max(V.shake,(big?1.6:.9)*Math.max(0,1-d/(big?70:22)));play('boom',big?1.5:1.1,d<2?null:[x,y,z],{far:200,ref:big?16:9,rev:.5,occ:d<200&&occ([x,y+.4,z])})}
function cloud(x,y,z){const n=G.q>1?64:G.q?34:20;for(let i=0;i<n;i++){const a=R()*6.28,r=Math.sqrt(R())*2.7,h=R()*2.4*(1-r/4.5),t=14+R()*2.6,b=.66+R()*.16;G.smoke.add({x:x+Math.cos(a)*r*.12,y:y+.15,z:z+Math.sin(a)*r*.12,vx:Math.cos(a)*r*2.1,vy:h*2.1,vz:Math.sin(a)*r*2.1,d:2.2,t,s0:.35,s1:n>40?1.7:n>30?2.1:2.6,a:n>40?.62:n>30?.8:.92,in:.02,hold:3,c:[b,b,b*1.01],f:i%3,r:R()*6,w:(R()-.5)*3})}}
export function drop(i){return V.sol[i]}
/* olaylar */
export function showEvent(d){const e=S.ents[d.e];switch(d.t){
 case'spawn':spawn(d);break;
 case'clear':G.decals.clear();G.smoke.L.length=0;G.fire.L.length=0;beepT=0;break;
 case'shot':{const w=wp(e,d.k);if(!w||!e)return;const own=e===V.hide,s=V.sol[d.e],P=tB;if(!w.mag){shotSnd(d.k,w,own?null:[e.x,eye(e),e.z]);if(s)s.sw_=0;const p=d.p[0];if(p&&p[3]===1||p&&p[3]===0&&Math.hypot(p[0]-e.x,p[1]-eye(e),p[2]-e.z)<w.range){if(p[3]===1)play('stab',.7,[p[0],p[1],p[2]]);impact(p,{x:e.x,y:eye(e),z:e.z},w)}return}
  if(own&&V.view.muzzle(P)){}else if(s&&s.g.visible){s.g.updateMatrixWorld(true);s.muzzle(P);s.rc=Math.min(1.2,(s.rc||0)+.55*(w.pw||1))}else P.set(e.x,eye(e),e.z);
  const pos=[P.x,P.y,P.z],o=!own&&far(...pos)<140&&occ(pos);if(w.flame){if((e.flS||0)<S.time){e.flS=S.time+.22;play('alev',own?.5:.8,own?null:pos,{far:50})}const D=dirOf(e.yaw,e.pitch);for(let i=0;i<(G.q>0?4:2);i++){const v=9+R()*5;G.fire.add({x:P.x+D[0]*.2,y:P.y+D[1]*.2,z:P.z+D[2]*.2,vx:D[0]*v+(R()-.5)*1.6,vy:D[1]*v+(R()-.5)*1.4+.6,vz:D[2]*v+(R()-.5)*1.6,t:.5+R()*.35,s0:.08,s1:.9+R()*.6,a:.8,c:[3.6,1.3+R()*.7,.3],d:1.6,f:i%3,r:R()*6,w:R()*3-1.5})}flashAt(P.x+D[0]*2,P.y+D[1]*2,P.z+D[2]*2,14,9);break}
  shotSnd(d.k,w,own?null:pos,o);const m=P.clone();if(d.k==='rpg'){const D=dirOf(e.yaw,e.pitch);for(let i=0;i<12;i++)G.smoke.add({x:m.x-D[0]*1.3,y:m.y-D[1]*1.3,z:m.z-D[2]*1.3,vx:-D[0]*(3+R()*6)+(R()-.5)*2,vy:-D[1]*4+R(),vz:-D[2]*(3+R()*6)+(R()-.5)*2,t:.9+R()*.8,s0:.15,s1:.9+R()*.5,a:.5,c:[.7,.69,.67],d:3,f:i%3,r:R()*6,w:R()-.5})}
  if(!w.sil){flashAt(m.x,m.y,m.z,own?16:24,own?9:12);if(!own&&!o){const b=.13+.08*(w.pw||1);for(let i=0;i<2;i++)G.fire.add({x:m.x,y:m.y,z:m.z,vx:0,vy:0,vz:0,t:.05,s0:b,s1:b*1.7,a:1,c:[4,2.5,1],f:3,r:R()*6})}}
  const dr=d.p[0]?tA.set(d.p[0][0]-m.x,d.p[0][1]-m.y,d.p[0][2]-m.z).normalize().clone():v3();if(G.q>0||own)for(let i=0;i<2;i++)G.smoke.add({x:m.x+dr.x*.1,y:m.y+dr.y*.1,z:m.z+dr.z*.1,vx:dr.x*(1.4+i),vy:.3+R()*.3,vz:dr.z*(1.4+i),t:.5+R()*.4,s0:.03,s1:.22+R()*.14,a:w.sil?.08:.14,c:[.72,.71,.69],d:4,f:i,r:R()*6});
  d.p.forEach((p,i)=>{if(!w.pel||i%3===0)if(!w.sil||R()<.3)tracer(m,tA.set(p[0],p[1],p[2]));if(far(p[0],p[1],p[2])<90)impact(p,m,w)});
  if(!w.bolt&&!w.pump&&!w.proj&&!w.brk&&d.k!=='magnum'&&far(...pos)<14){const c=Math.cos(e.yaw),q=Math.sin(e.yaw);shell(own?tA.set(e.x+c*.17-q*.42,eye(e)-.1,e.z-q*.17-c*.42):tA.set(e.x+c*.12-q*.3,eye(e)-.12,e.z-q*.12-c*.3),c,-q,w.pel||w.cat===4)}break}
 case'hurt':{const s=V.sol[d.v];if(s){s.fl=Math.min(1.4,.7+d.d/90);const v=S.ents[d.v],b=S.ents[d.b];s.fs=b&&b!==v?Math.sin(angd(Math.atan2(-(b.x-v.x),-(b.z-v.z)),v.yaw))||.2:R()<.5?1:-1}break}
 case'kill':{const v=S.ents[d.v],s=V.sol[d.v];if(s&&v){s.mesh.visible=s.gun.visible=true;s.g.position.set(v.x,v.y,v.z);s.g.rotation.y=v.yaw;s.weapon(gk(v,held(v)),v.skin||'fabrika');s.wvx=v.vx;s.wvz=v.vz;if(s.J[0].lengthSq()<.1)s.pose({vx:0,vz:0,crouch:v.crouch,pitch:0,lean:0},.016);s.die(d.i[0],.3,d.i[1],d.h);play('body',.5,[v.x,v.y+.2,v.z],{at:.55,far:30});setTimeout(()=>{if(s.rag&&S.ents[d.v]===v)G.decals.add(s.O.x+s.rag.P[1].x,fl_(s.O.x+s.rag.P[1].x,s.O.z+s.rag.P[1].z,s.O.y+.5),s.O.z+s.rag.P[1].z,0,1,0,1.1+R()*.5,1)},1300)}break}
 case'rl':if(e){if(e!==S.me)play('mout',.3,[e.x,e.y+1.2,e.z],{far:18});setTimeout(()=>{if(e.alive&&e.rl>0&&e!==S.me)play('min',.3,[e.x,e.y+1.2,e.z],{far:18})},d.d*640)}break;
 case'decoy':shotSnd('ak',W.ak,d.p,0);break;case'pop':{const[x,y,z]=d.p;if(d.k==='ok'||d.k==='fbicak'||d.k==='sahte')break;if(d.k==='molotof'){play('cam',.8,[x,y,z],{far:45});play('alev',1,[x,y,z],{far:50});break}if(/^(he|roket|gl40|yapiskan|c4|mayin)$/.test(d.k))explode(x,y,z,d.k==='c4'?.5:0);else if(d.k==='flash'){flashAt(x,y+.3,z,260,34);G.fire.add({x,y:y+.2,z,vx:0,vy:0,vz:0,t:.12,s0:.7,s1:1.8,a:1,c:[7,7,7.5],f:3});play('flash',.95,[x,y,z],{far:120,ref:8,rev:.4})}else{cloud(x,y,z);play('smoke',.6,[x,y,z],{far:40,ref:4})}break}
 case'nade':play('swing',.2,[d.n.x,d.n.y,d.n.z],{far:20});break;
 case'boom':explode(...d.p,1);break;case'land':if(e)play({snow:'stepS',grass:'stepG',wood:'stepW',metal:'stepM'}[ground(e.x,e.z)]||'step',e===V.hide?.4:.7,e===V.hide?null:[e.x,e.y,e.z],{r:.8,far:28});break;
 case'slide':if(e)play('slide',e===V.hide?.4:.6,e===V.hide?null:[e.x,e.y,e.z],{far:24});break;case'climb':if(e)play('climb',.4,e===V.hide?null:[e.x,e.y+1,e.z],{far:20});break;case'plant':beepT=0;break;case'item':play('bounce',.25,[d.i.x,d.i.y,d.i.z],{far:20,r:.6});break}}
S.bounce=n=>play('bounce',.4,[n.x,n.y,n.z],{far:30});
export function footSmoke(){}

/* tekrarda bir atış: iz, namlu ışığı ve ses */
export function ghostShot(d,s){const e=S.ents[d.e],w=wp(e,d.k);if(!w)return;if(!w.mag){s.sw_=0;return}s.g.updateMatrixWorld(true);const m=s.muzzle(v3());s.rc=Math.min(1.2,(s.rc||0)+.55*(w.pw||1));if(w.flame||w.proj)return;shotSnd(d.k,w,[m.x,m.y,m.z],0);if(!w.sil)flashAt(m.x,m.y,m.z,20,10);d.p.forEach((p,i)=>{if(!w.pel||i%3===0)tracer(m,tA.set(p[0],p[1],p[2]))})}
