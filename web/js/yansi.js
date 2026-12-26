// Düzlemsel yansıma: sahneyi bir yüzeyin altından ayna görüntüsü olarak çizer. Su, cilalı zemin ve kasa sahnesi aynı sınıfı kullanır.
import * as T from 'three';
const N_=new T.Vector3(0,1,0),pl=new T.Plane(),q4=new T.Vector4(),cp=new T.Vector4(),rp=new T.Vector3(),la=new T.Vector3();
export class Ayna{constructor(){this.cam=new T.PerspectiveCamera();this.m=new T.Matrix4();this.rt=null}
 boy(w,h){w=Math.max(64,Math.round(w));h=Math.max(64,Math.round(h));if(!this.rt)this.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,generateMipmaps:false});else if(this.rt.width!==w||this.rt.height!==h)this.rt.setSize(w,h);return this.rt.texture}
 /* y: yüzey yüksekliği, pay: yüzeyin ne kadar altı yansımaya girebilir */
 kur(c,y,pay=.03){const cam=this.cam;c.updateMatrixWorld();const e=c.matrixWorld.elements;cam.position.set(e[12],2*y-e[13],e[14]);la.set(-e[8],e[9],-e[10]).add(cam.position);cam.up.set(e[4],-e[5],e[6]).multiplyScalar(-1);cam.lookAt(la);cam.projectionMatrix.copy(c.projectionMatrix);cam.updateMatrixWorld();
  this.m.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  /* yüzeyin altı yansımaya girmesin: yakın kesme düzlemi yüzeye yatırılır */
  pl.setFromNormalAndCoplanarPoint(N_,rp.set(0,y-pay,0)).applyMatrix4(cam.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=cam.projectionMatrix.elements;q4.set((Math.sign(cp.x)+P[8])/P[0],(Math.sign(cp.y)+P[9])/P[5],-1,(1+P[10])/P[14]);cp.multiplyScalar(2/cp.dot(q4));P[2]=cp.x;P[6]=cp.y;P[10]=cp.z+1;P[14]=cp.w}
 /* gz: yansımada istenmeyen nesneler; çizim sonunda geri açılır. hazir: dünya matrisleri bu karede güncellendi mi */
 ciz(R,sc,gz,hazir){const o=R.getRenderTarget(),L=gz.filter(q=>q&&q.visible);for(const q of L)q.visible=false;const ma=sc.matrixWorldAutoUpdate,ng=R.shadowMap.needsUpdate,ac=R.autoClear;if(hazir)sc.matrixWorldAutoUpdate=false;R.shadowMap.needsUpdate=false;R.autoClear=false;R.setRenderTarget(this.rt);R.clear();R.render(sc,this.cam);R.setRenderTarget(o);R.autoClear=ac;R.shadowMap.needsUpdate=ng;sc.matrixWorldAutoUpdate=ma;for(const q of L)q.visible=true}
 sil(){this.rt?.dispose();this.rt=null}}
