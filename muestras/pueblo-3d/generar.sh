#!/bin/bash
# Hornea la versión 3D del pueblo en /tmp/pueblo-3d (necesita antes la muestra pueblo-iso: usa su datos.json)
A=/tmp/pueblo-iso; D=/tmp/pueblo-3d; cd "$(dirname "$0")/../.."; mkdir -p $D
[ -f $A/web/datos.json ] || bash muestras/pueblo-iso/generar.sh
npx esbuild src/render/iso/pueblo.ts --bundle --platform=node --format=cjs --outfile=$A/p.cjs --log-level=error || exit 1
node muestras/pueblo-3d/exportar.cjs $A || exit 1
python3 - <<'P'
from PIL import Image
import json,shutil
A='/tmp/pueblo-iso/';D='/tmp/pueblo-3d/'
for n,w,h in json.load(open(A+'tam3.json')): Image.frombytes('RGB',(w,h),open(A+n+'.raw','rb').read()).save(D+n+'.png',optimize=True)
shutil.copy(A+'datos3.json',D+'datos.json')
P
cp muestras/pueblo-3d/index.html $D/; ls -la $D | awk '{print $5,$9}'
