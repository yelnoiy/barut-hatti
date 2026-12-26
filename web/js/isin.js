// Birleştirme geçişi: ortam gölgesi, temas gölgesi, seken ışık, ekran yansıması ve hacimsel sis tek seferde sahneye işlenir.
// Seken ışık ve sis yarı çözünürlükte, 4x4 kaydırmalı örneklerle hesaplanır; birleştirirken aynı 4x4 pencere gürültüyü siler.
// Yüzey yönü ortam gölgesi geçişinden, derinlik ana çizimden, güneş görünürlüğü gölge haritasından gelir. Pürüzsüzlük ana görüntünün alfa kanalındadır.
import * as T from 'three';
import {Pass,FullScreenQuad} from '../vendor/jsm/postprocessing/Pass.js';
/* parlak yüzeyler: 1-alfa = yansıtma gücü. Saydam olmayan standart malzemelerin hepsine yazılır */
T.ShaderChunk.opaque_fragment+='\n#if defined(OPAQUE)&&defined(STANDARD)\n gl_FragColor.a=1.-clamp(1.12-roughnessFactor*2.6,0.,1.)*.9;\n#endif\n';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 COM=`#include <packing>
 #define SIL .0102
 varying vec2 vUv;uniform sampler2D tC,tN,tD,tZ,tS;uniform mat4 P,Pi,Vm,Sm;uniform vec2 px;uniform vec3 Lv,Lw;
 vec3 pos(vec2 u,float d){vec4 q=Pi*vec4(vec3(u,d)*2.-1.,1.);return q.xyz/q.w;}
 float dep(vec2 u){return textureLod(tD,u,0.).r;}float dez(vec2 u){return textureLod(tZ,u,0.).r;}
 /* yalnız uzaklık gerekiyorsa matris çarpımı yerine tek bölme */float lz(float d){return -P[3][2]/(d*2.-1.+P[2][2]);}
 vec3 prj(vec3 p){vec4 q=P*vec4(p,1.);return q.xyz/q.w*.5+.5;}
 float ign(vec2 p){return fract(52.9829*fract(dot(p,vec2(.06711,.00584))));}
 float b4(vec2 c){ivec2 q=ivec2(c)&3;return float((q.x*5+q.y*11+((q.x*q.y)&3)*7)&15)/16.;}
 vec3 al(vec2 u){vec3 c=textureLod(tC,u,0.).rgb;return (c.r>=0.&&c.g>=0.&&c.b>=0.&&dez(u)>SIL)?min(c,vec3(6.)):vec3(0.);}
 /* güneş bu noktayı görüyor mu */
 float gun(vec3 w){vec3 s=(Sm*vec4(w,1.)).xyz;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;return step(s.z-.0012,unpackRGBAToDepth(textureLod(tS,s.xy,0.)));}`,
 GI=`void main(){float d=dep(vUv);if(d>=.99999){gl_FragColor=vec4(0.);return;}vec3 p=pos(vUv,d),n=normalize(textureLod(tN,vUv,0.).xyz*2.-1.);p+=n*(.012-p.z*.002);
   float j=b4(gl_FragCoord.xy);vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t),g=vec3(0.);
   for(int i=0;i<RAY;i++){float f=(float(i)+j)*6.2832/float(RAY),r=sqrt(fract(j*7.+float(i)*.618)*.9+.05);vec3 v=normalize(t*cos(f)*r+b*sin(f)*r+n*sqrt(1.-r*r));
    for(int s=1;s<=ADM;s++){float k=(float(s)-.5+j*.5)/float(ADM),l=4.5*k*k+.03;vec3 w=p+v*l,h=prj(w);if(h.x<0.||h.y<0.||h.x>1.||h.y>1.)break;float z=lz(dep(h.xy)),e=z-w.z;
     if(e>.01&&e<.25+l*.6){vec3 m=normalize(textureLod(tN,h.xy,0.).xyz*2.-1.);g+=al(h.xy)*smoothstep(-.1,.25,-dot(m,v))/(1.+l*.25);break;}}}
   gl_FragColor=vec4(g/float(RAY),1.);}`,
 SIS=`uniform sampler2D uNz;uniform vec4 yo;uniform vec3 Lc,Am;uniform float za;uniform vec4 lm[LAMBA];uniform vec3 lr;
  float hg(float c,float g){float k=g*g;return (1.-k)/pow(1.+k-2.*g*c,1.5)*.0796;}
  void main(){float d=dez(vUv);vec3 p=pos(vUv,min(d,.99999)),ro=Vm[3].xyz,rd=normalize(mat3(Vm)*p);float D=min(length(p),yo.w),j=b4(gl_FragCoord.xy),Tr=1.,c=dot(rd,Lw);vec3 S=vec3(0.);
   float ph=mix(hg(c,.76)*.55,.075,.42);
   for(int i=0;i<ADM;i++){float x=(float(i)+j)/float(ADM),t=D*x*x,dt=D*(2.*x+1./float(ADM))/float(ADM);vec3 w=ro+rd*t;
    float n=textureLod(uNz,w.xz*.021+vec2(za*.006,w.y*.03),0.).r*.65+textureLod(uNz,w.zy*.05+vec2(w.x*.03-za*.011,za*.004),0.).g*.35;
    float q=yo.x*exp(-max(w.y-yo.y,0.)*yo.z)*(.25+1.5*n),a=q*dt;S+=Tr*a*(Lc*ph*gun(w)+Am);Tr*=exp(-a);}
   /* lambaların çevresindeki ışıklı hava: ışın boyunca kapalı çözüm */
   for(int i=0;i<LAMBA;i++){if(lm[i].w<=0.)continue;vec3 q=lm[i].xyz-ro;float b=dot(q,rd),h=sqrt(max(dot(q,q)-b*b,.02));S+=lr*lm[i].w*(atan((D-b)/h)+atan(b/h))/h*(.35+yo.x*30.);}
   gl_FragColor=vec4(min(S,vec3(8.)),Tr);}`,
 BIR=`uniform sampler2D tG,tV,tA;uniform float aoK,siG,gsK,lG;uniform vec4 lm[LAMBA];uniform vec3 lr;
  void main(){vec4 c0=textureLod(tC,vUv,0.);/* birinci şahıs silahı: derinliği en öne sıkıştırılmıştır, dünya ışığı ona işlenmez */if(dez(vUv)<SIL){gl_FragColor=vec4(min(max(c0.rgb,vec3(0.)),vec3(60.)),1.);return;}vec3 c=(c0.r>=0.&&c0.g>=0.&&c0.b>=0.)?c0.rgb:vec3(0.);float zd=dez(vUv);bool gok=zd>=.99999;vec3 pz=pos(vUv,min(zd,.99999));
  #if defined(GI)||defined(SIS)
   vec3 g=vec3(0.);vec4 v4=vec4(0.);float w=0.,wv=0.;
   #ifdef GI
    vec3 nn=normalize(textureLod(tN,vUv,0.).xyz*2.-1.);
   #endif
   for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec2 u=vUv+(vec2(x,y)-1.5)*px*2.;float e=abs(lz(min(dez(u),.99999))-pz.z),k=exp(-min(e*6./(1.-pz.z*.12),12.));
    #ifdef SIS
     v4+=textureLod(tV,u,0.)*(k+.0005);wv+=k+.0005;
    #endif
    #ifdef GI
     k*=max(.02,dot(nn,normalize(textureLod(tN,u,0.).xyz*2.-1.)));g+=textureLod(tG,u,0.).rgb*k;w+=k;
    #endif
   }
  #endif
  if(!gok){
   #ifdef TEMAS
    /* ayağın, kutunun, otun dibindeki ince gölge: gölge haritasının kaçırdığı yakın temas */
    {vec3 dx=pos(vUv+vec2(px.x,0.),dez(vUv+vec2(px.x,0.)))-pz,ex=pz-pos(vUv-vec2(px.x,0.),dez(vUv-vec2(px.x,0.))),dy=pos(vUv+vec2(0.,px.y),dez(vUv+vec2(0.,px.y)))-pz,ey=pz-pos(vUv-vec2(0.,px.y),dez(vUv-vec2(0.,px.y)));
     vec3 n=normalize(cross(abs(dx.z)<abs(ex.z)?dx:ex,abs(dy.z)<abs(ey.z)?dy:ey));float nl=dot(n,Lv),fd=1.-smoothstep(18.,34.,-pz.z);
     if(nl>.04&&fd>0.){float L=.10-pz.z*.028,j=ign(gl_FragCoord.xy),o=0.;vec3 s=pz+n*(.004-pz.z*.0016);
      for(int i=0;i<TEMAS;i++){float t=(float(i)+j)/float(TEMAS);vec3 q=s+Lv*L*(t*t*.85+.15*t);vec3 h=prj(q);if(h.x<0.||h.y<0.||h.x>1.||h.y>1.)break;float hz=dez(h.xy),e=lz(hz)-q.z;if(hz<SIL)e=0.;if(e>.002-pz.z*.0009&&e<.05+L*.55){o=1.-t*t;break;}}
      if(o>0.)c*=1.-o*gsK*fd*smoothstep(.04,.25,nl)*gun((Vm*vec4(pz+n*.03,1.)).xyz);}}
   #endif
   #ifdef AO
    c*=mix(1.,textureLod(tA,vUv,0.).r,aoK);
   #endif
   #if defined(AO)||defined(GI)||defined(YANS)
    /* gece lambaları yüzeyi piksel piksel aydınlatır */
    if(lG>0.){vec3 wp=(Vm*vec4(pz,1.)).xyz,wn=normalize(mat3(Vm)*(textureLod(tN,vUv,0.).xyz*2.-1.));float s=0.;for(int i=0;i<LAMBA;i++){if(lm[i].w<=0.)continue;vec3 q=lm[i].xyz-wp;float d2=dot(q,q),k=clamp(1.-d2/110.,0.,1.);if(k<=0.)continue;s+=max(dot(wn,q)/sqrt(d2),0.)*k*k/(1.+d2*.11)*lm[i].w;}
     if(s>0.){float L=max(c.r,max(c.g,c.b));vec3 alb=mix(vec3(1.),c/max(L,.004),.35)*clamp(L*3.2,.03,.55);c+=alb*lr*s*lG;}}
   #endif
   #ifdef GI
    {g/=max(w,.001);float L=max(c.r,max(c.g,c.b));vec3 alb=mix(vec3(.5),c/max(L,.02),.75)*.62;c+=g*alb*siG;}
   #endif
   #ifdef YANS
    float R=(1.-c0.a)/.9,d=dep(vUv);if(R>.03&&d<.99999){vec3 p=pos(vUv,d),n=normalize(textureLod(tN,vUv,0.).xyz*2.-1.),v=normalize(p),r=reflect(v,n);float F=R*(.14+.86*pow(1.-clamp(-dot(v,n),0.,1.),3.)),j=ign(gl_FragCoord.xy),l=.06,o=0.;vec3 s=p+n*.02;bool hit=false;vec3 h;
     for(int i=0;i<YANS;i++){o=l;l+=(.07+l*GEN)*(i==0?j+.2:1.);vec3 w2=s+r*l;if(w2.z>-.05)break;h=prj(w2);if(h.x<0.||h.y<0.||h.x>1.||h.y>1.)break;float dd=dep(h.xy),e=lz(dd)-w2.z;if(dd<.99999&&e>0.&&e<.35+l*.14){hit=true;break;}}
     if(hit){float a=o,b=l;for(int i=0;i<5;i++){float m=(a+b)*.5;vec3 w2=s+r*m;h=prj(w2);if(lz(dep(h.xy))>w2.z)b=m;else a=m;}vec2 q=abs(h.xy-.5)*2.;float k=(1.-smoothstep(.75,1.,max(q.x,q.y)))*(1.-smoothstep(20.,42.,l))*step(SIL,dez(h.xy));
      c=mix(c,min(al(h.xy),vec3(1.7)),clamp(F*k*1.25,0.,.85));}}
   #endif
  }
  #ifdef SIS
   v4/=wv;c=c*(gok?mix(1.,v4.a,.45):v4.a)+v4.rgb;
  #endif
  gl_FragColor=vec4(c,1.);}`;
const YA=[0,18,26,40],YG=[0,.23,.155,.095],SA=[0,10,16,26],GR=[0,3,4,6],GA=[0,6,7,9];
export const LAMBA=6;
export class IsinPass extends Pass{
 constructor(cam,ao,gx,noise){super();this.cam=cam;this.ao=ao;this.gx=gx;const U=this.u={tC:{value:null},tN:{value:null},tD:{value:null},tZ:{value:null},tS:{value:null},tG:{value:null},tV:{value:null},tA:{value:null},P:{value:cam.projectionMatrix},Pi:{value:cam.projectionMatrixInverse},Vm:{value:cam.matrixWorld},Sm:{value:new T.Matrix4()},px:{value:new T.Vector2()},Lv:{value:new T.Vector3()},Lw:{value:new T.Vector3()},Lc:{value:new T.Color()},Am:{value:new T.Color()},yo:{value:new T.Vector4(.006,0,.12,70)},za:{value:0},uNz:{value:noise},lm:{value:Array.from({length:LAMBA},()=>new T.Vector4())},lr:{value:new T.Color(1,.6,.27)},aoK:{value:.8},siG:{value:1},gsK:{value:.6},lG:{value:0}},
  M=(f,defines)=>new FullScreenQuad(new T.ShaderMaterial({uniforms:U,defines,vertexShader:VS,fragmentShader:COM+f,depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false})),R=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  if(gx.gi){this.g=R();this.a=M(GI,{RAY:GR[gx.gi],ADM:GA[gx.gi]})}if(gx.sis){this.v=R();this.s=M(SIS,{ADM:SA[gx.sis],LAMBA})}
  const d={LAMBA};if(gx.ao)d.AO=1;if(gx.gi)d.GI=1;if(gx.sis)d.SIS=1;if(gx.temas)d.TEMAS=gx.temas>1?14:8;if(gx.yans){d.YANS=YA[gx.yans];d.GEN=YG[gx.yans]}this.b=M(BIR,d)}
 setSize(w,h){this.w=w;this.h=h;for(const t of[this.g,this.v])t?.setSize(Math.ceil(w/2),Math.ceil(h/2))}
 /* gün: {yön, renk, gölge haritası} her karede çiziciden gelir */
 render(r,wb,rb){const u=this.u,ac=r.autoClear,n=this.ao?.normalRenderTarget;this.needsSwap=!!u.tS.value;if(!u.tS.value)return;r.autoClear=false;u.tC.value=rb.texture;u.tZ.value=rb.depthTexture;u.tN.value=n?.texture||null;u.tD.value=n?.depthTexture||rb.depthTexture;u.tA.value=this.ao?.pdRenderTarget.texture||null;u.px.value.set(1/this.w,1/this.h);
  if(this.a){r.setRenderTarget(this.g);this.a.render(r);u.tG.value=this.g.texture}if(this.s){r.setRenderTarget(this.v);this.s.render(r);u.tV.value=this.v.texture}r.setRenderTarget(wb);r.clear();this.b.render(r);r.autoClear=ac}

 dispose(){this.g?.dispose();this.v?.dispose();for(const q of[this.a,this.s,this.b])if(q){q.material.dispose();q.dispose()}}}
/* kenar yumuşatma: son görüntüde parlaklık sınırlarını izler */
export class FxaaPass extends Pass{
 constructor(){super();/* son görüntü 8 bitlik tek örnekli belleğe yazılır */this.rt=new T.WebGLRenderTarget(4,4,{depthBuffer:false});this.needsSwap=false;this.q=new FullScreenQuad(new T.ShaderMaterial({uniforms:{t:{value:null},p:{value:new T.Vector2()}},vertexShader:VS,fragmentShader:`varying vec2 vUv;uniform sampler2D t;uniform vec2 p;float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
  void main(){vec3 m=texture2D(t,vUv).rgb;float l=L(m),a=L(texture2D(t,vUv+vec2(-1.,-1.)*p).rgb),b=L(texture2D(t,vUv+vec2(1.,-1.)*p).rgb),c=L(texture2D(t,vUv+vec2(-1.,1.)*p).rgb),d=L(texture2D(t,vUv+vec2(1.,1.)*p).rgb),lo=min(l,min(min(a,b),min(c,d))),hi=max(l,max(max(a,b),max(c,d)));
   if(hi-lo<max(.035,hi*.11)){gl_FragColor=vec4(m,1.);return;}vec2 v=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=1./(min(abs(v.x),abs(v.y))+max((a+b+c+d)*.03125,.0078));v=clamp(v*r,-8.,8.)*p;
   vec3 A=.5*(texture2D(t,vUv+v*(-.16667)).rgb+texture2D(t,vUv+v*.16667).rgb),B=A*.5+.25*(texture2D(t,vUv-v*.5).rgb+texture2D(t,vUv+v*.5).rgb);float k=L(B);gl_FragColor=vec4(k<lo||k>hi?A:B,1.);}`,depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false}))}
 setSize(w,h){this.rt.setSize(w,h);this.q.material.uniforms.p.value.set(1/w,1/h)}
 render(r,wb,rb){this.q.material.uniforms.t.value=this.rt.texture;r.setRenderTarget(this.renderToScreen?null:wb);this.q.render(r)}
 dispose(){this.rt.dispose();this.q.material.dispose();this.q.dispose()}}
/* akıllı çözünürlük: sahne küçük çizilir, son görüntü beş örnekli eğriyle büyütülür ve komşu sınırları içinde keskinleştirilir (kenarda hale olmaz) */
export class BuyutPass extends Pass{
 constructor(){super();this.rt=new T.WebGLRenderTarget(4,4,{depthBuffer:false});this.needsSwap=false;this.q=new FullScreenQuad(new T.ShaderMaterial({uniforms:{t:{value:this.rt.texture},p:{value:new T.Vector2()}},vertexShader:VS,fragmentShader:`varying vec2 vUv;uniform sampler2D t;uniform vec2 p;
  void main(){vec2 s=vUv/p,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,a=(c-1.)*p,b=(c+w2/w)*p,d=(c+2.)*p;
   vec3 m=texture2D(t,b).rgb,u=texture2D(t,vec2(b.x,a.y)).rgb,l=texture2D(t,vec2(a.x,b.y)).rgb,r=texture2D(t,vec2(d.x,b.y)).rgb,n=texture2D(t,vec2(b.x,d.y)).rgb;
   float ku=w.x*w0.y,kl=w0.x*w.y,km=w.x*w.y,kr=w3.x*w.y,kn=w.x*w3.y;vec3 o=(u*ku+l*kl+m*km+r*kr+n*kn)/(ku+kl+km+kr+kn);
   vec3 A=texture2D(t,c*p).rgb,B=texture2D(t,(c+vec2(1.,0.))*p).rgb,C=texture2D(t,(c+vec2(0.,1.))*p).rgb,D=texture2D(t,(c+1.)*p).rgb,lo=min(min(A,B),min(C,D)),hi=max(max(A,B),max(C,D)),g=(hi-lo)*.12+.004;
   vec3 e=(u+l+r+n)*.25;o+=(o-e)*.42;gl_FragColor=vec4(clamp(o,max(lo-g,0.),hi+g),1.);}`,depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false}))}
 setSize(w,h){this.rt.setSize(w,h);this.q.material.uniforms.p.value.set(1/w,1/h)}
 render(r,wb){r.setRenderTarget(this.renderToScreen?null:wb);this.q.render(r)}
 dispose(){this.rt.dispose();this.q.material.dispose();this.q.dispose()}}
