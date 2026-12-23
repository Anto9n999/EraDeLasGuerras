from rey_hoja import *
W=[prueba(junta('pelo:corto','corona')).crop((24,0,104,44)),prueba(junta('pelo:largo','corona'),metal='#8e98a8',pelo='#d8b060').crop((24,0,104,44)),prueba(junta('pelo:rizado','corona'),metal='#4ac0ea',pelo='#c8502a').crop((24,0,104,44)),prueba(junta('pelo:rizado'),piel='#6a4028',pelo='#3a2416').crop((30,22,110,66)),prueba(junta('pelo:corto','barba:bigote')).crop((30,42,110,86)),prueba(junta('pelo:calvo','barba:perilla'),piel='#8a5a3a').crop((30,46,110,90))]
o=Image.new('RGB',(3*644,2*356))
for k,w in enumerate(W): o.paste(w.resize((640,352),0),(k%3*644,k//3*356))
o.save('h.png')
