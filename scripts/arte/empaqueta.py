# crudo/*.png -> public/arte/retratos.webp + láminas + src/render/arteIndice.json
import json,glob,os,sys; from voto import *; from ojos import retocar; from recorte import recorta; from PIL import Image
R='/home/user/EraDeLasGuerras/'; os.makedirs(R+'public/arte',exist_ok=True); os.makedirs('hecho_voto',exist_ok=True)
VIL={'gorrak':'Gorrak Colmillo Rojo','barbanegra':'Barbanegra el Desollador','sombra':'Sombra Verde, rey de los saqueadores','alquitran':'Capitán Alquitrán','kharn':'Kharn Máscara de Hollín','rask':'Rask, corsario de Mordaunt','vexilo':'Legado Magno Vexilo','engranaje':'General Engranaje, mano del Rey Relojero',
 '=act_ceniza_gharr':'Gharr Tizón, el caudillo','=act_laton_capataz':'Capataz mayor Ferrus','=act_brea_baron':'Barón Graso','=act_eter_archimago':'Archimago Vesper','=act_tormenta_vharos':'Vharos el Trueno','=act_draconis_ignaroth':'Emperador Ignaroth','=act_legion_tribuno':'Tribuno Varro'}
OTRO=json.load(open('elegidos.json')) if os.path.exists('elegidos.json') else {}   # id -> otro crudo mejor
def clave(i):
    b,_,e=i.partition('.'); q=b.split('_',1)
    k={'dama':'dama:','norte':'norte:','corte':'corte:','hijo':'hijo:','saga':'saga:','padre':'padre:','heroe':'heroe:','dios':'dios:'}.get(q[0]) if len(q)>1 else None
    k=k+q[1] if k else 'arcana' if b=='arcana' else b[4:].replace('_',':',1) if b.startswith('act_') else 'vil:'+VIL[q[1]] if b.startswith('vil_') else None
    return k and k+('#'+e if e else '')
ids=sorted({os.path.basename(f)[:-4] for f in glob.glob('crudo/*.png') if '.tmp' not in f and '/t_' not in f}); SIN=(*(os.environ.get('SIN') or '-').split(','),'rey_','ico_'); ids=[i for i in ids if not i.startswith(SIN)]; import cadena; ENCOLA={q['id'] for q in cadena.lista()}; ids=[i for i in ids if cadena.est(i)['paso']=='aprobado' or not os.path.exists(f'estado/{i}.json') and i not in ENCOLA]; M={}   # solo lo que el juez ha aprobado (o lo de antes de la cadena)   # SIN=corte_,fig_ deja fuera lo que aún no está repasado
for i in ids:
    if '.' in i: continue   # decision del usuario (24-12-2026): sin caras con expresion, el animo va en un globito
    if i.startswith(('lam_','esc_','sala_','fig_')) or i in OTRO.values() or i[-1] in '23' and i[:-1] in ids and not i.startswith('hijo_'): continue
    M[clave(i)]=OTRO.get(i,i) if os.path.exists(f"crudo/{OTRO.get(i,i)}.png") else (i+'2' if os.path.exists(f'crudo/{i}2.png') else i)
if 'saga_rey' in ids: M['rey']='saga_rey'
for a,n in VIL.items():
    if a[0]=='=' and a[1:] in ids: M['vil:'+n]=a[1:]
T=128
def celda(i):
    h=f'hecho_voto/{i}.png'
    if not os.path.exists(h) or os.path.getmtime(h)<max(os.path.getmtime(f'crudo/{i}.png'),os.path.getmtime('voto.py')): voto(Image.open(f'crudo/{i}.png'),T,T)[0].save(h)
    from cadena import dibujo
    return dibujo(i) if i.startswith(('dama_','norte_')) else retocar(i,Image.open(h))   # princesas: con la norma de piel (piel.py)
ks=sorted(M); C=8; H=Image.new('RGB',(C*T,(len(ks)+C-1)//C*T))
for n,k in enumerate(ks): H.paste(celda(M[k]),(n%C*T,n//C*T))
H.save(R+'public/arte/retratos.webp',lossless=True,quality=100,method=6)
L=[]
W2,H2=[int(x) for x in (os.environ.get('LAM') or '576x228').split('x')]
for i in ids:
    if '.' in i: continue   # decision del usuario (24-12-2026): sin caras con expresion, el animo va en un globito
    if i.startswith(('lam_','esc_','sala_')):
        L.append(i); d=R+f'public/arte/{i}.webp'
        if os.path.exists(d) and os.path.getmtime(d)>max(os.path.getmtime(q) for q in(f'crudo/{OTRO.get(i,i)}.png',f'ojos_d/{i}.json') if os.path.exists(q)) and 'LAM' not in os.environ: continue
        y=f'hecho_esc/{i}.png'   # ya convertida en la hoja de repaso
        if i not in OTRO and 'LAM' not in os.environ and os.path.exists(y) and os.path.getmtime(y)>max(os.path.getmtime(f'crudo/{i}.png'),os.path.getmtime('voto.py')): cadena.dibujo(i).save(d,lossless=True,quality=100,method=6); continue
        im=Image.open(f'crudo/{OTRO.get(i,i)}.png'); W3,H3=(640,360) if i=='esc_portada' else (1152,600) if i.startswith('sala_') else (W2,H2); voto(recorta(im,W3,H3),W3,H3,64,False,1.12)[0].convert('RGB').save(R+f'public/arte/{i}.webp',lossless=True,quality=100,method=6)
L=sorted(set(L)|{os.path.basename(f)[:-5] for f in glob.glob(R+'public/arte/*.webp') if os.path.basename(f).startswith(('lam_','esc_','sala_'))})   # las ya publicadas siguen aunque aquí no esté su crudo
from figuras import todas; FG,FC=([],8) if 'fig_' in SIN else todas(R)
import hashlib; ver=lambda f:hashlib.md5(open(f,'rb').read()).hexdigest()[:8] if os.path.exists(f) else ''
_j=R+'src/render/arteIndice.json'; _a=json.load(open(_j)); json.dump({**{k:_a[k] for k in('rey','vr') if k in _a},'v':ver(R+'public/arte/retratos.webp'),'vf':ver(R+'public/arte/figuras.webp'),'cols':C,'figCols':FC,'figuras':FG,'retratos':ks,'laminas':L},open(R+'src/render/arteIndice.json','w'),ensure_ascii=False,indent=0)
print(len(ks),'retratos',len(L),'laminas',os.popen(f'du -sh {R}public/arte').read())
