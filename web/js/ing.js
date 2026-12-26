// İngilizce: oyun Türkçe yazar, bu katman ekrana gelen yazıyı sözlükten çevirir. Kapalıyken hiçbir şey yüklenmez.
import {C} from './store.js';
import {dil} from './ses.js';
let T=null,S=[],P=null;const H=new Map(),EN=new Set(),TR=/[A-Za-zÇĞİÖŞÜçğıöşü]{2}|\d['’][ea]/,qu=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export const kalan=new Set();
const doldur=(t,L)=>{let i=0;return t.replace(/\{\}/g,()=>cev(L[i++]||''))};
export function cev(s){if(!T||!s||!TR.test(s))return s;const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),k=m[2].replace(/\s+/g,' ');if(EN.has(k))return s;let r=H.get(k);if(r===undefined){r=bul(k);if(H.size>4000)H.clear();H.set(k,r);if(r!==k&&EN.size<9000&&!T.has(r))EN.add(r);if(/[çğıöşüÇĞİÖŞÜ]/.test(r)&&kalan.size<400)kalan.add(k)}return r===k?s:m[1]+r+m[3]}
function bul(k){const t=T.get(k);if(t!==undefined)return t;for(const[re,e]of S){const m=re.exec(k);if(m)return doldur(e,m.slice(1))}return k.replace(P,q=>T.get(q))}
const AT=['placeholder','aria-label','title'];
function gez(n){if(n.nodeType===3){const p=n.parentElement;if(!p||p.closest('[data-ham],script,style'))return;const v=n.data,c=cev(v);if(c!==v)n.data=c;return}if(n.nodeType!==1||n.closest('[data-ham]'))return;const w=document.createTreeWalker(n,5);let q=n;do{if(q.nodeType===3){if(!/^(SCRIPT|STYLE)$/.test(q.parentElement?.tagName)&&!q.parentElement?.closest('[data-ham]')){const c=cev(q.data);if(c!==q.data)q.data=c}}else for(const a of AT){const v=q.getAttribute(a);if(v){const c=cev(v);if(c!==v)q.setAttribute(a,c)}}}while(q=w.nextNode())}
export async function dilAc(){if(C.dil!=='en')return;const L=(await import('./ingd.js')).default;T=new Map(L.filter(q=>!q[0].includes('{}')));
 S=L.filter(q=>q[0].includes('{}')).sort((a,b)=>b[0].replace(/\{\}/g,'').length-a[0].replace(/\{\}/g,'').length).map(([k,e])=>[new RegExp('^'+k.split('{}').map(qu).join('(.*?)')+'$'),e]);
 P=new RegExp('(?<![\\p{L}\\d])(?:'+[...T.keys()].filter(k=>k.length>2&&k!=='can').sort((a,b)=>b.length-a.length).map(qu).join('|')+')(?![\\p{L}])','gu');
 dil.c=cev;document.documentElement.lang='en';const f=CanvasRenderingContext2D.prototype,o=f.fillText,m=f.measureText;f.fillText=function(t,...a){return o.call(this,cev(''+t),...a)};f.measureText=function(t){return m.call(this,cev(''+t))};
 gez(document.body);new MutationObserver(R=>{for(const r of R)if(r.type==='childList')r.addedNodes.forEach(gez);else if(r.type==='characterData')gez(r.target);else{const v=r.target.getAttribute(r.attributeName),c=v&&cev(v);if(c!==v&&!r.target.closest('[data-ham]'))r.target.setAttribute(r.attributeName,c)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT})}
