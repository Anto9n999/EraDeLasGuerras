"""Retratos de la corte, cautivas e hijos, y figuras de cuerpo entero para las salas del harén y la familia."""
import json,os
from damas import PRE,FIN
OTRO=json.load(open('elegidos.json')); T=json.load(open('todo.json'))
corte={'pueblo':"Kind village woman, adult of 25, chestnut brown hair in a side braid with a small daisy, brown eyes, warm smile, simple green linen dress with white collar. Background: wheat field and cottages.",
'pueblo_b':"Cheerful baker woman, adult of 26, black wavy hair with a red headscarf, dark skin, brown eyes, warm smile, cream blouse and red shawl. Background: village market.",
'mercader':"Rich merchant's daughter, adult of 27, dark brown hair in an elegant bun with golden pins, green eyes, confident smile, teal brocade dress with high golden collar. Background: harbour warehouse with bales.",
'mercader_b':"Merchant woman, adult of 27, long black straight hair, tan skin, amber eyes, saffron yellow silk dress with high collar, pearl earrings. Background: spice bazaar.",
'noble':"Noble lady of an ancient house, adult of 28, golden blonde hair in a braided bun, grey eyes, serene face, navy blue velvet gown with high lace collar, silver brooch. Background: castle gallery with tapestries.",
'noble_b':"Noble lady, adult of 28, auburn curly hair pinned up, blue eyes, serene face, burgundy velvet gown with high fur collar. Background: castle library with tall window.",
'veterano':"Daughter of a veteran captain, adult of 27, short brown hair, hazel eyes, brave smile, leather jacket over chainmail with a red scarf. Background: barracks yard.",
'sabia':"Court scholar woman, adult of 29, black hair in a loose bun with a quill, round golden glasses, brown eyes, curious smile, dark blue scholar robe with white collar. Background: library shelves.",
'extranjera':"Foreign court lady, adult of 27, long dark hair with a silver veil, brown skin, violet eyes, turquoise and silver gown with high collar. Background: white domed palace.",
'cautiva_ondina':"Lady Ondina, shipowner's daughter, adult of 27, wavy light brown hair with small shells, sea green eyes, sea blue dress with high white collar. Background: marina with sail ships.",
'cautiva_salinas':"Lady Salmira, count's daughter, adult of 26, platinum white hair in a braid, blue eyes, white and pale pink dress with high collar. Background: white salt flats at sunset.",
'cautiva_brisa':"Marchioness Brisa, adult of 30, copper red hair blown by wind, blue eyes, confident, dark green captain coat with golden buttons. Background: shipyard with a wooden hull.",
'cautiva_coral':"Lady Coralina, baron's daughter, adult of 26, black hair with a red coral comb, brown eyes, coral red dress with high collar, pearl necklace. Background: reef lagoon.",
'cautiva_perla':"Countess Perla, adult of 28, honey blonde curly hair, brown eyes, joyful smile, pearl white dress with high collar and pearl diadem. Background: seaside festival with lanterns.",
'cautiva_ancla':"Lady Anclara, admiral's daughter, adult of 27, dark brown hair in a ponytail, grey eyes, determined, navy uniform with silver epaulettes. Background: warship deck.",
'cautiva_marea':"Lady Marea, island gardener, adult of 27, long dark curly hair with tropical flowers, dark skin, green eyes, leaf green dress with high collar. Background: hanging gardens over the sea.",
'cautiva_faro':"Lady Lucerna, viscount's daughter, adult of 26, light blonde short hair, amber eyes, attentive, yellow raincoat cloak over a grey dress. Background: lighthouse lamp room at night."}
AZ="bright pure blue hair, brown eyes, "
hijos={'hijo_bebe':"Happy baby prince wrapped in a white and gold blanket, "+AZ+"round cheeks. Background: warm palace nursery, golden light.",
'hijo_nino1':"Little prince, boy of 9, short messy "+AZ+"happy smile, red tunic with golden collar. Background: warm palace room.",
'hijo_nino2':"Little prince, boy of 9, neat combed "+AZ+"curious face, white shirt and brown vest. Background: warm palace room.",
'hijo_nina1':"Little princess, girl of 9, two braids of "+AZ+"happy smile, yellow dress with white collar, tiny golden tiara. Background: warm palace room.",
'hijo_nina2':"Little princess, girl of 9, loose hair with a red bow, "+AZ+"curious face, red dress with white collar. Background: warm palace room.",
'hijo_joven1':"Young prince, adult man of 21, short "+AZ+"confident, thin golden circlet, red royal jacket with golden buttons. Background: palace hall.",
'hijo_joven2':"Young prince, adult man of 22, long tied "+AZ+"light beard, brave, steel gorget and brown leather coat. Background: palace hall.",
'hijo_joven3':"Young prince, adult man of 20, wavy "+AZ+"gentle, white shirt and dark green vest with a book emblem. Background: palace hall.",
'hijo_dama1':"Young princess, adult woman of 21, braided bun of "+AZ+"serene, golden tiara, white and gold gown with high collar. Background: palace hall.",
'hijo_dama2':"Young princess, adult woman of 22, long straight "+AZ+"brave, red cloak over leather armour. Background: palace hall.",
'hijo_dama3':"Young princess, adult woman of 20, wavy shoulder length "+AZ+"cheerful, dark green dress with white collar. Background: palace hall."}
FC=" Full body from head to feet standing upright, whole figure visible with empty space above the head and below the shoes, centered, three quarter view, same face, same hair, same colours, long modest clothing. Plain solid flat white background, no shadow, no scenery. Pixel art game character, limited palette, crisp square pixels, thick dark outline. No text."
S0="Pixel art scene illustration, 16-bit adventure game cutscene, limited palette, chunky crisp square pixels, cinematic wide composition, clear well lit scene with rich colours and visible details, the picture fills the whole frame edge to edge without dark borders. "
CAMBIA={'esc_inicio':S0+"Wide valley at golden hour, steampunk medieval castle city with many towers, one brass airship with a round balloon in the sky on the right, and separately one small red dragon flying far away on the left, a human king with a gold crown and red cape seen from behind standing on a cliff. No text.",
'esc_era3':S0+"Industrial era city at sunset: red brick factories with tall smoking chimneys, a black steam locomotive with wagons crossing an iron bridge over a river, workers and carts on the street, gas lamps. No text.",
'esc_fundar':S0+"A human king with a gold crown, short brown beard and red cape plants a red flag on a green meadow near a river, beside him a few human settlers, men and women in simple medieval clothes, with wooden carts, morning light. No text.",
'lam_mar6':S0+"Two old wooden and iron paddle steamships with tall smoking funnels and sails racing side by side in a stormy sea with rain; the bow of the nearest ship is carved as a big wooden hound figurehead firmly attached to the prow, the other ship is wrapped in heavy chains. No text.",
 'lam_topo6':S0+"Underground stone hall lit by lanterns, a king with gold crown, short brown beard and red cloak facing a short stout furry brown mole creature with a long pointed snout, two small ant antennae, green reptile scales on its chest and big digging claws, wearing a crimson hooded robe; a golden mace lies on the floor between them. No text.",
 'lam_hielo7':S0+"Cozy wooden room with a snowy window, a big map on a table; on the left a king with gold crown, short brown beard and red cloak, in the middle a young woman with long red hair and a blue dress, on the right a kind grandmother with a long white braid, smooth wrinkled face and an orange shawl. No text."}
def lista():
    E=[]
    for q in T:
        if q['id'].startswith(('lam_','esc_')): E.append({**q,'prompt':q['prompt'].replace('strong mood lighting, readable silhouettes.','clear well lit scene with rich colours and visible details, characters and objects well illuminated, the picture fills the whole frame edge to edge without dark borders.') if q['id'] not in CAMBIA else CAMBIA[q['id']],'w':1280 if q['id']=='esc_portada' else 1152,'h':720 if q['id']=='esc_portada' else 464})
    S="Pixel art scene illustration, 16-bit adventure game background, limited palette, crisp square pixels, wide composition, bright warm light. "
    E+=[{'id':'sala_trono','seed':5,'w':1152,'h':464,'prompt':S+"Elegant royal salon in a castle, cream walls with golden mouldings, tall windows with sunlight, two thrones in the center on a low step, red cushions and sofas, plants, chandelier, wide empty polished floor in the lower half, no people. No text, no border."},
    {'id':'sala_noche','seed':5,'w':1152,'h':464,'prompt':S+"Elegant royal sitting room in a castle at dusk, cream walls, big fireplace, tall window with moon, armchairs, bookshelves, blue carpet, candles, wide empty floor in the lower half, no people. No text, no border."},
    {'id':'sala_familia','seed':5,'w':1152,'h':464,'prompt':S+"Royal family dining room in a castle, cream walls, long table with food and fruit at the back, fireplace, toys and a wooden rocking horse on the side, garden seen through the windows, wide empty wooden floor in the lower half, no people. No text, no border."}]
    P=[{'id':'corte_'+k,'seed':3,'prompt':PRE+v+FIN} for k,v in corte.items()]+[{'id':k,'seed':3,'prompt':PRE+v+' Head and shoulders, face large and centered, three quarter view, clear bright eyes, strong light from upper left. No text.'} for k,v in hijos.items()]
    D=[q['id'] for q in T if q['id'].startswith(('dama_','norte_')) and '.' not in q['id']]
    D=['dama_'+x for x in 'marfil escudo jade sal vapor ambar ceniza legion laton brea eter tormenta draconis corona'.split()]+['norte_'+x for x in 'escarcha mamut aurora colmillo'.split()]+['arcana']
    F=[{'id':'fig_'+i,'seed':3,'w':512,'h':768,'ref':f'crudo/{OTRO.get(i,i)}.png','prompt':'The same character as in the picture.'+(' A baby sitting on a red cushion wrapped in the blanket.' if i=='hijo_bebe' else '')+FC} for i in D+[p['id'] for p in P]]
    return E+P[:]+F+[q for q in T if not q['id'].startswith(('lam_','esc_'))]
if __name__=='__main__':
    L=lista(); json.dump(L,open('todo2.json','w')); print(len(L),[q['ref'] for q in L if q.get('ref') and not os.path.exists(q['ref']) and not q['ref'].startswith(('crudo/corte','crudo/hijo'))][:5])
