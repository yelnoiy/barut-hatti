import {o,kemik,NO,tr} from './kisi.mjs';
const dom=i=>{const m={};for(const[b,x]of o.w[i]){const k=kemik(b);m[k]=(m[k]||0)+x}return+Object.entries(m).sort((a,b)=>b[1]-a[1])[0]?.[0]};
const F=o.f.filter(f=>f.g==='body'&&f.p.every(([i])=>tr(o.v[i])[1]>1.36&&[NO.hd,NO.nk,NO.s3,NO.clR,NO.clL].includes(dom(i))));const H={};
for(const f of F)for(const p of f.p){const u=o.vt[p[1]],k=Math.floor(u[0]*10)+','+Math.floor(u[1]*10);H[k]=(H[k]||0)+1}console.log(F.length,JSON.stringify(H));
const e=o.f.filter(f=>f.g==='helper-r-eye');let mx=[0,0,1e9],q;for(const f of e)for(const p of f.p)if(o.v[p[0]][2]>mx[2]||mx[2]===1e9){mx=o.v[p[0]];q=o.vt[p[1]]}console.log('göz önü',mx,q,o.vt.length);
const e2=o.f.filter(f=>f.g==='helper-l-eye').flatMap(f=>f.p.map(p=>o.vt[p[1]]));console.log(Math.min(...e2.map(x=>x[0])),Math.max(...e2.map(x=>x[0])),Math.min(...e2.map(x=>x[1])),Math.max(...e2.map(x=>x[1])));
/* göz bebeği yerleri (kare içi 0..1, y aşağı) */
import fs from 'fs';const bul=(g,a)=>{let b=null,z=-9;for(const f of o.f)if(f.g===g)for(const p of f.p){const v=o.v[p[0]];if(v[2]>z){z=v[2];b=o.vt[p[1]]}}return[(b[0]-a)/.02535,1-(b[1]-.931566)/.02544]};fs.writeFileSync('yap/goz.json',JSON.stringify([bul('helper-r-eye',.787978),bul('helper-l-eye',.760085)]));
