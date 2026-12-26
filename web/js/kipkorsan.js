// Korsan savaşı: iki yelkenli karşı karşıya. Dümen, yelken, top doldurma, halatla geçiş, gemiyi batırma ya da kıç güvertesini ele geçirme. Hareket ve çarpışma gemi.js, görüntü kipkorsans.js içinde.
import {S,W,HOOK,MODES,ev,foe,cur,eye,give,strip,hurt,win,n2,wp,fire,sees,move,stance,reload,angd} from './game.js';
import {def} from './maps2.js';
import {MAPS} from './data.js';
import {sync} from './modes.js';
import {GM,gemiKoy,gemiAdim,gemiZemin,ic,dis,ustunde,govdeUz,disEn,icEn,TOP,TX,TY,ANA,KB,KU,DUM,TUL,DNZ,SINIR} from './gemi.js';
const R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,auth=()=>S.role!==2,pick=a=>a[Math.floor(R()*a.length)],SS=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* ---------- harita ---------- */
def('acikdeniz',{n:'Açık deniz',d:'Kayalık adacıklar arasında iki yelkenli',like:'liman',gs:60,h:.1,dh:0,hid:1,yal:1,r:'0 0 60 60',v:'0 0 60 60',T:[20,40,4,4],CT:[38,18,4,4],den:0,out:'deniz',yT:0,yC:0,deniz:1,suY:0,suB:1.7,suC:['#08303f','#2f8c90'],sun:[120,70,60],sty:{floor:'concrete',wall:['concrete'],plain:1},sky:{zen:'#2a66ad',hor:'#d9e2e0',fd:[150,620],exp:1},deco(g,u){
 /* uzaktaki adacıklar: kumsal, kaya yığınları, palmiyeler; ikisinde yıkık gözcü kulesi */for(let i=0;i<9;i++){const h=(a,b)=>u.h(i*13+a,b),a=i/9*6.283+.35+h(1,1)*.35,r=165+h(2,2)*110,X=90+Math.cos(a)*r,Z=90+Math.sin(a)*r,b=10+h(3,3)*14;g.blob('sand',X,-1.5,Z,b*1.75,2.3,b*1.35,a,[1.08,1,.84],24,8);g.blob('grass',X,-.9,Z,b*1.1,2.7,b*.85,a,[.62,.7,.4],20,6);
  for(let k=0;k<9;k++){const q=k*.72+h(k,9)*1.4,d=b*(k<3?.15+h(k,5)*.3:.75+h(k,5)*.75),v=b*(k<3?.75+h(k,6)*.5:.22+h(k,6)*.3),H=v*(k<3?.75+h(k,7)*.45:.5+h(k,7)*.4);u.kaya(g,X+Math.cos(q)*d,-1.1,Z+Math.sin(q)*d*.8,q*2.3,[v*1.25,H+1.1,v],[.98,.95,.88])}
  for(let k=0;k<(G_Q()>1?9:5);k++){const q=k*.95+h(k,30)*1.6,d=b*(.75+h(k,31)*.6),x=X+Math.cos(q)*d,z=Z+Math.sin(q)*d*.8,L=5.5+h(k,32)*4,e=(h(k,60)-.5)*3.2;let p=[x,-.2,z];for(let n=1;n<=5;n++){const t=n/5,w=[x+e*t*t,-.2+L*t,z+e*.6*t*t];g.pipe('kabuk',p,w,.24-.024*n,[1.05,.95,.8],8,.216-.024*n);p=w}u.palm(g,p,i*9+k)}
  if(i===2||i===6){for(let k=0;k<9;k++)g.pipe('stone',[X,1+k*1.7,Z],[X,2.7+k*1.7,Z],3.5-k*.13,[1.1,1.02,.9],18,3.37-k*.13,k===8?1:0);for(let k=0;k<8;k++){const q=k*.785;if(k!==3)g.box('stone',X+Math.cos(q)*2.4,16.9,Z+Math.sin(q)*2.4,1,1.3,.7,[1.1,1.02,.9],-q+1.57)}}}}});
let G_Q=()=>1;export const kalite=f=>{G_Q=f};
{const m=MAPS.acikdeniz,c=[[30,30]];m.sp={T:c,CT:c};m.hold={A:c,B:c,M:c}}
/* ---------- durum ---------- */
MODES.korsan={team:1,rounds:1,resp:1,free:1,win:2,cus:1,map:'acikdeniz',time:420,frz:6,n:'Korsan savaşı',d:'İki yelkenli karşı karşıya. Dümeni tut, yelkeni aç, topları doldur ve ateşle. Halatla karşı gemiye atla; onu batır ya da kıç güvertesini ele geçir.'};
export const TAM=1500,DOL=2.7,VT=62,GT=9.8,DUR=[0,8.68],GYA=.42,GPA=-.16,GPU=.34;
const md=()=>S.md?.g?S.md:null;
/* görevi: dümen {k:'d'} ya da top {k:'t', i} */
export function isi(e){const m=md();if(!m)return null;for(let g=0;g<2;g++){const q=m.g[g];if(q.d===e.id)return{k:'d',g};for(let i=0;i<6;i++)if(q.t[i].e===e.id)return{k:'t',g,i,t:q.t[i]}}return null}
const birak=e=>{const q=isi(e);if(!q)return false;if(q.k==='d'){md().g[q.g].d=-1;GM.L[q.g].dn=0}else q.t.e=-1;e.rev=0;sync(1);return true};
const yerel=e=>e.gm>=0?ic(GM.L[e.gm],e.x,e.y,e.z):null,topYeri=i=>[TOP[i][0]*2.75,ANA,TOP[i][1]+.92];
/* halatla geçilecek yer: karşı geminin bana bakan yanındaki ana güverte */
export function ipVar(e){if(!(e.gm>=0)||e.air||e.sw)return null;const o=GM.L[1-e.gm],p=yerel(e);if(o.bat||p[1]>KU-.4||Math.abs(p[0])<icEn(p[2])-2.1&&p[1]<KB-.5||Math.abs(p[0])<1.7)return null;const q=ic(o,e.x,e.y,e.z),b=[Math.sign(q[0]||1)*2.35,ANA,cl(q[2],-5.6,2.3)],B=dis(o,...b),d=hyp(B[0]-e.x,B[2]-e.z);/* bulunduğum küpeşte karşı gemiye bakmalı */const w=ic(GM.L[e.gm],...B);if(w[0]*p[0]<0||d>27)return null;return{k:'ip',g0:e.gm,a:p.map(n2),g1:o.i,b:b.map(n2),d:n2(.95+d/14.5)}}
/* denizden en yakın geminin bordasına tırmanma */
function tirVar(e){if(e.gm>=0||e.y>.4||e.sw)return null;for(const g of[...GM.L].sort((a,b)=>hyp(a.x-e.x,a.z-e.z)-hyp(b.x-e.x,b.z-e.z))){if(g.bat)continue;const q=ic(g,e.x,e.y,e.z),z=cl(q[2],-5.6,2.4),s=Math.sign(q[0]||1);if(hyp(Math.max(0,Math.abs(q[0])-disEn(z)),q[2]-z)<3.2)return{k:'tir',g0:g.i,a:[n2(s*(disEn(z)+.42)),-1.3,n2(z)],g1:g.i,b:[n2(s*2.6),ANA,n2(z)],d:2.3}}return null}
/* boş yer ya da botun durduğu yer: oyuncu bottan devralır */const bos=(e,i)=>i<0||!e.bot&&!!S.ents[i]?.bot;
/* Kullan ile ne yapılır */
export function neVar(e){const m=md();if(!m||!e.alive||S.phase!=='live'||e.sw)return null;const q=isi(e);if(q)return q.k==='d'?{k:'birak'}:q.t.f?{k:'birak'}:{k:'dol'};const t=tirVar(e);if(t)return t;const p=yerel(e);if(!p)return null;if(e.gm===e.g){const G=m.g[e.g];if(bos(e,G.d)&&hyp(p[0]-DUR[0],p[2]-DUR[1])<1.5&&Math.abs(p[1]-KB)<.8)return{k:'d'};let b=null,bd=1.05;TOP.forEach((_,i)=>{const y=topYeri(i),d=hyp(p[0]-y[0],p[2]-y[2]);if(bos(e,G.t[i].e)&&d<bd&&Math.abs(p[1]-ANA)<.8){bd=d;b=i}});if(b!==null)return{k:'t',i:b};if(hyp(p[0]-TUL[0],p[2]-TUL[1])<1.5&&Math.abs(p[1]-ANA)<.8&&GM.L[e.g].hp<TAM-1)return{k:'tul'}}return ipVar(e)}
export function basla(e,q){e.sw={...q,t:0};e.vx=e.vy=e.vz=0;e.sld=0;e.yuz=0;e.air=true;if(auth()&&e!==S.me&&!e.bot)e.srb=S.time+q.d+1.2}
const sal=(e,q)=>{e.halT=S.time+3;basla(e,q);ev('sw',{e:e.id,...q})};
/* halat ve tırmanma: her cihaz kendi oyuncusunu yürütür */
function salin(e,dt){const w=e.sw;w.t+=dt;const u=Math.min(1,w.t/w.d);let p;if(w.k==='ip'){const s=.5-.5*Math.cos(Math.PI*u),A=dis(GM.L[w.g0],...w.a),B=dis(GM.L[w.g1],...w.b),k=2.15*SS(0,.17,u)*(1-SS(.9,1,u)*.3)-1.35*Math.sin(Math.PI*u);p=[A[0]+(B[0]-A[0])*s,A[1]+(B[1]-A[1])*s+k,A[2]+(B[2]-A[2])*s]}else{const h=SS(0,.78,u),y=SS(.72,1,u),t=ANA+1.75;p=dis(GM.L[w.g0],w.a[0]+(w.b[0]-w.a[0])*y,w.a[1]+(t-w.a[1])*h-(t-ANA)*SS(.86,1,u),w.a[2])}
 e.vx=e.vz=0;e.vy=0;[e.x,e.y,e.z]=p;e.air=true;e.spd=0;if(u>=1){const g=GM.L[w.g1];e.sw=null;e.gm=g.i;e.vy=-1;if(w.k==='ip')S.fx({t:'land',e:e.id,v:4});return}return}
const oz=S.ozelMove;S.ozelMove=(e,vx,vz,dt,jump)=>{if(!GM||S.mode!=='korsan')return oz?.(e,vx,vz,dt,jump);if(e.sw){salin(e,dt);return true}
 const q=isi(e);if(q){const y=q.k==='d'?[DUR[0],KB,DUR[1]]:topYeri(q.i),P=dis(GM.L[q.g],...y),k=1-Math.exp(-dt*14);e.x+=(P[0]-e.x)*k;e.z+=(P[2]-e.z)*k;e.y+=(P[1]-e.y)*k;e.vx=e.vy=e.vz=0;e.air=false;e.spd=0;return true}
 if(e.gm<0&&e.y<=DNZ+.25&&gemiZemin(e.x,e.z,e.y)<DNZ+.02){if(!e.yuz){e.yuz=1;e.prone=0;e.sld=0;S.fx({t:'su',e:e.id,g:1,v:-e.vy})}const a=1-Math.exp(-3*dt);e.vx+=(vx*.5-e.vx)*a;e.vz+=(vz*.5-e.vz)*a;const X=e.x+e.vx*dt,Z=e.z+e.vz*dt;if(!GM.L.some(g=>govdeUz(g,X,0,Z)<.32)){e.x=X;e.z=Z}else{/* gövde itince kenara kay */for(const g of GM.L){const l=ic(g,e.x,0,e.z);if(govdeUz(g,e.x,0,e.z)<.3){const p=dis(g,l[0]+Math.sign(l[0]||1)*dt*3,0,l[2]);e.x=p[0];e.z=p[2]}}e.vx*=.5;e.vz*=.5}e.vy=0;e.air=false;e.y+=(DNZ+Math.sin(S.time*1.6+e.id)*.05-e.y)*Math.min(1,dt*5);e.spd=0;return true}
 e.yuz=0;return false};
/* her cihazda her adım: gemiler ilerler, üstündekiler taşınır */
const ek0=S.ekStep;S.ekStep=dt=>{ek0?.(dt);if(!GM||S.mode!=='korsan')return;const c=gemiAdim(S.phase==='freeze'?0:dt,S.time,S.ents,e=>S.role!==2||e===S.me);for(const e of S.ents)if(e!==S.me&&(S.role===2||!e.bot)){if(e.sw&&(e.sw.t+=dt)>e.sw.d)e.sw=null;e.yuz=e.alive&&e.gm<0&&e.y<-.85&&!e.sw?1:0}if(c&&auth()&&!((GM.ct||0)>S.time)&&c.v>1.2){GM.ct=S.time+2.5;for(const g of GM.L)hasar(g.i,c.bas&&c.v>3?55:22,null);ev('carp',{p:[n2(c.x),2,n2(c.z)],v:n2(c.v)})}};
/* ---------- hasar ---------- */
function hasar(i,d,by,p){const g=GM.L[i];if(g.bat||S.phase!=='live'||md()?.bek)return;g.hp=Math.max(0,g.hp-d);if(by){by.dmg+=d;by.rd+=d}if(p)ev('isb',{g:i,p:p.map(n2),h:Math.round(g.hp),b:by?by.id:-1});if(g.hp<=0){g.bat=.001;S.md.bek=n2(S.time+5.2);S.md.kz=1-i;S.md.ne='Düşman gemisi batırıldı';if(by)by.k+=2;ev('batti',{g:i,b:by?by.id:-1});for(const e of S.ents)if(isi(e)?.g===i)birak(e);yolla();sync(1)}}
const b0=S.blast;S.blast=(x,y,z,r,by,k)=>{b0?.(x,y,z,r,by,k);if(!GM||!auth()||S.mode!=='korsan')return;for(const g of GM.L)if(!(by&&by.g===g.i)&&govdeUz(g,x,y,z)<(k==='top'?1.3:.9))hasar(g.i,k==='top'?by?.bot?36:46:14,by,ic(g,x,y,z))};
/* ---------- top ---------- */
export const nokta=(g,i,a,p)=>{const[s,z]=TOP[i],G=GM.L[g],y=G.yaw-s*Math.PI/2+a,c=Math.cos(p),d=[-Math.sin(y)*c,Math.sin(p),-Math.cos(y)*c],o=dis(G,s*TX,TY,z);return{o,d,m:o.map((v,k)=>v+d[k]*1.95)}};
function topAt(e,a,p){const q=isi(e);if(!q||q.k!=='t'||S.phase!=='live')return false;if(!q.t.f){if(!((e.krT||0)>S.time)){e.krT=S.time+.5;if(e===S.me)S.fx({t:'dry'})}return false}a=cl(a,-GYA,GYA);p=cl(p,GPA,GPU);if(!auth()){if((e.krT||0)>S.time)return false;e.krT=S.time+.6;S.send({t:'br',a:'top',q:[n4(a),n4(p)]});return true}
 q.t.f=0;const N=nokta(q.g,q.i,a,p),sp=e.bot?.012:.004,d=N.d.map(v=>v+(R()-.5)*sp);S.mermi(e,N.m,d,VT,'gulle');S.noises.push({x:e.x,z:e.z,g:-1,r:90,t:S.time});ev('atg',{g:q.g,i:q.i,a:n4(a),p:n4(p),e:e.id});sync(1);return true}
const n4=v=>Math.round(v*1e4)/1e4;
const dumen=(e,r,y)=>{const q=isi(e);if(!q||q.k!=='d')return;const g=GM.L[q.g];g.dn=cl(r,-1,1);if(y!==undefined&&y!==g.ye){g.ye=cl(y|0,0,2);ev('yel',{g:g.i,y:g.ye,e:e.id})}};
/* gemilerin durumu saniyede beş kez gider */
const yolla=()=>ev('gem',{L:GM.L.map(g=>[n2(g.x),n2(g.z),n4(g.yaw),n2(g.v),g.ye,n2(g.dn),Math.round(g.hp),n2(g.bat)])});
/* ---------- kurallar ---------- */
const NK=[[0,-4.9],[1.4,-3.4],[-1.4,-3.4],[1.5,-1],[-1.5,-1],[1.5,1.7],[-1.5,1.7],[2.2,5.4],[-2.2,5.4],[0,5.6],[1.6,6.6],[-1.6,6.6]];
HOOK.korsan={can:()=>false,froz:()=>false,goalOnly:1,tn:g=>g===0?'Leventler':'Korsanlar',
 round(){const m=GM.m;gemiKoy(0,m-29,m+36,0);gemiKoy(1,m+29,m-36,Math.PI);S.md={g:[0,1].map(()=>({d:-1,t:TOP.map(()=>({e:-1,f:1}))})),cp:[0,0],t:''};this.yT=0;this.say=[0,0];/* oyuncular gemilerden önce doğar, yerlerine burada konur */for(const e of S.ents){e.sw=null;e.gorev=null;e.yol=null;if(e.alive){[e.x,e.z]=this.spot(e);this.put(e);e.yaw=this.yaw(e);e.sg=null}}yolla();sync(1)},
 arm(e){strip(e);e.w={3:'yatagan'};e.am={};e.nd=[];give(e,e.i%3===2?'cifte':'mosin');give(e,'magnum');e.nd=e.bot?[]:['he'];e.slot=1;e.arm=40;e.helm=false},
 spot(e){const g=GM.L[e.g],k=this.say?this.say[e.g]++:0,q=NK[k%NK.length],p=dis(g,q[0]+(R()-.5)*.3,0,q[1]);return[p[0],p[2]]},
 yaw:e=>{const o=GM.L[1-e.g];return Math.atan2(-(o.x-e.x),-(o.z-e.z))},
 put(e){e.sw=null;e.yuz=0;e.y=gemiZemin(e.x,e.z,GM.L[e.g].y+KB+.3);e.gm=ustunde(e.x,e.y+.2,e.z);e.gorev=null;e.yol=null;e.suT=0},
 kill(v){v.resp=6;v.sw=null;if(auth())birak(v)},
 hurt(v,d,by,k){return k==='dus'&&d<500?d*.4:k==='top'?d*.8:d},
 spd:e=>e.gm<0&&e.yuz?.6:1,
 useT(e){const q=neVar(e);if(!q)return isi(e)?true:false;if(q.k==='birak'){birak(e);return true}if(q.k==='d'){{const o=S.ents[md().g[e.g].d];if(o)o.gorev=null}md().g[e.g].d=e.id;e.rev=0;sync(1);return true}if(q.k==='t'){{const o=S.ents[md().g[e.g].t[q.i].e];if(o){o.gorev=null;o.dolu=0}}md().g[e.g].t[q.i].e=e.id;e.rev=0;sync(1);return true}if(q.k==='ip'||q.k==='tir'){if(!((e.halT||0)>S.time))sal(e,q);return true}return true},
 pn:'Top dolduruluyor',
 use(e,dt){const q=neVar(e);if(!q||!(e.use||e.bot&&e.dolu)||q.k!=='dol'&&q.k!=='tul'){if(e.rev&&!e.pl)e.rev=0;return}if(q.k==='dol'){const t=isi(e).t;e.rev=Math.min(1,(e.rev||0)+dt/DOL);if(e.rev>=1){e.rev=0;t.f=1;ev('dol',{e:e.id});sync(1)}}else{const g=GM.L[e.g];g.hp=Math.min(TAM,g.hp+dt*17);e.rev=g.hp/TAM}},
 hint(e){const q=neVar(e);if(!q)return'';return{birak:isi(e)?.k==='d'?'dümeni bırak':'toptan ayrıl',dol:'basılı tut, topu doldur',d:'dümene geç',t:'topun başına geç',tul:'basılı tut, tulumbayla suyu boşalt',ip:'halatla karşı gemiye atla',tir:'gemiye tırman'}[q.k]},
 net(e,m){if(m.a==='top'&&Array.isArray(m.q)&&m.q.every(Number.isFinite)){topAt(e,+m.q[0],+m.q[1]);return true}if(m.a==='dum'&&Number.isFinite(m.r)){dumen(e,m.r,Number.isFinite(m.y)?m.y:undefined);return true}if(m.a==='bir'){birak(e);return true}if(m.a==='ip'){const q=S.phase==='live'&&!isi(e)&&!e.sw&&ipVar(e);if(q&&!((e.halT||0)>S.time))sal(e,q);return true}},
 on(d){if(d.t==='gem'){if(!GM)return;d.L.forEach((q,i)=>{const g=GM.L[i],D=hyp(q[0]-g.x,q[1]-g.z);if(D>9){Object.assign(g,{x:q[0],z:q[1],yaw:q[2],hx:0,hz:0,hy:0})}else{g.hx=q[0]-g.x;g.hz=q[1]-g.z;g.hy=angd(q[2],g.yaw)}g.v=q[3];g.ye=q[4];if(isi(S.me)?.g!==i||isi(S.me).k!=='d')g.dn=q[5];g.hp=q[6];g.bat=q[7]})}else if(d.t==='sw'&&S.ents[d.e])basla(S.ents[d.e],d)},
 step(dt){const m=S.md,T=S.time;if(!m.g)return;if((this.yT-=dt)<0){this.yT=.2;yolla()}
  if(m.bek){if(T>m.bek){win(S.side[m.kz],m.ne);m.bek=0}return}
  /* denizde fazla kalan boğulur */for(const e of S.ents)if(e.alive){if(e.yuz){e.suT=(e.suT||0)+dt;if(e.suT>16){e.suT=15.3;hurt(e,12,null,'bogul')}}else e.suT=0}
  /* kıç güverteyi ele geçirme */let ch=0;for(const g of[0,1]){let a=0,b=0;if(!GM.L[g].bat)for(const e of S.ents)if(e.alive&&e.gm===g&&!e.sw){const p=yerel(e);if(p[1]>KB-.6&&p[1]<KB+1&&p[2]>4&&p[2]<10.6)e.g===g?b++:a++}const c0=m.cp[g];if(a>b)m.cp[g]=Math.min(1,c0+dt/11*Math.min(3,a-b));else if(!a&&c0)m.cp[g]=Math.max(0,c0-dt/8);if((c0>0)!==(m.cp[g]>0)||Math.floor(c0*20)!==Math.floor(m.cp[g]*20))ch=1;if(m.cp[g]>=1&&!m.bek){m.bek=n2(T+.6);m.kz=1-g;m.ne='Gemi ele geçirildi';for(const e of S.ents)if(e.alive&&e.gm===g&&e.g!==g)e.k++;ch=1}}if(ch)sync(1);
  if(S.tm<=dt*1.6){const[a,b]=GM.L,k=a.hp>=b.hp?0:1;win(S.side[k],'Süre doldu, gemisi sağlam kalan kazandı')}},
 bot,
 ctl(e,x,z,dt,ed){if(e.sw){S.ozelMove(e,0,0,dt);return 1}const q=isi(e);if(!q){e.tpG=0;/* küpeştede zıplamak da halatla geçirir */if(ed.jump&&S.phase==='live'&&ipVar(e)){ed.jump=false;if(auth()){if(!((e.halT||0)>S.time))sal(e,ipVar(e))}else S.send({t:'br',a:'ip'});return 1}return 0}S.ozelMove(e,0,0,dt);if(ed.jump&&S.time>(e.brT||0)){e.brT=S.time+.4;if(auth())birak(e);else S.send({t:'br',a:'bir'});return 1}
  if(q.k==='d'){const g=GM.L[q.g];let y=g.ye;const zz=z>.5?1:z<-.5?-1:0;if(zz&&zz!==this.zz)y=cl(y+zz,0,2);this.zz=zz;const r=Math.abs(x)<.15?0:n2(x);if(r!==this.lr||y!==g.ye||(this.lt||0)<S.time){this.lr=r;this.lt=S.time+.5;if(auth())dumen(e,r,y);else{S.send({t:'br',a:'dum',r,...(y!==g.ye?{y}:{})});g.dn=r}}return 1}
  const s=TOP[q.i][0],y0=GM.L[q.g].yaw-s*Math.PI/2;let a=angd(e.yaw,y0);if(Math.abs(a)>1.4&&!e.tpG)a=0;e.tpG=1;a=cl(a,-GYA,GYA);e.yaw=y0+a;e.pitch=cl(e.pitch,GPA,GPU);q.t.a=a;q.t.p=e.pitch;if(S.fr)topAt(e,a,e.pitch);return 1},
 msg:()=>'Topları doldur, karşı gemiyi batır ya da kıç güvertesini ele geçir'};
/* ---------- botlar ---------- */
/* güvertedeki yürüyüş ağı: [x, z, yükseklik] */
const AG=[[1.35,-5.2,0],[-1.35,-5.2,0],[1.35,-1.6,0],[-1.35,-1.6,0],[1.35,1.7,0],[-1.35,1.7,0],[2.85,1.55,0],[-2.85,1.55,0],[2.85,4.85,1],[-2.85,4.85,1],[0,5.8,1],[0,8.6,1],[1.87,8.1,1],[1.87,11.6,2],[1.1,12.4,2],[-1.2,15.5,2],[0,5,0]],KEN=[[0,1],[0,2],[1,3],[2,3],[2,4],[3,5],[4,6],[5,7],[4,5],[6,8],[7,9],[8,10],[9,10],[10,11],[10,12],[11,12],[12,13],[13,14],[14,15],[4,16],[5,16],[8,12]],KOM=AG.map((_,i)=>KEN.flatMap(([a,b])=>a===i?[b]:b===i?[a]:[])),KAT=y=>y>KU-1?2:y>KB-1?1:0;
const enY=(p,k)=>{let b=0,d=1e9;AG.forEach((q,i)=>{if(q[2]!==k)return;const l=hyp(q[0]-p[0],q[1]-p[2]);if(l<d){d=l;b=i}});return b};
function rota(p,h){const kp=KAT(p[1]),kh=KAT(h[1]);if(kp===kh&&hyp(p[0]-h[0],p[2]-h[2])<2.6)return[h];const a=enY(p,kp),b=enY(h,kh),on={[a]:-1},Q=[a];while(Q.length&&on[b]===undefined){const i=Q.shift();for(const j of KOM[i])if(on[j]===undefined){on[j]=i;Q.push(j)}}const L=[h];for(let i=b;i!==-1&&i!==undefined;i=on[i])L.unshift([AG[i][0],0,AG[i][1]]);/* ilk düğüm arkada kalıyorsa atla */if(L.length>2&&hyp(L[1][0]-p[0],L[1][2]-p[2])<hyp(L[1][0]-L[0][0],L[1][2]-L[0][2])&&KAT(p[1])===(AG[a][2]))L.shift();return L}
/* gemideki bir noktaya yürü; varınca true */
function yuru(b,h,dt,sp,vy){const p=yerel(b),g=GM.L[b.gm];b.yT2=(b.yT2||0)-dt;if(!b.yol||b.yT2<0||b.yh!==h.join()){b.yol=rota(p,h);b.yh=h.join();b.yT2=2.2}while(b.yol.length>1&&hyp(b.yol[0][0]-p[0],b.yol[0][2]-p[2])<.5)b.yol.shift();const t=b.yol[0],X=t[0]-p[0],Z=t[2]-p[2],l=hyp(X,Z);if(b.yol.length===1&&l<.42&&Math.abs(p[1]-h[1])<1){move(b,0,0,dt);return true}
 /* takılınca yana kay */b.tkm=(b.tkm||0)+dt;if(b.tkm>.8){b.tkm=0;if(b.tkp&&hyp(b.tkp[0]-p[0],b.tkp[1]-p[2])<.35)b.kac=S.time+.45,b.kay=R()<.5?1:-1;b.tkp=[p[0],p[2]]}let vx=X/(l||1),vz=Z/(l||1);if(b.kac>S.time){const q=vx;vx=-vz*b.kay;vz=q*b.kay}const c=Math.cos(g.yaw),s=Math.sin(g.yaw),k=sp||4.4;move(b,(vx*c+vz*s)*k,(-vx*s+vz*c)*k,dt);if(vy)b.ybak=Math.atan2(-(vx*c+vz*s),-(-vx*s+vz*c));return false}
const don=(b,yw,pt,dt,h=9)=>{b.yaw+=cl(angd(yw,b.yaw)*Math.min(1,dt*h),-dt*8,dt*8);b.pitch+=(pt-b.pitch)*Math.min(1,dt*h)};
/* ekip işleri: dümen, bakan yanın topları, tüfekçiler */
function gorevler(i,T){const m=S.md.g[i],g=GM.L[i],o=GM.L[1-i],q=ic(g,o.x,0,o.z),yan=q[0]>0?1:-1,B=S.ents.filter(b=>b.bot&&b.alive&&b.g===i&&b.gm===i&&!b.sw),D=S.ents.filter(e=>e.alive&&e.gm===i&&e.g!==i).length,say=S.ents.filter(e=>e.g===i).length;let L=[...B].sort((a,b)=>a.i-b.i);for(const b of L)b.gn=null;const al=f=>{let k=L.findIndex(f);if(k<0)k=0;return L.splice(k,1)[0]};
 if((m.d<0||S.ents[m.d].bot)&&L.length){const b=al(b=>m.d===b.id||b.gorev?.k==='d');b.gn={k:'d'}}
 const nt=Math.min(3,say<4?1:say<6?2:3)-(D>2?1:0),I=[0,1,2,3,4,5].filter(k=>TOP[k][0]===yan&&(m.t[k].e<0||S.ents[m.t[k].e].bot)).sort((a,b)=>Math.abs(TOP[a][1])-Math.abs(TOP[b][1])).slice(0,nt);for(const k of I){if(!L.length)break;const b=al(b=>b.gorev?.k==='t'&&b.gorev.i===k);b.gn={k:'t',i:k}}
 for(const b of L)b.gn={k:'n'};for(const b of B){const a=b.gorev,c=b.gn;if(!a||a.k!==c.k||a.i!==c.i){if(isi(b))birak(b);b.gorev=c;b.yol=null}}}
let grT=[0,0];
function hedefBul(b,dt){b.tk=(b.tk||0)-dt;if(b.tk>0)return;b.tk=.16+R()*.12;let t=null,bd=1e9;for(const e of S.ents)if(e.alive&&foe(e,b)&&!(e.prot>0)&&!e.yuz){const d=hyp(e.x-b.x,e.z-b.z)*(e.gm===b.gm?.4:1);if(d<bd&&d<78&&sees(b,e,0)){bd=d;t=e}}if(t!==b.tg){b.tg=t;b.gor=S.time;b.sap=R()*99}if(t)t.spot=S.time}
function catis(b,dt){const t=b.tg;if(!t||!t.alive)return false;const D=S.diff,d=hyp(t.x-b.x,t.z-b.z),yak=d<2.3&&Math.abs(t.y-b.y)<1.4,s=yak?3:d<17&&b.am.magnum?.[0]>0&&(b.w[1]==='mosin'||!(b.am[b.w[1]]?.[0]>0))?2:1;if(b.slot!==s&&b.w[s]){b.slot=s;b.rl=0;b.rs='';b.cd=Math.max(b.cd,.3)}const w=wp(b),k=cur(b),h=[.95,.5,.24][D]*(1+(t.spd>2?.5:0)),u=S.time*1.7+(b.sap||0),yw=Math.atan2(-(t.x-b.x),-(t.z-b.z))+Math.sin(u)*h/Math.max(d,3),pt=Math.atan2(t.y+1.15-eye(b),d)+Math.cos(u*1.3)*h*.5/Math.max(d,3);don(b,yw,pt,dt,13);if(w?.mag&&b.am[k]&&b.am[k][0]<=0){reload(b);return true}if(S.time-b.gor<[1.1,.7,.4][D]||b.cd>0||b.rl>0)return true;if(Math.abs(angd(yw,b.yaw))<.06+.5/Math.max(d,2)&&(!w?.melee||yak)){b.px=b.py=0;fire(b);if(!w?.melee)b.cd=Math.max(b.cd,[1.1,.65,.35][D]*(.6+R()*.8))}return true}
function bot(b,dt){if(!md()||!GM)return false;const T=S.time;if(S.phase!=='live'||S.md.bek){stance(b,{},dt);if(!isi(b)){move(b,0,0,dt)}else S.ozelMove(b,0,0,dt);return true}
 if(auth()&&grT[b.g]<T||grT[b.g]>T+2){grT[b.g]=T+1.1;gorevler(b.g,T)}stance(b,{fwd:true},dt);b.dolu=0;if(b.sw){move(b,0,0,dt);return true}
 if(b.gm<0){/* denizde: en yakın gemiye yüz ve tırman */const q=tirVar(b);if(q&&!((b.halT||0)>T)){sal(b,q);return true}const g=GM.L[b.g].bat?GM.L[1-b.g]:GM.L[b.g],l=ic(g,b.x,0,b.z),h=dis(g,Math.sign(l[0]||1)*(disEn(-1)+1),0,-1),x=h[0]-b.x,z=h[2]-b.z,d=hyp(x,z)||1;don(b,Math.atan2(-x,-z),0,dt);move(b,x/d*5,z/d*5,dt);return true}
 const g=GM.L[b.gm],o=GM.L[1-b.gm],D=S.diff;hedefBul(b,dt);
 if(b.gm!==b.g){/* karşı gemide: kıç güverteye çık, yolda dövüş */b.gorev=null;const v=catis(b,dt),yk=b.tg&&hyp(b.tg.x-b.x,b.tg.z-b.z)<9&&b.tg.gm===b.gm;const h=yk&&!b.tg.air?yerel(b.tg):[(b.i%3-1)*1.2,KB,6.2+b.i%2];if(yk&&hyp(b.tg.x-b.x,b.tg.z-b.z)<1.4)move(b,0,0,dt);else yuru(b,h.map(v=>Math.round(v*2)/2),dt,4.3,1);if(!v)don(b,b.ybak??b.yaw,0,dt);return true}
 const gv=b.gorev||{k:'n'},is=isi(b);
 if(gv.k==='d'){if(!is){if(yuru(b,[DUR[0],KB,DUR[1]],dt,4.6,1)){if(S.md.g[b.g].d<0){S.md.g[b.g].d=b.id;sync(1)}else b.gorev=null}if(!catis(b,dt))don(b,b.ybak??b.yaw,0,dt);return true}S.ozelMove(b,0,0,dt);kaptan(b,g,o,dt);return true}
 if(gv.k==='t'){if(!is){if(yuru(b,topYeri(gv.i),dt,4.6,1)){const t=S.md.g[b.g].t[gv.i];if(t.e<0){t.e=b.id;sync(1)}else b.gorev=null}if(!(b.tg?.gm===b.gm&&catis(b,dt)))don(b,b.ybak??b.yaw,0,dt);return true}S.ozelMove(b,0,0,dt);topcu(b,is,g,o,dt);return true}
 /* tüfekçi: karşı gemiye bakan küpeştede durur, yaklaşınca halatla geçer */
 const v=catis(b,dt),q=ic(g,o.x,0,o.z),s=q[0]>0?1:-1,iç=b.tg&&b.tg.gm===b.gm;b.nT=(b.nT||0)-dt;if(b.nT<0||!b.nh||b.ns!==s){b.nT=5+R()*6;b.ns=s;b.nh=R()<.62?[s*2.75,ANA,pick([-3.35,-.35,-6])]:[s*2.9,KB,5.6+R()*2]}
 if(iç&&hyp(b.tg.x-b.x,b.tg.z-b.z)>1.5&&b.slot===3)yuru(b,yerel(b.tg).map(v=>Math.round(v*2)/2),dt,4.6,1);else{const var_=yuru(b,b.nh.map(v=>+v.toFixed(1)),dt,v?2.6:4,1);if(var_&&!iç&&(b.biT||0)<T){b.biT=T+1.5+R()*2;const i=ipVar(b),dost=S.ents.filter(e=>e.alive&&e.g===b.g&&e.gm===1-b.g).length;if(i&&!((b.halT||0)>T)&&R()<[.3,.45,.6][D]+dost*.2){b.biT=T+9;sal(b,i);return true}}}
 if(!v)don(b,b.spd>1?b.ybak??b.yaw:Math.atan2(-(o.x-b.x),-(o.z-b.z)),0,dt);if(!v&&b.w[1]&&b.am[b.w[1]]?.[0]<W[b.w[1]].mag&&b.rl<=0){b.slot=1;reload(b)}return true}
/* kaptan: uzaksa yaklaşır, menzilde bordasını döner, çevresinde dolaşır */
function kaptan(b,g,o,dt){if((b.kT=(b.kT||0)-dt)>0)return;b.kT=.22;const x=o.x-g.x,z=o.z-g.z,d=hyp(x,z)||1,u=Math.atan2(-x,-z),yw=[1,-1].map(s=>u+s*Math.PI/2).sort((p,q)=>Math.abs(angd(p,g.yaw))+.8*Math.abs(angd(p,o.yaw))-Math.abs(angd(q,g.yaw))-.8*Math.abs(angd(q,o.yaw)))[0],yak=b.yakin??(b.yakin=17+R()*22);if((b.yaT||0)<S.time){b.yaT=S.time+24+R()*18;b.yakin=R()<.55?15+R()*4:28+R()*16}
 const k=cl((d-yak)/26,-.75,1),s=angd(u,yw)>0?1:-1;let h=yw+s*Math.min(1.45,Math.abs(k)*1.35)*Math.sign(k);/* kenara gelince içeri kır */const cx=GM.m-g.x,cz=GM.m-g.z,m=hyp(cx,cz);if(m>SINIR-16){const w=Math.atan2(-cx,-cz);h+=angd(w,h)*cl((m-SINIR+16)/16,0,1)}const e=angd(h,g.yaw);dumen(b,cl(-e*1.7,-1,1),d>58?2:d<yak-4&&Math.abs(e)<.5?0:Math.abs(d-yak)<9?1:2);don(b,g.yaw,0,.3)}
/* topçu: doldurur, hedefin önüne nişan alır, dalganın ve mesafenin payını verir */
function topcu(b,q,g,o,dt){const[s]=TOP[q.i],y0=g.yaw-s*Math.PI/2,D=S.diff;if(!q.t.f){b.dolu=1;don(b,y0,-.3,dt);b.atT=0;return}const N=nokta(q.g,q.i,0,0),W_=g=>[-Math.sin(g.yaw)*g.v,-Math.cos(g.yaw)*g.v],ov=W_(o);let X=o.x,Z=o.z,t=0;for(let i=0;i<3;i++){t=hyp(X-N.o[0],Z-N.o[2])/VT;X=o.x+ov[0]*t;Z=o.z+ov[1]*t}if(!b.atT){b.atT=S.time+[1.8,1.1,.5][D]+R()*1.4;b.sp=[(R()-.5)*[.17,.1,.055][D],(R()-.5)*[.07,.042,.022][D],(R()-.5)*11]}
 X+=Math.sin(o.yaw)*b.sp[2];Z+=Math.cos(o.yaw)*b.sp[2];const x=X-N.o[0],z=Z-N.o[2],d=hyp(x,z),y=2-N.o[1],a=angd(Math.atan2(-x,-z),y0)+b.sp[0],V=VT*VT,k=V*V-GT*(GT*d*d+2*y*V),p=(k>0?Math.atan2(V-Math.sqrt(k),GT*d):.3)+b.sp[1];const A=cl(a,-GYA,GYA),P=cl(p,GPA,GPU);don(b,y0+A,P,dt,7);q.t.a=angd(b.yaw,y0);q.t.p=b.pitch;if(S.time>b.atT&&Math.abs(a-A)<.02&&d<115&&Math.abs(angd(b.yaw,y0+A))<.02){topAt(b,A,P)}else if(S.time>b.atT+7)b.atT=0}
export{topAt,dumen,yerel};
