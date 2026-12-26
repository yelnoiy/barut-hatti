// Kale kuşatmasının koçbaşı ve mancınığı: kusatma.bin (yapımcıları THIRD-PARTY.md'de). Kütük zincirlerinde sallanır, mancınığın kolu bocurgatla geri gerilir.
import {G,T,aTex} from './gfx.js';
import {S} from './game.js';
import {play} from './audio.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,yum=t=>{t=cl(t,0,1);return t*t*(3-2*t)},sn=Math.sin,cs=Math.cos;
let D,buf,bas;export async function kusatmaYukle(){try{buf=await(await fetch(new URL('../kusatma.bin',import.meta.url))).arrayBuffer();const n=new DataView(buf).getUint32(0,true);D=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));bas=4+n}catch(e){D=null;console.warn('kuşatma modeli yüklenemedi',e)}}
const gc={};function geo(k,p){const id=k+p;if(gc[id])return gc[id];const g=new T.BufferGeometry(),m=D?.[k]?.[p];if(!m)return g;const n=m.n,P=new Int16Array(buf,bas+m.P,n*3),N=new Int8Array(buf,bas+m.N,n*3),U=new Uint16Array(buf,bas+m.U,n*2),q=new Float32Array(n*3),r=new Float32Array(n*3),u=new Float32Array(n*2),s=m.s/32767,w=m.us||[0,0,1,1];for(let i=0;i<n*3;i++){q[i]=P[i]*s;r[i]=N[i]/127}for(let i=0;i<n*2;i++)u[i]=w[i%2]+U[i]/65535*w[2+i%2];
 for(const[a,b,c]of[['position',q,3],['normal',r,3],['uv',u,2]])g.setAttribute(a,new T.BufferAttribute(b,c));g.setIndex(new T.BufferAttribute((m.w===4?new Uint32Array(buf,bas+m.I,m.i):new Uint16Array(buf,bas+m.I,m.i)).slice(),1));return gc[id]=g}
const RK={koc:['#7a5a3a',1.25],kocd:['#6b6f76',1.1],koct:['#6a4d33',1.2],man:['#7a5c3c',1.15]},mc={};
function mat(k){const y=G.q<1,id=k+y;if(mc[id])return mc[id];const m=mc[id]=y?new T.MeshLambertMaterial({color:RK[k][0],side:T.DoubleSide}):new T.MeshStandardMaterial({color:RK[k][0],side:T.DoubleSide,roughness:.85});const q=y?['c']:['c','n','m'];Promise.all(q.map(a=>new Promise(o=>aTex('v_'+k+'_'+a,a==='c',o)))).then(()=>{const t=a=>{const x=aTex('v_'+k+'_'+a,a==='c');x.wrapS=x.wrapT=T.RepeatWrapping;x.needsUpdate=true;return x};m.map=t('c');m.color.set('#fff').multiplyScalar(RK[k][1]);if(!y){m.normalMap=t('n');m.roughnessMap=t('m');m.roughness=1;if(k==='kocd'){m.metalnessMap=t('m');m.metalness=.85}}m.needsUpdate=true});return m}
const ek=(p,g,k,x=0,y=0,z=0,sh=1)=>{const m=new T.Mesh(g,mat(k));m.castShadow=!!sh&&G.q>0;m.receiveShadow=true;m.position.set(x,y,z);p.add(m);return m},gr=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const gz={},bir=(k,f)=>gz[k]||(gz[k]=f());
/* ---------- koçbaşı ---------- */
const KO=1.15,ZN=[['za',2.244,1.804,.69],['zb',2.684,-.011,.88],['zc',2.684,-1.727,.88]],KY=1.276;
const bas_=()=>bir('bas',()=>new T.LatheGeometry([[0,.4],[.1,.395],[.17,.36],[.2,.29],[.215,.2],[.3,.15],[.325,.1],[.325,-.2],[.3,-.24]].map(p=>new T.Vector2(...p)),26).rotateX(-Math.PI/2));
export const kocbasi={n:'',kur(){const g=new T.Group(),u=g.userData={s:0,o:0,ov:0,hz:0},a=gr(g);a.scale.setScalar(KO);ek(a,geo('koc','g'),'koc');ek(a,geo('koc','gd'),'kocd');ek(a,geo('koc','gr'),'koct');ek(a,geo('koc','gr'),'koct',.143);
  u.w=[-1.1605,1.3035].flatMap((x,i)=>[-1.771,1.771].map(z=>{const w=gr(a,x,.407,z),m=ek(w,geo('koc','tkr'),'koct');if(i)m.rotation.y=Math.PI;return w}));
  u.k=gr(a,0,KY,0);ek(u.k,geo('koc','kut'),'koc');ek(u.k,geo('koc','kutd'),'kocd');ek(u.k,bas_(),'kocd',0,-.025,-2.62);u.z=ZN.map(([k,y,z])=>ek(a,geo('koc',k),'kocd',0,y,z,0));return g},
 ad(g,q,dt){const u=g.userData;dt=Math.min(dt,.05);u.zz=u.zz===undefined||Math.abs(u.zz-q.z)>3?q.z:u.zz+(q.z-u.zz)*Math.min(1,dt*8);g.position.z=u.zz;const v=u.pz===undefined?0:u.zz-u.pz;u.pz=u.zz;for(const w of u.w)w.rotation.x+=v/(.415*KO);
  /* araba hızlanıp durdukça kütük kendi sallanır */const hz=dt>0?v/dt:0,iv=dt>0?(hz-u.hz)/dt:0;u.hz+=(hz-u.hz)*Math.min(1,dt*10);u.ov+=(cl(iv,-9,9)*.12-9*u.o-1.1*u.ov)*dt;u.o=cl(u.o+u.ov*dt,-.2,.2);
  /* vuruş: ağır ağır geri çekilir, bırakılır, .42 saniyede kapıya çarpıp geri teper */const t=S.time-(q.v||-9);let s;if(t<.26)s=-.62*yum(t/.26);else if(t<.42)s=-.62+1.04*((t-.26)/.16)**1.7;else if(t<2.6){const w=t-.42;s=(.42-.1*yum(w/.05))*cs(w*3.6)*Math.exp(-w*1.15)-(w<.3?.05*sn(w*52)*Math.exp(-w*14):0)}else s=0;if(t<2.6)u.o*=.9;else s+=u.o;
  s/=KO;const R=.9,y=R-Math.sqrt(R*R-Math.min(.7,s*s));u.k.position.set(0,KY+y,-s);u.k.rotation.x=s*.045+(t>.42&&t<.8?.012*sn((t-.42)*60)*Math.exp(-(t-.42)*9):0);u.z.forEach((m,i)=>{const L=ZN[i][3],h=L-y;m.rotation.x=Math.atan2(s,h);m.scale.y=Math.hypot(s,h)/L});
  g.children[0].rotation.x=t>.42&&t<1?.014*sn((t-.42)*30)*Math.exp(-(t-.42)*7):0;
  if(Math.abs(v)>.001&&(u.s-=dt)<0){u.s=.5;play('slide',.35,[q.x,.5,q.z],{far:40,r:.5})}}};
/* ---------- mancınık ---------- */
const MA=1.1,GER=.8,PV=[0,.9675,-.5375],TA=[0,.98,1.72],IPN=[2.02,1.0];/* mil, bocurgat, kolda ipin bağlandığı yer */
const tamb=()=>bir('tamb',()=>new T.CylinderGeometry(.13,.13,2.36,16).rotateZ(Math.PI/2)),cub=()=>bir('cub',()=>new T.CylinderGeometry(.032,.04,1.02,8)),dik=()=>bir('dik',()=>new T.BoxGeometry(.15,.95,.2)),ipg=()=>bir('ip',()=>new T.CylinderGeometry(.03,.03,1,8).translate(0,.5,0)),sar=()=>bir('sar',()=>new T.CylinderGeometry(.165,.165,.42,16,6).rotateZ(Math.PI/2)),tas=()=>bir('tas',()=>{const g=new T.SphereGeometry(.3,20,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.05*sn(x*17+y*9)+.04*sn(z*21-x*7);p.setXYZ(i,x*k,y*k*.95,z*k)}g.computeVertexNormals();return g});
let ipM,tsM;const ipm=()=>ipM||(ipM=new T.MeshStandardMaterial({color:'#b3965f',roughness:.95})),tsm=()=>tsM||(tsM=new T.MeshStandardMaterial({color:'#8f8a80',roughness:.95}));
export const tasKur=()=>{const m=new T.Mesh(tas(),tsm());m.castShadow=G.q>0;return m};
/* taşın koldan çıktığı yer */
export const CIK=[0,4.05,.75];
export const mancinik={n:'',kur(){const g=new T.Group(),u=g.userData={n:-1},a=u.a=gr(g);a.scale.setScalar(MA);ek(a,geo('man','g'),'man');u.k=gr(a,...PV);ek(u.k,geo('man','kol'),'man');u.b=gr(a,...PV);ek(u.b,geo('man','bur'),'man');
  u.t=tasKur();u.t.position.set(-.05,2.57+.11,1.344-.2);u.k.add(u.t);for(const s of[-1,1])ek(a,dik(),'man',s*1.2,.68,TA[2]);
  u.d=gr(a,...TA);ek(u.d,tamb(),'man');const w=new T.Mesh(sar(),ipm());u.d.add(w);for(const s of[-1,1])for(let i=0;i<2;i++){const c=ek(u.d,cub(),'man',s*.92,0,0);c.rotation.x=i*Math.PI/2}
  u.i=new T.Mesh(ipg(),ipm());a.add(u.i);for(const[x,y,z]of[[0,.27,0],[.58,.27,.16],[.24,.27,-.5],[.28,.72,-.08]]){const m=tasKur();m.position.set(x+2.75,y,z+.9);m.rotation.set(x*5,z*4,y*3);g.add(m)}return g},
 ad(g,q){const u=g.userData,t=S.time-(q.f??-9);let a,ip=1;
  /* bırakınca kol çaprazlamaya çarpar, teper; sonra bocurgat diş diş geri çeker */if(t<.2){a=GER*(1-(t/.2)**2.2);ip=0}else if(t<1.1){const w=t-.2;a=.2*Math.abs(sn(w*9))*Math.exp(-w*4.6);ip=0}else if(t<1.5){a=0;ip=yum((t-1.1)/.4)}else if(t<4.4){const x=(t-1.5)/2.9*8,i=Math.floor(x),n=i+yum((x-i)*1.7);a=GER*n/8;if(u.n!==i){u.n=i;play('slide',.3,[q.x,q.y+1,q.z],{far:26,r:1.7})}}else a=GER;
  u.k.rotation.x=a;u.b.rotation.x=a*.55;const w=t-.2,r=t>.2&&t<1.4?sn(w*17)*Math.exp(-w*4.2):0;u.a.rotation.x=-.035*r;u.a.position.y=.05*Math.max(0,r);
  const y=PV[1]+IPN[0]*cs(a)-IPN[1]*sn(a)-TA[1],z=PV[2]+IPN[0]*sn(a)+IPN[1]*cs(a)-TA[2],L=Math.hypot(y,z);u.i.visible=ip>0;u.i.position.set(...TA);u.i.rotation.x=Math.atan2(z,y);u.i.scale.set(1,Math.max(.01,L*ip),1);u.d.rotation.x=(L*ip)/.165;
  const d=t<.2?1:yum((t-4.4)/.25);u.t.visible=d>.02;u.t.scale.setScalar(Math.max(.01,d))}};
