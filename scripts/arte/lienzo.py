"""Prepara las figuras: lienzo con el retrato arriba y texto para completar el cuerpo. uso: lienzo.py  -> actualiza pendiente.json"""
import re,os,glob,shutil; import cadena as c; from PIL import Image; from figuras import ESC,X0,Y0
W=640; S=int(128*ESC)
FONDOS={'mint green':(150,226,196),'pink':(244,170,214),'light blue':(150,196,246),'light yellow':(246,232,130)}
def fondo(r):   # el color que menos aparece en el personaje (centro del retrato y hombros)
    import numpy as np; A=np.array(r.resize((128,128))).astype(int); m=np.zeros((128,128),bool); m[8:100,34:94]=True; m[92:,16:112]=True; P=A[m]; t=lambda v:v-v.mean(-1,keepdims=True)
    return min(FONDOS,key=lambda k:((np.abs(t(P)-t(np.array(FONDOS[k],float))).max(1)<26)&(np.abs(P-np.array(FONDOS[k])).max(1)<70)).sum())
def entrada(q,semilla=5):
    i=q['id']; nino='_nino' in i or '_nina' in i; H=960 if nino else 1200; n=q.get('retrato') or q['ref'].split('/')[-1][:-4]
    r=Image.open(f'crudo/{n}.png').convert('RGB').resize((S,S),Image.LANCZOS); f=fondo(r); o=Image.new('RGB',(W,H),FONDOS[f]); o.paste(r,(round(X0*ESC),round(Y0*ESC))); os.makedirs('lienzo',exist_ok=True); o.save(f'lienzo/{i}.png')
    ropa=q.get('ropa') or re.search(r'wearing (.*?)\. ',q['prompt'])[1]; pos=q.get('pos') or re.search(r'graceful pose, (.*?), wearing',q['prompt'])[1]
    if nino: ropa=ropa+(', long sleeves, dress down to the ankles, simple brown leather ankle boots, no socks' if '_nina' in i and 'ankle boots' not in ropa else ''); prop='Natural proportions of a seven year old child, slim'
    else: prop='Slender elegant adult proportions, narrow waist and shoulders, very long legs, tall'
    t=f"Complete this picture downwards: keep the head, face, hair, colours and shoulders of the character exactly where they are and exactly as they are, same size, and draw the missing rest of the body below, down to the feet, on the empty {f} area. Remove the square background behind the character: everything around the character, also between the arms and the body, is plain flat {f}. One single full body character, {pos}, only two hands, wearing {ropa}. The clothes continue those of the picture with the same colours; skirts and gowns reach the ankles. {prop}, correct hands. Clean pixel art game sprite, large flat colour areas, few broad folds, plain trims without tiny patterns, clean cel shading, smooth continuous dark outline, no noise, no shadow on the ground. No text."
    return {'id':i,'prompt':t,'w':W,'h':H,'seed':semilla,'ref':f'lienzo/{i}.png','retrato':n,'ropa':ropa,'pos':pos}
