// Oyunun iskeleti: 26 kemik. Konumlar gövdenin eklemlerinden gelir
import {body} from './mh.mjs';
export const YUK=.014;export const tr=p=>[-p[0]/10,(p[1]+8.181)/10+YUK,-p[2]/10];
export const GOV=[['caucasian-male-young',1],['universal-male-young-maxmuscle-averageweight',.5],['universal-male-young-averagemuscle-averageweight',.5],['male-young-averagemuscle-averageweight-idealproportions',.7]];
export const o=body(GOV);const h=b=>tr(o.head(b)),t=b=>tr(o.tail(b)),mid=(a,b,k=.5)=>a.map((x,i)=>x+(b[i]-x)*k);
export const AD=['pel','s1','s2','s3','nk','hd'];for(const s of['R','L'])AD.push('cl'+s,'ar'+s,'a2'+s,'fo'+s,'f2'+s,'ha'+s);for(const s of['R','L'])AD.push('th'+s,'sh'+s,'ft'+s,'to'+s);
export const NO=Object.fromEntries(AD.map((n,i)=>[n,i]));export const E={};
const hip=s=>{const a=h('upperleg01.'+s),b=h('upperleg02.'+s);return[a[0]*.5+b[0]*.5-Math.sign(a[0])*.004,a[1]*.35+b[1]*.65,a[2]*.5+b[2]*.5]};
E.pel=[0,hip('R')[1]+.03,0];E.s1=h('spine04');E.s2=h('spine02');E.s3=h('spine01');E.nk=h('neck01');E.hd=h('head');E.tepe=t('head');
for(const s of['R','L']){E['cl'+s]=h('clavicle.'+s);E['ar'+s]=h('upperarm01.'+s);E['a2'+s]=mid(h('upperarm01.'+s),h('lowerarm01.'+s));E['fo'+s]=h('lowerarm01.'+s);E['f2'+s]=mid(h('lowerarm01.'+s),h('wrist.'+s));E['ha'+s]=h('wrist.'+s);E['el'+s]=h('finger3-1.'+s);E['th'+s]=hip(s);E['sh'+s]=h('lowerleg01.'+s);E['ft'+s]=h('foot.'+s);E['to'+s]=h('toe2-1.'+s);E['uc'+s]=t('toe2-1.'+s)}
export const par={s1:'pel',s2:'s1',s3:'s2',nk:'s3',hd:'nk'};for(const s of['R','L']){par['cl'+s]='s3';par['ar'+s]='cl'+s;par['a2'+s]='ar'+s;par['fo'+s]='ar'+s;par['f2'+s]='fo'+s;par['ha'+s]='fo'+s;par['th'+s]='pel';par['sh'+s]='th'+s;par['ft'+s]='sh'+s;par['to'+s]='ft'+s}
/* MakeHuman kemiği → oyun kemiği */
const L={root:'pel','pelvis.R':'pel','pelvis.L':'pel',spine05:'pel',spine04:'s1',spine03:'s1',spine02:'s2',spine01:'s3','breast.R':'s3','breast.L':'s3',neck01:'nk',neck02:'nk',neck03:'nk'};
for(const s of['R','L'])Object.assign(L,{['clavicle.'+s]:'cl'+s,['shoulder01.'+s]:'cl'+s,['upperarm01.'+s]:'ar'+s,['upperarm02.'+s]:'a2'+s,['lowerarm01.'+s]:'fo'+s,['lowerarm02.'+s]:'f2'+s,['wrist.'+s]:'ha'+s,['upperleg01.'+s]:'th'+s,['upperleg02.'+s]:'th'+s,['lowerleg01.'+s]:'sh'+s,['lowerleg02.'+s]:'sh'+s,['foot.'+s]:'ft'+s});
export const kemik=b=>{if(L[b])return NO[L[b]];const s=b.slice(-1);if(/^toe/.test(b))return NO['to'+s];if(/^(finger|metacarpal)/.test(b))return NO['ha'+s];return NO.hd};
