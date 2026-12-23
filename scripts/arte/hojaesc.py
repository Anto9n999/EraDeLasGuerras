"""Hoja de repaso de escenas: python hojaesc.py salida.png desde hasta"""
import glob,sys,os; from voto import *
ids=sorted(os.path.basename(f)[:-4] for f in glob.glob('crudo/*.png') if os.path.basename(f).startswith(('lam_','esc_','sala_')) and '.tmp' not in f)[int(sys.argv[2]):int(sys.argv[3])]
o=Image.new('RGB',(1160,((len(ids)+1)//2)*230))
for k,i in enumerate(ids):
    os.makedirs('hecho_esc',exist_ok=True); h=f'hecho_esc/{i}.png'
    if not os.path.exists(h):
        im=Image.open(f'crudo/{i}.png'); w,hh=im.size; W,H=(640,360) if i=='esc_portada' else (576,228); a=round(w*H/W); y=max(0,(hh-a)//2); voto(im.crop((0,y,w,min(hh,y+a))),W,H,64,False,1.12)[0].convert('RGB').save(h)
    o.paste(Image.open(h).convert('RGB').crop((0,0,576,228)),(k%2*580,k//2*230))
o.save(sys.argv[1]); print(ids)
