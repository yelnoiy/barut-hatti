// CC0 insan animasyonlarını oyunun iskeletine çevirir: her kemiğin bağlama pozuna göre dünya dönüşü
import {glb,pose,qm,qc,qv,qft,qn} from './glb.mjs';import {E,par} from './kisi.mjs';import fs from 'fs';
const M=process.cwd()+'/kaynak/m2m/',sb=(a,b)=>a.map((x,i)=>x-b[i]);
export const KEM=['pel','s1','s2','s3','nk','hd','clR','arR','foR','haR','clL','arL','foL','haL','thR','shR','ftR','toR','thL','shL','ftL','toL'];
const SRC={pel:'pelvis',s1:'spine_01',s2:'spine_02',s3:'spine_03',nk:'neck_01',hd:'head'};for(const[s,u]of[['R','r'],['L','l']])Object.assign(SRC,{['cl'+s]:'clavicle_'+u,['ar'+s]:'upperarm_'+u,['fo'+s]:'lowerarm_'+u,['ha'+s]:'hand_'+u,['th'+s]:'thigh_'+u,['sh'+s]:'calf_'+u,['ft'+s]:'foot_'+u,['to'+s]:'ball_'+u});
const UC={arR:'lowerarm_r',foR:'hand_r',haR:'middle_01_r',thR:'calf_r',shR:'foot_r'},UE={arR:'foR',foR:'haR',haR:'elR',thR:'shR',shR:'ftR'};for(const k in UC)if(k.endsWith('R')){UC[k.slice(0,2)+'L']=UC[k].replace(/_r$/,'_l');UE[k.slice(0,2)+'L']=UE[k].replace(/R$/,'L')}
const fl=p=>[-p[0],p[1],-p[2]],fq=q=>[-q[0],q[1],-q[2],q[3]];
const bac=E.thR[1]-E.ftR[1];
/* ad: [dosya, tür] tür: l döngü yürüyüş (yön x,z), d döngü, t tek */
export const KL={dur:['rifle-idle','d'],dur2:['idle-a','d'],yur:['rifle-walk','l',0,-1],kos:['rifle-run','l',0,-1],kosu:['jog','l',0,-1],dep:['sprint','l',0,-1],geri:['walk-backwards','l',0,1],sol:['strafe-right','l',-1,0],sag:['strafe-left','l',1,0],com:['crouch-idle','d'],comy:['crouch-walk','l',0,-1],sur:['crawl','l',0,-1],kay:['slide','d'],hava:['jump-air','d'],zip:['jump-start','t'],kon:['jump-land','t'],
 kur:['fixing-kneeling','d'],alt:['interact','t'],bez:['idle-hurt','d'],zdur:['zombie-idle','d'],zyur:['zombie-walk','l',0,-1],zkos:['zombie-run','l',0,-1],zvur:['zombie-scratch','t'],tir:['climb-ladder','d'],sel:['salute','t'],zaf:['victory-fist-pump','d'],cos:['cheer-two-arms','d'],char:['dance-charleston','d'],vuc:['dance-body-roll','d'],kol:['dance-arm-pump','d'],day:['idle-foldarms','d'],otur:['driving','d'],bomba:['grenade-throw','t'],vurgo:['hit-chest','t'],vurba:['hit-head','t']};
export function cevir(ad){const[f,tur,mx,mz]=KL[ad],g=glb(M+f+'.glb'),an=g.animations[0],Tm=Math.max(...an.samplers.map(s=>g.accessors[s.input].max[0]));const R=pose(g,null),sb_=R.thigh_r.p[1]-R.foot_r.p[1],sc=bac/sb_;
 const A={};for(const k in UC){const a=fl(sb(R[UC[k]].p,R[SRC[k]].p)),b=sb(E[UE[k]],E[k]);A[k]=qft(b,a)}
 const dg=tur!=='t',N=Math.max(2,Math.min(tur==='l'?28:40,Math.round(Tm*(tur==='l'?26:15)))),F=[];const hepAyni=[];
 for(let i=0;i<N;i++){const S=pose(g,dg?Tm*i/N:Tm*i/(N-1)),q={};for(const k of KEM){let d=fq(qm(S[SRC[k]].r,qc(R[SRC[k]].r)));if(A[k])d=qm(d,A[k]);q[k]=qn(d)}const p=fl(sb(S.pelvis.p,R.pelvis.p)).map(x=>x*sc);F.push({q,p,S})}
 return{ad,tur,T:Tm,N,F,m:[mx,mz],sc}}
/* çevrilen pozdan eklem konumları (denetim ve adım ölçümü için) */
export function fk(f){const P={pel:[E.pel[0]+f.p[0],E.pel[1]+f.p[1],E.pel[2]+f.p[2]]};for(const k of['s1','s2','s3','nk','hd','clR','arR','foR','haR','clL','arL','foL','haL','thR','shR','ftR','toR','thL','shL','ftL','toL']){const u=par[k];P[k]=qv(f.q[u],sb(E[k],E[u])).map((x,i)=>x+P[u][i])}return P}
export function hepsi(){const O={};for(const ad in KL){const c=cevir(ad),J=c.F.map(fk);
  if(c.tur==='l'){const[mx,mz]=c.m,ay=(j,s)=>Math.min(j['to'+s][1],j['ft'+s][1]-.04),kn=(j,s)=>ay(j,s)===j['to'+s][1]?j['to'+s]:j['ft'+s];const al=J.map(j=>j.ftR[0]*mx+j.ftR[2]*mz),v=[];for(let i=0;i<c.N;i++){const k=(i+1)%c.N,s=ay(J[i],'R')<ay(J[i],'L')?'R':'L',w=ay(J[i],s)===J[i]['to'+s][1]?'to':'ft',A=J[i][w+s],B=J[k][w+s];v.push(((A[0]-B[0])*mx+(A[2]-B[2])*mz)*c.N/c.T)}v.sort((a,b)=>a-b);c.hiz=v[Math.floor(v.length*.5)];c.vv=[v[Math.floor(v.length*.2)],v[Math.floor(v.length*.8)]];c.adim=c.hiz*c.T;
   const z=al.indexOf(Math.max(...al));c.F=[...c.F.slice(z),...c.F.slice(0,z)];c.J=[...J.slice(z),...J.slice(0,z)]}else c.J=J;
  c.yer=Math.min(...J.flatMap(j=>[j.toR[1],j.toL[1]]))-E.toR[1];O[ad]=c}return O}
if(process.argv[1].endsWith('anim.mjs')){const O=hepsi();for(const a in O){const c=O[a];console.log(a,c.N,c.T.toFixed(2),c.tur,c.hiz?'hız '+c.hiz.toFixed(2)+' adım '+c.adim.toFixed(2)+' ['+c.vv.map(x=>x.toFixed(2))+']':'','yer',c.yer.toFixed(3),'kalça y',Math.min(...c.J.map(j=>j.pel[1])).toFixed(2))}
 for(const k in E)console.log(k,E[k].map(x=>x.toFixed(3)).join(' '))}
