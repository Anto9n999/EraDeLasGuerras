import json
from resto import PE,FE,KI
B={
'marfil':"Ivory kingdom, white marble towers with gold domes and riders in white armour, dawn",
'escudo':"Kingdom of the Shield, huge grey fortress on a rock with blue banners, clear sky",
'jade':"Jade kingdom, green tiled monastery, cherry trees in bloom, small bridge over a pond",
'sal':"Salt kingdom, white harbour town with lighthouse, piles of salt, turquoise sea",
'vapor':"Steam republic, city of pipes, gears, chimneys and an airship, orange dusk",
'ambar':"Amber League, rich trading street with golden lanterns and canals, evening",
'ceniza':"Ash clan camp of tents and bone palisades in front of a smoking volcano, glowing embers",
'laton':"Brass foundry city with giant furnaces, chains and molten metal at night",
'brea':"Tar kingdom, black swamp with oil derricks and a gloomy mansion with orange windows",
'eter':"Aether Conclave, floating violet towers with glowing crystals under a starry sky",
'tormenta':"Storm fleet, warships in a harbour on cliffs under lightning and dark clouds",
'legion':"Legion camp, rows of red tents, bronze eagles and marching soldiers, dusty sunset",
'draconis':"Draconia, spiked dark red palace in volcanic mountains, dragons flying",
'corona':"Clockwork Crown palace with a gigantic clock tower, purple and gold, twilight"}
Q=[{'id':'esc_rei_'+k,'seed':5,'w':768,'h':304,'prompt':PE+v+'.'+FE} for k,v in B.items()]
X={'pan_escarcha':"Four ice gods side by side: hooded ice reaper, crowned ice queen, bearded frost giant, white bear god, blue glacier light",
'pan_mamut':"Four tribal gods side by side: antlered hunter, mammoth headed god with gold crown, braided mother goddess with fire bowl, skull ancestor, warm firelight",
'pan_aurora':"Four aurora gods side by side: glowing green stag spirit, veiled oracle with an eye, singing star angel, dark hooded watcher, green aurora sky",
'pan_colmillo':"Four night gods side by side: crow headed god, white wolf god with red eyes, pale moon queen with silver crown, old blind warrior, giant full moon",
'premio_mar':f"{KI} on the deck of a black sailing ship holding a shining cutlass, sunset and seagulls",
'premio_hielo':f"{KI} wearing a white cloak that fades into the snow, five small flags on a snowy hill",
'premio_topo':f"{KI} wearing a huge golden ancient armour underground, floating lanterns",
'sombras_hielo':f"{KI} in a dark hood sneaking behind crates at night in a snowy fortress, guards with torches",
'sombras_topo':f"{KI} in a dark hood sneaking through a dim tunnel behind mole-ant guards with lamps",
'nacimiento':"Royal bedroom, a queen and king looking at a wooden cradle with a wrapped baby, warm candle light",
'funeral':"Quiet royal funeral at grey dawn, stone tomb with candles and a sword, mourning people with umbrellas",
'taberna':"Lively tavern interior with musicians, fireplace, people laughing with mugs",
'dragon':"Huge red dragon sleeping on a boiler in a stone hall with chains, tiny king in front",
'puerto':"Harbour with steam ships and sailboats, crates, cranes, seagulls, morning",
'escuela':"Library school with students, big window, globe and telescope",
'ataque':"City wall under siege at night, archers on the wall, flying monsters, explosions",
'caravana':"Trade caravan of lizards carrying goods crossing a desert road at sunset",
'tesoro':"Open treasure chest full of gold and gems glowing in a dark cave"}
Q+=[{'id':'esc_'+k,'seed':5,'w':768,'h':304,'prompt':PE+v+'.'+FE} for k,v in X.items()]
json.dump(Q,open('a7.json','w'))
json.dump([{'id':'esc_portada','seed':n,'w':912,'h':512,'prompt':PE+"Wide valley at golden hour: a steampunk medieval castle city with towers, chimneys and an airship on the right, green hills and river, a big red dragon flying far away in the sky, a king with gold crown and red cloak seen from behind on a cliff at the lower left, large open sky with soft clouds in the upper half."+FE} for n in [5]],open('a8.json','w'))
