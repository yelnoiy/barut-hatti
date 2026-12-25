// 3.0 silahları: tools/modeller ile CC0 modellerden dönüştürüldü (kaynaklar THIRD-PARTY.md içinde).
// silah.bin: [u32 başlık boyu][JSON başlık][veri]. Ölçüler guns.js ile aynı: kabza üstü 0, namlu -Z; mm.
import * as T from 'three';
import {F,B,Mm,birles,supp,scope,dot,curveMag} from './guns.js';
import {G,aTex} from './gfx.js';
const{ST,MT,RB,PO,SK,BR}=Mm;let H,buf,bas;const c={};
/* parça geometrisi: mat kimliği +16 "dokusu var" demek */
const geo=(k,p)=>{const id=k+p;if(c[id])return c[id];const m=H[k]?.[p];if(!m)return null;const n=m.n,P=new Int16Array(buf,bas+m.P,n*3),N=new Int8Array(buf,bas+m.N,n*3),U=new Uint16Array(buf,bas+m.U,n*2),M=new Uint8Array(buf,bas+m.M,n),I=m.w===4?new Uint32Array(buf,bas+m.I,m.i):new Uint16Array(buf,bas+m.I,m.i),L=m.i,g=new T.BufferGeometry(),q=new Float32Array(L*3),r=new Float32Array(L*3),u=new Float32Array(L*2),t=new Uint8Array(L*2),s=m.s/32767;
 for(let a=0;a<L;a++){const i=I[a];for(let b=0;b<3;b++){q[a*3+b]=P[i*3+b]*s+(!b&&k==='ak'?.0066:0);r[a*3+b]=N[i*3+b]/127}u[a*2]=U[i*2]/65535;u[a*2+1]=U[i*2+1]/65535;t[a*2]=M[i]+16;t[a*2+1]=255}
 g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',new T.BufferAttribute(r,3));g.setAttribute('uvs',new T.BufferAttribute(u,2));g.setAttribute('mat',new T.BufferAttribute(t,2));g.computeBoundingSphere();return c[id]=g};
/* o.p: gövdeye katılacak parçalar (verilmezse hepsi); ek: üretilen ek parçalar */
const HEP=['g','nam','dip','gez','hg'];
const al=(k,o,ek)=>{const{p=HEP,magY=1,...q}=o,r={g:birles(p.map(a=>geo(k,a)).filter(Boolean)),mag:magY?geo(k,'mag'):null,bolt:geo(k,'bolt'),tx:k,...q};r.g=r.g.clone();if(r.mag)r.mag=r.mag.clone();if(ek){const b=new B();ek(b);const e=b.end({});for(const a of['g','mag','bolt'])if(e[a])r[a]=birles([r[a],e[a]].filter(Boolean))}for(const a of['g','mag','bolt'])r[a]?.computeBoundingSphere();return r};
/* alev gizleyen */
const ag=(b,f,y,r=11,l=44)=>{b.cy(r,f,f+l,y,ST,{n:24}).cy(r+1,f,f+6,y,ST,{n:24});for(let i=0;i<3;i++)b.cy(r+.35,f+12+i*9,f+17+i*9,y,RB,{n:24,ao:90});b.muz(5,f+l,y)};
/* AR gövdesi: yeni M4 gövdesi + ince el kundağı */
const arx=o=>{const y=59,f0=180,hl=o.hl??220,mu=o.mu??500,sup=o.sup;return al('m4',{p:o.gez?['g','dip','gez']:['g','dip'],magY:!o.mg,mz:[mu+(sup?142:44),y],sy:o.sc?148:o.gez?114:118,sf:o.sc?-60:o.gez?-6:30,lh:o.vert?[f0+hl*.42,-6]:[f0+hl*.36,48],mg:[128,-60],ej:[90,62],len:mu+290,slide:36,rh:[4,10,-.1],...(o.sc||o.gez?{}:{dot:1}),...(o.vert?{vert:1}:{})},b=>{const e=f0+hl;
  b.ext([[f0-4,38],[e-10,38],[e,46],[e,74],[e-6,82],[f0-4,82]],38,SK,{b:8,s:3}).rail(f0-2,e-4,81);for(const x of[-1,1])for(let i=0;i<hl/40-1;i++)b.ext([[f0+16+i*40,54],[f0+44+i*40,54],[f0+48+i*40,59],[f0+44+i*40,64],[f0+16+i*40,64],[f0+12+i*40,59]],2,RB,{x:x*18.4,b:.6,ao:70,yv:0});for(let i=0;i<hl/40-1;i++)b.bx(f0+16+i*40,f0+44+i*40,36.6,39,9,RB,{b:.7,ao:70});
  b.cy(8.4,e-10,mu,y,ST,{n:22}).cy(12,e+6,e+24,y,ST,{n:22});if(sup)supp(b,19,mu-6,mu+140,y);else ag(b,mu,y);
  if(o.sc)scope(b,60,148,260,17,26,100);else if(!o.gez)dot(b,34,118,90);
  if(o.vert)b.ext([[f0+hl*.42-14,40],[f0+hl*.42+16,40],[f0+hl*.42+9,-44],[f0+hl*.42-13,-44]],27,PO,{b:9,s:3});
  if(o.mg==='buyuk'){curveMag(b,126,12,27,64,5,24,.03,PO,{a0:.05})}else if(o.mg==='dar'){b.to('mag').ext([[110,8],[142,8],[150,-150],[118,-154]],23,PO,{b:3}).to('g').ext([[100,14],[152,14],[152,-20],[100,-24]],25,SK,{b:3})}})};
const akx=o=>{const y=42,mu=o.mu??592;return al('ak',{p:['g',...(o.dip?['dip']:[]),...(o.hg?['hg']:[]),...(o.nam?['nam']:[])],magY:!o.mg,mz:[o.nam?592:mu+44,y],sy:100,sf:o.sf??235,lh:o.lh??[290,34],mg:[130,-60],ej:[90,60],len:mu+280,slide:46},b=>{
  if(!o.nam){b.cy(8.6,230,mu,y,ST,{n:22});ag(b,mu,y,12);if(!o.ark)b.ext([[mu-46,y-9],[mu-18,y-9],[mu-20,y+22],[mu-28,103],[mu-36,103],[mu-42,y+22]],13,ST,{b:3}).cy(7,300,mu-40,y+24,ST)}
  if(!o.hg)b.ext([[246,18],[o.he??430,24],[(o.he??430)+8,32],[(o.he??430)+8,72],[o.he??430,80],[246,84]],40,o.hc??PO,{b:10,s:3});
  if(!o.dip){b.cy(6,-56,-270,40,ST,{x:-9}).cy(6,-56,-270,2,ST,{x:-9}).ext([[-262,54],[-278,54],[-284,-66],[-268,-68]],30,PO,{b:5,s:2}).bx(-70,-50,-6,52,26,ST,{b:3})}
  if(o.mg)o.mg(b)})};
const Y={
 ak:()=>al('ak',{mz:[592,40],sy:100,sf:235,lh:[300,34],mg:[130,-60],ej:[90,60],len:870,slide:46}),
 m4:()=>al('m4',{mz:[600,59],sy:114,sf:-6,lh:[255,46],mg:[128,-60],ej:[90,62],len:840,slide:36,rh:[4,10,-.1]}),
 mpt55:()=>arx({hl:220,mu:470}),mpt76:()=>arx({hl:260,mu:530,mg:'buyuk'}),kcr:()=>arx({hl:180,mu:430,vert:1}),knt76:()=>arx({hl:300,mu:640,mg:'buyuk',sc:1}),sar109:()=>arx({hl:130,mu:330,mg:'dar'}),
 hk416(){const r=al('m4',{mz:[600,59],sy:114,sf:-6,lh:[262,-4],mg:[128,-60],ej:[90,62],len:840,slide:36,rh:[4,10,-.1],vert:1},b=>b.ext([[248,34],[280,34],[272,-48],[250,-48]],27,PO,{b:9,s:3}));return r},
 galil:()=>akx({hc:PO,mu:540,he:410}),aks74u:()=>akx({hg:1,mu:400,lh:[270,34],sf:235}),an94:()=>akx({dip:1,hc:PO,mu:570,he:440}),
 bizon:()=>akx({hc:PO,mu:380,he:300,lh:[230,-28],mg:b=>{b.to('mag').cy(30,120,360,-8,PO,{n:30}).cy(31.5,120,134,-8,PO,{n:30}).cy(31.5,346,360,-8,PO,{n:30});for(let i=0;i<4;i++)b.cy(30.8,166+i*42,172+i*42,-8,RB,{n:30});b.to('g')}}),
 m4s:()=>al('m4',{mz:[762,59],sy:114,sf:-6,lh:[255,46],mg:[128,-60],ej:[90,62],len:1000,slide:36,rh:[4,10,-.1]},b=>supp(b,19,588,760,59)),
 m1911:()=>al('m1911',{mz:[162,25],sy:52,sf:-10,lh:[4,-4],mg:[-10,-60],ej:[54,34],pistol:1,len:216,slide:32}),
 b92:()=>al('b92',{mz:[162,31],sy:47,sf:-10,lh:[4,-4],mg:[-14,-60],ej:[40,36],pistol:1,len:222,slide:30}),
 cift(){const p=Y.b92(),m=new T.Matrix4().makeTranslation(-.21,-.004,-.012),q=g=>birles([g,g.clone().applyMatrix4(m)]);return{...p,g:q(p.g),mag:q(p.mag),bolt:q(p.bolt),dual:1}},
 magnum:()=>al('magnum',{mz:[234,56],sy:76,sf:10,lh:[4,-6],mg:[58,38],ej:[60,50],pistol:1,len:300,slide:0,rt:'rev'}),
 cifte:()=>al('cifte',{mz:[455,78],sy:97,sf:60,lh:[270,44],mg:[84,70],ej:[60,60],len:620,slide:0,rt:'break',hin:[214,32],rh:[-16,18,-.35]},b=>{b.to('mag');for(const x of[-1,1])b.cy(8,112,160,78,Mm.RD,{x:x*11,n:14}).cy(8.6,110,116,78,Mm.BR,{x:x*11,n:14})}),
 mosin:()=>al('mosin',{mz:[918,60],sy:93,sf:60,lh:[290,30],mg:[120,60],ej:[80,70],len:1230,bolt_:1,slide:74,rt:'clip',rh:[-16,12,-.35]}),
 kar98:()=>al('kar98',{mz:[832,72],sy:134,sf:-40,lh:[270,38],mg:[120,70],ej:[70,80],len:1130,bolt_:1,slide:74,rt:'clip',rh:[-20,10,-.35]},b=>scope(b,60,134,250,14,20,96)),
 alev:()=>al('alev',{mz:[545,50],sy:104,sf:-50,lh:[285,20],mg:[130,-70],ej:[0,0],len:760,slide:0,flame:1})};
const D2={melee:1,two:140,vp:[.1,-.12,-.44]};
Object.assign(Y,{
 katana:()=>al('katana',{melee:1,tip:670,two:145,vp:[.1,-.105,-.42],vr:[-.5,.12,.1]}),
 pala:()=>al('pala',{melee:1,tip:350,vp:[.15,-.155,-.4],vr:[-.5,.25,.1]}),
 yatagan:()=>al('yatagan',{melee:1,tip:490,vp:[.15,-.155,-.4],vr:[-.5,.25,.1]}),
 sopa:()=>al('sopa',{melee:1,tip:490,two:130,vp:[.1,-.105,-.42],vr:[-.45,.2,.12]}),
 levye:()=>al('levye',{melee:1,tip:460,vp:[.15,-.16,-.4],vr:[-.5,.25,.08]}),
 balta:()=>al('balta',{melee:1,tip:330,two:130,vp:[.1,-.105,-.42],vr:[-.45,.2,.12]}),
 balyoz:()=>al('balyoz',{...D2,tip:480,two:150,vr:[-.4,.2,.12]}),
 kurek:()=>al('kurek',{...D2,tip:560,vr:[-.45,.9,.12]}),
 tava:()=>al('tava',{melee:1,tip:370,vp:[.16,-.16,-.4],vr:[-.45,.5,.1]}),
 kalkan(){const b=new B();b.ext([[12,6],[12,-90],[-12,-90],[-12,6]],22,RB,{b:7,s:3}).bx(-44,44,2,12,16,ST,{b:3}).vy(14,-104,-88,0,ST);b.ext([[20,12],[18,380],[0,430],[-18,380],[-20,12]],5,Mm.BL,{b:2.4,cr:.2}).ext([[21,14],[19,380],[0,431],[10,370],[12,14]],1.4,Mm.ED,{b:.6}).bx(-4,4,14,330,5.6,ST,{b:2});const o=b.end({melee:1,tip:420,shield:1,vp:[.2,-.2,-.44],vr:[-.35,.1,.05]}),g=geo('kalkan','g').clone().applyMatrix4(new T.Matrix4().compose(new T.Vector3(-.34,-.05,-.12),new T.Quaternion().setFromEuler(new T.Euler(0,.12,0)),new T.Vector3(.72,.72,.72))),r=birles([o.g,g]);r.computeBoundingSphere();return{...o,g:r,tx:'kalkan'}}});
const DUZ=['cifte'];
export async function silahYukle(){try{const r=await fetch(new URL('../silah.bin',import.meta.url));if(!r.ok)return;buf=await r.arrayBuffer();const n=new Uint32Array(buf,0,1)[0];H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));bas=4+n;await Promise.all(Object.keys(H).flatMap(k=>['c','m',...(G.q>0?['n']:[])].filter(q=>q!=='n'||!DUZ.includes(k)).map(q=>new Promise(r=>aTex('s_'+k+'_'+q,q==='c',r)))));for(const k in Y){F[k]=Y[k]}}catch(e){console.warn('silah modelleri yüklenemedi',e)}}
