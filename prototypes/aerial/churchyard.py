import variants as var,cv2,numpy as np
from PIL import Image
from layout import C0,OUT
var.V(*var.VAR[0][:4],**var.VAR[0][4])
s=var.sat;im=s.render(C0[0]-32,C0[1]+30,2560,2400,.025);im=cv2.resize(im,(1280,1200),interpolation=cv2.INTER_AREA);Image.fromarray(s.post(cv2.GaussianBlur(im,(0,0),.8))).save(OUT+'kirchhof-nah.jpg',quality=90)
