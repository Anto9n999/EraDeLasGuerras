D=/tmp/pueblo-iso; cd "$(dirname "$0")/../.."; mkdir -p $D/pb $D/web; cp muestras/pueblo-iso/*.cjs $D/; cp muestras/pueblo-iso/index.html $D/web/
npx esbuild src/render/iso/pueblo.ts --bundle --platform=node --format=cjs --outfile=$D/pb/p.cjs --log-level=error || exit 1
for v in ${1:-0 1 2 3}; do node $D/pueblo_v.cjs $v & done; wait
python3 - ${1:-0 1 2 3} <<'P'
from PIL import Image
import json,sys,os
D=/tmp/pueblo-iso; cd "$(dirname "$0")/../.."; mkdir -p $D/pb $D/web; cp muestras/pueblo-iso/*.cjs $D/; cp muestras/pueblo-iso/index.html $D/web/
for v in sys.argv[1:]:
    j=json.load(open(D+f'v{v}.json')); s=(j['w'],j['h'])
    c=Image.frombytes('RGBA',s,open(D+f'c{v}.raw','rb').read()); n=len(c.getcolors(1<<24)); q=c.quantize(256) if n>256 else c
    if n<=256:
        cols=[k for _,k in c.getcolors(256)]; m={k:i for i,k in enumerate(cols)}; q=Image.new('P',s); q.putdata([m[k] for k in c.getdata()]); q.putpalette([x for k in cols for x in k[:3]]); q.save(D+f'c{v}.png',optimize=True,transparency=bytes(k[3] for k in cols))
    else: q.save(D+f'c{v}.png',optimize=True)
    Image.frombytes('RGB',s,open(D+f'd{v}.raw','rb').read()).save(D+f'd{v}.png',optimize=True)
    print(v,n,'colores',os.path.getsize(D+f'c{v}.png')//1024,os.path.getsize(D+f'd{v}.png')//1024,'KB')
P
[ -n "$1" ] && exit 0
node $D/gente_iso.cjs && python3 - <<'P'
from PIL import Image
import json,shutil,os
D=/tmp/pueblo-iso; cd "$(dirname "$0")/../.."; mkdir -p $D/pb $D/web; cp muestras/pueblo-iso/*.cjs $D/; cp muestras/pueblo-iso/index.html $D/web/
for n,w,h in json.load(open(D+'pb/hojas.json')):
    Image.frombytes('RGBA',(w,h),open(D+f'pb/{n}_c.raw','rb').read()).save(D+f'web/{n}_c.png',optimize=True); Image.frombytes('RGB',(w,h),open(D+f'pb/{n}_d.raw','rb').read()).save(D+f'web/{n}_d.png',optimize=True)
for v in range(4):
    for k in 'cd': shutil.copy(D+f'pb/{k}{v}.png',D+'web/')
shutil.copy(D+'pb/datos.json',D+'web/')
P
du -sh $D/web
