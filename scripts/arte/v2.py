from pix import *; import glob
fs=sorted(glob.glob('crudo/[dna]*.png')); fs=[f for f in fs if '.tmp' not in f and f.split('/')[-1].count('.')==1][:6]
o=Image.new('RGB',(len(fs)*260,3*260),'white')
for i,f in enumerate(fs):
    im=Image.open(f); z=im.crop((56,10,456,410))
    for j,(q,s,n) in enumerate([(z,48,16),(z,64,20),(z,80,24)]): o.paste(pixela(q,s,s,n).convert('RGB').resize((256,256),0),(i*260,j*260))
o.save('v2.png'); print(fs)
