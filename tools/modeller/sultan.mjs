/* node yap/sultan.mjs <web klasörü>: sultan.bin (kaftanlı asker, 3 ayrıntı düzeyi). Malzemeler: 0 ten, 11 göz, 4 çizme, 18 kırmızı kavuk, 19 sarık bezi, 14 altın, 20 sakal, 21 kaftan, 22 kürk, 23 kuşak, 24 tüy, 25 kın */
import fs from 'fs';import {o,kemik,NO,tr,E} from './kisi.mjs';import {kes,yeni,ekle,normal,golge,kivrim,yaz,Kutu,agac} from './ag.mjs';import {giysi,bas,NRMV} from './parca.mjs';import {seviye,elle} from './uret.mjs';
const PI=Math.PI,s=Math.sin,c=Math.cos,mx=Math.max,ab=Math.abs,YV=([u,v])=>[u,1-v],Y0=()=>[0,0];
const parca=(d,F,mat,sis=0)=>{const m=giysi(d),n=m.v.map(()=>[0,0,0]);if(sis){const A=ekle(yeni(),m,{F:F?f=>F(m,f):undefined});normal(A);const g={};A.P.forEach((p,i)=>g[p.join()]=A.N[i]);m.v=m.v.map(p=>{const q=g[p.join()];return q?p.map((x,k)=>x+q[k]*sis*10):p})}return[m,ekle(yeni(),m,{tr,mat,uv:YV,F:F?f=>F(m,f):undefined})]};
/* cüppe parçaları uv yerine göre ayrılır */
const uvO=(m,f)=>{const a=[0,0];for(const[,t]of f.p){a[0]+=m.vt[t][0]/f.p.length;a[1]+=m.vt[t][1]/f.p.length}return a};
const GOV=(m,f)=>{const[u,v]=uvO(m,f);return u<.525&&v<.78&&!(v>.83)},KOL=(m,f)=>{const[u,v]=uvO(m,f);return u>.52&&v>.355&&v<.62},PEL=(m,f)=>{const[u,v]=uvO(m,f);return u>.52&&v<.352};
/* düzgün yüzey üretici: f(u,v) nokta, w kemik */
const yuzey=(A,nu,nv,f,mat,w,kap=1)=>{const b=A.P.length,p0=A.np,C=kap?nu:nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<C;i++){A.P.push(f(i/nu,j/nv));A.U.push([0,0]);A.M.push(mat);A.W.push(typeof w==='function'?w(i/nu,j/nv):[[NO[w],1]]);A.pi.push(p0+j*C+i)}A.np+=C*(nv+1);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*C+i,d=b+j*C+(i+1)%C,e=a+C,g=d+C;A.T.push([a,d,e],[d,g,e])}return A};
const ters=A=>{A.T=A.T.map(t=>[t[0],t[2],t[1]]);return A};
/* eğri boyunca boru: P(t) merkez, r(t) [yatay,dik] yarıçap */
const boru=(A,n,m,P,r,mat,w,yan=[1,0,0])=>{const Y=[...Array(m+1).keys()].map(j=>{const t=j/m,p=P(t),q=P(Math.min(1,t+.01)),z=P(Math.max(0,t-.01));let d=q.map((x,i)=>x-z[i]);const l=Math.hypot(...d);d=d.map(x=>x/l);let e=[d[1]*yan[2]-d[2]*yan[1],d[2]*yan[0]-d[0]*yan[2],d[0]*yan[1]-d[1]*yan[0]];const k=Math.hypot(...e);e=e.map(x=>x/k);const f=[e[1]*d[2]-e[2]*d[1],e[2]*d[0]-e[0]*d[2],e[0]*d[1]-e[1]*d[0]];return{p,e,f,r:r(t)}});return yuzey(A,n,m,(u,v)=>{const y=Y[Math.round(v*m)],a=u*2*PI;return[0,1,2].map(i=>y.p[i]+y.f[i]*c(a)*y.r[0]+y.e[i]*s(a)*y.r[1])},mat,w)};
const ZC=-.055;
const sarik=()=>{const A=yeni();
 /* sarılmış bez: kıvrımlar önde çaprazlaşır */
 yuzey(A,96,34,(u,v)=>{const q=u*2*PI,on=c(q),f=-2.05+v*4.05,qs=ab(((u+.5)%1)-.5)*2,k=Math.pow(ab(s(f*3.6+qs*5.2+(u<.5?.55:0))),.42),k2=ab(s(f*8+qs*11+q)),g=.0175*k+.003*k2,R=.076+.0135*(on<0?-on*.9:on*.7),b=.053+g,rr=R+.022+b*c(f)*(1.02),y=1.750-.010*(on<0?-on:0)+(.066+g*.8)*s(f)+.006*mx(0,on);return[s(q)*rr*.93,y,ZC-c(q)*rr*1.06]},19,'hd');ters(A);
 /* dilimli kırmızı kavuk */
 yuzey(A,72,16,(u,v)=>{const q=u*2*PI,h=Math.pow(v,.8),d=1+.055*Math.pow(ab(s(q*8)),.6)*(1-v*.55),r=(.094*Math.sqrt(mx(0,1-Math.pow(v,3.2)))+.0005)*d;return[s(q)*r*.95,1.785+.122*h,ZC+.006-c(q)*r]},18,'hd');
 yuzey(A,14,8,(u,v)=>{const q=u*2*PI,a=v*PI;return[s(q)*s(a)*.010,1.910-c(a)*.011,ZC+.006-c(q)*s(a)*.010]},14,'hd');
 return A};
const sorguc=()=>{const A=yeni(),zf=ZC-.203,y0=1.752;const top=(x,y,z,r,rz,m,yy=1)=>yuzey(A,16,9,(u,v)=>{const q=u*2*PI,a=v*PI;return[x+s(q)*s(a)*r,y-c(a)*r*yy,z-c(q)*s(a)*rz]},m,'hd');
 top(0,y0,zf+.004,.021,.010,14,1.25);top(0,y0,zf-.004,.0115,.009,26,1.25);for(let i=0;i<8;i++){const a=i/8*2*PI+.39;top(s(a)*.0205,y0+c(a)*.0255,zf-.001,.0038,.0038,27)}
 boru(A,8,6,t=>[0,y0+.02+.05*t,zf+.004+.006*t],t=>[.0045-.0015*t,.0045-.0015*t],14,'hd');
 /* tüy demeti */
 for(let i=-4;i<=4;i++){const a=i*.115,L=.15-.012*ab(i);boru(A,6,10,t=>[s(a)*L*t+.012*i*.2,y0+.068+c(a)*L*t-.03*t*t*ab(a),zf+.010+.05*t*t+.002*ab(i)],t=>[.0088*s(PI*Math.min(1,.12+t*.88))+.0008,.0022*(1-t)+.0008],24,'hd')}
 return A};
const kilic=()=>{const A=yeni(),P=t=>[-.205-.02*t,.985-.50*t,-.10+.46*t+.16*t*t];boru(A,10,26,P,t=>[.012,.027-.006*t],25,'pel');for(const[a,b]of[[0,.075],[.36,.40],[.62,.66],[.93,1]])boru(A,10,5,t=>P(a+(b-a)*t),t=>[.0145,.030-.006*a],14,'pel');
 boru(A,10,10,t=>[-.203,.985+.13*t,-.10-.085*t-.03*t*t],t=>[.013,.015+.004*s(t*PI)],28,'pel');boru(A,8,8,t=>[-.203,.998+.03*t,-.155+.10*t],t=>[.008,.007],14,'pel');yuzey(A,12,8,(u,v)=>{const q=u*2*PI,a=v*PI;return[-.203+s(q)*s(a)*.018,1.126-c(a)*.02,-.222-c(q)*s(a)*.02]},14,'pel');return A};
const hancer=()=>{const A=yeni(),P=t=>[.045+.05*t,1.085-.17*t,-.178-.012*s(t*PI)-.0*t];boru(A,10,14,P,t=>[.012*(1-.45*t),.017*(1-.55*t)],14,'pel');boru(A,10,8,t=>[.045-.032*t,1.09+.085*t,-.18-.012*t],t=>[.010,.012+.006*ab(c(t*PI))],28,'pel');for(let i=0;i<3;i++)yuzey(A,10,6,(u,v)=>{const q=u*2*PI,a=v*PI,p=P(.2+i*.26);return[p[0]+s(q)*s(a)*.006,p[1]-c(a)*.008,p[2]-.012+i*.002-c(q)*s(a)*.005]},i%2?27:26,'pel');return A};
export function sultan(){const L=[],k=(A,x)=>{normal(A);L.push([A,x]);return A};
 /* etek: iki bacağın ağırlığı önde arkada yumuşak karışır, bacak arasında yırtılmaz */
 const etek=A=>{A.W=A.W.map((w,i)=>{const[x,y]=A.P[i];if(y>.95)return w;const k=Math.min(1,mx(0,(.95-y)/.15)),t0=Math.min(1,mx(0,(x+.17)/.34)),t=t0*t0*(3-2*t0),R=[];for(const[b,v]of w){const n=typeof b==='number'?b:kemik(b),m=/^(th|sh|ft|to)([RL])$/.exec(Object.keys(NO).find(q=>NO[q]===n)||'');if(!m){R.push([n,v]);continue}const q=m[1]==='to'?'ft':m[1];R.push([n,v*(1-k)],[NO[q+'R'],v*k*t],[NO[q+'L'],v*k*(1-t)])}return R});return A};
 k(etek(parca('donitz_monk_robe',GOV,21)[1]),1);k(parca('donitz_monk_robe',KOL,21)[1],1);
 /* pelerin iki kat: dışta kumaş, içte kürk yaka (önde göğse iner) */
 const yaka=p=>{const x=ab(p[0]),d=mx(0,1.49-p[1]),t=Math.min(1,mx(0,(.03-p[2])/.12)),k=t*t*(3-2*t),on=.128-.32*d-mx(0,x-.02*d)*.96,ar=.150-Math.hypot(x*.95,d*.95);return on*k+ar*(1-k)};
 k(parca('donitz_monk_robe',PEL,21,.004)[1],1);k(kes(parca('donitz_monk_robe',PEL,22,.021)[1],yaka),1.2);
 k(kes(parca('donitz_monk_robe',GOV,23,.017)[1],p=>Math.min(p[1]-.985-.01*s(p[0]*9),1.095+.006*s(p[0]*14)-p[1])),1.1);
 {const b=giysi('mindfront_shoes_biker_boots_male');k(kes(ekle(yeni(),b,{tr,mat:4,uv:Y0}),p=>.21-p[1]),.5)}
 {const A=yeni();elle({v:o.v,vt:o.vt,w:o.w,f:o.f},f=>f.g==='body'&&f.p.every(([i])=>/^(finger|wrist|metacarpal|lowerarm02)/.test([...o.w[i]].sort((a,b)=>b[1]-a[1])[0]?.[0]||'')),0,A,()=>[.45,.03]);k(A,1.1)}
 {const A=yeni();bas(A);A.U=A.U.map(([u,v])=>[u*.5,1-v]);k(A,1.7)}
 k(sarik(),1.1);k(sorguc(),.9);k(parca('elvs_scruffy_beard1',null,20)[1],3);k(kilic(),.6);k(hancer(),.6);
 const P=[],T=[];for(const[A]of L){const b=P.length;P.push(...A.P);for(const q of A.T)T.push(q.map(i=>i+b))}const bv=agac(P,T);for(const[A]of L){golge(A,.2,.003,bv);if(![0,20,24].includes(A.M[0]))kivrim(A,1.3)}
 console.log(L.map(([A])=>A.M[0]+':'+A.T.length).join(' '));return L}
const kb=b=>typeof b==='number'?b:kemik(b),K=new Kutu(),M={},L=sultan();for(const[a,n]of[['',30000],['Lo',9500],['Xs',3000]]){const A=seviye(L,n);M['s'+a]=yaz(K,A,2,kb);console.log('s'+a,A.P.length,A.T.length)}
let b=Buffer.from(JSON.stringify(M));if(b.length%4)b=Buffer.concat([b,Buffer.alloc(4-b.length%4,32)]);const u=Buffer.alloc(4);u.writeUInt32LE(b.length);fs.writeFileSync(process.argv[2]+'/sultan.bin',Buffer.concat([u,b,K.bit()]));console.log('KB',(b.length+K.o)>>10);
