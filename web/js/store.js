// Ayarlar, tuşlar, seviye ve istatistikler. Cihazda saklanır, hiçbir yere gönderilmez.
const Q=new URLSearchParams(location.search);
export const APP=Q.get('app')||'web',TEST=Q.get('test');
export const TOUCH=APP==='android'||matchMedia('(pointer:coarse)').matches||Q.has('dokun');
export const BINDS={fwd:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',crouch:'ControlLeft',walk:'ShiftLeft',reload:'KeyR',use:'KeyE',last:'KeyQ',drop:'KeyG',buy:'KeyB',lnL:'KeyZ',lnR:'KeyX',insp:'KeyF',ord:'KeyV',score:'Tab',chat:'KeyT',s1:'Digit1',s2:'Digit2',s3:'Digit3',s4:'Digit4',s5:'Digit5'};
export const BINDN={fwd:'İleri',back:'Geri',left:'Sola',right:'Sağa',jump:'Zıpla',crouch:'Eğil',walk:'Sessiz yürü',reload:'Şarjör değiştir',use:'Kullan, bomba kur, çöz',last:'Önceki silah',drop:'Silahı bırak',buy:'Market',lnL:'Sola yaslan',lnR:'Sağa yaslan',insp:'Silahı incele',ord:'Bot emirleri',score:'Skor tablosu',chat:'Sohbet',s1:'Ana silah',s2:'Tabanca',s3:'Bıçak',s4:'El bombası',s5:'Bomba'};
const D={name:'',sens:1,adsS:.85,inv:false,adsT:false,croT:false,vol:.7,fov:74,q:-1,auto:true,fps:false,cap:TOUCH?60:0,hand:1,
 ch:{s:7,g:5,t:2,c:'#7dffb0',dot:false,dyn:true},skin:'fabrika',mel:'bicak',w1:'ak',w2:'deagle',binds:{...BINDS},ts:1,tsz:1,vib:true,
 last:{mode:'bomb',map:'toz',diff:1,limit:50,team:'r',n:5},xp:0,st:{k:0,d:0,a:0,hs:0,m:0,w:0,mvp:0,t:0,kw:{}}};
const KEY='barut-hatti-1'+(Q.get('profil')||'');
let raw={};try{raw=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
export const C={...D,...raw,ch:{...D.ch,...raw.ch},binds:{...D.binds,...raw.binds},last:{...D.last,...raw.last},st:{...D.st,...raw.st,kw:{...raw.st?.kw}}};
if(!C.name)C.name='Oyuncu'+(100+Math.floor(Math.random()*900));
let t=0;export const save=()=>{clearTimeout(t);t=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(C))}catch{}},150)};
export const need=l=>150*(l-1)*l/2+100*(l-1),level=(x=C.xp)=>{let l=1;while(need(l+1)<=x)l++;return l};
const KN={Space:'Boşluk',ControlLeft:'Sol Ctrl',ControlRight:'Sağ Ctrl',ShiftLeft:'Sol Shift',ShiftRight:'Sağ Shift',AltLeft:'Sol Alt',Tab:'Tab',Enter:'Enter',CapsLock:'Caps Lock',ArrowUp:'Yukarı ok',ArrowDown:'Aşağı ok',ArrowLeft:'Sol ok',ArrowRight:'Sağ ok',Mouse1:'Orta tuş',Mouse3:'Fare 4',Mouse4:'Fare 5',Backspace:'Geri sil'};
export const keyN=c=>KN[c]||String(c).replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
