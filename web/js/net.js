// Online: odayı kuran kişinin cihazı sunucudur. Oyuncular 6 haneli kodla bulunur (PeerJS'in açık eşleşme sunucusu),
// sonra WebRTC ile doğrudan kurucuya bağlanır. Ağlar buna izin vermezse aynı veri aktarma sunucusundan geçer (relay/worker.js).
import {S,mkEnt,strip,inv,remoteFire,throwNade,toss,useItem,buy,reload,sel,cur,W,ND,BOTN,MODES,n2,stat,angd} from './game.js';
import {blocked,K,N as GN,MAP} from './world.js';
const VER=1,PRE='barutr1-',AL='ABCDEFGHJKMNPQRSTUVWXYZ23456789',rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(v=>AL[v%AL.length]).join('');
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],RELAY='wss://barut-hatti-aktarma.novawebtr.workers.dev/oda/',FB=6000;
export const NET={st:'bos',host:false,code:'',msg:'',P:[],seq:0,id:0,lobby:null,playing:false,ping:0,chat:[],ui:()=>{},onStart:()=>{},onEnd:()=>{},onChat:()=>{},me:()=>({n:'Oyuncu',mel:'bicak',skin:'fabrika'})};
let ws=null,rw=null,rhb=0,rok=false,pok=false,rkey='',fbT=0,rjoin=false,none=false,hb=0,to=0,tr=0,pi=0,off=null,buf=[],sT=0,iT=0;
const say=m=>{NET.msg=m;NET.ui()},now=()=>performance.now()/1000,clean=(s,n=14)=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
const NOWS='Eşleşme sunucusuna ulaşılamadı. İnternet bağlantını kontrol edip yeniden dene.';
/* ---------- eşleşme ---------- */
function signal(id,open,on,bad){let ok=false,end=false;const my=tr,b=()=>{if(end||my!==tr)return;end=true;clearInterval(hb);try{s.close()}catch{}ws=null;bad(ok)};let s;
 try{s=ws=new WebSocket(`wss://0.peerjs.com/peerjs?key=peerjs&id=${id}&token=${rnd(12)}&version=1.5.4`)}catch{ws=null;return setTimeout(()=>bad(false))}
 s.onclose=s.onerror=b;clearTimeout(to);to=setTimeout(()=>{if(!ok)b()},12000);clearInterval(hb);hb=setInterval(()=>{if(s.readyState===1)s.send('{"type":"HEARTBEAT"}')},5000);
 s.onmessage=e=>{if(my!==tr)return;let j;try{j=JSON.parse(e.data)}catch{return}if(j.type==='OPEN'){ok=true;clearTimeout(to);open()}else if(j.type==='ID-TAKEN'||j.type==='ERROR')b();else on(j)}}
const iceDone=pc=>pc.iceGatheringState==='complete'?Promise.resolve():new Promise(r=>{setTimeout(r,1500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete')r()})});
function peer(src){const p={id:NET.host?++NET.seq:0,src,n:'Oyuncu',ok:false,hi:false,ent:null,ping:0,last:now(),ev:null,st:null},pc=p.pc=new RTCPeerConnection({iceServers:ICE});pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')lost(p)};pc.ondatachannel=e=>chan(p,e.channel);NET.P.push(p);return p}
function chan(p,c){if(c.label==='olay'){p.ev=c;c.onopen=()=>{if(NET.P.includes(p))opened(p)};c.onclose=()=>lost(p)}else p.st=c;c.onmessage=e=>recv(p,e.data)}
function recv(p,d){if(!NET.P.includes(p)||typeof d!=='string'||d.length>60000)return;let j;try{j=JSON.parse(d)}catch{return}if(!j||typeof j!=='object')return;p.last=now();try{NET.host?fromGuest(p,j):fromHost(p,j)}catch(x){console.error('ağ iletisi',j.t,x)}}
/* ---------- aktarma sunucusu ---------- */
function rclose(){clearInterval(rhb);rok=false;const s=rw;rw=null;if(s){s.onopen=s.onclose=s.onerror=s.onmessage=null;try{s.close()}catch{}}}
function ropen(q,on,bad){rclose();const my=tr;let s,end=false;const b=c=>{if(end||my!==tr||rw!==s)return;end=true;rclose();bad(c)};try{s=rw=new WebSocket(RELAY+NET.code+q)}catch{return setTimeout(()=>{if(my===tr)bad(0)})}
 s.onclose=e=>b(e.code);s.onerror=()=>{};setTimeout(()=>{if(rw===s&&!rok)b(0)},10000);rhb=setInterval(()=>{if(s.readyState===1)s.send('ping')},20000);s.onmessage=e=>{if(my!==tr||rw!==s||e.data==='pong')return;on(e.data)}}
/* aktarma üzerinden gelen oyuncu, doğrudan bağlananla aynı arayüzü kullanır */
function rpeer(rid){const c={get readyState(){return rw?.readyState===1?'open':'closed'},get bufferedAmount(){return rw?rw.bufferedAmount*2:0},send:d=>rw?.send(rid?rid+'|'+d:d)},p={id:NET.host?++NET.seq:0,src:'r'+rid,rid,n:'Oyuncu',ok:false,hi:false,ent:null,ping:0,last:now(),ev:c,st:c,pc:{close(){if(rid){if(rw?.readyState===1)rw.send('x'+rid)}else rclose()}}};NET.P.push(p);return p}
function relayHost(){ropen('?kurucu='+rkey,d=>{if(d==='ok'){rok=true;hostUp();return}if(d[0]==='+'){opened(rpeer(d.slice(1)));return}const i=d[0]==='-'?0:d.indexOf('|'),p=NET.P.find(p=>p.rid===(i?d.slice(0,i):d.slice(1)));if(!p)return;if(i)recv(p,d.slice(i+1));else lost(p)},
 ()=>{for(const p of NET.P.filter(p=>p.rid))lost(p);hostDown();const my=tr;setTimeout(()=>{if(my===tr&&NET.host)relayHost()},5000)})}
function hostUp(){if(NET.st==='aciliyor')NET.st='oda';say('')}
function hostDown(){if(rok||pok)return;if(NET.st==='aciliyor'){if(++NET.bad>=2)close(NOWS)}else say('Eşleşme sunucusu koptu, yeniden bağlanılıyor.')}
function relayJoin(){if(rjoin||NET.st!=='katiliyor')return;rjoin=true;clearTimeout(to);clearTimeout(fbT);clearInterval(hb);if(ws){ws.onclose=ws.onerror=ws.onmessage=null;try{ws.close()}catch{}ws=null}for(const p of NET.P.splice(0))try{p.pc.close()}catch{}say('Doğrudan bağlantı olmadı, aktarma sunucusu deneniyor.');let p=null;
 ropen('',d=>{if(d==='ok'&&!p){rok=true;p=rpeer('');NET.relay=true;opened(p)}else if(p)recv(p,d)},c=>{if(p)return lost(p);close(c===4003?'Oda dolu.':c===4004?(none?'Bu kodla açık bir oda yok. Kodu kontrol et.':'Odaya ulaşılamadı. Kodu kontrol et; oda sahibi de oyunun son sürümünü kullanmalı.'):none?'Bu kodla açık bir oda yok. Kodu kontrol et.':NOWS)})}
function opened(p){p.ok=true;p.last=now();if(!NET.host){clearTimeout(to);clearTimeout(fbT);clearInterval(hb);if(ws){ws.onclose=ws.onerror=ws.onmessage=null;ws.close();ws=null}NET.st='bagli';NET.msg=''}tx(p,{t:'hi',v:VER,...NET.me()});startPing();NET.ui()}
const tx=(p,d)=>{if(p?.ev?.readyState==='open')p.ev.send(typeof d==='string'?d:JSON.stringify(d))},txU=(p,d)=>{const c=p?.st;if(c?.readyState==='open'){if(c.bufferedAmount<40000)c.send(typeof d==='string'?d:JSON.stringify(d))}};
function startPing(){clearInterval(pi);pi=setInterval(()=>{const t=now();for(const p of[...NET.P]){if(p.ok)tx(p,{t:'p',T:t});if(t-p.last>(p.ok?12:30))lost(p)}},1000)}
export function hostRoom(){leave();NET.host=true;NET.st='aciliyor';NET.id=0;NET.seq=0;NET.code=rnd(6);const m=NET.me();NET.lobby={mode:'bomb',map:'toz',diff:1,limit:50,sl:Array.from({length:10},(_,i)=>i?{b:1,n:BOTN[i-1]}:{id:0,...m})};startPing();NET.bad=0;rkey=rnd(20);say('Oda açılıyor.');relayHost();openHost()}
function openHost(){if(NET.only)return hostDown();signal(PRE+NET.code,()=>{pok=true;hostUp()},async j=>{if(j.type!=='OFFER'||!j.payload?.sdp||NET.P.length>=9||NET.P.some(p=>p.src===j.src))return;const p=peer(String(j.src)),pc=p.pc;try{await pc.setRemoteDescription({type:'offer',sdp:String(j.payload.sdp.sdp)});await pc.setLocalDescription(await pc.createAnswer());await iceDone(pc);if(ws&&NET.P.includes(p))ws.send(JSON.stringify({type:'ANSWER',dst:j.src,payload:{sdp:{type:'answer',sdp:pc.localDescription.sdp},type:'data',connectionId:j.payload.connectionId}}))}catch(x){console.error(x);lost(p)}},
 ()=>{pok=false;const my=tr;hostDown();setTimeout(()=>{if(my===tr&&NET.host)openHost()},5000)})}
export function joinRoom(code){const k=String(code).toUpperCase().replace(/[^A-Z0-9]/g,'');leave();if(k.length!==6)return say('Oda kodu altı karakterdir. Kodu kontrol et.');NET.st='katiliyor';NET.code=k;say('Odaya bağlanılıyor.');const my=tr;rjoin=none=false;if(NET.only)return relayJoin();fbT=setTimeout(()=>{if(my===tr)relayJoin()},FB);
 signal(PRE+'k-'+rnd(12),async()=>{try{const p=peer(''),pc=p.pc;chan(p,pc.createDataChannel('olay'));chan(p,pc.createDataChannel('durum',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());await iceDone(pc);if(my!==tr||!ws)return;const c='dc_'+rnd(10).toLowerCase();ws.send(JSON.stringify({type:'OFFER',dst:PRE+k,payload:{sdp:{type:'offer',sdp:pc.localDescription.sdp},type:'data',connectionId:c,metadata:null,label:c,reliable:true,serialization:'json'}}));}catch(x){console.error(x);if(my===tr)relayJoin()}},
 async j=>{if(j.type==="EXPIRE"||j.type==="LEAVE"){none=true;relayJoin()}else if(j.type==='ANSWER'&&NET.P[0]?.pc.signalingState==='have-local-offer')try{await NET.P[0].pc.setRemoteDescription({type:'answer',sdp:String(j.payload.sdp?.sdp)})}catch{relayJoin()}},
 ()=>{if(!NET.P[0]?.pc.remoteDescription)relayJoin()})}
function lost(p){if(!NET.P.includes(p))return;NET.P.splice(NET.P.indexOf(p),1);try{p.pc.close()}catch{}if(!NET.host)return p.ok?close('Oda kapandı ya da bağlantı koptu.'):relayJoin();
 const i=NET.lobby.sl.findIndex(q=>q&&q.id===p.id);if(i>=0)NET.lobby.sl[i]={b:1,n:freeName()};if(p.ent){const e=p.ent;chatAll('',`${e.name} ayrıldı`);e.bot=true;e.pid=-1;e.name=NET.lobby.sl[e.g*5+e.i]?.n||'Bot';e.plan=[];e.path=null;e.use=0;S.send({t:'kim',e:e.id,n:e.name,b:1})}lobbyTx()}
export function leave(){tr++;clearTimeout(to);clearTimeout(fbT);clearInterval(hb);clearInterval(pi);if(ws){ws.onclose=ws.onerror=ws.onmessage=null;try{ws.close()}catch{}ws=null}for(const p of NET.P.splice(0))try{p.pc.close()}catch{}rclose();pok=rjoin=none=false;Object.assign(NET,{relay:false,st:'bos',host:false,lobby:null,playing:false,msg:'',code:'',ping:0,chat:[]});off=null;buf=[]}
function close(m){const pl=NET.playing;leave();NET.msg=m;NET.ui();if(pl)NET.onEnd(m)}
/* ---------- lobi ---------- */
export function lobbyTx(){if(NET.host){const s=JSON.stringify({t:'lb',l:NET.lobby,pl:NET.playing});for(const p of NET.P)if(p.hi)tx(p,s)}NET.ui()}
export function setLobby(o){if(!NET.host)return;Object.assign(NET.lobby,o);if(o.mode)NET.lobby.limit=MODES[o.mode].def||0;lobbyTx()}
export function toSlot(i){if(!NET.host)return tx(NET.P[0],{t:'yer',i});moveTo(0,i)}
function moveTo(pid,i){const L=NET.lobby.sl,a=L.findIndex(q=>q&&q.id===pid);if(!(i>=0&&i<10)||a<0||L[i]&&!L[i].b)return;const me=L[a];L[a]=L[i];L[i]=me;lobbyTx()}
export function kickSlot(i){if(!NET.host)return;const q=NET.lobby.sl[i];if(!q)NET.lobby.sl[i]={b:1,n:freeName()};else if(q.b)NET.lobby.sl[i]=null;else if(q.id){const p=NET.P.find(p=>p.id===q.id);if(p){tx(p,{t:'at'});setTimeout(()=>lost(p),150)}return}lobbyTx()}
export function updateMe(){const m=NET.me();if(NET.host){const q=NET.lobby?.sl.find(q=>q&&q.id===0);if(q)Object.assign(q,m);lobbyTx()}else if(NET.st==='bagli')tx(NET.P[0],{t:'hi',v:VER,...m})}
export function startWhy(){const L=NET.lobby.sl;if(NET.lobby.mode!=='ffa'&&(!L.slice(0,5).some(Boolean)||!L.slice(5).some(Boolean)))return'İki takımda da en az bir oyuncu ya da bot olmalı.';if(L.filter(Boolean).length<2)return'En az iki oyuncu gerekli.';return''}
const freeName=()=>BOTN.find(n=>!NET.lobby.sl.some(q=>q?.n===n)&&!(NET.playing&&S.ents.some(e=>e.name===n)))||'Bot';
const roster=()=>NET.lobby.sl.map((q,i)=>q&&{g:i<5?0:1,i:i%5,n:q.n,b:q.b?1:0,pid:q.b?-1:q.id,mel:q.mel,skin:q.skin}).filter(Boolean);
export function startOnline(){if(!NET.host||startWhy())return;const L=NET.lobby;NET.playing=true;const c={mode:L.mode,map:L.map,diff:L.diff,limit:L.limit,R:roster()};for(const p of NET.P)if(p.hi){p.ent=null;tx(p,{t:'go',c,id:p.id})}NET.onStart(c,0);for(const p of NET.P)p.ent=S.ents.find(e=>e.pid===p.id)||null;lobbyTx()}
export function endOnline(){if(NET.host&&NET.playing){NET.playing=false;for(const p of NET.P){tx(p,{t:'bitti'});p.ent=null}lobbyTx()}}
/* maç sürerken gelen oyuncu bir botun yerine geçer */
function lateJoin(p){const e=S.ents.find(e=>e.bot&&!e.dum);if(!e)return;const i=e.g*5+e.i,L=NET.lobby.sl,a=L.findIndex(q=>q&&q.id===p.id);if(a>=0&&a!==i){L[a]=L[i]?.b?L[i]:null;L[i]={id:p.id,n:p.n,mel:p.mel,skin:p.skin}}
 e.bot=false;e.pid=p.id;e.name=p.n;e.mel=p.mel;e.skin=p.skin;e.w[3]=p.mel;p.ent=e;S.send({t:'kim',e:e.id,n:e.name,b:0});chatAll('',`${p.n} oyuna katıldı`);
 const c={mode:S.mode,map:NET.lobby.map,diff:S.diff,limit:S.limit,side:S.side,R:S.ents.map(q=>({g:q.g,i:q.i,n:q.name,b:q.bot?1:0,pid:q.pid,mel:q.mel,skin:q.skin}))};tx(p,{t:'go',c,id:p.id,s:{T:S.time,ph:S.phase,tm:S.tm,sc:S.score,rn:S.round,it:S.items,b:S.bomb,p:S.plant,sm:S.smokes.map(s=>({...s})),e:S.ents.map(q=>[n2(q.x),n2(q.y),n2(q.z),n2(q.yaw),q.alive?1:0,q.lif,q.k,q.d])}});inv(e);stat()}
/* ---------- gönderim ---------- */
S.send=(d,ent,skip)=>{if(S.role===2)return tx(NET.P[0],d);if(ent){const p=NET.P.find(p=>p.ent===ent);if(p)tx(p,d);return}const s=JSON.stringify(d);for(const p of NET.P)if(p.ent&&p.ent!==skip)tx(p,s)};
export function chatAll(n,m,g=-1){const d={t:'c',n,m,g};if(NET.host)for(const p of NET.P)if(p.hi)tx(p,d);NET.chat.push(d);if(NET.chat.length>40)NET.chat.shift();NET.onChat(d);NET.ui()}
export function sendChat(m){m=clean(m,90);if(!m)return;if(NET.host)chatAll(NET.me().n,m,S.me?.g??-1);else tx(NET.P[0],{t:'c',m})}
const flags=e=>(e.alive?1:0)|(e.air?2:0)|(e.rl>0?4:0)|(e.pl>0?8:0)|(e.def>0?16:0)|(e.prot>0?32:0)|(e.helm?64:0);
export const KEYS=[...Object.keys(W),...Object.keys(ND),'bomb'];
export function netStep(dt){if(NET.host&&NET.playing){sT-=dt;if(sT<=0){sT=Math.max(sT+.05,0);const s=JSON.stringify({t:'s',T:Math.round(S.time*1e3)/1e3,ph:S.phase,tm:n2(S.tm),e:S.ents.map(e=>[n2(e.x),n2(e.y),n2(e.z),n2(e.yaw),n2(e.pitch),Math.ceil(e.hp),flags(e),KEYS.indexOf(cur(e)),n2(e.crouch),n2(e.ln),n2(e.vx),n2(e.vz),n2(Math.max(e.pl||0,e.def||0))])});const L=NET.P.filter(p=>p.ent),rl=L.filter(p=>p.rid);for(const p of L)if(!p.rid)txU(p,s);if(rl.length&&rw?.readyState===1&&rw.bufferedAmount<16000)rw.send(rl.map(p=>p.rid).join(',')+'|'+s)}}
 else if(S.role===2){iT-=dt;const e=S.me;if(iT<=0&&e){iT=Math.max(iT+(NET.relay?.05:.033),0);txU(NET.P[0],{t:'i',l:e.lif,p:[n2(e.x),n2(e.y),n2(e.z)],a:[Math.round(e.yaw*1e3)/1e3,Math.round(e.pitch*1e3)/1e3],c:n2(e.crouch),n:n2(e.ln),g:e.air?1:0,s:e.slot,v:[n2(e.vx),n2(e.vz)],u:e.use?1:0})}interp()}}
/* misafir: diğer oyuncular 100 ms geriden, iki durum arasında yumuşatılarak gösterilir */
function interp(){if(off===null||!buf.length)return;const v=S.view=now()+off-.1;S.time=now()+off;let i=buf.length-1;while(i>0&&buf[i].T>v)i--;const a=buf[i],b=buf[i+1]||a,u=b===a?0:Math.min(1,(v-a.T)/(b.T-a.T));
 S.ents.forEach((e,k)=>{const p=a.e[k],q=b.e[k];if(!p||!q)return;e.prot=q[6]&32?1:0;if(e===S.me){e.pl=q[6]&8?q[12]:0;e.def=q[6]&16?q[12]:0;return}if(!e.alive)return;const j=Math.hypot(q[0]-p[0],q[2]-p[2])>4;const w=j?1:u;e.x=p[0]+(q[0]-p[0])*w;e.y=p[1]+(q[1]-p[1])*w;e.z=p[2]+(q[2]-p[2])*w;e.yaw=p[3]+angd(q[3],p[3])*w;e.pitch=p[4]+(q[4]-p[4])*w;e.crouch=q[8];e.ln=q[9];e.vx=q[10];e.vz=q[11];e.spd=Math.hypot(e.vx,e.vz);e.air=!!(q[6]&2);e.pl=q[6]&8?q[12]:0;e.def=q[6]&16?q[12]:0;const K_=KEYS[q[7]];if(K_)e.held=K_});while(buf.length>2&&buf[1].T<v)buf.shift()}
/* ---------- alım: kurucu ---------- */
const fin=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isFinite(v)&&Math.abs(v)<1e4);
function fromGuest(p,m){const e=p.ent;switch(m.t){
 case'hi':{if(m.v!==VER){tx(p,{t:'surum'});return setTimeout(()=>lost(p),300)}p.n=clean(m.n)||'Oyuncu';p.mel=W[m.mel]?.melee?m.mel:'bicak';p.skin=clean(m.skin,12)||'fabrika';const L=NET.lobby.sl;let i=L.findIndex(q=>q&&q.id===p.id);if(i<0){const c=g=>L.slice(g*5,g*5+5).filter(q=>q&&!q.b).length,g=c(1)<c(0)?1:0;for(const r of[g,1-g]){for(let k=r*5;k<r*5+5&&i<0;k++)if(!L[k]||L[k].b)i=k;if(i>=0)break}}if(i<0){tx(p,{t:'dolu'});return setTimeout(()=>lost(p),300)}L[i]={id:p.id,n:p.n,mel:p.mel,skin:p.skin};if(!p.hi){p.hi=true;chatAll('',`${p.n} odaya girdi`)}lobbyTx();if(NET.playing&&!e)lateJoin(p);break}
 case'p':tx(p,{t:'q',T:m.T});break;case'q':p.ping=Math.round((now()-m.T)*1000);if(e)e.ping=p.ping;break;
 case'yer':if(!NET.playing)moveTo(p.id,m.i|0);break;
 case'c':{const s=clean(m.m,90);if(s&&!(p.ct>now())){p.ct=now()+.4;chatAll(p.n,s,e?e.g:-1)}break}
 case'i':{if(!e||!e.alive||m.l!==e.lif||!fin(m.p,3)||!fin(m.a,2)||!fin(m.v,2))break;const t=now(),d=Math.hypot(m.p[0]-e.x,m.p[2]-e.z),mx=8.5*Math.min(1,t-(e.nt||t))+1.1;if(d>mx||blocked(m.p[0],m.p[2],m.p[1]+.2)||m.p[1]>9||S.phase==='freeze'&&d>.9){if(!(e.ct>t)){e.ct=t+.3;tx(p,{t:'pos',p:[e.x,e.y,e.z]})}break}e.nt=t;[e.x,e.y,e.z]=m.p;e.yaw=m.a[0];e.pitch=Math.max(-1.55,Math.min(1.55,m.a[1]));e.crouch=Math.max(0,Math.min(1,+m.c||0));e.ln=Math.max(-1,Math.min(1,+m.n||0));e.air=!!m.g;e.vx=m.v[0];e.vz=m.v[1];e.spd=Math.hypot(e.vx,e.vz);e.use=m.u?1:0;const s=m.s|0;if(s!==e.slot&&(s===4?e.nd.length:s===5?S.bomb?.by===e.id:e.w[s])){e.slot=s;e.rl=0;e.rs=''}break}
 case'f':if(e)remoteFire(e,m);break;
 case'rl':if(e&&e.alive){const s=m.s|0;if(e.w[s]){e.slot=s;reload(e)}}break;
 case'n':if(e&&e.alive&&e.nd.length&&Number.isFinite(m.y)&&Number.isFinite(m.p)&&S.phase==='live'){e.slot=4;const i=e.nd.indexOf(m.k);if(i>0)e.nd.unshift(e.nd.splice(i,1)[0]);throwNade(e,m.y,m.p)}break;
 case'buy':if(e)buy(e,String(m.k));break;case'toss':if(e&&e.alive){e.slot=m.s|0;toss(e)}break;case'use':if(e)useItem(e);break}}
/* ---------- alım: misafir ---------- */
function fromHost(p,m){switch(m.t){
 case'hi':if(m.v!==VER)close('Oyun sürümleri farklı. İkiniz de son sürümü indirin.');break;
 case'surum':close('Oyun sürümleri farklı. İkiniz de son sürümü indirin.');break;case'dolu':close('Oda dolu.');break;case'at':close('Oda sahibi seni odadan çıkardı.');break;
 case'p':tx(p,{t:'q',T:m.T});tx(p,{t:'p',T:now()});break;case'q':NET.ping=Math.round((now()-m.T)*1000);break;
 case'lb':NET.lobby=m.l;NET.ui();break;case'c':NET.chat.push(m);if(NET.chat.length>40)NET.chat.shift();NET.onChat(m);NET.ui();break;
 case'go':NET.id=m.id;NET.playing=true;buf=[];off=null;NET.onStart(m.c,m.id,m.s);NET.ui();break;case'bitti':NET.playing=false;NET.onEnd('');NET.ui();break;
 case's':{if(!NET.playing)break;const o=m.T-now();off=off===null?o:o>off?off+(o-off)*.3:off+(o-off)*.01;if(buf.length&&m.T<=buf[buf.length-1].T)break;buf.push(m);if(buf.length>40)buf.shift();S.tm=m.tm;if(S.phase!=='done')S.phase=m.ph;m.e.forEach((q,i)=>{const e=S.ents[i];if(e)e.hp=q[5]});break}
 default:apply(m)}}
function apply(d){const E=S.ents,e=E[d.e];switch(d.t){
 case'spawn':if(!e)return;Object.assign(e,{alive:true,hp:100,x:d.p[0],y:d.p[1],z:d.p[2],yaw:d.y,lif:d.l,team:d.tm,vx:0,vz:0,vy:0,pitch:0,crouch:0,ln:0,lnT:0,air:false,rl:0,heat:0,px:0,py:0,blind:0,use:0,prot:d.pr,cd:0});buf=buf.slice(-1);break;
 case'inv':{const q=S.me;if(!q)return;const o=cur(q);q.w=d.w;q.am=d.am;q.nd=d.nd;q.arm=d.arm;q.helm=d.helm;q.money=d.money;q.lv=d.lv;if(cur(q)!==o||!(q.slot===4?q.nd.length:q.slot===5?S.bomb?.by===q.id:q.w[q.slot])){q.slot=d.s;q.rl=0;q.cd=Math.max(q.cd,.3)}S.fx({t:'slot'});return}
 case'pos':if(S.me)[S.me.x,S.me.y,S.me.z]=d.p;return;
 case'st':S.score=d.sc;S.round=d.rn;d.e.forEach((q,i)=>{const e=E[i];if(e)[e.k,e.d,e.a,e.money,e.mvp,e.lv,e.ping]=q});return;
 case'kim':if(e){e.name=d.n;e.bot=!!d.b}return;
 case'hurt':{const v=E[d.v];if(v){v.hp=d.hp;v.arm=d.a;v.stp=.25;const b=E[d.b];if(b)b.dmg+=d.d}break}
 case'kill':{const v=E[d.v];if(v){v.alive=false;v.hp=0;v.use=0;v.diedAt=S.time;const b=E[d.b];if(b&&b===S.me){b.kw[d.k]=(b.kw[d.k]||0)+1;if(d.h)b.hsk++}}break}
 case'round':S.phase=d.ph;S.tm=d.tm;S.round=d.n;S.live=0;if(d.sd)S.side=d.sd;S.over=false;break;case'live':S.phase='live';S.tm=d.tm;S.live=0;break;
 case'clear':S.items=[];S.nades=[];S.smokes=[];S.plant=null;S.bomb=null;break;case'item':S.items.push(d.i);break;case'noitem':S.items=S.items.filter(i=>i.id!==d.i);break;
 case'bomb':S.bomb=d.b;break;case'plant':S.plant=d.p;S.bomb=null;S.tm=40;if(S.me?.slot===5)S.me.slot=S.me.w[1]?1:2;break;case'defused':break;
 case'nade':S.nades.push(d.n);break;case'pop':{S.nades=S.nades.filter(n=>n.id!==d.i);if(d.k==='smoke')S.smokes.push({x:d.p[0],y:d.p[1],z:d.p[2],t:0});break}
 case'blind':if(e)e.blind=d.b;break;case'win':S.phase='over';S.score=d.sc;S.over=!!d.o;break;case'end':S.phase='done';break;case'lvl':if(e)e.lv=d.l;break;case'rl':if(e&&e!==S.me){e.rl=e.rlT=d.d}break}
 S.fx(d)}
/* maça ortasından girince durum */
export function applyFull(s){if(!s)return;Object.assign(S,{time:s.T,phase:s.ph,tm:s.tm,score:s.sc,round:s.rn,items:s.it,bomb:s.b,plant:s.p,smokes:s.sm});s.e.forEach((q,i)=>{const e=S.ents[i];if(!e)return;[e.x,e.y,e.z,e.yaw]=q;e.alive=!!q[4];e.lif=q[5];e.k=q[6];e.d=q[7]})}
