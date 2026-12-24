// Harita: ızgara, çarpışma, ışın, yol bulma ve görünen dünya.
import {G,T,worldMat,SF,setSky} from './gfx.js';
import {MAPS} from './data.js';
import {mergeGeometries} from '../vendor/jsm/utils/BufferGeometryUtils.js';
export const N=34,S=3,H=new Float32Array(N*N),K=new Uint8Array(N*N);
export let MAP=MAPS.kervan,MID='kervan';
export function layout(id){
 MID=id;MAP=MAPS[id];K.fill(1);for(let z=0;z<N;z++)for(let x=0;x<N;x++)H[z*N+x]=MAP.h(x,z);
 const box=(x,z,w,d,f)=>{for(let j=z;j<z+d;j++)for(let i=x;i<x+w;i++)f(j*N+i,i,j)};
 for(const c of MAP.carve)box(...c,i=>{H[i]=0;K[i]=0});for(const c of MAP.fill||[])box(...c,(i,x,z)=>{H[i]=MAP.h(x,z);K[i]=1});
 for(const[x,z,w,d,h]of MAP.up||[])box(x,z,w,d,i=>{if(!K[i])H[i]=h});for(const c of MAP.low||[])box(c[0],c[1],c[2],c[3],i=>{H[i]=c[4];K[i]=3});
 for(const c of MAP.cont||[])box(c[0],c[1],c[2],c[3],i=>{H[i]=2.6*c[4];K[i]=3});for(const[x,z,h]of MAP.obj){H[z*N+x]=(K[z*N+x]?0:H[z*N+x])+h;K[z*N+x]=2}}
export const cellH=(x,z)=>x<0||z<0||x>=N||z>=N?20:H[z*N+x];
export const hW=(x,z)=>cellH(Math.floor(x/S),Math.floor(z/S));
export const inB=(x,z,b)=>x>=b[0]*S&&x<(b[0]+b[2])*S&&z>=b[1]*S&&z<(b[1]+b[3])*S;
export const siteAt=(x,z)=>inB(x,z,MAP.site.A)?'A':inB(x,z,MAP.site.B)?'B':'';
const CR=.36,CO=[[CR,CR],[CR,-CR],[-CR,CR],[-CR,-CR]];
export const blocked=(x,z,y)=>CO.some(c=>hW(x+c[0],z+c[1])>y+.35);
export const floorAt=(x,z,y)=>{let h=0;for(const c of CO){const v=hW(x+c[0],z+c[1]);if(v<=y+.36&&v>h)h=v}return h};
export function cast(ox,oy,oz,dx,dy,dz,max){
 let cx=Math.floor(ox/S),cz=Math.floor(oz/S),t=0,ax=0;const sx=dx>0?1:-1,sz=dz>0?1:-1,ddx=Math.abs(S/(dx||1e-9)),ddz=Math.abs(S/(dz||1e-9));
 let mx=((dx>0?cx+1:cx)*S-ox)/(dx||1e-9),mz=((dz>0?cz+1:cz)*S-oz)/(dz||1e-9);if(mx<0)mx=1e9;if(mz<0)mz=1e9;
 while(t<max){const h=cellH(cx,cz),y=oy+dy*t,n=Math.min(mx,mz);if(y<h&&t>0)return{t,nx:ax===1?-sx:0,ny:0,nz:ax===2?-sz:0,cx,cz};if(dy<0&&oy+dy*n<h){const u=(h-oy)/dy;if(u<=max)return{t:Math.max(0,u),nx:0,ny:1,nz:0,cx,cz}}
  if(mx<mz){t=mx;mx+=ddx;cx+=sx;ax=1}else{t=mz;mz+=ddz;cz+=sz;ax=2}}
 return{t:max,none:1,nx:0,ny:0,nz:0}}
export function path(x0,z0,x1,z1){const cl=(v,a,b)=>v<a?a:v>b?b:v;
 const c=(x,z)=>{x=cl(Math.floor(x/S),0,N-1);z=cl(Math.floor(z/S),0,N-1);if(!K[z*N+x])return z*N+x;let b=-1,bd=1e9;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const X=x+i,Z=z+j;if(X>=0&&Z>=0&&X<N&&Z<N&&!K[Z*N+X]&&i*i+j*j<bd){bd=i*i+j*j;b=Z*N+X}}return b};
 const s=c(x0,z0),g=c(x1,z1);if(s<0||g<0)return[];const nx=new Int16Array(N*N).fill(-1),q=[g];nx[g]=g;const D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 for(let k=0;k<q.length&&nx[s]<0;k++){const u=q[k],x=u%N,z=u/N|0;for(const[i,j]of D){const X=x+i,Z=z+j;if(X<0||Z<0||X>=N||Z>=N)continue;const v=Z*N+X;if(K[v]||nx[v]>=0||(i&&j&&(K[z*N+X]||K[Z*N+x]))||H[u]>H[v]+.35||(i&&j&&Math.max(H[z*N+X],H[Z*N+x])>H[v]+.35))continue;nx[v]=u;q.push(v)}}
 if(nx[s]<0)return[];const r=[];let u=s;while(u!==g){u=nx[u];r.push([(u%N+.5)*S,((u/N|0)+.5)*S])}if(!r.length)r.push([(g%N+.5)*S,((g/N|0)+.5)*S]);return r}

/* ---------- görünen dünya ---------- */
const hsh=(a,b,c=0)=>{let h=(a*374761393+b*668265263+c*1274126177)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
const lin=c=>{const k=new T.Color(c);return[k.r,k.g,k.b]};
const STY={
 kervan:{wall:['stone','stone','adobe'],tint:['#ffffff','#f0ddc6','#e7dccb','#d9c3a8'],floor:'pave',ft:'#ffffff',box:'#d8b690',trim:'stone',door:['#5b3a22','#40505a','#6a2f22'],aw:['#b5452f','#c9963e','#4f6b72'],prop:['crate'],low:'stall'},
 liman:{wall:['sheet','concrete','sheet'],tint:['#dfe9ee','#f2efe9','#c9d3d6','#b8cbd4'],floor:'asphalt',ft:'#ffffff',box:'#e0c39c',trim:'concrete',door:['#38566b','#7a3a2a','#4a4f52'],aw:['#33607a'],prop:['crate','barrel','crate'],low:'stall'},
 us:{wall:['concrete','concrete','sheet'],tint:['#e9edf2','#cfd8e0','#dbe0e4'],floor:'snow',ft:'#ffffff',box:'#66705a',trim:'concrete',door:['#4a5558','#5c4a3a'],aw:['#5b6a5a'],prop:['crate','bags','barrel'],low:'stall'},
 toz:{wall:['adobe','adobe','stone'],tint:['#ffffff','#f3e4cc','#eadbc2','#fff3dc'],floor:'sand',ft:'#ffffff',box:'#e2c39a',trim:'adobe',door:['#3f6272','#6b4327','#6d7f5a'],aw:['#a8503a','#d0b06a','#3f6b77'],prop:['crate','bags','crate'],low:'stall'},
 carsi:{wall:['adobe','adobe','stone'],tint:['#ffffff','#f1cdb2','#cfe0de','#f3dfb6'],floor:'pave',ft:'#f4ede2',box:'#dcb98c',trim:'stone',door:['#2f6a73','#6b3f24','#7a2c26'],aw:['#b03a2c','#2c7480','#d29a35','#5d7a3c'],prop:['crate','barrel'],low:'stall'}};
STY.poligon={...STY.liman,wall:['concrete'],prop:['crate','bags']};
class Geo{constructor(){this.m={}}
 b(k){return this.m[k]||(this.m[k]={p:[],n:[],u:[],c:[],i:[]})}
 quad(k,a,b,c,d,col,uv,ao){const g=this.b(k),o=g.p.length/3,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
  const s=SF[k]?.[1]||1;[a,b,c,d].forEach((q,i)=>{g.p.push(q[0],q[1],q[2]);g.n.push(x,y,z);const t=uv?uv[i]:Math.abs(y)>.7?[q[0],-q[2]]:Math.abs(x)>Math.abs(z)?[-q[2]*Math.sign(x),q[1]]:[q[0]*Math.sign(z),q[1]];g.u.push(t[0]/s,t[1]/s);g.c.push(col[0],col[1],col[2],ao?ao[i]:this.ao??1)});g.i.push(o,o+1,o+2,o,o+2,o+3)}
 /* döndürülmüş kutu; uv yerel */
 box(k,x,y,z,w,h,d,col,ry=0,o={}){if(G.q<1&&w+h+d-Math.max(w,h,d)-Math.min(w,h,d)<.05)return;const c=Math.cos(ry),s=Math.sin(ry),X=w/2,Y=h/2,Z=d/2,P=(a,b,e)=>[x+a*c+e*s,y+b,z-a*s+e*c],r=o.r??hsh(x*100|0,z*100|0,y*100|0)*4,q=(A,B,C,D,wu,hv,sw)=>this.quad(k,A,B,C,D,col,sw?[[r,r],[r,r+wu],[r-hv,r+wu],[r-hv,r]]:[[r,r],[r+wu,r],[r+wu,r+hv],[r,r+hv]]);const v=o.v;
  q(P(-X,-Y,Z),P(X,-Y,Z),P(X,Y,Z),P(-X,Y,Z),w,h,v);q(P(X,-Y,-Z),P(-X,-Y,-Z),P(-X,Y,-Z),P(X,Y,-Z),w,h,v);q(P(X,-Y,Z),P(X,-Y,-Z),P(X,Y,-Z),P(X,Y,Z),d,h,v);q(P(-X,-Y,-Z),P(-X,-Y,Z),P(-X,Y,Z),P(-X,Y,-Z),d,h,v);q(P(-X,Y,Z),P(X,Y,Z),P(X,Y,-Z),P(-X,Y,-Z),w,d,o.vt);if(!o.nb)q(P(-X,-Y,-Z),P(X,-Y,-Z),P(X,-Y,Z),P(-X,-Y,Z),w,d)}
 /* iki nokta arası boru */
 pipe(k,a,b,r,col,n=8,r2=r,cap=0){if(G.q<1)n=Math.min(n,r>.12?8:4);const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();d.normalize();const u=Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0),e=new T.Vector3().crossVectors(d,u).normalize(),f=new T.Vector3().crossVectors(e,d);const g=this.b(k),s=SF[k]?.[1]||1,o=g.p.length/3;
  for(let i=0;i<=n;i++){const t=i/n*6.28318,c=Math.cos(t),v=Math.sin(t),X=e.x*c+f.x*v,Y=e.y*c+f.y*v,Z=e.z*c+f.z*v;for(const[q,R,h]of[[a,r,0],[b,r2,L]]){g.p.push(q[0]+X*R,q[1]+Y*R,q[2]+Z*R);g.n.push(X,Y,Z);g.u.push(t*r/s,h/s);g.c.push(...col,this.ao??1)}}
  for(let i=0;i<n;i++){const q=o+i*2;g.i.push(q,q+1,q+2,q+1,q+3,q+2)}
  if(cap)for(const[q,R,w]of[[a,r,-1],[b,r2,1]]){const c=g.p.length/3;g.p.push(...q);g.n.push(d.x*w,d.y*w,d.z*w);g.u.push(0,0);g.c.push(...col,this.ao??1);for(let i=0;i<=n;i++){const t=i/n*6.28318,C=Math.cos(t),v=Math.sin(t);g.p.push(q[0]+(e.x*C+f.x*v)*R,q[1]+(e.y*C+f.y*v)*R,q[2]+(e.z*C+f.z*v)*R);g.n.push(d.x*w,d.y*w,d.z*w);g.u.push(C*R/s,v*R/s);g.c.push(...col,this.ao??1)}for(let i=0;i<n;i++)w>0?g.i.push(c,c+2+i,c+1+i):g.i.push(c,c+1+i,c+2+i)}}
 blob(k,x,y,z,rx,ry,rz,ro,col,n=8,m=5){if(G.q<1){n=6;m=3}const g=this.b(k),o=g.p.length/3,c=Math.cos(ro),s=Math.sin(ro),sg=(v,e)=>Math.sign(v)*Math.abs(v)**e;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*6.28318,b=(j/m-.5)*3.14159,X=sg(Math.cos(b),.6)*sg(Math.cos(a),.7),Y=sg(Math.sin(b),.8),Z=sg(Math.cos(b),.6)*sg(Math.sin(a),.7),nx=Math.cos(b)*Math.cos(a),nz=Math.cos(b)*Math.sin(a);g.p.push(x+X*rx*c+Z*rz*s,y+Y*ry,z-X*rx*s+Z*rz*c);g.n.push(nx*c+nz*s,Math.sin(b),-nx*s+nz*c);g.u.push(i/n*.5,j/m*.3);g.c.push(...col,(this.ao??1)*(.55+.45*j/m))}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=o+j*(n+1)+i;g.i.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}}
 /* telefonda dünya karelere bölünür, görünmeyen kareler çizilmez */
 split(){const R={},C=N*S/2+.01;for(const k in this.m){const g=this.m[k],Z={};if(g.i.length<24000){R[k]=g;continue}for(let i=0;i<g.i.length;i+=3){const a=g.i[i]*3,q=Math.floor(g.p[a]/C)+','+Math.floor(g.p[a+2]/C),z=Z[q]||(Z[q]={p:[],n:[],u:[],c:[],i:[],m:new Map()});for(let j=0;j<3;j++){const v=g.i[i+j];let w=z.m.get(v);if(w===undefined){w=z.p.length/3;z.m.set(v,w);z.p.push(g.p[v*3],g.p[v*3+1],g.p[v*3+2]);z.n.push(g.n[v*3],g.n[v*3+1],g.n[v*3+2]);z.u.push(g.u[v*2],g.u[v*2+1]);z.c.push(g.c[v*4],g.c[v*4+1],g.c[v*4+2],g.c[v*4+3])}z.i.push(w)}}for(const q in Z)R[k+'@'+q]=Z[q]}this.m=R}
 mesh(out,mats){if(G.q<2)this.split();for(const K_ in this.m){const k=K_.split('@')[0],g=this.m[K_],b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new T.Float32BufferAttribute(g.u,2));b.setAttribute('color',new T.Float32BufferAttribute(g.c,4));b.setIndex(g.i.length>65535||g.p.length>196605?new T.Uint32BufferAttribute(g.i,1):new T.Uint16BufferAttribute(g.i,1));const m=new T.Mesh(b,mats(k));m.castShadow=k!=='glass'&&k!=='lamp';m.receiveShadow=true;out.add(m)}}}
/* ışınla ortam gölgesi: gökyüzünü ne kadar görüyor */
const DIRS=[];for(let r=0;r<3;r++)for(let i=0;i<7;i++){const e=[.22,.62,1.05][r],a=(i+r*.33)/7*6.28318;DIRS.push([Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)])}
function skyAO(x,y,z,nx,ny,nz){let s=0,w=0;for(const d of DIRS){const c=d[0]*nx+d[1]*ny+d[2]*nz;if(c<=.05)continue;w+=c;const h=cast(x+nx*.03,y+ny*.03,z+nz*.03,d[0],d[1],d[2],24);s+=c*(h.none?1:Math.min(1,h.t/24)*.75+.10)}return w?.12+.88*s/w:1}
let group=null;export const LAMPS=[];
export function buildWorld(id){
 if(id!==MID||!group)layout(id);if(group){G.scene.remove(group);group.traverse(o=>{o.geometry?.dispose()})}
 group=new T.Group();LAMPS.length=0;const st=STY[id],g=new Geo(),I=(x,z)=>z*N+x,W=[1,1,1];
 const isW=(x,z)=>x<0||z<0||x>=N||z>=N||K[I(x,z)]===1;
 const base=(x,z)=>{const k=K[I(x,z)];if(!k)return H[I(x,z)];if(k===1)return 0;let h=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b;if(X>=0&&Z>=0&&X<N&&Z<N&&!K[I(X,Z)])h=Math.max(h,H[I(X,Z)])}for(const u of MAP.up||[])if(x>=u[0]&&x<u[0]+u[2]&&z>=u[1]&&z<u[1]+u[3])h=u[4];return h};
 /* zemin */
 const fc=lin(st.ft);const rw=G.q>0?3:2;
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){if(K[I(x,z)]===1)continue;const y=base(x,z),s=S/rw,A=[];for(let j=0;j<=rw;j++)for(let i=0;i<=rw;i++){const X=Math.min(Math.max(x*S+i*s,x*S+.04),x*S+S-.04),Z=Math.min(Math.max(z*S+j*s,z*S+.04),z*S+S-.04);A.push(K[I(x,z)]?.3:skyAO(X,y,Z,0,1,0))}
  for(let j=0;j<rw;j++)for(let i=0;i<rw;i++){const a=x*S+i*s,b=z*S+j*s,q=j*(rw+1)+i;g.quad(st.floor,[a,y,b+s],[a+s,y,b+s],[a+s,y,b],[a,y,b],fc,null,[A[q+rw+1],A[q+rw+2],A[q+1],A[q]])}
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b;if(isW(X,Z))continue;const h=base(X,Z);if(h<y-.01){const x0=a?(a>0?(x+1)*S:x*S):x*S,z0=b?(b>0?(z+1)*S:z*S):z*S;const P=a?[[x0,h,a>0?z*S+S:z*S],[x0,h,a>0?z*S:z*S+S]]:[[b>0?x*S:x*S+S,h,z0],[b>0?x*S+S:x*S,h,z0]];const up=p=>[p[0],y,p[2]];g.quad(st.trim==='adobe'?'stone':st.trim,P[0],P[1],up(P[1]),up(P[0]),[.85,.82,.78],null,[.5,.5,.9,.9])}}}
 /* duvarlar: aynı yükseklikteki yüzler tek cepheye birleşir */
 const runs=[],blk=(x,z)=>[(x>>2),(z>>2)];
 for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])for(let l=0;l<N;l++){let r=null;for(let t=0;t<=N;t++){const x=dx?l:t,z=dx?t:l;let ok=false,h=0,key='',nb=0;if(t<N&&K[I(x,z)]===1&&!isW(x+dx,z+dz)){ok=true;h=H[I(x,z)];nb=base(x+dx,z+dz);key=h.toFixed(2)+blk(x,z)}if(r&&(!ok||key!==r.key)){runs.push(r);r=null}if(ok){if(!r)r={dx,dz,l,t0:t,n:0,h,key,b:blk(x,z),y:9,ys:[]};r.n++;r.y=Math.min(r.y,nb);r.ys.push(nb)}}}
 for(let z=0;z<N;z++)for(let x=0;x<N;x++)if(K[I(x,z)]===1){const h=H[I(x,z)];const vis=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].some(([a,b])=>!isW(x+a,z+b));if(vis||hsh(x,z)<.5)g.quad('concrete',[x*S,h,z*S+S],[x*S+S,h,z*S+S],[x*S+S,h,z*S],[x*S,h,z*S],id==='us'?[1.5,1.55,1.6]:[.8,.76,.7]);
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b;if(X<0||Z<0||X>=N||Z>=N||K[I(X,Z)]!==1)continue;const h2=H[I(X,Z)];if(h2<h-.01){const x0=a?(a>0?(x+1)*S:x*S):x*S,z0=b?(b>0?(z+1)*S:z*S):z*S,P=a?[[x0,h2,a>0?z*S+S:z*S],[x0,h2,a>0?z*S:z*S+S]]:[[b>0?x*S:x*S+S,h2,z0],[b>0?x*S+S:x*S,h2,z0]];const c=lin(st.tint[Math.floor(hsh(...blk(x,z),5)*st.tint.length)]),m=st.wall[Math.floor(hsh(...blk(x,z),9)*st.wall.length)];g.quad(m,P[0],P[1],[P[1][0],h,P[1][2]],[P[0][0],h,P[0][2]],c)}}}
 for(const r of runs){const m=st.wall[Math.floor(hsh(...r.b,9)*st.wall.length)],c=lin(st.tint[Math.floor(hsh(...r.b,5)*st.tint.length)]);r.m=m;r.c=c;
  // yerel eksen: u sağa, n dışa
  const n=[r.dx,0,r.dz],u=[r.dz,0,-r.dx],pl=(r.l+(r.dx+r.dz>0?1:0))*S,L=r.n*S,o=r.dx?[pl,0,(r.dx>0?(r.t0+r.n)*S:r.t0*S)]:[(r.dz>0?r.t0*S:(r.t0+r.n)*S),0,pl];r.L=L;r.P=(a,y,d=0)=>[o[0]+u[0]*a+n[0]*d,y,o[2]+u[2]*a+n[2]*d];r.ry=Math.atan2(n[0],n[2]);r.nv=n;
  const cols=r.n*(G.q>0?2:1),ry=[r.y,r.y+.5,r.y+1.4,r.y+3,r.h].filter((v,i,a)=>!i||v>a[i-1]+.05&&v<=r.h),AO=ry.map(y=>Array.from({length:cols+1},(_,i)=>{const p=r.P(Math.min(L-.05,Math.max(.05,i*L/cols)),y+.02,.0);return skyAO(p[0],p[1],p[2],n[0],0,n[2])*(y<r.y+.1?.7:1)}));
  for(let j=0;j<ry.length-1;j++)for(let i=0;i<cols;i++){const a=i*L/cols,b=(i+1)*L/cols;g.quad(m,r.P(a,ry[j]),r.P(b,ry[j]),r.P(b,ry[j+1]),r.P(a,ry[j+1]),c,null,[AO[j][i],AO[j][i+1],AO[j+1][i+1],AO[j+1][i]])}
  g.ao=.8;facade(g,r,st,id);g.ao=1}
 props(g,st,id,base);outskirts(g,st,id);
 const mats=k=>k==='glass'?(glassM||(glassM=new T.MeshStandardMaterial({color:0x10161b,roughness:.07,metalness:.35,envMapIntensity:1.5}))):k==='lamp'?(lampM||(lampM=new T.MeshBasicMaterial({color:new T.Color(5,3.4,1.6)}))):worldMat(k,{dirt:['adobe','stone','concrete','sheet','cont'].includes(k)&&id!=='us'?.8:0,side:k==='cloth'||k==='leaf'?T.DoubleSide:T.FrontSide,ns:k==='sand'?.8:1});
 g.mesh(group,mats);for(const d of decals)group.add(d);decals.length=0;G.scene.add(group);G.sun.shadow.needsUpdate=true;return group}
let glassM,lampM;const decals=[];
function text(s,x,y,z,ry,w,col,flat,al=.85){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.translate(128,128);q.font='800 210px "Arial Narrow",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=col;q.fillText(s,0,12);if(flat){q.lineWidth=14;q.strokeStyle=col;q.strokeRect(-116,-116,232,232)}q.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){q.globalAlpha=Math.random()*.5;const r=Math.random()**3*13;q.beginPath();q.arc(Math.random()*256-128,Math.random()*256-128,r,0,7);q.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,w),new T.MeshStandardMaterial({map:t,transparent:true,opacity:al,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));if(flat)m.rotation.set(-Math.PI/2,0,ry);else m.rotation.y=ry;m.position.set(x,y,z);m.receiveShadow=true;decals.push(m)}
/* ---------- cephe süsleri: hiçbiri yolu daraltmaz ---------- */
function facade(g,r,st,id){
 const P=r.P,L=r.L,h=r.h,y0=r.y,ry=r.ry,R=(i,k)=>hsh(r.l*41+i,r.t0*17+(r.dx*3+r.dz)*7,k),bx=(k,a,y,d,w,hh,dd,c,o)=>{const p=P(a,y,d);g.box(k,p[0],p[1],p[2],w,hh,dd,c,ry,o)};
 const ind=id==='liman'||id==='us'||id==='poligon',tr=st.trim==='adobe'?'adobe':st.trim,tc=r.c.map(v=>v*.9),dk=[.05,.05,.055],W=[1,1,1];
 bx(tr==='adobe'?'stone':tr,L/2,y0+.17,.035,L,.34,.07,tc.map(v=>v*.82));bx(tr,L/2,h-.02,.05,L+.1,.24,.2,tc);bx(tr,L/2,h+.22,-.12,L,.3,.24,tc);
 if(id==='us')bx('snow',L/2,h+.42,-.08,L+.06,.12,.4,W);
 if(!ind&&h>5.2)for(let a=.5;a<L;a+=.75)if(R(a*10|0,3)<.9&&id==='toz')g.pipe('wood',P(a,h-.62,0),P(a,h-.62,.3),.055,[.55,.42,.32],7,.05,1);
 for(let i=0;i<r.n;i++){const a=i*S+1.5,q=R(i,1),fy=r.ys[r.dx>0||r.dz<0?r.n-1-i:i]??y0,p=P(a,1.5,.4),site=K[Math.floor(p[2]/S)*N+Math.floor(p[0]/S)];const c0=lin(st.door[Math.floor(R(i,2)*st.door.length)]);
  const win=(y,w=1.05,hh=1.25,sh=R(i,8)<.6)=>{if(y+hh/2+.2>h)return;bx('glass',a,y,.012,w,hh,.02,W);const f=lin(ind?'#4d5357':'#6d5038');for(const s of[-1,1])bx(ind?'metal':'wood',a+s*(w/2+.04),y,.045,.09,hh+.16,.09,f,{v:1});bx(ind?'metal':'wood',a,y+hh/2+.04,.045,w+.16,.09,.09,f);bx(ind?'metal':'wood',a,y,.03,.05,hh,.05,f);bx(ind?'metal':'wood',a,y+.12,.03,w,.045,.05,f);bx(tr==='adobe'?'stone':tr,a,y-hh/2-.07,.09,w+.34,.1,.2,tc);
   if(ind){for(let b=-2;b<=2;b++)g.pipe('metal',P(a+b*w/5,y-hh/2,.1),P(a+b*w/5,y+hh/2,.1),.011,dk,5)}else if(sh)for(const s of[-1,1]){bx('wood',a+s*(w*.75+.07),y,.05,w/2,hh+.06,.05,c0,{v:0});for(let b=0;b<7;b++)bx('wood',a+s*(w*.75+.07),y-hh/2+.1+b*hh/7,.082,w/2-.1,.035,.02,c0.map(v=>v*.7))}else for(let b=-2;b<=2;b++)g.pipe('metal',P(a+b*w/5,y-hh/2,.1),P(a+b*w/5,y+hh/2,.1),.011,dk,5)};
  if(q<.17&&site!==1&&h>3){ // kapı
   const w=ind&&R(i,4)<.5?2.5:1.15,hh=w>2?2.7:2.2;if(w>2){bx('sheet',a,fy+hh/2,.03,w,hh,.05,c0.map(v=>v*1.6),{v:1});for(const s of[-1,1])bx('metal',a+s*(w/2+.06),fy+hh/2,.07,.12,hh,.14,dk);bx('metal',a,fy+hh+.14,.12,w+.3,.3,.26,[.3,.32,.34])}
   else{bx(ind?'metal':'wood',a,fy+hh/2,.03,w,hh,.05,c0,{v:1});for(const s of[-1,1])bx(tr==='adobe'?'stone':tr,a+s*(w/2+.1),fy+hh/2,.07,.2,hh+.1,.14,tc);bx(tr==='adobe'?'stone':tr,a,fy+hh+.14,.09,w+.6,.26,.2,tc);bx(ind?'metal':'wood',a,fy+hh*.72,.07,w*.7,.5,.03,c0.map(v=>v*.75));bx(ind?'metal':'wood',a,fy+hh*.3,.07,w*.7,.7,.03,c0.map(v=>v*.75));bx('metal',a+w*.38,fy+1.02,.1,.04,.16,.06,[.5,.42,.2]);
    if(R(i,6)<.6){const l=P(a,fy+hh+.62,.16);bx('metal',a,fy+hh+.7,.1,.2,.08,.2,dk);g.box('lamp',l[0],l[1],l[2],.13,.09,.11,W,ry);LAMPS.push(l)}}}
  else if(q<.46&&h>4)win(fy+1.95+(ind?.6:0));
  if(h>5.4&&R(i,11)<.62)win(4.55,.95,1.15);
  if(!ind&&q>=.46&&q<.66&&h>3.6){ // tente
   const c=lin(st.aw[Math.floor(R(i,12)*st.aw.length)]),w=2.5,y=fy+3,d=1.05;g.quad('cloth',P(a-w/2,y-.42,d),P(a+w/2,y-.42,d),P(a+w/2,y,.03),P(a-w/2,y,.03),c);g.quad('cloth',P(a-w/2,y-.66,d+.01),P(a+w/2,y-.66,d+.01),P(a+w/2,y-.42,d),P(a-w/2,y-.42,d),c);for(const s of[-1,1])g.pipe('metal',P(a+s*w*.47,y-.9,.02),P(a+s*w*.47,y-.43,d-.03),.014,dk,5)}
  if(q>.70&&q<.80&&h>4){const y=3.35;bx('metal',a,y,.22,.82,.56,.34,[1.25,1.25,1.2]);const f=P(a-.12,y,.395);g.pipe('metal',P(a-.12,y,.39),P(a-.12,y,.4),.2,dk,14,.2,1);for(let b=0;b<6;b++)bx('metal',a+.27,y-.2+b*.08,.395,.2,.02,.02,dk);g.pipe('metal',P(a+.36,y-.28,.08),P(a+.36,fy+.4,.05),.018,[.2,.2,.2],5)}
  if(q>.83&&q<.93){const e=a+1.2;g.pipe('metal',P(e,fy+.1,.09),P(e,h-.1,.09),.052,ind?[.5,.52,.54]:[.42,.36,.3],9);for(let y=fy+.8;y<h;y+=1.6)bx('metal',e,y,.06,.15,.05,.13,dk)}
  if(R(i,21)<.2&&h>4.4){bx('metal',a-.9,fy+1.4,.07,.34,.46,.14,ind?[.55,.58,.6]:[.6,.58,.5]);g.pipe('metal',P(a-.9,fy+1.63,.05),P(a-.9,h-.2,.04),.014,dk,5)}
  // sokağın karşısına kablo
  if(R(i,30)<(ind?.10:.24)&&h>4.4&&(r.dx>0||r.dz>0)){const y=4.3+R(i,31)*.7,s=P(a,y,.02),c=cast(s[0],y,s[2],r.nv[0],0,r.nv[2],15);if(!c.none&&c.t>4&&c.t<14){const m=9,sg=.35+R(i,32)*.4,Q=t=>[s[0]+r.nv[0]*c.t*t,y-sg*4*t*(1-t),s[2]+r.nv[2]*c.t*t];for(let k=0;k<m;k++)g.pipe('metal',Q(k/m),Q((k+1)/m),.012,[.03,.03,.03],4);
   if(!ind&&R(i,33)<.6)for(let k=1;k<m;k++){const t=k/m,p=Q(t),cc=lin(st.aw[k%st.aw.length]);if(id==='carsi'&&R(i,34)<.6){g.pipe('metal',p,[p[0],p[1]-.18,p[2]],.006,dk,4);g.blob('lamp',p[0],p[1]-.27,p[2],.07,.1,.07,0,W,7,4)}else{const w=.42,hh=.5+.3*R(k,35),b=[p[0]+r.nv[0]*w/2,p[1],p[2]+r.nv[2]*w/2],a_=[p[0]-r.nv[0]*w/2,p[1],p[2]-r.nv[2]*w/2];g.quad('cloth',[a_[0],a_[1]-hh,a_[2]],[b[0],b[1]-hh,b[2]],b,a_,cc)}}}}}
 for(const s of MAP.signs||[]){}
}
/* ---------- sandık, varil, kum torbası, konteyner, tezgâh ---------- */
function crate(g,x,y,z,s,ry,c,h=s){g.box('wood',x,y+h/2,z,s-.07,h-.07,s-.07,c,ry,{nb:1});const b=.11,d=c.map(v=>v*.72),C=Math.cos(ry),Q=Math.sin(ry),P=(a,e)=>[x+a*C+e*Q,z-a*Q+e*C];
 for(const u of[-1,1])for(const v of[-1,1]){const p=P(u*(s/2-b/2),v*(s/2-b/2));g.box('wood',p[0],y+h/2,p[1],b,h,b,d,ry,{v:1})}for(const e of[0,1,2,3]){const a=e*Math.PI/2,o=s/2-.02,p=P(Math.sin(a)*o,Math.cos(a)*o);for(const yy of[b/2,h-b/2])g.box('wood',p[0],y+yy,p[1],s-2*b,b,.05,d,ry+a);g.box('wood',p[0],y+h/2,p[1],b*.9,h-2*b,.05,d,ry+a,{v:1})}}
function props(g,st,id,base){
 const bc=lin(st.box);
 for(const[x,z,h]of MAP.obj){const cx=x*S+1.5,cz=z*S+1.5,y=base(x,z),n=h>2?2:1,hh=h/n,R=k=>hsh(x,z,k);let ty=st.prop[Math.floor(R(1)*st.prop.length)];
  g.ao=.72;
  if(ty==='bags'){for(let j=0;j<Math.round(h/.23);j++){const yy=y+j*.23+.115,off=(j%2)*.25;for(let i=0;i<6;i++)for(const s of[0,1,2,3]){const a=s*Math.PI/2,t=-1.25+i*.5+off,o=1.33-(j/(h/.23))*.05;if(t>1.4)continue;g.blob('cloth',cx+Math.cos(a)*t+Math.sin(a)*o,yy,cz-Math.sin(a)*t+Math.cos(a)*o,.27,.125,.16,a+(hsh(i,j,s)-.5)*.12,[.40,.35,.24].map(v=>v*(.8+.35*hsh(i,s,j+x))),7,4)}}g.box('wood',cx,y+h-.05,cz,2.6,.08,2.6,bc.map(v=>v*.8))}
  else if(ty==='barrel'&&n===1){for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=cx-1.11+i*.74,Z=cz-1.11+j*.74,c=lin(['#2f6b8c','#8c3a24','#8a8d86','#c08a2a'][Math.floor(hsh(i,j,x+z)*4)]);if(i>0&&i<3&&j>0&&j<3){continue}g.pipe('metal',[X,y,Z],[X,y+h-.02,Z],.36,c,18,.36,1);for(const q of[.02,.36,.76,h-.04])g.pipe('metal',[X,y+q,Z],[X,y+q+.035,Z],.375,c.map(v=>v*.8),18,.375,1)}g.box('metal',cx,y+h*.5,cz,1.5,h-.04,1.5,[.12,.12,.12])}
  else for(let l=0;l<n;l++)for(let i=0;i<2;i++)for(let j=0;j<2;j++)crate(g,cx+(i-.5)*1.48,y+l*hh,cz+(j-.5)*1.48,1.44,(hsh(x+i,z+j,l)-.5)*.05,bc.map(v=>v*(.78+.4*hsh(x*2+i,z*2+j,l+3))),hh-.01);
  if(id==='us')g.box('snow',cx,y+h+.0,cz,2.86,.05,2.86,[1,1,1])}
 for(const[x,z,w,d,l,col]of MAP.cont||[])for(let k=0;k<l;k++){const long=w>=d,L=Math.max(w,d)*S-.06,B=Math.min(w,d)*S-.06,cx=(x+w/2)*S,cz=(z+d/2)*S,y=k*2.6,c=lin(k?[0x8c3a28,0x2f5f86,0xb98a2c,0x3b7a6c][Math.floor(hsh(x,z,k)*4)]:col).map(v=>v*.85),ry=long?0:Math.PI/2,C=Math.cos(ry),Q=Math.sin(ry),P=(a,e)=>[cx+a*C+e*Q,cz-a*Q+e*C],nn=Math.max(1,Math.round(L/6)),l1=L/nn;
   for(let i=0;i<nn;i++){const o=-L/2+l1*(i+.5),p=P(o,0),c2=i?lin([0x8c3a28,0x2f5f86,0xb98a2c,0x3b7a6c,0x7d8488][Math.floor(hsh(x+i,z,k+7)*5)]).map(v=>v*.85):c;g.box('cont',p[0],y+1.3,p[1],l1-.1,2.5,B-.06,c2,ry);for(const a of[-1,1]){for(const b of[-1,1]){const e=P(o+a*(l1/2-.08),b*(B/2-.05));g.box('metal',e[0],y+1.3,e[1],.16,2.6,.16,c2.map(v=>v*1.1),ry)}const e=P(o,a*(B/2-.05));for(const yy of[.09,2.51])g.box('metal',e[0],y+yy,e[1],l1-.02,.18,.14,c2.map(v=>v*1.1),ry);const f=P(o+a*(l1/2-.06),0);for(const yy of[.09,2.51])g.box('metal',f[0],y+yy,f[1],.14,.18,B-.1,c2.map(v=>v*1.1),ry);
     for(const b of[-.55,-.2,.2,.55]){const q=P(o+a*(l1/2+.005),b*B*.62);g.pipe('metal',[q[0],y+.2,q[1]],[q[0],y+2.4,q[1]],.022,[.4,.4,.4],6)}}}}
 for(const[x,z,w,d,h]of MAP.low||[]){const cx=(x+w/2)*S,cz=(z+d/2)*S,W=w*S,D=d*S,y=0;if(w===2&&d===2){ // şadırvan
   for(let i=0;i<8;i++){const a=i/8*6.283+.39,a2=a+.785,r=2.95,p=[cx+Math.cos(a)*r,cz+Math.sin(a)*r],q=[cx+Math.cos(a2)*r,cz+Math.sin(a2)*r];g.quad('stone',[q[0],0,q[1]],[p[0],0,p[1]],[p[0],h,p[1]],[q[0],h,q[1]],[1.1,1.05,.95]);g.quad('stone',[p[0],h,p[1]],[cx+Math.cos(a)*2.6,h,cz+Math.sin(a)*2.6],[cx+Math.cos(a2)*2.6,h,cz+Math.sin(a2)*2.6],[q[0],h,q[1]],[1.2,1.15,1.05]);g.pipe('stone',[cx+Math.cos(a)*2.3,h-.2,cz+Math.sin(a)*2.3],[cx+Math.cos(a)*2.3,3.6,cz+Math.sin(a)*2.3],.13,[1.2,1.15,1.05],10,.11);const t=[cx,5.1,cz],e=3.3;g.quad('metal',[cx+Math.cos(a2)*e,3.6,cz+Math.sin(a2)*e],[cx+Math.cos(a)*e,3.6,cz+Math.sin(a)*e],t,t,[.36,.42,.42]);g.quad('wood',[cx+Math.cos(a)*e,3.58,cz+Math.sin(a)*e],[cx+Math.cos(a2)*e,3.58,cz+Math.sin(a2)*e],[cx,3.6,cz],[cx,3.6,cz],[.6,.45,.3])}
   g.quad('glass',[cx-2,h-.12,cz+2],[cx+2,h-.12,cz+2],[cx+2,h-.12,cz-2],[cx-2,h-.12,cz-2],[1,1,1]);g.pipe('stone',[cx,0,cz],[cx,1.7,cz],.3,[1.2,1.15,1.05],12,.2,1)}
  else{ // tezgâh
   g.box('wood',cx,h*.42,cz,W-.24,h*.84,D-.24,[.75,.6,.45]);g.box('wood',cx,h-.12,cz,W-.06,.08,D-.06,[1,.85,.65]);const n=Math.max(1,Math.round(W/.62)),m=Math.max(1,Math.round(D/.62)),pal=['#b3341d','#d99a1c','#6f7d2a','#8a4a1e','#c9b27a','#5a2a1c','#d06a1c'];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const X=cx-W/2+(i+.5)*W/n,Z=cz-D/2+(j+.5)*D/m,c=lin(pal[Math.floor(hsh(i+x,j+z)*pal.length)]);g.box('wood',X,h-.05,Z,W/n-.06,.1,D/m-.06,[.6,.45,.3]);g.blob('sand',X,h-.02,Z,W/n*.4,.13,D/m*.4,0,c.map(v=>v*2.2),8,4)}
   const c=lin(STY.carsi.aw[Math.floor(hsh(x,z,3)*4)]);for(const a of[-1,1])for(const b of[-1,1])g.pipe('wood',[cx+a*(W/2-.12),0,cz+b*(D/2-.12)],[cx+a*(W/2-.12),2.75,cz+b*(D/2-.12)],.035,[.6,.45,.32],6);for(const a of[-1,1]){const v=[[cx-W/2-.15,2.6,cz+a*(D/2+.25)],[cx+W/2+.15,2.6,cz+a*(D/2+.25)],[cx+W/2+.15,3.15,cz],[cx-W/2-.15,3.15,cz]];if(a<0)v.reverse();g.quad('cloth',...v,c)}}}
 g.ao=1;
 for(const s of['A','B']){const b=MAP.site[s];if(b[0]>33)continue;const cx=(b[0]+b[2]/2)*S,cz=(b[1]+b[3]/2)*S;let bx=cx,bz=cz,bd=1e9;for(let z=b[1];z<b[1]+b[3];z++)for(let x=b[0];x<b[0]+b[2];x++)if(!K[z*N+x]){const X=x*S+1.5,Z=z*S+1.5,d=Math.hypot(X-cx,Z-cz);if(d<bd){bd=d;bx=X;bz=Z}}text(s,bx,hW(bx,bz)+.012,bz,Math.PI*(MAP.yaw.T?1:0),2.7,'#d8532a',1,.8)}
 for(const[t,x,z,ry]of MAP.signs||[])text(t,x*S,2.35,z*S,ry,1.3,'#1c1a18',0,.8);
 if(id==='toz'||id==='us'||id==='liman')for(const s of['A','B']){const b=MAP.site[s];for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=(b[0]+b[2]/2)*S,Z=(b[1]+b[3]/2)*S,h=cast(X,3.2,Z,a,0,c,24);if(!h.none)text(s,X+a*(h.t-.02),2.9,Z+c*(h.t-.02),Math.atan2(-a,-c),1.5,'#26211d',0,.75)}}}
/* ---------- dış mahalle: duvarların üstünden görünen siluet ---------- */
function outskirts(g,st,id){
 const E=N*S,ind=id==='liman'||id==='us'||id==='poligon';
 for(let i=0;i<46;i++){const e=i%4,t=(hsh(i,1)*1.3-.15)*E,d=9+hsh(i,2)*34,w=8+hsh(i,3)*10,h=6+hsh(i,4)*(ind?7:6.5),x=e===0?t:e===1?t:e===2?-d:E+d,z=e===0?-d:e===1?E+d:t,m=st.wall[i%st.wall.length],c=lin(st.tint[i%st.tint.length]).map(v=>v*.92);g.box(m,x,h/2,z,w,h,w*.8,c,0,{nb:1});g.box('concrete',x,h+.15,z,w+.3,.3,w*.8+.3,[.8,.77,.72]);
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=-1;k<2;k++)for(let y=h-1.8;y>4;y-=2.7){const X=x+a*(w/2+.02)+b*k*w*.28,Z=z+b*(w*.4+.02)+a*k*w*.22;g.box('glass',X,y,Z,1.1,1.25,.04,[1,1,1],a?Math.PI/2:0)}
  if(!ind&&hsh(i,6)<.4)g.pipe('metal',[x,h,z],[x,h+1.3,z],.55,[.75,.75,.72],12,.55,1)}
 const dome=(x,y,z,r,c)=>g.blob('metal',x,y,z,r,r*.95,r,0,c,20,10),min=(x,z,h)=>{g.pipe('stone',[x,0,z],[x,h*.72,z],1.25,[1.2,1.14,1.02],14,1.05);g.pipe('stone',[x,h*.72,z],[x,h*.745,z],1.1,[1.2,1.14,1.02],14,1.75);g.pipe('stone',[x,h*.745,z],[x,h*.78,z],1.75,[1.2,1.14,1.02],14,1.75,1);g.pipe('stone',[x,h*.78,z],[x,h,z],.85,[1.2,1.14,1.02],14,.8);g.pipe('metal',[x,h,z],[x,h*1.17,z],1,[.33,.38,.4],14,.03)};
 if(id==='carsi'||id==='kervan'){const x=id==='carsi'?51:80,z=-34;g.box('stone',x,7,z,24,14,20,[1.15,1.1,1]);dome(x,14,z,9,[.33,.38,.4]);for(const a of[-1,1])dome(x+a*9,13,z+4,3.4,[.33,.38,.4]);min(x-15,z+8,34);min(x+15,z+8,34)}
 if(id==='toz'){min(18,-26,27);dome(26,8,-24,5,[.75,.66,.5]);}
 if(id==='toz'||id==='kervan'||id==='carsi')for(let i=0;i<14;i++){const e=i%4,t=hsh(i,40)*E,d=3.5+hsh(i,41)*4,x=e<2?t:e===2?-d:E+d,z=e===0?-d:e===1?E+d:t,h=8+hsh(i,42)*4;let q=[x,0,z];const lx=(hsh(i,43)-.5)*1.6,lz=(hsh(i,44)-.5)*1.6;for(let k=1;k<=5;k++){const u=k/5,p=[x+lx*u*u,h*u,z+lz*u*u];g.pipe('wood',q,p,.2-.02*k,[.6,.5,.4],8,.18-.02*k);q=p}
   for(let f=0;f<15;f++){const a=f/15*6.283+hsh(i,f)*.4,L=2.7+hsh(f,i)*.8,dr=.5+hsh(f,i,2)*1.1,C=Math.cos(a),Q=Math.sin(a);let A=[q[0],q[1],q[2]],w0=.08;for(let k=1;k<=5;k++){const u=k/5,B=[q[0]+C*L*u,q[1]+.9*u-(.9+dr)*1.5*u*u,q[2]+Q*L*u],w1=.34*Math.sin(Math.min(1,u*1.15)*3.0)+.03;for(const s of[-1,1])g.quad('cloth',[A[0],A[1],A[2]],[B[0],B[1],B[2]],[B[0]-Q*w1*s,B[1]-w1*.55,B[2]+C*w1*s],[A[0]-Q*w0*s,A[1]-w0*.55,A[2]+C*w0*s],[.055,.105,.025]);A=B;w0=w1}}}
 if(id==='liman')for(let i=0;i<3;i++){const x=18+i*34,z=-30,c=[.62,.22,.12];for(const a of[-1,1])for(const b of[-1,1])g.box('metal',x+a*6,14,z+b*5,.9,28,.9,c);g.box('metal',x,28,z,13.5,1.4,1.6,c);g.box('metal',x,28,z+6,1.2,1.4,46,c);g.box('metal',x,37,z,1,18,1,c);for(const b of[-1,1])g.pipe('metal',[x,45,z],[x,28.7,z+6+b*22],.13,c,5);g.box('metal',x,25.6,z+14,3,3,4,[.7,.7,.7])}
 if(id==='us')for(let i=0;i<3;i++){const x=[-14,112,60][i],z=[30,70,-16][i],h=30;for(const a of[-1,1])for(const b of[-1,1])g.pipe('metal',[x+a*1.8,0,z+b*1.8],[x+a*.3,h,z+b*.3],.09,[.7,.3,.25],5);for(let y=2;y<h;y+=2.4){const r=1.8-1.5*y/h;for(const[a,b]of[[1,1],[1,-1],[-1,-1],[-1,1]])g.pipe('metal',[x+a*r,y,z+b*r],[x-b*r,y+2,z+a*r],.045,[.7,.7,.7],4)}}
 g.quad(st.floor,[-70,-.03,E+70],[E+70,-.03,E+70],[E+70,-.03,-70],[-70,-.03,-70],[.9,.9,.9])}
export function loadWorld(id){layout(id);setSky(id,[0,...MAP.sun].slice(1));buildWorld(id)}
