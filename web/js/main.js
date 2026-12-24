// Açılış, girdi, oyuncu kontrolü, kamera ve ana döngü.
import {G,T,initGfx,setQuality,setMatDispose,render,size,gunMat,gunReset,shadowOnce} from './gfx.js';
import {loadWorld,layout,MAP,MID,N,S as CS,cast,blocked,hW} from './world.js';
import {loadModels,Soldier} from './human.js';
import {gunGeo,gunWhole} from './guns.js';
import * as M from './game.js';
import {S,W,ND,cur,eye,sel,dirOf,angd,foe} from './game.js';
import {NET,netStep,applyFull,endOnline,leave,sendChat} from './net.js';
import {initAudio,play,listener,setVol,jingle,ring,A} from './audio.js';
import {C,save,level,APP,TOUCH,TEST} from './store.js';
import {V,initShow,makeSoldiers,clearShow,showStep,showEvent,held} from './show.js';
import * as U from './ui.js';
const {X}=U,$=s=>document.querySelector(s),R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,cv=$('#c');
let mode='boot',ready=false,gen=0,lastCfg=null,spec=null,deadT=0,killer=null,endT=0,xpT='',playT=0;
const auth=()=>S.role!==2;
/* ---------- girdi ---------- */
const down={},P={yaw:0,pitch:0},I={fire:false,ads:false,mx:0,my:0,jx:0,jy:0,edge:{},throwT:0,cro:false,zoom:0,dy:0,dp:0};let locked=false,wantLock=false;
const playing=()=>mode==='play'&&ready,free=()=>playing()&&!U.paused()&&!U.buyOpen()&&!U.endOpen()&&!U.isTyping();
const canLock=()=>!TOUCH&&!TEST&&cv.requestPointerLock;
function lock(){if(!canLock()||locked)return;wantLock=true;try{const p=cv.requestPointerLock({unadjustedMovement:true});p?.catch?.(()=>{try{cv.requestPointerLock()?.catch?.(()=>{})}catch{}})}catch{try{cv.requestPointerLock()}catch{}}}
function unlock(){wantLock=false;if(document.pointerLockElement)document.exitPointerLock()}
document.addEventListener('pointerlockchange',()=>{locked=!!document.pointerLockElement;if(!locked&&wantLock&&free())pause();if(!locked)relAll()});
const relAll=()=>{for(const k in down)down[k]=false;I.fire=I.ads=false};
addEventListener('blur',()=>{relAll();if(free()&&!NET.playing&&!TEST)pause()});
const act=code=>{for(const k in C.binds)if(C.binds[k]===code)return k;return''};
addEventListener('keydown',e=>{if(U.takeKey(e.code)){e.preventDefault();return}
 if(U.isTyping()){if(e.code==='Escape'){document.activeElement.blur();if(mode==='play'){U.chatIn(false);lock()}}return}
 if(mode!=='play'){if(e.code==='Escape'&&mode==='menu'&&U.menuPage()!=='ana')U.act('git','ana');return}
 if(e.code==='F11')return;e.preventDefault();if(e.repeat)return;
 if(e.code==='Escape'){if(U.buyOpen())X.closeBuy();else if(U.ordOpen())U.orders(false);else if(U.paused())X.resume();else pause();return}
 press(act(e.code),e.code)});
addEventListener('keyup',e=>{const k=act(e.code);if(k)release(k)});
function press(k,code){if(!k||!playing())return;if(U.ordOpen()&&/^s[1-5]$/.test(k)){X.order(['A','B','takip','tut','serbest'][k[1]-1]);return}
 if(k==='score'){U.board(true);down.score=true;return}if(k==='buy'){if(U.buyOpen())X.closeBuy();else openBuy();return}if(!free())return;down[k]=true;I.edge[k]=true;
 if(k==='ord'){U.orders(!U.ordOpen());return}if(k==='chat'&&NET.playing){unlock();relAll();U.chatIn(true);return}
 const e=S.me;if(!e.alive)return;if(/^s[1-5]$/.test(k))sel(e,+k[1]);if(k==='last'&&e.last)sel(e,e.last===5&&S.bomb?.by!==e.id?(e.w[1]?1:2):e.last);if(k==='reload')rel(e);if(k==='drop')M.toss(e);if(k==='insp')V.view.ins=0;if(k==='crouch'&&C.croT)I.cro=!I.cro;if(k==='use'&&!objNear(e))M.useItem(e)}
function release(k){down[k]=false;if(k==='score')U.board(false)}
const objNear=e=>S.bomb?.by===e.id&&S.phase==='live'&&inSite(e)||S.plant&&e.team==='CT'&&Math.hypot(S.plant.x-e.x,S.plant.z-e.z)<1.7,inSite=e=>['A','B'].some(s=>{const b=MAP.site[s];return e.x>=b[0]*CS&&e.x<(b[0]+b[2])*CS&&e.z>=b[1]*CS&&e.z<(b[1]+b[3])*CS});
function rel(e){if(M.reload(e)&&S.role===2)S.send({t:'rl',s:e.slot})}
const zoomable=w=>w&&(w.scope||w.zm);
function adsPress(){const e=S.me,w=W[cur(e)];if(w?.scope){I.zoom=(I.zoom+1)%3;play('ui',.2)}else if(C.adsT||I.tAds)I.ads=!I.ads;else I.ads=true}
cv.addEventListener('mousedown',md);$('#hud').addEventListener('mousedown',e=>{if(!e.target.closest('button,input,.ov,#tc'))md(e)});
function md(e){initAudio();if(TOUCH||mode!=='play')return;e.preventDefault();if(!playing()||U.paused()||U.endOpen()||U.buyOpen())return;if(!locked&&canLock()){lock();return}
 if(!S.me.alive){nextSpec();return}if(e.button===0){I.fire=true;I.edge.fire=true}else if(e.button===2)adsPress();else{const k=act('Mouse'+e.button);if(k)press(k)}}
addEventListener('mousedown',e=>{if(e.button&&U.takeKey('Mouse'+e.button))e.preventDefault()},true);
addEventListener('mouseup',e=>{if(e.button===0)I.fire=false;else if(e.button===2){if(!C.adsT&&!TOUCH)I.ads=false}else{const k=act('Mouse'+e.button);if(k)release(k)}});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(!locked||!free())return;if(Math.abs(e.movementX)>600||Math.abs(e.movementY)>600)return;look(e.movementX*.0021*C.sens,e.movementY*.0021*C.sens)});
addEventListener('wheel',e=>{if(!locked||!free()||!S.me.alive)return;const o=[1,2,3,4,5].filter(s=>s===4?S.me.nd.length:s===5?S.bomb?.by===S.me.id:S.me.w[s]),i=o.indexOf(S.me.slot);sel(S.me,o[(i+(e.deltaY>0?1:-1)+o.length)%o.length])},{passive:true});
function look(dx,dy){const e=S.me,z=G.cam.fov<C.fov-1?Math.tan(G.cam.fov*Math.PI/360)/Math.tan(C.fov*Math.PI/360)*C.adsS:1;dx*=z;dy*=z*(C.inv?-1:1);if(!e.alive){P.yaw-=dx;P.pitch=cl(P.pitch-dy,-1.5,1.5);return}e.yaw-=dx;e.pitch=cl(e.pitch-dy,-1.5,1.5);I.dy+=dx;I.dp+=dy}
/* dokunmatik */
const IC={fire:'<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',ads:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',jump:'<path d="M12 20V5M5 12l7-7 7 7"/>',crouch:'<path d="M12 4v15M5 12l7 7 7-7"/>',rl:'<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5"/>',swap:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>',nade:'<circle cx="11" cy="14" r="7"/><path d="M11 7V4h4l3 3"/>',use:'<path d="M8 11V5a1.500 1.500 0 0 1 3 0v5V4a1.500 1.500 0 0 1 3 0v6V6a1.500 1.500 0 0 1 3 0v8a6 6 0 0 1-6 6c-3 0-4-1-7-6l2-1z"/>',buy:'<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>',score:'<path d="M4 6h16M4 12h16M4 18h16"/>',pause:'<path d="M8 5v14M16 5v14"/>',ord:'<path d="M5 21V4M5 4h13l-3 4 3 4H5"/>'};
function touch(){const tc=$('#tc');tc.hidden=false;document.body.style.setProperty('--ts',C.tsz);const B=[['fire',88,78,1.42,'Ateş'],['ads',24,166,1,'Nişan'],['jump',18,92,1,'Zıpla'],['crouch',18,22,1,'Eğil'],['rl',90,16,.92,'Şarjör'],['swap',156,16,.92,'Silah değiştir'],['nade',178,82,.92,'El bombası'],['use',228,140,1.05,'Kullan']],TB=[['pause',12],['score',60],['buy',108],['ord',156]];
 tc.innerHTML=`<div class="z L"></div><div class="z R"></div><div id="stk"><i></i></div>`+B.map(([k,r,b,s,n])=>`<div class="b" data-b="${k}" role="button" aria-label="${n}" style="right:calc(${r}px*var(--ts,1) + env(safe-area-inset-right));bottom:calc(${b}px*var(--ts,1));${s!==1?`width:calc(${54*s}px*var(--ts,1));height:calc(${54*s}px*var(--ts,1))`:''}"><svg viewBox="0 0 24 24">${IC[k]}</svg></div>`).join('')+TB.map(([k,r])=>`<div class="b" data-b="${k}" role="button" style="right:calc(${r}px + env(safe-area-inset-right));top:4px;width:40px;height:40px"><svg viewBox="0 0 24 24">${IC[k]}</svg></div>`).join('');
 const stk=$('#stk'),kn=$('#stk i'),L=tc.querySelector('.L'),RZ=tc.querySelector('.R');let jid=null,ox=0,oy=0;const T_={};
 const mv=e=>{let x=(e.clientX-ox)/50,y=(e.clientY-oy)/50,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}I.jx=Math.abs(x)<.12?0:x;I.jy=Math.abs(y)<.12?0:y;kn.style.transform=`translate(${x*46}px,${y*46}px)`};
 L.addEventListener('pointerdown',e=>{initAudio();if(!playing())return;if(!S.me.alive){nextSpec();return}jid=e.pointerId;L.setPointerCapture(jid);ox=e.clientX;oy=e.clientY;stk.style.left=ox+'px';stk.style.bottom='auto';stk.style.top=oy+'px';mv(e)});L.addEventListener('pointermove',e=>{if(e.pointerId===jid)mv(e)});const jend=e=>{if(e.pointerId!==jid)return;jid=null;I.jx=I.jy=0;kn.style.transform='';stk.style.left=stk.style.bottom=stk.style.top=''};for(const n of['pointerup','pointercancel'])L.addEventListener(n,jend);
 const lk=(el,f)=>{el.addEventListener('pointerdown',e=>{initAudio();el.setPointerCapture(e.pointerId);T_[e.pointerId]=[e.clientX,e.clientY];f?.(true,el)});el.addEventListener('pointermove',e=>{const t=T_[e.pointerId];if(!t||!free())return;const k=.0052*C.ts*(I.fric?.55:1);look((e.clientX-t[0])*k,(e.clientY-t[1])*k);t[0]=e.clientX;t[1]=e.clientY});for(const n of['pointerup','pointercancel'])el.addEventListener(n,e=>{delete T_[e.pointerId];f?.(false,el)})};
 lk(RZ,d=>{if(d&&playing()&&!S.me.alive)nextSpec()});for(const b of tc.querySelectorAll('.b'))lk(b,(d,el)=>tbtn(b.dataset.b,d,el))}
function tbtn(k,d,el){if(!playing())return;el.classList.toggle('p',d);const e=S.me;if(k==='score'){if(d)U.board($('#ovs').hidden);return}if(k==='pause'){if(d)pause();return}if(!free())return;
 if(k==='fire'){I.fire=d;if(d){if(!e.alive)nextSpec();I.edge.fire=true}}else if(k==='jump'){down.jump=d;if(d)I.edge.jump=true}else if(k==='use'){down.use=d;if(d&&!objNear(e))M.useItem(e)}else if(!d||!e.alive&&k!=='buy')return;
 else if(k==='ads'){I.tAds=1;adsPress()}else if(k==='crouch')I.cro=!I.cro;else if(k==='rl')rel(e);else if(k==='swap'){const o=[1,2,3,5].filter(s=>s===5?S.bomb?.by===e.id:e.w[s]);sel(e,o[(o.indexOf(e.slot)+1)%o.length])}else if(k==='nade')sel(e,4);else if(k==='buy')openBuy();else if(k==='ord')U.orders(!U.ordOpen());if(d&&C.vib)navigator.vibrate?.(8)}
$('#hud').addEventListener('touchend',e=>{if(e.target.closest('#ovs'))U.board(false)});
/* oyun kolu */
const gp={b:[]};function pad(dt){const g=[...(navigator.getGamepads?.()||[])].find(g=>g&&g.mapping==='standard');if(!g){if(gp.on){gp.on=false;I.px=I.py=0}return}const dz=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85;const a=g.axes,b=g.buttons.map(x=>x.pressed||x.value>.4),was=gp.b,ed=i=>b[i]&&!was[i],up=i=>!b[i]&&was[i];if(b.some(Boolean)||a.some(v=>Math.abs(v)>.3))gp.on=true;gp.b=b;if(!gp.on||!playing())return;
 if(ed(9)){U.paused()?X.resume():pause();return}if(ed(8))U.board(true);if(up(8))U.board(false);if(!free())return;const e=S.me;I.px=dz(a[0]);I.py=dz(a[1]);const q=v=>Math.sign(v)*v*v;look(q(dz(a[2]))*3.6*dt*C.sens,q(dz(a[3]))*2.4*dt*C.sens);if(ed(7)){I.fire=true;I.edge.fire=true;if(!e.alive)nextSpec()}if(up(7))I.fire=false;if(ed(6)){if(W[cur(e)]?.scope)adsPress();else I.ads=true}if(up(6))I.ads=false;if(ed(0)){down.jump=true;I.edge.jump=true}if(up(0))down.jump=false;if(ed(1))I.cro=!I.cro;if(ed(2)){down.use=true;if(!objNear(e)){if(M.nearItem(e)&&S.mode==='bomb')M.useItem(e);else rel(e)}}if(up(2))down.use=false;if(!e.alive)return;if(ed(3))sel(e,e.slot===1&&e.w[2]?2:e.w[1]?1:2);if(ed(4))sel(e,4);if(ed(5))sel(e,3);if(ed(12))openBuy();if(ed(13)&&S.bomb?.by===e.id)sel(e,5)}
/* ---------- akış ---------- */
const nextF=f=>requestAnimationFrame(()=>setTimeout(f,30));
function loading(t,p=.5,m){const l=$('#load');l.hidden=false;$('#lt').textContent=t;$('#lb').style.width=p*100+'%'}
X.map=()=>MID;
X.start=()=>{const L=C.last,rg=L.mode==='range',names=[...M.BOTN].sort(()=>R()-.5),g=rg?0:L.team==='T'?0:L.team==='CT'?1:R()<.5?0:1,n=rg?1:L.n,r=[];for(const t of rg?[0]:[0,1])for(let i=0;i<n;i++){const me=t===g&&i===0;r.push(me?{g:t,i,n:C.name,b:0,pid:0,mel:C.mel,skin:C.skin}:{g:t,i,n:names[r.length%10],b:1,pid:-1})}
 if(NET.st!=='bos')leave();run({mode:L.mode,map:rg?'poligon':L.map,diff:L.diff,limit:M.MODES[L.mode].lim?L.limit:0,R:r},0)};
X.again=()=>{if(lastCfg)run(lastCfg,0)};
function run(c,pid,full){initAudio();const my=++gen;mode='load';ready=false;lastCfg=c;clearBack();clearShow();U.closeMenu();$('#hud').hidden=true;U.pause('');S.role=NET.playing?(NET.host?1:2):0;const same=MID===c.map;layout(c.map);S.phase=S.role===2?'freeze':'menu';M.start({...c,pid});if(S.me)S.me.dmw={1:C.w1,2:C.w2};loading(`${loadN(c.map)} yükleniyor`,.4);
 nextF(()=>{if(my!==gen)return;if(!same)loadWorld(c.map);loading('Askerler hazırlanıyor',.85);nextF(()=>{if(my!==gen)return;makeSoldiers(loS());shadowOnce();V.view.arms(S.me.team,V.snow);
  U.openHud();if(TOUCH)touch();I.zoom=0;I.cro=false;relAll();I.fire=false;spec=null;deadT=0;killer=null;endT=0;S.god=false;mode='play';ready=true;calm=performance.now()+4000;if(auth())M.begin();else if(full)applyFull(full);if(!auth())S.ents.forEach((e,i)=>{if(e.alive)V.sol[i].g.visible=true});G.ren.compile(G.scene,G.cam);$('#load').hidden=true;size();lock();if(!canLock()||locked)wantLock=!!canLock()})})}
const loS=()=>G.q<1||TOUCH&&G.q<2;
const loadN=k=>k==='poligon'?'Poligon':({kervan:'Kervansaray',liman:'Liman',us:'Kar Üssü',toz:'Toz 2',carsi:'Türk Çarşısı'})[k]||k;
function menu(p){gen++;mode='menu';ready=false;S.phase='menu';S.ents=[];S.me=null;V.hide=null;unlock();clearShow();$('#load').hidden=true;V.view.g.visible=false;G.vlit=1;U.openMenu(p)}
X.toMenu=()=>{const on=NET.playing;if(on){if(NET.host){endOnline();menu('online')}else{leave();menu('online')}}else menu('ana')};
NET.me=()=>({n:C.name,mel:C.mel,skin:C.skin});
NET.onStart=(c,id,full)=>run(c,id,full);NET.onEnd=m=>{if(mode==='play'||mode==='load')menu('online')};
NET.onChat=c=>{if(mode==='play')U.log(c.n,c.m)};
X.resume=()=>{U.pause('');if(mode==='play'){lock();size()}};
function pause(){if(!playing()||U.endOpen())return;U.board(false);U.openBuy(false);U.orders(false);U.pause('ana');unlock();relAll()}
function openBuy(){const e=S.me;if(!M.canBuy(e)){U.banner(!e.alive?'Ölüyken market kapalı':S.mode==='gg'?'Silah yarışında market yok':'Market yalnızca raunt başında, doğduğun bölgede açık','',1.8);return}U.openBuy(true);unlock();relAll()}
X.closeBuy=()=>{U.openBuy(false);lock()};X.buy=k=>{if(M.buy(S.me,k))play('cash',.4);setTimeout(()=>U.buyOpen()&&U.drawBuy(),S.role===2?160:0)};
X.order=o=>{U.orders(false);const m=M.order(o);U.banner(m||({A:'Botlar A bölgesine gidiyor',B:'Botlar B bölgesine gidiyor',takip:'Botlar seni takip ediyor',tut:'Botlar burayı tutuyor',serbest:'Botlar serbest'})[o],'',1.8);if(!m)play('ui',.4)};
X.quit=()=>{if(APP==='exe')window.chrome?.webview?.postMessage('quit');else if(APP==='android')window.BarutAndroid?.quit()};X.full=()=>window.chrome?.webview?.postMessage('full');
X.vis=()=>{if(mode!=='play'){G.cam.fov=C.fov;size()}};X.quality=q=>{loading('Görüntü ayarı uygulanıyor',.6);nextF(()=>{const t=setQuality(q);setMatDispose();gunReset();Soldier.reset();const b=mode==='menu';if(b)clearBack();loadWorld(MID);V.bombL.visible=q>0;if(b)back(U.menuPage(),1);else if(mode==='play'){calm=performance.now()+4000;makeSoldiers(loS());S.ents.forEach((e,i)=>{if(e.alive){V.sol[i].g.visible=true}});V.view.reset();V.view.arms(S.me.team,V.snow)}shadowOnce();G.scale=1;size();$('#load').hidden=true;U.setRedraw()})};
window.__pause=()=>{if(free()&&!NET.playing)pause();A.ac?.suspend?.()};window.__back=()=>{if(mode==='play'){if(U.buyOpen())X.closeBuy();else if(U.endOpen())X.toMenu();else if(U.paused()==='ayar')U.pause('ana');else if(U.paused())X.resume();else pause();return true}if(mode==='menu'&&U.menuPage()!=='ana'){U.act('git','ana');return true}return mode!=='menu'};
addEventListener('visibilitychange',()=>{if(!document.hidden)A.ac?.resume?.()});
/* ---------- olaylar ---------- */
S.fx=d=>{if(!ready)return;const me=S.me;if(d.t==='shot'&&d.e===me.id&&V.hide){const w=W[d.k];if(w.mag)V.view.kick(Math.min(1.9,w.pw||1),me.ads||0);else V.view.swing(gunGeo(d.k).two)}showEvent(d);switch(d.t){
 case'hurt':{const v=S.ents[d.v],b=S.ents[d.b];if(v===me){if(b&&b!==me)U.hurtDir(Math.atan2(-(b.x-v.x),-(b.z-v.z)));else U.hurtDir(me.yaw);V.shake=Math.max(V.shake,.12);play('flesh',.6);if(C.vib&&TOUCH)navigator.vibrate?.(30)}else if(b===me&&foe(b,v)){U.hit(d.kl,d.h);play(d.h?'head':'hit',d.h?.42:.32)}break}
 case'kill':{U.feed(d);if(d.v===me.id){deadT=0;killer=S.ents[d.b];spec=null;I.zoom=0;I.ads=false;I.cro=false;U.openBuy(false);P.yaw=me.yaw;P.pitch=-.3}break}
 case'spawn':if(d.e===me.id){spec=null;killer=null;I.zoom=0;I.cro=false;V.view.arms(me.team,V.snow);V.view.k='';me.ads=0}break;
 case'blind':if(d.e===me.id){U.flash(d.b);if(d.b>.8)ring(d.b)}break;
 case'dry':play('dry',.4);break;case'shell':play('shell',.4);break;
 case'round':if(S.mode==='bomb')U.banner(d.half?'Taraflar değişti':S.round+'. raunt',me.team==='T'?'Bombayı A ya da B bölgesine kur':'Bölgeleri savun, bombayı kurdurma',4,'t'+me.team);else if(S.mode!=='range')U.banner(M.MODES[S.mode].n,M.MODES[S.mode].d,4);break;
 case'live':play('ui',.5);break;case'plant':U.banner('Bomba kuruldu',S.plant.s+' bölgesi, 40 saniye',3,'tT');break;
 case'lvl':if(d.e===me.id){play('cash',.4);U.banner((d.l+1)+'. silah: '+W[d.k].n,'',1.8)}break;
 case'win':{const w=won(d);jingle(w);const m=S.ents[d.m],team=S.mode==='bomb'||S.mode==='dm';if(d.o)award(w);U.banner(d.o?(w===null?'Berabere':w?'Maçı kazandın':'Maçı kaybettin'):TN_(d.g)+' kazandı',d.why+(m?`. ${d.o&&!team?'Kazanan':'En iyi'}: ${m.name}${d.x?' ('+d.x+')':''}`:''),d.o?8:5,team&&d.g>=0?'t'+S.side[d.g]:'');lastWin=w;break}
 case'end':U.endScreen(lastWin===null?'Berabere':lastWin?'Kazandın':'Kaybettin',S.mode==='bomb'||S.mode==='dm'?`${S.score[S.me.g]} - ${S.score[1-S.me.g]}`:M.MODES[S.mode].n,xpT,lastWin?'':'');unlock();relAll();endT=7;break}};
let lastWin=null;const TN_=g=>M.TN[S.side[g]],won=d=>S.mode==='bomb'||S.mode==='dm'?d.g<0?null:d.g===S.me.g:d.w===S.me.id;
function award(w){const e=S.me,s=C.st,l=level(),x=40+e.k*10+e.hsk*5+e.a*4+e.mvp*15+(w?120:0);C.xp+=x;s.k+=e.k;s.d+=e.d;s.a+=e.a;s.hs+=e.hsk;s.m++;if(w)s.w++;s.mvp+=e.mvp;for(const k in e.kw)s.kw[k]=(s.kw[k]||0)+e.kw[k];save();const n=level();xpT=`+${x} puan.`+(n>l?` Seviye ${n} oldun, Cephanelikte yeni kaplamalara bak.`:` Seviye ${n}.`)}
/* ---------- izleme ---------- */
function nextSpec(){if(deadT<1.6||S.mode!=='bomb')return;const L=S.ents.filter(e=>e.alive&&e.g===S.me.g&&e!==S.me);if(!L.length){spec=null;return}spec=L[(L.indexOf(spec)+1)%L.length]}
/* ---------- oyuncu ---------- */
let snd={},thr=0;
function control(dt){const e=S.me,w=W[cur(e)],k=cur(e),ed=I.edge;I.edge={};if(!e.alive){I.fire=false;thr=0;return}const f=free();
 if(e.bot){e.ads=0;return}
 let x=0,z=0;if(f){x=(down.right?1:0)-(down.left?1:0)+I.jx+(I.px||0);z=(down.fwd?1:0)-(down.back?1:0)-I.jy-(I.py||0);const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}}
 const wantA=f&&e.rl<=0&&w?.mag&&(w.scope?I.zoom>0:I.ads),A=wantA?1:0;if(!w?.scope)I.zoom=0;e.ads=(e.ads||0)+cl(A-(e.ads||0),-dt*7,dt*(w?.scope?6:7));
 const cro=C.croT||TOUCH||gp.on?I.cro||(!C.croT&&down.crouch):down.crouch;e.crouch+=((f&&cro?1:0)-e.crouch)*Math.min(1,dt*11);
 const busy=e.pl>0||e.def>0,fr=S.phase==='freeze',sp=5.35*(w?w.spd:1.08)*(down.walk?.5:1)*(1-.55*e.crouch)*(1-.38*e.ads)*(z<-.3?.88:1);e.use=f&&(down.use||e.slot===5&&I.fire)?1:0;const c=Math.cos(e.yaw),q=Math.sin(e.yaw),go=!busy&&!fr;
 M.move(e,go?(x*c-z*q)*sp:0,go?(-x*q-z*c)*sp:0,dt,f&&go&&(ed.jump||down.jump&&TOUCH&&ed.jump));if(ed.jump&&e.crouch>.5)I.cro=false;e.lnT=f&&go?(down.lnR?1:0)-(down.lnL?1:0):0;M.lean(e,dt);
 if(!f){I.fire=false}
 if(e.slot===4){if(I.fire&&S.phase!=='freeze'&&e.cd<=0)thr=Math.min(1,thr+dt*3.2);else if(thr>0&&!I.fire){if(thr>.2){M.throwNade(e);thr=0}else thr=Math.min(1,thr+dt*3.2)}}else thr=0;
 if(w&&!busy&&(w.auto?I.fire:ed.fire||I.q>0)){if(e.cd>0&&!w.auto&&ed.fire&&e.cd<.14)I.q=.15;else{I.q=0;const z0=I.zoom;if(M.fire(e)&&w.bolt)snd.bolt=S.time}}I.q=Math.max(0,(I.q||0)-dt);
 // sesler
 const rk=e.rl>0&&w?.mag?1-e.rl/(e.rlT||w.rl):-1;if(rk>=0&&!w.pel){if(!snd.r)snd={...snd,r:1};if(rk>.13&&snd.r<2){snd.r=2;play('mout',.45)}if(rk>.6&&snd.r<3){snd.r=3;play('min',.5)}if(e.rem&&rk>.78&&snd.r<4){snd.r=4;play('bolt',.45)}}else snd.r=0;
 if(snd.bolt&&S.time-snd.bolt>.42){snd.bolt=0;play('bolt',.5)}if(snd.k!==k){snd.k=k;play('draw',.35);snd.bolt=0}
 if(S.role===2&&e.rl>0&&!I.rlS){I.rlS=1;S.send({t:'rl',s:e.slot})}else if(e.rl<=0)I.rlS=0}
/* ---------- kamera ---------- */
let bob=0,lit=1,litN=0,smk=0,vz=0;const eul=new T.Euler();
function camera(dt){const c=G.cam,e=S.me,w=W[cur(e)];let fov=C.fov,hide=null;V.shake=Math.min(V.shake,1.5);const sh=V.shake*.045,q=()=>(R()-.5)*sh;
 if(e.alive){hide=e;const L=M.leanOff(e);bob+=dt*(e.air?0:e.spd)*1.9;const b=Math.min(1,e.spd/5)*(1-.8*(e.ads||0));vz+=((e.air?0:1)-vz)*Math.min(1,dt*10);c.position.set(e.x+L[0],eye(e)-Math.abs(e.ln)*.05+Math.sin(bob*2)*.012*b*vz,e.z+L[1]);c.rotation.set(cl(e.pitch+e.px*.9+q(),-1.55,1.55),e.yaw+e.py*.9+Math.cos(bob)*.0016*b+q(),-e.ln*.09+q()*.6);const A=e.ads||0;if(w?.mag){const t=w.scope?(I.zoom===2?11:27):w.zm||C.fov*.74;fov=w.scope||w.zm?(A>.82?t:C.fov-A*8):C.fov+(t-C.fov)*A}deadT=0}
 else{deadT+=dt;let t=spec&&spec.alive?spec:null;if(!t&&deadT>2.4&&S.mode==='bomb'){nextSpec();t=spec}if(t){const y=P.yaw_=t.yaw+angd(P.yaw_??t.yaw,t.yaw)*Math.exp(-dt*7),pt=-.12,d=dirOf(y,pt),ey=eye(t)+.28,l=Math.min(2.5,Math.max(.4,cast(t.x,ey,t.z,-d[0],-d[1],-d[2],2.8).t-.25));c.position.set(t.x-d[0]*l,ey-d[1]*l,t.z-d[2]*l);c.rotation.set(pt+q(),y+q(),0)}
  else{const s=V.sol[e.id],p=s?.rag?s.rag.P[1]:null,X_=p?s.O.x+p.x:e.x,Z_=p?s.O.z+p.z:e.z,Y_=e.y+1.5,d=dirOf(P.yaw,-.42),l=Math.min(2.7,Math.max(.3,cast(X_,Y_,Z_,-d[0],-d[1],-d[2],3).t-.25));c.position.set(X_-d[0]*l,Y_-d[1]*l,Z_-d[2]*l);c.rotation.set(-.42+q(),P.yaw+q(),0)}}
 if(Math.abs(c.fov-fov)>.05){c.fov=fov;c.updateProjectionMatrix()}c.updateMatrixWorld();V.hide=hide;listener(c.position.x,c.position.y,c.position.z,c.rotation.y);
 if(--litN<0){litN=6;const d=G.sunDir;lit=cast(c.position.x,c.position.y,c.position.z,d.x,d.y,d.z,60).none?1:.12;let s=0;for(const k of S.smokes)if(k.t>.4&&k.t<15.5)s=Math.max(s,1-Math.max(0,Math.hypot(k.x-c.position.x,k.y+1.2-c.position.y,k.z-c.position.z)-1.7)/1);smk=cl(s,0,1)*.93;
  if(e.alive){I.fric=false;for(const o of S.ents)if(o.alive&&foe(o,e)&&M.sees(e,o,.9)){o.spot=S.time;const a=Math.abs(angd(Math.atan2(-(o.x-e.x),-(o.z-e.z)),e.yaw));if(a<.07)I.fric=true}}}G.vlit=lit}
function viewStep(dt){const e=S.me,v=V.view,k=cur(e),w=W[k],sc=scoped();v.g.visible=e.alive&&!sc&&!!v.i;if(!e.alive)return false;v.set(k,k==='bomb'||ND[k]?'fabrika':e.skin||'fabrika');v.g.visible=!sc;const since=S.time-e.fired,cy=w&&(w.bolt||w.pump)&&since<60/w.rpm&&since>=0&&e.rl<=0?since/(60/w.rpm):-1;
 v.step(dt,{spd:e.air?0:e.spd,ads:e.ads||0,reload:e.rl>0&&w?.mag?1-e.rl/(e.rlT||w.rl):-1,rs:w?.pel?e.rs||'in':'',shell:1-e.rl/(e.rlT||1),empty:e.rem,dx:I.dy*2.2,dy:I.dp*2.2,crouch:e.crouch,air:e.air,lean:e.ln,throwT:thr,act:e.pl>0||e.def>0,cyc:cy,dry:w?.mag&&e.am[k]?.[0]===0,sil:w?.sil});I.dy=I.dp=0;return!sc}
const scoped=()=>{const e=S.me,w=W[cur(e)];return e.alive&&zoomable(w)&&(e.ads||0)>.82};
/* ---------- menü arkası ---------- */
let BD=[],gunM=null,bv=null,grot=0,gdrag=0;
function clearBack(){for(const s of BD)s.dispose();BD=[];if(gunM)gunM.visible=false;bv=null}
function back(p,force){if(mode!=='menu')return;const arm=p==='cephane';if(gunM)gunM.visible=arm;for(const s of BD)s.g.visible=!arm;if(bv&&!force)return;let best=null;for(const c of[...MAP.hold.M,...MAP.hold.A,...MAP.hold.B]){const x=(c[0]+.5)*CS,z=(c[1]+.5)*CS;if(c[0]>=N||c[1]>=N||blocked(x,z,hW(x,z)))continue;const y=hW(x,z);if(y>1)continue;for(let i=0;i<24;i++){const a=i/24*6.283,d=dirOf(a,0),t=cast(x,y+1.5,z,...d,45).t,sun=Math.cos(a-Math.atan2(-G.sunDir.x,-G.sunDir.z)),o=[2.6,3.7,5.2].filter((r,n)=>{const X=x+d[0]*r-d[2]*.6*(n+.3)*.9,Z=z+d[2]*r+d[0]*.6*(n+.3)*.9;return!blocked(X,Z,y)&&Math.abs(hW(X,Z)-y)<.4&&cast(X,y+.4,Z,G.sunDir.x,G.sunDir.y,G.sunDir.z,60).none}).length,sc=Math.min(t,26)+o*22-sun*30;if(!best||sc>best.sc)best={sc,x,y,z,a,d}}}
 bv=best||{x:51,y:0,z:51,a:0,d:[0,0,-1]};const{x,y,z,d,a}=bv,sn=MID==='us';[['CT','m4',2.7,.62,2.5],['T','ak',3.9,1.75,3.6],['CT','awp',5.4,-.3,2.2]].forEach(([t,k,r,s,h],i)=>{const X=x+d[0]*r-d[2]*s,Z=z+d[2]*r+d[0]*s;if(blocked(X,Z,y)||Math.abs(hW(X,Z)-y)>.4)return;const o=new Soldier(t,G.q<1,sn);o.weapon(k,i===0?C.skin:'fabrika');o.g.position.set(X,hW(X,Z),Z);o.g.rotation.y=a+h;o.cfg={vx:0,vz:0,crouch:i===2?1:0,pitch:-.12,lean:0,reload:-1,swing:-1};o.g.visible=!arm;G.scene.add(o.g);BD.push(o)})}
X.backdrop=p=>back(p);
X.gun=k=>{if(!gunM){gunM=new T.Mesh();gunM.rotation.order='XYZ';G.vscene.add(gunM)}gunM.geometry=gunWhole(k);gunM.material=gunMat(C.skin,1);const g=gunM.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),up=!!W[k]?.melee,l=Math.max(s.z,s.y);gunM.userData={c,k:.5/l,up};gunM.visible=true;const m=BD[0];if(m&&!up&&!ND[k])m.weapon(k,C.skin)};
addEventListener('pointermove',e=>{if(mode==='menu'&&gunM?.visible&&e.buttons&1&&!e.target.closest?.('.arm,nav'))gdrag+=e.movementX*.01});
const bo=new T.Object3D();function backStep(dt){if(!bv)back(U.menuPage(),1);const t=G.time,c=G.cam,{x,y,z,a}=bv,g=gunM?.visible;c.position.set(x+Math.sin(t*.13)*.16,y+1.45+Math.sin(t*.21)*.03,z+Math.cos(t*.11)*.12);c.rotation.set(-.03,a+Math.sin(t*.09)*.025,0);if(Math.abs(c.fov-52)>.1){c.fov=52;c.updateProjectionMatrix()}c.updateMatrixWorld();for(const s of BD)s.pose(s.cfg,dt);
 if(g){gdrag*=Math.exp(-dt*4);grot+=dt*.35+gdrag*dt*8;const u=gunM.userData,s=u.k;bo.position.set(-.2*G.cam.aspect/1.78,.0,-1.02);bo.rotation.set(.12,Math.PI/2+grot,0);bo.scale.setScalar(s);bo.updateMatrix();gunM.matrixAutoUpdate=false;gunM.matrix.copy(bo.matrix);if(u.up)gunM.matrix.multiply(new T.Matrix4().makeRotationX(-Math.PI/2));gunM.matrix.multiply(new T.Matrix4().makeTranslation(-u.c.x,-u.c.y,-u.c.z))}return g}
/* ---------- döngü ---------- */
let nxT=0,lt=performance.now(),fN=0,fT=0,fps=60,slow=0,good=0,wait=8,hudD=0,hudN=0;
/* çözünürlük, hedef kareyi tutturacak kadar iner; yer açılınca geri çıkar. Çıkınca tutmazsa bir sonraki denemeyi uzatır */
let calm=0;function adapt(){if(performance.now()<calm){slow=good=0;return}const tg=C.cap||60;if(fps<tg*.86){good=0;if(++slow>1&&G.scale>MINS){if(G.up){wait=Math.min(120,wait*2);G.up=0}G.scale=Math.max(MINS,G.scale*(fps<tg*.6?.78:.88));slow=0;size()}}else{slow=0;if(fps>tg*.95&&G.scale<1&&++good>wait){good=0;G.up=1;G.scale=Math.min(1,G.scale+.08);size()}}}
const MINS=TOUCH?.5:.55;
function sim(dt){const n=dt>.034?2:1;for(let i=0;i<n;i++){const h=dt/n;if(S.me){control(h);if(!auth())if(S.me.alive)M.tick(S.me,h)}M.step(h)}netStep(dt)}
function frame(t){requestAnimationFrame(frame);if(C.cap){const q=1000/C.cap;if(t<nxT-1.5)return;nxT=Math.max(nxT+q,t-q)}let dt=Math.min(.05,Math.max(.001,(t-lt)/1000));const raw=(t-lt)/1000;lt=t;fN++;fT+=raw;if(fT>.5){fps=Math.round(fN/fT);fN=fT=0;if(C.auto&&mode==='play'&&ready&&!document.hidden)adapt()}
 pad(dt);if(mode==='menu'){const g=backStep(dt);render(dt,!!g)}else if(playing())play_(dt)}
function play_(dt){const stop=U.paused()&&!NET.playing;if(!stop){sim(dt);playT+=dt;C.st.t+=dt;if(!ready)return}else dt=.0001;camera(dt);showStep(dt);const v=viewStep(dt),e=S.me,w=W[cur(e)],sc=scoped();render(dt,v);
 hudD+=dt;if(G.q<1&&hudN++%2)return;const hd=hudD;hudD=0;U.hudStep(hd,{spec:!e.alive&&spec?.alive?spec:null,scope:sc,mil:sc&&!w.scope,dot:!!gunGeo(cur(e)).dot,sp:w?.mag?M.spread(e,w):.004,smoke:smk,fps,by:killer&&killer!==e?killer:null,lock:canLock()&&!locked&&!U.paused()&&!U.buyOpen()&&!U.endOpen()&&!U.isTyping()});
 if(endT>0&&NET.st!=='bos'){endT-=hd;if(endT<=0&&NET.host){endOnline();menu('online')}}}
/* pencere arka plandayken oda sahibi oyunu sürdürür */
try{const wk=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'],{type:'text/javascript'})));let l=performance.now();wk.onmessage=()=>{const t=performance.now(),d=(t-l)/1000;l=t;if(document.hidden&&playing()&&NET.playing){sim(Math.min(.1,d));lt=t}}}catch{}
/* ---------- açılış ---------- */
async function boot(){try{let q=C.q;if(q<0){const g=document.createElement('canvas').getContext('webgl2'),x=g?.getExtension('WEBGL_debug_renderer_info'),n=x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'';g?.getExtension('WEBGL_lose_context')?.loseContext();if(!g)throw new Error('WebGL2 yok');q=TOUCH?(/Adreno \(TM\) [78]\d\d|Immortalis|Xclipse 9/.test(n)?1:0):/RTX|RX [5-9]\d{3}|Arc|Apple M/.test(n)?3:/Intel|UHD|Iris|SwiftShader|Basic Render/i.test(n)?1:2;C.q=q;save()}
 initGfx(cv,q);G.cam.fov=C.fov;setVol(C.vol);loading('Modeller yükleniyor',.25);await loadModels();initShow();V.bombL.visible=q>0;const m=TEST?.split(',')[0];loading('Harita kuruluyor',.55);await new Promise(nextF);loadWorld(C.last.map in{kervan:1,liman:1,us:1,toz:1,carsi:1}?C.last.map:'toz');$('#lb').style.width='100%';menu('ana');shadowOnce();requestAnimationFrame(frame);window.__ok=true;if(TEST)window.B={M,S,U,V,G,I,C,X,NET,A,down,T,get mode(){return mode},get fps(){return fps},get ready(){return ready},look,press,release,W}}
 catch(e){console.error(e);$('#lt').textContent=/WebGL/.test(e.message)?'Bu cihazda WebGL 2 açılamadı. Ekran kartı sürücüsünü ya da Android System WebView uygulamasını güncelle.':'Oyun açılamadı: '+e.message}}
addEventListener('pointerdown',()=>initAudio(),{capture:true});boot();
