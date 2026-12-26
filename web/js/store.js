// Ayarlar, tuşlar, seviye ve istatistikler. Cihazda saklanır. Seviye ve toplam sayılar yalnızca arkadaşlara ve aynı odadakilere gösterilir.
const Q=new URLSearchParams(location.search);
export const APP=Q.get('app')||'web',TEST=Q.get('test');
export const ESLE=TEST&&Q.get('esle')||'wss://0.peerjs.com';
/* arkadaş kutusu: istekler arkadaşın kapalıyken de bekler */export const KUTU=TEST?Q.get('kutu'):'wss://barut-hatti-dost.novawebtr.workers.dev/dost/';
export const TOUCH=APP==='android'||matchMedia('(pointer:coarse)').matches||Q.has('dokun');
export const BINDS={fwd:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',crouch:'ControlLeft',walk:'AltLeft',sprint:'ShiftLeft',prone:'KeyC',sho:'KeyH',cam:'KeyP',blindf:'KeyU',mark:'Mouse1',reload:'KeyR',use:'KeyE',last:'KeyQ',drop:'KeyG',buy:'KeyB',lnL:'KeyZ',lnR:'KeyX',insp:'KeyF',ord:'KeyV',score:'Tab',chat:'KeyT',map:'KeyM',heal:'KeyN',dans:'KeyJ',yet:'Digit6',odul:'Digit7',foto:'KeyO',s1:'Digit1',s2:'Digit2',s3:'Digit3',s4:'Digit4',s5:'Digit5'};
export const BINDN={fwd:'İleri',back:'Geri',left:'Sola',right:'Sağa',jump:'Zıpla',crouch:'Eğil',walk:'Sessiz yürü',sprint:'Depar, dürbünde nefes tut',prone:'Yat',sho:'Omuz değiştir',cam:'Kamera: 1. ya da 3. şahıs',blindf:'Köşeden silah uzat',mark:'Takıma işaret ver',reload:'Şarjör değiştir',use:'Kullan, bomba kur, çöz',last:'Önceki silah',drop:'Silahı bırak',buy:'Market',lnL:'Sola yaslan',lnR:'Sağa yaslan',insp:'Silahı incele',ord:'Bot emirleri',score:'Skor tablosu',chat:'Sohbet',map:'Büyük harita (battle royale)',heal:'Sağlık çantası kullan',dans:'Dans et',yet:'Sınıf yeteneği',odul:'Seri ödülünü kullan',foto:'Fotoğraf modu',s1:'Ana silah',s2:'Tabanca',s3:'Bıçak',s4:'El bombası',s5:'Bomba'};
const D={tsr:true,tum:false,spk:true,gx:{},dil:'',gyr:0,gys:1,ogr:0,oz:'',kc:true,oto:true,mus:.35,amb:true,can:true,ezan:true,out:'',yz:0,dns:'zafer',am:'yildiz',fc:'',fa:'',par:100,esy:{sk:[],kf:[],ds:[],am:[]},gv:{d:'',q:[]},bs:[],freq:[],block:[],pres:true,maps:[],fout:[],ix:{},uid:'',low:false,friends:[],recent:[],name:'',sens:1,adsS:.85,inv:false,adsT:false,croT:false,vol:.7,fov:74,q:-1,vc:0,vf:TOUCH?30:60,vk:TOUCH?1:2,auto:true,fps:false,cap:TOUCH?60:90,hand:1,
 ch:{s:7,g:5,t:2,c:'#7dffb0',dot:false,dyn:true},skin:'fabrika',mel:'bicak',w1:'ak',w2:'deagle',at:{},cls:0,binds:{...BINDS},ts:1,tsz:1,vib:true,tb:{},viz:false,tps:false,arK:1,arF:false,arY:false,
 last:{mode:'bomb',map:'toz',diff:1,limit:50,team:'r',n:5},xp:0,st:{k:0,d:0,a:0,hs:0,m:0,w:0,mvp:0,t:0,kw:{}}};
const KEY='barut-hatti-1'+(Q.get('profil')||'');
/* ayarlar iki yerde durur: tarayıcı belleği ve EXE'nin AppData'daki dosyası. Yenisi kazanır, biri silinirse öbürü kalır */
const oku=s=>{try{const v=JSON.parse(s);return v&&typeof v==='object'&&!Array.isArray(v)?v:null}catch{return null}},kopru=()=>window.chrome?.webview;
let raw={};{let a=null;try{a=oku(localStorage.getItem(KEY))}catch{}const b=APP==='exe'?oku(window.__ayar):null;raw=(a&&b?((b._t||0)>(a._t||0)?b:a):a||b)||{}}
if(raw.binds&&!raw.binds.sprint&&raw.binds.walk==='ShiftLeft'){raw.binds.walk='AltLeft';raw.binds.sprint='ShiftLeft'}
export const C={...D,...raw,ch:{...D.ch,...raw.ch},binds:{...D.binds,...raw.binds},last:{...D.last,...raw.last},st:{...D.st,...raw.st,kw:{...raw.st?.kw}},esy:{...D.esy,...raw.esy},ix:{...raw.ix}};
/* tasarruf ilk kez geldiğinde sınırsız kare 90'a iner; sonra oyuncunun seçimi geçerlidir */if(raw.tsr===undefined&&!C.cap)C.cap=90;if(!C.gx||typeof C.gx!=='object'||Array.isArray(C.gx))C.gx={};if(raw.rt===false&&!raw.gx)C.gx={yans:0,gi:0};delete C.rt;delete C.binds.tek;if(C.tb)delete C.tb.tek;
for(const k of['friends','recent','freq','fout','block','bs','maps'])C[k]=Array.isArray(C[k])?C[k]:[];C.friends=C.friends.filter(f=>f?.fc&&f.pf);if(!C.gv||typeof C.gv!=='object')C.gv={d:'',q:[]};
if(!C.uid)C.uid=[...crypto.getRandomValues(new Uint8Array(12))].map(v=>v.toString(16).padStart(2,'0')).join('');
if(!C.fa)C.fa=[...crypto.getRandomValues(new Uint8Array(16))].map(v=>v.toString(16).padStart(2,'0')).join('');
if(!C.fc)C.fc=[...crypto.getRandomValues(new Uint8Array(8))].map(v=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[v%31]).join('');if(!C.name)C.name='Oyuncu'+(100+Math.floor(Math.random()*900));
let t=0;export const saveNow=()=>{clearTimeout(t);t=0;C._t=Date.now();const s=JSON.stringify(C);try{localStorage.setItem(KEY,s)}catch{}if(APP==='exe')try{kopru()?.postMessage('ayar|'+s)}catch{}};export const save=()=>{clearTimeout(t);t=setTimeout(saveNow,150)};
addEventListener('pagehide',()=>{if(t)saveNow()});if(APP==='exe')save();
export const need=l=>150*(l-1)*l/2+100*(l-1),level=(x=C.xp)=>{let l=1;while(need(l+1)<=x)l++;return l};
const KN={Space:'Boşluk',ControlLeft:'Sol Ctrl',ControlRight:'Sağ Ctrl',ShiftLeft:'Sol Shift',ShiftRight:'Sağ Shift',AltLeft:'Sol Alt',Tab:'Tab',Enter:'Enter',CapsLock:'Caps Lock',ArrowUp:'Yukarı ok',ArrowDown:'Aşağı ok',ArrowLeft:'Sol ok',ArrowRight:'Sağ ok',Mouse1:'Orta tuş',Mouse3:'Fare 4',Mouse4:'Fare 5',Backspace:'Geri sil'};
export const keyN=c=>KN[c]||String(c).replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
