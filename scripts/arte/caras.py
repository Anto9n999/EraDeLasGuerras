import sys,cadena as c; from PIL import Image
I=sys.argv[2:]; o=Image.new('RGB',(3*516,(len(I)+2)//3*412))
for k,i in enumerate(I): o.paste(c.dibujo('padre_'+i).convert('RGB').crop((32,26,96,77)).resize((512,408),0),(k%3*516,k//3*412))
o.save(sys.argv[1])
