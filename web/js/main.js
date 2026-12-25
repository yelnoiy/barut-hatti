// Açılış, girdi, oyuncu kontrolü, kamera ve ana döngü.
import {G,T,gokK,initGfx,setQuality,setMatDispose,render,size,gunMat,gunReset,shadowOnce} from './gfx.js';
import {loadWorld,layout,roofAt,MAP,MID,N,S as CS,cast,blocked,hW} from './world.js';
import {loadModels,Soldier} from './human.js';
import {gunGeo,gunWhole,gunTx} from './guns.js';
import './guns2.js';
import * as M from './game.js';
import './modes.js';
import {it as esyaIt} from './sakla.js';
import {MAPS} from './data.js';
import './maps2.js';
import {kasaAdim,kasaGizle} from './kasa.js';
import {tekme,yetenek,odulKullan,yetVar,seriVar} from './ek.js';
import {hisGor,hisOlay,hisSil,kamYay} from './his.js';
import {bigView} from './brmap.js';
import {cimAdim} from './cim.js';
import './br.js';
import './kipsah.js';
import './ogren.js';
import {dilAc} from './ing.js';
import {kayitBas,kayitAdim,kayitOlay,kayitBit,kayitVar,sonKayit,izleOn,izleBas,izleBit,izleAdim,izleOlay} from './izle.js';
import {vidAc,vidKapat,vidOn,vidSn,vidBil,vidVar} from './video.js';
import {kaydir} from './tasitk.js';
import {brShow,istOpen,istAc,mapOpen,mapStep,clearBr} from './brshow.js';
import {S,W,ND,cur,eye,sel,dirOf,angd,foe} from './game.js';
import {NET,netStep,applyFull,endOnline,leave,sendChat} from './net.js';
import {initAudio,play,listener,setVol,jingle,ring,A} from './audio.js';
import {keyN,C,save,level,APP,TOUCH,TEST} from './store.js';
import {V,initShow,makeSoldiers,clearShow,showStep,showEvent,held} from './show.js';
import * as U from './ui.js';
import {dynBuild,dynShow,dynEvent,ladder,zipStep} from './dyn.js';
import {checkUpdate} from './update.js';
import {DANS,DK} from './cos.js';
import * as MT from './meta.js';
import * as SO from './soc.js';
import {VO,konus,sesKapa} from './voice.js';
import {musStep} from './mus.js';
import {yukle,kaydol} from './edit.js';
import {record,recEv,repReset,startRep,stopRep,repCam,repOn,winOn,replaying,lastKill,startWin,stopWin,winCam,winners,startIntro,introOn,introCam,startGir,stopIntro,yildiz} from './rep.js';
const {X}=U,$=s=>document.querySelector(s),R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,cv=$('#c');
let mode='boot',ready=false,gen=0,lastCfg=null,spec=null,deadT=0,killer=null,endT=0,xpT='',playT=0;
const auth=()=>S.role!==2;G.kare=()=>cimAdim(mode==='play'?S.ents:null);
/* ---------- girdi ---------- */
const down={},P={yaw:0,pitch:0},I={fire:false,ads:false,mx:0,my:0,jx:0,jy:0,edge:{},throwT:0,cro:false,pro:false,run:false,hv:false,zoom:0,dy:0,dp:0};let locked=false,wantLock=false;
const playing=()=>mode==='play'&&ready,free=()=>playing()&&!U.paused()&&!U.buyOpen()&&!U.endOpen()&&!U.isTyping()&&!mapOpen()&&!istOpen();
const canLock=()=>!TOUCH&&!TEST&&cv.requestPointerLock;
function lock(){if(!canLock()||locked)return;wantLock=true;try{const p=cv.requestPointerLock({unadjustedMovement:true});p?.catch?.(()=>{try{cv.requestPointerLock()?.catch?.(()=>{})}catch{}})}catch{try{cv.requestPointerLock()}catch{}}}
function unlock(){wantLock=false;if(document.pointerLockElement)document.exitPointerLock()}
document.addEventListener('pointerlockchange',()=>{locked=!!document.pointerLockElement;if(!locked&&wantLock&&free())pause();if(!locked)relAll()});
const relAll=()=>{for(const k in down)down[k]=false;I.fire=I.ads=false;konus(false)};
addEventListener('blur',()=>{relAll();if(free()&&!NET.playing&&!TEST)pause()});
const act=code=>{for(const k in C.binds)if(C.binds[k]===code)return k;return''};
addEventListener('keydown',e=>{if(U.takeKey(e.code)){e.preventDefault();return}if(U.modalOpen()&&e.code==='Escape'){U.modal('');return}
 if(U.isTyping()){if(e.code==='Escape'){document.activeElement.blur();if(mode==='play'){U.chatIn(false);lock()}}return}
 if(mode!=='play'){if(e.code==='Escape'&&mode==='menu'){if(U.modalOpen())U.modal('');else U.geri()}return}
 if(e.code==='F11')return;e.preventDefault();if(e.repeat)return;
 if(e.code==='Escape'){if(istOpen())istAc(false);else if(mapOpen())X.map2(false);else if(U.buyOpen())X.closeBuy();else if(U.danOpen())U.dances(false);else if(U.ordOpen())U.orders(false);else if(U.paused())X.resume();else pause();return}
 press(act(e.code),e.code)});
addEventListener('keyup',e=>{const k=act(e.code);if(k)release(k)});
function press(k,code){if(!k||!playing())return;if(U.danOpen()&&/^s[1-9]$/.test(k)){X.dans(U.myD()[k[1]-1]);return}if(U.ordOpen()&&/^s[1-5]$/.test(k)){X.order(['A','B','takip','tut','serbest'][k[1]-1]);return}
 if(k==='score'){U.board(true);down.score=true;return}if(k==='buy'){if(U.buyOpen())X.closeBuy();else openBuy();return}if(k==='map'){if(MAP.big&&(mapOpen()||free()))X.map2(!mapOpen());return}if(!free())return;down[k]=true;I.edge[k]=true;
 if(k==='ord'){U.orders(!U.ordOpen());return}if(k==='voc'){konus(true);return}if(k==='chat'&&NET.playing){unlock();relAll();U.chatIn(true);return}
 const e=S.me;if(!e.alive)return;if(/^s[1-5]$/.test(k))sel(e,+k[1]);if(e.veh>0&&k==='last'){kaydir(e);return}if(k==='last'&&e.last)sel(e,e.last===5&&S.bomb?.by!==e.id?(e.w[1]?1:2):e.last);if(k==='reload')rel(e);if(k==='drop')M.toss(e);if(k==='insp'&&!M.HK().ins?.(e))V.view.ins=0;if(k==='crouch'){if(I.pro){I.pro=false;I.cro=C.croT}else if(C.croT)I.cro=!I.cro}if(k==='prone'){I.pro=!I.pro;I.cro=false}if(k==='sho')shoulder();if(k==='cam'){if(S.mode==='br')C.tpsb=!ucuncu();else C.tps=!C.tps;save()}if(k==='mark')doMark();if(k==='heal')M.HK().heal?.(e);if(k==='tek')tekme(e);if(k==='yet')yetFn(e);if(k==='odul')odulKullan(e);if(k==='dans'){U.dances(!U.danOpen());return}if(k==='use'&&!objNear(e))M.useItem(e)}
function yetFn(e){if(!yetenek(e)&&e.cls===0&&(e.yT||0)<=S.time)play('dry',.3)}
function release(k){down[k]=false;if(k==='voc')konus(false);if(k==='score')U.board(false)}
const objNear=e=>!!M.HK().hint?.(e)&&!!M.HK().use||S.bomb?.by===e.id&&S.phase==='live'&&inSite(e)||S.plant&&e.team==='CT'&&Math.hypot(S.plant.x-e.x,S.plant.z-e.z)<1.7,inSite=e=>['A','B'].some(s=>{const b=MAP.site[s];return e.x>=b[0]*CS&&e.x<(b[0]+b[2])*CS&&e.z>=b[1]*CS&&e.z<(b[1]+b[3])*CS});
function rel(e){if(M.reload(e)&&S.role===2)S.send({t:'rl',s:e.slot})}
function shoulder(){const e=S.me;e.sho=-(e.sho||1);V.view.flip(e.sho)}
/* baktığı yere ya da düşmana işaret bırakır, takım görür */
function doMark(){const e=S.me,c=G.cam,d=new T.Vector3(0,0,-1).applyQuaternion(c.quaternion),o=c.position,q=S.ents.filter(q=>q.alive&&foe(q,e)&&q.spot>S.time-2).map(q=>{const x=q.x-o.x,y=eye(q)-.3-o.y,z=q.z-o.z,l=Math.hypot(x,y,z);return[q,(x*d.x+y*d.y+z*d.z)/l]}).sort((a,b)=>b[1]-a[1])[0];if(q&&q[1]>.995)return M.mark(e,[q[0].x,q[0].y+1,q[0].z],q[0].id);const h=cast(o.x,o.y,o.z,d.x,d.y,d.z,MAP.gs>60?400:150);if(!h.none)M.mark(e,[o.x+d.x*h.t,o.y+d.y*h.t,o.z+d.z*h.t])}
const zoomable=w=>w&&(w.scope||w.zm);
function adsPress(){const e=S.me,w=M.wp(e);if(w?.melee)I.hv=true;else if(w?.scope){I.zoom=(I.zoom+1)%3;play('ui',.2)}else if(C.adsT||I.tAds)I.ads=!I.ads;else I.ads=true}
cv.addEventListener('mousedown',md);$('#hud').addEventListener('mousedown',e=>{if(!e.target.closest('button,input,.ov,#tc'))md(e)});
function md(e){initAudio();if(TOUCH||mode!=='play')return;e.preventDefault();if(!playing()||U.paused()||U.endOpen()||U.buyOpen())return;if(!locked&&canLock()){lock();return}
 if(!S.me.alive){nextSpec();return}if(e.button===0){I.fire=true;I.edge.fire=true}else if(e.button===2)adsPress();else{const k=act('Mouse'+e.button);if(k)press(k)}}
/* maç sonu sahneleri tek başına oynarken dokununca geçilir */
addEventListener('pointerdown',e=>{if(mode==='play'&&ready&&S.over&&S.phase==='over'&&NET.st==='bos'&&S.tm<13&&!U.paused()&&!U.endOpen()&&!e.target.closest?.('button')){stopRep();stopWin();S.tm=.05}},true);
addEventListener('mousedown',e=>{if(e.button&&U.takeKey('Mouse'+e.button))e.preventDefault()},true);
addEventListener('mouseup',e=>{if(e.button===0)I.fire=false;else if(e.button===2){if(!C.adsT&&!TOUCH)I.ads=false}else{const k=act('Mouse'+e.button);if(k)release(k)}});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(!locked||!free())return;if(Math.abs(e.movementX)>600||Math.abs(e.movementY)>600)return;look(e.movementX*.0021*C.sens,e.movementY*.0021*C.sens)});
addEventListener('wheel',e=>{if(!locked||!free()||!S.me.alive)return;const o=[1,2,3,4,5].filter(s=>s===4?S.me.nd.length:s===5?S.bomb?.by===S.me.id:S.me.w[s]),i=o.indexOf(S.me.slot);sel(S.me,o[(i+(e.deltaY>0?1:-1)+o.length)%o.length])},{passive:true});
/* telefonu eğerek nişan: kameranın baktığı yönün dünyadaki değişimi, ekran hangi yöne dönük olursa olsun aynıdır */
let gy0=null;if(TOUCH)addEventListener('deviceorientation',v=>{if(!C.gyr||v.beta==null||!playing()||!free()||!S.me?.alive||C.gyr<2&&!(S.me.ads>.3)){gy0=null;return}const r=Math.PI/180,a=(v.alpha||0)*r,b=v.beta*r,g=v.gamma*r,x=-(Math.cos(a)*Math.sin(g)+Math.cos(g)*Math.sin(a)*Math.sin(b)),y=-(Math.sin(a)*Math.sin(g)-Math.cos(a)*Math.cos(g)*Math.sin(b)),z=-Math.cos(b)*Math.cos(g),yw=Math.atan2(y,x),pt=Math.asin(cl(z,-1,1));if(gy0&&Math.abs(z)<.97){const dy=angd(yw,gy0[0]),dp=pt-gy0[1];if(Math.abs(dy)<.5&&Math.abs(dp)<.5)look(-dy*1.6*C.gys,-dp*1.6*C.gys*(C.inv?-1:1))}gy0=[yw,pt]});
function look(dx,dy){const e=S.me,z=G.cam.fov<C.fov-1?Math.tan(G.cam.fov*Math.PI/360)/Math.tan(C.fov*Math.PI/360)*C.adsS:1;dx*=z;dy*=z*(C.inv?-1:1);if(!e.alive){P.yaw-=dx;P.pitch=cl(P.pitch-dy,-1.5,1.5);return}e.yaw-=dx;e.pitch=cl(e.pitch-dy,-1.5,1.5);I.dy+=dx;I.dp+=dy}
/* dokunmatik */
const IC={tek:'<path d="M8 3v8l3 4h8c1 0 2 1 2 3H9l-5-6V3z"/>',yet:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',odul:'<path d="M12 2l3 7h7l-5.500 4.500L18.500 21 12 16.500 5.500 21l2-7.500L2 9h7z"/>',voc:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',dans:'<circle cx="12" cy="4.500" r="2.200"/><path d="M5 8l7 3 7-4M12 11v5l-4 5M12 16l5 4"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',heal:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M12 9.500v7M8.500 13h7M9 6V3.500h6V6"/>',prone:'<path d="M3 17h18M5 13h9l5-3"/><circle cx="20" cy="8" r="2"/>',mark:'<path d="M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>',lnL:'<path d="M14 20L9 6M4 9l5-4 3 5"/>',lnR:'<path d="M10 20l5-14M20 9l-5-4-3 5"/>',fire:'<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',ads:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',jump:'<path d="M12 20V5M5 12l7-7 7 7"/>',crouch:'<path d="M12 4v15M5 12l7 7 7-7"/>',rl:'<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5"/>',swap:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>',nade:'<circle cx="11" cy="14" r="7"/><path d="M11 7V4h4l3 3"/>',use:'<path d="M8 11V5a1.500 1.500 0 0 1 3 0v5V4a1.500 1.500 0 0 1 3 0v6V6a1.500 1.500 0 0 1 3 0v8a6 6 0 0 1-6 6c-3 0-4-1-7-6l2-1z"/>',buy:'<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>',score:'<path d="M4 6h16M4 12h16M4 18h16"/>',pause:'<path d="M8 5v14M16 5v14"/>',chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',ord:'<path d="M5 21V4M5 4h13l-3 4 3 4H5"/>'};
/* [ad, sağdan (eksi: soldan), alttan, ölçek, açıklama]; kullanıcı ayarlardan yerini değiştirebilir */
export const TBS=[['fire',88,78,1.42,'Ateş'],['ads',24,166,1,'Nişan'],['jump',18,92,1,'Zıpla'],['crouch',18,22,1,'Eğil'],['prone',92,170,.86,'Yat'],['rl',90,16,.92,'Şarjör'],['swap',156,16,.92,'Silah değiştir'],['nade',178,82,.92,'El bombası'],['use',228,140,1.05,'Kullan'],['mark',160,150,.8,'İşaret'],['lnL',-22,196,.8,'Sola yaslan'],['lnR',-78,196,.8,'Sağa yaslan'],['heal',-134,196,.8,'Sağlık çantası (battle royale)'],['dans',-22,241,.74,'Dans'],['voc',-78,241,.74,'Konuş (sesli sohbet)'],['tek',228,84,.86,'Tekme'],['yet',222,206,.92,'Sınıf yeteneği'],['odul',160,212,.86,'Seri ödülü']];
const tpos=(r,b,s)=>`${r<0?'left':'right'}:calc(${Math.abs(r)}px*var(--ts,1) + env(safe-area-inset-${r<0?'left':'right'}));bottom:calc(${b}px*var(--ts,1));width:calc(${54*s}px*var(--ts,1));height:calc(${54*s}px*var(--ts,1))`;
X.editTouch=()=>{const o=document.createElement('div');o.id='ted';document.body.style.setProperty('--ts',C.tsz);let sel=null;const dr=()=>{o.innerHTML=`<div class="tb"><b>Düğmeleri sürükle. Boyut için birine dokun.</b><div><button class="btn" data-k="-">Küçült</button><button class="btn" data-k="+">Büyüt</button><button class="btn" data-k="0">Sıfırla</button><button class="btn go" data-k="ok">Bitti</button></div></div>`+TBS.map(([k,r,b,s,n])=>`<div class="b ${sel===k?'on':''}" data-t="${k}" style="${tpos(...(C.tb[k]||[r,b,s]))}"><svg viewBox="0 0 24 24">${IC[k]}</svg><span>${n}</span></div>`).join('')};
 dr();document.body.append(o);let d=null;const cur_=k=>C.tb[k]||(C.tb[k]=TBS.find(t=>t[0]===k).slice(1,4));o.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-t]');if(!t)return;sel=t.dataset.t;const c=cur_(sel);d={k:sel,x:e.clientX,y:e.clientY,r:c[0],b:c[1]};dr();o.setPointerCapture(e.pointerId)});
 o.addEventListener('pointermove',e=>{if(!d)return;const c=cur_(d.k),q=C.tsz,w=innerWidth/q,bw=54*c[2];let l=(d.r<0?-d.r:w-d.r-bw)+(e.clientX-d.x)/q;l=cl(l,2,w-bw-2);c[0]=Math.round(l+bw/2<w/2?-Math.max(1,l):w-l-bw);c[1]=Math.round(cl(d.b-(e.clientY-d.y)/q,2,innerHeight/q-bw-2));const el=o.querySelector(`[data-t=${d.k}]`);el.style.cssText=tpos(...c)});
 o.addEventListener('pointerup',()=>{d=null;save()});o.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;if(k==='ok'){save();o.remove();if(mode==='play')touch();return}if(k==='0')C.tb={};else if(sel){const c=cur_(sel);c[2]=Math.round(cl(c[2]+(k==='+'?.1:-.1),.6,2)*100)/100}save();dr()})};
function touch(){const tc=$('#tc');tc.hidden=false;document.body.style.setProperty('--ts',C.tsz);const B=TBS.filter(t=>(t[0]!=='heal'||M.MD().br)&&(t[0]!=='voc'||NET.playing)&&(t[0]!=='odul'||seriVar())&&(t[0]!=='yet'||yetVar())).map(([k,r,b,s,n])=>[k,...(C.tb[k]||[r,b,s]),n]),TB=[['pause',12],['score',60],[M.MD().br?'map':'buy',108],['ord',156],...(NET.playing?[['chat',204]]:[])];
 tc.innerHTML=`<div class="z L"></div><div class="z R"></div><div id="stk"><i></i></div>`+B.map(([k,r,b,s,n])=>`<div class="b" data-b="${k}" role="button" aria-label="${n}" style="${tpos(r,b,s)}"><svg viewBox="0 0 24 24">${IC[k]}</svg></div>`).join('')+TB.map(([k,r])=>`<div class="b" data-b="${k}" role="button" style="right:calc(${r}px + env(safe-area-inset-right));top:4px;width:40px;height:40px"><svg viewBox="0 0 24 24">${IC[k]}</svg></div>`).join('');
 const stk=$('#stk'),kn=$('#stk i'),L=tc.querySelector('.L'),RZ=tc.querySelector('.R');let jid=null,ox=0,oy=0;const T_={};
 const mv=e=>{let x=(e.clientX-ox)/50,y=(e.clientY-oy)/50,l=Math.hypot(x,y);I.run=l>1.3&&y<-Math.abs(x)*1.6;if(l>1){x/=l;y/=l}I.jx=Math.abs(x)<.12?0:x;I.jy=Math.abs(y)<.12?0:y;kn.style.transform=`translate(${x*46}px,${y*46}px)`};
 L.addEventListener('pointerdown',e=>{initAudio();if(!playing())return;if(!S.me.alive){nextSpec();return}jid=e.pointerId;L.setPointerCapture(jid);ox=e.clientX;oy=e.clientY;stk.style.left=ox+'px';stk.style.bottom='auto';stk.style.top=oy+'px';mv(e)});L.addEventListener('pointermove',e=>{if(e.pointerId===jid)mv(e)});const jend=e=>{if(e.pointerId!==jid)return;jid=null;I.jx=I.jy=0;I.run=false;kn.style.transform='';stk.style.left=stk.style.bottom=stk.style.top=''};for(const n of['pointerup','pointercancel'])L.addEventListener(n,jend);
 const lk=(el,f)=>{el.addEventListener('pointerdown',e=>{initAudio();el.setPointerCapture(e.pointerId);T_[e.pointerId]=[e.clientX,e.clientY];f?.(true,el)});el.addEventListener('pointermove',e=>{const t=T_[e.pointerId];if(!t||!free())return;const k=.0052*C.ts*(I.fric?.55:1);look((e.clientX-t[0])*k,(e.clientY-t[1])*k);t[0]=e.clientX;t[1]=e.clientY});for(const n of['pointerup','pointercancel'])el.addEventListener(n,e=>{delete T_[e.pointerId];f?.(false,el)})};
 lk(RZ,d=>{if(d&&playing()&&!S.me.alive)nextSpec()});for(const b of tc.querySelectorAll('.b'))lk(b,(d,el)=>tbtn(b.dataset.b,d,el))}
function tbtn(k,d,el){if(!playing())return;el.classList.toggle('p',d);const e=S.me;if(k==='score'){if(d)U.board($('#ovs').hidden);return}if(k==='pause'){if(d)pause();return}if(k==='map'){if(d&&(mapOpen()||free()))X.map2(!mapOpen());return}if(k==='chat'){if(!d&&free()){relAll();U.chatIn(true)}return}if(!free())return;
 if(k==='fire'){I.fire=d;if(d){if(!e.alive)nextSpec();I.edge.fire=true}}else if(k==='jump'){down.jump=d;if(d)I.edge.jump=true}else if(k==='lnL'||k==='lnR')down[k]=d;else if(k==='use'){down.use=d;if(d&&!objNear(e))M.useItem(e)}else if(!d||!e.alive&&k!=='buy')return;
 else if(k==='ads'){I.tAds=1;adsPress()}else if(k==='crouch'){if(I.pro){I.pro=false;I.cro=true}else I.cro=!I.cro}else if(k==='prone'){I.pro=!I.pro;I.cro=false}else if(k==='mark')doMark();else if(k==='dans')U.dances(!U.danOpen());else if(k==='heal')M.HK().heal?.(e);else if(k==='tek')tekme(e);else if(k==='yet')yetFn(e);else if(k==='odul')odulKullan(e);else if(k==='rl')rel(e);else if(k==='swap'){if(e.veh>0){kaydir(e);return}const o=[1,2,3,5].filter(s=>s===5?S.bomb?.by===e.id:e.w[s]);sel(e,o[(o.indexOf(e.slot)+1)%o.length])}else if(k==='nade')sel(e,4);else if(k==='buy')openBuy();else if(k==='ord')U.orders(!U.ordOpen());if(d&&C.vib)navigator.vibrate?.(8)}
$('#hud').addEventListener('touchend',e=>{if(e.target.closest('#ovs'))U.board(false)});
/* oyun kolu */
const gp={b:[]};function pad(dt){const g=[...(navigator.getGamepads?.()||[])].find(g=>g&&g.mapping==='standard');if(!g){if(gp.on){gp.on=false;I.px=I.py=0}return}const dz=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85;const a=g.axes,b=g.buttons.map(x=>x.pressed||x.value>.4),was=gp.b,ed=i=>b[i]&&!was[i],up=i=>!b[i]&&was[i];if(b.some(Boolean)||a.some(v=>Math.abs(v)>.3))gp.on=true;gp.b=b;if(!gp.on||!playing())return;
 if(ed(9)){U.paused()?X.resume():pause();return}if(ed(8))U.board(true);if(up(8))U.board(false);if(!free())return;const e=S.me;I.px=dz(a[0]);I.py=dz(a[1]);const q=v=>Math.sign(v)*v*v;look(q(dz(a[2]))*3.6*dt*C.sens,q(dz(a[3]))*2.4*dt*C.sens);if(ed(7)){I.fire=true;I.edge.fire=true;if(!e.alive)nextSpec()}if(up(7))I.fire=false;if(ed(6)){if(M.wp(e)?.scope)adsPress();else I.ads=true}if(up(6))I.ads=false;if(ed(0)){down.jump=true;I.edge.jump=true}if(up(0))down.jump=false;if(ed(1)){if(I.pro)I.pro=false;I.cro=!I.cro}if(ed(10))I.run=true;if(I.run&&!TOUCH&&I.py>-.5)I.run=false;if(ed(11))I.hv=true;if(ed(14))I.pro=!I.pro;if(ed(15))doMark();if(ed(2)){down.use=true;if(!objNear(e)){if(M.nearItem(e)&&M.MD().items)M.useItem(e);else rel(e)}}if(up(2))down.use=false;if(!e.alive)return;if(ed(3))sel(e,e.slot===1&&e.w[2]?2:e.w[1]?1:2);if(ed(4))sel(e,4);if(ed(5))sel(e,3);if(ed(12))openBuy();if(ed(13)&&S.bomb?.by===e.id)sel(e,5)}
/* ---------- akış ---------- */
const nextF=f=>requestAnimationFrame(()=>setTimeout(f,30));
function loading(t,p=.5,m){const l=$('#load');l.hidden=false;$('#lt').textContent=t;$('#lb').style.width=p*100+'%'}
X.map=()=>MID;
X.start=()=>{const L=C.last,rg=L.mode==='range',MO=M.MODES[L.mode],names=[...M.BOTN].sort(()=>R()-.5),g=rg?0:L.team==='T'?0:L.team==='CT'?1:R()<.5?0:1,n=rg?1:MO.ts||L.n,r=[];for(const t of rg||MO.coop?[MO.coop?g:0]:[0,1])for(let i=0;i<n;i++){const me=t===g&&i===0;r.push(me?{g:t,i,n:C.name,b:0,pid:0,...MEP()}:{g:t,i,n:names[r.length%names.length],b:1,pid:-1})}
 if(NET.st!=='bos')leave();const c={mode:L.mode,map:rg?'poligon':M.modMap(L)||(MAPS[L.map]&&!MAPS[L.map].net?L.map:'toz'),tod:MO.map&&(!MO.maps||L.tod==='sabah')?'':L.tod||'',wx:MO.map?'':L.wx||'',hard:L.hard?1:0,diff:L.diff,limit:MO.lim?MO.lim.includes(L.limit)?L.limit:MO.def:0,ts:n,R:r};MO.cfg?.(c);run(c,0)};
X.again=()=>{if(lastCfg)run(lastCfg,0)};
function run(c,pid,full){if(izleOn())izleBit();if(c.om)kaydol(c.om,NET.st!=='bos'&&!NET.host?1:0);initAudio();const my=++gen;mode='load';ready=false;lastCfg=c;repReset();clearBack();clearShow();hisSil();clearBr();S.brDone=0;U.closeMenu();$('#hud').hidden=true;U.pause('');S.role=NET.playing?(NET.host?1:2):0;const ek=(c.tod||'')+(c.wx||''),same=MID===c.map&&envK===ek&&gokK()===gokB;envK=ek;S.cfgX={tod:c.tod,wx:c.wx};layout(c.map);S.phase=S.role===2?'freeze':'menu';M.start({...c,pid});if(S.me)S.me.dmw={1:C.w1,2:C.w2};loading(`${loadN(c.map)} yükleniyor`,.4);
 nextF(()=>{if(my!==gen)return;if(!same)loadWorld(c.map,S.cfgX);gokB=gokK();loading('Askerler hazırlanıyor',.85);nextF(()=>{if(my!==gen)return;makeSoldiers(loS());dynBuild();shadowOnce();V.view.arms(S.me.lk||S.me.team,V.snow,S.me.out);
  U.openHud();if(TOUCH)touch();I.zoom=0;I.cro=I.pro=false;S.marks=[];relAll();I.fire=false;spec=null;deadT=0;killer=null;endT=0;S.god=false;mode='play';ready=true;calm=performance.now()+4000;kayitBas(c,full);if(auth())M.begin();else if(full)applyFull(full);if(!auth())S.ents.forEach((e,i)=>{if(e.alive)V.sol[i].g.visible=true});G.ren.compile(G.scene,G.cam);$('#load').hidden=true;size();lock();if(!canLock()||locked)wantLock=!!canLock()})})}
const loS=()=>G.q<1||TOUCH&&G.q<2;
const loadN=k=>MAPS[k]?.n||k;let envK='',gokB='';
/* son maçın tekrarı */
X.izleVar=()=>kayitVar();X.izleHaz=()=>{kayitBit();return kayitVar()};X.vidVar=vidVar;X.vidOn=vidOn;X.vid=()=>{vidOn()?vidKapat():vidAc()};vidBil(t=>{U.toast(t);if(mode==='play')U.kyt(vidOn())});
X.izle=()=>{kayitBit();const k=sonKayit();if(!k||NET.playing)return;initAudio();const my=++gen,c=k.c;mode='load';ready=false;repReset();clearBack();clearShow();hisSil();clearBr();U.endKapat();U.closeMenu();U.pause('');$('#hud').hidden=true;unlock();S.role=2;envK='-';S.cfgX={tod:c.tod,wx:c.wx};if(c.om)kaydol(c.om,1);layout(c.map);M.start({...c,pid:0});loading('Tekrar hazırlanıyor',.5);nextF(()=>{if(my!==gen)return;loadWorld(c.map,S.cfgX);while(S.ents.length<k.E.length){const e=M.mkEnt(0,0,'');e.id=S.ents.length;S.ents.push(e)}G.vlit=1;mode='izle';izleBas(k,()=>menu(NET.st==='bos'?'kariyer':'online'));shadowOnce();$('#load').hidden=true;G.scale=1;size()})};
function menu(p){if(vidOn())vidKapat();kayitBit();repReset();gen++;mode='menu';ready=false;S.phase='menu';S.ents=[];S.me=null;V.hide=null;unlock();clearShow();hisSil();clearBr();$('#load').hidden=true;V.view.g.visible=false;G.vlit=1;U.openMenu(p)}
X.toMenu=()=>{const on=NET.playing;if(on){if(NET.host){endOnline();menu('online')}else{leave();menu('online')}}else menu('ana')};
const MEP=()=>({w1:C.w1,sy:mode==='menu'?U.durum():'',mel:C.mel,skin:C.skin,at:C.at,cls:C.cls,out:MT.benOut(),dns:C.dns,pf:{lv:level(),k:C.st.k,w:C.st.w,m:C.st.m,am:C.am,fc:C.fc}});NET.me=()=>({n:C.name,...MEP()});
NET.onStart=(c,id,full)=>run(c,id,full);NET.onEnd=m=>{if(mode==='play'||mode==='load')menu('online')};
NET.onLag=t=>{if(mode==='play')U.banner('Bağlantı koptu',t,4)};
NET.onChat=c=>{if(mode==='play')U.log(c.n,c.m)};
X.resume=()=>{U.pause('');if(mode==='play'){lock();size()}};
function pause(){if(!playing()||U.endOpen())return;U.board(false);U.openBuy(false);U.orders(false);U.pause('ana');unlock();relAll()}
function openBuy(){const e=S.me;if(!M.canBuy(e)){U.banner(!e.alive?'Ölüyken market kapalı':!M.MD().eco||M.HK().buy?(M.HK().buy?'Market dalga aralarında açık':'Bu türde market yok'):'Market yalnızca raunt başında, doğduğun bölgede açık','',1.8);return}U.openBuy(true);unlock();relAll()}
X.map2=v=>{mapOpen(v);if(v){unlock();relAll()}else lock()};X.ist=v=>{if(v){unlock();relAll()}else lock()};X.closeBuy=()=>{U.openBuy(false);lock()};X.buy=k=>{if(M.buy(S.me,k))play('cash',.4);setTimeout(()=>U.buyOpen()&&U.drawBuy(),S.role===2?160:0)};
X.dans=k=>{U.dances(false);if(k&&S.me?.alive)M.dance(S.me,k)};X.order=o=>{U.orders(false);const m=M.order(o);U.banner(m||({A:'Botlar A bölgesine gidiyor',B:'Botlar B bölgesine gidiyor',takip:'Botlar seni takip ediyor',tut:'Botlar burayı tutuyor',serbest:'Botlar serbest'})[o],'',1.8);if(!m)play('ui',.4)};
X.quit=()=>{if(APP==='exe')window.chrome?.webview?.postMessage('quit');else if(APP==='android')window.BarutAndroid?.quit()};X.full=()=>window.chrome?.webview?.postMessage('full');
X.efekt=()=>{setQuality(G.q,C.gx);shadowOnce();calm=performance.now()+3000};X.vis=()=>{if(mode!=='play'){G.cam.fov=C.fov;size()}};X.quality=q=>{loading('Görüntü ayarı uygulanıyor',.6);nextF(()=>{const t=setQuality(q,C.gx);setMatDispose();gunReset();Soldier.reset();const b=mode==='menu';if(b)clearBack();loadWorld(MID);V.bombL.visible=q>0;if(b){envK='';back(U.menuPage())}else if(mode==='play'){dynBuild();calm=performance.now()+4000;makeSoldiers(loS());S.ents.forEach((e,i)=>{if(e.alive){V.sol[i].g.visible=true}});V.view.reset();V.view.arms(S.me.lk||S.me.team,V.snow,S.me.out)}shadowOnce();G.scale=1;size();$('#load').hidden=true;U.setRedraw()})};
window.__pause=()=>{if(free()&&!NET.playing)pause();A.ac?.suspend?.()};window.__back=()=>{if(U.modalOpen()){U.modal('');return true}if(mode==='play'){if(istOpen())istAc(false);else if(U.chatOpen())U.chatIn(false);else if(U.buyOpen())X.closeBuy();else if(U.endOpen())X.toMenu();else if(U.paused()==='ayar'||U.paused()==='kisi')U.pause('ana');else if(U.paused())X.resume();else pause();return true}if(mode==='menu'&&U.geri())return true;return mode!=='menu'};
addEventListener('visibilitychange',()=>{if(!document.hidden)A.ac?.resume?.()});
/* ---------- olaylar ---------- */
S.dynEv=dynEvent;S.fx=d=>{if(izleOn())return izleOlay(d);if(!ready)return;kayitOlay(d);if((d.t==='dy'||d.t==='dyr')&&S.role!==2)return dynEvent(d);const me=S.me;if(d.t==='shot'&&d.e===me.id&&V.hide){const w=M.wp(me,d.k);if(w.flame)V.view.kick(.12,0);else if(w.mag)V.view.kick(Math.min(1.9,w.pw||1),me.ads||0);else V.view.swing(gunGeo(d.k).two,d.h)}recEv(d);showEvent(d);hisOlay(d);M.HK().fx?.(d);switch(d.t){
 case'dans':{const e=S.ents[d.e];if(e){e.em={k:d.k,t:S.time};if(e===me)play('ui',.3)}break}
 case'yazi':U.banner(d.a,d.b||'',2.4,d.c);break;case'tlsz':U.log(S.ents[d.e].name,d.m);play('beep',.06);break;case'tutuk':U.banner('Silah tutukluk yaptı',(TOUCH?'Şarjör düğmesine':keyN(C.binds.reload)+' tuşuna')+' bas',2,'tT');play('dry',.6);break;case'acik':play('bolt',.6);V.view.ins=0;break;
 case'hurt':{const v=S.ents[d.v],b=S.ents[d.b];if(v===me){if(b&&b!==me)U.hurtDir(Math.atan2(-(b.x-v.x),-(b.z-v.z)));else U.hurtDir(me.yaw);V.shake=Math.max(V.shake,.12);play('flesh',.6);if(C.vib&&TOUCH)navigator.vibrate?.(30)}else if(b===me&&foe(b,v)){U.hit(d.kl,d.h);play(d.h?'head':'hit',d.h?.42:.32)}break}
 case'kill':{U.feed(d);if(d.v===me.id){deadT=0;killer=S.ents[d.b];spec=null;I.zoom=0;I.ads=false;I.cro=I.pro=false;U.openBuy(false);P.yaw=me.yaw;P.pitch=-.3;if(C.kc&&killer&&killer!==me&&!M.MD().br&&!killer.npc){const lk=lastKill(),my=gen;setTimeout(()=>{if(my===gen&&ready&&!me.alive&&S.phase==='live'&&!repOn()&&lk&&lk.v===me.id&&startRep(lk,M.MD().rounds?2.4:1.4))U.banner(killer?.name+' seni böyle vurdu',(TOUCH?'Dokun':'Tıkla')+' ve geç',1.8)},650)}}break}
 case'spawn':if(d.e===me.id){if(replaying())stopRep();spec=null;killer=null;I.zoom=0;I.cro=I.pro=false;V.view.arms(me.lk||me.team,V.snow,me.out);V.view.k='';me.ads=0}break;
 case'blind':if(d.e===me.id){U.flash(d.b);if(d.b>.8)ring(d.b)}break;
 case'dry':play('dry',.4);break;case'mark':S.marks=S.marks.filter(m=>m.e!==d.e);S.marks.push({...d,T:S.time+7});play('ping',.35);break;case'shell':play('shell',.4);break;
 case'round':if(!TEST||C.kc){if(S.round>1||!startGir())startIntro()}if(replaying())stopRep();stopWin();if(M.MD().rounds)U.banner(d.half?'Taraflar değişti':S.round+'. raunt',M.HK().msg?.(me)||(S.mode!=='bomb'?M.MD().d:me.team==='T'?'Bombayı A ya da B bölgesine kur':'Bölgeleri savun, bombayı kurdurma'),4,'t'+me.team);else if(S.mode!=='range')U.banner(M.MODES[S.mode].n,M.HK().msg?.(me)||M.MODES[S.mode].d,4);break;
 case'zon':U.banner(d.g<0?'Tepe yer değiştirdi':d.n+(d.g===me.g?' bölgesini aldınız':' bölgesini kaybettiniz'),'',1.8,d.g>=0?'t'+S.side[d.g]:'');play(d.g===me.g||d.g<0?'cash':'ui',.4);break;
 case'bay':{const e=S.ents[d.e],w=d.g===me.g?'bayrağınız':'düşman bayrağı';U.banner(d.a==='sayi'?e.name+' bayrağı getirdi':d.a==='al'?e.name+' aldı: '+w:d.a==='dus'?'Yere düştü: '+w:'Yerine döndü: '+w,'',2,e?'t'+e.team:'');play(d.a==='sayi'?'cash':'ping',.45);break}
 case'kun':if(d.e===me.id&&!M.MD().br){play('cash',.35);U.banner(d.g===me.g?'Arkadaşının künyesini kurtardın':'Künye aldın','',1.2)}break;
 case'reh':U.banner(S.ents[d.e].name+' rehineyi sırtladı','',2,'tCT');play('ping',.4);break;
 case'dalga':U.banner(d.n>0?d.n+'. dalga':'Dalga bitti',d.n>0?'':'Market açık, 18 saniye sonra yeni dalga',3);play(d.n>0?'boom':'cash',.3);break;
 case'zom':{const e=S.ents[d.e];if(e===me){U.banner('Zombi oldun','Sağ kalanları yakala',2.5,'tT');V.view.arms('Z',V.snow)}else U.log('',e.name+' zombi oldu');const s=V.sol[d.e];if(e.alive&&s&&s.team!=='Z')showEvent({t:'spawn',e:d.e});break}
 case'silah':U.banner('Yeni silah: '+(W[cur(me)]?.n||''),'',1.4);play('cash',.3);break;
 case'cp':if(d.e===me.id){me.cpn=d.i-1;play('cash',.4);U.banner(d.i===d.n?'Bitiş':d.i+' / '+d.n,d.T.toFixed(2).replace('.',',')+' saniye',1.6);if(d.i===d.n&&!(C.st.pk<=d.T)){C.st.pk=d.T;save()}}break;
 case'live':play('ui',.5);break;case'plant':U.banner('Bomba kuruldu',S.plant.s+' bölgesi, 40 saniye',3,'tT');break;
 case'lvl':if(d.e===me.id){play('cash',.4);U.banner((d.l+1)+'. silah: '+W[d.k].n,'',1.8)}break;
 case'win':{const w=won(d);jingle(w);const m=S.ents[d.m],team=!!M.MD().team;if(d.o&&!(M.MD().br&&S.brDone&&!w))award(w);U.banner(d.o?(w===null?'Berabere':w?'Maçı kazandın':'Maçı kaybettin'):TN_(d.g)+' kazandı',d.why+(m?`. ${d.o&&!team?'Kazanan':'En iyi'}: ${m.name}${d.x?' ('+d.x+')':''}`:''),d.o?8:5,team&&d.g>=0?'t'+S.side[d.g]:'');lastWin=w;const lk=lastKill(),wl=()=>{if(!d.o||!ready||S.phase!=='over')return;const L=S.ents.filter(e=>!e.npc&&!e.dum&&(M.MD().solo&&!M.MD().team?e.id===d.w:e.g===d.g)).sort((a,b)=>b.k-a.k);if(L.length&&S.mode!=='nisan'&&startWin(L))U.banner(w===null?'Berabere':w?'Maçı kazandın':'Kazanan: '+(M.MD().team&&!M.MD().br?TN_(d.g):L[0].name),'',4)},my=gen;const yl=()=>{const y=d.o&&C.kc&&!M.MD().br&&S.mode!=='nisan'?yildiz():null,q=y&&S.ents[y.q.k];if(y&&q&&y.L.length>1&&startRep(y.q,y.n,wl,y)){U.banner('Maçın yıldızı',`${q.name}, ${y.L.length} leş`,5);play('ui',.6)}else wl()};setTimeout(()=>{if(my!==gen||!ready)return;if(C.kc&&d.o&&lk&&yildiz()?.L.length>1&&yildiz().q.T===lk.T)return yl();if(C.kc&&lk&&S.time-lk.T<3.4&&(M.MD().rounds||d.o)&&startRep(lk,2.2,yl))U.banner('Son leş',S.ents[lk.k]?.name||'',2.6);else yl()},700);break}
 case'end':stopRep();U.endScreen(lastWin===null?'Berabere':lastWin?'Kazandın':'Kaybettin',M.MD().team?`${S.score[S.me.g]} - ${S.score[1-S.me.g]}`:M.MODES[S.mode].n,xpT,lastWin?'':'');unlock();relAll();endT=7;break}};
S.brN=TOUCH?32:48;S.brOut=()=>award(false);let lastWin=null;const TN_=g=>M.TN[S.side[g]],won=d=>M.MD().br?d.g===S.me.g:M.MD().team?d.g<0?null:d.g===S.me.g:d.w===S.me.id;
function award(w){const e=S.me,s=C.st,l=level(),x=40+e.k*10+e.hsk*5+e.a*4+e.mvp*15+(w?120:0);C.xp+=x;s.k+=e.k;s.d+=e.d;s.a+=e.a;s.hs+=e.hsk;s.m++;if(w)s.w++;s.mvp+=e.mvp;for(const k in e.kw)s.kw[k]=(s.kw[k]||0)+e.kw[k];save();const n=level();xpT=`+${x} puan.`+(n>l?` Seviye ${n} oldun, Cephanelikte yeni kaplamalara bak.`:` Seviye ${n}.`)+' '+MT.macSonu(e,w,NET.playing);if(NET.playing)SO.gorulen()}
/* ---------- izleme ---------- */
function nextSpec(){if(replaying()&&S.phase==='live'){stopRep();return}if(deadT<1.6||M.MD().resp)return;let L=S.ents.filter(e=>e.alive&&e.g===S.me.g&&e!==S.me);if(!L.length&&M.MD().br)L=S.ents.filter(e=>e.alive);if(!L.length){spec=null;return}spec=L[(L.indexOf(spec)+1)%L.length]}
/* ---------- oyuncu ---------- */
let snd={},thr=0;
function control(dt){const e=S.me,w=M.wp(e),k=cur(e),ed=I.edge;I.edge={};if(!e.alive){I.fire=false;thr=0;return}const f=free();
 if(e.bot){e.ads=0;return}
 let x=0,z=0;if(f){x=(down.right?1:0)-(down.left?1:0)+I.jx+(I.px||0);z=(down.fwd?1:0)-(down.back?1:0)-I.jy-(I.py||0);const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}}
 const wantA=f&&e.rl<=0&&w?.mag&&!w.dual&&!w.spinup&&!w.flame&&(w.scope?I.zoom>0:I.ads),A=wantA?1:0;if(!w?.scope)I.zoom=0;e.ads=(e.ads||0)+cl(A-(e.ads||0),-dt*7,dt*(w?.scope?6:7));
 const cro=C.croT||TOUCH||gp.on?I.cro||(!C.croT&&down.crouch):down.crouch;const hb=f&&(down.sprint||I.run),sco=w?.scope&&e.ads>.7;if(f&&(ed.jump)&&(I.pro||e.prone>.2)){I.pro=false;I.cro=false;ed.jump=false}M.stance(e,{cro:f&&!!cro,pro:e.down||(f?I.pro:e.prone>.5),spr:hb&&!sco,fwd:z>.5,hold:hb&&sco},dt);if(e.sld>0&&(C.croT||TOUCH)&&I.cro&&e.sld<.05)I.cro=false;e.ofh=!!(f&&down.blindf&&w?.mag&&!e.spr&&(e.ads||0)<.2);
 const busy=e.pl>0||e.def>0||e.rev>0&&down.use,fr=S.phase==='freeze'||!!M.HK().froz?.(e)||!!M.HK().dur?.(e),sp=5.35*(w?w.spd:1.08)*(down.walk?.5:1)*(1-.55*e.crouch*(1-e.prone))*(1-.8*e.prone)*(e.spr?1.3:1)*(M.HK().spd?.(e)||1)*(1-.38*e.ads)*(e.down?.25:1)*(z<-.3?.88:1);e.use=f&&(down.use||e.slot===5&&I.fire)?1:0;const c=Math.cos(e.yaw),q=Math.sin(e.yaw),go=!busy&&!fr;S.hb=down.jump;S.cb=I.cro||down.crouch;S.fr=f&&I.fire;const ct=M.HK().ctl?.(e,f?x:0,f?z:0,dt,ed);if(ct===1){if(!S.zrh?.(e))I.fire=false;I.q=0;return}
 const jp=f&&go&&!ct&&!e.down&&(ed.jump||down.jump&&e.air);if(jp&&M.climb(e))ed.jump=false;if(e.zip)return zipStep(e,dt,ed.jump);if(go&&!ct&&ladder(e,x,z,ed.jump,dt))x=z=0;if(!ct)M.move(e,e.lad?e.vx:go?(x*c-z*q)*sp:0,e.lad?e.vz:go?(-x*q-z*c)*sp:0,dt,f&&go&&(ed.jump||down.jump&&TOUCH&&ed.jump));if(S.mode==='saklambac')esyaIt(e);if(ed.jump&&e.crouch>.5&&!(e.sld>0))I.cro=false;e.lnT=f&&go?(down.lnR?1:0)-(down.lnL?1:0):0;M.lean(e,dt);
 if(!f){I.fire=false}
 if(e.slot===4){if(I.fire&&S.phase!=='freeze'&&e.cd<=0)thr=Math.min(1,thr+dt*3.2);else if(thr>0&&!I.fire){if(thr>.2){M.throwNade(e);thr=0}else thr=Math.min(1,thr+dt*3.2)}}else thr=0;
 if(w&&!busy&&(w.auto?I.fire:ed.fire||I.q>0)){if(e.cd>0&&!w.auto&&ed.fire&&e.cd<.14)I.q=.15;else{I.q=0;const z0=I.zoom;if(M.fire(e)&&w.bolt)snd.bolt=S.time}}if(I.hv&&w?.melee&&e.cd<=0&&!busy)M.fire(e,1);I.hv=false;I.q=Math.max(0,(I.q||0)-dt);
 // sesler
 const rk=e.rl>0&&w?.mag?1-e.rl/(e.rlT||w.rl):-1;if(rk>=0&&!w.shl){if(!snd.r)snd={...snd,r:1};if(rk>.13&&snd.r<2){snd.r=2;play('mout',.45)}if(rk>.6&&snd.r<3){snd.r=3;play('min',.5)}if(e.rem&&rk>.78&&snd.r<4){snd.r=4;play('bolt',.45)}}else snd.r=0;
 if(snd.bolt&&S.time-snd.bolt>.42){snd.bolt=0;play('bolt',.5)}if(snd.k!==k){snd.k=k;play('draw',.35);snd.bolt=0}
 if(S.role===2&&e.rl>0&&!I.rlS){I.rlS=1;S.send({t:'rl',s:e.slot})}else if(e.rl<=0)I.rlS=0}
/* ---------- kamera ---------- */
/* dürbün salınımı: duruş, nefes ve yorgunluk belirler */
function sway(e,w,dt){const A=w?.scope||w?.zm?e.ads||0:0,h=down.sprint&&e.stam>.02&&w?.scope?.12:1;sw_+=((e.prone>.5?.35:e.crouch>.5?.6:1)*h*(1+e.spd*.35)*(e.stam<.15?1.8:1)*(e.cls===3?.6:1)-sw_)*Math.min(1,dt*5);const t=S.time,a=A*sw_*(w?.scope?.0042:.0018);return[Math.sin(t*1.13)*a+Math.sin(t*2.7+1)*a*.35,Math.sin(t*1.71+.6)*a*.8+Math.cos(t*.83)*a*.5]}
let sw_=1,tpK=0,bob=0,lit=1,litN=0,smk=0,vz=0;const eul=new T.Euler();
function camera(dt){const c=G.cam,e=S.me,w=M.wp(e);let fov=C.fov,hide=null;V.shake=Math.min(V.shake,1.5);const sh=V.shake*.045,q=()=>(R()-.5)*sh;
 if(e.alive){hide=e;const L=M.leanOff(e);bob+=dt*(e.air?0:e.spd)*1.9;const b=Math.min(1,e.spd/5)*(1-.8*(e.ads||0));vz+=((e.air?0:1)-vz)*Math.min(1,dt*10);c.position.set(e.x+L[0],eye(e)-Math.abs(e.ln)*.05+Math.sin(bob*2)*.012*b*vz,e.z+L[1]);c.rotation.set(cl(e.pitch+e.px*.9+q(),-1.55,1.55),e.yaw+e.py*.9+Math.cos(bob)*.0016*b+q(),-e.ln*.09+q()*.6);const sy=sway(e,w,dt);e.dY=sy[0];e.dP=sy[1];c.rotation.x+=sy[1];c.rotation.y+=sy[0];if(V.view?.spr?.c){c.rotation.x+=V.view.spr.c[0];c.rotation.z+=V.view.spr.d[0]}const own=M.HK().cam?.(c,e,dt);if(own){hide=null;tpK=0}const tp=!own&&(ucuncu()||e.em||e.down)&&!((w?.scope||w?.zm)&&(e.ads||0)>.5)&&!e.veh;tpK+=((tp?1:0)-tpK)*Math.min(1,dt*9);if(tpK>.03){hide=tpK>.25?null:e;const y=c.rotation.y,p=c.rotation.x,d=dirOf(y,p),s=(e.sho||1)*.52*tpK,P0=c.position,rx=Math.cos(y)*s,rz=-Math.sin(y)*s,sl=Math.max(.1,cast(P0.x,P0.y+.12,P0.z,Math.sign(s)*Math.cos(y),0,-Math.sign(s)*Math.sin(y),Math.abs(s)+.2).t-.2)/Math.max(.1,Math.abs(s)),k=Math.min(1,sl),X_=P0.x+rx*k,Y_=P0.y+.16*tpK,Z_=P0.z+rz*k,B_=(2.1-.8*(e.ads||0))*tpK,l=Math.min(B_,Math.max(.05,cast(X_,Y_,Z_,-d[0],-d[1],-d[2],B_+.3).t-.25));const o=[X_-d[0]*l,Y_-d[1]*l,Z_-d[2]*l];c.position.set(...o);const f=[X_+d[0]*.4,Y_+d[1]*.4,Z_+d[2]*.4],q=M.aimAt(e,f,d),E=[e.x+L[0],eye(e),e.z+L[1]],ax=q[0]-E[0],ay=q[1]-E[1],az=q[2]-E[2],h=Math.hypot(ax,az);if(h>1){e.dY=angd(Math.atan2(-ax,-az),e.yaw+e.py);e.dP=Math.atan2(ay,h)-(e.pitch+e.px)}}
  const A=e.ads||0;if(w?.mag){const t=w.scope?(I.zoom===2?11:27):w.zm||C.fov*.74;fov=w.scope||w.zm?(A>.82?t:C.fov-A*8):C.fov+(t-C.fov)*A}deadT=0}
 else{deadT+=dt;let t=spec&&spec.alive?spec:null;if(!t&&deadT>2.4&&!M.MD().resp){nextSpec();t=spec}if(t){const y=P.yaw_=t.yaw+angd(P.yaw_??t.yaw,t.yaw)*Math.exp(-dt*7),pt=-.12,d=dirOf(y,pt),ey=eye(t)+.28,l=Math.min(2.5,Math.max(.4,cast(t.x,ey,t.z,-d[0],-d[1],-d[2],2.8).t-.25));c.position.set(t.x-d[0]*l,ey-d[1]*l,t.z-d[2]*l);c.rotation.set(pt+q(),y+q(),0)}
  else{const s=V.sol[e.id],p=s?.rag?s.rag.P[1]:null,X_=p?s.O.x+p.x:e.x,Z_=p?s.O.z+p.z:e.z,Y_=e.y+1.5,d=dirOf(P.yaw,-.42),l=Math.min(2.7,Math.max(.3,cast(X_,Y_,Z_,-d[0],-d[1],-d[2],3).t-.25));c.position.set(X_-d[0]*l,Y_-d[1]*l,Z_-d[2]*l);c.rotation.set(-.42+q(),P.yaw+q(),0)}}
 if(e.alive&&hide===e||e.alive&&e.yuz)fov+=kamYay(c,dt);if(Math.abs(c.fov-fov)>.05){c.fov=fov;c.updateProjectionMatrix()}c.updateMatrixWorld();V.hide=hide;listener(c.position.x,c.position.y,c.position.z,c.rotation.y);
 if(--litN<0){litN=6;const d=G.sunDir;lit=roofAt(c.position.x,c.position.z)?.2:cast(c.position.x,c.position.y,c.position.z,d.x,d.y,d.z,60).none?1:.12;let s=0;for(const k of S.smokes)if(k.t>.4&&k.t<15.5)s=Math.max(s,1-Math.max(0,Math.hypot(k.x-c.position.x,k.y+1.2-c.position.y,k.z-c.position.z)-1.7)/1);smk=cl(s,0,1)*.93;
  if(e.alive){I.fric=false;for(const o of S.ents)if(o.alive&&foe(o,e)&&(!M.HK().see||M.HK().see(e,o))&&M.sees(e,o,.9)){o.spot=S.time;const a=Math.abs(angd(Math.atan2(-(o.x-e.x),-(o.z-e.z)),e.yaw));if(a<.07)I.fric=true}}}G.vlit=lit}
function viewStep(dt){const e=S.me,v=V.view,k=cur(e),w=M.wp(e),sc=scoped()||V.hide!==e&&e.alive||e.down||!!e.veh&&!(e.veh>0&&e.veh%8);v.g.visible=e.alive&&!sc&&!!v.i;if(!e.alive)return false;v.set(M.mk(e,k),k==='bomb'||ND[k]?'fabrika':e.skin||'fabrika');v.g.visible=!sc;const since=S.time-e.fired,cy=w&&(w.bolt||w.pump)&&since<60/w.rpm&&since>=0&&e.rl<=0?since/(60/w.rpm):-1;
 v.step(dt,{spr:e.spr,prone:e.prone,sld:e.sld>0,clb:e.clb>0?1-e.clb/(e.clT||1):-1,ofh:e.ofh,ln:e.ln,spd:e.air||e.sld>0?0:e.spd,ads:e.ads||0,reload:e.rl>0&&w?.mag?1-e.rl/(e.rlT||w.rl):-1,spin:e.spin||0,rs:w?.shl?e.rs||'in':'',shell:1-e.rl/(e.rlT||1),empty:e.rem,dx:I.dy*2.2,dy:I.dp*2.2,crouch:e.crouch,air:e.air,lean:e.ln,throwT:thr,act:e.pl>0||e.def>0||e.rev>0,cyc:cy,dry:w?.mag&&e.am[k]?.[0]===0,sil:w?.sil});I.dy=I.dp=0;return!sc}
const scoped=()=>{const e=S.me,w=M.wp(e);return e.alive&&zoomable(w)&&(e.ads||0)>.82};
/* ---------- menü arkası ---------- */
/* menü sahnesi: Kapadokya'da gün batımı, önde ekip. Yalnız ana sayfa ve cephanelik bu sahneyi çizer */
const SH={m:'kapadokya',x:57,z:9,a:3.93},KAM={ana:[1,.045,38],cephane:[1.45,-.03,52]},YER=[[4.5,-.05,2.75],[5.4,-1.12,2.55],[5.4,.98,3.35],[5.7,2.05,3.4]],BOS=[[5.4,.66,1.33],[5.4,.66,1.33],[5.4,1.75,2.42]];
const sahne=p=>p==='ana'||p==='cephane'||p==='gorev',sag=()=>Math.min(.46,520/innerWidth);
let BD=[],bdS='',gunM=null,bv=null,kam=null,grot=0,gdrag=0;
function clearBack(){if(typeof asO!=='undefined'&&asO){asO.dispose();asO=null}for(const s of BD)s.dispose();BD=[];bdS='';if(gunM)gunM.visible=false;bv=kam=null}
const yer=(r,s)=>{const x=bv.x+bv.d[0]*r-bv.d[2]*s,z=bv.z+bv.d[2]*r+bv.d[0]*s;return[x,hW(x,z),z]};
function back(p){if(mode!=='menu')return;const arm=p==='cephane';if(gunM)gunM.visible=arm;if(!sahne(p)||p==='gorev')return;if(MID!==SH.m||envK){clearBack();loadWorld(SH.m,{});envK='';shadowOnce()}
 if(!bv)bv={x:SH.x,z:SH.z,y:hW(SH.x,SH.z),a:SH.a,d:dirOf(SH.a,0)};const E=U.ekip(),sig=G.q+JSON.stringify(E.map(e=>[e.out,e.k,e.skin]));
 if(!arm&&sig!==bdS){for(const s of BD)s.dispose();bdS=sig;BD=E.map((e,i)=>{const[r,s,h]=YER[i],o=new Soldier('CT',G.q<1,false,e.out);o.weapon(e.k,e.skin);o.g.position.set(...yer(r,s));o.g.rotation.y=bv.a+h;o.cfg={vx:0,vz:0,crouch:0,pitch:i?-.2:-.35,lean:0,reload:-1,swing:-1};G.scene.add(o.g);for(let n=0;n<20;n++)o.pose(o.cfg,.05);return o});shadowOnce()}
 for(const s of BD)s.g.visible=!arm}
let tekK=0;X.backdrop=p=>{askSil();back(p);if(!sahne(p)&&mode==='menu')tekK=2};
/* cephanelikte kıyafet ve dans önizlemesi */
let asO=null,asD='';const askSil=()=>{if(asO){asO.dispose();asO=null}};
X.asker=(o,d)=>{askSil();back('cephane');if(!bv)return;if(gunM)gunM.visible=false;const s=new Soldier('CT',false,false,o);s.g.position.set(...yer(3.5,-sag()*3.5*.488*G.cam.aspect));s.g.rotation.y=bv.a+Math.PI+.25;s.weapon('m4',C.skin);s.gun.visible=!d;s.ry=s.g.rotation.y;s.g.visible=true;G.scene.add(s.g);asO=s;asD=d};
X.gun=k=>{if(!gunM){gunM=new T.Mesh();gunM.rotation.order='XYZ';G.vscene.add(gunM)}gunM.geometry=gunWhole(k);gunM.material=gunMat(C.skin,1,gunTx(k));const g=gunM.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),up=!!W[k.split('+')[0]]?.melee,l=Math.max(s.z,s.y);gunM.userData={c,k:.5/l,up};gunM.visible=true};
addEventListener('pointermove',e=>{if(mode==='menu'&&(gunM?.visible||asO)&&e.buttons&1&&!e.target.closest?.('.arm,nav'))gdrag+=e.movementX*.01});
const bo=new T.Object3D();const pv=new T.Vector3(),ekr=([x,,z],y)=>{pv.set(x,bv.y+y,z).project(G.cam);return[(pv.x+1)*innerWidth/2,(1-pv.y)*innerHeight/2]};
function backStep(dt){const p=U.menuPage();if(p==='gorev'){if(gunM)gunM.visible=false;kasaAdim(dt,MT.sekme()==='kasa');return true}kasaGizle();if(!bv)back(sahne(p)?p:'ana');if(!bv)return false;const t=G.time,c=G.cam,{x,y,z,a}=bv,g=gunM?.visible,K=KAM[p]||KAM.ana;if(!kam)kam=[...K];else{const k=1-Math.exp(-dt*7);kam=kam.map((v,i)=>Math.abs(K[i]-v)<.0005?K[i]:v+(K[i]-v)*k)}
 c.position.set(x+Math.sin(t*.13)*.05,y+kam[0]+Math.sin(t*.21)*.015,z+Math.cos(t*.11)*.04);c.rotation.set(kam[1],a+Math.sin(t*.09)*.008,0);if(Math.abs(c.fov-kam[2])>.01){c.fov=kam[2];c.updateProjectionMatrix()}c.updateMatrixWorld();if(p==='ana'){for(const s of BD)s.pose(s.cfg,dt);const n=BD.length,b=BOS[n-1];U.sqPos(BD.map((_,i)=>ekr(yer(YER[i][0],YER[i][1]),1.93)),b&&[...ekr(yer(b[0],b[1]),1.72),...ekr(yer(b[0],b[2]),innerHeight<=480?.98:.62)])}if(asO){gdrag*=Math.exp(-dt*4);asO.ry+=gdrag*dt*8+(asD?0:dt*.35);const D=asD?DANS[asD].f(t):null;asO.g.rotation.y=asO.ry+(D?D.ry:0);asO.pose({vx:0,vz:0,crouch:0,pitch:0,lean:0,reload:-1,swing:-1,dans:D},dt)}
 if(g){gdrag*=Math.exp(-dt*4);grot+=dt*.35+gdrag*dt*8;const u=gunM.userData,s=u.k;const al=innerHeight<=480;bo.position.set((al?.17-sag():-sag())*.52*G.cam.aspect,al?.13:-.04,-1.02);bo.rotation.set(.12,Math.PI/2+grot,0);bo.scale.setScalar(s);bo.updateMatrix();gunM.matrixAutoUpdate=false;gunM.matrix.copy(bo.matrix);if(u.up)gunM.matrix.multiply(new T.Matrix4().makeRotationX(-Math.PI/2));gunM.matrix.multiply(new T.Matrix4().makeTranslation(-u.c.x,-u.c.y,-u.c.z))}return g}
/* ---------- döngü ---------- */
let nxT=0,lt=performance.now(),fN=0,fT=0,fps=60,slow=0,good=0,wait=8,hudD=0,hudN=0;
/* çözünürlük, hedef kareyi tutturacak kadar iner; yer açılınca geri çıkar. Çıkınca tutmazsa bir sonraki denemeyi uzatır */
let calm=0;function adapt(){if(performance.now()<calm){slow=good=0;return}const tg=C.cap||60;if(fps<tg*.86){good=0;if(++slow>1&&G.scale>MINS){if(G.up){wait=Math.min(120,wait*2);G.up=0}G.scale=Math.max(MINS,G.scale*(fps<tg*.6?.78:.88));slow=0;size()}}else{slow=0;if(fps>tg*.95&&G.scale<1&&++good>wait){good=0;G.up=1;G.scale=Math.min(1,G.scale+.08);size()}}}
const MINS=TOUCH?.5:.55;
function sim(dt){const n=dt>.034?2:1;for(let i=0;i<n;i++){const h=dt/n;if(S.me){control(h);if(!auth())if(S.me.alive)M.tick(S.me,h)}M.step(h)}netStep(dt)}
function frame(t){requestAnimationFrame(frame);if(C.cap){const q=1000/C.cap;if(t<nxT-1.5)return;nxT=Math.max(nxT+q,t-q)}let dt=Math.min(.05,Math.max(.001,(t-lt)/1000));const raw=(t-lt)/1000;lt=t;fN++;fT+=raw;if(fT>.5){fps=Math.round(fN/fT);fN=fT=0;if(C.auto&&mode==='play'&&ready&&!document.hidden)adapt()}
 pad(dt);musStep(dt,mode==='menu');if(mode==='menu'){if(sahne(U.menuPage())||tekK>0&&tekK--){const g=backStep(dt);render(dt,!!g)}}else if(playing())play_(dt);else if(mode==='izle'){izleAdim(dt);if(izleOn())render(dt,false)}}
function play_(dt){const stop=U.paused()&&!NET.playing;if(!stop){sim(dt);playT+=dt;C.st.t+=dt;if(!ready)return}else dt=.0001;if(!stop){record(dt);kayitAdim(dt)}if(!(repCam(dt)||winCam(dt)||introCam(dt)))camera(dt);else{V.hide=null;const c=G.cam;listener(c.position.x,c.position.y,c.position.z,c.rotation.y)}showStep(dt);hisGor(dt);dynShow(dt);bigView();brShow(dt);mapStep(dt);M.HK().adim?.(dt);if(introOn()&&U.buyOpen())stopIntro();const rp=repOn()||introOn();U.sinema(rp);const v=viewStep(dt)&&!rp,e=S.me,w=M.wp(e),sc=scoped()&&!rp;if(rp)V.view.g.visible=false;render(dt,v);
 hudD+=dt;if(G.q<1&&hudN++%2)return;const hd=hudD;hudD=0;U.hudStep(hd,{rep:rp,win:winners(),spec:!e.alive&&spec?.alive?spec:null,scope:sc,mil:sc&&!w.scope,dot:!!gunGeo(M.mk(e,cur(e))).dot,sp:w?.mag?M.spread(e,w):.004,smoke:M.HK().froz?.(e)?1:smk,fps,by:killer&&killer!==e?killer:null,lock:canLock()&&!locked&&!U.paused()&&!U.buyOpen()&&!U.endOpen()&&!U.isTyping()});
 if(endT>0&&NET.st!=='bos'){endT-=hd;if(endT<=0&&NET.host){endOnline();menu('online')}}}
/* pencere arka plandayken oda sahibi oyunu sürdürür */
try{const wk=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'],{type:'text/javascript'})));let l=performance.now();wk.onmessage=()=>{const t=performance.now(),d=(t-l)/1000;l=t;if(document.hidden&&playing()&&NET.playing){sim(Math.min(.1,d));lt=t}}}catch{}
/* ---------- açılış ---------- */
X.oynuyor=playing;async function boot(){try{await dilAc();let q=C.q;if(q<0){const g=document.createElement('canvas').getContext('webgl2'),x=g?.getExtension('WEBGL_debug_renderer_info'),n=x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'';g?.getExtension('WEBGL_lose_context')?.loseContext();if(!g)throw new Error('WebGL2 yok');q=TOUCH?(/Adreno \(TM\) [78]\d\d|Immortalis|Xclipse 9/.test(n)?1:0):/RTX|RX [5-9]\d{3}|Arc|Apple M/.test(n)?3:/Intel|UHD|Iris|SwiftShader|Basic Render/i.test(n)?1:2;C.q=q;save()}
 initGfx(cv,q,C.gx);G.cam.fov=C.fov;setVol(C.vol);loading('Modeller yükleniyor',.25);await loadModels();yukle();MT.fixEq();initShow();V.bombL.visible=q>0;const m=TEST?.split(',')[0];loading('Harita kuruluyor',.55);await new Promise(nextF);loadWorld(SH.m);$('#lb').style.width='100%';menu('ana');shadowOnce();requestAnimationFrame(frame);if(!TEST)setTimeout(checkUpdate,1500);setTimeout(()=>SO.socOn(),2500);window.__ok=true;if(TEST)window.B={MT,SO,VO,M,S,U,V,G,I,C,X,NET,A,down,T,get mode(){return mode},get fps(){return fps},get ready(){return ready},look,press,release,W}}
 catch(e){console.error(e);$('#lt').textContent=/WebGL/.test(e.message)?'Bu cihazda WebGL 2 açılamadı. Ekran kartı sürücüsünü ya da Android System WebView uygulamasını güncelle.':'Oyun açılamadı: '+e.message}}
addEventListener('pointerdown',()=>initAudio(),{capture:true});boot();
/* battle royale üçüncü şahısla başlar, tuşla değişir */
function ucuncu(){return S.mode==='br'?C.tpsb!==false:C.tps}
