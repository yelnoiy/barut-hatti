// Duvar diplerine dizilen eşyalar. Yeri haritanın kendisinden hesaplanır, bu yüzden herkeste aynıdır.
// Duvardan en çok 1,1 m taşar: hücre ortasından yürüyen botların ve oyuncuların yolu açık kalır.
/* gerçek boyutlar (m): [ön-arka, yükseklik, en] */
const B={masaofis:[.94,.77,1.98],sira:[.54,.88,.71],okulsan:[.67,1,.57],tahta:[.76,1.51,.92],kanepe:[.82,.71,1.81],dsan:[.57,.97,.43],tabure:[.48,.75,.47],yazarkasa:[.62,.62,.59],teksan:[1.08,1.1,.82],dolapar:[1.02,1.31,1.52],tezgahar:[.75,.96,1.25],takim:[.41,.65,.69],merdiven:[.18,2.13,.66],tv:[.35,.41,.4],bavul1:[.22,.54,.69],bavul2:[.22,.54,.69],projektor:[1.98,1.77,.69],muhimmat:[.26,.18,.09],bidon:[.17,.5,.36],plkasa:[.63,.41,.44],tup2:[.4,.64,.4],sepet:[.29,.12,.38],bakir:[.3,.29,.3],testi:[.26,.22,.27],karyola:[2,1.2,.91],soba:[.59,.86,.58],gubre:[.93,.7,1.8],cicek:[.65,.84,.7],cekmece:[.49,1.88,1.14],raf:[.72,2.31,2.35],raf2:[1.08,1.55,.37],kitaplik:[.58,2.06,1.37],varil1:[.6,.9,.6],varil2:[.6,.9,.6],varil3:[.6,.9,.6],bank:[.5,.5,1.4],cop:[.5,.75,.5],koli:[.5,.35,.5],kasa:[.4,.25,.55],fici:[.7,1,.7],saksilik:[.5,.5,1.1],
 dolapla:[.5,1.9,2],otomat:[.8,1.9,1.05],hali:[.5,1.7,1.5]};
/* takım: [en, parçalar]; parça: [ad, duvar boyunca, duvardan uzaklık (arka yüz), yükseklik, ek dönüş, ölçek, katı mı] */
const T_={
 bekleme:[2.4,R=>[-.9,-.3,.3,.9].map((a,i)=>['okulsan',a,.08,0,(R(i+20)-.5)*.12,.95,1])],
 teksan:[1.1,()=>[['teksan',0,.05,0,.2,.92,1]]],
 karyola:[2.3,R=>[['karyola',0,.06,0,1,1,1],...(R(21)<.5?[]:[])]],
 ecza:[2.1,R=>[['cekmece',-.42,.05,0,0,1,1],['tezgahar',.75,.08,0,0,.86,1],['ilkyardim',.75,.25,.84,.1,.8]]],
 arac:[1.4,()=>[['tezgahar',0,.08,0,0,1,1],['ilkyardim',.2,.25,.98,.2,1],['bakir',-.35,.25,.98,0,.7]]],
 buro:[2.6,R=>[['masaofis',-.25,.05,0,0,[.9,1,.95],1],['tv',R(22)<.5?-.7:.2,.22,.78,(R(23)-.5)*.4,1],['dsan',1.02,.18,0,(R(24)-.5)*.9+1.4,1,1]]],
 kasa_:[2.3,()=>[['masaofis',0,.05,0,0,[.9,1.12,.95],1],['yazarkasa',.45,.15,.87,0,.9],['sepet',-.5,.3,.87,.2,1]]],
 kitap:[2.8,R=>[['kitaplik',-.7,.03,0,0,[.8,1,1],1],['kitaplik',.7,.03,0,0,[.8,1,1],1],...yig(R,-.7),...yig(R,.7,7)]],
 kitap1:[1.4,R=>[['kitaplik',0,.03,0,0,[.8,1,1],1],...yig(R,0)]],
 sira:[2.2,R=>[['sira',-.5,.08,0,0,.95,1],['sira',.5,.08,0,0,.95,1],['okulsan',-.5,.1,.8,3.14,.8]]],
 tahta:[1.1,R=>[['tahta',0,.05,0,(R(25)-.5)*.3,1,1]]],
 kanepe:[2,()=>[['kanepe',0,.06,0,0,1,1]]],
 kanepeli:[2.7,()=>[['kanepe',-.35,.06,0,0,1,1],['cicek',.95,.12,0,1,1,1]]],
 cicek:[1.7,R=>[['cicek',-.45,.1,0,R(26)*6,1.15,1],['cicek',.45,.1,0,R(27)*6,.9,1]]],
 vitrin:[2.4,R=>[-.72,0,.72].flatMap((a,i)=>[['raf2',a,.04,0,1.571,[.62,1,1],1],...[.08,.42,.8,1.16].map((y,j)=>[R(i*9+j+30)<.5?'koli':R(i*9+j+40)<.5?'bavul1':'kasa',a,.12,y,R(i+j)*.3,.42])])],
 telefon:[1.5,()=>[['telefon',-.4,.02,.95,0,1],['telefon',.4,.02,.95,0,1]]],
 telefonO:[1.5,()=>[['telefon',-.35,.02,.95,0,1],['cop',.45,.1,0,0,1,1]]],
 bagaj:[2.4,R=>[['bavul1',-.8,.12,0,.2,1.05,1],['bavul2',-.75,.42,0,-.3,1],['bavul2',-.05,.1,0,.1,1.15,1],['bavul1',0,.4,0,.4,.85],['elaraba',.8,.1,0,0,1,1]]],
 otomat:[2.3,R=>[['otomat',-.55,.04,0,0,1,1],R(28)<.6?['otomat',.55,.04,0,0,1,1]:['cop',.4,.12,0,0,1,1]]],
 bank:[1.7,()=>[['bank',0,.1,0,0,1.15,1]]],
 bankli:[2.7,()=>[['bank',-.35,.1,0,0,1.2,1],['cop',.9,.12,0,0,1,1]]],
 dolapla:[2.1,()=>[['dolapla',0,.03,0,0,1,1]]],
 dolapla2:[2.7,()=>[['dolapla',-.3,.03,0,0,1,1],['bank',1.05,.1,0,1.571,.6]]],
 raf:[2.5,R=>[['raf',0,.03,0,0,1,1],...[-.85,-.35,.5,.95].flatMap((a,i)=>[.75,1.35,1.95].slice(a<0?1:0).map((y,j)=>[['koli','muhimmat','bidon','takim','plkasa'][R(i*5+j+30)*5|0],a,.12,y-(a<0?.02:.13),R(i+j+50)*.4,.55]))]],
 atolye:[2.5,R=>[['tezgahar',-.45,.06,0,0,1,1],['takim',-.45,.16,.97,0,.8],['dolapla',.8,.03,0,0,[1,1,.42],1],['bidon',.2,.6,0,.7,1]]],
 atolyeK:[1.4,()=>[['tezgahar',0,.06,0,0,1,1],['takim',0,.16,.97,.1,.8]]],
 dolapar:[1.7,()=>[['dolapar',0,.05,0,0,1,1]]],
 variller:[2,R=>[0,1,2].map(i=>['varil'+(1+(R(i+30)*3|0)),(i-1)*.64,.06,0,R(i+3)*6,1,1])],
 varilK:[1.4,R=>[['varil'+(1+(R(30)*3|0)),-.33,.06,0,R(3)*6,1,1],['varil'+(1+(R(31)*3|0)),.33,.08,0,R(4)*6,1,1]]],
 tupler:[1.6,R=>[-.5,-.05,.42].map((a,i)=>['tup2',a,.06+R(i+8)*.1,0,R(i)*6,1.05+R(i+5)*.25,1])],
 merdiven:[.8,()=>[['merdiven',0,.42,0,0,1.05,0,-.19]]],
 projektor:[1.5,()=>[['projektor',0,.1,0,1.571,1,1]]],
 cephane:[1.6,R=>[['sandik1',0,.06,0,0,.75,1],...[-.4,-.25,-.1,.2,.35].map((a,i)=>['muhimmat',a,.2,.42,1.57+(R(i+30)-.5)*.3,1.05])]],
 kutular:[1.5,R=>[['plkasa',-.4,.08,0,0,1,1],['plkasa',-.38,.1,.4,.08,1,0],['plkasa',.36,.1,0,-.1,1,1],['bidon',.35,.2,.42,.4,.9]]],
 bidon:[1.2,R=>[['bidon',-.35,.1,0,.1,1.05,1],['bidon',0,.12,0,-.1,1.05,1],['bidon',.36,.1,0,.3,1.05,1]]],
 soba:[1.2,()=>[['soba',-.2,.12,0,0,1,1],['koli',.42,.1,0,.3,.8]]],
 testi:[1.6,R=>[['testi',-.55,.12,0,1,1.7,0],['testi',-.12,.1,0,2,2.2,1],['testi',.35,.14,0,3,1.5,0],['bakir',.62,.1,0,1,1.3,0],['testi',-.3,.52,0,.3,1.1,0]]],
 baharat:[1.7,R=>[['kasa',-.5,.08,0,0,1.1,0],['kasa',-.5,.08,.27,0,1.1,1],['sepet',-.5,.12,.55,.1,1.25],['fici',.12,.08,0,0,.85,1],['sepet',.12,.2,.86,.8,1.2],['testi',.62,.12,0,0,1.8,0]]],
 bakirci:[2.4,R=>[-.72,0,.72].flatMap((a,i)=>[['raf2',a,.04,0,1.571,[.62,1,1],1],...[.08,.42,.8,1.16,1.55].map((y,j)=>[(i+j)%3?'bakir':'testi',a+(R(i*7+j)-.5)*.12,.14,y,R(j)*6,.85+.35*R(i*3+j+60)])])],
 hali:[1.6,()=>[['hali',0,.05,0,0,1,1]]],
 gubre:[2,()=>[['gubre',0,.05,0,0,.95,1]]],
 bahce:[1.6,()=>[['hortum',-.45,.02,.75,0,1],['testi',.1,.12,0,0,1.8,0],['cicek',.55,.1,0,2,.85,1]]],
 tabure:[1.6,R=>[['fici',0,.1,0,0,.8,1],['tabure',-.6,.15,0,.3,.75,1],['tabure',.6,.15,0,1,.75,1],['bakir',0,.25,.82,0,.7]]],
 simit:[1.3,()=>[['simit',-.35,.03,.95,0,.9],['canyel',.4,.03,.85,0,.75]]],
 cicekli:[1.7,()=>[['saksilik',0,.08,0,0,1,1]]]};
function yig(R,a,o=0){const L=[];for(let i=0;i<6;i++){const y=[.09,.43,.78,1.13,1.42,1.75][i];if(R(o+i+60)<.25)continue;L.push([['koli','ilkyardim','kasa','bavul2'][R(o+i+70)*4|0],a+(R(o+i+80)-.5)*.5,.1,y,(R(o+i)-.5)*.5,.42])}return L}
/* harita: [içeride, içeride sıklık, dışarıda, dışarıda sıklık] */
const KO=['testi','baharat','bahce','tabure','cicekli','merdiven','soba'],EN=['atolyeK','varilK','tupler','merdiven','kutular','bidon','soba','dolapar'];
const M={banka:[['buro','bekleme','cicek','kanepeli','kitap','telefon'],.45,['tupler','kutular','merdiven'],.3],hastane:[['bekleme','bekleme','ecza','karyola','teksan','arac','buro','cicek','kanepe','dolapla'],.62],
 okul:[['kitap','kitap1','dolapla','dolapla','dolapla2','tahta','sira','buro','cicek','bekleme'],.66,['bank','bahce','cicekli'],.2],
 avm:[['kanepeli','cicek','vitrin','vitrin','kasa_','kitap','telefon','bankli','otomat','kanepe'],.66],
 havalimani:[['kanepeli','telefon','bagaj','bagaj','buro','otomat','cicek','bekleme','bankli'],.62,['atolyeK','projektor','kutular','merdiven','tupler','varilK'],.4],
 metro:[['bankli','bankli','otomat','telefon','telefonO','bank','dolapla','arac'],.55],
 hapishane:[['karyola','karyola','dolapla','buro','raf','bekleme','atolye','dolapla2'],.62,['varilK','cephane','bank','projektor'],.3],
 nukleer:[['atolye','raf','raf','dolapar','variller','tupler','dolapla','projektor','buro'],.62,EN,.35],
 kapali:[['bakirci','baharat','hali','testi','bakirci','hali','baharat','tabure','vitrin'],.6],
 tren:[,,['bank',...EN],.36],gemi:[,,['simit','simit','bidon','varilK','merdiven','kutular'],.36],platform:[,,['simit',...EN,'projektor'],.45],insaat:[,,['projektor','merdiven','atolyeK','kutular','varilK','cimentolu','bidon'],.5],
 liman:[,,['simit',...EN,'projektor'],.36],us:[,,['cephane','cephane','bidon','soba','projektor','varilK','kutular','dolapar'],.4],poligon:[,,['cephane','atolyeK','bidon','projektor'],.4],arena:[,,['cephane','varilK','atolyeK','tupler'],.4],
 kervan:[,,KO,.36],toz:[,,[...KO,'gubre'],.36],carsi:[,,[...KO,'baharat','telefonO','bank'],.42],galata:[,,['cicekli','bank','tabure','telefonO','merdiven','bahce'],.4],gecekondu:[,,[...KO,'tupler','bidon','gubre'],.42],koy:[,,['gubre','testi','bahce','merdiven','baharat','bidon','soba'],.4],kapadokya:[,,['testi','testi','baharat','hali','merdiven'],.4],
 orman:[,,['bidon','soba','muhimmatli','baharat','merdiven'],.6],lunapark:[,,['tabure','bank','telefonO','cicekli','kutular','otomat'],.45]};
T_.cimentolu=[1.4,()=>[['cimento',-.35,.08,0,0,1,0],['cimento',-.33,.1,.14,.1,1,0],['cimento',.35,.08,0,-.1,1,0],['bidon',.4,.2,.15,.4,.9]]];
T_.muhimmatli=T_.cephane;B.telefon=[.3,.74,.4];B.hortum=[.25,.55,.45];B.simit=[.15,.84,.78];B.canyel=[.18,.98,.69];B.ilkyardim=[.34,.1,.5];B.elaraba=[.5,1.2,.55];B.sandik1=[.8,.56,1.4];B.cimento=[.4,.14,.6];
export const DS=[];let DC=null;
/* c: {MID,MAP,N,S,K,H,RF,DY,hsh} */
export function dose(c){DS.length=0;DC=null;const{MID,MAP,N,S,K,H,RF,DY,hsh}=c,m=M[MID];if(!m||MAP.big||MAP.draw)return;
 const dolu=new Uint8Array(N*N),I=(x,z)=>z*N+x,ic=(x,z)=>x>0&&z>0&&x<N-1&&z<N-1;
 const kapat=(X,Z,r)=>{for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++)if(Math.hypot((x+.5)*S-X,(z+.5)*S-Z)<r)dolu[I(x,z)]=1};
 for(const o of DY){if(o.t==='siper')continue;if(o.t==='kapi'||o.t==='cam')kapat(o.x,o.z,2.3);else if(o.t==='duvar')kapat(o.x,o.z,3.4);else if(o.t==='asansor')kapat((o.x+o.w/2)*S,(o.z+o.d/2)*S,Math.max(o.w,o.d)*S/2+2.4)}
 for(const l of MAP.lad||[])kapat(l.x,l.z,2.7);for(const q of MAP.zip||[]){kapat(q[0],q[2],2.6);kapat(q[3],q[5],2.6)}for(const b of MAP.yok||[])for(let j=b[1];j<b[1]+b[3];j++)for(let i=b[0];i<b[0]+b[2];i++)dolu[I(i,j)]=1;for(const t in MAP.sp)for(const p of MAP.sp[t])dolu[I(p[0],p[1])]=1;
 const bos=(x,z,h)=>ic(x,z)&&!K[I(x,z)]&&Math.abs(H[I(x,z)]-h)<.02,duv=(x,z,h)=>x>=0&&z>=0&&x<N&&z<N&&K[I(x,z)]===1&&H[I(x,z)]-h>2.5;
 for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){const i=I(x,z),h=H[i];if(K[i]||dolu[i])continue;const cat=!!RF?.[i],L=cat?m[0]:m[2],p=cat?m[1]:m[3];if(!L)continue;
  const D=[[1,0],[-1,0],[0,1],[0,-1]],o=hsh(x,z,801)*4|0;for(let q=0;q<4;q++){const[dx,dz]=D[(q+o)%4];if(!duv(x-dx,z-dz,h)||!bos(x+dx,z+dz,h))continue;
   /* u: duvar boyunca sağ */const ux=dz,uz=-dx;let kay=0,en=2.8;if(!cat){/* dışarıda kapı ve pencerelerin arasına */if(!bos(x+ux,z+uz,h)||!duv(x+ux-dx,z+uz-dz,h)||dolu[I(x+ux,z+uz)]||RF?.[I(x+ux,z+uz)])continue;kay=1.5;en=1.75}
   if(hsh(x*3+dx,z*3+dz,803)>p)break;const R=k=>hsh(x*5+dx,z*5+dz,k+810),U=L.filter(k=>T_[k][0]<=en);if(!U.length)break;const k=U[R(0)*U.length|0],X0=(x+.5)*S-dx*1.5+ux*kay,Z0=(z+.5)*S-dz*1.5+uz*kay,ry=Math.atan2(dx,dz)-Math.PI/2;
   for(const[ad,a,d,y,dn,s,kati,eg]of T_[k][1](R)){const v=Array.isArray(s)?s:[s,s,s],b=B[ad],[bx,by,bz]=[b[0]*v[0],b[1]*v[1],b[2]*v[2]],dik=ad==='karyola'||Math.abs(Math.abs(dn)-1.571)<.02,rn=ad==='karyola'?1.571:dn,de=dik?bz:bx,ge=dik?bx:bz,w=d+de/2,X=X0+ux*a+dx*w,Z=Z0+uz*a+dz*w,l=.86+.14*R(ad.length+a*9|0);
    const e={k:ad,x:X,y:h+y,z:Z,ry:ry+rn,s:v,c:[l,l,l],rz:eg||0};if(kati){const gx=dx?de:ge,gz=dx?ge:de;e.b=[X-gx/2,X+gx/2,Z-gz/2,Z+gz/2,h+y+by];DC||(DC=Array(N*N));for(let j=Math.floor(e.b[2]/S);j<=Math.floor(e.b[3]/S);j++)for(let n=Math.floor(e.b[0]/S);n<=Math.floor(e.b[1]/S);n++)if(n>=0&&j>=0&&n<N&&j<N)(DC[I(n,j)]||(DC[I(n,j)]=[])).push(e.b)}DS.push(e)}
   dolu[i]=2;if(kay)dolu[I(x+ux,z+uz)]=2;break}}
 if(TEZ[MID])tezgahDiz(TEZ[MID],c,dolu,bos,duv,I);
 dose.dolu=dolu;dose.N=N}
export const dsDolu=i=>DS.length?dose.dolu[i]===2:false;
/* satıcı tezgâhları: duvar dibinde, birbirinden uzak. Satıcı tezgâh ile duvar arasında durur */
const TEZ={carsi:6,toz:3,kervan:4,galata:4,gecekondu:4,koy:2,kapali:6,kapadokya:2,lunapark:4};
function tezgahDiz(n,c,dolu,bos,duv,I){const{N,S,H,RF,hsh,MID}=c,A=[],Y=[];for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){if(dolu[I(x,z)]||MID==='kapali'!==!!RF?.[I(x,z)])continue;const h=H[I(x,z)];for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const ux=dz,uz=-dx;if(!bos(x,z,h)||!duv(x-dx,z-dz,h)||!bos(x+dx,z+dz,h)||!bos(x+2*dx,z+2*dz,h)||!bos(x+ux,z+uz,h)||!duv(x+ux-dx,z+uz-dz,h)||dolu[I(x+ux,z+uz)])continue;A.push([hsh(x*7+dx,z*7+dz,907),x,z,dx,dz,h])}}
 A.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3]);for(const[r,x,z,dx,dz,h]of A){if(Y.length>=n)break;const ux=dz,uz=-dx,X=(x+.5)*S-dx*1.5+ux*1.5,Z=(z+.5)*S-dz*1.5+uz*1.5;if(Y.some(q=>Math.hypot(q[0]-X,q[1]-Z)<10))continue;Y.push([X,Z]);const d=.82,w=1.9,cx=X+dx*d,cz=Z+dz*d,q=dx?[X,X+dx*1.14,cz-w/2,cz+w/2]:[cx-w/2,cx+w/2,Z,Z+dz*1.14],b=[Math.min(q[0],q[1]),Math.max(q[0],q[1]),Math.min(q[2],q[3]),Math.max(q[2],q[3]),h+.86];
  DC||(DC=Array(N*N));for(let j=Math.floor(b[2]/S);j<=Math.floor(b[3]/S);j++)for(let i=Math.floor(b[0]/S);i<=Math.floor(b[1]/S);i++)if(i>=0&&j>=0&&i<N&&j<N)(DC[j*N+i]||(DC[j*N+i]=[])).push(b);DS.push({k:'tezgah',x:cx,y:h,z:cz,ry:Math.atan2(dx,dz)-Math.PI/2,s:[1,1,1],c:[1,1,1],b,r,ic:MID==='kapali'});dolu[I(x,z)]=dolu[I(x+ux,z+uz)]=2}}
const S3=3;
/* noktanın üstünde durduğu eşyanın tepesi, yoksa -99 */
export function dsUst(x,z){if(!DC)return-99;const L=DC[Math.floor(z/S3)*dose.N+Math.floor(x/S3)];if(!L)return-99;let h=-99;for(const b of L)if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&b[4]>h)h=b[4];return h}
export function dsKapali(x,z,y,r){if(!DC)return false;const n=dose.N;for(let j=Math.floor((z-r)/S3);j<=Math.floor((z+r)/S3);j++)for(let i=Math.floor((x-r)/S3);i<=Math.floor((x+r)/S3);i++){const L=i>=0&&j>=0&&i<n&&j<n&&DC[j*n+i];if(L)for(const b of L)if(b[4]>y+.35&&!(b[5]>y+1.75)&&x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r)return true}return false}
/* ışının c hücresindeki ilk eşyaya uzaklığı; dsN: çarpılan yüzün yönü */
export const dsN=[0,0,0];
export const dsIsin=(c,ox,oy,oz,dx,dy,dz,t0,t1)=>DC?kutuIsin(DC[c],ox,oy,oz,dx,dy,dz,t0,t1):-1;
export function kutuIsin(L,ox,oy,oz,dx,dy,dz,t0,t1){if(!L)return-1;let bt=t1,r=-1;for(const b of L){let a=-1e9,z=1e9,ax=0,sg=0;for(let k=0;k<3;k++){const o=k===0?ox:k===1?oy:oz,d=k===0?dx:k===1?dy:dz,lo=k===0?b[0]:k===1?b[5]??-99:b[2],hi=k===0?b[1]:k===1?b[4]:b[3];if(Math.abs(d)<1e-9){if(o<lo||o>hi){a=1e9;break}continue}let u=(lo-o)/d,v=(hi-o)/d,s=-1;if(u>v){const q=u;u=v;v=q;s=1}if(u>a){a=u;ax=k;sg=s}if(v<z)z=v}if(a>z||a<=1e-4||a<t0-.01||a>=bt)continue;bt=r=a;dsN[0]=dsN[1]=dsN[2]=0;dsN[ax]=sg}return r}
export const dsVar=()=>!!DC;
/* dışarıdan çarpışma kutusu: [x0,x1,z0,z1,tepe,taban] */
export function dsKutu(b,N){dose.N=N;DC||(DC=Array(N*N));for(let j=Math.floor(b[2]/S3);j<=Math.floor(b[3]/S3);j++)for(let i=Math.floor(b[0]/S3);i<=Math.floor(b[1]/S3);i++)if(i>=0&&j>=0&&i<N&&j<N)(DC[j*N+i]||(DC[j*N+i]=[])).push(b)}
/* ---------- çizim ---------- */
const OZ={
 /* tezgâh: +x müşteri tarafı. Meyve sebze, baharat, simit ya da kumaş */
 tezgah(g,e,P){const t=e.r*997%4|0,R=k=>{const v=Math.sin(e.r*812+k*37.7)*4375.5;return v-Math.floor(v)},w=1.9,W=[.62,.44,.28],b=(m,f,y,a,x,h,z,c)=>g.box(m,...P(f,y,a),x,h,z,c,e.ry);
  b('wood',0,.8,0,.62,.05,w,[.8,.62,.45]);b('wood',.29,.42,0,.03,.72,w-.06,W);for(const a of[-1,1]){b('wood',0,.4,a*(w/2-.04),.58,.78,.05,W);if(!e.ic)for(const f of[-.28,.28])g.pipe('wood',P(f,0,a*(w/2-.03)),P(f,f<0?2.32:2.12,a*(w/2-.03)),.028,W,6)}
  /* gölgelik: kumaşın çizgisi dokudan gelir */if(!e.ic){const c=[[.95,.16,.12],[.14,.55,.3],[.16,.36,.8],[1,.62,.1]][R(1)*4|0],h=w/2+.16;g.quad('cloth',P(.72,2.02,h),P(.72,2.02,-h),P(-.5,2.42,-h),P(-.5,2.42,h),c);g.quad('cloth',P(-.5,2.4,h),P(-.5,2.4,-h),P(.72,2,-h),P(.72,2,h),c.map(v=>v*.6));g.quad('cloth',P(.722,1.84,h),P(.722,1.84,-h),P(.722,2.03,-h),P(.722,2.03,h),c)}
  const top=(f,y,a,r,c,ry=r)=>g.blob('plaster',...P(f,y,a),r,ry,r,a*9,c,7,5);
  if(t===0){const M=[[[.75,.09,.05],.036],[[.95,.45,.05],.037],[[.25,.45,.1],.03],[[.95,.78,.12],.034],[[.32,.08,.2],.034]];for(let k=0;k<4;k++){const a=(k-1.5)*.45,[c,r]=M[(k+(R(3)*5|0))%5];b('wood',.02,.87,a,.5,.1,.41,[.95,.76,.52]);for(let i=0;i<5;i++)for(let j=0;j<5;j++)top(.02+(i-2)*.088+(R(i*7+j+k)-.5)*.02,.925+(R(i*5+j*3+k)-.5)*.018,a+(j-2)*.072,r,c.map(v=>v*(.85+.3*R(i+j*9+k))));for(let i=0;i<3;i++)for(let j=0;j<3;j++)top(.02+(i-1)*.09,.975,a+(j-1)*.075,r,c)}}
  else if(t===1){const C=[[.7,.12,.03],[.8,.5,.05],[.35,.2,.08],[.3,.38,.1],[.62,.28,.04],[.12,.08,.05],[.75,.62,.35],[.5,.05,.08]];for(let i=0;i<2;i++)for(let k=0;k<4;k++){const a=(k-1.5)*.45,f=i*.27-.12,y=.84-(i?.0:-.08);g.pipe('cuval',P(f,y,a),P(f,y+.13,a),.105,[.95,.82,.6],12,.125,0);g.pipe('plaster',P(f,y+.1,a),P(f,y+.23,a),.112,C[(i*4+k+(R(5)*8|0))%8],12,.012)}}
  else if(t===2){b('wood',.3,.9,0,.03,.14,w-.04,[.9,.72,.5]);for(let k=0;k<5;k++)for(let h=0;h<4+(R(k)*3|0);h++){const a=(k-2)*.34,n=8;for(let i=0;i<n;i++){const q=i/n*6.283,q2=(i+1)/n*6.283;g.pipe('plaster',P(.02+Math.cos(q)*.075,.85+h*.042,a+Math.sin(q)*.075),P(.02+Math.cos(q2)*.075,.85+h*.042,a+Math.sin(q2)*.075),.021,[.62,.3,.09].map(v=>v*(.85+.3*R(i+k))),6)}}}
  else{const C=[[.6,.06,.08],[.07,.2,.42],[.75,.55,.12],[.1,.36,.26],[.42,.12,.36],[.85,.82,.74]];for(let k=0;k<6;k++)for(let h=0;h<2+(R(k)*4|0);h++)b('cloth',-.02+(R(k+h)-.5)*.04,.855+h*.062,(k-2.5)*.3,.42,.056,.26,C[(k*2+h+(R(9)*6|0))%6])}
  if(!e.ic||R(8)<.5)for(let k=0;k<2;k++)b('wood',.1,.13+k*.0,(k-.5)*.9,.34,.26,.44,[.85,.7,.5])},
 karyola(g,e,P){g.esya('karyola',e.x,e.y,e.z,e.ry,e.s,e.c);const q=P(0,.47,0);g.box('plaster',...q,1.86,.16,.84,[1.05,1.04,.98],e.ry);const y=P(-.35,.565,0);g.box('plaster',...y,1.15,.05,.88,[[.3,.42,.36],[.46,.3,.26],[.3,.36,.5]][(e.x+e.z|0)%3],e.ry);const b=P(.72,.6,0);g.blob('plaster',...b,.2,.09,.32,e.ry,[1.15,1.14,1.1],8,5)},
 dolapla(g,e,P){const w=2*e.s[2],n=Math.max(1,Math.round(w/.4)),c=[[.34,.46,.52],[.5,.33,.24],[.36,.44,.36]][(e.x*7+e.z*3|0)%3];g.box('metal',...P(0,.95,0),.48,1.9,w,c.map(v=>v*.7),e.ry);for(let i=0;i<n;i++){const a=(i+.5)*w/n-w/2;g.box('metal',...P(.245,.97,a),.02,1.78,w/n-.025,c,e.ry);for(let k=0;k<4;k++)g.box('metal',...P(.258,1.62+k*.045,a),.006,.014,w/n*.55,[.06,.06,.07],e.ry);g.box('metal',...P(.262,1.02,a+w/n*.33),.02,.11,.025,[.75,.75,.72],e.ry)}},
 otomat(g,e,P){const c=[[.62,.08,.07],[.08,.22,.5],[.08,.34,.24]][(e.x*5+e.z*9|0)%3];g.box('metal',...P(0,.95,0),.78,1.9,1.02,c,e.ry);g.box('metal',...P(.385,1.1,-.12),.02,1.35,.68,[.05,.05,.06],e.ry);const pal=[[.9,.2,.1],[.95,.7,.1],[.15,.5,.8],[.2,.65,.3],[.9,.9,.85]];for(let i=0;i<5;i++){g.box('metal',...P(.385,.56+i*.25,-.12),.05,.015,.64,[.5,.5,.5],e.ry);for(let j=0;j<5;j++)g.box('plaster',...P(.39,.65+i*.25,-.37+j*.125),.05,.15,.08,pal[(i*3+j*2)%5].map(v=>v*1.2),e.ry)}g.box('lamp',...P(.392,1.8,-.12),.02,.05,.66,[.3,.34,.38],e.ry);g.box('metal',...P(.392,1.2,.36),.02,.3,.16,[.12,.12,.13],e.ry);g.box('lamp',...P(.404,1.27,.36),.01,.06,.1,[.05,.3,.12],e.ry);g.box('metal',...P(.392,.27,-.12),.02,.2,.6,[.03,.03,.03],e.ry)},
 hali(g,e,P){const C=[[.5,.07,.06],[.1,.16,.32],[.55,.3,.1],[.1,.26,.2],[.42,.1,.14]];for(let i=0;i<5;i++){const a=-.6+i*.3,h=1.45+.28*((i*7)%3)/2,c=C[(i+(e.x|0))%5];g.pipe('cuval',P(.1,0,a),P(-.14,h,a*.96),.125,c,12,.125,1);g.pipe('cloth',P(-.10,h*.8,a*.96),P(-.115,h*.86,a*.96),.13,[.85,.7,.42],12,.13)}}};
export function dosCiz(g){for(const e of DS){const C=Math.cos(e.ry),Q=Math.sin(e.ry),P=(f,y,a)=>[e.x+f*C+a*Q,e.y+y,e.z-f*Q+a*C];g.ao=.92;if(OZ[e.k])OZ[e.k](g,e,P);else g.esya(e.k,e.x,e.y,e.z,e.ry,e.s,e.c,0,e.rz)}g.ao=1}
