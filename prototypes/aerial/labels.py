# Place names and the Kölnische Landstraße over the big images. Run layout.py F3 first.
from layout import OUT
import layout as sat,cairocffi as ca,numpy as np,cv2,math
from PIL import Image;Image.MAX_IMAGE_PIXELS=None
SERIF='Source Serif 4' ; import subprocess
fam=subprocess.run(['fc-list',':','family'],capture_output=True,text=True).stdout
for f in('Alegreya','EB Garamond','Source Serif 4','Lora','DejaVu Serif'):
  if f in fam:SERIF=f;break
lines=[];
for i,q in enumerate(sat.d['lines']):
  if q['kind']=='strasse' and 'Landstraße' in q['name']:lines.append((q['name'],sat.wig(sat.chaikin(q['points']),2.2,90,i)))
riv=[sat.wig(sat.chaikin(q['points']),7,62,i) for i,q in enumerate(sat.d['lines']) if q['name']=='Düssel (Fluss)'][0]
PL=[('Düssel','„Dusele“',364390,5680759,1,1),('Schöller','„Scolie“',362385,5678897,1,1),('Gruiten','„Grutene“',360935,5677015,1,1),('Hof Krutscheid','',364356,5676956,0,1),
 ('Schlingensiepen','',363378,5680613,0,0),('Hänschesheide','',363237,5681500,0,0),('Schöllersheide','',361949,5679492,0,0),('Hahnenfurth','',363319,5679246,0,0),('Allerbaum','',362289,5680130,0,0)]
def make(src,out,x0,y0,res,W,k,dy,roadlab,rivlab,q=88,leg=None):
  im=np.array(Image.open(src).convert('RGB'));H=round(im.shape[0]*W/im.shape[1]);r=res*im.shape[1]/W;im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)
  a=np.dstack([im[...,::-1],np.full((H,W),255,np.uint8)]).copy(order='C');s=ca.ImageSurface.create_for_data(a,ca.FORMAT_ARGB32,W,H);c=ca.Context(s);c.set_line_join(ca.LINE_JOIN_ROUND);c.set_line_cap(ca.LINE_CAP_ROUND)
  P=lambda p:((p[0]-x0)/r,(y0-p[1])/r)
  def trace(p):
    c.new_path()
    for z in p:c.line_to(*P(z))
  def text(t,x,y,sz,st=0,w=1,col=(1,1,1),al=.5,halo=.75):
    c.select_font_face(SERIF,ca.FONT_SLANT_ITALIC if st else ca.FONT_SLANT_NORMAL,ca.FONT_WEIGHT_BOLD if w else ca.FONT_WEIGHT_NORMAL);c.set_font_size(sz*k);e=c.text_extents(t);c.new_path();c.move_to(x-e[4]*al,y);c.text_path(t);c.set_source_rgba(.07,.06,.03,halo);c.set_line_width(sz*k*.2);c.stroke_preserve();c.set_source_rgb(*col);c.fill();return e[4]
  def along(t,p,frac,sz,col,off,st=0,sp=.06):
    q_=[P(z) for z in p];q_=[z for z in q_];cum=[0]
    for u,v in zip(q_,q_[1:]):cum.append(cum[-1]+math.dist(u,v))
    ker=int(50*k);xs=np.interp(np.arange(0,cum[-1]),cum,[z[0] for z in q_]);ys=np.interp(np.arange(0,cum[-1]),cum,[z[1] for z in q_])
    if xs[-1]<xs[0]:xs,ys=xs[::-1],ys[::-1];frac=1-frac
    sg=sz*k*1.6;gx=cv2.GaussianBlur(xs[None].astype(np.float32),(0,0),sg,borderType=cv2.BORDER_REPLICATE)[0];gy=cv2.GaussianBlur(ys[None].astype(np.float32),(0,0),sg,borderType=cv2.BORDER_REPLICATE)[0]
    c.select_font_face(SERIF,ca.FONT_SLANT_ITALIC if st else ca.FONT_SLANT_NORMAL,ca.FONT_WEIGHT_BOLD);c.set_font_size(sz*k);adv=[c.text_extents(g)[4]+sz*k*sp for g in t];pos=frac*len(gx)-sum(adv)/2
    G=[]
    for g,ad in zip(t,adv):
      m=min(max(pos+ad/2,8),len(gx)-9);i=int(m);an=math.atan2(gy[i+7]-gy[i-7],gx[i+7]-gx[i-7]);G.append((g,gx[i],gy[i],an,ad));pos+=ad
    for ph in(0,1):
      for g,x,y,an,ad in G:
        c.save();c.translate(x,y);c.rotate(an);c.new_path();c.move_to(-ad/2,off*k);c.text_path(g)
        if ph:c.set_source_rgb(*col);c.fill()
        else:c.set_source_rgba(.07,.06,.03,.75);c.set_line_width(sz*k*.2);c.stroke()
        c.restore()
  for n,p in lines:
    trace(p);c.set_source_rgba(.22,.13,.04,.75);c.set_line_width(8.5*k);c.stroke();trace(p);c.set_source_rgb(1,.80,.36);c.set_line_width(5*k);c.stroke()
  main=[p for n,p in lines if n=='Kölnische Landstraße'][0];clip=[z for z in main if x0<=z[0]<=x0+W*r and y0-H*r<=z[1]<=y0]
  for t,f,off in roadlab:along(t,clip,f,29,(1,.87,.55),off)
  rc=[z for z in riv if x0<=z[0]<=x0+W*r and y0-H*r<=z[1]<=y0]
  for f,off in rivlab:along('Düssel',rc,f,25,(.74,.88,.95),off,1,.12)
  for n,o,x,y,big,ok in PL:
    X,Y=P((x,y))
    if not(20<X<W-20 and 20<Y<H-20):continue
    d=dy.get(n,(0,-34));X+=d[0]*k;Y+=d[1]*k;al=d[2] if len(d)>2 else .5
    text(n,X,Y,46 if big else 29,0 if ok else 1,1 if big or ok else 0,al=al,col=(1,1,1) if ok else (.93,.92,.86))
    if o:text(o,X,Y+27*k,24,1,0,al=al,col=(.95,.90,.76))
  # Legend and scale
  pad=26*k;rows=[('Ort',0,1,'Name vor 1350 belegt'),('Ort',1,0,'Name erst 1846 belegt')];bw,bh=425*k,184*k;bx,by=(leg*W if leg else pad),H-pad-bh
  c.new_path();c.rectangle(bx,by,bw,bh);c.set_source_rgba(.09,.08,.05,.74);c.fill()
  y=by+40*k
  for t,st,w,l in rows:text(t,bx+22*k,y,27,st,w,al=0,halo=0);text(l,bx+88*k,y,23,0,0,al=0,halo=0,col=(.93,.91,.84));y+=36*k
  c.move_to(bx+22*k,y-8*k);c.line_to(bx+70*k,y-8*k);c.set_source_rgb(1,.80,.36);c.set_line_width(5*k);c.stroke();text('Verlauf nach Karte von 1846',bx+88*k,y,23,0,0,al=0,halo=0,col=(.93,.91,.84))
  m=1000 if W*r>4000 else 250;L=m/r;y+=44*k;c.set_line_cap(ca.LINE_CAP_BUTT);c.set_source_rgb(1,1,1);c.set_line_width(3*k);X=bx+22*k;c.move_to(X,y-13*k);c.line_to(X,y-2*k);c.line_to(X+L,y-2*k);c.line_to(X+L,y-13*k);c.stroke();text('1 km' if m==1000 else '250 m',X+L+14*k,y,23,0,0,al=0,halo=0)
  s.flush();o=Image.fromarray(a[...,2::-1].copy());ex=Image.Exif();ex[270]=Image.open(src).getexif()[270];o.save(out,quality=q,subsampling=0,exif=ex);print(out,W,H,SERIF)

D={'Düssel':(-34,-66),'Schöller':(0,-52),'Gruiten':(-92,8,1),'Hof Krutscheid':(0,-26),'Schlingensiepen':(0,-20),'Hänschesheide':(18,8,0),'Hahnenfurth':(20,22,0),'Schöllersheide':(18,24,0),'Allerbaum':(26,22,0)}
make(OUT+'duessel-quadrat.jpg',OUT+'duessel-quadrat-beschriftet.jpg',359576,5682520,1,2712,1.6,D,[('Kölnische Landstraße',.24,-13),('Kölnische Landstraße',.72,-13)],[(.33,-10),(.60,-12)],leg=.42)
s=Image.open(OUT+'duessel-quadrat.jpg');s.crop((2624,420,5424,3220)).save(OUT+'_u.jpg',quality=95,subsampling=0,exif=s.getexif())
D|={'Düssel':(-6,-150),'Schlingensiepen':(30,8,0),'Hänschesheide':(30,10,0),'Allerbaum':(30,30,0)}
make(OUT+'_u.jpg',OUT+'duessel-umland-beschriftet.jpg',362200,5682100,1,2800,1.7,D,[('Kölnische Landstraße',.42,-14)],[(.52,-16)],leg=.60)
