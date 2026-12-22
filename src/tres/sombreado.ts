// JUEGO 3D: los programas de la tarjeta gráfica. Todo se dibuja en pequeño (un píxel de dibujo = un píxel de lienzo), con paletas cortas y
// contornos, y luego se amplía sin suavizar: por eso parece pixel art aunque sea 3D.
export const RAD = Math.PI / 180, R2 = Math.SQRT2, ZF = 0.751; // ZF: las alturas se acortan un poco, para que las casas no parezcan torres
export const COMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
uniform sampler2DArray atlas; uniform vec3 R,U,V,foco; uniform vec2 med; uniform mat3 giro; uniform vec3 pos; uniform float t,grupo;
uniform vec3 sR,sU,S,dC,cS; uniform vec2 sM; uniform int modo;
const float Q=32.,ZF=${ZF},FON=1600.;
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
export const LUZ = `flat in int Ti; uniform sampler2D mS,mD; uniform float dia; uniform vec4 faro[10]; uniform float vid,oro; uniform sampler2D tinte; uniform float pCopa;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
float h1(float a){return fract(sin(a*127.1)*43758.5);}
// lad = lo inclinada que está la cara respecto al sol: con el sol bajo hace falta más margen o el suelo se raya solo
float tapado(sampler2D m,vec3 p,vec3 c,float s,float lad){ float mar=1.3+lad*1.5*s/float(textureSize(m,0).x); vec4 q=sombra(p,c,s); vec2 k=q.xy*.5+.5; if(any(lessThan(k,vec2(0.)))||any(greaterThan(k,vec2(1.)))) return 0.; return texture(m,k).r<q.z*.5+.5-mar/FON*.5?1.:0.; }
void salida(vec2 tx,vec3 P,vec3 N,vec2 G){ int id=int(tx.x*255.+.5); if(id==255) discard; bool fijo=id>=64; int pal=id&63; if(Ti>0&&pal>=int(pCopa)&&pal<int(pCopa)+3) pal=int(texelFetch(tinte,ivec2(Ti,pal-int(pCopa)),0).r*255.+.5); float to=tx.y*255./20.-6.; bool brilla=false; float lam=0.; float noche=1.-dia;
 for(int i=0;i<10;i++){ vec3 d=faro[i].xyz-P; float l=length(d)/faro[i].w; lam=max(lam,(1.-smoothstep(8.,78.,l))*(.45+.55*max(0.,dot(N,normalize(d))))); } lam*=smoothstep(.35,.8,noche);
 if(!fijo){ float d=dot(N,S),b; if(d<=0.) b=1.25+d*.5; else { vec3 p=P+N*.9; float lad=min(9.,sqrt(1.-min(d*d,1.))/max(d,.05)),s=max(tapado(mS,p,cS,sM.x,lad),tapado(mD,p,dC,sM.y,lad)); b=1.6+(s>.5?.25:3.2)*d; } to+=mix(1.9+.7*N.z+.25*N.y,b,dia)+lam*1.7; }
 else if(pal==int(vid)&&to>1.25&&noche>.45&&h1(floor(G.x*.5)+G.y*7.)>.3){ pal=int(oro); to=to>3.?5.:4.; brilla=true; } else if(pal==int(oro)&&to>4.) brilla=true;
 vec2 nv=vec2(dot(N,R),dot(N,U)); o0=vec4((float(pal&63)+(fijo?64.:0.)+(brilla?128.:0.))/255.,clamp((to+2.)/10.,0.,1.),mod(G.x,256.)/255.,(mod(floor(G.x/256.),64.)+float(pal>>6)*64.)/255.); o1=vec4(nv*.5+.5,lam,G.y/255.); }
`;
export const SUELO = `uniform highp usampler2D mapaS; uniform ivec2 oS,oM; uniform float pArena,pBarro,pAgua,pRoja;
uint hh(ivec2 p,uint s){ uint h=uint(p.x)*374761393u+uint(p.y)*668265263u+s*2246822519u; h=(h^(h>>13))*1274126177u; return h^(h>>16); }
float az(ivec2 p,uint s){ return float(hh(p,s)&65535u)/65535.; }
float ru(ivec2 p,int c,uint s){ ivec2 m=((p%c)+c)%c,b=(p-m)/c; vec2 f=vec2(m)/float(c); f=f*f*(3.-2.*f); return mix(mix(az(b,s),az(b+ivec2(1,0),s),f.x),mix(az(b+ivec2(0,1),s),az(b+ivec2(1,1),s),f.x),f.y); }
uvec4 celda(ivec2 c){ return texelFetch(mapaS,clamp(c-oM,ivec2(0),ivec2(127)),0); }
// clase de suelo (canal b): 1 flores, 2 ondas de arena, 3 barro cuarteado, 4 nieve, 5 charcos, 6 grietas de lava, 7 lajas de roca, 8 hojarasca, 9 hierba alta
vec3 vor(ivec2 q,int c,uint s){ ivec2 m=((q%c)+c)%c,b=(q-m)/c; float d1=99.,d2=99.,id=0.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ ivec2 k=b+ivec2(i,j); float e=length(vec2(ivec2(i,j)*c-m)+vec2(az(k,s),az(k,s+1u))*float(c)); if(e<d1){ d2=d1; d1=e; id=az(k,s+2u); } else d2=min(d2,e); } return vec3(d1,d2,id); }
float detalle(uint k,ivec2 q,inout float fila){
 if(k==1u) return az(q>>1,41u)>.985?1.:0.;
 if(k==2u){ float w=sin((float(q.x)*.42+float(q.y)*.9+ru(q,64,51u)*26.)*.4); return (w>.7?.6:w<-.8?-.45:0.)*step(.45,ru(q,58,52u)+az(q>>1,54u)*.12); }
 if(k==3u){ vec3 v=vor(q+ivec2(ru(q,9,55u)*6.),25,53u); return (v.y-v.x<1.9?-1.5:v.y-v.x<3.4?.45:0.)*step(.5,ru(q,64,56u)+.08)+(v.z-.5)*.7; }
 if(k==4u) return (ru(q,46,57u)>.6?-.55:0.)+(az(q>>1,58u)>.992?1.6:0.)+(sin((float(q.x)-float(q.y)*.3+ru(q,30,59u)*30.)*.2)>.88?-.5:0.);
 if(k==5u){ float c=ru(q,38,60u)*.75+ru(q,11,61u)*.25; if(c>.63){ fila=pAgua+64.; return c<.655?2.2:1.6+(ru(q,9,62u)>.7?.8:0.); } return c>.58?-1.2:c>.54?-.5:0.; }
 if(k==6u){ vec3 v=vor(q,44,63u); float a=v.y-v.x,z=ru(q,90,66u); if(z>.64&&a<1.7){ fila=oro+64.; return 4.2+(az(q>>1,67u)>.5?.7:0.); } if(z>.61&&a<3.6){ fila=pRoja+64.; return 3.; } return a<4.6?-1.3:(v.z-.5)*1.; }
 if(k==7u){ vec3 v=vor(q+ivec2(ru(q,13,69u)*9.),41,68u); float a=v.y-v.x,z=ru(q,50,70u); return (z>.42?(a<1.4?-1.1:a<2.8?.5:0.):0.)+(v.z-.5)*.7+(az(q/3,75u)>.93?.6:0.); }
 if(k==8u){ float a=az(q/3,71u); return a>.93?1.:a<.1?-.9:ru(q,17,72u)>.64?-.5:0.; }
 if(k==9u){ ivec2 g=q/ivec2(3,7); float a=az(ivec2(g.x,(q.y+int(az(ivec2(g.x,1),73u)*7.))/7),74u); return a>.9?.7:a<.09?-.6:0.; }
 return 0.; }
// distancia a la casilla más cercana de agua (o de tierra) que está a la misma altura
float hasta(vec2 p,ivec2 c,uint nivel,bool agua){ float d=99.; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ if(a==0&&b==0) continue; uvec4 v=celda(c+ivec2(a,b)); if((v.g>=128u)!=agua||(agua&&(v.g&127u)!=nivel)) continue; vec2 o=vec2(c+ivec2(a,b))*48.; d=min(d,length(max(max(o-p,p-o-48.),vec2(0.)))); } return d; }
vec2 suelo(vec3 P){ ivec2 q=ivec2(floor(P.xy))+oS*48,c=ivec2(floor(P.xy/48.)); uvec4 yo=celda(c); uint nivel=yo.g&127u; bool agua=yo.g>=128u; float bor=99.,fila=float(yo.r),tono;
 float ori=2.+ru(q,26,5u)*13.+ru(q,7,6u)*4.;
 if(agua) bor=hasta(P.xy,c,nivel,false)+ori; else { float d=hasta(P.xy,c,nivel,true); if(d<ori){ agua=true; bor=ori-d; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ uvec4 v=celda(c+ivec2(a,b)); if(v.g>=128u) fila=float(v.r); } } else if(d<ori+12.+ru(q,14,8u)*14.) return vec2(pArena,(d<ori+3.?-1.1:0.)+(az(q>>1,4u)>.94?-.7:0.)+(ru(q,12,9u)>.62?.4:0.)); }
 if(agua){ int tt=int(floor(t*2.5)); float o=ru(ivec2(q.x+tt,q.y*2+q.x/3-tt),20,22u),k=ru(q,60,23u); if(bor<2.2+ru(q+ivec2(tt),6,24u)*2.4) return vec2(fila+64.,6.); return vec2(fila+64.,(bor<11.?4.:bor<24.?3.4:2.4+k*.9)+(o>.74?1.:o<.2?-.6:0.)); }
 vec2 j=(vec2(ru(q,11,31u),ru(q,11,32u))-.5)*34.+(vec2(az(q>>1,33u),az(q>>1,34u))-.5)*7.; uvec4 v=celda(ivec2(floor((P.xy+j)/48.))); if(v.g==yo.g) fila=float(v.r); else v=yo;
 float g=ru(q,30,1u)*.6+ru(q,9,2u)*.4,p=az(q>>1,3u); tono=-.35+(g>.66?.35:g<.32?-.35:0.)+(p>.96?.7:p<.04?-.7:0.); float de=detalle(v.b,q,fila); return vec2(fila,fila>63.5?de:tono+de); }
`;
export const F_CARA = COMUN + LUZ + SUELO + `in vec2 uv; in vec3 P; flat in vec3 N; flat in vec2 T,G,D; in vec3 Nt; in vec2 M;
void main(){ if(G.y==250.){ vec2 z=suelo(vec3(M,P.z)); salida(vec2(z.x,(z.y+6.)*20.)/255.,P,z.x>63.5?N:normalize(Nt*vec3(3.4,3.4,1.)),G); return; } vec2 k=uv; if(G.y==2.&&D.y>9.) k.y=mod(uv.y-t*46.,D.y-12.); ivec2 q=ivec2(clamp(floor(k),vec2(0.),D-1.)); vec4 x=dibujo(ivec2(T)+q); if(G.y==2.&&D.y-uv.y<9.) x=dibujo(ivec2(T)+ivec2(clamp(floor(uv),vec2(0.),D-1.)));
 if(G.y==1.){ vec2 c=floor(vec2(dot(P,vec3(.707,-.707,0.))/9.,dot(P,vec3(.707,.707,0.))/1.5)); float a=h1(c.x+c.y*57.3),f=fract(a*9.7+t*.12); if(a>.86&&f<.16) x.g=min(1.,x.g+(f<.05||f>.11?1.:2.)*20./255.); }
 salida(x.rg,P,normalize(N),G); }`;
export const F_BOLA = COMUN + LUZ + `in vec2 q; flat in vec3 C; flat in float r; flat in vec2 T,G; flat in float ruido;
void main(){ float a=dot(q,q); if(a>=1.) discard; vec3 N=R*q.x+U*q.y+V*sqrt(1.-a); vec4 p=vista(esc3(C)+V*sqrt(1.-a)*r*.88); gl_FragDepth=p.z*.5+.5;
 ivec2 k=ivec2(0); if(ruido>.5) k=ivec2(floor((atan(N.y,N.x)/6.2832+.5)*31.99),floor((N.z*.5+.5)*15.99)); salida(dibujo(ivec2(T)+k).rg,C+N*r,N,G); }`;
export const F_SC = COMUN + `in vec2 uv; in vec3 P; flat in vec3 N; flat in vec2 T,G,D; void main(){ if(G.y!=250.&&dibujo(ivec2(T)+ivec2(clamp(floor(uv),vec2(0.),D-1.))).r>.99) discard; }`;
export const F_SB = COMUN + `in vec2 q; flat in vec3 C; flat in float r; flat in vec2 T,G; flat in float ruido; void main(){ if(dot(q,q)>=1.) discard; }`;
// personajes en 2D: una lámina de pie que siempre mira a la cámara, con un píxel de dibujo por píxel de pantalla
export const V_FIG = COMUN + `layout(location=0) in vec3 aP; layout(location=1) in vec4 aR; layout(location=2) in vec4 aK; uniform vec2 tam; uniform sampler2D mS; uniform vec4 faro[10]; uniform float dia,bajo; uniform sampler2D nieb; uniform vec4 rNieb; out vec2 uv; flat out vec3 tinte; flat out float nb;
float tapa(vec3 p){ vec4 q=sombra(p,cS,sM.x); vec2 k=q.xy*.5+.5; if(any(lessThan(k,vec2(0.)))||any(greaterThan(k,vec2(1.)))) return 0.; return texture(mS,k).r<q.z*.5+.5-2.5/FON*.5?1.:0.; }
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vec3 A=aP+pos; vec4 c=vista(esc3(A)); vec2 pie=floor((c.xy*.5+.5)*tam+.5); float px=.7071,h; vec2 k;
 k=vec2(q.x*aK.z-aK.x,q.y*aK.w-aK.y); h=max(0.,k.y)*px; c.z-=(3.+h*V.z/U.z)/FON; uv=aR.xy+vec2(q.x,1.-q.y)*aR.zw;
 float s=0.; for(int i=0;i<5;i++) s+=tapa(A+vec3(float(i-2)*3.,float(i%2)*4.-2.,6.+float(i)*5.)); s=s/5.*dia; float lam=0.; for(int i=0;i<10;i++) lam=max(lam,1.-smoothstep(8.,78.,length(faro[i].xyz-A-vec3(0.,0.,14.))/faro[i].w)); lam*=smoothstep(.35,.8,1.-dia);
 vec3 l=mix(vec3(.34,.40,.70),mix(vec3(1.),vec3(1.08,.9,.74),bajo),dia); l*=mix(vec3(1.),vec3(.66,.64,.82),s); tinte=mix(l,vec3(1.12,.9,.64),clamp(lam*1.15,0.,.9)*(1.-dia)); nb=(1.-textureLod(nieb,(A.xy-rNieb.xy)/rNieb.zw,0.).r)*.86; gl_Position=vec4((pie+k)/tam*2.-1.,c.z,1.); }`;
export const F_FIG = COMUN + `uniform sampler2D figu; in vec2 uv; flat in vec3 tinte; flat in float nb; out vec4 o; void main(){ vec4 c=texelFetch(figu,ivec2(floor(uv)),0); if(c.a<.08) discard; o=vec4(mix(min(c.rgb*tinte,vec3(c.a)),vec3(.10,.10,.17)*c.a,nb),c.a); }`;
export const V_TODO = `#version 300 es
void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.); }`;
// contornos y paletas: las mismas reglas que la versión dibujada
export const F_TINTA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; uniform sampler2D c0,c1,pr,pal; uniform ivec2 tam; uniform float dia,bajo,sel; uniform sampler2D capa,nieb; uniform vec4 rCapa,rNieb; uniform vec3 R,U,V,foco; uniform vec2 med; out vec4 o;
void main(){ ivec2 k=ivec2(gl_FragCoord.xy); float z=texelFetch(pr,k,0).r; vec4 a=texelFetch(c0,k,0),b=texelFetch(c1,k,0); ivec2 v[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1)); vec3 fondo=mix(vec3(.05,.08,.24),vec3(.08,.165,.41),dia); bool borde=false,oro=false; int id=int(a.r*255.+.5); bool brilla=(id&128)!=0,fijo=(id&64)!=0; float t=a.g*10.-2.; bool humo=a.b+a.a<.001; { int hb=int(a.a*255.+.5)>>6; id|=hb<<8; a.a-=float(hb)*64./255.; }
 for(int i=0;i<4;i++){ ivec2 q=k+v[i]; if(any(lessThan(q,ivec2(0)))||any(greaterThanEqual(q,tam))) continue; float y=texelFetch(pr,q,0).r; vec4 g=texelFetch(c0,q,0); g.a-=float(int(g.a*255.+.5)>>6)*64./255.; vec4 n=texelFetch(c1,q,0); bool h=g.b+g.a<.001;
  if(sel>0.&&abs(n.a*255.-sel)<.5&&y<1.&&abs(b.a*255.-sel)>.5) oro=true;
  if(z==1.){ if(y<1.&&!h) borde=true; continue; } if(y==1.||h||humo) continue; float dd=(z-y)*3200.; bool otro=any(greaterThan(abs(g.ba-a.ba),vec2(.002)));
  if(otro&&dd>2.2) t=min(t,dd>7.?0.:.8); else if(!otro&&i==0&&!fijo&&abs(dd)<2.5&&n.r-b.r>.3) t+=.9; }
 if(oro){ o=vec4(1.,.85,.38,1.); return; } if(z==1.){ o=vec4(borde?vec3(.106,.102,.22)*mix(.6,1.,dia):fondo,1.); return; }
 vec2 n2=(vec2(k)+.5)/vec2(tam)*2.-1.; vec2 w=(foco+R*n2.x*med.x+U*n2.y*med.y-V*(z*2.-1.)*1600.).xy;
 vec3 c=texelFetch(pal,ivec2(int(clamp(floor(t+.5),0.,6.)),(id&63)|((id>>2)&192)),0).rgb; if(!brilla){ vec3 luz=mix(vec3(.36,.44,.82),mix(vec3(1.),vec3(1.1,.9,.72),bajo),dia); luz=mix(luz,vec3(1.12,.92,.66),clamp(b.b*1.25,0.,.92)*(1.-dia)); c*=luz; } if(b.a*255.>249.5){ vec4 d=texture(capa,(w-rCapa.xy)/rCapa.zw); float s=clamp(.32+t*.17,.45,1.08); vec3 l=mix(vec3(.36,.44,.82),vec3(1.),dia); l=mix(l,vec3(1.12,.92,.66),clamp(b.b*1.25,0.,.92)*(1.-dia)); c=c*(1.-d.a)+d.rgb*s*l; }
 c=mix(c,vec3(.10,.10,.17),(1.-texture(nieb,(w-rNieb.xy)/rNieb.zw).r)*.86); o=vec4(min(c,1.),1.); }`;
export const F_COPIA = `#version 300 es
precision highp float; uniform sampler2D c0; uniform float s; uniform vec2 des; out vec4 o; void main(){ o=texelFetch(c0,ivec2(floor((gl_FragCoord.xy+des)/s)),0); }`;

