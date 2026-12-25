// El iskeleti (sağ): 0 bilek, 1-3 başparmak, 4-6 işaret ... 13-15 serçe. Pozlar bağlamaya göre bükülme açıları (derece)
import {o,tr} from './kisi.mjs';import {sub,dot,cross,nrm} from './ag.mjs';import {qm,qv,qn} from './glb.mjs';
const h=b=>tr(o.head(b)),t=b=>tr(o.tail(b));export const EK=[h('wrist.R')];for(let f=1;f<6;f++)for(let j=1;j<4;j++)EK.push(h(`finger${f}-${j}.R`));export const UC=[1,2,3,4,5].map(f=>t(`finger${f}-3.R`));
const W=EK[0],pr=(a,n)=>sub(a,n.map(x=>x*dot(a,n)));export const F=nrm(sub(EK[7],W));let S=nrm(pr(sub(EK[4],EK[13]),F));let N=cross(S,F);{const c=[0,0,0];for(let f=1;f<5;f++){const a=EK[1+f*3],d=nrm(sub(EK[2+f*3],a)),e=pr(sub(UC[f],a),d);for(let k=0;k<3;k++)c[k]+=e[k]}if(dot(c,N)<0)N=N.map(x=>-x)}export const EF={f:F,n:N,s:S};
export const elk=b=>{const m=/^finger(\d)-(\d)/.exec(b);return m?1+(m[1]-1)*3+(m[2]-1):0};
const rot=(a,d)=>{const r=d*Math.PI/360,s=Math.sin(r);return[a[0]*s,a[1]*s,a[2]*s,Math.cos(r)]};
export const AX=[];for(let f=0;f<5;f++)for(let j=0;j<3;j++){const i=1+f*3+j,d=nrm(sub(j<2?EK[i+1]:UC[f],EK[i]));AX.push(f?nrm(cross(d,N)):nrm(cross(d,nrm(pr(sub(EK[13],EK[1]),d)))))}
/* p: [baş[bük1,bük2,bük3,yatır,çevir], işaret[..3,aç], orta, yüzük, serçe] → 16 dönüş ve konum */
export function el(p){const Q=[[0,0,0,1]],P=[EK[0]];for(let f=0;f<5;f++){const a=p[f];let q=[0,0,0,1],k=EK[0];for(let j=0;j<3;j++){const i=1+f*3+j,pi=j?i-1:0;const pp=qv(Q[pi],sub(EK[i],EK[pi])).map((x,c)=>x+P[pi][c]);let l=rot(AX[i-1],a[j]);if(!j){if(f)l=qm(rot(N,a[3]||0),l);else l=qm(rot(F,a[3]||0),qm(rot(N,a[4]||0),l))}Q[i]=qn(qm(Q[pi],l));P[i]=pp}}return{Q,P}}
export const poz=(v,w,p)=>{const r=[0,0,0];for(const[i,x]of w){const q=qv(p.Q[i],sub(v,EK[i]));for(let k=0;k<3;k++)r[k]+=(q[k]+p.P[i][k])*x}return r};
if(process.argv[1].endsWith('el.mjs')){console.log('f',F,'n',N,'s',S);EK.forEach((e,i)=>console.log(i,sub(e,W).map(x=>x.toFixed(3)).join(' ')));for(let f=0;f<5;f++)console.log('parmak',f+1,[0,1,2].map(j=>AX[f*3+j].map(x=>x.toFixed(2)).join(' ')).join(' | '))}
