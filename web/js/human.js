import * as T from 'three';
import MODELS from './models.js';
let buf;export async function loadModels(){buf=await(await fetch(new URL('../models.bin',import.meta.url))).arrayBuffer()}
const gc={};
export function modelGeo(k){if(gc[k])return gc[k];const m=MODELS.models[k],g=new T.BufferGeometry(),n=m.n;g.setAttribute('position',new T.BufferAttribute(new Float32Array(buf,m.P,n*3),3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(buf,m.N,n*4),4),3,0,true));g.setAttribute('mat',new T.BufferAttribute(new Uint8Array(buf,m.C,n*2),2));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,m.SI,n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,m.SW,n*4),4,true));g.setIndex(new T.BufferAttribute(m.w===4?new Uint32Array(buf,m.I,m.i):new Uint16Array(buf,m.I,m.i),1));return gc[k]=g}

/* ---------- iskelet: kemikler düz listede, her karede eklem konumlarından kurulur ---------- */
import {G,PAL,SNOWP,soldierMat,gunMat} from './gfx.js';
import {gunGeo,gunWhole} from './guns.js';
import {hW as hW0,floorAt,MAP} from './world.js';
import {giy} from './cos.js';
const hW=(x,z,y)=>MAP.big?floorAt(x,z,y):hW0(x,z);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),B=MODELS.bones,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sm=t=>(t=cl(t,0,1),t*t*(3-2*t));
const INV=[];for(let i=0;i<16;i++)INV.push(i<14?new T.Matrix4().makeTranslation(-B[i][0][0],-B[i][0][1],-B[i][0][2]):new T.Matrix4());
const FW=V(0,0,-1),BK=V(0,0,1),_x=V(),_y=V(),_z=V(),_m=new T.Matrix4();
const basis=(d,r,o)=>{_y.copy(d).normalize();_x.crossVectors(_y,r);if(_x.lengthSq()<1e-6)_x.crossVectors(_y,V(1,0,0));_x.normalize();_z.crossVectors(_x,_y);_m.makeBasis(_x,_y,_z);return o.setFromRotationMatrix(_m)};
const REF=[FW,FW,FW,FW,FW,FW,FW,FW,FW,FW,V(0,1,0),FW,FW,V(0,1,0)],BQ=B.map((s,i)=>basis(V(s[1][0]-s[0][0],s[1][1]-s[0][1],s[1][2]-s[0][2]),REF[i],new T.Quaternion()).invert());
const UA=.287,FA=.258,TH=.4303,SH=.4056,_q=new T.Quaternion();
/* iki kemikli ters kinematik: dirsek/diz konumunu verir */
function ik(a,b,l1,l2,pole,out){const d=_x.subVectors(b,a);let L=d.length();const m=(l1+l2)*.998;if(L>m){d.multiplyScalar(m/L);b.copy(a).add(d);L=m}if(L<.05)L=.05;d.divideScalar(L);const c=cl((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),h=l1*Math.sqrt(1-c*c),p=_y.copy(pole).addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-5)p.set(0,0,-1);p.normalize();return out.copy(a).addScaledVector(d,l1*c).addScaledVector(p,h)}
const RC=[[0,1],[1,2],[3,4],[1,3],[1,4],[0,3],[0,4],[3,5],[5,6],[4,7],[7,8],[0,9],[0,10],[9,10],[9,11],[11,12],[10,13],[13,14],[9,3],[10,4],[9,4],[10,3]],RL=[[9,12,.42],[10,14,.42],[3,6,.22],[4,8,.22],[0,2,.62],[11,13,.13],[12,14,.12],[3,11,.45],[4,13,.45],[6,0,.16],[8,0,.16]];
const WR=V(.03,-.047,.095),WL=V(-.024,-.075,.092),WK=V(.018,-.092,.088),WKL=V(-.018,-.092,.088);
/* düşük kalitede gerçek gölge yerine ayak altı lekesi */
let blG,blM;function blob(){if(!blG){const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.5,'rgba(0,0,0,.34)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,64,64);blG=new T.PlaneGeometry(1.25,1.25).rotateX(-Math.PI/2);blM=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}const m=new T.Mesh(blG,blM);m.position.y=.02;m.renderOrder=1;return m}
export class Soldier{
 constructor(team,lo,snow,out){this.team=team;this.out=out||'';const g=this.g=new T.Group();this.bones=[];for(let i=0;i<16;i++){const b=new T.Bone();g.add(b);this.bones.push(b)}
  const m=this.mesh=new T.SkinnedMesh(modelGeo((this.gt=team==='CT'?'ct':'t')+(lo?'Lo':'')),Soldier.mat(team,snow,0,out));this.lo=lo;m.castShadow=m.receiveShadow=G.q>0;if(G.q<1)g.add(this.bl=blob());m.boundingSphere=new T.Sphere(V(0,.9,0),1.7);m.bind(new T.Skeleton(this.bones,INV),new T.Matrix4());g.add(m);
  this.gun=new T.Mesh();this.gun.castShadow=G.q>0;g.add(this.gun);this.gk='';this.ph=Math.random();this.mv=0;this.vx=this.vz=0;this.J=Array.from({length:15},()=>V());this.rag=null;this.rc=0;this.fl=0;this.cr=0;this.pit=0;this.ln=0;this.hy=0;this.air=0;this.sw=0;this.pr=this.sl=this.sp_=this.dn=0;this.t=Math.random()*9;this.da=0}
 /* v: birinci şahıs elleri. Ayrı malzeme, iki sahnenin ışıkları farklı olduğu için gölgelendirici her karede değişmesin diye */
 static mat(t,s,v,o){if(t==='Z'||t==='R')o='';const k=t+(s?1:0)+(v?'v':'')+(o?'/'+o:'');return(Soldier.m||(Soldier.m={}))[k]||(Soldier.m[k]=soldierMat(giy((s?SNOWP:PAL)[t],o),v))}
 static reset(){for(const k in Soldier.m||{})Soldier.m[k].dispose();Soldier.m={}}
 lod(d){if(!this.lo)return;const f=this.xs?d>9:d>11;if(f!==this.xs){this.xs=f;this.mesh.geometry=modelGeo(this.gt+(f?'Xs':'Lo'))}}
 weapon(k,skin){if(this.gk===k+skin)return;this.gk=k+skin;this.k=k;this.gi=gunGeo(k);this.gun.geometry=gunWhole(k);this.gun.material=gunMat(skin)}
 set(i,a,b,r){const q=this.bones[i];q.position.copy(a);basis(_z.copy(b).sub(a).clone(),r,q.quaternion).multiply(BQ[i])}
 /* s: {vx,vz(yerel: sağ, ileri), crouch, pitch, lean, air, reload(0..1|-1), swing(0..1|-1), act} */
 pose(s,dt){
  if(this.rag)return this.ragStep(dt);this.t+=dt;const k=Math.min(1,dt*12);this.vx+=(s.vx-this.vx)*k;this.vz+=(s.vz-this.vz)*k;this.cr+=(s.crouch-this.cr)*Math.min(1,dt*11);this.pit+=(s.pitch-this.pit)*Math.min(1,dt*20);this.ln+=(s.lean-this.ln)*Math.min(1,dt*10);this.air+=((s.air?1:0)-this.air)*Math.min(1,dt*10);const kk=Math.min(1,dt*9);this.pr+=((s.prone||0)-this.pr)*Math.min(1,dt*14);this.sl+=((s.sld?1:0)-this.sl)*kk;this.sp_+=((s.spr?1:0)-this.sp_)*kk;this.dn+=((s.down?1:0)-this.dn)*kk;const pr=Math.max(this.pr,0),sl_=this.sl*(1-pr);this.da+=((s.dans?1:0)-this.da)*Math.min(1,dt*7);if(s.dans)this.dd=s.dans;const da=this.dd&&this.da>.01?this.da:0,D=this.dd;this.rc*=Math.exp(-dt*11);this.fl*=Math.exp(-dt*7);
  const sp=Math.hypot(this.vx,this.vz),run=cl(sp/5.4,0,1.15),w=sm(sp/.9),cr=this.cr,dx=sp>.05?this.vx/sp:0,dz=sp>.05?-this.vz/sp:-1,hz=(1+sp*.17)*(1-.12*cr);this.ph=(this.ph+dt*hz*(sp>.15?1:0))%1;const duty=mix(.6,.37,run),len=cl(sp*duty/hz,0,.98),br=Math.sin(this.t*1.7)*.004;
  // kalça ayakların hareket yönüne döner
  const mvA=Math.atan2(dx,-dz),bk=Math.abs(mvA)>1.75,hA=w*cl(bk?(mvA-Math.sign(mvA)*Math.PI):mvA,-.75,.75),bob=Math.cos(this.ph*4*Math.PI)*.028*run*w;
  const hy=(da?D.y*da:0)+mix(mix(.945-cr*.34-w*run*.045-bob+br*.5-this.air*.02,.36,sl_),.17,pr),lean=mix(mix(.05+run*w*(.13+.1*this.sp_)*(bk?-.3:1)+cr*.26,-.42,sl_),1.24,pr),sk=this.fl*(this.fs||0),hip=V(this.ln*.05+(da?D.x*da:0)+sk*.05,hy,mix(mix(cr*.06,.12,sl_),.42,pr)),J=this.J;
  const sd=.095,c=Math.cos(hA),q=Math.sin(hA);for(const[u,o]of[[1,9],[-1,10]]){const t=J[o];t.set(hip.x+u*sd*c,hy-.03,hip.z+u*sd*q);
   let p=(this.ph+(u>0?0:.5))%1,f=0,y=0,pt=0;if(p<duty){const t2=p/duty;f=mix(.5,-.5,t2)*len;pt=t2>.7?-(t2-.7)*2.2:t2<.15?(.15-t2)*2.4:0;y=t2>.7?(t2-.7)*.16:0}else{const t2=(p-duty)/(1-duty);f=mix(-.5,.5,sm(t2))*len;y=Math.sin(t2*Math.PI)**.8*(.07+.2*run)*(1+.5*(1-t2))*(t2<.98?1:0);pt=mix(-.75,.36,sm(t2*1.15))}
   y*=w;pt*=w*(bk?-.4:1);const ix=u*(.125+.03*cr)+this.ln*.02,iz=u>0?.16+cr*.14:-.13-cr*.16;let ax=mix(ix,u*.075+dx*f,w),az=mix(iz,.02+dz*f,w),ay=.095+y+(u>0&&w<.5?cr*.05*(1-w):0);if(this.air>.01){ay=mix(ay,.22+(u>0?.1:0),this.air);az=mix(az,u>0?.12:-.1,this.air);pt=mix(pt,-.5,this.air)}
   if(sl_>.01){ax=mix(ax,u*.12,sl_);ay=mix(ay,u>0?.13:.1,sl_);az=mix(az,u>0?-.72:.18,sl_);pt=mix(pt,u>0?.9:-.3,sl_)}if(pr>.01){const cw=Math.sin(this.ph*6.283+(u>0?0:3.14))*.17*w;ax=mix(ax,u*(.17+Math.max(0,cw)*.5),pr);ay=mix(ay,.09,pr);az=mix(az,hip.z+.8-Math.max(0,cw),pr);pt=mix(pt,-1.2,pr)}if(da){const q=u>0?D.a:D.b;ax=mix(ax,u*.14+q[0],da);ay=mix(ay,.095+q[1],da);az=mix(az,.02+q[2],da);pt=mix(pt,q[1]*1.2,da)}const an=J[u>0?12:14].set(ax,ay,az),kn=J[u>0?11:13],fd=V(q*.8+u*.16*(1-w*.6),0,-c);ik(t,an,TH,SH,pr>.5?V(u*.9,-.5,0):V(fd.x+u*.14*cr,.12+sl_*.8,fd.z),kn);
   const f3=V(fd.x+u*.08,0,fd.z).normalize();this.set(u>0?8:11,t,kn,_v1.copy(f3));this.set(u>0?9:12,kn,an,_v1.copy(f3));const pi=pt-(this.air*.3),toe=V(an.x+f3.x*Math.cos(pi)*.16,an.y-.062+Math.sin(pi)*.16,an.z+f3.z*Math.cos(pi)*.16);this.set(u>0?10:13,an,toe,_v1.set(-f3.x*Math.sin(pi),1,-f3.z*Math.sin(pi)))}
  // gövde
  const act=s.act||0,tw=this.gi?.pistol||this.gi?.nade?-.05:-.36,sway=Math.sin(this.ph*2*Math.PI)*.07*run*w,L2=this.ln*.34+sk*.3,up=V(Math.sin(L2),Math.cos(lean),-Math.sin(lean)).normalize(),fwH=V(q,0,-c);
  const sp1=hip.clone().addScaledVector(up,.145),e2=V(0,0,0);const up2=V(Math.sin(L2*1.5),Math.cos(lean*(1.25-.12*pr)-this.pit*.28*(1-pr)+act*.5),-Math.sin(lean*(1.25-.12*pr)-this.pit*.28*(1-pr)+act*.5)).normalize(),ch=sp1.clone().addScaledVector(up2,.175),nk=ch.clone().addScaledVector(up2,.235);
  const fT=V(Math.sin(-tw*.7+sway+hA*.3),0,-Math.cos(-tw*.7+sway+hA*.3)),fC=V(Math.sin(-tw+sway),0,-Math.cos(-tw+sway));
  this.set(0,hip,sp1,fwH);this.set(1,sp1,ch,fT);this.set(2,ch,nk,fC);J[0].copy(hip);J[1].copy(nk);
  const aim=_q.setFromEuler(_e.set(this.pit+this.fl*.25,0,-this.ln*.16,'YXZ')).clone(),hd=V(0,1-.25*pr,-.12-.5*pr).applyQuaternion(_q.setFromEuler(_e.set(this.pit*.75-act*.5,0,-this.ln*.12-(this.gi&&!this.gi.pistol&&!this.gi.melee&&!this.gi.nade?.12:0)))).normalize(),hf=V(0,0,-1).applyQuaternion(aim);
  const ht=nk.clone().addScaledVector(hd,.28);this.set(3,nk,ht,hf);J[2].copy(nk).addScaledVector(hd,.2);
  const rt=_v2.crossVectors(fC,up2).normalize().clone(),sR=nk.clone().addScaledVector(rt,.188).addScaledVector(up2,-.066),sL=nk.clone().addScaledVector(rt,-.188).addScaledVector(up2,-.066);J[3].copy(sR);J[4].copy(sL);
  // silah
  const gi=this.gi||{},E=nk.clone().addScaledVector(hd,.135).addScaledVector(hf,.07),gq=aim.clone(),gp=V();let lt=V(),rl=s.reload??-1,sw=s.swing??-1;const rc=this.rc;
  if(gi.melee){let a=V(.22,-.25,-.36),r=[-.4,.2,.15];if(sw>=0){const u=sm(sw<.35?sw/.35:1-(sw-.35)/.65),o=sw<.35;a=V(mix(.24,o?-.1:-.16,u),mix(-.27,-.16,u),mix(-.36,-.62,u));r=[-.4-u*.85,.2+u*.7,.15+u*.6]}gp.copy(a).applyQuaternion(aim).add(E);gq.multiply(_q.setFromEuler(_e.set(...r)));lt=gi.two?V(0,-.13,0).applyQuaternion(gq).add(gp):V(-.2,-.32,-.24).applyQuaternion(aim).add(E)}
  else if(gi.nade){let a=V(.2,-.24,-.34);if(sw>=0){const u=sw<.45?sm(sw/.45):1-sm((sw-.45)/.55),b=sw<.45;a=b?V(.27,mix(-.24,.12,u),mix(-.34,.14,u)):V(.12,mix(-.2,.1,u),mix(-.5,-.3,u))}gp.copy(a).applyQuaternion(aim).add(E);lt=V(-.08,-.26,-.36).applyQuaternion(aim).add(E)}
  else{const a=gi.pistol?V(.015,-.115,-.53):V(.075,-.15,-.335);a.z+=rc*.05;a.y-=w*run*.03;if(s.sho<0)a.x=-a.x;if(s.ofh){a.x+=(s.lean<0?-1:1)*.36;a.z-=.12;a.y+=.04}if(this.sp_>.02&&!act){const q=this.sp_;a.x+=.04*q;a.y-=.2*q;a.z+=.06*q;gq.multiply(_q.setFromEuler(_e.set(-.35*q,.75*q,.25*q)))}if(rl>=0){const u=sm(rl*6)*sm((1-rl)*6);gq.multiply(_q.setFromEuler(_e.set(.18*u,.1*u,.3*u)));a.y-=.05*u}if(act){a.set(.12,-.42,-.3)}gp.copy(a).applyQuaternion(aim).add(E);gq.multiply(_q.setFromEuler(_e.set(rc*.1,0,0)));
   const l=gi.lh||[200,40];lt.set(0,l[1]*.001,-l[0]*.001).applyQuaternion(gq).add(gp);
   if(rl>=0){const m=V(0,gi.mg[1]*.001-.02,-gi.mg[0]*.001).applyQuaternion(gq).add(gp),b=V(-.17,hy+.1,-.13);const t=rl;lt=t<.15?lt.lerp(m,sm(t/.15)):t<.35?m.lerp(b,sm((t-.15)/.2)):t<.45?b:t<.65?b.lerp(m,sm((t-.45)/.2)):t<.8?m:m.lerp(lt,sm((t-.8)/.2))}}
  if(act){lt=V(-.12,.42,-.42+Math.sin(this.t*7)*.03).add(V(0,hy-.6,0));}
  if(da){gp.lerp(_v1.set(...D.r),da);lt.lerp(_v1.set(...D.l),da)}this.gun.position.copy(gp);this.gun.quaternion.copy(gq);const wr=WR.clone().applyQuaternion(gq).add(gp),el=J[5],wl=WL.clone().applyQuaternion(gq).add(lt),eL=J[7];
  const w0=wr.clone();ik(sR,wr,UA,FA,V(.55,-.75,.25),el);const dR=wr.clone().sub(w0);this.set(4,sR,el,_v1.set(-.4,.5,-1));this.set(5,el,wr,_v1.set(-.4,.5,-1));J[6].copy(wr);
  const w1=wl.clone();ik(sL,wl,UA,FA,V(-.6,-.85,.1),eL);const dL=wl.clone().sub(w1);this.set(6,sL,eL,_v1.set(.4,.5,-1));this.set(7,eL,wl,_v1.set(.4,.5,-1));J[8].copy(wl);
  const hr=this.bones[14],hl=this.bones[15];hr.position.copy(gp).add(dR);hr.quaternion.copy(gq);hl.position.copy(lt).add(dL);hl.quaternion.copy(gq);
 }
 muzzle(o){const m=this.gi?.mz;if(!m)return o.set(0,1.4,-.5).applyMatrix4(this.g.matrixWorld);return o.set(0,m[1]*.001,-m[0]*.001).applyMatrix4(this.gun.matrixWorld)}
 /* ---------- ölünce beden fizikle yıkılır ---------- */
 die(ix,iy,iz,hs){if(this.rag)return;if(this.bl)this.bl.visible=false;this.g.updateMatrixWorld(true);const P=this.J.map(p=>p.clone().applyMatrix4(this.g.matrixWorld)),v=1/60;P.forEach((p,i)=>{const h=cl((p.y-this.g.position.y)/1.6,0,1);p.o=p.clone();p.o.x-=(ix*(.4+h)+(this.wvx||0)*.8)*v;p.o.z-=(iz*(.4+h)+(this.wvz||0)*.8)*v;p.o.y-=(iy+.25)*v*h;if(hs&&i===2){p.o.x-=ix*2.4*v;p.o.z-=iz*2.4*v;p.o.y-=.8*v}});
  const O=this.O=this.g.position.clone(),w=this.gun.getWorldPosition(V()).sub(O),wq=this.gun.getWorldQuaternion(new T.Quaternion());for(const p of P){p.o.sub(O);p.sub(O)}
  this.rag={P,L:RC.map(([a,b])=>P[a].distanceTo(P[b])),t:0,acc:0,gv:[ix*.6,1.2,iz*.6]};this.g.rotation.set(0,0,0);this.gun.position.copy(w);this.gun.quaternion.copy(wq);this.ragPose()}
 ragStep(dt){const r=this.rag,O=this.O,hw=(x,z)=>hW(x+O.x,z+O.z,O.y+.6)-O.y;r.t+=dt;if(r.t>5)return;r.acc=Math.min(r.acc+dt,.05);const h=1/60,P=r.P;while(r.acc>=h){r.acc-=h;
   for(const p of P){const vx=(p.x-p.o.x)*.992,vy=(p.y-p.o.y)*.996,vz=(p.z-p.o.z)*.992;p.o.copy(p);p.x+=vx;p.z+=vz;p.y+=vy-9.8*h*h}
   for(let n=0;n<7;n++){RC.forEach(([a,b],i)=>{const A=P[a],C=P[b],dx=C.x-A.x,dy=C.y-A.y,dz=C.z-A.z,d=Math.hypot(dx,dy,dz)||1e-4,k=(d-r.L[i])/d*.5;A.x+=dx*k;A.y+=dy*k;A.z+=dz*k;C.x-=dx*k;C.y-=dy*k;C.z-=dz*k});for(const[a,b,m]of RL){const A=P[a],C=P[b],dx=C.x-A.x,dy=C.y-A.y,dz=C.z-A.z,d=Math.hypot(dx,dy,dz)||1e-4;if(d<m){const k=(d-m)/d*.35;A.x+=dx*k;A.y+=dy*k;A.z+=dz*k;C.x-=dx*k;C.y-=dy*k;C.z-=dz*k}}
    P.forEach((p,i)=>{const R=i===0||i===1?.12:i===2?.1:i>8&&i<11?.09:.055,f=hw(p.x,p.z);if(f>p.o.y+.35){p.x=p.o.x;p.z=p.o.z}const g=hw(p.x,p.z);if(p.y<g+R&&g<=p.o.y+.5){p.y=g+R;const m=.45;p.x+=(p.o.x-p.x)*m;p.z+=(p.o.z-p.z)*m}})}
   const g=this.gun;if(!r.gs){r.gv[1]-=9.8*h;const nx=g.position.x+r.gv[0]*h,nz=g.position.z+r.gv[2]*h;if(hw(nx,nz)<=g.position.y+.2){g.position.x=nx;g.position.z=nz}g.position.y+=r.gv[1]*h;g.rotateX(-h*4*(1-Math.min(1,r.t)));const f=hw(g.position.x,g.position.z)+.03;if(g.position.y<f){g.position.y=f;r.gs=1;const y=new T.Euler().setFromQuaternion(g.quaternion,'YXZ').y;g.rotation.set(0,y,Math.PI/2*(Math.random()<.5?1:-1),'YXZ')}}}
  this.ragPose()}
 ragPose(){const P=this.rag.P,r=_v2.subVectors(P[3],P[4]).normalize().clone(),u=V().subVectors(P[1],P[0]).normalize(),f=V().crossVectors(u,r).normalize(),rh=V().subVectors(P[9],P[10]).normalize(),fh=V().crossVectors(u,rh).normalize();
  const hp=P[0],s1=hp.clone().lerp(P[1],.27),ch=hp.clone().lerp(P[1],.59);this.set(0,hp,s1,fh);this.set(1,s1,ch,f);this.set(2,ch,P[1],f);this.set(3,P[1],P[2],f);
  this.set(4,P[3],P[5],f);this.set(5,P[5],P[6],f);this.set(6,P[4],P[7],f);this.set(7,P[7],P[8],f);this.set(8,P[9],P[11],fh);this.set(9,P[11],P[12],fh);this.set(11,P[10],P[13],fh);this.set(12,P[13],P[14],fh);
  for(const[b,k,a]of[[10,11,12],[13,13,14]]){const d=V().subVectors(P[a],P[k]).normalize(),t=fh.clone().addScaledVector(d,-fh.dot(d)*.7).normalize();this.set(b,P[a],P[a].clone().addScaledVector(t,.16).addScaledVector(d,.05),d.clone().negate())}
  for(const[h,e,w,wo]of[[14,5,6,WR],[15,7,8,WL]]){const d=V().subVectors(P[e],P[w]).normalize(),q=_q.setFromUnitVectors(BK,d).clone(),b=this.bones[h];b.quaternion.copy(q);b.position.copy(P[w]).sub(wo.clone().applyQuaternion(q))}}
 up(){this.rag=null;if(this.bl)this.bl.visible=true;this.g.rotation.set(0,0,0)}
 dispose(){this.g.parent?.remove(this.g);this.mesh.skeleton.dispose()}}
const _v1=V(),_v2=V(),_e=new T.Euler();

/* ---------- birinci şahıs eller ve silah ---------- */
const key=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const a=L[i],b=L[i+1],u=sm((t-a[0])/((b[0]-a[0])||1));return a[1].map((v,k)=>mix(v,b[1][k],u))};
const Z=[0,0,0,0,0,0],SW1=[[0,Z],[.2,[.04,.05,.05,.3,-.4,-.4]],[.42,[-.17,-.02,-.1,.12,.6,.75]],[.58,[-.24,-.09,-.03,.15,.8,1]],[1,Z]],SW2=[[0,Z],[.2,[-.15,.03,.02,.2,.65,.8]],[.44,[.0,-.01,-.13,.05,-.15,-.5]],[.6,[.07,-.06,-.05,.1,-.35,-.75]],[1,Z]],CH=[[0,Z],[.26,[.0,.07,.07,.6,-.05,.0]],[.44,[-.07,-.05,-.1,-.5,.12,.22]],[.6,[-.08,-.14,-.06,-.62,.15,.28]],[1,Z]];
export class View{
 constructor(){const g=this.g=new T.Group();G.vscene.add(g);this.gun=new T.Group();g.add(this.gun);this.p=['g','mag','bolt'].map(()=>{const m=new T.Mesh();this.gun.add(m);return m});this.h={};this.team='';this.k='';this.spr={z:[0,0],r:[0,0],t:[0,0],x:[0,0]};this.t=0;this.dr=0;this.sx=this.sy=0;this.ads=0;this.bob=0;this.reset=()=>{this.team=this.k=''};this.sw=-1;this.pt=V();this.out=0;this.ins=-1;
  const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.translate(64,64);for(let i=0;i<9;i++){q.rotate(.7+i*.03);const l=i%2?62:42,r=q.createLinearGradient(0,0,l,0);r.addColorStop(0,'#fffbe8');r.addColorStop(.4,'#ffc766');r.addColorStop(1,'rgba(255,90,10,0)');q.fillStyle=r;q.beginPath();q.moveTo(0,-9);q.lineTo(l,0);q.lineTo(0,9);q.fill()}const r=q.createRadialGradient(0,0,1,0,0,36);r.addColorStop(0,'#fff');r.addColorStop(.4,'rgba(255,225,150,.9)');r.addColorStop(1,'rgba(255,140,30,0)');q.fillStyle=r;q.fillRect(-64,-64,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  View.fm=new T.MeshBasicMaterial({map:t,color:new T.Color(4,3.2,2.2),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});this.fl=new T.Mesh(new T.PlaneGeometry(1,1),View.fm);this.fl.visible=false;this.gun.add(this.fl)}
 arms(team,snow,out){const k=team+snow+(out||'');if(this.team===k)return;this.team=k;for(const q in this.h)this.g.remove(this.h[q]);const m=Soldier.mat(team,snow,1,out),l=G.q<2?'l':'';for(const q of['vR','vL','vP','vK'])this.h[q]=new T.Mesh(modelGeo(q+l),m);this.h.vM=new T.Mesh(modelGeo('vK'+l),m);this.h.vM.scale.x=-1;this.h.sR=new T.Mesh(modelGeo('slv'+l),m);this.h.sL=new T.Mesh(modelGeo('slv'+l),m);for(const q in this.h){this.h[q].frustumCulled=false;this.g.add(this.h[q])}}
 set(k,skin){if(this.k===k&&this.skin===skin)return;const nw=this.k!==k;this.k=k;this.skin=skin;this.i=gunGeo(k);['g','mag','bolt'].forEach((q,n)=>{const m=this.p[n];m.visible=!!this.i[q];m.frustumCulled=false;if(this.i[q]){m.geometry=this.i[q];m.material=gunMat(skin,1)}m.position.set(0,0,0)});if(nw){this.dr=0;this.sw=-1;this.ins=-1}}
 kick(p,a){const s=this.spr;s.z[1]+=1.9*p*(1-.35*a);s.r[1]+=2.7*p*(1-.7*a);s.t[1]+=(Math.random()-.5)*3.6*p*(1-.6*a);s.x[1]+=(Math.random()-.5)*.4*p*(1-.7*a);this.slide=1;this.fT=.045;this.fl.scale.setScalar(.13+.1*p*Math.random()+.05*p);this.fl.rotation.z=Math.random()*6}
 swing(two,hv){this.sw=0;this.sd=!this.sd;this.two=two||hv;this.hv=hv}
 flip(s){this.fs=s;this.dr=Math.min(this.dr,.35)}
 /* o: {spd, ads, reload, rs, empty, dx, dy, crouch, air, throwT, act} */
 step(dt,o){
  this.t+=dt;const i=this.i;if(!i)return;const S=this.spr,n=Math.max(1,Math.ceil(dt*140)),h=dt/n;for(const k in S){const s=S[k],[a,b]=k==='z'?[300,24]:[260,19];for(let j=0;j<n;j++){s[1]+=(-a*s[0]-b*s[1])*h;s[0]+=s[1]*h}}
  this.dr=Math.min(1,this.dr+dt/(i.pistol?.32:.46));this.ads+=(o.ads-this.ads)*Math.min(1,dt*(i.pistol?17:13));const A=sm(this.ads),mv=cl(o.spd/5.5,0,1);this.bob+=dt*(4+o.spd*1.55)*(mv>.05?1:0);this.sx+=(cl(o.dx*.9,-.06,.06)-this.sx)*Math.min(1,dt*9);this.sy+=(cl(o.dy*.9,-.05,.05)-this.sy)*Math.min(1,dt*9);
  const P=i.melee||i.vp?i.vp:i.nade?(i.bomb?[.02,-.24,-.46]:[.15,-.16,-.38]):i.pistol?[.1,-.128,-.43]:[.098,-.148,-.262],ro=i.vr?i.vr:i.bomb?[.35,0,0]:i.nade?[-.1,.2,-.15]:[0,.018,0];
  let x=P[0],y=P[1],z=P[2],rx=ro[0],ry=ro[1],rz=ro[2];if(i.sy){const ez=(i.pistol?-.36:-.215)+(i.sf>100?.105:i.sf>10?.02:0);x=mix(x,0,A);y=mix(y,-i.sy*.001,A);z=mix(z,ez,A);rx=mix(rx,0,A);ry=mix(ry,0,A)}
  const bq=1-A*.88,br=Math.sin(this.t*1.6)*.0022*bq;x+=Math.cos(this.bob)*.0105*mv*bq+this.sx*.32*bq;y+=-Math.abs(Math.sin(this.bob))*.011*mv*bq+br+this.sy*.26*bq-(o.air?.012:0);rz+=Math.cos(this.bob)*.018*mv*bq-this.sx*.8*bq;ry+=this.sx*1.1*bq;rx+=this.sy*1.0*bq+Math.sin(this.t*1.6+.6)*.003*bq;
  z+=S.z[0]*(1-.25*A);rx+=S.r[0]*(1-.55*A);rz+=S.t[0];x+=S.x[0]*(1-.7*A);y+=S.r[0]*.012;const d=1-sm(this.dr);y-=d*.3;rx-=d*.8;rz+=d*.25;ry+=d*.3;
  if(o.lean){rz-=o.lean*.05}
  // yakın dövüş
  if(this.sw>=0){this.sw+=dt/(this.hv?.85:i.two?.62:.46);if(this.sw>=1)this.sw=-1;else{const k=key(this.two?CH:this.sd?SW1:SW2,this.sw);x+=k[0];y+=k[1];z+=k[2];rx+=k[3];ry+=k[4];rz+=k[5]}}
  if(i.nade&&o.throwT>0){const u=o.throwT;x+=.06*u;y+=.05*u;z+=.12*u;rx+=.7*u}
  if(this.ins>=0){this.ins+=dt/2.6;if(this.ins>1||A>.2||o.reload>=0||this.sw>=0)this.ins=-1;else{const u=sm(this.ins*5)*sm((1-this.ins)*5),w=Math.sin(this.ins*6.28);ry+=u*(.75+w*.5);rz+=u*(.35-w*.55);if(i.melee)rz+=sm(this.ins)*(i.two?6.283:12.566);x-=u*.05;y+=u*.045;rx+=u*.15}}
  if(o.act){y-=.2;rx-=.35}{const f=(v,t,k)=>v+(t-v)*Math.min(1,dt*k);this.spK=f(this.spK||0,o.spr?1:0,o.spr?8:13);this.slK=f(this.slK||0,o.sld?1:0,10);this.clK=f(this.clK||0,o.clb>=0?1:0,14);this.prK=f(this.prK||0,o.prone||0,8);this.ofK=f(this.ofK||0,o.ofh?1:0,10);const s=this.spK,b=Math.sin(this.bob);if(s>.01){const ml=i.melee||i.nade;x+=s*(ml?.02:-.03)+Math.cos(this.bob)*.022*s;y-=s*(ml?.03:.03)-Math.abs(b)*.014*s;rx-=s*(ml?.1:.16);ry+=s*(ml?.1:i.pistol?.35:.72);rz+=s*(.12+b*.05)}if(this.slK>.01){rz+=.3*this.slK;x-=.03*this.slK;y-=.02*this.slK}if(this.clK>.01){y-=.26*this.clK;rx-=.5*this.clK}if(this.prK>.01&&A<.9){rz-=.05*this.prK*(1-A);y+=.012*this.prK*(1-A)+Math.sin(this.bob*.7)*.014*mv*this.prK}if(this.ofK>.01){const q=o.ln<0?-1:1;x+=q*.2*this.ofK;y+=.07*this.ofK;z-=.1*this.ofK;rz-=q*.5*this.ofK}}
  // şarjör değiştirme
  const mag=this.p[1],bolt=this.p[2];mag.position.set(0,0,0);mag.rotation.set(0,0,0);bolt.rotation.set(0,0,0);let bz=null,hid=false,lh=null,lq=0,sl=0,mh=1;const r=o.reload;const base=i.lh?V(0,i.lh[1]*.001,-i.lh[0]*.001):V(),mp=i.mg?V(0,i.mg[1]*.001-.015,-i.mg[0]*.001):V();
  if(r>=0&&i.mg){const u=sm(r*7)*sm((1-r)*6);
   if(i.shell&&o.rs){rz+=.42*u;rx+=.12*u;y+=.03*u;const c=o.rs==='shell'?(1-Math.cos(o.shell*6.28))/2:0,port=V(-.004,-.012,-.03);lh=port.clone().lerp(V(-.1,-.16,.04),o.rs==='shell'?1-sm(c*1.1):.8)}
   else if(i.rt){const o_=sm(r/.2)*sm((1-r)/.18),p=sm((r-.3)/.4);
    if(i.rt==='rev'){rz+=.5*u;rx+=.1*u;y+=.03*u;mag.position.x=-(i.pistol?.032:.045)*o_;mag.position.y=-.006*o_;const c=sm((r-.3)*6)*sm((.75-r)*8);lh=base.clone().lerp(mp.clone().add(mag.position).add(V(-.01,-.02,.03+.05*Math.abs(Math.sin(r*22))*c)),sm(r*6)*sm((1-r)*6))}
    else if(i.rt==='break'){rx+=.22*u;rz+=.12*u;y+=.03*u;const a=-.62*o_,py=.014,pz=-.066;bz=[a,py,pz];hid=r>.24&&r<.5;const b=sm((r-.2)*7)*sm((.85-r)*8);lh=base.clone().lerp(V(-.01,.05,-.03+.06*(1-p)),b)}
    else if(i.rt==='clip'){rx+=.14*u;rz+=.1*u;y+=.015*u;sl=o_;const c=sm((r-.18)*8)*sm((.82-r)*8);lh=base.clone().lerp(V(-.005,.085-.02*Math.sin(p*3.14),-.06),c)}
    else{const f=i.rt==='bow';rx+=(f?0:-.22)*u;rz+=(f?.1:.16)*u;y-=.03*u;hid=r<.32;const q=1-sm((r-.32)/.42);mag.position.set(-.06*q,-.16*q,(f?.12:-.16)*q);if(!f)lh=mp.clone().add(mag.position).lerp(base,r<.12?1-sm(r/.12):sm((r-.8)/.18))}}
   else{rz+=(i.pistol?.3:.38)*u;rx+=(i.pistol?.22:.16)*u;ry+=.12*u;y+=(i.pistol?.035:.02)*u;x-=.02*u;const dn=V(.0,-1,.12);let m=0,at=0;if(r<.13)at=sm(r/.13);else if(r<.3){at=1;m=sm((r-.13)/.17)}else if(r<.46){at=1;m=1.7;mh=r<.38?0:1}else if(r<.64){at=1;m=(1-sm((r-.46)/.18));if(r>.6)y+=.012*Math.sin((r-.6)/.04*3.14)}else if(r<.72)at=1;else if(o.empty&&r<.92){at=0;const b=(r-.72)/.2;sl=b<.55?sm(b/.55):1-sm((b-.55)/.12);lh=i.pistol?V(0,.075,-.02+sl*.03):V(-.02,.075,-.075+sl*.07);const e=sm(b*6)*sm((1-b)*6);lh.lerp(base,1-e)}else at=1-sm((r-(o.empty?.92:.72))/(o.empty?.08:.2));
    mag.position.copy(dn).multiplyScalar(m*.24);mag.position.x-=m*.05;if(!lh)lh=base.clone().lerp(mp.clone().add(mag.position),at);lq=at}
  }
  if(this.slide){this.slide=Math.max(0,this.slide-dt*(i.bolt_||i.shell?0:15));}
  if(i.bolt_||i.slide&&i.shell){if(o.cyc>=0){const c=o.cyc;const b=c<.35?0:c<.6?sm((c-.35)/.25):1-sm((c-.6)/.25);sl=Math.max(sl,cl(b,0,1));if(i.shell)lh=base.clone().add(V(0,0,b*.08));else{const e=sm((c-.15)*7)*sm((.98-c)*7);rz+=.12*e;rx+=.05*e;this.rb=e}}else this.rb=0}else{sl=Math.max(sl,this.slide||0);this.rb=0}
  if(i.pistol&&o.dry&&r<0)sl=1;mag.visible=!!i.mag&&mh>0&&!hid&&!((i.rt==='front'||i.rt==='bow')&&o.dry&&r<0);bolt.position.set(0,0,sl*(i.slide||30)*.001);
  if(bz){for(const m of[bolt,mag]){const c=Math.cos(bz[0]),q=Math.sin(bz[0]);m.rotation.x=bz[0];m.position.set(0,bz[1]-(bz[1]*c-bz[2]*q),bz[2]-(bz[1]*q+bz[2]*c))}}
  if(i.spin!==undefined){this.spA=(this.spA||0)+(o.spin||0)*dt*38;const c=i.spin*.001;bolt.rotation.z=this.spA;bolt.position.set(c*Math.sin(this.spA),c-c*Math.cos(this.spA),0)}
  if(i.fan){const a=(1-sm(this.dr))*7+(this.ins>=0?this.ins*18.85:0);bolt.rotation.z=a}
  if(i.bow){mag.position.z+=sm(A)*.2}
  const fs=this.fs||1;if(this.g.scale.x!==fs&&this.dr>.1)this.g.scale.x=fs;this.g.position.set(0,0,0);const gu=this.gun;gu.position.set(x,y,z);gu.rotation.set(rx,ry,rz,'YXZ');gu.updateMatrix();
  // eller
  const H=this.h,q=gu.quaternion;const kn=!!i.melee,R_=kn?H.vK:H.vR;H.vR.visible=!kn;H.vK.visible=kn;H.vM.visible=kn&&!!(i.two||i.shield);R_.position.copy(gu.position);R_.quaternion.copy(q);const useP=i.pistol&&!lq&&!lh&&!i.dual;H.vP.visible=!!useP;H.vL.visible=!useP&&!(i.nade&&!i.bomb)&&!kn;const L=useP?H.vP:kn?H.vM:H.vL;let lp=lh||base;if(i.dual&&!lh)lp=V(-.21,-.004,-.012);if(kn)lp=i.shield?V(-.34,-.05,-.1):V(0,-(i.two||0)*.001,0);if(i.bow)R_.position.add(V(.012,0,.05+sm(A)*.2+(o.dry?.03:0)).applyQuaternion(q));if(i.bomb)lp=V(-.13,.01,.0);L.quaternion.copy(q);if(i.vert&&!lq&&!lh){L.quaternion.multiply(_q.setFromEuler(_e.set(1.25,0,0)))}if(i.bomb){L.quaternion.multiply(_q.setFromEuler(_e.set(0,0,-.7)));}
  L.position.copy(useP?V():lp).applyQuaternion(q).add(gu.position);
  if(this.rb>.01){const bp=V(.055,.05,.092+sl*.078).applyQuaternion(q).add(gu.position);H.vR.position.lerp(bp,this.rb)}
  const elbow=(s,hm,wo,e)=>{const w=wo.clone().applyQuaternion(hm.quaternion).add(hm.position),dd=e.sub(w).normalize();s.position.copy(w).addScaledVector(dd,-.012);s.quaternion.setFromUnitVectors(BK,dd);s.visible=hm.visible};
  elbow(H.sR,R_,kn?WK:WR,kn?V(.27+x*.3,-.37+y*.3,.12):V(.24+x*.4,-.40,.16));elbow(H.sL,L,useP?V(-.05,-.072,.095):kn?WKL:WL,kn?V(-.2,-.42,.08):V(-.27,-.42,.06));
  this.fT=(this.fT||0)-dt;this.fl.visible=this.fT>0&&!!i.mz&&!o.sil;if(i.mz)this.fl.position.set(0,i.mz[1]*.001,-(i.mz[0]+25)*.001);G.vfl.intensity=this.fl.visible?2.2:0;G.vfl.position.set(x,y+.08,z-.55)}
 muzzle(o){const m=this.i?.mz;if(!m)return null;o.set(0,m[1]*.001,-m[0]*.001).applyMatrix4(this.gun.matrix);o.x*=this.g.scale.x;const k=Math.tan(G.cam.fov*Math.PI/360)/Math.tan(G.vcam.fov*Math.PI/360);o.x*=k;o.y*=k;return o.applyMatrix4(G.cam.matrixWorld)}}
