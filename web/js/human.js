import * as T from 'three';
import MODELS from './models.js';
import {G,PAL,SNOWP,soldierMat,gunMat,aTex} from './gfx.js';
import {gunGeo,gunWhole,gunTx} from './guns.js';
import {hW as hW0,floorAt,MAP} from './world.js';
import {giy,kilik} from './cos.js';
import {parca,BASLIK} from './gi.js';
import {silahYukle} from './guns3.js';
import {esyaYukle} from './esya.js';
import {aracYukle} from './arac.js';
import {iz,SR,TOP,OK,BAKIS,bakTur} from './hareket.js';
let buf;export async function loadModels(){buf=await(await fetch(new URL('../models.bin',import.meta.url))).arrayBuffer();await Promise.all(['asker_ct','asker_t','asker_z','asker_n'].map((k,i)=>new Promise(r=>aTex(k,i<3,r))).concat(silahYukle(),esyaYukle(),aracYukle()))}
const gc={};
/* konumlar ölçekli i16; doku yeri u16 */
export function modelGeo(k){if(gc[k])return gc[k];const m=MODELS.models[k],g=new T.BufferGeometry(),n=m.n,p=new Int16Array(buf,m.P,n*4),q=new Float32Array(n*3),c=m.s/32767;for(let i=0;i<n;i++){q[i*3]=p[i*4]*c;q[i*3+1]=p[i*4+1]*c;q[i*3+2]=p[i*4+2]*c}
 g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(buf,m.N,n*4),4),3,0,true));g.setAttribute('uvs',new T.BufferAttribute(new Uint16Array(buf,m.U,n*2),2,true));g.setAttribute('mat',new T.BufferAttribute(new Uint8Array(buf,m.C,n*2),2));if(m.SI!==undefined){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,m.SI,n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,m.SW,n*4),4,true))}g.setIndex(new T.BufferAttribute(m.w===4?new Uint32Array(buf,m.I,m.i):new Uint16Array(buf,m.I,m.i),1));return gc[k]=g}

/* başlıklı ve donanımlı asker: hazır ağın kaskı ya da balaklavası çıkarılır, yeni parçalar aynı ağa eklenir. Ek çizim yükü getirmez */
const gg={};export function giyGeo(k,ek){if(!ek||!/^(ct|t)(Lo|Xs)?$/.test(k))return modelGeo(k);const id=k+'|'+ek;if(gg[id])return gg[id];const b=modelGeo(k),ct=k[0]==='c',L=ek.split('+'),yeni=L.some(a=>BASLIK.includes(a)&&a!=='gozluk'&&a!=='kayak'&&a!=='maske')||L.includes('acik'),sil=yeni?ct?[6,8]:[9]:L.includes('maske')&&ct?[8]:[],E=parca(ek,k.endsWith('Xs')?2:k.endsWith('Lo')?1:0,ct),n=b.attributes.position.count,m=E.B.length,t=n+m;
 const P=new Float32Array(t*3),N=new Int8Array(t*4),U=new Uint16Array(t*2),M=new Uint8Array(t*2),SI=new Uint8Array(t*4),SW=new Uint8Array(t*4),a=b.attributes;P.set(a.position.array);N.set(a.normal.data.array);U.set(a.uvs.array);M.set(a.mat.array);SI.set(a.skinIndex.array);SW.set(a.skinWeight.array);P.set(E.P,n*3);M.set(E.M,n*2);for(let i=0;i<m;i++){const q=(n+i)*4;for(let j=0;j<3;j++)N[q+j]=Math.round(E.N[i*3+j]*127);SI[q]=NO[E.B[i]];SW[q]=255}
 const X=b.index.array,I=[];for(let i=0;i<X.length;i+=3)if(!sil.includes(M[X[i]*2]))I.push(X[i],X[i+1],X[i+2]);for(const i of E.I)I.push(n+i);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(N,4),3,0,true));g.setAttribute('uvs',new T.BufferAttribute(U,2,true));g.setAttribute('mat',new T.BufferAttribute(M,2));g.setAttribute('skinIndex',new T.BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.BufferAttribute(SW,4,true));g.setIndex(new T.BufferAttribute(t>65535?new Uint32Array(I):new Uint16Array(I),1));return gg[id]=g}

/* ---------- iskelet: 26 kemik düz listede. Her kemiğin dönüşü bağlama pozuna göredir, konumu eklem yeridir ---------- */
const hW=(x,z,y)=>MAP.big?floorAt(x,z,y):hW0(x,z);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),QT=()=>new T.Quaternion(),cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sm=t=>(t=cl(t,0,1),t*t*(3-2*t));
const AD=MODELS.AD,NB=AD.length,NO=Object.fromEntries(AD.map((k,i)=>[k,i])),E={};for(const k in MODELS.E)E[k]=V(...MODELS.E[k]);
const INV=AD.map(k=>new T.Matrix4().makeTranslation(-E[k].x,-E[k].y,-E[k].z)),of=(a,b)=>E[a].clone().sub(E[b]);
const PAR={s1:'pel',s2:'s1',s3:'s2',nk:'s3',hd:'nk'};for(const u of'RL')Object.assign(PAR,{['cl'+u]:'s3',['ar'+u]:'cl'+u,['fo'+u]:'ar'+u,['ha'+u]:'fo'+u,['th'+u]:'pel',['sh'+u]:'th'+u,['ft'+u]:'sh'+u,['to'+u]:'ft'+u});
const OF={};for(const k in PAR)OF[k]=of(k,PAR[k]);
const FW=V(0,0,-1),BK=V(0,0,1),XA=V(1,0,0),ZA=V(0,0,1),_x=V(),_y=V(),_z=V(),_m=new T.Matrix4();
const basis=(d,r,o)=>{_y.copy(d).normalize();_x.crossVectors(_y,r);if(_x.lengthSq()<1e-6)_x.crossVectors(_y,V(1,0,0));_x.normalize();_z.crossVectors(_x,_y);_m.makeBasis(_x,_y,_z);return o.setFromRotationMatrix(_m)};
const BQ=(d,r)=>basis(d,r,QT()).invert();
const UA=OF.foR.length(),FA=OF.haR.length(),TH=OF.shR.length(),SH=OF.ftR.length(),_q=QT(),_q2=QT(),_q3=QT();
const NBN={},BAR={},BFO={};for(const u of'RL'){const n=NBN[u]=V().crossVectors(OF['fo'+u],OF['ha'+u]).normalize();BAR[u]=BQ(OF['fo'+u],n);BFO[u]=BQ(OF['ha'+u],n)}
/* iki kemikli ters kinematik: dirsek/diz konumunu verir */
function ik(a,b,l1,l2,pole,out){const d=_x.subVectors(b,a);let L=d.length();const m=(l1+l2)*.998;if(L>m){d.multiplyScalar(m/L);b.copy(a).add(d);L=m}if(L<.05)L=.05;d.divideScalar(L);const c=cl((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),h=l1*Math.sqrt(1-c*c),p=_y.copy(pole).addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-5)p.set(0,0,-1);p.normalize();return out.copy(a).addScaledVector(d,l1*c).addScaledVector(p,h)}
const RC=[[0,1],[1,2],[3,4],[1,3],[1,4],[0,3],[0,4],[3,5],[5,6],[4,7],[7,8],[0,9],[0,10],[9,10],[9,11],[11,12],[10,13],[13,14],[9,3],[10,4],[9,4],[10,3]],RL=[[9,12,.42],[10,14,.42],[3,6,.22],[4,8,.22],[0,2,.62],[11,13,.13],[12,14,.12],[3,11,.45],[4,13,.45],[6,0,.16],[8,0,.16]];

/* ---------- animasyon klipleri: gövdeye göre dönüşler, evre 0..1 ---------- */
const KEM=MODELS.KEM,NK=KEM.length,KI=Object.fromEntries(KEM.map((k,i)=>[k,i])),AN=MODELS.anim,kq={},kp={};
const klip=a=>{if(!kq[a]){const m=AN[a];kq[a]=new Int16Array(buf,m.q,m.n*NK*4);kp[a]=new Float32Array(buf,m.p,m.n*3)}return AN[a]};
class Karisim{constructor(){this.q=new Float32Array(NK*4);this.p=V();this.w=0;this.ad=0}
 bas(){this.q.fill(0);this.p.set(0,0,0);this.w=this.ad=0}
 ek(a,f,w){if(w<.004)return;const m=klip(a),Q=kq[a],P=kp[a],n=m.n;f=m.d?(f%1+1)%1*n:cl(f,0,1)*(n-1);const i=Math.floor(f)%n,j=m.d?(i+1)%n:Math.min(i+1,n-1),t=f-Math.floor(f),A=i*NK*4,C=j*NK*4,q=this.q,a0=w*(1-t)/32767,a1=w*t/32767;for(let b=0;b<NK*4;b+=4){const x=Q[A+b]*a0+Q[C+b]*a1,y=Q[A+b+1]*a0+Q[C+b+1]*a1,z=Q[A+b+2]*a0+Q[C+b+2]*a1,v=Q[A+b+3]*a0+Q[C+b+3]*a1,s=q[b]*x+q[b+1]*y+q[b+2]*z+q[b+3]*v<0?-1:1;q[b]+=x*s;q[b+1]+=y*s;q[b+2]+=z*s;q[b+3]+=v*s}this.p.x+=w*mix(P[i*3],P[j*3],t);this.p.y+=w*mix(P[i*3+1],P[j*3+1],t);this.p.z+=w*mix(P[i*3+2],P[j*3+2],t);this.w+=w}
 al(k,o){const b=KI[k]*4,q=this.q;return o.set(q[b],q[b+1],q[b+2],q[b+3]).normalize()}}
const KR=new Karisim(),KU=new Karisim();

/* ---------- eller: 16 kemik; pozlar parmak açılarıyla tanımlı ve birbirine geçer ---------- */
const EL=MODELS.el,EKV=EL.k.map(v=>V(...v)),EAX=EL.ax.map(v=>V(...v)),EFV=V(...EL.f),ENV_=V(...EL.n),EINV=EKV.map(v=>new T.Matrix4().makeTranslation(-v.x,-v.y,-v.z)),ELB=BQ(EFV,ENV_),MIR=v=>V(-v.x,v.y,v.z),ELBL=BQ(MIR(EFV),MIR(ENV_));
export const POZ=MODELS.poz;for(const k in POZ){const p=POZ[k];p.a=p.p.flat();p.W=V(...p.w);p.Q=basis(V(...p.f),V(...p.n),QT()).multiply(ELB);p.QL=basis(V(-p.f[0],p.f[1],p.f[2]),V(-p.n[0],p.n[1],p.n[2]),QT()).multiply(ELBL)}
/* tabloda sol el pozları da sağ elmiş gibi yazılır; solda x aynalanır */
const elW=(p,sol)=>sol?_v3.set(-p.W.x,p.W.y,p.W.z):_v3.copy(p.W);const _v3=V(),_v4=V(),_v5=V(),_v6=V();
/* düşük kalitede gerçek gölge yerine ayak altı lekesi */
let blG,blM;function blob(){if(!blG){const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.5,'rgba(0,0,0,.34)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,64,64);blG=new T.PlaneGeometry(1.25,1.25).rotateX(-Math.PI/2);blM=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}const m=new T.Mesh(blG,blM);m.position.y=.02;m.renderOrder=1;return m}
const RX=(q,a)=>q.premultiply(_q3.setFromAxisAngle(XA,a)),RZ=(q,a)=>q.premultiply(_q3.setFromAxisAngle(ZA,a)),GOZ=V(0,.037,-.085),KAF=V(0,.09,-.015);
const SPB=BQ(of('nk','pel'),FW),HDB=BQ(KAF.clone().add(OF.hd),FW),THB={},SHB={},FTB={};for(const u of'RL'){THB[u]=BQ(OF['sh'+u],FW);SHB[u]=BQ(OF['ft'+u],FW);FTB[u]=BQ(OF['to'+u],V(0,1,0))}
const FR=['s1','s2','s3'].map(k=>(E[k].y-E.pel.y)/(E.nk.y-E.pel.y));
const GT=t=>t==='CT'?'ct':t==='Z'||t==='R'||t==='V'?'z':'t';
export class Soldier{
 constructor(team,lo,snow,out){this.team=team;this.out=out||'';this.ek=kilik(out).ek;const g=this.g=new T.Group();this.jp={};this.jq={};this.bones=AD.map(k=>{const b=new T.Bone();g.add(b);this.jp[k]=b.position;this.jq[k]=b.quaternion;return b});
  const m=this.mesh=new T.SkinnedMesh(giyGeo((this.gt=GT(team))+(lo?'Lo':''),this.ek),Soldier.mat(team,snow,0,out));this.lo=lo;m.castShadow=m.receiveShadow=G.q>0;if(G.q<1)g.add(this.bl=blob());m.boundingSphere=new T.Sphere(V(0,.9,0),1.7);m.bind(new T.Skeleton(this.bones,INV),new T.Matrix4());g.add(m);
  this.gun=new T.Mesh();this.gun.castShadow=G.q>0;g.add(this.gun);this.gk='';this.ph=Math.random();this.mv=0;this.vx=this.vz=0;this.J=Array.from({length:15},()=>V());this.rag=null;this.rc=0;this.fl=0;this.cr=0;this.pit=0;this.ln=0;this.hy=0;this.air=0;this.sw=0;this.pr=this.sl=this.sp_=this.dn=this.ac=0;this.t=Math.random()*9;this.da=0}
 /* v: birinci şahıs elleri. Ayrı malzeme, iki sahnenin ışıkları farklı olduğu için gölgelendirici her karede değişmesin diye */
 static mat(t,s,v,o){if(t==='Z'||t==='R'||t==='V')o='';const k=t+(s?1:0)+(v?'v':'')+(o?'/'+o:'');return(Soldier.m||(Soldier.m={}))[k]||(Soldier.m[k]=soldierMat(giy((s?SNOWP:PAL)[t],o),v,GT(t)))}
 static reset(){for(const k in Soldier.m||{})Soldier.m[k].dispose();Soldier.m={};for(const k in gg){gg[k].dispose();delete gg[k]}}
 /* yakında tam ağ, uzakta sade ağlar */
 lod(d){const f=this.lo?(d>10?2:1):(d>38?2:d>15?1:0);if(f!==this.xs){this.xs=f;this.mesh.geometry=giyGeo(this.gt+['','Lo','Xs'][f],this.ek)}}
 weapon(k,skin){if(this.gk===k+skin)return;this.gk=k+skin;this.k=k;this.gi=gunGeo(k);this.gun.geometry=gunWhole(k);this.gun.material=gunMat(skin,0,gunTx(k))}
 /* kullanılmayan büyük silah sırtta çapraz durur */
 sirt(k){if(this.sk===k)return;this.sk=k;if(!k){if(this.sr)this.sr.visible=false;return}if(!this.sr){this.sr=new T.Mesh();this.sr.castShadow=G.q>0;this.sr.frustumCulled=false;this.g.add(this.sr)}this.sr.geometry=gunWhole(k);this.sr.material=gunMat('fabrika',0,gunTx(k));this.sr.visible=true}
 /* omuz, dirsek ve bilek yerinden kol kemikleri. qh yoksa el kolun ucunda düz durur */
 kol(u,sh,el,wr,qh,gv){const P=this.jp,Q=this.jq,n=_v3.crossVectors(_v4.subVectors(el,sh),_v5.subVectors(wr,el));if(n.lengthSq()<1e-6)n.crossVectors(_v4,gv||FW);n.normalize();const qa=basis(_v4,n,_q).multiply(BAR[u]);P['ar'+u].copy(sh);P['a2'+u].lerpVectors(sh,el,.5);Q['a2'+u].copy(qa);
  const qc=Q['cl'+u];_v6.copy(OF['fo'+u]).applyQuaternion(qc).normalize();Q['ar'+u].setFromUnitVectors(_v6,_v4.normalize()).multiply(qc).slerp(qa,.55);
  const qf=basis(_v5,n,_q).multiply(BFO[u]);P['fo'+u].copy(el);P['f2'+u].lerpVectors(el,wr,.5);P['ha'+u].copy(wr);if(!qh){Q['fo'+u].copy(qf);Q['f2'+u].copy(qf);Q['ha'+u].copy(qf);return}
  Q['ha'+u].copy(qh);_v6.copy(OF['ha'+u]).applyQuaternion(qh).normalize();_q2.setFromUnitVectors(_v6,_v5.normalize()).multiply(qh);Q['fo'+u].copy(qf).slerp(_q2,.18);Q['f2'+u].copy(qf).slerp(_q2,.62)}
 /* s: {vx,vz(yerel: sağ, ileri), crouch, pitch, lean, air, reload(0..1|-1), swing(0..1|-1), act} */
 pose(s,dt){
  if(this.rag)return this.ragStep(dt);this.t+=dt;const ys=(k,h)=>Math.min(1,dt*h),k=ys(0,12);this.vx+=(s.vx-this.vx)*k;this.vz+=(s.vz-this.vz)*k;this.cr+=(s.crouch-this.cr)*ys(0,11);this.pit+=(s.pitch-this.pit)*ys(0,20);this.ln+=(s.lean-this.ln)*ys(0,10);this.air+=((s.air?1:0)-this.air)*ys(0,10);const kk=ys(0,9);this.pr+=((s.prone||0)-this.pr)*ys(0,14);this.sl+=((s.sld?1:0)-this.sl)*kk;this.sp_+=((s.spr?1:0)-this.sp_)*kk;this.ac+=((s.act?1:0)-this.ac)*kk;this.da+=((s.dans?1:0)-this.da)*ys(0,7);if(s.dans)this.dd=s.dans;const da=this.dd&&this.da>.01?this.da:0,D=this.dd,dk=da&&D.k?da:0,dp=da-dk;this.rc*=Math.exp(-dt*11);this.fl*=Math.exp(-dt*7);
  const Zm=this.team==='Z',sp=Math.hypot(this.vx,this.vz),w=sm(sp/.8),fx=sp>.05?this.vx/sp:0,fz=sp>.05?this.vz/sp:1,tp=Math.abs(fx)+Math.abs(fz),P=this.jp,Q=this.jq,J=this.J,K=KR;K.bas();
  // --- klip ağırlıkları
  let kal=1,ph=this.ph,ad=0,aw=0;const pay=(a,f,o)=>{const x=kal*o;K.ek(a,f,x);kal-=x},yr=(a,o)=>{K.ek(a,ph,o);ad+=AN[a].adim*o;aw+=o};
  if(dk)pay(D.k,D.t/AN[D.k].T,dk);const pr=this.pr;if(pr>.01)pay('sur',ph,pr);if(this.sl>.01)pay('kay',this.t*.5,this.sl*.8);if(this.ac>.01)pay('kur',this.t/6.46,this.ac);if(this.air>.01)pay('hava',.3,this.air*.55);
  const cr=this.cr*.92,mw=w*(1-pr),st=kal*(1-cr),co=kal*cr;K.ek('com',this.t/3.63,co*(1-w));if(co*w>.004){K.ek('comy',fz<-.3?1-ph:ph,co*w);ad+=AN.comy.adim*co*w;aw+=co*w}
  if(Zm){K.ek('zdur',this.t/2.96,st*(1-w));const r=sm((sp-1.7)/1.8);yr('zyur',st*w*(1-r));yr('zkos',st*w*r)}
  else{K.ek('dur',this.t/3.4,st*(1-w));if(w>.01){const f=st*w,r=sm((sp-1.3)/1.7),d=sm((sp-4.2)/2.2)*.45+this.sp_*.5,on=Math.max(0,fz)/tp,ar=Math.max(0,-fz)/tp,ya=Math.abs(fx)/tp;yr('yur',f*on*(1-r));yr('kos',f*on*r*(1-d));yr('dep',f*on*r*d);yr('geri',f*ar);yr(fx>0?'sag':'sol',f*ya)}}
  if(pr>.01){ad+=AN.sur.adim*pr;aw+=pr}const adim=aw>.01?ad/aw:1.4,ks=cl(sp/(adim*1.75),.8,1.3);this.ph=(this.ph+(sp>.12?dt*sp/(adim*ks):0))%1;
  // --- kalça ve bacaklar
  const sk=this.fl*(this.fs||0),hip=P.pel.copy(E.pel).addScaledVector(K.p,1/(K.w||1));hip.x+=this.ln*.05+sk*.04+(dp?D.x*dp:0);if(dp&&D.oy){hip.y=mix(hip.y,D.oy,dp);hip.z=mix(hip.z,D.oz,dp);hip.x=mix(hip.x,0,dp)}const tw=dp&&D.tw?D.tw*dp:0;hip.y+=(dp?D.y*dp:0)+Math.sin(this.t*1.7)*.0025;hip.z+=.5*pr+.18*this.sl;const qp=K.al('pel',Q.pel);
  for(const u of'RL'){const sg=u==='R'?1:-1,th=P['th'+u].copy(OF['th'+u]).applyQuaternion(qp).add(hip),qt=K.al('th'+u,Q['th'+u]),qs=K.al('sh'+u,Q['sh'+u]),qf=K.al('ft'+u,Q['ft'+u]),kn=_v1.copy(OF['sh'+u]).applyQuaternion(qt).add(th).clone(),an=_v1.copy(OF['ft'+u]).applyQuaternion(qs).add(kn).clone();
   let ds=0;const a0=an.clone();if(mw>.01){const c=((an.x-hip.x)*fx-(an.z-hip.z)*fz)*(ks-1)*mw;an.x+=fx*c;an.z-=fz*c}if(this.air>.01){an.y+=(sg>0?.24:.1)*this.air;an.z+=(sg>0?-.1:.12)*this.air}if(dp){const q=sg>0?D.a:D.b;an.lerp(_v1.set(sg*.14+q[0],E.ftR.y+q[1],q[2]),dp)}if(an.y<.07)an.y=.07;ds=an.distanceToSquared(a0);
   const kl=an.distanceTo(th);if(ds>1e-6||kl>(TH+SH)*.998){const pl=_v2.copy(kn).sub(th).addScaledVector(_v1.copy(a0).sub(th).normalize(),-_v1.dot(_v2)).clone();if(pl.lengthSq()<1e-4)pl.set(0,0,-1);if(dp&&D.diz)pl.set(sg*.12,1,-.5);pl.normalize().addScaledVector(FW,.25);const k2=ik(th,an,TH,SH,pl,_v6).clone();_v3.copy(kn).sub(th).normalize();_v4.copy(k2).sub(th).normalize();qt.premultiply(_q.setFromUnitVectors(_v3,_v4));_v3.copy(a0).sub(kn).normalize();_v4.copy(an).sub(k2).normalize();qs.premultiply(_q.setFromUnitVectors(_v3,_v4));kn.copy(k2)}
   P['sh'+u].copy(kn);P['ft'+u].copy(an);P['to'+u].copy(OF['to'+u]).applyQuaternion(qf).add(an);K.al('to'+u,Q['to'+u]);J[sg>0?9:10].copy(th);J[sg>0?11:13].copy(kn);J[sg>0?12:14].copy(an)}
  // --- gövde: klibin duruşu üstüne nişan, yana eğilme ve sarsılma
  const act=this.ac,gi=this.gi||{},ac=1-Math.max(dk,act*.8),pt=this.pit*(1-.55*pr)*ac,L2=(this.ln*.42+sk*.3)*ac,sw=s.swing??-1;let ov=0;if(Zm&&sw>=0){ov=sm(sw*8)*sm((1-sw)*5);KU.bas();KU.ek('zvur',sw,1)}
  let pv='pel';for(const[b,f]of[['s1',.14],['s2',.34],['s3',.5]]){const q=K.al(b,Q[b]);if(ov)q.slerp(KU.al(b,_q),ov);if(b==='s3')_q2.copy(q).invert();RX(q,pt*f+this.fl*f*.12);RZ(q,-L2*f*2);if(tw)q.premultiply(_q3b.setFromAxisAngle(UP_,tw*(b==='s1'?.3:b==='s2'?.65:1)));P[b].copy(OF[b]).applyQuaternion(Q[pv]).add(P[pv]);pv=b}
  const dS=_q2.premultiply(Q.s3).clone();for(const u of'RL'){const q=K.al('cl'+u,Q['cl'+u]);if(ov)q.slerp(KU.al('cl'+u,_q),ov);q.premultiply(dS).slerp(Q.s3,.35);P['cl'+u].copy(OF['cl'+u]).applyQuaternion(Q.s3).add(P.s3)}
  const nk=P.nk.copy(OF.nk).applyQuaternion(Q.s3).add(P.s3),rf=!gi.pistol&&!gi.melee&&!gi.nade&&!Zm,aim=QT().setFromEuler(_e.set(this.pit+this.fl*.2,tw,-this.ln*.16,'YXZ')),qh=Q.hd.setFromEuler(_e.set(this.pit*.86+this.fl*.25-act*.5,tw,-this.ln*.12-(rf?.1:0),'YXZ')),hc=Math.max(dk,Zm?.75:0);if(hc)qh.slerp(K.al('hd',_q),hc);Q.nk.copy(Q.s3).slerp(qh,.5);P.hd.copy(OF.hd).applyQuaternion(Q.nk).add(nk);
  J[0].copy(hip);J[1].copy(nk);J[2].copy(KAF).applyQuaternion(qh).add(P.hd);const sR=_v1.copy(OF.arR).applyQuaternion(Q.clR).add(P.clR).clone(),sL=_v1.copy(OF.arL).applyQuaternion(Q.clL).add(P.clL).clone();J[3].copy(sR);J[4].copy(sL);
  // --- silah
  const Ey=_v1.copy(GOZ).applyQuaternion(qh).add(P.hd).clone(),gq=aim.clone(),gp=V();let lt=V(),rl=s.reload??-1,lf=0;const rc=this.rc,hy=hip.y;
  if(gi.melee){let a=V(.2,-.3,-.3),r=[-.4,.2,.15];if(sw>=0){const u=sm(sw<.35?sw/.35:1-(sw-.35)/.65),o=sw<.35;a=V(mix(.22,o?-.1:-.16,u),mix(-.3,-.16,u),mix(-.3,-.56,u));r=[-.4-u*.85,.2+u*.7,.15+u*.6]}gp.copy(a).applyQuaternion(aim).add(Ey);gq.multiply(_q.setFromEuler(_e.set(...r)));if(gi.two)lt=V(0,-.13,0).applyQuaternion(gq).add(gp);else{lf=1;lt=V(-.24,-.42,-.2).applyQuaternion(aim).add(Ey)}}
  else if(gi.nade){let a=V(.2,-.28,-.28);if(sw>=0){const u=sw<.45?sm(sw/.45):1-sm((sw-.45)/.55),b=sw<.45;a=b?V(.27,mix(-.28,.1,u),mix(-.28,.14,u)):V(.12,mix(-.2,.08,u),mix(-.5,-.3,u))}gp.copy(a).applyQuaternion(aim).add(Ey);lf=1;lt=V(-.12,-.3,-.3).applyQuaternion(aim).add(Ey)}
  else{const a=gi.pistol?V(.012,-.085,-.44):V(.062,-.125,-.235);a.z+=rc*.05;a.y-=w*sm(sp/5)*.03;if(s.sho<0)a.x=-a.x;if(s.ofh){a.x+=(s.lean<0?-1:1)*.36;a.z-=.12;a.y+=.04}if(this.sp_>.02&&!act){const q=this.sp_;a.x+=.03*q;a.y-=.17*q;a.z+=.02*q;gq.multiply(_q.setFromEuler(_e.set(-.35*q,.75*q,.25*q)))}if(rl>=0){const u=sm(rl*6)*sm((1-rl)*6);gq.multiply(_q.setFromEuler(_e.set(.18*u,.1*u,.3*u)));a.y-=.05*u}if(act>.01)a.lerp(_v2.set(.12,-.42,-.3),act);gp.copy(a).applyQuaternion(aim).add(Ey);gq.multiply(_q.setFromEuler(_e.set(rc*.1,0,0)));
   const l=gi.lh||[200,40];if(gi.pistol)lt.copy(gp);else lt.set(0,l[1]*.001,-l[0]*.001).applyQuaternion(gq).add(gp);
   if(rl>=0&&gi.mg){const m=V(0,gi.mg[1]*.001-.02,-gi.mg[0]*.001).applyQuaternion(gq).add(gp),b=V(-.2,hy+.08,-.1),t=rl;lf=sm((t-.15)*7)*sm((.62-t)*7);lt=t<.15?lt.lerp(m,sm(t/.15)):t<.35?m.lerp(b,sm((t-.15)/.2)):t<.45?b:t<.65?b.lerp(m,sm((t-.45)/.2)):t<.8?m:m.lerp(lt,sm((t-.8)/.2))}}
  if(dp&&D.r){gp.lerp(_v1.set(...D.r),dp);lt.lerp(_v1.set(...D.l),dp);lf=Math.max(lf,dp)}this.gun.position.copy(gp);this.gun.quaternion.copy(gq);
  if(this.sk&&this.sr){this.sr.quaternion.copy(Q.s3).multiply(SIRT);this.sr.position.set(-.07,-.02,.185).applyQuaternion(Q.s3).add(P.s3)}
  // --- kollar
  const pR=gi.melee?POZ.yumruk:gi.nade?POZ.bomba:POZ.kabza,pL=gi.melee?POZ.yumruk:gi.pistol?POZ.tabanca:gi.vert?POZ.dik:POZ.destek,cw=Math.max(dk,act,Zm?1:0);
  for(const u of'RL'){const R=u==='R',ps=R?pR:pL,sh=R?sR:sL,fr=R?(D?.r?dp:0):lf,wr=elW(ps,!R).clone().multiplyScalar(1-fr).applyQuaternion(gq).add(R?gp:lt),el=J[R?5:7];let qe=_q.copy(gq).multiply(R?ps.Q:ps.QL).clone();
   ik(sh,wr,UA,FA,R?V(.55,-.8,.22):V(-.62,-.85,.1),el);if(fr>.01){const n=_v3.crossVectors(_v4.subVectors(el,sh),_v5.subVectors(wr,el)).normalize();qe.slerp(basis(_v5,n,_q2).multiply(BFO[u]),fr)}
   if(cw>.01){const qa=K.al('ar'+u,QT()),qf=K.al('fo'+u,QT()),qk=K.al('ha'+u,QT());if(ov){qa.slerp(KU.al('ar'+u,_q),ov);qf.slerp(KU.al('fo'+u,_q),ov);qk.slerp(KU.al('ha'+u,_q),ov)}if(Zm){RX(qa,pt*.8);RX(qf,pt*.8);RX(qk,pt*.8)}const e2=V().copy(OF['fo'+u]).applyQuaternion(qa).add(sh),w2=V().copy(OF['ha'+u]).applyQuaternion(qf).add(e2);wr.lerp(w2,cw);el.lerp(e2,cw);qe.slerp(qk,cw)}
   this.kol(u,sh,el,wr,qe);J[R?6:8].copy(wr)}
 }
 muzzle(o){const m=this.gi?.mz;if(!m)return o.set(0,1.4,-.5).applyMatrix4(this.g.matrixWorld);return o.set(0,m[1]*.001,-m[0]*.001).applyMatrix4(this.gun.matrixWorld)}
 /* ---------- ölünce beden fizikle yıkılır ---------- */
 die(ix,iy,iz,hs){if(this.rag)return;this.sirt('');if(this.bl)this.bl.visible=false;this.g.updateMatrixWorld(true);const P=this.J.map(p=>p.clone().applyMatrix4(this.g.matrixWorld)),v=1/60;P.forEach((p,i)=>{const h=cl((p.y-this.g.position.y)/1.6,0,1);p.o=p.clone();p.o.x-=(ix*(.4+h)+(this.wvx||0)*.8)*v;p.o.z-=(iz*(.4+h)+(this.wvz||0)*.8)*v;p.o.y-=(iy+.25)*v*h;if(hs&&i===2){p.o.x-=ix*2.4*v;p.o.z-=iz*2.4*v;p.o.y-=.8*v}});
  const O=this.O=this.g.position.clone(),w=this.gun.getWorldPosition(V()).sub(O),wq=this.gun.getWorldQuaternion(new T.Quaternion());for(const p of P){p.o.sub(O);p.sub(O)}
  this.rag={P,L:RC.map(([a,b])=>P[a].distanceTo(P[b])),t:0,acc:0,gv:[ix*.6,1.2,iz*.6]};this.g.rotation.set(0,0,0);this.gun.position.copy(w);this.gun.quaternion.copy(wq);this.ragPose()}
 ragStep(dt){const r=this.rag,O=this.O,hw=(x,z)=>hW(x+O.x,z+O.z,O.y+.6)-O.y;r.t+=dt;if(r.t>5)return;r.acc=Math.min(r.acc+dt,.05);const h=1/60,P=r.P;while(r.acc>=h){r.acc-=h;
   for(const p of P){const vx=(p.x-p.o.x)*.992,vy=(p.y-p.o.y)*.996,vz=(p.z-p.o.z)*.992;p.o.copy(p);p.x+=vx;p.z+=vz;p.y+=vy-9.8*h*h}
   for(let n=0;n<7;n++){RC.forEach(([a,b],i)=>{const A=P[a],C=P[b],dx=C.x-A.x,dy=C.y-A.y,dz=C.z-A.z,d=Math.hypot(dx,dy,dz)||1e-4,k=(d-r.L[i])/d*.5;A.x+=dx*k;A.y+=dy*k;A.z+=dz*k;C.x-=dx*k;C.y-=dy*k;C.z-=dz*k});for(const[a,b,m]of RL){const A=P[a],C=P[b],dx=C.x-A.x,dy=C.y-A.y,dz=C.z-A.z,d=Math.hypot(dx,dy,dz)||1e-4;if(d<m){const k=(d-m)/d*.35;A.x+=dx*k;A.y+=dy*k;A.z+=dz*k;C.x-=dx*k;C.y-=dy*k;C.z-=dz*k}}
    P.forEach((p,i)=>{const R=i===0||i===1?.12:i===2?.1:i>8&&i<11?.09:.055,f=hw(p.x,p.z);if(f>p.o.y+.35){p.x=p.o.x;p.z=p.o.z}const g=hw(p.x,p.z);if(p.y<g+R&&g<=p.o.y+.5){p.y=g+R;const m=.45;p.x+=(p.o.x-p.x)*m;p.z+=(p.o.z-p.z)*m}})}
   const g=this.gun;if(!r.gs){r.gv[1]-=9.8*h;const nx=g.position.x+r.gv[0]*h,nz=g.position.z+r.gv[2]*h;if(hw(nx,nz)<=g.position.y+.2){g.position.x=nx;g.position.z=nz}g.position.y+=r.gv[1]*h;g.rotateX(-h*4*(1-Math.min(1,r.t)));const f=hw(g.position.x,g.position.z)+.03;if(g.position.y<f){g.position.y=f;r.gs=1;const y=new T.Euler().setFromQuaternion(g.quaternion,'YXZ').y;g.rotation.set(0,y,Math.PI/2*(Math.random()<.5?1:-1),'YXZ')}}}
  this.ragPose()}
 ragPose(){const p=this.rag.P,P=this.jp,Q=this.jq,r=_v2.subVectors(p[3],p[4]).normalize().clone(),u=V().subVectors(p[1],p[0]).normalize(),f=V().crossVectors(u,r).normalize(),rh=V().subVectors(p[9],p[10]).normalize(),fh=V().crossVectors(u,rh).normalize();
  basis(u,fh,Q.pel).multiply(SPB);P.pel.copy(p[0]);basis(u,f,Q.s3).multiply(SPB);Q.s1.copy(Q.pel).slerp(Q.s3,.35);Q.s2.copy(Q.pel).slerp(Q.s3,.7);['s1','s2','s3'].forEach((k,i)=>P[k].lerpVectors(p[0],p[1],FR[i]));P.nk.copy(p[1]);basis(_v1.subVectors(p[2],p[1]),f,Q.hd).multiply(HDB);Q.nk.copy(Q.s3).slerp(Q.hd,.5);P.hd.copy(OF.hd).applyQuaternion(Q.nk).add(P.nk);
  for(const[U,a,b,c,t,k,n]of[['R',3,5,6,9,11,12],['L',4,7,8,10,13,14]]){Q['cl'+U].copy(Q.s3);P['cl'+U].copy(OF['cl'+U]).applyQuaternion(Q.s3).add(P.s3);this.kol(U,p[a],p[b],p[c],null,f);basis(_v1.subVectors(p[k],p[t]),fh,Q['th'+U]).multiply(THB[U]);P['th'+U].copy(p[t]);const d=_v1.subVectors(p[n],p[k]).normalize().clone();basis(d,fh,Q['sh'+U]).multiply(SHB[U]);P['sh'+U].copy(p[k]);P['ft'+U].copy(p[n]);const q=fh.clone().addScaledVector(d,-fh.dot(d)*.7).normalize();basis(q.multiplyScalar(.16).addScaledVector(d,.05),d.negate(),Q['ft'+U]).multiply(FTB[U]);Q['to'+U].copy(Q['ft'+U]);P['to'+U].copy(OF['to'+U]).applyQuaternion(Q['ft'+U]).add(p[n])}}
 up(){this.rag=null;if(this.bl)this.bl.visible=true;this.g.rotation.set(0,0,0)}
 dispose(){this.g.parent?.remove(this.g);this.mesh.skeleton.dispose()}}
const _v1=V(),_v2=V(),_e=new T.Euler(),_q3b=new T.Quaternion(),SIRT=new T.Quaternion().setFromEuler(new T.Euler(0,0,-.55)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,Math.PI/2,0))).multiply(new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0))),UP_=new T.Vector3(0,1,0),BILEK=new T.Vector3(-.3,.32,-.9).normalize();

/* ---------- birinci şahıs eller ve silah ---------- */
const key=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const a=L[i],b=L[i+1],u=sm((t-a[0])/((b[0]-a[0])||1));return a[1].map((v,k)=>mix(v,b[1][k],u))};
const Z=[0,0,0,0,0,0],SW1=[[0,Z],[.2,[.04,.05,.05,.3,-.4,-.4]],[.42,[-.17,-.02,-.1,.12,.6,.75]],[.58,[-.24,-.09,-.03,.15,.8,1]],[1,Z]],SW2=[[0,Z],[.2,[-.15,.03,.02,.2,.65,.8]],[.44,[.0,-.01,-.13,.05,-.15,-.5]],[.6,[.07,-.06,-.05,.1,-.35,-.75]],[1,Z]],CH=[[0,Z],[.26,[.0,.07,.07,.6,-.05,.0]],[.44,[-.07,-.05,-.1,-.5,.12,.22]],[.6,[-.08,-.14,-.06,-.62,.15,.28]],[1,Z]];
/* kemikli el: pozlar arasında yumuşak geçer. Sol el sağın aynasıdır */
class El{constructor(geo,mat,sol){this.sol=sol;this.b=EKV.map(()=>new T.Bone());const m=this.m=new T.SkinnedMesh(modelGeo(geo),mat);for(const b of this.b)m.add(b);m.frustumCulled=false;m.bind(new T.Skeleton(this.b,EINV),new T.Matrix4());if(sol)m.scale.x=-1;this.a=null;this.W=V();this.Q=QT();this.W0=V();this.Q0=QT()}
 /* ad: poz, tet: tetik parmağı sıkma */
 poz(ad,dt,tet=0,hz=16){const p=POZ[ad],k=this.a?1-Math.exp(-dt*hz):1,q=this.sol?p.QL:p.Q;if(!this.a){this.a=p.a.slice();this.Q0.copy(q)}else for(let i=0;i<21;i++)this.a[i]+=(p.a[i]-this.a[i])*k;elW(p,this.sol);this.W0.lerp(_v3,k);this.Q0.slerp(q,k);
  const a=this.a,B=this.b;for(let f=0;f<5;f++){const o=f?5+(f-1)*4:0;for(let j=0;j<3;j++){const i=1+f*3+j,pb=B[j?i-1:0],b=B[i];b.position.copy(EKV[i]).sub(EKV[j?i-1:0]).applyQuaternion(pb.quaternion).add(pb.position);let g=a[o+j];if(f===1)g+=tet*(j===0?4:j===1?20:12);_q.setFromAxisAngle(EAX[i-1],g*.0174533);if(!j){if(f)_q.premultiply(_q2.setFromAxisAngle(ENV_,a[o+3]*.0174533));else{_q.premultiply(_q2.setFromAxisAngle(ENV_,a[4]*.0174533));_q.premultiply(_q2.setFromAxisAngle(EFV,a[3]*.0174533))}}b.quaternion.copy(pb.quaternion).multiply(_q)}}}
 /* silah uzayındaki yere koy */
 koy(pos,q,gu){this.m.quaternion.copy(q).multiply(this.Q0);this.m.position.copy(this.W0).applyQuaternion(q).add(pos)}}
export class View{
 constructor(){const g=this.g=new T.Group();G.vscene.add(g);this.gun=new T.Group();g.add(this.gun);this.p=['g','mag','bolt'].map(()=>{const m=new T.Mesh();this.gun.add(m);return m});this.h={};this.team='';this.k='';this.spr={z:[0,0],r:[0,0],t:[0,0],x:[0,0],c:[0,0],d:[0,0]};this.o6=[];this.o7=[];this.o2=[];this.rp=-1;this.t=0;this.dr=0;this.sx=this.sy=0;this.ads=0;this.bob=0;this.reset=()=>{this.team=this.k=''};this.sw=-1;this.pt=V();this.out=0;this.ins=-1;
  const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.translate(64,64);for(let i=0;i<9;i++){q.rotate(.7+i*.03);const l=i%2?62:42,r=q.createLinearGradient(0,0,l,0);r.addColorStop(0,'#fffbe8');r.addColorStop(.4,'#ffc766');r.addColorStop(1,'rgba(255,90,10,0)');q.fillStyle=r;q.beginPath();q.moveTo(0,-9);q.lineTo(l,0);q.lineTo(0,9);q.fill()}const r=q.createRadialGradient(0,0,1,0,0,36);r.addColorStop(0,'#fff');r.addColorStop(.4,'rgba(255,225,150,.9)');r.addColorStop(1,'rgba(255,140,30,0)');q.fillStyle=r;q.fillRect(-64,-64,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  View.fm=new T.MeshBasicMaterial({map:t,color:new T.Color(4,3.2,2.2),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});this.fl=new T.Mesh(new T.PlaneGeometry(1,1),View.fm);this.fl.visible=false;this.gun.add(this.fl)}
 arms(team,snow,out){const k=team+snow+(out||'');if(this.team===k)return;this.team=k;for(const q in this.h)this.g.remove(this.h[q].m||this.h[q]);const m=Soldier.mat(team,snow,1,out),l=G.q<2?'l':'',t=team==='CT'?'ct':'t';this.h={R:new El('el'+t+l,m,false),L:new El('el'+t+l,m,true),sR:new T.Mesh(modelGeo('kol'+t+l),m),sL:new T.Mesh(modelGeo('kol'+t+l),m)};this.h.sL.scale.x=-1;for(const q in this.h){const o=this.h[q].m||this.h[q];o.frustumCulled=false;this.g.add(o)}}
 set(k,skin){if(this.k===k&&this.skin===skin)return;const nw=this.k!==k;this.k=k;this.skin=skin;this.i=gunGeo(k);['g','mag','bolt'].forEach((q,n)=>{const m=this.p[n];m.visible=!!this.i[q];m.frustumCulled=false;if(this.i[q]){m.geometry=this.i[q];m.material=gunMat(skin,1,this.i.tx)}m.position.set(0,0,0)});if(nw){this.dr=0;this.sw=-1;this.ins=-1}}
 kick(p,a){const s=this.spr;s.z[1]+=1.9*p*(1-.35*a);s.r[1]+=2.7*p*(1-.7*a);s.t[1]+=(Math.random()-.5)*3.6*p*(1-.6*a);s.x[1]+=(Math.random()-.5)*.4*p*(1-.7*a);this.slide=1;this.fT=.045;this.fl.scale.setScalar(.13+.1*p*Math.random()+.05*p);this.fl.rotation.z=Math.random()*6}
 swing(two,hv){this.sw=0;this.sd=!this.sd;this.two=two||hv;this.hv=hv}
 /* çizelgedeki vuruş anları yayları iter */
 olay(L,p,r){const S=this.spr;for(const[a,z,rr,tt,c,d]of L)if(p<a&&r>=a){S.z[1]+=z;S.r[1]+=rr;S.t[1]+=tt;S.c[1]+=c*.55;S.d[1]+=d*.55}}
 flip(s){this.fs=s;this.dr=Math.min(this.dr,.35)}
 /* o: {spd, ads, reload, rs, empty, dx, dy, crouch, air, throwT, act} */
 step(dt,o){
  this.t+=dt;const i=this.i;if(!i)return;const S=this.spr,n=Math.max(1,Math.ceil(dt*140)),h=dt/n;for(const k in S){const s=S[k],[a,b]=k==='z'?[300,24]:k==='c'||k==='d'?[190,20]:[260,19];for(let j=0;j<n;j++){s[1]+=(-a*s[0]-b*s[1])*h;s[0]+=s[1]*h}}
  this.dr=Math.min(1,this.dr+dt/(i.pistol?.32:.46));this.ads+=(o.ads-this.ads)*Math.min(1,dt*(i.pistol?17:13));const A=sm(this.ads),mv=cl(o.spd/5.5,0,1);this.bob+=dt*(4+o.spd*1.55)*(mv>.05?1:0);this.sx+=(cl(o.dx*.9,-.06,.06)-this.sx)*Math.min(1,dt*9);this.sy+=(cl(o.dy*.9,-.05,.05)-this.sy)*Math.min(1,dt*9);
  const P=i.melee||i.vp?i.vp:i.nade?(i.bomb?[.02,-.24,-.46]:[.15,-.16,-.38]):i.pistol?[.1,-.128,-.43]:[.092,-.138,-.292],ro=i.vr?i.vr:i.bomb?[.35,0,0]:i.nade?[-.1,.2,-.15]:[0,.018,0];
  let x=P[0],y=P[1],z=P[2],rx=ro[0],ry=ro[1],rz=ro[2];if(i.sy){const ez=(i.pistol?-.36:-.215)+(i.sf>100?.105:i.sf>10?.02:0);x=mix(x,0,A);y=mix(y,-i.sy*.001,A);z=mix(z,ez,A);rx=mix(rx,0,A);ry=mix(ry,0,A)}
  const bq=1-A*.88,br=Math.sin(this.t*1.6)*.0022*bq;x+=Math.cos(this.bob)*.0105*mv*bq+this.sx*.32*bq;y+=-Math.abs(Math.sin(this.bob))*.011*mv*bq+br+this.sy*.26*bq-(o.air?.012:0);rz+=Math.cos(this.bob)*.018*mv*bq-this.sx*.8*bq;ry+=this.sx*1.1*bq;rx+=this.sy*1.0*bq+Math.sin(this.t*1.6+.6)*.003*bq;
  z+=S.z[0]*(1-.25*A);rx+=S.r[0]*(1-.55*A);rz+=S.t[0];x+=S.x[0]*(1-.7*A);y+=S.r[0]*.012;const d=1-sm(this.dr);y-=d*.3;rx-=d*.8;rz+=d*.25;ry+=d*.3;
  if(o.lean){rz-=o.lean*.05}
  // yakın dövüş
  if(this.sw>=0){this.sw+=dt/(this.hv?.85:i.two?.62:.46);if(this.sw>=1)this.sw=-1;else{const k=key(this.two?CH:this.sd?SW1:SW2,this.sw);x+=k[0];y+=k[1];z+=k[2];rx+=k[3];ry+=k[4];rz+=k[5]}}
  if(i.nade&&o.throwT>0){const u=o.throwT;x+=.06*u;y+=.05*u;z+=.12*u;rx+=.7*u}
  let bk=null,bkT=0;if(this.ins>=0){const D=BAKIS[bakTur(i)],p=this.ins;this.ins+=dt/D.T;if(this.ins>1||A>.2||o.reload>=0||this.sw>=0||o.spr)this.ins=-1;else{bkT=this.ins;this.olay(D.vur,p,bkT);if(i.melee)bk=iz(D.g,bkT,this.o7);else{const k=iz(D.g,bkT,this.o6);x+=k[0];y+=k[1];z+=k[2];rx+=k[3];ry+=k[4];rz+=k[5]}if(bk){x+=bk[0];y+=bk[1];z+=bk[2]}this.bD=D}}
  if(o.act){y-=.2;rx-=.35}{const f=(v,t,k)=>v+(t-v)*Math.min(1,dt*k);this.spK=f(this.spK||0,o.spr?1:0,o.spr?8:13);this.slK=f(this.slK||0,o.sld?1:0,10);this.clK=f(this.clK||0,o.clb>=0?1:0,14);this.prK=f(this.prK||0,o.prone||0,8);this.ofK=f(this.ofK||0,o.ofh?1:0,10);const s=this.spK,b=Math.sin(this.bob);if(s>.01){const ml=i.melee||i.nade;x+=s*(ml?.02:-.03)+Math.cos(this.bob)*.022*s;y-=s*(ml?.03:.03)-Math.abs(b)*.014*s;rx-=s*(ml?.1:.16);ry+=s*(ml?.1:i.pistol?.35:.72);rz+=s*(.12+b*.05)}if(this.slK>.01){rz+=.3*this.slK;x-=.03*this.slK;y-=.02*this.slK}if(this.clK>.01){y-=.26*this.clK;rx-=.5*this.clK}if(this.prK>.01&&A<.9){rz-=.05*this.prK*(1-A);y+=.012*this.prK*(1-A)+Math.sin(this.bob*.7)*.014*mv*this.prK}if(this.ofK>.01){const q=o.ln<0?-1:1;x+=q*.2*this.ofK;y+=.07*this.ofK;z-=.1*this.ofK;rz-=q*.5*this.ofK}}
  // şarjör değiştirme
  const mag=this.p[1],bolt=this.p[2];mag.position.set(0,0,0);mag.rotation.set(0,0,0);bolt.rotation.set(0,0,0);let bz=null,hid=false,lh=null,lq=0,sl=0,mh=1;const r=o.reload;if(r<0)this.rp=-1;const base=i.lh?V(0,i.lh[1]*.001,-i.lh[0]*.001):V(),mp=i.mg?V(0,i.mg[1]*.001-.015,-i.mg[0]*.001):V();
  if(r>=0&&i.mg){const u=sm(r*7)*sm((1-r)*6);
   if(i.shell&&o.rs){rz+=.42*u;rx+=.12*u;y+=.03*u;const c=o.rs==='shell'?(1-Math.cos(o.shell*6.28))/2:0,port=V(-.004,-.012,-.03);lh=port.clone().lerp(V(-.1,-.16,.04),o.rs==='shell'?1-sm(c*1.1):.8)}
   else if(i.rt){const o_=sm(r/.2)*sm((1-r)/.18),p=sm((r-.3)/.4);
    if(i.rt==='rev'){const k=iz(TOP.g,r,this.o6);this.olay(TOP.vur,this.rp,r);x+=k[0];y+=k[1];z+=k[2];rx+=k[3];ry+=k[4];rz+=k[5];const a=sm((r-.07)/.07)*sm((.82-r)/.05);mag.position.x=-(i.pistol?.032:.045)*a;mag.position.y=-.006*a;const h=iz(TOP.p,r,this.o2),e=sm(iz(TOP.el,r,this.o1||(this.o1=[]))[0]);lh=base.clone().lerp(mp.clone().add(mag.position).add(V(h[0],h[1],h[2])),e);lq=r>.27&&r<.66?1:0}
    else if(i.rt==='break'){rx+=.22*u;rz+=.12*u;y+=.03*u;const a=-.62*o_,py=(i.hin?.[1]??14)*.001,pz=-(i.hin?.[0]??66)*.001;bz=[a,py,pz];hid=r>.24&&r<.5;const b=sm((r-.2)*7)*sm((.85-r)*8);lh=base.clone().lerp(V(-.01,.05,-.03+.06*(1-p)),b)}
    else if(i.rt==='clip'){rx+=.14*u;rz+=.1*u;y+=.015*u;sl=o_;const c=sm((r-.18)*8)*sm((.82-r)*8);lh=base.clone().lerp(V(-.005,.085-.02*Math.sin(p*3.14),-.06),c)}
    else if(i.rt==='bow'){const k=iz(OK.g,r,this.o6);x+=k[0];y+=k[1];z+=k[2];rx+=k[3];ry+=k[4];rz+=k[5];const w=iz(OK.p,r,this.o1||(this.o1=[]))[0];this.okw=w;hid=r<.35;mag.position.set(.15*w,.13*w,.30*w);mag.rotation.x=.5*w;mag.rotation.y=-.35*w}
    else{const f=false;rx+=.12*u;rz+=.3*u;y+=.035*u;x-=.03*u;hid=r<.32;const q=1-sm((r-.32)/.42);mag.position.set(-.06*q,-.16*q,(f?.12:-.16)*q);if(!f){lh=mp.clone().add(mag.position).lerp(base,r<.12?1-sm(r/.12):sm((r-.8)/.18));if(lh.z<-.33){lh.y-=(-.33-lh.z)*.25;lh.z=-.33}}}}
   else{const D=SR[i.pistol?o.empty?'tabbos':'tab':o.empty?'bos':'tufek'],k=iz(D.g,r,this.o6);this.olay(D.vur,this.rp,r);x+=k[0];y+=k[1];z+=k[2];rx+=k[3];ry+=k[4];rz+=k[5];
    /* şarjör yuvasından aşağı, sola ve oyuncuya doğru çıkar; el onunla gider */
    const m=iz(D.m,r,this.o2),L=i.pistol?.2:.27,M=V(-.07*Math.max(0,m[0]-.12),-L*m[0],(i.pistol?.05:.02)*m[0]+.05*Math.max(0,m[0]-.2)),yeni=r>D.giz[0]?1:0;mh=r>D.giz[0]&&r<D.giz[1]?0:1;mag.rotation.x=m[1];mag.rotation.z=-.5*Math.max(0,m[0]-.15);{const c=Math.cos(m[1]),q=Math.sin(m[1]);mag.position.set(M.x,M.y+mp.y-(mp.y*c-mp.z*q),M.z+mp.z-(mp.y*q+mp.z*c))}
    const e=iz(D.el,r,this.o1||(this.o1=[]))[0],el=D.birak&&r<D.birak?V(-.1,-.24,.1).lerp(mp,Math.max(0,1-r/D.birak*1.4)*.4):mp.clone().add(M);lh=base.clone().lerp(el,sm(e));lh.y-=.05*Math.sin(Math.min(1,e)*3.14);lq=D.birak&&r<D.birak?0:e;
    if(D.kol&&r>D.kol[0][0]&&r<D.kol[D.kol.length-1][0]){const b=iz(D.kol,r,this.o2);sl=b[1];const bp=i.pistol?V(-.002,.07,-.012+sl*.03):i.kol?V(i.kol[0]*.001,i.kol[1]*.001,-i.kol[2]*.001+sl*(i.slide||30)*.001):V(-.012,.07,-.02+sl*.05);lh=(r<D.kol[2][0]?lh:base.clone()).lerp(bp,sm(b[0]));lq=lq*(1-b[0])}
    if(i.pistol&&o.empty&&r<D.kol[3][0])sl=1}
  }
  if(r>=0)this.rp=r;
  if(this.slide){this.slide=Math.max(0,this.slide-dt*(i.bolt_||i.shell?0:15));}
  if(i.bolt_||i.slide&&i.shell){if(o.cyc>=0){const c=o.cyc;const b=c<.35?0:c<.6?sm((c-.35)/.25):1-sm((c-.6)/.25);sl=Math.max(sl,cl(b,0,1));if(i.shell)lh=base.clone().add(V(0,0,b*.08));else{const e=sm((c-.15)*7)*sm((.98-c)*7);rz+=.12*e;rx+=.05*e;this.rb=e}}else this.rb=0}else{sl=Math.max(sl,this.slide||0);this.rb=0}
  if(i.pistol&&o.dry&&r<0)sl=1;mag.visible=!!i.mag&&mh>0&&!hid&&!((i.rt==='front'||i.rt==='bow')&&o.dry&&r<0);bolt.position.set(0,0,sl*(i.slide||30)*.001);
  if(bz){for(const m of[bolt,mag]){const c=Math.cos(bz[0]),q=Math.sin(bz[0]);m.rotation.x=bz[0];m.position.set(0,bz[1]-(bz[1]*c-bz[2]*q),bz[2]-(bz[1]*q+bz[2]*c))}}
  if(i.spin!==undefined){this.spA=(this.spA||0)+(o.spin||0)*dt*38;const c=i.spin*.001;bolt.rotation.z=this.spA;bolt.position.set(c*Math.sin(this.spA),c-c*Math.cos(this.spA),0)}
  if(i.fan){const a=(1-sm(this.dr))*7+(this.ins>=0?this.ins*18.85:0);bolt.rotation.z=a}
  if(i.bow){mag.position.z+=sm(A)*.2}
  const fs=this.fs||1;if(this.g.scale.x!==fs&&this.dr>.1)this.g.scale.x=fs;this.g.position.set(0,0,0);const gu=this.gun;gu.position.set(x,y,z);gu.rotation.set(rx,ry,rz,'YXZ');let eq=null,ep=null;if(bk){gu.quaternion.premultiply(_q2.setFromAxisAngle(BILEK,bk[3])).multiply(_q2.setFromAxisAngle(XA,bk[4]));eq=gu.quaternion.clone();ep=gu.position.clone();const tk=bk[5]%1;if(tk>.001){const a=-tk*6.2832,yk=this.bD.halka?.019:.035,c=V(0,yk,0),d=c.clone().applyAxisAngle(XA,a);gu.quaternion.multiply(_q2.setFromAxisAngle(XA,a));gu.position.add(c.sub(d).applyQuaternion(eq))}gu.position.y+=bk[6]}gu.updateMatrix();
  // eller
  const H=this.h,q=eq||gu.quaternion,gp_=ep||gu.position,kn=!!i.melee,R=H.R,L=H.L,tet=i.melee||i.nade?0:cl((this.fT>0?1:0)+(this.slide||0)*.6,0,1);this.tet=mix(this.tet||0,tet,Math.min(1,dt*30));
  const ac_=bk&&this.bD.ac&&this.bD.ac.some((v,n,L)=>n%2===0&&bkT>v&&bkT<L[n+1]);const rp=ac_?'cek':kn?(i.pence?'pence':i.two?'balta':'yumruk'):i.nade&&!i.bomb?'bomba':this.rb>.25?'surgu':'kabza';let lp=lh||base,ln=lq>.4?'sarj':lh?'cek':i.pistol?'tabanca':i.vert?'dik':'destek';if(i.pistol&&!lh&&!i.dual)lp=V();if(i.dual&&!lh){lp=V(-.21,-.004,-.012);ln='kabza'}if(kn){lp=i.shield?V(-.34,-.05,-.1):V(0,-(i.two||0)*.001,0);ln=i.two?'balta':'yumruk'}if(i.bomb){lp=V(-.13,.01,.0);ln='sarj'}
  R.poz(rp,dt,this.tet);L.poz(ln,dt,0,14);const rb_=V();if(i.bow){rb_.set(.012,0,.05+sm(A)*.2+(o.dry?.03:0));if(r>=0&&this.okw)rb_.lerp(V(.17,.13,.36),this.okw)};if(this.rb>.01)rb_.lerp(V(.055,.05,.078+sl*.078),this.rb);const rq=_q3.copy(q);if(i.rh&&!kn){const w=1-(this.rb||0);rb_.y+=i.rh[1]*.001*w;rb_.z-=i.rh[0]*.001*w;rq.multiply(_q2.setFromAxisAngle(XA,i.rh[2]*w))}R.koy(rb_.applyQuaternion(q).add(gp_),rq);L.koy(_v4.copy(lp).applyQuaternion(q).add(gp_),q);R.m.visible=true;L.m.visible=!(i.nade&&!i.bomb)&&!(kn&&!i.two&&!i.shield);
  const elbow=(s,hm,e)=>{const w=hm.position,dd=e.sub(w).normalize();s.position.copy(w).addScaledVector(dd,-.012);s.quaternion.setFromUnitVectors(BK,dd);s.visible=hm.visible};
  elbow(H.sR,R.m,kn?V(.27+x*.3,-.37+y*.3,.12):V(.24+x*.4,-.40,.16));elbow(H.sL,L.m,kn?V(-.2,-.42,.08):V(-.27,-.42,.06));
  this.fT=(this.fT||0)-dt;this.fl.visible=this.fT>0&&!!i.mz&&!o.sil;if(i.mz)this.fl.position.set(0,i.mz[1]*.001,-(i.mz[0]+25)*.001);G.vfl.intensity=this.fl.visible?2.2:0;G.vfl.position.set(x,y+.08,z-.55)}
 muzzle(o){const m=this.i?.mz;if(!m)return null;o.set(0,m[1]*.001,-m[0]*.001).applyMatrix4(this.gun.matrix);o.x*=this.g.scale.x;const k=Math.tan(G.cam.fov*Math.PI/360)/Math.tan(G.vcam.fov*Math.PI/360);o.x*=k;o.y*=k;return o.applyMatrix4(G.cam.matrixWorld)}}
