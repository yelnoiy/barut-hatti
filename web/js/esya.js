// Harita eşyaları: Poly Haven (CC0) modellerinden sadeleştirildi. harita.bin düzeni silah.bin ile aynı; ölçü mm, taban y=0, ön yüz +x.
import * as T from 'three';
import {G,worldMat} from './gfx.js';
let H,buf,bas;const c={};
export async function esyaYukle(){buf=await(await fetch(new URL('../harita.bin',import.meta.url))).arrayBuffer();const n=new DataView(buf).getUint32(0,true);H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));bas=4+n}
export const esyaVar=k=>!!H?.[k];
export function esyaGeo(k){if(c[k])return c[k];const m=H[k].g,n=m.n,P=new Int16Array(buf,bas+m.P,n*3),N=new Int8Array(buf,bas+m.N,n*3),U=new Uint16Array(buf,bas+m.U,n*2),I=m.w===4?new Uint32Array(buf,bas+m.I,m.i):new Uint16Array(buf,bas+m.I,m.i),p=new Float32Array(n*3),q=new Float32Array(n*3),u=new Float32Array(n*2),r=new Float32Array(n*4).fill(1),s=m.s/32767;
 for(let i=0;i<n*3;i++){p[i]=P[i]*s;q[i]=N[i]/127}for(let i=0;i<n;i++){u[i*2]=U[i*2]/65535;u[i*2+1]=U[i*2+1]/65535;r[i*4+3]=.55+.45*Math.min(1,p[i*3+1]/.45)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('color',new T.BufferAttribute(r,4));g.setIndex(new T.BufferAttribute(I.slice(),1));g.computeBoundingSphere();g.computeBoundingBox();return c[k]=g}
/* gerçek boyut (m): [en x, boy y, derinlik z] */
export const esyaBoy=k=>{const b=esyaGeo(k).boundingBox;return[b.max.x-b.min.x,b.max.y,b.max.z-b.min.z]};
export const esyaMat=(k,tek)=>worldMat('h_'+k,{esya:1,inst:tek?0:1,side:T.DoubleSide});
const O=new T.Object3D(),C=new T.Color();O.rotation.order='YXZ';
/* E: {ad: [[x,y,z,ry,sx,sy,sz,r,g,b,rx,rz]...]} -> çoğaltılmış çizimler; cs verilirse karelere bölünür */
export function esyaKur(E,out,cs){for(const k in E){const B={};for(const e of E[k]){const q=cs?Math.floor(e[0]/cs)+','+Math.floor(e[2]/cs):'';(B[q]||(B[q]=[])).push(e)}for(const q in B){const L=B[q],m=new T.InstancedMesh(esyaGeo(k),esyaMat(k),L.length);L.forEach((e,i)=>{O.position.set(e[0],e[1],e[2]);O.rotation.set(e[10]||0,e[3],e[11]||0);O.scale.set(e[4],e[5],e[6]);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,C.setRGB(e[7],e[8],e[9]));if(e[12]!==undefined)(m.userData.r||(m.userData.r=[])).push([e[12],i])});m.castShadow=m.receiveShadow=true;m.userData.k='esya';m.userData.ad=k;m.userData.ort=1;if(cs){const[a,b]=q.split(',');m.userData.c=[(+a+.5)*cs,(+b+.5)*cs]}out.add(m)}}}
