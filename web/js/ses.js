// Spiker ve konuşan botlar: cihazın kendi ses motoru okur, dosya yoktur. Android'de köprü üzerinden çalışır.
import {C} from './store.js';
export const dil={c:t=>t};let v=null,son=0;
const sec=()=>{const L=speechSynthesis.getVoices(),d=C.dil==='en'?'en':'tr',U=L.filter(q=>q.lang.toLowerCase().startsWith(d));v=U.find(q=>q.localService)||U[0]||null};
if('speechSynthesis'in window)speechSynthesis.addEventListener?.('voiceschanged',()=>{v=null});
export const sesVar=()=>{if(window.BarutAndroid?.soyle)return true;if(!('speechSynthesis'in window))return false;if(!v)sec();return!!v};
/* o: p perde, h hız, on: öncekini keser, tel: telsiz (daha kısık) */
export function soyle(t,o={}){if(!C.spk||document.hidden||C.vol<=0)return;t=dil.c(t);const n=performance.now();if(!o.on&&n<son)return;son=n+500+t.length*62;const p=o.p||1,h=o.h||1.12,ses=Math.min(1,C.vol*(o.tel?.75:1.2));
 if(window.BarutAndroid?.soyle){try{window.BarutAndroid.soyle(t,p,h,ses,C.dil==='en'?'en':'tr')}catch{}return}if(!sesVar())return;if(o.on)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.pitch=p;u.rate=h;u.volume=ses;speechSynthesis.speak(u)}
