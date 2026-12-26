// Yere serpilen küçük ayrıntılar: çakıl, kuru yaprak, dal, kâğıt ve kozalak. Yalnız görüntüdür; tek çizimde toplanır, uzakta çizilmez.
import * as T from 'three';
import {G} from './gfx.js';
import {MAP,N,K,H,hW,roofAt} from './world.js';
import {mergeGeometries} from '../vendor/jsm/utils/BufferGeometryUtils.js';
const S=3,GE={};let L=[],mt=null;
/* aynı harita aynı görünür: tohumlu sıra */
const zar=t=>()=>{t|=0;t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296};
const tas=(sd,d)=>{const R=zar(sd),g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,m=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();if(!m.has(k))m.set(k,.72+R()*.5);const s=m.get(k);p.setXYZ(i,p.getX(i)*s,p.getY(i)*s*.62,p.getZ(i)*s*.86)}g.deleteAttribute('uv');g.computeVertexNormals();return g};
const yaprak=()=>{const g=new T.BufferGeometry(),P=[],w=[0,.32,.46,.36,.0],kv=[.10,.03,.0,.05,.16];for(let i=0;i<4;i++){const a=[-1+i*.5,kv[i],w[i]],b=[-.5+i*.5,kv[i+1],w[i+1]];for(const s of[1,-1]){const A=[a[0],a[1],0],B=[b[0],b[1],0],C=[b[0],b[1]+.10*w[i+1]*2,s*b[2]],D=[a[0],a[1]+.10*w[i]*2,s*a[2]];const q=s>0?[A,D,C,A,C,B]:[A,C,D,A,B,C];for(const v of q)P.push(...v)}}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g};
const dal=()=>{const a=new T.CylinderGeometry(.05,.075,2,5,1).rotateZ(Math.PI/2),b=new T.CylinderGeometry(.03,.045,.8,4,1).rotateZ(1.0).translate(.35,.1,.12);const g=mergeGeometries([a,b].map(x=>{x=x.toNonIndexed();x.deleteAttribute('uv');return x}));return g};
const kagit=()=>{const g=new T.PlaneGeometry(1.4,1,4,3).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.05+.13*Math.sin(p.getX(i)*3.1+p.getZ(i)*1.7)*Math.cos(p.getZ(i)*2.9));g.deleteAttribute('uv');g.computeVertexNormals();return g};
const TUR={tas0:()=>tas(3,1),tas1:()=>tas(11,0),yaprak,dal,kagit};
/* zemine göre karışım: [tür, pay, en küçük, en büyük boy, renkler] */
const KAR={sand:[['tas0',.5,.018,.085,['#c9ab82','#a98a66','#8d7558']],['tas1',.42,.012,.04,['#d4bb95','#9c7f5e']],['dal',.08,.09,.2,['#8a6b48','#a58862']]],
 pave:[['tas1',.4,.01,.035,['#9a9388','#77716a','#b3aa9b']],['yaprak',.42,.035,.07,['#8a5a24','#a8762c','#6b4a22','#7d6a2c']],['kagit',.05,.06,.12,['#d8d2c4','#c4bda9']],['dal',.13,.05,.13,['#6a5238','#4e3d2b']]],
 asphalt:[['tas1',.62,.008,.032,['#6e6a64','#8a857c','#4e4b47']],['kagit',.1,.05,.12,['#d8d2c4','#b9b4a6','#c9a25a']],['yaprak',.28,.03,.06,['#8a5a24','#6b4a22','#7d6a2c']]],
 concrete:[['tas1',.78,.008,.035,['#8f8a80','#a9a397','#6b675f']],['kagit',.1,.05,.12,['#d8d2c4','#b9b4a6']],['dal',.12,.04,.1,['#6a5238']]],
 grass:[['yaprak',.42,.03,.07,['#a8762c','#8a5a24','#b88a34','#6b5a22']],['tas0',.3,.03,.11,['#8d8a80','#6e6c62','#a19c8c']],['dal',.28,.09,.26,['#6a5238','#7d6448']]],
 soil:[['tas0',.5,.02,.09,['#8a7660','#a08c74','#6e5e4c']],['tas1',.28,.012,.04,['#9a866c','#7a6853']],['dal',.14,.07,.2,['#6a5238']],['yaprak',.08,.03,.06,['#8a5a24']]],
 snow:[['tas0',.55,.02,.075,['#8f969c','#6e757b']],['dal',.45,.08,.22,['#4e3d2b','#5e4a34']]]};
KAR.stone=KAR.pave;KAR.beton2=KAR.concrete;KAR.adobe=KAR.sand;
const malz=()=>mt||(mt=G.q>1?new T.MeshStandardMaterial({roughness:.93,side:T.DoubleSide,flatShading:false}):new T.MeshLambertMaterial({side:T.DoubleSide}));
export function serpSil(){for(const q of L)for(const m of q.m){m.removeFromParent();m.dispose()}L=[];mt?.dispose();mt=null}
export function serp(grup,st){serpSil();const yog=[0,.35,1,1.7][G.q];if(!yog||G.big||!MAP)return;const u=[],R=zar(N*7919+(MAP.id_||'').length*131+(MAP.id_||'a').charCodeAt(0));
 const B={},BL=5,o=new T.Object3D(),c=new T.Color(),up=new T.Vector3();
 for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){const i=z*N+x;if(K[i])continue;const X=x*S,Z=z*S,ort=roofAt(X+1.5,Z+1.5),zem=ort?st.floor:st.yard||st.floor,kr=KAR[zem];if(!kr||ort&&G.ic)continue;
  /* duvar dibinde sık, açıkta seyrek */const kom=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>K[(z+b)*N+x+a]),say=(kom.length?16:6)*yog*(.5+R());
  for(let n=0;n<say;n++){let px=X+R()*S,pz=Z+R()*S;if(kom.length&&R()<.7){const[a,b]=kom[R()*kom.length|0],d=R()**2*1.1+.06;if(a)px=a>0?X+S-d:X+d;else pz=b>0?Z+S-d:Z+d}
   let r=R(),k=kr[0];for(const q of kr){k=q;if((r-=q[1])<0)break}
   const y=hW(px,pz);if(!(y>-1&&Math.abs(y-H[i])<.4))continue;const s=k[2]*1.5+(k[3]*1.25-k[2])*R()**1.5,key=(x/BL|0)+','+(z/BL|0)+','+k[0];
   c.set(k[4][R()*k[4].length|0]).multiplyScalar(.75+R()*.45);(B[key]||(B[key]=[])).push([px,y+(k[0][0]==='t'?s*.22:k[0]==='dal'?s*.06:.006),pz,s,R()*6.283,(R()-.5)*(k[0]==='yaprak'?.5:.25),c.r,c.g,c.b])}}
 const M={};for(const key in B){const[a,b,t]=key.split(','),V=B[key],m=new T.InstancedMesh(GE[t]||(GE[t]=TUR[t]()),malz(),V.length);V.forEach((v,i)=>{o.position.set(v[0],v[1],v[2]);o.rotation.set(v[5],v[4],v[5]*.7);o.scale.setScalar(v[3]);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setRGB(v[6],v[7],v[8]))});m.receiveShadow=true;m.castShadow=false;m.userData.ort=1;m.userData.serp=1;m.computeBoundingSphere();grup.add(m);const k=a+','+b;(M[k]||(M[k]={x:(+a+.5)*BL*S,z:(+b+.5)*BL*S,m:[]})).m.push(m)}L=Object.values(M)}
let n=0;G.serpKare=()=>{if(!L.length||n++%10)return;const p=G.cam.position,uz=[0,22,34,48][G.q]+(G.scale<.8?-10:0);for(const q of L){const g=Math.hypot(q.x-p.x,q.z-p.z)<uz+10;for(const m of q.m)m.visible=g}};
