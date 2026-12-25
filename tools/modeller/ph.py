# Poly Haven (CC0): 1k gltf ve dokularını indirir. python -I ph.py cikis tür çözünürlük ad...
import sys,json,os,urllib.request,time
out,tur,res=sys.argv[1:4];UA={'User-Agent':'model-indirici/1.0'}
def get(u):
    for i in range(3):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
        except Exception as e:h=e;time.sleep(1.5)
    raise h
for a in sys.argv[4:]:
    t=time.time();d=os.path.join(out,a)
    try:
        j=json.loads(get('https://api.polyhaven.com/files/'+a))
        if tur in 'md':
            g=j['gltf'].get(res) or j['gltf']['1k'];g=g['gltf'];L=[(a+'.gltf',g['url'])]+[(k,v['url']) for k,v in g['include'].items() if tur=='m' or not k.endswith('.bin')]
        else:
            L=[]
            for k,n in(('Diffuse','c'),('nor_gl','n'),('arm','m'),('Rough','r'),('AO','a')):
                if k in j and res in j[k]:q=j[k][res].get('jpg') or j[k][res].get('png');L.append((n+'.'+q['url'].split('.')[-1],q['url']))
        s=0
        for n,u in L:
            assert u.startswith('https://dl.polyhaven.org/') and '..' not in n
            f=os.path.join(d,n);os.makedirs(os.path.dirname(f),exist_ok=True);b=get(u);s+=len(b);open(f,'wb').write(b)
        print(a,s//1024,'KB',round(time.time()-t,1),'sn',flush=True)
    except Exception as e:print(a,'HATA',repr(e)[:150],flush=True)
