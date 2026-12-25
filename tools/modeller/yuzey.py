# Fotoğraf dokularını oyunun yüzey adlarına çevirir: ortalama renk eski yüzeyle aynı kalır. python -I yuzey.py kaynak cikis ort.json
import sys,json,os
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
# ad: (doku, gri mi, renk karşıtlığı, hedef renk ya da yok)
Y={'adobe':('rough_plasterbrick_05',0,1.15),'stone':('sandstone_blocks_05',0,1.05),'pave':('cobblestone_floor_08',0,1),'concrete':('concrete_wall_008',0,1.25),'sheet':('worn_corrugated_iron',.6,.9),'sand':('gravelly_sand',.25,.95),'asphalt':('asphalt_02',.3,1),'snow':('snow_02',0,.9),'wood':('weathered_brown_planks',0,1.05),'cont':('container_side',1,1),'metal':('green_metal_rust',1,1),'grass':('leafy_grass',0,1),'soil':('forest_ground_04',0,1),'plaster':('painted_plaster_wall',.5,1.2),'cuval':('hessian_230',0,1.1,(.42,.34,.22)),'kiremit':('clay_roof_tiles_02',0,1,(.40,.17,.09)),'tugla':('brick_wall_006',0,1,(.40,.21,.14))}
lin=lambda v:v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
enc=lambda v:v*12.92 if v<=.0031308 else 1.055*v**(1/2.4)-.055
LN=[lin(i/255) for i in range(256)]
def is_(a):
    S,O,ORT,k=a;d,gri,kon,*h=Y[k];D=os.path.join(S,d);c=Image.open(os.path.join(D,'c.jpg')).convert('RGB');hd=h[0] if h else ORT[k][:3]
    if gri:g=c.convert('L');c=Image.blend(c,Image.merge('RGB',(g,g,g)),gri)
    o=[]
    for i,ch in enumerate(c.split()):
        H=ch.histogram();n=sum(H);m=sum(H[v]*LN[v] for v in range(256))/n;f=lambda v:LN[v] and m*(LN[v]/m)**kon
        for _ in range(3):
            t=sum(H[v]*min(1,f(v)*hd[i]/m) for v in range(256))/n;m2=hd[i]/t
            f=(lambda f,m2:lambda v:f(v)*m2)(f,m2)
        o.append(ch.point([round(255*enc(max(0,min(1,f(v)*hd[i]/m)))) for v in range(256)]))
    c=Image.merge('RGB',o);c.save(os.path.join(O,'y_%s_c.webp'%k),quality=78,method=6)
    Image.open(os.path.join(D,'n.jpg')).convert('RGB').save(os.path.join(O,'y_%s_n.webp'%k),quality=80,method=6)
    Image.open(os.path.join(D,'m.jpg')).convert('RGB').resize((512,512),3).save(os.path.join(O,'y_%s_m.webp'%k),quality=78,method=6)
    return k,[os.path.getsize(os.path.join(O,'y_%s_%s.webp'%(k,q)))//1024 for q in 'cnm']
if __name__=='__main__':
    S,O,j=sys.argv[1:4];os.makedirs(O,exist_ok=True);ORT=json.load(open(j));t=0
    with ProcessPoolExecutor(6) as p:
        for k,b in p.map(is_,[(S,O,ORT,k) for k in Y]):print(k,b,end=' ');t+=sum(b)
    print('\ntoplam KB',t)
