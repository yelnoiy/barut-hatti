// Battle royale görüntüsü: uçak, paraşüt, jeep, sandık, yerdeki ganimet, alan duvarı, büyük harita ve üst yazılar.
import {G,T,gunMat} from './gfx.js';
import {gunWhole,gunTx} from './guns.js';
import {mergeGeometries} from '../vendor/jsm/utils/BufferGeometryUtils.js';
import {S,W,ND,HOOK,cur,dirOf,angd,mark,mk,foe} from './game.js';
import {N,S as CS,cast,floorAt,bigGroup} from './world.js';
import {gen,POI} from './brmap.js';
import {ring,plane,loot,lootAll,lootReady,vOf,seatPos,carFollow,canopy,dropY,tower,itName} from './br.js';
import {V} from './show.js';
import {play,motor} from './audio.js';
import {C,TOUCH,keyN} from './store.js';
import * as U from './ui.js';
const H=HOOK.br,cl=(v,a,b)=>v<a?a:v>b?b:v,R=Math.random;
/* parça listesinden tek renkli gövde: [biçim, renk, x,y,z, dönüş x,y,z] */
const col=new T.Color(),mm=new T.Matrix4(),ee=new T.Euler(),qq=new T.Quaternion(),one=new T.Vector3(1,1,1),pp=new T.Vector3();
const fuse=L=>{const A=L.map(([g,c,x=0,y=0,z=0,a=0,b=0,d=0])=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(mm.compose(pp.set(x,y,z),qq.setFromEuler(ee.set(a,b,d)),one));col.set(c);const n=g.attributes.position.count,q=new Float32Array(n*3);for(let i=0;i<n;i++)q.set([col.r,col.g,col.b],i*3);g.setAttribute('color',new T.BufferAttribute(q,3));return g});return mergeGeometries(A)};
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),Y=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),geo={},mats={},H2=Math.PI/2;
const mat=(k='')=>{const id=k+(G.q>0);return mats[id]||(mats[id]=G.q>0?new T.MeshStandardMaterial({vertexColors:true,roughness:k==='m'?.45:.8,metalness:k==='m'?.35:0,side:k==='c'?T.DoubleSide:T.FrontSide}):new T.MeshLambertMaterial({vertexColors:true,side:k==='c'?T.DoubleSide:T.FrontSide}))};
const MK={
 jeep(){const g='#55613a',d='#22261c',k='#141414',L=[[B(1.66,.42,3.7),g,0,.62,0],[B(1.5,.1,1.15),'#4c5733',0,.87,-1.25],[B(1.62,.34,.1),d,0,.62,-1.9],[B(.09,.5,1.9),g,-.8,.98,.55],[B(.09,.5,1.9),g,.8,.98,.55],[B(1.66,.5,.09),g,0,.98,1.83],[B(1.52,.07,.1),d,0,1.5,-.58],[B(.07,.68,.07),d,-.76,1.18,-.6,.12],[B(.07,.68,.07),d,.76,1.18,-.6,.12],[B(1.6,.12,.18),d,0,.44,-1.98],[B(1.6,.12,.18),d,0,.44,1.98],[B(1.4,.26,.08),k,0,.98,-.66],[new T.TorusGeometry(.19,.025,6,18),k,-.42,1.08,-.42,-.5]];
  for(const[x,z]of[[-.42,.1],[.42,.1],[-.42,1],[.42,1]])L.push([B(.5,.12,.5),'#3a3226',x,.86,z],[B(.5,.5,.1),'#3a3226',x,1.12,z+.27,.12]);
  for(const x of[-.78,.78])for(const z of[-1.2,1.2])L.push([Y(.4,.4,.26,18),k,x,.4,z,0,0,H2],[Y(.2,.2,.28,12),'#6a705c',x,.4,z,0,0,H2],[B(.32,.08,.98),g,x,.85,z]);for(const x of[-.56,.56])L.push([Y(.12,.12,.06,14),'#fff2c8',x,.68,-1.94,H2],[B(.2,.09,.04),'#c21d12',x,.68,1.9]);L.push([Y(.38,.38,.22,18),k,0,.98,1.98,H2],[Y(.03,.03,1.5,6),d,.72,1.5,1.7]);return fuse(L)},
 hurda(){const k='#1b1816',b='#3a2418';return fuse([[B(1.66,.42,3.7),k,0,.5,0,.04],[B(1.5,.1,1.15),b,0,.78,-1.25,.2],[B(.09,.5,1.9),b,-.8,.86,.55],[B(.09,.5,1.9),k,.8,.86,.55],[B(.07,.68,.07),k,-.76,1.05,-.6,.4],...[[-.78,-1.2],[.78,1.2]].map(([x,z])=>[Y(.4,.4,.26,14),k,x,.3,z,.3,0,H2])])},
 ucak(){const g='#5d6b58',d='#39423a',k='#1a1c1b',L=[[Y(2,2,15,20),g,0,0,0,H2],[new T.SphereGeometry(2,20,12),g,0,0,-7.5],[Y(.6,2,6,16),g,0,.3,10.4,H2],[B(28,.35,3.4),g,0,1.7,-1],[B(10,.25,2),g,0,1.2,12.4],[B(.3,4.2,2.6),g,0,3,12.2],[B(2.6,.9,1),k,0,.7,-8.7],[B(2.5,2,.2),d,0,-.6,9.2,.5]];for(const x of[-8.6,-4.6,4.6,8.6])L.push([Y(.6,.5,3,12),d,x,1.3,-2.6,H2],[Y(1.6,1.6,.04,20),'#8f968f',x,1.3,-4.2,H2]);return fuse(L)},
 parasut(){const L=[],c=['#c4502a','#e8dcc4'];for(let i=0;i<10;i++){const g=new T.SphereGeometry(2.3,3,5,i/10*6.283,.6283,0,1.25);L.push([g,c[i%2],0,2.6,0])}for(let i=0;i<8;i++){const a=i/8*6.283,x=Math.cos(a)*2.15,z=Math.sin(a)*2.15,l=Math.hypot(x*.9,2.1,z*.9),g=Y(.012,.012,l,3);g.lookAt?.(new T.Vector3());const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(x*.9,2.1,z*.9).normalize());g.applyQuaternion(q);L.push([g,'#222',x*.5,2.35,z*.5])}return fuse(L)},
 destek(){const g='#7d2f24',d='#d8cfb8',k='#3b2b22',L=[[B(1.7,1.1,1.7),g,0,.56,0],[B(1.76,.14,1.76),k,0,.08,0],[B(1.76,.14,1.76),k,0,1.12,0],[B(1.72,.2,.5),d,0,.6,.62]];for(const x of[-.8,.8])for(const z of[-.8,.8])L.push([B(.14,1.16,.14),k,x,.58,z]);return fuse(L)},
 vest(){const c='#4a5236',d='#2e3322';return fuse([[B(.5,.52,.2),c,0,.12,0,-H2+.12],[B(.42,.14,.24),d,0,.16,.1,-H2+.12],[B(.42,.14,.24),d,0,.15,-.08,-H2+.12]])},
 helm(){return fuse([[new T.SphereGeometry(.17,16,8,0,6.283,0,1.7),'#4c5439',0,.05,0],[Y(.185,.19,.03,16),'#39402b',0,.04,0]])},
 med(){return fuse([[B(.42,.2,.3),'#e9e6df',0,.1,0],[B(.2,.012,.07),'#c8201a',0,.205,0],[B(.07,.012,.2),'#c8201a',0,.206,0],[B(.14,.03,.03),'#444',0,.22,-.13]])},
 ammo(){return fuse([[B(.36,.2,.2),'#59603a',0,.1,0],[B(.38,.03,.22),'#41472b',0,.2,0],[B(.2,.06,.005),'#d9b64a',0,.11,.102]])},
 ek(){return fuse([[B(.3,.1,.2),'#2b2e31',0,.05,0],[Y(.035,.035,.24,10),'#0f1011',0,.13,0,0,0,H2],[B(.31,.02,.04),'#e0a13a',0,.09,.06]])}};
const gm=k=>geo[k]||(geo[k]=MK[k]());
const mesh=(k,m='')=>{const q=new T.Mesh(gm(k),mat(m));q.castShadow=G.q>0;q.receiveShadow=G.q>0;q.userData.br=1;return q};
/* ---------- sahne ---------- */
let wall=null,pl=null,cars=[],chute=new Map(),crates=new Map(),items=new Map(),itT=0,on=false;
export function clearBr(){if(!on)return;on=false;for(const o of[wall,pl,...cars,...chute.values(),...crates.values(),...items.values()])if(o)G.scene.remove(o);wall=pl=null;cars=[];chute.clear();crates.clear();items.clear();motor(0,1);$m()&&mapOpen(false)}
const put=o=>{G.scene.add(o);on=true;return o};
const wallM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,uniforms:{t:{value:0},r:{value:1}},vertexShader:'varying vec2 u;varying float h;void main(){u=uv;h=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying float h;uniform float t,r;void main(){float a=.2+.12*step(.86,fract(u.x*r*.5+t*.05))+.1*step(.9,fract(h*18.-t*.25));gl_FragColor=vec4(.16,.5,1.05,a*(1.-h*.75));}'});
const itemMesh=o=>{const w=W[o.k]||ND[o.k];if(w){const m=new T.Mesh(gunWhole(o.at?o.k+'+'+o.at:o.k),gunMat('fabrika',0,gunTx(o.k)));m.castShadow=G.q>0;m.position.set(o.x,o.y+.05,o.z);m.rotation.set(0,o.r||0,H2,'YXZ');return m}const m=mesh(MK[o.k]?o.k:'ek');m.position.set(o.x,o.y+.01,o.z);m.rotation.y=o.r||0;return m};
export function brShow(dt){if(S.mode!=='br'||!S.md?.sd){clearBr();return}const c=G.cam.position;lootReady();carFollow();
 const z=ring();if(S.md.s){if(!wall){wall=put(new T.Mesh(new T.CylinderGeometry(1,1,1,96,1,true).translate(0,.5,0),wallM()));wall.frustumCulled=false;wall.renderOrder=4}wall.position.set(z.x,-3,z.z);wall.scale.set(Math.max(.1,z.r),130,Math.max(.1,z.r));wall.material.uniforms.t.value=S.time;wall.material.uniforms.r.value=Math.max(4,Math.round(z.r))}
 const p=plane();if(p){if(!pl)pl=put(mesh('ucak','m'));pl.position.set(p.x,p.y,p.z);pl.rotation.set(0,p.yaw,Math.sin(S.time*.7)*.02);pl.visible=Math.hypot(p.x-c.x,p.z-c.z)<520}else if(pl){G.scene.remove(pl);pl=null}
 S.veh.forEach((v,i)=>{let m=cars[i];const d=Math.hypot(v.x-c.x,v.z-c.z);if(!m){if(d>200)return;m=cars[i]=put(mesh('jeep','m'));m.st=1}if(m.st!==v.on){m.st=v.on;m.geometry=gm(v.on?'jeep':'hurda')}m.visible=d<200+Math.max(0,c.y-20)*2;m.position.set(v.x,v.y,v.z);m.rotation.set(v.p||0,v.yaw,v.rl||0,'YXZ');if(!v.on&&d<120&&R()<dt*9)G.smoke.add({x:v.x,y:v.y+.9,z:v.z,vx:.4,vy:1.8,vz:0,t:2+R(),s0:.4,s1:1.8,a:.4,c:[.07,.065,.06],d:.5,f:R()*3|0,r:R()*6});if(v.on&&v.hp<110&&d<90&&R()<dt*7)G.smoke.add({x:v.x-Math.sin(v.yaw)*1.4,y:v.y+1,z:v.z-Math.cos(v.yaw)*1.4,vx:0,vy:1.4,vz:0,t:1.2,s0:.2,s1:.9,a:.35,c:[.2,.2,.2],d:.6,f:0,r:R()*6});if(Math.abs(v.v)>5&&d<70&&R()<dt*14)G.smoke.add({x:v.x+Math.sin(v.yaw)*1.8,y:v.y+.2,z:v.z+Math.cos(v.yaw)*1.8,vx:0,vy:.6,vz:0,t:.9,s0:.3,s1:1.5,a:.22,c:[.62,.56,.44],d:1,f:R()*3|0,r:R()*6})});
 for(const e of S.ents){const f=e.alive&&canopy(e);let m=chute.get(e.id);if(!f){if(m){G.scene.remove(m);chute.delete(e.id)}continue}if(!m){m=put(mesh('parasut','c'));chute.set(e.id,m);if(Math.hypot(e.x-c.x,e.z-c.z)<40)play('swing',.7,[e.x,e.y+3,e.z],{far:60,r:.5})}m.position.set(e.x,e.y+.9,e.z);m.rotation.set(cl(-(e.vz||0)*.02,-.3,.3),0,cl((e.vx||0)*.02,-.3,.3));m.visible=Math.hypot(e.x-c.x,e.z-c.z)<400}
 for(const a of S.md.a||[]){let m=crates.get(a.id);if(!m){m=put(mesh('destek'));m.pc=mesh('parasut','c');m.pc.position.y=.6;m.add(m.pc);crates.set(a.id,m)}const y=dropY(a);m.position.set(a.x,y,a.z);m.pc.visible=!a.o&&y>a.y+.1;if(Math.hypot(a.x-c.x,a.z-c.z)<260&&R()<dt*16)G.smoke.add({x:a.x,y:y+1.2,z:a.z,vx:.5+R()*.4,vy:3.2,vz:.2,t:5,s0:.4,s1:2.6,a:.5,c:[.75,.12,.08],d:.25,f:R()*3|0,r:R()*6})}
 if((itT-=dt)<0){itT=.2;const L=lootAll(c.x,c.z,c.y>60?0:G.q>1?52:G.q?40:28),seen=new Set();for(const o of L){seen.add(o.id);if(!items.has(o.id))items.set(o.id,put(itemMesh(o)))}for(const[k,m]of items)if(!seen.has(k)){G.scene.remove(m);items.delete(k)}}
 /* motor sesi */
 const me=S.me,v=me&&vOf(me);let vol=0,f=60;if(v&&me.alive){vol=.1;f=48+Math.abs(v.v)*5.2}else{let bd=70;for(const q of S.veh)if(q.on&&Math.abs(q.v)>.5){const d=Math.hypot(q.x-c.x,q.z-c.z);if(d<bd){bd=d;vol=.09*(1-d/70)**2;f=48+Math.abs(q.v)*5.2}}if(p&&!vol){const d=Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z);if(d<240){vol=.07*(1-d/240)**1.5;f=78}}}motor(vol,f)}
/* oturan asker yerine */
H.sit=(e,g)=>{const v=vOf(e);if(!v)return;const p=seatPos(v,e.veh%8);g.position.set(p[0],p[1]-.18,p[2]);g.rotation.y=e.veh%8?e.yaw:v.yaw};
H.hide=(e,d)=>e.veh===-1||d>150+Math.max(0,G.cam.position.y-20)*2;
/* ---------- kamera ---------- */
let cy=null;H.cam=(c,e,dt)=>{if(!e.veh||e.veh>0&&e.veh%8){cy=null;return false}let x,y,z,l,h;if(e.veh===-1){x=e.x;y=e.y+2;z=e.z;l=26;h=2}else if(e.veh===-2){x=e.x;y=e.y+1.6;z=e.z;l=6.5;h=1.2}else{const v=vOf(e);x=v.x;y=v.y+1.9;z=v.z;l=6.4;h=.7}const pt=cl(e.pitch-.16,-1.35,.9),d=dirOf(e.yaw,pt);y+=h;const t=e.veh===-1?l:Math.min(l,Math.max(1,cast(x,y,z,-d[0],-d[1],-d[2],l+.4).t-.35));c.position.set(x-d[0]*t,y-d[1]*t,z-d[2]*t);const f=e.veh>0?floorAt(c.position.x,c.position.z,y)+.4:-9;if(c.position.y<f)c.position.y=f;c.rotation.set(pt+(R()-.5)*V.shake*.04,e.yaw+(R()-.5)*V.shake*.04,0);return true};
/* ---------- yazılar ---------- */
const mm_=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
H.top=e=>{const n=S.ents.filter(q=>q.alive).length,s=S.md?.s,sq=new Set(S.ents.filter(q=>q.alive).map(q=>q.g)).size,o=s&&ring(),far=s&&Math.hypot(e.x-o.x,e.z-o.z)>o.r;return`<div class="sc">${n}<small>kişi${S.limit>1?', '+sq+' takım':''}</small></div><div class="tm ${far&&e.alive?'r':''}">${s?mm_(S.tm):S.phase==='freeze'?mm_(S.tm):''}<small>${!s?(S.phase==='freeze'?'Kalkış':'Ada'):far&&e.alive?'Alanın dışındasın':S.time<s.a?'Alan daralmasına':s.r1>0||S.time<s.b?'Alan daralıyor':'Son alan'}</small></div><div class="sc">${e.k}<small>leş</small></div>`};
H.mon=e=>e.alive&&!TOUCH?`<small>Sağlık çantası (${keyN(C.binds.heal)})</small> ${e.med||0}`:e.alive?`<small>Sağlık</small> ${e.med||0}`:'';
H.msg=()=>S.limit>1?'Takımınla atla, silah bul, alanın içinde kal':'Atla, silah bul, alanın içinde kal';
H.fx=d=>{const me=S.me,e=S.ents[d.e],mine=e&&e.g===me.g;switch(d.t){
 case'live':U.banner('Uçak adanın üstünde',(TOUCH?'Kullan':keyN(C.binds.use))+' ile atla. Haritaya bakmak için '+(TOUCH?'harita düğmesi':keyN(C.binds.map)),5);break;
 case'alan':U.banner(d.i?'Yeni güvenli alan belli oldu':'Güvenli alan haritada','Beyaz çemberin içine gir',3);play('ping',.4);break;
 case'dar':U.banner('Alan daralıyor','Mavi duvarın dışında can kaybedersin',2.6,'tT');play('beep',.4);break;
 case'destek':U.banner('Hava desteği geliyor','Kırmızı dumanı izle, haritada işaretli',3);play('ping',.45);break;
 case'al':if(d.e===me.id){play(W[d.k]?'draw':'cash',.3);if(!W[d.k])U.log('',itName(d.k)+' aldın')}break;
 case'iyi':if(d.e===me.id)play('cash',.3);break;
 case'yikil':if(d.e===me.id)U.banner('Yere düştün','Takım arkadaşın seni kaldırabilir',4,'tT');else if(mine)U.banner(e.name+' yere düştü','Yanına git, Kullan tuşunu basılı tut',3,'tT');else if(d.b===me.id)U.banner(e.name+' yere düştü','',1.6);play('body',.4);break;
 case'kalk':if(d.e===me.id)U.banner('Ayağa kalktın',S.ents[d.b]?.name+' kaldırdı',2);else if(mine)U.log('',e.name+' ayağa kalktı');break;
 case'geldi':if(mine)U.banner('Takım arkadaşın geri geliyor','Paraşütle iniyor',3);break;
 case'kun':if(mine)U.banner('Künye alındı','Telsiz kulesine götür, arkadaşın geri gelsin',3);break;
 case'elen':if(d.g===me.g){S.brDone=1;U.banner(d.n+'. oldun','İzlemeye devam edebilir ya da menüden çıkabilirsin',8,'tT');S.brOut?.(d.n)}break;
 case'bin':if(d.e===me.id)play('door',.5);break;
 case'carp':{const v=S.veh[d.v];if(v)play('impM',.9,[v.x,v.y+1,v.z],{far:70,r:.5});break}}};
/* ---------- büyük harita ---------- */
const $m=()=>document.getElementById('bm');let mT=0;
export function bigMini(){const q=3,c=document.createElement('canvas');c.width=c.height=N*q;const x=c.getContext('2d'),d=gen(),im=x.createImageData(N*q,N*q),C_=[[104,122,66],[205,186,136],[78,78,80],[150,128,84],[190,96,70]];for(let j=0;j<N*q;j++)for(let i=0;i<N*q;i++){const a=i/q|0,b=j/q|0,k=b*N+a,h=d.te[k],o=(j*N*q+i)*4;let p=h<.15?[44,92,112]:C_[d.gt[k]];const s=h<.15?1:cl(1+(h-(d.te[Math.max(0,k-N-1)]??h))*.55,.7,1.3);im.data[o]=p[0]*s;im.data[o+1]=p[1]*s;im.data[o+2]=p[2]*s;im.data[o+3]=255}x.putImageData(im,0,0);x.fillStyle='rgba(52,78,38,.85)';for(const[a,b,,,t]of d.tr)if(t!==9)x.fillRect(a*q,b*q,2,2);return c}
export const mapOpen=v=>{if(v===undefined)return!!$m()&&!$m().hidden;let m=$m();if(!m){if(!v)return;m=document.createElement('div');m.id='bm';m.className='ov';m.innerHTML='<div><canvas width="960" height="960"></canvas><button class="btn">Kapat</button><p class="mu">Haritaya dokununca takımın için işaret bırakırsın.</p></div>';document.getElementById('hud').append(m);m.querySelector('button').onclick=()=>U.X.map2(false);m.querySelector('canvas').addEventListener('pointerdown',e=>{const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*N*CS,z=(e.clientY-r.top)/r.height*N*CS;mark(S.me,[x,floorAt(x,z,99)+1,z],-1)})}m.hidden=!v;mT=0};
export function mapStep(dt){if(!mapOpen()||(mT-=dt)>0)return;mT=.15;const x=$m().querySelector('canvas').getContext('2d'),f=960/(N*CS),me=S.me;x.drawImage(U.miniMap('ada'),0,0,960,960);x.textAlign='center';x.font='700 19px '+getComputedStyle(document.body).fontFamily;x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.65)';for(const p of POI){x.strokeText(p[0],p[1]*4,p[2]*4-p[3]*2.6);x.fillStyle='#fff';x.fillText(p[0],p[1]*4,p[2]*4-p[3]*2.6)}
 const ci=(X,Z,r,c,w,fi)=>{x.beginPath();x.arc(X*f,Z*f,Math.max(.1,r*f),0,7);x.strokeStyle=c;x.lineWidth=w;if(fi){x.fillStyle=fi;x.fill()}x.stroke()};const s=S.md.s;if(s){const o=ring();x.save();x.beginPath();x.rect(0,0,960,960);x.arc(o.x*f,o.z*f,o.r*f,0,7,true);x.fillStyle='rgba(30,90,220,.3)';x.fill();x.restore();ci(o.x,o.z,o.r,'#4f9dff',3);if(s.r1>0)ci(s.x1,s.z1,s.r1,'#fff',3)}
 const p=plane();if(p){const q=S.md.p;x.setLineDash([12,9]);x.strokeStyle='#ffe14a';x.lineWidth=3;x.beginPath();x.moveTo(q.x*f,q.z*f);x.lineTo((q.x+q.dx*q.L)*f,(q.z+q.dz*q.L)*f);x.stroke();x.setLineDash([]);arrow(x,p.x*f,p.z*f,p.yaw,13,'#ffe14a')}
 for(const t of gen().tw){x.fillStyle='#d9e6ff';x.strokeStyle='#111';x.lineWidth=2;x.fillRect(t[0]*f-5,t[1]*f-5,10,10);x.strokeRect(t[0]*f-5,t[1]*f-5,10,10)}
 for(const a of S.md.a){x.fillStyle='#e8402a';x.strokeStyle='#fff';x.lineWidth=2;x.fillRect(a.x*f-7,a.z*f-7,14,14);x.strokeRect(a.x*f-7,a.z*f-7,14,14)}
 for(const m of S.marks)ci(m.p[0],m.p[2],7/f,'#ffe14a',4);for(const e of S.ents)if(e.alive&&e.g===me.g)arrow(x,e.x*f,e.z*f,e.yaw,e===me?13:10,e===me?'#fff':'#6fb1ee')}
function arrow(x,a,b,yaw,r,c){x.save();x.translate(a,b);x.rotate(-yaw);x.beginPath();x.moveTo(0,-r*1.3);x.lineTo(r,r);x.lineTo(0,r*.5);x.lineTo(-r,r);x.closePath();x.fillStyle=c;x.strokeStyle='#111';x.lineWidth=2.5;x.fill();x.stroke();x.restore()}
/* küçük haritaya ekler */
H.radar=(c,f)=>{const s=S.md?.s;if(!s)return;const o=ring();c.lineWidth=2.2;c.strokeStyle='#4f9dff';c.beginPath();c.arc(o.x*f,o.z*f,Math.max(.1,o.r*f),0,7);c.stroke();if(s.r1>0){c.strokeStyle='#fff';c.beginPath();c.arc(s.x1*f,s.z1*f,s.r1*f,0,7);c.stroke()}for(const a of S.md.a){c.fillStyle='#e8402a';c.fillRect(a.x*f-4,a.z*f-4,8,8)}for(const v of S.veh)if(v.on){c.fillStyle='#c9d49a';c.fillRect(v.x*f-2.5,v.z*f-2.5,5,5)}};
