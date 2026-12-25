// MakeHuman gövdesi: hedefler, eklemler, ağırlıklar, giysi oturtma
import fs from 'fs';import path from 'path';
export const K=new URL('../kaynak/',import.meta.url).pathname.replace(/^\/([A-Z]:)/i,'$1');
export function obj(f){const v=[],vt=[],fc=[];let g='';for(const l of fs.readFileSync(f,'utf8').split('\n')){const s=l.trim().split(/\s+/);if(s[0]==='v')v.push([+s[1],+s[2],+s[3]]);else if(s[0]==='vt')vt.push([+s[1],+s[2]]);else if(s[0]==='g'||s[0]==='o')g=s[1]||'';else if(s[0]==='f')fc.push({g,p:s.slice(1).map(q=>{const a=q.split('/');return[+a[0]-1,a[1]?+a[1]-1:-1]})})}return{v,vt,f:fc}}
export function target(v,f,w){for(const l of fs.readFileSync(f,'utf8').split('\n')){if(!l||l[0]==='#')continue;const s=l.trim().split(/\s+/);const p=v[+s[0]];if(!p)continue;p[0]+=s[1]*w;p[1]+=s[2]*w;p[2]+=s[3]*w}}
export function body(T){const o=obj(K+'mh/base.obj');for(const[f,w]of T)target(o.v,K+'mh/'+f+'.target',w);
 const sk=JSON.parse(fs.readFileSync(K+'mh/default.mhskel')),W=JSON.parse(fs.readFileSync(K+'mh/default_weights.mhw')).weights;
 const J=n=>{const a=sk.joints[n],r=[0,0,0];for(const i of a)for(let k=0;k<3;k++)r[k]+=o.v[i][k]/a.length;return r};
 o.head=b=>J(sk.bones[b].head);o.tail=b=>J(sk.bones[b].tail);o.par=b=>sk.bones[b].parent;
 o.w=o.v.map(()=>[]);for(const b in W)for(const[i,w]of W[b])o.w[i].push([b,w]);o.sk=sk;return o}
/* .mhclo: her köşe üç gövde köşesine bağlı */
export function clo(o,dir,f){const m=fs.readFileSync(path.join(dir,f),'utf8').split('\n'),R={ref:[],del:new Set()};let md='',ob='';const sc=[1,1,1];
 for(const l of m){const s=l.trim().split(/\s+/);if(!s[0]||s[0][0]==='#')continue;if(s[0]==='obj_file')ob=l.trim().replace(/^obj_file\s+/,'');else if(/^[xyz]_scale$/.test(s[0])){const k='xyz'.indexOf(s[0][0]);sc[k]=Math.abs(o.v[+s[1]][k]-o.v[+s[2]][k])/+s[3]}else if(s[0]==='verts'){md='v'}else if(s[0]==='delete_verts'){md='d'}else if(md==='v'&&/^\d/.test(s[0])){if(s.length===1)R.ref.push([[+s[0],1]]);else R.ref.push(Object.assign([[+s[0],+s[3]],[+s[1],+s[4]],[+s[2],+s[5]]],{o:[+s[6],+s[7],+s[8]]}))}else if(md==='d'&&/^\d/.test(s[0])){for(let i=0;i<s.length;i++){if(s[i+1]==='-'){for(let q=+s[i];q<=+s[i+2];q++)R.del.add(q);i+=2}else R.del.add(+s[i])}}else if(md==='v'&&!/^\d/.test(s[0]))md=''}
 const c=obj(path.join(dir,ob));if(c.v.length!==R.ref.length)console.log('UYARI köşe sayısı',f,c.v.length,R.ref.length);
 c.w=[];c.v=c.v.map((_,i)=>{const r=R.ref[i],p=[0,0,0],w={};if(!r){c.w.push([]);return _}for(const[q,k]of r){for(let a=0;a<3;a++)p[a]+=o.v[q][a]*k;for(const[b,x]of o.w[q])w[b]=(w[b]||0)+x*Math.max(k,0)}if(r.o)for(let a=0;a<3;a++)p[a]+=r.o[a]*sc[a];const t=Object.values(w).reduce((a,b)=>a+b,0)||1;c.w.push(Object.entries(w).map(([b,x])=>[b,x/t]));return p});c.del=R.del;return c}
