// 3D harita yapma ekranı: düzenleyicinin 34x34 ızgarasını üç boyutlu gösterir ve doğrudan üstünde çizdirir. Harita biçimi ve kodlar edit.js ile aynı.
import * as T from 'three';

const N=34,DOKU={toz:['adobe','sand'],liman:['sheet','asphalt'],kervan:['stone','pave'],us:['concrete','snow'],carsi:['adobe','pave']};
const UP={a:.1,b:.2,c:.3,d:.4};
let A=null;
export const acik3=()=>!!A;
export function kapat3(){if(!A)return;const a=A;A=null;a.temizle();a.api.kapandi?.()}

export function ac3d(api){
 if(A)return true;
 let ren;try{ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch{return false}
 const kok=document.createElement('div');kok.id='e3';
 const btn=(k,t,c='btn')=>`<button class="${c}" data-e="${k}">${t}</button>`;
 kok.innerHTML=`<div class="e3u">${btn('geri','Geri')}<div class="e3d" aria-live="polite"></div>${btn('gorus','Döndür')}${btn('duvar','Alçak duvar')}${btn('gerial','Geri al')}${btn('yeni','Yeni')}${btn('kaydet','Kaydet','btn go')}${btn('dene','Dene','btn go')}</div>
 <div class="e3a"><div class="e3f">${api.aletler.map(([k,n,r])=>`<button data-al="${k}"><i style="background:${r}"></i>${n}</button>`).join('')}</div>
 <div class="e3s"><span>Fırça</span>${[1,2,3].map(v=>`<button data-by="${v}">${v}</button>`).join('')}<span>Tema</span>${api.temalar.map(([k,n])=>`<button data-th="${k}">${n}</button>`).join('')}</div>
 <p class="e3y">Sol tık çizer, sağ tık sürükleyince döner, tekerlek yaklaştırır, orta tuş kaydırır. Dokunmatikte iki parmakla döndür ve yaklaştır.</p></div>`;
 ren.domElement.setAttribute('aria-label','Üç boyutlu harita çizimi');kok.prepend(ren.domElement);document.body.append(kok);
 ren.setPixelRatio(Math.min(devicePixelRatio,1.75));ren.outputColorSpace=T.SRGBColorSpace;
 const sah=new T.Scene();sah.background=new T.Color('#8fb4cf');
 const cam=new T.PerspectiveCamera(45,1,.5,400);
 sah.add(new T.HemisphereLight('#eaf4ff','#6b5a44',1.7));const gun=new T.DirectionalLight('#fff1d6',1.9);gun.position.set(12,30,6);sah.add(gun);
 const yukle=new T.TextureLoader(),dok={};
 const tx=ad=>dok[ad]||=(()=>{const t=yukle.load(`tex/y_${ad}_c.webp`,()=>iste());t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
 const mat=(o={})=>new T.MeshLambertMaterial(o);
 const kutu=new T.BoxGeometry(1,1,1),varil=new T.CylinderGeometry(.14,.14,.4,16);
 const M={zemin:mat(),duvar:mat(),plat:mat(),kutu:mat({map:tx('wood')}),varil:mat({color:'#c0392b'})};
 const IM={};for(const k in M){const m=new T.InstancedMesh(k==='varil'?varil:kutu,M[k],N*N);m.count=0;m.frustumCulled=false;IM[k]=m;sah.add(m)}
 const taban=new T.Mesh(new T.PlaneGeometry(400,400),mat({color:'#5c5346'}));taban.rotation.x=-Math.PI/2;taban.position.y=-.12;sah.add(taban);
 const cizgi=new T.GridHelper(N,N,'#000000','#000000');cizgi.material.transparent=true;cizgi.material.opacity=.16;cizgi.position.set(N/2,.006,N/2);sah.add(cizgi);
 const imlec=new T.Mesh(kutu,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.3,depthWrite:false}));imlec.visible=false;sah.add(imlec);
 /* doğuş alanları ve bölgeler: saydam tabla ve ad */
 const BOLGE=[['T','#f08a3c','T'],['Q','#6fb1ee','CT'],['A','#e8b45f','A'],['B','#e8b45f','B']].map(([k,r,n])=>{const t=new T.Mesh(kutu,new T.MeshBasicMaterial({color:r,transparent:true,opacity:.42,depthWrite:false}));const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='700 76px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle='rgba(0,0,0,.6)';x.strokeText(n,64,68);x.fillStyle=r;x.fillText(n,64,68);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));s.scale.set(3,3,1);sah.add(t,s);return{k,t,s}});
 let alcak=true,don=false;const H=c=>c==='#'?(alcak?.9:1.75):UP[c]||0;
 const o=new T.Object3D(),renk=new T.Color();
 function koy(m,i,x,y,z,sx,sy,sz,r){o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(r!==undefined)m.setColorAt(i,renk.set(r))}
 function kur(){const E=api.E,[dv,zm]=DOKU[E.th]||DOKU.toz;
  for(const[k,ad]of[['duvar',dv],['zemin',zm],['plat',zm]])if(M[k].map!==tx(ad)){M[k].map=tx(ad);M[k].needsUpdate=true}
  const n={zemin:0,duvar:0,plat:0,kutu:0,varil:0};
  for(let i=0;i<N*N;i++){const c=E.g[i],x=i%N+.5,z=(i/N|0)+.5;
   if(c==='#'){const h=H(c);koy(IM.duvar,n.duvar++,x,h/2-.1,z,1,h+.2,1,(i%N+(i/N|0))%2?'#8d8172':'#81766a');continue}
   if(UP[c]){const h=UP[c];koy(IM.plat,n.plat++,x,h/2-.05,z,1,h+.1,1,c==='a'?'#e8e2d8':c==='b'?'#f2ecdf':c==='c'?'#fbf4e4':'#ffffff')}
   else koy(IM.zemin,n.zemin++,x,-.05,z,1,.1,1,'#ffffff');
   if(c==='k')koy(IM.kutu,n.kutu++,x,.19,z,.86,.38,.86,'#ffffff');
   if(c==='K')koy(IM.kutu,n.kutu++,x,.4,z,.9,.8,.9,'#d8c2a0');
   if(c==='v')koy(IM.varil,n.varil++,x,.2,z,1,1,1,'#ffffff')}
  for(const k in IM){const m=IM[k];m.count=n[k];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.boundingSphere=null}
  for(const b of BOLGE){const[x,z,w,d]=E[b.k];b.t.position.set(x+w/2,.04,z+d/2);b.t.scale.set(w,.05,d);b.s.position.set(x+w/2,2.1,z+d/2)}
  durum()}
 function durum(){const{h,msg}=api.durum(),d=kok.querySelector('.e3d');d.textContent=h||msg||'Harita oynanabilir.';d.classList.toggle('bad',!!h);
  for(const k of['kaydet','dene'])kok.querySelector(`[data-e="${k}"]`).disabled=!!h;kok.querySelector('[data-e="gerial"]').disabled=!api.geriVar()}
 function secim(){for(const b of kok.querySelectorAll('[data-al]'))b.classList.toggle('on',b.dataset.al===api.al);for(const b of kok.querySelectorAll('[data-by]'))b.classList.toggle('on',+b.dataset.by===api.by);for(const b of kok.querySelectorAll('[data-th]'))b.classList.toggle('on',b.dataset.th===api.E.th);
  kok.querySelector('[data-e="gorus"]').classList.toggle('on',don);kok.querySelector('[data-e="duvar"]').classList.toggle('on',alcak)}
 /* kamera */
 const K={x:N/2,z:N/2,yon:0,egim:.72,uz:0};
 function yerles(){const s=Math.sin(K.egim),c=Math.cos(K.egim);cam.position.set(K.x+Math.sin(K.yon)*s*K.uz,c*K.uz,K.z+Math.cos(K.yon)*s*K.uz);cam.lookAt(K.x,0,K.z)}
 let bekle=false;function iste(){if(bekle)return;bekle=true;requestAnimationFrame(()=>{bekle=false;if(!A||A.kok!==kok)return;yerles();ren.render(sah,cam)})}
 function boyut(){const w=kok.clientWidth||innerWidth,h=kok.clientHeight||innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;
  const ust=kok.querySelector('.e3u').offsetHeight,alt=kok.querySelector('.e3a').offsetHeight;cam.setViewOffset(w,h,0,(alt-ust)/2,w,h);
  if(!K.uz)sigdir(w,h,ust,alt);iste()}
 /* harita köşeleri iki çubuğun arasına sığana kadar uzaklaşır */
 function sigdir(w,h,ust,alt){const v=new T.Vector3();for(K.uz=14;K.uz<130;K.uz*=1.04){yerles();cam.updateMatrixWorld();if([[1,1],[N-1,1],[1,N-1],[N-1,N-1]].every(([x,z])=>{v.set(x,0,z).project(cam);const X=(v.x+1)/2*w,Y=(1-v.y)/2*h;return X>4&&X<w-4&&Y>ust+4&&Y<h-alt-4}))break}}
 /* fare ve dokunma */
 const isin=new T.Raycaster(),nk=new T.Vector2(),duzlem=new T.Plane(new T.Vector3(0,1,0),0),p=new T.Vector3();
 function hucre(e,yuk){const r=ren.domElement.getBoundingClientRect();nk.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);yerles();cam.updateMatrixWorld();isin.setFromCamera(nk,cam);
  if(yuk===undefined){const q=isin.intersectObjects(Object.values(IM),false)[0];if(q){p.copy(q.point).addScaledVector(isin.ray.direction,.004);return{x:Math.floor(p.x),z:Math.floor(p.z),y:q.point.y}}yuk=0}
  duzlem.constant=-yuk;if(!isin.ray.intersectPlane(duzlem,p))return null;return{x:Math.floor(p.x),z:Math.floor(p.z),y:yuk}}
 function goster(h){const vis=!!h&&!don&&h.x>0&&h.z>0&&h.x<N-1&&h.z<N-1;imlec.visible=vis;if(vis){const b=api.boyFirca(),w=b?b[0]:api.by,d=b?b[1]:api.by,x0=b?Math.max(1,Math.min(N-1-w,h.x-(w>>1))):h.x-((w-1)>>1),z0=b?Math.max(1,Math.min(N-1-d,h.z-(d>>1))):h.z-((d-1)>>1),y=H(api.E.g[h.z*N+h.x]);imlec.position.set(x0+w/2,y/2+.09,z0+d/2);imlec.scale.set(w,y+.18,d)}iste()}
 const P=new Map();let is=null,son='',once=null;
 const orta=()=>{const[a,b]=[...P.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1}};
 const dondur=(dx,dy)=>{K.yon-=dx*.006;K.egim=Math.max(.05,Math.min(1.3,K.egim-dy*.005))};
 const kaydir=(dx,dy)=>{const q=K.uz/(kok.clientHeight||600)*.83,c=Math.cos(K.yon),s=Math.sin(K.yon),ey=Math.max(.35,Math.cos(K.egim));K.x=Math.max(0,Math.min(N,K.x-(dx*c+dy*s/ey)*q));K.z=Math.max(0,Math.min(N,K.z-(-dx*s+dy*c/ey)*q))};
 const yaklas=k=>{K.uz=Math.max(8,Math.min(130,K.uz*k))};
 const cv=ren.domElement;
 cv.oncontextmenu=e=>e.preventDefault();
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(P.size===2){if(is?.t==='ciz'&&performance.now()-is.bas<220){api.geriAl();kur()}is={t:'iki',...orta()};imlec.visible=false;iste();return}
  if(P.size>2)return;
  if(e.button===1||e.button===0&&e.shiftKey)is={t:'kay'};else if(e.button===2||don)is={t:'don'};else{const h=hucre(e);if(!h)return;is={t:'ciz',y:h.y,bas:performance.now()};son=h.x+','+h.z;api.boya(h.x,h.z,1);kur();goster(h)}};
 cv.onpointermove=e=>{const q=P.get(e.pointerId);if(!q){if(e.pointerType==='mouse')goster(hucre(e));return}const dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;if(!is)return;
  if(is.t==='iki'){if(P.size<2)return;const m=orta();dondur(m.x-is.x,m.y-is.y);yaklas(is.d/m.d);Object.assign(is,m);iste()}
  else if(is.t==='don'){dondur(dx,dy);iste()}else if(is.t==='kay'){kaydir(dx,dy);iste()}
  else{const h=hucre(e,is.y);if(!h||h.x+','+h.z===son)return;son=h.x+','+h.z;api.boya(h.x,h.z,0);kur();goster(h)}};
 cv.onpointerup=cv.onpointercancel=e=>{P.delete(e.pointerId);if(!P.size)is=null};
 cv.onpointerleave=()=>{if(!P.size){imlec.visible=false;iste()}};
 cv.addEventListener('wheel',e=>{e.preventDefault();yaklas(Math.exp(e.deltaY*.0011));iste()},{passive:false});
 kok.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.al){api.al=d.al;don=false}else if(d.by)api.by=+d.by;else if(d.th){api.tema(d.th);kur()}
  else if(d.e==='geri')return kapat3();else if(d.e==='gorus')don=!don;else if(d.e==='duvar'){alcak=!alcak;kur()}
  else if(d.e==='gerial'){api.geriAl();kur()}else if(d.e==='yeni'){api.yeni();kur()}else if(d.e==='kaydet'){api.kaydet();durum()}
  else if(d.e==='dene'){kapat3();return api.dene()}
  secim();iste()});
 const tus=e=>{const c=e.code;if(c==='Escape')kapat3();else if(c==='KeyZ'&&(e.ctrlKey||e.metaKey)){api.geriAl();kur();secim()}else if(c==='KeyQ'||c==='KeyE'){K.yon+=c==='KeyQ'?.26:-.26}else{const d={KeyW:[0,40],ArrowUp:[0,40],KeyS:[0,-40],ArrowDown:[0,-40],KeyA:[40,0],ArrowLeft:[40,0],KeyD:[-40,0],ArrowRight:[-40,0]}[c];if(!d)return;kaydir(...d)}e.preventDefault();e.stopImmediatePropagation();iste()};
 addEventListener('keydown',tus,true);addEventListener('resize',boyut);
 A={kok,api,temizle(){removeEventListener('keydown',tus,true);removeEventListener('resize',boyut);sah.traverse(q=>{q.geometry?.dispose();q.material?.map?.dispose();q.material?.dispose?.()});for(const k in dok)dok[k].dispose();ren.dispose();ren.forceContextLoss();kok.remove()},
  /* test için */_:{K,ekran(x,z,y=0){yerles();cam.updateMatrixWorld();const v=new T.Vector3(x,y,z).project(cam),r=cv.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]}}};
 secim();kur();boyut();return true}
export const _t3=()=>A?._;
