import fs from 'fs';import {MeshoptDecoder as MD} from '../ucuncu/mo.mjs';
/* EXT_meshopt_compression: sıkışık görünümleri açar */
function ac(j){j.vb=j.bufferViews.map(v=>{const e=v.extensions?.EXT_meshopt_compression||v.extensions?.KHR_meshopt_compression;if(!e)return j.bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);const t=new Uint8Array(e.count*e.byteStride);MD.decodeGltfBuffer(t,e.count,e.byteStride,new Uint8Array(j.bin.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength)),e.mode,e.filter);v.byteStride=e.byteStride;return Buffer.from(t.buffer)});return j}

export const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
export const qc=a=>[-a[0],-a[1],-a[2],a[3]],qv=(q,v)=>{const t=qm(qm(q,[...v,0]),qc(q));return[t[0],t[1],t[2]]},qn=q=>{const l=Math.hypot(...q)||1;return q.map(x=>x/l)};
export const qft=(a,b)=>{const l=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)};a=l(a);b=l(b);const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];return qn([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0],1+d])};
export const slerp=(a,b,t)=>{let d=a.reduce((s,x,i)=>s+x*b[i],0);const s=d<0?-1:1;return qn(a.map((x,i)=>x*(1-t)+b[i]*s*t))};
export function glb(f){const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),o=28+n;j.bin=b.subarray(o);return ac(j)}
export function gltf(f){const j=JSON.parse(fs.readFileSync(f));j.bin=Buffer.from(j.buffers[0].uri.split(',')[1],'base64');return ac(j)}
const CT={5126:[4,'readFloatLE',1],5123:[2,'readUInt16LE',65535],5122:[2,'readInt16LE',32767],5121:[1,'readUInt8',255],5120:[1,'readInt8',127],5125:[4,'readUInt32LE',1]},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
export function acc(j,i){const a=j.accessors[i],v=j.bufferViews[a.bufferView],[sz,rd,mx]=CT[a.componentType],n=NC[a.type],st=v.byteStride||sz*n,o=a.byteOffset||0,bf=j.vb[a.bufferView],r=[];for(let k=0;k<a.count;k++){const e=[];for(let c=0;c<n;c++){let x=bf[rd](o+k*st+c*sz);if(a.normalized)x=Math.max(-1,x/mx);e.push(x)}r.push(e)}return r}
/* dünya konum/dönüşleri: t anında */
export function pose(j,t,an=j.animations?.[0]){if(!j.par){j.par=[];j.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>j.par[c]=i))}
 const L=j.nodes.map(n=>({t:n.translation||[0,0,0],r:n.rotation||[0,0,0,1],s:n.scale||[1,1,1]}));
 if(an&&t!=null){an.cs??=an.channels.map(c=>{const s=an.samplers[c.sampler];return{n:c.target.node,p:c.target.path,T:acc(j,s.input).map(x=>x[0]),V:acc(j,s.output),m:s.interpolation||'LINEAR'}});for(const c of an.cs){let i=0;while(i<c.T.length-2&&t>c.T[i+1])i++;const a=c.V[i],b=c.V[Math.min(i+1,c.V.length-1)],u=Math.max(0,Math.min(1,(t-c.T[i])/((c.T[i+1]??c.T[i]+1)-c.T[i]||1)));const v=c.p==='rotation'?slerp(a,b,u):a.map((x,k)=>x+(b[k]-x)*u);L[c.n][c.p==='rotation'?'r':c.p==='scale'?'s':'t']=v}}
 const G=[];const g=i=>{if(G[i])return G[i];const l=L[i],p=j.par[i];if(p===undefined)return G[i]={p:l.t,r:l.r,s:l.s};const P=g(p);return G[i]={p:qv(P.r,l.t.map((x,k)=>x*P.s[k])).map((x,k)=>x+P.p[k]),r:qn(qm(P.r,l.r)),s:P.s.map((x,k)=>x*l.s[k])}};const o={};j.nodes.forEach((n,i)=>{o[n.name]=g(i)});return o}
