"""Quita los márgenes negros que a veces deja el dibujo y recorta a la proporción pedida."""
import numpy as np
def recorta(im,W,H):
    im=im.convert('RGB'); L=np.asarray(im.convert('L')).astype(float); w,h=im.size
    osc=lambda v:v.mean()<9 and np.percentile(v,95)<24
    a=0; b=w; c=0; d=h
    while a<w*.09 and osc(L[:,a]): a+=1
    while b>w*.91 and osc(L[:,b-1]): b-=1
    while c<h*.08 and osc(L[c]): c+=1
    while d>h*.92 and osc(L[d-1]): d-=1
    if a: a+=3
    if b<w: b-=3
    if c: c+=3
    if d<h: d-=3
    ww,hh=b-a,d-c; n=round(ww*H/W)
    if n<=hh: y=c+(hh-n)//2; return im.crop((a,y,b,y+n))
    m=round(hh*W/H); x=a+(ww-m)//2; return im.crop((x,c,x+m,d))
