"""Hoja con las escenas que se digan: python uno.py salida.png id id…"""
import sys,os; from multiprocessing import Pool; from voto import *; from recorte import recorta
def c(i):
    h=f'hecho_esc/{i}.png'; W,H=(640,360) if i=='esc_portada' else (576,228)
    if not os.path.exists(h) or os.path.getmtime(h)<os.path.getmtime(f'crudo/{i}.png'): voto(recorta(Image.open(f'crudo/{i}.png'),W,H),W,H,64,False,1.12)[0].convert('RGB').save(h)
    return h
if __name__=='__main__':
    ids=sys.argv[2:]; hs=Pool(2).map(c,ids); o=Image.new('RGB',(1160,(len(ids)+1)//2*230))
    for k,h in enumerate(hs): o.paste(Image.open(h).convert('RGB').crop((0,0,576,228)),(k%2*580,k//2*230))
    o.save(sys.argv[1])
