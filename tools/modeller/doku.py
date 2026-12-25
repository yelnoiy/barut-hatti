# Asker dokusu: sol yarı baş (gerçek renk), sağ yarı yelek (parlaklık). tnrm: normal
import sys,json,os,math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
K='kaynak/g/';Y=json.load(open('yap/yer.json'));N=1024
def bas(src,mode='RGB',bg=(150,110,90)):
    s=Image.open(src).convert(mode);W,H=s.size;o=Image.new(mode,(N,N),bg)
    for y in Y:
        b=y['b'];m=.0055;x0,x1=b[0]-m,b[2]+m;v0,v1=b[1]-m,b[3]+m
        c=s.crop((int(x0*W),int((1-v1)*H),int(x1*W),int((1-v0)*H)));w=int((x1-x0)*y['s']*N);h=int((v1-v0)*y['s']*N)
        X=(y['x']-m*y['s'])*N;V=(1-(y['y']+(b[3]-b[1])*y['s']+m*y['s']))*N;o.paste(c.resize((w,h),Image.LANCZOS),(round(X),round(V)))
    return o
def goz(o,iris=(92,66,40)):
    n=110;S=4;g=Image.new('RGB',(n*S,n*S),(214,206,198));d=ImageDraw.Draw(g);cx=.5;cy=1-(.950287-.931566)/.02544
    cx=(.80781-.787978)/.02535
    def ci(cx,cy,r,c):d.ellipse([(cx-r)*n*S,(cy-r)*n*S,(cx+r)*n*S,(cy+r)*n*S],fill=c)
    P=[(cx,cy),(1-cx,cy)]
    return g,ci,P
def goz2(o,iris):
    x0=int(.905*N);w=int(.09*N);y0=int((1-.995)*N);S=6;g=Image.new('RGB',(w*S,w*S),(205,196,188));d=ImageDraw.Draw(g)
    for cx,cy in GP:
        for r,c in((.135,tuple(int(v*.35) for v in iris)),(.12,iris),(.085,tuple(min(255,int(v*1.35)) for v in iris)),(.052,(8,7,7))):
            d.ellipse([(cx-r)*w*S,(cy-r)*w*S,(cx+r)*w*S,(cy+r)*w*S],fill=c)
    o.paste(g.filter(ImageFilter.GaussianBlur(3)).resize((w,w),Image.LANCZOS),(x0,y0))
AX=json.load(open('yap/eksen.json'))
def ayna(c):
    # yüzün temiz yarısını (altta kalan) öbür yarıya aynalar
    y=Y[0];b=y['b'];x0=round(y['x']*N)-6;x1=round((y['x']+(b[2]-b[0])*y['s'])*N)+6;ax=round((1-AX)*N);y1=round((1-y['y'])*N)+5
    al=c.crop((x0,ax,x1,y1)).transpose(Image.FLIP_TOP_BOTTOM);c.paste(al,(x0,ax-al.size[1]));return c
GP=json.load(open('yap/goz.json'))
def yelek():
    f=K+'clothes/mindfront_tactical_vest_male/Tactical_Vest_NRM.png'
    n=Image.open(f).convert('RGB').resize((N,N),Image.LANCZOS) if os.path.exists(f) and os.path.getsize(f)>1000 else Image.new('RGB',(N,N),(128,128,255));return n
out=sys.argv[1];os.makedirs(out,exist_ok=True)
E=K+'skins/onlytheghosts_old_eurasian_male/old_eurasian_male_diffuse.png';A=K+'skins/mindfront_aksel_skin/Aksel_Skin_diffuse.png'
import glob
e=[f for f in glob.glob(K+'skins/*/old_eurasian*diffuse*') if os.path.getsize(f)>1000];E=e[0] if e else A
for t,src,ir in(('ct',A,(88,104,112)),('t',E,(74,50,30)),('z',E,(190,196,170))):
    try:c=bas(src)
    except Exception as x:print('deri okunamadı',src,x);c=bas(A)
    c=ayna(c);goz2(c,ir);c.save(f'yap/bas_{t}.png');o=Image.new('RGB',(2*N,N),(128,128,128));o.paste(c,(0,0));o.save(f'{out}/asker_{t}.webp',quality=84,method=6)
# yüz ayrıntısı normali: parlaklıktan
def nr(c,k):
    g=c.convert('L');b=g.filter(ImageFilter.GaussianBlur(6));p=ImageChops.subtract(g,b,1,128).filter(ImageFilter.GaussianBlur(.8));x=ImageChops.subtract(ImageChops.offset(p,1,0),ImageChops.offset(p,-1,0),1/k,128);y=ImageChops.subtract(ImageChops.offset(p,0,-1),ImageChops.offset(p,0,1),1/k,128)
    return Image.merge('RGB',(x,y,Image.new('L',c.size,255)))
o=Image.new('RGB',(2*N,N),(128,128,255));o.paste(nr(Image.open('yap/bas_ct.png'),2.2),(0,0));o.paste(yelek(),(N,0));o.save(f'{out}/asker_n.webp',quality=88,method=6)
print([ (f,os.path.getsize(out+'/'+f)//1024) for f in os.listdir(out)])
