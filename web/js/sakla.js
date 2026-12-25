// Saklambaç: haritaya serpilen gerçek eşyalar, baktığın eşyaya dönüşme, ıslık, kırılan sahte eşyalar.
// Eşya listesi tohumdan (S.md.sd) kurulur; kurucu ve misafir aynı yerleri hesaplar.
import {S,W,HOOK,ev,hurt,win,inv,plan,strip,dirOf} from './game.js';
import {near,jit,free,kit,sync} from './modes.js';
import {N,S as CS,K,hW,MAP,cast,blocked} from './world.js';
import {esyaVar,esyaBoy} from './esya.js';
import {G} from './gfx.js';
import {play} from './audio.js';
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)],n2=v=>Math.round(v*100)/100,hyp=Math.hypot;
/* ad: [yazı, ölçek] */
export const ESYA={sandik3:['Sandık',1.15],sandik1:['Tahta kasa',1.25],koli:['Koli',1.7],varil1:['Varil',1],varil2:['Mavi varil',1],varil3:['Çelik varil',1],fici:['Fıçı',1],cop:['Çöp kovası',1],lastik:['Lastik',1.1],saksi:['Saksı',2.5],saksilik:['Çiçeklik',1.1],sandalye:['Sandalye',1],tup:['Gaz tüpü',1.15],trafo1:['Elektrik kutusu',.9],torba:['Çöp torbası',1.15],yangin:['Yangın musluğu',1],jenerator:['Jeneratör',1.1],elaraba:['El arabası',1]};
const AD=Object.keys(ESYA),boy={};
/* yarıçap ve yükseklik (m) */
export const olcu=k=>boy[k]||(esyaVar(k)?boy[k]=(b=>({r:(b[0]+b[2])/4*ESYA[k][1],h:b[1]*ESYA[k][1],w:Math.max(b[0],b[2])*ESYA[k][1]/2}))(esyaBoy(k)):{r:.35,h:.9,w:.4});
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let L=[],Lsd=0,Lm=null;
/* duvar diplerine, köşelere, yan yana duran eşyalar */
export function esyalar(){const sd=S.md?.sd;if(!sd)return[];if(Lsd===sd&&Lm===MAP)return L;Lsd=sd;Lm=MAP;L=[];const r=rnd(sd),ds=[[1,0],[-1,0],[0,1],[0,-1]],n=Math.min(110,N*N/11);
 const koy=(k,x,z,ry)=>{const o=olcu(k),y=hW(x,z);if(blocked(x,z,y+.05,Math.min(.3,o.r))||L.some(q=>hyp(q.x-x,q.z-z)<q.r+o.r+.06))return false;for(const[a,b]of ds)if(Math.abs(hW(x+a*o.r,z+b*o.r)-y)>.06)return false;L.push({i:L.length,k,x:n2(x),z:n2(z),y,ry,r:o.r,h:o.h,hp:3});return true};
 for(let t=0;t<n*14&&L.length<n;t++){const i=1+(r()*(N-2)|0),j=1+(r()*(N-2)|0),kk=r()*AD.length|0,q0=r(),q1=r(),q2=r(),q3=r();if(K[j*N+i])continue;const w=ds.filter(([a,b])=>K[(j+b)*N+i+a]);if(!w.length&&q0>.12)continue;const k=AD[kk],o=olcu(k),cx=(i+.5)*CS,cz=(j+.5)*CS,al=CS/2-o.w-.1,ry=(q3*4|0)*Math.PI/2;let x=cx+(q1-.5)*CS*.7,z=cz+(q2-.5)*CS*.7;const d=w[q0*7%w.length|0];if(d){if(d[0])x=cx+d[0]*al;else z=cz+d[1]*al}
  if(koy(k,x,z,ry)&&d&&q3<.5){const g=o.w*2+.12,k2=q2<.55?k:AD[(kk+5)%AD.length];koy(k2,d[0]?x:x+g,d[0]?z+g:z,(q2*4|0)*Math.PI/2);if(q1<.3)koy(k,d[0]?x:x-g,d[0]?z-g:z,ry)}}
 return L}
export const kirik=i=>(S.md?.k||[]).includes(i);
const ben=e=>{const r=S.md?.R?.[e.id];return r?r.slice(2):''};
export const saklanan=e=>S.mode==='saklambac'&&e.team==='T'&&!!ben(e);
/* baktığı eşya */
export function baktigi(e){const d=dirOf(e.yaw,0);let b=null,bs=.55;for(const o of esyalar()){const x=o.x-e.x,z=o.z-e.z,l=hyp(x,z);if(l>4.2||Math.abs(o.y-e.y)>1.6||kirik(o.i))continue;const c=l<.7?1:(x*d[0]+z*d[2])/l-l*.05;if(c>bs){bs=c;b=o}}return b}
/* beden eşyaların içinden geçmez */
export function it(e){if(S.mode!=='saklambac'||!e.alive)return;const m=saklanan(e)?olcu(ben(e)).r*.8:.28;for(const o of esyalar()){const x=e.x-o.x,z=e.z-o.z;if(Math.abs(x)>1.3||Math.abs(z)>1.3||e.y>o.y+o.h-.1||e.y<o.y-1)continue;const l=hyp(x,z)||.01,g=o.r+m;if(l<g&&!kirik(o.i)){const X=o.x+x/l*g,Z=o.z+z/l*g;if(!blocked(X,Z,e.y)){e.x=X;e.z=Z}}}}
const ISL=24,yer=b=>{const A=esyalar().filter(o=>!kirik(o.i)&&hyp(o.x-b.x,o.z-b.z)<70);for(let t=0;t<30&&A.length;t++){const o=pick(A),k=o.k,g=o.r+olcu(k).r+.12,a=(R()*4|0)*Math.PI/2,x=o.x+Math.sin(a)*g,z=o.z+Math.cos(a)*g;if(!blocked(x,z,o.y+.05,.3)&&!A.some(q=>q!==o&&hyp(q.x-x,q.z-z)<q.r+.3))return{k,p:[x,z]}}return{k:pick(AD),p:free()}};
const don=(e,k)=>{if(ben(e)===k)return false;S.md.R[e.id]='p:'+k;e.dnT=S.time+.8;sync(1);ev('sk',{a:'don',e:e.id});return true};
const islik=e=>{e.isT=S.time+(S.tm<40?10:ISL)*(.9+R()*.2);S.noises.push({x:e.x,z:e.z,g:e.g,r:26,t:S.time});ev('sk',{a:'is',e:e.id})};
const kac=b=>{const y=yer(b);b.hd=y.p;b.hk=y.k;plan(b,[y.p]);b.wait=0};
const kalan=t=>S.ents.filter(e=>e.alive&&e.team===t).length;
HOOK.saklambac={round(){S.md={R:{},k:[],sd:1+(R()*1e9|0),fz:S.time+28,t:'Saklan'};esyalar();for(const e of S.ents){e.isT=0;if(e.team==='T')S.md.R[e.id]='p:'+pick(AD)}sync(1);for(const b of S.ents)if(b.bot&&b.team==='T'){kac(b);S.md.R[b.id]='p:'+b.hk}sync(1)},
 arm(e){if(e.team==='T'){strip(e);e.w={3:e.mel};e.slot=3;e.arm=0}else kit(e,pick(['mp5','nova','ump','mp7']),'usp')},
 step(dt){const n=kalan('T'),f=S.md.fz-S.time,t=f>0?`Arama ${Math.ceil(f)} sn sonra`:n===1?'Son saklanan!':`${n} kişi saklı`;if(t!==S.md.t){S.md.t=t;sync(1)}
  for(const e of S.ents)if(e.alive&&e.team==='T'){if(f<=0){if(!e.isT)e.isT=S.time+8+R()*ISL;else if(S.time>e.isT)islik(e)}
   /* botlar yerine tam oturur, vurulunca başka yere kaçar */
   if(e.bot&&e.hd){const x=e.hd[0]-e.x,z=e.hd[1]-e.z,l=hyp(x,z);if(l<1.9&&l>.04&&!e.path){const k=Math.min(1,dt*2.2/l),X=e.x+x*k,Z=e.z+z*k;if(!blocked(X,Z,e.y,.25)){e.x=X;e.z=Z}}if(e.kcT&&S.time>e.kcT){e.kcT=0;kac(e);don(e,e.hk)}}}},
 kill(v,by){const t=kalan('T'),c=kalan('CT');if(by&&by.alive&&by.team==='CT'&&v.team==='T'){by.hp=Math.min(100,by.hp+30);inv(by)}if(!t)win('CT','Herkes bulundu');else if(!c)win('T','Arayan kalmadı')},timeout(){win('T','Saklananlar bulunamadı')},
 froz:e=>e.team==='CT'&&S.time<S.md.fz,
 see(a,b){if(b.team!=='T')return a.team==='CT';if(S.time<S.md.fz)return false;const d=hyp(a.x-b.x,a.z-b.z);return d<(b.spd>1?16:5)&&(b.spd>.6||S.time-(b.isL||-9)<5||d<2.6)||S.time-(b.hT||-9)<3.5},
 goal(b){if(b.team==='T')return b.hd;/* arayan: son ıslığa ya da eşya kümesine */const h=S.ents.filter(e=>e.alive&&e.team==='T'),q=h.filter(e=>S.time-(e.isL||-99)<12);if(q.length&&R()<.6)return jit([q[0].x,q[0].z],5);if(R()<.3&&h.length){const e=pick(h);return jit([e.x,e.z],10)}const A=esyalar(),o=A.length?pick(A):null;return o?near(o.x,o.z):jit(free(),1)},hold:.5,
 mute:e=>e.team==='T',low:e=>e.team==='T',
 hurt(v,d,by){if(v.team!=='T'||!ben(v))return d;if(v.bot&&!v.kcT)v.kcT=S.time+.35;const o=olcu(ben(v));return d*Math.max(.55,Math.min(1.5,.62/(o.r*2*o.h)))},
 useT(e){if(!saklanan(e))return false;const o=baktigi(e);if(o)don(e,o.k);return true},
 net(e,m){if(m.a==='is'&&saklanan(e)&&S.phase==='live')islik(e)},
 ins(e){if(!saklanan(e))return false;if(S.phase==='live'&&S.time>(e.isY||0)){e.isY=S.time+2.5;if(S.role===2)S.send({t:'br',a:'is'});else islik(e)}return true},
 hint(e){const o=saklanan(e)&&baktigi(e);return o&&o.k!==ben(e)?ESYA[o.k][0]+' ol':''},
 miss(e){if(e.team==='CT'&&S.phase==='live')hurt(e,S.vrE===S.time?1.2:2.2,null,'iska')},
 msg:e=>e.team==='T'?'Bir eşyaya bak ve onun kılığına gir, sonra kıpırdama':'Gözlerin kapalı. Açılınca sahte eşyaları bul',
 /* omuz üstü kamera: saklanan kendi eşyasını görür */
 cam(c,e,dt){if(!saklanan(e)){camY=null;return false}const o=olcu(ben(e)),y=e.y+o.h*.75+.55;camY=camY===null?y:camY+(y-camY)*Math.min(1,dt*8);const p=Math.max(-1.1,Math.min(.7,e.pitch-.12)),d=dirOf(e.yaw,p),l=2.5+o.r,t=Math.min(l,Math.max(.5,cast(e.x,camY,e.z,-d[0],-d[1],-d[2],l+.3).t-.25));c.position.set(e.x-d[0]*t,camY-d[1]*t,e.z-d[2]*t);const f=hW(c.position.x,c.position.z);if(f<camY&&c.position.y<f+.15)c.position.y=f+.15;c.rotation.set(p,e.yaw,0);return true},
 fx(d){if(d.t==='sk'){const e=S.ents[d.e];if(d.a==='don'&&e){toz(e.x,e.y+.4,e.z,14,[.86,.84,.8]);play('swing',.6,[e.x,e.y+.5,e.z],{far:22,r:.7});e.dnL=S.time}else if(d.a==='is'&&e){e.isL=S.time;play('islik',.8,e===S.me?null:[e.x,e.y+.6,e.z],{far:48,ref:4,j:.12})}
   else if(d.a==='vur'||d.a==='kir'){const o=esyalar()[d.i];if(!o)return;kiymik(o.x,o.y+o.h*.55,o.z,d.a==='kir'?26:6);play(/varil|cop|tup|trafo|jen|elar|yang/.test(o.k)?'impM':'imp',.6,[o.x,o.y+.4,o.z],{far:34});if(d.a==='kir'){toz(o.x,o.y+.3,o.z,9,[.6,.55,.48]);play('body',.6,[o.x,o.y+.3,o.z],{far:30,r:1.5})}else o.sr=S.time}}
  else if(d.t==='hurt'){const v=S.ents[d.v];if(v&&saklanan(v)){v.srL=S.time;kiymik(v.x,v.y+.5,v.z,7)}}else if(d.t==='kill'){const v=S.ents[d.v];if(v&&v.team==='T'){toz(v.x,v.y+.4,v.z,16,[.86,.84,.8]);kiymik(v.x,v.y+.5,v.z,22)}}}};
let camY=null;
function toz(x,y,z,n,c){for(let i=0;i<n;i++){const a=R()*6.283,v=.8+R()*1.6;G.smoke.add({x,y:y+(R()-.3)*.5,z,vx:Math.cos(a)*v,vy:.4+R(),vz:Math.sin(a)*v,t:.5+R()*.6,s0:.18,s1:.7+R()*.5,a:.55,c,d:3,f:i%3,r:R()*6,w:R()-.5})}}
function kiymik(x,y,z,n){for(let i=0;i<n;i++)G.smoke.add({x,y,z,vx:(R()-.5)*5,vy:1+R()*3.4,vz:(R()-.5)*5,t:.7+R()*.6,s0:.03,s1:.03,a:1,hold:.3,c:i%3?[.34,.24,.14]:[.55,.42,.27],g:10,f:3,fl:y-.5})}
/* mermi haritadaki eşyaya geldi */
const cr0=S.cross;S.cross=(e,w,o,pts)=>{cr0?.(e,w,o,pts);if(S.mode!=='saklambac'||S.phase!=='live'||e.team!=='CT')return;const L=esyalar(),v=new Set();let a=o;for(const p of pts){const dx=p[0]-a[0],dy=p[1]-a[1],dz=p[2]-a[2],l=dx*dx+dy*dy+dz*dz||1;for(const q of L){const u=Math.max(0,Math.min(1,((q.x-a[0])*dx+(q.y+q.h/2-a[1])*dy+(q.z-a[2])*dz)/l));if(hyp(a[0]+dx*u-q.x,a[2]+dz*u-q.z)<q.r&&Math.abs(a[1]+dy*u-q.y-q.h/2)<q.h/2&&!kirik(q.i))v.add(q)}if(!w.pel)a=p}
 for(const q of v){S.vrE=S.time;q.hp-=w.pel||w.melee?3:1;if(q.hp<=0){S.md.k.push(q.i);sync(1);ev('sk',{a:'kir',i:q.i})}else ev('sk',{a:'vur',i:q.i})}};
S.olcu=e=>olcu(ben(e)||'varil1');S.itE=e=>{if(S.mode==='saklambac')it(e)};
