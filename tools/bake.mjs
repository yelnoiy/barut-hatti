// Asker ve el modellerini işaretli uzaklık alanlarından (SDF) üretip web/models.bin dosyasına yazar.
// Kullanım: node tools/bake.mjs
import fs from 'fs';
const {sqrt,min,max,abs,sin,cos,exp,hypot,floor,ceil}=Math;
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
/* ---- temel şekiller ---- */
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
const cone=(a,b,r1,r2)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2;return p=>{const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],t=cl((x*d[0]+y*d[1]+z*d[2])/l,0,1);return hypot(x-d[0]*t,y-d[1]*t,z-d[2]*t)-mix(r1,r2,t)}};
const ell=(c,r)=>p=>{const x=(p[0]-c[0]),y=(p[1]-c[1]),z=(p[2]-c[2]),a=hypot(x/r[0],y/r[1],z/r[2]),b=hypot(x/r[0]**2,y/r[1]**2,z/r[2]**2);return b<1e-6?-min(...r):a*(a-1)/b};
const box=(c,h,r,rx=0,ry=0,rz=0)=>{const cx=cos(rx),sx=sin(rx),cy=cos(ry),sy=sin(ry),cz=cos(rz),sz=sin(rz);return p=>{let x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],t;
 if(rz){t=x*cz+y*sz;y=-x*sz+y*cz;x=t}if(ry){t=x*cy-z*sy;z=x*sy+z*cy;x=t}if(rx){t=y*cx+z*sx;z=-y*sx+z*cx;y=t}
 const a=abs(x)-h[0]+r,b=abs(y)-h[1]+r,d=abs(z)-h[2]+r;return hypot(max(a,0),max(b,0),max(d,0))+min(max(a,b,d),0)-r}};
const uni=(k,...f)=>p=>{let d=f[0](p);for(let i=1;i<f.length;i++)d=k?smin(d,f[i](p),k):min(d,f[i](p));return d};
const sub=(a,b)=>p=>max(a(p),-b(p)),isect=(a,b)=>p=>max(a(p),b(p));
const mirX=f=>p=>f([abs(p[0]),p[1],p[2]]);
const off=(f,g)=>p=>f(p)+g(p);
const chain=(pts,r,k=.004)=>uni(k,...pts.slice(1).map((q,i)=>cone(pts[i],q,r[i],r[i+1])));
/* ---- iskelet ---- */
export const J={hip:[0,.96,0],spine:[0,1.1,.005],chest:[0,1.28,.012],neck:[0,1.52,.012],sh:[.19,1.455,.012],el:[.32,1.2,.02],wr:[.437,.97,0],th:[.1,.93,0],kn:[.115,.5,-.005],an:[.12,.095,.015],toe:[.135,.03,-.15],top:[0,1.8,0]};
const m=a=>[-a[0],a[1],a[2]];
const BONES=[[J.hip,J.spine],[J.spine,J.chest],[J.chest,J.neck],[J.neck,J.top],[J.sh,J.el],[J.el,J.wr],[m(J.sh),m(J.el)],[m(J.el),m(J.wr)],[J.th,J.kn],[J.kn,J.an],[J.an,J.toe],[m(J.th),m(J.kn)],[m(J.kn),m(J.an)],[m(J.an),m(J.toe)]];
const segD=(p,[a,b])=>cone(a,b,0,0)(p);
const SK={hips:0,spine:1,chest:2,head:3,uR:4,fR:5,uL:6,fL:7,tR:8,sR:9,ftR:10,tL:11,sL:12,ftL:13,hR:14,hL:15};
/* ---- kumaş kıvrımları ---- */
const fold=(A,f=1)=>p=>A*(sin(p[1]*55*f+sin(p[0]*31+p[2]*23)*2.2)*.5+sin(p[1]*90*f+p[2]*45+sin(p[0]*40)*1.5)*.3+sin(p[0]*70+p[1]*38)*.2);
const nearY=(y,w)=>p=>exp(-(((p[1]-y)/w)**2));
/* ---- parçalar ---- */
const M={skin:0,top:1,pants:2,vest:3,boot:4,glove:5,hard:6,lens:7,gear:8,wrap:9};
function pants(){
 const leg=mirX(uni(.05,cone([.095,.93,.005],[.112,.52,-.008],.098,.07),cone([.115,.5,-.005],[.12,.2,.015],.068,.06),ell([.117,.36,.025],[.066,.12,.07]),ell([.09,.92,.05],[.095,.1,.085])));
 const pel=ell([0,.985,.005],[.172,.115,.118]);
 const f=uni(.05,leg,pel);
 return off(f,p=>fold(.0055)(p)*(.35+nearY(.5,.09)(p)+nearY(.2,.08)(p)*1.4+nearY(.84,.08)(p)*.7));
}
function jacket(){
 const tor=uni(.07,ell([0,1.33,.012],[.172,.17,.118]),ell([0,1.12,.005],[.152,.17,.108]),ell([0,1.02,.005],[.165,.09,.118]),mirX(ell([.1,1.42,.018],[.1,.075,.09])),cone([0,1.44,.015],[0,1.53,.012],.085,.066));
 const arm=mirX(uni(.03,cone([.185,1.445,.012],J.el,.072,.05),cone(J.el,J.wr,.05,.037),ell([.2,1.44,.012],[.074,.07,.075])));
 return off(uni(.045,tor,arm),p=>fold(.0045)(p)*(.4+exp(-(((abs(p[0])-.32)/.05)**2))*1.2+nearY(1.05,.06)(p)));
}
const boots=()=>{const f=uni(.03,cone([.12,.24,.018],[.12,.1,.018],.06,.055),ell([.123,.075,.01],[.052,.062,.085]),ell([.128,.052,-.095],[.053,.046,.088]));const sole=box([.126,.016,-.045],[.052,.016,.142],.014,0,-.05);
 const cut=p=>-(p[1]-.012);return mirX(uni(.004,off(p=>max(f(p),cut(p)),p=>p[1]>.1&&p[2]<.02?.0018*sin(p[1]*260):0),sole))};
const knees=()=>mirX(sub(ell([.115,.505,-.038],[.066,.088,.052]),ell([.115,.505,-.01],[.062,.12,.055])));
const vestCT=()=>{const f=box([0,1.29,-.108],[.14,.155,.022],.02,.06),b=box([0,1.3,.132],[.14,.165,.022],.02,-.04),str=mirX(chain([[.095,1.41,-.115],[.1,1.505,-.03],[.1,1.51,.06],[.095,1.43,.135]],[.02,.02,.02,.02],.01)),cum=isect(sub(ell([0,1.19,.01],[.192,.3,.152]),ell([0,1.19,.01],[.165,.32,.125])),box([0,1.2,.01],[.3,.07,.3],.01));return uni(.012,f,b,cum,str)};
const pouch=()=>uni(0,...[-.09,0,.09].flatMap(x=>[box([x,1.185,-.15],[.037,.065,.02],.009,.05),box([x,1.238,-.153],[.039,.022,.024],.008,.05)]),mirX(box([.182,1.18,.0],[.024,.06,.045],.014)),box([.1,1.345,-.143],[.026,.045,.016],.006,.06),box([-.095,1.36,-.14],[.032,.03,.012],.006,.06),box([.0,1.3,.17],[.11,.13,.035],.025,-.04));
const radio=()=>uni(0,box([-.155,1.33,.125],[.024,.055,.018],.006),cone([-.155,1.38,.125],[-.165,1.6,.14],.0045,.003),box([.0,1.375,-.14],[.03,.012,.008],.003));
const rigT=()=>{const belt=isect(sub(ell([0,1.2,.008],[.19,.3,.146]),ell([0,1.2,.008],[.168,.32,.122])),box([0,1.17,0],[.3,.075,.3],.01)),str=mirX(chain([[.1,1.23,-.125],[.11,1.44,-.085],[.095,1.51,.02],[.05,1.4,.13],[.03,1.23,.14]],[.015,.015,.015,.015,.015],.008));return uni(.008,belt,str)};
const pouchT=()=>uni(0,...[-.115,-.04,.04,.115].map(x=>box([x,1.165,-.148+abs(x)*.28],[.034,.082,.022],.012,.04,x*2.2)),...[-.115,-.04,.04,.115].map(x=>box([x,1.235,-.152+abs(x)*.28],[.035,.026,.026],.01,.04,x*2.2)));
const pack=()=>off(uni(.02,box([0,1.3,.185],[.135,.17,.068],.05),box([0,1.21,.255],[.1,.07,.026],.022),mirX(box([.14,1.25,.18],[.022,.08,.045],.02))),fold(.003));
const belt=()=>uni(.004,isect(sub(ell([0,1.0,.005],[.185,.3,.135]),ell([0,1.0,.005],[.168,.32,.118])),box([0,1.0,0],[.3,.024,.3],.006)),box([.0,1.0,-.132],[.026,.02,.008],.004),mirX(box([.165,.985,.05],[.02,.045,.036],.012)));
const holster=()=>uni(.006,box([.196,.83,-.005],[.018,.085,.036],.012,.05,0,.04),box([.2,.915,.012],[.015,.03,.022],.008,.35,0,.04),isect(sub(cone([.1,.93,.005],[.112,.52,-.008],.108,.08),cone([.1,.93,.005],[.112,.52,-.008],.095,.067)),box([.105,.79,0],[.2,.014,.2],.004)));
const face=()=>uni(.02,ell([0,1.685,.0],[.077,.105,.097]),ell([0,1.625,-.035],[.058,.058,.062]),cone([0,1.5,.018],[0,1.62,.012],.06,.058),mirX(ell([.03,1.665,-.075],[.03,.02,.024])),cone([0,1.695,-.092],[0,1.658,-.107],.011,.015),mirX(ell([.077,1.67,.008],[.012,.03,.018])),ell([0,1.72,-.085],[.05,.012,.018]));
const eyeCut=p=>box([0,1.69,-.11],[.068,.021,.06],.012)(p);
const balac=()=>off(sub(p=>face()(p)-.006,eyeCut),p=>.0015*sin(p[1]*150+sin(p[0]*50)*2)*nearY(1.56,.05)(p));
const helmet=()=>{const o=ell([0,1.712,.008],[.113,.118,.136]),i=ell([0,1.705,.008],[.1,.106,.122]),c=uni(.02,box([0,1.575,-.02],[.2,.1,.3],.02,-.02),mirX(box([.11,1.64,.0],[.05,.055,.055],.03)));return uni(.004,sub(sub(o,i),c),box([0,1.79,-.112],[.022,.026,.012],.006,.42),mirX(box([.108,1.715,.012],[.006,.011,.062],.003)),isect(p=>abs(o(p))-.003,box([0,1.71,0],[.3,.004,.3],.001)))};
const ears=()=>mirX(uni(.008,ell([.099,1.665,.008],[.026,.042,.034]),cone([.1,1.69,.008],[.092,1.76,.008],.008,.006)));
const goggle=()=>uni(.006,sub(box([0,1.695,-.098],[.078,.034,.028],.022),box([0,1.695,-.125],[.064,.022,.02],.012)),isect(sub(ell([0,1.695,0],[.108,.4,.128]),ell([0,1.695,0],[.102,.42,.122])),box([0,1.695,.0],[.2,.012,.2],.004)));
const lens=()=>isect(ell([0,1.695,-.05],[.09,.05,.068]),box([0,1.695,-.11],[.066,.024,.03],.012));
const glasses=()=>mirX(isect(ell([.03,1.69,-.07],[.05,.032,.045]),box([.034,1.692,-.11],[.03,.021,.035],.012,0,-.2)));
const shemagh=()=>off(uni(.03,ell([0,1.53,.005],[.118,.055,.108]),ell([0,1.565,-.012],[.098,.045,.1]),ell([0,1.485,-.075],[.105,.05,.055]),cone([.05,1.5,.09],[.06,1.36,.13],.035,.014)),p=>.0085*sin(p[1]*105+p[0]*26+sin(p[2]*28)*1.8)+.003*sin(p[0]*90+p[1]*60));
const beanie=()=>off(isect(sub(p=>ell([0,1.712,.008],[.094,.118,.116])(p),ell([0,1.69,.005],[.08,.1,.1])),p=>1.7+(p[2]<0?.018:-.03*cl(p[2]*10,0,1))-p[1]+.004*0),p=>.0016*sin(Math.atan2(p[0],p[2])*46)+(p[1]<1.735?-.005:0));
/* ---- eller: kabza (R), kundak altı (L), tabanca desteği (P). Birim metre, silah -Z yönüne bakar ---- */
const finger=(pts,r=.0098)=>chain(pts,pts.map((_,i)=>r*(1-.07*i)),.006);
function handR(){const F=[];for(let i=0;i<3;i++){const y=-.03-i*.0205,s=1-i*.06;F.push(finger([[.026,y+.004,.034],[.0365*s,y,.006],[.033*s,y-.002,-.03],[.008,y-.003,-.043*s],[-.022,y-.002,-.03],[-.03,y,-.008]]))}
 F.push(finger([[.026,-.004,.034],[.0375,-.004,-.002],[.034,-.008,-.034],[.012,-.013,-.052],[.001,-.014,-.051]]));
 F.push(chain([[.012,-.018,.05],[-.018,-.001,.044],[-.0325,.002,.012],[-.032,.0,-.016]],[.0155,.0135,.0115,.0095],.008));
 const palm=uni(.016,box([.022,-.035,.036],[.013,.043,.026],.012,.12),ell([.004,-.04,.05],[.026,.045,.018]),cone([.016,-.032,.052],[.03,-.047,.105],.027,.029));
 const kn=uni(.004,...[0,1,2,3].map(i=>ell([.0375,-.004-i*.0205,.022],[.008,.009,.011])));
 return uni(.006,uni(.0045,...F),palm,kn)}
function handL(){const F=[];for(let i=0;i<4;i++){const z=-.034+i*.0215,s=[.96,1,.98,.9][i];F.push(finger([[.006,-.05,z],[.0335*s,-.0405,z-.001],[.0445*s,-.013,z-.003],[.0405*s,.012*s,z-.004]]))}
 F.push(chain([[-.022,-.05,.038],[-.0405,-.03,.012],[-.0445,-.006,-.014],[-.04,.01,-.034]],[.0155,.013,.0115,.0095],.008));
 const palm=uni(.016,box([-.006,-.055,.0],[.028,.013,.042],.012,0,0,-.18),ell([-.02,-.054,.03],[.02,.018,.034]),cone([-.012,-.06,.035],[-.024,-.075,.1],.025,.029));
 return uni(.006,uni(.0045,...F),palm)}
function handP(){const F=[];for(let i=0;i<4;i++){const y=-.026-i*.0195;F.push(finger([[-.03,y,.034],[-.041,y-.001,.002],[-.036,y-.002,-.036],[-.006,y-.003,-.0575],[.024,y-.002,-.046],[.036,y,-.024]],.0095))}
 F.push(chain([[-.026,-.012,.05],[-.04,.004,.026],[-.041,.012,-.006],[-.036,.013,-.032]],[.0155,.0135,.0115,.0095],.008));
 const palm=uni(.016,box([-.034,-.05,.032],[.013,.04,.03],.012,.1),ell([-.022,-.055,.052],[.022,.042,.018]),cone([-.028,-.05,.05],[-.05,-.075,.1],.026,.029));
 return uni(.006,uni(.0045,...F),palm)}
/* bıçak tutan yumruk: sap Y ekseninde, ağız yukarı; bilek arkadan ve alttan gelir. Sol el bunun aynadaki görüntüsüdür */
function handK(){const F=[];for(let i=0;i<4;i++){const y=-.0145-i*.0198,s=[1,1.03,1,.93][i];F.push(finger([[.016,y-.004,.033],[.0305*s,y,.009],[.0255*s,y+.001,-.0195],[.004,y,-.0275*s],[-.0165*s,y-.001,-.0185],[-.0218*s,y-.002,.004],[-.0125,y-.003,.0165]],.0098))}
 F.push(chain([[.008,-.026,.044],[-.0135,-.004,.034],[-.0245,.0045,.010],[-.0225,.0035,-.0145]],[.0158,.0132,.0112,.0094],.008));
 const palm=uni(.016,box([.0215,-.045,.026],[.0115,.041,.021],.0105,.1),ell([.005,-.05,.034],[.021,.042,.016]),cone([.013,-.055,.037],[.018,-.092,.088],.0265,.028));
 const kn=uni(.004,...[0,1,2,3].map(i=>ell([.0315,-.0145-i*.0198,.007],[.0085,.0092,.0115])));
 return uni(.006,uni(.0042,...F),palm,kn)}
const sleeve=()=>off(uni(.02,cone([0,0,0],[0,0,.3],.036,.056),cone([0,0,-.004],[0,0,.016],.0385,.0385)),p=>.0036*sin(p[2]*120+sin(p[0]*50+p[1]*44)*2)*cl(p[2]*14,0,1)+.0016*sin(p[2]*260+p[0]*60)*cl(p[2]*14,0,1));
const watch=()=>uni(.003,isect(sub(cone([0,0,-.04],[0,0,.06],.0475,.0475),cone([0,0,-.05],[0,0,.07],.041,.041)),box([0,0,.022],[.1,.1,.009],.003)),box([0,.046,.022],[.017,.007,.019],.004));

/* ---- yüzey çıkarma (surface nets) ---- */
function mesh(f,lo,hi,h){
 const nx=ceil((hi[0]-lo[0])/h)+1,ny=ceil((hi[1]-lo[1])/h)+1,nz=ceil((hi[2]-lo[2])/h)+1,G=new Float32Array(nx*ny*nz),id=(x,y,z)=>x+nx*(y+ny*z);
 // kaba geçiş: yüzeyden uzak blokları atla
 const B=4;for(let z=0;z<nz;z+=B)for(let y=0;y<ny;y+=B)for(let x=0;x<nx;x+=B){const c=f([lo[0]+(x+1.5)*h,lo[1]+(y+1.5)*h,lo[2]+(z+1.5)*h]),far=abs(c)>h*B*1.7;
  for(let k=z;k<min(z+B,nz);k++)for(let j=y;j<min(y+B,ny);j++)for(let i=x;i<min(x+B,nx);i++)G[id(i,j,k)]=far?c:f([lo[0]+i*h,lo[1]+j*h,lo[2]+k*h])}
 const V=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[];
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){let mk=0;const c=[];for(let i=0;i<8;i++){const v=G[id(x+(i&1),y+(i>>1&1),z+(i>>2))];c.push(v);if(v<0)mk|=1<<i}if(!mk||mk===255)continue;
  let n=0,a=0,b=0,d=0;for(let i=0;i<8;i++)for(const s of[1,2,4]){const j=i|s;if(j===i)continue;if((c[i]<0)===(c[j]<0))continue;const t=c[i]/(c[i]-c[j]);a+=(i&1)+(s===1?t:0);b+=(i>>1&1)+(s===2?t:0);d+=(i>>2)+(s===4?t:0);n++}
  V[id(x,y,z)]=pos.length/3;pos.push(lo[0]+(x+a/n)*h,lo[1]+(y+b/n)*h,lo[2]+(z+d/n)*h)}
 const q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const s=G[id(x,y,z)]<0;
  if(s!==G[id(x+1,y,z)]<0)q(V[id(x,y-1,z-1)],V[id(x,y,z-1)],V[id(x,y,z)],V[id(x,y-1,z)],s);
  if(s!==G[id(x,y+1,z)]<0)q(V[id(x-1,y,z-1)],V[id(x-1,y,z)],V[id(x,y,z)],V[id(x,y,z-1)],s);
  if(s!==G[id(x,y,z+1)]<0)q(V[id(x-1,y-1,z)],V[id(x,y-1,z)],V[id(x,y,z)],V[id(x-1,y,z)],s)}
 return{pos,idx}}
const grad=(f,p,e)=>{const g=[f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])],l=hypot(...g)||1;return g.map(v=>v/l)};

function build(parts,scale){
 const P=[],N=[],C=[],SI=[],SW=[],I=[];const all=parts.filter(q=>!q.alone);
 for(const q of parts){const h=q.h*scale,{pos,idx}=mesh(q.f,q.lo,q.hi,h),base=P.length/3;
  for(let i=0;i<pos.length;i+=3){const p=[pos[i],pos[i+1],pos[i+2]];let n=grad(q.f,p,h*.5);const d=cl(q.f(p),-h*.4,h*.4);for(let k=0;k<3;k++)p[k]-=n[k]*d;n=grad(q.f,p,h*.45);
   let ao=0;const S=q.alone?[q]:all;for(const[t,w]of[[.012,.9],[.035,.7],[.08,.42]]){const s=[p[0]+n[0]*t,p[1]+n[1]*t,p[2]+n[2]*t];let D=1;for(const r of S){if(s[0]<r.lo[0]-.1||s[0]>r.hi[0]+.1||s[1]<r.lo[1]-.1||s[1]>r.hi[1]+.1||s[2]<r.lo[2]-.1||s[2]>r.hi[2]+.1)continue;D=min(D,r.f(s))}ao+=w*cl((t-D)/t,0,1)}
   ao=cl(1-ao*.5,.18,1);
   P.push(...p);N.push(...n);C.push(typeof q.m==='function'?q.m(p,n):q.m,ao*255);
   let W=q.b.map(b=>b>13?[b,1]:[b,segD(p,BONES[b])]);if(q.b.length>1&&q.b[0]<14){const dm=min(...W.map(w=>w[1]));W=W.map(([b,d])=>[b,exp(-(d-dm)/(q.s||.022))])}W.sort((a,b)=>b[1]-a[1]);W=W.slice(0,4);while(W.length<4)W.push([0,0]);const t=W.reduce((a,w)=>a+w[1],0);
   const Q=W.map(w=>Math.round(w[1]/t*255));Q[0]+=255-Q.reduce((a,b)=>a+b,0);W.forEach((w,i)=>{SI.push(w[0]);SW.push(Q[i])})}
  for(const i of idx)I.push(base+i)}
 return{P,N,C,SI,SW,I}}
const O=(a,b)=>({lo:a,hi:b});
const hand=(f,b,h=.0085,mt=M.glove)=>({f,m:mt,b:[b],h,alone:1,...O([-.09,-.13,-.085],[.075,.05,.155])});
const body=t=>{const A=[0,1,2,4,5,6,7],L=[
 {f:pants(),m:M.pants,b:[0,8,9,11,12],h:.0135,...O([-.24,.1,-.17],[.24,1.12,.18])},
 {f:jacket(),m:M.top,b:A,h:.0135,...O([-.52,.9,-.17],[.52,1.62,.18])},
 {f:boots(),m:M.boot,b:[9,10],h:.011,...O([.03,-.03,-.23],[.22,.33,.12])},{f:boots(),m:M.boot,b:[12,13],h:.011,...O([-.22,-.03,-.23],[-.03,.33,.12])},
 {f:knees(),m:M.hard,b:[8,9],h:.01,...O([.03,.38,-.12],[.2,.62,.04])},{f:knees(),m:M.hard,b:[11,12],h:.01,...O([-.2,.38,-.12],[-.03,.62,.04])},
 {f:belt(),m:M.gear,b:[0],h:.0095,...O([-.23,.9,-.17],[.23,1.06,.17])},{f:holster(),m:M.gear,b:[8],h:.0095,...O([.0,.7,-.15],[.25,.98,.15])},
 {f:face(),m:M.skin,b:[3,2],h:.008,s:.03,...O([-.12,1.42,-.15],[.12,1.82,.13])},{f:balac(),m:M.wrap,b:[3,2],h:.0078,s:.03,...O([-.13,1.44,-.15],[.13,1.82,.13])},
 hand(handR(),14),hand(handL(),15)];
 if(t==='CT')L.push({f:vestCT(),m:M.vest,b:[1,2],h:.0115,...O([-.24,1.05,-.2],[.24,1.57,.2])},{f:pouch(),m:M.vest,b:[1,2],h:.0085,...O([-.24,1.08,-.2],[.24,1.47,.24])},{f:radio(),m:M.gear,b:[2],h:.008,...O([-.22,1.25,-.17],[.06,1.63,.17])},{f:helmet(),m:M.hard,b:[3],h:.0085,...O([-.14,1.56,-.17],[.14,1.86,.17])},{f:ears(),m:M.gear,b:[3],h:.0085,...O([-.15,1.6,-.05],[.15,1.79,.07])},{f:goggle(),m:M.gear,b:[3],h:.0075,...O([-.13,1.64,-.15],[.13,1.75,.15])},{f:lens(),m:M.lens,b:[3],h:.0085,...O([-.09,1.65,-.14],[.09,1.74,-.06])});
 else L.push({f:rigT(),m:M.vest,b:[1,2],h:.0105,...O([-.24,1.06,-.2],[.24,1.57,.2])},{f:pouchT(),m:M.vest,b:[1,2],h:.0085,...O([-.2,1.05,-.2],[.2,1.29,-.05])},{f:pack(),m:M.vest,b:[2,1],h:.0135,...O([-.19,1.08,.09],[.19,1.5,.31])},{f:shemagh(),m:p=>10,b:[3,2],h:.0095,s:.06,...O([-.16,1.3,-.16],[.16,1.65,.19])},{f:beanie(),m:M.pants,b:[3],h:.0085,...O([-.13,1.63,-.14],[.13,1.86,.16])},{f:glasses(),m:M.lens,b:[3],h:.0065,...O([-.09,1.65,-.14],[.09,1.74,-.04])});
 return L};
const vm=(f,h)=>[{...hand(f,14,h)}];
const slv=()=>[{f:sleeve(),m:M.top,b:[15],h:.0068,...O([-.08,-.08,-.055],[.08,.08,.37])},{f:watch(),m:M.gear,b:[15],h:.0042,...O([-.06,-.06,0],[.06,.07,.05])}];
const JOB={ct:[body('CT'),1.22],t:[body('T'),1.22],ctLo:[body('CT'),2.1],tLo:[body('T'),2.1],ctXs:[body('CT'),3.9],tXs:[body('T'),3.9],vR:[vm(handR(),.0036),1],vL:[vm(handL(),.0036),1],vP:[vm(handP(),.0036),1],vK:[vm(handK(),.0034),1],slv:[slv(),1],vRl:[vm(handR(),.0036),1.8],vLl:[vm(handL(),.0036),1.8],vPl:[vm(handP(),.0036),1.8],vKl:[vm(handK(),.0034),1.8],slvl:[slv(),1.8]};
const head={bones:BONES,models:{}},bufs=[];let at=0;const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=at;bufs.push(b);at+=b.length;const pad=(4-at%4)%4;if(pad){bufs.push(Buffer.alloc(pad));at+=pad}return o};
for(const k in JOB){const g=build(...JOB[k]),n=g.P.length/3;head.models[k]={n,i:g.I.length,P:put(Float32Array.from(g.P)),N:put(Int8Array.from(g.N.map((v,i)=>v*127).flatMap((v,i)=>i%3===2?[v,0]:[v]))),C:put(Uint8Array.from(g.C)),SI:put(Uint8Array.from(g.SI)),SW:put(Uint8Array.from(g.SW)),I:put(n>65535?Uint32Array.from(g.I):Uint16Array.from(g.I)),w:n>65535?4:2};console.log(k,n,'köşe',g.I.length/3,'üçgen')}
fs.writeFileSync('web/models.bin',Buffer.concat(bufs));fs.writeFileSync('web/js/models.js','export default '+JSON.stringify(head)+';\n');console.log((at/1e6).toFixed(2)+' MB');
