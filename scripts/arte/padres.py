import cadena as c,os; from PIL import Image
I=[q['id'] for q in c.lista() if q['id'].startswith('padre_') and os.path.exists(f"crudo/{q['id']}.png") and c.est(q['id'])['paso']!='aprobado']; print(I)
if I:
    o=Image.new('RGB',(3*516,(len(I)+2)//3*516))
    for k,i in enumerate(I): o.paste(c.dibujo(i).convert('RGB').resize((512,512),0),(k%3*516,k//3*516))
    o.save('z.png')
