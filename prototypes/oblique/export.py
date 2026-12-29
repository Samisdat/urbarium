# Cuts the area around Düssel into data files of 1 km for the oblique view. Prototype, see README.md
import json,math,random,zlib,glob,os,re,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
HERE=os.path.dirname(os.path.abspath(__file__));P=HERE+'/../../';os.chdir(HERE);os.makedirs('data',exist_ok=True)
d=json.load(open(HERE+'/../aerial/input/scene.json'));L=d['land']
OX,OY=364400,5680760  # origin of the page
dem=gaussian_filter(np.array(Image.open(P+'packages/tiles/input/heights.png')).astype(float)/10,1.0)
W0,N0,C=359320,5682776,16
def H(x,y):
  u=min(414.99,max(0,(x-W0)/C-.5));v=min(414.99,max(0,(N0-y)/C-.5));i,j=int(u),int(v);a,b=u-i,v-j
  return (dem[j,i]*(1-a)+dem[j,i+1]*a)*(1-b)+(dem[j+1,i]*(1-a)+dem[j+1,i+1]*a)*b
rng=lambda s:random.Random(zlib.crc32(s.encode()))
def smooth(p,n=2):
  for _ in range(n):p=[p[0]]+[q for a,b in zip(p,p[1:]) for q in((a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75))]+[p[-1]]
  return p
def dense(p,s=6):
  o=[]
  for a,b in zip(p,p[1:]):
    n=max(1,int(math.dist(a,b)/s));o+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
  return o+[p[-1]]
def wig(p,amp,wl,key):
  p=dense(p);r=rng(key);f=[r.random()*6.28 for _ in range(2)];tot=len(p);o=[]
  for i,(x,y) in enumerate(p):
    a,b=p[max(0,i-1)],p[min(tot-1,i+1)];l=math.dist(a,b) or 1;k=amp*min(1,i/4,(tot-1-i)/4)*(math.sin(i*6*6.283/wl+f[0])*.65+math.sin(i*6*2.73/wl+f[1])*.5);o.append((x-(b[1]-a[1])/l*k,y+(b[0]-a[0])/l*k))
  return o
g=lambda q:[(364230+a*.35714,5680920-b*.35714) for a,b in q]
src=open(P+'prototypes/aerial/plan.py').read().split('\n')
lst=lambda s:eval(s[s.index('for q in ')+9:s.rindex(':')])
pw=[g(q) for q in lst(src[32])];pr=[g(q) for q in lst(src[37])]
inbox=lambda p:364230<p[0]<364580 and 5680570<p[1]<5680920
def splice(p,ends):
  out=[];cur=[]
  for q in dense(p,8):
    if inbox(q):
      if cur:out.append(cur);cur=[]
    else:cur.append(q)
  if cur:out.append(cur)
  for c in out:
    for e in(0,-1):
      if min(math.dist(c[e],(min(max(c[e][0],364230),364580),min(max(c[e][1],5680570),5680920))),1e9)<12:
        n=min(ends,key=lambda z:math.dist(z,c[e]))
        if math.dist(n,c[e])<160:c.insert(0,n) if e==0 else c.append(n)
  return [c for c in out if len(c)>1]
wat=[];road=[]
we=[q[e] for q in pw for e in(0,-1)];re_=[q[e] for q in pr for e in(0,-1)]
for l in d['lines']:
  w=l['kind'] in('fluss','bach');big=l['kind']=='fluss'
  for i,q in enumerate(splice([tuple(z) for z in l['points']],we if w else re_)):
    q=smooth(q,1)
    if w:wat.append((wig(q,5 if big else 2.5,62 if big else 34,l['name']+str(i)),5 if big else 2))
    else:road.append((wig(q,1.8,90,l['name']+str(i)),7 if l['kind']=='strasse' else 3.6))
for i,q in enumerate(pw):wat.append((smooth(q),5 if i!=1 else 2))
for q in pr:road.append((smooth(q),4.2))
near=lambda p,ls:min((math.dist(p,q),q) for l,_ in ls for q in l)
things=[];X=364000;Y=5680000
def add(k,x,y,a=0,**o):things.append(dict(k=k,x=x,y=y,a=round(a,3),id=len(things)+1,**o))
# Village, positions from the plan
for x,y,deg,rank,m,*own in[(311,801,-28,'G',1),(384,827,7,'B',1,0),(374.5,865,8,'B',-1,0),(424.5,826,-8,'K',1,0),(420,844,-8,'K',1,0),(346,719,-43,'B',1),(272,692,65,'K',1),(433,682,-8,'K',-1),(299,652,62,'B',-1)]:
  add('farm',X+x,Y+y,math.radians(deg),r=rank,m=m,f=0 if own else 1)
add('priest',X+388,Y+800,math.radians(4));add('church',X+386.5,Y+756.5,math.radians(45));add('manor',X+449,Y+748,math.radians(-8))
for q in([(365,792),(408,792),(403,809),(393.5,846),(386,884),(360,884),(365,846),(370,809),(365,792)],[(370,809),(403,809)],[(365,846),(393.5,846)],[(413,815),(437,818),(432,855),(406,852),(413,815)],[(409.6,834),(434.5,837)]):
  add('fence',X+q[0][0],Y+q[0][1],p=[[round(a-q[0][0],1),round(b-q[0][1],1)] for a,b in q])
village=[(X+390,Y+770)]
R={'G':30,'B':20,'K':14};GATE={'G':(3.5,-21),'B':(3,-13.5),'K':(2,-8.5),'V':(0,-24)}
circ=[]
def free(p,r):return all(math.dist(p,c[:2])>r+c[2]+4 for c in circ) and math.dist(p,village[0])>190+r
net=[q for l,_ in road for q in l[::2]]
cand=[]
# Schöller and Gruiten: church, farms around it
for name,x,y,n,kind in(('Schöller',362385,5678897,6,'S'),('Gruiten',360953,5676968,9,'T')):
  r=rng(name);opt=[(x+u*math.cos(t),y+u*math.sin(t)) for u in range(0,140,8) for t in np.linspace(0,6,20)]
  c=next(q for q in opt if near(q,wat)[0]>34 and near(q,road)[0]>26);circ.append((*c,24));add('chapel',*c,.1,t=kind)
  if kind=='S':
    q=next(q for q in((c[0]+u*math.cos(t),c[1]+u*math.sin(t)) for u in range(58,120,8) for t in np.linspace(0,6,20)) if near(q,wat)[0]>32 and near(q,road)[0]>28);circ.append((*q,26));add('keep',*q,.2)
  k=0
  for i in range(900):
    if k>=n:break
    t=i*2.4;u=48+i*.35;q=(c[0]+u*math.cos(t),c[1]+u*math.sin(t));rk='G' if k==0 else 'B' if k%2 else 'K'
    if free(q,R[rk]) and near(q,wat)[0]>R[rk]+6 and near(q,road)[0]>R[rk]+4:circ.append((*q,R[rk]));cand.append((q,rk));k+=1
lone=[tuple(p) for p in d['farms']]+[(p['x'],p['y']) for p in d['places'] if p['kind'] in('hof','weiler') and p['id']!='hof-duessel']
lost=0
for p in lone:
  rk=rng('rank%d-%d'%p).random();rk='K' if rk<.45 else 'B' if rk<.86 else 'G'
  for q in((p[0]+u*math.cos(t),p[1]+u*math.sin(t)) for u in range(0,90,6) for t in np.linspace(0,6,14)):
    if free(q,R[rk]) and near(q,wat)[0]>R[rk]+6 and near(q,road)[0]>R[rk]+4:circ.append((*q,R[rk]));cand.append((q,rk));break
  else:lost+=1
# Every farm gets a way from its gate to the next road and faces it
rest=list(cand);tree=[];hit=0
def segd(p,a,b):
  l=math.dist(a,b)**2 or 1;t=max(0,min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/l));return math.dist(p,(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])))
N=np.array(net);best={p:None for p,_ in rest}
while rest:
  D=[(np.min(np.hypot(N[:,0]-p[0],N[:,1]-p[1])),i) for i,(p,_) in enumerate(rest)];_,i=min(D);p,rk=rest.pop(i)
  o=np.argsort(np.hypot(N[:,0]-p[0],N[:,1]-p[1]))[:400:4];ok=None
  for j in o:
    q=tuple(N[j])
    if all(math.dist(c[:2],p)<1 or segd(c[:2],p,q)>c[2]+1 for c in circ if math.dist(c[:2],p)<600):ok=q;break
  if not ok:hit+=1;ok=tuple(N[o[0]])
  a=math.atan2(ok[0]-p[0],-(ok[1]-p[1]));gx,gy=GATE[rk];m=1 if rng('m%d-%d'%(int(p[0]),int(p[1]))).random()<.5 else -1;gx*=m
  add('farm',*p,a,r=rk,m=m,f=1);gp=(p[0]+gx*math.cos(a)-gy*math.sin(a),p[1]+gx*math.sin(a)+gy*math.cos(a))
  w=wig([gp,ok],1.4,55,'w%d-%d'%(int(p[0]),int(p[1])));road.append((w,2.6));N=np.vstack([N,w[::2]])
print('Höfe',len(cand)+9,'ohne Platz',lost,'Weg durch Hof',hit,'Dinge',len(things))
def rdp(p,e):
  if len(p)<3:return p
  k,m=max(((segd(q,p[0],p[-1]),i) for i,q in enumerate(p[1:-1],1)))
  return [p[0],p[-1]] if k<e else rdp(p[:m+1],e)[:-1]+rdp(p[m:],e)
def clip(ls,x0,y0,x1,y1,m=40):
  out=[]
  for p,w in ls:
    p=rdp(p,.25);cur=[]
    for a,b in zip(p,p[1:]):
      if max(a[0],b[0])>x0-m and min(a[0],b[0])<x1+m and max(a[1],b[1])>y0-m and min(a[1],b[1])<y1+m:
        if not cur:cur=[a]
        cur.append(b)
      elif cur:out.append([w,[round(v,1) for q in cur for v in(q[0]-OX,q[1]-OY)]]);cur=[]
    if cur:out.append([w,[round(v,1) for q in cur for v in(q[0]-OX,q[1]-OY)]])
  return out
use=np.array([{'wood':0,'arable':1,'meadow':2,'pasture':3}[u] for u in L['uses']]).reshape(L['rows'],L['columns'])
uw,un,uc=L['west'],L['north'],L['cell']
# Known area in page metres, whole multiples of 1024
gx0,gy0=-4096-512,-4096-512;n=0
for f in glob.glob('data/*'):os.remove(f)
A=(L['west']-OX,L['north']-uc*L['rows']-OY,L['west']+uc*L['columns']-OX,L['north']-OY);print('Gebiet',A)
idx=[]
for i in range(9):
  for j in range(9):
    x0,y0=gx0+i*1024,gy0+j*1024
    if x0+1024<=A[0] or x0>=A[2] or y0+1024<=A[1] or y0>=A[3]:continue
    X0,Y0=x0+OX,y0+OY;h=[[round(H(X0+(a-2)*16,Y0+(b-2)*16)*10) for a in range(69)] for b in range(69)];lo=min(map(min,h))
    u=''
    for b in range(-2,34):
      for a in range(-2,34):
        c=int((X0+a*32+16-uw)//uc);r=int((un-(Y0+b*32+16))//uc);u+=str(use[min(max(r,0),L['rows']-1),min(max(c,0),L['columns']-1)])
    T=[{**t,'x':round(t['x']-OX,1),'y':round(t['y']-OY,1)} for t in things if x0-45<t['x']-OX<x0+1069 and y0-45<t['y']-OY<y0+1069]
    json.dump(dict(lo=lo,h=[v-lo for r in h for v in r],u=u,w=clip(wat,X0,Y0,X0+1024,Y0+1024),r=clip(road,X0,Y0,X0+1024,Y0+1024),t=T),open(f'data/{i}-{j}.json','w'),separators=(',',':'));idx.append(f'{i}-{j}')
CX,CY,NC,NR=-4608,-4352,85,97
c=[round(H(CX+OX+a*64,CY+OY+b*64)*10) for b in range(NR) for a in range(NC)]
cu=''.join(str(use[min(max(int((un-(CY+OY+b*64))//32),0),L['rows']-1),min(max(int((CX+OX+a*64-uw)//32),0),L['columns']-1)]) for b in range(NR) for a in range(NC))
names=[[p['name'],p['kind'],p['x']-OX,p['y']-OY] for p in d['places'] if p['id'] not in('duessel','hof-duessel','kirche-duessel')]
# Farm names sit where the farm really stands
for q in names:
  if q[1] in('hof','weiler'):
    t=min((t for t in things if t['k']=='farm'),key=lambda t:math.dist((t['x']-OX,t['y']-OY),q[2:]));q[2],q[3]=round(t['x']-OX),round(t['y']-OY)
names=[['Düssel','dorf',-10,20],['St. Maximin','ort',X+386.5-OX,Y+756.5-OY],['Hof zu Düssel','ort',X+449-OX,Y+748-OY]]+names
json.dump(dict(x0=gx0,y0=gy0,tiles=idx,cx=CX,cy=CY,cols=NC,rows=NR,h=c,u=cu,names=names),open('data/world.json','w'),separators=(',',':'),ensure_ascii=False)
s=[os.path.getsize(f) for f in glob.glob('data/*')];print(len(s),'Dateien',sum(s)//1024,'KB, größte',max(s)//1024)
