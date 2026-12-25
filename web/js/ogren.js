// Öğretici: poligonda on kısa ders. Konuşmalar telsiz kutusunda, ilerleme üstteki görev kutusunda görünür.
import {S,HOOK,MODES,ev,mkEnt,strip,give,inv,finish,n2,hurt,put} from './game.js';
import {hW} from './world.js';
import {sync} from './modes.js';
import {C,save,keyN,TOUCH} from './store.js';
MODES.ogren={solo:1,cus:1,free:1,resp:1,map:'poligon',time:9999,frz:3,ks:'Tek kişi',n:'Öğretici',d:'Hareket, nişan, şarjör, bomba, tekme ve kancayı kısa derslerle öğren. Yaklaşık üç dakika.'};
const t=(k,m)=>TOUCH?m:keyN(C.binds[k]),U='Eğitmen',P=[52.5,84];
/* [başlık, konuşma, başlangıç, bitti mi] */
const D=[
 ['Etrafına bak',()=>`Hoş geldin asker. ${TOUCH?'Parmağını ekranın sağında gezdirerek':'Fareyi oynatarak'} etrafına bak.`,m=>{m.y0=S.me.yaw;m.b=0},(m,e,dt)=>{m.b+=Math.abs(e.yaw-m.y0);m.y0=e.yaw;return m.b>5}],
 ['İşarete yürü',()=>`${TOUCH?'Ekranın solundaki çubukla':[t('fwd'),t('left'),t('back'),t('right')].join(', ')+' tuşlarıyla'} sarı halkaya yürü.`,m=>hed(m,46,76),(m,e)=>vard(m,e)],
 ['Depar at',()=>TOUCH?'Çubuğu sonuna kadar it, depar atarsın. Sıradaki halkaya koş.':`${t('sprint')} basılıyken koşarsın. Sıradaki halkaya depar at.`,m=>{hed(m,62,60);m.b=0},(m,e,dt)=>{if(e.spr)m.b+=dt;return vard(m,e)&&(m.b>.4||(m.g=m.g||S.time)+4<S.time)}],
 ['Eğil ve zıpla',()=>`${t('crouch','Eğil düğmesi')} ile eğil, ${t('jump','zıpla düğmesi')} ile zıpla. İkisini de dene.`,m=>{m.z=[];m.b=m.c=0},(m,e)=>{if(e.crouch>.7)m.b=1;if(e.air)m.c=1;return m.b&&m.c}],
 ['Üç hedef vur',()=>`${TOUCH?'Ateş düğmesine basarak':'Sol fare tuşuyla'} ateş edilir. Kısa kısa at, silah dağılmasın. Üç hedef indir.`,m=>{ver('m4');m.k0=S.me.k;m.hd=3},(m,e)=>(m.b=e.k-m.k0)>=3],
 ['Nişan al',()=>`${TOUCH?'Nişan düğmesiyle':'Sağ fare tuşuyla'} nişan al. Nişan alırken iki hedefi kafasından vur.`,m=>{m.b=0;m.hd=2},m=>m.b>=2],
 ['Şarjör değiştir',()=>`${t('reload','Şarjör düğmesi')} ile şarjörü değiştir. Mermin varken de değiştirebilirsin.`,m=>{const a=S.me.am.m4;if(a)a[0]=Math.min(a[0],12);inv(S.me)},(m,e)=>{if(e.rl>0)m.b=1;return m.b&&e.rl<=0&&e.am.m4?.[0]>=30}],
 ['Bomba at',()=>`${t('s4','Bomba düğmesi')} ile el bombasını al, ${TOUCH?'ateş düğmesiyle':'sol tuşla'} fırlat.`,m=>{S.me.nd=['he'];inv(S.me);m.b=S.me.nd.length},(m,e)=>{if(!e.nd.length&&!S.nades.length){return(m.g=m.g||S.time)+1<S.time}return false}],
 ['Tekme at',()=>`Biri dibine girince ${t('tek','tekme düğmesi')} ile tekmele. Şimdi boşa bir tekme savur.`,m=>{m.b=0},m=>m.b],
 ['Yetenek kullan',()=>`Sınıf yeteneğin ${t('yet','yetenek düğmesinde')}. Üst üste leş alınca ${t('odul','ödül düğmesi')} ile drone, hava saldırısı ya da taret çağırırsın. Son olarak halkaya dön.`,m=>hed(m,52.5,84),(m,e)=>vard(m,e)]];
const hed=(m,x,z)=>{m.z=[{n:'Hedef',x,z,y:n2(hW(x,z)),r:2.2,o:-1,p:0}]},vard=(m,e)=>{const z=m.z?.[0];return z&&Math.hypot(e.x-z.x,e.z-z.z)<z.r},ver=k=>{const e=S.me;if(e.w[1]!==k){give(e,k);e.slot=1;e.rl=0;inv(e);S.fx({t:'slot'})}};
HOOK.ogren={noend:1,can:()=>false,roster(o){o.R=o.R.filter(r=>!r.b).slice(0,1).map(r=>({...r,g:0,i:0}))},
 setup(){for(const[i,d]of[[44,58],[50,52],[56,56],[61,50],[53,44,4,.8]].entries()){const e=mkEnt(i,1,'Hedef',{dum:d});e.id=S.ents.length;S.ents.push(e)}},
 round(){S.md={i:-1,z:[],t:''};sync(1)},live(){this.ders(0)},spot:()=>P,yaw:()=>0,
 arm(e){if(e.dum)return true;strip(e);give(e,'deagle');if(S.md.i>3)give(e,'m4');e.slot=S.md.i>3?1:2},
 ders(i){const m=S.md;m.i=i;m.g=0;m.hd=0;m.b=0;const d=D[i];if(!d){m.z=[];C.ogr=1;save();S.score[0]=1;finish(0,'Eğitim tamam, sahaya hazırsın',S.me);return}m.z=[];d[2](m);ev('tel',{L:[[U,d[1]()]],a:d[0]});sync(1)},
 step(dt){const m=S.md,d=D[m.i];S.tm=600;if(!d||!S.me.alive)return;if(m.ok){if(S.time>m.ok){m.ok=0;this.ders(m.i+1)}return}if(d[3](m,S.me,dt)){m.ok=S.time+.9;ev('sna',{a:'son'})}},
 hurt:(v,d,by,k,hs)=>{if(v.dum){if(S.md.i===5&&hs&&by===S.me&&v.hp-d*4<=0)S.md.b++;return hs?200:S.md.i===5?0:60}return 0},kill(v){v.resp=v.dum?1.2:1},
 fx(d){if(d.t==='tkm'&&S.md.i===8&&d.e===S.me.id)S.md.b=1;HOOK.senaryo.fx(d)},
 msg:()=>'Adım adım öğren',top(){const m=S.md,d=D[m.i];return`<div class="grv"><small>Ders ${Math.max(1,(m.i||0)+1)} / ${D.length}</small><b>${d?d[0]:'Hazırlan'}</b>${m.hd?`<span>${Math.min(m.b||0,m.hd)} / ${m.hd}</span>`:m.ok?'<span>Oldu</span>':''}</div>`},
 son:()=>`<button class="btn go" data-a="ilkmac:">İlk maçına gir</button>`};
