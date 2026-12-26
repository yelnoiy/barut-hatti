// Dışarıdan görünen asker duruşları: yüzme, merdiven, tırmanma, kanca ve halat, bomba atma, uzun düşüş, dümen ve top başı. cos.js ile aynı duruş düzenini kullanır:
// x, y kalça; ry dönüş; r, l eller; a, b ayaklar [yana, yukarı, ileri(eksi)]; eg öne arkaya eğim; tw gövde burulması; hz geçiş hızı.
import {S} from './game.js';
import {GM} from './gemi.js';
const s=Math.sin,c=Math.cos,mx=Math.max,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,u)=>a+(b-a)*u,yum=u=>{u=cl(u,0,1);return u*u*(3-2*u)},fark=(a,b)=>{const d=a-b;return d-Math.round(d/6.28318)*6.28318};
/* anahtar kareler arası: [zaman, [yer]] */
const ara=(K,t)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i],u=yum((t-a[0])/(b[0]-a[0]));return a[1].map((v,j)=>v+(b[1][j]-v)*u)}return K[K.length-1][1]};
const yat=(q,e,x,y,dz=0,ry=0)=>{const g=q.g;q.egik=1;g.rotation.set(x,e.yaw+ry,0,'YXZ');g.position.y+=y;if(dz){g.position.x+=s(e.yaw)*dz;g.position.z+=c(e.yaw)*dz}};
/* sağ el arkaya açılır, omuz üstünden savrulur, karşı bacağa doğru iner */
const ATR=[[0,[.3,1.2,-.3]],[.11,[.42,1.62,.3]],[.2,[.3,1.93,-.12]],[.29,[.12,1.55,-.62]],[.44,[-.14,.98,-.42]],[.6,[.16,1.1,-.36]]],ATL=[[0,[-.28,1.12,-.32]],[.11,[-.3,1.5,-.5]],[.29,[-.42,1.08,-.1]],[.6,[-.26,1.1,-.34]]],ATW=[[0,[0]],[.11,[-.5]],[.29,[.42]],[.6,[0]]];
/* gemi dümeni ve top için kipkorsans.js doldurur */
export const GOREV={f:null};
export function durus(e,q,dt){const T=S.time,f=GOREV.f?.(e,q,dt);if(f)return f;
 /* yüzme: dururken su çiğner, giderken kulaç atar */
 if(e.yuz){const v=cl(((e.vx||0)**2+(e.vz||0)**2)**.5/2.1,0,1);q.yk=(q.yk||0)+(v-(q.yk||0))*Math.min(1,dt*4);const k=yum(q.yk),p=q.yf=(q.yf||0)+dt*(2.6+2.2*k),vy=Math.atan2(-(e.vx||0),-(e.vz||0)),ry=k>.05?cl(fark(vy,e.yaw),-1.5,1.5)*k:0;q.yr=(q.yr||0)+(ry-(q.yr||0))*Math.min(1,dt*5);yat(q,e,-1.32*k,mix(-.16+s(T*1.8+e.id)*.05,1.02,k),.85*k,q.yr);
  const kul=(a,sg)=>{/* kulaç: önden dalar, gövdenin altından geçer, dirsekten kıvrılıp öne döner */const u=c(a),w=s(a);return[sg*(.2+.16*mx(0,-w)),1.44+.56*u,w>0?-.5*w:.36*-w]},su=(a,sg)=>[sg*(.5+.13*s(a)),1.13+.05*c(a*2),-.26-.1*c(a)],A=kul(p,1),B=kul(p+3.14159,-1),C=su(p,1),D=su(p,-1),h=(X,Y)=>X.map((v,i)=>mix(v,Y[i],k)),t=p*2.6;
  return{x:0,y:.02*s(p*2)+.07*k,ry:0,r:h(C,A),l:h(D,B),a:h([.1+.1*s(p),.2+.13*c(p),-.12+.2*s(p)],[-.02,.05,.13*s(t)]),b:h([-.1-.1*s(p+2),.2+.13*c(p+2),-.12+.2*s(p+2)],[.02,.05,-.13*s(t)]),eg:mix(.1,.5,k),tw:.24*k*s(p),hz:9}}
 /* merdiven: el ve ayak sırayla basamak değiştirir */
 if(e.lad){const p=e.y*4.4,w=s(p),u=mx(0,c(p)),d=mx(0,-c(p));return{x:.03*w,y:-.05,ry:0,r:[.2,1.56+.19*w,-.4+.06*u],l:[-.2,1.56-.19*w,-.4+.06*d],a:[0,.2-.17*w,-.27+.08*d],b:[0,.2+.17*w,-.27+.08*u],eg:.16,hz:12}}
 /* engele tırmanma: eller kenara uzanır, gövde çekilir, diz üste konur */
 if(e.clb>0){q.ct=(q.ct||0)+dt;const u=e.clT?1-e.clb/e.clT:cl(q.ct/.55,0,1),a=yum(u/.5),b=yum((u-.35)/.5),y=mix(1.86,.92,a),z=mix(-.44,-.2,a);return{x:0,y:-.12*s(u*3.14),ry:0,r:[.24,y,z],l:[-.24,y+.02,z],a:[.05,.62*s(b*3.14159)+.04,mix(.12,-.3,b)],b:[0,.24*s(yum((u-.55)/.45)*3.14)+.02,mix(.22,.02,b)],eg:-.42*s(u*3.14),hz:22}}q.ct=0;
 /* kanca ve halat: iki elle asılır, ayaklar savrulur */
 if(e.kan||e.sw){const w=e.sw;if(w&&w.k==='tir'){const p=e.y*4.2,z=s(p);return{x:.03*z,y:-.04,ry:0,r:[.2,1.68+.2*z,-.36],l:[-.2,1.68-.2*z,-.36],a:[.03,.24-.18*z,-.3],b:[-.03,.24+.18*z,-.3],eg:.12,hz:14}}
  const k=e.kan,hx=k?k.p[0]-e.x:0,hz_=k?k.p[2]-e.z:0,hy=k?mx(1,k.p[1]-e.y-1.4):9,ile=-(s(e.yaw)*hx+c(e.yaw)*hz_),x=-Math.atan2(ile,hy)*.75;q.hx=(q.hx??x)+(x-(q.hx??x))*Math.min(1,dt*9);yat(q,e,cl(q.hx,-1.05,1.05),0);const n=s(T*3.4+e.id);return{x:0,y:.02,ry:0,r:[.05,2.02,-.1],l:[-.04,1.84,-.12],a:[0,.16+.06*n,.2+.12*n],b:[0,.34-.06*n,.06-.12*n],eg:.24,hz:13}}q.hx=undefined;
 /* bomba atma */if(q.at!==undefined){const t=T-q.at;if(t>=0&&t<.6){const r=ara(ATR,t);return{x:0,y:-.05*s(t/.6*3.14),ry:0,r,l:ara(ATL,t),tw:ara(ATW,t)[0],eg:t<.2?.14:-.2*s((t-.2)/.4*3.14),hz:26,yur:1}}if(t>=.6)q.at=undefined}
 /* uzun düşüş: kollar açılır, bacaklar havada koşar */if(e.air&&(q.vd||0)<-8.5&&!e.para){const p=T*9+e.id;return{x:0,y:0,ry:0,r:[.62,1.62+.16*s(p),-.12+.14*c(p)],l:[-.62,1.62+.16*s(p+2),-.12+.14*c(p+2)],a:[.06,.22+.12*s(p),-.24*c(p)],b:[-.06,.22-.12*s(p),.24*c(p)],eg:-.16,hz:6}}
 return null}
/* geminin üstündeki cesetler gemiyle birlikte gider */
export function lesTasi(e,q){if(!GM||!(e.gm>=0)||!q.O)return;if(q.lx!==undefined&&q.ll===e.lif){const x=e.x-q.lx,y=e.y-q.ly,z=e.z-q.lz;if(Math.abs(x)+Math.abs(z)<2){q.O.x+=x;q.O.y+=y;q.O.z+=z;q.g.position.copy(q.O)}}q.lx=e.x;q.ly=e.y;q.lz=e.z;q.ll=e.lif}
