import json,struct,sys
def yuk(f):
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];return json.loads(d[20:20+n]),d[28+n:]
def q2m(q):
    x,y,z,w=q;return[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
def mm(a,b):return[[sum(a[i][k]*b[k][j] for k in range(4)) for j in range(4)] for i in range(4)]
def loc(n):
    if 'matrix' in n:
        m=n['matrix'];return[[m[j*4+i] for j in range(4)] for i in range(4)]
    R=q2m(n.get('rotation',[0,0,0,1]));s=n.get('scale',[1,1,1]);t=n.get('translation',[0,0,0]);return[[R[i][j]*s[j] for j in range(3)]+[t[i]] for i in range(3)]+[[0,0,0,1]]
if __name__=='__main__':
    j,_=yuk(sys.argv[1]);N=j['nodes'];J=set(j['skins'][0]['joints'])
    def yur(i,M,d):
        W=mm(M,loc(N[i]));n=N[i];print(' '*d+str(i),n.get('name','')[:34],'*' if i in J else '',[round(W[k][3],3) for k in range(3)],'mesh' if 'mesh' in n else '')
        for c in n.get('children',[]):yur(c,W,d+1)
    I=[[float(a==b) for b in range(4)] for a in range(4)]
    for r in j['scenes'][0]['nodes']:yur(r,I,0)
    for m in j['meshes']:print(m.get('name'),[(p.get('material'),j['accessors'][p['attributes']['POSITION']]['count'],list(p['attributes'])) for p in m['primitives']])
    print([(m.get('name'),m.get('pbrMetallicRoughness'),m.get('alphaMode')) for m in j['materials']]);print(j['images'] if 'images' in j else '')
