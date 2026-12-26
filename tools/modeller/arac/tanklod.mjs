/* node tanklod.mjs tank (.json olmadan): uzaktan görünen gövde ve taret */
import fs from 'fs';import{sade}from'../sade.mjs';const f=process.argv[2]+'.json',j=JSON.parse(fs.readFileSync(f)),P=j.P;
const kat=L=>{const o={p:[],n:[],u:[],m:[],i:[]};for(const[q,x=0,y=0,z=0,t]of L){const b=o.m.length;for(let i=0;i<q.p.length;i+=3){o.p.push(q.p[i]*(t?-1:1)+x,q.p[i+1]+y,q.p[i+2]*(t?-1:1)+z);o.n.push(q.n[i]*(t?-1:1),q.n[i+1],q.n[i+2]*(t?-1:1))}for(const v of q.u)o.u.push(v);for(const v of q.m)o.m.push(v);for(const i of q.i)o.i.push(b+i)}return o};
const L=[[P.g]];for(const s of[-1,1])for(const z of[-1210,-390,305,970,1650,2320,2980])L.push([P.tk,s*1315,394,z,s>0]);
P.uzak=sade(kat(L),2600,{yer:1,gev:.01,kirik:60});P.uta=sade(kat([[P.tar],[P.nam,0,320,-1170]]),1700,{yer:1,gev:.01,kirik:60});console.log(P.uzak.i.length/3,P.uta.i.length/3);fs.writeFileSync(f,JSON.stringify(j));
