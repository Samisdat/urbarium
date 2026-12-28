# Lays out the cut-out around Düssel and turns it into aerial views. Prototype, see README.md
import os
HERE=os.path.dirname(os.path.abspath(__file__));INPUT=HERE+'/input/';OUT=HERE+'/out/';os.makedirs(OUT,exist_ok=True)
import json,math,random,ctypes as ct,numpy as np,cv2,sys,time
from PIL import Image
d=json.load(open(INPUT+'scene.json'));L=d['land'];lib=ct.CDLL(OUT+'renderer.so')
RES={}
dem=(np.array(Image.open(HERE+'/../../packages/tiles/input/heights.png')).astype(np.float32)/10)
dem=cv2.GaussianBlur(dem,(0,0),1.0).astype(np.float32).copy()
def H(x,y):return float(dem[min(415,max(0,int((5682776-y)/16))),min(415,max(0,int((x-359320)/16)))])
U=np.array(L['uses']).reshape(L['rows'],L['columns'])
use=np.stack([cv2.GaussianBlur((U==k).astype(np.float32),(0,0),.55) for k in('wood','arable','meadow','pasture')])
use[3]+=1-use.sum(0)
use=np.ascontiguousarray(use.astype(np.float32))
R=random.Random(1300)
def chaikin(p,n=3):
  p=[tuple(map(float,q)) for q in p]
  for _ in range(n):
    o=[p[0]]
    for a,b in zip(p,p[1:]):o+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
    p=o+[p[-1]]
  return p
def dense(p,st=4):
  o=[]
  for a,b in zip(p,p[1:]):
    n=max(1,int(math.dist(a,b)/st));o+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
  return o+[p[-1]]
def wig(p,amp,wl,seed):
  p=dense(p);r=random.Random(seed);ph=[r.random()*6.28 for _ in range(3)];o=[];s=0
  tot=sum(math.dist(a,b) for a,b in zip(p,p[1:]))
  for i,(x,y) in enumerate(p):
    a=p[max(0,i-2)];b=p[min(len(p)-1,i+2)];l=math.dist(a,b) or 1;nx,ny=-(b[1]-a[1])/l,(b[0]-a[0])/l
    f=min(1,s/25,(tot-s)/25);k=amp*f*(math.sin(6.283*s/wl+ph[0])*.65+math.sin(6.283*s/(wl*2.3)+ph[1])*.5+math.sin(6.283*s/(wl*.53)+ph[2])*.22)
    o.append((x+nx*k,y+ny*k));
    if i+1<len(p):s+=math.dist(p[i],p[i+1])
  return o
seg=[];roads=[];waters=[]
def addline(p,typ,w):
  s=0
  for a,b in zip(p,p[1:]):
    l=math.dist(a,b);seg.append((*a,*b,typ,w,s));s+=l
  (waters if typ else roads).append(p)
for i,q in enumerate(d['lines']):
  k=q['kind'];p=chaikin(q['points'])
  if k in('fluss','bach'):
    big=k=='fluss' and 'Düssel' in q['name'];addline(wig(p,7 if big else 3,62 if big else 34,i),1,4.2 if big else 1.3)
  else:addline(wig(p,2.2,90,i),0,9.5 if k=='strasse' else 4.2)
C0=(364390,5680759)
pat=[];bld=[];tr=[];wal=[];sid=[0]
def ns():sid[0]+=1;return sid[0]
def B(x,y,l,w,a,e,f,t=0,hip=.7):bld.append((x,y,l,w,a,e,f,t,hip,ns()))
def P(t,x,y,a,b,an):pat.append((t,x,y,a,b,an,ns()))
def fence(pts,t=0,w=.35,h=1.2,gap=.0):
  for a,b in zip(pts,pts[1:]):wal.append((*a,*b,t,w,h))
def loc(x,y,a):
  c,s=math.cos(a),math.sin(a);return lambda u,v:(x+u*c-v*s,y+u*s+v*c)
def farm(x,y,a,size=1.,rich=False):
  r=R;f=loc(x,y,a);m=r.choice([-1,1]);S=size
  P(2,*f(4,-m*13),24*S,17*S,a);P(0,x,y,15*S,11*S,a+r.uniform(-.1,.1))
  hl=r.uniform(13,17.5)*S;hw=r.uniform(6.6,8.2)
  B(*f(-3,m*8.5),hl,hw,a+r.uniform(-.07,.07),1.6,6.3+r.random(),0,r.uniform(.55,.9))
  B(*f(13*S,-m*1),r.uniform(9,12)*S,r.uniform(5.6,7),a+math.pi/2+r.uniform(-.12,.12),1.8,5.8,0,r.uniform(.5,.9))
  if r.random()<.75:B(*f(-13*S,-m*2.5),r.uniform(4.2,6),r.uniform(3.4,4.4),a+r.choice([0,math.pi/2])+r.uniform(-.2,.2),1.5,4.1,0 if r.random()<.7 else 1,.8)
  if r.random()<.4:B(*f(3,-m*10),3.6,3.2,a+r.uniform(-.3,.3),2.2,4.8,0,.8)
  P(6,*f(5,m*1.2),2.4,1.8,a+.2)
  gx,gy=f(-15*S,m*13);P(1,gx,gy,6.5*S,5*S,a);g=loc(gx,gy,a);q=[(-7*S,-5.5*S),(7*S,-5.5*S),(7*S,5.5*S),(-7*S,5.5*S),(-7*S,-5.5*S)];fence([g(*z) for z in q])
  for i in range(-2,3):
    for j in range(2):
      if r.random()<.72:
        tx,ty=f(4+i*7+r.uniform(-1.4,1.4),-m*(16+j*7)+r.uniform(-1.4,1.4));tr.append((tx,ty,r.uniform(1.7,2.9),r.uniform(3.8,6),3))
  cs=[(-25*S,-m*27*S),(26*S,-m*(25+r.uniform(-4,3))*S),(24*S,m*15*S),(6*S,m*17*S)];c2=[(-4*S,m*17*S),(-24*S,m*(19+r.uniform(-2,3))*S),(-25*S,-m*27*S)]
  j=lambda k:[(u+r.uniform(-3,3),v+r.uniform(-3,3)) for u,v in k]
  cs,c2=j(cs),j(c2);c2[-1]=cs[0]
  ring=[f(*z) for z in wig(chaikin(cs[::-1],1),.9,17,ns())[::2]];r2=[f(*z) for z in wig(chaikin(c2,1),.9,17,ns())[::2]]
  for rr in(ring,r2):
    if r.random()<.62:fence(rr,1,1.9,2.1)
    else:fence(rr,0,.3,1.2)
  if r.random()<.85:tr.append((*f(-13*S,m*4 if r.random()<.5 else m*3),r.uniform(3.8,5.6),r.uniform(11,16),0))
def near(p,ls):return min(((x-p[0])**2+(y-p[1])**2,x,y) for l in ls for x,y in l)
def path(a,b,w=2.6,sd=0):addline(wig([a,((a[0]+b[0])/2+R.uniform(-1,1)*.08*math.dist(a,b),(a[1]+b[1])/2+R.uniform(-1,1)*.08*math.dist(a,b)),b],1.6,55,sd),0,w)
# --- Village of Düssel: laid out freely, church, manor and lines come from the data
X,Y=364000,5680000
def pt(x,y):return(X+x,Y+y)
P(8,*pt(395,800),112,205,.05)
lane=chaikin([pt(327,707),pt(350,745),pt(357,800),pt(382,860),pt(388,930),pt(402,1010),pt(395,1110),pt(330,1230)]);addline(wig(lane,1.2,60,3),0,4.6)
addline(wig(chaikin([pt(400,691),pt(422,722),pt(478,736),pt(497,790),pt(470,842),pt(382,860)]),1,60,4),0,3.4)
P(3,*C0,23.4,20.4,.02)
ring=[(C0[0]+24.5*math.cos(t)*(1+.07*math.sin(3*t)+.04*math.sin(5*t+1)),C0[1]+21.5*math.sin(t)*(1+.05*math.sin(2*t+2))) for t in np.linspace(-1.35,4.55,40)];fence(ring,2,.95,2.3)
f=loc(*C0,.06)
_s=sid[0]
# St. Maximin after Clemen 1894: nave 10.5 x 11.8 m inside, three apses, west tower of five storeys. Heights are guesses.
B(*f(.6,0),12,13.4,.06,3.8,6.9,2,0);B(*f(.6,0),12,6.2,.06,7.4,10.6,2,0)
for u,v,w,e,h in((6.6,0,5.4,5.2,7.6),(6.6,4.7,3,3.2,4.7),(6.6,-4.7,3,3.2,4.7)):bld.append((*f(u,v),w,w,.06,e,h,3,0,ns()))
B(*f(-8,0),5.6,5.6,.06,15.5,20.5,2,1);B(*f(9.5,15.2),4.6,3.4,-.42,2.3,4.6,1,0);sid[0]=_s+4
for q in((-17,12,4.6),(-3,16,5.2),(15,-12,4.4)):tr.append((*f(*q[:2]),q[2],15,1))
# Hof zu Düssel with a moat (assumed)
hx,hy=pt(452,779);P(4,hx,hy,27,25,.1);P(0,hx,hy,19.5,17.5,.1);f=loc(hx,hy,.1)
B(*f(-4,9),17,8.4,.1,4.4,9.6,1,.6);B(*f(9.5,-3),9,9,.1,9,13.4,2,1);B(*f(-8,-9),12,6,.1+.05,2.2,6,0,.7)
q=[f(17.6*math.cos(t)*(1+.05*math.sin(3*t+1)),15.8*math.sin(t)*(1+.05*math.sin(2*t))) for t in np.linspace(-1.2,4.75,24)];fence(q,0,.5,2.2)
x,y=f(-1,-22.5);wal.append((*f(-1,-19),*f(-1,-27),2,3,.4)) # bridge
P(0,*pt(478,838),24,15,.35);B(*pt(480,846),25,10,.35,2.6,9.2,0,.6);B(*pt(497,826),14,7,1.9,2,6.4,0,.6);B(*pt(462,830),9,5.6,.4,2,5.4,0,.8)
P(2,*pt(512,868),26,20,.5)
for i in range(4):
  for j in range(4):
    if R.random()<.85:tr.append((*pt(495+i*8+R.uniform(-1,1),857+j*8+R.uniform(-1,1)),R.uniform(2,3),5,3))
for fx,fy,a in((303,752,1.4),(312,812,1.5),(338,868,1.2),(346,935,1.45),(428,884,.3),(434,948,.1),(347,660,.45),(399,653,-.15),(450,646,-.25),(345,1002,1.5)):farm(*pt(fx,fy),a+R.uniform(-.1,.1),R.uniform(.82,.95))
# The priest's house
B(*pt(377,722),11,6.4,.3,2,6,0,.7);P(1,*pt(392,722),4.5,3.5,.3)
tr.append((*pt(341,722),6.4,17,1));tr.append((*pt(372,845),5.5,15,1))
# --- Schöller and Gruiten
def dorf(x,y,n,church,tower,sd):
  ok=lambda q:near(q,waters)[0]>48**2 and near(q,roads)[0]>27**2 and (not tower or near((q[0]+58,q[1]+26),waters)[0]>30**2 and near((q[0]+58,q[1]+26),roads)[0]>27**2)
  c=[(x+u*math.cos(t),y+u*math.sin(t)) for u in range(0,130,6) for t in np.linspace(0,6.1,24)];c=[q for q in c if ok(q)];print(n,'verschoben um',round(math.dist(c[0],(x,y))) if c else None)
  if c:x,y=c[0]
  P(8,x,y,95,80,sd);rd=random.Random(sd);k=0
  P(3,x,y,17,15,sd*.3);w=[(x+17.6*math.cos(t),y+15.6*math.sin(t)) for t in np.linspace(-1.2,4.6,26)];fence(w,2,.9,1.9)
  f=loc(x,y,.05);B(*f(-1,0),13,7,.05,6,10,2 if church else 1,0);B(*f(8,0),5.4,5.4,.05,5,8,2 if church else 1,0)
  if church:B(*f(-10,0),5.6,5.6,.05,13,19,2,1)
  else:B(*f(-6,0),2.6,2.6,.05,11,14,1,1)
  if tower:
    p=(x+58,y+26);P(4,*p,21,20,.2);P(0,*p,14,13,.2);B(p[0]-3,p[1]+3,9.5,9.5,.2,14,19,2,1);B(p[0]+6,p[1]-5,9,6,.2,3,6.5,1,.7)
  t=rd.random()*6
  for i in range(n*30):
    if k>=n:break
    t+=2.4;r=50+rd.random()*(62+i);p=(x+r*math.cos(t),y+r*math.sin(t)*.9)
    if tower and math.dist(p,(x+58,y+26))<46:continue
    if any(math.dist(p,c)<41 for c in done) or near(p,waters)[0]<26**2 or near(p,roads)[0]<17**2:continue
    done.append(p);farm(*p,t+1.57,rd.uniform(.8,.95));path(p,(x+24*math.cos(t),y+22*math.sin(t)),2.6,i);k+=1
done=[]
dorf(362385,5678897,6,True,True,2);dorf(360953,5676968,9,False,False,5)
# --- Lone farms, positions from the Uraufnahme, assumed for 1300
fs=[tuple(p) for p in d['farms']]+[(p['x'],p['y']) for p in d['places'] if p['kind'] in('hof','weiler') and p['id']!='hof-duessel']
kept=[]
for p in fs:
  if math.dist(p,(364385,5680780))<215 or any(math.dist(p,c)<45 for c in kept+done) or any(math.dist(p,c)<30 for c in((362385,5678897),(360953,5676968))):continue
  for _ in range(6):
    a=near(p,waters);b=near(p,roads)
    for q,m in((a,27),(b,19)):
      r=math.sqrt(q[0])
      if r<m:
        dx,dy=(p[0]-q[1],p[1]-q[2]) if r>.5 else (1,0);l=math.hypot(dx,dy);p=(p[0]+dx/l*(m-r+1),p[1]+dy/l*(m-r+1))
  gx,gy=H(p[0]+32,p[1])-H(p[0]-32,p[1]),H(p[0],p[1]+32)-H(p[0],p[1]-32);a=math.atan2(gx,-gy) if abs(gx)+abs(gy)>.8 else R.random()*3
  kept.append(p);P(8,*p,40,34,a);farm(*p,a,R.uniform(.85,1.1))
# Paths: every farm to the nearest road
rest=list(kept);net=[q for l in roads for q in l[::3]]
i=0
while rest:
  b=min(((p[0]-q[0])**2+(p[1]-q[1])**2,p,q) for p in rest for q in net);rest.remove(b[1])
  if b[0]>20**2:path(b[1],b[2],2.7,i);net+=roads[-1][::3]
  net.append(b[1]);i+=1
A=lambda l,n:np.array(l,np.float64).reshape(-1,n)
seg_,pat_,bld_,tr_,wal_=A(seg,7),A(pat,7),A(bld,10),A(tr,5),A(wal,7)
order=np.argsort([{8:0,2:1}.get(int(t),2) for t in pat_[:,0]],kind='stable');pat_=pat_[order]
print('Gebäude',len(bld_),'Höfe',len(kept),'Bäume',len(tr_),flush=True)
c=lambda a,t:a.ctypes.data_as(ct.POINTER(t));D=ct.c_double;F=ct.c_float
def render(x0,y0,W,Hh,res,haze=.05,az=146,el=50,m=36):
  M=int(m/res)+2;w=W+2*M;h=Hh+2*M;X0=x0-M*res;Y0=y0+M*res
  ter=np.zeros((h,w),np.float32);sf=np.zeros((h,w),np.float32);al=np.zeros((h,w,3),np.float32)
  lib.build(w,h,D(X0),D(Y0),D(res),c(use,F),L['columns'],L['rows'],D(L['west']),D(L['north']),c(dem,F),416,416,D(359320),D(5682776),D(16),c(seg_,D),len(seg_),c(pat_,D),len(pat_),c(bld_,D),len(bld_),c(tr_,D),len(tr_),c(wal_,D),len(wal_),c(ter,F),c(sf,F),c(al,F))
  t=ter+sf;b1=cv2.blur(t,(int(3/res)|1,)*2);b2=cv2.blur(t,(int(11/res)|1,)*2);out=np.zeros((h,w,3),np.uint8)
  lib.shade(w,h,D(res),D(X0),D(Y0),c(ter,F),c(sf,F),c(al,F),c(b1,F),c(b2,F),F(math.radians(az)),F(math.radians(el)),F(haze),c(out,ct.c_uint8))
  return out[M:M+Hh,M:M+W]
def big(x0,y0,Wm,Hm,res,ss,**k):
  W=int(round(Wm/res));Hh=int(round(Hm/res));o=np.zeros((Hh,W,3),np.uint8);T=1024
  for j in range(0,Hh,T):
    for i in range(0,W,T):
      a=min(T,W-i);b=min(T,Hh-j);im=render(x0+i*res,y0-j*res,a*ss,b*ss,res/ss,**k);o[j:j+b,i:i+a]=cv2.resize(im,(a,b),interpolation=cv2.INTER_AREA) if ss>1 else im
  return o
def post(o):
  f=o.astype(np.int16);b=cv2.GaussianBlur(o,(0,0),1.1).astype(np.int16);f=f+(f-b)*2//5
  g=np.random.default_rng(1).normal(0,2.2,o.shape[:2]).astype(np.int16)[...,None];return np.clip(f+g,0,255).astype(np.uint8)
def save(n,o,q=91):
  o=post(o);ex=Image.Exif();ex[270]='Rekonstruktion um 1300, gerechnet, kein Foto. Daten: Urbarium; Geobasis NRW; Geologischer Dienst NRW, Bodenkarte 1:50000, dl-de/by-2-0, veraendert';Image.fromarray(o).save(OUT+n,quality=q,subsampling=0,exif=ex)
if __name__=='__main__':
  for a in sys.argv[1:]:
    if a=='t':save('t1.jpg',big(360753,5677168,450,450,.5,1));save('t2.jpg',big(362185,5679100,450,450,.5,1))
    t=time.time()
    if a=='dorf':save('dorf.jpg',big(364180,5681010,480,480,.3,1))
    if a=='F1':save('duessel-dorf.jpg',cv2.GaussianBlur(big(364170,5681030,510,510,.3,2),(0,0),.55))
    if a=='F2':save('duessel-umland.jpg',big(363300,5681500,1700,1700,.5,2))
    if a=='F3':save('duessel-quadrat.jpg',big(359576,5682520,5424,6144,1,2),83)
    if a=='nah':save('nah.jpg',big(364290,5680870,240,240,.2,1))
    if a=='mitte':save('mitte.jpg',big(363300,5681500,1700,1700,1.1,1))
    if a=='all':save('all.jpg',big(359576,5682520,5424,6144,4,2))
    print(a,round(time.time()-t,1),flush=True)
