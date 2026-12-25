// 3.0 senaryo: sekiz bölümlük hikâye. Her bölüm kendi haritasında, art arda gelen görevlerden oluşur. Bir ile dört kişi oynar.
import {S,W,HOOK,MODES,ev,give,inv,hurt,finish,respawn,n2,boomAt,put} from './game.js';
import {hW} from './world.js';
import {near,sync,jit,kit,ctr,base,zone,free} from './modes.js';
import {havuz,uzak,coopR,enyakin,canDus,canBit} from './kip.js';
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)],hyp=Math.hypot,K_='Komutan',P_='Pilot Ece',D_='Doktor Sinan',G_='Gölge';
/* adım: [tür, yer, üstteki yazı, seçenekler, konuşmalar] */
export const BOLUM=[
{n:'Kayıp telsiz',m:'koy',tod:'sabah',wx:'sis',g:[
 ['git','M','Köy meydanına ilerle',{n:4},[[K_,'Telsiz ekibinden iki gündür ses yok. Son sinyal köyden geldi. Sessiz ilerleyin.']]],
 ['temizle','A','Meydanın çevresini temizle',{n:7},[[K_,'Silahlı adamlar var. Çevreyi temizleyin.']]],
 ['is','A','Telsizi incele',{o:'telsiz',sn:4,is:'telsizi incele',n:3},[[K_,'Telsizi bul, son mesajı dinle.']]],
 ['tut','A','Telsizin başında dayan',{sn:40,n:8},[[G_,'Bu frekansı bulmanız uzun sürdü. Selamımı alın.'],[K_,'Geliyorlar. Kaydı alana kadar dayanın.']]],
 ['git','CT','Araca geri dön',{n:3},[[K_,'Kayıt elimizde. Çıkın oradan.']]]]},
{n:'Liman baskını',m:'liman',tod:'gece',wx:'',g:[
 ['temizle','M','Rıhtımdaki nöbetçileri indir',{n:7},[[K_,'Kayıttaki ses limandan bahsediyor. Kaçak silah bu gece yükleniyor.']]],
 ['is','B','Yük listesini al',{o:'belge',sn:3,is:'belgeleri al',n:4},[[K_,'Yük listesini bul. Kime gittiğini öğrenelim.']]],
 ['is','A','Cephaneliğe patlayıcı kur',{o:'bomba',sn:4,is:'patlayıcıyı kur',n:5,pat:1},[[K_,'O silahlar limandan çıkmayacak. Patlayıcıyı kur.']]],
 ['kac','T','Patlamadan önce uzaklaş',{sn:35,n:4},[[K_,'Süre işliyor, uzaklaşın!']]]]},
{n:'Doktoru kurtar',m:'hastane',tod:'',wx:'yagmur',g:[
 ['temizle','M','Giriş katını temizle',{n:8},[[K_,'Doktor Sinan silahın formülünü biliyor. Onu hastanede tutuyorlar.']]],
 ['kurtar','B','Doktoru bul ve dışarı taşı',{to:'CT',n:5},[[D_,'Buradayım! Bacağım kırık, yürüyemem.'],[K_,'Doktoru sırtlayın, girişe getirin.']]],
 ['tut','CT','Araç gelene kadar doktoru koru',{sn:45,n:9},[[P_,'Bir dakikaya oradayım, kapıyı tutun.']]]]},
{n:'Hapishane isyanı',m:'hapishane',tod:'aksam',wx:'',g:[
 ['is','A','Güvenlik odasını aç',{o:'telsiz',sn:5,is:'kilidi kır',n:6},[[D_,'Formülün yarısı eski ortağımda. O da hapishanede.']]],
 ['temizle','M','Avluyu temizle',{n:9},[[K_,'Hücreler açıldı, avlu karıştı. Dikkat edin.']]],
 ['baskan','B','Gardiyan başını etkisiz hale getir',{ad:'Gardiyan başı',hp:1500,n:4},[[K_,'Gardiyan başı onların adamı. Zırhı kalın, kafasına çalış.']]],
 ['git','CT','Çıkışa ulaş',{n:4},[[K_,'Bilgi elimizde. Çıkış noktasına gelin.']]]]},
{n:'Petrol platformu',m:'platform',tod:'',wx:'yagmur',g:[
 ['temizle','A','Birinci güverteyi temizle',{n:7},[[P_,'Fırtına sert, sizi ancak kenara bırakabildim.']]],
 ['is','A','Birinci vanayı kapat',{o:'vana',sn:4,is:'vanayı kapat',n:3},[[K_,'Yakıt hattını keserseniz tesisleri durur. İki vana var.']]],
 ['is','B','İkinci vanayı kapat',{o:'vana',sn:4,is:'vanayı kapat',n:5},[[K_,'Biri tamam. Karşı güverteye geçin.']]],
 ['tut','M','Helikopteri bekle',{sn:50,n:10},[[P_,'Dönüyorum, bana elli saniye verin.'],[G_,'Bu gürültüyü duymadım sanmayın.']]]]},
{n:'Kar Üssü',m:'us',tod:'gece',wx:'kar',g:[
 ['git','M','Üssün içine sız',{n:6},[[K_,'Burası Gölge’nin üssü. Radarı susturmadan destek gelemez.']]],
 ['is','A','Radarı sustur',{o:'telsiz',sn:5,is:'radarı kapat',n:6},[[K_,'Radar odası önünüzde.']]],
 ['is','B','Füze bilgisayarını kopyala',{o:'telsiz',sn:6,is:'verileri kopyala',n:6},[[D_,'Fırlatma kodları o bilgisayarda. Hepsini kopyalayın.']]],
 ['kac','CT','Kar fırtınası bastırmadan çık',{sn:45,n:7},[[K_,'Alarm çaldı! Çıkın oradan, hemen!']]]]},
{n:'Santral',m:'nukleer',tod:'aksam',wx:'',g:[
 ['temizle','M','Santralin girişini al',{n:9},[[K_,'Gölge füzeyi santralden fırlatacak. Son şansımız.']]],
 ['is','A','Birinci anahtarı çevir',{o:'vana',sn:4,is:'anahtarı çevir',n:6},[[D_,'İki anahtarı da çevirirseniz fırlatma durur.']]],
 ['is','B','İkinci anahtarı çevir',{o:'vana',sn:4,is:'anahtarı çevir',n:7},[[G_,'Oraya kadar geldiniz demek. Sizi kendim karşılayacağım.']]],
 ['tut','B','Reaktör salonunu savun',{sn:55,n:12},[[K_,'Sistem kapanıyor. Kimseyi içeri sokmayın.']]]]},
{n:'Son hesap',m:'galata',tod:'gece',wx:'yagmur',g:[
 ['temizle','A','Gölge’nin adamlarını indir',{n:10},[[K_,'Gölge şehirde sıkıştı. Bu gece bitiyor.']]],
 ['temizle','B','Son çemberi kır',{n:10},[[G_,'Adamlarım bitmez. Siz bitersiniz.']]],
 ['baskan','M','Gölge’yi durdur',{ad:'Gölge',hp:4200,bz:1.28,k:'m249',n:6},[[G_,'Madem öyle, yüz yüze konuşalım.'],[K_,'Hepsi bu ana çıktı. Bitirin işini.']]],
 ['git','CT','Eve dön',{n:0},[[K_,'Bitti. Hepiniz sağ dönün, çayı ben koyuyorum.']]]]}];
MODES.senaryo={team:1,coop:1,resp:1,free:1,cus:1,lim:[1,2,3,4,5,6,7,8],def:1,ln:'Bölüm',time:9999,frz:4,map:'koy',mf:L=>BOLUM[(L.limit||1)-1]?.m||'koy',n:'Senaryo: Gölge',d:'Sekiz bölümlük hikâye. Tek başına ya da arkadaşlarınla oyna.',dd:L=>{const b=BOLUM[(L.limit||1)-1]||BOLUM[0];return`Bölüm ${L.limit||1}: ${b.n}. ${b.g.length} görev. Tek başına, botlarla ya da arkadaşlarınla oyna.`},cfg(c){const b=BOLUM[(c.limit||1)-1]||BOLUM[0];c.map=b.m;c.tod=b.tod;c.wx=b.wx}};
const yer=s=>s==='T'||s==='CT'?base(s):ctr(s),bol=()=>BOLUM[S.limit-1]||BOLUM[0],ad=()=>bol().g[S.md.i],hum=()=>{const L=S.ents.filter(e=>!e.npc&&e.alive),h=L.filter(e=>!e.bot);return h.length?h:L},dus=()=>S.ents.filter(e=>e.npc&&e.alive);
HOOK.senaryo={noend:1,roster:coopR,tn:g=>g?'Düşman':'Takımın',pn:'Uğraşıyorsun',setup(){havuz(1,'Başkan',{bas:1});havuz(15,'Tetikçi')},
 first(){S.md={i:-1,can:7+S.ents.filter(e=>!e.npc).length,z:[],o:[],t:bol().n,cp:null};for(const e of S.ents){e.alive=false;if(!e.npc)respawn(e)}sync(1)},
 live(){this.adimBas(0)},
 adimBas(i){const m=S.md,g=bol().g[i];if(i>0){const p=yer(bol().g[i-1][1]);m.cp=p;for(const e of S.ents)if(!e.npc&&!e.alive&&e.resp>0)e.resp=Math.min(e.resp,1.5);else if(!e.npc&&e.alive){e.hp=Math.min(100,e.hp+35);inv(e)}}if(!g){finish(0,'Bölüm '+S.limit+' tamamlandı: '+bol().n);S.score[0]=1;return}
  const[k,w,t,o]=g,c=yer(w);Object.assign(m,{i,k,p:0,t2:S.time+(o.sn||0),o:[],kal:0,ot:0});m.z=[zone(k==='kurtar'?'Doktor':k==='tut'?'Savun':k==='baskan'?o.ad:'Hedef',c,{r:k==='tut'?8:k==='git'||k==='kac'?4.5:3.2,o:-1,p:0})];this.c=c;this.sp=0;m.w=o.n||0;
  if(o.o)m.o.push({k:o.o,id:1,x:n2(c[0]),y:n2(hW(...c)),z:n2(c[1]),r:0,by:-1});if(k==='kurtar')m.o.push({k:'rehine',n:0,x:n2(c[0]),y:n2(hW(...c)),z:n2(c[1]),by:-1});
  if(k==='temizle'||k==='is'||k==='kurtar'||k==='baskan'||k==='git'||k==='kac'){let n=Math.round((o.n||0)*(1+.22*(S.ents.filter(e=>!e.npc).length-1)));const L=S.ents.filter(e=>e.npc&&!e.alive&&!e.bas);if(k==='baskan'){const b=S.ents.find(e=>e.bas);b.name=o.ad;b.bh=o.hp;b.bz=o.bz||1.12;b.bk=o.k||'aa12';b.evi=c;respawn(b)}m.kal=0;for(const e of L.slice(0,Math.min(n,14))){e.evi=k==='git'||k==='kac'?null:c;respawn(e);m.kal++}m.w=0}
  ev('tel',{L:g[4],a:t});sync(1);for(const b of S.ents)if(b.bot&&!b.npc){b.plan=[];b.path=null;b.hold=0}},
 arm(e){if(!e.npc)return true;kit(e,e.bas?e.bk:pick(S.limit<3?['mp5','ak','uzi','nova']:S.limit<6?['ak','galil','mp5','nova','sg','thompson']:['ak','sg','an94','m249','spas','galil']),e.bas?0:'p250',R()<.25?['he']:[]);e.arm=0;e.helm=false},
 spot(e){if(!e.npc)return S.md.cp?jit(S.md.cp,4):jit(base('CT'),5);if(e.bas)return jit(this.c,2);if(e.evi)return R()<.75?jit(e.evi,9):uzak(20,0,e.evi);/* yol üstü ya da dalga */const h=hum()[0],k=S.md.k;if(k==='tut')return uzak(26,0,this.c);if(h){const u=.35+R()*.6;return uzak(12,0,[h.x+(this.c[0]-h.x)*u,h.z+(this.c[1]-h.z)*u])}return uzak(30)},
 put(e){if(e.bas){e.hp=e.mhp=Math.round(e.bh*(1+.35*(S.ents.filter(q=>!q.npc).length-1)));S.md.bh=e.hp}else if(e.npc)e.hp=[70,90,100][S.diff]},
 is(e){const m=S.md,o=ad()?.[3];if(e.npc||S.phase!=='live'||!o)return 0;if(m.k==='is'){const q=m.o[0];return q&&hyp(q.x-e.x,q.z-e.z)<2.2&&Math.abs(q.y-e.y)<1.8?1:0}if(m.k==='kurtar'){const q=m.o[0];return q&&q.by<0&&hyp(q.x-e.x,q.z-e.z)<2&&Math.abs(q.y-e.y)<1.6?2:0}return 0},
 use(e,dt){const a=this.is(e);if(!a||!(e.use||e.bot&&!e.tg&&!S.ents.some(q=>!q.bot&&q.alive))){e.rev=0;return}e.rev=(e.rev||0)+dt/(a===1?ad()[3].sn:2);if(e.rev<1)return true;e.rev=0;if(a===2){S.md.o[0].by=e.id;ev('reh',{e:e.id});const c=yer(ad()[3].to);this.c=c;S.md.z=[zone('Çıkış',c,{r:4.5})];sync(1);return true}const o=ad()[3];if(o.pat)S.md.pat=this.c;ev('sna',{a:'is',e:e.id});this.adimBas(S.md.i+1);return true},
 hint(e){const a=this.is(e);return a?'basılı tut, '+(a===2?'doktoru sırtla':ad()[3].is):''},
 step(dt){const m=S.md,H=hum(),T=S.time;if(m.i<0)return;const g=ad();if(!g)return;const[k,,,o]=g,z=m.z[0];if(canBit())return finish(1,'Canlarınız bitti');if(!H.length)return;
  const ic=H.filter(e=>hyp(e.x-z.x,e.z-z.z)<z.r&&Math.abs(e.y-z.y)<3);let son=0;
  if(k==='git')son=ic.length;else if(k==='temizle'){m.kal=dus().length;son=!m.kal}else if(k==='baskan'){const b=S.ents.find(e=>e.bas);m.kal=b.alive?1:0;son=!b.alive}
  else if(k==='kac'){S.tm=Math.max(0,m.t2-T);if(ic.length)son=1;else if(T>m.t2){if(m.pat)this.pat(m.pat);return finish(1,'Zamanında çıkamadınız')}}
  else if(k==='kurtar'){const q=m.o[0];if(q.by>=0){const e=S.ents[q.by];if(!e.alive){Object.assign(q,{by:-1,x:n2(e.x),y:n2(Math.max(0,hW(e.x,e.z))),z:n2(e.z)});this.c=[e.x,e.z];m.z=[zone('Doktor',this.c,{r:3})];sync(1)}else if(hyp(e.x-z.x,e.z-z.z)<z.r)son=1}}
  else if(k==='tut'){if(ic.length)m.p=Math.min(1,m.p+dt/o.sn);z.p=m.p;z.o=ic.length?0:-1;this.sp-=dt;const D=dus().length,mx=Math.min(4+S.limit/2+H.length*1.5,12);if(this.sp<=0&&D<mx){this.sp=1.5-Math.min(.7,S.limit*.08);const e=S.ents.find(e=>e.npc&&!e.alive&&!e.bas);if(e){e.evi=null;respawn(e)}}son=m.p>=1}
  S.tm=k==='kac'?S.tm:600;if(son){if(k==='kac'&&m.pat){this.pat(m.pat);m.pat=0}ev('sna',{a:'son'});if(k==='tut')for(const e of dus())e.hold=9;this.adimBas(m.i+1)}else sync()},
 pat(c){for(let i=0;i<4;i++){const x=c[0]+(R()-.5)*7,z=c[1]+(R()-.5)*7,y=hW(x,z)+.4;boomAt(x,y,z,7,150,null,'he');ev('pop',{i:-1,k:'he',p:[x,y,z].map(n2)})}},
 hurt(v,d,by){if(by?.npc&&v.npc)return 0;if(by?.npc)return d*[.24,.36,.56][S.diff]*(.85+S.limit*.03);return v.bas?Math.min(d*.8,500):d},
 kill(v,by){v.resp=0;if(!v.npc)canDus(v,5);else sync(1)},
 rush:b=>b.npc&&!b.evi,
 goal(b){const m=S.md;if(b.npc){if(b.evi)return jit(b.evi,b.bas?5:9);const e=enyakin(b,0);return m.k==='tut'?R()<.6?jit(this.c,4):e&&[e.x,e.z]:e&&[e.x,e.z]}
  const h=S.ents.find(e=>!e.bot&&e.alive);if(!h){const q=m.o?.[0];if(q?.by===b.id)return this.c;if(q&&q.by<0)return b.i?jit([q.x,q.z],4):jit([q.x,q.z],1);const d=m.k==='temizle'||m.k==='baskan'?dus()[0]:0;return d?jit([d.x,d.z],5):jit(this.c||base('CT'),m.k==='git'||m.k==='kac'?2:4)}return hyp(h.x-b.x,h.z-b.z)>7?jit([h.x,h.z],4):jit([h.x,h.z],7)},hold:1.6,
 spd:e=>S.md.o?.some(q=>q.by===e.id)?.8:1,msg:()=>'Bölüm '+S.limit+': '+bol().n,
 top(e){const m=S.md,g=ad(),b=m.k==='baskan'&&S.ents.find(q=>q.bas);if(!g)return`<div class="grv"><b>${bol().n}</b><small>Bölüm ${S.limit}</small></div>`;const x=m.k==='temizle'?m.kal+' düşman kaldı':m.k==='tut'?'Yüzde '+Math.round(m.p*100):m.k==='kac'?Math.ceil(S.tm)+' saniye':m.k==='baskan'&&b?`<i class="cn"><i style="width:${Math.max(0,b.hp/(m.bh||1)*100).toFixed(0)}%"></i></i>`:'';return`<div class="grv"><small>Görev ${m.i+1} / ${bol().g.length}, ${m.can} can</small><b>${g[2]}</b>${x?`<span class="${m.k==='kac'&&S.tm<11?'r':''}">${x}</span>`:''}</div>`}};
