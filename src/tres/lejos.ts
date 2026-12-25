// VISTA 3D DE LEJOS: una MAQUETA del mundo, desde que la cámara se aleja hasta ver el mapa entero. Es otro modelo, más simple a propósito:
// colores lisos, pocas caras y ningún detalle más pequeño que un par de píxeles (nada de grano, vetas ni ventanas).
//  1) el terreno: un solo rectángulo; cada píxel busca en una cuadrícula (bioma y altura por casilla, o por cada 2, 4, 8…) dónde choca su mirada
//  2) las sombras de árboles y edificios, aplastadas sobre el suelo   3) árboles, edificios y sitios: triángulos lisos (maqueta.ts)
import * as M from './terreno';
import { compilar, type Programa } from './programas';
import { ARTE, rgb } from './cuevas';
import { SUBT_H, SUBT_W, enImperio } from '../mundo/subterraneo';
import * as MP from '../render/mapa';
import type { Motor } from './motor';
import { TIERRA, arboleda } from './relieve';
import { BLOQUE, VERDES, alisa, borde, lee as leeSuelo, manda } from './lectura';
import * as CT from '../render/cargaTrozos';
import { RAMPAS } from './oleaje';
import { ARBOLES, FORMAS, arbolDe, az, escalon, ficha, sigue, simplifica, type NomForma, type Simple } from './maqueta';
const T = M.T;
/** alto de un nivel en casillas (igual que de cerca), píxeles de lado de la lámina del suelo */
const NIV = (52 / 48) * 0.751, VIA = 1024, /** ancho de un árbol en píxeles del dibujo, más o menos */ TAM = 10;
const HIERBA = new Set<number>([T.PRADERA, T.BOSQUE, T.COLINA, T.SECUOYAS, T.PRADO_MARINO]), HELADOS = new Set<number>([T.TUNDRA, T.CUMBRE, T.GLACIAR, T.MONTANA, T.ALTA_MONTANA]);
/** la roca maciza de las cuevas usa una fila de colores por bioma, detrás de las de los tipos de casilla */
const ROCA = M.NUM_TIPOS, FILAS = M.NUM_TIPOS + 20;
/** cuánto se llena de setas, cristales o árboles de luz cada bioma de las cuevas en la vista de lejos (0 a 1) y si son puntiagudos */
const BOSQUE_SUBT = ARTE.map((A) => { const g = A.corro.filter((p) => (p[3] ?? 0) >= 0.5); return { p: g.length ? 0.62 : 0.3, t: (g[0] ?? A.corro[0])[2], pico: /cristal|bobina|costillas|sal|basalto/.test((g[0] ?? A.corro[0])[0]) }; });
const PINOS = new Set<number>([T.TAIGA, T.SECUOYAS, T.BOSQUE_ESCARCHA]);
/** color de las copas de cada bosque (los que no están: el verde del suelo, más oscuro) */
const COPA: Record<number, number[]> = { [T.BOSQUE]: [84, 166, 74], [T.SELVA]: [40, 132, 62], [T.TAIGA]: [48, 120, 92], [T.SECUOYAS]: [52, 128, 74], [T.MANGLAR]: [84, 140, 62], [T.BOSQUE_ESCARCHA]: [150, 190, 206], [T.BOSQUE_ARCANO]: [140, 90, 190], [T.CRISTALES]: [150, 190, 240], [T.CENIZA]: [92, 82, 78], [T.BREA]: [70, 64, 58], [T.CHATARRAL]: [150, 96, 60] };

/** cuántas casillas abarca cada celda para que la pantalla quepa en una cuadrícula de N celdas (k = píxeles por casilla) */
export function pasoPara(W: number, H: number, k: number, alto: number, N: number): number { const l = Math.hypot(W, H / Math.sin(alto)) / k + 24; let p = 1; while (N * p * 0.74 < l && p < 128) p *= 2; return p; }
export { pixeles } from './escala'; import { pixeles } from './escala';

/** lo que comparten el terreno y las piezas: la cámara, la luz en pocos tonos y la niebla */
const COMUN = `precision highp float; precision highp int; precision highp usampler2D;
uniform sampler2D nieb; uniform vec2 tam,foco,rNieb; uniform ivec2 o2; uniform float k,px,hN,dia,t,zf,cueva,suav,prof; uniform vec3 R,U,S,amb,aura; uniform vec4 rCue; uniform float sup;
float tono(vec3 n){ float l=dot(n,S); return floor((l<=0.?.6+.14*(l+1.):.76+.36*l)*12.+.5)/12.; }
// color final de algo que está en p (casillas desde la esquina de la cuadrícula)
vec3 acaba(vec3 c,float luz,vec2 p,float brillo){ vec2 w=p+vec2(o2); if(cueva>.5){ c*=amb*(.35+.65*luz)+aura*brillo; vec2 q=(w-rCue.xy)/rCue.zw; float vi=any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.)))?0.:1.-textureLod(nieb,q,0.).a; return mix(vec3(.02,.02,.05),c,vi); }
 c*=luz*mix(vec3(.78,.9,1.14),vec3(1.),clamp((luz-.55)/.35,0.,1.)); c=mix(c*vec3(.6,.68,1.),c,dia); /* lo que no se ha explorado: bruma clara que deja adivinar la forma de la tierra */ vec3 br=mix(vec3(.40,.46,.62),vec3(.86,.85,.79),dia); float ni=textureLod(nieb,w/rNieb,0.).a; c=mix(c,mix(mix(vec3(dot(c,vec3(.35,.5,.15))),c,.8),br,.4),ni);
 /* y donde se acaba el mundo, más bruma: la raya no se ve */ vec2 a=min(w,vec2(rNieb.x,sup)-w); float d=min(a.x,a.y)+(sin(w.x*.0021+sin(w.y*.0013)*2.)+sin(w.y*.0027+sin(w.x*.0017)*2.)+.5*sin(w.x*.0083+w.y*.0061))*330.; return mix(br*1.03,c,smoothstep(100.,3800.,d)); }
// de casillas a pantalla (z ya en la escala de la cámara): cuanto más abajo y más alto, más cerca
vec4 enPantalla(vec3 p){ vec2 d=p.xy-foco; float v=dot(d,U.xy); return vec4(dot(d,R.xy)*k/px*2./tam.x,(v+p.z*U.z)*k/px*2./tam.y,-(-v/length(U.xy)*U.z+p.z*length(U.xy))/prof,1.); }
`;
const VERT = `#version 300 es
void main(){ gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.); }`;
/** el terreno: escalones lisos de cerca; de muy lejos, montañas suaves de caras planas */
const FRAG = `#version 300 es
${COMUN}
uniform usampler2D c0,c1,c2; uniform sampler2D s0,s1,s2,pal,via; uniform ivec2 o1; uniform vec3 paso; uniform float N,frio,lVia,cima,faceta,diag; uniform vec2 rVia;
layout(location=0) out vec4 sal;
float az(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float ru(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y); }
// celda de la cuadrícula fina; si aún no está leída, la del doble; y si tampoco, la del mundo entero. da = casillas que abarca
uvec4 cel(vec2 p,out float da){ int n=int(N); da=paso.x; ivec2 c=ivec2(floor(p/paso.x)); if(c.x>=0&&c.y>=0&&c.x<n&&c.y<n){ uvec4 v=texelFetch(c0,c,0); if(v.a>0u) return v; }
 da=paso.y; c=ivec2(floor((p+vec2(o1))/paso.y)); if(c.x>=0&&c.y>=0&&c.x<n&&c.y<n){ uvec4 v=texelFetch(c1,c,0); if(v.a>0u) return v; }
 da=paso.z; if(cueva>.5) return uvec4(${ROCA}u,4u,0u,1u); c=ivec2(floor((p+vec2(o2))/paso.z)); if(c.x<0||c.y<0||c.x>=textureSize(c2,0).x||c.y>=textureSize(c2,0).y) return uvec4(0u,128u,0u,1u); uvec4 v=texelFetch(c2,c,0); return v.a>0u?v:uvec4(0u,128u,0u,0u); }
// nivel (x), agua (y) y arboleda (z), suavizados entre celdas para que costas y precipicios hagan curvas
vec3 base(vec2 p){ vec4 v=textureLod(s0,p/paso.x/N,0.); if(v.a<.995||any(lessThan(p,vec2(paso.x)))||any(greaterThan(p,vec2((N-1.)*paso.x)))){ vec2 q=(p+vec2(o1))/paso.y; v=textureLod(s1,q/N,0.); if(v.a<.995||any(lessThan(q,vec2(1.)))||any(greaterThan(q,vec2(N-1.)))) v=cueva>.5?vec4(4./12.75,0.,0.,1.):textureLod(s2,(p+vec2(o2))/paso.z/vec2(textureSize(s2,0)),0.); } return vec3(v.r*12.75,v.gb); }
vec3 fila(uint ty,float n){ return texelFetch(pal,ivec2(int(n),int(ty)),0).rgb; }
// de lejos el relieve son triángulos grandes: el nivel solo se mira en sus esquinas. g = la cuesta de esa cara
float llano(vec2 p,out vec2 g){ vec2 q=p/faceta,i=floor(q),f=q-i; if(diag<.5) f.y=1.-f.y; bool ar=f.x>f.y; vec2 c0=vec2(0.,diag<.5?1.:0.),c1=vec2(1.,1.-c0.y); float a=base((i+c0)*faceta).x,h=base((i+(ar?vec2(1.,c0.y):vec2(0.,c1.y)))*faceta).x,c=base((i+c1)*faceta).x; g=ar?vec2(h-a,c-h):vec2(c-h,h-a); float z=a+g.x*f.x+g.y*f.y; if(diag<.5) g.y=-g.y; g/=faceta; return z; }
float alto(vec2 p,out vec3 b){ b=base(p); if(b.y>.5) return -.22*min(1.,hN); float n=floor(b.x+.5); if(suav>0.){ vec2 g; n=mix(n,llano(p,g)*min(1.,(.5-b.y)*3.),suav); } return n*hN; }
// el bioma que más pesa entre las celdas de alrededor: las fronteras salen en curva y sin dientes
uint bioma(vec2 p,bool agua){ float da; uvec4 v=cel(p,da); vec2 g=p/da-.5,i=floor(g),f=g-i; uvec4 q[4]; float w[4]; w[0]=(1.-f.x)*(1.-f.y); w[1]=f.x*(1.-f.y); w[2]=(1.-f.x)*f.y; w[3]=f.x*f.y; float dd; uint m=(v.g>127u)==agua?v.r:agua?0u:255u; float mejor=0.;
 for(int j=0;j<4;j++) q[j]=cel((i+vec2(j&1,j>>1)+.5)*da,dd); for(int j=0;j<4;j++){ if((q[j].g>127u)!=agua) continue; float s=0.; for(int h=0;h<4;h++) if(q[h].r==q[j].r&&(q[h].g>127u)==agua) s+=w[h]; if(s>mejor){ mejor=s; m=q[j].r; } }
 if(m==255u) for(int j=0;j<8;j++){ uvec4 z=cel(p+vec2(cos(float(j)*.785),sin(float(j)*.785))*da*1.6,dd); if(z.g<128u){ m=z.r; break; } } return m==255u?${T.ARENA}u:m; }
void main(){ vec2 s=(floor(gl_FragCoord.xy)+.5-tam*.5)*px/k; vec2 dir=normalize(-U.xy); float Z=length(U.xy),A=U.z,cot=A/Z; // Z = seno de la inclinación, A = coseno
 vec2 p0=foco+R.xy*s.x+U.xy/Z*(s.y/Z),p; float z=cima,ant=cima; vec3 b; // la mirada baja: a la altura z pasa por p0+dir*z*cot
 for(int i=0;i<30;i++){ p=p0+dir*z*cot; b=base(p); float h=alto(p,b); if(z<=h) break; ant=z; z=max(-.3,z-max(hN*.45,(z-h)*.4)); }
 for(int i=0;i<7;i++){ float m=(ant+z)*.5; if(m<=alto(p0+dir*m*cot,b)) z=m; else ant=m; }
 p=p0+dir*z*cot; float hs=alto(p,b),pant=hN*A*k/px; vec2 w=p+vec2(o2); vec3 col,n=vec3(0.,0.,1.); bool agua=b.y>.5,pared=suav<.5&&hs-z>max(px/k*1.1,.03); float nivel=floor(b.x+.5),luz; uint ty=bioma(p,agua); if(agua&&cueva<.5&&paso.x>3.){ float dd; vec2 u=w/paso.x; uvec4 v=cel(p+(vec2(ru(u*.045),ru(u*.045+31.))+vec2(ru(u*.13+5.),ru(u*.13+57.))*.5-.75)*paso.x*30.,dd); if(v.g>127u&&(ty==0u||ty==${T.HIELO_GRUESO}u||ty==${T.MAR_HELADO}u||ty==${T.MAR_BRAVO}u)&&(v.r==0u||v.r==${T.HIELO_GRUESO}u||v.r==${T.MAR_HELADO}u||v.r==${T.MAR_BRAVO}u)) ty=v.r; } /* los mares no se acaban en línea recta */
 if(agua){ float da; col=fila(ty,0.)*(b.y<.86&&paso.x<6.?1.16:1.); { vec2 m=w/paso.x; float on=sin(dot(m,vec2(.31,.2))+ru(m*.045)*7.-t*.35),ma=ru(m*vec2(.03,.05)+vec2(t*.01,0.)); col*=cueva>.5?1.:(on>.62&&ma>.42?1.075:on<-.72&&ma<.6?.95:1.); } if(ty==${T.MAR_HELADO}u||ty==${T.HIELO_GRUESO}u){ vec2 m=w/max(paso.x,4.); float h=ru(m*.11)*.6+ru(m*.31+9.)*.4; bool he=ty==${T.HIELO_GRUESO}u?h>.3:h>.5; if(he) col=h>(ty==${T.HIELO_GRUESO}u?.36:.55)?vec3(.90,.95,.98):vec3(.70,.84,.92); } /* la banquisa: placas de hielo */ if(cueva>.5&&fila(ty,15.).b>.5){ float g=abs(ru(w/paso.x*.4+t*.03)-.5); col=g<.06?vec3(1.,.66,.22):vec3(.56,.17,.1); } if(b.y<.6&&paso.x<6.) col=cueva>.5&&fila(ty,15.).b>.5?vec3(1.,.66,.22):mix(col,vec3(.93,.97,1.),.7); }
 else { float q=fila(ty,15.).g; col=fila(ty,min(nivel,11.)); col*=ru(w/paso.x*.07)*.75+ru(w/paso.x*.19+7.)*.25>.52?1.05:.97; // dos tonos en manchas grandes
  { float hi=fila(ty,15.).r,q=k/px; if(cueva<.5&&hi>.4&&hi<.6&&fila(ty,15.).b<.5){ float m=ru(w/paso.x*.11+40.)+(az(floor(w*min(q,3.)))-.5)*.16*smoothstep(1.2,2.5,q); col*=m>.68?vec3(1.3,1.17,1.06):m<.27?vec3(.88,.9,.97):vec3(1.); } } /* el prado, con los claros y las umbrías de cerca */
  if(cueva<.5) col=mix(col,fila(ty,14.),step(.22,b.z)*.2); if(cueva>.5){ if(b.y>.12) col*=.66; } else if(b.y>(suav>0.?.3:.16)&&q<.5&&nivel<3.) col=vec3(.9,.8,.56); }
 if(pared){ vec2 e=vec2(paso.x*.45,0.); vec2 g=vec2(base(p+e).x-base(p-e).x,base(p+e.yx).x-base(p-e.yx).x); n=normalize(vec3(-g,.1)+vec3(1e-4,0.,0.)); if(abs(dot(n.xy,dir))<.3) n=vec3(0.,0.,1.); else { vec3 ro=mix(fila(ty,13.),fila(ty,12.),step(.62,fract(z/hN))); col=mix(col*.74,ro,smoothstep(5.,9.,pant)); } }
 else if(suav>0.&&!agua){ vec2 g; llano(p,g); { float e=faceta*.8; vec2 h=vec2(base(p+vec2(e,0.)).x-base(p-vec2(e,0.)).x,base(p+vec2(0.,e)).x-base(p-vec2(0.,e)).x)/(2.*e); g=mix(g,h,.8); } /* lomas redondeadas, con solo un deje de las caras */ n=normalize(vec3(-g*hN*1.3*suav,1.)); }
 // el sol: la cara que mira a él, y la sombra que echa el terreno
 luz=tono(n); if(dot(n,S)>0.&&suav<.5){ float su=S.z/length(S.xy)*zf*.8; vec2 ds=normalize(S.xy); for(int i=1;i<=7;i++){ float d=hN/su*.22*float(i); vec3 bb; if(alto(p+ds*d,bb)>z+d*su+hN*.12){ luz=.66; break; } } }
 if(!pared){ vec2 q=(p-rVia)/lVia; if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){ vec4 c=textureLod(via,q,0.); col=col*(1.-c.a)+c.rgb; } }
 if(cueva<.5){ float dd; if(cel(p,dd).a==0u) col=mix(vec3(.40,.46,.62),vec3(.86,.85,.79),dia); } /* aún sin leer: bruma, no mar */ sal=vec4(acaba(col,luz,p,b.z*.5+(cueva>.5&&agua&&fila(ty,15.).b>.5?.45:0.)),1.); vec4 e=enPantalla(vec3(p,z)); gl_FragDepth=e.z*.5+.5; }`;
/** árboles (repetidos con un dato cada uno) y edificios (triángulos ya colocados): con sombra=1, aplastados contra el suelo hacia donde no da el sol */
const VERT_COSA = (arbol: boolean) => `#version 300 es
${COMUN}
uniform float sombra,crece,nieve,agr; uniform vec2 ori; flat out vec3 col;
${arbol ? 'layout(location=0) in vec3 v; layout(location=1) in vec3 n; layout(location=2) in float parte; layout(location=3) in vec4 dato; layout(location=4) in vec4 tinte;' : 'layout(location=0) in vec3 v; layout(location=1) in vec3 n; layout(location=3) in vec3 dato; layout(location=4) in vec4 tinte;'}
void main(){ float suelo=mix(floor(dato.z/64.),mod(dato.z,64.),suav)*hN; /* los dos niveles, el de los escalones y el de las caras planas, van en un solo número */ vec2 p=dato.xy+ori; vec3 c=tinte.rgb,q,m=n; float brillo=.35;
${arbol ? ` float r=abs(dato.w)*(dato.w>0.?exp2(crece):1.-crece),g=fract(dato.x*3.7+dato.y*5.3)*6.283,a=cos(g),b=sin(g); q=vec3(v.x*a-v.y*b,v.x*b+v.y*a,v.z*zf*(.75+tinte.a*.5))*r; m=vec3(n.x*a-n.y*b,n.x*b+n.y*a,n.z);
 if(parte<.5) c=cueva>.5?c*.6:vec3(.36,.25,.18); else if(parte>2.5){ c=c*.6+vec3(.3); brillo=.7; } else { c*=parte>1.5?1.08:.9; if(nieve>.5&&parte>1.5) c=vec3(.86,.9,.97); brillo=.7; }` : ' q=vec3(v.xy,v.z*zf)*agr;'}
 if(sombra>.5){ vec2 l=S.xy/max(length(S.xy),.01); float su=max(S.z/max(length(S.xy),.01)*zf*.8,.34); col=vec3(1.); p+=q.xy-l*max(q.z,0.)/su; gl_Position=enPantalla(vec3(p,suelo+.04)); gl_Position.z-=.35/prof; }
 else { col=acaba(c,tono(normalize(m)),p,brillo); ${arbol ? '' : 'if(cueva<.5&&n.z<.3) col=mix(col,c*vec3(.95,.7,.42),(1.-dia)*.5); /* de noche hay luz en las casas */'} gl_Position=enPantalla(vec3(p+q.xy,suelo+q.z)); }
 ${arbol ? 'if(r*k/px<2.) gl_Position=vec4(9.,9.,9.,1.); // más pequeño que eso solo ensucia' : ''}
 if(cueva<.5&&textureLod(nieb,(p+vec2(o2))/rNieb,0.).a>.93) gl_Position=vec4(9.,9.,9.,1.); }`;
const FRAG_COSA = `#version 300 es
precision highp float; flat in vec3 col; uniform float sombra; uniform vec3 osc; layout(location=0) out vec4 sal; void main(){ sal=vec4(sombra>.5?osc:col,1.); }`;

/** el mar de lejos, con los mismos azules que de cerca */
const rgbDe = (c: string): number[] => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), MAR_LEJOS: Record<number, number[]> = { [T.PROFUNDO]: rgbDe(RAMPAS.mar[2]), [T.COSTA]: rgbDe(RAMPAS.mar[3]), [T.ARRECIFE]: rgbDe(RAMPAS.mar[4]), [T.MAR_BRAVO]: rgbDe(RAMPAS.bravo[3]), [T.MAR_HELADO]: rgbDe(RAMPAS.helado[4]), [T.HIELO_GRUESO]: [206, 226, 238] };
interface Rejilla { p: number; o: [number, number]; d: Uint8Array; tex: WebGLTexture; /** nivel y agua suavizados con las celdas vecinas */ s: Uint8Array; liso: WebGLTexture; hechos: Uint8Array; /** el nivel más alto leído */ tope: number; falta: number[]; /** bloques pedidos a otro hilo */ ped: Set<number>; sucia: boolean }
/** una pieza de la maqueta: modelo, sitio, altura, giro y colores. bx, by: de dónde cuelga (al agrandarse, crece desde ahí); g: tamaño */
export interface Pieza { m: string; x: number; y: number; z: number; r: number; t?: [string, string, string, boolean?]; bx?: number; by?: number; g?: number }
/** un montón de piezas ya simplificadas y subidas a la tarjeta */
interface Malla { v: WebGLVertexArrayObject; b: WebGLBuffer; n: number; o: [number, number]; f: string }

const contexto = (lienzo: HTMLCanvasElement) => { const gl = lienzo.getContext('webgl2', { antialias: false, alpha: false, stencil: true, depth: true, powerPreference: 'high-performance' })!; if (!gl) throw new Error('sin WebGL2'); return gl; };
/** los programas de esta vista: se piden al empezar la carga, a la vez que los de cerca */
export const FUENTES: Record<'tierra' | 'arbol' | 'casa', [string, string]> = { tierra: [VERT, FRAG], arbol: [VERT_COSA(true), FRAG_COSA], casa: [VERT_COSA(false), FRAG_COSA] };
export const compilarLejos = (lienzo: HTMLCanvasElement) => compilar(contexto(lienzo), FUENTES);
export function crearLejos(lienzo: HTMLCanvasElement, P: Record<keyof typeof FUENTES, Programa>, motor: Motor, mascara: HTMLCanvasElement, memoria: () => HTMLCanvasElement) {
  const gl = contexto(lienzo), movil = Math.min(innerWidth, innerHeight) < 620, N = movil ? 512 : 768, NB = N / BLOQUE;
  const { tierra: pTierra, arbol: pArbol, casa: pCasa } = P, vacio = gl.createVertexArray();
  const nueva = (w: number, h: number, fi: number, f: number, d: ArrayBufferView | null, lisa = false) => { const x = gl.createTexture()!; gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, fi, w, h, 0, f, gl.UNSIGNED_BYTE, d); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, lisa ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, lisa ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
  const sube = (x: WebGLTexture, w: number, h: number, f: number, d: Uint8Array) => { gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, f, gl.UNSIGNED_BYTE, d); };
  const subeC = (x: WebGLTexture, c: HTMLCanvasElement) => { gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); };
  const tPal = nueva(16, FILAS, gl.RGBA8, gl.RGBA, null), tVia = nueva(1, 1, gl.RGBA8, gl.RGBA, new Uint8Array(4), true), tNieb = nueva(1, 1, gl.RGBA8, gl.RGBA, new Uint8Array(4), true);
  // el mundo entero, a grandes trazos: es lo primero que se lee y lo que se ve mientras llega lo fino
  const PG = 128, GW = Math.ceil(M.ANCHO_TOTAL / PG), GH = Math.ceil((M.Y_SUP - M.Y_MIN) / PG), mundo = new Uint8Array(GW * GH * 4), tMundo = nueva(GW, GH, gl.RGBA8UI, gl.RGBA_INTEGER, mundo), mundoS = new Uint8Array(GW * GH * 4).map((_, i) => (i % 4 === 1 || i % 4 === 3 ? 255 : 0)), tMundoS = nueva(GW, GH, gl.RGBA8, gl.RGBA, mundoS, true); let filaG = 0;
  /** bloques del mapa del mundo entero que faltan por pedir (los hacen los otros hilos, antes que nada) */
  const faltaG: [number, number][] = [], pedG = new Set<string>(); for (let y = 0; y < GH; y += BLOQUE) for (let x = 0; x < GW; x += BLOQUE) faltaG.push([M.X_MIN + x * PG, M.Y_MIN + y * PG]);
  const rej = new Map<number, Rejilla>(), cam = { x: 0, y: 0, z: 0, k: 1, giro: 0, alto: 0.6, W: 1, H: 1, hN: NIV, zf: 0.751, px: 2, /** píxeles del dibujo por casilla */ q: 1, /** 0 = escalones, 1 = montañas de caras planas */ suav: 0, /** casillas que mide cada cara del relieve y cada celda de árboles */ g: 2, /** cuánto se agrandan los sitios para que se vean */ agr: 1 }; let est = '', nieblaN = -1, tope = 11, version = 0, tAntes = 0, rVia: [number, number, number] = [0, 0, 1], sol = [0.5, 0.3, 0.8], dia = 1;
  let ocupado: (x: number, y: number) => boolean = () => false, fOcup = '';
  /** casillas construidas (sin árboles). f = firma: si cambia, se vuelve a leer lo de alrededor de (x, y) */
  function ponerOcupado(f: string, x: number, y: number, radio: number, q: (x: number, y: number) => boolean) { if (f === fOcup) return; fOcup = f; ocupado = q; for (const r of rej.values()) if (r.p < 8) for (let b = 0; b < NB * NB; b++) { const l = r.p * BLOQUE, bx = r.o[0] + ((b % NB) + 0.5) * l, by = r.o[1] + (Math.floor(b / NB) + 0.5) * l; if (r.hechos[b] && Math.abs(bx - x) < radio + l && Math.abs(by - y) < radio + l) { r.hechos[b] = 0; r.falta.push(b); } } }
  let hondo = false;
  /** cambia entre la superficie y las cuevas: se vuelve a leer todo */
  function bajoTierra(si: boolean) { if (si === hondo) return; hondo = si; nieblaN = -1; for (const r of rej.values()) for (const x of [r.tex, r.liso]) gl.deleteTexture(x); rej.clear(); version++; }
  /** qué hay en una casilla: bioma, nivel (128 = agua) y cuántos árboles */
  const lee = (d: Uint8Array, o: number, x: number, y: number, p: number) => {
    if (hondo) { // bajo tierra: suelo, agua, lava y roca, con la roca más alta cuanto más adentro
      if (x < 0 || y < M.Y_SUP || x >= SUBT_W || y >= M.Y_SUP + SUBT_H) { d[o] = ROCA; d[o + 1] = 4; d[o + 2] = 0; d[o + 3] = 1; return; }
      const t = M.tipoEn(x, y), b = M.biomaSubt(x, y), pared = t === T.PARED_SUBT, liq = M.esAgua(t); d[o] = pared ? ROCA + b : liq ? t : M.SUELO_SUBT + b; d[o + 1] = M.nivelEn(x, y) | (liq ? 128 : 0); const a = pared || liq ? 0 : arboleda(x + 900, y - 700); d[o + 2] = pared || liq || enImperio(x, y - M.Y_SUP) ? 0 : Math.round(255 * (a > 0.47 ? BOSQUE_SUBT[b].p : 0.04)); d[o + 3] = 1; return; }
    leeSuelo(d, o, x, y, p); if (p < 8 && d[o + 2] && (M.estaDespejado(x, y) || ocupado(x, y))) d[o + 2] = 0; };
  function rejilla(p: number, x: number, y: number): Rejilla {
    let r = rej.get(p); const salto = p * BLOQUE * 2, ox = Math.round((x - (N * p) / 2) / salto) * salto, oy = Math.round((y - (N * p) / 2) / salto) * salto;
    if (!r) rej.set(p, (r = { p, o: [ox, oy], d: new Uint8Array(N * N * 4), tex: nueva(N, N, gl.RGBA8UI, gl.RGBA_INTEGER, null), s: new Uint8Array(N * N * 4), liso: nueva(N, N, gl.RGBA8, gl.RGBA, null, true), hechos: new Uint8Array(NB * NB), tope: 0, falta: [], ped: new Set(), sucia: true }));
    else if (Math.abs(r.o[0] - ox) + Math.abs(r.o[1] - oy) >= salto * 1.5) { // la ventana se corre: lo que ya estaba leído se aprovecha
      const dx = (ox - r.o[0]) / p, dy = (oy - r.o[1]) / p, d = new Uint8Array(N * N * 4), s = new Uint8Array(N * N * 4), h = new Uint8Array(NB * NB); for (let j = 0; j < N; j++) { const q = j + dy; if (q < 0 || q >= N) continue; const a = Math.max(0, -dx), b = Math.min(N, N - dx); if (b > a) d.set(r.d.subarray((q * N + a + dx) * 4, (q * N + b + dx) * 4), (j * N + a) * 4); if (b > a) s.set(r.s.subarray((q * N + a + dx) * 4, (q * N + b + dx) * 4), (j * N + a) * 4); }
      for (let j = 0; j < NB; j++) for (let i = 0; i < NB; i++) { const a = i + dx / BLOQUE, b = j + dy / BLOQUE; if (a >= 0 && b >= 0 && a < NB && b < NB) h[j * NB + i] = r.hechos[b * NB + a]; } r.d = d; r.s = s; r.hechos = h; r.o = [ox, oy]; r.falta = []; r.ped.clear(); r.sucia = true; }
    if (!r.falta.length) { r.falta = []; const cx = (x - r.o[0]) / p / BLOQUE - 0.5, cy = (y - r.o[1]) / p / BLOQUE - 0.5; for (let i = 0; i < NB * NB; i++) if (!r.hechos[i] && !r.ped.has(i)) r.falta.push(i); r.falta.sort((a, b) => Math.hypot((b % NB) - cx, Math.floor(b / NB) - cy) - Math.hypot((a % NB) - cx, Math.floor(a / NB) - cy)); }
    return r; }
  /** sube a la tarjeta solo el rectángulo que ha cambiado (la lámina entera son 2,4 MB y daba tirones) */
  function marca(r: Rejilla, x0: number, y0: number, x1: number, y1: number) { cambios.push([r, Math.max(0, x0), Math.max(0, y0), Math.min(N, x1), Math.min(N, y1)]); }
  const cambios: [Rejilla, number, number, number, number][] = [];
  function subirCambios() { if (!cambios.length) return; version++; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, N); gl.activeTexture(gl.TEXTURE15);
    for (const [r, x0, y0, x1, y1] of cambios) { if (r.sucia || rej.get(r.p) !== r) continue; const o = (y0 * N + x0) * 4; gl.bindTexture(gl.TEXTURE_2D, r.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, x1 - x0, y1 - y0, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, r.d, o); gl.bindTexture(gl.TEXTURE_2D, r.liso); gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, x1 - x0, y1 - y0, gl.RGBA, gl.UNSIGNED_BYTE, r.s, o); }
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); cambios.length = 0; }
  // los otros hilos leen el mundo; aquí solo se coloca lo que llega
  let turno: Rejilla[] = [];
  CT.lejos.siguientes = (n) => { const l: [number, number, number][] = []; if (hondo || !turno.length) return l; while (faltaG.length && l.length < n) { const [x, y] = faltaG.pop()!; pedG.add(x + ',' + y); l.push([PG, x, y]); } if (l.length) return l; for (const r of turno) { if (r.p === 1) continue; while (r.falta.length && l.length < n) { const b = r.falta.pop()!; if (r.hechos[b] || r.ped.has(b)) continue; r.ped.add(b); l.push([r.p, r.o[0] + (b % NB) * BLOQUE * r.p, r.o[1] + Math.floor(b / NB) * BLOQUE * r.p]); } } return l; };
  CT.lejos.falla = () => { for (const q of pedG) faltaG.push(q.split(',').map(Number) as [number, number]); pedG.clear(); for (const r of rej.values()) { r.falta.unshift(...r.ped); r.ped.clear(); } };
  CT.lejos.llega = (l) => { let mapa = false; for (const q of l) { if (q.p === PG && pedG.delete(q.x + ',' + q.y)) { const i = (q.x - M.X_MIN) / PG, j = (q.y - M.Y_MIN) / PG, n = Math.min(BLOQUE, GW - i); for (let y = 0; y < BLOQUE && j + y < GH; y++) { mundo.set(q.d.subarray(y * BLOQUE * 4, (y * BLOQUE + n) * 4), ((j + y) * GW + i) * 4); mundoS.set(q.s.subarray(y * BLOQUE * 4, (y * BLOQUE + n) * 4), ((j + y) * GW + i) * 4); } mapa = true; if (!faltaG.length && !pedG.size) filaG = GH; continue; } if (hondo) continue; const r = rej.get(q.p); if (!r) continue; const i = (q.x - r.o[0]) / q.p / BLOQUE, j = (q.y - r.o[1]) / q.p / BLOQUE; if (i < 0 || j < 0 || i >= NB || j >= NB) continue; const b = j * NB + i, m = q.p >> 1; r.ped.delete(b); if (r.hechos[b]) continue; r.hechos[b] = 1;
    for (let y = 0; y < BLOQUE; y++) { const a = y * BLOQUE * 4, o = ((j * BLOQUE + y) * N + i * BLOQUE) * 4; if (q.p < 8) for (let x = 0; x < BLOQUE; x++) { const X = q.x + x * q.p + m, Y = q.y + y * q.p + m; if (q.d[a + x * 4 + 2] && (M.estaDespejado(X, Y) || ocupado(X, Y))) q.d[a + x * 4 + 2] = q.s[a + x * 4 + 2] = 0; } for (let x = 1; x < BLOQUE * 4; x += 4) r.tope = Math.max(r.tope, q.d[a + x] & 127); r.d.set(q.d.subarray(a, a + BLOQUE * 4), o); r.s.set(q.s.subarray(a, a + BLOQUE * 4), o); }
    marca(r, i * BLOQUE, j * BLOQUE, (i + 1) * BLOQUE, (j + 1) * BLOQUE); } if (mapa) { sube(tMundo, GW, GH, gl.RGBA_INTEGER, mundo); sube(tMundoS, GW, GH, gl.RGBA, mundoS); version++; } };
  function leeBloque(r: Rejilla, b: number) { const i0 = (b % NB) * BLOQUE, j0 = Math.floor(b / NB) * BLOQUE, m = r.p >> 1; for (let j = j0; j < j0 + BLOQUE; j++) for (let i = i0; i < i0 + BLOQUE; i++) { const o = (j * N + i) * 4; lee(r.d, o, r.o[0] + i * r.p + m, r.o[1] + j * r.p + m, r.p); r.tope = Math.max(r.tope, r.d[o + 1] & 127); } if (r.p > 1) manda(r.d, N, i0, j0); r.hechos[b] = 1; { const a = borde(r.p); marca(r, i0 - a, j0 - a, i0 + BLOQUE + a, j0 + BLOQUE + a); alisa(r.d, r.s, N, N, i0 - a, j0 - a, i0 + BLOQUE + a, j0 + BLOQUE + a, a, r.p < 8); } }
  /** lee un poco más de mundo en cada fotograma, lo del centro primero. Los trozos que otro hilo aún está calculando se dejan para luego */
  function llenar(l: Rejilla[], ms: number) { const t0 = performance.now(), queda = () => performance.now() - t0 < ms;
    while (!hondo && !CT.activo() && filaG < GH && (filaG < 8 || queda())) { for (let i = 0; i < GW; i++) lee(mundo, (filaG * GW + i) * 4, M.X_MIN + i * PG + 64, M.Y_MIN + filaG * PG + 64, PG); filaG++; if (filaG % 40 === 0 || filaG === 8 || filaG === GH) { alisa(mundo, mundoS, GW, GH, 0, 0, GW, filaG); sube(tMundo, GW, GH, gl.RGBA_INTEGER, mundo); sube(tMundoS, GW, GH, gl.RGBA, mundoS); } }
    const otros = CT.activo() && !hondo; turno = l;
    for (const r of l) { if (r.sucia) { sube(r.tex, N, N, gl.RGBA_INTEGER, r.d); sube(r.liso, N, N, gl.RGBA, r.s); version++; r.sucia = false; } if (otros && r.p > 1) continue; let vueltas = r.falta.length, caro = 0;
      while (vueltas-- > 0 && r.falta.length && queda()) { const b = r.falta.pop()!; if (r.hechos[b]) continue; const x = r.o[0] + (b % NB) * BLOQUE * r.p, y = r.o[1] + Math.floor(b / NB) * BLOQUE * r.p; if (r.p === 1 && !hondo && (otros ? CT.pedir(x, y) : caro >= 1 && !M.tieneTrozo(Math.floor(x / M.CHUNK), Math.floor(y / M.CHUNK)))) { r.falta.unshift(b); continue; } if (r.p === 1) caro++; leeBloque(r, b); } }
    if (otros) CT.repartirLejos(); subirCambios(); }
  let colores = new Uint8Array(16 * FILAS * 4);
  function pintarPaleta() { const e = String(MP.estacionMapa()); if (e === est) return; est = e; const d = new Uint8Array(16 * FILAS * 4), frio = e === 'invierno', P = motor.C.paletas[motor.C.hierba].map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16))), hex = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
    for (let t = 0; t < M.NUM_TIPOS; t++) { const pon = (x: number, c: number[]) => { for (let j = 0; j < 3; j++) d[(t * 16 + x) * 4 + j] = Math.max(0, Math.min(255, Math.round(c[j]))); d[(t * 16 + x) * 4 + 3] = 255; }, agua = M.esAgua(t), nieva = frio && (VERDES.has(t) || HELADOS.has(t));
      const prado = MP.rgbSuelo(T.PRADERA, 1), claro = t === T.BOSQUE || t === T.SELVA || t === T.SECUOYAS ? 0.7 : t === T.TAIGA ? 0.45 : 0; /* los bosques, más parecidos al prado: los árboles ya dicen que es bosque */
      for (let n = 0; n < 12; n++) { const f = 1 + (n - 1) * 0.03, c = agua ? MAR_LEJOS[t] ?? MP.colorAgua(t) : nieva ? MP.rgbSuelo(t, n).map((q, i) => q * 0.2 + [212, 222, 240][i] * 0.8) : HIERBA.has(t) && (e === 'verano' || e === 'primavera') ? P[4].map((q, i) => (q * 0.42 + P[3][i] * 0.58) * [0.92, 1, 1.05][i]) : TIERRA[t] ?? MP.rgbSuelo(t, n); pon(n, agua ? c : c.map((q, i) => (nieva ? q : q * (1 - claro) + prado[i] * claro) * f * 0.95)); }
      if (t === T.LAVA_SUBT) { for (let n = 0; n < 12; n++) pon(n, [150, 44, 24]); pon(15, [0, 0, 255]); continue; }
      const [ba, , cl] = t === T.AGUA_SUBT ? ['#4a5266', '', '#5c6478'] : MP.coloresRoca(t, 2); pon(12, hex(cl).map((q, i) => q * 0.5 + hex(ba)[i] * 0.5)); pon(13, hex(ba).map((q) => q * 0.86)); let c = COPA[t] ?? (HIERBA.has(t) ? COPA[T.BOSQUE] : null) ?? MP.rgbSuelo(t, 0).map((q) => q * 0.72); if (e === 'otono' && !PINOS.has(t) && VERDES.has(t) && t !== T.SELVA) c = [206, 128, 52]; if (e === 'primavera' && t === T.BOSQUE) c = [82, 170, 70]; pon(14, c); pon(15, [PINOS.has(t) ? 255 : HIERBA.has(t) ? 120 : VERDES.has(t) ? 4 : 0, nieva || HELADOS.has(t) || t === T.GLACIAR ? 255 : 0, nieva ? 255 : 0]); }
    ARTE.forEach((A, b) => { const pon = (t: number, x: number, c: number[]) => d.set([...c.map((q) => Math.max(0, Math.min(255, Math.round(q)))), 255], (t * 16 + x) * 4), r = rgb(A.roca), g = BOSQUE_SUBT[b]; for (const [t, c, k] of [[M.SUELO_SUBT + b, rgb(A.piso).map((q, i) => q * 0.72 + rgb(A.manto)[i] * 0.28), 1], [ROCA + b, r, 0.62]] as const) { for (let n = 0; n < 12; n++) pon(t, n, c.map((q) => q * (t < ROCA ? k * (0.94 + n * 0.04) : Math.max(0.16, k - Math.max(0, n - 2) * 0.13)))); pon(t, 12, r.map((q) => q * 0.86)); pon(t, 13, r.map((q) => q * 0.66)); pon(t, 14, rgb(g.t[0])); pon(t, 15, [g.pico ? 255 : 0, 0, 0]); } });
    sube(tPal, 16, FILAS, gl.RGBA, d); colores = d; version++; }

  // ---------------- Árboles ----------------
  const DATO = 20, mallaArbol = FORMAS.map((n) => { const v = gl.createVertexArray()!, d = ARBOLES[n], b = gl.createBuffer()!, i = gl.createBuffer()!; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); [3, 3, 1].forEach((l, k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, l, gl.FLOAT, false, 28, k * 12); }); gl.bindBuffer(gl.ARRAY_BUFFER, i); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, DATO, 0); gl.vertexAttribDivisor(3, 1); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, DATO, 16); gl.vertexAttribDivisor(4, 1); gl.bindVertexArray(null); return { v, i, n: d.length / 7, cuantos: 0 }; });
  let fArb = '', oArb: [number, number] = [0, 0], tArb = 0, crece = 0, claros: [x: number, y: number, r: number][] = [];
  const formaDe = (t: number, h: number, grupo: number): NomForma => { if (t >= M.SUELO_SUBT) { const n = ARTE[t - M.SUELO_SUBT] ? nomSubt[t - M.SUELO_SUBT] : 'seta'; return n; } if (PINOS.has(t)) return 'pino'; if (t === T.SELVA || t === T.ARENA) return h < 0.4 ? 'palmera' : 'redondo'; if (t === T.SABANA) return 'acacia'; if (t === T.CRISTALES) return 'cristal'; if (t === T.CENIZA || t === T.BREA || t === T.CHATARRAL) return 'seco'; return HIERBA.has(t) && grupo < 0.45 ? 'pino' : 'redondo'; };
  const nomSubt: NomForma[] = ARTE.map((A) => { const g = (A.corro.filter((p) => (p[3] ?? 0) >= 0.5)[0] ?? A.corro[0])[0]; return /cristal|sal|bobina/.test(g) ? 'cristal' : /basalto|pico|columna|puntal/.test(g) ? 'basalto' : /arbolluz/.test(g) ? 'redondo' : /costillas|tentaculo|calavera/.test(g) ? 'seco' : 'seta'; });
  /** dónde está cada árbol que se ve. Solo se rehace al moverse un trecho, al cambiar de escalón o al leerse más mundo */
  function plantar(ms: number) {
    const e = escalon(cam.q, TAM), g = 2 ** e.m, S = Math.sin(cam.giro), C = Math.cos(cam.giro), mg = Math.max(24, (cam.W / cam.k) * 0.12), f = `${e.m}|${Math.round(cam.x / mg)},${Math.round(cam.y / mg)}|${Math.round(cam.k / 4)}|${cam.suav > 0 ? (diag() ? 1 : 2) : 0}|${paso}|${version}|${claros.length}`; crece = e.f; if (f === fArb || (ms - tArb < 180 && f.split('|', 2).join() === fArb.split('|', 2).join())) return; fArb = f; tArb = ms;
    const a = cam.W / cam.k / 2 + mg + g, b = cam.H / cam.k / 2 / Math.sin(cam.alto) + mg + g + 11 * cam.hN * 1.5, l = Math.hypot(a, b), L: number[][] = FORMAS.map(() => []), i0 = Math.floor((cam.x - l) / g), i1 = Math.ceil((cam.x + l) / g), j0 = Math.floor((cam.y - l) / g), j1 = Math.ceil((cam.y + l) / g); oArb = [Math.round(cam.x), Math.round(cam.y)]; const col = new Uint8Array(4), enF = new Uint32Array(col.buffer);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = (i + 0.5) * g - cam.x, dy = (j + 0.5) * g - cam.y; if (Math.abs(dx * S - dy * C) > a || Math.abs(dx * C + dy * S) > b) continue;
      const q = arbolDe(e.m, i, j), h = az(q.ix, q.iy, 3); if (!busca(q.x, q.y)) continue; const o = cual, D = datos!; if (D[o + 1] > 127 || h * 255 >= D[o + 2]) continue; const nn = dosNiveles(q.x, q.y); if (agua > 0.3) continue; let fuera = false; for (const c of claros) if (Math.abs(c[0] - q.x) < c[2] * cam.agr && Math.abs(c[1] - q.y) < c[2] * cam.agr) { fuera = true; break; } if (fuera) continue;
      const t = D[o], n = formaDe(t, az(q.ix, q.iy, 4), az(q.ix >> 3, q.iy >> 3, 5) * 0.8 + az(q.ix, q.iy, 6) * 0.2), v = az(q.ix, q.iy, 7), k = (t * 16 + 14) * 4, m = v < 0.33 ? 0.88 : v < 0.7 ? 1 : 1.12, pino = n === 'pino'; for (let z = 0; z < 3; z++) col[z] = Math.min(255, colores[k + z] * m * (pino ? [0.72, 0.86, 1.02][z] : [1.1, 1.08, 0.94][z])); col[3] = Math.floor(az(q.ix, q.iy, 8) * 255);
      const r = g * (pino ? 0.27 + 0.1 * h : 0.3 + 0.11 * az(q.ix, q.iy, 9)) * (n === 'cristal' || n === 'basalto' || n === 'seco' ? 0.8 : 1); L[FORMAS.indexOf(n)].push(q.x - oArb[0], q.y - oArb[1], nn, sigue(e.m, i, j) ? r : -r, enF[0]); }
    L.forEach((d, i) => { const m = mallaArbol[i]; m.cuantos = d.length / 5; if (d.length) { gl.bindBuffer(gl.ARRAY_BUFFER, m.i); const F = new Float32Array(d.length), B = new Uint32Array(F.buffer); for (let k = 0; k < d.length; k++) { if (k % 5 === 4) B[k] = d[k]; else F[k] = d[k]; } gl.bufferData(gl.ARRAY_BUFFER, F, gl.DYNAMIC_DRAW); } }); }

  // ---------------- Edificios y sitios ----------------
  const simples = new Map<string, Simple>(); let casas: Malla | null = null, sitios: Malla | null = null;
  const simple = (m: string, r: number, t: Pieza['t'], e: number) => { const k = `${m}|${r}|${e}|${t ? t.join() : ''}`; let q = simples.get(k); if (!q) { if (simples.size > 900) { let n = 300; for (const v of simples.keys()) { if (!n--) break; simples.delete(v); } } simples.set(k, (q = m.startsWith('f:') ? ficha(m.slice(2), t!) : simplifica(motor.cuerpo(m, r, t), e))); } return q; };
  /** junta piezas en una sola malla. e = lo que mide un píxel del dibujo en unidades del modelo */
  function hacerMalla(vieja: Malla | null, f: string, x: number, y: number, L: Pieza[], e: number): Malla {
    const o: [number, number] = [Math.round(x), Math.round(y)], l = L.map((p) => [p, simple(p.m, p.r, p.t, e / (p.g ?? 1))] as const), n = l.reduce((a, [, q]) => a + q.t * 3, 0), T4 = 32, buf = new ArrayBuffer(n * T4), F = new Float32Array(buf), B = new Uint8Array(buf), I = new Int8Array(buf); let i = 0;
    for (const [p, q] of l) { const bx = p.bx ?? p.x, by = p.by ?? p.y, g = p.g ?? 1; const nv = dosNiveles(bx, by); for (let t = 0; t < q.t; t++) for (let v = 0; v < 3; v++, i++) { const a = i * 8, c = i * T4, s = (t * 3 + v) * 3; F[a] = ((p.x - bx) + q.p[s] / 48) * g; F[a + 1] = ((p.y - by) + q.p[s + 1] / 48) * g; F[a + 2] = ((q.p[s + 2] + p.z) / 48) * g; F[a + 3] = bx - o[0]; F[a + 4] = by - o[1]; F[a + 5] = nv; for (let j = 0; j < 3; j++) { B[c + 24 + j] = q.c[t * 3 + j]; I[c + 28 + j] = Math.round(q.n[t * 3 + j] * 127); } B[c + 27] = 255; } }
    const m = vieja ?? { v: gl.createVertexArray()!, b: gl.createBuffer()!, n: 0, o, f }; gl.bindVertexArray(m.v); gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW); if (!vieja) { const a = (i: number, l: number, t: number, nor: boolean, d: number) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, l, t, nor, T4, d); }; a(0, 3, gl.FLOAT, false, 0); a(3, 3, gl.FLOAT, false, 12); a(4, 4, gl.UNSIGNED_BYTE, true, 24); a(1, 3, gl.BYTE, true, 28); } gl.bindVertexArray(null); m.n = n; m.o = o; m.f = f; mallas++; return m; }
  /** detalle según la distancia: sube de dos en dos para no rehacer las mallas a cada paso de la rueda */
  const detalle = () => { const l = Math.floor(Math.log2(Math.max(0.5, cam.q))); return 48 / 2 ** (l + 0.5); };
  let eCasas = 0, tibia: { f: string; e: number; l: Pieza[]; i: number; t: number } | null = null;
  /** antes de alejarse (vista de cerca, escala s): va simplificando los modelos de la ciudad para que la maqueta salga sin tirón. true = ya está */
  let previa: { f: string; e: number; l: Pieza[]; i: number } | null = null;
  function templar(f: string, s: number, dpr: number, piezas: () => Pieza[], ms: number): boolean { const e = 48 / 2 ** (Math.floor(Math.log2(Math.max(0.5, pixeles(s) / Math.max(2, Math.round(dpr * 1.5))))) + 0.5); if (!previa || previa.f !== f || previa.e !== e) previa = { f, e, l: piezas(), i: 0 }; const P = previa, t0 = performance.now(); while (P.i < P.l.length && performance.now() - t0 < ms) { const p = P.l[P.i++]; simple(p.m, p.r, p.t, e / (p.g ?? 1)); } return P.i >= P.l.length; }
  /** ¿queda terreno por leer en lo que se ve? Mientras falte, las mallas (que pisan el suelo) se repasan de vez en cuando; lo de fuera de la pantalla no cuenta */
  function porLeer(): boolean { const r = rej.get(paso); if (!r) return true; const l = r.p * BLOQUE, R = Math.hypot(cam.W, cam.H / Math.sin(cam.alto)) / 2 / cam.k, i0 = Math.max(0, Math.floor((cam.x - R - r.o[0]) / l)), i1 = Math.min(NB - 1, Math.floor((cam.x + R - r.o[0]) / l)), j0 = Math.max(0, Math.floor((cam.y - R - r.o[1]) / l)), j1 = Math.min(NB - 1, Math.floor((cam.y + R - r.o[1]) / l)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (!r.hechos[j * NB + i]) return true; return false; }
  /** las ciudades. f = firma: solo se rehace si algo cambia */
  function ponerMini(x: number, y: number, f: string, piezas: () => Pieza[]) {
    const quiero = detalle(); if (!casas) eCasas = quiero;
    // al cambiar de detalle se simplifican los modelos poco a poco, con la maqueta de antes a la vista: todos de golpe eran más de 100 ms
    if (eCasas !== quiero) { const ahora = performance.now(); if (!tibia || tibia.f !== f || tibia.e !== quiero) tibia = { f, e: quiero, l: piezas(), i: 0, t: ahora }; const T = tibia; while (T.i < T.l.length && (performance.now() - ahora < 3 || ahora - T.t > 1500)) { const p = T.l[T.i++]; simple(p.m, p.r, p.t, quiero / (p.g ?? 1)); } if (T.i >= T.l.length) { eCasas = quiero; tibia = null; } }
    const e = eCasas, k = `${e}|${cam.suav > 0 ? cam.g * (diag() ? 1 : -1) : 0}|${f}|${porLeer() ? Math.floor(performance.now() / 900) : 0}`; if (casas?.f === k) return; casas = hacerMalla(casas, k, x, y, piezas(), e); }
  /** campamentos, nidos, minerales y demás sitios: se agrandan al alejarse para que se sigan viendo */
  function ponerSitios(x: number, y: number, f: string, piezas: () => Pieza[]) { const e = Math.max(1.6, detalle() / cam.agr), l = Math.round(Math.log2(e) * 2) / 2, k = `${l}|${cam.suav > 0 ? cam.g * (diag() ? 1 : -1) : 0}|${f}|${porLeer() ? Math.floor(performance.now() / 900) : 0}`; if (sitios?.f === k) return; const L = piezas(); sitios = hacerMalla(sitios, k, x, y, L, 2 ** l); claros = [...new Map(L.map((p) => [`${p.bx},${p.by}`, [p.bx ?? p.x, p.by ?? p.y, 1.5 * (p.g ?? 1)] as [number, number, number]])).values()]; fArb = ''; }

  // ---------------- De la pantalla al mundo y al revés ----------------
  const nivel = (x: number, y: number) => { for (const r of [rej.get(paso)!, rej.get(paso * 2)]) if (r) { const i = Math.floor((x - r.o[0]) / r.p), j = Math.floor((y - r.o[1]) / r.p); if (i >= 0 && j >= 0 && i < N && j < N) { const o = (j * N + i) * 4; if (r.d[o + 3]) return r.d[o + 1] & 127; } } const i = Math.floor((x - M.X_MIN) / PG), j = Math.floor((y - M.Y_MIN) / PG); return i >= 0 && j >= 0 && i < GW && j < GH ? mundo[(j * GW + i) * 4 + 1] & 127 : 0; };
  let paso = 1, datos: Uint8Array | null = null, cual = 0, nivS = 0, agua = 0;
  /** la celda que cae ahí (deja en «datos» y «cual» dónde está): la fina si ya está leída, si no la del doble, si no la del mundo */
  function busca(x: number, y: number): boolean { for (const p of [paso, paso * 2]) { const r = rej.get(p); if (!r) continue; const i = Math.floor((x - r.o[0]) / p), j = Math.floor((y - r.o[1]) / p), o = (j * N + i) * 4; if (i >= 0 && j >= 0 && i < N && j < N && r.d[o + 3]) { datos = r.d; cual = o; return true; } } return false; }
  /** nivel suavizado (nivS) y agua en un punto, igual que los ve la tarjeta */
  function cota(x: number, y: number) { nivS = nivel(x, y); agua = 0; for (const p of [paso, paso * 2]) { const r = rej.get(p); if (!r) continue; const a = (x - r.o[0]) / p - 0.5, b = (y - r.o[1]) / p - 0.5, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i + 1 >= N || j + 1 >= N) continue; const o = (j * N + i) * 4, s = r.s, u = a - i, v = b - j, w = [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v], q = [o, o + 4, o + N * 4, o + N * 4 + 4]; if (q.some((k) => !s[k + 3])) continue; nivS = q.reduce((t, k, z) => t + s[k] * w[z], 0) / 20; agua = q.reduce((t, k, z) => t + s[k + 1] * w[z], 0) / 255; return; } }
  /** las caras del relieve se parten a lo largo de la mirada; al revés se verían como rayas */
  const diag = () => Math.sin(cam.giro) * Math.cos(cam.giro) >= 0;
  /** el nivel de los escalones y el de las caras planas (igual que «llano» en la tarjeta) */
  function cotas(x: number, y: number): [number, number] { cota(x, y); const n = Math.floor(nivS + 0.5), a0 = agua; if (cam.suav <= 0) return [n, n]; if (a0 > 0.5) return [0, 0]; const g = cam.g * 2, i = Math.floor(x / g), j = Math.floor(y / g), u = x / g - i, d = diag(), v = d ? y / g - j : 1 - (y / g - j), en = (a: number, b: number) => { cota((i + a) * g, (j + (d ? b : 1 - b)) * g); return nivS; }, a = en(0, 0), c = en(1, 1), h = u > v ? en(1, 0) : en(0, 1), z = u > v ? a + (h - a) * u + (c - h) * v : a + (c - h) * u + (h - a) * v; agua = a0; return [n, z * Math.min(1, (0.5 - a0) * 3)]; }
  const dosNiveles = (x: number, y: number) => { const [a, b] = cotas(x, y); return a * 64 + Math.max(0, Math.min(40, b)); };
  const altura = (x: number, y: number) => { const [a, b] = cotas(x, y); return (a * (1 - cam.suav) + b * cam.suav) * cam.hN; };
  function aPantalla(x: number, y: number): [number, number] { const s = Math.sin(cam.giro), c = Math.cos(cam.giro), dx = x - cam.x, dy = y - cam.y; return [cam.W / 2 + (dx * s - dy * c) * cam.k, cam.H / 2 + ((dx * c + dy * s) * Math.sin(cam.alto) - altura(x, y) * Math.cos(cam.alto)) * cam.k]; }
  /** punto del mundo a la altura z que se ve ahí */
  function enPlano(X: number, Y: number, z: number): [number, number] { const s = Math.sin(cam.giro), c = Math.cos(cam.giro), a = (X - cam.W / 2) / cam.k, b = ((Y - cam.H / 2) / cam.k + z * Math.cos(cam.alto)) / Math.sin(cam.alto); return [cam.x + a * s + b * c, cam.y - a * c + b * s]; }
  function aMundo(X: number, Y: number) { for (let n = 11; n > 0; n--) { const [x, y] = enPlano(X, Y, n * cam.hN); if (nivel(x, y) >= n) return { x, y }; } const [x, y] = enPlano(X, Y, 0); return { x, y }; }
  /** coloca la cámara: el mismo giro e inclinación que de cerca, y la escala s del juego */
  function mirar(x: number, y: number, s: number, W: number, H: number, dpr: number) { const c = motor.cam, k = pixeles(s); cam.W = W; cam.H = H; cam.k = k; cam.giro = c.giro; cam.alto = c.alto; cam.px = Math.max(2, Math.round(dpr * 1.5)); cam.hN = Math.max(NIV, (3 + 6 * Math.max(0, Math.min(1, Math.log(k / 0.06) / Math.log(20)))) / k); /* de lejos, el relieve se exagera para que se note, pero menos con el mundo entero a la vista */ cam.zf = 0.751; cam.q = k / cam.px; cam.suav = Math.max(0, Math.min(1, Math.log2(4.6 / cam.q) * 2)); cam.g = 2 ** escalon(cam.q, TAM).m; cam.agr = Math.max(1, 8 / cam.q); paso = pasoPara(W, H, k, Math.max(0.42, c.alto), N); /* muy tumbada, el fondo sale de la cuadrícula del doble: si no, se perdía detalle en primer plano */
    // el foco se mueve de píxel en píxel (los del dibujo) y a la altura del suelo del centro, para que el mapa no tiemble ni salte
    const S = Math.sin(c.giro), C = Math.cos(c.giro), q = cam.px / k, u = Math.round((x * S - y * C) / q) * q, v = Math.round(((x * C + y * S) * Math.sin(c.alto)) / q) * q / Math.sin(c.alto); cam.x = u * S + v * C; cam.y = -u * C + v * S; }
  /** lee el terreno de donde está puesta la cámara, sube la niebla y planta los árboles, sin pintar nada y un paso cada vez; true = ya está todo */
  function adelantar(ms: number, nieblaTam: number): boolean { pintarPaleta(); const a = rejilla(paso, cam.x, cam.y), b = paso < 128 ? rejilla(paso * 2, cam.x, cam.y) : a; llenar([a, b], ms); if (porLeer()) return false; if (nieblaN !== nieblaTam && !hondo) { nieblaN = nieblaTam; subeC(tNieb, mascara); return false; } plantar(performance.now()); return true; }
  let fDib = '', tDib = 0, vias = 0, mallas = 0;
  function ponerVia(c: HTMLCanvasElement, x: number, y: number, l: number) { vias++; subeC(tVia, c); rVia = [x, y, l]; }
  function dibujar(ms: number, ciudad: boolean, nieblaTam: number, verCasas: boolean) {
    const W = Math.max(1, Math.round(cam.W / cam.px)), H = Math.max(1, Math.round(cam.H / cam.px)); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; } pintarPaleta();
    const a = rejilla(paso, cam.x, cam.y), b = paso < 128 ? rejilla(paso * 2, cam.x, cam.y) : a; llenar(a.hechos.some((q) => q) || b.hechos.reduce((q, z) => q + z, 0) > NB * NB * 0.4 ? [a, b] : [b, a], CT.activo() && !hondo ? 2.5 : Math.max(6, Math.min(60, (ms - tAntes) * 0.35))); tAntes = ms; /* sin otros hilos, en los equipos lentos, más por fotograma */
    tope = Math.max(a.tope, b.tope, b.falta.length + b.ped.size > NB * NB * 0.6 ? 11 : 0); // mientras se lee, la cima más alta posible: si no, se cortan los tejados
    if (nieblaN !== nieblaTam) { nieblaN = nieblaTam; if (hondo) subeC(tNieb, memoria()); else if (ciudad) subeC(tNieb, mascara); }
    const S = Math.sin(cam.giro), C = Math.cos(cam.giro), Z = Math.sin(cam.alto), A = Math.cos(cam.alto), o = a.o, arte = hondo ? ARTE[M.biomaSubt(cam.x, cam.y)] : null, prof = (Math.hypot(cam.W, cam.H / Z) / cam.k) * 1.5 + 60; plantar(ms);
    // con la cámara quieta la lámina ya pintada se queda como está: solo se repite si algo cambia o, cada poco, por las vetas del mar (van muy despacio)
    { const d = [W, H, cam.x, cam.y, cam.k, cam.px, cam.giro, cam.alto, cam.hN, cam.suav, cam.g, cam.agr, crece, dia, sol, version, mallas, tArb, rVia, vias, nieblaN, tope, paso, hondo, verCasas].join(); if (d === fDib && ms - tDib < 100) return; fDib = d; tDib = ms; }
    gl.viewport(0, 0, W, H); [a.tex, b.tex, tMundo, tPal, tVia, tNieb, a.liso, b.liso, tMundoS].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); });
    const usa = ({ p, u: U }: Programa) => { gl.useProgram(p); const f = (n: string, ...v: number[]) => { const l = U[n]; if (l) (v.length === 1 ? gl.uniform1f(l, v[0]) : v.length === 2 ? gl.uniform2f(l, v[0], v[1]) : v.length === 3 ? gl.uniform3f(l, v[0], v[1], v[2]) : gl.uniform4f(l, v[0], v[1], v[2], v[3])); }; ['c0', 'c1', 'c2', 'pal', 'via', 'nieb', 's0', 's1', 's2'].forEach((n, i) => { if (U[n]) gl.uniform1i(U[n], i); });
      if (U.o2) gl.uniform2i(U.o2, o[0] - M.X_MIN, o[1] - M.Y_MIN); f('tam', W, H); f('foco', cam.x - o[0], cam.y - o[1]); f('rNieb', M.ANCHO_TOTAL, M.ALTO_TOTAL); f('sup', M.Y_SUP - M.Y_MIN); f('k', cam.k); f('px', cam.px); f('hN', cam.hN); f('dia', dia); f('t', (ms / 1000) % 3600); f('zf', cam.zf); f('cueva', hondo ? 1 : 0); f('suav', cam.suav); f('prof', prof); f('R', S, -C, 0); f('U', -Z * C, -Z * S, A); f('S', sol[0], sol[1], sol[2]); f('nieve', est === 'invierno' && !hondo ? 1 : 0); f('crece', crece);
      if (arte) { f('amb', 0.4 + arte.amb[0] * 0.6, 0.4 + arte.amb[1] * 0.6, 0.4 + arte.amb[2] * 0.6); f('aura', arte.aura[0], arte.aura[1], arte.aura[2]); } f('rCue', -M.X_MIN, M.Y_SUP - M.Y_MIN, SUBT_W, SUBT_H); return f; };
    gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.ALWAYS); gl.clearDepth(1); gl.clearStencil(0); gl.clear(gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    { const f = usa(pTierra); if (pTierra.u.o1) gl.uniform2i(pTierra.u.o1, o[0] - b.o[0], o[1] - b.o[1]); f('paso', a.p, b.p, PG); f('N', N); f('frio', est === 'invierno' ? 1 : 0); f('cima', tope * cam.hN + 0.1); f('rVia', rVia[0] - o[0], rVia[1] - o[1]); f('lVia', rVia[2]); f('faceta', cam.g * 2); f('diag', diag() ? 1 : 0); gl.bindVertexArray(vacio); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.depthFunc(gl.LEQUAL);
    const cosas = (sombra: number) => {
      if (mallaArbol.some((m) => m.cuantos)) { const f = usa(pArbol); f('sombra', sombra); f('osc', 0.7, 0.81, 0.9); f('ori', oArb[0] - o[0], oArb[1] - o[1]); for (const m of mallaArbol) if (m.cuantos) { gl.bindVertexArray(m.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, m.cuantos); } }
      for (const [m, g] of [[casas, 1], [sitios, cam.agr]] as const) if (m?.n && (m === sitios || verCasas)) { const f = usa(pCasa); f('sombra', sombra); f('osc', 0.7, 0.81, 0.9); f('ori', m.o[0] - o[0], m.o[1] - o[1]); f('agr', g); gl.bindVertexArray(m.v); gl.drawArrays(gl.TRIANGLES, 0, m.n); } };
    // las sombras: cada píxel se oscurece una sola vez, por muchas que se crucen
    if (dia > 0.05 || hondo) { gl.depthMask(false); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); cosas(1); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.depthMask(true); }
    cosas(0); gl.bindVertexArray(null); }
  MP.alCambiar.lejos = (x, y) => { const r = rej.get(1); if (!r) return; const i = Math.floor((x - r.o[0]) / BLOQUE), j = Math.floor((y - r.o[1]) / BLOQUE); if (i >= 0 && j >= 0 && i < NB && j < NB) { r.hechos[j * NB + i] = 0; r.falta.push(j * NB + i); } };
  return { cam, aPantalla, aMundo, enPlano, altura, mirar, ponerOcupado, ponerMini, templar, ponerSitios, ponerVia, adelantar, dibujar, ponerSol: (s: number[], d: number) => { sol = s; dia = d; }, ladoVia: () => Math.pow(2, Math.ceil(Math.log2((Math.hypot(cam.W, cam.H / Math.sin(cam.alto)) / cam.k + 8) * 1.12) * 2) / 2), VIA, bajoTierra, faltan: () => (rej.get(paso)?.falta.length ?? 0) + (rej.get(paso)?.ped.size ?? 0) + (hondo ? 0 : GH - filaG) };
}
export type Lejos = ReturnType<typeof crearLejos>;
