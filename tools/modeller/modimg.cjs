// node modimg.cjs grup grupsayisi [mod,mod]
const {launch,open}=require('./h.cjs'),fs=require('fs');const gi=+process.argv[2]||0,gn=+process.argv[3]||1,only=process.argv[4]?.split(',');
const P=Math.PI,A=(k,r,s,h,x={})=>({k,r,s,h:P+h,...x});
const SP={
bomb:{m:'toz',L:[A('ak',3.6,.5,-.45,{t:'T',o:'col',c:1,p:-.2}),A('m4',6.4,-1.3,-.7,{t:'T'})],X:['bomba']},
dm:{m:'gecekondu',L:[A('m4',3.4,.75,.5,{o:'sehir'}),A('ak',4.6,-.35,.35),A('mp5',6.6,1.9,.3)]},
ffa:{m:'galata',L:[A('ak',3.4,.35,-.35,{t:'T',o:'kizil'}),A('m4',7.5,-1.7,1.9,{o:'mavi'}),A('nova',9,2.3,-1.7,{o:'kaplan'})]},
gg:{m:'tren',L:[A('deagle',3,.4,-.4,{o:'altin'}),A('p90',4.8,-1,-.3,{t:'T'}),A('awp',6.2,1.7,.2,{t:'T',o:'col'})]},
duel:{m:'arena',L:[A('m4',4,-1.15,P/2+.35,{o:'mavi'}),A('ak',4.4,1.35,-P/2-.2,{t:'T',o:'kizil'})]},
duel2:{m:'liman',L:[A('m4',4.2,-1.35,P/2+.3,{o:'mavi'}),A('mp7',5.6,-2,P/2,{o:'mavi'}),A('ak',4.4,1.3,-P/2-.2,{t:'T',o:'kizil'}),A('galil',5.8,2,-P/2,{t:'T',o:'kizil'})]},
dom:{m:'nukleer',L:[A('m4',5,.2,-.4,{}),A('m249',5.6,1.5,.4,{c:1})],X:['bolge']},
koth:{m:'kopru',L:[A('m249',4.2,.4,-.3,{o:'orman'})],X:['bolge']},
ctf:{m:'koy',L:[A('ak',3.9,.35,-.6,{t:'T'})],X:['bayrak']},
kunye:{m:'carsi',L:[A('mp5',4.6,-.8,.3)],X:['kunye']},
rehine:{m:'havalimani',L:[A('m4',3.6,-.55,.2),A('',4.1,.65,-.1,{t:'R',c:1})]},
vip:{m:'kapali',L:[A('magnum',4.2,.1,0,{o:'gece'}),A('p90',3.7,-1.05,.45),A('m4',4.9,1.2,-.45)]},
zombi:{m:'lunapark',L:[A('musta',3.5,.5,-.25,{t:'Z'}),A('musta',5,-.9,.25,{t:'Z'}),A('musta',5.8,1.9,-.3,{t:'Z'}),A('musta',8,-.1,0,{t:'Z'}),A('musta',8.4,-2.6,.3,{t:'Z'})]},
enfeksiyon:{m:'hastane',L:[A('musta',3.1,.45,-.2,{t:'Z'}),A('musta',5.4,-.5,.2,{t:'Z'})]},
kafa:{m:'insaat',L:[A('deagle',2.3,.25,-.25,{o:'sehir'})]},
bicak:{m:'hapishane',L:[A('karambit',3,.3,-.5,{t:'T',o:'gece'}),A('bicak',5.2,-1.1,.5,{o:'mavi'})]},
nisanci:{m:'kapadokya',L:[A('awp',3.3,.35,-.75,{o:'col',c:1,p:-.05})]},
tek:{m:'gemi',L:[A('deagle',2.9,.35,-.3,{t:'T',o:'kizil'})]},
rastgele:{m:'metro',L:[A('negev',3.6,.4,-.4,{t:'T'}),A('nova',5,-1,.3)]},
ay:{m:'okul',p:.05,L:[A('m4',5,.7,-.3,{y:.75,air:1}),A('ak',7.4,-1.5,.4,{t:'T',y:1.3,air:1})]},
saklambac:{m:'orman',L:[A('mp5',5,.9,-.5)],X:['esya']},
parkur:{m:'parkur',cp:3,y:2.6,p:-.16,L:[A('',4.6,.9,2.8,{})]},
nisan:{m:'poligon',L:[A('usp',3.2,.6,1.9,{})]},
range:{m:'poligon',L:[A('m4',3.4,-.6,-2.3,{})]}};
(async()=>{const b=await launch();try{const g=await open(b,'',{w:1440,h:1080});await g.evaluate(async()=>{window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,200));const I=f=>import('/js/'+f);Object.assign(window,{H:await I('human.js'),W:await I('world.js'),GF:await I('gfx.js'),GU:await I('guns.js')});const tx=(await(await fetch('/js/mshow.js')).text()).replaceAll("from './","from '"+location.origin+'/js/')+';window.PROP=clone;';await import(URL.createObjectURL(new Blob([tx],{type:'text/javascript'})));B.G.scene.children.filter(o=>o.isGroup&&o.children.some(c=>c.isBone||c.isSkinnedMesh)).forEach(o=>o.visible=false)});
for(const k of Object.keys(SP).filter((k,i)=>only?only.includes(k)&&Object.keys(SP).filter(q=>only.includes(q)).indexOf(k)%gn===gi:i%gn===gi)){const u=await g.evaluate(async([k,q])=>{const {G,T}=B,N=()=>W.N,CS=3;W.loadWorld(q.m,{tod:q.tod||'',wx:q.wx||''});const n=W.N,hW=W.hW,R=(a)=>[-Math.sin(a),-Math.cos(a)];
let best=[];for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){if(W.K[j*n+i])continue;const x=(i+.5)*CS,z=(j+.5)*CS,y=hW(x,z);if(y>1.2||W.blocked(x,z,y))continue;for(let t=0;t<24;t++){const a=t/24*2*Math.PI,[dx,dz]=R(a),t0=W.cast(x,y+1.4,z,dx,.02,dz,60).t;if(t0<9)continue;let ok=0;for(const p of q.L){const X=x+dx*p.r-dz*p.s,Z=z+dz*p.r+dx*p.s;if(!W.blocked(X,Z,y)&&Math.abs(hW(X,Z)-y)<.3&&W.cast(x,y+1.4,z,(X-x)/p.r,0,(Z-z)/p.r,p.r).t>=p.r-.05)ok++}const l=W.cast(x,y+1.4,z,Math.cos(.3)*dx-dz*.3,.02,dz+dx*.3,40).t,r=W.cast(x,y+1.4,z,dx+dz*.3,.02,dz-dx*.3,40).t,up=W.cast(x,y+1.4,z,dx,.32,dz,60).t,sun=Math.cos(a-Math.atan2(-G.sunDir.x,-G.sunDir.z));best.push([ok*30+Math.min(t0,30)+Math.min(l,r,14)-Math.abs(t0-24)*.3+Math.min(up,50)*.25-Math.max(0,sun+.1)*26-(sun<-.95?6:0),x,z,y,a])}}
best.sort((a,b)=>b[0]-a[0]);const S0=q.i||0;let c=best[0],used=[c];for(const b of best){if(used.length>S0)break;if(used.every(u=>Math.hypot(u[1]-b[1],u[2]-b[2])>12)){used.push(b)}}c=used[Math.min(S0,used.length-1)];if(q.cp){const M=W.MAP,b=M.cp[q.cp],e=M.cp[q.cp+1],an=Math.atan2(-(e[0]-b[0]),-(e[1]-b[1])),[ex,ez]=R(an);c=[0,(b[0]+.5)*CS-ex*4.6,(b[1]+.5)*CS-ez*4.6,hW((b[0]+.5)*CS,(b[1]+.5)*CS),an]}const[,x,z,y,a]=c,[dx,dz]=R(a),at=(r,s)=>[x+dx*r-dz*s,z+dz*r+dx*s];
for(const s of window.SS||[])s.dispose?s.dispose():G.scene.remove(s);window.SS=[];const add=m=>{m.castShadow=true;G.scene.add(m);SS.push(m);return m};
for(const p of q.L){const s=new H.Soldier(p.t||'CT',false,false,p.o||''),[X,Z]=at(p.r,p.s);if(p.k)s.weapon(p.k,p.skin||'fabrika');else s.gun.visible=false;s.g.position.set(X,hW(X,Z)+(p.y||0),Z);s.g.rotation.y=a+p.h;s.g.visible=true;G.scene.add(s.g);for(let i=0;i<40;i++)s.pose({vx:p.t==='Z'?.6:0,vz:p.t==='Z'?1.2:0,crouch:p.c||0,pitch:p.p??-.12,lean:0,reload:-1,swing:-1,air:p.air||0,dans:null},.03);SS.push(s)}
const mt=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.7,...o});
for(const e of q.X||[]){if(e==='bayrak'){const[X,Z]=at(4.6,-.75),p=add(new T.Mesh(GU.gunWhole('bayrak'),GF.gunMat('fabrika')));p.position.set(X,y,Z);const f=new T.PlaneGeometry(1.25,.8,24,8),q=f.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)+.625;q.setZ(i,Math.sin(u*6)*.07*u)}f.computeVertexNormals();const m=add(new T.Mesh(f,mt('#c4261d',{side:T.DoubleSide})));m.rotation.y=a+.25;m.position.set(X-dz*.62,y+1.68,Z+dx*.62)}
if(e==='bolge'){const[X,Z]=at(6,.4);const h=1.1,m=add(new T.Mesh(new T.CylinderGeometry(3.4,3.4,h,64,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(1.,.66,.2,pow(1.-h,2.)*.6);}'})));m.position.set(X,y+h/2,Z);m.castShadow=false}
if(e==='kunye')for(const[r,s,yy]of[[2.2,.42,1.1],[3.9,1.3,1]]){const[X,Z]=at(r,s),m=add(new T.Mesh(GU.gunWhole('kunye'),GF.gunMat('fabrika')));m.scale.setScalar(3.2);m.position.set(X,y+yy,Z);m.rotation.y=a+.5+s}
if(e==='bomba'){const[X,Z]=at(2.7,-.35),m=add(new T.Mesh(GU.gunWhole('bomb'),GF.gunMat('fabrika')));m.position.set(X,y+.07,Z);m.rotation.y=a+.6;m.scale.setScalar(1.3)}
if(e==='esya')for(const[r,s,p]of[[4,-.7,'koltuk'],[5.6,-1.8,'varil'],[3.1,.25,'koni'],[4.4,.35,'kutu']]){const[X,Z]=at(r,s),m=add(window.PROP(p));m.position.set(X,hW(X,Z),Z);m.rotation.y=a+2.6}}
const f=q.f||44;G.cam.position.set(x,y+(q.y||1.25),z);G.cam.rotation.set(q.p??.0,a,0);G.cam.fov=f;G.cam.updateProjectionMatrix();G.cam.updateMatrixWorld();G.sun.target.updateMatrixWorld();G.vlit=1;B.V.view.g.visible=false;for(let i=0;i<2;i++)GF.render(.016,false);await GF.dokuBekle();await new Promise(r=>setTimeout(r,900));GF.shadowOnce?.();for(let i=0;i<4;i++)GF.render(.016,false);
const src=G.ren.domElement,kes=(w,h,ty,Q)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const X=c.getContext('2d');X.imageSmoothingQuality='high';const sw=src.width,sh=sw*h/w;X.drawImage(src,0,(src.height-sh)*ty,sw,sh,0,0,w,h);return c.toDataURL('image/webp',Q)};return[kes(960,720,0,.72),kes(480,270,.42,.7),c.map(v=>+v.toFixed(2)).join(' ')]},[k,SP[k]]);
for(const[i,n]of[[0,k],[1,k+'_k']])fs.writeFileSync('mimg/'+n+'.webp',Buffer.from(u[i].split(',')[1],'base64'));console.log(k,u[2])}console.log('HATA',g.E.length,g.E.slice(0,3))}finally{await b.close()}})().catch(e=>{console.log(String(e.stack||e).slice(0,900));process.exit(1)});
