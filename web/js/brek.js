// Battle royale ekleri: Gulag, görevler, satın alma istasyonu, maç içinde değişen hava ve saat. Kararı oda sahibi verir.
import {S,W,MODES,ev,foe,give,inv,hurt,put,stat,n2,angd,attOk,cur} from './game.js';
import {N,S as CS,K,blocked,floorAt} from './world.js';
import {gen} from './brmap.js';
import {near} from './modes.js';
import {sync,mates,up,lt,dropL,ring,out,check} from './br.js';
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)],cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,auth=()=>S.role!==2;
/* ---------- Gulag: ilk ölümde teke tek; kazanan paraşütle döner ---------- */
const SIL=[['usp','nova'],['deagle',0],['mp5','p250'],['magnum',0],['cift',0],['spas','usp'],['m1911','ump']];
export const gulagAcik=()=>{const s=S.md.s;return S.phase==='live'&&(!s||s.i<3)&&new Set(S.ents.filter(e=>e.alive).map(e=>e.g)).size>2};
/* ölen kişi Gulag sırasına girer mi */
export function gulagDon(v){if(v.gu2||!gulagAcik())return false;v.gu2=1;v.gq=1;v.gqT=S.time;S.md.gu.q=S.ents.filter(e=>e.gq&&!e.gu).length;ev('gul',{e:v.id,a:'sira'});return true}
const kayip=v=>{v.gq=v.gu=0;ev('gul',{e:v.id,a:'kayip'});const m=mates(v);if(m.some(up))S.md.o.push({k:'kunye',id:++S.nid,g:v.g,e:v.id,x:n2(v.gx||v.x),y:n2(floorAt(v.gx||v.x,v.gz||v.z,99)),z:n2(v.gz||v.z),t:S.time});else out(v.g)};
const don=v=>{v.gq=v.gu=0;v.alive=false;v.w={3:v.mel};v.am={};v.nd=[];v.arm=50;v.helm=false;v.slot=3;v.med=1;v.back=1;v.dt=null;const s=S.md.s,m=mates(v).find(up),r=ring();let x=m?m.x:v.gx||360,z=m?m.z:v.gz||360;if(s&&hyp(x-r.x,z-r.z)>r.r*.9){const a=R()*6.283;x=r.x+Math.cos(a)*r.r*.5;z=r.z+Math.sin(a)*r.r*.5}put(v,[cl(x+(R()-.5)*30,9,700),cl(z+(R()-.5)*30,9,700)],v.yaw);give(v,'p250');v.slot=2;inv(v);ev('gul',{e:v.id,a:'don'})};
function basla(a,b){const g=gen().gu;S.md.gu.d=[a.id,b.id];S.md.gu.t0=n2(S.time+4);S.md.gu.t1=n2(S.time+49);const L=pick(SIL);[a,b].forEach((e,i)=>{e.gx=e.x;e.gz=e.z;e.gu=1;e.w={3:e.mel};e.am={};e.nd=[];e.at={};for(const k of L)if(k)give(e,k);e.slot=W[L[0]].slot;e.arm=0;e.helm=false;e.money=0;put(e,g.sp[i],i?Math.PI/2:-Math.PI/2);e.plan=[];e.path=null;inv(e);ev('gul',{e:e.id,a:'gir',r:(i?a:b).id});if(e===S.me)S.fx({t:'slot'})});sync()}
export function gulagOl(v,by){const d=S.md.gu.d;S.md.gu.d=null;kayip(v);const w=d&&S.ents[d.find(i=>i!==v.id)];if(w?.alive&&w.gu)w.gdT=S.time+1.6;sync();check()}
export function gulagAdim(){const G_=S.md.gu,T=S.time;if(!G_)return;for(const e of S.ents)if(e.gdT&&T>e.gdT){e.gdT=0;if(e.alive&&e.gu)don(e)}
 if(G_.d){const[a,b]=G_.d.map(i=>S.ents[i]);if(T>G_.t1){/* süre doldu: canı fazla olan kazanır */const w=a.hp===b.hp?(R()<.5?a:b):a.hp>b.hp?a:b,l=w===a?b:a;hurt(l,999,w,'dus')}return}
 if((G_.w=(G_.w||0)-.016)>0)return;const q=S.ents.filter(e=>e.gq&&!e.gu);if(!q.length)return;const h=q.find(e=>!e.bot);
 if(h){if(T-h.gqT<2.5||S.ents.some(e=>e.gdT))return;let r=q.find(e=>e!==h&&e.g!==h.g);if(!r){if(T-h.gqT<6)return;r=S.ents.find(e=>!e.alive&&e.bot&&!e.gq&&e.g!==h.g&&!S.ents.some(m=>m.g===e.g&&!m.bot));if(!r){don(h);sync();return}r.gq=1}basla(h,r);return}
 /* iki bot: sahneye çıkmadan yazı turayla çözülür */const o=q.filter(e=>T-e.gqT>9);if(o.length>1&&o[0].g!==o[1].g){const[a,b]=R()<.5?o:[o[1],o[0]];a.gx=a.x;a.gz=a.z;don(a);kayip(b);sync();check()}else if(o.length&&T-o[0].gqT>24){R()<.5?don(o[0]):kayip(o[0]);sync();check()}}
export const gulagTak=0,gulagGoal=b=>{const d=S.md.gu?.d,r=d&&S.ents[d.find(i=>i!==b.id)];return r?near(r.x+(R()-.5)*7,r.z+(R()-.5)*7):[b.x,b.z]};
/* ---------- görevler ---------- */
export const GOR=[['Av','İşaretli hedefi indir',1500],['Sandık avı','Üç sandığı bul',1300],['Bölge','Bölgede 25 saniye tutun',1700]];
export const gorevYakin=e=>{if(!S.md.gv||S.md.gr?.[e.g])return null;const L=gen().gv;for(let i=0;i<L.length;i++)if(S.md.gv[i]>=0&&hyp(L[i][0]-e.x,L[i][1]-e.z)<2)return{i,k:S.md.gv[i]};return null};
const yer=(x,z,a,b)=>{const L=gen().lo;for(let k=0;k<90;k++){const q=pick(L),d=hyp(q[0]-x,q[1]-z);if(d>a&&d<b)return[q[0],q[1]]}const q=pick(L);return[q[0],q[1]]};
export function gorevAl(e){const q=gorevYakin(e);if(!q)return false;const g={k:q.k,t:n2(S.time+190),n:0,by:e.id};if(q.k===0){const L=S.ents.filter(o=>up(o)&&o.g!==e.g&&!o.gu&&o.veh!==-1).sort((a,b)=>hyp(a.x-e.x,a.z-e.z)-hyp(b.x-e.x,b.z-e.z)),v=L[Math.min(L.length-1,1+(R()*3|0))]||L[0];if(!v)return false;g.v=v.id;g.x=v.x;g.z=v.z;g.r=38}else if(q.k===1){[g.x,g.z]=yer(e.x,e.z,25,110);g.r=0}else{[g.x,g.z]=near(e.x+(R()-.5)*70,e.z+(R()-.5)*70);g.r=11}S.md.gv[q.i]=-1;S.md.gr[e.g]=g;sync();ev('gorv',{g:e.g,k:q.k,a:'al'});return true}
const bitir=(g,ok)=>{const q=S.md.gr[g];delete S.md.gr[g];if(ok){const p=GOR[q.k][2];for(const e of S.ents)if(e.g===+g&&(e.alive||e.gq)){e.money=Math.min(16000,e.money+p);inv(e)}}sync();ev('gorv',{g:+g,k:q.k,a:ok?'bit':'son'})};
export function gorevOl(v,by){for(const g in S.md.gr){const q=S.md.gr[g];if(q.k===0&&q.v===v.id)bitir(g,!!by&&by.g===+g)}}
export function gorevAdim(dt){const T=S.time;if((S.md.gq_=(S.md.gq_||0)-dt)>0)return;S.md.gq_=.25;for(const g in S.md.gr){const q=S.md.gr[g],L=S.ents.filter(e=>e.g===+g&&up(e)&&!e.gu);if(T>q.t||!L.length){bitir(g,false);continue}
  if(q.k===0){const v=S.ents[q.v];if(!v?.alive){bitir(g,false);continue}if((q.nx||0)<T){q.nx=T+6;const a=R()*6.283,s=R()*22;q.x=n2(v.x+Math.cos(a)*s);q.z=n2(v.z+Math.sin(a)*s);sync()}}
  else if(q.k===1){const e=L.find(e=>hyp(e.x-q.x,e.z-q.z)<2.2);if(e){q.n++;const c={x:q.x,z:q.z,y:e.y,yaw:0},k=pick(['med','ammo','vest','he']);lt([dropL(c,k),dropL(c,'para',{n:300})],[]);ev('gorv',{g:+g,k:1,a:'sandik',n:q.n});if(q.n>=3)bitir(g,true);else{[q.x,q.z]=yer(q.x,q.z,25,100);sync()}}}
  else{const n=L.some(e=>hyp(e.x-q.x,e.z-q.z)<q.r);if(n){q.n=n2(q.n+.25);if(q.n>=25)bitir(g,true);else if(Math.abs(q.n%1)<.01)sync()}}}}
/* ---------- satın alma ---------- */
export const SHOP=[['med','Sağlık çantası',400],['ammo','Mermi',300],['zirh','Yelek ve kask',600],['silah','İyi silah',1500],['drone','Keşif dronu',1200],['taret','Taret',1800],['hava','Hava saldırısı',2200],['geri','Arkadaşını geri getir',3000]];
export const istYakin=e=>gen().is.find(t=>hyp(t[0]-e.x,t[1]-e.z)<3);
const olu=e=>mates(e).filter(q=>!q.alive&&!q.gq);
export const neden=(e,k)=>{const q=SHOP.find(s=>s[0]===k);return!q?'':e.money<q[2]?'Para yetmiyor':k==='med'&&(e.med||0)>=3?'Dolu':k==='zirh'&&e.arm>=100&&e.helm?'Zaten var':k==='ammo'&&!e.w[1]&&!e.w[2]?'Silahın yok':k==='geri'&&!olu(e).length?'Ölen arkadaşın yok':['drone','taret','hava'].includes(k)&&(e.odul?.length||0)>=2?'Elin dolu':''};
export function al(e,k){if(!auth())return S.send({t:'br',a:'al',k});if(!up(e)||e.veh||!istYakin(e)||neden(e,k)||!SHOP.some(s=>s[0]===k))return;e.money-=SHOP.find(s=>s[0]===k)[2];
 if(k==='med')e.med=(e.med||0)+1;else if(k==='zirh'){e.arm=100;e.helm=true}else if(k==='ammo'){for(const s of[1,2]){const g=e.w[s];if(g&&e.am[g])e.am[g][1]=W[g].res*2}}else if(k==='silah'){const g=pick(['hk416','scar','mpt55','awp','aa12','m249','vector','mpt76'].filter(q=>W[q])),at=(attOk(g,2)?2:0)|(attOk(g,16)?16:0);lt([dropL(e,g,{am:[Math.round(W[g].mag*(at&16?1.4:1)),W[g].res],at})],[])}
 else if(k==='geri'){const m=olu(e)[0];Object.assign(m,{w:{3:m.mel},am:{},nd:[],arm:0,helm:false,slot:3,med:1,back:1,dt:null});put(m,[cl(e.x+(R()-.5)*26,9,700),cl(e.z+(R()-.5)*26,9,700)],e.yaw);S.md.kt=S.md.kt.filter(i=>i!==m.id);S.md.o=S.md.o.filter(o=>o.e!==m.id);sync();ev('geldi',{e:e.id,n:1})}
 else{(e.odul||(e.odul=[])).push(k);ev('odul',{e:e.id,k,n:0,s:1})}inv(e);ev('aldi',{e:e.id,k},e)}
/* ---------- hava ve saat: [saniye, saat, hava]; uçak kalkınca sayar ---------- */
export function havaKur(){const b=S.cfgX?.tod||'',p=MODES.br.kar?.()?'kar':'yagmur';return b==='gece'?[[110,'sabah','sis'],[190,'sabah',''],[290,'','']]:b==='aksam'?pick([[[80,'gece',''],[330,'sabah','']],[[70,'aksam',p],[190,'gece',''],[380,'sabah','']]]):pick([[[80,'',p],[200,'aksam',p],[270,'aksam',''],[390,'gece','']],[[70,'','sis'],[170,'',''],[260,'aksam',''],[380,'gece','']],[[90,'aksam',''],[200,'gece',''],[340,'gece',p]],[[100,'',p],[230,'',''],[330,'aksam','']]])}
/* o anki ve sıradaki hava, geçiş 0..1 (36 saniye) */
export function havaAn(){const h=S.md?.hv,t0=S.md?.p0??S.md?.p?.t0;if(!h)return null;if(S.md.p?.t0)S.md.p0=S.md.p.t0;const t=t0?S.time-t0:-1;let a=[0,S.cfgX?.tod||'',S.cfgX?.wx||''],b=a,u=1;for(const q of h)if(t>=q[0]){a=b;b=q;u=cl((t-q[0])/36,0,1)}return{a,b,u}}
const GO={gece:.55,aksam:.85},GW={sis:.4,yagmur:.75,kar:.62};let gT=0,gV=1;
/* karanlıkta ve siste botlar daha kısa görür */
export function gorus(e){if(!e.bot)return 1;if(S.time>gT||S.time<gT-3){gT=S.time+1;const h=havaAn(),f=q=>(GO[q[1]]||1)*(GW[q[2]]||1);gV=h?f(h.a)+(f(h.b)-f(h.a))*h.u:1}return gV}
