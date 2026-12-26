from PIL import Image,ImageChops,ImageStat,ImageFilter,ImageDraw
m=Image.open('ind_met/o.jpg').convert('RGB');k=7.68
s=m.resize((m.width//8,m.height//8),Image.LANCZOS).convert('L');c=k/8
def P(x,y,w,h):return s.crop((round(x*c),round(y*c),round(x*c)+round(w*c),round(y*c)+round(h*c)))
def ara(x,y,w,h,dx,dy,r=12):
    A=P(x,y,w,h);b=(1e9,0,0)
    for j in range(dy-r,dy+r+1):
        for i in range(dx-r,dx+r+1):
            q=ImageStat.Stat(ImageChops.difference(A,P(x+i,y+j,w,h))).mean[0]
            if q<b[0]:b=(q,i,j)
    return b
u=ara(40,170,110,120,130,0);d=ara(40,170,110,120,65,125,16);e=ara(170,170,60,110,-65,125,16);print(u,d,e)
# karo: u yatay adım, dikey adım d+e
ux,uy=u[1]*k,u[2]*k;vx,vy=(d[1]+e[1])*k,(d[2]+e[2])*k;W,H=512,1024
def karo(ox,oy,w=W,h=H,ex=0,ey=0):
    # eğik ızgarayı düz kareye çevirir; ex,ey kenar payı (oran)
    a,b=ux/W,vx/H;cc,dd=uy/W,vy/H
    return m.transform((w,h),Image.AFFINE,(a,b,ox,cc,dd,oy),Image.BICUBIC)
ox,oy=80*k,212*k
# tek göbek (eşkenar dörtgen) alınır, yarım adım kaydırılarak karo doldurulur
cx,cy=290,470;D=karo(ox+(cx-W/2)*ux/W+(cy-H/2)*vx/H,oy+(cx-W/2)*uy/W+(cy-H/2)*vy/H)
M=Image.new('L',(W,H),0);ImageDraw.Draw(M).polygon([(W/2,-10),(W+5,H/2),(W/2,H+10),(-5,H/2)],fill=255);M=M.filter(ImageFilter.GaussianBlur(7))
o=ImageChops.offset(D,W//2,H//2);o.paste(D,(0,0),M)
o.save('yap/su_karo.png');t=Image.new('RGB',(W*3//2,H));
for j in range(2):
    for i in range(3):t.paste(o.resize((W//2,H//2)),(i*W//2,j*H//2))
q=Image.new('RGB',(1300,1024));q.paste(t,(0,0));q.paste(o.resize((512,1024)),(780,0));q.save('shots/su4.jpg')

# kat gölgesi: cüppenin kendi dokusu ve normal haritası; altta sakal şeridi
R='su/a/clothes/donitz_monk_robe/';d=Image.open(R+'robe_brown__diffuse.png').convert('L').resize((1024,1024),Image.LANCZOS);n=Image.open(R+'robe__normal_gl.png').convert('RGB').resize((1024,1024),Image.LANCZOS)
print(ImageStat.Stat(d).mean,ImageStat.Stat(d).stddev,ImageStat.Stat(n).mean,ImageStat.Stat(n).stddev)
r,g,_=n.split();K=Image.merge('RGB',(r,g,d));K.save('yap/su_kat.png')
B=Image.open('su/c/clothes/elvs_scruffy_beard1/elvs_beard1_longscruffy3_diffuse.png');print(B.mode,B.size);B=B.convert('RGBA');q=Image.new('RGB',(1600,520),(90,120,90));q.paste(K.resize((520,520)),(0,0));q.paste(B.resize((520,520)),(540,0),B.resize((520,520)));q.paste(B.getchannel('A').resize((520,520)),(1070,0));q.save('shots/su5.jpg')
