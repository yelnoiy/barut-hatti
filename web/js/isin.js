// Işın izleme: ekrandaki sahneye ışın atılır. Yarı çözünürlükte sekme ışığı (GI), tam çözünürlükte yansıma.
// Derinlik ve yüzey yönü ortam gölgesi geçişinden gelir; pürüzsüzlük ana görüntünün alfa kanalındadır.
import * as T from 'three';
import {Pass,FullScreenQuad} from '../vendor/jsm/postprocessing/Pass.js';
/* parlak yüzeyler: 1-alfa = yansıtma gücü. Saydam olmayan standart malzemelerin hepsine yazılır */
T.ShaderChunk.opaque_fragment+='\n#if defined(OPAQUE)&&defined(STANDARD)\n gl_FragColor.a=1.-clamp(1.12-roughnessFactor*2.6,0.,1.)*.9;\n#endif\n';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 COM=`varying vec2 vUv;uniform sampler2D tC,tN,tD;uniform mat4 P,Pi;uniform vec2 px;
 vec3 pos(vec2 u,float d){vec4 q=Pi*vec4(vec3(u,d)*2.-1.,1.);return q.xyz/q.w;}
 float dep(vec2 u){return textureLod(tD,u,0.).r;}
 vec3 prj(vec3 p){vec4 q=P*vec4(p,1.);return q.xyz/q.w*.5+.5;}
 float ign(vec2 p){return fract(52.9829*fract(dot(p,vec2(.06711,.00584))));}
 vec3 al(vec2 u){vec3 c=textureLod(tC,u,0.).rgb;return (c.r>=0.&&c.g>=0.&&c.b>=0.)?min(c,vec3(6.)):vec3(0.);}`;
export class IsinPass extends Pass{
 constructor(cam,ao){super();this.cam=cam;this.ao=ao;const u=()=>({tC:{value:null},tN:{value:null},tD:{value:null},tG:{value:null},P:{value:cam.projectionMatrix},Pi:{value:cam.projectionMatrixInverse},px:{value:new T.Vector2()},guc:{value:1}}),M=(f,o)=>new FullScreenQuad(new T.ShaderMaterial({uniforms:u(),vertexShader:VS,fragmentShader:COM+f,depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false,...o}));
  this.g=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  this.a=M(`void main(){float d=dep(vUv);if(d>=.99999){gl_FragColor=vec4(0.);return;}vec3 p=pos(vUv,d),n=normalize(textureLod(tN,vUv,0.).xyz*2.-1.);p+=n*(.012-p.z*.002);
   ivec2 q=ivec2(gl_FragCoord.xy)&3;float j=float((q.x*5+q.y*11+((q.x*q.y)&3)*7)&15)/16.;vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t),g=vec3(0.);
   for(int i=0;i<RAY;i++){float f=(float(i)+j)*6.2832/float(RAY),r=sqrt(fract(j*7.+float(i)*.618)*.9+.05);vec3 v=normalize(t*cos(f)*r+b*sin(f)*r+n*sqrt(1.-r*r));
    for(int s=1;s<=8;s++){float k=(float(s)-.5+j*.5)/8.,l=4.5*k*k+.03;vec3 w=p+v*l,h=prj(w);if(h.x<0.||h.y<0.||h.x>1.||h.y>1.)break;float z=pos(h.xy,dep(h.xy)).z,e=z-w.z;
     if(e>.01&&e<.25+l*.6){vec3 m=normalize(textureLod(tN,h.xy,0.).xyz*2.-1.);g+=al(h.xy)*smoothstep(-.1,.25,-dot(m,v))/(1.+l*.25);break;}}}
   gl_FragColor=vec4(g/float(RAY),1.);}`,{defines:{RAY:5}});
  this.b=M(`uniform sampler2D tG;uniform float guc;void main(){vec4 c0=textureLod(tC,vUv,0.);float d=dep(vUv);if(d>=.99999){gl_FragColor=vec4(c0.rgb,1.);return;}
   vec3 c=c0.rgb,p=pos(vUv,d),n=normalize(textureLod(tN,vUv,0.).xyz*2.-1.),g=vec3(0.);float w=0.;
   for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec2 u=vUv+(vec2(x,y)-1.5)*px*2.;float e=abs(pos(u,dep(u)).z-p.z),k=exp(-e*6./(1.-p.z*.12))*max(.02,dot(n,normalize(textureLod(tN,u,0.).xyz*2.-1.)));g+=textureLod(tG,u,0.).rgb*k;w+=k;}g/=max(w,.001);
   float L=max(c.r,max(c.g,c.b));vec3 alb=mix(vec3(.5),c/max(L,.02),.75)*.62;c+=g*alb*guc;
   float R=(1.-c0.a)/.9;if(R>.03){vec3 v=normalize(p),r=reflect(v,n);float F=R*(.14+.86*pow(1.-clamp(-dot(v,n),0.,1.),3.)),j=ign(gl_FragCoord.xy),l=.06,o=0.;vec3 s=p+n*.02;bool hit=false;vec3 h;
    for(int i=0;i<34;i++){o=l;l+=(.07+l*.115)*(i==0?j+.2:1.);vec3 w2=s+r*l;if(w2.z>-.05)break;h=prj(w2);if(h.x<0.||h.y<0.||h.x>1.||h.y>1.)break;float dd=dep(h.xy),e=pos(h.xy,dd).z-w2.z;if(dd<.99999&&e>0.&&e<.35+l*.14){hit=true;break;}}
    if(hit){float a=o,b=l;for(int i=0;i<5;i++){float m=(a+b)*.5;vec3 w2=s+r*m;h=prj(w2);if(pos(h.xy,dep(h.xy)).z>w2.z)b=m;else a=m;}vec2 q=abs(h.xy-.5)*2.;float k=(1.-smoothstep(.75,1.,max(q.x,q.y)))*(1.-smoothstep(20.,42.,l));
     vec3 rc=al(h.xy);c=mix(c,rc,clamp(F*k*1.25,0.,.85));}}
   gl_FragColor=vec4(c,1.);}`)}
 setSize(w,h){this.w=w;this.h=h;this.g.setSize(Math.ceil(w/2),Math.ceil(h/2))}
 render(r,wb,rb){const n=this.ao.normalRenderTarget,ac=r.autoClear;r.autoClear=false;for(const q of[this.a,this.b]){const u=q.material.uniforms;u.tC.value=rb.texture;u.tN.value=n.texture;u.tD.value=n.depthTexture;u.P.value=this.cam.projectionMatrix;u.Pi.value=this.cam.projectionMatrixInverse;u.px.value.set(1/this.w,1/this.h)}
  r.setRenderTarget(this.g);this.a.render(r);this.b.material.uniforms.tG.value=this.g.texture;r.setRenderTarget(wb);r.clear();this.b.render(r);r.autoClear=ac}
 dispose(){this.g.dispose();for(const q of[this.a,this.b]){q.material.dispose();q.dispose()}}}
