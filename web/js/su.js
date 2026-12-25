// Su yüzeyi: dalga, derinliğe göre renk ve saydamlık, kıyı köpüğü, göğün ve kıyının düzlemsel yansıması.
import {G,T,SUU} from './gfx.js';
const U={uYn:{value:null},uYm:{value:new T.Matrix4()},uYk:{value:0},uHt:{value:null},uHn:{value:new T.Vector2(0,3)},uKo:{value:new T.Color()},uSg:{value:new T.Color()},uNz:{value:null},uT:{value:0},uB:{value:1}};
let W=null,ht=null,rt=null,kare=0,gor=true;const cam=new T.PerspectiveCamera();
function malzeme(){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.09,metalness:0,transparent:true,envMapIntensity:1.1});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);U.uNz.value=G.noise;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying vec4 vYp;uniform mat4 uYm;').replace('#include <fog_vertex>','#include <fog_vertex>\nvec4 yw=modelMatrix*vec4(transformed,1.);vWp=yw.xyz;vYp=uYm*yw;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vWp;varying vec4 vYp;uniform sampler2D uYn,uHt,uNz;uniform float uYk,uT,uB;uniform vec2 uHn;uniform vec3 uKo,uSg;
  vec2 dal(vec2 p,float uz){vec2 a=texture2D(uNz,p*.011+uT*vec2(.0021,.0013)).rg-.5,b=texture2D(uNz,p*.043-uT*vec2(.0041,.0062)).gr-.5,c=texture2D(uNz,p*.14+uT*vec2(-.016,.011)).rg-.5,d=texture2D(uNz,p*.47-uT*vec2(.021,-.028)).gr-.5;return a*.10+b*.16/(1.+uz*.004)+c*.17/(1.+uz*.02)+d*.12/(1.+uz*.07);}`)
 .replace('#include <map_fragment>',`float uz=length(vViewPosition),dr=uHn.x>0.?vWp.y-texture2D(uHt,(vWp.xz/uHn.y+.5)/(uHn.x+1.)).r:30.;vec2 hs=vWp.xz/(uHn.x*uHn.y);if(uHn.x>0.&&(hs.x<0.||hs.y<0.||hs.x>1.||hs.y>1.))dr=6.;dr=max(dr,0.);
  vec2 dg=dal(vWp.xz,uz)*uB*mix(.35,1.,smoothstep(.05,1.2,dr));float ka=1.-exp(-dr*${G.q<2?"3.2":"1.15"});vec3 sc=mix(uSg,uKo,1.-exp(-dr*.85));
  float kp=texture2D(uNz,vWp.xz*.33+uT*vec2(.012,-.008)).g*.6+texture2D(uNz,vWp.xz*1.3-uT*vec2(.02,.013)).r*.4,yk=.16+.10*sin(uT*.9+texture2D(uNz,vWp.xz*.02).r*18.);float kop=smoothstep(yk,yk*.25,dr)*smoothstep(.38,.62,kp)+smoothstep(yk+.05,yk,dr)*smoothstep(yk-.05,yk,dr)*.7;kop=uHn.x>0.?clamp(kop,0.,1.):0.;
  diffuseColor=vec4(mix(sc,vec3(.80,.84,.85),kop*.85),max(mix(.10,.97,ka),kop*.8));`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(.07+uz*.0011,.07,.3),.8,kop);')
 .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(dg.x,1.,dg.y,0.)).xyz);')
 .replace('#include <aomap_fragment>',`{vec3 V=normalize(vViewPosition);float fr=.02+.98*pow(1.-clamp(dot(normal,V),0.,1.),5.);fr=min(fr,.86)*(1.-kop*.8);vec3 gk=reflectedLight.indirectSpecular;
   if(uYk>.5){vec2 q=vYp.xy/vYp.w+dg*vec2(.42,.62)/(1.+uz*.012);vec3 yn=texture2D(uYn,clamp(q,.002,.998)).rgb;if(yn.r>=0.&&yn.g>=0.&&yn.b>=0.)gk=min(yn,vec3(20.))*fr;}else gk=max(gk,vec3(0.));reflectedLight.indirectSpecular=gk;
   /* güneş dalganın sırtından geçerken yeşile çalar */reflectedLight.directDiffuse+=directLight.color*uSg*pow(clamp(dot(-V,directLight.direction),0.,1.),4.)*.12*(1.-kop);
   diffuseColor.a=max(diffuseColor.a,fr);}`)};
 m.customProgramCacheKey=()=>'su'+(G.q<2);return m}
/* o: y yüzey, renk [derin, sığ], hv köşe yükseklikleri, n kare sayısı, s kare boyu, b dalga gücü */
export function suKur(g,o){suSil();const E=o.e,m=new T.Mesh(new T.PlaneGeometry(o.w,o.w).rotateX(-Math.PI/2),malzeme());m.position.set(E,o.y,E);m.renderOrder=1;m.receiveShadow=true;m.userData.ort=0;U.uKo.value.set(o.c[0]);U.uSg.value.set(o.c[1]);U.uB.value=o.b??1;
 if(o.hv){const M=o.n+1;ht=new T.DataTexture(new Uint16Array(M*M).map((_,i)=>T.DataUtils.toHalfFloat(o.hv[i])),M,M,T.RedFormat,T.HalfFloatType);ht.minFilter=ht.magFilter=T.LinearFilter;ht.needsUpdate=true;U.uHt.value=ht;U.uHn.value.set(o.n,o.s)}else{U.uHt.value=null;U.uHn.value.set(0,3)}
 W={m,...o,g};g.add(m);SUU.value.set(o.y,o.hv&&G.gx.su?1:0,o.hv?1:0,0);return m}
export function suSil(){if(W){W.g.remove(W.m);W.m.geometry.dispose();W.m.material.dispose();W=null}ht?.dispose();ht=null;SUU.value.set(-99,0,0,0)}
/* ekranda su görünüyor mu: birkaç ışın araziye karşı yürütülür */
const v=new T.Vector3(),kay=new T.Vector3();
function gorunur(){if(!W.hv)return true;const c=G.cam.position,H=(x,z)=>{const i=Math.round(x/W.s),j=Math.round(z/W.s);return i<0||j<0||i>W.n||j>W.n?-2:W.hv[j*(W.n+1)+i]};for(let y=-1;y<=.61;y+=.2)for(let x=-1;x<=1;x+=.25){v.set(x,y,.5).unproject(G.cam).sub(c).normalize();const far=G.scene.fog?.far||300;let t=.5;while(t<far){const Y=c.y+v.y*t,h=H(c.x+v.x*t,c.z+v.z*t);if(Y<=W.y&&h<W.y)return true;if(Y<h)break;t+=1.5+t*.03}}return false}
const N_=new T.Vector3(0,1,0),pl=new T.Plane(),q4=new T.Vector4(),cp=new T.Vector4(),rp=new T.Vector3(),la=new T.Vector3();
const uC=new T.Vector3();
const gizle=(o,gz,k)=>{if(!o.visible||o.isBone)return;if(o.isMesh&&!o.isSkinnedMesh){const b=o.boundingSphere||o.geometry.boundingSphere;if(b){const r=b.radius*o.matrixWorld.getMaxScaleOnAxis(),d=uC.copy(b.center).applyMatrix4(o.matrixWorld).distanceTo(k);if(d-r>60&&r<d*.045){gz.push(o);o.visible=false;return}}}else if(o.isSkinnedMesh&&uC.setFromMatrixPosition(o.matrixWorld).distanceTo(k)>70){gz.push(o);o.visible=false;return}for(const q of o.children)gizle(q,gz,k)};
G.suYan=()=>{if(!W)return;U.uT.value=G.time%3600;const d=G.gx.duz;if(!d||G.scale<.76||!G.comp||G.cam.position.y<=W.y+.02){U.uYk.value=0;return}kare++;if(kare%10===1)gor=gorunur();if(!gor)return;if((d<2||G.big)&&kare%2&&U.uYk.value)return;
 const c=G.cam,w=Math.max(64,Math.round(G.ren.domElement.width*(d>1?.5:.33))),h=Math.max(64,Math.round(G.ren.domElement.height*(d>1?.5:.33)));if(!rt){rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,generateMipmaps:false})}else if(rt.width!==w||rt.height!==h)rt.setSize(w,h);U.uYn.value=rt.texture;
 c.updateMatrixWorld();const e=c.matrixWorld.elements;cam.position.set(c.position.x,2*W.y-c.position.y,c.position.z);la.set(-e[8],e[9],-e[10]).add(cam.position);cam.up.set(e[4],-e[5],e[6]).multiplyScalar(-1);cam.lookAt(la);cam.projectionMatrix.copy(c.projectionMatrix);cam.updateMatrixWorld();
 U.uYm.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
 /* suyun altı yansımaya girmesin: yakın kesme düzlemi su yüzeyine yatırılır */
 pl.setFromNormalAndCoplanarPoint(N_,rp.set(0,W.y-.03,0)).applyMatrix4(cam.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=cam.projectionMatrix.elements;q4.set((Math.sign(cp.x)+P[8])/P[0],(Math.sign(cp.y)+P[9])/P[5],-1,(1+P[10])/P[14]);cp.multiplyScalar(2/cp.dot(q4));P[2]=cp.x;P[6]=cp.y;P[10]=cp.z+1;P[14]=cp.w;
 const R=G.ren,o=R.getRenderTarget(),gz=[];for(const q of G.scene.children)if(q.visible&&(q===G.smoke.m||q===G.fire.m||q===G.decals.m||q.userData.cim))gz.push(q),q.visible=false;W.m.visible=false;
 /* yansımada seçilemeyecek kadar uzak ve küçük parçalar çizilmez */if(G.big)gizle(G.scene,gz,c.position);const ma=G.scene.matrixWorldAutoUpdate;G.scene.matrixWorldAutoUpdate=false;const ng=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;R.setRenderTarget(rt);R.clear();R.render(G.scene,cam);R.setRenderTarget(o);R.shadowMap.needsUpdate=ng;G.scene.matrixWorldAutoUpdate=ma;W.m.visible=true;for(const q of gz)q.visible=true;U.uYk.value=1};
