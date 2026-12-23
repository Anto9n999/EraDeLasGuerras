// JUEGO 3D: los programas de la tarjeta gráfica. Todo se dibuja en pequeño (un píxel de dibujo = un píxel de lienzo), con paletas cortas y
// contornos, y luego se amplía sin suavizar: por eso parece pixel art aunque sea 3D.
import { ALTO_MAR, CALMA, ENTERO, GLSL_OLAS } from './oleaje';
export const RAD = Math.PI / 180, R2 = Math.SQRT2, ZF = 0.751; // ZF: las alturas se acortan un poco, para que las casas no parezcan torres
export const COMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
uniform sampler2DArray atlas; uniform vec3 R,U,V,foco; uniform vec2 med; uniform mat3 giro; uniform vec3 pos; uniform float t,grupo,fz;
uniform vec3 sR,sU,S,dC,cS; uniform vec2 sM; uniform int modo;
const float Q=32.,ZF=${ZF},FON=8000.;
vec4 dibujo(ivec2 p){return texelFetch(atlas,ivec3(p.x,p.y&2047,p.y>>11),0);}
vec3 esc3(vec3 p){return vec3(p.xy,p.z*ZF);}
vec4 vista(vec3 e){vec3 d=e-foco;return vec4(dot(d,R)/med.x,dot(d,U)/med.y,-dot(d,V)/FON,1.);}
vec4 sombra(vec3 p,vec3 c,float m){vec3 d=p-c;return vec4(dot(d,sR)/m,dot(d,sU)/m,-dot(d,S)/FON,1.);}
`;
export const V_CARA = COMUN + `layout(location=0) in vec3 aO; layout(location=1) in vec3 aU; layout(location=2) in vec3 aV; layout(location=3) in vec4 aN; layout(location=4) in vec2 aT; layout(location=5) in vec2 aG; layout(location=6) in vec2 aD;
out vec2 uv; out vec3 P,Nt; out vec2 M; flat out vec3 N; flat out vec2 T,G,D; flat out int Ti;
vec3 nor(float w){ vec2 n=(vec2(mod(w,256.),floor(w/256.))-128.)/127.; return vec3(n,sqrt(max(0.,1.-dot(n,n)))); }
void main(){ bool ter=aG.y==250.; vec3 u=aU/Q,v=aV/Q; float lu=length(u),lv=length(v); vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1),ex=vec2(.03/lu,.03/lv); q=q*(1.+2.*ex)-ex; uv=q*vec2(lu,lv);
 P=giro*(aO/Q+u*q.x+v*q.y)+pos; N=giro*aN.xyz; T=aT; int f=int(aG.y),h=f>>10; Ti=h>0?h-1+(f&255)*63:0; G=vec2(aG.x+grupo,float(h>0?0:f&1023)); D=aD; Nt=N; M=P.xy;
 if(ter){ P+=aN.xyz*63.5*q.x*q.y; M=floor(P.xy/48.+.5)*48.; N=vec3(0.,0.,1.); Nt=nor(gl_VertexID==0?aT.x:gl_VertexID==1?aT.y:gl_VertexID==2?aD.x:aD.y); }
 if(modo==0){ gl_Position=vista(esc3(P)); vec3 nv=normalize(vec3(N.xy,N.z/ZF)); if(!ter&&dot(nv,V)<.02) gl_Position=vec4(2.,2.,2.,1.); }
 else { gl_Position=sombra(P,modo==1?cS:dC,modo==1?sM.x:sM.y); if(aN.w<.001) gl_Position=vec4(2.,2.,2.,1.); } }`;
export const V_BOLA = COMUN + `layout(location=0) in vec4 aC; layout(location=1) in vec2 aT; layout(location=2) in vec2 aG;
out vec2 q; flat out vec3 C; flat out float r; flat out vec2 T,G; flat out float ruido; flat out int Ti;
void main(){ q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; C=giro*(aC.xyz/Q)+pos; r=aC.w/256.; T=aT; int f=int(aG.y); int h=f>>10; Ti=h>0?h-1+(f&255)*63:0; G=vec2(aG.x+grupo,float(h>0?0:f&255)); ruido=float((f>>8)&1);
 if(modo==0) gl_Position=vista(esc3(C)+(R*q.x+U*q.y)*r*.88); else { gl_Position=sombra(C+(sR*q.x+sU*q.y)*r,modo==1?cS:dC,modo==1?sM.x:sM.y); if((f&512)==0&&modo==1) gl_Position=vec4(2.,2.,2.,1.); } }`;
export const LUZ = `flat in int Ti; uniform sampler2D mS,mD; uniform float dia; uniform sampler2D mLuz; uniform vec3 rLuz; uniform float nace; uniform float vid,oro; uniform sampler2D tinte; uniform float pCopa;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform highp usampler2D mapaS; uniform ivec2 oM; uniform float pHoja,pPino,tejas,cueva,pLava;
uvec4 celda(ivec2 c){ return texelFetch(mapaS,(c+oM)&255,0); }
// cuevas: resplandor de plantas, cristales y lava, apuntado por casilla (canal a: 4 bits cálidos y 4 del color del bioma) y suavizado
vec2 resplandor(vec2 p){ vec2 q=p/48.-.5,f=q-floor(q); ivec2 b=ivec2(floor(q)); vec2 r=vec2(0.); for(int i=0;i<4;i++){ ivec2 e=ivec2(i&1,i>>1); uint a=celda(b+e).a; r+=vec2(a>>4,a&15u)/15.*(e.x>0?f.x:1.-f.x)*(e.y>0?f.y:1.-f.y); } return r; }
// luz de los fuegos: un mapa visto desde arriba con todos ellos (sin tope), que se apaga al subir por encima del suelo
float luzEn(vec3 P,vec3 N){ float a=P.z-float(celda(ivec2(floor(P.xy/48.))).g&127u)*52.; return textureLod(mLuz,(P.xy+N.xy*22.-rLuz.xy)/rLuz.z,0.).r*(1.-.8*smoothstep(26.,130.,a))*(N.z>.6?.82:1.); }
// un trozo recién hecho aparece punteado en vez de saltar de golpe
void nacer(){ if(nace<1.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>nace) discard; }
float h1(float a){return fract(sin(a*127.1)*43758.5);}
// lad = lo inclinada que está la cara respecto al sol: con el sol bajo hace falta más margen o el suelo se raya solo
float tapado(sampler2D m,vec3 p,vec3 c,float s,float lad){ float mar=1.3+lad*1.5*s/float(textureSize(m,0).x); vec4 q=sombra(p,c,s); vec2 k=q.xy*.5+.5; if(any(lessThan(k,vec2(0.)))||any(greaterThan(k,vec2(1.)))) return 0.; return texture(m,k).r<q.z*.5+.5-mar/FON*.5?1.:0.; }
void salida(vec2 tx,vec3 P,vec3 N,vec2 G){ int id=int(tx.x*255.+.5),pal; bool fijo; if(id>=4096){ fijo=(id&1024)!=0; pal=id&1023; } else { if(id==255) discard; fijo=id>=64; pal=id&63; } int era0=pal; if(Ti>0&&pal>=int(pCopa)&&pal<int(pCopa)+3) pal=int(texelFetch(tinte,ivec2(Ti,pal-int(pCopa)),0).r*255.+.5); float to=tx.y*255./20.-6.; bool brilla=false;
 // en invierno, donde nieva: nieve encima de copas y rocas, y a trozos en los tejados
 if(!fijo&&cueva<.5&&G.y<249.&&N.z>.42){ int ni=int(celda(ivec2(floor(P.xy/48.))).a); if(ni>0){ float r=h1(floor(P.x*.5)+floor(P.y*.5)*57.+floor(P.z*.5)*13.); if((era0==int(pCopa)||pal==int(pHoja)||pal==int(pPino))&&G.y<9.?N.z>.52+r*.16:tejas>0.&&(G.y>9.||Ti>0)&&N.z<.93&&sin(P.x*.11+P.z*.05)+sin(P.y*.13-P.x*.05)+sin(P.x*.31+P.y*.27)*.5+r*.3>-.15){ pal=ni; to=clamp(to*.4,-.6,.6); } } }
 float lam=0.; float noche=1.-dia;
 lam=luzEn(P,N); lam*=cueva>.5?1.:smoothstep(.35,.8,noche); vec2 rs=cueva>.5?resplandor(P.xy+N.xy*20.):vec2(0.);
 if(!fijo){ float d=dot(N,S),b; if(d<=0.) b=1.25+d*.5; else { vec3 p=P+N*.9; float lad=min(9.,sqrt(1.-min(d*d,1.))/max(d,.05)),s=max(tapado(mS,p,cS,sM.x,lad),tapado(mD,p,dC,sM.y,lad)); b=1.6+(s>.5?.25:3.2)*d; } to+=mix(1.9+.7*N.z+.25*N.y,b,dia)+lam*1.7+(rs.x+rs.y)*1.1; }
 else if(pal==int(vid)&&to>1.25&&noche>.45&&h1(floor(G.x*.5)+G.y*7.)>.3){ pal=int(oro); to=to>3.?5.:4.; brilla=true; } else if((pal==int(oro)&&to>4.)||(cueva>.5&&(Ti>0||pal==int(pLava)))) brilla=true;
 vec2 nv=vec2(dot(N,R),dot(N,U)); o0=vec4((float(pal&63)+(fijo?64.:0.)+(brilla?128.:0.))/255.,clamp((to+2.)/10.,0.,1.),mod(G.x,256.)/255.,(mod(floor(G.x/256.),32.)+float(pal>>6)*32.)/255.); o1=vec4(nv*.5+.5,cueva>.5?(floor(min(1.,max(lam,rs.x))*15.+.5)*16.+floor(min(1.,rs.y)*15.+.5))/255.:lam,G.y/255.); }
`;
export const SUELO = `uniform ivec2 oS; uniform float pBrea,pTurq,pEter,pOxi,pCalle,tCalle,pPiedra,pHierba,pArena,pBarro,pAgua,pRoja;
uint hh(ivec2 p,uint s){ uint h=uint(p.x)*374761393u+uint(p.y)*668265263u+s*2246822519u; h=(h^(h>>13))*1274126177u; return h^(h>>16); }
float az(ivec2 p,uint s){ return float(hh(p,s)&65535u)/65535.; }
float ru(ivec2 p,int c,uint s){ ivec2 m=((p%c)+c)%c,b=(p-m)/c; vec2 f=vec2(m)/float(c); f=f*f*(3.-2.*f); return mix(mix(az(b,s),az(b+ivec2(1,0),s),f.x),mix(az(b+ivec2(0,1),s),az(b+ivec2(1,1),s),f.x),f.y); }
// clase de suelo (canal b; 13 en adelante, más abajo): 1 flores, 2 ondas de arena, 3 barro cuarteado, 4 nieve, 5 charcos, 6 grietas de lava, 7 lajas de roca, 8 hojarasca, 9 hierba alta
vec3 vor(ivec2 q,int c,uint s){ ivec2 m=((q%c)+c)%c,b=(q-m)/c; float d1=99.,d2=99.,id=0.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ ivec2 k=b+ivec2(i,j); float e=length(vec2(ivec2(i,j)*c-m)+vec2(az(k,s),az(k,s+1u))*float(c)); if(e<d1){ d2=d1; d1=e; id=az(k,s+2u); } else d2=min(d2,e); } return vec3(d1,d2,id); }
float detalle(uint k,ivec2 q,inout float fila){
 if(k==1u) return az(q>>1,41u)>.985?1.:0.;
 if(k==2u){ float du=fract((float(q.x)*.42+float(q.y)*.9+ru(q,150,173u)*150.)/210.),dd=ru(q,240,174u)>.4?(du<.05?1.1:du<.22?.45:du>.86?-1.15:du>.7?-.5:0.):0.; float w=sin((float(q.x)*.42+float(q.y)*.9+ru(q,64,51u)*26.)*.4); return dd+(w>.7?.6:w<-.8?-.45:0.)*step(.45,ru(q,58,52u)+az(q>>1,54u)*.12); }
 if(k==3u){ vec3 v=vor(q+ivec2(ru(q,9,55u)*6.),25,53u); return (v.y-v.x<1.9?-1.5:v.y-v.x<3.4?.45:0.)*step(.5,ru(q,64,56u)+.08)+(v.z-.5)*.7; }
 if(k==5u){ float c=ru(q,38,60u)*.75+ru(q,11,61u)*.25; if(c>.63){ fila=pAgua+64.; return c<.655?2.2:1.6+(ru(q,9,62u)>.7?.8:0.); } return c>.58?-1.2:c>.54?-.5:0.; }
 if(k==6u){ vec3 v=vor(q,44,63u); float a=v.y-v.x,z=ru(q,90,66u); if(z>.64&&a<1.7){ fila=oro+64.; return 4.2+(az(q>>1,67u)>.5?.7:0.); } if(z>.61&&a<3.6){ fila=pRoja+64.; return 3.; } return a<4.6?-1.3:(v.z-.5)*1.; }
 if(k==7u){ ivec2 r=q+ivec2(ru(q,17,69u)*16.,ru(q,17,76u)*16.); vec3 v=vor(r,64,68u); float a=v.y-v.x,z=ru(q,70,70u),n=(v.z-.5)*1.5; if(z>.45) n+=a<1.6?-1.6:a<4.?.9:0.; if(z<.36){ vec3 g=vor(q,9,77u); n+=g.x<2.4+g.z*1.6?(g.z>.5?1.1:.5):g.x<4.4?-.7:0.; } return n; }
 if(k==8u){ float a=az(q/3,71u); return a>.93?1.:a<.1?-.9:ru(q,17,72u)>.64?-.5:0.; }
 if(k==9u){ ivec2 g=q/ivec2(3,7); float a=az(ivec2(g.x,(q.y+int(az(ivec2(g.x,1),73u)*7.))/7),74u); return a>.9?.7:a<.09?-.6:0.; }
 // 13 brea: balsas negras con irisaciones y burbujas que se hinchan y revientan
 if(k==13u){ float c=ru(q,58,130u)*.72+ru(q,15,131u)*.28; if(c>.57){ fila=pBrea+64.; if(c<.585) return 0.; ivec2 b=ivec2(floor(vec2(q)/26.)); float f=fract(t*.22+az(b,132u)*7.),r=length(vec2(q-b*26)-vec2(6.)-vec2(az(b,133u),az(b,134u))*14.),R=f*6.5; if(c>.61&&az(b,135u)>.6&&f<.93&&r<R) return r>R-1.4?3.8:q.y%3==0?1.:2.; float i=ru(q+ivec2(ru(q,40,136u)*50.),30,137u); if(i>.66&&i<.7){ fila=pTurq+64.; return 1.6; } if(i>.7&&i<.725){ fila=pOxi+64.; return 2.; } return i<.3?1.6:.6; } return c>.54?-1.5:c>.5?-.7:0.; }
 // 14 pozas termales: anillos de naranja a azul, con costra blanca
 if(k==14u){ float c=ru(q,68,140u)*.8+ru(q,17,141u)*.2+ru(q,5,142u)*.03-.075; if(c>.6){ if(c<.612){ fila=vid+64.; return 5.4; } if(c<.632){ fila=pOxi+64.; return 4.; } if(c<.652){ fila=oro+64.; return 3.4; } fila=pTurq+64.; float o=ru(q+ivec2(int(t*4.),int(t*2.)),19,143u); return (c<.68?4.2:c<.72?3.2:2.3)+(o>.74?1.2:0.); } vec3 v=vor(q+ivec2(ru(q,9,55u)*6.),31,144u); return c>.57?1.5:c>.54?.8:(v.y-v.x<1.7?-1.1:0.)+(v.z-.5)*.7; }
 // 16 ceniza: dunas finas, grietas y rescoldos que laten
 if(k==16u){ float c=ru(q,84,145u),w=sin((float(q.x)*.3-float(q.y)*.8+ru(q,50,146u)*30.)*.35); vec3 v=vor(q,52,147u); float a=v.y-v.x; if(c>.6&&a<2.&&az(q/2,148u)>.35){ fila=oro+64.; return 1.6+1.4*sin(t*1.3+v.z*20.)+(a<.8?1.:0.); } return c>.57&&a<4.?-1.4:w>.75?.6:w<-.82?-.5:0.; }
 // 17 chatarral: chapas medio enterradas, con remaches, y manchas de aceite
 if(k==17u){ ivec2 b=ivec2(floor(vec2(q)/vec2(104.,78.))),p=q-b*ivec2(104,78); float h=az(b,150u); if(h>.66){ vec2 o=vec2(6.+az(b,151u)*34.,4.+az(b,152u)*24.),z=vec2(p)-o; float in_=(az(b,153u)-.5)*.6; z=vec2(z.x+z.y*in_,z.y-z.x*in_*.5); vec2 L=vec2(38.+az(b,154u)*22.,24.+az(b,155u)*18.); if(z.x>0.&&z.y>0.&&z.x<L.x&&z.y<L.y&&ru(q,19,156u)>.22){ fila=(h>.86?pBrea:pOxi)+64.; float e=min(min(z.x,z.y),min(L.x-z.x,L.y-z.y)); return e<1.4?4.:e>3.&&e<5.4&&int(z.x+z.y)%9<2?4.8:mod(z.x,19.)<1.3?1.:2.4+(az(q/3,157u)>.7?-.9:az(q>>1,158u)>.85?.7:0.); } } float a=ru(q,44,159u)*.7+ru(q,12,160u)*.3; if(a>.7) return -1.7; return az(q>>1,161u)>.95?1.2:a<.3?-.5:0.; }
 // 18 vetas de éter: grietas por las que corre la luz
 if(k==18u){ vec3 v=vor(q+ivec2(ru(q,21,162u)*12.),60,163u); float a=v.y-v.x,z=ru(q,100,164u); if(z>.52&&a<1.9){ float on=ru(q+ivec2(int(t*14.),int(t*9.)),40,165u); fila=pEter+64.; return a<.9?3.6+on*2.:2.+on*1.6; } if(z>.5&&a<4.2) return -1.2; return (v.z-.5)*.8+(z>.52&&az(q>>1,166u)>.988?1.6:0.); }
 // 19 charcos helados
 if(k==19u){ float c=ru(q,42,167u)*.75+ru(q,11,168u)*.25; if(c>.58){ fila=vid+64.; if(c<.6) return 6.; vec3 v=vor(q,24,169u); return v.y-v.x<1.2?6.:3.5+(v.z-.5)*1.2+(ru(q,9,170u)>.7?.8:0.); } return c>.55?.9:c<.3?-.6:az(q>>1,58u)>.985?1.4:0.; }
 // 22 hierba alta: el viento la peina en olas
 if(k==22u){ float o=sin((float(q.x)*.9+float(q.y)*.35)*.045-t*1.5+ru(q,90,171u)*7.),g=az(q/ivec2(2,5),172u); return (o>.55?.75:o<-.7?-.4:0.)+(g>.8?.7:g<.16?-.7:0.); }
 // 21 losas de una sala, 24 tablones, 25 chapas remachadas (mazmorras: src/mundo/hueco.ts)
 if(k==21u){ ivec2 T=ivec2(38,26); int f=((q.y%T.y)+T.y)%T.y,j=(q.y-f)/T.y,x=q.x+int(az(ivec2(j,1),190u)*38.),g=((x%T.x)+T.x)%T.x,i=(x-g)/T.x; float a=az(ivec2(i,j),191u),z=ru(q,64,192u); if(a>.84){ if(g==T.x/2||f==T.y/2) return -1.5; } if(g<2||f<2) return g<1||f<1?-2.1:-1.; float n=(a-.5)*1.5+(g<3||f<3?.7:g>T.x-2||f>T.y-2?-.5:0.); vec3 v=vor(q,52,193u); if(v.y-v.x<1.4&&z>.56) return -1.7; if(a<.07&&ru(q,9,194u)>.42) return -1.4+az(q>>1,195u); return n+(az(q>>1,196u)>.97?-.7:az(q>>1,196u)<.02?.6:0.); }
 if(k==24u){ int f=((q.y%13)+13)%13,j=(q.y-f)/13,x=q.x+int(az(ivec2(j,2),197u)*90.),g=((x%90)+90)%90,i=(x-g)/90; float a=az(ivec2(i,j),198u); if(f<1||g<1) return -2.1; if((g==4||g==86)&&(f==4||f==9)) return -1.8; return (a-.5)*1.6+(f<2?.6:f>11?-.6:0.)+(ru(ivec2(q.x/3,q.y*4),7,199u)>.66?-.5:0.); }
 if(k==25u){ ivec2 T=ivec2(46,46),b=ivec2(floor(vec2(q)/vec2(T))),p=q-b*T; int e=min(min(p.x,p.y),min(45-p.x,45-p.y)); float a=az(b,200u); if(e<1) return -2.2; ivec2 r=ivec2(min(p.x,45-p.x),min(p.y,45-p.y)); if(length(vec2(r-ivec2(5)))<2.) return r.x+r.y<10?1.6:-.8; if(e<2) return .8; if(a>.72){ return (p.x+p.y)%8<2?.7:(p.x+p.y)%8<3?-1.:-.1; } return (a-.5)*1.1+(ru(q,21,201u)>.7?-.8:0.)+(az(q>>1,202u)>.98?.8:0.); }
 return 0.; }
// lava: placas oscuras que se mueven despacio, con el fuego asomando entre ellas
vec2 magma(ivec2 q,float bor,float fila){ ivec2 r=q+ivec2(int(t*2.),int(t*1.1))+ivec2(ru(q,23,120u)*14.,ru(q,23,121u)*14.); vec3 v=vor(r,42,122u); float a=v.y-v.x,z=ru(q,70,123u)+.12*sin(t*.7+float(q.x+q.y)*.02); float to=a<1.3?(z>.45?5.2:4.2):a<3.?3.7:a<5.?2.8:z>.7?3.2:.7+v.z*1.5+(az(q>>1,125u)>.9?.6:0.); if(bor<3.+ru(q,7,124u)*3.) to=5.8; else if(bor<8.) to=max(to,4.2); return vec2(fila+1024.,to); }
// lo lejos que queda de una casilla de agua que está a otra altura (el pie de una catarata o de un muelle natural)
float hastaMuro(vec2 p,ivec2 c,uint nivel){ float d=99.; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ uvec4 v=celda(c+ivec2(a,b)); if((v.g&127u)==nivel) continue; vec2 o=vec2(c+ivec2(a,b))*48.; d=min(d,length(max(max(o-p,p-o-48.),vec2(0.)))); } return d; }
// orilla curva: cuánta agua hay alrededor, sumada con una campana de 3x3 casillas (x) y otra ancha de 5x5 (y); 0,5 es justo la orilla
vec2 costa(vec2 p,ivec2 c,uint nivel,bool agua){ vec2 f=p/48.-vec2(c),r=vec2(0.); vec3 wx=vec3(.5*(1.-f.x)*(1.-f.x),.5+f.x-f.x*f.x,.5*f.x*f.x),wy=vec3(.5*(1.-f.y)*(1.-f.y),.5+f.y-f.y*f.y,.5*f.y*f.y); float s=0.;
 for(int a=-2;a<=2;a++) for(int b=-2;b<=2;b++){ uvec4 v=celda(c+ivec2(a,b)); float w=float(v.g>=128u&&(agua||(v.g&127u)==nivel)); if(abs(a)<2&&abs(b)<2) r.x+=wx[a+1]*wy[b+1]*w; vec2 e=vec2(a,b)+.5-f; float k=max(0.,1.-dot(e,e)/6.25); r.y+=k*w; s+=k; } r.y/=s; return r; }
vec2 olas(ivec2 q,float bor,float hondo,float fila){ if(cueva>.5&&abs(fila-pLava)<.5) return magma(q,bor,fila); float x=float(q.x-q.y),y=float(q.x+q.y); if(bor<2.4+ru(q+ivec2(int(t*2.5)),6,24u)*2.6) return vec2(fila+1024.,6.);
 float k=ru(q,110,23u)*.7+ru(q,34,26u)*.3,o=ru(ivec2(int(x*.55+t*5.),int(y*2.1+ru(q,40,25u)*26.)),17,22u),e=.65+.35*sin(t*.9+k*40.),tono=hondo<.3?4.1:hondo<.58?3.5:3.;
 if(bor>8.&&bor<10.5+ru(q,9,27u)*2.&&ru(q+ivec2(int(t*2.)),15,28u)>.45) tono+=1.1; return vec2(fila+1024.,tono+(o>.86-k*.12?1.3*e:o<.05+k*.2?-1.:0.)); }
// el mar: canal b de sus casillas = distancia a tierra en medias casillas (5 bits) y fuerza (3 bits). Todo se lee suavizado entre casillas
${GLSL_OLAS}uniform float bravura; uniform vec4 estela[16]; uniform int nE;
vec2 lejania(vec2 p){ vec2 q=p/48.-.5,f=q-floor(q); ivec2 b=ivec2(floor(q)); vec2 r=vec2(0.); for(int i=0;i<4;i++){ ivec2 e=ivec2(i&1,i>>1); uvec4 v=celda(b+e); r+=(v.g>=128u?vec2(v.b&31u,v.b>>5):vec2(0.))*(e.x>0?f.x:1.-f.x)*(e.y>0?f.y:1.-f.y); } return r; }
float fuerzaMar(vec2 l){ return smoothstep(${CALMA}.,${ENTERO}.,l.x)*l.y/7.*bravura*smoothstep(1.,2.,l.y); }
// q: casilla quieta del agua en píxeles de mundo; l: lejanía; A: fuerza de las olas. Devuelve el tono de 0 (hondo) a 6 (espuma)
float mar(vec2 p,vec2 l,float A,float bor,uint cl){ ivec2 q=ivec2(floor(p))+oS*48; vec2 pq=vec2(q),pen; float ju; vec3 o=oleaje(pq,A,t,pen,ju); vec3 N=normalize(vec3(-pen,max(ju,.25))); float sube=o.z/${ALTO_MAR.toFixed(1)}, e=(l.x*.5-.5)*48.;
 // mar helado: placas de hielo a la deriva, con el canto azul
 if(cl==1u||cl==2u){ ivec2 w=q+ivec2(ru(q,31,46u)*22.,ru(q,31,47u)*22.); vec3 c=vor(w,cl==1u?150:86,45u); float b=c.y-c.x-(cl==1u?3.:9.)*ru(q,60,48u),n=ru(q,37,49u); bool hay=cl==1u||c.z<.62;
  if(cl==1u&&b<4.) return b<1.6?1.:3.; if(hay&&b>7.) return b<(cl==1u?8.5:10.)?5.:c.z<.1&&b<22.?5.:n>.66||(cl==1u&&sin((pq.x*.6+pq.y+ru(q,70,51u)*60.)*.11)>.93)?5.:cl==1u&&n<.16?4.4:az(q>>1,50u)>.985?5.:6.; if(hay&&b>2.) return cl==1u?5.:3.; }
 // rizos: vetas alargadas que siguen el viento
 vec2 v=vec2(dot(pq,vec2(.85,.52)),dot(pq,vec2(-.52,.85))); float ri=ru(ivec2(int(v.x*.8-t*9.),int(v.y*.3+ru(q,46,25u)*20.)),11,22u),gr=ru(q+ivec2(int(t*5.)),150,23u);
 float to=1.7+sube*2.1+(dot(N,S)-S.z)*3.4*max(dia,.4)+(gr-.5)*.45+(ri>.76?.55:ri<.17?-.45:0.); to+=max(0.,dot(N.xy,V.xy))*max(0.,sube+.25)*3.4; // la cresta deja pasar la luz
 to+=1.7*(1.-smoothstep(10.,150.,e)); // bajo fondo: turquesa
 // espuma: encaje en las crestas que rompen, y su rastro detrás
 float es=smoothstep(.66,.4,ju)*step(.12,A),ra=smoothstep(.86,.6,ju)*smoothstep(.3,.62,gr)*step(.12,A);
 // rompientes: rayas que van hacia la orilla y se deshacen
 if(e>3.&&e<165.&&cl>2u){ float se=(e+t*15.+ru(q,120,29u)*70.+ru(q,34,30u)*12.)/92.,f=fract(se),n=az(ivec2(int(floor(se)),q.y/190),35u),cer=1.-smoothstep(40.,165.,e),an=.075*cer+.02; if(f<an&&ru(q,26,36u)>.26+.4*(1.-cer)) es=1.; else if(f<.42) ra=max(ra,(1.-f/.42)*cer*(.35+.5*n)); }
 for(int i=0;i<nE;i++){ vec4 h=estela[i]; float d=length(p-h.xy); if(d<h.z) ra=max(ra,h.w*(1.-.4*d/h.z)*(d>h.z-7.?1.5:1.)); }
 if(es>.03||ra>.03){ vec3 c=vor(q+ivec2(ru(q,13,37u)*7.,ru(q,13,38u)*7.),21,39u); float hilo=c.y-c.x; if(es>.75||hilo<es*9.) return 6.; if(hilo<ra*5.5) return ra>.55?6.:5.; to+=max(es,ra)*.8; }
 if(bor<3.+ru(q+ivec2(int(t*2.5)),6,24u)*3.) return 6.; if(bor>9.&&bor<12.&&ru(q+ivec2(int(t*2.)),17,28u)>.42) return 5.;
 float br=dot(normalize(N+vec3((ri-.5)*.5,(gr-.5)*.3,0.)),normalize(S+V)); if(dia>.4&&br>.985&&az(q>>1,uint(int(t*3.))+40u)>.8) return 6.; // destellos del sol
 return clamp(to,0.,4.49); }
// mata de hierba dibujada en el suelo: tres o cuatro briznas claras con su base oscura
float briznas(ivec2 q,uint s,float cuantas){ ivec2 k=ivec2(15,13),m=((q%k)+k)%k,b=(q-m)/k; if(az(b,s)>cuantas) return 0.; ivec2 o=ivec2(4+int(az(b,s+1u)*7.),4+int(az(b,s+2u)*5.)),d=m-o; int h=d.x-d.y,v=-(d.x+d.y); if(abs(h)>5) return 0.; if(v>=-2&&v<0) return abs(h)<5?-.9:0.; int alto=int(6.-abs(float(h))*.8+az(b+ivec2(h,0),s+3u)*3.); return v>=0&&v<alto&&((h&3)==1||(h&3)==2)?(v>alto-3?1.5:.8):0.; }
// calle: tierra pisada (era 1), losas (2), adoquín (3), asfalto (4), mármol (5) o piedra azul (6), con el borde comido por el campo. Devuelve x<0 si ahí no hay calle
vec2 calle(ivec2 q,vec2 r,uint k){ float hw=((k&16u)!=0u?22.:17.)+(ru(q,13,91u)-.5)*(tCalle>3.5?2.:7.)+(ru(q,5,92u)-.5)*(tCalle>3.5?1.:4.),d; r-=24.; float ax=abs(r.x),ay=abs(r.y); d=length(vec2(ax,ay)*.96);
 if((k&1u)!=0u&&r.y<0.) d=min(d,ax); if((k&4u)!=0u&&r.y>0.) d=min(d,ax); if((k&2u)!=0u&&r.x>0.) d=min(d,ay); if((k&8u)!=0u&&r.x<0.) d=min(d,ay); if(d>hw) return vec2(-1.,0.);
 float b=hw-d,o=b<1.4?-1.:b<3.?-.3:0.; int e=int(tCalle+.5);
 if(e<=1){ float g=ru(q,24,93u)*.6+ru(q,7,94u)*.4; return vec2(pCalle,o+(g>.62?.55:g<.36?-.5:0.)+(az(q/ivec2(3,2),95u)>.965?1.1:az(q>>1,96u)<.03?-.8:0.)); }
 if(e==4){ bool largo=(k&5u)==5u&&(k&10u)==0u,ancho=(k&10u)==10u&&(k&5u)==0u; float l=largo?ax:ay,m=largo?r.y:r.x; if(b<4.5) return vec2(pPiedra,(b>3.5?-1.6:.3)+(int(m+24.)%12==0?-.8:0.)); if((largo||ancho)&&l<1.2&&abs(m)<13.) return vec2(oro,.2); return vec2(pCalle,(ru(q,31,97u)>.62?.3:-.1)+(az(q>>1,98u)>.95?.6:az(q>>1,98u)<.05?-.6:0.)); }
 ivec2 t=e==2?ivec2(17,11):e==3?ivec2(9,7):ivec2(24,24); int f=(q.y%t.y+t.y)%t.y,j=(q.y-f)/t.y,x=q.x+((j&1)*t.x)/2+(e==2?int(az(ivec2(j,1),99u)*8.):0),g=(x%t.x+t.x)%t.x,i=(x-g)/t.x; float a=az(ivec2(i,j),100u); if(b<6.&&a<.3&&e<4) return vec2(-1.,0.);
 if(g<1||f<1) return vec2(pCalle,e>=5?-1.:-1.9); float n=(a-.5)*(e>=5?.7:1.1)+((g<2||f<2)?.45:0.)+o-(az(q,101u)>.965?.7:0.); if(e==2){ bool pi=a>.82; return vec2(pi?pPiedra:pCalle,n-(pi?-.1:1.15)); } return vec2(pCalle,n-(e==3?.25:0.)+(e>=5&&((i+j)&1)==0?-.55:0.)); }
vec2 suelo(vec3 P){ ivec2 q=ivec2(floor(P.xy))+oS*48,c=ivec2(floor(P.xy/48.)); uvec4 yo=celda(c); uint nivel=yo.g&127u; bool agua=yo.g>=128u,cerca=false; uint sal=agua?yo.b:0u; float fila=float(yo.r),tono,bor=99.; vec2 w=vec2(agua?1.:0.,agua?1.:0.);
 for(int a=-2;a<=2;a++) for(int b=-2;b<=2;b++){ uvec4 v=celda(c+ivec2(a,b)); if((v.g>=128u)!=agua) cerca=true; if(v.g>=128u&&(v.g&127u)==nivel) sal=max(sal,v.b); }
 if(cerca) w=costa(P.xy,c,nivel,agua); float ori=(w.x-.47)*48.+(ru(q,30,5u)-.5)*9.+(ru(q,8,6u)-.5)*4.; float moja=0.; if(sal>31u&&cueva<.5){ moja=sin(t*.75+ru(q,130,12u)*9.)*4.+3.; ori+=moja; } // la ola lame la arena y se va
 if(ori>0.){ if(!agua) for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ uvec4 v=celda(c+ivec2(a,b)); if(v.g>=128u&&(v.g&127u)==nivel){ fila=float(v.r); agua=true; } } bor=cerca?(ori>19.?99.:ori):99.; if(agua){ if(cerca) bor=min(bor,hastaMuro(P.xy,c,nivel)); if(sal>31u&&cueva<.5) return vec2(fila+1024.,mar(P.xy,lejania(P.xy),0.,bor,sal>>5)); return olas(q,bor,cerca?(w.y-.5)*2.+min(ori,24.)*.004:1.,fila); } }
 if(agua||(cerca&&w.y>.2+(ru(q,34,8u)-.5)*.16+(ru(q,9,7u)-.5)*.07)){ float h=ru(q,16,9u); return vec2(pArena,ori>-4.?-1.2:ori>-7.-max(0.,5.-moja)*1.6?-.6:(w.y<.25?-.5:0.)+(h>.64?.45:h<.26?-.4:0.)+(az(q>>1,4u)>.965?-1.:az(q>>1,4u)<.02?.9:0.)); }
 if(yo.b>=32u){ vec2 z=calle(q,P.xy-vec2(c)*48.,yo.b-32u); if(z.x>=0.) return z; }
 vec2 j=(vec2(ru(q,11,31u),ru(q,11,32u))-.5)*34.+(vec2(az(q>>1,33u),az(q>>1,34u))-.5)*7.; uvec4 v=celda(ivec2(floor((P.xy+j)/48.))); if(v.g==yo.g) fila=float(v.r); else v=yo;
 if(v.b==12u){ float n=ru(q,21,93u)*.6+ru(q,6,94u)*.4; if(n>.37) return vec2(pBarro,(n<.4?-.9:n>.66?.5:-.1)+(az(q/ivec2(3,2),95u)>.93?1.1:az(q>>1,96u)<.04?-.8:0.)); }
 if(v.b>=32u||v.b==12u) v.b=v.a>0u&&cueva<.5?10u:abs(float(v.r)-pHierba)<.5?9u:0u; float labio=99.; for(int a=0;a<4;a++){ ivec2 e=ivec2((a&1)*((a&2)-1),(1-(a&1))*((a&2)-1)); uvec4 k=celda(c+e); if((k.g&127u)<nivel){ vec2 r=P.xy/48.-vec2(c); labio=min(labio,48.*(e.x>0?1.-r.x:e.x<0?r.x:e.y>0?1.-r.y:r.y)); } }
 if(v.b==15u||v.b==23u){ float c=ru(q,130,175u)*.7+ru(q,26,176u)*.3; if(c>.47){ vec3 g=vor(q+ivec2(ru(q,30,177u)*20.),78,178u); float a=g.y-g.x; if(v.b==15u) fila=vid; fila+=1024.; if(c<.482||labio<2.2) return vec2(fila,v.b==15u?6.:5.6); float s=sin((float(q.x)*.7+float(q.y)+ru(q,60,179u)*40.)*.16); if(ru(q,90,180u)>.55&&a<4.5) return vec2(fila,a<1.2?.8:a<2.8?1.8:5.6); return vec2(fila,a<1.3?5.6:3.7+(g.z-.5)*1.3+(s>.93?1.4:0.)+(az(q>>1,58u)>.99?1.5:0.)); } v.b=4u; }
 if(v.b==20u){ float w=sin((float(q.x)*.55+float(q.y)+ru(q,80,181u)*60.)*.16),s=ru(q,110,182u); return vec2(fila,(w>.8?.9:w<-.82?-.75:0.)*step(.4,ru(q,70,183u))+(s>.66?.5:s<.33?-.45:0.)+(labio<2.2?1.:0.)+(az(q>>1,58u)>.994?1.2:0.)); }
 if(v.b==4u||v.b==10u||v.b==11u){ float n=ru(q,74,84u)*.5+ru(q,23,85u)*.33+ru(q,7,86u)*.17,h=v.b==10u?.42:.27,s=ru(q,96,87u)*.6+ru(q,28,88u)*.4; if(v.b>=10u&&n<h) return vec2(fila,(n>h-.022?-1.6:tono)+briznas(q,41u,.6)); if(v.a>0u) fila=float(v.a); return vec2(fila,(v.b>=10u&&n<h+.018?1.:s>.6?.75:s<.36?-.62:0.)+(labio<2.2?1.:0.)+(az(q>>1,58u)>.994?1.2:0.)+(sin((float(q.x)*.5+float(q.y)+ru(q,46,59u)*34.)*.13)>.965&&ru(q,60,89u)>.5?-.6:0.)); }
 bool verde=v.b==1u||v.b==8u||v.b==9u||v.b==22u; float g=ru(q,58,1u)*.5+ru(q,21,2u)*.32+ru(q,6,3u)*.18; tono=-.3+(g>.66?.75:g>.6?.4:g<.31?-.85:g<.38?-.45:0.)+(labio<2.2?1.3:labio<5.+ru(q,7,83u)*5.?.6:0.);
 if(v.b==7u){ float mo=ru(q,120,81u)*.7+ru(q,24,82u)*.3; if(mo>.66&&cueva<.5){ verde=true; fila=pHierba; tono-=mo<.68?1.4:.3; } }
 if(verde){ tono+=briznas(q,41u,v.b==9u?.62:.42)+briznas(q+ivec2(7,5),47u,.3); return vec2(fila,tono+(v.b==7u?0.:detalle(v.b==9u?0u:v.b,q,fila))); }
 float p=az(q>>1,3u),de=detalle(v.b,q,fila); return vec2(fila,fila>1023.5?de:tono+de+(p>.975?.7:p<.025?-.7:0.)); }
`;
export const F_CARA = COMUN + LUZ + SUELO + `in vec2 uv; in vec3 P; flat in vec3 N; flat in vec2 T,G,D; in vec3 Nt; in vec2 M; uniform float hayMar;
void main(){ nacer(); if(G.y==250.){ if(hayMar>.5){ uvec4 k=celda(ivec2(floor(M.xy/48.))); if(k.g>=128u&&(k.b&31u)>=6u&&k.b>31u) discard; } vec2 z=suelo(vec3(M,P.z)); if(z.x<1023.5) z.y*=mix(.62,1.,smoothstep(.15,.7,fz)); salida(vec2(z.x+4096.,(z.y+6.)*20.)/255.,P,z.x>1023.5?N:normalize(Nt*vec3(2.6,2.6,1.)),G); return; } vec2 k=uv; if(G.y==2.&&D.y>9.) k.y=mod(uv.y-t*46.,D.y-12.); ivec2 q=ivec2(clamp(floor(k),vec2(0.),D-1.)); vec4 x=dibujo(ivec2(T)+q); if(G.y==2.&&D.y-uv.y<9.) x=dibujo(ivec2(T)+ivec2(clamp(floor(uv),vec2(0.),D-1.)));
 if(fz<.8&&G.y!=2.){ vec2 dx=dFdx(uv)*.27,dy=dFdy(uv)*.27; float n=0.,s=0.,hu=0.; for(int i=0;i<4;i++){ vec4 y=dibujo(ivec2(T)+ivec2(clamp(floor(uv+dx*float((i&1)*2-1)+dy*float((i>>1)*2-1)),vec2(0.),D-1.))); if(y.r>.99) hu++; else { if(x.r>.99) x=y; if(y.r==x.r){ s+=y.g; n++; } } } if(hu>2.) discard; if(n>0.) x.g=s/n; } // de lejos, cada píxel es la media de varios
 if(G.y==1.){ vec2 c=floor(vec2(dot(P,vec3(.707,-.707,0.))/9.,dot(P,vec3(.707,.707,0.))/1.5)); float a=h1(c.x+c.y*57.3),f=fract(a*9.7+t*.12); if(a>.86&&f<.16) x.g=min(1.,x.g+(f<.05||f>.11?1.:2.)*20./255.); }
 salida(x.rg,P,normalize(N),G); }`;
// el mar abierto: una malla de 3x3 trozos por casilla que sube y baja; la forma y la espuma se calculan con las mismas olas
export const LADOS_MAR = 3;
export const V_MAR = COMUN + `layout(location=0) in vec2 aC; uniform highp usampler2D mapaS; uniform ivec2 oM,oS; uniform float bravura; uniform float zMar; flat out int Ti; out vec2 p0; out vec3 P; out vec2 L;
uvec4 celda(ivec2 c){ return texelFetch(mapaS,(c+oM)&255,0); }
${GLSL_OLAS}void main(){ Ti=0; int i=gl_VertexID/6,k=gl_VertexID%6; vec2 e=vec2(k==1||k==2||k==4?1.:0.,k==2||k==4||k==5?1.:0.); p0=(aC+(vec2(i%${3},i/${3})+e)/${3}.)*48.+pos.xy;
 vec2 q=p0/48.-.5,f=q-floor(q); ivec2 b=ivec2(floor(q)); L=vec2(0.); for(int j=0;j<4;j++){ ivec2 d=ivec2(j&1,j>>1); uvec4 v=celda(b+d); L+=(v.g>=128u?vec2(v.b&31u,v.b>>5):vec2(0.))*(d.x>0?f.x:1.-f.x)*(d.y>0?f.y:1.-f.y); }
 float A=smoothstep(${CALMA}.,${ENTERO}.,L.x)*L.y/7.*bravura*smoothstep(1.,2.,L.y),ju; vec2 pen; vec3 o=oleaje(p0+vec2(oS)*48.,A,t,pen,ju); P=vec3(p0+o.xy,zMar+o.z); gl_Position=vista(esc3(P)); }`;
export const F_MAR = COMUN + LUZ + SUELO + `in vec2 p0; in vec3 P; in vec2 L; void main(){ nacer(); uvec4 yo=celda(ivec2(floor(p0/48.))); ivec2 q=ivec2(floor(p0))+oS*48; vec2 j=(vec2(ru(q,19,31u),ru(q,19,32u))-.5)*60.; uvec4 v=celda(ivec2(floor((p0+j)/48.))); float fila=float(v.g>=128u&&v.b>31u?v.r:yo.r);
 salida(vec2(fila+5120.,(mar(p0,L,fuerzaMar(L),99.,(v.g>=128u&&v.b>31u?v.b:yo.b)>>5)+6.)*20.)/255.,P,vec3(0.,0.,1.),vec2(30000.+float(yo.g&127u),250.)); }`;
export const F_BOLA = COMUN + LUZ + `in vec2 q; flat in vec3 C; flat in float r; flat in vec2 T,G; flat in float ruido;
void main(){ nacer(); float a=dot(q,q); if(a>=1.) discard; vec3 N=R*q.x+U*q.y+V*sqrt(1.-a); vec4 p=vista(esc3(C)+V*sqrt(1.-a)*r*.88); gl_FragDepth=p.z*.5+.5;
 ivec2 k=ivec2(0); if(ruido>.5) k=ivec2(floor((atan(N.y,N.x)/6.2832+.5)*31.99),floor((N.z*.5+.5)*15.99)); salida(dibujo(ivec2(T)+k).rg,C+N*r,N,G); }`;
export const F_SC = COMUN + `in vec2 uv; in vec3 P; flat in vec3 N; flat in vec2 T,G,D; void main(){ if(G.y!=250.&&dibujo(ivec2(T)+ivec2(clamp(floor(uv),vec2(0.),D-1.))).r>.99) discard; }`;
export const F_SB = COMUN + `in vec2 q; flat in vec3 C; flat in float r; flat in vec2 T,G; flat in float ruido; void main(){ if(dot(q,q)>=1.) discard; }`;
// personajes en 2D: una lámina de pie que siempre mira a la cámara, con un píxel de dibujo por píxel de pantalla
export const V_FIG = COMUN + `layout(location=0) in vec3 aP; layout(location=1) in vec4 aR; layout(location=2) in vec4 aK; uniform vec2 tam,des,pant; uniform float esc; uniform sampler2D mS,mLuz; uniform vec3 rLuz; uniform float dia,bajo,cueva; uniform vec3 amb,aura; uniform highp usampler2D mapaS; uniform ivec2 oM; uniform sampler2D nieb; uniform vec4 rNieb; out vec2 uv; flat out vec3 tinte; flat out float nb,prof,tras;
float tapa(vec3 p){ vec4 q=sombra(p,cS,sM.x); vec2 k=q.xy*.5+.5; if(any(lessThan(k,vec2(0.)))||any(greaterThan(k,vec2(1.)))) return 0.; return texture(mS,k).r<q.z*.5+.5-2.5/FON*.5?1.:0.; }
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vec3 A=aP+pos; vec4 c=vista(esc3(A)); vec2 pie=(c.xy*.5+.5)*tam; float px=.7071,h; vec2 k;
 tras=step(2048.,aK.x); k=vec2(q.x*aK.z-mod(aK.x,4096.),q.y*aK.w-aK.y); h=max(0.,k.y)*px; k*=fz; c.z-=(3.+h*V.z/max(U.z,.25))/FON; uv=aR.xy+vec2(q.x,1.-q.y)*aR.zw;
 float s=0.; for(int i=0;i<5;i++) s+=tapa(A+vec3(float(i-2)*3.,float(i%2)*4.-2.,6.+float(i)*5.)); s=s/5.*dia; float lu=textureLod(mLuz,(A.xy-rLuz.xy)/rLuz.z,0.).r,lam=lu*smoothstep(.35,.8,1.-dia);
 vec3 l=mix(vec3(.34,.40,.70),mix(vec3(1.),vec3(1.08,.9,.74),bajo),dia); l*=mix(vec3(1.),vec3(.66,.64,.82),s); tinte=mix(l,vec3(1.12,.9,.64),clamp(lam*1.15,0.,.9)*(1.-dia)); if(cueva>.5){ uint a=texelFetch(mapaS,(ivec2(floor(A.xy/48.))+oM)&255,0).a; tinte=amb*.8*mix(1.,.8,s)+vec3(.34,.22,.10)*max(lu,float(a>>4)/15.)+aura*.3*float(a&15u)/15.; } nb=(1.-textureLod(nieb,(A.xy-rNieb.xy)/rNieb.zw,0.).r)*.86; prof=c.z*.5+.5; gl_Position=vec4(((pie+k)*esc-des)/pant*2.-1.,c.z,1.); }`;
// las figuras se pintan ya sobre la pantalla (no en el dibujo pequeño), para que al andar no den saltitos; lo que las tapa sale de la profundidad del dibujo
export const F_FIG = COMUN + `uniform sampler2D figu,pr; uniform float cueva,esc; uniform vec2 des; in vec2 uv; flat in vec3 tinte; flat in float nb,prof,tras; out vec4 o; vec4 l(vec2 p){ return texelFetch(figu,ivec2(p),0); }
void main(){ bool tapa=prof>texelFetch(pr,ivec2((gl_FragCoord.xy+des)/esc),0).r; if(tapa&&tras<.5) discard; vec4 c; float w=abs(dFdx(uv.x));
 if(w<1.){ vec2 u=uv-.5,b=floor(u),f=clamp((u-b-.5)/w+.5,0.,1.); c=mix(mix(l(b),l(b+vec2(1.,0.)),f.x),mix(l(b+vec2(0.,1.)),l(b+1.),f.x),f.y); } else { c=vec4(0.); for(int i=0;i<4;i++) c+=l(floor(uv+w*.27*vec2(float((i&1)*2-1),float((i>>1)*2-1))))*.25; }
 if(c.a<.08) discard; if(tapa){ o=vec4(mix(c.rgb,vec3(.55,.8,1.)*c.a,.55),c.a)*.5; return; } o=vec4(mix(min(c.rgb*tinte,vec3(c.a)),(cueva>.5?vec3(.02,.02,.05):vec3(.10,.10,.17))*c.a,cueva>.5?min(1.,nb*1.16):nb),c.a); }`;
export const V_TODO = `#version 300 es
void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.); }`;
// contornos y paletas: las mismas reglas que la versión dibujada
export const F_TINTA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; uniform sampler2D c0,c1,pr,pal; uniform ivec2 tam; uniform float dia,bajo,sel,cueva,fz; uniform vec3 amb,aura; uniform sampler2D capa,nieb; uniform vec4 rCapa,rNieb; uniform vec3 R,U,V,foco; uniform vec2 med,org; uniform float rel; out vec4 o;
// sombras de nubes: ruido suave que cruza el mapa, en dos escalones y con la orilla punteada, para que siga siendo pixel art
float az(vec2 p){ p=mod(p,256.); return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+1.),f.x),f.y); }
float nube(vec2 w,ivec2 k){ vec2 p=(floor((w+org)/4.)*4.+vec2(rel*26.,rel*11.))/620.; float n=ru(p)*.62+ru(p*2.)*.26+ru(p*4.)*.12+(((k.x+k.y)&1)==0?.012:-.012); return step(.56,n)*.55+step(.63,n)*.45; }
void main(){ ivec2 k=ivec2(gl_FragCoord.xy); float z=texelFetch(pr,k,0).r; vec4 a=texelFetch(c0,k,0),b=texelFetch(c1,k,0); ivec2 v[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1)); vec3 fondo=cueva>.5?vec3(.02,.02,.05):mix(vec3(.045,.06,.075),vec3(.1,.133,.14),dia); bool borde=false,oro=false; int id=int(a.r*255.+.5); bool brilla=(id&128)!=0,fijo=(id&64)!=0; float t=a.g*10.-2.; bool humo=a.b+a.a<.001; { int hb=int(a.a*255.+.5)>>5; id|=hb<<8; a.a-=float(hb)*32./255.; }
 for(int i=0;i<4;i++){ ivec2 q=k+v[i]; if(any(lessThan(q,ivec2(0)))||any(greaterThanEqual(q,tam))) continue; float y=texelFetch(pr,q,0).r; vec4 g=texelFetch(c0,q,0); g.a-=float(int(g.a*255.+.5)>>5)*32./255.; vec4 n=texelFetch(c1,q,0); bool h=g.b+g.a<.001;
  if(sel>0.&&abs(n.a*255.-sel)<.5&&y<1.&&abs(b.a*255.-sel)>.5) oro=true;
  if(z==1.){ if(y<1.&&!h) borde=true; continue; } if(y==1.||h||humo) continue; float dd=(z-y)*16000.*fz; bool otro=any(greaterThan(abs(g.ba-a.ba),vec2(.002)));
  if(otro&&dd>2.2) t=min(t,dd>7.?mix(1.5,0.,smoothstep(.25,.9,fz)):mix(2.6,.8,smoothstep(.25,.9,fz))); else if(!otro&&i==0&&!fijo&&abs(dd)<2.5&&n.r-b.r>.3) t+=.9; }
 if(oro){ o=vec4(1.,.85,.38,1.); return; } if(z==1.){ o=vec4(borde?vec3(.106,.102,.22)*mix(.6,1.,dia):fondo,1.); return; }
 vec2 n2=(vec2(k)+.5)/vec2(tam)*2.-1.; vec2 w=(foco+R*n2.x*med.x+U*n2.y*med.y-V*(z*2.-1.)*8000.).xy;
 vec3 c=texelFetch(pal,ivec2(int(clamp(floor(t+.5),0.,6.)),(id&63)|((id>>2)&448)),0).rgb; int hz=int(b.b*255.+.5); float lum=clamp(floor(clamp(b.b*1.3,0.,1.)*5.+(((k.x+k.y)&1)==0?.72:.28))/5.,0.,.9); /* la luz de los fuegos, en cinco anillos con la orilla punteada */ vec3 luzC=amb*(.20+.62*dia)+vec3(.78,.50,.20)*float(hz>>4)/15.+(aura*.78-.12)*float(hz&15)/15.; if(!brilla&&cueva>.5) c*=luzC; else if(!brilla){ vec3 luz=mix(vec3(.36,.44,.82),mix(vec3(1.),vec3(1.1,.9,.72),bajo),dia); luz=mix(luz,vec3(1.24,.86,.56),lum*(1.-dia)); c*=luz; } if(!brilla&&cueva<.5) c*=mix(vec3(.93,.96,1.1),vec3(1.06,1.02,.93),clamp(t/5.,0.,1.)); if(b.a*255.>249.5){ vec4 d=texture(capa,(w-rCapa.xy)/rCapa.zw); float s=clamp(.32+t*.17,.45,1.08); vec3 l=mix(vec3(.36,.44,.82),vec3(1.),dia); l=mix(l,vec3(1.24,.86,.56),lum*(1.-dia)); if(cueva>.5) l=luzC; c=c*(1.-d.a)+d.rgb*s*l; }
 if(!brilla&&cueva<.5&&dia>.05) c*=mix(vec3(1.),vec3(.74,.80,.93),nube(w,k)*dia);
 { float ni=1.-texture(nieb,(w-rNieb.xy)/rNieb.zw).r; c=cueva>.5?mix(c,vec3(.02,.02,.05),ni):mix(c,vec3(.10,.10,.17),ni*.86); if(brilla&&ni>.5) brilla=false; } o=vec4(min(c,1.),brilla?0.:1.); }`;
// de noche, lo que brilla (alfa 0) deja un halo de escalones. Ampliar: cada píxel de dibujo queda como un cuadrado limpio aunque la escala no sea entera (solo se mezcla la raya entre dos)
export const F_COPIA = `#version 300 es
precision highp float; uniform sampler2D c0; uniform float s,noche; uniform vec2 des; out vec4 o; vec3 c(vec2 p){ return texelFetch(c0,ivec2(p),0).rgb; }
void main(){ vec2 u=(gl_FragCoord.xy+des)/s-.5,b=floor(u),f=clamp((u-b-.5)*s+.5,0.,1.); o=vec4(mix(mix(c(b),c(b+vec2(1.,0.)),f.x),mix(c(b+vec2(0.,1.)),c(b+1.),f.x),f.y),1.);
 if(noche>.02){ ivec2 k=ivec2(floor((gl_FragCoord.xy+des)/s)); vec3 h=vec3(0.); const ivec2 v[8]=ivec2[8](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1),ivec2(1,1),ivec2(-1,1),ivec2(1,-1),ivec2(-1,-1)); for(int r=1;r<4;r++) for(int i=0;i<8;i++){ vec4 g=texelFetch(c0,k+v[i]*(r*2-1),0); h+=g.rgb*(1.-g.a)/float(r*r+1); } h=floor(min(h*.16,vec3(.42))*14.+.5)/14.; o.rgb+=h*noche*(1.-o.rgb); } }`;


/** mapa de luz: una mancha redonda por cada fuego; donde se pisan manda la más fuerte */
export const V_LUZ = `#version 300 es
precision highp float; layout(location=0) in vec3 aF; uniform vec3 rLuz; out vec2 q; void main(){ vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; q=k*80.; gl_Position=vec4((aF.xy+q*aF.z-rLuz.xy)/rLuz.z*2.-1.,0.,1.); }`;
export const F_LUZ = `#version 300 es
precision highp float; in vec2 q; out vec4 o; void main(){ o=vec4(1.-smoothstep(8.,78.,length(q)),0.,0.,1.); }`;
