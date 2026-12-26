// Çöken zemin: üst üste altıgen karolardan katlar. Yalnızca durum ve geometri; world.js ışın ve zemin için, kipyeni.js kurallar ve çizim için kullanır.
export const KR=1.12,KH=.34,KS=.6,HL=9;const W3=Math.sqrt(3)*KR;
/* C: karo merkezleri [x, z, komşular], Y: kat yükseklikleri, T: karonun çatladığı an (0: sağlam) */
export let KAT=null;let now=0;const EN=2*HL+1;let IX=null;
export function katKur(y,m){if(!y){KAT=null;return}const C=[];IX=new Int16Array(EN*EN).fill(-1);for(let r=-HL;r<=HL;r++)for(let q=-HL;q<=HL;q++)if(Math.abs(q+r)<=HL){IX[(r+HL)*EN+q+HL]=C.length;C.push([m+W3*(q+r/2),m+1.5*KR*r,q,r])}for(const c of C)c[4]=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]].map(([a,b])=>ix(c[2]+a,c[3]+b)).filter(i=>i>=0);KAT={C,Y:y,m,n:C.length,T:new Float64Array(C.length*y.length)}}
const ix=(q,r)=>Math.abs(q)>HL||Math.abs(r)>HL?-1:IX[(r+HL)*EN+q+HL];
export const katAn=t=>{now=t},katSil=()=>KAT?.T.fill(0);
/* noktanın altındaki karo, kat içindeki sıra */
export function katIx(x,z){const a=(x-KAT.m)/W3,b=(z-KAT.m)/(1.5*KR),q=a-b/2,s=-q-b;let Q=Math.round(q),R=Math.round(b),Z=Math.round(s);const dq=Math.abs(Q-q),dr=Math.abs(R-b),ds=Math.abs(Z-s);if(dq>dr&&dq>ds)Q=-R-Z;else if(dr>ds)R=-Q-Z;return ix(Q,R)}
export const katVar=(k,i)=>{const t=KAT.T[k*KAT.n+i];return!t||now<t+KS};
export const katDolu=(k,x,z)=>{const i=katIx(x,z);return i>=0&&katVar(k,i)};
const KO=[[0,0],[.2,0],[-.2,0],[0,.2],[0,-.2]];
export function katZemin(x,z,y,yok){for(let k=0;k<KAT.Y.length;k++){const h=KAT.Y[k];if(h>y+.36)continue;for(const[a,b]of KO)if(katDolu(k,x+a,z+b))return h}return yok}
/* hangi katta duruyor */
export const katNo=y=>KAT.Y.findIndex(h=>Math.abs(h-y)<.3);
export function katIsin(ox,oy,oz,dx,dy,dz,max){if(Math.abs(dy)<1e-6)return null;let b=null;for(const h of KAT.Y){const t=((dy<0?h:h-KH)-oy)/dy;if(t<=1e-4||t>=(b?b.t:max))continue;const x=ox+dx*t,z=oz+dz*t;if(katDolu(KAT.Y.indexOf(h),x,z))b={t,nx:0,ny:dy<0?1:-1,nz:0,cx:0,cz:0,kat:1}}return b}
