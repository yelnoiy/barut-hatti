# Yaprak atlası 1024: sol üst geniş yaprak öbeği, sağ üst çam dalı, sol alt palmiye yaprağı, sağ alt ot. python -I yaprak.py kaynak cikis.webp onizleme.jpg
import sys,math,random,os
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageEnhance
P,O,V=sys.argv[1:4];R=random.Random(5);N=1024
def key(im,lo=10,hi=26):
    r,g,b=im.split();m=ImageChops.lighter(ImageChops.lighter(r,g),b);return m.point([0 if v<lo else 255 if v>hi else int((v-lo)/(hi-lo)*255) for v in range(256)])
def bleed(im,n=14):
    c=im.copy()
    for _ in range(n):
        b=c.filter(ImageFilter.GaussianBlur(3));a=c.split()[3]
        # ön çarpımlı bulanıklaştır
        rgb=Image.composite(c.convert('RGB'),Image.new('RGB',c.size),a);br=rgb.filter(ImageFilter.GaussianBlur(4));ba=a.filter(ImageFilter.GaussianBlur(4))
        px=[ch.point(lambda v:v) for ch in br.split()];o=[]
        for ch in px:o.append(ImageChops.lighter(ch,Image.eval(ch,lambda v:v)))
        d=Image.merge('RGB',o);A=ba.load();D=d.load()
        for y in range(0,d.size[1]):
            for x in range(0,d.size[0]):
                q=A[x,y]
                if 0<q<255:D[x,y]=tuple(min(255,v*255//q) for v in D[x,y])
        nd=Image.composite(c.convert('RGB'),d,a);na=ImageChops.lighter(a,ba.point(lambda v:255 if v>2 else 0));c=nd.convert('RGBA');c.putalpha(na)
        if n<=0:break
        n-=5
        if n<=0:break
    r=c.convert('RGB').convert('RGBA');r.putalpha(im.split()[3]);return r
# --- geniş yaprak öbeği
src=Image.open(os.path.join(P,'island_tree_01/textures/island_tree_01_leaves_diff_1k.jpg')).convert('RGB');W=src.size[0]/358
box=[(0,8,50,146),(56,5,120,142),(182,18,232,130),(4,222,64,350),(76,206,128,356)]
LV=[]
for b in box:
    c=src.crop([int(v*W) for v in b]);a=key(c).filter(ImageFilter.MinFilter(3));c=c.convert('RGBA');c.putalpha(a);LV.append(c)
S=1024;q=Image.new('RGBA',(S,S));d=ImageDraw.Draw(q)
tw=[]
for i in range(9):
    a=i/9*6.283+R.uniform(-.3,.3);L=R.uniform(300,400);p=[(S/2,S/2)]
    for k in range(1,9):a+=R.uniform(-.16,.16);p.append((p[-1][0]+math.cos(a)*L/8,p[-1][1]+math.sin(a)*L/8))
    d.line(p,fill=(74,58,40,255),width=7);tw+=[(x,y,a) for x,y in p[1:]]
pl=[]
for x,y,a in tw:
    for k in range(3):pl.append((x+R.uniform(-22,22),y+R.uniform(-22,22),a+R.choice((-1,1))*R.uniform(.3,1.3)))
R.shuffle(pl)
for i,(x,y,a) in enumerate(pl):
    l=R.choice(LV);h=int(R.uniform(105,165));w=int(l.size[0]*h/l.size[1]);l=l.resize((w,h),3);l=ImageEnhance.Brightness(l).enhance(.62+.6*i/len(pl)+R.uniform(-.08,.08))
    t=Image.new('RGBA',(h*2,h*2));t.alpha_composite(l,(h-w//2,2));t=t.rotate(-math.degrees(a)-90,resample=3);q.alpha_composite(t,(max(0,min(S-2*h,int(x)-h)),max(0,min(S-2*h,int(y)-h))))
A=q.resize((512,512),3)
# --- çam dalı: sap aşağıda, uç yukarıda
q=Image.new('RGBA',(S,S));d=ImageDraw.Draw(q)
def dal(x,y,a,L,g,al):
    n=max(4,int(L/7));eg=R.uniform(-.25,.25)
    for i in range(n+1):
        u=i/n;b0=a+eg*u;X=x+math.cos(b0)*L*u;Y=y+math.sin(b0)*L*u
        for s in(-1,1):
            for z in range(2):
                b=b0+s*R.uniform(.45,.95);m=(26+16*R.random())*(1-.35*u);k=g*(.8+.5*u);c=(int(R.uniform(62,92)*k),int(R.uniform(80,112)*k),int(R.uniform(48,64)*k),255);d.line((X,Y,X+math.cos(b)*m,Y+math.sin(b)*m),fill=c,width=4)
    d.line((x,y,x+math.cos(a+eg)*L,y+math.sin(a+eg)*L),fill=(92,72,52,255),width=5)
for i in range(13):
    u=i/13;y=S-90-u*830;L=((1-u)**.75*400+50)
    for s in(-1,1):
        l=L*R.uniform(.62,1.08);a=-math.pi/2+s*(1.0-.3*u+R.uniform(-.14,.14));yy=y+R.uniform(-22,22);g=.7+.4*R.random();dal(S/2,yy,a,l,g,0)
        for k in(.35,.62):
            if l>150:dal(S/2+math.cos(a)*l*k,yy+math.sin(a)*l*k,a-s*R.uniform(.5,.8),l*R.uniform(.28,.42),g*1.08,0)
dal(S/2,S-20,-math.pi/2,960,1,0);B=q.resize((512,512),3)
# --- palmiye yaprağı
q=Image.new('RGBA',(S,S));d=ImageDraw.Draw(q)
for i in range(74):
    u=i/74;y=S-60-u*930;L=(.35+.65*math.sin(min(1,u*1.25+.12)*3.05))*440+30
    for s in(-1,1):
        a=-math.pi/2+s*(1.15-.75*u)+R.uniform(-.05,.05);x1=S/2+math.cos(a)*L;y1=y+math.sin(a)*L+30*(1-u);c=(int(R.uniform(70,105)),int(R.uniform(98,135)),int(R.uniform(44,62)),255);nx,ny=-math.sin(a)*8,math.cos(a)*8;mx,my=(S/2+x1)/2,(y+y1)/2;d.polygon([(S/2,y),(mx+nx,my+ny),(x1,y1),(mx-nx,my-ny)],fill=c)
        d.line((S/2,y,x1,y1),fill=(c[0]+26,c[1]+26,c[2]+14,255),width=2)
d.line((S/2,S,S/2,60),fill=(128,120,70,255),width=11);C=q.resize((512,512),3)
# --- ot
g=Image.open(os.path.join(P,'grass_medium_01/textures/grass_medium_01_diff_1k.jpg')).convert('RGB');W=g.size[0]/358;q=Image.new('RGBA',(512,512))
for b,x,w in(((72,268,172,316),-20,320),((210,270,292,308),220,310),((92,323,162,357),60,330),((210,323,282,357),250,270),((72,268,172,316),130,300)):
    c=g.crop([int(v*W) for v in b]);a=key(c,14,40);c=c.convert('RGBA');c.putalpha(a);h=int(w*c.size[1]/c.size[0]*1.6);q.alpha_composite(c.resize((w,h),3),(max(0,x),512-h)) if x+w<=512 else None
D=q
o=Image.new('RGBA',(N,N))
for im,x,y in((A,0,0),(B,512,0),(C,0,512),(D,512,512)):o.paste(bleed(im),(x,y))
o.save(O,quality=84,alpha_quality=80,method=6,exact=True);p=Image.new('RGB',(N,N),(150,180,215));p.paste(o,(0,0),o);p.save(V,quality=88);print(os.path.getsize(O)//1024,'KB',[round(sum(i*v for i,v in enumerate(x.split()[3].histogram()))/255/512/512,2) for x in(A,B,C,D)])
