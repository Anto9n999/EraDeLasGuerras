from rey_hoja import *
W=[Image.fromarray(abre('rey_'+n).astype('uint8')) for n in('diadema','cuernos','parche','gafas')]+[prueba(junta('pelo:largo','comp:diadema'),pelo='#d8b060'),prueba(junta('pelo:calvo','comp:cuernos'),piel='#8a5a3a'),prueba(junta('pelo:coleta','comp:parche','corona')),prueba(junta('pelo:rizado','comp:gafas','corona'),piel='#6a4028')]
o=Image.new('RGB',(4*452,2*452))
for k,w in enumerate(W): o.paste(w.crop((20,0,110,90)).resize((450,450),0),(k%4*452,k//4*452))
o.save('h.png')
