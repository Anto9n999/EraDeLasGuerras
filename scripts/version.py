# Cierra una version: python3 scripts/version.py 0.99.NNN "texto" "texto mapa mental" (desde la raiz del repo).
import sys,re
v,txt,mapa=sys.argv[1],sys.argv[2],sys.argv[3]
p='package.json';s=open(p).read();s=re.sub(r'"version": "[^"]+"',f'"version": "{v}"',s,1);open(p,'w').write(s)
for p in ['apuntes/LEEME_PRIMERO.md','apuntes/FASES.md']:
  s=open(p).read();idx=[m.start() for m in re.finditer(r'^- v0\.99\.\d+:',s,re.M)];i=idx[-1] if p.endswith('FASES.md') else max(idx)
  # insert after last version line in the block containing the most recent
  j=s.index('\n',i);s=s[:j+1]+f"- v{v}: {txt}\n"+s[j+1:];open(p,'w').write(s)
p='apuntes/MAPA_MENTAL.html';L=open(p).read().split('\n')
k=max(i for i,l in enumerate(L) if re.match(r'\s+\d+ · .* · v0\.99\.\d+ ✓',l))
n=int(re.match(r'\s+(\d+)',L[k]).group(1))+1
L.insert(k+1,f"    {n} · {mapa} · v{v} ✓");open(p,'w').write('\n'.join(L))

# RECORTE: en el LEEME solo las 12 ultimas versiones
p='apuntes/LEEME_PRIMERO.md';L=open(p).read().split('\n');j=L.index('## Últimas versiones')
vs=[x for x in range(j+1,len(L)) if L[x].startswith('- v0')]
if len(vs)>12:
  L=L[:vs[0]]+L[vs[-12]:];open(p,'w').write('\n'.join(L))
