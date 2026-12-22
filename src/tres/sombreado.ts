// JUEGO 3D: los programas de la tarjeta gráfica. Todo se dibuja en pequeño (un píxel de dibujo = un píxel de lienzo), con paletas cortas y
// contornos, y luego se amplía sin suavizar: por eso parece pixel art aunque sea 3D.
export const RAD = Math.PI / 180, R2 = Math.SQRT2, ZF = 0.751; // ZF: las alturas se acortan un poco, para que las casas no parezcan torres
export const COMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D atlas; uniform vec3 R,U,V,foco; uniform vec2 med; uniform mat3 giro; uniform vec3 pos; uniform float t,grupo;
uniform vec3 sR,sU,S,dC; uniform vec2 sM; uniform int modo;
const float Q=32.,ZF=${ZF},FON=1600.;
vec3 esc3(vec3 p){return vec3(p.xy,p.z*ZF);}
vec4 vista(vec3 e){vec3 d=e-foco;return vec4(dot(d,R)/med.x,dot(d,U)/med.y,-dot(d,V)/FON,1.);}
vec4 sombra(vec3 p,vec3 c,float m){vec3 d=p-c;return vec4(dot(d,sR)/m,dot(d,sU)/m,-dot(d,S)/FON,1.);}
`;
export const V_CARA = COMUN + `layout(location=0) in vec3 aO; layout(location=1) in vec3 aU; layout(location=2) in vec3 aV; layout(location=3) in vec4 aN; layout(location=4) in vec2 aT; layout(location=5) in vec2 aG; layout(location=6) in vec2 aD;
out vec2 uv; out vec3 P; flat out vec3 N; flat out vec2 T,G,D;
void main(){ vec3 u=aU/Q,v=aV/Q; float lu=length(u),lv=length(v); vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1),ex=vec2(.03/lu,.03/lv); q=q*(1.+2.*ex)-ex; uv=q*vec2(lu,lv);
 P=giro*(aO/Q+u*q.x+v*q.y)+pos; N=giro*aN.xyz; T=aT; G=vec2(aG.x+grupo,aG.y); D=aD;
 if(modo==0){ gl_Position=vista(esc3(P)); vec3 nv=normalize(vec3(N.xy,N.z/ZF)); if(dot(nv,V)<.02) gl_Position=vec4(2.,2.,2.,1.); }
 else { gl_Position=sombra(P,modo==1?vec3(0.):dC,modo==1?sM.x:sM.y); if(aN.w<.001) gl_Position=vec4(2.,2.,2.,1.); } }`;
export const V_BOLA = COMUN + `layout(location=0) in vec4 aC; layout(location=1) in vec2 aT; layout(location=2) in vec2 aG;
out vec2 q; flat out vec3 C; flat out float r; flat out vec2 T,G; flat out float ruido;
void main(){ q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; C=giro*(aC.xyz/Q)+pos; r=aC.w/256.; T=aT; int f=int(aG.y); G=vec2(aG.x+grupo,float(f&255)); ruido=float((f>>8)&1);
 if(modo==0) gl_Position=vista(esc3(C)+(R*q.x+U*q.y)*r*.88); else { gl_Position=sombra(C+(sR*q.x+sU*q.y)*r,modo==1?vec3(0.):dC,modo==1?sM.x:sM.y); if((f&512)==0&&modo==1) gl_Position=vec4(2.,2.,2.,1.); } }`;
export const LUZ = `uniform sampler2D mS,mD; uniform float dia; uniform vec4 faro[10]; uniform float vid,oro;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
float h1(float a){return fract(sin(a*127.1)*43758.5);}
float tapado(sampler2D m,vec3 p,vec3 c,float s){ vec4 q=sombra(p,c,s); vec2 k=q.xy*.5+.5; if(any(lessThan(k,vec2(0.)))||any(greaterThan(k,vec2(1.)))) return 0.; return texture(m,k).r<q.z*.5+.5-1.3/FON*.5?1.:0.; }
void salida(vec2 tx,vec3 P,vec3 N,vec2 G){ int id=int(tx.x*255.+.5); if(id==255) discard; bool fijo=id>=64; int pal=id&63; float to=tx.y*255./20.-6.; bool brilla=false; float lam=0.; float noche=1.-dia;
 for(int i=0;i<10;i++){ vec3 d=faro[i].xyz-P; float l=length(d)/faro[i].w; lam=max(lam,(1.-smoothstep(8.,78.,l))*(.45+.55*max(0.,dot(N,normalize(d))))); } lam*=smoothstep(.35,.8,noche);
 if(!fijo){ float d=dot(N,S),b; if(d<=0.) b=1.25+d*.5; else { vec3 p=P+N*.9; float s=max(tapado(mS,p,vec3(0.),sM.x),tapado(mD,p,dC,sM.y)); b=1.6+(s>.5?.25:3.2)*d; } to+=mix(1.9+.7*N.z+.25*N.y,b,dia)+lam*1.7; }
 else if(pal==int(vid)&&to>1.25&&noche>.45&&h1(floor(G.x*.5)+G.y*7.)>.3){ pal=int(oro); to=to>3.?5.:4.; brilla=true; } else if(pal==int(oro)&&to>4.) brilla=true;
 vec2 nv=vec2(dot(N,R),dot(N,U)); o0=vec4((float(pal)+(fijo?64.:0.)+(brilla?128.:0.))/255.,clamp((to+2.)/10.,0.,1.),mod(G.x,256.)/255.,floor(G.x/256.)/255.); o1=vec4(nv*.5+.5,lam,G.y/255.); }
`;
export const F_CARA = COMUN + LUZ + `in vec2 uv; in vec3 P; flat in vec3 N; flat in vec2 T,G,D;
void main(){ vec2 k=uv; if(G.y==2.&&D.y>9.) k.y=mod(uv.y-t*46.,D.y-12.); ivec2 q=ivec2(clamp(floor(k),vec2(0.),D-1.)); vec4 x=texelFetch(atlas,ivec2(T)+q,0); if(G.y==2.&&D.y-uv.y<9.) x=texelFetch(atlas,ivec2(T)+ivec2(clamp(floor(uv),vec2(0.),D-1.)),0);
 if(G.y==1.){ vec2 c=floor(vec2(dot(P,vec3(.707,-.707,0.))/9.,dot(P,vec3(.707,.707,0.))/1.5)); float a=h1(c.x+c.y*57.3),f=fract(a*9.7+t*.12); if(a>.86&&f<.16) x.g=min(1.,x.g+(f<.05||f>.11?1.:2.)*20./255.); }
 salida(x.rg,P,normalize(N),G); }`;
export const F_BOLA = COMUN + LUZ + `in vec2 q; flat in vec3 C; flat in float r; flat in vec2 T,G; flat in float ruido;
void main(){ float a=dot(q,q); if(a>=1.) discard; vec3 N=R*q.x+U*q.y+V*sqrt(1.-a); vec4 p=vista(esc3(C)+V*sqrt(1.-a)*r*.88); gl_FragDepth=p.z*.5+.5;
 ivec2 k=ivec2(0); if(ruido>.5) k=ivec2(floor((atan(N.y,N.x)/6.2832+.5)*31.99),floor((N.z*.5+.5)*15.99)); salida(texelFetch(atlas,ivec2(T)+k,0).rg,C+N*r,N,G); }`;
export const F_SC = COMUN + `in vec2 uv; in vec3 P; flat in vec3 N; flat in vec2 T,G,D; void main(){ if(texelFetch(atlas,ivec2(T)+ivec2(clamp(floor(uv),vec2(0.),D-1.)),0).r>.99) discard; }`;
export const F_SB = COMUN + `in vec2 q; flat in vec3 C; flat in float r; flat in vec2 T,G; flat in float ruido; void main(){ if(dot(q,q)>=1.) discard; }`;
// personajes en 2D: una lámina de pie que siempre mira a la cámara, con un píxel de dibujo por píxel de pantalla
export const V_FIG = COMUN + `layout(location=0) in vec3 aP; layout(location=1) in vec2 aF; uniform vec2 tam; uniform int mancha; uniform sampler2D mS; uniform vec4 faro[10]; uniform float dia,bajo; out vec2 uv; flat out vec3 tinte;
float tapa(vec3 p){ vec4 q=sombra(p,vec3(0.),sM.x); vec2 k=q.xy*.5+.5; if(any(lessThan(k,vec2(0.)))||any(greaterThan(k,vec2(1.)))) return 0.; return texture(mS,k).r<q.z*.5+.5-2.5/FON*.5?1.:0.; }
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vec4 c=vista(esc3(aP)); vec2 pie=floor((c.xy*.5+.5)*tam+.5); float px=.7071,h; vec2 k;
 if(mancha==1){ float a=floor(18.*U.z/.866*V.z+.5); k=vec2((q.x-.5)*18.,(q.y-.5)*a); h=k.y*px; c.z-=(1.6-h*sqrt(max(0.,1.-V.z*V.z))/V.z)/FON; uv=q*2.-1.; }
 else { k=vec2((q.x-.5)*32.,q.y*32.-2.); h=max(0.,k.y)*px; c.z-=(3.+h*V.z/U.z)/FON; uv=(aF+vec2(q.x,1.-q.y))*32.; }
 float s=0.; for(int i=0;i<5;i++) s+=tapa(aP+vec3(float(i-2)*3.,float(i%2)*4.-2.,6.+float(i)*5.)); s=s/5.*dia; float lam=0.; for(int i=0;i<10;i++) lam=max(lam,1.-smoothstep(8.,78.,length(faro[i].xyz-aP-vec3(0.,0.,14.))/faro[i].w)); lam*=smoothstep(.35,.8,1.-dia);
 vec3 l=mix(vec3(.34,.40,.70),mix(vec3(1.),vec3(1.08,.9,.74),bajo),dia); l*=mix(vec3(1.),vec3(.66,.64,.82),s); tinte=mix(l,vec3(1.12,.9,.64),clamp(lam*1.15,0.,.9)*(1.-dia)); gl_Position=vec4((pie+k)/tam*2.-1.,c.z,1.); }`;
export const F_FIG = COMUN + `uniform sampler2D figu; uniform int mancha; in vec2 uv; flat in vec3 tinte; out vec4 o; void main(){ if(mancha==1){ if(dot(uv,uv)>1.) discard; o=vec4(.6,.58,.74,1.); return; } vec4 c=texelFetch(figu,ivec2(floor(uv)),0); if(c.a<.5) discard; o=vec4(min(c.rgb*tinte,1.),1.); }`;
export const V_TODO = `#version 300 es
void main(){ gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.); }`;
// contornos y paletas: las mismas reglas que la versión dibujada
export const F_TINTA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; uniform sampler2D c0,c1,pr,pal; uniform ivec2 tam; uniform float dia,bajo,sel; out vec4 o;
void main(){ ivec2 k=ivec2(gl_FragCoord.xy); float z=texelFetch(pr,k,0).r; vec4 a=texelFetch(c0,k,0),b=texelFetch(c1,k,0); ivec2 v[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1)); vec3 fondo=mix(vec3(.05,.08,.24),vec3(.08,.165,.41),dia); bool borde=false,oro=false; int id=int(a.r*255.+.5); bool brilla=id>=128,fijo=(id&64)!=0; float t=a.g*10.-2.; bool humo=a.b+a.a<.001;
 for(int i=0;i<4;i++){ ivec2 q=k+v[i]; if(any(lessThan(q,ivec2(0)))||any(greaterThanEqual(q,tam))) continue; float y=texelFetch(pr,q,0).r; vec4 g=texelFetch(c0,q,0); vec4 n=texelFetch(c1,q,0); bool h=g.b+g.a<.001;
  if(sel>0.&&abs(n.a*255.-sel)<.5&&y<1.&&abs(b.a*255.-sel)>.5) oro=true;
  if(z==1.){ if(y<1.&&!h) borde=true; continue; } if(y==1.||h||humo) continue; float dd=(z-y)*3200.; bool otro=any(greaterThan(abs(g.ba-a.ba),vec2(.002)));
  if(otro&&dd>2.2) t=min(t,dd>7.?0.:.8); else if(!otro&&i==0&&!fijo&&abs(dd)<2.5&&n.r-b.r>.3) t+=.9; }
 if(oro){ o=vec4(1.,.85,.38,1.); return; } if(z==1.){ o=vec4(borde?vec3(.106,.102,.22)*mix(.6,1.,dia):fondo,1.); return; }
 vec3 c=texelFetch(pal,ivec2(int(clamp(floor(t+.5),0.,6.)),id&63),0).rgb; if(!brilla){ vec3 luz=mix(vec3(.36,.44,.82),mix(vec3(1.),vec3(1.1,.9,.72),bajo),dia); luz=mix(luz,vec3(1.12,.92,.66),clamp(b.b*1.25,0.,.92)*(1.-dia)); c*=luz; } o=vec4(min(c,1.),1.); }`;
export const F_COPIA = `#version 300 es
precision highp float; uniform sampler2D c0; uniform float s; uniform vec2 des; out vec4 o; void main(){ o=texelFetch(c0,ivec2(floor((gl_FragCoord.xy+des)/s)),0); }`;

