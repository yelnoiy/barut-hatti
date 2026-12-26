// Hazır hayvan modelleri: kedi (DreamNoms), martı (Dayvable), güvercin (Dragon_monkey). Üçü de CC BY 4.0, kaynaklar THIRD-PARTY.md içinde.
// hayvan.bin: tools/modeller/hayvan içindeki betiklerle üretilir. Metre ölçüsünde, ileri -z.
import * as T from 'three';
import {G} from './gfx.js';
let H=null,buf,bas;
export async function hayvanYukle(){try{const r=await fetch(new URL('../hayvan.bin',import.meta.url));if(!r.ok)return;buf=await r.arrayBuffer();const n=new DataView(buf).getUint32(0,true);H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));bas=4+n;for(const k of['kedi','marti'])iskelet(H[k])}catch{H=null}}
export const hayvanVar=()=>!!H;
const TT={f:Float32Array,h:Int16Array,H:Uint16Array,B:Uint8Array},al=a=>new TT[a[2]](buf,bas+a[0],a[1]);
function iskelet(m){m.nb=m.bone.length;m.ua=m.bone.map(b=>b[1]);m.bq=m.bone.map(b=>new T.Quaternion(b[5],b[6],b[7],b[8]).normalize());m.bp=m.bone.map(b=>new T.Vector3(b[2],b[3],b[4]));m.inv=m.bq.map((q,i)=>new T.Matrix4().compose(m.bp[i],q,new T.Vector3(1,1,1)).invert());m.ad={};m.bone.forEach((b,i)=>m.ad[b[0].replace(/_\d+$/,'')]=i);
 m.clip={};for(const k of m.k){const c=m.clip[k.ad]={f:k.f,s:k.s,r:al(k.r),x0:al(k.x0),x:k.har.length?al(k.x):null,har:k.har}}}
/* ---------- geometri ---------- */
const gc={};
/* göz, bebek ve bıyık renkleri kaplamanın boş köşesindeki dört kareden okunur */
const KU={'material':0,'Pupils.001':1,'Whiskers':2},KS=40/1024;
function geo(k){if(gc[k])return gc[k];const m=H[k],g=new T.BufferGeometry(),u=al(m.u).slice(),I=al(m.i);for(const[s,n,ad]of m.gr)if(KU[ad]!==undefined&&k==='kedi')for(let i=s;i<s+n;i++){u[I[i]*2]=1-KS*(KU[ad]+.5);u[I[i]*2+1]=1-KS*.5}
 g.setAttribute('position',new T.BufferAttribute(al(m.p),3));g.setAttribute('normal',new T.BufferAttribute(al(m.n),3,true));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('skinIndex',new T.BufferAttribute(al(m.j),4));g.setAttribute('skinWeight',new T.BufferAttribute(al(m.w),4,true));g.setIndex(new T.BufferAttribute(I,1));return gc[k]=g}
/* ---------- kaplama: tek resimden altı ayrı kedi ---------- */
/* tür: [koyu, ana, açık, beyaz, göz, çizgi gücü] */
export const POST=[['#2a1c12','#7d6146','#b79a78','#e6dccb','#9ab04a',.75],['#5b2f14','#b06a34','#d9a56c','#f3e9da','#c8a030',.6],['#0c0b0c','#1b1a1b','#2b2929','#3a3736','#c8b42c',0],['#5a4a3a','#cfc4b2','#ebe4d6','#f6f2ea','#6f9ab8',0],['#1f1f20','#67655f','#9c978c','#dcd8cf','#a2b84c',.8],['#231a16','#8d7864','#cdbca3','#e9e0d0','#7aa85a',.25]];
let img=null;const tc={};
function kediTex(i){if(tc[i])return tc[i];const S=G.q<1?256:G.q<2?512:1024,c=document.createElement('canvas');c.width=c.height=S;const t=tc[i]=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=4;const x=c.getContext('2d',{willReadFrequently:true}),h=v=>[1,3,5].map(k=>parseInt(v.slice(k,k+2),16)),P=POST[i].slice(0,5).map(h);x.fillStyle=POST[i][1];x.fillRect(0,0,S,S);
 const yap=()=>{x.drawImage(img,0,0,S,S);const d=x.getImageData(0,0,S,S),a=d.data;let s=i*77+5;for(let p=0;p<a.length;p+=4){const r=a[p],g=a[p+1],b=a[p+2],L=.35*r+.5*g+.15*b,mn=Math.min(r,g,b);let c0,c1,u;if(L<6){c0=c1=P[1];u=0}else if(mn>90||b>120){c0=P[2];c1=P[3];u=Math.min(1,(mn-60)/130)}else if(L<88){c0=P[0];c1=P[1];u=Math.max(0,(L-26)/62)}else{c0=P[1];c1=P[2];u=Math.min(1,(L-88)/36)}u=u*u*(3-2*u);s=(s*16807)%2147483647;const n=.95+.1*(s/2147483647);for(let k=0;k<3;k++)a[p+k]=(c0[k]+(c1[k]-c0[k])*u)*n}x.putImageData(d,0,0);
  const K=Math.round(KS*S);[POST[i][4],'#050505','#e9e6df'].forEach((f,k)=>{x.fillStyle=f;x.fillRect(S-K*(k+1),S-K,K,K)});t.needsUpdate=true};
 if(img?.complete&&img.naturalWidth)yap();else{if(!img){img=new Image;img.src=new URL('../tex/kedi.webp',import.meta.url).href}img.addEventListener('load',yap,{once:true})}return t}
const mc={};
/* tüy: ince teller, sırt ve bacaklarda tekir çizgisi, kenarda yumuşak ışık */
export function kediMat(i){if(mc[i])return mc[i];const o={map:kediTex(i)},lo=G.q<1,m=mc[i]=lo?new T.MeshLambertMaterial(o):new T.MeshStandardMaterial({...o,roughness:.92,metalness:0,envMapIntensity:.6});if(!lo)m.onBeforeCompile=s=>{s.uniforms.cz={value:POST[i][5]};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRp=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRp;uniform float cz;float kh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float kn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}')
   .replace('#include <map_fragment>',`#include <map_fragment>
 {float tu=step(vMapUv.y,.955)+step(vMapUv.x,.87);if(tu>.5){vec3 p=vRp;float w=kn(p*24.),h=kn(vec3(p.x*620.,p.y*620.,p.z*120.))*.6+kn(vec3(p.x*230.,p.y*230.,p.z*46.))*.4;diffuseColor.rgb*=.72+.56*h;
  float bc=smoothstep(.17,.09,p.y),z=mix(p.z*92.+abs(p.x+.009)*34.,p.y*150.,bc)+w*4.2,q=smoothstep(.18,.62,sin(z))*smoothstep(-.30,-.16,p.z)*smoothstep(.02,.05,p.y);float kb=smoothstep(.10,.03,length(vec2(p.x+.009,(p.y-.17)*.8)));
  diffuseColor.rgb*=1.-cz*.62*q*(1.-kb*.7)*(1.-smoothstep(.55,.85,dot(diffuseColor.rgb,vec3(.33))));}}`)};m.customProgramCacheKey=()=>'tuy';return m}
let gm=null;export const martiMat=()=>{if(gm)return gm;const t=new T.TextureLoader().load(new URL('../tex/marti.webp',import.meta.url).href);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=4;return gm=G.q<1?new T.MeshLambertMaterial({map:t,side:T.DoubleSide}):new T.MeshStandardMaterial({map:t,roughness:.75,metalness:0,side:T.DoubleSide})};
/* ---------- iskeletli örnek ---------- */
const Q=()=>new T.Quaternion(),qa=Q(),qb=Q(),va=new T.Vector3();
/* klibi t anında örnekler; R: nb*4, X: nb*3 */
function ornek(m,ad,t,dong,R,X){const c=m.clip[ad],n=m.nb;let f=t/c.s*(c.f-1);f=dong?((f%(c.f-1))+c.f-1)%(c.f-1):Math.max(0,Math.min(c.f-1.0001,f));const a=Math.floor(f),b=Math.min(c.f-1,a+1),u=f-a,A=a*n*4,B=b*n*4,r=c.r;for(let i=0;i<n;i++){const o=i*4;let d=0;for(let k=0;k<4;k++)d+=r[A+o+k]*r[B+o+k];const s=d<0?-u:u;let l=0;for(let k=0;k<4;k++){const v=r[A+o+k]*(1-u)+r[B+o+k]*s;R[o+k]=v;l+=v*v}l=1/Math.sqrt(l||1);for(let k=0;k<4;k++)R[o+k]*=l}
 X.set(c.x0);const h=c.har,w=h.length;for(let j=0;j<w;j++)for(let k=0;k<3;k++){const p=c.x[(a*w+j)*3+k];X[h[j]*3+k]=p+(c.x[(b*w+j)*3+k]-p)*u}}
const kar=(R,X,R2,X2,u,n)=>{if(u<=0)return;for(let i=0;i<n;i++){const o=i*4;let d=0;for(let k=0;k<4;k++)d+=R[o+k]*R2[o+k];const s=d<0?-u:u;let l=0;for(let k=0;k<4;k++){const v=R[o+k]=R[o+k]*(1-u)+R2[o+k]*s;l+=v*v}l=1/Math.sqrt(l||1);for(let k=0;k<4;k++)R[o+k]*=l;for(let k=0;k<3;k++)X[i*3+k]+=(X2[i*3+k]-X[i*3+k])*u}};
export class Hayvan{constructor(k,mat){const m=this.k=H[k],n=m.nb;this.b=m.bone.map(()=>new T.Bone());m.ua.forEach((u,i)=>{if(u>=0)this.b[u].add(this.b[i])});this.m=new T.SkinnedMesh(geo(k),mat);this.m.add(this.b[0]);this.m.bind(new T.Skeleton(this.b,m.inv),new T.Matrix4());this.m.boundingSphere=new T.Sphere(new T.Vector3(0,.2,0),.9);this.R=new Float32Array(n*4);this.X=new Float32Array(n*3);this.R2=new Float32Array(n*4);this.X2=new Float32Array(n*3)}
 poz(ad,t,dong=true){ornek(this.k,ad,t,dong,this.R,this.X)}
 kat(ad,t,u,dong=true){if(u<=0)return;ornek(this.k,ad,t,dong,this.R2,this.X2);kar(this.R,this.X,this.R2,this.X2,Math.min(1,u),this.k.nb)}
 yaz(){const{R,X}=this;for(let i=0;i<this.k.nb;i++){const b=this.b[i];b.quaternion.set(R[i*4],R[i*4+1],R[i*4+2],R[i*4+3]);b.position.set(X[i*3],X[i*3+1],X[i*3+2])}}
 /* kemiği gövde eksenlerinde döndürür (duruşun üstüne): x öne eğme, y dönme, z yana yatma */
 don(ad,x,y=0,z=0){const i=this.k.ad[ad],b=this.b[i],u=this.k.ua[i];dq.setFromEuler(de.set(x,y,z,'YXZ'));/* üst kemiğin gövdeye göre dönüşü */qa.identity();for(let p=u;p>=0;p=this.k.ua[p])qa.premultiply(this.b[p].quaternion);qb.copy(qa).invert().multiply(dq).multiply(qa);b.quaternion.premultiply(qb)}
 /* kemiği dosyadaki düz duruşa yaklaştırır */duz(ad,u){const i=this.k.ad[ad],B=this.k.bq;this.b[i].quaternion.slerp(qa.copy(B[this.k.ua[i]]).invert().multiply(B[i]),u)}
 yer(ad,o){const L=[];for(let p=this.k.ad[ad];p>=0;p=this.k.ua[p])L.push(p);o.set(0,0,0);for(const p of L)o.applyQuaternion(this.b[p].quaternion).add(this.b[p].position);return o}
 donus(ad,o){o.identity();for(let p=this.k.ad[ad];p>=0;p=this.k.ua[p])o.premultiply(this.b[p].quaternion);return o}
 /* patiler bağımsız kemik: bacak elle döndürülünce bileği izler */
 takip(son){const A=[['ArmL','PawL'],['ArmR','PawR'],['HeelL','FootL'],['HeelR','FootR']];this.T_||(this.T_=A.map(()=>({q:Q(),p:new T.Vector3()})));A.forEach(([a,b],i)=>{const t=this.T_[i],B=this.b[this.k.ad[b]],r=this.b[0];if(!son){this.donus(a,qa).invert();this.donus(b,t.q).premultiply(qa);this.yer(b,t.p).sub(this.yer(a,va)).applyQuaternion(qa)}else{this.donus(a,qa);this.yer(a,va);qb.copy(r.quaternion).invert();B.quaternion.copy(qb).multiply(qa).multiply(t.q);B.position.copy(t.p).applyQuaternion(qa).add(va).sub(r.position).applyQuaternion(qb)}})}
 dispose(){this.m.skeleton.dispose()}}
const dq=Q(),de=new T.Euler();
/* ---------- güvercin: gövde, açık kanat ve kapalı kanat ---------- */
let gg=null;const li=h=>new T.Color(h).toArray();
export function guvGeo(){if(gg)return gg;const m=H.guv,p=al(m.p).slice(),I=al(m.i).slice(),n=p.length/3,c=new Float32Array(n*3),mx=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),st=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},go=li('#6b727c'),ko=li('#3a4049'),ye=li('#2c5248'),mo=li('#5a3f57'),kr=li('#26282d'),ay=li('#a5432f'),ga=li('#2b2a2c');
 const boya=(x,y,z,i)=>{let q=mx(go,mx(ko,go,.35),st(.17,.2,y));if(z<-.055){q=mx(q,mx(mo,ye,st(.135,.165,y+.012*Math.sin(x*90))),st(.115,.14,y)*st(-.05,-.075,z)*(1-st(.185,.2,y)));q=mx(q,ko,st(.185,.2,y))}if(z>.115)q=mx(q,kr,st(.125,.142,z)*(1-st(.158,.162,z)*.35));if(y<.058&&Math.abs(x)>.004&&z<.05)q=ay;if(z<-.142)q=ga;return q};
 for(let i=0;i<n;i++)c.set(boya(p[i*3],p[i*3+1],p[i*3+2]),i*3);
 /* iris */const P=[...p],C=[...c],J=[...I];const top=(x,y,z,a,b,d,cf,N=12,M=8,rx=0)=>{const o=P.length/3,ca=Math.cos(rx),sa=Math.sin(rx);for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const h=i/N*6.2832,v=(j/M-.5)*3.1416,X=Math.cos(v)*Math.cos(h),Y=Math.sin(v),Z=Math.cos(v)*Math.sin(h),yy=Y*b,zz=Z*d;P.push(x+X*a,y+yy*ca-zz*sa,z+yy*sa+zz*ca);C.push(...(typeof cf==='function'?cf(X,Y,Z):cf))}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const s=o+j*(N+1)+i,t=s+N+1;J.push(s,t,s+1,s+1,t,t+1)}};
 /* gözler ve sırtta kapalı kanatlar için boşluğu örten omuz */
 let hx=0;for(let i=0;i<n;i++)if(p[i*3+1]>.196&&p[i*3+2]<-.105&&p[i*3+2]>-.135)hx=Math.max(hx,Math.abs(p[i*3]));for(const s of[-1,1]){top(s*hx*.9,.205,-.122,.0035,.0048,.0048,[.72,.2,.03],8,6);top(s*(hx*.9+.0022),.205,-.122,.0022,.0024,.0024,[.01,.01,.01],6,4)}
 top(0,.148,-.045,.04,.026,.05,go,10,6,-.5);const mk=(P_,C_,J_)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setAttribute('color',new T.Float32BufferAttribute(C_,3));g.setIndex(J_);g.computeVertexNormals();return g};const gv=mk(P,C,J);
 /* kapalı kanat: omuzdan kuyruğun üstüne uzanan, iki koyu bantlı */const kp=[],kc=[],ki=[];{const L=G.q<1?10:20,W=G.q<1?6:10;for(const s of[-1,1]){const o=kp.length/3;for(let i=0;i<=L;i++)for(let j=0;j<=W;j++){const u=i/L,w=j/W*2-1,en=.046*Math.pow(Math.sin(Math.min(1,u*1.25+.12)*1.5708),.6)*(1-st(.45,1.02,u)*.93),z=-.078+u*.205,y=.146-u*.052-u*u*.012,a=w*1.15,X=.03*(1-st(.5,1,u)*.55)+.018*Math.cos(a)*(1-u*.5);kp.push(s*X,y-Math.sin(a)*en*(w>0?1.05:.75)+.006,z+Math.max(0,w)*.012);const b=u>.52&&u<.6||u>.70&&u<.775?1:0,uc=st(.82,.9,u);kc.push(...mx(mx(mx(go,[.32,.34,.38],.25*Math.sin(u*60+w*2)*.5+.12),kr,b*(w>-.75?1:0)),kr,uc))}for(let i=0;i<L;i++)for(let j=0;j<W;j++){const a=o+i*(W+1)+j,b=a+W+1;s>0?ki.push(a,b,a+1,b,b+1,a+1):ki.push(a,a+1,b,b,a+1,b+1)}}}const kap=mk(kp,kc,ki);
 /* açık kanat: modelin kanat izdüşümü */const ka=m.ka.filter(q=>q[0]>.03),wp=[],wc=[],wi=[],M=5,x0=ka[0][0],xl=ka.at(-1)[0]-x0;ka.forEach(([x,z0,z1,ya,yu],i)=>{const u=(x-x0)/xl;for(let j=0;j<=M;j++){const w=j/M;wp.push(x-x0,(yu-ka[0][4])*(1-w*.55)+Math.sin(w*3.14)*.008*(1-u),z0+(z1-z0)*w+.03);wc.push(...(u>.86||w>.92?kr:u>.2&&u<.62&&(w>.5&&w<.62||w>.76&&w<.86)?kr:mx(go,[.42,.44,.48],.35*(1-w)*(.6+.4*Math.sin(u*90)))))}});for(let i=0;i<ka.length-1;i++)for(let j=0;j<M;j++){const s=i*(M+1)+j,t=s+M+1;wi.push(s,s+1,t,t,s+1,t+1,s,t,s+1,t,t+1,s+1)}const gk=mk(wp,wc,wi),nr=gk.attributes.normal;for(let i=0;i<nr.count;i++)nr.setXYZ(i,0,1,0);return gg={gv,gk,kap}}
export function hayvanSil(){for(const k in mc){mc[k].dispose();delete mc[k]}for(const k in tc){tc[k].dispose();delete tc[k]}gm=gg=null}
