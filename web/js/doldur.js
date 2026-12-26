// Ayrıntılı doldurma: gerçek mermi, kovan, fişek, şerit parçaları. Silah uzayı: kabza üstü 0, namlu -Z; ölçüler mm.
import * as T from 'three';
import {B,Mm,birles} from './guns.js';
import {GLC} from './guns3.js';
import {gunMat} from './gfx.js';
import {iz,tekSure} from './hareket.js';
const{ST,PO,MT,BR,RB,RD,OL,PC,KG}=Mm,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a,b)=>v<a?a:v>b?b:v,sm=v=>{v=cl(v,0,1);return v*v*(3-2*v)},ar=(r,a,b)=>sm((r-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t,R=Math.random,ZA=V(0,0,1);
/* parçalar: tabanı 0'da, ucu ileri bakar */
const PR={
 m357:b=>b.cy(5.4,-1.5,0,0,BR,{n:20}).cy(2.1,-1.7,-1.4,0,PC,{n:12}).cy(4.75,0,33,0,BR,{n:20}).cy(4.4,33,37,0,MT,{n:20}).cy(4.4,37,43,0,MT,{r2:2.2,n:20}),
 k357:b=>b.cy(5.4,-1.5,0,0,BR,{n:20}).cy(2.1,-1.7,-1.4,0,PC,{n:12}).cy(.8,-1.75,-1.65,0,RB,{n:8,ao:40}).cy(4.75,0,33,0,BR,{n:20}).cy(4.1,33,33.15,0,RB,{n:16,ao:10}),
 dolduran:b=>b.cy(17.5,-9,-2,0,RB,{n:28}).cy(18.4,-6,-4,0,PO,{n:28}).cy(7,-22,-9,0,PC,{n:18}).cy(8,-24,-20,0,PC,{n:18}).cy(3,-2,6,0,PC,{n:12}),
 m40:b=>b.cy(19.6,-3,0,0,PC,{n:26}).cy(5,-3.4,-2.9,0,BR,{n:14}).cy(18.4,0,44,0,PC,{n:26}).cy(17.6,44,64,0,OL,{n:26}).cy(18.6,48,52,0,BR,{n:26}).cy(17.6,64,78,0,BR,{r2:13,n:26}).cy(13,78,86,0,BR,{r2:4,n:26}),
 k40:b=>b.cy(19.6,-3,0,0,PC,{n:26}).cy(5,-3.4,-2.9,0,RB,{n:14}).cy(18.4,0,44,0,PC,{n:26}).cy(17,44,44.2,0,RB,{n:20,ao:10}),
 f12:b=>b.cy(12.6,-2.2,0,0,BR,{n:22}).cy(3.2,-2.5,-2.1,0,PC,{n:12}).cy(11.6,0,18,0,BR,{n:22}).cy(11.3,18,62,0,RD,{n:22}).cy(11.3,62,65,0,RD,{r2:8.4,n:22}),
 k12:b=>b.cy(12.6,-2.2,0,0,BR,{n:22}).cy(3.2,-2.5,-2.1,0,PC,{n:12}).cy(1,-2.6,-2.4,0,RB,{n:8,ao:30}).cy(11.6,0,18,0,BR,{n:22}).cy(11.3,18,68,0,RD,{n:22}).cy(9.8,68,68.2,0,RB,{n:18,ao:10}),
 m9:b=>b.cy(5,0,1.4,0,BR,{n:14}).cy(4.9,1.4,19,0,BR,{n:14}).cy(4.5,19,24,0,BR,{n:14}).cy(4.5,24,29.5,0,BR,{r2:2,n:14}),
 m762:b=>b.cy(6.3,0,2,0,BR,{n:16}).cy(5.3,2,3.6,0,BR,{n:16}).cy(6.1,3.6,40,0,BR,{r2:5.8,n:16}).cy(5.8,40,46,0,BR,{r2:4.2,n:16}).cy(4.2,46,52,0,BR,{n:16}).cy(3.9,52,60,0,MT,{n:14}).cy(3.9,60,74,0,MT,{r2:.8,n:14}),
 serit:b=>b.bx(1,8,-34,34,15.5,PC,{b:.8}).bx(0,9,-36,36,3,ST,{b:.6,x:-7.2}).bx(0,9,-36,36,3,ST,{b:.6,x:7.2}),
 halka:b=>b.cy(5.4,14,19,0,ST,{n:12}).cy(5.4,28,33,0,ST,{n:12}).bx(14,33,-1.2,1.2,11,ST,{b:.4,x:-5.5}),
 kol357:b=>b.bx(81,87,21,46,9,ST,{b:1.5}).cy(5,62,88,44,ST,{n:16}).cy(3.2,79,84,20,ST,{n:12}),
 yildiz:b=>b.cy(7.2,31.5,34,44,ST,{n:6}).cy(2.7,34,112,44,PC,{n:12}).cy(3.6,106,115,44,ST,{n:12}),
 sil:0};
const MU=new Map(),KIS=new Set(['mp5','mp7','ump','uzi','vector','thompson','mp40','bizon','mac10','mp9','sar109','tec9']);
const GE={},ge=ad=>GE[ad]??=(()=>{const b=new B();PR[ad](b);const g=b.end({}).g;g.computeBoundingSphere();return g})();
export class Dolum{
 constructor(v){this.v=v;this.H={};this.D=[];this.F=[];this.don=0;this.donH=0;this.bs=0;this.o6=[];this.o3=[]}
 bas(){for(const k in this.H)this.H[k].n=0}
 son(){for(const k in this.H){const h=this.H[k];for(let j=h.n;j<h.L.length;j++)h.L[j].visible=false}}
 /* silaha bağlı parça */
 al(ad,x=0,y=0,z=0,rx=0,ry=0,rz=0){const h=this.H[ad]??={n:0,L:[]};let m=h.L[h.n];if(!m){m=new T.Mesh(ge(ad),gunMat('fabrika',1));m.frustumCulled=false;this.v.gun.add(m);h.L.push(m)}h.n++;m.visible=true;m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m}
 /* düşen parça: silah uzayındaki yer ve hızla başlar, sonra kendi başına düşer */
 at(g,mat,p,q,hiz,don,om=1.1){const v=this.v;let m=this.F.pop();if(!m){m=new T.Mesh();m.frustumCulled=false;v.g.add(m)}m.geometry=typeof g==='string'?ge(g):g;m.material=mat||gunMat('fabrika',1);m.visible=true;const G=v.gun;m.position.copy(p).applyQuaternion(G.quaternion).add(G.position);m.quaternion.copy(G.quaternion);if(q)m.quaternion.multiply(q);this.D.push({m,v:hiz.clone(),w:don,t:om})}
 /* şarjör ağzında görünen iki mermi */
 ustMermi(i,k,mag){if(!i.mag||k==='minigun'||k==='alev'||k==='bizon')return;let u=MU.get(i.mag);if(!u){const p=i.mag.attributes.position,L=[1e9,1e9,-1e9,-1e9],b=i.mag.boundingBox||(i.mag.computeBoundingBox(),i.mag.boundingBox),ty=b.max.y;for(let j=0;j<p.count;j++)if(p.getY(j)>ty-.012){L[0]=Math.min(L[0],p.getX(j));L[2]=Math.max(L[2],p.getX(j));L[1]=Math.min(L[1],p.getZ(j));L[3]=Math.max(L[3],p.getZ(j))}const d=(L[3]-L[1])*1e3,w=(L[2]-L[0])*1e3,ad=k==='saiga'||k==='aa12'?'f12':d<38||KIS.has(k)?'m9':'m762',boy={f12:67,m9:29,m762:74}[ad];u={ad,x:(L[0]+L[2])/2,y:ty,z:L[3]-.003,s:Math.min(1,d*.94/boy),e:Math.min(1,w*.6/12)};MU.set(i.mag,u)}for(let j=0;j<2;j++){const m=this.al(u.ad);m.scale.set(u.e,u.e,u.s);_v.set(u.x+(j?-1:1)*.0025*u.e*1.4,u.y+(j?-.006:.0015)*u.e,u.z).applyQuaternion(mag.quaternion);m.position.copy(_v).add(mag.position);m.quaternion.copy(mag.quaternion)}}
 adim(dt){for(let i=this.D.length-1;i>=0;i--){const d=this.D[i];d.t-=dt;if(d.t<=0){d.m.visible=false;this.F.push(d.m);this.D.splice(i,1);continue}d.v.y-=6.2*dt;d.m.position.addScaledVector(d.v,dt);const l=d.w.length();if(l>0)d.m.quaternion.premultiply(_q.setFromAxisAngle(_v.copy(d.w).divideScalar(l),l*dt))}}
 temizle(){for(const d of this.D){d.m.visible=false;this.F.push(d.m)}this.D=[];this.don=this.donH=0}
}
const _q=new T.Quaternion(),_v=V(),ge_=(p,r,t)=>p<t&&r>=t;
/* tablo önbelleği */
const TB={},tb=(k,f)=>TB[k]??=f();
const Z=[0,0,0,0,0,0];
/* topun yeri: kol P çevresinde a kadar yana açılır, kendi ekseninde s döner */
function topKoy(m,C,P,a,s){const c=Math.cos(a),q=Math.sin(a),x=C[0]-P[0],y=C[1]-P[1],X=P[0]+x*c-y*q,Y=P[1]+x*q+y*c,b=a+s,cb=Math.cos(b),sb=Math.sin(b);m.rotation.set(0,0,b);m.position.set((X-(C[0]*cb-C[1]*sb))*.001,(Y-(C[0]*sb+C[1]*cb))*.001,0);return[X*.001,Y*.001]}
const REV={
 magnum:{C:[0,44],P:[-7,21],a:1.72,arka:33.6,c:[0,1,2,3,4,5].map(k=>{const a=(k*60+90)*Math.PI/180;return[Math.cos(a)*14.7,44+Math.sin(a)*14.7]}),it:.026,m:'m357',k:'k357',b:.05,
  ac:[-.035,.075,.12,.5,.1,.3],at:[-.03,.075,.1,.98,.12,.36],dol:[-.028,.088,.155,-.2,.08,.0],kap:[-.02,.055,.1,.12,.05,-.3],cep:[-.13,-.2,.06]},
 gl:{C:[-1,-21.5],P:[-72,-92],a:1.5,arka:101,c:GLC,it:.05,m:'m40',k:'k40',b:.11,
  ac:[.02,.05,-.1,.3,.05,.12],at:[.03,.08,-.12,.62,.05,.2],dol:[.075,.075,-.1,-.22,.02,-.05],kap:[.02,.03,-.05,.08,.02,-.2],cep:[-.12,-.24,.16]}};
/* altıpatlar ve bomba atar */
function rev(d,i,r,p,o,K){const v=d.v,W=i.pistol?REV.magnum:REV.gl,mag=v.p[1],cap=6,n0=cl(o.n0??0,0,6),n=cl(Math.min(cap-n0,o.res??6),1,6),hiz=i.pistol&&n0===0,tot=hiz?2.6:i.pistol?tekSure(n):1.9+.36*n;
 const s=t=>t/tot,tA=s(.2),tA2=s(.42),tE=s(i.pistol?.68:.85),tL=s(i.pistol?1.0:1.25),tS=1-s(i.pistol?.62:.7),tK=tS+s(.2);
 const G=tb('rev'+i.pistol+hiz+n,()=>[[0,Z],[tA2,W.ac],[tE-s(.04),W.at],[tE+s(.06),W.at.map((q,j)=>j===3?q-.12:q)],[tL,W.dol],...(hiz?[[.52,W.dol.map((q,j)=>j===0?q-.004:j===3?q+.03:q)],[.585,W.dol.map((q,j)=>j===1?q-.012:j===3?q-.05:q)],[.66,W.dol]]:[]),[tS,W.dol],[tK,W.kap],[1-s(.12),[0,-.003,0,-.02,0,.02]],[1,Z]]);
 K.g=iz(G,r,d.o6);v.olay([[tA,.2,.6,-.5,.15,.1],[tE,-.5,-1.6,.4,-.4,-.15],[tK,.4,-1.4,1.6,.3,.3]],p,r);
 const a=W.a*ar(r,tA,tA2)*(1-sm((r-tS)/(tK-tS)));
 /* mermi başına bir yuva: top her seferinde döner ki eldeki mermi hep aynı yere girsin */
 const per=(tS-tL-s(.08))/n,u=(r-tL)/per,ki=cl(Math.floor(u),0,n-1),f=cl(u-ki,0,1),adim=Math.PI/3;
 const spin=hiz?(r>tK?(r-tK)/(1-tK)*2.1*(2-(r-tK)/(1-tK)):0):-adim*(cl(ki+(u>=n?0:ar(f,.78,1)),0,n-1));
 const[X,Y]=topKoy(mag,W.C,W.P,a,spin),it=ar(r,tE-s(.05),tE)*(1-ar(r,tE+s(.1),tE+s(.25)))*W.it;
 const yer=k=>{const q=W.c[k%6],b=a+spin,x=q[0]-W.C[0],y=q[1]-W.C[1],c=Math.cos(b),e=Math.sin(b);return[X+(x*c-y*e)*.001,Y+(x*e+y*c)*.001]};
 if(i.pistol){const k1=d.al('kol357');topKoy(k1,W.C,W.P,a,0);const y1=d.al('yildiz');topKoy(y1,W.C,W.P,a,spin);y1.position.z+=it;}
 /* kovanlar: kullanılmış olanlar dökülür, dolular kalır */
 const z0=-W.arka*.001;for(let k=0;k<6;k++){const bosal=k<cap-n0,[x,y]=yer(k);if(!bosal){d.al(W.m,x,y,z0);continue}if(r<tE)d.al(W.k,x,y,z0+it);if(ge_(p,r,tE))d.at(W.k,null,V(x,y,z0+W.it),null,V((R()-.65)*.35,(R()-.2)*.3,.55+R()*.35),V((R()-.5)*16,(R()-.5)*8,(R()-.5)*8))}
 if(ge_(p,r,tE))v.ses?.('kovan',.5);if(ge_(p,r,tA+s(.05)))v.ses?.('mout',.35);if(ge_(p,r,tK))v.ses?.('bolt',.45);
 const C0=V(X,Y,z0),cep=V(...W.cep),B0=K.base;
 if(hiz){/* hızlı doldurucu: altı mermi birden */
  const t0=.4,t1=.52,t2=.585,t3=.645,t4=.69,g=r<t1?1-ar(r,t0-.03,t1):0,b=ar(r,t1,t2),ic=r>=t2?1:0,el=C0.clone().add(V(0,0,.05*(1-b)+.004)).lerp(C0.clone().add(cep),g);
  if(r>t0-.03&&r<t4){const tl=d.al('dolduran',el.x,el.y,el.z+.012*ar(r,t3,t4)+.02*ar(r,t3,t4),.5*g,.3*g,a+spin+.45*ar(r,t2,t3));tl.position.x-=.03*ar(r,t3,t4)}
  for(let k=0;k<n;k++){const[x,y]=yer(k);if(r>=t2)d.al(W.m,x,y,z0);else if(r>t0-.03){const q=V(x-X,y-Y,0).applyEuler(new T.Euler(.5*g,.3*g,0)).add(el);d.al(W.m,q.x,q.y,q.z-.0005,.5*g,.3*g)}}
  if(ge_(p,r,t2))v.ses?.('min',.45);if(ge_(p,r,t4))d.at('dolduran',null,V(el.x-.03,el.y,el.z+.032),null,V(-.45,.25,.25),V(4,6,3));
  const e1=ar(r,.02,tA),h1=V(X-.012,Y-.01,-.055),h2=V(X-.004,Y+.002,-.115-it*-1);let h=B0.clone().lerp(h1,e1);h.lerp(h2,ar(r,tA2,tE-s(.08)));h.lerp(C0.clone().add(cep),ar(r,tE+s(.1),t0-.05));if(r>t0-.05)h=el.clone().add(V(-.004,-.004,.016));if(r>t4)h=el.clone().add(V(-.004,-.004,.016)).lerp(h1.clone().add(V(-.01,0,0)),ar(r,t4,tS));if(r>tS)h=h1.clone().lerp(B0,ar(r,tK-s(.02),1-s(.18)));
  K.lh=h;K.ln=r>t0-.08&&r<t4?'tut':r<tE+s(.1)&&r>tA2?'avuc':'cek'}
 else{for(let k=0;k<n;k++)if(k<ki||r>=tL&&k===ki&&f>=.62||u>=n){const[x,y]=yer(k);d.al(W.m,x,y,z0)}
  /* eldeki mermi: avuçta sırasını bekler, başparmakla sürülür */
  const[x,y]=yer(ki),hd=V(x,y,z0),uz=W.m==='m40'?.095:.046,ilk=ki===0?1:0;let h;const bek=ilk?cep:V(-.045,-.04,.055);if(r>tE+s(.12)&&u<n){const g=1-ar(f,ilk?0:.08,.36),b=ar(f,.36,.62),el=hd.clone().add(V(0,0,uz*(1-b))).add(bek.clone().multiplyScalar(r<tL?1:g));if(f<.62&&r>=tL-s(.1)){const g2=r<tL?1:g;d.al(W.m,el.x,el.y,el.z,.55*g2,.35*g2)}h=el.clone().add(V(-.003,-.003,f<.62?.004:.012));if(f>.62)h.lerp(hd.clone().add(V(-.048,-.043,.059+uz)),ar(f,.68,1));if(ge_(d.uf??-1,ki+f,ki+.62))v.ses?.('shell',.35);d.uf=ki+f}else d.uf=-1;
  const h1=V(X-.012,Y-.01,-(W.arka+22)*.001),h2=V(X-.004,Y+.002,i.pistol?-.115:-.25);if(r<=tE+s(.12)){h=B0.clone().lerp(h1,ar(r,.01,tA));h.lerp(h2,ar(r,tA2,tE-s(.08)))}else if(r<tL)h=h2.clone().lerp(h,ar(r,tE+s(.12),tL-s(.04)));if(u>=n||!h){h=hd.clone().add(V(-.048,-.043,.059+uz)).lerp(h1,ar(r,tL+per*n,tS));if(r>tS)h=h1.clone().lerp(B0,ar(r,tK-s(.02),1-s(.18)))}
  K.lh=h;K.ln=r>tL-s(.2)&&u<n?'tut':r>tA2&&r<=tE+s(.12)?'avuc':'cek'}
}
/* kırma çifte: boş fişekler fırlar, iki yenisi yan yana sürülür */
const CG=[[0,Z],[.09,[-.01,.02,.02,.1,.05,-.12]],[.17,[-.03,.045,.05,.18,.12,.1]],[.23,[-.035,.03,.06,.05,.14,.14]],[.4,[-.045,.045,.085,-.08,.2,.12]],[.56,[-.043,.04,.085,-.06,.2,.1]],[.64,[-.04,.03,.075,-.12,.18,.1]],[.72,[-.03,.035,.06,-.02,.12,.12]],[.79,[-.012,.045,.02,.2,.03,-.16]],[.88,[0,-.004,.004,-.03,0,.03]],[1,Z]];
/* el ve fişekler cepten soldan dolanarak gelir, gövdeye değmez */const yolu=g=>V(-.13*g-.085*Math.sin(Math.PI*Math.sqrt(g)),-.26*g,.14*g);
function kirma(d,i,r,p,o,K){const v=d.v,n0=cl(o.n0??0,0,2),n=cl(Math.min(2-n0,o.res??2),1,2);K.g=iz(CG,r,d.o6);v.olay([[.1,.2,.5,-.4,.1,.1],[.2,.4,-1.8,.5,-.3,.1],[.62,-.4,-.8,.2,-.2,0],[.79,.5,2.2,-.9,.4,-.2]],p,r);
 const a=-.72*(ar(r,.1,.2)+.06*Math.sin(cl((r-.2)/.08,0,1)*Math.PI))*(1-sm((r-.715)/.075)),py=i.hin[1]*.001,pz=-i.hin[0]*.001;K.bz=[a,py,pz];const cs=Math.cos(a),sn=Math.sin(a),don=(x,y,z)=>{const Y=y-py,Q=z-pz;return V(x,py+Y*cs-Q*sn,pz+Y*sn+Q*cs)},S=[[-.0153,.078],[.0153,.078]],z0=-.1125,q=_q.setFromAxisAngle(V(1,0,0),a).clone();
 for(let k=0;k<2;k++){const bos=k<2-n0,yeni=k<n;const[x,y]=S[k];if(!bos){const c=don(x,y,z0);d.al('f12',c.x,c.y,c.z,a);continue}const it=.012*ar(r,.17,.2);if(r<.205){const c=don(x,y,z0+it);d.al('k12',c.x,c.y,c.z,a)}if(ge_(p,r,.205))d.at('k12',null,don(x,y,z0+.03),q,V((k?.28:-.3)+(R()-.5)*.2,1.15+R()*.3,1.0+R()*.3),V(9+R()*6,(R()-.5)*6,(R()-.5)*8));
  if(yeni&&r>.3){const g=1-ar(r,.32,.5),b=ar(r,.52,.64),c=don(x*(r<.52&&n>1?mix(1.0,.86,g):1),y,z0+.075*(1-b));c.add(yolu(g));d.al('f12',c.x,c.y,c.z,a+.5*g*0-.1*g,.25*g)}}
 if(ge_(p,r,.12))v.ses?.('mout',.45);if(ge_(p,r,.205))v.ses?.('kovan',.6);if(ge_(p,r,.62))v.ses?.('min',.5);if(ge_(p,r,.785))v.ses?.('bolt',.6);
 const B0=don(K.base.x,K.base.y,K.base.z),mk=n>1?0:-.0153,g=1-ar(r,.32,.5),b=ar(r,.52,.64),el=don(mk-.014,.082,z0+.075*(1-b)+.004).add(yolu(g));let h=B0.clone();h.lerp(don(0,.078,z0).add(V(-.13,-.26,.15)),ar(r,.2,.32));if(r>.32)h=el;if(r>.65){const u=ar(r,.65,.745);h=el.clone().lerp(B0,u).add(V(-.1*Math.sin(Math.PI*u),0,.02*Math.sin(Math.PI*u)))}K.lh=h;K.ln=r>.27&&r<.69?'kir':'destek'}
/* sürgülü tüfek: sürgü çekilir, beşli şerit köprüye oturur, mermiler başparmakla bastırılır */
const SG=[[0,Z],[.08,[-.01,.015,0,.06,.04,-.14]],[.17,[-.03,.035,.03,.1,.1,.12]],[.35,[-.045,.045,.045,-.02,.16,.2]],[.5,[-.045,.05,.045,.0,.16,.2]],[.6,[-.046,.036,.045,-.05,.16,.2]],[.69,[-.04,.04,.04,.03,.12,.12]],[.78,[-.02,.025,.02,.08,.05,-.1]],[.86,[-.006,.008,.004,.02,.01,-.04]],[.93,[0,-.004,.003,-.02,0,0]],[1,Z]];
function surgulu(d,i,r,p,o,K){const v=d.v,n0=cl(o.n0??0,0,5),n=cl(Math.min(5-n0,o.res??5),1,5),mos=i.sy<100,tz=-(mos?78:70)*.001,ty=(mos?70:84)*.001,YH=.0118;K.g=iz(SG,r,d.o6);v.olay([[.11,.4,.3,-.5,.1,.1],[.4,0,-.7,.2,-.1,0],[.6,0,-1.1,.3,-.25,0],[.83,-.7,.9,.4,.2,.15]],p,r);
 const ac=ar(r,.1,.18)*(1-ar(r,.76,.84)),kol=ar(r,.03,.09)*(1-ar(r,.19,.25))+ar(r,.69,.74)*(1-ar(r,.85,.91));K.sl=ac;K.rb=cl(kol,0,1);K.rz=1;
 if(ge_(p,r,.12))v.ses?.('bolt',.45);if(ge_(p,r,.41))v.ses?.('dry',.35);if(ge_(p,r,.6))v.ses?.('min',.5);if(ge_(p,r,.81))v.ses?.('bolt',.5);
 const cep=V(-.13,-.3,.16),B0=K.base;
 if(n>2){/* şerit */const g=1-ar(r,.24,.4),b=ar(r,.45,.6),at=.665,c=V(0,ty+.034+.004,tz).add(cep.clone().multiplyScalar(g));
  if(r>.22&&r<at){d.al('serit',c.x,c.y,c.z+.002,.35*g,.95*g,.25*g);for(let k=0;k<n;k++){const y=(k-(n-1)/2)*YH-b*(.034+.042)-.0,e=V((k%2?.6:-.6)*.001*b*4,y,0).applyEuler(new T.Euler(.35*g,.95*g,.25*g)).add(c);if(e.y>ty-.05||g>.02)d.al('m762',e.x,e.y,e.z,.35*g,.95*g,.25*g)}}
  if(ge_(p,r,at)){d.at('serit',null,c,null,V(.35,.75,.3),V(8,3,10))}
  let h=B0.clone().lerp(c.clone().add(V(-.002,.018,.012)),r<.24?ar(r,.12,.235):0);if(r>=.24)h=c.clone().add(V(-.002,.018-b*.055,.012));if(r>.62)h.lerp(B0,ar(r,.63,.74));K.lh=h;K.ln=r>.18&&r<.45?'yan':r>=.45&&r<.64?'bas':'cek'}
 else{const a=.24,e=.66,per=(e-a)/n,u=(r-a)/per,ki=cl(Math.floor(u),0,n-1),f=cl(u-ki,0,1),g=(1-ar(f,0,.42)),b=ar(f,.5,.78),c=V(0,ty+.03-.052*b,tz).add((ki?V(-.07,-.12,.09):cep).clone().multiplyScalar(g));if(r>a-.03&&u<n&&f<.8)d.al('m762',c.x,c.y,c.z,.35*g,.3*g);if(ge_(d.uf??-1,u,ki+.76))v.ses?.('shell',.4);d.uf=u;let h=B0.clone().lerp(cep.clone().add(V(0,ty,tz)),ar(r,.1,a));if(r>=a)h=c.clone().add(V(-.002,.012,.012));if(f>.8&&u<n)h.lerp(V(-.07,ty-.09,tz+.09),ar(f,.8,1));if(r>e)h=c.clone().add(V(-.002,.012,.012)).lerp(B0,ar(r,e,.76));K.lh=h;K.ln=r>.18&&r<e?'yan':'cek'}}
/* pompalı: tek tek alttan sürülür */
function fisek(d,i,r,p,o,K,dt){const v=d.v,ic=o.rs==='out'?r<.35?1:0:1;const u=d.bs=v.ys('bs',ic,ic?15:13,dt);const by=(i.mg[1]-22)*.001,bz=-(i.mg[0]+8)*.001;K.g=[-.045*u,.075*u,.03*u,.3*u,.32*u,-.62*u];
 const B0=K.base,cep=V(-.11,-.17,.1);if(o.rs==='shell'){const f=cl(o.shell,0,1),g=1-ar(f,.05,.45),b=ar(f,.45,.74),y=ar(f,.55,.74),c=V(0,by-.012+.016*y,bz+.062-.072*b).add(cep.clone().multiplyScalar(g));if(f<.76)d.al('f12',c.x,c.y,c.z,-.22*(1-y)+.25*g,.3*g);const e=c.clone().add(V(-.002,-.004,f<.76?.004:.0));e.lerp(V(-.002,by-.016,bz+.062).add(cep),ar(f,.78,1));K.lh=e;K.ln='tut';if(ge_(d.uf??-1,f,.7)){v.spr.r[1]+=.7;v.spr.t[1]-=.5}d.uf=f}
 else if(o.rs==='out'){const h=V(-.002,by-.016,bz+.062).add(cep).lerp(B0,ar(r,0,.4));K.ln=r<.3?'cek':'destek';if(o.empty){const s=ar(r,.42,.62)*(1-ar(r,.68,.86));K.sl=s;if(i.slide)h.z+=s*i.slide*.001;if(ge_(p,r,.5))v.ses?.('bolt',.5);v.olay([[.5,.6,.5,.3,.1,.1],[.76,-.7,-.6,-.3,-.1,0]],p,r)}K.lh=h}
 else{K.lh=B0.clone().lerp(V(-.002,by-.016,bz+.062).add(cep),ar(r,0,1));K.ln='cek'}}
/* kemerli makineli: kapak kalkar, kutu değişir, şerit yatağa serilir, kapak çarpılır */
const LG=[[0,Z],[.07,[-.012,.015,-.03,-.04,.05,.08]],[.14,[-.03,.02,-.07,-.12,.12,.16]],[.23,[-.034,.034,-.08,-.06,.14,.18]],[.32,[-.03,.05,-.09,.1,.14,-.1]],[.44,[-.028,.055,-.09,.12,.13,-.13]],[.55,[-.03,.045,-.09,.08,.14,-.08]],[.6,[-.03,.06,-.09,.13,.14,-.06]],[.68,[-.034,.024,-.08,-.14,.14,.16]],[.78,[-.034,.022,-.08,-.15,.14,.18]],[.845,[-.03,.004,-.07,-.18,.1,.12]],[.92,[-.006,.008,-.01,.02,.01,.02]],[1,Z]];
const yol=(L,s)=>{for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=l||i===L.length-1){const u=s/l;return[mix(a[0],b[0],u),mix(a[1],b[1],u)]}s-=l}};
export function kemer(d,i,b,M){const Q=i.kem;if(!Q)return;for(let k=0;k<Q.n;k++){const s=k*Q.ar,a=yol(Q.ser,s),c=yol(Q.sar,s),x=mix(c[0],a[0],b),y=mix(c[1],a[1],b)+Math.sin(b*Math.PI)*18*(1-k/Q.n),z=-Q.f*.001;const m=d.al('m762',(x)*.001+M.x,y*.001+M.y,z+M.z);m.scale.set(.86,.86,Q.boy);const h=d.al('halka',m.position.x,m.position.y,m.position.z);h.scale.set(1,1,Q.boy)}}
/* dururken şerit tek parça çizilir */
const TEK=new Map();function tek(i){let ad=TEK.get(i.kem);if(!ad){ad='kemer'+TEK.size;const L=[],f={al(k,x=0,y=0,z=0){const o={position:V(x,y,z),scale:V(1,1,1),k};L.push(o);return o}};kemer(f,i,1,V());GE[ad]=birles(L.map(o=>ge(o.k).clone().applyMatrix4(new T.Matrix4().compose(o.position,new T.Quaternion(),o.scale))));GE[ad].computeBoundingSphere();TEK.set(i.kem,ad)}return ad}
function makineli(d,i,r,p,o,K){const v=d.v,mag=v.p[1],kap=v.p[3],opt=(+(v.k.split('+')[1]||0)&3)>0;K.g=iz(LG,r,d.o6);v.olay([[.17,.2,.7,.3,.1,.1],[.3,.2,.5,-.5,.1,.1],[.58,-.4,1.6,-.6,-.4,-.15],[.75,0,-.5,.2,-.1,0],[.845,.3,-2.4,.4,-.5,.1]],p,r);
 const a=opt?0:1.15*(ar(r,.14,.225)+.05*Math.sin(cl((r-.225)/.07,0,1)*Math.PI))*(1-sm((r-.79)/.055)**2),[hz,hy]=i.kapH;if(kap){const c=Math.cos(a),s=Math.sin(a),y=hy*.001,z=-hz*.001;/* menteşe önde: arka ucu yukarı kalkar */kap.rotation.set(-a,0,0);kap.position.set(0,y-(y*c+z*s),z-(-y*s+z*c))}
 const g=ar(r,.3,.41)*(r<.44?1:1-ar(r,.45,.57)),M=V(-.09*g,-.26*g,.09*g);mag.rotation.set(.25*g,0,-.35*g);mag.position.copy(M);K.mh=r>.425&&r<.445?0:1;
 if(i.kem){const yeni=r>.435;if(yeni||(o.n0??1)>0&&r<.42)kemer(d,i,yeni?ar(r,.645,.75):1-ar(r,.27,.33),M)}
 if(ge_(p,r,.17))v.ses?.('mout',.4);if(ge_(p,r,.31))v.ses?.('mout',.5);if(ge_(p,r,.57))v.ses?.('min',.6);if(ge_(p,r,.72))v.ses?.('shell',.45);if(ge_(p,r,.845))v.ses?.('bolt',.6);
 const B0=K.base,ck=(q,e=0)=>{const y=(i.kapE[1]+14-hy)*.001,z=-(i.kapE[0]-hz)*.001,c=Math.cos(q),s=Math.sin(q);return V(-.014,hy*.001+y*c+z*s,-hz*.001-y*s+z*c)},kt=V((i.mk?.[0]??i.mg[2]??0)*.001,(i.mk?.[1]??i.mg[1])*.001,-(i.mk?.[2]??i.mg[0])*.001),se=i.kem?yol(i.kem.ser,0):[-10,75],sk=i.kem?yol(i.kem.sar,0):[-40,40],bf=-(i.kem?.f??110)*.001-.03;
 let h;if(r<.12)h=B0.clone().lerp(ck(0),ar(r,.02,.12));else if(r<.23)h=ck(a);else if(r<.3)h=ck(a).lerp(kt,ar(r,.23,.3));else if(r<.6)h=kt.clone().add(M);else{const b=ar(r,.645,.75),q=V(mix(sk[0],se[0],b)*.001-.004,mix(sk[1],se[1],b)*.001+.012+Math.sin(b*Math.PI)*.018,bf);h=kt.clone().lerp(q,ar(r,.6,.645));if(r>.75)h=q.clone().lerp(ck(a),ar(r,.75,.79));if(r>.79)h=ck(a);if(r>.86)h=ck(0).lerp(B0,ar(r,.86,.96))}
 K.lh=h;K.ln=r>.27&&r<.61?'sarj':r>=.61&&r<.76?'tut':r>.76&&r<.87?'avuc':'cek'}
/* seçici: bu silahın özel doldurması varsa K döner */
export function dolum(d,i,r,p,o,dt,base){const f=i.shell&&o.rs?fisek:i.rt==='rev'?rev:i.rt==='break'?kirma:i.rt==='clip'?surgulu:i.kapH?makineli:null;if(!f)return null;const K={g:Z,lh:null,ln:'cek',sl:0,rb:0,base};if(f!==fisek)d.v.ozT=performance.now();f(d,i,r,p,o,K,dt);return K}
/* dururken görünen parçalar */
export function durgun(d,i,o){if(i.rt==='rev'){const W=i.pistol?REV.magnum:REV.gl,m=d.v.p[1];d.don+=(d.donH-d.don)*Math.min(1,d.dt*26);topKoy(m,W.C,W.P,0,d.don);if(i.pistol)topKoy(d.al('yildiz'),W.C,W.P,0,d.don);const n=cl(o.n0??6,0,6);for(let k=0;k<6;k++){const q=W.c[k],x=q[0]-W.C[0],y=q[1]-W.C[1],c=Math.cos(d.don),e=Math.sin(d.don);d.al(k<6-n?W.k:W.m,(W.C[0]+x*c-y*e)*.001,(W.C[1]+x*e+y*c)*.001,-W.arka*.001)}}else if(i.kem&&(o.n0??1)>0)d.al(tek(i),0,0,0)}
