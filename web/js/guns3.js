// 3.0 silahları: tools/modeller ile CC0 modellerden dönüştürüldü (kaynaklar THIRD-PARTY.md içinde).
// silah.bin: [u32 başlık boyu][JSON başlık][veri]. Ölçüler guns.js ile aynı: kabza üstü 0, namlu -Z; mm.
import * as T from 'three';
import {F,B,Mm,birles,supp,scope,dot,curveMag} from './guns.js';
const{ST,MT,RB,PO,SK,BR,OL,KG,WD}=Mm;/* bomba atarın tüpleri */
export const GLC=[[26.5,25.5],[-28.5,25.5],[-51.5,-21.5],[-28.5,-68.5],[26.5,-68.5],[49.5,-21.5]];
let H,buf,bas;const c={},CIP=['g18','gl'];
/* parça geometrisi: mat kimliği +16 "dokusu var" demek */
const geo=(k,p)=>{const id=k+p;if(c[id])return c[id];const m=H[k]?.[p];if(!m)return null;const n=m.n,P=new Int16Array(buf,bas+m.P,n*3),N=new Int8Array(buf,bas+m.N,n*3),U=new Uint16Array(buf,bas+m.U,n*2),M=new Uint8Array(buf,bas+m.M,n),I=m.w===4?new Uint32Array(buf,bas+m.I,m.i):new Uint16Array(buf,bas+m.I,m.i),L=m.i,g=new T.BufferGeometry(),q=new Float32Array(L*3),r=new Float32Array(L*3),u=new Float32Array(L*2),t=new Uint8Array(L*2),s=m.s/32767;
 for(let a=0;a<L;a++){const i=I[a];for(let b=0;b<3;b++){q[a*3+b]=P[i*3+b]*s+(!b&&k==='ak'?.0066:0);r[a*3+b]=N[i*3+b]/127}u[a*2]=U[i*2]/65535;u[a*2+1]=U[i*2+1]/65535;t[a*2]=M[i]+(CIP.includes(k)?0:16);t[a*2+1]=255}
 g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',new T.BufferAttribute(r,3));g.setAttribute('uvs',new T.BufferAttribute(u,2));g.setAttribute('mat',new T.BufferAttribute(t,2));g.computeBoundingSphere();return c[id]=g};
/* o.p: gövdeye katılacak parçalar (verilmezse hepsi); ek: üretilen ek parçalar */
const HEP=['g','nam','dip','gez','hg'];
const al=(k,o,ek)=>{const{p=HEP,magY=1,...q}=o,r={g:birles(p.map(a=>geo(k,a)).filter(Boolean)),mag:magY?geo(k,'mag'):null,bolt:geo(k,'bolt'),tx:CIP.includes(k)?undefined:k,...q};r.g=r.g.clone();if(r.mag)r.mag=r.mag.clone();if(ek){const b=new B();ek(b);const e=b.end({});for(const a of['g','mag','bolt'])if(e[a])r[a]=birles([r[a],e[a]].filter(Boolean))}for(const a of['g','mag','bolt'])r[a]?.computeBoundingSphere();return r};
/* bağlı üçgen kümelerini ayırır: sec(alt, üst, adet) doğruysa ikinci geometriye gider (kapak, fişek, şarjör parçaları) */
const ayir=(g,sec)=>{const p=g.attributes.position,n=p.count,f=new Int32Array(n).map((_,i)=>i),F=i=>{while(f[i]!==i)i=f[i]=f[f[i]];return i},M=new Map();for(let i=0;i<n;i++){const h=Math.round(p.getX(i)*2e4)*1e8+Math.round(p.getY(i)*2e4)*1e4+Math.round(p.getZ(i)*2e4),j=M.get(h);if(j===undefined)M.set(h,i);else f[F(i)]=F(j)}for(let i=0;i<n;i+=3){f[F(i)]=F(i+1);f[F(i+1)]=F(i+2)}const C=new Map();for(let i=0;i<n;i++){const r=F(i);let c=C.get(r);if(!c)C.set(r,c={t:0,a:[1e9,1e9,1e9],b:[-1e9,-1e9,-1e9]});c.t++;const v=[p.getX(i)*1e3,p.getY(i)*1e3,-p.getZ(i)*1e3];for(let a=0;a<3;a++){c.a[a]=Math.min(c.a[a],v[a]);c.b[a]=Math.max(c.b[a],v[a])}}for(const c of C.values())c.s=!!sec(c.a,c.b,c.t/3);const al=q=>{const L=[];for(let i=0;i<n;i+=3)if(C.get(F(i)).s===q)L.push(i);if(!L.length)return null;const o=new T.BufferGeometry();for(const k in g.attributes){const A=g.attributes[k],w=A.itemSize,d=new A.array.constructor(L.length*3*w);L.forEach((t,j)=>d.set(A.array.subarray(t*w,(t+3)*w),j*3*w));o.setAttribute(k,new T.BufferAttribute(d,w,A.normalized))}o.computeBoundingSphere();return o};return[al(false),al(true)]};
/* üst kapak: sec ile ayrılır, altına sac, yatağa tabla eklenir. H: menteşe [ileri, yukarı], E: arka ucun üstü */
const kapakli=(r,sec,H,E,alt,yatak,ek)=>{const[g,k]=ayir(r.g,sec);if(!k)return r;const b=new B(),c=new B();alt(b);yatak(c);r.g=birles([g,c.end({}).g]);r.kap=birles([k,b.end({}).g]);for(const a of['g','kap'])r[a].computeBoundingSphere();return Object.assign(r,{kapH:H,kapE:E},ek)};
/* alev gizleyen */
const ag=(b,f,y,r=11,l=44)=>{b.cy(r,f,f+l,y,ST,{n:24}).cy(r+1,f,f+6,y,ST,{n:24});for(let i=0;i<3;i++)b.cy(r+.35,f+12+i*9,f+17+i*9,y,RB,{n:24,ao:90});b.muz(5,f+l,y)};
/* AR gövdesi: yeni M4 gövdesi + ince el kundağı */
const arx=o=>{const y=59,f0=180,hl=o.hl??220,mu=o.mu??500,sup=o.sup;return al('m4',{p:o.gez?['g','dip','gez']:['g','dip'],magY:!o.mg,mz:[mu+(sup?142:44),y],sy:o.sc?148:o.gez?114:118,sf:o.sc?-60:o.gez?-6:30,lh:o.vert?[f0+hl*.42,-6]:[f0+hl*.36,48],mg:[128,-60],ej:[90,62],len:mu+290,slide:36,rh:[4,10,-.1],...(o.sc||o.gez?{}:{dot:1}),...(o.vert?{vert:1}:{})},b=>{const e=f0+hl;
  b.ext([[f0-4,38],[e-10,38],[e,46],[e,74],[e-6,82],[f0-4,82]],38,SK,{b:8,s:3}).rail(f0-2,e-4,81);for(const x of[-1,1])for(let i=0;i<hl/40-1;i++)b.ext([[f0+16+i*40,54],[f0+44+i*40,54],[f0+48+i*40,59],[f0+44+i*40,64],[f0+16+i*40,64],[f0+12+i*40,59]],2,RB,{x:x*18.4,b:.6,ao:70,yv:0});for(let i=0;i<hl/40-1;i++)b.bx(f0+16+i*40,f0+44+i*40,36.6,39,9,RB,{b:.7,ao:70});
  b.cy(8.4,e-10,mu,y,ST,{n:22}).cy(12,e+6,e+24,y,ST,{n:22});if(sup)supp(b,19,mu-6,mu+140,y);else ag(b,mu,y);
  if(o.sc)scope(b,60,148,260,17,26,100);else if(!o.gez)dot(b,34,118,90);
  if(o.vert)b.ext([[f0+hl*.42-14,40],[f0+hl*.42+16,40],[f0+hl*.42+9,-44],[f0+hl*.42-13,-44]],27,PO,{b:9,s:3});
  if(o.mg==='buyuk'){curveMag(b,126,12,27,64,5,24,.03,PO,{a0:.05})}else if(o.mg==='dar'){b.to('mag').ext([[110,8],[142,8],[150,-150],[118,-154]],23,PO,{b:3}).to('g').ext([[100,14],[152,14],[152,-20],[100,-24]],25,SK,{b:3})}})};
const akx=o=>{const y=42,mu=o.mu??592;return al('ak',{p:['g',...(o.dip?['dip']:[]),...(o.hg?['hg']:[]),...(o.nam?['nam']:[])],magY:!o.mg,mz:[o.nam?592:mu+44,y],sy:103,sf:o.sf??235,nz:-.29,lh:o.lh??[290,34],mg:o.mp??[130,-60],ej:[90,60],len:mu+280,slide:46},b=>{
  if(!o.nam){b.cy(8.6,230,mu,y,ST,{n:22});ag(b,mu,y,12);if(!o.ark)b.ext([[mu-46,y-9],[mu-18,y-9],[mu-20,y+22],[mu-28,103],[mu-36,103],[mu-42,y+22]],13,ST,{b:3}).cy(7,300,mu-40,y+24,ST)}
  if(!o.hg)b.ext([[246,18],[o.he??430,24],[(o.he??430)+8,32],[(o.he??430)+8,72],[o.he??430,80],[246,84]],40,o.hc??PO,{b:10,s:3});
  if(!o.dip){b.cy(6,-56,-270,40,ST,{x:-9}).cy(6,-56,-270,2,ST,{x:-9}).ext([[-262,54],[-278,54],[-284,-66],[-268,-68]],30,PO,{b:5,s:2}).bx(-70,-50,-6,52,26,ST,{b:3})}
  if(o.mg)o.mg(b)})};
const Y={
 ak:()=>al('ak',{mz:[592,40],sy:103,sf:235,nz:-.29,lh:[300,34],mg:[130,-60],ej:[90,60],len:870,slide:46}),
 m4:()=>al('m4',{mz:[600,59],sy:114,sf:-6,lh:[255,46],mg:[128,-60],ej:[90,62],len:840,slide:36,rh:[4,10,-.1]}),
 mpt55:()=>arx({hl:220,mu:470}),mpt76:()=>arx({hl:260,mu:530,mg:'buyuk'}),kcr:()=>arx({hl:180,mu:430,vert:1}),knt76:()=>arx({hl:300,mu:640,mg:'buyuk',sc:1}),sar109:()=>arx({hl:130,mu:330,mg:'dar'}),
 hk416(){const r=al('m4',{mz:[600,59],sy:114,sf:-6,lh:[262,-4],mg:[128,-60],ej:[90,62],len:840,slide:36,rh:[4,10,-.1],vert:1},b=>b.ext([[248,34],[280,34],[272,-48],[250,-48]],27,PO,{b:9,s:3}));return r},
 galil:()=>akx({hc:PO,mu:540,he:410}),aks74u:()=>akx({hg:1,mu:400,lh:[270,34],sf:235}),an94:()=>akx({dip:1,hc:PO,mu:570,he:440}),
 bizon:()=>akx({hc:PO,mu:380,he:300,lh:[230,-28],mp:[225,-26],mg:b=>{b.to('mag').cy(30,120,360,-8,PO,{n:30}).cy(31.5,120,134,-8,PO,{n:30}).cy(31.5,346,360,-8,PO,{n:30});for(let i=0;i<4;i++)b.cy(30.8,166+i*42,172+i*42,-8,RB,{n:30});b.to('g')}}),
 saiga:()=>({...akx({hc:PO,mu:470,he:400,mg:b=>b.to('mag').ext([[108,6],[158,8],[172,-118],[116,-126]],33,PO,{b:4,s:2}).ext([[114,-122],[174,-114],[175,-124],[114,-133]],37,PO,{b:3}).to('g')}),sil:0}),
 m4s:()=>al('m4',{mz:[762,59],sy:114,sf:-6,lh:[255,46],mg:[128,-60],ej:[90,62],len:1000,slide:36,rh:[4,10,-.1]},b=>supp(b,19,588,760,59)),
 m1911:()=>al('m1911',{mz:[162,25],sy:52,sf:-10,lh:[4,-4],mg:[-10,-60],ej:[54,34],pistol:1,len:216,slide:32}),
 b92:()=>al('b92',{mz:[162,31],sy:47,sf:-10,lh:[4,-4],mg:[-14,-60],ej:[40,36],pistol:1,len:222,slide:30}),
 cift:()=>({...Y.b92(),dual:1}),
 magnum(){const r=al('magnum',{mz:[234,56],sy:76,sf:10,lh:[4,-6],mg:[58,38],ej:[60,50],pistol:1,len:300,slide:0,rt:'rev'}),[m,d]=ayir(r.mag,(a,b)=>b[0]-a[0]<14),e=new B();for(let k=0;k<6;k++){const q=(k*60+90)*Math.PI/180;e.cy(5.2,35,35.6,44+Math.sin(q)*14.7,RB,{x:Math.cos(q)*14.7,n:18,ao:4})}r.mag=birles([m,e.end({}).g]);r.dolu=d;return r},
 cifte:()=>al('cifte',{mz:[455,78],sy:97,sf:60,lh:[270,44],mg:[84,70],ej:[60,60],len:620,slide:0,rt:'break',hin:[214,32],rh:[-16,18,-.35]}),
 mosin:()=>al('mosin',{mz:[918,60],sy:93,sf:60,lh:[290,30],mg:[120,60],ej:[80,70],len:1230,bolt_:1,slide:74,rt:'clip',rh:[-16,12,-.35]}),
 kar98:()=>al('kar98',{mz:[832,72],sy:134,sf:-40,lh:[270,38],mg:[120,70],ej:[70,80],len:1130,bolt_:1,slide:74,rt:'clip',rh:[-20,10,-.35]},b=>scope(b,60,134,250,14,20,96)),
 alev:()=>al('alev',{mz:[545,50],sy:104,sf:-50,lh:[285,20],mg:[130,-70],ej:[0,0],len:760,slide:0,flame:1})};
const D2={melee:1,two:140,vp:[.1,-.12,-.44]};
Object.assign(Y,{
 katana:()=>al('katana',{melee:1,tip:670,two:145,vp:[.1,-.105,-.42],vr:[-.5,.12,.1]}),
 pala:()=>al('pala',{melee:1,tip:350,vp:[.15,-.115,-.43],vr:[-.5,.25,.1]}),
 yatagan:()=>al('yatagan',{melee:1,uzun:1,tip:490,vp:[.15,-.115,-.43],vr:[-.5,.25,.1]}),
 sopa:()=>al('sopa',{melee:1,tip:490,two:130,vp:[.1,-.105,-.42],vr:[-.45,.2,.12]}),
 levye:()=>al('levye',{melee:1,tip:460,vp:[.15,-.115,-.43],vr:[-.5,.25,.08]}),
 balta:()=>al('balta',{melee:1,tip:330,two:130,vp:[.1,-.105,-.42],vr:[-.45,.2,.12]}),
 balyoz:()=>al('balyoz',{...D2,tip:480,two:150,vr:[-.4,.2,.12]}),
 kurek:()=>al('kurek',{...D2,tip:560,vr:[-.45,.9,.12]}),
 tava:()=>al('tava',{melee:1,tip:370,vp:[.15,-.12,-.44],vr:[-.75,1.15,.12]}),
 bicak:()=>al('bicak',{melee:1,tip:180,vp:[.14,-.095,-.4],vr:[-.55,.42,.32]}),
 karambit:()=>al('karambit',{melee:1,halka:1,tip:150,vp:[.135,-.045,-.38],vr:[.3,.8,-.45]}),
 he:()=>al('he',{nade:1}),flash:()=>al('flash',{nade:1}),smoke:()=>al('smoke',{nade:1}),molotof:()=>al('molotof',{nade:1}),mayin:()=>al('mayin',{nade:1}),bomb:()=>al('bomb',{nade:1,bomb:1}),
 c4(){const r=al('bomb',{nade:1});r.g.scale(.62,.62,.62);r.g.computeBoundingSphere();return r},
 patates(){const r=al('bomb',{});r.g.scale(.9,.9,.9);r.g.rotateX(-.35);r.g.computeBoundingSphere();return{...r,melee:1,tip:120,vp:[.06,-.13,-.42],vr:[.1,-.15,.05]}},
 yay(){const b=new B();b.to('mag').cy(3.4,-194,470,14,Mm.WD,{n:8}).cy(6,470,502,14,ST,{r2:.6,n:8}).ext([[-190,14],[-140,14],[-150,28],[-180,28]],2,Mm.RD,{b:.4}).ext([[-190,14],[-140,14],[-150,0],[-180,0]],2,Mm.RD,{b:.4});return{...al('yay',{mz:[502,14],sf:-40,lh:[0,-4],mg:[0,14],ej:[0,0],len:700,slide:0,rt:'bow',bow:1,vp:[.02,-.1,-.62],vr:[0,.05,-.32]}),mag:b.end({}).mag}},
 kalkan(){const b=new B();b.ext([[12,6],[12,-90],[-12,-90],[-12,6]],22,RB,{b:7,s:3}).bx(-44,44,2,12,16,ST,{b:3}).vy(14,-104,-88,0,ST);b.ext([[20,12],[18,380],[0,430],[-18,380],[-20,12]],5,Mm.BL,{b:2.4,cr:.2}).ext([[21,14],[19,380],[0,431],[10,370],[12,14]],1.4,Mm.ED,{b:.6}).bx(-4,4,14,330,5.6,ST,{b:2});const o=b.end({melee:1,tip:420,shield:1,uzun:1,vp:[.2,-.165,-.46],vr:[-.35,.1,.12]}),/* kabarık yüzü öne; arkada tutamak ve deri kayışlar */t=new B(),t_=(t.vy(11,-44,44,-45,RB,{n:14}).cy(8,-45,0,-46,ST,{n:12}).cy(8,-45,0,46,ST,{n:12}).vy(13,-52,-40,-45,ST,{n:12}).vy(13,40,52,-45,ST,{n:12}).bx(-16,-7,104,134,206,WD,{b:3}).bx(-16,-7,-134,-104,196,WD,{b:3}),0),g=birles([geo('kalkan','g').clone().scale(.72,.72,.72).rotateY(Math.PI),t.end({}).g]);g.computeBoundingSphere();o.g.computeBoundingSphere();return{...o,kalk:g,tx:'kalkan'}}});
/* 3.1 silahları (CC-BY kaynaklar THIRD-PARTY.md içinde); ölçüler ölçekli çizimden */
const TB={pistol:1,slide:30,lh:[4,-4],sf:-10},kay=(g,x,y,z)=>g.applyMatrix4(new T.Matrix4().makeTranslation(x*.001,y*.001,-z*.001));
Object.assign(Y,{
 g18c:()=>al('g18',{...TB,mz:[141,31],sy:44,mg:[-20,-60],ej:[58,36],len:190}),
 g18(){const r=Y.g18c();r.mag=r.mag.clone().applyMatrix4(new T.Matrix4().makeScale(1,.64,1));kay(r.mag,0,0,8);r.mag.computeBoundingSphere();return r},
 usp:()=>al('usp',{...TB,mz:[150,31],sy:45.5,mg:[-5,-60],ej:[60,36],len:195}),
 p250:()=>al('p250',{...TB,mz:[158,30],sy:45.5,mg:[-22,-60],ej:[56,40],len:203},b=>b.to('mag').ext([[-44,-90],[-8,-90],[12,-6],[-20,-6]],20,Mm.TN,{b:2}).to('g')),
 canik:()=>al('canik',{...TB,mz:[143,29],sy:46,mg:[-10,-60],ej:[60,36],len:190},b=>b.to('mag').ext([[-34,-86],[4,-86],[22,-6],[-12,-6]],20,MT,{b:2}).to('g')),
 sar9:()=>al('sar9',{...TB,mz:[190,30],sy:41,mg:[-20,-60],ej:[48,33],len:245},b=>b.to('mag').ext([[-40,-72],[-8,-72],[8,-4],[-20,-4]],19,MT,{b:2}).to('g')),
 five7:()=>al('five7',{...TB,mz:[166,28],sy:47,mg:[-14,-60],ej:[66,37],len:208}),
 deagle:()=>al('deagle',{...TB,mz:[206,38],sy:58,mg:[-10,-60],ej:[60,45],len:270}),
 tec9:()=>al('tec9',{mz:[272,31],sy:62,sf:-28,lh:[108,-44],mg:[108,-90],ej:[50,45],len:320,slide:30,vert:1}),
 mac10:()=>al('mac10',{mz:[190,33],sy:66,sf:-60,lh:[112,-4],mg:[18,-110],ej:[18,38],len:290,slide:30}),
 mp9:()=>al('mp9',{mz:[188,37],sy:82,sf:-50,lh:[130,-30],mg:[3,-110],ej:[28,28],len:523,slide:30,vert:1}),
 mp5:()=>al('mp5',{mz:[318,34],sy:82,sf:-15,lh:[194,-16],mg:[140,-70],ej:[95,37],len:603,slide:30,vert:1}),
 mp7:()=>al('mp7',{mz:[270,30],sy:112,sf:-75,lh:[183,-24],mg:[8,-110],ej:[60,50],len:600,slide:30,vert:1}),
 ump:()=>al('ump',{mz:[360,35],sy:106,sf:-30,lh:[252,18],mg:[140,-80],ej:[88,38],len:690,slide:34}),
 p90:()=>al('p90',{mz:[215,14],sy:122,sf:50,lh:[122,-40],mg:[-5,38],ej:[-60,-60],len:500,slide:30,dot:1,vert:1,ust:1},b=>dot(b,60,122,92)),
 uzi:()=>al('uzi',{mz:[185,37],sy:84,sf:-85,lh:[96,8],mg:[18,-120],ej:[30,50],len:290,slide:30}),
 vector:()=>al('vector',{mz:[415,15],sy:96,sf:60,lh:[280,-26],mg:[140,-130],ej:[195,45],len:640,slide:30,dot:1,vert:1},b=>dot(b,70,96,67)),
 thompson:()=>al('thompson',{mz:[426,48],sy:84,sf:-110,nz:-.34,lh:[268,12],mg:[108,-60],ej:[110,50],len:811,slide:36}),
 mp40:()=>al('mp40',{mz:[545,50],sy:84,sf:120,nz:-.30,lh:[196,-8],mg:[270,-90],ej:[262,60],len:630,slide:40}),
 sg:()=>al('sg',{mz:[450,40],sy:91,sf:-15,lh:[242,16],mg:[118,-70],ej:[110,53],len:740,slide:36}),
 aug:()=>al('aug',{mz:[465,38],sy:101,sf:-66,lh:[207,-26],mg:[-115,-70],ej:[-125,50],len:790,slide:36,vert:1}),
 g36c:()=>al('g36c',{mz:[495,39],sy:113,sf:12,lh:[268,22],mg:[140,-60],ej:[120,40],len:760,slide:36}),
 tavor:()=>al('tavor',{mz:[305,30],sy:92,sf:-95,lh:[157,-22],mg:[-140,-70],ej:[-150,38],len:600,slide:36,vert:1}),
 scar:()=>al('scar',{mz:[588,58],sy:134,sf:-38,lh:[268,30],mg:[120,-60],ej:[108,55],len:850,slide:36}),
 fal:()=>al('fal',{mz:[730,43],sy:91,sf:-38,lh:[330,28],mg:[155,-50],ej:[165,60],len:1050,slide:40}),
 mk14:()=>al('mk14',{mz:[590,50],sy:78,sf:25,lh:[280,4],mg:[125,-50],ej:[100,55],len:890,slide:44}),
 nova:()=>al('nova',{mz:[746,54],sy:78,sf:60,nz:-.26,lh:[430,8],mg:[90,12],ej:[188,55],len:1050,slide:88,shell:1,rh:[-12,6,-.18]}),
 xm:()=>al('xm',{mz:[700,50],sy:85,sf:55,lh:[335,8],mg:[160,12],ej:[190,52],len:1010,slide:0,shell:1}),
 spas:()=>al('spas',{mz:[710,48],sy:83,sf:240,lh:[420,2],mg:[190,14],ej:[110,52],len:1000,slide:88,shell:1}),
 aa12:()=>al('aa12',{mz:[656,62],sy:146,sf:12,lh:[330,32],mg:[155,-60],ej:[100,90],len:966,slide:0}),
 negev:()=>kapakli(al('negev',{mz:[640,49],sy:99,sf:0,lh:[285,-18],mg:[125,-50],ej:[110,40],len:960,slide:40}),(a,b,t)=>a[1]>=64&&a[2]>-75&&b[2]<176&&a[0]>-35&&b[0]<27,[168,78],[-55,86],b=>b.bx(-55,164,68,72,30,PO,{b:1}).bx(20,140,63,69,14,ST,{b:1}),c=>c.bx(-66,170,58,64,32,RB,{b:1}).bx(88,162,62,67,46,ST,{b:1}),{mk:[0,-70,125]}),
 m249:()=>kapakli(al('m249',{mz:[710,80],sy:152,sf:-70,nz:-.27,lh:[300,8],mg:[156,-40],ej:[150,60],len:1035,slide:0}),(a,b)=>a[1]>=82&&a[2]>-116&&b[2]<217,[208,108],[-45,122],b=>b.bx(-100,205,94,98,44,PO,{b:1}).bx(10,170,88,95,16,ST,{b:1}),c=>c.bx(-110,205,82,87,46,RB,{b:1}).bx(108,196,86,92,56,ST,{b:1}),{mk:[0,-50,156],kem:{f:128,boy:.78,n:11,ar:11.4,ser:[[16,99],[-24,99],[-46,84],[-50,14]],sar:[[-84,-2],[-78,26],[-60,36],[-46,16]]}}),
 pkm:()=>kapakli(al('pkm',{mz:[825,47],sy:102,sf:110,lh:[330,12],mg:[205,-70],ej:[180,30],len:1145,slide:40}),(a,b)=>a[1]>=50&&a[2]>-42&&b[2]<275&&b[1]>90,[266,80],[-30,98],b=>b.bx(-30,262,62,66,40,PO,{b:1}).bx(60,230,55,63,16,ST,{b:1}),c=>c.bx(-34,268,46,52,42,RB,{b:1}).bx(172,262,52,58,74,ST,{b:1,x:8}),{mk:[-40,-90,215],kem:{f:180,boy:1,n:9,ar:12.6,ser:[[-10,66],[26,66],[48,54],[42,-14]],sar:[[92,-22],[82,8],[62,14],[44,-12]]}}),
 mg42:()=>{const r=al('mg42',{mz:[875,38],sy:117,sf:265,nz:-.30,lh:[300,6],mg:[140,40],ej:[140,60],len:1220,slide:0},b=>b.to('mag').cy(56,106,186,-10,OL,{x:-94,n:34}).cy(58,104,110,-10,OL,{x:-94,n:34}).cy(58,182,188,-10,OL,{x:-94,n:34}).cy(40,100.5,104,-10,KG,{x:-94,n:30}).cy(12,97,101,-10,ST,{x:-94,n:18}).bx(118,176,36,52,34,OL,{x:-70,b:3}).to('g'));return kapakli(r,(a,b)=>a[1]>=38&&a[2]>-120&&b[2]<214&&(b[1]>81||b[1]-a[1]>30&&a[1]>39&&b[2]<200),[206,74],[-100,82],b=>b.bx(-110,196,48,52,50,PO,{b:1}).bx(20,180,42,49,16,ST,{b:1}),c=>c.bx(-112,200,36,42,54,RB,{b:1}).bx(98,196,42,48,70,ST,{b:1,x:-8}),{mk:[-96,-20,150],kem:{f:110,boy:1,n:9,ar:12.6,ser:[[14,56],[-30,56],[-52,50],[-72,34]],sar:[[-112,86],[-96,72],[-82,58],[-72,42]]}})},
 minigun:()=>al('minigun',{mz:[825,-123],lh:[322,-4],mg:[180,-160],ej:[180,-160],len:860,slide:0,spin:-123,vp:[.15,-.06,-.27]}),
 gl(){const r=al('gl',{mz:[470,30],sy:122,sf:90,lh:[362,-34],mg:[150,0],ej:[60,40],len:720,slide:0,rt:'rev',vert:1,dot:1},b=>dot(b,165,122,94)),[t,pl]=ayir(r.mag,(a,b)=>b[2]<94),[m,d]=ayir(t,(a,b)=>b[2]<103&&b[0]-a[0]<44),e=new B();for(const[x,y]of GLC)e.cy(19.4,103.4,104,y,RB,{x,n:22,ao:4});r.g=birles([r.g,pl]);r.mag=birles([m,e.end({}).g]);r.dolu=d;return r},
 rpg:()=>al('rpg',{mz:[415,38],sy:104,sf:90,nx:-13,nz:-.36,lh:[78,16],mg:[250,38],ej:[0,0],len:1150,slide:0,rt:'front'}),
 bora:()=>al('bora',{mz:[850,43],sy:122,sf:-70,lh:[330,22],mg:[175,-40],ej:[150,45],len:1180,bolt_:1,slide:78}),
 ssg:()=>al('ssg',{mz:[820,50],sy:100,sf:-70,lh:[340,4],mg:[150,-44],ej:[130,45],len:1150,bolt_:1,slide:78},b=>b.to('mag').bx(108,192,-64,-20,22,MT,{b:3}).bx(104,196,-70,-62,26,PO,{b:2}).to('g')),
 awp:()=>al('awp',{mz:[895,50],sy:108,sf:-70,lh:[330,8],mg:[145,-35],ej:[130,45],len:1180,bolt_:1,slide:78}),
 svd:()=>al('svd',{mz:[960,33],sy:96,sf:-60,lh:[370,10],mg:[200,-50],ej:[170,40],len:1225,slide:46}),
 barrett:()=>al('barrett',{mz:[1048,42],sy:131,sf:-70,lh:[300,8],mg:[130,-60],ej:[130,50],len:1350,slide:70}),
 arbalet(){const r=al('arbalet',{mz:[480,54],sy:107,sf:-40,lh:[268,-40],mg:[200,54],ej:[0,0],len:850,slide:0,rt:'front',vert:1});kay(r.mag,0,-97,0);r.mag.computeBoundingSphere();return r}});
/* açılışta yalnız geometri gelir; dokular silah ilk göründüğünde yüklenir */
export async function silahYukle(){try{const r=await fetch(new URL('../silah.bin',import.meta.url));if(!r.ok)return;buf=await r.arrayBuffer();const n=new Uint32Array(buf,0,1)[0];H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));bas=4+n;for(const k in Y){F[k]=Y[k]}}catch(e){console.warn('silah modelleri yüklenemedi',e)}}
