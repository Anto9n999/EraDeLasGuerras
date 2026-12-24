import cadena as c,sys
from PIL import Image,ImageDraw
P=sys.argv[1:];W=362;o=Image.new('RGB',(4*W,((len(P)+3)//4)*620),'#222');g=ImageDraw.Draw(o)
for k,I in enumerate(P):
    i,_,d=I.partition(':'); D=int(d or 0); X,Y=k%4*W,k//4*620;im=c.dibujo(i).convert('RGB'); o.paste(im.crop((36,30+D,96,66+D)).resize((360,216),0),(X,Y)); o.paste(im.resize((384,384),0).crop((12,0,372,384)),(X,Y+232)); g.text((X+4,Y+236),i,fill='white')
    for a in range(0,60,10): g.text((X+a*6,Y+218),str(36+a),fill='white')
    for b in range(0,36,6): g.text((X,Y+b*6),str(30+D+b),fill='red')
o.save('s.png')
