// 2.0 oyun türleri. Her tür, game.js içindeki HOOK tablosuna kendi kurallarını koyar.
// S.md: türün ortak durumu. z: bölgeler, o: taşınan nesneler, R: rol (kimlik -> ad), t: üstteki yazı. Kurucu değiştirir, misafire "md" olayıyla gider.
import {S,W,ND,HOOK,MODES,MD,ev,foe,gr,cur,eye,give,strip,inv,hurt,finish,win,put,respawn,stat,n2,wp,plan,fire,BOTW,mkEnt,ranked,sees,sel} from './game.js';
import {N,S as CS,K,H as HM,MAP,hW,cast,path,blocked} from './world.js';
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),live=g=>S.ents.filter(e=>e.alive&&(g===undefined||e.g===g)),auth=()=>S.role!==2;
let syT=0;const sync=now=>{if(!auth())return;if(!now&&S.time<syT)return;syT=S.time+.2;ev('md',{m:S.md})};
/* hücre merkezine en yakın boş yer */
export const near=(x,z)=>{let b=null,bd=1e9;const cx=Math.floor(x/CS),cz=Math.floor(z/CS);for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const X=cx+i,Z=cz+j;if(X<0||Z<0||X>=N||Z>=N||K[Z*N+X])continue;const d=i*i+j*j;if(d<bd){bd=d;b=[(X+.5)*CS,(Z+.5)*CS]}}return b||[x,z]};
const ctr=s=>{if(s==='M'){const m=MAP.hold.M,c=m[0];return near((c[0]+.5)*CS,(c[1]+.5)*CS)}const b=MAP.site[s];return near((b[0]+b[2]/2)*CS,(b[1]+b[3]/2)*CS)};
const base=t=>{const L=MAP.sp[t];let x=0,z=0;for(const c of L){x+=c[0];z+=c[1]}return near((x/L.length+.5)*CS,(z/L.length+.5)*CS)};
const zone=(n,c,o={})=>({n,x:n2(c[0]),z:n2(c[1]),y:n2(hW(c[0],c[1])),r:5.4,o:-1,p:0,g:-1,...o});
const free=()=>{for(let i=0;i<300;i++){const x=1+Math.floor(R()*(N-2)),z=1+Math.floor(R()*(N-2));if(!K[z*N+x]&&path((x+.5)*CS,(z+.5)*CS,...base('T')).length)return[(x+.5)*CS,(z+.5)*CS]}return base('T')};
const jit=(c,r=3)=>near(c[0]+(R()-.5)*r*2,c[1]+(R()-.5)*r*2),L2=q=>[q.x,q.z];
const kit=(e,a,b,nd=[])=>{strip(e);e.w={3:e.w[3]};e.am={};if(b)give(e,b);if(a)give(e,a);e.slot=a?W[a].slot:b?2:3;e.nd=nd;e.arm=100;e.helm=true};
Object.assign(MODES,{
 duel:{team:1,rounds:1,elim:1,ts:1,win:7,time:75,frz:3,n:'1v1 Düello',d:'Teke tek. Her rauntta ikinize de aynı silah verilir. Yediyi ilk alan kazanır.'},
 duel2:{team:1,rounds:1,elim:1,ts:2,win:7,time:90,frz:3,n:'2v2 Düello',d:'İkişer kişi, herkese aynı silah. Yedi raundu ilk alan kazanır.'},
 dom:{team:1,resp:1,free:1,lim:[100,200,300],def:200,ln:'Puan limiti',time:900,n:'Bölge ele geçirme',d:'A, B ve C bölgelerini tut. Tuttuğun her bölge saniyede bir puan.'},
 koth:{team:1,resp:1,free:1,lim:[60,100,150],def:100,ln:'Puan limiti',time:900,n:'Tepenin kralı',d:'Tek bölge var ve yeri değişir. İçinde yalnız kalan takım puan toplar.'},
 ctf:{team:1,resp:1,free:1,lim:[3,5,7],def:3,ln:'Bayrak limiti',time:900,n:'Bayrak kapmaca',d:'Düşman bayrağını al, kendi bayrağının yanına getir.'},
 kunye:{team:1,resp:1,free:1,lim:[20,40,60],def:40,ln:'Künye limiti',time:900,n:'Künye toplama',d:'Vurduğun düşmanın künyesini al. Arkadaşının künyesini alırsan sayı vermezsin.'},
 rehine:{team:1,rounds:1,eco:1,items:1,elim:1,win:5,half:5,time:115,n:'Rehine kurtarma',d:'Anti teröristler rehineyi sırtlayıp doğdukları yere taşır.'},
 vip:{team:1,rounds:1,eco:1,items:1,elim:1,win:5,half:5,time:115,n:'VIP koruma',d:'Anti teröristler VIP oyuncuyu çıkışa sağ ulaştırır.'},
 zombi:{team:1,coop:1,eco:1,cus:1,lim:[5,10,20],def:10,ln:'Dalga sayısı',time:9999,n:'Zombi dalgaları',d:'Herkes aynı takımda. Dalga aralarında silah al, son dalgaya kadar dayan.'},
 enfeksiyon:{team:1,resp:1,free:1,mix:1,cus:1,time:180,frz:8,n:'Enfeksiyon',d:'Birkaç kişi zombi başlar, vurduğu da zombi olur. Süre dolana dek hayatta kal.'},
 kafa:{solo:1,resp:1,free:1,sk:1,lim:[15,30,50],def:30,n:'Yalnız kafadan',d:'Yalnızca kafaya isabet hasar verir.'},
 bicak:{solo:1,resp:1,sk:1,lim:[10,20,30],def:20,n:'Yalnız bıçak',d:'Silah yok. Sağ tuş ağır vurur, arkadan vuruş öldürür.'},
 nisanci:{solo:1,resp:1,free:1,sk:1,lim:[15,30,50],def:30,n:'Yalnız keskin nişancı',d:'Herkeste dürbünlü tüfek var.'},
 tek:{solo:1,resp:1,sk:1,one:1,lim:[10,20,30],def:20,n:'Tek mermi',d:'Tabancanda bir mermi var ve tek atışta öldürür. Her leş bir mermi kazandırır.'},
 rastgele:{solo:1,resp:1,sk:1,lim:[15,30,50],def:30,n:'Rastgele silah',d:'Silahın 25 saniyede bir ve her doğuşta değişir.'},
 ay:{team:1,resp:1,free:1,tk:1,grav:4.6,lim:[30,50,75],def:50,n:'Düşük yerçekimi',d:'Takım savaşı, ama herkes metrelerce zıplar.'},
 saklambac:{team:1,rounds:1,alt:1,win:4,cus:1,time:120,frz:3,n:'Saklambaç',d:'Bir takım eşya kılığına girer, diğer takım 25 saniye sonra aramaya çıkar.'},
 parkur:{solo:1,resp:1,cus:1,fill:1,ts:1,map:'parkur',time:900,n:'Parkur',d:'Boşluğa düşmeden bitişe ulaş. En iyi süren saklanır.'},
 nisan:{solo:1,resp:1,free:1,cus:1,fill:1,ts:1,map:'poligon',time:60,frz:3,n:'Nişan antrenmanı',d:'60 saniyede vurabildiğin kadar hedef vur.'}});
MODES.dm.tk=1;MODES.ffa.sk=1;MODES.bomb.half=7;
/* ---------- düello ---------- */
let set_=['ak','deagle'];const duel={pre(){const a=pick([...BOTW,'awp','deagle','bicak']);set_=a==='deagle'?[0,'deagle']:a==='bicak'?[0,0]:[a,pick(['deagle','usp','magnum','b92'])]},arm(e){kit(e,set_[0],set_[1],['he'])},timeout(){const h=g=>live(g).reduce((s,e)=>s+e.hp,0),a=h(0),b=h(1);win(S.side[a===b?(R()<.5?0:1):a>b?0:1],'Süre doldu, canı fazla olan kazandı')},goal(b){const t=S.ents.filter(e=>e.alive&&foe(e,b)).sort((p,q)=>dist(p,b)-dist(q,b))[0];return t&&jit(L2(t),6)}};
HOOK.duel=HOOK.duel2=duel;
/* ---------- bölge ve tepe ---------- */
const inZ=(q,g)=>S.ents.filter(e=>e.alive&&e.g===g&&!e.down&&Math.hypot(e.x-q.x,e.z-q.z)<q.r&&Math.abs(e.y-q.y)<3).length;
let acc=0,secT=0;const add=g=>{S.score[g]++;if(S.score[g]>=S.limit){stat();finish(g,'Limite ulaşıldı');return true}};
HOOK.dom={round(){S.md={z:[zone('A',ctr('A')),zone('B',ctr('B')),zone('C',ctr('M'))]};acc=secT=0;sync(1)},
 step(dt){acc+=dt;if(acc<.25)return;const d=acc;acc=0;let ch=false;for(const q of S.md.z){const a=inZ(q,0),b=inZ(q,1),g=a&&!b?0:b&&!a?1:-1;if(g>=0&&q.o!==g){if(q.g!==g){q.g=g;q.p=0}q.p=Math.min(1,q.p+d/7*Math.min(3,a+b));ch=true;if(q.p>=1){q.o=g;q.p=0;q.g=-1;ev('zon',{n:q.n,g});for(const e of S.ents)if(e.alive&&e.g===g&&Math.hypot(e.x-q.x,e.z-q.z)<q.r)e.a++}}else if(g<0&&!a&&!b&&q.p>0||q.o===g&&q.p>0){q.p=Math.max(0,q.p-d/7);ch=true}}
  secT+=d;if(secT>=1){secT=0;for(const q of S.md.z)if(q.o>=0&&add(q.o))return;stat()}if(ch)sync()},
 goal(b){const L=S.md.z.map(q=>[q,dist(q,b)+(q.o===b.g?45:0)+R()*30]).sort((p,q)=>p[1]-q[1]);return jit(L2(L[0][0]),3)},hold:3.5};
HOOK.koth={round(){S.md={z:[zone('Tepe',ctr('M'))],zi:0,nx:S.time+45};acc=secT=0;sync(1)},
 step(dt){const q=S.md.z[0];if(S.time>S.md.nx){S.md.zi=(S.md.zi+1)%3;S.md.z=[zone('Tepe',ctr(['M','A','B'][S.md.zi]))];S.md.nx=S.time+45;for(const e of S.ents)if(e.bot){e.plan=[];e.path=null;e.hold=0}ev('zon',{n:'Tepe',g:-1});sync(1);return}
  secT+=dt;if(secT<.6)return;secT=0;const a=inZ(q,0),b=inZ(q,1),o=a&&!b?0:b&&!a?1:-1;if(o!==q.o){q.o=o;sync(1)}if(o>=0){if(add(o))return;stat()}},goal:()=>jit(L2(S.md.z[0]),3.4),hold:4};
/* ---------- bayrak ---------- */
const flag=(g)=>{const c=base(S.side[g]);return{k:'bayrak',g,x:n2(c[0]),z:n2(c[1]),y:n2(hW(...c)),hx:n2(c[0]),hz:n2(c[1]),by:-1,h:1}};
const home=q=>Object.assign(q,{x:q.hx,z:q.hz,y:n2(hW(q.hx,q.hz)),by:-1,h:1});
HOOK.ctf={round(){S.md={o:[flag(0),flag(1)]};sync(1)},step(){for(const q of S.md.o){if(q.by>=0){const e=S.ents[q.by],own=S.md.o[e.g];if(!e.alive){this.drop(e);continue}if(own.h&&Math.hypot(e.x-own.hx,e.z-own.hz)<2.4){home(q);e.cap=(e.cap||0)+1;e.mvp++;ev('bay',{a:'sayi',e:e.id,g:q.g});sync(1);if(add(e.g))return;stat()}continue}
   if(!q.h&&S.time-q.dt>25){home(q);ev('bay',{a:'geri',e:-1,g:q.g});sync(1);continue}for(const e of S.ents)if(e.alive&&Math.hypot(e.x-q.x,e.z-q.z)<1.4&&Math.abs(e.y-q.y)<1.5){if(e.g!==q.g){q.by=e.id;q.h=0;ev('bay',{a:'al',e:e.id,g:q.g});if(e.bot){e.plan=[];e.path=null;e.hold=0}sync(1);break}else if(!q.h){home(q);ev('bay',{a:'geri',e:e.id,g:q.g});sync(1);break}}}},
 drop(e){const q=S.md.o?.find(q=>q.by===e.id);if(q){Object.assign(q,{by:-1,x:n2(e.x),y:n2(Math.max(0,hW(e.x,e.z))),z:n2(e.z),dt:S.time});ev('bay',{a:'dus',e:e.id,g:q.g});sync(1)}},kill(v){this.drop(v)},
 goal(b){const en=S.md.o[1-b.g],ow=S.md.o[b.g];if(en.by===b.id)return[ow.hx,ow.hz];if(ow.by>=0&&b.i%2)return jit(L2(S.ents[ow.by]),2);if(!ow.h&&ow.by<0&&b.i%2)return[ow.x,ow.z];if(b.i%3===2)return jit([ow.hx,ow.hz],8);if(en.by>=0)return jit(L2(S.ents[en.by]),4);return[en.x,en.z]},spd:e=>S.md.o?.some(q=>q.by===e.id)?.9:1,hold:.3};
/* ---------- künye ---------- */
HOOK.kunye={round(){S.md={o:[]};sync(1)},kill(v,by){if(by&&foe(by,v)){S.md.o.push({k:'kunye',id:++S.nid,g:v.g,x:n2(v.x),y:n2(Math.max(0,hW(v.x,v.z))),z:n2(v.z),t:S.time});if(S.md.o.length>24)S.md.o.shift();sync(1)}},
 step(){for(const q of[...S.md.o]){let e=S.ents.find(e=>e.alive&&Math.hypot(e.x-q.x,e.z-q.z)<1.35&&Math.abs(e.y-q.y)<1.6);if(!e&&S.time-q.t<22)continue;S.md.o.splice(S.md.o.indexOf(q),1);sync(1);if(e){ev('kun',{e:e.id,g:q.g});if(e.g!==q.g){if(add(e.g))return;stat()}else e.a++}}},
 goal(b){const q=S.md.o.filter(q=>Math.hypot(q.x-b.x,q.z-b.z)<40).sort((p,q)=>dist(p,b)-dist(q,b))[0];return q&&[q.x,q.z]},hold:.2};
/* ---------- rehine ---------- */
const T_=()=>S.side.indexOf('T'),CT_=()=>S.side.indexOf('CT');
HOOK.rehine={round(){const b=base('T'),p=s=>{let c=b,bd=-1;for(let i=0;i<30;i++){const q=jit(b,13),d=Math.hypot(q[0]-b[0],q[1]-b[1]),o=s==='B'&&this.a?Math.hypot(q[0]-this.a[0],q[1]-this.a[1]):9,L=path(...q,...b).length;if(d>4&&L&&L<9&&o>6&&R()>bd){bd=R();c=q}}if(s==='A')this.a=c;return c};S.md={o:['A','B'].map((s,i)=>{const c=p(s);return{k:'rehine',n:i,x:n2(c[0]),y:n2(hW(...c)),z:n2(c[1]),by:-1}}),z:[zone('Kurtarma',base('CT'),{o:CT_()})]};sync(1);S.ents.filter(e=>e.bot).forEach((e,i)=>e.hq=i%2)},
 step(){const z=S.md.z[0];for(const q of S.md.o)if(q.by>=0){const e=S.ents[q.by];if(!e.alive)this.drop(e);else if(Math.hypot(e.x-z.x,e.z-z.z)<z.r){e.money=Math.min(16000,e.money+1000);q.by=-1;q.x=z.x;q.z=z.z;q.y=z.y;sync(1);win('CT',e.name+' rehineyi kurtardı',e);return}}},
 drop(e){for(const q of S.md.o||[])if(q.by===e.id){Object.assign(q,{by:-1,x:n2(e.x),y:n2(Math.max(0,hW(e.x,e.z))),z:n2(e.z)});sync(1)}},kill(v){this.drop(v)},
 use(e,dt){const q=e.team==='CT'&&!S.md.o.some(q=>q.by===e.id)&&S.md.o.find(q=>q.by<0&&Math.hypot(q.x-e.x,q.z-e.z)<1.9&&Math.abs(q.y-e.y)<1.5);if(q&&(e.use||e.bot&&!e.tg)){e.rev=(e.rev||0)+dt/2.2;if(e.rev>=1){e.rev=0;q.by=e.id;e.plan=[];e.path=null;e.hold=0;ev('reh',{e:e.id});sync(1)}return true}e.rev=0},
 goal(b){if(b.team==='CT'){const z=S.md.z[0];if(S.md.o.some(q=>q.by===b.id))return[z.x,z.z];const c=S.md.o.find(q=>q.by>=0);if(c)return jit(L2(S.ents[c.by]),3);const q=S.md.o[b.hq||0];return[q.x,q.z]}const c=S.md.o.find(q=>q.by>=0);if(c&&R()<.6)return jit([S.md.z[0].x,S.md.z[0].z],14);return jit(L2(S.md.o[b.hq||0]),7)},
 timeout(){win('T','Rehine kurtarılamadı')},spd:e=>S.md.o?.some(q=>q.by===e.id)?.76:1,hint:e=>e.team==='CT'&&S.md.o?.some(q=>q.by<0&&Math.hypot(q.x-e.x,q.z-e.z)<1.9)?'basılı tut, rehineyi sırtla':'',pn:'Rehine sırtlanıyor',hold:5,msg:e=>e.team==='CT'?'Rehineyi sırtla, doğduğun yere taşı':'Rehineleri koru'};
/* ---------- VIP ---------- */
HOOK.vip={round(){const L=S.ents.filter(e=>e.team==='CT'),v=pick(L.filter(e=>!e.bot&&R()<.6).length?L.filter(e=>!e.bot):L);S.md={z:[zone('Çıkış',ctr(pick(['A','B'])),{o:CT_()})],R:v?{[v.id]:'VIP'}:{}};if(v){v.w={2:'magnum',3:v.w[3]};v.am={};give(v,'magnum');v.slot=2;v.arm=100;v.helm=true;v.hp=150;inv(v);if(v===S.me)S.fx({t:'slot'})}sync(1)},
 id:()=>+Object.keys(S.md.R||{})[0],step(){const v=S.ents[this.id()],z=S.md.z[0];if(v?.alive&&Math.hypot(v.x-z.x,v.z-z.z)<4)win('CT','VIP çıkışa ulaştı',v)},kill(v,by){if(v.id===this.id())win('T','VIP vuruldu',by)},timeout(){win('T','VIP yetişemedi')},
 goal(b){const z=S.md.z[0],v=S.ents[this.id()];if(b===v)return S.live>14?[z.x,z.z]:jit(L2(b),4);if(b.team==='CT')return b.i%2&&v?.alive?jit(L2(v),4):jit([z.x,z.z],6);return b.i%2?jit([z.x,z.z],8):jit(ctr(pick(['A','B','M'])),6)},hold:3,msg:e=>S.md.R?.[e.id]?'VIP sensin, çıkışa ulaş':e.team==='CT'?'VIP oyuncuyu çıkışa ulaştır':'VIP çıkışa ulaşmadan durdur'};
/* ---------- zombi dalgaları ---------- */
const NZ=24,zk=(b,far)=>{const L=S.ents.filter(e=>e.alive&&e.g!==b.g&&!e.down),t=L.sort((p,q)=>dist(p,b)-dist(q,b))[0];return t&&L2(t)};
HOOK.zombi={rush:b=>b.npc,roster(o){o.R=o.R.map((r,i)=>({...r,g:0,i}));o.side=['CT','T']},setup(){for(let i=0;i<NZ;i++){const e=mkEnt(i,1,'Zombi',{npc:1});e.id=S.ents.length;e.mel='musta';e.skin='fabrika';e.lk='Z';e.cls=-1;S.ents.push(e)}},
 first(){for(const e of S.ents){e.alive=false;if(!e.npc){strip(e);e.money=1500;respawn(e)}}},arm(e){if(e.npc){strip(e);e.w={3:'musta'};e.slot=3;e.arm=0;return}if(!e.zw){strip(e);give(e,'deagle');e.zw=1}else{const w=e.w;e.w={3:e.mel};for(const s of[1,2])if(w[s])give(e,w[s]);if(!e.w[2])give(e,'deagle')}e.slot=e.w[1]?1:2;e.arm=Math.max(e.arm,50);if(e.bot&&!e.w[1]){const L=['mp5','ump','nova','ak','m4','galil','thompson','spas'].filter(k=>W[k].p<=e.money);if(L.length){const k=pick(L);e.money-=W[k].p;give(e,k);e.slot=1}}},
 spot(e){if(!e.npc){const c=ctr('M');return jit(c,6)}let b=null,bs=-1e9;for(let i=0;i<14;i++){const c=free(),d=Math.min(...live(0).map(q=>Math.hypot(q.x-c[0],q.z-c[1])),200);const s=-Math.abs(d-38)-(live(0).some(q=>cast(c[0],hW(...c)+1.5,c[1],...(()=>{const x=q.x-c[0],y=q.y-hW(...c),z=q.z-c[1],l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]})(),d).none)?25:0);if(s>bs){bs=s;b=c}}return b},
 put(e){if(e.npc){const w=S.md.wv||1;e.dev=w%5===0&&S.md.dv>0;if(e.dev){S.md.dv--;e.hp=700+w*70}else e.hp=34+w*10;e.zs=(e.dev?.8:.58+Math.min(.42,w*.035)+R()*.12)}},
 round(){S.md={wv:0,q:0,br:15,dv:0,t:'Hazırlan'};S.phase='freeze';S.tm=3;sync(1)},
 step(dt){const m=S.md,Z=S.ents.filter(e=>e.npc&&e.alive);if(!live(0).length){finish(1,`${m.wv}. dalgada düştünüz`);return}
  if(m.br>0){m.br-=dt;S.tm=m.br;if(m.br<=0){m.wv++;m.q=Math.round(4+m.wv*2.4+live(0).length*1.3);m.dv=m.wv%5===0?1+(m.wv/10|0):0;m.sp=0;ev('dalga',{n:m.wv});sync(1)}return}
  m.sp-=dt;if(m.q>0&&m.sp<=0&&Z.length<NZ){m.sp=Math.max(.25,1.3-m.wv*.07);const e=S.ents.find(e=>e.npc&&!e.alive&&!(e.resp>0));if(e){m.q--;respawn(e)}}S.tm=600;m.t=`${m.wv}. dalga, ${m.q+Z.length} zombi`;sync();
  if(!m.q&&!Z.length){if(m.wv>=S.limit){finish(0,'Bütün dalgaları atlattınız');return}m.br=18;m.t=`${m.wv+1}. dalga geliyor`;for(const e of S.ents)if(!e.npc){e.money=Math.min(16000,e.money+600+m.wv*100);if(!e.alive)respawn(e);else{e.hp=Math.min(100,e.hp+50);inv(e)}}S.score[0]=m.wv;stat();ev('dalga',{n:-m.wv});sync(1)}},
 kill(v,by){v.resp=0;if(v.npc&&by)by.money=Math.min(16000,by.money+(v.dev?900:110))},hurt(v,d,by){if(by?.npc)return(by.dev?34:11+(S.md.wv||1)*.9)*(d/36);return d},buy:e=>S.md.br>0,goal(b){if(b.npc)return zk(b);return jit(ctr('M'),9)},hold:0,npcHold:0,noend:1,msg:()=>'Silah almak için 15 saniyen var'};
/* ---------- enfeksiyon ---------- */
const turn=e=>{e.g=1;e.team='T';e.lk='Z';S.md.R[e.id]='zombi'};
HOOK.enfeksiyon={can:e=>e.g!==1,rush:b=>b.g===1,roster(o){o.R=o.R.map((r,i)=>({...r,g:0,i}));o.side=['CT','T']},round(){S.md={R:{},t:'Zombi seçiliyor'};sync(1)},live(){const n=Math.max(1,Math.round(live().length/7)),L=[...live()].sort(()=>R()-.5).slice(0,n);for(const e of L){turn(e);const c=[e.x,e.z];this.arm(e);put(e,c,e.yaw);ev('zom',{e:e.id})}this.cnt();sync(1)},
 arm(e){if(e.g===1){strip(e);e.w={3:e.mel};e.slot=3;e.arm=0;e.lk='Z'}else return true},put(e){if(e.g===1){e.hp=220;e.zs=1.12}else e.zs=0},cnt(){S.md.t=`${S.ents.filter(e=>e.g===0).length} kişi sağ`},
 kill(v,by){if(v.g===0&&S.phase==='live'){turn(v);this.cnt();sync(1);stat();ev('zom',{e:v.id});if(!S.ents.some(e=>e.g===0&&e!==v))finish(1,'Herkes zombi oldu')}},hurt:(v,d,by,k)=>by&&by.g===1&&W[k]?.melee?Math.max(d,55):d,goal(b){if(b.g===1)return zk(b);return jit(ctr(pick(['A','B','M'])),9)},hold:2,timeout(){finish(0,'Süre doldu, sağ kalanlar kazandı')},spd:e=>e.g===1?1.12:1,msg:()=>'Zombiler birazdan belli olacak'};
/* ---------- tek kişilik kurallı türler ---------- */
HOOK.kafa={hurt:(v,d,by,k,hs)=>hs||!by||by===v?d:0,head:1};
HOOK.bicak={rush:()=>1,arm(e){kit(e,0,0)},goal:b=>zk(b),hold:.2};
const SN=['awp','ssg','bora','svd','kar98','mosin','knt76'];HOOK.nisanci={can:(e,k)=>!!W[k]?.scope||!W[k]||W[k].slot===2,arm(e){const w=e.dmw?.[1];kit(e,!e.bot&&W[w]?.scope?w:pick(SN),'deagle')}};
HOOK.tek={arm(e){kit(e,0,'deagle');e.am.deagle=[1,0]},put(e){if(e.am.deagle)e.am.deagle=[1,0]},hurt:(v,d,by,k)=>k==='deagle'?250:d,kill(v,by){if(by&&by!==v&&by.am.deagle){by.am.deagle[0]=Math.min(6,by.am.deagle[0]+1);inv(by)}},goal:b=>zk(b),hold:.4};
const RW=Object.keys(W).filter(k=>W[k].mag);HOOK.rastgele={arm(e){kit(e,pick(RW),0,[pick(['he','molotof','fbicak','yapiskan'])])},round(){S.md={nx:S.time+29};sync(1)},step(){if(S.time<S.md.nx)return;S.md.nx=S.time+25;sync(1);for(const e of S.ents)if(e.alive){const k=pick(RW);e.w={3:e.w[3]};e.am={};give(e,k);e.slot=W[k].slot;e.rl=0;e.cd=.4;inv(e);if(e===S.me)S.fx({t:'slot'})}ev('silah',{})}};
/* ---------- saklambaç ---------- */
export const PROPS=['sandik','varil','koltuk','koni','saksi','cop','kutu','tekerlek'];
HOOK.saklambac={round(){S.md={R:{},fz:S.time+28,t:'Saklan'};for(const e of S.ents)if(e.team==='T')S.md.R[e.id]='p:'+pick(PROPS);sync(1);for(const b of S.ents)if(b.bot&&b.team==='T'){let c=free();for(let i=0;i<12;i++){const x=Math.floor(c[0]/CS),z=Math.floor(c[1]/CS);if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,q])=>K[(z+q)*N+x+a])&&Math.hypot(c[0]-b.x,c[1]-b.z)<60)break;c=free()}b.hd=c;plan(b,[c])}},
 arm(e){if(e.team==='T'){strip(e);e.w={3:e.mel};e.slot=3;e.arm=0}else kit(e,pick(['mp5','nova','ump','mp7']),'usp')},step(){const n=S.ents.filter(e=>e.alive&&e.team==='T').length,f=S.md.fz-S.time,t=f>0?`Arama ${Math.ceil(f)} sn sonra`:`${n} kişi saklı`;if(t!==S.md.t){S.md.t=t;sync(1)}},
 kill(){const t=S.ents.filter(e=>e.alive&&e.team==='T').length,c=S.ents.filter(e=>e.alive&&e.team==='CT').length;if(!t)win('CT','Herkes bulundu');else if(!c)win('T','Arayan kalmadı')},timeout(){win('T','Saklananlar bulunamadı')},
 froz:e=>e.team==='CT'&&S.time<S.md.fz,see(a,b){if(b.team!=='T')return a.team==='CT';if(S.time<S.md.fz)return false;const d=dist(a,b);return d<(b.spd>1?16:5.5)||S.time-(b.hT||-9)<4},goal(b){if(b.team==='T')return b.hd;const h=S.ents.filter(e=>e.alive&&e.team==='T');return R()<.45&&h.length?jit(L2(pick(h)),9):jit(free(),1)},hold:.4,mute:e=>e.team==='T',low:e=>e.team==='T',
 useT(e){if(e.team==='T'&&S.md.R[e.id]){S.md.R[e.id]='p:'+PROPS[(PROPS.indexOf(S.md.R[e.id].slice(2))+1)%PROPS.length];sync(1);return true}},hint:e=>S.md.R?.[e.id]?'başka eşya ol':'',miss(e){if(e.team==='CT'&&S.phase==='live')hurt(e,2.2,null,'iska')},msg:e=>e.team==='T'?'Eşya kılığındasın, iyi bir yer bul':'Sahte eşyaları bul. Boşa atılan mermi can götürür'};
/* ---------- parkur ---------- */
HOOK.parkur={roster(o){o.R=o.R.filter(r=>!r.b).map((r,i)=>({...r,g:0,i}))},round(){S.md={z:(MAP.cp||[]).map((c,i)=>zone(i===MAP.cp.length-1?'Bitiş':String(i+1),[(c[0]+.5)*CS,(c[1]+.5)*CS],{r:2.2})),t:'Koş'};for(const e of S.ents){e.cpn=-1;e.t0=0}S.tm=3;sync(1)},
 arm(e){kit(e,0,0)},spot(e){const c=e.cpn>=0?MAP.cp[e.cpn]:MAP.sp.T[e.i%MAP.sp.T.length];return[(c[0]+.5)*CS,(c[1]+.5)*CS]},yaw:e=>MAP.cy?.[Math.max(0,(e.cpn??-1)+1)]??0,kill(v){v.resp=.6;v.k=Math.max(0,v.k)},live(){for(const e of S.ents)e.t0=S.time},
 step(){for(const e of S.ents)if(e.alive){const i=(e.cpn??-1)+1,z=S.md.z[i];if(z&&Math.hypot(e.x-z.x,e.z-z.z)<z.r&&Math.abs(e.y-z.y)<1.5){e.cpn=i;e.k=i+1;stat();ev('cp',{e:e.id,i:i+1,n:S.md.z.length,T:n2(S.time-e.t0)});if(i===S.md.z.length-1){finish(e.g,`${n2(S.time-e.t0).toFixed(2).replace('.',',')} saniye`,e);return}}}},timeout(){const b=ranked()[0];finish(b.g,'Süre doldu',b)},hurt:(v,d,by,k)=>k==='dus'?d:0,msg:()=>'Zıpla, tırman, düşme'};
/* ---------- nişan antrenmanı ---------- */
const aimP=()=>[24+R()*54,14+R()*58,R()<.4?1.5+R()*3.5:0,.6+R()*.8];
HOOK.nisan={roster(o){o.R=o.R.filter(r=>!r.b).slice(0,1).map(r=>({...r,g:0,i:0}))},setup(){for(let i=0;i<5;i++){const e=mkEnt(i,1,'Hedef',{dum:aimP()});e.id=S.ents.length;S.ents.push(e)}},spot:()=>[52.5,88.5],arm(e){return true},kill(v,by){v.dum=aimP();v.resp=.25},hurt:(v,d)=>v.dum?200:0,timeout(){const e=S.me,a=e.sh?Math.round(e.ht/e.sh*100):0;finish(0,`${e.k} hedef, yüzde ${a} isabet`,e)},msg:()=>'Hedefler vurulunca yer değiştirir'};
export const ORDER=['bomb','dm','ffa','gg','duel','duel2','dom','koth','ctf','kunye','rehine','vip','zombi','enfeksiyon','kafa','bicak','nisanci','tek','rastgele','ay','saklambac','parkur','nisan','range'];
const old={...MODES};for(const k in MODES)delete MODES[k];for(const k of ORDER)MODES[k]=old[k];
