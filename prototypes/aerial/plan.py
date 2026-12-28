# Schematic plan of Düssel. The kind of line says how certain a thing is.
import json,math,os
HERE=os.path.dirname(os.path.abspath(__file__));OUT=HERE+'/out/';os.makedirs(OUT,exist_ok=True)
# Buildings of today, optional: {"b": [[[east-364000, north-5680000], ...], ...]}. Not in the repo, see README.md
TODAY=HERE+'/input/today.json'
bg=json.load(open(TODAY)) if os.path.exists(TODAY) else None
X0,Y1,W=250,905,300;S=4;PX=W*S
LIGHT=dict(paper='#ffffff',map='#ffffff',hb='#e9e9e9',hl='#b9b9b9',road='#cfcfcf',ink='#1a1a1a',bel='#111111',ers='#b4491a',erg='#2b6a9b',erf='#f6e9a8',water='#9cc0dc',sub='#666666')
DARK=dict(paper='#1e142e',map='#0f051d',hb='#2b1f3d',hl='#574c6a',road='#574c6a',ink='#f6d5d0',bel='#f6d5d0',ers='#e7a75c',erg='#1ad4e0',erf='#45385b',water='#6fbaff',sub='#ceafa9')
PERS=[('1','Hermann von Schöller, 1182','pachtet den Hof vom Kölner Stift St. Gereon'),
('2','Gerhard von Düssel, 1298','erster Namensträger, Ordensritter in Horst an der Lippe'),
('3','Johann von Düssel, 1353','schenkt der Pfarrkirche ein Grundstück am Weiher'),
('–','Gerhard „aufm Eigen“, 12. Jahrhundert','gibt 4 Malter Getreide nach Werden. Hof unbekannt'),
('–','Pfarrer und Vikar, um 1300','im Liber valoris genannt, aber ohne Namen')]
def make(c,out,today=True):
  o=[];TOP=120;EXTRA=790 if today else 730
  def p(x,y):return(round((x-X0)*S,1),round((Y1-y)*S+TOP,1))
  def path(q,close=False,**k):
    k={a.replace('_','-'):v for a,v in k.items()};d='M'+'L'.join('%s %s'%p(*z) for z in q)+('Z' if close else '')
    o.append(f'<path d="{d}" '+' '.join(f'{a}="{v}"' for a,v in k.items())+'/>')
  def text(x,y,t,size=24,fill=None,anchor='start',weight='400',style='normal',halo=True):
    X,Y=p(x,y);h=f'stroke="{c["map"]}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"' if halo else ''
    for k,l in enumerate(t.split('\n')):
      if halo:o.append(f'<text x="{X}" y="{Y+k*size*1.15}" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}" font-style="{style}" fill="{c["map"]}" {h}>{l}</text>')
      o.append(f'<text x="{X}" y="{Y+k*size*1.15}" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}" font-style="{style}" fill="{fill or c["ink"]}">{l}</text>')
  loc=lambda x,y,a:(lambda u,v:(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a)))
  box=lambda f,u,v,w,h:[f(u-w/2,v-h/2),f(u+w/2,v-h/2),f(u+w/2,v+h/2),f(u-w/2,v+h/2)]
  # Today
  g=lambda P:[(230+a*.35714,920-b*.35714) for a,b in P]
  ST=[[(0,975),(60,890),(150,700),(210,550),(290,445),(315,455),(430,565),(455,580),(480,600),(740,640),(880,670),(980,645)],[(450,572),(478,560),(500,500),(512,430),(515,350),(480,230),(450,100),(455,0)],[(0,300),(100,360),(290,445)],[(315,450),(375,320),(345,110),(318,0)],[(515,358),(700,384),(722,230),(705,215),(622,205)],[(585,365),(612,190),(650,0)],[(0,762),(150,715),(240,735),(322,915),(318,980)],[(876,670),(870,730),(780,980)],[(20,330),(0,370)],[(0,478),(122,530)]]
  for w_,k_ in () if not today else((8.4,'road'),(7.4,'map')):
    for q in ST:path(g(q),fill='none',stroke=c[k_],stroke_width=round(w_*S,1),stroke_linejoin='round',stroke_linecap='round')
  for q in bg['b'] if today else []:path(q,True,fill=c['hb'],stroke=c['hl'],stroke_width=1.1)
  for q in ([(955,0),(885,205),(840,320),(740,640),(735,680),(728,905)],[(0,113),(48,170),(52,210),(80,265),(93,340),(118,385),(158,465),(200,497),(230,602),(320,690),(345,710),(435,747),(445,830),(456,980)],[(728,905),(630,955),(565,970),(550,980)]):
    path(g(q),fill='none',stroke=c['water'],stroke_width=3)
  E=dict(fill='none',stroke=c['ers'],stroke_width=3.4,stroke_dasharray='20 9')
  A=dict(stroke=c['erg'],stroke_width=2.8,stroke_dasharray='8 6')
  # Roads, inferred
  for q in ([(0,975),(60,890),(150,700),(210,550),(290,445),(315,455),(430,565),(455,580),(480,600),(740,640),(880,670)],[(440,572),(478,560),(500,500),(512,430),(515,350),(480,230),(450,100),(455,0)],[(0,300),(100,360),(290,445)],[(315,450),(375,320),(345,110),(318,0)]):
    path(g(q),**E)
  # Farms, added
  def house(f,u,v,w,h,posts=True):
    path(box(f,u,v,w,h),True,fill=c['erf'],**A)
    if posts:
      n=max(2,round(w/3.4))
      for i in range(n+1):
        for s in(-1,1):
          X,Y=p(*f(u-w/2+w*i/n,v+s*h*.24));o.append(f'<circle cx="{X}" cy="{Y}" r="2.6" fill="{c["erg"]}"/>')
  def farm(x,y,deg,rank,m=1,own=True):
    f=loc(x,y,math.radians(deg))
    if rank=='G':own and path(box(f,0,0,46,38),True,fill='none',**A);house(f,-4*m,10,26,7.4);house(f,m*15,-6,8,13,False);house(f,-m*14,-8,4.6,4.6,False);path(box(f,0,-12,12,8),True,fill='none',**A)
    if rank=='B':own and path(box(f,0,0,30,27),True,fill='none',**A);house(f,-3*m,6.5,17,7.4);house(f,m*9.5,-6,7,9,False);path(box(f,-m*7,-7,10,7),True,fill='none',**A)
    if rank=='K':own and path(box(f,0,0,20,17),True,fill='none',**A);house(f,0,3,10.5,5.8);path(box(f,-m*2,-4.7,9,4.4),True,fill='none',**A)
  F=[(311,801,-28,'G',1),(384,827,7,'B',1,False),(374.5,865,8,'B',-1,False),(424.5,826,-8,'K',1,False),(420,844,-8,'K',1,False),(346,719,-43,'B',1),(272,692,65,'K',1),(433,682,-8,'K',-1),(299,652,62,'B',-1)]
  for q in F:farm(*q)
  f=loc(388,800,math.radians(4));house(f,-4,0,12,6.4);path(box(f,11,-.5,8,8),True,fill='none',**A)
  # Neighbours share one fence line
  path([(365,792),(408,792),(403,809),(393.5,846),(386,884),(360,884),(365,846),(370,809)],True,fill='none',**A)
  path([(370,809),(403,809)],fill='none',**A);path([(365,846),(393.5,846)],fill='none',**A)
  path([(413,815),(437,818),(432,855),(406,852)],True,fill='none',**A);path([(409.6,834),(434.5,837)],fill='none',**A)
  # Churchyard
  cx,cy=386.5,757;rg=lambda t:(cx+22.5*math.cos(t)*(1+.03*math.sin(3*t)),cy+22.5*math.sin(t))
  full=[rg(math.radians(t)) for t in range(0,361,4)]
  path(full,True,**E);
  path([rg(math.radians(t)) for t in range(66,115,4)],fill='none',stroke=c['bel'],stroke_width=7)
  # Church
  a=math.radians(45);f=loc(386.5,756.5,a)
  path(box(f,0,0,12,13.4),True,fill=c['erf'],stroke=c['bel'],stroke_width=6)
  path(box(f,-8.8,0,5.6,5.6),True,fill=c['erf'],stroke=c['ers'],stroke_width=3.6)
  arc=lambda v,r:[f(6+r*math.cos(t),v+r*math.sin(t)) for t in [math.radians(k) for k in range(-90,91,10)]]
  for v,r in((0,2.9),(5.2,1.5),(-5.2,1.5)):path(arc(v,r),fill=c['erf'],stroke=c['ers'],stroke_width=3.6)
  # Hof zu Düssel, the lord's island in the south-west corner
  f=loc(449,748,math.radians(-8))
  o_,i_=[p(*z) for z in box(f,0,0,60,58)],[p(*z) for z in box(f,0,0,48,46)];D=lambda q:'M'+'L'.join('%s %s'%z for z in q)+'Z'
  o.append(f'<path d="{D(o_)}{D(i_)}" fill="{c["water"]}" fill-opacity=".28" fill-rule="evenodd"/>')
  path(box(f,0,0,60,58),True,fill='none',**A);path(box(f,0,0,48,46),True,**E);path(box(f,-9,26,4,7.5),True,fill=c['map'],**A)
  house(f,8,15,22,9);house(f,17.5,-5,8,22,False);house(f,2,-17.5,13,6.5,False);path(box(f,-17,-15.5,7.5,7.5),True,fill=c['erf'],stroke=c['erg'],stroke_width=5,stroke_dasharray='8 6')
  # People
  def mark(x,y,n):X,Y=p(x,y);o.append(f'<circle cx="{X}" cy="{Y}" r="19" fill="{c["bel"]}" stroke="{c["map"]}" stroke-width="4"/><text x="{X}" y="{Y+9}" font-size="25" font-weight="700" text-anchor="middle" fill="{c["map"]}">{n}</text>')
  mark(*f(-18,14),'1');mark(*f(-8,14),'2');mark(386.5,756.5,'3')
  # Grid
  for x in range(300,550,50):
    for y in range(650,905,50):
      X,Y=p(x,y);o.append(f'<path d="M{X-9} {Y}H{X+9}M{X} {Y-9}V{Y+9}" stroke="{c["sub"]}" stroke-width="1.4"/>')
  text(361,744,'St. Maximin',26,c['bel'],'end','700');
  text(456,785,'Hof zu Düssel',26,c['ers'],'middle','700')
  text(447,709,'Graben und Steinspeicher angenommen',19,c['erg'],'middle','400','italic')
  text(386,782.5,'Mauerrest',20,c['bel'],'middle','700')
  text(417,801,'Pfarrhof',20,c['erg'],'start','400','italic')
  text(311,826,'Großer Bauer',20,c['erg'],'middle','400','italic')
  text(505,700,'zur Furt durch\ndie Düssel',20,c['ers'],'start','400','italic')
  text(392,633,'Holzer Bach',20,c['water'],'start','400','italic')
  H=TOP+PX
  head=[]
  im=f'<rect width="{PX}" height="{H+EXTRA}" fill="{c["paper"]}"/><rect y="{TOP}" width="{PX}" height="{PX}" fill="{c["map"]}"/>'
  t=lambda x,y,s,z,f_=None,w=400:f'<text x="{x}" y="{y}" font-size="{z}" font-weight="{w}" fill="{f_ or c["ink"]}">{s}</text>'
  frame=f'<rect y="0" width="{PX}" height="{TOP}" fill="{c["paper"]}"/>'+t(24,54,'Düssel um 1300',42,None,700)+t(24,96,'Schematischer Plan'+(' auf dem heutigen Dorf' if today else '')+'. Rekonstruktion, kein Grabungsplan.',26,c['sub'])
  frame+=f'<rect y="{H}" width="{PX}" height="{EXTRA}" fill="{c["paper"]}"/><rect x="1" y="{TOP}" width="{PX-2}" height="{PX}" fill="none" stroke="{c["ink"]}" stroke-width="2"/>'
  frame+=f'<path d="M1140 {TOP+30}l20 62l-20 -13z" fill="{c["ink"]}"/><path d="M1140 {TOP+30}l-20 62l20 -13z" fill="none" stroke="{c["ink"]}" stroke-width="2"/>'+f'<text x="1140" y="{TOP+122}" font-size="26" font-weight="700" text-anchor="middle" fill="{c["ink"]}">N</text>'
  y=H-34;frame+=f'<rect x="24" y="{y-52}" width="240" height="68" fill="{c["map"]}"/><rect x="36" y="{y}" width="100" height="9" fill="{c["ink"]}"/><rect x="136" y="{y}" width="100" height="9" fill="{c["map"]}" stroke="{c["ink"]}" stroke-width="1.5"/>'+''.join(f'<text x="{36+k*4}" y="{y-10}" font-size="22" text-anchor="{an}" fill="{c["ink"]}">{l}</text>' for k,l,an in((0,'0','start'),(25,'25','middle'),(50,'50 m','middle')))
  L=[(f'stroke="{c["bel"]}" stroke-width="6"','Belegt: altes Langhaus und Mauerrest, Lage ungefähr'),(f'stroke="{c["ers"]}" stroke-width="4" stroke-dasharray="20 9"','Erschlossen: Turm, Apsiden, Kirchhof, Hof, Wege'),(f'stroke="{c["erg"]}" stroke-width="3" stroke-dasharray="8 6"','Ergänzt: Häuser, Zäune, Gärten, Gräben. Frei angenommen'),(f'stroke="{c["hl"]}" stroke-width="12"','Heute: Gebäude, Straßen, Bäche') if today else (f'stroke="{c["water"]}" stroke-width="4"','Bäche: heutiger Lauf')]
  for i,(s,l) in enumerate(L):yy=H+46+i*46;frame+=f'<path d="M24 {yy-9}H124" {s}/>'+t(146,yy,l,27)
  y=H+256;frame+=t(24,y,'Belegte Personen',30,None,700)
  for i,(n,a_,b_) in enumerate(PERS):
    yy=y+50+i*70
    frame+=(f'<circle cx="43" cy="{yy+4}" r="19" fill="{c["bel"]}"/><text x="43" y="{yy+13}" font-size="25" font-weight="700" text-anchor="middle" fill="{c["paper"]}">{n}</text>' if n!='–' else f'<circle cx="43" cy="{yy+4}" r="18" fill="none" stroke="{c["sub"]}" stroke-width="2" stroke-dasharray="6 5"/>')+t(80,yy,a_,26,None,700)+t(80,yy+31,b_,25,c['sub'])
  y+=50+len(PERS)*70+18
  frame+=t(24,y,'Nummer: Person mit diesem Ort verbunden, nicht unbedingt dort wohnhaft. Ohne Nummer: Stelle unbekannt.',19,c['sub'])+t(24,y+29,'Kreuze alle 50 m, EPSG:25832. Mitte: Ost 364400, Nord 5680755. Personen aus zweiter Hand, ungeprüft.',19,c['sub'])
  if today:frame+=t(24,y+58,'Hintergrund: © BKG 2026, dl-de/by-2-0, TopPlusOpen, verändert. Datenquellen:',19,c['sub'])+t(24,y+84,'https://sgx.geodatenzentrum.de/web_public/Datenquellen_TopPlus_Open.pdf',19,c['sub'])
  open(OUT+out+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {PX} {H+EXTRA}" width="{PX}" height="{H+EXTRA}" font-family="DejaVu Sans, Verdana, sans-serif">{im}{"".join(o)}{frame}</svg>')
make(LIGHT,'plan-duessel-hell',bg is not None);make(DARK,'plan-duessel-dunkel',bg is not None)
