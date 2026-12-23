# gen.py lista.json: [{id,prompt,w,h,seed,ref?}] -> crudo/id.png . Codifica todos los textos, suelta el codificador y luego dibuja.
import sys,json,os,time,gc,torch
torch.set_num_threads(4); from diffusers import Flux2KleinPipeline; from PIL import Image
from cadena import lista
L=[q for q in lista() if not os.path.exists(f"crudo/{q['id']}.png")]; os.makedirs('crudo',exist_ok=True); os.makedirs('emb',exist_ok=True)
import hashlib
cl=lambda q:'emb/'+hashlib.md5(q['prompt'].encode()).hexdigest()+'.pt'
F=[q for q in L if not os.path.exists(cl(q))]
if F:
    p=Flux2KleinPipeline.from_pretrained('klein',transformer=None,vae=None,torch_dtype=torch.bfloat16); t=time.time()
    with torch.no_grad():
        for q in F:
            e=p.encode_prompt(prompt=q['prompt'],device='cpu',num_images_per_prompt=1,max_sequence_length=256); torch.save(e[0] if isinstance(e,tuple) else e,cl(q))
    print('textos',len(F),round(time.time()-t),'s',flush=True); del p; gc.collect()
p=Flux2KleinPipeline.from_pretrained('klein',text_encoder=None,tokenizer=None,torch_dtype=torch.bfloat16); p.set_progress_bar_config(disable=True)
if not L: time.sleep(30); os.execv(sys.executable,[sys.executable]+sys.argv)
def sig():   # relee la lista en cada vuelta: se puede reordenar o ampliar sin reiniciar (los textos nuevos, al reiniciar)
    return next((q for q in lista() if not os.path.exists(f"crudo/{q['id']}.png") and os.path.exists(cl(q))),None)
while (q:=sig()):
    t=time.time(); kw={}
    if q.get('ref'): kw['image']=Image.open(q['ref']).convert('RGB')
    im=p(prompt_embeds=torch.load(cl(q)),width=q.get('w',512),height=q.get('h',512),num_inference_steps=q.get('n',4),guidance_scale=1.0,generator=torch.Generator().manual_seed(q.get('seed',1)),**kw).images[0]
    im.save(f"crudo/{q['id']}.tmp.png"); os.rename(f"crudo/{q['id']}.tmp.png",f"crudo/{q['id']}.png"); print(q['id'],round(time.time()-t),'s',flush=True)
    if len([1 for q in lista() if not os.path.exists(f"crudo/{q['id']}.png") and not os.path.exists(cl(q))])>=6: break   # hay textos nuevos: se reinicia para leerlos
print('FIN',flush=True); time.sleep(20); os.execv(sys.executable,[sys.executable]+sys.argv)   # vuelve a empezar: así recoge lo que el juez mande rehacer
