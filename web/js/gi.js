// Başlık ve donanım parçaları: bere, kep, örgü bere, puşi, gaz maskesi, gözlük, çanta, dizlik... Kafanın ölçüsüne göre üretilir, asker ağına eklenir.
const PI=Math.PI,s=Math.sin,c=Math.cos,mx=Math.max,mn=Math.min,ab=Math.abs,gs=x=>Math.exp(-x*x);
/* kafanın kesitleri: y, yarı en, ön z, arka z */
const TB=[[1.48,.1,-.06,.05],[1.5,.085,-.093,.03],[1.54,.066,-.15,.02],[1.58,.066,-.163,.019],[1.6,.073,-.165,.022],[1.64,.077,-.161,.041],[1.66,.077,-.158,.046],[1.68,.075,-.158,.046],[1.7,.072,-.155,.046],[1.72,.069,-.15,.038],[1.74,.06,-.135,.025],[1.76,.044,-.112,.004],[1.77,.0,-.055,-.055]],ZC=-.055;
const kes=y=>{let i=0;while(i<TB.length-2&&y>TB[i+1][0])i++;const a=TB[i],b=TB[i+1],t=mn(1,mx(0,(y-a[0])/(b[0]-a[0])));return[1,2,3].map(k=>a[k]+(b[k]-a[k])*t)};
const pw=(v,e)=>Math.sign(v)*ab(v)**e;
/* açı 0 öne bakar, artı yön +x */
const kafa=(q,y,off=0,k=1)=>{const[w,f,b]=kes(y),C=c(q),Z=C>0?ZC-f:b-ZC,x=pw(s(q),.88)*w*k,z=-pw(C,.88)*Z*k,l=Math.hypot(x,z)||1;return[x+(k?x/l*off:0),y,ZC+z+(k?z/l*off:0)]};
class Ek{constructor(n){this.n=n;this.P=[];this.M=[];this.I=[];this.B=[];this.b=''}
 v(p,id,ao){this.P.push(...p);this.M.push(id,ao);this.B.push(this.b);return this.P.length/3-1}
 /* u,v ızgarası; f(u,v,j) nokta verir. ters: iç yüz */
 iz(nu,nv,f,id,o={}){const a=o.a??0,b=o.b??2*PI,kap=b-a>6.28,cu=kap?nu:nu+1,t0=this.P.length/3,ii=typeof id==='function'?id:()=>id;for(let j=0;j<=nv;j++)for(let i=0;i<cu;i++)this.v(f(a+(b-a)*i/nu,j/nv,j),ii(j),o.ao?o.ao(j/nv):255);
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=t0+j*cu+i,q=t0+j*cu+(i+1)%cu,r=p+cu,t=q+cu;const g=o.ters?[p,q,r,q,t,r]:[p,r,q,q,r,t];this.I.push(...g);if(o.cift)this.I.push(...(o.ters?[p,r,q,q,r,t]:[p,q,r,q,t,r]))}return this}
 /* yuvarlatılmış kutu; e: köşe yuvarlaklığı */
 kutu(x,y,z,w,h,d,id,e=.35,ao=255){const n=mx(8,this.n>>1),m=mx(4,this.n>>2);return this.iz(n,m,(q,v)=>{const p=(v-.5)*PI;return[x+pw(c(p),e)*pw(s(q),e)*w,y+pw(s(p),e)*h,z-pw(c(p),e)*pw(c(q),e)*d]},id,{ao:()=>ao})}
 boru(a,b,r,id,r2=r){const d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d),k=d.map(v=>v/L),u=ab(k[1])>.9?[1,0,0]:[0,1,0],e=[k[1]*u[2]-k[2]*u[1],k[2]*u[0]-k[0]*u[2],k[0]*u[1]-k[1]*u[0]],l=Math.hypot(...e);for(let i=0;i<3;i++)e[i]/=l;const f=[e[1]*k[2]-e[2]*k[1],e[2]*k[0]-e[0]*k[2],e[0]*k[1]-e[1]*k[0]],n=mx(7,this.n>>1),R=[0,r,r*.98,r2*.98,r2,0],T=[0,0,.02,.98,1,1];return this.iz(n,5,(q,_,j)=>{const g=j<1||j>4?0:R[j];return[0,1,2].map(i=>a[i]+d[i]*T[j]+(e[i]*c(q)+f[i]*s(q))*g)},id)}}
/* yan kesiti verilen tepe: L=[[y(açı), dışarı, yarıçap oranı, y taban]] */
const tepe=(k,L,id,o)=>k.iz(k.n,L.length-1,(q,_,j)=>{const[y,off,r=1]=L[j](q);const p=kafa(q,1.7,off,r);p[1]=y;return p},id,{...o});
const kubbe=(y0,off,ust=1.788)=>[.0,.25,.5,.72,.88,.96,1].map(t=>q=>{const a=y0(q);return[a,t]}).map((f,i)=>q=>{const[a,t]=f(q),y=a+(1.768-a)*s(t*PI/2);return[y,off,t]});
const dome=(k,y0,off,id,m=7)=>k.iz(k.n,m,(q,v)=>{const a=y0(q),y=a+(1.7695-a)*s(v*PI/2),p=kafa(q,y,off*c(v*PI/2*.96));p[1]+=off*s(v*PI/2);return p},id);
const BAS={
 /* sultan: kırmızı tepeli beyaz kavuk, sorguç, sakal, kuşak ve önü açık kaftan eteği */
 sultan(k){const n=mx(12,k.n),kat=(q,y)=>.004*s(q*5+y*110);
  tepe(k,[[1.694,.006],[1.708,.034],[1.735,.047],[1.765,.045],[1.79,.03],[1.802,.008]].map(([y,o])=>q=>[y+.006*s(q*2+y*40)*(y>1.7?1:0),o+kat(q,y)]),19);
  const hl=(y,rx,rz)=>q=>[s(q)*rx,y,ZC+.006-c(q)*rz],L=[hl(1.772,.085,.108),hl(1.8,.078,.093),hl(1.835,.064,.076),hl(1.872,.046,.056),hl(1.886,.02,.026),hl(1.89,0,0)];k.iz(k.n,L.length-1,(q,_,j)=>L[j](q),18);
  const zf=kafa(0,1.7,.047)[2];k.kutu(0,1.752,zf-.006,.016,.021,.008,14,.7);k.kutu(0,1.752,zf-.015,.007,.009,.004,18,.8);k.boru([0,1.77,zf-.004],[.002,1.86,zf+.012],.003,19,.010);k.boru([.002,1.855,zf+.012],[.008,1.895,zf+.035],.010,19,.002);
  k.iz(n,6,(a,v)=>{const u=ab(s(a)),ust=1.59+.07*u*u*u,alt=1.5+.06*u,y=alt+(ust-alt)*v,p=kafa(a,mx(1.54,y),.006+.008*s(PI*v)+.002*s(a*23+v*9));p[1]=y;return p},20,{a:-1.55,b:1.55,cift:1});
  for(const u of[-1,1])k.boru([u*.004,1.61,-.176],[u*.052,1.592,-.16],.008,20,.002);
  const halka=(y,rx,rz,q)=>[s(q)*rx,y,-.02-c(q)*rz];
  k.b='pel';k.iz(20,3,(q,v)=>halka(.95+.09*v,.178+.008*s(v*PI),.158+.008*s(v*PI),q),19,{cift:1});k.kutu(0,.995,-.19,.028,.034,.012,14,.6);
  for(const u of[-1,1]){k.b=u>0?'thR':'thL';const et=(y,rx,rz)=>(a)=>halka(y,u*rx,rz,a);
   k.iz(14,5,(a,v)=>{const w=1-v;return halka(.44+.54*v,u*(.188+.07*w+.008*s(a*9)*w),.174+.062*w+.006*s(a*7)*w,a)},18,{a:.22,b:PI-.02,cift:1});
   k.iz(14,1,(a,v)=>halka(.43+.035*v,u*(.264-.004*v),.24-.004*v,a),14,{a:.22,b:PI-.02,cift:1});
   k.iz(1,5,(a,v)=>{const w=1-v;return halka(.44+.54*v,u*(.192+.07*w),.178+.062*w,.22+a*.09)},14,{a:0,b:1,cift:1})}
  },
 bere(k){const R=q=>mx(0,s(q))**1.3,y0=q=>1.684+.014*c(q);tepe(k,[q=>[y0(q),.004],q=>[y0(q),.008],q=>[y0(q)+.017,.009]],17);
  tepe(k,[q=>[y0(q)+.016,.007],q=>[y0(q)+.022-.004*R(q),.02+.03*R(q)],q=>[y0(q)+.036-.02*R(q),.032+.046*R(q)],q=>[y0(q)+.056-.036*R(q),.03+.052*R(q)],q=>[y0(q)+.076-.034*R(q),.012+.036*R(q),.96],q=>[1.784-.022*R(q)+.006*c(q*2),.004+.02*R(q),.68],q=>[1.791-.01*R(q),0,.34],q=>[1.791,0,0]],12);
  const p=kafa(-.52,1.712,.0);k.kutu(p[0]*1.16,1.719,p[2]-.012,.013,.016,.005,14,.6)},
 kep(k){const y0=q=>1.692;tepe(k,[q=>[y0(q),.004],q=>[y0(q),.008],q=>[y0(q)+.02,.01],q=>[y0(q)+.022,.008],q=>[y0(q)+.064,.0075],q=>[y0(q)+.080+.004*c(q),.003,.97],q=>[1.787,0,.5],q=>[1.788,0,0]],15);k.iz(mx(8,k.n>>1),3,(a,v)=>{const u=c(a*1.36),p=kafa(a,1.694,.007+.07*mx(0,u)**.55*v);p[1]=1.7-.024*v*v-.016*v*s(a)**2;return p},15,{a:-1.12,b:1.12,cift:1})},
 sapka(k){const y0=()=>1.696;tepe(k,[q=>[y0(),.004],q=>[y0(),.009],q=>[y0()+.022,.011],q=>[y0()+.024,.009],q=>[y0()+.07,.008],q=>[y0()+.084,.001,.95],q=>[1.79,0,.5],q=>[1.791,0,0]],15);k.iz(k.n,4,(q,v)=>{const p=kafa(q,1.697,.008+.062*v);p[1]=1.7-.03*v*v+.026*v*v*s(q)**2+.004*v*s(q*5);return p},15,{cift:1})},
 orgu(k){const y0=q=>1.677+.012*c(q);tepe(k,[q=>[y0(q)+.006,.004],q=>[y0(q),.011],q=>[y0(q)+.004,.017],q=>[y0(q)+.03,.0185],q=>[y0(q)+.036,.013]],16);dome(k,q=>y0(q)+.03,.013,16)},
 pusi(k){const y0=q=>1.692+.01*c(q),d=(q,y)=>.004*s(y*210+q*2)+.003*s(q*5+y*60);tepe(k,[q=>[y0(q)-.004,.005],q=>[y0(q),.018],q=>[y0(q)+.014,.026+d(q,1)],q=>[y0(q)+.03,.024+d(q,2)],q=>[y0(q)+.04,.013]],10);dome(k,q=>y0(q)+.034,.014,10);
  k.iz(mx(8,k.n>>1),6,(a,v)=>{const y=1.712-.235*v,p=kafa(a,mx(1.6,y),.018+.05*v+.008*s(a*7)*v);p[1]=y+.03*v*c(a*2);return p},10,{a:1.75,b:4.53,cift:1});
  k.iz(k.n,7,(q,v)=>{const y=1.505+.125*v+.012*v*c(q),p=kafa(q,y,.016+.012*(1-v)+d(q,y)+.012*gs((q>PI?q-2*PI:q)/.3)*v);p[1]=y;return p},10,{cift:1})},
 kar(k){k.iz(k.n,8,(q,v)=>{const y=1.49+.155*v+.012*v*(1-c(q)),p=kafa(q,y,.007+.012*gs((q>PI?q-2*PI:q)/.26)*s(v*PI));p[1]=y;return p},9,{cift:1});dome(k,q=>1.692-.05*mx(0,-c(q)*.9+.1),.008,9);k.iz(mx(8,k.n>>1),2,(a,v)=>{const y=1.64+.06*v;return kafa(a,y,.0085)},9,{a:.95,b:2*PI-.95})},
 maske(k){k.iz(mx(10,k.n>>1),7,(a,v)=>{const y=1.538+.172*v,p=kafa(a,y,.013+.02*gs((y-1.6)/.03)*gs(a/.55));p[1]=y;return p},17,{a:-1.35,b:1.35,cift:1});for(const u of[-1,1]){const p=[u*.034,1.664,-.169];k.iz(12,3,(q,v)=>{const r=.0265*mn(1,v*1.4);return[p[0]+c(q)*r+u*0,p[1]+s(q)*r*.94,p[2]-.012+.010*(r/.0265)**2+ab(c(q)*r*.4)]},j=>j>2?8:7,{ters:1,cift:1});k.boru([u*.03,1.592,-.176],[u*.078,1.572,-.196],.024,8,.026);k.boru([u*.076,1.573,-.195],[u*.084,1.57,-.199],.02,17)}
  k.boru([0,1.588,-.185],[0,1.578,-.205],.02,8);for(const y of[1.655,1.715])k.iz(k.n,1,(q,v)=>{const p=kafa(q,y+.012*v,.004);return p},8,{a:1.2,b:2*PI-1.2,cift:1})},
 gozluk(k){for(const u of[-1,1]){k.iz(12,2,(q,v)=>[u*.033+c(q)*.026*v,1.664+pw(s(q),.8)*.019*v-.002*v*(c(q)*u),-.176+.012*(v*c(q)*u+1)*.6],7,{ters:1,cift:1});k.boru([u*.058,1.668,-.165],[u*.084,1.668,-.055],.0022,8)}k.boru([-.01,1.668,-.171],[.01,1.668,-.171],.0025,8)},
 kayak(k){k.iz(mx(10,k.n>>1),2,(a,v)=>{const y=1.64+.05*v;return kafa(a,y,.024+.006*s(v*PI))},7,{a:-.92,b:.92});for(const e of[0,1])k.iz(mx(10,k.n>>1),4,(a,v,j)=>{const y=(e?1.69:1.64),q=v*2*PI;const p=kafa(a,y,.02+.008*c(q));p[1]=y+.006*s(q);return p},8,{a:-1.02,b:1.02,cift:1});for(const u of[-1,1])k.iz(4,2,(a,v)=>kafa(u*(.92+a*.12),1.64+.05*v,.012+.014*(1-a)),8,{a:0,b:1,cift:1});k.iz(k.n,1,(q,v)=>kafa(q,1.655+.022*v,.0135),8,{a:.95,b:2*PI-.95,cift:1})}};
/* gövde parçaları; z0 dizin ön yüzü */
const DON={
 cant(k){k.b='s3';k.kutu(0,1.235,.165,.142,.165,.062,15);k.kutu(0,1.17,.232,.108,.082,.026,3);k.kutu(0,1.325,.226,.095,.035,.02,3);for(const u of[-1,1]){k.kutu(u*.15,1.18,.17,.022,.07,.045,3);k.kutu(u*.085,1.39,.105,.018,.02,.05,3)}k.boru([-.165,1.43,.165],[.165,1.43,.165],.042,12)},
 telsiz(k){k.b='s3';k.kutu(-.12,1.36,.118,.03,.06,.02,8);k.boru([-.135,1.41,.12],[-.145,1.72,.14],.0035,8,.0015)},
 dizlik(k,z0){for(const u of['R','L']){k.b='sh'+u;const e=u==='R'?1:-1,x=e*.15,z=z0+.074;k.iz(10,4,(a,v)=>{const w=v*2-1,r=.079+.008*(1-w*w);return[x+s(a)*r*.96,.525+w*.066*c(a*.55),z-c(a)*r]},3,{a:-1.15,b:1.15,cift:1});k.iz(10,3,(a,v)=>{const w=v*2-1;return[x+s(a)*.089*.9,.532+w*.034*c(a),z-c(a)*(.092+.004*(1-w*w))]},8,{a:-.62,b:.62,cift:1});for(const y of[.482,.563])k.iz(12,1,(q,v)=>[x+s(q)*.082,y+.018*(v-.5),z-c(q)*(c(q)>0?.079:.09)],3,{a:1.05,b:2*PI-1.05,cift:1})}},
 omuzluk(k){for(const u of['R','L']){k.b='ar'+u;const e=u==='R'?1:-1;k.iz(12,5,(a,v)=>{const q=v*1.45,r=s(q),X=c(q)*.076,Y=r*c(a)*.082,Z=r*s(a)*.088;/* eksen omuzdan dışa yukarı */const t=.72;return[e*(.222+X*c(t)-Y*s(t)+.012),1.405+X*s(t)+Y*c(t),-.02+Z]},6,{cift:1,ters:e<0})}},
 kilif(k){k.b='thR';k.kutu(.214,.75,-.03,.02,.075,.042,8);k.kutu(.222,.83,-.012,.013,.035,.022,17);for(const y of[.72,.785])k.iz(14,1,(q,v)=>[.106+s(q)*.108,y+.02*(v-.5),-.032-c(q)*.105],3,{cift:1})},
 kemer(k){k.b='pel';for(const a of[-.9,.9,2.3,-2.3])k.kutu(s(a)*.165,.965,-.035-c(a)*.135,.036,.045,.028,3)}};
export const BASLIK=Object.keys(BAS),DONANIM=Object.keys(DON);
/* ek: "bere+gozluk+dizlik" gibi; d ayrıntı düzeyi 0..2. {P,N,M,I,B} döner */
export function parca(ek,d,ct){const k=new Ek([30,18,11][d]),L=ek.split('+');k.b='hd';for(const a of L){if(BAS[a]&&!(d>1&&/gozluk/.test(a))){k.b='hd';BAS[a](k)}}for(const a of L)if(DON[a]&&d<2+(a==='cant'))DON[a](k,ct?-.133:-.093);
 const n=k.P.length/3,N=new Float32Array(n*3),P=k.P,I=k.I;/* çift yüzlerde ikinci yüzün normali eklenmez */const gor=new Set();for(let i=0;i<I.length;i+=3){const[a,b,e]=[I[i],I[i+1],I[i+2]],key=[a,b,e].sort((x,y)=>x-y).join();if(gor.has(key))continue;gor.add(key);const u=[0,1,2].map(q=>P[b*3+q]-P[a*3+q]),w=[0,1,2].map(q=>P[e*3+q]-P[a*3+q]),x=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const t of[a,b,e])for(let q=0;q<3;q++)N[t*3+q]+=x[q]}
 for(let i=0;i<n;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let q=0;q<3;q++)N[i*3+q]/=l}return{P:new Float32Array(P),N,M:new Uint8Array(k.M),I,B:k.B}}
