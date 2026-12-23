import sys; from PIL import Image
Z=int(sys.argv[2]);C=int(sys.argv[3]);I=sys.argv[4:];w=128*Z;o=Image.new('RGB',(C*w,(len(I)+C-1)//C*w))
for k,i in enumerate(I): o.paste(Image.open(f'hecho_voto/{i}.png').convert('RGB').resize((w,w),0),(k%C*w,k//C*w))
o.save(sys.argv[1])
