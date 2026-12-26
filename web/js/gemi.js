// Korsan savaşı: iki yelkenlinin hareketi ve çarpışma geometrisi. Yalnızca durum ve hesap; world.js zemin ve ışın için, kipkorsan.js kurallar için kullanır.
// Gemi kendi ekseninde kutu, duvar ve güverte listesidir; dünyaya x, z, yön ile konur, dalga ise güverteyi hafifçe eğer. Böylece üstündekiler gemiyle birlikte taşınır.
const K=1.15,Y=y=>(y-3.4)*K,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
/* modelin ölçüsünden oyununkine: [baştan kıça z, yarı en] listesi */
const pr=L=>{const A=L.map(([z,w])=>[-z*K,w*K]);return z=>{if(z<=A[0][0])return A[0][1];for(let i=1;i<A.length;i++)if(z<=A[i][0]){const a=A[i-1],b=A[i];return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0])}return A[A.length-1][1]}};
const DIS=pr([[18.4,.15],[16,1.2],[13,2.35],[10,3.7],[7.3,4.55],[4.5,4.95],[1,5.05],[-3,5],[-8,4.45],[-13,3.3],[-17.7,2]]),IC=pr([[8,2.9],[6.6,3.3],[5.2,3.8],[3.8,4],[-3.5,3.95],[-7.1,3.5]]),KIC=pr([[-3.5,3.4],[-9.1,3.15]]),KUL=pr([[-9.2,2.6],[-13,2.2],[-17.3,1.75]]),PRO=pr([[16,1],[13,1.9],[10.5,2.65],[7.4,3.35]]);
/* güverteler: z aralığı, yarı en, yükseklik ve eğim */
const du=(z1,z0,w,y,k=0)=>({a:-z1*K,b:-z0*K,w,y:Y(y),k,z:-z1*K});
export const ANA=Y(6),KB=Y(8.92),KU=Y(11.85);
/* ana güvertenin küpeştesi modelde göz hizasındaydı; ateş edilebilsin diye alçaltıldı. Görüntü de aynı eşlemeyi kullanır (model ölçüsü) */
export const alcalt=(x,y,z)=>{if(y<=6.3||y>=9||Math.abs(x)<2.6)return y;const s=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)},k=s(-3.65,-3,z)*(1-s(6.9,7.5,z)),h=y<7.5?6.3+(y-6.3)*.58:6.996+(y-7.5)*1.336;return y+(h-y)*k};const KUP=6.97;
const GV=[du(8,-7.1,IC,6),/* ambar ızgarası */du(4.15,.95,()=>1.72,6.21),du(-3.72,-9.15,KIC,8.92),{...du(-9.2,-17.3,KUL,11.85),k:(12.45-11.85)/8.1},{...du(16,7.35,PRO,10.95),k:-(10.95-8.75)/8.65}];
/* merdivenler: sağ sol simetrik ikisi kıç güverteye, biri kulenin üstüne */
const MR=[...[1,-1].map(s=>({x0:Math.min(s*1.85,s*3.15)*K,x1:Math.max(s*1.85,s*3.15)*K,a:1.85*K,b:3.75*K,y0:Y(6),y1:Y(8.95)})),{x0:.95*K,x1:2.3*K,a:7.55*K,b:9.45*K,y0:Y(8.92),y1:Y(11.95)}];
/* duvarlar: [x0, z0, x1, z1, alt, üst] */
const DV=[],dv=(x0,z0,x1,z1,a,b)=>DV.push([x0,z0,x1,z1,a,b]),ciz=(f,L,a,b,e=0)=>{for(const s of[1,-1])for(let i=1;i<L.length;i++){const p=-L[i-1]*K,q=-L[i]*K;dv(s*(f(p)+e),p,s*(f(q)+e),q,Y(a),Y(b))}};
ciz(DIS,[18.4,16,13,10,7.3],-1,9.4);ciz(DIS,[7.3,4.5,1,-3,-3.6],-1,KUP);ciz(DIS,[-3.6,-8,-9.2],-1,9.2);ciz(DIS,[-9.2,-13,-17.7],-1,12);dv(-2*K,17.7*K,2*K,17.7*K,Y(-1),Y(12.6));
ciz(IC,[7.3,5.2,3.8,-3.5],6,KUP);ciz(IC,[-3.5,-7.1],6,8.7);dv(-3.5*K,7.15*K,3.5*K,7.15*K,Y(6),Y(8.7));dv(-3.1*K,-8.05*K,3.1*K,-8.05*K,Y(6),Y(8.8));for(const s of[1,-1])dv(s*3.1*K,-8.05*K,s*3.6*K,-7.3*K,Y(6),Y(8.7));
ciz(KIC,[-3.55,-9.1],8.92,9.95,.05);dv(-1.75*K,3.7*K,1.75*K,3.7*K,Y(8.92),Y(9.95));dv(-3.3*K,9.2*K,3.3*K,9.2*K,Y(8.92),Y(10.95));
ciz(KUL,[-9.35,-13,-17.3],11.85,13.1,.05);dv(-1.75*K,17.3*K,1.75*K,17.3*K,Y(12.4),Y(13.4));dv(-2.6*K,9.35*K,.9*K,9.35*K,Y(11.85),Y(12.85));dv(2.35*K,9.35*K,2.6*K,9.35*K,Y(11.85),Y(12.85));
ciz(PRO,[7.4,10.5,13,16],8.8,11,.05);dv(-3.3*K,-7.4*K,3.3*K,-7.4*K,Y(8.8),Y(10.3));
/* toplar: her yanda üç tane; [yan, z] */
export const TX=4.15,TY=ANA+.86,TOP=[1,-1].flatMap(s=>[4.2,1.55,-1.05].map(z=>[s,-z*K]));
/* direkler, tulumba, fıçı ve toplar: [x, z, yarıçap, alt, üst] */
const DR=[[0,.2*K,.5,Y(6),Y(25)],[0,-10.5*K,.42,Y(9),Y(23)],[0,12*K,.45,Y(11.4),Y(24)],[-.1*K,-6.05*K,.42,Y(6),Y(7.3)],[2.65*K,-6.3*K,.62,Y(6),Y(7.2)],...TOP.map(([s,z])=>[s*3.75,z,.5,ANA,ANA+1])];
export const DUM=[0,8.15],DUMY=KB,TUL=[-.1*K,-6.05*K];/* dümen ve tulumba */
export let GM=null;let ZN=0;export const DNZ=-1.3,SINIR=84;
export function gemiKur(m){GM=m?{m,L:[0,1].map(i=>({i,x:m,z:m,yaw:0,v:0,ye:0,dn:0,hp:1500,y:0,p:0,r:0,bat:0,ac:0}))}:null}
export const gemiKoy=(i,x,z,yaw)=>{Object.assign(GM.L[i],{x,z,yaw,v:0,ye:0,dn:0,hp:1500,bat:0,ac:0,hx:0,hz:0,hy:0});salla(GM.L[i],ZN)};
/* yelken hızı (toplu, yarım, tam) */
export const HIZ=[0,2.9,5.3];
const salla=(g,t)=>{const b=g.bat;g.y=.16*Math.sin(t*.7+g.i*2.1)+.09*Math.sin(t*1.13+g.i)-b*b*11;g.p=.017*Math.sin(t*.61+g.i*1.3)-b*.24;g.r=.03*Math.sin(t*.52+g.i*1.7)+g.dn*g.v*.0065+b*.3*(g.i?1:-1)};
/* dünya ile gemi ekseni arası */
export const ic=(g,x,y,z)=>{const c=Math.cos(g.yaw),s=Math.sin(g.yaw),a=x-g.x,b=z-g.z,X=a*c-b*s,Z=a*s+b*c;return[X,y-g.y-X*g.r+Z*g.p,Z]};
export const dis=(g,X,Yy,Z)=>{const c=Math.cos(g.yaw),s=Math.sin(g.yaw);return[g.x+X*c+Z*s,Yy+g.y+X*g.r-Z*g.p,g.z-X*s+Z*c]};
const yakin=(g,x,z,e=0)=>{const a=x-g.x,b=z-g.z;return a*a+b*b<(25+e)*(25+e)};
const zem=(X,Yy,Z)=>{let h=-1e9;for(const d of GV)if(Z>=d.a-.12&&Z<=d.b+.12&&Math.abs(X)<=d.w(Z)+.1){const q=d.y+d.k*(Z-d.z);if(q<=Yy+.42&&q>h)h=q}for(const m of MR)if(X>m.x0-.12&&X<m.x1+.12&&Z>=m.a-.1&&Z<=m.b+.1){const q=m.y0+(m.y1-m.y0)*cl((Z-m.a)/(m.b-m.a),0,1);if(q<=Yy+.55&&q>h)h=q}
 /* küpeştenin üstü */const q=Y(KUP);if(q<=Yy+.42&&q>h&&Z>-7.3*K&&Z<3.6*K&&Math.abs(X)>IC(Z)-.05&&Math.abs(X)<DIS(Z)+.1)h=q;return h};
export function gemiZemin(x,z,y){let h=DNZ;for(const g of GM.L){if(!yakin(g,x,z))continue;const q=ic(g,x,y,z),f=zem(...q);if(f>-1e8){const w=f+(y-q[1]);if(w>h)h=w}}return h}
/* yüksekliğin üstündeki tavan (güvertenin altı) */
export function gemiTavan(x,z,y0,y1){for(const g of GM.L)if(yakin(g,x,z)){const q=ic(g,x,y0,z),k=y0-q[1];for(const d of GV)if(q[2]>d.a&&q[2]<d.b&&Math.abs(q[0])<d.w(q[2])){const a=d.y+d.k*(q[2]-d.z)-.3-1.75;if(q[1]<=a+.05&&y1-k>a)y1=Math.max(y0,a+k)}}return y1}
export function gemiKati(x,z,y,r){for(const g of GM.L){if(!yakin(g,x,z,2))continue;const[X,Q,Z]=ic(g,x,y,z);for(const w of DV){if(w[5]<=Q+.4||w[4]>=Q+1.6)continue;const dx=w[2]-w[0],dz=w[3]-w[1],u=cl(((X-w[0])*dx+(Z-w[1])*dz)/(dx*dx+dz*dz),0,1);if(hyp(w[0]+dx*u-X,w[1]+dz*u-Z)<r)return true}for(const d of DR)if(d[4]>Q+.4&&d[3]<Q+1.6&&hyp(d[0]-X,d[1]-Z)<d[2]+r-.08)return true}return false}
/* ışın: güverteler, duvarlar, direkler ve deniz */
export function gemiIsin(ox,oy,oz,dx,dy,dz,max){let b=null,T=max;if(dy<0&&oy>0){const t=-oy/dy;if(t<T){T=t;b={t,nx:0,ny:1,nz:0,cx:0,cz:0,su:1}}}
 for(const g of GM.L){/* geminin çevresinden geçmiyorsa atla */const ax=g.x-ox,az=g.z-oz,dd=dx*dx+dz*dz,u=dd>1e-9?cl((ax*dx+az*dz)/dd,0,T):0;if(hyp(ax-dx*u,az-dz*u)>25)continue;
  const c=Math.cos(g.yaw),s=Math.sin(g.yaw),[X,Yy,Z]=ic(g,ox,oy,oz),A=dx*c-dz*s,C=dx*s+dz*c,B=dy-A*g.r+C*g.p;let n=null;
  for(const d of GV)for(const al of[0,.3]){const q=B-d.k*C;if(Math.abs(q)<1e-7)continue;const t=(d.y-al+d.k*(Z-d.z)-Yy)/q;if(t>1e-4&&t<T){const z=Z+C*t,x=X+A*t;if(z>=d.a&&z<=d.b&&Math.abs(x)<=d.w(z)){T=t;n=[0,al?-1:1,0]}}}
  for(const m of MR){const e=(m.y1-m.y0)/(m.b-m.a),q=B-e*C;if(Math.abs(q)<1e-7)continue;const t=(m.y0+e*(Z-m.a)-Yy)/q;if(t>1e-4&&t<T){const z=Z+C*t,x=X+A*t;if(z>=m.a&&z<=m.b&&x>=m.x0&&x<=m.x1){T=t;n=[0,q<0?.6:-.6,q<0?-.8:.8]}}}
  for(const w of DV){const ex=w[2]-w[0],ez=w[3]-w[1],D=A*ez-C*ex;if(Math.abs(D)<1e-9)continue;const px=w[0]-X,pz=w[1]-Z,t=(px*ez-pz*ex)/D,v=(px*C-pz*A)/D;if(t>1e-4&&t<T&&v>=0&&v<=1){const y=Yy+B*t;if(y>=w[4]&&y<=w[5]){T=t;const l=hyp(ex,ez),k=D>0?-1:1;n=[ez/l*k,0,-ex/l*k]}}}
  for(const d of DR){const fx=X-d[0],fz=Z-d[1],a=A*A+C*C;if(a<1e-9)continue;const h=(fx*A+fz*C)/a,q=h*h-(fx*fx+fz*fz-d[2]*d[2])/a;if(q<0)continue;const t=-h-Math.sqrt(q);if(t>1e-4&&t<T){const y=Yy+B*t;if(y>=d[3]&&y<=d[4]){T=t;n=[(fx+A*t)/d[2],0,(fz+C*t)/d[2]]}}}
  if(n)b={t:T,nx:n[0]*c+n[2]*s,ny:n[1],nz:-n[0]*s+n[2]*c,cx:0,cz:0,gm:g.i,ah:1}}return b}
/* noktanın gemi gövdesine uzaklığı (gemi ekseninde) */
export const govdeUz=(g,x,y,z)=>{const[X,Q,Z]=ic(g,x,y,z),a=hyp(Math.max(0,Math.abs(X)-DIS(Z)),Math.max(0,Math.abs(Z+.4)-20.8));return hyp(a,Math.max(0,Q-Y(9)))};
/* hangi geminin üstünde: -1 denizde */
export const ustunde=(x,y,z)=>{for(const g of GM.L){if(!yakin(g,x,z))continue;const[X,Q,Z]=ic(g,x,y,z);if(Q>ANA-1.2&&Q<Y(28)&&Z>-21.6&&Z<20.7&&Math.abs(X)<DIS(Z)+.45)return g.i}return-1};
export const disEn=z=>DIS(z),icEn=z=>IC(z);
/* gövdeler birbirinin içine girmez: her gemi beş daireden oluşur */
const DA=[[-17,2.4],[-9,4.6],[-1,5.7],[7,5.4],[15,3.7]];
/* yetkili taraf ve misafir aynı adımı atar; misafir gelen konuma yavaşça yaklaşır */
export function gemiAdim(dt,t,E,yer){ZN=t;const L=GM.L,O=L.map(g=>({...g}));let carp=null;
 for(const g of L){if(g.bat>0&&g.bat<1)g.bat=Math.min(1,g.bat+dt/9);const hd=g.bat?0:HIZ[g.ye]*(.55+.45*cl(g.hp/1000,0,1));g.v+=(hd-g.v)*(1-Math.exp(-dt*(hd>g.v?.22:.3)));g.ac=(g.ac||0)+cl(g.dn-(g.ac||0),-dt*.9,dt*.9);g.yaw-=g.ac*(.025+.19*Math.min(1,g.v/3.4))*dt;const s=Math.sin(g.yaw),c=Math.cos(g.yaw);g.x-=s*g.v*dt;g.z-=c*g.v*dt;
  /* savaş alanının kenarındaki akıntı içeri iter */const a=g.x-GM.m,b=g.z-GM.m,d=hyp(a,b);if(d>SINIR){const k=Math.min(4.5,(d-SINIR)*.6)*dt/d;g.x-=a*k;g.z-=b*k}
  if(g.hx||g.hz||g.hy){const k=1-Math.exp(-dt*3);g.x+=g.hx*k;g.z+=g.hz*k;g.yaw+=g.hy*k;g.hx-=g.hx*k;g.hz-=g.hz*k;g.hy-=g.hy*k}}
 if(L[0].bat<.5&&L[1].bat<.5)for(const[p,r]of DA)for(const[q,R]of DA){const A=L[0],B=L[1],x=A.x+Math.sin(A.yaw)*p-B.x-Math.sin(B.yaw)*q,z=A.z+Math.cos(A.yaw)*p-B.z-Math.cos(B.yaw)*q,d=hyp(x,z)||.01,k=r+R-d;if(k>0){const u=x/d*k*.5,w=z/d*k*.5;A.x+=u;A.z+=w;B.x-=u;B.z-=w;carp={v:Math.max(A.v,B.v),x:B.x+Math.sin(B.yaw)*q+x/d*R,z:B.z+Math.cos(B.yaw)*q+z/d*R,bas:p<-9||q<-9};A.v*=1-dt*1.6;B.v*=1-dt*1.6}}
 for(const g of L)salla(g,t);
 for(const e of E){if(!e.alive){if(e.gm>=0){const g=L[e.gm];[e.x,e.y,e.z]=dis(g,...ic(O[e.gm],e.x,e.y,e.z));e.yaw+=g.yaw-O[e.gm].yaw}continue}if(yer(e)){const i=e.gm;if(i>=0){const g=L[i],q=ic(O[i],e.x,e.y,e.z);[e.x,e.y,e.z]=dis(g,...q);e.yaw+=g.yaw-O[i].yaw}e.gm=ustunde(e.x,e.y,e.z)}e.gl=e.gm>=0?[e.gm,...ic(L[e.gm],e.x,e.y,e.z)]:null}
 return carp}
