// models.bin + models.js üretir: askerler (3 ayrıntı düzeyi), birinci şahıs eller, animasyonlar
import fs from 'fs';import {o,kemik,NO,AD,tr,E} from './kisi.mjs';import {kes,kivrim,yeni,ekle,normal,sadele,golge,yaz,Kutu,sub,dot,nrm,agac} from './ag.mjs';import {D,giysi,bas,ortu,HF,NRMV,dom,huv} from './parca.mjs';import {el,elk,poz,EK,EF,UC} from './el.mjs';import {hepsi,KEM} from './anim.mjs';import {POZ} from './poz.mjs';import {Worker,isMainThread,parentPort,workerData} from 'worker_threads';
const var_=d=>fs.existsSync(D+d)&&fs.readdirSync(D+d).some(f=>f.endsWith('.mhclo')&&fs.statSync(D+d+'/'+f).size)&&fs.readdirSync(D+d).some(f=>f.endsWith('.obj')&&fs.statSync(D+d+'/'+f).size);
const YU=([u,v])=>[u*.5,(1-v)],YV=([u,v])=>[.5+u*.5,1-v],Y0=()=>[0,0];
const ch=n=>[...n];
/* eldiven/el parçalarında parmakları poza sokar; sol taraf aynalanır */
export function elle(m,F,mat,A,uv=Y0){for(const s of['R','L']){const mir=p=>s==='L'?[-p[0],p[1],p[2]]:p,P=el((s==='R'?POZ.kabza:POZ.destek).p),W=m.v.map((_,i)=>{const w={};let t=0;for(const[b,x]of m.w[i])if(b.endsWith('.'+s)){const k=elk(b);w[k]=(w[k]||0)+x;t+=x}return t>.01?Object.entries(w).map(([k,x])=>[+k,x/t]):null});
 const v=m.v.map((p,i)=>{const q=tr(p);if(!W[i]||(s==='R')!==(q[0]>0))return q;return mir(poz(mir(q),W[i],P))});ekle(A,{v,vt:m.vt,f:m.f,w:m.w},{tr:p=>p,uv,mat,F:f=>F(f)&&(s==='R')===(tr(m.v[f.p[0][0]])[0]>0)})}}
const T0=Date.now(),log=(...a)=>console.log(((Date.now()-T0)/1000).toFixed(1)+' sn',...a);
export function asker(t){const L=[],par=(fn,k)=>{const A=yeni();fn(A);normal(A);L.push([A,k]);return A};const del=new Set(),ct=t==='ct';
 const g=(d,mat,k,uv=Y0,F)=>{const c=giysi(d);for(const x of c.del)del.add(x);return par(A=>ekle(A,c,{tr,mat:typeof mat==='function'?(i=>mat(tr(c.v[i]))):mat,uv,F:F?f=>F(f.p.map(q=>tr(c.v[q[0]]))):undefined}),k)};
 const zm=t==='z',gom=!ct&&var_('elvs_male_shirt_untucked_bd1')&&var_('mindfront_male_trousers_1');
 if(gom){g('elvs_male_shirt_untucked_bd1',1,1);g('mindfront_male_trousers_1',2,1.4)}else g('elvs_male_coveralls_1',p=>p[1]>1.0?1:2,1);
 if(!zm)g('mindfront_tactical_vest_male',3,ct?1:.8,YV);
 {const b=giysi('mindfront_shoes_biker_boots_male');par(A=>ekle(A,b,{tr,mat:4,uv:Y0}),.7)}
 if(ct){const c=giysi('toigo_gloves_short');par(A=>elle(c,()=>1,5,A),1.2);g('mindfront_helmet_kz45',p=>p[1]>1.655&&Math.abs(p[2]+.02)<.2?6:8,.9);g('punkduck_wireless_headset',8,.8)}
 else{const c=giysi('learning_mma_fighting_gloves');if(zm)c.del=new Set();else par(A=>elle(c,()=>1,5,A),1);par(A=>elle({v:o.v,vt:o.vt,w:o.w,f:o.f},f=>f.g==='body'&&f.p.every(([i])=>/^(finger|wrist|metacarpal|lowerarm02)/.test([...o.w[i]].sort((a,b)=>b[1]-a[1])[0]?.[0]||'')&&!c.del.has(i)),0,A,()=>[.45,.03]),1.1);if(!zm){
  par(A=>{ortu(A,.045,9,p=>p[1]<1.47);kes(A,p=>p[2]>-.06?1:Math.max(Math.abs(p[1]-1.659-Math.abs(p[0])*.05)/.021,Math.abs(p[0])/.068)-1)},1.2);par(A=>{const n=(p,i)=>{const q=tr(o.v[i]),a=Math.atan2(q[0],-q[2]);return .16+.09*Math.sin(a*3+q[1]*70)+.05*Math.sin(a*7-q[1]*50)};ekle(A,{v:o.v.map((p,i)=>p.map((x,k)=>x+NRMV[i][k]*n(p,i))),vt:o.vt,w:o.w,f:HF},{tr,uv:Y0,mat:10});kes(A,p=>Math.min((p[1]-1.455)/.1,(1.565-Math.max(0,-p[2]-.02)*.45-p[1])/.1))},1.2)}}
 par(A=>bas(A,new Set([...del].filter(i=>tr(o.v[i])[1]<1.5))),1.6);{const A=L.at(-1)[0];A.U=A.U.map(YU)}
 for(const[A]of L){A.T=A.T.filter(x=>x)} log(t,'parça',L.map(([A])=>A.T.length).join(' '));
 // ortak gölge
 const tP=[],tT=[];for(const[A]of L){const b=tP.length;tP.push(...A.P);for(const q of A.T)tT.push(q.map(i=>i+b))}const bv=agac(tP,tT);for(const[A]of L){golge(A,.22,.003,bv);kivrim(A,A.M[0]===0?0:1.5)}
 log(t,'gölge');return L}
export const birles=L=>{const A=yeni();A.N=[];A.O=[];for(const B of L){const b=A.P.length;for(const k of['P','U','M','W','N','O'])A[k].push(...B[k]);for(const p of B.pi)A.pi.push(p+A.np);A.np+=B.np;for(const t of B.T)A.T.push(t.map(i=>i+b))}return A};
const yuz=(p,m)=>m===0&&p[1]>1.6&&p[2]<-.08?6:m===11?20:p[1]>1.6?1.6:1;
export const seviye=(L,top)=>{const s=L.reduce((a,[A,k])=>a+A.T.length*k,0);return birles(L.map(([A,k])=>{const h=Math.min(A.T.length,Math.max(24,Math.round(A.T.length*k*top/s)));return h>=A.T.length?A:sadele(A,h,{onem:yuz})}))};
/* birinci şahıs: bilek kökenli, 16 kemikli el; +Z dirseğe bakan kol */
function eller(t){const ct=t==='ct',A=yeni();const s=p=>tr(p);const R=m=>f=>f.p.every(([i])=>tr(m.v[i])[0]>0);const W=m=>i=>{const w={};for(const[b,x]of m.w[i]){const k=elk(b);w[k]=(w[k]||0)+x}return Object.entries(w).map(([k,x])=>[+k,x])};
 if(ct){const c=giysi('toigo_gloves_short');ekle(A,c,{tr:s,mat:5,uv:Y0,F:R(c),w:W(c)})}else{const c=giysi('learning_mma_fighting_gloves');ekle(A,c,{tr:s,mat:5,uv:Y0,F:R(c),w:W(c)});ekle(A,{v:o.v,vt:o.vt,w:o.w,f:o.f},{tr:s,mat:0,uv:()=>[.45,.03],w:W(o),F:f=>f.g==='body'&&R(o)(f)&&f.p.every(([i])=>/^(finger|wrist|metacarpal|lowerarm02)/.test([...o.w[i]].sort((a,b)=>b[1]-a[1])[0]?.[0]||'')&&!c.del.has(i))})}
 {const y=nrm(sub(E.foR,E.haR));kes(A,p=>.02-dot(sub(p,E.haR),y))}normal(A);golge(A,.05,.001);kivrim(A,.8);A.P=A.P.map(p=>sub(p,EK[0]));return A}
function kol(t){const ct=t==='ct',A=yeni(),c=giysi(!ct&&var_('elvs_male_shirt_untucked_bd1')?'elvs_male_shirt_untucked_bd1':'elvs_male_coveralls_1');const z=nrm(sub(E.foR,E.haR)),y=nrm([0-z[0]*z[1],1-z[1]*z[1],0-z[2]*z[1]]),x=[y[1]*z[2]-y[2]*z[1],y[2]*z[0]-y[0]*z[2],y[0]*z[1]-y[1]*z[0]];
 const loc=p=>{const q=sub(tr(p),E.haR);return[dot(q,x),dot(q,y),dot(q,z)]};ekle(A,c,{tr:loc,mat:1,uv:Y0,F:f=>f.p.every(([i])=>{const p=tr(c.v[i]);if(p[0]<.2)return 0;const q=loc(c.v[i]);return q[2]>-.06&&q[2]<.36&&Math.hypot(q[0],q[1])<.14}),w:()=>[[0,1]]});normal(A);golge(A,.06,.002);kivrim(A,1.6);return A}
if(!isMainThread){const{t,LV}=workerData,L=asker(t);parentPort.postMessage(LV.map(([a,n])=>[a,seviye(L,n)]))}
else if(process.argv[1].endsWith('uret.mjs')){const hizli=process.argv.includes('hizli');const K=new Kutu(),M={};const kb=b=>typeof b==='number'?b:kemik(b);
 const IS=['ct','t','z'].map(t=>new Promise((c,h)=>{const w=new Worker(new URL(import.meta.url),{argv:process.argv.slice(2),workerData:{t,LV:hizli?[['',36000]]:[['',t==='z'?26000:38000],['Lo',t==='z'?8000:11000],['Xs',3200]]}});w.on('message',c);w.on('error',h)}));
 for(const t of['ct','t','z']){for(const[a,A]of await IS['ct t z'.split(' ').indexOf(t)]){M[t+a]=yaz(K,A,2,kb);log(t+a,A.P.length,A.T.length)}if(hizli){M[t+'Lo']=M[t+'Xs']=M[t]}
  if(t==='z')continue;const A=eller(t);M['el'+t]=yaz(K,A,.25,b=>b);const S=kol(t);M['kol'+t]=yaz(K,sadele(S,Math.min(S.T.length,5200)),.5);if(!hizli){M['el'+t+'l']=yaz(K,sadele(A,1700),.25,b=>b);M['kol'+t+'l']=yaz(K,sadele(S,900),.5)}else{M['el'+t+'l']=M['el'+t];M['kol'+t+'l']=M['kol'+t]}log('el',A.T.length,'kol',S.T.length)}
 // animasyonlar
 const O=hepsi(),AN={},ADM={yur:1.4,kos:2.3,kosu:2.6,dep:3.3,geri:1.1,sol:1,sag:1,comy:1.35,sur:.95,zyur:1.21,zkos:2.6};for(const a in O){const c=O[a],q=new Int16Array(c.N*KEM.length*4),p=new Float32Array(c.N*3);let ref=null;c.F.forEach((f,i)=>{KEM.forEach((k,b)=>{let x=f.q[k];const r=ref?ref[b]:[0,0,0,1];if(x.reduce((s,v,j)=>s+v*r[j],0)<0)x=x.map(v=>-v);f.q[k]=x;q.set(x.map(v=>Math.round(v*32767)),(i*KEM.length+b)*4)});ref=KEM.map(k=>f.q[k]);p.set(f.p,i*3)});AN[a]={n:c.N,T:+c.T.toFixed(3),d:c.tur==='t'?0:1,adim:ADM[a]||0,yer:+c.yer.toFixed(3),q:K.ek(q),p:K.ek(p)}}
 const r=v=>v.map(x=>+x.toFixed(4)),J={models:M,AD,E:Object.fromEntries(Object.entries(E).map(([k,v])=>[k,r(v)])),KEM,anim:AN,el:{k:EK.map(e=>r(sub(e,EK[0]))),f:r(EF.f),n:r(EF.n)},poz:{}};
 const AX=(await import('./el.mjs')).AX;J.el.ax=AX.map(r);J.poz=POZ;
 const out=process.argv[2];fs.writeFileSync(out+'/models.bin',K.bit());fs.writeFileSync(out+'/js/models.js','// tools/modeller/uret.mjs üretir, elle düzenlemeyin\nexport default '+JSON.stringify(J)+'\n');log('bitti',(K.o/1e6).toFixed(2)+' MB')}
