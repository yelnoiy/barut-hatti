/* araçlar: kapı ve branda boşluklarını temiz keser, parçaları kendi eksenine alır, üçgen azaltır. cik/a0 -> cik/arac */
import fs from 'fs';import{sade}from'./sade.mjs';
const bos=()=>({p:[],n:[],u:[],m:[],i:[]});
/* kutunun içinde kalanı atar: [ileri0,ileri1,y0,y1,|x| alt sınırı] */
const kes=(q,[f0,f1,y0,y1,xx=0])=>{const o=bos(),D=[v=>-v[2]-f0,v=>f1+v[2],v=>v[1]-y0,v=>y1-v[1],v=>Math.abs(v[0])-xx];const al=i=>[...q.p.slice(i*3,i*3+3),...q.n.slice(i*3,i*3+3),...q.u.slice(i*2,i*2+2)];const cik=(P,m)=>{const b=o.m.length;for(const v of P){o.p.push(v[0],v[1],v[2]);const l=Math.hypot(v[3],v[4],v[5])||1;o.n.push(v[3]/l,v[4]/l,v[5]/l);o.u.push(v[6],v[7]);o.m.push(m)}for(let j=1;j<P.length-1;j++)o.i.push(b,b+j,b+j+1)};
 for(let i=0;i<q.i.length;i+=3){let P=[q.i[i],q.i[i+1],q.i[i+2]].map(al);const m=q.m[q.i[i]];if(D.some(d=>P.every(v=>d(v)<=0))){cik(P,m);continue}for(const d of D){const ic=[],dis=[];for(let j=0;j<P.length;j++){const a=P[j],b=P[(j+1)%P.length],da=d(a),db=d(b);(da>0?ic:dis).push(a);if(da>0!==db>0){const t=da/(da-db),c=a.map((v,k)=>v+(b[k]-v)*t);ic.push(c);dis.push(c)}}if(dis.length>2)cik(dis,m);P=ic;if(P.length<3)break}}return o};
const kat=(...L)=>{const o=bos();for(const q of L){const b=o.m.length;for(const a of['p','n','u','m'])for(const v of q[a])o[a].push(v);for(const i of q.i)o.i.push(b+i)}return o};
const kay=(q,x,y,z)=>{for(let i=0;i<q.p.length;i+=3){q.p[i]-=x;q.p[i+1]-=y;q.p[i+2]-=z}};
const orta=q=>{const b=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(const i of new Set(q.i))for(let d=0;d<3;d++){b[d*2]=Math.min(b[d*2],q.p[i*3+d]);b[d*2+1]=Math.max(b[d*2+1],q.p[i*3+d])}return[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2,...b]};
const H={btr:{g:17000,tar:4200,tk:1500},bot:{g:15000,mot:3400},heli:{g:9000,per:3000}},M={};fs.mkdirSync('cik/arac',{recursive:true});
for(const k of['moto','kamyon','btr','heli','bot']){const j=JSON.parse(fs.readFileSync('cik/a0/'+k+'.json')),P=j.P;
 if(k==='kamyon'){P.g=kat(P.g,kes(P.kuz,[-4000,400,1490,4000]));delete P.kuz}
 if(k==='heli'){P.g=kes(P.g,[1515,3030,640,2045,560]);for(const p in P)kay(P[p],0,0,-2000)}
 M[k]={};const e=(p,o=orta(P[p]))=>{kay(P[p],o[0],o[1],o[2]);M[k][p]=o.slice(0,3).map(v=>+(v/1000).toFixed(4))};
 if(k==='moto'){e('on');e('arka');kay(P.yon,0,950,-320)}if(k==='kamyon')e('tk');if(k==='btr'){e('tk');const o=orta(P.tar);console.log('tar',o.map(v=>v|0).join());kay(P.tar,0,1640,-780)}
 if(k==='heli'){const o=orta(P.per);console.log('per',o.map(v=>v|0).join());e('per',[0,3400,o[2]]);e('kuy')}if(k==='bot'){const o=orta(P.mot);console.log('mot',o.map(v=>v|0).join());e('mot',[0,700,1500])}
 /* uzaktan görünen tek parça: bütün tekerleriyle */{const T={moto:[['on',M.moto.on],['arka',M.moto.arka],['yon',[0,.95,-.32]]],kamyon:[],btr:[['tar',[0,1.64,-.78]]],heli:[],bot:[['mot',M.bot?.mot]]}[k].map(([p,o])=>{const q=structuredClone(P[p]);kay(q,...o.map(v=>-v*1000));return q}),W={kamyon:[1.9734,-.8355,-1.9465],btr:[1.796,.61,-.839,-2.025]}[k]||[];const w0=P.tk;for(const z of W)for(const s of[-1,1]){const q=structuredClone(w0),x=k==='kamyon'?.8152:.9964,yn=k==='kamyon'?1:-1;if(s!==yn)for(let i=0;i<q.p.length;i+=3){q.p[i]*=-1;q.p[i+2]*=-1;q.n[i]*=-1;q.n[i+2]*=-1}kay(q,-s*x*1000,-482,z*1000);T.push(q)}const u=kat(P.g,...T);P.uzak=sade(u,3600,{yer:1,gev:.01,kirik:60});M[k].uzak_n=P.uzak.i.length/3}
 for(const p in P){const n=P[p].i.length/3,h=H[k]?.[p];if(h&&n>h)P[p]=sade(P[p],h,{yer:1,gev:.004,kirik:40});M[k][p+'_n']=P[p].i.length/3}
 fs.writeFileSync('cik/arac/'+k+'.json',JSON.stringify(j));for(const x of'cnm')fs.copyFileSync(`cik/a0/${k}_${x}.webp`,`cik/arac/${k}_${x}.webp`)}
console.log(JSON.stringify(M));
