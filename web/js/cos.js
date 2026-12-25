// Danslar, kıyafetler ve amblemler. Yalnızca görünüm; oyunun dengesine etkisi yoktur.
const s=Math.sin,c=Math.cos,ab=Math.abs,mx=Math.max;
/* k: hazır animasyon klibi. Diğerleri zamana göre: kalça x,y; dönüş; sağ ve sol el; sağ ve sol ayak [yana, yukarı, ileri(eksi)] */
export const DANS={
 selam:{n:'Selam',fr:1,f:t=>({k:'sel',t,x:0,y:0,ry:0})},
 zafer:{n:'Zafer yumruğu',fr:1,f:t=>({k:'zaf',t,x:0,y:0,ry:0})},
 sevinc:{n:'Sevinç',fr:1,f:t=>({k:'cos',t,x:0,y:0,ry:0})},
 carliston:{n:'Çarliston',f:t=>({k:'char',t,x:0,y:0,ry:0})},
 dalga:{n:'Vücut dalgası',f:t=>({k:'vuc',t,x:0,y:0,ry:0})},
 pompa:{n:'Kol pompası',f:t=>({k:'kol',t,x:0,y:0,ry:0})},
 halay:{n:'Halay',fr:1,f:t=>{const b=t*5.6,u=mx(0,s(b)),v=mx(0,-s(b));return{x:.07*s(b/2),y:-.02+.05*ab(s(b)),ry:0,r:[.62,1.4+.05*s(b),-.06],l:[-.62,1.4+.05*s(b),-.06],a:[0,.2*u,-.34*u],b:[0,.2*v,-.34*v]}}},
 zeybek:{n:'Zeybek',f:t=>{const b=t*1.9,d=mx(0,s(b))**5;return{x:.05*s(b),y:-.36*d,ry:.9*s(b*.5),r:[.6,1.66+.07*s(b*2),-.1],l:[-.6,1.66-.07*s(b*2),-.1],a:[.03,mx(0,-s(b))*.2,-.2*mx(0,-s(b))],b:[-.04,0,.26*d]}}},
 horon:{n:'Horon',f:t=>{const b=t*11;return{x:.02*s(t*31),y:-.05+.03*ab(s(b)),ry:.05*s(t*3),r:[.36,1.74+.05*s(t*23),-.08],l:[-.36,1.74+.05*s(t*23+1),-.08],a:[0,.12*mx(0,s(b)),-.16*mx(0,s(b))],b:[0,.12*mx(0,-s(b)),-.16*mx(0,-s(b))]}}},
 kolbasti:{n:'Kolbastı',f:t=>{const b=t*7.2;return{x:.13*s(b),y:-.09+.05*ab(c(b)),ry:.35*s(b/2),r:[.18+.34*s(b),1.12+.12*c(b*2),-.3],l:[-.18+.34*s(b),1.12-.12*c(b*2),-.3],a:[.1*s(b),.14*mx(0,s(b)),-.16*s(b)],b:[.1*s(b),.14*mx(0,-s(b)),.16*s(b)]}}},
 robot:{n:'Robot',f:t=>{const q=Math.floor(t*2.2)%4,u=Math.min(1,(t*2.2%1)*5),P=[[.4,1.3,-.35,-.4,.9,-.1,.3],[.45,.9,-.1,-.4,1.35,-.35,-.3],[.55,1.5,-.05,-.55,1.5,-.05,0],[.3,1.1,-.42,-.3,1.1,-.42,0]],a=P[(q+3)%4],b=P[q],m=i=>a[i]+(b[i]-a[i])*u;return{x:.03*(q%2?1:-1)*u,y:-.03*u,ry:m(6),r:[m(0),m(1),m(2)],l:[m(3),m(4),m(5)],a:[0,0,0],b:[0,0,0]}}},
 ciftetelli:{n:'Çiftetelli',f:t=>{const b=t*4.6;return{x:.1*s(b),y:-.06+.03*c(b*2),ry:t*.9,r:[.42+.1*s(b),1.62+.14*c(b),-.12],l:[-.42+.1*s(b),1.62-.14*c(b),-.12],a:[.02,.05*mx(0,s(b)),0],b:[-.02,.05*mx(0,-s(b)),0]}}}};
export const DK=Object.keys(DANS);
/* c: gömlek, pantolon, yelek, bot, eldiven, kask; k: kamuflaj; m: kamuflaj oranı. Atkı takım renginde kalır */
export const KIYAFET=[{id:'',n:'Standart',fr:1},
 {id:'mavi',n:'Mavi bere',fr:1,c:['#4d6a86','#39506a','#26323f','#241f1b','#22252a','#2f6fa8'],m:0},
 {id:'col',n:'Çöl kaplanı',c:['#c2a374','#a98a5c','#6e5a3a','#6a4c2c','#4a3b28','#b99a68'],k:['#8c6f45','#dcc498','#6f5836'],m:1},
 {id:'gece',n:'Gece gölgesi',c:['#22252b','#1b1d22','#121317','#0f0f11','#141518','#1a1c20'],m:0},
 {id:'kizil',n:'Kızıl muhafız',c:['#7a2620','#33201c','#1f1a18','#1c1512','#221c1a','#8c2a20'],m:0},
 {id:'kutup',n:'Kutup',c:['#d3dade','#c3cbd0','#8f999f','#4a4f54','#3a4046','#e6ebee'],k:['#9aa6ad','#f2f5f6','#7f8b92'],m:1},
 {id:'zeybek',n:'Efe',c:['#2c3d63','#e4dcc6','#7d1f1c','#3a2415','#7a5a3a','#8f2a22'],m:0},
 {id:'orman',n:'Bordo bereli',c:['#4c5a35','#3f4a2d','#2e3522','#241b14','#232622','#5c1622'],k:['#2d3820','#76794a','#221f16'],m:1},
 {id:'kaplan',n:'Kaplan',c:['#c9812c','#b06a20','#2a211a','#1f1712','#231c17','#c9812c'],k:['#241a12','#e8a34a','#1a120c'],m:1},
 {id:'sehir',n:'Şehir',c:['#7d858c','#666e76','#33393f','#1f2124','#25282c','#8b949c'],k:['#4d555c','#a9b1b7','#33393f'],m:1},
 {id:'altin',n:'Altın çağ',c:['#c89a3a','#3a2f22','#8a6420','#2b2016','#3a2c1a','#e2b44e'],m:0}];
export const kfOf=id=>KIYAFET.find(k=>k.id===id)||KIYAFET[0];
export const giy=(p,id)=>{const o=kfOf(id);if(!o.c)return p;const c=[...p.c];[1,2,3,4,5,6].forEach((i,n)=>c[i]=o.c[n]);return{...p,c,k1:o.k||p.k1,camo:o.m}};
export const AMB={yildiz:'<path d="M12 2l3 7h7l-5.500 4.500L18.500 21 12 16.500 5.500 21l2-7.500L2 9h7z"/>',hilal:'<path d="M15 3a9 9 0 1 0 0 18 7.500 7.500 0 1 1 0-18z"/>',kurt:'<path d="M3 4l5 3h8l5-3-1 9-5 8h-6l-5-8z"/><path d="M8 12l2 1M16 12l-2 1"/>',kartal:'<path d="M12 5C8 3 4 4 1 8c4 0 6 1 7 4l4 8 4-8c1-3 3-4 7-4-3-4-7-5-11-3z"/>',kalkan:'<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z"/>',alev:'<path d="M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 2-5 1-10z"/>',nisan:'<circle cx="12" cy="12" r="8"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/>',tac:'<path d="M3 18V7l5 4 4-7 4 7 5-4v11z"/>',simsek:'<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',kurukafa:'<path d="M12 3a8 8 0 0 0-8 8c0 3 2 5 3 6v3h10v-3c1-1 3-3 3-6a8 8 0 0 0-8-8z"/><circle cx="9" cy="12" r="1.500"/><circle cx="15" cy="12" r="1.500"/>'};
export const AMBN={yildiz:'Yıldız',hilal:'Hilal',kurt:'Kurt',kartal:'Kartal',kalkan:'Kalkan',alev:'Alev',nisan:'Nişan',tac:'Taç',simsek:'Şimşek',kurukafa:'Kurukafa'};
export const AMBF=['yildiz','hilal','kalkan'];
