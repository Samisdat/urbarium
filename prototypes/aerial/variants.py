# Ten variants of castle and farms, each as aerial view and as map. Usage: variants.py [number ...]
import layout as sat,json,math,random,sys,subprocess,ctypes as ct,numpy as np,cv2
from PIL import Image
from layout import pt,loc,wig,chaikin,C0,INPUT,OUT
M=json.load(open(INPUT+'motifs.json'))
BASE={k:list(getattr(sat,k)) for k in('pat','bld','tr','wal','seg')}
X0,Y1=pt(316,843);SZ=230;N=1200;RES=SZ/N
def keep(x,y):
  x-=364000;y-=5680000
  if math.hypot(x-390,y-759)<29:return True
  if abs(x-383)<14 and abs(y-722)<8:return True
  return not(270<x<530 and 600<y<975)
PAT=[p for p in BASE['pat'] if p[0]==8 or keep(p[1],p[2])];BLD=[b for b in BASE['bld'] if keep(b[0],b[1])];TR=[t for t in BASE['tr'] if keep(t[0],t[1]) or t[4]==1]
WAL=[w for w in BASE['wal'] if keep(w[0],w[1])];SEG=[s for s in BASE['seg'] if s[5]!=3.4]
SQ=[5000]
def V(n,castle,enc,seed,shape='sq',W=33,Hh=30,m=7,hw=9.5,hh=9,mi=5,main=True):
  global r
  r=random.Random(seed);sat.R=r;sat.sid[0]=9000+seed*50
  for k,v in(('pat',PAT),('bld',BLD),('tr',TR),('wal',WAL),('seg',SEG)):getattr(sat,k)[:]=v
  L=[]                       # extra things for the map
  P,B,fence=sat.P,sat.B,sat.fence
  def PS(t,x,y,a,b,an,sq=True):sat.pat.append((t,x,y,a,b,an,(5000 if sq else 100)+seed))
  cx,cy=pt(458,778);a=.08;f=loc(cx,cy,a);sq=shape=='sq'
  iw,ih=W-m,Hh-m
  water=13 if castle=='trocken' else 5
  PS(water,cx,cy,W,Hh,a,sq)
  if castle=='bau':
    for u,v,l,h in((-36,24,3,9),(37,-6,3,12),(20,-35,10,3)):P(12,*f(u,v),l,h,a)
  PS(10 if castle!='hof' else 11,cx,cy,iw,ih,a,sq)
  P(0,*f(5,3),iw*.66,ih*.6,a)
  hc=(-iw+hw,-ih+hh)
  two=castle not in('hof',)
  if two:
    PS(5,*f(-iw+(2*hw+mi)/2-1.5,-ih+(2*hh+mi)/2-1.5),(2*hw+mi)/2+1.5,(2*hh+mi)/2+1.5,a,True)
    if castle=='trocken':PS(5,*f(hc[0]-m/2,hc[1]-m/2),hw+m/2+mi/2,hh+m/2+mi/2,a,True)
    PS(11,*f(*hc),hw,hh,a,True)
    x=hc[0]+hw;v=hc[1]+2;sat.wal.append((*f(x-1,v),*f(x+mi+1,v),5,2.6,.5))
  bx=9;sat.wal.append((*f(bx,ih-1),*f(bx,Hh+1),5,3.2,.5))
  # Farm buildings on the inner side of the moats
  if castle=='arm':B(*f(iw-6,-2),15,6.5,a+1.57,2,6,0,.7)
  else:
    B(*f(iw-5.5,-3),21,8,a+1.57,2.4,8.2,0,.6);B(*f(-iw+12,ih-5.5),18,7.6,a,2.3,7.6,0,.6)
    if r.random()<.7:B(*f(bx+9,ih-5),8,5.4,a,2,5.6,1,.7)
    B(*f(8,-ih+5),12,6.4,a,2.1,6.4,0,.7)
  P(6,*f(9,3),2.6,2,a)
  h=lambda u,v:f(hc[0]+u,hc[1]+v)
  def ring(t,w,ht,g=1.2):
    q=[(-hw+g,-hh+g),(hw-g,-hh+g),(hw-g,hh-g),(-hw+g,hh-g),(-hw+g,-hh+g)];fence([h(*z) for z in q],t,w,ht)
  T=(lambda u,v,s,e,fi,ro=2:(B(*h(u,v),s,s,a,e,fi,ro,1),L.append(('tower',*h(u,v),s))))
  if castle in('saal','weiher'):B(*h(-1,1),15,8.4,a,6.5,11,2,.5);L.append(('hall',*h(-1,1),15));ring(0,.45,2.2,.9)
  elif castle=='turm':T(-2,1,10,14,20);B(*h(5.4,-3.5),5,7,a,2.4,5.6,1,.7);ring(2,.9,3)
  elif castle=='holz':P(12,*h(0,0),7.5,7,a);T(0,0,7,10,15,1);ring(0,.5,2.8)
  elif castle=='bau':B(*h(-1.5,1),11,11,a,5,5,4,0);L.append(('ruin',*h(-1.5,1),11));B(*h(6.3,-5),4,4,a,2,4,1,.8);B(*f(4,8),7,5,a,2,4.6,0,.8);P(12,*f(15,9),4,3,a)
  elif castle=='ringmauer':ring(2,1.6,7,1);T(-3.8,3,8.5,15,21);B(*h(3.8,-3.4),9,6.4,a,4,8,2,.4);B(*f(bx,ih-3),7,6.4,a+1.57,6.5,10.5,2,.8);L.append(('tower',*f(bx,ih-3),6))
  elif castle=='trocken':B(*h(0,0),12,9,a,5.5,10.5,1,.6);L.append(('hall',*h(0,0),12));ring(0,.45,2.4,.9)
  elif castle=='arm':B(*h(0,.5),11,7.4,a,3.2,8.4,0,.6);L.append(('haus',*h(0,.5),11));ring(0,.4,1.8,.9)
  elif castle=='hof':B(*f(-9,-9),19,9.4,a,3,9.8,0,.5);L.append(('haus',*f(-9,-9),21))
  if castle in('hof','rund'):
    q=[((iw-1.6)*math.cos(t),(ih-1.6)*math.sin(t)) for t in np.linspace(1.95,7.45,56)];cur=[]
    for z in q+[None]:
      if z is None or (castle=='rund' and z[0]<-iw+2*hw+mi+1 and z[1]<-ih+2*hh+mi+1):
        if len(cur)>1:fence([f(*c) for c in cur],0,.45,2.2)
        cur=[]
      else:cur.append(z)
  if castle=='rund':T(-2,1,9,12,17);ring(0,.4,2.2)
  # Inflow in the north-west, outflow to the Düssel
  def ditch(q,w):
    s=0;p=wig(chaikin([pt(*z) for z in q]),.8,30,seed)
    for u,v in zip(p,p[1:]):l=math.dist(u,v);sat.seg.append((*u,*v,1,w,s));s+=l
    L.append(('bach',p,w))
  nw=f(-W*.62,Hh-1);se=f(W-1,-Hh*.6)
  loc2=lambda p:(p[0]-364000,p[1]-5680000)
  ditch([(600,985),(520,905),(452,848),loc2(nw)],1.6);ditch([loc2(se),(518,738),(556,724)],1.5)
  s=0;p=wig(chaikin([f(bx,Hh),pt(468,824),pt(430,833),pt(371,838)]),.8,40,4)
  for u,v in zip(p,p[1:]):l=math.dist(u,v);sat.seg.append((*u,*v,0,3.2,s));s+=l
  # Three farms
  for i,(fx,fy,an) in enumerate(((354,659,.42),(405,651,-.12),(457,645,-.25))):
    x,y=pt(fx,fy);an+=r.uniform(-.12,.12);g=loc(x,y,an);mm=r.choice([-1,1]) if i<2 else 1;wu=enc=='wuest' and i==1
    P(2,*g(0,-11),20,10,an)
    if wu:
      P(10,x,y,19,14,an);B(*g(-3,5),14,7.4,an,.8,.8,4,0);L.append(('ruin',*g(-3,5),13))
      for _ in range(16):sat.tr.append((*g(r.uniform(-19,19),r.uniform(-17,14)),r.uniform(.8,1.9),r.uniform(1.5,3.6),4))
    else:
      P(0,*g(0,2),16,10,an)
      hl=r.uniform(14.5,18);B(*g(-mm*3,8.2),hl,r.uniform(7,8.2),an+r.uniform(-.05,.05),1.7,7.1,0,r.uniform(.55,.8));L.append(('haus',*g(-mm*3,8.2),hl))
      B(*g(mm*14.5,1),r.uniform(9,12),r.uniform(5.8,6.8),an+1.57+r.uniform(-.1,.1),1.8,6,0,.7)
      if r.random()<.8:B(*g(-mm*14,-1.5),5.4,4.2,an+r.uniform(-.2,.2),1.5,4.4,r.choice([0,1]),.8)
      if r.random()<.6 or enc=='offen':B(*g(mm*4,-6),3.6,3.3,an,2.3,4.9,0,.8)
      P(6,*g(mm*4,1.5),2.3,1.8,an+.2)
      gx,gy=g(-mm*14,-11);P(1,gx,gy,6,4.6,an);q=loc(gx,gy,an);fence([q(*z) for z in((-6.5,-5),(6.5,-5),(6.5,5),(-6.5,5),(-6.5,-5))],0,.35,1.1)
      for k in range(-1,4):
        for j in range(2):
          if r.random()<.75:sat.tr.append((*g(mm*(1+k*5.2)+r.uniform(-1,1),-10.5-j*6+r.uniform(-1,1)),r.uniform(1.6,2.6),r.uniform(3.6,5.4),3))
    j=lambda u,v:g(u+r.uniform(-1.5,1.5),v+r.uniform(-1.2,1.2))
    e_=18.5 if i==2 else 23;NW,NE,SE,SW=j(-23,14.5),j(e_+2,14),j(e_-2,-19 if i==2 else -21),j(-22,-20);gate=r.uniform(4,10)*mm
    side=[g(gate-2.4,14.6),NW,SW,SE,NE,g(gate+2.4,14.6)]
    def run(q,kind):
      w=[z for z in wig(q,.5,15,seed+i)][::2]+[q[-1]]
      if kind=='flecht':fence(w,0,.45,1.4)
      elif kind=='hecke':fence(w,1,2,2.3)
      elif kind=='wall':fence(w,4,2.6,.9);fence(w,1,1.2,2)
      L.append((kind,w))
    if enc=='flecht' or (enc=='wuest' and not wu):run(side,'flecht')
    elif enc=='hecke':run(side,'hecke')
    elif enc=='misch':run([side[0],NW],'flecht');run([NE,side[-1]],'flecht');run([NW,SW,SE,NE],'hecke')
    elif enc=='wall':run(side,'wall')
    elif enc=='wuest':run([SW,SE],'flecht')
  if enc=='gemeinsam':
    w=wig(chaikin([pt(*z) for z in((388,679),(350,686),(327,672),(327,634),(370,623),(430,620),(468,617),(478,640),(470,668),(396,677))],1),.6,18,seed)[::2];fence(w,0,.5,1.5);L.append(('flecht',w))
    for q in(((379,680),(381,630)),((431,672),(432,622))):w=[pt(*z) for z in q];fence(w,0,.3,1);L.append(('flecht',w))
  A=lambda l,k:np.array(l,np.float64).reshape(-1,k)
  sat.seg_,sat.bld_,sat.tr_,sat.wal_=A(sat.seg,7),A(sat.bld,10),A(sat.tr,5),A(sat.wal,7);p=A(sat.pat,7)
  sat.pat_=p[np.argsort([{8:0,2:1}.get(int(t),2) for t in p[:,0]],kind='stable')]
  im=sat.render(X0,Y1,2*N,2*N,RES/2);im=cv2.resize(im,(N,N),interpolation=cv2.INTER_AREA);im=sat.post(cv2.GaussianBlur(im,(0,0),.6))
  ex=Image.Exif();ex[270]='Rekonstruktion um 1300, Variante %d, gerechnet, kein Foto. Daten: Urbarium; Geobasis NRW; Geologischer Dienst NRW, Bodenkarte 1:50000, dl-de/by-2-0, veraendert'%n
  Image.fromarray(im).save(OUT+f'luft-{n:02d}.jpg',quality=88,subsampling=0,exif=ex)
  buf=np.zeros((60000,4));k=sat.lib.trees(buf.ctypes.data_as(ct.POINTER(ct.c_double)),60000);karte(n,L,buf[:k])
S=5.0;VB=SZ*S
def pp(p):return((p[0]-X0)*S,(Y1-p[1])*S)
def d(q,close=False):return 'M'+'L'.join('%.1f %.1f'%pp(z) for z in q)+('Z' if close else '')
def rect(p):
  t,x,y,a,b,an,sd=p;e=9 if sd>=5000 else 3;f=loc(x,y,an);o=[]
  for t in np.linspace(0,2*math.pi,73)[:-1]:
    c,s=math.cos(t),math.sin(t);k=(abs(c)**e+abs(s)**e)**(-1/e);o.append(f(a*c*k,b*s*k))
  return d(o,True)
def stroke(p,col,w,dash='',op=1,cap='round'):return f'<path d="{p}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round" {f"stroke-dasharray={chr(34)}{dash}{chr(34)}" if dash else ""} opacity="{op}"/>'
def fill(p,dye,w=2.4,op=1):return f'<path d="{p}" fill="url(#satin-{dye})" stroke="{M["ink"]}" stroke-width="{w}" stroke-dasharray="7 1.2" stroke-linejoin="round" opacity="{op}"/>'
def karte(n,L,T):
  o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {VB} {VB}"><defs>{M["defs"]}<pattern id="lin" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0H5M0 0V5" stroke="#000" stroke-width=".8" opacity=".09"/></pattern></defs><path d="M0 0H{VB}V{VB}H0Z" fill="{M["map"]}"/>']
  u=np.zeros((SZ+20,SZ+20),np.uint8);l=sat.L;sat.lib.useat(sat.c(sat.use,ct.c_float),l['columns'],l['rows'],ct.c_double(l['west']),ct.c_double(l['north']),ct.c_double(X0-10),ct.c_double(Y1+10),ct.c_double(1),SZ+20,SZ+20,u.ctypes.data_as(ct.POINTER(ct.c_uint8)))
  for k,col in((2,M['weld']),(1,M['ochre']),(3,M['verd'])):
    m=(cv2.GaussianBlur((u==k).astype(np.float32),(0,0),3)>.5).astype(np.uint8)
    yy,xx=np.mgrid[0:SZ+20,0:SZ+20];X,Y=xx+X0-10-364000,Y1+10-yy-5680000;m[((X-395+7*np.sin(Y/17)+4*np.sin(Y/7+1))/104)**4+((Y-760)/165)**4<1]=0
    for c in cv2.findContours(m,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0]:
      if len(c)>40:
        q=[(X0-10+z[0][0]+.5,Y1+10-z[0][1]-.5) for z in c[::5]];o.append(f'<path d="{d(q,True)}" fill="{col}" opacity=".34"/>'+stroke(d(q,True),col,2.4,'9 6',.8))
  # Paths and water
  def chains(t):
    c=[];cur=[]
    for s in sat.seg:
      if (s[4]>.5)!=t:continue
      if cur and math.dist(cur[-1],s[:2])<.01:cur.append(s[2:4])
      else:
        if cur:c.append((cur,w))
        cur=[s[:2],s[2:4]]
      w=s[5]
    return c+[(cur,w)]
  inn=lambda q:any(-20<pp(z)[0]<VB+20 and -20<pp(z)[1]<VB+20 for z in q)
  wat=[(q,w) for q,w in chains(True) if inn(q)];rd=[(q,w) for q,w in chains(False) if inn(q)]
  for q,w in wat:o.append(stroke(d(q),M['ink'],w*S+5));o.append(stroke(d(q),M['woad'],w*S));o.append(stroke(d(q),'#fff',1.4,'10 8',.35))
  for q,w in rd:o.append(stroke(d(q),M['ink'],w*S*.8+4,'8 2',.75,'butt'));
  for q,w in rd:o.append(stroke(d(q),M['card'],w*S*.8));o.append(stroke(d(q),M['ochre'],2,'9 7',.9))
  for p in sat.pat:
    if not inn([(p[1],p[2])]):continue
    t=int(p[0]);r_=rect(p)
    if t==3:o.append(fill(r_,'weld',0,.55))
    if t in(5,):o.append(fill(r_,'woad'))
    if t==13:o.append(fill(r_,'verdigris',2.4,.85))
    if t in(10,11):o.append(f'<path d="{r_}" fill="{M["card"]}" stroke="{M["ink"]}" stroke-width="2.4" stroke-dasharray="7 1.2"/><path d="{r_}" fill="{M["weld"]}" opacity=".3"/>')
    if t==12:o.append(fill(r_,'buff',2))
    if t==1:o.append(fill(r_,'verdigris',1.6,.8));g=loc(p[1],p[2],p[5]);o+=[stroke(d([g(-p[3],v),g(p[3],v)]),M['card'],1.8) for v in np.arange(-p[4]+1.6,p[4]-.5,1.7)]
  for w in sat.wal:
    if w[4]==5 and inn([w[:2]]):o.append(stroke(d([w[:2],w[2:4]]),M['ink'],w[5]*S+4,cap='butt')+stroke(d([w[:2],w[2:4]]),M['ochre'],w[5]*S,'3 1.4',cap='butt'))
  # Enclosures
  done=[]
  for e in L:
    if e[0]=='hecke':o.append(stroke(d(e[1]),M['ink'],12)+stroke(d(e[1]),M['verd'],8)+stroke(d(e[1]),M['weld'],3,'.1 7'))
    if e[0]=='wall':o.append(stroke(d(e[1]),M['ochre'],15,'3 2',.9,'butt')+stroke(d(e[1]),M['ink'],8)+stroke(d(e[1]),M['verd'],5))
  for w in sat.wal:
    if not inn([w[:2]]):continue
    p=d([w[:2],w[2:4]])
    if w[4]==0:o.append(stroke(p,M['madder'],2.6)+stroke(p,M['ink'],8 if w[6]<2 else 11,'1.6 4.4',1,'butt'))
    if w[4]==2:k=max(5,w[5]*S);o.append(stroke(p,M['ink'],k+4)+stroke(p,M['card'],k,'6 1','1'))
  # Churchyard: crosses and charnel house
  for u,v in((-17,-3),(-13,-10),(-6,-13),(7,-12),(13,-5),(18,1),(14,6),(2,13),(-16,6),(8,-17),(-9,-17)):
    x,y=pp((C0[0]+u,C0[1]+v));o.append(stroke(f'M{x:.0f} {y+9:.0f}V{y-9:.0f}M{x-6:.0f} {y-3:.0f}H{x+6:.0f}',M['card'],7,op=.8)+stroke(f'M{x:.0f} {y+9:.0f}V{y-9:.0f}M{x-6:.0f} {y-3:.0f}H{x+6:.0f}',M['madder'],3.2))
  x,y=pp((C0[0]+9,C0[1]+15.8));x=round(x);y=round(y);o.append(fill(f'M{x-11} {y+12}V{y-2}H{x+11}V{y+12}Z','cream',2)+fill(f'M{x-15} {y}L{x-8} {y-13}H{x+8}L{x+15} {y}Z','madder',2)+f'<path d="M{x-3} {y+12}v-7h6v7Z" fill="{M["ink"]}"/>')
  # Standing motifs from back to front
  st=[];used=[]
  for e in L:
    if e[0] in('tower','hall','haus','ruin'):
      x,y=pp(e[1:3]);k={'tower':('tower',e[3]*S/52*1.15,46),'hall':('hall',e[3]*S/120*1.35,36),'haus':('cottage',e[3]*S/68*1.1,22),'ruin':('ruin',e[3]*S/70,26)}[e[0]];st.append((y+k[2]*k[1]*.5,x,*k[:2]));used.append(e[1:3])
  for b in sat.bld:
    if any(math.dist(b[:2],q)<1 for q in used) or not inn([b[:2]]) :continue
    if math.dist(b[:2],C0)<20:continue
    if b[7]==4:continue
    if any(z[2]=='tower' or z[2]=='hall' for z in st) and 0:continue
    x,y=pp(b);s=max(.42,b[2]*S/68*.85);st.append((y+11*s,x,'barn',s))
  x,y=pp(C0);st.append((y+30,x-4,'church',.9))
  bl=[(q[1],q[0]) for q in st]
  for t in T:
    if t[3]<3.4 or not inn([t[:2]]) or math.dist(t[:2],C0)<25:continue
    x,y=pp(t);big=t[3]>7;s=(.30 if big else .17)+t[2]*.022
    if big and random.Random(int(x)).random()<.35:continue
    if any(abs(x-a)<34 and -20<y-b<46 for a,b in bl):continue
    st.append((y+20*s,x,'tree2' if big else 'tree',s))
  for y,x,k,s in sorted(st):o.append(f'<g transform="translate({x:.0f} {y:.0f}) scale({s:.2f})">{M[k]}</g>')
  def txt(t,x,y,sz,it=0):return f'<text x="{x:.0f}" y="{y:.0f}" font-family="Lora" font-size="{sz}" {"font-style=%sitalic%s"%(chr(34),chr(34)) if it else ""} font-weight="700" text-anchor="middle" fill="{M["ink"]}" stroke="{M["card"]}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">{t}</text>'
  x,y=pp(pt(463,738));o.append(txt('Haus Düssel',x,y,34));x,y=pp(pt(390,729));o.append(txt('St. Maximin',x-4,y-6,26))
  for i,(a,b) in enumerate(((354,631),(405,623),(457,617))):x,y=pp(pt(a,b));o.append(txt(f'Hof {i+1}',x,y+8,24,1))
  o.append(f'<path d="M0 0H{VB}V{VB}H0Z" fill="url(#lin)"/></svg>');open(OUT+f'karte-{n:02d}.svg','w').write(''.join(o))
VAR=[(1,'saal','flecht',11,{}),(2,'turm','misch',12,{}),(3,'ringmauer','gemeinsam',13,dict(W=36,Hh=33,m=8,hw=12,hh=11.5)),(4,'bau','flecht',14,{}),(5,'holz','wall',15,dict(hw=9,hh=9)),
(6,'weiher','hecke',16,dict(W=41,Hh=36,m=14,hw=10,hh=9.5,mi=7)),(7,'trocken','misch',17,dict(m=6)),(8,'arm','wuest',18,dict(W=28,Hh=25,m=5,hw=8,hh=7,mi=4)),(9,'rund','offen',19,dict(shape='rund',W=35,Hh=32)),(10,'hof','flecht',20,dict(W=30,Hh=27,m=5.5))]
if __name__=='__main__':
  want=[int(z) for z in sys.argv[1:]]
  for v in VAR:
    if not want or v[0] in want:V(*v[:4],**v[4])
