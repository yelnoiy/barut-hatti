// Asker parçaları: her biri tam ayrıntılı ağ, normal ve gölge hazır
import fs from 'fs';import {o,kemik,NO,tr,E} from './kisi.mjs';import {clo,K} from './mh.mjs';import {yeni,ekle,normal,sub,dot,cross,nrm,len} from './ag.mjs';
export const D=K+'g/clothes/';export const dom=w=>{const m={};for(const[b,x]of w){const k=typeof b==='number'?b:kemik(b);m[k]=(m[k]||0)+x}return+Object.entries(m).sort((a,b)=>b[1]-a[1])[0]?.[0]};
export const giysi=d=>{const q=D+d;return clo(o,q,fs.readdirSync(q).find(f=>f.endsWith('.mhclo')))};
/* baş: yüz adacıklarını 1024'lük kareye dizer */
const HB=[NO.hd,NO.nk,NO.s3,NO.clR,NO.clL];const isH=f=>f.g==='body'&&f.p.every(([i])=>tr(o.v[i])[1]>1.4&&HB.includes(dom(o.w[i])));
export const HF=o.f.filter(isH);const ada=new Map(),kok=i=>{while(ada.has(i)&&ada.get(i)!==i)i=ada.get(i);return i};for(const f of HF){const a=f.p.map(p=>p[1]);for(const i of a)if(!ada.has(i))ada.set(i,i);for(const i of a)ada.set(kok(i),kok(a[0]))}
const IS={};for(const i of ada.keys()){const k=kok(i),u=o.vt[i],b=IS[k]||(IS[k]=[9,9,-9,-9]);b[0]=Math.min(b[0],u[0]);b[1]=Math.min(b[1],u[1]);b[2]=Math.max(b[2],u[0]);b[3]=Math.max(b[3],u[1])}
export const YER=[];{const L=Object.entries(IS).sort((a,b)=>(b[1][3]-b[1][1])-(a[1][3]-a[1][1]));let s=6;for(;s>.5;s*=.97){let x=0,y=0,h=0,ok=1;YER.length=0;for(const[k,b]of L){const w=(b[2]-b[0])*s+.012,q=(b[3]-b[1])*s+.012;if(x+w>1){x=0;y+=h;h=0}if(y+q>.9||w>1){ok=0;break}YER.push({k:+k,b,x:x+.006,y:y+.006,s});x+=w;h=Math.max(h,q)}if(ok)break}}
const YM=new Map(YER.map(y=>[y.k,y]));export const huv=i=>{const y=YM.get(kok(i)),u=o.vt[i];return[y.x+(u[0]-y.b[0])*y.s,y.y+(u[1]-y.b[1])*y.s]};
/* göz karesi: sağ altta .9-1 */
export const guv=(i,sag)=>{const u=o.vt[i],a=sag?[.787978,.931566]:[.760085,.931566];return[.905+(u[0]-a[0])/.02535*.09,.905+(u[1]-a[1])/.02544*.09]};
export const NRMV=(()=>{const n=o.v.map(()=>[0,0,0]);for(const f of o.f)if(f.g==='body'){const p=f.p.map(q=>o.v[q[0]]),x=cross(sub(p[2],p[0]),sub(p[3]||p[1],p[1]));for(const[i]of f.p)for(let k=0;k<3;k++)n[i][k]+=x[k]}return n.map(nrm)})();
export function bas(A,del=new Set()){const t=(m,f,uv)=>{const mp=new Map();ekle(A,{v:o.v,vt:new Proxy([],{get:(_,i)=>i==='length'?1e9:uv(+i)}),f,w:o.w},{tr,mat:m})};t(0,HF.filter(f=>!f.p.every(([i])=>del.has(i))),huv);t(11,o.f.filter(f=>f.g==='helper-r-eye'),i=>guv(i,1));t(11,o.f.filter(f=>f.g==='helper-l-eye'),i=>guv(i,0));return A}
/* baştan şişirilmiş örtü (balaklava): yüz açıklığı bırakır */
export function ortu(A,kal=.06,mat=9,ac=p=>0){const m={v:o.v.map((p,i)=>p.map((x,k)=>x+NRMV[i][k]*kal)),vt:o.vt,w:o.w};const F=HF.filter(f=>f.p.every(([i])=>{const p=tr(o.v[i]);return!ac(p)&&!ic.has(i)}));return ekle(A,{...m,f:F},{tr,uv:()=>[0,0],mat})}
const ic=new Set();/* ağız içi ve kulak kıvrımı değil: yalnız dış yüz */for(const f of HF)for(const[i,t]of f.p){const y=YM.get(kok(t));if((y.b[2]-y.b[0])*(y.b[3]-y.b[1])<.004)ic.add(i)}
if(process.argv[1]?.endsWith('parca.mjs')){console.log(YER.map(y=>[y.x,y.y,(y.b[2]-y.b[0])*y.s,(y.b[3]-y.b[1])*y.s].map(v=>v.toFixed(2)).join(' ')),YER[0].s,HF.length);fs.writeFileSync('yap/yer.json',JSON.stringify(YER))}
/* yüz dokusunda burun çizgisi */
if(process.argv[1]?.endsWith('parca.mjs')){const y=YER[0],L=[];for(const f of HF)for(const[i,t]of f.p)if(kok(t)===y.k&&Math.abs(o.v[i][0])<.002)L.push(huv(t)[1]);L.sort((a,b)=>a-b);console.log('eksen',L[0],L[L.length>>1],L.at(-1),L.length);fs.writeFileSync('yap/eksen.json',JSON.stringify(L[L.length>>1]))}
