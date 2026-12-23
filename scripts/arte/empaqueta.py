# crudo/*.png -> public/arte/retratos.webp + láminas + src/render/arteIndice.json
import json,glob,os,sys; from pix64 import *; from PIL import Image
R='/home/user/EraDeLasGuerras/'; os.makedirs(R+'public/arte',exist_ok=True); os.makedirs('hecho',exist_ok=True)
VIL={'gorrak':'Gorrak Colmillo Rojo','barbanegra':'Barbanegra el Desollador','sombra':'Sombra Verde, rey de los saqueadores','alquitran':'Capitán Alquitrán','kharn':'Kharn Máscara de Hollín','rask':'Rask, corsario de Mordaunt','vexilo':'Legado Magno Vexilo','engranaje':'General Engranaje, mano del Rey Relojero',
 '=act_ceniza_gharr':'Gharr Tizón, el caudillo','=act_laton_capataz':'Capataz mayor Ferrus','=act_brea_baron':'Barón Graso','=act_eter_archimago':'Archimago Vesper','=act_tormenta_vharos':'Vharos el Trueno','=act_draconis_ignaroth':'Emperador Ignaroth','=act_legion_tribuno':'Tribuno Varro'}
OTRO=json.load(open('elegidos.json')) if os.path.exists('elegidos.json') else {}   # id -> otro crudo mejor
def clave(i):
    b,_,e=i.partition('.'); q=b.split('_',1)
    k={'dama':'dama:','norte':'norte:','saga':'saga:','padre':'padre:','dios':'dios:'}.get(q[0]) if len(q)>1 else None
    k=k+q[1] if k else 'arcana' if b=='arcana' else b[4:].replace('_',':',1) if b.startswith('act_') else 'vil:'+VIL[q[1]] if b.startswith('vil_') else None
    return k and k+('#'+e if e else '')
ids=sorted({os.path.basename(f)[:-4] for f in glob.glob('crudo/*.png') if '.tmp' not in f and '/t_' not in f}); M={}
for i in ids:
    if i.startswith(('lam_','esc_')) or i in OTRO.values(): continue
    M[clave(i)]=OTRO.get(i,i) if os.path.exists(f"crudo/{OTRO.get(i,i)}.png") else i
if 'saga_rey' in ids: M['rey']='saga_rey'
for a,n in VIL.items():
    if a[0]=='=' and a[1:] in ids: M['vil:'+n]=a[1:]
FULL=(16,0,496,480)
def celda(i):
    h=f'hecho/{i}.png'
    if not os.path.exists(h) or os.path.getmtime(h)<max(os.path.getmtime(f'crudo/{i}.png'),os.path.getmtime('pix64.py')): p64(Image.open(f'crudo/{i}.png').crop(FULL if i.startswith('dios_') else REC),n=24).save(h)
    return Image.open(h).convert('RGB')
ks=sorted(M); C=16; H=Image.new('RGB',(C*64,(len(ks)+C-1)//C*64))
for n,k in enumerate(ks): H.paste(celda(M[k]),(n%C*64,n//C*64))
H.save(R+'public/arte/retratos.webp',lossless=True,quality=100,method=6)
L=[]
W2,H2=[int(x) for x in (os.environ.get('LAM') or '192x76').split('x')]
for i in ids:
    if i.startswith(('lam_','esc_')):
        im=Image.open(f'crudo/{OTRO.get(i,i)}.png'); w,h=im.size; hh=round(w*H2/W2); y=(h-hh)//2; p64(im.crop((0,max(0,y),w,min(h,y+hh))),W2,H2,40,False,1.12).convert('RGB').save(R+f'public/arte/{i}.webp',lossless=True,quality=100,method=6); L.append(i)
json.dump({'cols':C,'retratos':ks,'laminas':L},open(R+'src/render/arteIndice.json','w'),ensure_ascii=False,indent=0)
print(len(ks),'retratos',len(L),'laminas',os.popen(f'du -sh {R}public/arte').read())
