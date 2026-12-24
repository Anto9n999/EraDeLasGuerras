"""Iconos generales dibujados a mano en rejilla de 22 (con contorno) -> crudo/ico_*.png de 256. Se guarda copia en viejo/ del anterior."""
import os,shutil,math
from PIL import Image,ImageDraw
O='#2a0f08'; P={'.':None}
def sale(n,px,cont=True):
    if cont:
        al={(x+a,y+b) for x,y in px for a,b in((1,0),(-1,0),(0,1),(0,-1))}-set(px); px={**px,**{q:O for q in al}}
    xs=[x for x,_ in px]; ys=[y for _,y in px]; print(n,min(xs),max(xs),min(ys),max(ys))
    K=11; o=Image.new('RGB',(256,256),'white'); g=ImageDraw.Draw(o)
    for (x,y),c in px.items(): g.rectangle([x*K+7,y*K+7,x*K+K+6,y*K+K+6],fill=c)
    f=f'crudo/ico_{n}.png'
    if os.path.exists(f) and not os.path.exists(f'viejo/ico_{n}_auto.png'): shutil.copy(f,f'viejo/ico_{n}_auto.png')
    o.save(f)
def mapa(t,C): return {(x,y):C[c] for y,l in enumerate(t.strip('\n').split('\n')) for x,c in enumerate(l) if c in C}
piel={'a':'#ffd9ae','b':'#f0ad78','c':'#c87a4c','d':'#9a5230'}
# brazo que saca bíceps
sale('brazo',mapa('''
......................
.....aaaaa............
....aababab...........
....aababab...........
....abbbbbbb..........
....aabbbbbb..........
.....abbbbc...........
.....abbbc............
.....aabbc............
.....aabbc....aaaa....
.....aabbcc.aaaaaab...
.....aaabbcaaaaabbbb..
.....aaabbcaaaaabbbbb.
......aaabbbaabbbbbbb.
......aaabbbbbbbbbbbb.
.......aaaabbbbbbbbbb.
........aaaaabbbbbbcc.
.........bbbbbbbbbccc.
..........cbbbbccccc..
............cccccd....
''',piel))
px={}   # caña de pescar
for i in range(0,33):
    t=i/32; x=2+15*t; y=20-18*t+ -2.0*math.sin(t*math.pi)
    px[(round(x),round(y))]='#c8803a'; px[(round(x)+1,round(y))]='#8a4a1c'
for q in((2,20),(3,20),(3,19),(4,19),(2,19)): px[q]='#5a5f70'
for q in((6,14),(7,14),(7,13),(8,13),(5,14)): px[q]='#d8dce4'
B={(x,y):c for x,y,c in[(18,y,'#eef2ff') for y in range(3,11)]+[(17,11,'#e03a2c'),(18,11,'#ff6a50'),(19,11,'#b82418'),(17,12,'#e03a2c'),(18,12,'#e03a2c'),(19,12,'#b82418'),(17,13,'#fff'),(18,13,'#fff'),(19,13,'#c8ccd8'),(18,14,'#eef2ff'),(18,15,'#aeb4c4'),(18,16,'#aeb4c4'),(18,17,'#aeb4c4'),(17,18,'#aeb4c4'),(16,18,'#aeb4c4'),(15,17,'#d8dce4')]}
sale('cana',{**px,**B})
px={}   # cañón de confeti
for y in range(8,21):
    for x in range(1,14):
        u=(x-1)+(20-y); v=(x-1)-(20-y)
        if 0<=u<=13 and abs(v)<=u*.62+.5: px[(x,y)]=('#e03a2c','#ffc928')[int(u//3)%2] if v<u*.25 else ('#a82018','#d08a10')[int(u//3)%2]
for x,y,c in[(12,5,'#40b8ff'),(13,5,'#40b8ff'),(13,4,'#1c80d0'),(17,9,'#ff5ab0'),(18,9,'#ff5ab0'),(18,10,'#c02a80'),(9,2,'#ffd838'),(10,2,'#ffd838'),(9,3,'#d09a10'),(20,4,'#58d058'),(20,5,'#58d058'),(19,5,'#2a9a3a'),(18,14,'#ffd838'),(19,14,'#ffd838'),(19,15,'#d09a10'),(5,5,'#58d058'),(6,5,'#58d058'),(15,1,'#ff5ab0'),(16,1,'#ff5ab0'),(16,2,'#c02a80')]: px[(x,y)]=c
for x,y in((14,9),(15,8),(15,7),(16,6),(17,6)): px[(x,y)]='#b070ff'
sale('confeti',px)
C={'h':'#7a4a22','i':'#54300f','a':'#ffd9ae','b':'#e8ac7c','o':'#2a0f08','r':'#c83a30','m':'#c8503c','p':'#c0602a','q':'#8e3f16','g':'#3a78c8','k':'#24508e','w':'#ffffff','v':'#3a9a50','x':'#256a38'}
sale('gente',mapa('''
......................
...............ppp....
...hhhhh......ppppp...
..hhhhhhh....pppppqq..
.hhhhhhhii...ppaaapq..
.hhaaaahii..ppaaaaapq.
.haaaaaaai..paaaaaabq.
.haoaaoabi..paoaaoabq.
.aaoaaoabb..paoaaoabq.
.aaaaaaabb..paaaaaabq.
.hhaaaahhi..paammabbq.
.hhhmmhhii..ppaaabbqq.
..hhhhhhi...pppbbbqqq.
...hhhii..q.pp.bb.qq..
..g.hii.gkq.v..bb..x..
.ggg.aa.gkk.vvv..vxxx.
.ggggggggkkvvvvvvvvxx.
.gggggggkkkvvvvvvvxxx.
.ggggggkkkkvvvvvvvxxx.
.ggggggkkkkvvvvvvxxxx.
''',C))
C={'a':'#ffe9a8','b':'#f2cf7c','c':'#c8963c','r':'#d8301c','p':'#8a4a1c','n':'#5a9ad0','m':'#7aa850'}
sale('mapa',mapa('''
......................
.cbbbbbbbbbbbbbbbbbbc.
.bcccccccccccccccccbc.
..aaaaaaaaaaaaaaaaab..
..aannnaaaaaaaaaaaab..
..aaannnaaaaarraarrb..
..aaaannaaaaaarrrrab..
..aaaaaannaaaaarraab..
..aaaaaaannaaarrrrab..
..aaaaaaaaaaarraarrb..
..aammaaaaaapaaaaaab..
..ammmmaaaaapaaaaaab..
..ammmmaaaaaaaaaaaab..
..aammaaaappaaaaaaab..
..aaaaaaaaaaaaaaaaab..
..aaaaappaaaaaaammab..
..aaaaaaaaaaaaammmmb..
..aappaaaaaaaaaammab..
..aaaaaaaaaaaaaaaaab..
.cbbbbbbbbbbbbbbbbbbc.
.bcccccccccccccccccbc.
''',C))
