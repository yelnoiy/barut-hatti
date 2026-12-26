// Işık ve yansıma ekleri: cilalı zeminle su birikintilerinde ayna yansıması, sokak lambası huzmeleri, haritaya ve saate göre renk tonu.
import {G,T,AYU,CILA} from './gfx.js';
import {Ayna} from './yansi.js';
import {MAP} from './world.js';
import {serp} from './serpme.js';
const ay=new Ayna(),bos=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);bos.needsUpdate=true;AYU.uAy.value=bos;
let kare=0,var_=false,hz=null;
const gizle=[];
/* sıfır yüksekliğinde cilalı zemin var mı; lambaların altına huzme */
G.dunyaKur=(g,st)=>{var_=false;hz=null;serp(g,st);g.traverse(o=>{if(var_||!o.isMesh||!CILA[o.userData.k])return;const p=o.geometry.attributes.position,n=o.geometry.attributes.normal;for(let i=0;i<p.count;i+=4)if(n.getY(i)>.95&&Math.abs(p.getY(i))<.03){var_=true;return}});
 if(!G.sky?.st||G.big||G.q<1||!G.lamps?.length)return;const L=G.lamps.filter(l=>l[1]>1.6&&l[1]<14).slice(0,90);if(!L.length)return;
 const gm=new T.CylinderGeometry(.07,1,1,28,1,true).translate(0,-.5,0),m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uNz:{value:G.noise},t:{value:0},c:{value:new T.Color(1.25,.86,.46)}},
  vertexShader:'varying vec3 w,k;varying float h,a;void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;h=-position.y;vec3 e=instanceMatrix[3].xyz;k=e;a=smoothstep(1.5,5.,distance(cameraPosition,p.xyz))*(1.-smoothstep(45.,70.,distance(cameraPosition,e)));gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'varying vec3 w,k;varying float h,a;uniform sampler2D uNz;uniform float t;uniform vec3 c;void main(){vec2 r=normalize(w.xz-k.xz+1e-4),v=normalize(cameraPosition.xz-w.xz+1e-4);float f=abs(dot(r,v));float n=texture2D(uNz,vec2(w.x+w.z,w.y)*.09+vec2(t*.012,t*.02)).r;float H=clamp(h,0.,1.);gl_FragColor=vec4(c*(f*f*(1.-H)*(1.-H)*(.35+1.1*n)*a*.55),1.);}'});
 hz=new T.InstancedMesh(gm,m,L.length);const M=new T.Matrix4();L.forEach((l,i)=>{const b=Math.min(l[1],6.5);hz.setMatrixAt(i,M.makeScale(b*.42,b*.97,b*.42).setPosition(l[0],l[1]-.04,l[2]))});hz.frustumCulled=false;hz.renderOrder=3;hz.userData.hz=1;g.add(hz)};
G.zemYan=()=>{G.serpKare();if(hz)hz.material.uniforms.t.value=G.time%3600;const d=G.gx.duz,c=G.cam;const ac=d>0&&!G.big&&G.comp&&G.scale>=.76&&c.position.y>.12&&(var_||G.yag()>.35);if(!ac){AYU.uAk.value=0;AYU.uAy.value=bos;return}
 /* ufkun üstüne bakınca zemin görünmez */if(c.rotation.x>c.fov*.0088+.05){return}
 kare++;if(d<2&&kare%2&&AYU.uAk.value)return;const b=(d>1?.5:.33)*G.kc,E=G.ren.domElement,t=ay.boy(E.width*b,E.height*b);ay.kur(c,0,.02);gizle.length=0;for(const q of G.scene.children)if(q.visible&&(q===G.decals.m||q.userData.cim))gizle.push(q);if(hz)gizle.push(hz);
 AYU.uAy.value=bos;AYU.uAk.value=0;ay.ciz(G.ren,G.scene,gizle,true);AYU.uAy.value=t;AYU.uAm.value.copy(ay.m);AYU.uAk.value=1};
/* ---------- renk tonu ---------- her satır: [doygunluk, kontrast, gölge rengi, ışık rengi] */
const TON={notr:[1,1,[1,1,1],[1,1,1]],sicak:[1.03,1.0,[1.02,1,.97],[1.05,1.005,.925]],soguk:[.93,1.04,[.93,1,1.09],[.97,1.005,1.05]],turkuaz:[1.04,1.06,[.90,1.02,1.08],[1.055,1.0,.93]],canli:[1.13,1.05,[.98,1,1.03],[1.02,1.01,.98]],pas:[.90,1.07,[1.01,1,.94],[1.05,1,.90]],hastane:[.92,1.02,[.95,1.03,1.02],[.99,1.02,1]],gece:[.98,1.07,[.88,.97,1.16],[1.05,1.01,.94]],altin:[1.1,1.04,[.98,.95,1.04],[1.09,1.0,.88]],banka:[1.05,1.05,[.97,.98,1.02],[1.05,1.01,.94]],bw:[0,1.12,[1,1,1],[1,1,1]]};
const HT={acikdeniz:'turkuaz',kervan:'sicak',toz:'sicak',carsi:'canli',us:'soguk',liman:'turkuaz',nukleer:'hastane',insaat:'pas',hapishane:'soguk',metro:'turkuaz',havalimani:'notr',avm:'sicak',hastane:'hastane',okul:'sicak',gemi:'turkuaz',tren:'pas',kapadokya:'altin',gecekondu:'canli',arena:'canli',banka:'banka',kale:'altin',cokus:'canli'},SE=[null,'notr','turkuaz','canli','soguk','sicak','bw'];
let hd=TON.notr,son=null;const kr=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export function tonSec(id){const s=G.sky,x=G.gx.renk||0;if(x)return TON[SE[x]];let a=TON[HT[id]||(s?.fog?'notr':'notr')];if(s?.st)a=G.ic?a:TON.gece;else if(s&&s.el<.3)a=TON.altin;return a}
G.tonla=dt=>{const u=G.rays?.uniforms;if(!u?.gS)return;hd=tonSec(MAP?.id_);const k=son===G.sky&&dt?Math.min(1,dt*2):1;son=G.sky;u.gS.value+=(hd[0]-u.gS.value)*k;u.gK.value+=(hd[1]-u.gK.value)*k;u.gL.value.lerp(v3.set(...hd[2]),k);u.gH.value.lerp(v3.set(...hd[3]),k)};
const v3=new T.Vector3();
/* birleştirme geçişi kapalıyken (düşük kalite) seçilen ton tarayıcı süzgeciyle uygulanır */
const SZ=['','','contrast(1.05) saturate(1.04)','saturate(1.22) contrast(1.04)','saturate(.93) hue-rotate(6deg)','sepia(.16) saturate(1.1)','grayscale(1) contrast(1.1)'];
G.tonHafif=()=>{const e=G.ren.domElement,f=G.comp?'':SZ[G.gx.renk||0];if(e.style.filter!==f)e.style.filter=f};
