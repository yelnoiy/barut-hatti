// Müzik ve ortam sesleri: ikisi de çalışırken sentezlenir. Müzik katmanları çatışmaya göre açılıp kapanır.
import {A,bus,tone,play} from './audio.js';
import {C} from './store.js';
import {S,MD} from './game.js';
import {MAP,MID,roofAt} from './world.js';
import {G} from './gfx.js';
import {NIGHT} from './maps2.js';
let mg=null,lp,nx=0,st=0,I=0,nb=null,rn=null,rg=null,at=3;const R=Math.random,F=m=>440*2**((m-69)/12),cl=(v,a,b)=>v<a?a:v>b?b:v;
const AK=[[45,57,61,64],[45,57,61,64],[46,58,62,65],[43,55,58,62],[45,57,61,64],[50,57,62,65],[46,58,62,65],[45,57,61,64]],EZ=[69,70,73,74,76,77,79,81];/* la hicaz */
function kur(){const c=A.ac;mg=c.createGain();mg.gain.value=0;lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=600;lp.connect(mg);mg.connect(bus());nb=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;nx=c.currentTime+.1}
function nota(f,t,l,v,ty,o,at=.01,det=0){const c=A.ac,q=c.createOscillator(),g=c.createGain();q.type=ty;q.frequency.value=f;q.detune.value=det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0003,t+l);q.connect(g);g.connect(o);q.start(t);q.stop(t+l+.05);return q}
function zil(t,l,v,hp){const c=A.ac,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=nb;s.loop=true;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0003,t+l);s.connect(f);f.connect(g);g.connect(mg);s.start(t,R()*.8);s.stop(t+l+.02)}
const dum=(t,v,f=52)=>{const o=nota(f,t,.34,v,'sine',mg,.004);o.frequency.setValueAtTime(f*2.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.09)},tek=(t,v)=>{zil(t,.07,v*.5,2400);nota(410,t,.07,v*.4,'triangle',mg,.002)};
let mel=4;function adim(t,menu){const b=Math.floor(st/16)%AK.length,s=st%16,A_=AK[b],sn=60/92/4;if(s===0)for(const[i,n]of A_.entries())for(const d of[-6,6])nota(F(n),t,16*sn*1.15,(i?.05:.09),'sawtooth',lp,.7,d);
 if(menu){if(s%4===0&&R()<.62||s%4===2&&R()<.22){mel=cl(mel+(R()*5|0)-2,0,7);nota(F(EZ[mel]),t,1.5,.1,'triangle',mg,.006);nota(F(EZ[mel])*2,t,.5,.022,'triangle',mg,.004)}if(s===0)dum(t,.22);if(s===6||s===12)tek(t,.09)}
 else{if(I>.3&&s%4===0)nota(F(A_[0]-12+(s===12&&R()<.4?1:0)),t,sn*3.4,.2*I+.06,'triangle',mg,.01);/* düm tek: 4/4 */if(I>.42){if(s===0||s===10)dum(t,.34*I);if(s===4||s===12||I>.7&&s===7)tek(t,.2*I)}if(I>.6&&s%2)zil(t,.04,.055*I,6500);if(I>.78&&s%2===0)nota(F(A_[1]+(s%8===6?1:0)),t,sn*1.5,.07,'square',lp,.004)}}
/* gerilim 0-1 */
function gerilim(){const e=S.me;if(!e||S.phase==='freeze')return.22;if(S.phase==='over'||S.phase==='done')return.12;let v=.3;if(S.time-(e.hT||-99)<6)v=.85;if(S.time-(e.fired||-99)<4)v=Math.max(v,.8);for(const n of S.noises)if(S.time-n.t<1&&Math.hypot(n.x-e.x,n.z-e.z)<35&&n.r>30){v=Math.max(v,.62);break}if(S.plant)v=Math.max(v,S.tm<15?1:.75);if(MD().rounds&&S.ents.filter(q=>q.alive&&q.g===e.g).length===1&&S.ents.length>3)v=Math.max(v,.7);if(!e.alive)v=.25;return v}
const KAPALI=/banka|metro|hangar|gemi|avm|hastane|hapishane|sak|yeralti|nukleer/,DENIZ=/liman|ada|kopru|gemi|arena/,AGAC=/orman|koy|kale|lunapark|ada/;
function yagmur(v){const c=A.ac;if(v>0&&!rn){rn=c.createBufferSource();rn.buffer=nb;rn.loop=true;rg=c.createGain();rg.gain.value=0;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=.35;rn.connect(f);f.connect(rg);rg.connect(bus());rn.start()}if(rg)rg.gain.setTargetAtTime(v,c.currentTime,.4)}
function ortam(menu){const id=MID+' '+(MAP.like||''),gc=!!G.sky?.st,ic=KAPALI.test(id),r=R(),x=(R()-.5)*50,p=[A.L[0]+x,A.L[1]+8,A.L[2]+(R()-.5)*50],v=menu?.5:1;
 if(ic){if(r<.5)tone(900+R()*500,.09,.018*v,0,'sine',500);else tone(48+R()*20,2.2,.03*v,0,'sine');return 3+R()*6}
 if(gc){for(let i=0;i<5;i++)tone(4200+R()*200,.035,.011*v,i*.07,'sine');if(r<.12)[0,.5].forEach(t=>tone(390,.35,.016*v,t,'sine',330));return 1.2+R()*2.4}
 if(DENIZ.test(id)&&r<.55){const f=1300+R()*300;for(let i=0;i<3;i++)tone(f,.2,.016*v,i*.27,'sawtooth',f*.62);return 5+R()*9}
 if(AGAC.test(id)||r<.35){const f=2300+R()*1600,n=2+R()*4|0;for(let i=0;i<n;i++)tone(f+R()*500,.07,.02*v,i*.11,'sine',f*(R()<.5?1.3:.8));return 2+R()*5}
 if(r<.6&&!menu&&!MD().br)play('boom',.05,p,{far:90,r:.6});return 6+R()*9}
export function musStep(dt,menu){const c=A.ac;if(!c||c.state!=='running'||!bus())return;if(!mg)kur();const on=C.mus>0&&S.mode!=='range'||menu&&C.mus>0,t=c.currentTime;I+=((menu?.2:gerilim())-I)*Math.min(1,dt*(I<.5?1.6:.5));mg.gain.setTargetAtTime(on?C.mus*C.mus*(menu?.95:.7):0,t,.3);lp.frequency.setTargetAtTime(menu?700:260+1500*I*I,t,.3);if(nx<t)nx=t+.05;if(on)while(nx<t+.18){adim(nx,menu);nx+=60/92/4*(st%2?.94:1.06);st++}
 const wet=G.sky&&(S.cfgX?.wx||MAP?.wx)==='yagmur'&&C.amb;yagmur(wet?(roofAt(A.L[0],A.L[2])?.03:.085):0);if(C.amb&&(at-=dt)<=0)at=ortam(menu)}
export const musI=()=>I;
