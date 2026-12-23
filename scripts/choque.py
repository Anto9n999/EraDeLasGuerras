"""Al fusionar main, si las dos sesiones cerraron la misma versión: python3 scripts/choque.py 0.99.NNN
Junta los apuntes (primero lo de main) y sube la mía al número siguiente."""
import re,sys
v=sys.argv[1]; a,n=v.rsplit('.',1); w=f'{a}.{int(n)+1}'
for p in ('apuntes/FASES.md','apuntes/LEEME_PRIMERO.md','apuntes/MAPA_MENTAL.html'):
    s=open(p).read()
    def f(m):
        o,t=m.group(1),m.group(2)
        if v not in o: return t+''.join(l for l in o.splitlines(1) if l not in t)
        o=''.join(l for l in o.splitlines(1) if v in l and l not in t).replace(v,w)
        if p.endswith('.html'): o=re.sub(r'^(\s+)(\d+) ·',lambda k:f'{k[1]}{int(k[2])+1} ·',o)
        return t+o
    open(p,'w').write(re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',f,s,flags=re.S))
s=open('package.json').read(); open('package.json','w').write(s.replace(f'"version": "{v}"',f'"version": "{w}"')); print(w)
