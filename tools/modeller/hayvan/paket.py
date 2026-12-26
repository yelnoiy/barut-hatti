import json,struct,array,os
H=json.load(open('gor/hayvan.json'));G=json.load(open('gor/guv.json'));bl=b'';hd={}
def ek(t,a):
    global bl
    while len(bl)%4:bl+=b'\0'
    o=len(bl);bl+=array.array(t,a).tobytes();return[o,len(a),t]
i16=lambda L,s:[max(-32767,min(32767,round(v*s))) for v in L]
for k,m in H.items():
    d={'bone':m['bone'],'gr':m['gr'],'p':ek('f',m['P']),'n':ek('h',i16(m['N'],32767)),'u':ek('f',m['U']),'j':ek('B',m['J']),'w':ek('B',[]),'i':ek('H',m['I']),'k':[]}
    W=m['Wt'];w=[]
    for i in range(0,len(W),4):
        t=sum(W[i:i+4]) or 1;q=[round(v/t*255) for v in W[i:i+4]];q[q.index(max(q))]+=255-sum(q);w+=q
    d['w']=ek('B',w);nb=len(m['bone'])
    for c in m['K']:
        X=c['X'];F=c['f'];sab=[];har=[]
        for b in range(nb):
            P=[X[(f*nb+b)*3:(f*nb+b)*3+3] for f in range(F)]
            (har if max(max(abs(p[a]-P[0][a]) for a in range(3)) for p in P)>4e-4 else sab).append(b)
        d['k'].append({'ad':c['ad'],'f':F,'s':c['s'],'r':ek('h',i16(c['R'],32767)),'x0':ek('f',X[:nb*3]),'har':har,'x':ek('f',[X[(f*nb+b)*3+a] for f in range(F) for b in har for a in range(3)])})
    hd[k]=d
hd['guv']={'p':ek('f',G[0]['P']),'i':ek('H',G[0]['I']),'ka':G[1]['ka']}
j=json.dumps(hd,separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4)
O='C:/Users/furka/Downloads/Telegram Desktop/barut-hatti/web/hayvan.bin'
open(O,'wb').write(struct.pack('<I',len(j))+j+bl);print(os.path.getsize(O)//1024,'KB')
import sys;from kem import yuk;import io;from PIL import Image
for m,a in(('somali','kedi'),('gull','marti')):
    jj,b=yuk(f'mod/{m}.glb');v=jj['bufferViews'][jj['images'][0]['bufferView']];o=v.get('byteOffset',0);im=Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB');P='C:/Users/furka/Downloads/Telegram Desktop/barut-hatti/web/tex/'+a+'.webp';im.resize((1024,1024) if a=='kedi' else (512,512),Image.LANCZOS).save(P,quality=84,method=6);print(a,os.path.getsize(P)//1024,'KB')
