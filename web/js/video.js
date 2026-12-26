// Oyun görüntüsünü sesiyle birlikte videoya çeker. Arayüz videoya girmez. Dosya yalnızca cihaza kaydedilir.
import {A,initAudio} from './audio.js';
import {C} from './store.js';
let R=null,t0=0,P=[],bil=()=>{};const Bd=()=>window.BarutAndroid;
export const vidOn=()=>!!R,vidSn=()=>R?(performance.now()-t0)/1000:0,vidBil=f=>{bil=f},vidVar=()=>!!window.MediaRecorder&&!!HTMLCanvasElement.prototype.captureStream;
/* kalite: piksel başına bit. Çözünürlük 0 ise oyunun o anki boyutu */
export const VK=[['Düşük',.05],['Orta',.09],['Yüksek',.15],['En yüksek',.26]],VC=[[0,'Oyunla aynı'],[720,'720p'],[1080,'1080p'],[1440,'1440p']];
const boy=()=>{const c=document.querySelector('#c'),h=C.vc||Math.min(2160,c.height||720),w=h*(c.width||16)/(c.height||9);return[Math.round(w/2)*2,Math.round(h/2)*2]},bit=([w,h])=>Math.round(Math.max(15e5,Math.min(9e7,w*h*C.vf*(VK[C.vk]||VK[2])[1])));
export const vidMb=()=>Math.round((bit(boy())+16e4)*60/8e6);
/* görüntü sabit boyutlu bir tuvale kopyalanır: oyunun çözünürlüğü maç içinde değişse de kayıt bozulmaz */
let K=null,X=null,kt=0;
export function vidKare(){if(!K)return;const t=performance.now();if(t-kt<1000/C.vf-5)return;kt=t;const c=document.querySelector('#c'),o=c.width/c.height,k=K.width/K.height,w=o>k?K.width:K.height*o,h=o>k?K.width/o:K.height;if(Math.abs(o-k)>.02){X.fillStyle='#000';X.fillRect(0,0,K.width,K.height)}X.drawImage(c,(K.width-w)/2,(K.height-h)/2,w,h)}
export function vidAc(){if(R)return;if(!vidVar())return bil('Bu cihaz video kaydını desteklemiyor.');initAudio();const B=boy();K=document.createElement('canvas');[K.width,K.height]=B;X=K.getContext('2d',{alpha:false});X.imageSmoothingQuality='high';kt=0;const st=K.captureStream(C.vf);let d=null;if(A.ac&&A.cik){d=A.ac.createMediaStreamDestination();A.cik.connect(d);for(const t of d.stream.getAudioTracks())st.addTrack(t)}
 const L=B[0]*B[1]*C.vf>63e6?['640034','640033','64002a']:['640028'],m=[...L.map(q=>`video/mp4;codecs=avc1.${q},mp4a.40.2`),'video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(q=>MediaRecorder.isTypeSupported(q));let r;try{r=new MediaRecorder(st,{mimeType:m,videoBitsPerSecond:bit(B),audioBitsPerSecond:16e4})}catch{K=null;return bil('Video kaydı başlatılamadı.')}
 P=[];r.ondataavailable=e=>{if(e.data.size)P.push(e.data)};r.onerror=()=>{bil('Video kaydı yarıda kaldı.')};r.onstop=()=>{try{A.cik&&d&&A.cik.disconnect(d)}catch{}st.getTracks().forEach(t=>t.stop());const L=P;P=[];if(L.length)yaz(new Blob(L,{type:(m||'video/webm').split(';')[0]}))};r.start(1000);R=r;t0=performance.now();bil('Video kaydı başladı.')}
export function vidKapat(){if(!R)return;const r=R;R=K=X=null;if(r.state!=='inactive')r.stop()}
const yaz=b=>dosyaYaz(b,/mp4/.test(b.type)?'mp4':'webm','Video');
export async function dosyaYaz(b,u,N){const z=new Date(),i=n=>String(n).padStart(2,'0'),ad=`powderline-${z.getFullYear()}${i(z.getMonth()+1)}${i(z.getDate())}-${i(z.getHours())}${i(z.getMinutes())}${i(z.getSeconds())}.${u}`;
 if(Bd()?.vidAc){if(!Bd().vidAc(ad,b.type))return bil(N+' kaydedilemedi.');for(let k=0;k<b.size;k+=786432){const a=new Uint8Array(await b.slice(k,k+786432).arrayBuffer());let s='';for(let j=0;j<a.length;j+=8192)s+=String.fromCharCode(...a.subarray(j,j+8192));if(!Bd().vidYaz(btoa(s))){Bd().vidBit(false);return bil(N+' kaydedilemedi.')}}return bil(Bd().vidBit(true)?N+' galeriye kaydedildi.':N+' kaydedilemedi.')}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=ad;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);bil(N+' İndirilenler klasörüne kaydedildi.')}
