import json
from damas import PRE,FIN,D,EM
R={'norte_mamut2':"Brunna, princess of the mammoth clans, strong adult woman of 28, thick bright copper red braids, large bright green eyes, freckles, warm confident smile, golden circlet with an orange gem, light brown fur mantle, red woven tunic. Face brightly lit. Background: light orange sunset sky and hide tents.",
'dama_draconis2':"Dragon princess of Draconia, beautiful elegant adult woman, half dragon, feminine soft face with light green skin and a few small scales on the cheeks, small curved golden horns, long wavy crimson hair, large golden yellow eyes, gentle proud smile, gold high collar, dark red royal robe. Background: volcanic palace at sunset.",
'norte_colmillo2':"Princess of the Fang, human woman, adult of 28, human ears hidden by hair, long straight black hair with a silver streak, large piercing blue eyes, silver diadem with a fang pendant, grey fur mantle over dark blue leather. Background: huge full moon and dark pines."}
json.dump([{'id':k,'seed':11,'prompt':PRE+v+FIN} for k,v in R.items()],open('a1b.json','w'))
e=json.load(open('emo.json'))
for q in e:
    i=q['id'].split('.')[0]
    if i in('dama_escudo','dama_draconis'): q['ref']=f'crudo/{i}2.png'
json.dump([q for q in e if q['id'].startswith('dama_')],open('emo.json','w'))
json.dump({'dama_escudo':'dama_escudo2','norte_mamut':'norte_mamut2','dama_draconis':'dama_draconis2','norte_colmillo':'norte_colmillo2'},open('elegidos.json','w'))
