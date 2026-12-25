// Oyun türlerinin sahnedeki parçaları: bölge halkaları, bayrak, künye, rehine ve saklambaç eşyaları.
import {G,T,gunMat} from './gfx.js';
import {gunWhole,gunTx} from './guns.js';
import {Soldier} from './human.js';
import {S} from './game.js';
import {hW} from './world.js';
import {V} from './show.js';
const L=c=>new T.Color(c),mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});
export const COL={T:'#f08a3c',CT:'#6fb1ee',yok:'#e8dcc4'};
let ringG=null,wallG=null;const zones=[],objs=new Map(),props=new Map();
const wallM=c=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{C:{value:L(c)},p:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 C;uniform float p;void main(){float a=pow(clamp(1.-u.y,0.,1.),2.2)*.42+step(u.y,.03)*.5;gl_FragColor=vec4(C*(1.1+.5*step(u.x,p)),a);}'});
function zone(i){let z=zones[i];if(z)return z;wallG=wallG||new T.CylinderGeometry(1,1,1,48,1,true).translate(0,.5,0);z=new T.Mesh(wallG,wallM('#fff'));z.renderOrder=3;z.frustumCulled=false;G.scene.add(z);return zones[i]=z}
const B=(g,m,w,h,d,x,y,z,ry=0)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.y=ry;g.add(q);return q},Cy=(g,m,r1,r2,h,x,y,z,n=16)=>{const q=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m);q.position.set(x,y,z);g.add(q);return q};
const PB={sandik(g){const m=mat('#9c7445'),d=mat('#6d4d2b');B(g,m,.92,.88,.92,0,.45,0);for(const x of[-1,1])for(const z of[-1,1])B(g,d,.1,.92,.1,x*.44,.46,z*.44);for(const y of[.05,.87])for(const s of[-1,1]){B(g,d,.8,.1,.05,0,y,s*.47);B(g,d,.05,.1,.8,s*.47,y,0)}},
 varil(g){const m=mat('#2f6b8c',{metalness:.5,roughness:.45});Cy(g,m,.36,.36,1.05,0,.53,0,24);for(const y of[.03,.36,.7,1.03])Cy(g,m,.375,.375,.04,0,y,0,24)},
 koltuk(g){const m=mat('#7a3a34'),d=mat('#3c2a1d');B(g,m,.95,.3,.9,0,.32,0);B(g,m,.95,.65,.2,0,.72,.38);for(const s of[-1,1])B(g,m,.18,.5,.9,s*.46,.4,0);for(const x of[-1,1])for(const z of[-1,1])B(g,d,.07,.17,.07,x*.4,.085,z*.38)},
 koni(g){const o=mat('#e0521c'),w=mat('#eeeeea');B(g,o,.5,.05,.5,0,.025,0);Cy(g,o,.04,.19,.72,0,.4,0,20);Cy(g,w,.105,.135,.14,0,.42,0,20)},
 saksi(g){const c=mat('#a5532f'),y=mat('#3f6b30',{side:T.DoubleSide});Cy(g,c,.3,.21,.46,0,.23,0,20);Cy(g,c,.33,.33,.08,0,.45,0,20);for(let i=0;i<14;i++){const q=new T.Mesh(new T.PlaneGeometry(.16,.62),y);q.position.set(Math.cos(i*2.4)*.16,.76+(i%3)*.12,Math.sin(i*2.4)*.16);q.rotation.set(.45,i*2.4,.2);g.add(q)}},
 cop(g){const m=mat('#4c5a50',{metalness:.4,roughness:.6});Cy(g,m,.31,.26,.8,0,.4,0,20);Cy(g,m,.34,.34,.06,0,.83,0,20);Cy(g,m,.05,.05,.06,0,.89,0,8)},
 kutu(g){const m=mat('#b48a5a'),t=mat('#d8c79a');B(g,m,.62,.46,.5,0,.23,0,.1);B(g,t,.08,.01,.505,0,.465,0,.1);B(g,m,.4,.3,.36,.04,.61,.02,.5)},
 tekerlek(g){const m=mat('#1c1c1d');for(let i=0;i<4;i++){const q=new T.Mesh(new T.TorusGeometry(.3,.12,10,22),m);q.rotation.x=Math.PI/2;q.position.y=.12+i*.23;g.add(q)}}};
const clone=k=>{const g=new T.Group();PB[k]?.(g);g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=G.q>0});return g};
const kill=o=>{G.scene.remove(o);o.traverse?.(q=>{if(q.isMesh&&!q.userData.sh){q.geometry.dispose();q.material.dispose()}})};
export function clearModes(){for(const z of zones){G.scene.remove(z);z.material.dispose()}zones.length=0;for(const o of objs.values())o.s?o.s.dispose():G.scene.remove(o.m);objs.clear();for(const o of props.values())kill(o.g);props.clear()}
export const isProp=e=>S.md?.R?.[e.id]?.startsWith?.('p:');
export function modeShow(dt){const m=S.md||{},Z=m.z||[];for(let i=0;i<Math.max(zones.length,Z.length);i++){const q=Z[i];if(!q){if(zones[i])zones[i].visible=false;continue}const z=zone(i),cp=S.mode==='parkur';z.visible=S.mode!=='vip'||S.me?.team==='CT'||S.phase==='over';z.position.set(q.x,q.y,q.z);z.scale.set(q.r,cp?1.1:1.7,q.r);z.material.uniforms.C.value.set(cp?(i<=(S.me?.cpn??-1)?'#6bd08a':'#ffd257'):q.o>=0?COL[S.side[q.o]]:COL.yok);z.material.uniforms.p.value=q.p||0}
 const seen=new Set();for(const q of m.o||[]){if(S.mode==='br'&&q.g!==S.me?.g)continue;const id=q.k+(q.id??q.n??q.g);seen.add(id);let o=objs.get(id);if(o&&q.k==='bayrak'&&o.tm!==S.side[q.g]){G.scene.remove(o.m);objs.delete(id);o=null}if(!o){o={};if(q.k==='rehine'){o.s=new Soldier('R',V.lo,false);o.s.gun.visible=false;G.scene.add(o.s.g);o.m=o.s.g}else{const g=gunWhole(q.k),c=q.k==='bayrak'?(o.tm=S.side[q.g]):0;o.m=new T.Mesh(g,q.k==='bayrak'?flagM(c):gunMat('fabrika',0,gunTx(q.k)));o.m.castShadow=G.q>0;G.scene.add(o.m)}objs.set(id,o)}
  const c=q.by>=0?S.ents[q.by]:null;if(o.s){const e=c;if(e){const s=Math.sin(e.yaw),k=Math.cos(e.yaw);o.m.position.set(e.x+s*.34,e.y+.62-e.crouch*.4,e.z+k*.34);o.m.rotation.y=e.yaw;o.s.pose({vx:0,vz:0,crouch:.9,pitch:.5,lean:0,reload:-1,swing:-1,act:0},dt)}else{o.m.position.set(q.x,q.y,q.z);o.s.pose({vx:0,vz:0,crouch:1,pitch:-.5,lean:0,reload:-1,swing:-1,act:1},dt)}o.s.gun.visible=false;o.m.visible=!(c&&c===V.hide)}
  else if(c){o.m.position.set(c.x+Math.sin(c.yaw)*.2,c.y+.75-c.crouch*.4,c.z+Math.cos(c.yaw)*.2);o.m.rotation.set(0,c.yaw,.12);o.m.visible=c!==V.hide}else{o.m.visible=true;const f=q.k==='kunye';o.m.position.set(q.x,q.y+(f?.55+Math.sin(S.time*2.4+q.id)*.08:0),q.z);o.m.rotation.set(0,f?S.time*1.8:.4,0);if(f)o.m.scale.setScalar(2.4)}}
 for(const[k,o]of objs)if(!seen.has(k)){o.s?o.s.dispose():G.scene.remove(o.m);objs.delete(k)}
 for(const e of S.ents){const r=isProp(e)?m.R[e.id].slice(2):'';let p=props.get(e.id);if(p&&(p.k!==r)){kill(p.g);props.delete(e.id);p=null}if(!r)continue;if(!p){p={k:r,g:clone(r)};G.scene.add(p.g);props.set(e.id,p)}p.g.visible=e.alive&&e!==V.hide;p.g.position.set(e.x,e.y,e.z);if(e.spd>.4)p.g.rotation.y=e.yaw}
}
const fm={};function flagM(t){return fm[t]||(fm[t]=new T.MeshStandardMaterial({color:COL[t],roughness:.75,side:T.DoubleSide}))}
