// Çizici, dokular, gökyüzü, malzemeler, parçacıklar. Bütün dokular açılışta GPU'da üretilir.
import * as T from 'three';
import {EffectComposer} from '../vendor/jsm/postprocessing/EffectComposer.js';
import {Pass} from '../vendor/jsm/postprocessing/Pass.js';
import {RenderPass} from '../vendor/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from '../vendor/jsm/postprocessing/GTAOPass.js';
import {BuyutPass,IsinPass,FxaaPass,LAMBA} from './isin.js';
import {coz,OLC} from './gayar.js';
import {UnrealBloomPass} from '../vendor/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from '../vendor/jsm/postprocessing/OutputPass.js';

export const G={ren:null,scene:new T.Scene(),vscene:new T.Scene(),cam:new T.PerspectiveCamera(74,1,.06,420),vcam:new T.PerspectiveCamera(54,1,.01,8),q:2,gx:coz(2),tex:{},comp:null,time:0,sunDir:new T.Vector3(0,1,0)};
const Q=[{pr:.9,sh:2048,tex:512,comp:0,sky:512},{pr:1,sh:2048,tex:512,comp:0,sky:512},{pr:1,sh:3072,tex:1024,comp:1,ao:0,sky:1024},{pr:1.25,sh:4096,tex:1024,comp:1,ao:1,sky:1024}];
export const quality=()=>Q[G.q];
const LT=()=>G.q<1;
/* düşük kalitenin gölge süzgeci: 17 örnek yerine 4 */
T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace(/#else\s*shadow = texture2DCompare\( shadowMap, shadowCoord\.xy, shadowCoord\.z \);/,`#else
 vec2 sf=fract(shadowCoord.xy*shadowMapSize-.5),st=1./shadowMapSize,sb=(floor(shadowCoord.xy*shadowMapSize-.5)+.5)*st;
 shadow=mix(mix(texture2DCompare(shadowMap,sb,shadowCoord.z),texture2DCompare(shadowMap,sb+vec2(st.x,0.),shadowCoord.z),sf.x),mix(texture2DCompare(shadowMap,sb+vec2(0.,st.y),shadowCoord.z),texture2DCompare(shadowMap,sb+st,shadowCoord.z),sf.x),sf.y);`);
/* Ultra gölge: gölgeyi düşüren uzaklaştıkça kenar yumuşar. shadowRadius 8'den büyükse açık, üstü yarıçap katsayısı */
T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(',`float yumusak(sampler2D m,vec2 sz,vec3 c,float K){
  float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2832,R=K*.13,b=0.,n=0.;
  for(int i=0;i<10;i++){float f=float(i)*2.39996+a,r=sqrt((float(i)+.5)/10.)*R;float z=unpackRGBAToDepth(textureLod(m,c.xy+vec2(cos(f),sin(f))*r,0.));if(z<c.z-r*.8-.0004){b+=z;n+=1.;}}
  if(n<.5)return 1.;float w=clamp((c.z-b/n)*K,1.1/sz.x,R),s=0.;
  for(int i=0;i<18;i++){float f=float(i)*2.39996+a,r=sqrt((float(i)+.5)/18.)*w;s+=step(c.z-r*.7,unpackRGBAToDepth(textureLod(m,c.xy+vec2(cos(f),sin(f))*r,0.)));}
  return s/18.;}
 float getShadow(`).replace(/#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)/,`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
   if(shadowRadius>8.)shadow=yumusak(shadowMap,shadowMapSize,shadowCoord.xyz,shadowRadius-8.);else{`).replace(/(\) \* \( 1\.0 \/ 9\.0 \);)(\s*#elif defined\( SHADOWMAP_TYPE_VSM \))/,'$1}$2');

/* güneşe bakan pus ısınır; son renk ayarı telefonda da bilgisayarda da aynı yerden geçer */
const chunk=(k,a,b)=>{const t=T.ShaderChunk[k];if(!t.includes(a))throw new Error('Gölgelendirici parçası değişmiş: '+k);T.ShaderChunk[k]=t.replace(a,b)};
chunk('fog_fragment','gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',`vec3 fgC=fogColor;
 #if ( defined( STANDARD ) || defined( LAMBERT ) ) && NUM_DIR_LIGHTS > 0
  float fgM=max(dot(normalize(-vViewPosition),directionalLights[0].direction),0.);fgM*=fgM;fgC+=directionalLights[0].color*(.045*fgM*fgM*fgM+.012*fgM);
 #endif
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fgC,fogFactor);`);
{const t=T.ShaderChunk.tonemapping_pars_fragment,i=t.indexOf('vec3 ACESFilmicToneMapping'),j=t.indexOf('return saturate( color );',i);if(i<0||j<0)throw new Error('Ton eşleme parçası değişmiş');
 T.ShaderChunk.tonemapping_pars_fragment=t.slice(0,j)+`color=saturate(color);float gL=dot(color,vec3(.2126,.7152,.0722));
  color=mix(vec3(gL),color,1.07);color+=vec3(-.004,.001,.008)*(1.-smoothstep(0.,.22,gL))*smoothstep(0.,.02,gL);color*=mix(vec3(1.),vec3(1.022,1.004,.968),smoothstep(.25,.8,gL));
  return saturate( color );`+t.slice(j+'return saturate( color );'.length)}
/* yerden ve karşı duvardan seken ışık: gölgeler kapkara kalmaz */
const BNC=`#if NUM_DIR_LIGHTS > 0
 {vec3 bw=inverseTransformDirection(normal,viewMatrix);reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-metalnessB)*directionalLights[0].color*uBnc*(.75-.45*bw.y);}
#endif
`;
/* hava durumu yüzeylere işler: x ıslaklık, y kar, z gece ışığı, w zaman */
const ENVU={value:new T.Vector4()},BNU={value:new T.Color(.06,.054,.046)},
/* x saçılım, y kenar ışığı, z ince ayrıntı, w kabartma */GXU={value:new T.Vector4(1,1,1,1)};
/* ayna yansıması: doku, matris, güç */export const AYU={uAy:{value:null},uAm:{value:new T.Matrix4()},uAk:{value:0}};
/* cilalı zeminler ve yansıtma güçleri */export const CILA={mermer:.62,damali:.85,terrazzo:.55,granit:.42,seramik:.42,parke:.24,linolyum:.24,tile:.35,levha:.12};
/* su: x yüzey yüksekliği, y ışık kırılması gücü, z var mı */export const SUU={value:new T.Vector4(-99,0,0,0)};

/* ---------- gürültü dokusu ---------- */
function noiseTex(){
 const S=256,d=new Uint8Array(S*S*4),R=[];let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<S*S*4;i++)R[i]=rnd();
 const vn=(x,y,per,c)=>{const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),h=(a,b)=>R[(((b%per)+per)%per*S+((a%per)+per)%per)*4+c];return(h(X,Y)*(1-u)+h(X+1,Y)*u)*(1-v)+(h(X,Y+1)*(1-u)+h(X+1,Y+1)*u)*v};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=(y*S+x)*4,f=(p,n,c)=>{let a=0,w=.5,t=0;for(let i=0;i<n;i++){a+=w*vn(x/S*p,y/S*p,p,c);t+=w;w*=.5;p*=2}return a/t};
  d[o]=f(4,5,0)*255;d[o+1]=f(4,5,1)*255;d[o+2]=f(32,3,2)*255;d[o+3]=vn(x/S*128,y/S*128,128,3)*255}
 const t=new T.DataTexture(d,S,S);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

/* ---------- yüzey dokuları ---------- */
const SURF=`precision highp float;varying vec2 vUv;uniform int uOut;uniform float uPx;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
vec2 hs2(vec2 p){return vec2(hs(p),hs(p+17.7));}
float vn(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(mod(i,P)),hs(mod(i+vec2(1,0),P)),f.x),mix(hs(mod(i+vec2(0,1),P)),hs(mod(i+1.,P)),f.x),f.y);}
float fbm(vec2 u,float P){float a=0.,w=.5;for(int i=0;i<6;i++){a+=w*vn(u*P,P);P*=2.;w*=.5;}return a/.984;}
float rid(vec2 u,float P){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*(1.-abs(vn(u*P,P)*2.-1.));P*=2.;w*=.5;}return a/.94;}
vec3 vor(vec2 p,float P){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,P);vec2 o=hs2(c)*.8+.1;float d=length(g+o-f);if(d<a){b=a;a=d;id=c;}else if(d<b)b=d;}return vec3(a,b-a,hs(id));}
struct S{vec3 c;float h,r,m,o;};
vec4 brick(vec2 u,vec2 n,float jit){float r=floor(u.y*n.y);float sh=mod(r,2.)*.5+(hs(vec2(r,3.))-.5)*jit;vec2 p=vec2(u.x*n.x+sh,u.y*n.y);vec2 id=vec2(mod(floor(p.x),n.x),r);vec2 f=fract(p);vec2 e=min(f,1.-f)/n;return vec4(min(e.x,e.y),hs(id+.5),hs(id+9.5),0);}
S surf(vec2 u){S s;s.o=1.;s.m=0.;s.r=.9;s.c=vec3(.5);s.h=0.;
#if M==0
 float a=fbm(u,4.),b=fbm(u+.37,24.),t=fbm(vec2(u.x*1.,u.y)+.11,9.);float mk=smoothstep(.60,.635,fbm(u+.71,3.)+(b-.5)*.16);
 float ck=smoothstep(.955,.99,rid(u+.2,4.)+(b-.5)*.05);
 vec4 k=brick(u,vec2(12.,38.),.1);float jo=smoothstep(.0012,.0045,k.x);
 vec3 pl=vec3(.70,.60,.47)*(.78+.34*a)*(.92+.16*b);pl=mix(pl,pl*vec3(.86,.80,.74),smoothstep(.45,.7,t));
 vec3 bc=mix(vec3(.42,.36,.29),mix(vec3(.46,.24,.15),vec3(.58,.36,.23),k.y)*(.75+.5*b),jo);
 s.c=mix(pl*(1.-ck*.45),bc,mk);s.h=mix(.62+a*.12+b*.06+t*.05-ck*.1,.36+jo*.12*(.6+.4*k.z)+b*.07,mk);s.r=mix(.93,.88,mk);s.o=mix(1.,.72+.28*jo,mk);
#elif M==1
 vec4 k=brick(u,vec2(5.,9.),.35);float b=fbm(u,20.),a=fbm(u+.3,5.);float e=smoothstep(.001,.014,k.x+(b-.5)*.008);
 vec3 c=mix(vec3(.50,.41,.31),vec3(.70,.58,.43),k.y);c=mix(c,vec3(.56,.49,.42),k.z*.5);float pit=smoothstep(.62,.8,fbm(u+k.y,34.));
 s.c=mix(vec3(.33,.28,.22),c*(.72+.5*b)*(.86+.28*a),e)*(1.-pit*.25);s.h=e*(.5+.22*k.y)+b*.16-pit*.1;s.r=.9;s.o=.6+.4*e;
#elif M==2
 float a=fbm(u,4.),b=fbm(u+.4,40.),st=fbm(vec2(u.x*1.,u.y*.5)+.2,14.);vec2 g=fract(u*vec2(2.,2.)),e=min(g,1.-g)/2.;float jn=smoothstep(.0015,.004,min(e.x,e.y));
 vec2 q=abs(fract(u*vec2(2.,2.))-.5);float ho=smoothstep(.012,.016,length(q-vec2(.3,.3)));float bub=smoothstep(.7,.78,fbm(u+.9,60.));
 s.c=vec3(.50,.50,.485)*(.74+.42*a)*(.93+.14*b);s.c=mix(s.c,s.c*vec3(.72,.68,.62),smoothstep(.5,.78,st)*.8);s.c*=mix(.5,1.,ho)*mix(.62,1.,jn);
 s.h=.5+a*.06+b*.03+jn*.12+ho*.12-bub*.05;s.r=.84-.1*a;s.o=mix(.6,1.,jn*ho);
#elif M==3
 float w=sin(u.x*6.28318*20.)*.5+.5;float a=fbm(u,5.),b=fbm(u+.3,50.);float se=smoothstep(.0,.006,abs(fract(u.y*2.)-.5)/2.);float ru=smoothstep(.56,.74,fbm(vec2(u.x,u.y*.5)+.6,8.)+(1.-se)*.2);
 s.c=mix(vec3(.58,.60,.61)*(.8+.3*a),vec3(.33,.16,.075)*(.6+.8*b),ru);s.h=w*.6+(1.-se)*.2+b*.02;s.r=mix(.42,.9,ru);s.m=mix(.75,.05,ru);s.o=.65+.35*w;
#elif M==4
 float a=fbm(u,4.),b=fbm(u+.4,48.);float rp=sin((u.y*22.+vn(u*6.,6.)*2.6)*6.28318)*.5+.5;vec3 v=vor(u*46.,46.);float pb=smoothstep(.2,.1,v.x)*step(.86,v.z);float tr=smoothstep(.5,.7,a);
 s.c=mix(vec3(.62,.49,.33),vec3(.75,.62,.44),a)*(.86+.28*b);s.c=mix(s.c,vec3(.45,.39,.32)*(.7+.6*v.z),pb);s.h=a*.25+rp*.05*(1.-tr)+b*.1+pb*.22;s.r=.96;s.o=1.-.2*pb;
#elif M==5
 vec2 w=(vec2(fbm(u+.2,8.),fbm(u+.6,8.))-.5)*.02;vec4 k=brick(u+w,vec2(9.,11.),.25);float b=fbm(u,30.),a=fbm(u+.3,4.);float e=smoothstep(.0008,.010,k.x+(b-.5)*.005);
 vec3 c=mix(vec3(.40,.37,.33),vec3(.60,.54,.46),k.y);c=mix(c,vec3(.50,.42,.36),k.z*.6);s.c=mix(vec3(.24,.20,.155),c*(.75+.45*b)*(.82+.3*a),e);s.h=e*(.42+.16*k.y)+b*.08;s.r=mix(.95,.66+.2*b,e);s.o=.55+.45*e;
#elif M==6
 float a=fbm(u,4.),b=vn(u*200.,200.),c=vn(u*110.+3.,110.);float ck=smoothstep(.965,.99,rid(u+.1,3.)+(b-.5)*.02);float oil=smoothstep(.66,.8,fbm(u+.83,5.));
 s.c=vec3(.205,.205,.21)*(.75+.4*a)*(.7+.35*b+.3*c);s.c=mix(s.c,vec3(.07),ck*.8);s.c*=1.-.45*oil;s.h=b*.1+c*.14+a*.1-ck*.28;s.r=.9-.35*oil;s.o=1.-.3*ck;
#elif M==7
 float a=fbm(u,3.),b=fbm(u+.4,40.);float tr=smoothstep(.56,.7,fbm(u+.77,7.));s.c=mix(vec3(.86,.89,.94),vec3(.70,.74,.80),tr*.7)*(.92+.1*a);s.h=a*.5+b*.1-tr*.14;s.r=.72-.15*b;s.o=1.-.15*tr;
#elif M==8
 float n=6.;float r=floor(u.y*n);float id=hs(vec2(r,2.));vec2 p=vec2(u.x+id,u.y);float e=min(fract(u.y*n),1.-fract(u.y*n))/n;float g=fbm(vec2(p.x*.5,p.y*6.)+id,8.);float gr=sin((g*9.+p.y*60.)*3.)*.5+.5;float b=fbm(vec2(p.x,p.y*3.),30.);float jn=smoothstep(.0015,.006,e);vec2 nl=vec2(min(fract(u.x*1.),1.-fract(u.x*1.))-.04,fract(u.y*n)-.5);float na=smoothstep(.007,.011,length(nl*vec2(1.,1./n)));
 s.c=mix(vec3(.30,.19,.105),vec3(.50,.35,.21),id*.6+.4*g)*(.7+.28*gr+.25*b);s.c*=mix(.32,1.,jn)*mix(.4,1.,na);s.h=jn*.35+gr*.05+b*.06+.05*id;s.r=.82;s.o=.5+.5*jn;
#elif M==9
 float x=fract(u.x*8.);float w=smoothstep(.0,.13,x)-smoothstep(.5,.63,x);float a=fbm(u,4.),b=fbm(u+.5,46.);float ch=smoothstep(.63,.67,fbm(u+.21,12.)+(b-.5)*.12);float rn=smoothstep(.6,.8,fbm(vec2(u.x,u.y*.25)+.5,16.));
 s.c=vec3(.80)*(.82+.26*a);s.c=mix(s.c,s.c*vec3(.62,.46,.36),rn*.55);s.c=mix(s.c,vec3(.27,.125,.06)*(.6+.9*b),ch);s.h=w*.8+b*.015-ch*.03;s.r=mix(.5,.92,ch)+rn*.15;s.m=0.;s.o=.7+.3*w;
#elif M==10
 float a=fbm(u,4.),b=fbm(vec2(u.x*.2,u.y)+.3,60.);float ch=smoothstep(.64,.69,fbm(u+.21,10.));s.c=mix(vec3(.62)*(.8+.3*a)*(.9+.2*b),vec3(.26,.14,.08),ch);s.h=.5+b*.05-ch*.05;s.r=mix(.5,.9,ch);s.m=mix(.35,.0,ch);
#elif M==12
 float a=fbm(u,5.),b=fbm(u+.3,50.),c=fbm(u+vec2(b*.02,a*.015),120.),e=vn(u*vec2(300.,260.)+a*9.,300.);float bl=smoothstep(.3,.72,c*.7+e*.35);s.c=mix(vec3(.15,.20,.075),vec3(.31,.36,.15),bl*.7+a*.35)*(.72+.4*b);s.c=mix(s.c,vec3(.40,.33,.20)*(.7+.4*b),smoothstep(.62,.76,a)*.7);s.h=bl*.5+b*.2+a*.2;s.r=.97;s.o=.6+.4*bl;
#elif M==13
 vec2 g=fract(u*6.),e=min(g,1.-g)/6.;vec2 id=mod(floor(u*6.),6.);float j=smoothstep(.0012,.0035,min(e.x,e.y)),a=fbm(u,5.),b=fbm(u+.4,40.);s.c=vec3(.80,.80,.78)*(.94+.1*hs(id))*(.9+.14*a);s.c=mix(vec3(.34,.33,.31),s.c,j);s.h=j*.5+b*.012;s.r=mix(.9,.24+.16*a,j);s.o=.6+.4*j;
#elif M==14
 float a=fbm(u,4.),b=fbm(u+.4,48.);vec3 v=vor(u*38.,38.);float pb=smoothstep(.26,.12,v.x)*step(.8,v.z);s.c=mix(vec3(.33,.245,.165),vec3(.50,.39,.27),a)*(.75+.45*b);s.c=mix(s.c,vec3(.45,.42,.38)*(.7+.5*v.z),pb);s.h=a*.35+b*.18+pb*.22;s.r=.97;s.o=1.-.25*pb;
#elif M==15
 float a=fbm(u,3.),b=fbm(u+.4,60.),t=fbm(vec2(u.x,u.y*.4)+.2,10.);s.c=vec3(.78)*(.9+.14*a)*(.96+.06*b);s.c=mix(s.c,s.c*vec3(.84,.80,.74),smoothstep(.55,.8,t)*.5);s.h=.5+b*.05+a*.04;s.r=.86;
#else
 float a=fbm(u,6.);vec2 w=u*160.;float wv=sin(w.x*6.283)*sin(w.y*6.283)*.5+.5;float st=step(.5,fract(u.x*3.));s.c=mix(vec3(.86,.82,.74),vec3(1.),st)*(.8+.3*a);if(st<.5)s.c=vec3(.80,.76,.68)*(.85+.2*a);s.h=wv*.15+a*.25;s.r=.95;s.o=st;
#endif
 return s;}
void main(){S s=surf(vUv);
 if(uOut==0)gl_FragColor=vec4(pow(clamp(s.c,0.,1.),vec3(1.25)),1.);
 else if(uOut==1){float e=uPx;float k=float(DEPTH);float hx=surf(vUv+vec2(e,0)).h-surf(vUv-vec2(e,0)).h,hy=surf(vUv+vec2(0,e)).h-surf(vUv-vec2(0,e)).h;vec3 n=normalize(vec3(-hx*k/e,-hy*k/e,1.));gl_FragColor=vec4(n*.5+.5,1.);}
 else gl_FragColor=vec4(s.o,clamp(s.r,.04,1.),s.m,1.);}`;
// ad: [kimlik, döşeme boyu m, normal derinliği]
export const SF={adobe:[0,2.8,.006],stone:[1,3,.0075],concrete:[2,3,.0045],sheet:[3,2,.006],sand:[4,3,.007],pave:[5,2.2,.0075],asphalt:[6,4,.0035],snow:[7,3.2,.018],wood:[8,1.8,.008],cont:[9,2.4,.012],metal:[10,2,.003],cloth:[11,1.6,.002],grass:[12,2.4,.009],tile:[13,3.6,.0025],soil:[14,3.6,.008],plaster:[15,2.6,.0015],cuval:[11,.55,.002],kiremit:[3,3,.006],tugla:[1,2.8,.0075],kabuk:[8,1.2,.008],mermer:[13,3.2,.0025],granit:[13,2.2,.0025],parke:[8,2.2,.004],linolyum:[2,3,.001],seramik:[13,2,.0025],beton2:[2,4,.002],levha:[10,1.5,.006],damali:[13,3.6,.0015],terrazzo:[13,3.2,.002],traverten:[15,3,.001],hali:[11,1.5,.004]};
/* fotoğraf dokuları (tex/y_*.webp): önce hesaplanan yüzey çizilir, dosya gelince aynı hedefe basılır */
const FOTO={adobe:1,stone:1,concrete:1,sheet:1,sand:1,pave:1,asphalt:1,snow:1,wood:1,cont:1,metal:1,grass:1,soil:1,plaster:1,cuval:1,kiremit:1,tugla:1,kabuk:1,mermer:1,granit:1,parke:1,linolyum:1,seramik:1,beton2:1,levha:1,damali:1,terrazzo:1,traverten:1,hali:1},bek=new Set();
export const dokuBekle=(ms=8000)=>Promise.race([Promise.all([...bek]),new Promise(r=>setTimeout(r,ms))]);
const foto=(name,rts)=>['c','n','m'].forEach((h,i)=>{const p=new Promise(ok=>new T.TextureLoader().load('tex/y_'+name+'_'+h+'.webp',t=>{if(!rts[i].olu){if(!i)t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;const ren=G.ren,sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=fsq();sc.add(q);q.material=new T.ShaderMaterial({uniforms:{t:{value:t}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}',depthTest:false,depthWrite:false,toneMapped:false});const o=ren.getRenderTarget();ren.setRenderTarget(rts[i]);ren.render(sc,cam);ren.setRenderTarget(o);q.material.dispose();q.geometry.dispose()}t.dispose();ok()},undefined,()=>ok()));bek.add(p);p.then(()=>bek.delete(p))});
const fsq=()=>{const m=new T.Mesh(new T.PlaneGeometry(2,2));m.frustumCulled=false;return m};
export function surface(name){
 if(G.tex[name])return G.tex[name];
 const[id,size,dep]=SF[name],px=quality().tex,ren=G.ren,sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=fsq();sc.add(q);
 const mat=new T.ShaderMaterial({defines:{M:id,DEPTH:dep.toFixed(5)},uniforms:{uOut:{value:0},uPx:{value:1/px}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:SURF.replace('float(DEPTH)','DEPTH'),depthTest:false,depthWrite:false,toneMapped:false});q.material=mat;
 const rts=[],out=[0,1,2].map(i=>{const rt=rts[i]=new T.WebGLRenderTarget(px,px,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:G.q>1?8:G.q?4:2,depthBuffer:false,colorSpace:i?T.NoColorSpace:T.SRGBColorSpace});
  mat.uniforms.uOut.value=i;const o=ren.getRenderTarget();ren.setRenderTarget(rt);ren.render(sc,cam);ren.setRenderTarget(o);return rt.texture});
 mat.dispose();if(FOTO[name])foto(name,rts);return G.tex[name]={map:out[0],nrm:out[1],orm:out[2],size,rts}}

/* ---------- dünya malzemesi ---------- */
const wmats={};
/* derinlikli yüzeyler: taş araları ve tuğla derzleri bakış açısına göre gerçekten çukurlaşır (yükseklik, gölge haritasının kırmızı kanalından) */
const KAB={stone:.030,pave:.034,tugla:.026,kiremit:.04};
const POM=`vec2 pU=vMapUv;if(uGx.w>.5){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv);float uz=length(vViewPosition),kf=1.-smoothstep(9.,16.,uz);
 if(kf>0.){vec3 N=normalize(vNormal)*(gl_FrontFacing?1.:-1.),a0=cross(q1,N),a1=cross(N,q0),tt=a0*s0.x+a1*s1.x,tb=a0*s0.y+a1*s1.y;float dt=max(dot(tt,tt),dot(tb,tb));if(dt>0.){float iv=inversesqrt(dt);vec3 V=normalize(vViewPosition);vec3 tv=vec3(dot(V,tt)*iv,dot(V,tb)*iv,max(dot(V,N),.22));
  vec2 kay=tv.xy/tv.z*KABA*kf;const float SY=12.;float h=0.,oh=0.,ob=0.;vec2 u=pU,ou=u;for(float i=0.;i<SY;i++){float z=1.-smoothstep(.45,.93,textureGrad(roughnessMap,u,s0,s1).r);if(h>=z)break;ou=u;oh=h;ob=z;h+=1./SY;u-=kay/SY;}
  float z=1.-smoothstep(.45,.93,textureGrad(roughnessMap,u,s0,s1).r),x=h-z,y=ob-oh;pU=mix(u,ou,clamp(x/max(x+y,.001),0.,1.));}}}
#define vMapUv pU
#define vNormalMapUv pU
#define vRoughnessMapUv pU
#define vMetalnessMapUv pU
#define vAoMapUv pU
`;
const BUMP=`{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(dH),hy=dFdy(dH);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);/* piksel boyundaki pürüz karıncalanmasın: eğim sınırlı */float gm_=length(gr);gr*=min(1.,abs(dt)*.32/max(gm_,1e-9));vec3 nn=abs(dt)*normal-gr;float nl=dot(nn,nn);if(nl>0.)normal=nn*inversesqrt(nl);}`;
/* suyun tabana düşürdüğü oynak ışık ağları; yalnız güneş gören yerde */
const SUK=`if(uSu.y>0.&&vWp.y<uSu.x){float sd=uSu.x-vWp.y,tt=uEnv.w;vec2 cq=vWp.xz+vWp.y*.6;float c1=texture2D(uNz,cq*.085+tt*vec2(.013,.009)).r,c2=texture2D(uNz,cq*.097-tt*vec2(.011,.014)+.4).g,c3=1.-abs(c1-c2)*7.;c3=pow(clamp(c3,0.,1.),5.);
 reflectedLight.directDiffuse*=1.+uSu.y*(c3*2.6-.28)*smoothstep(0.,.25,sd)*exp(-sd*.35);}
`;
/* düzensiz yüzeylerde döşeme tekrarını kırar: gürültüye göre kaydırılmış iki örnek karışır */
const ORG={sand:1,snow:1,asphalt:1,concrete:1,grass:1,soil:1,plaster:1,adobe:1,linolyum:1,beton2:1},TILE='float tlK;vec4 tl_;vec4 tileOf(vec3 p){float k=texture2D(uNz,(p.xz+p.yy*vec2(.7,.4))*.017).r*22.,i=floor(k);tlK=smoothstep(.25,.75,k-i);tl_=vec4(fract(sin(vec2(i,i+31.))*vec2(43.7,71.3)),fract(sin(vec2(i+1.,i+32.))*vec2(43.7,71.3)));return tl_;}',
NTIL=`#ifdef USE_NORMALMAP_TANGENTSPACE
 vec3 mapN=mix(texture2D(normalMap,vNormalMapUv+tl_.xy),texture2D(normalMap,vNormalMapUv+tl_.zw),tlK).xyz*2.-1.;mapN.xy*=normalScale;normal=normalize(tbn*mapN);
#endif`;
/* zeminin ayna yansıması: yakından bakınca zayıf, yatık açıda güçlü; pürüzlü yerde bulanık. Ekran yansıması bu pikselde kapanır */
const AYN=`{float ag=max(CIL*(1.-wSnw),wPud*.95);if(uAk>0.&&ag>.02&&abs(vWp.y)<.035){vec3 gN=normalize(vNormal),V=normalize(vViewPosition);if(inverseTransformDirection(gN,viewMatrix).y>.95){
 vec4 yp=uAm*vec4(vWp,1.);vec2 q=yp.xy/yp.w,eg=(inverseTransformDirection(normal,viewMatrix)).xz*mix(.03,.09,wPud)/(1.+length(vViewPosition)*.05);q+=vec2(eg.x,eg.y);
 float rb=mix(.0012+.030*roughnessFactor*roughnessFactor,.0008,wPud),dn=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));vec3 yn=vec3(0.);for(int i=0;i<5;i++){float a=dn+float(i)*2.4;vec3 o=texture2D(uAy,clamp(q+vec2(cos(a),sin(a)*1.6)*rb*sqrt(float(i)*.25),.002,.998)).rgb;yn+=(o.r>=0.&&o.g>=0.&&o.b>=0.)?min(o,vec3(9.)):vec3(0.);}yn*=.2;
 float fr=.045+.955*pow(1.-clamp(dot(gN,V),0.,1.),5.),is=texture2D(uNz,vWp.xz*.23).g;float F=clamp((.10+.90*fr)*ag*(.72+.5*is),0.,.9);reflectedLight.indirectSpecular=yn*F;reflectedLight.indirectDiffuse*=1.-F*.7;reflectedLight.directDiffuse*=1.-F*.7;wAyn=1.;}}}
`;
export function worldMat(name,o={}){
 const lt=LT(),key=name+JSON.stringify(o)+lt;if(wmats[key])return wmats[key];
 const es=o.esya,yp=name==='leaf',tx=(k,s)=>{let ok;const p=new Promise(r=>ok=r);bek.add(p);p.then(()=>bek.delete(p));return aTex(k,s,ok)};if(yp)o={...o,side:T.DoubleSide};
 const t=yp?{map:tx('yaprak',1)}:es?lt?{map:tx(name+'_c',1)}:{map:tx(name+'_c',1),nrm:tx(name+'_n'),orm:tx(name+'_m')}:surface(name),m=yp&&!lt?new T.MeshStandardMaterial({map:t.map,vertexColors:true,metalness:0,roughness:.72,shadowSide:T.DoubleSide,side:T.DoubleSide,envMapIntensity:o.env??1}):lt?new T.MeshLambertMaterial({map:t.map,vertexColors:true,shadowSide:T.DoubleSide,side:o.side??T.FrontSide}):new T.MeshStandardMaterial({map:t.map,normalMap:t.nrm,roughnessMap:t.orm,metalnessMap:t.orm,aoMap:t.orm,vertexColors:true,metalness:1,roughness:1,shadowSide:T.DoubleSide,side:o.side??T.FrontSide,envMapIntensity:o.env??1});
 if(yp)m.alphaTest=.42;else if(!lt){m.normalScale.setScalar(o.ns??1);if(es)m.normalScale.y*=-1}
 const cl=!lt&&!yp&&!es,ck=(cl&&CILA[name]||0).toFixed(3);m.onBeforeCompile=s=>{if(cl)Object.assign(s.uniforms,AYU);s.uniforms.uNz={value:G.noise};s.uniforms.uDirt={value:o.dirt??.0};s.uniforms.uEnv=ENVU;s.uniforms.uBnc=BNU;s.uniforms.uGx=GXU;s.uniforms.uSu=SUU;const kb=!lt&&!yp&&!es&&KAB[name];
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_INSTANCING\nvWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
  if(yp){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 uEnv;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.xz+=vec2(sin(uEnv.w*1.7+position.x*1.3+position.y),cos(uEnv.w*1.3+position.z*1.1+position.y*.7))*.022;');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0')).replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=1.55;').replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=1.35;reflectedLight.indirectSpecular*=.35;reflectedLight.indirectDiffuse+=reflectedLight.directDiffuse*.1;'+(lt?'':'if(uGx.x>.5){/* güneş arkadan vurunca yaprak yeşil yanar */float gr=pow(clamp(dot(normalize(-vViewPosition),directLight.direction),0.,1.),3.);reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(.75,1.,.3)*RECIPROCAL_PI*(.18+1.5*gr);}')+'\n#include <aomap_fragment>')}
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform sampler2D uNz;uniform float uDirt;uniform vec4 uEnv,uGx,uSu;uniform vec3 uBnc;float wInc=0.,wIr=0.;float wWet=0.,wPud=0.,wSnw=0.,wAyn=0.;'+(cl?'uniform sampler2D uAy;uniform mat4 uAm;uniform float uAk;':'')+(ORG[name]&&!lt?TILE:''))
   .replace('#include <map_fragment>',`${kb?POM.replace('KABA',(kb).toFixed(3)):''}${ORG[name]&&!lt?'vec4 tl=tileOf(vWp);vec4 sampledDiffuseColor=mix(texture2D(map,vMapUv+tl.xy),texture2D(map,vMapUv+tl.zw),tlK);diffuseColor*=sampledDiffuseColor;':'#include <map_fragment>'}
    ${lt?'float m2=texture2D(uNz,(vWp.xz+vWp.yy*vec2(.7,.4))*.05).g,m1=m2;diffuseColor.rgb*=.62+.78*m2;':`vec2 mq=vWp.xz+vWp.yy*vec2(.7,.4);float m1=texture2D(uNz,mq*.021).r,m2=texture2D(uNz,mq*.083+.3).g;
    diffuseColor.rgb*=${CILA[name]>.5?'.80+.22*m1+.12*m2':'.62+.5*m1+.28*m2'};`}
    if(uDirt>0.){float g=smoothstep(1.6,.0,vWp.y+(m2-.5)*1.8);float st=texture2D(uNz,vec2((vWp.x+vWp.z)*.21,vWp.y*.018)).b;diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.50,.42),g*uDirt);diffuseColor.rgb*=mix(1.,.72,smoothstep(.5,.72,st)*uDirt);}
    #include <color_fragment>
    ${lt||yp?'':`/* yakından bakınca görünen ince pütür */float wUz=length(vViewPosition);if(uGx.z>0.&&wUz<13.){vec3 aN=abs(inverseTransformDirection(normalize(vNormal),viewMatrix));vec2 iq=aN.y>.6?vWp.xz:aN.x>aN.z?vWp.zy:vWp.xy;vec4 i1=texture2D(uNz,iq*1.9),i2=texture2D(uNz,iq*6.3+.4);float ik=uGx.z*(1.-smoothstep(5.,13.,wUz));wInc=((i1.b-.5)*.0030+(i2.b-.5)*.0011+(i2.a-.5)*.0004)*ik;wIr=(i1.g-.5)*.34*ik;diffuseColor.rgb*=1.+((i2.b-.5)*.34+(i1.b-.5)*.30)*ik;}`}
    {vec3 wN=inverseTransformDirection(normalize(vNormal),viewMatrix);float acik=1.;
    #ifdef USE_COLOR_ALPHA
     acik=smoothstep(.22,.5,vColor.a);
    #endif
     if(uEnv.x>0.){wWet=uEnv.x*acik;float yat=smoothstep(.8,.97,wN.y),su=texture2D(uNz,vWp.xz*.031+.17).r*.72+texture2D(uNz,vWp.xz*.19).g*.28;wPud=wWet*yat*smoothstep(.525,.585,su);diffuseColor.rgb*=mix(1.,mix(${lt?'.92,.7':'.8,.5'},wPud),wWet);}
     if(uEnv.y>0.){float kr=texture2D(uNz,vWp.xz*.11).r*.6+texture2D(uNz,vWp.xz*.7).g*.4;wSnw=uEnv.y*acik*smoothstep(.45,.85,wN.y+(kr-.5)*.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.90)*(.86+.2*kr),wSnw*.93);}}
    if(uSu.z>.5&&vWp.y<uSu.x+.5){float sd=uSu.x-vWp.y;/* kıyıda ıslak kum, altta suyun rengi */diffuseColor.rgb*=mix(1.,.62,smoothstep(-.42,-.05,sd+(m2-.5)*.3));if(sd>0.)diffuseColor.rgb*=exp(-sd*vec3(1.25,.34,.26));}`)
   .replace('#include <color_fragment>\n    {vec3 wN','@@').replace('#include <color_fragment>','').replace('@@','#include <color_fragment>\n    {vec3 wN')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+wIr,.04,1.);roughnessFactor=mix(mix(roughnessFactor,roughnessFactor*.55,wWet),.045,wPud);roughnessFactor=mix(roughnessFactor,.85,wSnw);')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-max(wSnw,wPud);')
   .replace('#include <normal_fragment_maps>',(ORG[name]&&G.q>1?NTIL:'#include <normal_fragment_maps>')+(lt?'':(yp?'':'\nif(wInc!=0.){float dH=wInc;'+BUMP+'}')+`
if(wPud+wSnw>0.){vec3 gN=normalize(vNormal);
#ifdef DOUBLE_SIDED
 gN*=faceDirection;
#endif
 vec2 hp=vWp.xz*.9;vec2 dl=(texture2D(uNz,hp+uEnv.w*vec2(.11,.07)).rg+texture2D(uNz,hp*1.7-uEnv.w*vec2(.09,.13)).gr-1.)*.022;
 normal=normalize(mix(normal,normalize(gN+(viewMatrix*vec4(dl.x,0.,dl.y,0.)).xyz),max(wPud*.97,wSnw*.7)));}`))
   .replace('#include <aomap_fragment>',SUK+'#include <aomap_fragment>\n#ifdef USE_COLOR_ALPHA\nreflectedLight.indirectDiffuse*=vColor.a;reflectedLight.indirectSpecular*=mix(vColor.a*vColor.a,1.5,wPud);\n#endif\n'+(cl?AYN.replace('CIL',ck):'')+BNC.replace('metalnessB',lt?'0.':'metalnessFactor').replace('uBnc','uBnc*(.35+.65*vColor.a)'))};
 if(cl){const f0=m.onBeforeCompile;m.onBeforeCompile=s=>{f0(s);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\nif(wAyn>.5)gl_FragColor.a=1.;')}}
 m.customProgramCacheKey=()=>'w'+(cl?ck+(CILA[name]>.5?1:0):'')+(yp?'y':es?'e':'')+(o.dirt?1:0)+lt+(ORG[name]?G.q>1?2:1:0);m.name=name;return wmats[key]=m}
/* cam: göğü yansıtır; gece bazı pencerelerde ışık yanar. Yere paralel ve alçak camlar (su, araç) yanmaz */
let glassM;export const glassMat=()=>{if(glassM)return glassM;const m=glassM=new T.MeshStandardMaterial({color:0x10161b,roughness:.07,metalness:.35,envMapIntensity:1.5});m.onBeforeCompile=s=>{s.uniforms.uEnv=ENVU;s.uniforms.uNz={value:G.noise};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <fog_vertex>','#include <fog_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform vec4 uEnv;uniform sampler2D uNz;').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 yN=inverseTransformDirection(normalize(vNormal),viewMatrix);if(yN.y>.95&&vWp.y<1.2){vec2 r=(texture2D(uNz,vWp.xz*.16+uEnv.w*vec2(.013,.009)).rg+texture2D(uNz,vWp.xz*.37-uEnv.w*vec2(.017,.012)).gr-1.)*.13/(1.+length(vViewPosition)*.03);normal=normalize(normal+(viewMatrix*vec4(r.x,0.,r.y,0.)).xyz);}}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if(uEnv.z>0.&&vWp.y>1.75){vec3 wN=inverseTransformDirection(normalize(vNormal),viewMatrix);if(abs(wN.y)<.3){float u=abs(wN.x)>.5?vWp.z:vWp.x;vec3 cl=floor(vec3(vWp.x/3.,vWp.y/2.6,vWp.z/3.)+wN*.02);float r=fract(sin(dot(cl,vec3(12.99,78.23,37.72)))*4375.85);
    float per=smoothstep(.32,.5,abs(fract(u*2.6+r)-.5)+texture2D(uNz,vec2(u*.4,vWp.y*.1)).r*.12);float is=step(1.-.42*uEnv.z,r)*(.55+.45*fract(r*91.))*(.5+.5*per)*(.72+.28*smoothstep(0.,2.6,mod(vWp.y,2.6)));totalEmissiveRadiance+=mix(vec3(1.5,.82,.34),vec3(1.05,1.,.8),step(.93,r))*is*1.15;}}`)};return m};
export const setMatDispose=()=>{for(const k in wmats){wmats[k].dispose();delete wmats[k]}for(const k in G.tex){const t=G.tex[k];t.map.dispose();t.nrm.dispose();t.orm.dispose();t.rts.forEach(r=>{r.olu=1;r.dispose()});delete G.tex[k]}};

/* ---------- asker ve silah malzemesi: renk ve ayrıntı köşe kimliğinden ---------- */
const DET=`
varying vec3 vBp;varying vec3 vBn;varying vec2 vMt;uniform sampler2D uNz;
#ifdef LITE
vec4 tri(vec3 p,vec3 n,float s){return texture2D(uNz,(abs(n.y)>.6?p.xz:p.zy+p.xx*.6)*s);}
#else
vec4 tri(vec3 p,vec3 n,float s){n=pow(abs(n),vec3(4.));n/=max(n.x+n.y+n.z,1e-5);return texture2D(uNz,p.zy*s)*n.x+texture2D(uNz,p.xz*s)*n.y+texture2D(uNz,p.xy*s)*n.z;}
#endif
float dH=0.,dR=.8,dM=0.;`;
const NTN=`{int id_=int(vMt.x+.5);if(id_==3||id_==0){vec3 nt=texture2D(uTn,vUvs).xyz*2.-1.;vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vUvs),s1=dFdy(vUvs);vec3 a0=cross(q1,normal),a1=cross(normal,q0);vec3 tt=a0*s0.x+a1*s1.x,tb=-(a0*s0.y+a1*s1.y);float dt=max(dot(tt,tt),dot(tb,tb));if(dt>0.)normal=normalize(mat3(tt*inversesqrt(dt),tb*inversesqrt(dt),normal)*nt);}}`;
const NTG=NTN.replace('id_==3||id_==0','id_>15&&uGl>.5').replace('uTn','uGn').replace('vec3 nt=texture2D(uGn,vUvs).xyz*2.-1.;','vec3 nt=texture2D(uGn,vUvs).xyz;nt=dot(nt,nt)<.02?vec3(0.,0.,1.):nt*2.-1.;');
const patch=(m,uni,frag,key)=>{const lt=LT();if(lt)m.defines={...m.defines,LITE:1};key+=lt+m.type;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uNz:{value:G.noise},uBnc:BNU,uGx:GXU},uni);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 mat;varying vec3 vBp;varying vec3 vBn;varying vec2 vMt;'+(frag.uv?'attribute vec2 uvs;varying vec2 vUvs;':'')+(frag.vh||'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvBp=position;vBn=normal;vMt=mat;'+(frag.uv?'vUvs=uvs;':'')+(frag.vtx||''));
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>'+DET+'uniform vec3 uBnc;uniform vec4 uGx;'+(frag.uv?'varying vec2 vUvs;':'')+frag.head).replace('#include <color_fragment>','#include <color_fragment>\n'+frag.color)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=dR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=dM;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(lt?'':(frag.uv?frag.uv===2?NTG:NTN:'')+BUMP)).replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=fAO;reflectedLight.indirectSpecular*=fAO*fAO;reflectedLight.directDiffuse*=mix(1.,fAO,.45);\n'+BNC.replace('metalnessB','dM*.6').replace('uBnc','uBnc*1.5*fAO')+(frag.rim?lt?RIM.replace('*9.','*5.'):RIM+DERI:''))};
 m.customProgramCacheKey=()=>key;return m};
const V=c=>new T.Color(c);
/* takım renkleri: deri, üst, pantolon, yelek, bot, eldiven, sert parça, cam, donanım, örtü, puşi, ikinci puşi */
export const PAL={
 CT:{skin:'#b98363',c:['#b98363','#5b6350','#525a48','#4b4a3a','#2b241d','#25272a','#4d5142','#0c0f14','#1b1c1e','#20242a','#6f7a5a','#333a2c'],k1:['#3b4433','#77775a','#2a2f25'],camo:1},
 T:{skin:'#a8714e',c:['#a8714e','#8a7350','#4a443b','#5a4a33','#4a3524','#2b2621','#4a4336','#0b0b0d','#241d17','#2c2925','#b5a88c','#54241c'],k1:['#5e4c33','#a58f68','#3a3125'],camo:.55}};
PAL.Z={skin:'#8b8d78',c:['#7d8a62','#5b5a50','#32363c','#46443c','#2b241d','#25201b','#4a4336','#d8e060','#241d17','#2c2925','#6f7a5a','#4a120c'],k1:['#4a4a42','#6a685c','#26282b'],camo:.7};PAL.R={skin:'#c09070',c:['#c09070','#d8d4c8','#35507a','#35507a','#4a3524','#2b2621','#d8d4c8','#0b0b0d','#241d17','#2c2925','#b5a88c','#54241c'],k1:['#d8d4c8','#c8c2b4','#35507a'],camo:0};PAL.V={skin:'#b98363',c:['#b98363','#1d2430','#1b212c','#1b212c','#120e0c','#b98363','#1d2430','#0b0b0d','#241d17','#2c2925','#1d2430','#1d2430'],k1:['#1d2430','#1d2430','#1d2430'],camo:0};
export const SNOWP={V:PAL.V,CT:{...PAL.CT,c:['#b98363','#a9b0b4','#8f979b','#565d60','#23211f','#26292c','#8d9598','#0c0f14','#1b1c1e','#3a4148','#9aa','#556'],k1:['#7e888d','#c8ced1','#5e676c'],camo:1},T:PAL.T,Z:PAL.Z,R:PAL.R};
const Mt=(o,v)=>LT()&&!v?new T.MeshLambertMaterial(o):new T.MeshStandardMaterial(o);
const RIM='{float rm=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);rm*=rm*rm;reflectedLight.indirectDiffuse+=(diffuseColor.rgb+.05)*uBnc*rm*9.*uGx.y;}';
/* deri: ışık derinin içinde dağılır, gölge sınırı kızarır, arkadan vuran güneş kulağı yakar */
const DERI='if(uGx.x>.5&&id==0){float nl=dot(normal,directLight.direction),d0=clamp(nl,0.,1.);vec3 sw=clamp((vec3(nl)+vec3(.42,.17,.10))/vec3(1.42,1.17,1.10),0.,1.);sw=sw*sw*vec3(1.12,1.08,1.05);float gr=pow(clamp(dot(normalize(-vViewPosition),directLight.direction),0.,1.),4.);reflectedLight.directDiffuse+=directLight.color*RECIPROCAL_PI*diffuseColor.rgb*(max(sw-d0,vec3(0.))+vec3(1.,.24,.12)*gr*.5)*fAO;}';
/* asker dokusu: sol yarı baş (gerçek renk), sağ yarı yelek. a: renk, n: normal */
/* silah dokusu: çözme işi ana akışı durdurmaz, karta yüklenince bellekten atılır; düşük kalitede yarı boy */
const bitTex=(k,bt)=>{const t=new T.Texture();t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;const o={premultiplyAlpha:'none',colorSpaceConversion:'none'};fetch('tex/'+k+'.webp').then(r=>r.ok?r.blob():Promise.reject()).then(b=>createImageBitmap(b,o)).then(b=>G.q<2&&b.width>512?createImageBitmap(b,{...o,resizeWidth:b.width>>1,resizeHeight:b.height>>1,resizeQuality:'high'}):b).then(b=>{t.image=b;t.onUpdate=()=>{b.close();t.onUpdate=null};t.needsUpdate=true;bt()}).catch(bt);return t};
const atex={};export const aTex=(k,srgb,ok)=>{const v=atex[k];if(v){if(ok)v.hz?ok():v.bk.push(ok)}else{const bt=()=>{t.hz=1;t.bk.forEach(f=>f());t.bk=0},t=atex[k]=/^[sv]_/.test(k)?bitTex(k,()=>bt()):new T.TextureLoader().load('tex/'+k+'.webp',bt,undefined,bt);t.bk=ok?[ok]:[];t.flipY=false;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace}return atex[k]};
export const dokuVar=tx=>!!(atex['s_'+tx+'_c']?.hz&&atex['s_'+tx+'_m']?.hz);
export const dokuGel=tx=>Promise.all(['c','m'].map((q,i)=>new Promise(r=>aTex('s_'+tx+'_'+q,!i,r))));
/* harita değişirken eski eşyaların dokusu ekran kartından atılır; gerekirse kendiliğinden geri yüklenir */
export const esyaBosalt=()=>{for(const k in atex)if(k.startsWith('h_'))atex[k].dispose()};
/* Fatih'in kumaşları: 18 kadife kavuk, 19 sarık bezi, 20 sakal, 21 kemha kaftan, 22 kürk, 23 kuşak, 24 tüy, 25 kın, 26 yakut, 27 inci, 28 kabza */
const SULTAN=`
  else if(id==18){c=vec3(.27,.006,.010)*(.7+.6*n3.r);dR=.88;dH=n3.a*.0004;}
  else if(id==19){c=vec3(.74,.71,.63)*(.88+.2*n3.r);dR=.9;dH=n3.a*.0005+n3.r*.0006;}
  else if(id==20){vec4 q=texture2D(uSb,vUvs);if(q.a<.34)discard;float l=q.r*q.r*3.4;c=vec3(.050,.027,.015)*(.14+l*1.35);dR=.66;dH=q.r*.0022;}
  else if(id==21){bool gv=vUvs.x<.525&&vUvs.y>.2,kl=!gv&&vUvs.y<.645;vec2 q=gv?vec2(vUvs.x*13.5,vUvs.y*4.1):kl?vec2(vUvs.y*8.,vUvs.x*3.6):vec2(vUvs.x*14.5,vUvs.y*3.2);c=texture2D(uSk,q).rgb;float al=smoothstep(.015,.11,c.g-c.r*.36);c=c*mix(vec3(.92,.7,.7),vec3(1.32,1.16,.86),al);dM=al*.5;dR=mix(.74,.40,al);dH=al*.0007+n3.r*.0004;
   float on=step(vBn.z,-.12)*step(vBp.z,-.02),ax=abs(vBp.x),sr=0.;if(!kl)sr=on*step(ax,.0135);if(gv)sr=max(sr,step(.972,vUvs.y));if(!kl&&vBp.y>1.09)sr=max(sr,on*step(ax,.062-.02*step(1.3,vBp.y))*step(abs(fract(vBp.y/.058)-.5),.10));if(kl)sr=max(sr,step(.838,vUvs.x));if(!gv&&!kl)sr=max(sr,step(.975,vUvs.y));
   if(sr>.5){float o=.5+.5*sin((vBp.x+vBp.y)*900.)*sin((vBp.x-vBp.y+vBp.z)*900.);c=vec3(.62,.38,.10)*(.6+.55*o);dM=.75;dR=.34;dH=.0016+o*.0006;}}
  else if(id==22){vec3 kp=vBp*vec3(1.,.32,1.);vec4 a=tri(kp,vBn,44.),b=tri(kp+1.7,vBn,12.);c=mix(vec3(.026,.013,.007),vec3(.115,.060,.030),smoothstep(.25,.85,a.r*.8+b.g*.22));dR=.86;dH=a.r*.0052+b.r*.002;}
  else if(id==23){float y=vBp.y*1.+.012*sin(vBp.x*16.+vBp.z*9.),kt=sin(y*330.);c=vec3(.60,.53,.38)*(.72+.2*kt+.25*n3.r);float al=step(.80,fract(y*46.));c=mix(c,vec3(.60,.36,.09),al);dM=al*.7;dR=mix(.7,.35,al);dH=kt*.0014;}
  else if(id==24){c=vec3(.84,.82,.76)*(.7+.35*n3.r);dR=.9;dH=sin(vBp.y*1400.+abs(vBp.x)*900.)*.0005;}
  else if(id==25){c=vec3(.014,.034,.022)*(.7+.6*n3.r);dR=.42;dH=n3.r*.0006;}
  else if(id==26){c=vec3(.42,.004,.012);dR=.05;dM=.2;}
  else if(id==27){c=vec3(.82,.79,.74);dR=.16;}
  else if(id==28){c=vec3(.50,.41,.27)*(.75+.4*n3.r);dR=.38;}
`;
export function soldierMat(p,v,tk='ct'){const su=p.su&&!v;
 const m=Mt({color:0xffffff},v),pal={value:p.c.map(V)},k={value:p.k1.map(V)},cm={value:p.camo},fl={value:0};
 patch(m,{...(su?{uSk:{value:tekrar(aTex('su_kumas',1))},uSb:{value:aTex('su_sakal')}}:{}),uP:pal,uK:k,uCm:cm,uTk:{value:tk==='z'?p===PAL.V?1:p===PAL.Z?2:0:0},uTc:{value:aTex(p.yz?p.yz[1]:'asker_'+tk,1)},uTn:{value:aTex('asker_n')},uYx:{value:p.yz?p.yz[2]:1},uDs:{value:p.ds||0},uYs:{value:new T.Vector4(...(p.yz?.[4]||[0,0,0,0]))},uYt:{value:p.yz?new T.Vector3(1.02,1.02,1.02):yuzRenk(p)}},{uv:1,vh:'uniform vec4 uYs;',vtx:'if(position.y>1.5&&abs(position.x)<.12){float fy=position.y,on=smoothstep(-.02,-.09,position.z);transformed.x*=1.+uYs.x*smoothstep(1.645,1.58,fy)*smoothstep(1.5,1.545,fy)+uYs.w*smoothstep(1.62,1.68,fy);transformed.z-=uYs.y*exp(-pow((fy-1.622)/.02,2.)-pow(position.x/.017,2.))*on;transformed.y-=uYs.z*smoothstep(1.605,1.555,fy)*on*smoothstep(1.51,1.545,fy);}',head:(su?'uniform sampler2D uSk,uSb;':'')+'uniform sampler2D uTc,uTn;uniform float uYx,uDs;uniform vec3 uYt;uniform vec3 uP[12];uniform vec3 uK[3];uniform float uCm,uTk;float fAO=1.;',color:`
  fAO=vMt.y/255.;int id=int(vMt.x+.5);vec4 n1=tri(vBp,vBn,1.7),n2=tri(vBp+3.1,vBn,3.9),n3=tri(vBp,vBn,14.);vec3 c=uP[0];float fine=n3.b;
  float up=fract(vBp.y*22.);
  if(id==0){if(vUvs.x<.44||vUvs.y>.08){c=texture2D(uTc,vUvs*vec2(uYx,1.)).rgb*uYt*vec3(.60,.66,.70);}else {vec3 tn=mix(vec3(dot(uP[0],vec3(.3,.59,.11))),uP[0],.66);c=tn*vec3(.80,.82,.84)*(.78+.32*n3.r)*(.9+.2*n2.r);}dR=.52;dH=n3.b*.0002;}
  else if(id==11){c=texture2D(uTc,vUvs*vec2(uYx,1.)).rgb*.92;dR=.08;if(uTk>1.5)c=mix(c,vec3(.75,.68,.5),.6);}

  else if(id==1&&uDs>1.5){c=uP[1];float m=vBn.y>.8?0.:1.;if(uDs<2.5)c=mix(c,uK[0],step(.5,fract(vBp.y*24.)));else{float a=step(.5,fract(vBp.y*13.)),b=step(.5,fract((abs(vBn.z)>.6?vBp.x:vBp.z)*13.));c=mix(c,uK[0],(a+b)*.36);c=mix(c,uK[1],max(step(.93,fract(vBp.y*13.+.25)),step(.93,fract((abs(vBn.z)>.6?vBp.x:vBp.z)*13.+.25)))*.7);}c*=.74+.45*n3.r;dR=.93;dH=n3.a*.0007+n3.r*.0014;}
  else if(id==1||id==2||id==15){int ix=id==1?1:id==2?2:6;c=uP[ix];float cm=uDs>1.5?0.:uCm;if(uDs>.5&&uDs<1.5){vec3 kq=floor(vBp*62.)/62.;n1=tri(kq,vBn,1.7);n2=tri(kq+3.1,vBn,3.9);}float a=n1.r+(n2.g-.5)*.32;c=mix(c,uK[0],smoothstep(.50,.53,a)*cm);c=mix(c,uK[1],smoothstep(.55,.58,n1.g+(n2.r-.5)*.36)*cm);c=mix(c,uK[2],smoothstep(.61,.635,n2.r*.6+n1.b*.42)*cm);c=mix(c,uP[ix],.22);c*=.72+.5*n3.r;dR=.93;dH=n3.a*.0007+n3.r*.0016;float dst=smoothstep(.5,.0,vBp.y);c=mix(c,vec3(.36,.29,.21),dst*.4*n2.r*2.);}
  else if(id==3){c=uP[3]*(.74+.45*n3.r);float w=smoothstep(.0,.08,up)*smoothstep(.62,.54,up);float v=step(.12,fract(vBp.x*26.));float ft=smoothstep(.55,.85,abs(vBn.z));c*=mix(1.,mix(.70,1.12,w*v),ft);dH=w*v*ft*.0010+n3.a*.0005;dR=.9;}
  else if(id==4){c=uP[4]*(.55+.8*n3.r);dR=.62;dH=n3.r*.0018;if(vBp.y<.034)c*=.4;c=mix(c,vec3(.36,.29,.21),n2.g*.45);}
  else if(id==5){c=uP[5]*(.7+.6*n3.r);dR=.74;dH=n3.a*.0006+n3.r*.0009;}
  else if(id==6){c=uP[6]*(.82+.3*n3.r);float a=n1.r+(n2.g-.5)*.32;c=mix(c,uK[0],smoothstep(.50,.53,a)*uCm);c=mix(c,uK[1],smoothstep(.56,.59,n1.g+(n2.r-.5)*.36)*uCm);c=mix(c,vec3(.16),smoothstep(.70,.76,n3.r)*.6);dR=.62;dH=n3.b*.0004;}
  else if(id==7){c=uP[7];dR=.06;dM=.55;}
  else if(id==8){c=uP[8]*(.8+.4*n3.r);dR=.55;dM=.15;dH=n3.b*.0004;}
  else if(id==12){c=uP[6]*(.74+.42*n3.r);dR=.97;dH=n3.a*.0008+n3.r*.0006;}
  else if(id==14){c=vec3(.62,.42,.12)*(.8+.4*n3.r);dR=.3;dM=.85;}
  else if(id==16){float rb=sin(atan(vBp.x,vBp.z+.055)*58.);c=uP[6]*(.66+.2*rb+.4*n3.r);dR=.97;dH=rb*.0013+n3.a*.0006;}
${su?SULTAN:''}  else if(id==17){c=vec3(.022,.023,.022)*(.8+.6*n3.r);dR=.42;dH=n3.b*.0002;}
  else if(id==9){c=uP[9]*(.7+.6*n3.r);dR=.95;dH=n3.a*.0009+sin(vBp.y*900.)*.0002;}
  else {vec2 g=abs(fract(vec2(vBp.x+vBp.z,vBp.y)*34.)-.5);float ck=step(.29,max(g.x,g.y))*step(.2,n2.b);c=mix(uP[10],uP[11],ck)*(.7+.55*n3.r);dR=.96;dH=n3.a*.001;}
  if(uTk>1.5){if(id==0){c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.32)*vec3(.92,1.,.80);c=mix(c,c*vec3(.42,.36,.42),smoothstep(.5,.72,n2.r)*.65);float ag=smoothstep(.13,.02,length((vBp-vec3(0.,1.585,-.10))*vec3(1.,1.15,.7)))+smoothstep(.62,.74,n1.r)*.8;c=mix(c,vec3(.13,.008,.006),clamp(ag*(.45+n3.r),0.,.92));dR=mix(.55,.25,clamp(ag,0.,1.));}else if(id<=6){float kb=smoothstep(.60,.74,n1.g+(n2.g-.5)*.4+smoothstep(.9,1.35,vBp.y)*.08);c=mix(c*.8,vec3(.10,.014,.010),kb*.75);c=mix(c,vec3(.10,.08,.06),smoothstep(.45,.0,vBp.y)*n2.r);}}
  else if(uTk>.5&&id==1&&vBn.z<.1){float yk=vBp.y-1.10,gn=abs(vBp.x);if(yk>0.&&gn<yk*.30+.008){c=vec3(.78,.79,.80)*(.8+.25*n3.r);if(gn<.022+yk*.012)c=vec3(.30,.02,.03)*(.8+.4*n3.r);}else if(gn<.008)c*=.45;}
  ${v?'dH*=.4;':''}c*=mix(.62,1.,fAO);diffuseColor.rgb=c;`,rim:1},v?'soldv':su?'soldsu':'sold');m.uflash=fl;return m}
const tekrar=t=>{t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const yuzRenk=p=>{const k=V(p.c[0]);return new T.Vector3(Math.min(1.6,k.r/.485),Math.min(1.6,k.g/.226),Math.min(1.6,k.b/.125))};

/* silah: mat.x = malzeme (0 çelik,1 polimer,2 ahşap,3 mat metal,4 kaplanabilir gövde,5 cam,6 pirinç,7 kauçuk,8 kırmızı,9 parlayan) */
export const SKINS=[
 {id:'fabrika',n:'Fabrika',lv:1},{id:'col',n:'Çöl',lv:2,m:1,c:['#b89a6a','#8a6d44','#d8c29a']},{id:'orman',n:'Orman',lv:3,m:1,c:['#4a5a34','#2c3a22','#7a7a4c']},{id:'kar',n:'Kar',lv:4,m:1,c:['#d6dce0','#8f9aa3','#f4f6f8']},{id:'sehir',n:'Şehir',lv:6,m:2,c:['#6b7178','#33383e','#a9b0b6']},
 {id:'kizil',n:'Kızıl kaplan',lv:8,m:3,c:['#b3231a','#1a0d0c','#d8452a']},{id:'mavi',n:'Çelik mavisi',lv:10,m:4,c:['#1b3f74','#58789c','#0f2038']},{id:'altin',n:'Altın',lv:14,m:5,c:['#d9a23a','#f0cf7a','#a87420']},{id:'karbon',n:'Karbon',lv:18,m:6,c:['#1a1c1f','#34383d','#0c0d0e']},{id:'cini',n:'Çini',lv:22,m:7,c:['#e9ecec','#12509c','#1a9aa0']},
 {id:'gul',n:'Gül kurusu',ks:1,m:4,c:['#a8505f','#d9a0a6','#5e2430']},{id:'gecemavi',n:'Gece mavisi',ks:1,m:2,c:['#1a2440','#0d1222','#3a4c78']},{id:'kum',n:'Kum fırtınası',ks:1,m:3,c:['#c9a56a','#6b5030','#e6cf9e']},{id:'mor',n:'Mor sis',ks:1,m:1,c:['#5a3a86','#2a1a44','#9a78c8']},{id:'zumrut',n:'Zümrüt',ks:1,m:5,c:['#1f8a5a','#6fd8a0','#0d4a30']},{id:'lav',n:'Lav',ks:1,m:3,c:['#d8481a','#1c0f0b','#f2a03a']},{id:'mermer',n:'Mermer',ks:1,m:7,c:['#ece8e0','#8a8478','#c9a24a']},{id:'safir',n:'Safir',ks:1,m:5,c:['#2458c8','#8ab4ff','#0f2a6a']},{id:'pirinc',n:'Osmanlı pirinci',ks:1,m:7,c:['#c99a3a','#5a1218','#f0d890']}];
/* atölyede yapılan kaplama: z + desen + üç renk (her biri 3 hane) */
export const ozSkin=id=>{const m=/^z([1-7])([0-9a-f]{3})([0-9a-f]{3})([0-9a-f]{3})$/.exec(id||'');return m?{id,n:'Kendi kaplaman',m:+m[1],c:[m[2],m[3],m[4]].map(h=>'#'+[...h].map(q=>q+q).join(''))}:null};
export const skinBul=id=>SKINS.find(q=>q.id===id)||ozSkin(id);
/* metal: gölgede gökyüzü yüzünden laciverte dönmesin, güneşte bembeyaz patlamasın */
const METAL='reflectedLight.indirectSpecular*=fAO*fAO;{float iL=dot(reflectedLight.indirectSpecular,vec3(.3,.55,.15));reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,vec3(iL)*vec3(1.03,1.,.96),.78);float sL=max(reflectedLight.directSpecular.r,max(reflectedLight.directSpecular.g,reflectedLight.directSpecular.b));reflectedLight.directSpecular/=1.+sL*.9;}';
/* kabartma dokusu olmayan silahlar */const NYOK=new Set(['mp9','mk14']);
let gm={};export const gunReset=()=>{for(const k in gm)gm[k].dispose();gm={}};
export function gunMat(skin='fabrika',v,tx){
 const gk=skin+(v?'|v':'')+(tx?'|'+tx:'');if(gm[gk])return gm[gk];const s=skinBul(skin)||SKINS[0],m=Mt({color:0xffffff,side:v||!LT()?T.DoubleSide:T.FrontSide},v);
 let hz=0;const gl={value:0},yk=()=>{if(++hz>1)gl.value=1},du=tx?{uGc:{value:aTex('s_'+tx+'_c',1,yk)},uGn:{value:LT()&&!v||NYOK.has(tx)?null:aTex('s_'+tx+'_n')},uGm:{value:aTex('s_'+tx+'_m',0,yk)},uGl:gl}:{};
 patch(m,{uS:{value:(s.c||['#222','#222','#222']).map(V)},uM:{value:s.m||0},...du},{uv:tx?2:0,head:(tx?'uniform sampler2D uGc,uGn,uGm;uniform float uGl;':'')+'uniform vec3 uS[3];uniform int uM;float fAO=1.;',color:`
  fAO=vMt.y/255.;int id=int(vMt.x+.5);bool tx=id>15;if(tx)id-=16;vec4 n1=tri(vBp,vBn,5.),n3=tri(vBp,vBn,26.),n4=tri(vBp,vBn,70.);vec3 c=vec3(.02);vec3 em=vec3(0.);bool boy=false;
  float ed=clamp(length(fwidth(normalize(vNormal)))*1.1,0.,1.);
  if(id==0){c=vec3(.150,.155,.165)*(.75+.5*n3.r);dM=.92;dR=.32+.26*n3.r;dH=n4.b*.00005;}
  else if(id==1){c=vec3(.034,.035,.037)*(.8+.4*n3.r);dR=.60+.12*n4.b;dH=n4.a*.00011;}
  else if(id==2){float g=texture2D(uNz,vec2(vBp.z*1.6,vBp.y*13.+vBp.x*9.)).r,g2=texture2D(uNz,vec2(vBp.z*4.,vBp.y*46.+vBp.x*20.)).g;c=mix(vec3(.085,.036,.016),vec3(.235,.112,.048),smoothstep(.25,.75,g))*(.65+.7*g2);dR=.36+.22*g2;dH=g2*.0001;}
  else if(id==3||id==4){c=vec3(.070,.072,.077)*(.8+.45*n3.r);dM=.6;dR=.46+.12*n4.b;dH=n4.a*.00006;}
  else if(id==5){c=vec3(.01,.012,.02);dM=.9;dR=.05;}
  else if(id==6){c=vec3(.60,.335,.085)*(.86+.28*n3.r);dM=.5;dR=.30+.1*n4.b;}
  else if(id==7){c=vec3(.015);dR=.88;dH=step(.5,fract(vBp.y*140.))*.0002;}
  else if(id==8){c=vec3(.45,.02,.015);dR=.5;}
  else if(id==10){float br=texture2D(uNz,vec2(vBp.z*30.,vBp.y*2.)).b;c=vec3(.40,.395,.385)*(.72+.5*br);dM=.35;dR=.32+.2*br;}
  else if(id==11){c=vec3(.86,.85,.83)*(.85+.25*n3.r);dM=.4;dR=.2+.1*n4.b;}
  else if(id==12){c=vec3(.300,.215,.125)*(.82+.36*n3.r);dR=.62+.12*n4.b;dH=n4.a*.00010;}
  else if(id==13){c=vec3(.082,.094,.046)*(.8+.4*n3.r);dR=.64+.12*n4.b;dH=n4.a*.00010;}
  else if(id==14){float br=texture2D(uNz,vec2(vBp.z*22.,vBp.y*2.+vBp.x)).b;c=vec3(.40,.395,.385)*(.75+.45*br);dM=.95;dR=.24+.22*br;}
  else if(id==15){c=vec3(.088,.094,.104)*(.8+.4*n3.r);dM=.35;dR=.5+.14*n4.b;dH=n4.a*.00006;}
  else {c=vec3(1.,.08,.04);em=c*6.;}
  if(uM>0&&(id==4||id>11||id==1&&uM!=5&&uM!=4||id==2)){float a=n1.r+(n3.g-.5)*.12;vec3 k=uS[0];
   if(uM==1){k=mix(k,uS[1],smoothstep(.49,.505,a));k=mix(k,uS[2],smoothstep(.56,.575,n1.g));dM=.05;dR=.66;}
   else if(uM==2){vec2 q=floor(vec2(vBp.z,vBp.y)*70.);float h=texture2D(uNz,q/73.).r;k=mix(k,uS[1],step(.48,h));k=mix(k,uS[2],step(.58,h));dM=.05;dR=.6;}
   else if(uM==3){float w=sin(vBp.z*95.+n1.r*13.+vBp.y*60.);k=mix(k,uS[1],smoothstep(.05,.3,w));dM=.25;dR=.34;}
   else if(uM==4){k=mix(uS[0],uS[1],smoothstep(.35,.65,n1.g));k=mix(k,uS[2],smoothstep(.4,.7,n1.r));dM=1.;dR=.26;}
   else if(uM==5){k=mix(uS[0],uS[1],n3.r*.6);dM=1.;dR=.2+.14*n1.r;}
   else if(uM==6){vec2 q=vec2(vBp.z,vBp.y+vBp.x)*150.;float w=mod(floor(q.x)+floor(q.y),2.);k=mix(uS[0],uS[1],w*.8);dM=.3;dR=.24+.2*w;}
   else {vec2 q=vec2(vBp.z,vBp.y)*24.;vec2 g=fract(q)-.5;float r=length(g),an=atan(g.y,g.x);float pt=smoothstep(.02,.0,abs(r-.27-.09*cos(an*8.))-.03);float dt=smoothstep(.1,.08,r);k=mix(k,uS[1],pt);k=mix(k,uS[2],dt);k=mix(k,uS[1],smoothstep(.46,.48,max(abs(g.x),abs(g.y))));dM=.05;dR=.16;}
   c=k*(.82+.3*n3.r);boy=true;}
  ${tx?'if(tx&&uGl>.5){vec3 gc=texture2D(uGc,vUvs).rgb,gm=texture2D(uGm,vUvs).rgb;if(boy){c*=clamp(.55+1.6*sqrt(dot(gc,vec3(.3,.5,.2))),.5,1.5);dR=mix(dR,gm.g,.35);}else{c=id>11?c*clamp(.6+3.*dot(gc,vec3(.3,.5,.2)),.6,1.5):gc*(.84+.32*n3.r);dR=clamp(gm.g*(.88+.3*n4.b),.30,1.);dM=gm.b*.86;c=max(c+vec3(.058,.057,.055)*dM+.007,vec3(.016));}dH=0.;fAO*=gm.r;}else ':''}
  if(id<=4||id>11){c=mix(c,vec3(.36,.35,.34),ed*.35*smoothstep(.4,.7,n3.r));dR=mix(dR,.35,ed*.3);}
  c*=mix(.6,1.,fAO);diffuseColor.rgb=c;totalEmissiveRadiance+=em;`},'gun'+(tx?'t':''));
 const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','').replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec3 totalEmissiveRadiance=emissive;vec4 diffuseColor=vec4(diffuse,opacity);').replace('reflectedLight.indirectSpecular*=fAO*fAO;',METAL)};
 return gm[gk]=m}

/* ---------- gökyüzü: bir kez küp dokuya pişirilir, aydınlatma da ondan gelir ---------- */
export const SKY={
 kervan:{zen:'#3d6491',hor:'#eec39a',gnd:'#84705a',sunC:'#ffd3a3',sunI:4.7,env:.92,cl:.44,clC:'#ffe2c6',hill:'#97796c',fog:'#dfc0a0',fd:[30,220],exp:.98,el:.42},
 liman:{zen:'#2563a8',hor:'#b9d6e4',gnd:'#4e7f92',sunC:'#fff0d8',sunI:4.4,env:.95,cl:.5,clC:'#ffffff',hill:'#7b9cae',fog:'#bcd3dd',fd:[40,260],exp:.92,el:.75},
 us:{zen:'#6d87a6',hor:'#cdd6de',gnd:'#aab8c6',sunC:'#ffe6cc',sunI:2.3,env:1.0,cl:.72,clC:'#eef1f5',hill:'#a9bacb',fog:'#c9d4de',fd:[16,150],exp:.86,el:.42},
 toz:{zen:'#2f72b4',hor:'#dfd6b8',gnd:'#a98d62',sunC:'#ffe7bd',sunI:4.8,env:.85,cl:.36,clC:'#fff8ea',hill:'#b99d72',fog:'#dccfae',fd:[36,240],exp:.88,el:.8},
 carsi:{zen:'#2b6cb2',hor:'#d5dcd2',gnd:'#8f8268',sunC:'#ffe8c6',sunI:4.4,env:.9,cl:.46,clC:'#ffffff',hill:'#8f9d8c',fog:'#d3d2c2',fd:[34,230],exp:.92,el:.7}};
SKY.poligon=SKY.liman;
let envRT=null,skyRT=null;
/* saat ve hava: haritanın gökyüzü renklerini değiştirir */
const mix3=(a,b,k)=>'#'+V(a).lerp(V(b),k).getHexString();
export function skyOf(id,tod,wx){let s={...SKY[id]};if(tod==='gece'&&!s.st)s={...s,zen:'#0c1322',hor:'#26324a',gnd:'#1c2230',sunC:'#a6bfec',sunI:1.55,env:1.7,clC:'#5a6a86',hill:'#141d2e',fog:'#1a2438',exp:1.4,el:.7,st:1,fd:[14,Math.min(170,s.fd[1])]};else if(tod==='aksam')s={...s,zen:'#3a4a7a',hor:'#f0955a',sunC:'#ffa560',sunI:Math.min(4.4,s.sunI),env:s.env*.8,clC:'#ffbf95',hill:mix3(s.hill,'#7a4a50',.5),fog:'#d99c78',el:.24,exp:s.exp*1.05};else if(tod==='sabah')s={...s,zen:'#5a86b8',hor:'#f3d3b0',sunC:'#ffdcb0',sunI:Math.min(3.6,s.sunI),el:.3,fog:'#e2cdb8'};
 const n=s.st;if(wx==='yagmur')s={...s,zen:mix3(s.zen,n?'#101620':'#6a7580',.75),hor:mix3(s.hor,n?'#1a222c':'#98a2a8',.8),sunI:s.sunI*(n?.6:.28),env:s.env*(n?1.05:1.15),cl:.98,clC:n?'#3a4250':'#9aa2a8',fog:mix3(s.fog,n?'#1a222c':'#98a2a8',.8),fd:[8,Math.min(s.fd[1],115)]};else if(wx==='sis')s={...s,hor:mix3(s.hor,n?'#28303c':'#c6cbcc',.85),zen:mix3(s.zen,n?'#1a222e':'#b4bcc0',.7),sunI:s.sunI*.3,fog:n?'#28303c':'#c6cbcc',fd:[2,48],cl:.95,clC:n?'#3a4250':'#d0d4d5'};else if(wx==='kar')s={...s,hor:mix3(s.hor,n?'#2c3646':'#d6dce2',.8),zen:mix3(s.zen,n?'#182030':'#9fabb8',.7),sunI:s.sunI*.42,cl:.95,clC:n?'#465064':'#e4e8ec',fog:n?'#2c3646':'#d6dce2',fd:[8,95]};return s}
/* iki gökyüzü arasında yumuşak geçiş; oyun içinde hava ve saat böyle değişir */
let gkK='',PM=null;export const gokK=()=>gkK;
export function gokGec(id,sp,E,a,b,u){const n=Math.round(u*24),k=u>=1?`${b[1]}|${b[2]}|1`:`${a[1]}|${a[2]}>${b[1]}|${b[2]}|${n}`;if(k===gkK)return false;const A=skyOf(id,a[1],a[2]),B=skyOf(id,b[1],b[2]);let s=B;u=n/24;if(u<1){s={...B};for(const q in A){const x=A[q],y=B[q]??0;s[q]=q==='st'?(u<.5?x:y):typeof x==='number'?x+(y-x)*u:Array.isArray(x)?x.map((v,i)=>v+(y[i]-v)*u):typeof x==='string'&&x[0]==='#'?mix3(x,y,u):y}if(B.st&&u<.5)s.st=0;if(!A.st&&!B.st)delete s.st}
 const w=q=>(a[2]===q?1-u:0)+(b[2]===q?u:0);setSky(id,sp,E,b[1],b[2],s,w('yagmur'),w('kar'));gkK=k;return true}
const poz=()=>{if(G.sky)G.ren.toneMappingExposure=G.sky.exp*(G.gx.ton?1.3:1.42)};
export function setSky(id,sunPos,E=102,tod,wx,S0,yg=wx==='yagmur'?1:0,kg=wx==='kar'?1:0){
 gkK=`${tod||''}|${wx||''}|1`;const s=G.sky=S0||skyOf(id,tod,wx);ENVU.value.set(yg,id==='ada2'?Math.max(.55,kg):kg,s.st?1:s.el<.3?.55:0,0);BNU.value.set(s.gnd).lerp(V(s.st?'#6f86b8':'#8a8078'),s.st?.7:.35).multiplyScalar(s.st?.42:s.el<.36?.3:.2);const d=G.sunDir.set(sunPos[2]-51,0,sunPos[4]-51).normalize();d.y=s.el;d.normalize();
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:false,uniforms:{Z:{value:V(s.zen)},H:{value:V(s.hor)},Gd:{value:V(s.gnd)},Sc:{value:V(s.sunC)},Cc:{value:V(s.clC)},Hi:{value:V(s.hill)},D:{value:d},Cl:{value:s.cl},St:{value:s.st?1:0}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 Z,H,Gd,Sc,Cc,Hi,D;uniform float Cl,St;
  float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
  float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<7;i++){a+=w*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;w*=.5;}return a;}
  void main(){vec3 d=normalize(v);float y=d.y,mu=max(dot(d,D),0.);vec3 c=mix(H,Z,1.-exp(-max(y,0.)*3.4));
   c+=Sc*(pow(mu,6.)*.16+pow(mu,60.)*.35)*exp(-max(y,0.)*1.4);
   if(St>.5&&y>.02){vec2 q=d.xz/(y+.35)*150.,i=floor(q);float r=h2(i);c+=step(.987,r)*smoothstep(.45,.05,length(fract(q)-.5))*vec3(1.1,1.2,1.5)*(.4+h2(i+7.)*.9);}
   if(y>.0){vec2 p=d.xz/(y+.12)*1.15;float b=fb(p+4.),e=fb(p*1.02+D.xz*.16+4.);float k=smoothstep(1.-Cl,1.-Cl+.26,b+.12);float li=clamp((b-e)*3.2+.62,0.,1.);vec3 cc=mix(mix(Z,H,.6)*.62,Cc*1.25,li)+Sc*pow(mu,12.)*.7*(1.-k*.6);c=mix(c,cc,k*smoothstep(.0,.22,y)*.92);}
   c+=Sc*smoothstep(.99965,.9999,dot(d,D))*60.;
   float az=atan(d.x,d.z);float r1=.045+.07*fb(vec2(cos(az),sin(az))*2.6+9.),r2=.018+.05*fb(vec2(cos(az),sin(az))*5.+2.);
   c=mix(c,mix(Hi,H,.45),smoothstep(r1+.0025,r1,y));c=mix(c,mix(Hi,H,.12)*(.8+.3*fb(vec2(az*30.,y*90.))),smoothstep(r2+.002,r2,y));
   c=mix(c,Gd*.8,smoothstep(.0,-.12,y));gl_FragColor=vec4(c,1.);}`});
 const sc=new T.Scene();sc.add(new T.Mesh(new T.SphereGeometry(10,32,16),mat));
 skyRT?.dispose();envRT?.dispose();skyRT=new T.WebGLCubeRenderTarget(quality().sky,{type:T.HalfFloatType,generateMipmaps:false,minFilter:T.LinearFilter});
 const tm=G.ren.toneMapping;G.ren.toneMapping=T.NoToneMapping;new T.CubeCamera(.1,50,skyRT).update(G.ren,sc);
 if(PM?.r!==G.ren){PM=new T.PMREMGenerator(G.ren);PM.r=G.ren}envRT=PM.fromCubemap(skyRT.texture);G.ren.toneMapping=tm;mat.dispose();
 for(const S of[G.scene,G.vscene]){S.environment=envRT.texture;S.environmentIntensity=s.env}
 if(LT())G.scene.environment=null;G.hemi.color.set(s.zen).lerp(V(s.hor),.55);G.hemi.groundColor.set(s.gnd).multiplyScalar(.55);G.hemi.intensity=Math.max(2.6,s.env*4.8);
 G.scene.background=skyRT.texture;G.scene.fog=new T.Fog(V(s.fog),s.fd[0],s.fd[1]);
 G.sun.color.set(s.sunC);G.sun.intensity=s.sunI;G.vsun.color.set(s.sunC);G.vI=s.sunI;poz();
 G.sun.target.position.set(E/2,0,E/2);G.sun.position.set(E/2,0,E/2).addScaledVector(d,120);G.sun.target.updateMatrixWorld();
 const h=Math.max(45,Math.min(78,E*.765)),sh=G.sun.shadow;Object.assign(sh.camera,{left:-h,right:h,top:h,bottom:-h,near:10,far:240});sh.camera.updateProjectionMatrix();yaric();sh.needsUpdate=true}
/* büyük haritada güneşin gölge karesi oyuncuyu izler */
let fx=1e9,fz=1e9;export function followSun(x,z){x=Math.round(x/6)*6;z=Math.round(z/6)*6;if(x===fx&&z===fz&&G.sun.target.position.x===x)return;fx=x;fz=z;G.sun.target.position.set(x,0,z);G.sun.position.set(x,0,z).addScaledVector(G.sunDir,130);G.sun.target.updateMatrixWorld()}

/* ---------- parçacıklar ve izler ---------- */
function puffTex(){/* R: kabarık yüzeyin ışığı, G: yoğunluk; dördüncü kare parıltı */
 const Z=256,D=new Uint8Array(Z*Z*16),H=(x,y,k)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(k,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},N=(x,y,k)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v);return(H(i,j,k)*(1-s)+H(i+1,j,k)*s)*(1-t)+(H(i,j+1,k)*(1-s)+H(i+1,j+1,k)*s)*t},F=(x,y,k)=>{let a=0,w=.5;for(let o=0;o<5;o++){a+=w*(1-Math.abs(N(x,y,k+o)*2-1));x*=2.03;y*=2.03;w*=.5}return a};
 for(let k=0;k<4;k++){const d=new Float32Array(Z*Z);for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const u=x/Z*2-1,v=y/Z*2-1,r=Math.hypot(u,v);if(k<3){const w=F(x/46+k*9,y/46,k*7+1),e=Math.max(0,1-r*(1.02+.5*(1-w)));d[y*Z+x]=Math.min(1,e*(.45+1.35*w))}else d[y*Z+x]=Math.max(0,1-r)**1.7}
  for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const i=y*Z+x,q=(Z*2-1-(k>>1)*Z-y)*Z*2+(k%2)*Z+x,l=d[Math.max(0,y-5)*Z+x],s=k<3?Math.max(0,Math.min(1,.55+(d[i]-l)*2.6)):1;D[q*4]=s*255;D[q*4+1]=d[i]*255;D[q*4+2]=255;D[q*4+3]=(k<3?Math.min(1,d[i]*2.1):d[i])*255}}
 const t=new T.DataTexture(D,Z*2,Z*2);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
export class Parts{
 constructor(n,add){this.n=n;this.L=[];const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
  this.a=new T.InstancedBufferAttribute(new Float32Array(n*4),4);this.b=new T.InstancedBufferAttribute(new Float32Array(n*4),4);this.c=new T.InstancedBufferAttribute(new Float32Array(n*4),4);for(const k of['a','b','c']){this[k].setUsage(T.DynamicDrawUsage);g.setAttribute('i'+k,this[k])}
  this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{t:{value:G.puff},fc:{value:new T.Color()},fr:{value:new T.Vector2(40,200)},li:{value:1}},
   vertexShader:'attribute vec4 ia,ib,ic;varying vec2 u;varying vec4 k;varying float fz;varying vec3 e;void main(){vec4 p=viewMatrix*vec4(ia.xyz,1.);float s=sin(ib.x),c=cos(ib.x);vec2 q=vec2(position.x*ib.y,position.y);q=mat2(c,s,-s,c)*q*ia.w;p.xy+=q;gl_Position=projectionMatrix*p;fz=-p.z;u=(position.xy*.5+.5)*.5+vec2(mod(ib.z,2.),1.-floor(ib.z/2.))*.5;k=ic;e=vec3(ib.w,step(2.5,ib.z),s*position.x*ib.y+c*position.y);}',
   fragmentShader:'uniform sampler2D t;uniform vec3 fc;uniform vec2 fr;uniform float li;varying vec2 u;varying vec4 k;varying float fz;varying vec3 e;void main(){vec4 a=texture2D(t,u);if(e.y<.5){float er=e.x*.72;a.a*=smoothstep(er,er+.34,a.g+.12);'+(add?'float q=clamp(a.g*1.25-e.x*.85,0.,1.);a.rgb=mix(vec3(.55,.16,.05),vec3(1.15,.95,.75),q*q)*(.12+.8*q*q);':'a.rgb=vec3((.6+.5*a.r)*(.86+.3*e.z));')+'}else a.rgb=vec3(1.);gl_FragColor=vec4(k.rgb*a.rgb*li,a.a*k.a);'+(add?'':'gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,smoothstep(fr.x,fr.y,fz));')+'if(gl_FragColor.a<.004)discard;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));this.m.frustumCulled=false;this.m.renderOrder=add?6:5}
 add(o){if(this.L.length>=this.n)this.L.shift();this.L.push(o);o.l=o.t}
 step(dt,cam){const L=this.L;for(let i=L.length-1;i>=0;i--){const p=L[i];p.t-=dt;if(p.t<=0){L.splice(i,1);continue}p.vy-=(p.g||0)*dt;const d=Math.exp(-(p.d||0)*dt);p.vx*=d;p.vy*=d;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.fl!==undefined&&p.y<p.fl){p.y=p.fl;p.vy*=-.35;p.vx*=.5;p.vz*=.5}}
  if(!this.add_){const c=cam.position;for(const p of L)p.q=(p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2;L.sort((a,b)=>b.q-a.q)}
  L.forEach((p,i)=>{const q=1-p.t/p.l,s=p.s0+(p.s1-p.s0)*(1-(1-q)**2),al=p.a*Math.min(1,q/(p.in||.02))*(p.hold?Math.min(1,p.t/p.hold):1-q);this.a.setXYZW(i,p.x,p.y,p.z,s);this.b.setXYZW(i,(p.r||0)+(p.w||0)*q,p.st||1,p.f||0,q);this.c.setXYZW(i,p.c[0],p.c[1],p.c[2],al)});
  this.a.needsUpdate=this.b.needsUpdate=this.c.needsUpdate=true;this.g.instanceCount=L.length}}
function decalTex(){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 // sol: kurşun izi, sağ: kan
 for(let i=0;i<34;i++){const a=r()*6.28,l=40+r()*62;g.strokeStyle=`rgba(${190+r()*40},${180+r()*40},${165+r()*40},${.12+r()*.3})`;g.lineWidth=2+r()*9;g.beginPath();g.moveTo(128+Math.cos(a)*20,128+Math.sin(a)*20);g.lineTo(128+Math.cos(a+r()*.3)*l,128+Math.sin(a+r()*.3)*l);g.stroke()}
 let q=g.createRadialGradient(128,128,8,128,128,64);q.addColorStop(0,'rgba(8,6,5,1)');q.addColorStop(.42,'rgba(20,16,13,.96)');q.addColorStop(.6,'rgba(70,60,52,.7)');q.addColorStop(1,'rgba(90,80,70,0)');g.fillStyle=q;g.beginPath();g.arc(128,128,64,0,7);g.fill();
 for(let i=0;i<90;i++){const a=r()*6.28,d=r()**1.6*108,R=(1-d/125)*17*r()+1.5;g.fillStyle=`rgba(${70+r()*30|0},${4+r()*6|0},${4+r()*5|0},.85)`;g.beginPath();g.ellipse(384+Math.cos(a)*d,128+Math.sin(a)*d,R*(1+r()),R,a,0,7);g.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
class Decals{constructor(n){this.n=n;this.i=0;const g=new T.PlaneGeometry(1,1);this.uv=new T.InstancedBufferAttribute(new Float32Array(n),1);g.setAttribute('iu',this.uv);const m=new T.MeshStandardMaterial({map:decalTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,roughness:.8});
  m.onBeforeCompile=s=>{s.vertexShader='attribute float iu;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2(uv.x*.5+iu*.5,uv.y);')};this.m=new T.InstancedMesh(g,m,n);this.m.frustumCulled=false;this.m.receiveShadow=true;this.o=new T.Object3D();this.clear()}
 clear(){const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<this.n;i++)this.m.setMatrixAt(i,z);this.m.instanceMatrix.needsUpdate=true}
 add(x,y,z,nx,ny,nz,s,k){const o=this.o;o.position.set(x+nx*.006,y+ny*.006,z+nz*.006);o.up.set(0,Math.abs(ny)>.9?0:1,Math.abs(ny)>.9?1:0);o.lookAt(x+nx,y+ny,z+nz);o.rotateZ(Math.random()*6.28);o.scale.setScalar(s);o.updateMatrix();this.m.setMatrixAt(this.i,o.matrix);this.uv.setX(this.i,k);this.uv.needsUpdate=this.m.instanceMatrix.needsUpdate=true;this.i=(this.i+1)%this.n}}

/* ---------- kurulum ve kare ---------- */
class ViewPass extends Pass{constructor(){super();this.needsSwap=false}render(r,w,rd){if(!G.vscene.visible)return;/* silah sahneyle aynı çok örnekli belleğe, en öne sıkıştırılmış derinlikle çizilir: ikinci bir bellek gerekmez */r.setRenderTarget(rd);const a=r.autoClear,gl=r.getContext();r.autoClear=false;gl.depthRange(0,.01);r.render(G.vscene,G.vcam);gl.depthRange(0,1);r.autoClear=a}}
/* gölge kamerasının enine göre yumuşama katsayısı (güneşin görünen çapı) */
const yaric=()=>{const s=G.sun.shadow;s.radius=G.gx.golge>2?8+230*.030/(s.camera.right*2):G.q>1?1.6:1};
const GB=[2048,2048,3072,4096];
export function initGfx(canvas,q,gx){
 G.q=q;G.gx=coz(q,gx);const ren=G.ren=new T.WebGLRenderer({canvas,antialias:q<2&&q>0,powerPreference:'high-performance',stencil:false});ren.shadowMap.enabled=true;ren.toneMapping=T.AgXToneMapping;ren.autoClear=false;ren.info.autoReset=false;
 G.noise=noiseTex();G.puff=puffTex();G.cam.rotation.order='YXZ';G.scene.add(G.cam);
 G.sun=new T.DirectionalLight(0xffffff,4);G.sun.castShadow=true;G.sun.shadow.mapSize.setScalar(GB[G.gx.golge]);G.sun.shadow.bias=-.00025;G.sun.shadow.normalBias=.045;G.scene.add(G.sun,G.sun.target);
 G.vsun=new T.DirectionalLight(0xffffff,3);G.vscene.add(G.vsun,G.vsun.target);G.vfl=new T.PointLight(0xffb060,0,3,1.6);G.vscene.add(G.vfl);
 G.hemi=new T.HemisphereLight(0xffffff,0x888888,0);G.scene.add(G.hemi);G.flash=[0,1,2].map(()=>{const l=new T.PointLight(0xffa850,0,14,1.8);G.scene.add(l);return l});G.fi=0;
 G.smoke=new Parts(q>1?900:420,false);G.fire=new Parts(q>1?500:240,true);G.scene.add(G.smoke.m,G.fire.m);G.decals=new Decals(q>1?260:120);G.scene.add(G.decals.m);
 setupQ();addEventListener('resize',size)}
function setupQ(){const ren=G.ren,lt=LT(),x=G.gx;ren.shadowMap.type=x.golge>1?T.PCFSoftShadowMap:x.golge<1?T.BasicShadowMap:T.PCFShadowMap;ren.toneMapping=x.ton?T.ACESFilmicToneMapping:T.AgXToneMapping;poz();yaric();GXU.value.set(x.sss,x.rim,x.ayr?1:0,x.ayr>1?1:0);SUU.value.y=x.su&&SUU.value.z?1:0;
 G.hemi.visible=lt;G.flash.forEach((l,i)=>{l.visible=!lt||!i});G.fi=0;if(G.comp){for(const p of G.comp.passes)p.dispose?.();G.comp.renderTarget1.depthTexture?.dispose();G.comp.renderTarget2.depthTexture?.dispose();G.comp.dispose()}G.comp=G.ao=G.isin=G.bloom=G.buy=null;
 if(x.comp){const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false});const p=G.comp=new EffectComposer(ren,rt);/* çok örnekli bellek yalnız sahnenin çizildiği yerde; efekt geçişleri tek örnekli belleğe yazar */const ms=p.renderTarget2;ms.samples=x.aa>1?4:0;ms.depthBuffer=true;ms.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);p.addPass(new RenderPass(G.scene,G.cam));p.addPass(new ViewPass());
  if(x.gbuf){const a=G.ao=new GTAOPass(G.scene,G.cam,4,4);a.output=GTAOPass.OUTPUT.Off;a.needsSwap=false;a.updateGtaoMaterial({radius:x.ao>2?.5:.38,distanceExponent:1.6,thickness:1,scale:1.15,samples:[8,8,12,16][x.ao]});a.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:[8,8,12,16][x.ao]});/* yarı çözünürlükte hesaplanır, birleştirirken büyütülür */{const f=a.setSize;a.setSize=function(w,h){f.call(this,Math.ceil(w*.5),Math.ceil(h*.5))}}a.overrideVisibility=function(){/* saydamlar ve büyük haritada uzaktakiler yüzey yönü çizimine girmez */const c=this._visibilityCache,k=G.cam.position,uz=G.big?95:1e9,sak=o=>{c.set(o,true);o.visible=false},gez=o=>{if(!o.visible||o.isBone)return;const m=o.material;if(m){if(o.isPoints||o.isLine||o.isSprite||m.transparent||m.alphaTest>0)return sak(o);if(G.big&&!o.isSkinnedMesh){const b=o.boundingSphere||o.geometry.boundingSphere;if(b&&uzC.copy(b.center).applyMatrix4(o.matrixWorld).distanceTo(k)-b.radius*o.matrixWorld.getMaxScaleOnAxis()>uz)return sak(o)}}for(const q of o.children)gez(q)};gez(this.scene);this.scene.matrixWorldAutoUpdate=false};a.restoreVisibility=function(){for(const[o,v]of this._visibilityCache)o.visible=v;this._visibilityCache.clear();this.scene.matrixWorldAutoUpdate=true};
   /* yalnız yansıma ya da seken ışık açıksa yüzey yönü çizilir, gölge hesabı atlanır */if(!x.ao)a.renderPass=()=>{};p.addPass(a)}
  if(x.gbuf||x.temas||x.sis){G.isin=new IsinPass(G.cam,G.ao,x,G.noise);p.addPass(G.isin)}
  if(x.parla){G.bloom=new UnrealBloomPass(new T.Vector2(4,4),x.parla>1?.34:.18,x.parla>1?.68:.4,1.05);/* tek bir geçersiz piksel parlamayla bütün ekrana yayılmasın */const h=G.bloom.materialHighPassFilter;h.fragmentShader=h.fragmentShader.replace(/(vec4 texel = [^;]+;)/,'$1 if(!(texel.r>=0.&&texel.g>=0.&&texel.b>=0.))texel=vec4(0.);texel=min(texel,vec4(60000.));');h.needsUpdate=true;p.addPass(G.bloom)}/* güneş hüzmesi, keskinlik ve köşe karartma son geçişin içinde: ayrı geçiş açılmaz */
  const o=G.rays=new OutputPass(),m=o.material,K='gl_FragColor = texture2D( tDiffuse, vUv );';if(!m.fragmentShader.includes(K))throw new Error('Son geçiş değişmiş');Object.assign(o.uniforms,{sp:{value:new T.Vector3()},sc:{value:new T.Color()},px:{value:new T.Vector2(1,1)},as:{value:1},tn:{value:x.ton},gS:{value:1},gK:{value:1},gL:{value:new T.Vector3(1,1,1)},gH:{value:new T.Vector3(1,1,1)}});
  m.fragmentShader=m.fragmentShader.replace('void main() {',`uniform vec3 sp,sc;uniform vec2 px;uniform float as,tn,gS,gK;uniform vec3 gL,gH;
   vec3 sm(vec2 p){vec3 c=texture2D(tDiffuse,p).rgb;return (c.r>=0.&&c.g>=0.&&c.b>=0.)?min(c,vec3(60.)):vec3(0.);}
   void main() {`).replace(K,`vec2 u=vUv;vec3 c=sm(u);float l=dot(c,vec3(.33));vec3 b=(sm(u+vec2(px.x,0.))+sm(u-vec2(px.x,0.))+sm(u+vec2(0.,px.y))+sm(u-vec2(0.,px.y)))*.25;c=max(c+clamp(c-b,-.12*(l+.05),.12*(l+.05))*.7,0.);
    if(sp.z>0.){vec2 d=(sp.xy-u)/16.;float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),a=0.,w=1.;vec2 p=u+d*j;for(int i=0;i<16;i++){float q=dot(sm(clamp(p,0.,1.)),vec3(.33));a+=smoothstep(1.1,3.2,q)*w;w*=.93;p+=d;}
     vec2 e=(sp.xy-u)*vec2(as,1.);c+=sc*a*sp.z*.0105*exp(-dot(e,e)*1.5);}
    vec2 v=(u-.5)*vec2(mix(1.,as,.35),1.);c*=1.-.28*smoothstep(.16,.62,dot(v,v)*1.25);{float L=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(L),c,mix(1.2,1.08,tn)),0.);c=.2*pow(c/.2,vec3(mix(1.16,.95,tn)));c*=mix(vec3(.95,1.,1.07),vec3(1.03,1.,.965),smoothstep(.02,.6,L));/* haritanın tonu */L=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(L),c,gS),0.);c=.18*pow(c/.18,vec3(gK));c*=mix(gL,gH,smoothstep(.03,.75,L));}gl_FragColor=vec4(c,1.);`);p.addPass(o);if(x.aa===1||x.aa===3){const f=new FxaaPass(),y=o.render;o.needsSwap=false;o.render=function(r,w,rd,d,k){y.call(this,r,f.rt,rd,d,k)};p.addPass(f)}
  if(G.tsr){const L=p.passes[p.passes.length-1],b=G.buy=new BuyutPass(),y=L.render;L.needsSwap=false;L.render=function(r,w,rd,d,k){y.call(this,r,b.rt,rd,d,k)};p.addPass(b)}}
 size();G.tonHafif?.()}
const golgeYeni=()=>{const h=G.sun.shadow;h.mapSize.setScalar(GB[G.gx.golge]);h.map?.dispose();h.map=null;G.ren.shadowMap.needsUpdate=true};
export function setQuality(q,gx){const e=G.gx;G.gx=coz(q,gx);if(q===G.q){/* tek tek efektler: harita yeniden kurulmaz */if(e.golge!==G.gx.golge)golgeYeni();setupQ();if(e.golge!==G.gx.golge)for(const S of[G.scene,G.vscene])S.traverse(o=>{for(const m of[o.material].flat())if(m)m.needsUpdate=true});size();return false}
 const tx=Q[q].tex!==quality().tex;G.q=q;golgeYeni();setupQ();return tx}
G.scale=1;
export function size(){const w=innerWidth||1,h=innerHeight||1,pr=Math.min(devicePixelRatio||1,quality().pr*(G.q<2?1.25:1))*G.scale*OLC[G.gx.olc];G.ren.setPixelRatio(pr);G.ren.setSize(w,h,false);if(G.comp)for(const p of G.comp.passes)if(p instanceof FxaaPass)G.fx=p;/* fotoğraf çekerken tam çözünürlük */G.kc=G.buy&&G.scale<=1?.77:1;if(G.comp){G.comp._pixelRatio=1;G.comp.setSize(Math.round(w*pr*G.kc),Math.round(h*pr*G.kc))}G.cam.aspect=G.vcam.aspect=w/h;G.cam.updateProjectionMatrix();G.vcam.updateProjectionMatrix()}
const sunP=new T.Vector3(),sunF=new T.Vector3();let shN=0;export const shadowOnce=()=>{G.ren.shadowMap.needsUpdate=true};
/* birleştirme geçişine güneş, sis ve en yakın lambalar */
const uzC=new T.Vector3(),iA=new T.Color(),iL=[];let lN=0;
function isik(){const u=G.isin.u,s=G.sky,h=G.sun.shadow,wx=ENVU.value;if(!s)return;u.tS.value=h.map?.texture||null;u.Sm.value=h.matrix;u.Lw.value.copy(G.sunDir);u.Lv.value.copy(G.sunDir).transformDirection(G.cam.matrixWorldInverse);u.Lc.value.copy(G.sun.color).multiplyScalar(Math.min(4,G.sun.intensity)*(s.st?1.3:1));u.gsK.value=s.st?.35:.3+.075*Math.min(4.5,G.sun.intensity);u.aoK.value=.68;u.lG.value=s.st?17:G.ic?8:0;
 u.Am.value.copy(G.scene.fog?.color||iA.set(0x888888)).multiplyScalar(s.st?.24:.34);/* yoğunluk: açık havada ince toz, sabah ve akşam daha çok, sis ve yağmurda belirgin */const uz=G.scene.fog?.far||200,sisli=uz<60,k=sisli?.028:wx.x>.4?.012:wx.y>.4?.008:s.st?.0075:s.el<.36?.0085:.0045;u.yo.value.set(k*(G.ic?1.5:1),G.big?Math.min(6,Math.max(0,G.cam.position.y-8)):0,G.big?.05:.10,sisli?48:80);u.za.value=G.time;
 if(lN++%12===0){iL.length=0;const c=G.cam.position;if(G.lamps&&(s.st||G.ic))for(const l of G.lamps){const d=(l[0]-c.x)**2+(l[1]-c.y)**2+(l[2]-c.z)**2;if(d<4900)iL.push([d,l])}iL.sort((a,b)=>a[0]-b[0]);for(let i=0;i<LAMBA;i++){const q=iL[i];if(q)u.lm.value[i].set(q[1][0],q[1][1],q[1][2],(s.st?.075:.04)*(1-q[0]/4900));else u.lm.value[i].w=0}}}
export function render(dt,showView){
 G.time+=dt;ENVU.value.w=G.time%600;G.kare?.(dt);const s=G.scene.fog;if(s)for(const p of[G.smoke]){p.m.material.uniforms.fc.value.copy(s.color);p.m.material.uniforms.fr.value.set(s.near,s.far)}
 G.smoke.step(dt,G.cam);G.fire.step(dt,G.cam);for(const l of G.flash)l.intensity*=Math.exp(-dt*22);
 /* gölge haritası karede bir kez çizilir: otomatikte ortam gölgesi geçişi onu ikinci kez çizdiriyordu */{const m=G.ren.shadowMap;m.autoUpdate=false;/* zorlanınca önce gölge seyrekleşir, sonra ortam gölgesi kapanır */shN++;/* tasarrufta yakında kimse yokken gölge üç karede bir yenilenir */if(G.tsr&&G.yakin===false?shN%3===0:G.q>1&&G.scale>.9||G.q>0&&shN%2===0)m.needsUpdate=true;if(G.ao)G.ao.enabled=G.scale>.75;if(G.isin){G.isin.enabled=G.scale>.75;isik()}}G.suYan?.();G.zemYan?.();G.tonla?.(dt);G.vscene.visible=showView;G.ren.info.reset();
 // el modelinin ışığı kamerayla birlikte döner
 G.vsun.position.copy(G.sunDir).applyQuaternion(G.cam.quaternion.clone().invert()).multiplyScalar(3);G.vsun.intensity+=((G.vlit??1)*G.vI-G.vsun.intensity)*Math.min(1,dt*8);
 G.vscene.environmentRotation.setFromQuaternion(G.cam.quaternion.clone().invert());
 if(G.comp){const u=G.rays.uniforms,p=sunP.copy(G.sunDir).multiplyScalar(300).add(G.cam.position).project(G.cam),f=sunF.set(0,0,-1).applyQuaternion(G.cam.quaternion).dot(G.sunDir);u.sp.value.set(p.x*.5+.5,p.y*.5+.5,f>0&&!G.sky.st?Math.min(1,f*1.6)*Math.max(0,1-Math.max(0,Math.hypot(p.x,p.y)-1)*.8):0);u.sc.value.copy(G.sun.color).multiplyScalar(G.sun.intensity);const k=G.comp.renderTarget1;u.px.value.set(1/k.width,1/k.height);u.as.value=G.cam.aspect;/* her kare aynı bellekten başlar: sahne hep çok örneklide */G.comp.readBuffer=G.comp.renderTarget2;G.comp.writeBuffer=G.comp.renderTarget1;G.comp.render(dt)}else{G.ren.setRenderTarget(null);G.ren.clear();G.ren.render(G.scene,G.cam);G.ren.clearDepth();if(showView)G.ren.render(G.vscene,G.vcam)}}
G.yag=()=>ENVU.value.x;
export function flashAt(x,y,z,i=30,d=14){const l=G.flash[G.fi=G.q<1?0:(G.fi+1)%3];l.position.set(x,y,z);l.intensity=i;l.distance=d}
export {T};
