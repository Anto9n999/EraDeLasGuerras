#!/bin/bash
# Hornea una muestra 3D: generar.sh [tribal|pueblo] [carpeta de salida]
Q=${1:-tribal}; D=${2:-/tmp/$Q-3d}; cd "$(dirname "$0")/../.."; mkdir -p $D/tmp; M=muestras/pueblo-3d
npx esbuild src/render/iso/$Q.ts --bundle --platform=node --format=cjs --outfile=$D/tmp/p.cjs --log-level=error || exit 1
if [ $Q = tribal ]; then npx esbuild src/render/iso/tribu.ts --bundle --format=iife --global-name=TRI --outfile=$D/tmp/tribu.js --log-level=error && node $M/figuras.cjs $D/tmp/tribu.js $D/figuras.png & fi
node $M/exportar.cjs $D/tmp $Q || exit 1; wait
python3 - $D <<'P'
from PIL import Image
import json,sys,shutil
D=sys.argv[1]+'/'
for n,w,h in json.load(open(D+'tmp/tam3.json')): Image.frombytes('RGB',(w,h),open(D+'tmp/'+n+'.raw','rb').read()).save(D+n+'.png',optimize=True)
shutil.copy(D+'tmp/datos3.json',D+'datos.json')
P
python3 - $D $Q $M/index.html <<'P'
import sys
D,q,i=sys.argv[1:]; s=open(i).read()
if q=='tribal': s=s.replace('<title>Pueblo en 3D','<title>Campamento tribal en 3D').replace('class="caja">Pueblo en 3D','class="caja">Campamento tribal').replace('Cargando el pueblo','Cargando el campamento').replace('Pueblo medieval en 3D con aspecto de pixel art: casas con tejas, plaza, iglesia, molino, cascada y puerto.','Campamento tribal en 3D con aspecto de pixel art: chozas de paja, tiendas de pieles, hoguera, casa del jefe con huesos de dragón y vecinos dibujados en 2D.')
open(D+'/index.html','w').write(s)
P
ls -la $D | awk '{print $5,$9}'
