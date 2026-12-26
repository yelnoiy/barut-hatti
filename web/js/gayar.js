// Görüntü ayarları: dört hazır profil ve her efektin ayrı düzeyi. Kullanıcının değiştirdikleri C.gx içinde durur, geri kalanı profilden gelir.
export const PROFIL=['Düşük','Orta','Yüksek','Ultra'];
const K='Kapalı',D='Düşük',O='Orta',Y='Yüksek',A='Açık';
/* ad: [başlık, düzeyler, profildeki karşılığı (Düşük..Ultra)] */
export const EFEKT={
 golge:['Gölge kalitesi',[D,O,Y,'Ultra'],[0,1,2,3]],
 temas:['Temas gölgesi',[K,A,Y],[0,0,1,2]],
 ao:['Ortam gölgesi',[K,D,O,Y],[0,0,2,3]],
 gi:['Seken ışık',[K,D,O,Y],[0,0,1,3]],
 yans:['Ekran yansıması',[K,D,O,Y],[0,0,2,3]],
 duz:['Su ve cilalı zemin yansıması',[K,O,Y],[0,0,1,2]],
 su:['Su altı ışık kırılması',[K,A],[0,1,1,1]],
 sis:['Hacimsel sis',[K,D,O,Y],[0,0,2,3]],
 huz:['Güneş hüzmesi',[K,A],[0,0,1,1]],
 parla:['Işık parlaması',[K,D,Y],[0,0,2,2]],
 sss:['Deride ve yaprakta ışık saçılımı',[K,A],[0,0,1,1]],
 rim:['Kenar aydınlatması',[K,A],[1,1,1,1]],
 ayr:['Yüzey ayrıntısı',[K,O,Y],[0,0,1,2]],
 aa:['Kenar yumuşatma',[K,'FXAA','MSAA 4x','MSAA + FXAA'],[0,2,2,3]],
 ton:['Renk tonu',['Doğal','Sinematik (ACES)'],[1,1,1,1]],
 renk:['Renk havası',['Haritaya göre','Nötr','Sinema','Canlı','Soğuk','Sıcak','Siyah beyaz'],[0,0,0,0]],
 gor:['Büyük haritada görüş mesafesi',['Kısa','Orta','Uzun','Çok uzun'],[0,0,1,1]],
 cimu:['Çimen mesafesi',[K,'Yakın','Uzak','Çok uzak'],[0,0,2,3]],
 olc:['Çözünürlük',['%75','%100','%125','%150'],[1,1,1,1]]};
export const OLC=[.75,1,1.25,1.5];
/* yalnız geçişleri etkileyenler anında değişir; ek geçiş isteyenler bunlardır */
const GECIS=['temas','ao','gi','yans','sis','huz','parla'];
export function coz(q,gx){const o={};for(const k in EFEKT){const v=gx?.[k],n=EFEKT[k][1].length;o[k]=Number.isInteger(v)&&v>=0&&v<n?v:EFEKT[k][2][q]}
 o.comp=q>1||o.aa===1||o.aa===3||GECIS.some(k=>o[k]>0);o.gbuf=o.ao>0||o.gi>0||o.yans>0;return o}
export const ozel=(q,gx)=>Object.keys(gx||{}).some(k=>EFEKT[k]&&gx[k]!==EFEKT[k][2][q]);
