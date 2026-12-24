// Sürüm denetimi: açılışta GitHub'daki son sürüme bakar. Android'de paket indirilip sistemin kurma ekranına verilir.
import {APP} from './store.js';
export const VERS='2.2.0',UP={st:'',v:'',msg:'',url:'',sha:'',ui(){}};
const API='https://api.github.com/repos/yelnoiy/barut-hatti/releases/latest',REL='https://github.com/yelnoiy/barut-hatti/releases/';
export const newer=(a,b)=>{const p=s=>String(s).replace(/^v/,'').split('.').map(n=>parseInt(n)||0),x=p(a),y=p(b);for(let i=0;i<3;i++)if((x[i]||0)!==(y[i]||0))return(x[i]||0)>(y[i]||0);return false};
const set=(st,msg)=>{UP.st=st;UP.msg=msg;UP.ui()};
export async function checkUpdate(){if(APP==='web')return;try{const r=await fetch(API,{headers:{Accept:'application/vnd.github+json'}});if(!r.ok)return;const j=await r.json();if(!newer(j.tag_name,VERS))return;const a=(j.assets||[]).find(a=>/\.apk$/i.test(a.name));UP.v=String(j.tag_name).slice(0,20);UP.url=a?String(a.browser_download_url):'';UP.sha=/^sha256:[0-9a-f]{64}$/.test(a?.digest||'')?a.digest.slice(7):'';if(APP==='android'&&(!UP.url.startsWith(REL+'download/')||!UP.sha))return;set('var',APP==='android'?`${Math.round((a.size||0)/1048576*10)/10} MB indirilecek, sonra Android kurma onayı isteyecek.`:'İndirme sayfasından yeni EXE dosyasını alabilirsin.')}catch{}}
export function startUpdate(){if(APP==='android'){set('iniyor','İndirme başlıyor.');window.BarutAndroid?.update?.(UP.url,UP.sha)}else window.chrome?.webview?.postMessage('surum')}
window.__update=(s,m)=>{if(s==='iniyor')set('iniyor','İndiriliyor: %'+m);else if(s==='kur')set('iniyor','İndi. Android\'in kurma onayını bekliyor.');else if(s==='izin')set('var','Android önce bu uygulamaya kurma izni istiyor. İzni verip yeniden Güncelle düğmesine bas.');else set('hata',String(m||'Bilinmeyen hata.').slice(0,160))};
