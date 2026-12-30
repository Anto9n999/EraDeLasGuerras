// JUEGO 3D: los programas de la tarjeta gráfica. Todo se dibuja en pequeño (un píxel de dibujo = un píxel de lienzo), con paletas cortas y
// contornos, y luego se amplía sin suavizar: por eso parece pixel art aunque sea 3D.
import { ALTO_MAR, CALMA, ENTERO, GLSL_OLAS } from './oleaje';
export const RAD = Math.PI / 180, R2 = Math.SQRT2, ZF = 0.751; // ZF: las alturas se acortan un poco, para que las casas no parezcan torres
export const COMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
uniform sampler2DArray atlas; uniform sampler2D tabla; uniform vec3 R,U,V,foco; uniform vec2 med; uniform mat3 giro; uniform vec3 pos; uniform float t,grupo,fz;
uniform vec3 sR,sU,S,dC,cS; uniform vec2 sM; uniform int modo;
const float Q=32.,ZF=${ZF},FON=8000.;
// cada punto del atlas es un número de color dentro de la tabla de su bloque de 512x512 (paleta y tono)
vec4 dibujo(ivec2 p){return texelFetch(tabla,ivec2(int(texelFetch(atlas,ivec3(p.x,p.y&2047,p.y>>11),0).r*255.+.5),(p.y>>9)*8+(p.x>>9)),0);}
vec3 esc3(vec3 p){return vec3(p.xy,p.z*ZF);}
vec4 vista(vec3 e){vec3 d=e-foco;return vec4(dot(d,R)/med.x,dot(d,U)/med.y,-dot(d,V)/FON,1.);}
vec4 sombra(vec3 p,vec3 c,float m){vec3 d=p-c;return vec4(dot(d,sR)/m,dot(d,sU)/m,-dot(d,S)/FON,1.);}
`;
export const V_CARA = COMUN + `layout(location=0) in vec3 aO; layout(location=1) in vec3 aU; layout(location=2) in vec3 aV; layout(location=3) in vec4 aN; layout(location=4) in vec2 aT; layout(location=5) in vec2 aG; layout(location=6) in vec2 aD;
out vec2 uv; out vec3 P,Nt; out vec2 M; flat out vec3 N; flat out vec2 T,G,D; flat out int Ti;
vec3 nor(float w){ vec2 n=(vec2(mod(w,256.),floor(w/256.))-128.)/127.; return vec3(n,sqrt(max(0.,1.-dot(n,n)))); }
void main(){ bool ter=aG.y==250.; vec3 u=aU/Q,v=aV/Q; float lu=length(u),lv=length(v); vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1),ex=vec2(.03/lu,.03/lv); q=q*(1.+2.*ex)-ex; uv=q*vec2(lu,lv);
 P=giro*(aO/Q+u*q.x+v*q.y)+pos; N=giro*aN.xyz; T=aT; int f=int(aG.y),h=f>>10; Ti=h>0?h-1+(f&127)*63:0; G=vec2(aG.x+grupo,float(h>0?(f&128)/128*248:f&1023)); D=aD; Nt=N; M=P.xy;
 if(ter){ P+=aN.xyz*63.5*q.x*q.y; M=floor(P.xy/48.+.5)*48.; N=vec3(0.,0.,1.); Nt=nor(gl_VertexID==0?aT.x:gl_VertexID==1?aT.y:gl_VertexID==2?aD.x:aD.y); }
 if(modo==0){ gl_Position=vista(esc3(P)); vec3 nv=normalize(vec3(N.xy,N.z/ZF)); if(!ter&&dot(nv,V)<.02) gl_Position=vec4(2.,2.,2.,1.); }
 else { gl_Position=sombra(P,modo==1?cS:dC,modo==1?sM.x:sM.y); if(aN.w<.001) gl_Position=vec4(2.,2.,2.,1.); } }`;
export const V_BOLA = COMUN + `layout(location=0) in vec4 aC; layout(location=1) in vec2 aT; layout(location=2) in vec2 aG;
out vec2 q; flat out vec3 C; flat out float r; flat out vec2 T,G; flat out float ruido; flat out int Ti; uniform float pHoja,pPino,pCopa,cueva,aire;
// el viento pasa en rachas y mueve las copas de los árboles, siempre a píxeles enteros del dibujo (el tronco y la sombra se quedan quietos)
vec3 brisa(vec3 c){ int pa=int(dibujo(ivec2(aT)).r*255.+.5); if(modo!=0||cueva>.5||!(pa==int(pCopa)||pa==int(pHoja)||pa==int(pPino))) return vec3(0.); float w=sin(dot(c.xy,vec2(.013,.007))-t*1.25)+.6*sin(dot(c.xy,vec2(.041,-.029))+t*2.1); return R*floor(w*aire*fz+.5)/fz; }
void main(){ q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; C=giro*(aC.xyz/Q)+pos; C+=brisa(C); r=aC.w/256.; T=aT; int f=int(aG.y); int h=f>>10; Ti=h>0?h-1+(f&127)*63:0; G=vec2(aG.x+grupo,float(h>0?(f&128)/128*248:f&255)); ruido=float((f>>8)&1);
 if(modo==0) gl_Position=vista(esc3(C)+(R*q.x+U*q.y)*r*.88); else { gl_Position=sombra(C+(sR*q.x+sU*q.y)*r,modo==1?cS:dC,modo==1?sM.x:sM.y); if((f&512)==0&&modo==1) gl_Position=vec4(2.,2.,2.,1.); } }`;
export const LUZ = `flat in int Ti; uniform sampler2D mS,mD; uniform float dia; uniform sampler2D mLuz; uniform vec3 rLuz; uniform float nace; uniform float vid,oro; uniform sampler2D tinte; uniform float pCopa;
// una sola salida de enteros con las dos cosas (byte alto: paleta, tono y grupo; byte bajo: normal, luz y marca): con dos salidas, en Windows cada
// programa se volvía a compilar entero, parando el juego, la primera vez que se pintaba con él
layout(location=0) out uvec4 junto;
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
void salida(vec2 tx,vec3 P,vec3 N,vec2 G){ int id=int(tx.x*255.+.5),pal; bool fijo; if(id>=4096){ fijo=(id&1024)!=0; pal=id&1023; } else { if(id==255) discard; fijo=id>=64; pal=id&63; } int era0=pal; if(Ti>0&&pal>=int(pCopa)&&pal<int(pCopa)+3) pal=int(texelFetch(tinte,ivec2(Ti,pal-int(pCopa)),0).r*255.+.5); float to=tx.y*255./20.-6.; bool brilla=false; if(Ti>0&&texelFetch(tinte,ivec2(Ti,3),0).r>.5){ if(fijo) to=min(to,.4); else if(era0==pal) to-=2.2; }
 // en invierno, donde nieva: nieve encima de copas y rocas, y a trozos en los tejados
 // (248 = lo que se recoge: sin nieve, para que se vea). En las copas la nieve cuaja en los racimos, con un borde en sombra antes de la hoja
 if(!fijo&&cueva<.5&&G.y<248.&&N.z>.3){ uvec4 cn=celda(ivec2(floor(P.xy/48.))); int ni=int(cn.b==12u?(cn.a>32767u?cn.r:0u):cn.a); if(ni>0){ float r=h1(floor(P.x*.5)+floor(P.y*.5)*57.+floor(P.z*.5)*13.); bool copa=(era0==int(pCopa)||pal==int(pHoja)||pal==int(pPino))&&G.y<9.; float cu=N.z+to*.2+r*.1; if(copa?cu>.62:tejas>0.&&N.z>.42&&(G.y>9.||Ti>0)&&N.z<.93&&sin(P.x*.11+P.z*.05)+sin(P.y*.13-P.x*.05)+sin(P.x*.31+P.y*.27)*.5+r*.3>-.15){ pal=ni; to=copa&&cu<.8?-1.7:clamp(to*.4,-.6,.6); } } }
 float lam=0.; float noche=1.-dia;
 lam=luzEn(P,N); lam*=cueva>.5?1.-.65*smoothstep(.8,.9,dia):smoothstep(.35,.8,noche); vec2 rs=cueva>.5?resplandor(P.xy+N.xy*20.):vec2(0.);
 if(!fijo){ float d=dot(N,S),b; if(d<=0.) b=1.25+d*.5; else { vec3 p=P+N*.9; float lad=min(9.,sqrt(1.-min(d*d,1.))/max(d,.05)),s=max(tapado(mS,p,cS,sM.x,lad),tapado(mD,p,dC,sM.y,lad)); b=1.6+(s>.5?mix(1.75,.25,smoothstep(.13,.4,fz)):3.2)*d; /* de lejos las sombras se suavizan: si no, llenan el campo de rayas */ } to+=mix(1.9+.7*N.z+.25*N.y,b,dia)+lam*1.7+(rs.x+rs.y)*1.1; }
 else if(pal==int(vid)&&to>1.25&&noche>.45&&h1(floor(G.x*.5)+G.y*7.)>.3){ pal=int(oro); to=to>3.?5.:4.; brilla=true; } else if((pal==int(oro)&&to>4.)||(cueva>.5&&(Ti>0||pal==int(pLava)))) brilla=true;
 vec2 nv=vec2(dot(N,R),dot(N,U)); vec4 o0=vec4((float(pal&63)+(fijo?64.:0.)+(brilla?128.:0.))/255.,clamp((to+2.)/10.,0.,1.),mod(G.x,256.)/255.,(mod(floor(G.x/256.),32.)+float(pal>>6)*32.)/255.),o1=vec4(nv*.5+.5,cueva>.5?(floor(min(1.,max(lam,rs.x))*15.+.5)*16.+floor(min(1.,rs.y)*15.+.5))/255.:lam,G.y/255.); junto=uvec4(clamp(o0,0.,1.)*255.+.5)*256u+uvec4(clamp(o1,0.,1.)*255.+.5); }
`;
/** el suelo se reparte en tres programas, y cada uno pinta solo sus puntos y deja los demás: 0 = campo, nieve, playa y calles; 1 = agua y lava;
 *  2 = los biomas con dibujo propio. Así cada uno compila en un momento y a la vez que los otros, y los dos últimos solo se usan donde hacen falta */
export const SUELO = (pase: 0 | 1 | 2) => `#define PASE ${pase}
uniform ivec2 oS; uniform float pBrea,pTurq,pEter,pOxi,pCalle,tCalle,pPiedra,pHierba,pArena,pAgua,pRoja;
// OJO con el tiempo de compilar: en Windows (Direct3D) el compilador copia cada función en cada sitio donde se llama y mira juntas todas las ramas. Con todo
// en un programa, los ruidos sueltos y un «return» en cada rama tardaba 46 s. Por eso aquí se piden de cuatro en cuatro (az4, ru4: cuestan lo mismo que uno), los
// de cada clase de suelo salen de una tabla (así hay una sola llamada para todas) y cada función tiene una sola salida al final.
vec4 az4(ivec4 x,ivec4 y,uvec4 s){ uvec4 h=uvec4(x)*374761393u+uvec4(y)*668265263u+s*2246822519u; h=(h^(h>>13))*1274126177u; return vec4((h^(h>>16))&65535u)/65535.; }
float az(ivec2 p,uint s){ return az4(p.xxxx,p.yyyy,uvec4(s)).x; }
// ruido suave de casillas de c píxeles: uno, o cuatro a la vez (cada uno con su punto, su tamaño y su semilla)
float ru(ivec2 p,int c,uint s){ ivec2 m=((p%c)+c)%c,b=(p-m)/c; vec2 f=vec2(m)/float(c); f=f*f*(3.-2.*f); vec4 a=az4(b.xxxx+ivec4(0,1,0,1),b.yyyy+ivec4(0,0,1,1),uvec4(s)); vec2 k=mix(a.xz,a.yw,f.x); return mix(k.x,k.y,f.y); }
vec4 ru4(ivec4 x,ivec4 y,ivec4 c,uvec4 s){ ivec4 m=((x%c)+c)%c,n=((y%c)+c)%c,a=(x-m)/c,b=(y-n)/c; vec4 f=vec4(m)/vec4(c),g=vec4(n)/vec4(c); f=f*f*(3.-2.*f); g=g*g*(3.-2.*g); return mix(mix(az4(a,b,s),az4(a+1,b,s),f),mix(az4(a,b+1,s),az4(a+1,b+1,s),f),g); }
vec4 ru4(ivec2 p,ivec4 c,uvec4 s){ return ru4(p.xxxx,p.yyyy,c,s); }
// retículo de piedras o grietas: distancia a la más cercana, a la segunda, y un número propio de la más cercana
vec3 vor(ivec2 q,int c,uint s){ ivec2 m=((q%c)+c)%c,b=(q-m)/c; vec3 r=vec3(99.,99.,0.); for(int i=0;i<9;i++){ ivec2 o=ivec2(i/3-1,i%3-1),k=b+o; vec4 a=az4(k.xxxx,k.yyyy,uvec4(s,s+1u,s+2u,0u)); float e=length(vec2(o*c-m)+a.xy*float(c)); r=e<r.x?vec3(e,r.x,a.z):vec3(r.x,min(r.y,e),r.z); } return r; }
#if PASE==2
// clase de suelo (canal b): 1 flores, 2 ondas de arena, 3 barro cuarteado, 4 nieve, 5 charcos, 6 grietas de lava, 7 lajas de roca, 8 hojarasca, 9 hierba alta,
// 13 brea, 14 pozas termales, 16 ceniza, 17 chatarral, 18 vetas de éter, 19 charcos helados, 21 losas, 22 hierba alta con viento, 24 tablones, 25 chapas
// por clase: tamaño y semilla de sus cuatro ruidos; retículo (tamaño, semilla y cuánto lo tuerce el ruido w); semillas de los puntos sueltos (dos en q/2 y uno a su aire)
const ivec4 RC[26]=ivec4[26](ivec4(1),ivec4(1),ivec4(150,240,64,58),ivec4(64,1,1,9),ivec4(1),ivec4(38,11,9,1),ivec4(90,1,1,1),ivec4(70,1,17,17),ivec4(17,1,1,1),ivec4(1),ivec4(1),ivec4(1),ivec4(1),ivec4(58,15,40,1),ivec4(68,17,5,9),ivec4(1),ivec4(84,50,1,1),ivec4(19,44,12,1),ivec4(100,1,1,21),ivec4(42,11,9,1),ivec4(1),ivec4(64,9,1,1),ivec4(90,1,1,1),ivec4(1),ivec4(7,1,1,1),ivec4(21,1,1,1));
const uvec4 RS[26]=uvec4[26](uvec4(0),uvec4(0),uvec4(173,174,51,52),uvec4(56,0,0,55),uvec4(0),uvec4(60,61,62,0),uvec4(66,0,0,0),uvec4(70,0,76,69),uvec4(72,0,0,0),uvec4(0),uvec4(0),uvec4(0),uvec4(0),uvec4(130,131,136,0),uvec4(140,141,142,55),uvec4(0),uvec4(145,146,0,0),uvec4(156,159,160,0),uvec4(164,0,0,162),uvec4(167,168,170,0),uvec4(0),uvec4(192,194,0,0),uvec4(171,0,0,0),uvec4(0),uvec4(199,0,0,0),uvec4(201,0,0,0));
const ivec3 VC[26]=ivec3[26](ivec3(0),ivec3(0),ivec3(0),ivec3(25,53,6),ivec3(0),ivec3(0),ivec3(44,63,0),ivec3(64,68,16),ivec3(0),ivec3(0),ivec3(0),ivec3(0),ivec3(0),ivec3(0),ivec3(31,144,6),ivec3(0),ivec3(52,147,0),ivec3(0),ivec3(60,163,12),ivec3(24,169,0),ivec3(0),ivec3(52,193,0),ivec3(0),ivec3(0),ivec3(0),ivec3(0));
const uvec3 PS[26]=uvec3[26](uvec3(0),uvec3(0),uvec3(54,0,0),uvec3(0),uvec3(0),uvec3(0),uvec3(67,0,0),uvec3(0),uvec3(0,0,71),uvec3(0),uvec3(0),uvec3(0),uvec3(0),uvec3(0),uvec3(0),uvec3(0),uvec3(0,0,148),uvec3(158,161,157),uvec3(166,0,0),uvec3(58,0,0),uvec3(0),uvec3(195,196,0),uvec3(0,0,172),uvec3(0),uvec3(0),uvec3(202,0,0));
float detalle(uint k,ivec2 q,inout float fila){ float o=0.,f=-1.; /* f = color propio (fijo) */ if(k>0u&&k<26u){
 vec4 R=ru4(k==24u?ivec2(q.x/3,q.y*4):q,RC[k],RS[k]); ivec3 vc=VC[k]; vec3 v=vec3(0.); if(vc.x>0) v=vor(q+ivec2(vec2(R.w,k==7u?R.z:R.w)*float(vc.z)),vc.x,uint(vc.y)); float a=v.y-v.x;
 ivec2 h=q>>1,d=k==16u?q/2:k==22u?q/ivec2(2,5):q/3; vec4 z=az4(ivec4(h.xx,d.xx),ivec4(h.yy,d.yy),uvec4(PS[k],0u));
 float mv=0.; if(k==13u||k==14u||k==18u) mv=ru(q+(k==13u?ivec2(R.z*50.):k==14u?ivec2(int(t*4.),int(t*2.)):ivec2(int(t*14.),int(t*9.))),k==13u?30:k==14u?19:40,k==13u?137u:k==14u?143u:165u);
  if(k==2u){ float du=fract((float(q.x)*.42+float(q.y)*.9+R.x*150.)/210.),w=sin((float(q.x)*.42+float(q.y)*.9+R.z*26.)*.4); o=(R.y>.4?(du<.05?1.1:du<.22?.45:du>.86?-1.15:du>.7?-.5:0.):0.)+(w>.7?.6:w<-.8?-.45:0.)*step(.45,R.w+z.x*.12); }
  if(k==3u) o=(a<1.9?-1.5:a<3.4?.45:0.)*step(.5,R.x+.08)+(v.z-.5)*.7;
  if(k==5u){ float c=R.x*.75+R.y*.25; if(c>.63){ f=pAgua; o=c<.655?2.2:1.6+(R.z>.7?.8:0.); } else o=c>.58?-1.2:c>.54?-.5:0.; }
  if(k==6u){ if(R.x>.64&&a<1.7){ f=oro; o=4.2+(z.x>.5?.7:0.); } else if(R.x>.61&&a<3.6){ f=pRoja; o=3.; } else o=a<4.6?-1.3:(v.z-.5)*1.; }
  if(k==7u){ o=(v.z-.5)*1.5; if(R.x>.45) o+=a<1.6?-1.6:a<4.?.9:0.; if(R.x<.36){ vec3 g=vor(q,9,77u); o+=g.x<2.4+g.z*1.6?(g.z>.5?1.1:.5):g.x<4.4?-.7:0.; } }
  if(k==8u) o=z.z>.93?1.:z.z<.1?-.9:R.x>.64?-.5:0.;
  if(k==9u){ int g=q.x/3; float e=az(ivec2(g,(q.y+int(az(ivec2(g,1),73u)*7.))/7),74u); o=e>.9?.7:e<.09?-.6:0.; }
  // 13 brea: balsas negras con irisaciones y burbujas que se hinchan y revientan
  if(k==13u){ float c=R.x*.72+R.y*.28; if(c>.57){ f=pBrea; if(c>=.585){ ivec2 b=ivec2(floor(vec2(q)/26.)); vec4 g=az4(b.xxxx,b.yyyy,uvec4(132,133,134,135)); float e=fract(t*.22+g.x*7.),r=length(vec2(q-b*26)-vec2(6.)-g.yz*14.),T=e*6.5; if(c>.61&&g.w>.6&&e<.93&&r<T) o=r>T-1.4?3.8:q.y%3==0?1.:2.; else if(mv>.66&&mv<.7){ f=pTurq; o=1.6; } else if(mv>.7&&mv<.725){ f=pOxi; o=2.; } else o=mv<.3?1.6:.6; } } else o=c>.54?-1.5:c>.5?-.7:0.; }
  // 14 pozas termales: anillos de naranja a azul, con costra blanca
  if(k==14u){ float c=R.x*.8+R.y*.2+R.z*.03-.075; if(c>.6){ f=c<.612?vid:c<.632?pOxi:c<.652?oro:pTurq; o=c<.612?5.4:c<.632?4.:c<.652?3.4:(c<.68?4.2:c<.72?3.2:2.3)+(mv>.74?1.2:0.); } else o=c>.57?1.5:c>.54?.8:(a<1.7?-1.1:0.)+(v.z-.5)*.7; }
  // 16 ceniza: dunas finas, grietas y rescoldos que laten
  if(k==16u){ float w=sin((float(q.x)*.3-float(q.y)*.8+R.y*30.)*.35); if(R.x>.6&&a<2.&&z.z>.35){ f=oro; o=1.6+1.4*sin(t*1.3+v.z*20.)+(a<.8?1.:0.); } else o=R.x>.57&&a<4.?-1.4:w>.75?.6:w<-.82?-.5:0.; }
  // 17 chatarral: chapas medio enterradas, con remaches, y manchas de aceite
  if(k==17u){ float c=R.y*.7+R.z*.3; o=c>.7?-1.7:z.y>.95?1.2:c<.3?-.5:0.; ivec2 b=ivec2(floor(vec2(q)/vec2(104.,78.))),p=q-b*ivec2(104,78); float g=az(b,150u); if(g>.66){ vec4 e=az4(b.xxxx,b.yyyy,uvec4(151,152,154,155)); vec2 s=vec2(p)-vec2(6.+e.x*34.,4.+e.y*24.),L=vec2(38.+e.z*22.,24.+e.w*18.); float in_=(az(b,153u)-.5)*.6; s=vec2(s.x+s.y*in_,s.y-s.x*in_*.5);
   if(s.x>0.&&s.y>0.&&s.x<L.x&&s.y<L.y&&R.x>.22){ f=g>.86?pBrea:pOxi; float m=min(min(s.x,s.y),min(L.x-s.x,L.y-s.y)); o=m<1.4?4.:m>3.&&m<5.4&&int(s.x+s.y)%9<2?4.8:mod(s.x,19.)<1.3?1.:2.4+(z.z>.7?-.9:z.x>.85?.7:0.); } } }
  // 18 vetas de éter: grietas por las que corre la luz
  if(k==18u){ if(R.x>.52&&a<1.9){ f=pEter; o=a<.9?3.6+mv*2.:2.+mv*1.6; } else o=R.x>.5&&a<4.2?-1.2:(v.z-.5)*.8+(R.x>.52&&z.x>.988?1.6:0.); }
  // 19 charcos helados
  if(k==19u){ float c=R.x*.75+R.y*.25; if(c>.58){ f=vid; o=c<.6||a<1.2?6.:3.5+(v.z-.5)*1.2+(R.z>.7?.8:0.); } else o=c>.55?.9:c<.3?-.6:z.x>.985?1.4:0.; }
  // 22 hierba alta: el viento la peina en olas
  if(k==22u){ float w=sin((float(q.x)*.9+float(q.y)*.35)*.045-t*1.5+R.x*7.); o=(w>.55?.75:w<-.7?-.4:0.)+(z.z>.8?.7:z.z<.16?-.7:0.); }
  // 21 losas de una sala, 24 tablones, 25 chapas remachadas (mazmorras: src/mundo/hueco.ts)
  if(k==21u||k==24u){ bool lo=k==21u; ivec2 T=lo?ivec2(38,26):ivec2(90,13); int n=((q.y%T.y)+T.y)%T.y,j=(q.y-n)/T.y,x=q.x+int(az(ivec2(j,lo?1:2),lo?190u:197u)*(lo?38.:90.)),g=((x%T.x)+T.x)%T.x,i=(x-g)/T.x; float e=az(ivec2(i,j),lo?191u:198u);
   if(lo) o=e>.84&&(g==19||n==13)?-1.5:g<1||n<1?-2.1:g<2||n<2?-1.:a<1.4&&R.x>.56?-1.7:e<.07&&R.y>.42?-1.4+z.x:(e-.5)*1.5+(g<3||n<3?.7:g>36||n>24?-.5:0.)+(z.y>.97?-.7:z.y<.02?.6:0.);
   else o=n<1||g<1?-2.1:(g==4||g==86)&&(n==4||n==9)?-1.8:(e-.5)*1.6+(n<2?.6:n>11?-.6:0.)+(R.x>.66?-.5:0.); }
  if(k==25u){ ivec2 b=ivec2(floor(vec2(q)/46.)),p=q-b*46,r=min(p,45-p); int e=min(r.x,r.y); float g=az(b,200u); o=e<1?-2.2:length(vec2(r-5))<2.?(r.x+r.y<10?1.6:-.8):e<2?.8:g>.72?((p.x+p.y)%8<2?.7:(p.x+p.y)%8<3?-1.:-.1):(g-.5)*1.1+(R.x>.7?-.8:0.)+(z.x>.98?.8:0.); }
 } if(f>-.5) fila=f+1024.; return o; }
#endif
#if PASE==1
// lava: placas oscuras que se mueven despacio, con el fuego asomando entre ellas
vec2 magma(ivec2 q,float bor,float fila){ vec4 R=ru4(q,ivec4(23,23,70,7),uvec4(120,121,123,124)); vec3 v=vor(q+ivec2(int(t*2.),int(t*1.1))+ivec2(R.xy*14.),42,122u); float a=v.y-v.x,z=R.z+.12*sin(t*.7+float(q.x+q.y)*.02),to=a<1.3?(z>.45?5.2:4.2):a<3.?3.7:a<5.?2.8:z>.7?3.2:.7+v.z*1.5+(az(q>>1,125u)>.9?.6:0.); return vec2(fila+1024.,bor<3.+R.w*3.?5.8:bor<8.?max(to,4.2):to); }
// lo lejos que queda de una casilla de agua que está a otra altura (el pie de una catarata o de un muelle natural)
float hastaMuro(vec2 p,ivec2 c,uint nivel){ float d=99.; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ vec2 o=vec2(c+ivec2(a,b))*48.; if((celda(c+ivec2(a,b)).g&127u)!=nivel) d=min(d,length(max(max(o-p,p-o-48.),vec2(0.)))); } return d; }
#endif
// orilla curva: cuánta agua hay alrededor, sumada con una campana de 3x3 casillas (x) y otra ancha de 5x5 (y); 0,5 es justo la orilla
vec2 costa(vec2 p,ivec2 c,uint nivel,bool agua){ vec2 f=p/48.-vec2(c),r=vec2(0.); vec3 wx=vec3(.5*(1.-f.x)*(1.-f.x),.5+f.x-f.x*f.x,.5*f.x*f.x),wy=vec3(.5*(1.-f.y)*(1.-f.y),.5+f.y-f.y*f.y,.5*f.y*f.y); float s=0.;
 for(int a=-2;a<=2;a++) for(int b=-2;b<=2;b++){ uvec4 v=celda(c+ivec2(a,b)); float w=float(v.g>=128u&&(agua||(v.g&127u)==nivel)); if(abs(a)<2&&abs(b)<2) r.x+=wx[a+1]*wy[b+1]*w; vec2 e=vec2(a,b)+.5-f; float k=max(0.,1.-dot(e,e)/6.25); r.y+=k*w; s+=k; } r.y/=s; return r; }
#if PASE==1
vec2 olas(ivec2 q,float bor,float hondo,float fila){ float x=float(q.x-q.y),y=float(q.x+q.y); vec4 R=ru4(q,ivec4(110,34,40,9),uvec4(23,26,25,27)); ivec3 d=ivec3(int(t*2.5),int(t*2.),0);
 vec4 W=ru4(ivec4(q.xx+d.xy,int(x*.55+t*5.),0),ivec4(q.yy+d.xy,int(y*2.1+R.z*26.),0),ivec4(6,15,17,1),uvec4(24,28,22,0)); float k=R.x*.7+R.y*.3,o=W.z,e=.65+.35*sin(t*.9+k*40.),tono=hondo<.3?4.1:hondo<.58?3.5:3.;
 if(bor>8.&&bor<10.5+R.w*2.&&W.y>.45) tono+=1.1; return vec2(fila+1024.,bor<2.4+W.x*2.6?6.:tono+(o>.86-k*.12?1.3*e:o<.05+k*.2?-1.:0.)); }
// el mar: canal b de sus casillas = distancia a tierra en medias casillas (5 bits) y fuerza (3 bits). Todo se lee suavizado entre casillas
${GLSL_OLAS}uniform float bravura; uniform vec4 estela[16]; uniform int nE;
vec2 lejania(vec2 p){ vec2 q=p/48.-.5,f=q-floor(q); ivec2 b=ivec2(floor(q)); vec2 r=vec2(0.); for(int i=0;i<4;i++){ ivec2 e=ivec2(i&1,i>>1); uvec4 v=celda(b+e); r+=(v.g>=128u?vec2(v.b&31u,v.b>>5):vec2(0.))*(e.x>0?f.x:1.-f.x)*(e.y>0?f.y:1.-f.y); } return r; }
float fuerzaMar(vec2 l){ return smoothstep(${CALMA}.,${ENTERO}.,l.x)*l.y/7.*bravura*smoothstep(1.,2.,l.y); }
// mar helado: placas de hielo a la deriva, con el canto azul (99 = agua libre)
float placas(ivec2 q,bool uno){ vec4 R=ru4(q,ivec4(31,31,60,37),uvec4(46,47,48,49)); vec3 c=vor(q+ivec2(R.xy*22.),uno?150:86,45u); float b=c.y-c.x-(uno?3.:9.)*R.z,n=R.w; bool hay=uno||c.z<.62;
 return uno&&b<4.?(b<1.6?1.:3.):hay&&b>7.?(b<(uno?8.5:10.)||(c.z<.1&&b<22.)||n>.66||(uno&&sin((float(q.x)*.6+float(q.y)+ru(q,70,51u)*60.)*.11)>.93)?5.:uno&&n<.16?4.4:az(q>>1,50u)>.985?5.:6.):hay&&b>2.?(uno?5.:3.):99.; }
// q: casilla quieta del agua en píxeles de mundo; l: lejanía; A: fuerza de las olas. Devuelve el tono de 0 (hondo) a 6 (espuma)
float mar(vec2 p,vec2 l,float A,float bor,uint cl){ ivec2 q=ivec2(floor(p))+oS*48; vec2 pq=vec2(q); float sal=99.; if(cl==1u||cl==2u) sal=placas(q,cl==1u); if(sal>98.){ vec2 pen; float ju; vec3 o=oleaje(pq,A,t,pen,ju),N=normalize(vec3(-pen,max(ju,.25))); float sube=o.z/${ALTO_MAR.toFixed(1)},e=(l.x*.5-.5)*48.;
 // rizos: vetas alargadas que siguen el viento
 vec4 R=ru4(q,ivec4(46,120,34,26),uvec4(25,29,30,36)); vec2 v=vec2(dot(pq,vec2(.85,.52)),dot(pq,vec2(-.52,.85))); ivec3 d=ivec3(int(t*5.),int(t*2.5),int(t*2.));
 vec4 W=ru4(ivec4(int(v.x*.8-t*9.),q.xxx+d),ivec4(int(v.y*.3+R.x*20.),q.yyy+d),ivec4(11,150,6,17),uvec4(22,23,24,28)); float ri=W.x,gr=W.y;
 float to=1.7+sube*2.1+(dot(N,S)-S.z)*3.4*max(dia,.4)+(gr-.5)*.45+(ri>.76?.55:ri<.17?-.45:0.); to+=max(0.,dot(N.xy,V.xy))*max(0.,sube+.25)*3.4; // la cresta deja pasar la luz
 to+=1.7*(1.-smoothstep(10.,150.,e)); // bajo fondo: turquesa
 // espuma: encaje en las crestas que rompen, y su rastro detrás
 float es=smoothstep(.66,.4,ju)*step(.12,A),ra=smoothstep(.86,.6,ju)*smoothstep(.3,.62,gr)*step(.12,A);
 // rompientes: rayas que van hacia la orilla y se deshacen
 if(e>3.&&e<165.&&cl>2u){ float se=(e+t*15.+R.y*70.+R.z*12.)/92.,f=fract(se),n=az(ivec2(int(floor(se)),q.y/190),35u),cer=1.-smoothstep(40.,165.,e),an=.075*cer+.02; if(f<an&&R.w>.26+.4*(1.-cer)) es=1.; else if(f<.42) ra=max(ra,(1.-f/.42)*cer*(.35+.5*n)); }
 for(int i=0;i<nE;i++){ vec4 h=estela[i]; float d=length(p-h.xy); if(d<h.z) ra=max(ra,h.w*(1.-.4*d/h.z)*(d>h.z-7.?1.5:1.)); }
 if(es>.03||ra>.03){ vec4 K=ru4(q,ivec4(13,13,1,1),uvec4(37,38,0,0)); vec3 c=vor(q+ivec2(K.xy*7.),21,39u); float hilo=c.y-c.x; if(es>.75||hilo<es*9.) sal=6.; else if(hilo<ra*5.5) sal=ra>.55?6.:5.; to+=max(es,ra)*.8; }
 float br=dot(normalize(N+vec3((ri-.5)*.5,(gr-.5)*.3,0.)),normalize(S+V)); // destellos del sol
 if(sal>98.) sal=bor<3.+W.z*3.?6.:bor>9.&&bor<12.&&W.w>.42?5.:dia>.4&&br>.985&&az(q>>1,uint(int(t*3.))+40u)>.8?6.:clamp(to,0.,4.49); } return sal; }
#else
// mata de hierba dibujada en el suelo: tres o cuatro briznas claras con su base oscura
float briznas(ivec2 q,uint s,float cuantas){ ivec2 k=ivec2(15,13),m=((q%k)+k)%k,b=(q-m)/k; vec4 a=az4(b.xxxx,b.yyyy,uvec4(s,s+1u,s+2u,0u)); ivec2 d=m-ivec2(4+int(a.y*7.),4+int(a.z*5.)); int h=d.x-d.y,v=-(d.x+d.y),alto=int(6.-abs(float(h))*.8+az(b+ivec2(h,0),s+3u)*3.); return a.x>cuantas||abs(h)>5?0.:v>=-2&&v<0?(abs(h)<5?-.9:0.):v>=0&&v<alto&&((h&3)==1||(h&3)==2)?(v>alto-3?1.5:.8):0.; }
// calle: tierra pisada (era 1), losas (2), adoquín (3), asfalto (4), mármol (5) o piedra azul (6), con el borde comido por el campo. Devuelve x<0 si ahí no hay calle
vec2 calle(ivec2 q,vec2 r,uint k){ vec4 R=ru4(q,ivec4(13,5,24,7),uvec4(91,92,93,94)); float hw=((k&16u)!=0u?22.:17.)+(R.x-.5)*(tCalle>3.5?2.:7.)+(R.y-.5)*(tCalle>3.5?1.:4.),d; r-=24.; float ax=abs(r.x),ay=abs(r.y); d=length(vec2(ax,ay)*.96);
 if((k&1u)!=0u&&r.y<0.) d=min(d,ax); if((k&4u)!=0u&&r.y>0.) d=min(d,ax); if((k&2u)!=0u&&r.x>0.) d=min(d,ay); if((k&8u)!=0u&&r.x<0.) d=min(d,ay); vec2 sal=vec2(-1.,0.); if(d<=hw){
 float b=hw-d,o=b<1.4?-1.:b<3.?-.3:0.; int e=int(tCalle+.5); vec4 z=az4(ivec4(q.x>>1,q.x>>1,q.x/3,q.x),ivec4(q.y>>1,q.y>>1,q.y/2,q.y),uvec4(96,98,95,101));
 if(e<=1){ float g=R.z*.6+R.w*.4; sal=vec2(pCalle,o+(g>.62?.55:g<.36?-.5:0.)+(z.z>.965?1.1:z.x<.03?-.8:0.)); }
 else if(e==4){ bool largo=(k&5u)==5u&&(k&10u)==0u,ancho=(k&10u)==10u&&(k&5u)==0u; float l=largo?ax:ay,m=largo?r.y:r.x; sal=b<4.5?vec2(pPiedra,(b>3.5?-1.6:.3)+(int(m+24.)%12==0?-.8:0.)):(largo||ancho)&&l<1.2&&abs(m)<13.?vec2(oro,.2):vec2(pCalle,(ru(q,31,97u)>.62?.3:-.1)+(z.y>.95?.6:z.y<.05?-.6:0.)); }
 else { ivec2 t=e==2?ivec2(17,11):e==3?ivec2(9,7):ivec2(24,24); int f=(q.y%t.y+t.y)%t.y,j=(q.y-f)/t.y,x=q.x+((j&1)*t.x)/2+(e==2?int(az(ivec2(j,1),99u)*8.):0),g=(x%t.x+t.x)%t.x,i=(x-g)/t.x; float a=az(ivec2(i,j),100u),n=(a-.5)*(e>=5?.7:1.1)+((g<2||f<2)?.45:0.)+o-(z.w>.965?.7:0.); bool pi=e==2&&a>.82;
  if(!(b<6.&&a<.3&&e<4)) sal=g<1||f<1?vec2(pCalle,e>=5?-1.:-1.9):e==2?vec2(pi?pPiedra:pCalle,n-(pi?-.1:1.15)):vec2(pCalle,n-(e==3?.25:0.)+(e>=5&&((i+j)&1)==0?-.55:0.)); } } return sal; }
// tierra firme: nieve, hielo, arena de dunas, hierba y todo lo que tiene dibujo propio (detalle). El pase 0 deja sin pintar (x<0) lo del 2, y al revés
vec2 campo(ivec2 q,vec2 p,ivec2 c,uvec4 yo,uint nivel,vec2 baila){ float fila=float(yo.r),tono=0.; vec4 P=az4(q.xxxx>>1,q.yyyy>>1,uvec4(33,34,58,3)); vec2 j=(baila-.5)*34.+(P.xy-.5)*7.; uvec4 v=celda(ivec2(floor((p+j)/48.))); if(v.g==yo.g) fila=float(v.r); else v=yo;
 float n=0.; if(v.b==12u) n=ru(q,34,93u)*.55+ru(q,9,94u)*.45; bool barro=n>mix(.6,.53,smoothstep(.15,.4,fz)); float tierra=0.; if(v.b==12u){ tierra=float(v.a&4095u); if(v.a>32767u){ v.a=v.r; v.r=uint(pHierba); fila=pHierba; } else v.a=0u; } if(v.b>=32u||v.b==12u) v.b=v.a>0u&&cueva<.5?10u:abs(float(v.r)-pHierba)<.5?9u:0u;
 vec4 H=ru4(q,ivec4(130,26,120,24),uvec4(175,176,81,82)); float he=H.x*.7+H.y*.3,mo=H.z*.7+H.w*.3; bool hielo=v.b==15u||v.b==23u,musgo=v.b==7u&&mo>.66&&cueva<.5; if(hielo&&he<=.47){ hielo=false; v.b=4u; }
 bool nieve=v.b==4u||v.b==10u||v.b==11u,verde=v.b==1u||v.b==8u||v.b==9u||v.b==22u||musgo,propio=!barro&&!nieve&&!musgo&&v.b!=0u&&v.b!=1u&&v.b!=9u;
 float labio=99.; vec2 r=p/48.-vec2(c); for(int a=0;a<4;a++){ ivec2 e=ivec2((a&1)*((a&2)-1),(1-(a&1))*((a&2)-1)); if((celda(c+e).g&127u)<nivel) labio=min(labio,48.*(e.x>0?1.-r.x:e.x<0?r.x:e.y>0?1.-r.y:r.y)); }
 vec4 R=ru4(q,nieve?ivec4(74,23,7,96):ivec4(58,21,6,7),nieve?uvec4(84,85,86,87):uvec4(1,2,3,83)); float g=R.x*.5+R.y*.32+R.z*.18,mata=nieve||verde?briznas(q,41u,nieve?.6:v.b==9u?.62:.42)+(nieve?0.:briznas(q+ivec2(7,5),47u,.3)):0.;
 if(!nieve){ tono=-.3+(g>.66?.75:g>.6?.4:g<.31?-.85:g<.38?-.45:0.)+(labio<2.2?1.3:labio<5.+R.w*5.?.6:0.)+mata; if(!verde) tono+=P.w>.975?.7:P.w<.025?-.7:0.; }
#if PASE==0
 if(musgo){ fila=pHierba; tono-=mo<.68?1.4:.3; } if(v.b==1u&&az(q>>1,41u)>.985) tono+=1.; // flores
 if(nieve){ vec4 K=ru4(q,ivec4(28,46,60,1),uvec4(88,59,89,0)); float n=R.x*.5+R.y*.33+R.z*.17,h=v.b==10u?.36:.25,s=R.w*.6+K.x*.4; if(v.b>=10u&&n<h) tono=(n>h-.022?-1.6:0.)+mata; else { if(v.a>0u) fila=float(v.a); tono=(v.b>=10u&&n<h+.018?1.:s>.6?.75:s<.36?-.62:0.)+(labio<2.2?1.:0.)+(P.z>.994?1.2:0.)+(sin((float(q.x)*.5+float(q.y)+K.y*34.)*.13)>.965&&K.z>.5?-.6:0.); } }
 if(barro){ fila=tierra; tono=(n<.55?-1.:n>.68?.6:.1)+(az(q/ivec2(3,2),95u)>.93?1.1:az(q>>1,96u)<.04?-.8:0.); } if(propio) fila=-1.;
#else
 if(hielo){ vec4 K=ru4(q,ivec4(30,60,90,1),uvec4(177,179,180,0)); vec3 g=vor(q+ivec2(K.x*20.),78,178u); float a=g.y-g.x,s=sin((float(q.x)*.7+float(q.y)+K.y*40.)*.16); if(v.b==15u) fila=vid; fila+=1024.; tono=he<.482||labio<2.2?(v.b==15u?6.:5.6):K.z>.55&&a<4.5?(a<1.2?.8:a<2.8?1.8:5.6):a<1.3?5.6:3.7+(g.z-.5)*1.3+(s>.93?1.4:0.)+(P.z>.99?1.5:0.); }
 else if(v.b==20u){ vec4 K=ru4(q,ivec4(80,110,70,1),uvec4(181,182,183,0)); float w=sin((float(q.x)*.55+float(q.y)+K.x*60.)*.16),s=K.y; tono=(w>.8?.9:w<-.82?-.75:0.)*step(.4,K.z)+(s>.66?.5:s<.33?-.45:0.)+(labio<2.2?1.:0.)+(P.z>.994?1.2:0.); }
 else { float de=detalle(v.b,q,fila); tono=fila>1023.5?de:tono+de; } if(!propio) fila=-1.;
#endif
 return vec2(fila,tono); }
#endif
// color (fila de la paleta) y tono del suelo en ese punto; x<0 = le toca a otro pase
vec2 suelo(vec3 P){ ivec2 q=ivec2(floor(P.xy))+oS*48,c=ivec2(floor(P.xy/48.)); uvec4 yo=celda(c); uint nivel=yo.g&127u; bool agua=yo.g>=128u,cerca=false; uint sal=agua?yo.b:0u; float fila=float(yo.r),bor=99.; vec2 w=vec2(agua?1.:0.),r=vec2(-1.,0.);
 for(int a=-2;a<=2;a++) for(int b=-2;b<=2;b++){ uvec4 v=celda(c+ivec2(a,b)); if((v.g>=128u)!=agua) cerca=true; if(v.g>=128u&&(v.g&127u)==nivel) sal=max(sal,v.b); }
 if(cerca) w=costa(P.xy,c,nivel,agua); vec4 A=ru4(q,ivec4(30,8,11,11),uvec4(5,6,31,32)),B=vec4(0.); if(cerca||agua) B=ru4(q,ivec4(34,9,16,130),uvec4(8,7,9,12)); bool salada=sal>31u&&cueva<.5; float moja=salada?sin(t*.75+B.w*9.)*4.+3.:0.,ori=(w.x-.47)*48.+(A.x-.5)*9.+(A.y-.5)*4.+moja; // la ola lame la arena y se va
 if(ori>0.&&!agua) for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ uvec4 v=celda(c+ivec2(a,b)); if(v.g>=128u&&(v.g&127u)==nivel){ fila=float(v.r); agua=true; } }
 bool mojado=ori>0.&&agua,playa=!mojado&&(agua||(cerca&&w.y>.2+(B.x-.5)*.16+(B.y-.5)*.07));
#if PASE==1
 if(cerca) bor=min(ori>19.?99.:ori,hastaMuro(P.xy,c,nivel)); bool lava=cueva>.5&&abs(fila-pLava)<.5;
 if(mojado&&salada) r=vec2(fila+1024.,mar(P.xy,lejania(P.xy),0.,bor,sal>>5));
 if(mojado&&lava) r=magma(q,bor,fila);
 if(mojado&&!salada&&!lava) r=olas(q,bor,cerca?(w.y-.5)*2.+min(ori,24.)*.004:1.,fila);
#else
#if PASE==0
 if(playa){ float h=B.z,g=az(q>>1,4u); r=vec2(pArena,ori>-4.?-1.2:ori>-7.-max(0.,5.-moja)*1.6?-.6:(w.y<.25?-.5:0.)+(h>.64?.45:h<.26?-.4:0.)+(g>.965?-1.:g<.02?.9:0.)); }
#endif
 bool via=false; if(!mojado&&!playa&&yo.b>=32u){ vec2 z=calle(q,P.xy-vec2(c)*48.,yo.b-32u); via=z.x>=0.; if(via&&PASE==0) r=z; }
 if(!mojado&&!playa&&!via) r=campo(q,P.xy,c,yo,nivel,A.zw);
#endif
 return r; }
`;
/** las piezas de suelo (G.y = 250), una vez por pase */
export const F_SUELO = (pase: 0 | 1 | 2) => COMUN + LUZ + SUELO(pase) + `in vec3 P; flat in vec3 N; flat in vec2 G; in vec3 Nt; in vec2 M; uniform float hayMar;
void main(){ nacer(); if(hayMar>.5){ uvec4 k=celda(ivec2(floor(M.xy/48.))); if(k.g>=128u&&(k.b&31u)>=6u&&k.b>31u) discard; } vec2 z=suelo(vec3(M,P.z)); if(z.x<0.) discard; if(z.x<1023.5) z.y*=mix(.62,1.,smoothstep(.15,.7,fz)); salida(vec2(z.x+4096.,(z.y+6.)*20.)/255.,P,z.x>1023.5?N:normalize(Nt*vec3(2.6,2.6,1.)),G); }`;
export const F_CARA = COMUN + LUZ + `in vec2 uv; in vec3 P; flat in vec3 N; flat in vec2 T,G,D;
void main(){ nacer(); vec2 k=uv; if(G.y==2.&&D.y>9.) k.y=mod(uv.y-t*46.,D.y-12.); ivec2 q=ivec2(clamp(floor(k),vec2(0.),D-1.)); vec4 x=dibujo(ivec2(T)+q); if(G.y==2.&&D.y-uv.y<9.) x=dibujo(ivec2(T)+ivec2(clamp(floor(uv),vec2(0.),D-1.)));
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
export const F_MAR = COMUN + LUZ + SUELO(1) + `in vec2 p0; in vec3 P; in vec2 L; void main(){ nacer(); uvec4 yo=celda(ivec2(floor(p0/48.))); ivec2 q=ivec2(floor(p0))+oS*48; vec2 j=(vec2(ru(q,19,31u),ru(q,19,32u))-.5)*60.; uvec4 v=celda(ivec2(floor((p0+j)/48.))); float fila=float(v.g>=128u&&v.b>31u?v.r:yo.r);
 salida(vec2(fila+5120.,(mar(p0,L,fuerzaMar(L),99.,(v.g>=128u&&v.b>31u?v.b:yo.b)>>5)+6.)*20.)/255.,P,vec3(0.,0.,1.),vec2(30000.+float(yo.g&127u),250.)); }`;
export const F_BOLA = COMUN + LUZ + `in vec2 q; flat in vec3 C; flat in float r; flat in vec2 T,G; flat in float ruido;
void main(){ nacer(); float a=dot(q,q); if(a>=1.) discard; vec3 N=R*q.x+U*q.y+V*sqrt(1.-a); vec4 p=vista(esc3(C)+V*sqrt(1.-a)*r*.88); gl_FragDepth=p.z*.5+.5;
 ivec2 k=ivec2(0); if(ruido>.5) k=ivec2(floor((atan(N.y,N.x)/6.2832+.5)*31.99),floor((N.z*.5+.5)*15.99)); salida(dibujo(ivec2(T)+k).rg,C+N*r,N,G); }`;
export const F_SC = COMUN + `in vec2 uv; in vec3 P; flat in vec3 N; flat in vec2 T,G,D; void main(){ if(G.y!=250.&&dibujo(ivec2(T)+ivec2(clamp(floor(uv),vec2(0.),D-1.))).r>.99) discard; }`;
export const F_SB = COMUN + `in vec2 q; flat in vec3 C; flat in float r; flat in vec2 T,G; flat in float ruido; void main(){ if(dot(q,q)>=1.) discard; }`;
// sombras de nubes: ruido suave que cruza el mapa, en dos escalones y con la orilla punteada, para que siga siendo pixel art. Las mismas cuentas para el suelo y para las figuras
const NUBES = `float az(vec2 p){ p=mod(p,256.); return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+1.),f.x),f.y); }
float espesor(vec2 w){ vec2 p=(floor((w+org)/4.)*4.+vec2(rel*26.,rel*11.))/620.; return ru(p)*.62+ru(p*2.)*.26+ru(p*4.)*.12; }
float nube(vec2 w,ivec2 k){ float n=espesor(w)+(((k.x+k.y)&1)==0?.012:-.012); return step(.56,n)*.55+step(.63,n)*.45; }
`;
// personajes en 2D: una lámina de pie que siempre mira a la cámara, con un píxel de dibujo por píxel de pantalla
export const V_FIG = COMUN + `layout(location=0) in vec3 aP; layout(location=1) in vec4 aR; layout(location=2) in vec4 aK; uniform vec2 tam,des,pant; uniform float esc; uniform sampler2D mS,mLuz; uniform vec3 rLuz; uniform float dia,bajo,cueva; uniform vec3 amb,aura; uniform highp usampler2D mapaS; uniform ivec2 oM; uniform sampler2D nieb; uniform vec4 rNieb; uniform vec2 org; uniform float rel; out vec2 uv; flat out vec3 tinte; flat out float nb,prof,tras; out float ky;
${NUBES}float tapa(vec3 p){ vec4 q=sombra(p,cS,sM.x); vec2 k=q.xy*.5+.5; if(any(lessThan(k,vec2(0.)))||any(greaterThan(k,vec2(1.)))) return 0.; return texture(mS,k).r<q.z*.5+.5-2.5/FON*.5?1.:0.; }
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vec3 A=aP+pos; vec4 c=vista(esc3(A)); vec2 pie=(c.xy*.5+.5)*tam; float px=.7071,h; vec2 k;
 tras=step(2048.,aK.x); k=vec2(q.x*aK.z-mod(aK.x,4096.),q.y*aK.w-aK.y); h=max(0.,k.y)*px; ky=k.y*px; prof=c.z*.5+.5; k*=fz; c.z-=(3.+h*V.z/max(U.z,.25))/FON; uv=aR.xy+vec2(q.x,1.-q.y)*aR.zw;
 float s=0.; for(int i=0;i<5;i++) s+=tapa(A+vec3(float(i-2)*3.,float(i%2)*4.-2.,6.+float(i)*5.)); s=s/5.*dia; float lu=textureLod(mLuz,(A.xy-rLuz.xy)/rLuz.z,0.).r,lam=lu*smoothstep(.35,.8,1.-dia);
 vec3 l=mix(vec3(.55,.62,.92),mix(vec3(1.),vec3(1.08,.9,.74),bajo),dia); l*=mix(vec3(1.),vec3(.66,.64,.82),s); tinte=mix(l,vec3(1.12,.9,.64),clamp(lam*1.15,0.,.9)*(1.-dia)); if(cueva>.5){ uint a=texelFetch(mapaS,(ivec2(floor(A.xy/48.))+oM)&255,0).a; tinte=amb*.8*mix(1.,.8,s)+vec3(.34,.22,.10)*max(lu,float(a>>4)/15.)+aura*.3*float(a&15u)/15.; } else if(dia>.05){ float n=espesor(A.xy); tinte*=mix(vec3(1.),vec3(.76,.82,.94),(smoothstep(.545,.575,n)*.55+smoothstep(.615,.645,n)*.45)*dia); } /* bajo una nube también se oscurecen, poco a poco */ nb=(1.-textureLod(nieb,(A.xy-rNieb.xy)/rNieb.zw,0.).r)*.86; gl_Position=vec4(((pie+k)*esc-des)/pant*2.-1.,c.z,1.); }`;
// v0.99.501 (H051): cada punto de la figura se compara con lo que hay delante a su propia hondura (de los pies para arriba, de pie; para abajo, tumbado en el suelo).
// Antes toda la figura usaba la de lo alto de su celda y el Rey y la gente salían pintados encima de los tejados.
// las figuras se pintan ya sobre la pantalla (no en el dibujo pequeño), para que al andar no den saltitos; lo que las tapa sale de la profundidad del dibujo
export const F_FIG = COMUN + `uniform sampler2D figu,pr; uniform float cueva,esc; uniform vec2 des; in vec2 uv; flat in vec3 tinte; flat in float nb,prof,tras; in float ky; out vec4 o; vec4 l(vec2 p){ return texelFetch(figu,ivec2(p),0); }
void main(){ bool tapa=prof-(12.+(ky>0.?ky*V.z/max(U.z,.25):-ky*U.z/max(V.z,.25)))/FON*.5>texelFetch(pr,ivec2((gl_FragCoord.xy+des)/esc),0).r; if(tapa&&tras<.5) discard; vec4 c; float w=abs(dFdx(uv.x));
 if(w<1.){ vec2 u=uv-.5,b=floor(u),f=clamp((u-b-.5)/w+.5,0.,1.); c=mix(mix(l(b),l(b+vec2(1.,0.)),f.x),mix(l(b+vec2(0.,1.)),l(b+1.),f.x),f.y); } else { c=vec4(0.); for(int i=0;i<4;i++) c+=l(floor(uv+w*.27*vec2(float((i&1)*2-1),float((i>>1)*2-1))))*.25; }
 if(c.a<.08) discard; if(tapa){ float g=max(1.,w),b=min(min(l(uv+vec2(g,0.)).a,l(uv-vec2(g,0.)).a),min(l(uv+vec2(0.,g)).a,l(uv-vec2(0.,g)).a)); o=b<.5?vec4(1.,.86,.42,1.)*.9:vec4(mix(c.rgb,vec3(.55,.8,1.)*c.a,.25),c.a)*.7; return; } /* el Rey, tapado: contorno dorado, para no perderlo de vista */ o=vec4(mix(min(c.rgb*tinte,vec3(c.a)),(cueva>.5?vec3(.02,.02,.05):tinte*vec3(.86,.85,.79))*c.a,cueva>.5?min(1.,nb*1.16):nb),c.a); }`;
export const V_TODO = `#version 300 es
void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.); }`;
// contornos y paletas: las mismas reglas que la versión dibujada
export const F_TINTA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D; uniform usampler2D c0; uniform sampler2D pr,pal; uniform ivec2 tam; uniform float dia,bajo,sel,cueva,fz; uniform vec3 amb,aura,lejano; uniform sampler2D capa,nieb; uniform vec4 rCapa,rNieb; uniform vec3 R,U,V,foco; uniform vec2 med,org; uniform float rel; uniform ivec4 ilu[2]; uniform float pul; out vec4 o;
bool luce(float a){ int m=int(a*255.+.5); return pul>0.&&m>9&&m<248&&((ilu[m>>7][(m>>5)&3]>>(m&31))&1)!=0; }
${NUBES}void main(){ ivec2 k=ivec2(gl_FragCoord.xy); float z=texelFetch(pr,k,0).r; uvec4 ab=texelFetch(c0,k,0); vec4 a=vec4(ab>>8)/255.,b=vec4(ab&255u)/255.; ivec2 v[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1)); vec3 fondo=cueva>.5?vec3(.02,.02,.05):lejano; bool borde=false,oro=false,coge=false,cel=false,luz0=luce(b.a); int id=int(a.r*255.+.5); bool brilla=(id&128)!=0,fijo=(id&64)!=0; float t=a.g*10.-2.; bool humo=a.b+a.a<.001; { int hb=int(a.a*255.+.5)>>5; id|=hb<<8; a.a-=float(hb)*32./255.; }
 for(int i=0;i<4;i++){ ivec2 q=k+v[i]; if(any(lessThan(q,ivec2(0)))||any(greaterThanEqual(q,tam))) continue; float y=texelFetch(pr,q,0).r; uvec4 gn=texelFetch(c0,q,0); vec4 g=vec4(gn>>8)/255.; g.a-=float(int(g.a*255.+.5)>>5)*32./255.; vec4 n=vec4(gn&255u)/255.; bool h=g.b+g.a<.001;
  if(!luz0&&y<1.&&luce(n.a)) cel=true; // filo de los edificios iguales al que se va a colocar
  if(sel>0.&&abs(n.a*255.-sel)<.5&&y<1.&&abs(b.a*255.-sel)>.5) oro=true;
  if(fz>.45&&n.a*255.>247.5&&n.a*255.<248.5&&y<=z&&b.a*255.<247.5||fz>.45&&n.a*255.>247.5&&n.a*255.<248.5&&y<=z&&b.a*255.>248.5) coge=true; // filo claro de lo que se recoge
  if(z==1.){ if(y<1.&&!h&&(n.a*255.<249.5||cueva>.5)) borde=true; continue; } if(y==1.||h||humo) continue; float dd=(z-y)*16000.*fz; bool otro=any(greaterThan(abs(g.ba-a.ba),vec2(.002)));
  if(otro&&dd>2.2&&min(b.a,n.a)*255.>249.5) t=max(min(t,1.7),t-1.7); /* suelo detrás de suelo (el borde de una terraza que cae hacia el otro lado): solo sombra; en negro parecía un hilo suelto cruzando el campo */
  else if(otro&&dd>2.2) t=min(t,dd>7.?mix(1.5,0.,smoothstep(.25,.9,fz)):mix(2.6,.8,smoothstep(.25,.9,fz))); else if(!otro&&i==0&&!fijo&&abs(dd)<2.5&&n.r-b.r>.3) t+=.9; }
 if(oro){ o=vec4(1.,.85,.38,1.); return; } if(cel){ o=vec4(.62,.97,1.,1.); return; } if(z==1.){ o=vec4(borde?vec3(.106,.102,.22)*mix(.6,1.,dia):fondo,1.); return; }
 vec2 n2=(vec2(k)+.5)/vec2(tam)*2.-1.; vec2 w=(foco+R*n2.x*med.x+U*n2.y*med.y-V*(z*2.-1.)*8000.).xy;
 vec3 c=texelFetch(pal,ivec2(int(clamp(floor(t+.5),0.,6.)),(id&63)|((id>>2)&448)),0).rgb; int hz=int(b.b*255.+.5); float lum=clamp(floor(clamp(b.b*1.3,0.,1.)*5.+(((k.x+k.y)&1)==0?.72:.28))/5.,0.,.9); /* la luz de los fuegos, en cinco anillos con la orilla punteada */ vec3 luzC=amb*(.20+.62*dia)+vec3(.78,.50,.20)*(1.-.4*smoothstep(.8,.9,dia))*float(hz>>4)/15.+(aura*.78-.12)*float(hz&15)/15.; if(!brilla&&cueva>.5) c*=luzC; else if(!brilla){ vec3 luz=mix(vec3(.58,.66,1.),mix(vec3(1.),vec3(1.1,.9,.72),bajo),dia); luz=mix(luz,vec3(1.24,.86,.56),lum*(1.-dia)); c*=luz; } if(!brilla&&cueva<.5) c*=mix(vec3(.93,.96,1.1),vec3(1.06,1.02,.93),clamp(t/5.,0.,1.)); if(b.a*255.>249.5){ vec4 d=texture(capa,(w-rCapa.xy)/rCapa.zw); float s=clamp(.32+t*.17,.45,1.08); vec3 l=mix(vec3(.58,.66,1.),vec3(1.),dia); l=mix(l,vec3(1.24,.86,.56),lum*(1.-dia)); if(cueva>.5) l=luzC; c=c*(1.-d.a)+d.rgb*s*l; }
 if(coge&&!brilla) c=mix(c,vec3(1.,.95,.74)*(.45+.55*dia),.85);
 if(!brilla&&cueva<.5&&dia>.05) c*=mix(vec3(1.),vec3(.74,.80,.93),nube(w,k)*dia);
 if(luz0) c=mix(c,vec3(.36,.88,1.),pul)+.16; else if(pul>0.&&b.a*255.>9.5&&b.a*255.<247.5) c=mix(c,vec3(dot(c,vec3(.35,.5,.15))),.55)*.82;
 { float ni=1.-texture(nieb,(w-rNieb.xy)/rNieb.zw).r; c=cueva>.5?mix(c,vec3(.02,.02,.05),ni):mix(c,mix(mix(vec3(dot(c,vec3(.35,.5,.15))),c,.8),mix(vec3(.40,.46,.62),vec3(.86,.85,.79),dia),.4),ni); if(brilla&&ni>.5) brilla=false; } o=vec4(min(c,1.),brilla?0.:1.); }`;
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

/** qué pasadas del suelo (ver SUELO) hacen falta en una tesela de 16x16 casillas: 1 = agua, 2 = biomas con dibujo propio. Cinco respuestas: toda ella y
 *  sus bordes de la izquierda, la derecha, arriba y abajo. Los números de clase que faltan aquí los pinta el pase 0 (campo, flores, nieve, cuestas y calles) */
export const PASE_0 = new Set([0, 1, 4, 9, 10, 11, 12]);
export function clasesSuelo(d: Uint16Array): Uint8Array {
  const r = new Uint8Array(5); for (let k = 0; k < 256; k++) { const c = d[k * 4 + 2], q = d[k * 4 + 1] >= 128 ? 1 : c < 32 && !PASE_0.has(c) ? 2 : 0; if (!q) continue; const x = k & 15, y = k >> 4; r[0] |= q; if (!x) r[1] |= q; if (x === 15) r[2] |= q; if (!y) r[3] |= q; if (y === 15) r[4] |= q; } return r; }
