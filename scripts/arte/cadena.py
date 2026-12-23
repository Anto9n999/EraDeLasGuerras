"""Cadena de arte: crear (gen.py) -> revisar y arreglar -> juzgar -> (volver a empezar o aprobar). Estado por dibujo en estado/<id>.json; cada uno en su archivo para que varios agentes no se pisen.
  python cadena.py ver                       cuántos hay en cada paso
  python cadena.py lote revisar|juzgar N [prefijo,prefijo]   siguientes N ids en ese paso
  python cadena.py hoja sal.png Z C id...    hoja ampliada (Z por píxel, C columnas) con los retoques puestos (retratos 128, fig_ 256x480 y salas/escenas)
  python cadena.py rejilla sal.png id:x,y:x,y ...   ojos ampliados con coordenadas, SIN retoque (x,y = centro de cada ojo en píxeles de 128)
  python cadena.py ojos id color x,y,ancho,alto,blanco x,y,ancho,alto,blanco    pone los ojos (color: violeta magenta ambar brasa azul celeste hielo verde jade turquesa oro castano pizarra gris)
  python cadena.py limpia id x0,y0,x1,y1,claridad[,#color] ...   tapa píxeles más oscuros que claridad (0-1) dentro de la caja con tono de piel (o color)
  python cadena.py pinta id x,y,ancho,alto,#color ...   pinta cajas de un color exacto, lo último de todo (SUMA a lo ya pintado; `pinta id borrar` empieza de cero)
  python cadena.py hueco id x,y ...          (solo fig_) vacía el fondo blanco encerrado que toca ese punto, p. ej. entre brazo y cuerpo
  python cadena.py zona sal.png id x0,y0,x1,y1   amplía una zona ya retocada con coordenadas y saca sus colores en hexadecimal
  python cadena.py revisado id "nota"        pasa al juez
  python cadena.py aprobado id               fin
  python cadena.py arreglar id "qué falla"   el juez lo devuelve al revisor
  python cadena.py rehacer id semilla "motivo" ["texto nuevo completo"]   se vuelve a dibujar (guarda el viejo en viejo/)"""
import sys,os,json,glob,time
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
def lee(f,d): return json.load(open(f)) if os.path.exists(f) else d
def pon(f,o): t=f'{f}.{os.getpid()}.t'; json.dump(o,open(t,'w'),ensure_ascii=False); os.replace(t,f)
def est(i): return lee(f'estado/{i}.json',{'paso':'revisar','vueltas':0,'notas':[]})
def paso(i,p,nota=''):
    e=est(i); e['paso']=p; e['t']=time.time()
    if nota: e['notas'].append(f'{p}: {nota}')
    pon(f'estado/{i}.json',e)
def lista():
    L=lee('pendiente.json',[]); C={os.path.basename(f)[:-5]:lee(f,{}) for f in glob.glob('cambios/*.json')}
    return [{**q,**C.get(q['id'],{})} for q in L]+[c for k,c in C.items() if k not in {q['id'] for q in L}]
def dibujo(i,piel=True):
    from voto import voto; from ojos import retocar
    f=f'crudo/{i}.png'; h=f'hecho_voto/{i}.png'; m=os.path.getmtime(f)
    if i.startswith('fig_'): from figuras import figura; return figura(i[4:])[0]
    W,H=(1152,600) if i.startswith('sala_') else (576,228)   # las salas, más altas, para que quepan las figuras
    if i.startswith(('sala_','esc_','lam_')):
        from recorte import recorta; h=f'hecho_esc/{i}.png'
        if not os.path.exists(h) or os.path.getmtime(h)<m: voto(recorta(Image.open(f),W,H),W,H,64,False,1.12)[0].convert('RGB').save(h)
        e=lee(f'ojos_d/{i}.json',{}); o=Image.open(h).convert('RGB')   # retoques de escenas: cambia [x0,y0,x1,y1,de,a] y pinta [x,y,ancho,alto,color]
        if e:
            import numpy as np; D=np.array(o); q=lambda t:[int(t[k:k+2],16) for k in(1,3,5)]
            for x0,y0,x1,y1,de,a in e.get('cambia',[]): Z=D[y0:y1,x0:x1]; Z[(Z==q(de)).all(2)]=q(a)
            for x,y,w,t,k in e.get('pinta',[]): D[y:y+t,x:x+w]=q(k)
            o=Image.fromarray(D)
        return o
    if not os.path.exists(h) or os.path.getmtime(h)<m: voto(Image.open(f),128,128)[0].save(h)
    r=retocar(i,Image.open(h))
    if piel and i.startswith(('dama_','norte_')):   # norma de piel por rango (piel.py)
        from piel import aclara,cambio; import numpy as np
        if cambio(i): r=Image.fromarray(aclara(i,np.array(r.convert('RGB'))))
    return r
def hoja(sal,Z,C,I):
    D=[dibujo(i) for i in I]; w=max(d.width for d in D)*Z; h=max(d.height for d in D)*Z+14; from PIL import ImageDraw
    o=Image.new('RGB',(C*w,(len(I)+C-1)//C*h),'#c8b890'); g=ImageDraw.Draw(o)
    for k,(i,d) in enumerate(zip(I,D)):
        z=d.convert('RGBA').resize((d.width*Z,d.height*Z),0); o.paste(z,(k%C*w,k//C*h+14),z); g.text((k%C*w+3,k//C*h+1),i,fill='black')
    o.save(sal)
if __name__=='__main__':
    a=sys.argv[1:]; c=a[0] if a else ''
    if c in('','ayuda'): print(__doc__)
    elif c=='ver':
        from collections import Counter; q=[x['id'] for x in lista()]; hay=[i for i in q if os.path.exists(f'crudo/{i}.png')]; print('por dibujar',len(q)-len(hay),dict(Counter(est(i)['paso'] for i in hay)))
    elif c=='lote':
        P=tuple(a[3].split(',')) if len(a)>3 else ('',); print(' '.join([i for i in (x['id'] for x in lista()) if i.startswith(P) and os.path.exists(f'crudo/{i}.png') and est(i)['paso'] in ((a[1],'arreglar') if a[1]=='revisar' else (a[1],))][:int(a[2])]))
    elif c=='hoja': hoja(a[1],int(a[2]),int(a[3]),a[4:])
    elif c=='rejilla':
        from rejilla import rej; L=[(s.split(':')[0],*[tuple(map(int,p.split(','))) for p in s.split(':')[1:]]) for s in a[2:]]; [dibujo(l[0]) for l in L]; rej(a[1],L)
    elif c=='ojos': e=lee(f'ojos_d/{a[1]}.json',{}); e['ojos']=[a[2],*[list(map(int,s.split(','))) for s in a[3:]]]; pon(f'ojos_d/{a[1]}.json',e)
    elif c=='limpia':
        e=lee(f'ojos_d/{a[1]}.json',{}); e['limpia']=[(lambda v:[*map(int,v[:4]),float(v[4]),v[5] if len(v)>5 else None])(s.split(',')) for s in a[2:]]; pon(f'ojos_d/{a[1]}.json',e)
    elif c=='pinta':
        e=lee(f'ojos_d/{a[1]}.json',{}); e['pinta']=[] if a[2]=='borrar' else e.get('pinta',[])+[(lambda v:[*map(int,v[:4]),v[4]])(s.split(',')) for s in a[2:]]; pon(f'ojos_d/{a[1]}.json',e)
    elif c=='hueco': e=lee(f'ojos_d/{a[1]}.json',{}); e['hueco']=[list(map(int,s.split(','))) for s in a[2:]]; pon(f'ojos_d/{a[1]}.json',e)
    elif c=='zona':
        from PIL import ImageDraw; x0,y0,x1,y1=map(int,a[3].split(',')); d=dibujo(a[2]).convert('RGB').crop((x0,y0,x1,y1)); Z=max(8,min(48,1100//(x1-x0),800//(y1-y0))); o=Image.new('RGB',((x1-x0)*Z+26,(y1-y0)*Z+14),'#222'); o.paste(d.resize((d.width*Z,d.height*Z),0),(26,14)); g=ImageDraw.Draw(o)
        for x in range(x0,x1,2): g.text((26+(x-x0)*Z+2,1),str(x),fill='white')
        for y in range(y0,y1): g.text((2,14+(y-y0)*Z+2),str(y),fill='white')
        o.save(a[1])
        if (x1-x0)*(y1-y0)<=400:
            for y in range(y1-y0): print(y0+y,' '.join('%02x%02x%02x'%d.getpixel((x,y)) for x in range(x1-x0)))
    elif c=='revisado': paso(a[1],'juzgar',a[2] if len(a)>2 else '')
    elif c=='aprobado': paso(a[1],'aprobado')
    elif c=='arreglar': paso(a[1],'arreglar',a[2])
    elif c=='rehacer':
        i=a[1]; e=est(i); q=next(x for x in lista() if x['id']==i); q={**q,'seed':int(a[2])}
        if len(a)>4: q['prompt']=a[4]
        if os.path.exists(f'crudo/{i}.png'): os.rename(f'crudo/{i}.png',f"viejo/{i}_{int(time.time())}.png")
        for f in(f'hecho_voto/{i}.png',f'hecho_esc/{i}.png',f'ojos_d/{i}.json'):
            if os.path.exists(f): os.remove(f)
        pon(f'cambios/{i}.json',q); e['vueltas']+=1; pon(f'estado/{i}.json',e); paso(i,'revisar','rehacer: '+a[3])
    else: print(__doc__)
