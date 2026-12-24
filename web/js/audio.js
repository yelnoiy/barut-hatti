// Bütün sesler çalışma anında sentezlenir; dışarıdan ses dosyası yoktur.
export const A={ac:null,vol:.7,L:[0,0,0,0]};let master,rev,wet,buf={},amb=null;
export function initAudio(){if(A.ac){if(A.ac.state==='suspended')A.ac.resume();return}try{A.ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}const c=A.ac;master=c.createGain();master.gain.value=A.vol;const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.002;cp.release.value=.16;master.connect(cp);cp.connect(c.destination);
 rev=c.createConvolver();const L=c.sampleRate*1.7,b=c.createBuffer(2,L,c.sampleRate);for(let h=0;h<2;h++){const d=b.getChannelData(h);let y=0;for(let i=0;i<L;i++){const t=i/c.sampleRate;y+=((Math.random()*2-1)-y)*(.55*Math.exp(-t*2.2)+.04);d[i]=y*Math.exp(-t*4.2)*(1+(i%Math.floor(c.sampleRate*(.071+h*.013))<90?1.6*Math.exp(-t*5):0))}for(const e of[.034,.061,.098,.142])d[Math.floor((e+h*.006)*c.sampleRate)]+=.7*Math.exp(-e*7)}rev.buffer=b;wet=c.createGain();wet.gain.value=.55;rev.connect(wet);wet.connect(master);ambience()}
export const bus=()=>master;
export const setVol=v=>{A.vol=v;if(master)master.gain.value=v};
/* örnekleri işlevle üret */
function make(n,dur,f){if(buf[n])return buf[n];const c=A.ac,sr=c.sampleRate,b=c.createBuffer(1,Math.ceil(dur*sr),sr),d=b.getChannelData(0);f(d,sr);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m>0)for(let i=0;i<d.length;i++)d[i]/=m;return buf[n]=b}
const nz=()=>Math.random()*2-1;
function gunBuf(k,w){return make('g'+k,w.sil?.42:.95,(d,sr)=>{const p=w.pw||1,sil=w.sil,big=w.cat===4||w.pel,low=sil?170:big?52:p>1.05?74:p<.8?118:92;let l1=0,l2=0,h1=0,b1=0,b2=0,ph=0;const sat=v=>Math.tanh(v*2.2);
  for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l1+=(n-l1)*(sil?.16:.34);h1+=(n-h1)*.72;const hp=n-h1;l2+=(n-l2)*.045;b1+=(nz()-b1)*.013;b2+=(b1-b2)*.2;const f=low*(1+2.6*Math.exp(-t*46));ph+=f/sr*6.28318;
   const crack=(sil?.18:1)*(hp*.9+n*.5)*Math.exp(-t*(sil?160:210)),body=l1*(sil?.75:1.5)*Math.exp(-t*(sil?34:big?17:27)),th=Math.sin(ph)*(sil?.3:1.25)*Math.exp(-t*(big?15:24)),tail=sil?l2*.5*Math.exp(-t*20):(l2*1.5+b2*5)*Math.exp(-t*(big?4.6:6.6))*Math.min(1,t*40),mech=(sil?.5:.14)*hp*(Math.exp(-((t-.034)**2)*90000)+.7*Math.exp(-((t-.062)**2)*70000));d[i]=sat(crack+body+th+tail*.8)*.9+mech}})}
const S_={
 door:[.5,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.12;d[i]=l*1.6*Math.exp(-t*30)+Math.sin(6.283*(190+90*Math.sin(t*31))*t)*.16*Math.min(1,t*20)*Math.exp(-t*7)+l*2*Math.exp(-(((t-.36)/.02)**2))}}],
 stepG:[.2,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.42;d[i]=(n-l)*.5*Math.exp(-(((t-.06)/.04)**2))+l*.5*Math.exp(-t*30)}}],
 stepW:[.2,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.1;d[i]=l*1.8*Math.exp(-t*40)+Math.sin(6.283*138*t)*.7*Math.exp(-t*34)+Math.sin(6.283*212*t)*.3*Math.exp(-t*46)}}],
 stepM:[.32,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=nz()*.5*Math.exp(-t*110)+(Math.sin(6.283*310*t)+.7*Math.sin(6.283*523*t)+.5*Math.sin(6.283*811*t))*.35*Math.exp(-t*19)}}],
 alev:[1.1,(d,sr)=>{let l=0,m=0;for(let i=0;i<d.length;i++){const t=i/sr;l+=(nz()-l)*.09;m+=(nz()-m)*.35;d[i]=(l*1.9+m*.25*(.6+.4*Math.sin(t*37)))*Math.min(1,t*9)*Math.min(1,(1.1-t)*3)}}],
 cam:[.55,(d,sr)=>{const f=[2300,3170,4210,5330,6120];for(let i=0;i<d.length;i++){const t=i/sr;let s=nz()*Math.exp(-t*26);f.forEach((q,k)=>{const u=t-k*.032;if(u>0)s+=Math.sin(6.283*q*u)*Math.exp(-u*(20+k*4))*.22});d[i]=s*.7}}],
 slide:[.6,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.18;d[i]=l*Math.min(1,t*18)*Math.exp(-t*4.5)*(1+.4*Math.sin(t*90))}}],
 climb:[.36,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.14;d[i]=l*(1.6*Math.exp(-(((t-.05)/.03)**2))+Math.exp(-(((t-.2)/.06)**2)))+n*.15*Math.exp(-(((t-.2)/.03)**2))}}],
 ping:[.18,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=Math.sin(6.283*(t<.07?1050:1500)*t)*Math.exp(-(t%.07)*26)*.8}}],
 step:[.16,(d,sr)=>{let l=0,m=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.11;m+=(n-m)*.4;d[i]=l*2.4*Math.exp(-t*48)+(n-m)*.32*Math.exp(-(((t-.035)/.022)**2))+l*Math.exp(-(((t-.06)/.024)**2))*.8}}],
 stepS:[.24,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.3;d[i]=l*(Math.exp(-(((t-.05)/.035)**2))+.7*Math.exp(-(((t-.12)/.04)**2)))*(Math.random()<.5?1:.3)}}],
 hit:[.14,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=Math.sin(6900*t)*Math.exp(-t*60)+.4*nz()*Math.exp(-t*260)}}],
 head:[.4,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=(Math.sin(11300*t)+.7*Math.sin(17700*t)+.4*Math.sin(7400*t))*Math.exp(-t*16)+nz()*Math.exp(-t*220)}}],
 flesh:[.16,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr;l+=(nz()-l)*.09;d[i]=l*3*Math.exp(-t*34)+Math.sin(540*t*Math.exp(-t*9))*Math.exp(-t*38)*.8}}],
 imp:[.16,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.5;d[i]=(n-l*.4)*Math.exp(-t*95)+l*.4*Math.exp(-t*28)}}],
 impM:[.4,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=nz()*Math.exp(-t*140)+(Math.sin(8200*t)+.6*Math.sin(13100*t)+.5*Math.sin(4700*t))*.5*Math.exp(-t*17)}}],
 mout:[.13,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=nz()*(Math.exp(-t*170)+.6*Math.exp(-((t-.05)**2)*30000))+Math.sin(3900*t)*.3*Math.exp(-t*70)}}],
 min:[.17,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.3;d[i]=l*1.3*Math.exp(-t*60)+n*Math.exp(-((t-.055)**2)*60000)+Math.sin(2300*t)*.5*Math.exp(-Math.abs(t-.055)*90)}}],
 bolt:[.24,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.45;d[i]=l*.5*Math.exp(-(((t-.04)/.03)**2))+n*Math.exp(-((t-.09)**2)*50000)+l*.5*Math.exp(-(((t-.13)/.022)**2))+(n+Math.sin(2700*t))*1.1*Math.exp(-((t-.17)**2)*36000)}}],
 shell:[.11,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=nz()*(.6*Math.exp(-t*110)+Math.exp(-((t-.05)**2)*70000))+Math.sin(3100*t)*.35*Math.exp(-Math.abs(t-.05)*110)}}],
 dry:[.05,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=nz()*Math.exp(-t*320)+Math.sin(9000*t)*.4*Math.exp(-t*160)}}],
 draw:[.22,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.25;d[i]=l*Math.exp(-(((t-.06)/.045)**2))+n*.7*Math.exp(-((t-.16)**2)*50000)}}],
 brass:[.35,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;for(const[a,g]of[[0,1],[.11,.5],[.18,.3]])if(t>a)d[i]+=(Math.sin(27000*t)+Math.sin(38100*t)*.6)*g*Math.exp(-(t-a)*75)}}],
 swing:[.26,(d,sr)=>{let l=0,m=0;for(let i=0;i<d.length;i++){const t=i/sr,e=Math.exp(-(((t-.11)/.05)**2)),n=nz();l+=(n-l)*(.05+.3*e);m+=(l-m)*.06;d[i]=(l-m)*e}}],
 stab:[.2,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr;l+=(nz()-l)*.2;d[i]=l*2*Math.exp(-t*30)+nz()*.4*Math.exp(-t*150)}}],
 boom:[2.6,(d,sr)=>{let l=0,m=0,p=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*(.35*Math.exp(-t*7)+.02);m+=(n-m)*.012;p+=(34+130*Math.exp(-t*15))/sr*6.283;d[i]=Math.tanh((l*3*Math.exp(-t*3.4)+m*9*Math.exp(-t*1.7)+Math.sin(p)*1.6*Math.exp(-t*3.2)+n*Math.exp(-t*60))*1.5)}}],
 flash:[.7,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.3;d[i]=Math.tanh((n*1.4*Math.exp(-t*50)+l*2*Math.exp(-t*12))*1.6)}}],
 smoke:[2.2,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr,n=nz();l+=(n-l)*.3;d[i]=(n-l)*.6*Math.min(1,t*30)*Math.exp(-t*1.7)}}],
 bounce:[.09,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=nz()*.6*Math.exp(-t*150)+Math.sin(5200*t)*Math.exp(-t*75)+Math.sin(1500*t)*.6*Math.exp(-t*60)}}],
 beep:[.1,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=Math.sign(Math.sin(2*Math.PI*2350*t))*.5*Math.min(1,t*400)*Math.min(1,(.1-t)*90)+Math.sin(2*Math.PI*2350*t)}}],
 ui:[.05,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=nz()*.5*Math.exp(-t*260)+Math.sin(4400*t)*Math.exp(-t*130)}}],
 cash:[.22,(d,sr)=>{for(let i=0;i<d.length;i++){const t=i/sr;d[i]=nz()*Math.exp(-t*90)+nz()*.8*Math.exp(-((t-.09)**2)*20000)+Math.sin(3300*t)*.3*Math.exp(-t*30)}}],
 body:[.5,(d,sr)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/sr;l+=(nz()-l)*.05;d[i]=l*4*(Math.exp(-t*20)+.7*Math.exp(-(((t-.2)/.04)**2)))+Math.sin(300*t)*.6*Math.exp(-t*24)}}]};
const get=n=>make(n,...S_[n]);
/* dinleyici: x,y,z,yaw */
export function listener(x,y,z,yaw,pitch=0){A.L=[x,y,z,yaw];const c=A.ac;if(!c)return;const l=c.listener,f=[-Math.sin(yaw),0,-Math.cos(yaw)];if(l.positionX){const t=c.currentTime;l.positionX.setValueAtTime(x,t);l.positionY.setValueAtTime(y,t);l.positionZ.setValueAtTime(z,t);l.forwardX.setValueAtTime(f[0],t);l.forwardY.setValueAtTime(0,t);l.forwardZ.setValueAtTime(f[2],t)}else{l.setPosition(x,y,z);l.setOrientation(...f,0,1,0)}}
function out(b,v,pos,o={}){const c=A.ac;if(!c||c.state!=='running')return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=(o.r||1)*(1+(Math.random()-.5)*(o.j??.05));g.gain.value=v;s.connect(g);let n=g,d=0;
 if(pos){d=Math.hypot(pos[0]-A.L[0],pos[1]-A.L[1],pos[2]-A.L[2]);if(d>(o.far||60))return;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(500,19000*Math.exp(-d/(o.occ?14:34))*(o.occ?.45:1));const p=c.createPanner();p.panningModel=A.hq?'HRTF':'equalpower';p.distanceModel='inverse';p.refDistance=o.ref||3;p.rolloffFactor=o.roll||1;p.positionX?(p.positionX.value=pos[0],p.positionY.value=pos[1],p.positionZ.value=pos[2]):p.setPosition(...pos);g.connect(f);f.connect(p);n=p}
 n.connect(master);if(o.rev){const w=c.createGain();w.gain.value=o.rev*(1+d/30);n.connect(w);w.connect(rev)}s.start(c.currentTime+(o.at||0)+d/340)}
export const play=(n,v=.5,pos=null,o)=>{if(A.ac)out(get(n),v,pos,o)};
export function shotSnd(k,w,pos,occ){if(!A.ac)return;if(w.melee)return play('swing',.35,pos,{r:w.two?.8:1.1});out(gunBuf(k,w),(w.sil?.34:.62+.1*(w.pw||1))*(pos?1.25:1),pos,{rev:w.sil?.12:.5,far:w.sil?26:140,ref:w.sil?2.5:7,occ,j:.04})}
export function tone(f,t,v=.12,at=0,ty='triangle',f2){const c=A.ac;if(!c||c.state!=='running')return;const o=c.createOscillator(),g=c.createGain(),n=c.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+t);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.012);g.gain.exponentialRampToValueAtTime(.0004,n+t);o.connect(g);g.connect(master);o.start(n);o.stop(n+t+.02)}
export const jingle=w=>(w===null?[440,440]:w?[392,523,659,784]:[392,330,277,247]).forEach((f,i)=>{tone(f,.55,.1,i*.15);tone(f/2,.6,.07,i*.15,'sine')});
export const ring=t=>tone(3150,Math.min(4,t*1.3),.16,0,'sine');
function ambience(){const c=A.ac,sr=c.sampleRate,L=sr*8,b=c.createBuffer(2,L,sr);for(let h=0;h<2;h++){const d=b.getChannelData(h);let l=0,m=0;for(let i=0;i<L;i++){const t=i/L,g=.55+.3*Math.sin(t*6.283*2+h)+.15*Math.sin(t*6.283*5+h*2);l+=(nz()-l)*.018;m+=(l-m)*.3;d[i]=m*3.2*g*Math.min(1,Math.min(t,1-t)*30)}}amb=c.createBufferSource();amb.buffer=b;amb.loop=true;const g=c.createGain();g.gain.value=.16;amb.connect(g);g.connect(master);amb.start()}

/* araç ve uçak motoru: tek sürekli kaynak, perdesi hıza bağlı */
let mt=null;export function motor(v,f){const c=A.ac;if(!c||c.state!=='running'||!mt&&v<=0)return;if(!mt){const g=c.createGain(),l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=420;g.gain.value=0;const o=[1,1.503,2.02].map((k,i)=>{const o=c.createOscillator();o.type=i?'square':'sawtooth';o.k=k;o.connect(l);o.start();return o});l.connect(g);g.connect(master);mt={g,o,l}}const t=c.currentTime;mt.g.gain.setTargetAtTime(v,t,.08);for(const o of mt.o)o.frequency.setTargetAtTime(f*o.k,t,.1);mt.l.frequency.setTargetAtTime(240+f*4,t,.1)}
