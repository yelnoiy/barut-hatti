// Silah yarışı ayarları: hangi silahlar, kaç kademe, kaç el, kademe başına leş, süre.
import {W,GG} from './data.js';
export const GK=[['Hafif makineli',k=>W[k].cat===1],['Tüfek',k=>W[k].cat===3],['Pompalı',k=>W[k].cat===2&&!!W[k].pel],['Makineli',k=>W[k].cat===2&&!W[k].pel],['Keskin nişancı',k=>W[k].cat===4],['Özel',k=>W[k].cat===5],['Tabanca',k=>W[k].cat===0]];
/* silahlar yarış sırasıyla: tabancalar sonda, en pahalısı önce */
export const GH=GK.flatMap(([,f],i)=>Object.keys(W).filter(k=>W[k].cat>=0&&W[k].slot<3&&!W[k].melee&&f(k)).sort((a,b)=>(W[a].p-W[b].p)*(i===6?-1:1)));
const VAR=GG.filter(k=>k!=='bicak'),D={n:0,o:'',t:1,r:1,s:10,x:null},sec=(v,L,d)=>L.includes(+v)?+v:d;
export const GN=[8,15,25,0],GT=[1,2,3],GR=[1,3,5],GS=[5,10,15,20,0];
/* bozuk ya da eski kayıt varsayılana döner */
export function gyF(q){q=q&&typeof q==='object'?q:D;const x=Array.isArray(q.x)?GH.filter(k=>q.x.includes(k)):null;return{n:sec(q.n,GN,0),o:q.o?'1':'',t:sec(q.t,GT,1),r:sec(q.r,GR,1),s:sec(q.s,GS,10),x:x&&x.length>2?x:null}}
export const gyL=q=>q.x||GH.filter(k=>VAR.includes(k));
export const gyAyni=(a,b)=>a.length===b.length&&a.every(k=>b.includes(k));
/* maç başında oda sahibi listeyi kurar, konuklar hazır listeyi alır */
export function gyKur(q){q=gyF(q);let L=q.x?[...q.x]:[...VAR];if(q.o)for(let i=L.length;--i>0;){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}if(q.n&&q.n<L.length+1){const m=q.n-1,A=L;L=Array.from({length:m},(_,i)=>A[Math.round(i*(A.length-1)/Math.max(1,m-1))])}return{l:L,t:q.t,r:q.r,s:q.s*60}}
export function gyOku(c){const l=Array.isArray(c?.l)?c.l.filter(k=>GH.includes(k)).slice(0,99):[];return{gg:[...(l.length?l:VAR),'bicak'],gyT:sec(c?.t,GT,1),gyR:sec(c?.r,GR,1),gyS:Math.max(0,Math.min(3600,c?c.s|0:600))}}
/* silah seçme penceresi */
export function gyPen(q,gam,esc,dis){const on=new Set(gyL(gyF(q)));return`<div class="gym"><h2>Yarıştaki silahlar</h2><p class="mu">Son kademe her zaman bıçaktır. En az üç silah seçili kalır.</p><div class="gyl">${GK.map(([n,f],i)=>{const L=GH.filter(f),s=L.filter(k=>on.has(k)).length;return`<div class="gyg"><button class="gyb" ${gam('gyk',i)} ${dis?'disabled':''} aria-pressed="${s===L.length}"><b>${n}</b><span>${s}/${L.length}</span></button><div>${L.map(k=>`<button class="${on.has(k)?'on':''}" aria-pressed="${on.has(k)}" ${gam('gyx',k)} ${dis?'disabled':''}>${esc(W[k].n)}</button>`).join('')}</div></div>`}).join('')}</div><div class="foot"><button class="btn go" ${gam('mkapa','')}>Tamam</button><button class="btn" ${gam('gyh','1')} ${dis?'disabled':''}>Hepsini seç</button><button class="btn" ${gam('gyh','')} ${dis?'disabled':''}>Varsayılana dön</button></div></div>`}
export function gySec(q,k){q=gyF(q);const s=new Set(gyL(q));if(typeof k==='number'){const L=GH.filter(GK[k][1]),h=L.every(a=>s.has(a));for(const a of L)h?s.delete(a):s.add(a)}else s.has(k)?s.delete(k):s.add(k);if(s.size<3)return q;const x=GH.filter(a=>s.has(a));return{...q,x:gyAyni(x,VAR)?null:x}}
