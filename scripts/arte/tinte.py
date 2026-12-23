import sys; from PIL import Image; import numpy as np; from ojos import retocar
def tenir(A,color):
    P=[int(color[i:i+2],16) for i in(1,3,5)]; A=A.astype(float); r,g,b=A[...,0],A[...,1],A[...,2]
    m=~((b<40)|(b<r*1.45)|(b-r<34)|(g>b*1.08)|((g>b*.89)&(b-r<90))); l=(r*.3+g*.45+b*.25)/92; k=np.where(l<1,l,1+(l-1)*.55)
    B=A.copy()
    for j in range(3):
        v=P[j]*k; w=np.where(l>1.25,(255-v)*np.minimum(.4,(l-1.25)*.4),0); B[...,j]=np.where(m,np.minimum(255,v+w),A[...,j])
    return Image.fromarray(B.astype('uint8'))
if __name__=='__main__':   # tinte.py sal Z C id...: cada hijo con tres colores de pelo
    Z,C=int(sys.argv[2]),int(sys.argv[3]); I=sys.argv[4:]; w=128*Z; o=Image.new('RGB',(C*w,(len(I)+C-1)//C*w)); Q=['#6a3a1c','#e8c25a','#2a2630','#c8502a','#dfe4ee','#8a4ac8']
    for k,i in enumerate(I): o.paste(tenir(np.array(retocar(i,Image.open(f'hecho_voto/{i}.png')).convert('RGB')),Q[k%6]).resize((w,w),0),(k%C*w,k//C*w))
    o.save(sys.argv[1])
