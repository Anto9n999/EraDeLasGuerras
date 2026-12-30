// Pixel art de los edificios (2x2 casillas = 32x32 px de planta + 8 px de altura que asoman por arriba).
import { casaForma, formaCasa, matCasa } from './fachadasCasas';
import { crearIconosRecursos } from './iconosRecursos';
import { FE_IDS, type IdFe } from '../juego/fe50';
import { lienzo, arte } from './sprites';
import type { TipoEd, Recurso } from '../juego/economia';
import { TIPOS_MEJORABLES, type TipoMejorable } from '../juego/mejorasEra';
import { DEF } from '../juego/economia';
import { FACHADAS, casaAlta, type Fachada, type TipoRehecho } from './fachadas';
import { mat } from './kit';

export const ED_W = 32, ED_H = 40;
type Ctx = CanvasRenderingContext2D;
/** v0.58: paleta de la Era del Éter. No es futurista: es steampunk mejorado. El neón y el morado pasan a latón y
 *  cobre, el blanco y el plata a bronce; el éter solo se ve como líquido azul dentro de faroles y depósitos de latón. */
let PAL: Record<string, string> | null = null;
const PAL_ETER: Record<string, string> = {
  '#7fe0ff': '#e6c35a', '#b0f0ff': '#f0dc9a', '#c8f4ff': '#f0dca0', '#c47aff': '#c8783a', '#ff6a8a': '#ff9a3a', '#ffd0da': '#ffd8a0',
  '#e6ecf2': '#c9b48a', '#e8f0ff': '#d8c49a', '#d6dce4': '#e0c070', '#c2cad6': '#c09048', '#aab2d8': '#d0a050', '#8aa0c8': '#9a6a38',
  '#4a5a7a': '#5a4636', '#2a3a5a': '#3a2e24', '#1a2a4a': '#2a2018', '#7a8aaa': '#8a7458', '#4a5a9a': '#6a4a30', '#7a8aca': '#a07a48',
  '#3a8ad8': '#2f7aa8', '#9aa4b0': '#b08a50', '#aab2bd': '#c8a060', '#8e96a4': '#9a7a50', 'rgba(127,224,255,0.35)': 'rgba(230,195,90,0.25)',
  'rgba(158,232,255,0.30)': 'rgba(200,150,80,0.22)',
};
const R = (ctx: Ctx, c: string, x: number, y: number, w: number, h: number) => { ctx.fillStyle = (PAL && PAL[c]) || c; ctx.fillRect(x, y, w, h); };
const O = '#2f2418';

function sombra(ctx: Ctx, x: number, y: number, w: number) { R(ctx, 'rgba(0,0,0,0.22)', x + 2, y, w, 3); }
function muro(ctx: Ctx, x: number, y: number, w: number, h: number, c: string, cOsc: string) {
  R(ctx, O, x, y, w, h); R(ctx, c, x + 1, y + 1, w - 2, h - 2); R(ctx, cOsc, x + 1, y + h - 3, w - 2, 2);
}
/** Tejado a dos aguas visto desde arriba-delante. */
function tejado(ctx: Ctx, x: number, y: number, w: number, h: number, c: string, cL: string, cO: string) {
  R(ctx, O, x - 1, y, w + 2, h + 1);
  R(ctx, c, x, y + 1, w, h - 1);
  for (let i = y + 2; i < y + h; i += 3) R(ctx, cO, x, i, w, 1);
  R(ctx, cL, x, y + 1, w, 1);
  R(ctx, cO, x, y + h - 1, w, 1);
}
function puerta(ctx: Ctx, x: number, y: number, w = 4, h = 6) { R(ctx, O, x - 1, y - 1, w + 2, h + 1); R(ctx, '#6b4426', x, y, w, h); R(ctx, '#c8901c', x + w - 1, y + h / 2, 1, 1); }
function ventana(ctx: Ctx, x: number, y: number) { R(ctx, O, x - 1, y - 1, 5, 5); R(ctx, '#f2d46a', x, y, 3, 3); R(ctx, '#c8901c', x + 1, y, 1, 3); }
function engranaje(ctx: Ctx, cx: number, cy: number, r: number, c: string) {
  ctx.fillStyle = O;
  ctx.beginPath(); ctx.arc(cx, cy, r + 1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  for (let a = 0; a < 8; a++) R(ctx, c, Math.round(cx + Math.cos((a * Math.PI) / 4) * (r + 1)) - 1, Math.round(cy + Math.sin((a * Math.PI) / 4) * (r + 1)) - 1, 2, 2);
  R(ctx, O, cx - 1, cy - 1, 2, 2);
}

const DIBUJO: Record<TipoEd, (ctx: Ctx) => void> = {
  pozo_mina() { /* v0.99.334: kit (fachadasCadenas.ts) */ }, bloque_pisos() { /* v0.99.343: kit (fachadasVivienda.ts) */ }, mansion() { /* v0.99.343: kit (fachadasVivienda.ts) */ }, taller_amuletos() { /* v0.99.313: kit (fachadasCadenas.ts) */ }, fabrica_bombas() { /* v0.99.307: kit (fachadasCadenas.ts) */ }, sastreria() { /* v0.99.304: kit (fachadasCadenas.ts) */ }, taller_real() { /* idem */ }, conserveria_imperial() { /* idem */ }, fabrica_locomotoras() { /* idem */ },
  tablonera() { /* v0.99.303: kit (fachadasCadenas.ts) */ }, ebanisteria() { /* idem */ }, molino_vapor() { /* idem */ }, conservera() { /* idem */ }, laminadora() { /* idem */ }, fabrica_maquinaria() { /* idem */ }, terminal_carga() { /* idem */ },
  plataforma_secuoya() { /* v0.99.298: kit (fachadasArbol.ts) */ }, forja_ascenso() { /* v0.99.150: se dibuja con el kit (fachadasIndustria.ts) */ }, bastion_nieve() { /* v0.99.290: kit (fachadasHielo.ts) */ }, colegio_eter() { /* v0.99.291: kit (fachadasEter.ts) */ }, fuerte_ladrillo() { /* v0.99.292: kit (fachadasIndustrial.ts) */ }, hilanderia() { /* v0.99.292 */ }, galeria_comercial() { /* v0.99.292 */ }, destileria_eter() { /* v0.99.291 */ }, jardin_flotante() { /* v0.99.291 */ }, invernadero_termal() { /* v0.99.290 */ }, banos_termales() { /* v0.99.290 */ }, aeropuerto() { /* v0.99.162: kit (fachadasIndustria.ts) */ }, fabrica_automatas() { /* v0.99.165: kit */ }, santuario_norte() { /* v0.99.166: kit */ }, pabellon_princesas() { /* v0.99.169: kit */ }, taller_zepelines() { /* v0.99.165: kit */ },
  casa(ctx) {
    sombra(ctx, 4, 36, 26);
    muro(ctx, 5, 22, 24, 15, '#efe2c4', '#cdbd99');
    tejado(ctx, 3, 10, 28, 13, '#b8322e', '#e2614f', '#8e231f');
    R(ctx, O, 22, 6, 5, 7); R(ctx, '#8a7f72', 23, 7, 3, 6);
    puerta(ctx, 15, 30);
    ventana(ctx, 8, 27); ventana(ctx, 23, 27);
  },
  granja(ctx) {
    sombra(ctx, 2, 37, 30);
    R(ctx, O, 1, 20, 30, 18); R(ctx, '#7a5a2c', 2, 21, 28, 16);
    for (let y = 22; y < 36; y += 3) { R(ctx, '#d9c04a', 3, y, 26, 2); R(ctx, '#9fbf3c', 3 + ((y / 3) % 2) * 2, y, 22, 1); }
    muro(ctx, 3, 8, 15, 12, '#a33a2a', '#7a2a1e');
    tejado(ctx, 2, 3, 17, 7, '#5a3a22', '#7d5230', '#3e2816');
    R(ctx, '#f6ead2', 9, 13, 3, 6); R(ctx, O, 10, 13, 1, 6);
    R(ctx, O, 22, 8, 7, 12); R(ctx, '#c8901c', 23, 9, 5, 10); R(ctx, '#f2c230', 23, 9, 5, 2);
  },
  aserradero(ctx) {
    sombra(ctx, 2, 37, 30);
    muro(ctx, 3, 20, 18, 16, '#9a6b3c', '#734c28');
    tejado(ctx, 1, 9, 22, 12, '#6b4426', '#8a5a34', '#4a2f1c');
    puerta(ctx, 9, 29, 6, 7);
    for (let i = 0; i < 3; i++) { R(ctx, O, 21, 26 + i * 3, 10, 3); R(ctx, '#b07a44', 22, 27 + i * 3, 8, 1); R(ctx, '#e0b47a', 22 + (i % 2) * 6, 27 + i * 3, 2, 1); }
    engranaje(ctx, 26, 17, 4, '#c8901c');
  },
  cantera(ctx) {
    sombra(ctx, 2, 37, 30);
    const bloques: [number, number][] = [[3, 28], [11, 28], [19, 28], [7, 22], [15, 22], [11, 16]];
    for (const [x, y] of bloques) { R(ctx, O, x, y, 9, 7); R(ctx, '#b3a796', x + 1, y + 1, 7, 5); R(ctx, '#d6ccbc', x + 1, y + 1, 7, 1); R(ctx, '#7e7264', x + 1, y + 5, 7, 1); }
    R(ctx, O, 25, 6, 3, 31); R(ctx, '#c8901c', 26, 7, 1, 29);
    R(ctx, O, 12, 5, 16, 3); R(ctx, '#c8901c', 13, 6, 14, 1);
    R(ctx, O, 14, 8, 1, 6); R(ctx, '#5a5048', 13, 13, 3, 2);
    engranaje(ctx, 26, 30, 3, '#e0b04a');
  },
  mina(ctx) {
    sombra(ctx, 1, 37, 31);
    ctx.fillStyle = O;
    ctx.beginPath(); ctx.moveTo(0, 37); ctx.lineTo(10, 8); ctx.lineTo(22, 6); ctx.lineTo(32, 37); ctx.fill();
    ctx.fillStyle = '#8d8070';
    ctx.beginPath(); ctx.moveTo(2, 36); ctx.lineTo(11, 10); ctx.lineTo(21, 8); ctx.lineTo(30, 36); ctx.fill();
    ctx.fillStyle = '#a89c8a';
    ctx.beginPath(); ctx.moveTo(2, 36); ctx.lineTo(11, 10); ctx.lineTo(14, 10); ctx.lineTo(8, 36); ctx.fill();
    R(ctx, '#5a3a22', 9, 20, 14, 3); R(ctx, '#5a3a22', 9, 20, 3, 17); R(ctx, '#5a3a22', 20, 20, 3, 17);
    R(ctx, '#140e08', 12, 23, 8, 14);
    R(ctx, '#6e655a', 12, 35, 8, 1); R(ctx, '#3a3229', 14, 33, 1, 4); R(ctx, '#3a3229', 17, 33, 1, 4);
    R(ctx, O, 23, 30, 8, 6); R(ctx, '#6b4426', 24, 31, 6, 3); R(ctx, '#9aa0a8', 24, 30, 6, 2);
  },
  almacen(ctx) {
    sombra(ctx, 1, 37, 31);
    muro(ctx, 2, 18, 28, 19, '#a8805a', '#80603e');
    tejado(ctx, 0, 6, 32, 13, '#b8622e', '#e09a4c', '#8a4620');
    puerta(ctx, 12, 27, 8, 10);
    R(ctx, O, 3, 29, 7, 7); R(ctx, '#c8955a', 4, 30, 5, 5); R(ctx, O, 6, 30, 1, 5);
    R(ctx, O, 22, 29, 7, 7); R(ctx, '#c8955a', 23, 30, 5, 5); R(ctx, O, 23, 32, 5, 1);
  },
  mercado(ctx) {
    sombra(ctx, 1, 37, 31);
    for (const [x, c1, c2] of [[1, '#b8322e', '#f6ead2'], [17, '#2f6fb0', '#f6ead2']] as [number, string, string][]) {
      R(ctx, O, x, 20, 14, 17); R(ctx, '#9a6b3c', x + 1, 27, 12, 9);
      R(ctx, O, x - 1, 14, 16, 8);
      for (let i = 0; i < 14; i += 2) { R(ctx, c1, x + i, 15, 2, 6); R(ctx, c2, x + i + 1, 15, 1, 6); }
      R(ctx, '#d9c04a', x + 2, 25, 3, 2); R(ctx, '#e0562a', x + 6, 25, 2, 2); R(ctx, '#7dbd52', x + 9, 25, 3, 2);
    }
    R(ctx, O, 14, 4, 4, 33); R(ctx, '#c8901c', 15, 5, 2, 31);
    R(ctx, '#f2c230', 12, 4, 8, 3);
  },
  cuartel(ctx) {
    sombra(ctx, 1, 37, 31);
    muro(ctx, 2, 16, 28, 21, '#9a8f80', '#6f665a');
    for (let x = 2; x < 30; x += 5) { R(ctx, O, x, 13, 4, 4); R(ctx, '#9a8f80', x + 1, 14, 2, 3); }
    puerta(ctx, 12, 26, 8, 11);
    R(ctx, O, 26, 0, 1, 14); R(ctx, '#b8322e', 27, 1, 5, 4); R(ctx, '#f2c230', 28, 2, 2, 1);
    for (const x of [4, 7]) { R(ctx, '#5a3a22', x, 22, 1, 12); R(ctx, '#c4c9d0', x - 1, 20, 3, 3); }
  },
  torre(ctx) {
    sombra(ctx, 6, 37, 22);
    muro(ctx, 9, 10, 14, 27, '#9a8f80', '#6f665a');
    R(ctx, '#bfb4a3', 10, 11, 3, 25);
    for (let x = 7; x < 25; x += 4) { R(ctx, O, x, 5, 3, 6); R(ctx, '#9a8f80', x + 1, 6, 1, 5); }
    R(ctx, O, 7, 9, 18, 2);
    R(ctx, O, 14, 17, 4, 6); R(ctx, '#140e08', 15, 18, 2, 4);
    R(ctx, O, 12, 0, 8, 5); R(ctx, '#c8901c', 13, 1, 6, 3); R(ctx, '#f6dc7a', 13, 1, 2, 1);
  },
  criadero(ctx) {
    sombra(ctx, 1, 37, 31);
    // corral de paja con valla
    R(ctx, O, 1, 18, 30, 19); R(ctx, '#c9a84a', 2, 19, 28, 17);
    for (let i = 0; i < 9; i++) R(ctx, '#e0c86a', 3 + ((i * 7) % 25), 21 + ((i * 5) % 13), 3, 1);
    for (let x = 1; x < 31; x += 4) { R(ctx, O, x, 15, 3, 9); R(ctx, '#a8743e', x + 1, 16, 1, 7); }
    R(ctx, O, 1, 17, 30, 2); R(ctx, '#7d5230', 1, 17, 30, 1);
    R(ctx, O, 1, 31, 30, 2); R(ctx, '#7d5230', 1, 31, 30, 1);
    // cobertizo
    muro(ctx, 2, 6, 13, 12, '#9a6b3c', '#734c28');
    tejado(ctx, 0, 1, 17, 6, '#3f7a4a', '#5aa064', '#2b5a34');
    R(ctx, '#140e08', 6, 11, 5, 7);
    // abrevadero y una cría asomando
    R(ctx, O, 18, 26, 11, 5); R(ctx, '#6b4426', 19, 27, 9, 3); R(ctx, '#5fa8d8', 19, 27, 9, 1);
    R(ctx, O, 20, 19, 8, 6); R(ctx, '#6a8f3a', 21, 20, 6, 4); R(ctx, '#f2c230', 25, 21, 1, 1); R(ctx, O, 26, 23, 2, 1);
    // huevo de muestra
    R(ctx, O, 6, 25, 5, 7); R(ctx, '#e8d4b0', 7, 26, 3, 5); R(ctx, '#7a5c3a', 8, 27, 1, 1);
  },
  incubadora(ctx) {
    sombra(ctx, 2, 37, 29);
    // base de ladrillo
    muro(ctx, 3, 26, 26, 11, '#9a5a3a', '#734028');
    for (let y = 28; y < 35; y += 3) R(ctx, '#734028', 4, y, 24, 1);
    // cúpula de latón con ventanuco encendido
    ctx.fillStyle = O;
    ctx.beginPath(); ctx.ellipse(16, 24, 12, 15, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#c8901c';
    ctx.beginPath(); ctx.ellipse(16, 24, 11, 14, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f2c230';
    ctx.beginPath(); ctx.ellipse(13, 22, 5, 11, 0, Math.PI, 0); ctx.fill();
    R(ctx, O, 9, 14, 14, 10); R(ctx, '#ff9a3a', 10, 15, 12, 8); R(ctx, '#ffd27a', 10, 15, 12, 2);
    R(ctx, O, 12, 17, 4, 6); R(ctx, '#e8d4b0', 13, 18, 2, 4); R(ctx, O, 17, 18, 4, 5); R(ctx, '#b0e0c8', 18, 19, 2, 3);
    R(ctx, O, 15, 15, 1, 8);
    // manómetro y tubería con chimenea
    engranaje(ctx, 25, 30, 3, '#e0b04a');
    R(ctx, O, 5, 28, 6, 6); R(ctx, '#f6ead2', 6, 29, 4, 4); R(ctx, '#b8322e', 8, 30, 1, 2);
    R(ctx, O, 25, 4, 5, 22); R(ctx, '#8a7f72', 26, 5, 3, 21); R(ctx, '#c4c9d0', 26, 5, 1, 21);
    R(ctx, O, 24, 2, 7, 3); R(ctx, '#5a5048', 25, 3, 5, 1);
  },
  embajada(ctx) {
    sombra(ctx, 3, 36, 28);
    muro(ctx, 5, 19, 24, 18, '#e6dcc4', '#c2b494');
    tejado(ctx, 3, 11, 28, 9, '#3f6fa8', '#5d8fc8', '#2a4a74');
    // dos mástiles con banderas de colores distintos (reinos amigos)
    R(ctx, O, 6, 2, 2, 18); R(ctx, '#c4c9d0', 6, 3, 1, 16); R(ctx, O, 8, 2, 7, 6); R(ctx, '#d84a3a', 8, 3, 6, 4);
    R(ctx, O, 26, 2, 2, 18); R(ctx, '#c4c9d0', 26, 3, 1, 16); R(ctx, O, 19, 2, 7, 6); R(ctx, '#4ab45a', 20, 3, 6, 4);
    // ventanas y escudo con pergamino sobre la puerta
    for (const x of [8, 23]) { R(ctx, O, x - 1, 22, 5, 6); R(ctx, '#9ad0f0', x, 23, 3, 4); }
    R(ctx, O, 13, 20, 8, 7); R(ctx, '#f2c230', 14, 21, 6, 5); R(ctx, '#f6ead2', 15, 22, 4, 3); R(ctx, '#7d6a4a', 16, 23, 2, 1);
    puerta(ctx, 15, 30, 4, 7);
  },
  // ---------------- Eras 2-5 ----------------
  universidad(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 2, 16, 30, 21, '#c8b088', '#a08868');
    tejado(ctx, 0, 8, 34, 9, '#7a2a2a', '#a84a3a', '#4a1a1a');
    R(ctx, O, 13, 0, 8, 9); R(ctx, '#c8b088', 14, 1, 6, 8); R(ctx, '#f2ead2', 15, 2, 4, 4); R(ctx, O, 16, 3, 1, 2); R(ctx, O, 16, 4, 2, 1); // torre del reloj
    for (const x of [5, 11, 20, 26]) { R(ctx, O, x - 1, 19, 5, 7); R(ctx, '#9ad0f0', x, 20, 3, 5); R(ctx, O, x, 22, 3, 1); } // ventanales
    puerta(ctx, 15, 29, 4, 8);
    R(ctx, O, 6, 30, 6, 4); R(ctx, '#2f6fb0', 7, 31, 4, 2); R(ctx, '#f2ead2', 8, 31, 1, 2); // libro en el escudo
  },
  observatorio(ctx) {
    sombra(ctx, 4, 36, 26);
    muro(ctx, 6, 20, 22, 17, '#8c8984', '#6d6a66');
    R(ctx, O, 4, 8, 26, 13); R(ctx, '#d8b040', 5, 9, 24, 11); R(ctx, '#fff0a0', 7, 10, 6, 2); // cúpula de latón
    R(ctx, O, 15, 7, 4, 13); R(ctx, '#1a1410', 16, 8, 2, 12); // rendija
    R(ctx, O, 17, 0, 12, 5); R(ctx, '#a8801c', 18, 1, 10, 3); R(ctx, '#7fe0ff', 27, 1, 1, 3); // telescopio
    puerta(ctx, 15, 30, 4, 7);
    R(ctx, '#f2c230', 3, 3, 1, 1); R(ctx, '#f2c230', 30, 10, 1, 1); R(ctx, '#fff0a0', 8, 2, 1, 1); // estrellas
  },
  pesqueria(ctx) {
    sombra(ctx, 2, 36, 30);
    R(ctx, O, 1, 29, 32, 5); R(ctx, '#9a6b3c', 2, 30, 30, 3); for (const x of [3, 15, 28]) R(ctx, O, x, 33, 2, 4); // embarcadero
    muro(ctx, 4, 18, 16, 12, '#a8743e', '#7d5230');
    tejado(ctx, 2, 11, 20, 8, '#5d8fc8', '#7fb0e0', '#3f6fa8');
    puerta(ctx, 10, 23, 4, 6);
    R(ctx, O, 22, 14, 10, 12); for (let y = 15; y < 26; y += 2) R(ctx, '#d6ccbc', 23, y, 8, 1); for (let x = 23; x < 31; x += 2) R(ctx, '#d6ccbc', x, 15, 1, 10); // red tendida
    R(ctx, O, 24, 26, 7, 3); R(ctx, '#7fb0c8', 25, 27, 5, 1); R(ctx, '#c4c9d0', 29, 26, 2, 1); // pescado
  },
  cochera(ctx) { COCHERA_DIB[0](ctx); },
  almejero() {}, mejillonera() {}, ahumadero() {}, langostera() {}, ostreria() {}, algario() {}, molino() {}, faro_costa() {}, monumento() {}, bodega() {}, telar() {}, joyeria() {}, escuela() {}, posada() {}, lavadero() {}, oficina_colonial() {}, astillero() {}, ganaderia() {}, ...(Object.fromEntries(FE_IDS.map((id) => [id, () => {}])) as Record<IdFe, () => void>), hospicio() {}, vertedero() {}, dique() {}, cementerio() {}, hipodromo() {}, censo() {}, cartografo() {}, casa_fieras() {}, sala_armas() {}, camara_comercio() {}, aduana() {}, refugio() {}, escuela_naval() {}, calabozo() {}, molino_coral() {}, puerta_ciudad() {}, caldera() {}, tuberias() {}, // v0.99.55: se dibujan en fachadasServicios.ts
  farola(ctx) { FAROLA_DIB[0](ctx); },
  cuerpo_guardia(ctx) { DIBUJO.comisaria(ctx); },
  estatua(ctx) { ESTATUA_DIB[0](ctx); },
  bomberos(ctx) { BOMBEROS_DIB[0](ctx); },
  central_bomberos(ctx) { CENTRAL_BOMBEROS_DIB[0](ctx); }, jefatura(ctx) { CENTRAL_POLICIA_DIB[0](ctx); }, hospital_general(ctx) { CENTRAL_HOSPITAL_DIB[0](ctx); }, // v0.99.79
  mina_yac(ctx) { MINAYAC_DIB[0](ctx); },
  colonia(ctx) { COLONIA_DIB[0](ctx); },
  comisaria(ctx) { COMISARIA_DIB[0](ctx); },
  hospital(ctx) { HOSPITAL_DIB[0](ctx); }, crematorio() {}, puesto_socorro(ctx) { HOSPITAL_DIB[0](ctx); }, hospital_militar(ctx) { CENTRAL_HOSPITAL_DIB[0](ctx); },
  teatro(ctx) { TEATRO_DIB[0](ctx); },
  fuente(ctx) {
    sombra(ctx, 4, 36, 26);
    R(ctx, O, 4, 24, 26, 12); R(ctx, '#8c8984', 5, 25, 24, 10); R(ctx, '#5d8fc8', 7, 27, 20, 6); R(ctx, '#9ad0f0', 9, 28, 8, 2); // pilón
    R(ctx, O, 14, 12, 6, 14); R(ctx, '#a8a49e', 15, 13, 4, 12); // columna
    R(ctx, O, 10, 8, 14, 6); R(ctx, '#8c8984', 11, 9, 12, 4); R(ctx, '#9ad0f0', 15, 3, 4, 6); R(ctx, '#e8f4ff', 16, 2, 2, 3); // chorro
    R(ctx, '#e8f4ff', 8, 24, 2, 2); R(ctx, '#e8f4ff', 25, 24, 2, 2);
  },
  parque(ctx) {
    sombra(ctx, 1, 36, 32);
    R(ctx, O, 1, 22, 32, 15); R(ctx, '#4a9a3a', 2, 23, 30, 13); for (let x = 4; x < 30; x += 5) R(ctx, '#6ab84a', x, 25 + (x % 3) * 3, 2, 2);
    R(ctx, '#c9b89a', 14, 23, 5, 13); // senda
    for (const [x, y] of [[4, 8], [24, 10]]) { R(ctx, O, x + 4, y + 12, 3, 8); R(ctx, '#7d5230', x + 5, y + 13, 1, 7); R(ctx, O, x, y, 11, 14); R(ctx, '#2f7a2a', x + 1, y + 1, 9, 12); R(ctx, '#4aa83a', x + 2, y + 2, 4, 4); } // árboles
    R(ctx, O, 8, 28, 6, 3); R(ctx, '#7d5230', 9, 29, 4, 1); R(ctx, '#e2614f', 20, 30, 2, 2); R(ctx, '#f2c230', 24, 28, 2, 2); // banco, flores
  },
  despensa(ctx) {
    sombra(ctx, 2, 36, 30);
    muro(ctx, 4, 18, 26, 18, '#c9a46a', '#8e6a3a');
    tejado(ctx, 2, 10, 30, 9, '#c8452e', '#e0654a', '#8e2e1e');
    R(ctx, O, 6, 22, 22, 7); R(ctx, '#e8dcc0', 7, 23, 20, 5); // mostrador
    R(ctx, '#d94a3a', 9, 24, 3, 3); R(ctx, '#f2c230', 14, 24, 3, 3); R(ctx, '#6ab84a', 19, 24, 3, 3); R(ctx, '#c8901c', 23, 24, 2, 3); // fruta y pan
    R(ctx, '#f4efe0', 6, 18, 3, 4); R(ctx, '#c8452e', 9, 18, 3, 4); R(ctx, '#f4efe0', 12, 18, 3, 4); R(ctx, '#c8452e', 15, 18, 3, 4); R(ctx, '#f4efe0', 18, 18, 3, 4); R(ctx, '#c8452e', 21, 18, 3, 4); R(ctx, '#f4efe0', 24, 18, 3, 4); // toldo
  },
  plaza(ctx) {
    sombra(ctx, 1, 36, 32);
    R(ctx, O, 1, 22, 32, 15); R(ctx, '#c9b89a', 2, 23, 30, 13); for (let x = 3; x < 32; x += 4) for (let y = 24; y < 36; y += 4) R(ctx, '#b3a382', x, y, 2, 2); // adoquines
    R(ctx, O, 11, 18, 12, 12); R(ctx, '#8c8984', 12, 19, 10, 10); R(ctx, '#5d8fc8', 13, 20, 8, 7); R(ctx, '#9ad0f0', 14, 21, 3, 2); // fuente
    R(ctx, O, 16, 8, 2, 11); R(ctx, '#9ad0f0', 15, 6, 4, 3); R(ctx, '#e8f4ff', 16, 5, 2, 1);
    for (const x of [3, 26]) { R(ctx, O, x, 27, 6, 3); R(ctx, '#7d5230', x + 1, 28, 4, 1); } // bancos
    R(ctx, '#3a7a2a', 2, 18, 5, 5); R(ctx, '#5a9a3a', 3, 19, 3, 3); R(ctx, '#3a7a2a', 27, 18, 5, 5); R(ctx, '#5a9a3a', 28, 19, 3, 3);
  },
  templo(ctx) {
    sombra(ctx, 2, 36, 30);
    R(ctx, O, 3, 31, 28, 6); R(ctx, '#d6ccbc', 4, 32, 26, 4); // escalinata
    muro(ctx, 6, 16, 22, 16, '#e8dcc0', '#c4b896');
    R(ctx, O, 3, 9, 28, 8); R(ctx, '#2a8a4a', 4, 10, 26, 6); R(ctx, '#4aa86a', 4, 10, 26, 2); // tejado verde escamado
    for (let x = 5; x < 29; x += 3) R(ctx, '#1a6a3a', x, 13, 2, 2);
    R(ctx, O, 15, 1, 4, 9); R(ctx, '#c8901c', 16, 2, 2, 7); R(ctx, O, 13, 3, 8, 3); R(ctx, '#f2c230', 14, 4, 6, 1); // campanario dorado
    for (const x of [8, 24]) { R(ctx, O, x - 1, 17, 4, 14); R(ctx, '#f4efe0', x, 17, 2, 14); }
    puerta(ctx, 15, 24, 4, 7);
    R(ctx, '#2a8a4a', 15, 19, 4, 3); R(ctx, '#f2c230', 16, 20, 2, 1); // emblema de la escama
  },
  banos(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 2, 18, 30, 19, '#b88a6a', '#8e6a4a');
    R(ctx, O, 1, 10, 32, 9); R(ctx, '#a8801c', 2, 11, 30, 7); R(ctx, '#d8b040', 2, 11, 30, 2); // cúpula de latón
    R(ctx, O, 12, 4, 10, 7); R(ctx, '#d8b040', 13, 5, 8, 6);
    R(ctx, O, 6, 26, 22, 8); R(ctx, '#3a8ad8', 7, 27, 20, 6); R(ctx, '#7fe0ff', 8, 27, 8, 1); // piscina
    for (const x of [9, 17, 24]) R(ctx, 'rgba(240,240,240,0.7)', x, 22 - (x % 3), 2, 4); // vapor
    R(ctx, O, 27, 2, 4, 9); R(ctx, '#5a5048', 28, 3, 2, 8);
  },
  fosil(ctx) {
    sombra(ctx, 1, 36, 32);
    R(ctx, O, 1, 30, 32, 7); R(ctx, '#d6ccbc', 2, 31, 30, 5); R(ctx, '#b3a796', 2, 34, 30, 2); // pedestal
    // esqueleto de saurio: columna, costillas, cráneo
    R(ctx, O, 4, 14, 24, 3); R(ctx, '#f4efe0', 5, 15, 22, 1);
    for (let x = 8; x < 24; x += 3) { R(ctx, O, x, 16, 2, 9); R(ctx, '#f4efe0', x, 17, 1, 7); }
    R(ctx, O, 24, 8, 9, 8); R(ctx, '#f4efe0', 25, 9, 7, 6); R(ctx, O, 27, 11, 2, 2); R(ctx, '#f4efe0', 31, 14, 1, 2); R(ctx, '#f4efe0', 29, 14, 1, 2); // cráneo
    R(ctx, O, 0, 12, 5, 3); R(ctx, '#f4efe0', 1, 13, 3, 1); // cola
    for (const x of [7, 21]) { R(ctx, O, x, 24, 3, 7); R(ctx, '#f4efe0', x + 1, 25, 1, 6); } // patas
    R(ctx, '#f2c230', 14, 4, 4, 4); R(ctx, '#fff0a0', 15, 5, 1, 1); // ofrenda dorada
  },
  coloso(ctx) {
    sombra(ctx, 4, 36, 26);
    R(ctx, O, 6, 30, 22, 7); R(ctx, '#8c8984', 7, 31, 20, 5); // pedestal
    R(ctx, O, 9, 18, 6, 13); R(ctx, '#c8901c', 10, 19, 4, 11); R(ctx, O, 19, 18, 6, 13); R(ctx, '#c8901c', 20, 19, 4, 11); // piernas
    R(ctx, O, 8, 6, 18, 14); R(ctx, '#d8b040', 9, 7, 16, 12); R(ctx, '#fff0a0', 9, 7, 2, 12); engranaje(ctx, 17, 12, 3, '#a8801c'); // torso
    R(ctx, O, 13, 0, 8, 7); R(ctx, '#d8b040', 14, 1, 6, 5); R(ctx, '#7fe0ff', 15, 3, 1, 1); R(ctx, '#7fe0ff', 18, 3, 1, 1); // cabeza
    R(ctx, O, 3, 7, 6, 4); R(ctx, '#c8901c', 4, 8, 4, 2); R(ctx, O, 1, 0, 3, 11); R(ctx, '#d6dce4', 2, 1, 1, 9); // brazo con lanza
    R(ctx, O, 25, 7, 6, 10); R(ctx, '#c8901c', 26, 8, 4, 8); R(ctx, O, 27, 16, 6, 6); R(ctx, '#b8322e', 28, 17, 4, 4); // escudo
  },
  faro(ctx) {
    sombra(ctx, 6, 36, 22);
    R(ctx, O, 9, 12, 16, 25); R(ctx, '#e8e0d0', 10, 13, 14, 23); for (let y = 16; y < 36; y += 6) R(ctx, '#3a8ad8', 10, y, 14, 3); // torre a rayas
    R(ctx, O, 7, 8, 20, 5); R(ctx, '#a8801c', 8, 9, 18, 3);
    R(ctx, O, 11, 0, 12, 9); R(ctx, '#1a2a4a', 12, 1, 10, 7); R(ctx, '#7fe0ff', 13, 2, 8, 5); R(ctx, '#ffffff', 15, 3, 4, 3); // linterna de éter
    puerta(ctx, 15, 31, 4, 6);
  },
  pozo_eter(ctx) {
    sombra(ctx, 3, 36, 28);
    R(ctx, O, 5, 24, 24, 13); R(ctx, '#5a6270', 6, 25, 22, 11); R(ctx, '#8a92a0', 6, 25, 22, 1);
    R(ctx, O, 10, 27, 14, 8); R(ctx, '#1a2a4a', 11, 28, 12, 6); R(ctx, '#3a8ad8', 12, 29, 10, 4); R(ctx, '#7fe0ff', 14, 30, 4, 1); // pozo azul
    // torre de extracción con cristal
    R(ctx, O, 8, 6, 3, 19); R(ctx, '#c8901c', 9, 7, 1, 18); R(ctx, O, 23, 6, 3, 19); R(ctx, '#c8901c', 24, 7, 1, 18);
    R(ctx, O, 8, 5, 18, 3); R(ctx, '#d8b040', 9, 6, 16, 1);
    R(ctx, O, 14, 8, 6, 10); R(ctx, '#3a8ad8', 15, 9, 4, 8); R(ctx, '#7fe0ff', 15, 9, 2, 5); R(ctx, '#ffffff', 15, 10, 1, 2);
    R(ctx, 'rgba(127,224,255,0.5)', 12, 1, 10, 3);
  },
  garaje(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 2, 16, 30, 21, '#6a7078', '#4a5058');
    R(ctx, O, 1, 10, 32, 7); R(ctx, '#3a4048', 2, 11, 30, 5); for (let x = 3; x < 32; x += 4) R(ctx, '#5a6270', x, 11, 2, 5); // techo de dientes de sierra
    R(ctx, O, 6, 21, 22, 16); R(ctx, '#2a2e36', 7, 22, 20, 15); for (let y = 24; y < 37; y += 3) R(ctx, '#4a5058', 7, y, 20, 1); // persiana
    R(ctx, O, 26, 2, 5, 10); R(ctx, '#5a5048', 27, 3, 3, 9); R(ctx, '#7fe0ff', 27, 3, 3, 1);
    R(ctx, '#f2c230', 3, 18, 3, 2); R(ctx, '#f2c230', 28, 18, 3, 2);
  },
  estacion(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 2, 17, 30, 14, '#a86a4a', '#7e4a32');
    tejado(ctx, 0, 9, 34, 9, '#4a5058', '#6a7078', '#2a3038');
    R(ctx, O, 14, 2, 6, 8); R(ctx, '#f2ead2', 15, 3, 4, 4); R(ctx, O, 16, 4, 1, 2); R(ctx, O, 16, 5, 2, 1); // reloj
    for (const x of [5, 24]) { R(ctx, O, x - 1, 20, 6, 6); R(ctx, '#9ad0f0', x, 21, 4, 4); }
    puerta(ctx, 15, 24, 4, 7);
    // andén y vías
    R(ctx, O, 0, 31, 34, 2); R(ctx, '#8a7f72', 0, 31, 34, 1);
    for (let x = 1; x < 34; x += 3) R(ctx, '#6b4426', x, 34, 2, 3);
    R(ctx, '#c4c9d0', 0, 34, 34, 1); R(ctx, '#c4c9d0', 0, 36, 34, 1);
  },
  mina_carbon(ctx) {
    sombra(ctx, 2, 36, 30);
    R(ctx, O, 3, 20, 28, 17); R(ctx, '#4a4440', 4, 21, 26, 15); R(ctx, '#2a2622', 4, 21, 26, 2);
    R(ctx, O, 10, 24, 12, 13); R(ctx, '#0e0c0a', 11, 25, 10, 12); // boca de la mina
    R(ctx, '#7d5230', 10, 23, 12, 2); R(ctx, '#7d5230', 10, 23, 2, 14); R(ctx, '#7d5230', 20, 23, 2, 14);
    R(ctx, O, 23, 4, 6, 18); R(ctx, '#5a5048', 24, 5, 4, 17); R(ctx, 'rgba(60,60,60,0.7)', 22, 0, 8, 4); // chimenea humeante
    for (const [x, y] of [[4, 32], [7, 31], [26, 33]]) { R(ctx, O, x, y, 4, 4); R(ctx, '#2a2622', x + 1, y + 1, 2, 2); } // montones de carbón
    R(ctx, O, 2, 14, 18, 7); R(ctx, '#6b4426', 3, 15, 16, 5); R(ctx, '#9a6b3c', 3, 15, 16, 1);
  },
  mina_cobre(ctx) {
    sombra(ctx, 2, 36, 30);
    R(ctx, O, 3, 20, 28, 17); R(ctx, '#9a6a48', 4, 21, 26, 15); for (let x = 5; x < 30; x += 5) R(ctx, '#d8783a', x, 23 + (x % 3), 2, 2);
    R(ctx, O, 10, 24, 12, 13); R(ctx, '#1a120c', 11, 25, 10, 12);
    R(ctx, '#7d5230', 10, 23, 12, 2); R(ctx, '#7d5230', 10, 23, 2, 14); R(ctx, '#7d5230', 20, 23, 2, 14);
    R(ctx, O, 22, 9, 9, 8); R(ctx, '#d8783a', 23, 10, 7, 6); R(ctx, '#f4b07a', 23, 10, 7, 1); // vagoneta de mineral
    R(ctx, O, 23, 17, 2, 2); R(ctx, O, 28, 17, 2, 2);
    R(ctx, O, 2, 14, 18, 7); R(ctx, '#6b4426', 3, 15, 16, 5); R(ctx, '#9a6b3c', 3, 15, 16, 1);
  },
  latoneria(ctx) {
    sombra(ctx, 2, 36, 30);
    muro(ctx, 3, 19, 26, 18, '#8a6a48', '#6a4a32');
    tejado(ctx, 1, 11, 30, 9, '#a8801c', '#d8b040', '#6a5010');
    for (const x of [5, 22]) { R(ctx, O, x, 2, 5, 11); R(ctx, '#c8901c', x + 1, 3, 3, 10); R(ctx, '#f2c230', x + 1, 3, 1, 10); } // chimeneas de latón
    R(ctx, O, 11, 24, 10, 10); R(ctx, '#2a1410', 12, 25, 8, 8); R(ctx, '#ff9a3a', 12, 29, 8, 4); R(ctx, '#fff0a0', 14, 31, 4, 1); // crisol
    R(ctx, O, 23, 28, 7, 5); R(ctx, '#d8b040', 24, 29, 5, 3); R(ctx, '#fff0a0', 24, 29, 5, 1); // lingotes de latón
  },
  aceria(ctx) { // v0.59: acería con convertidor que escupe chispas y chimenea alta
    sombra(ctx, 2, 36, 30);
    muro(ctx, 3, 18, 26, 19, '#5a5e6a', '#3e424c');
    for (let y = 20; y < 35; y += 4) R(ctx, '#4a4e58', 4, y, 24, 1);
    tejado(ctx, 1, 10, 30, 9, '#3e4650', '#5a6470', '#2a3038');
    R(ctx, O, 22, 0, 6, 12); R(ctx, '#6a727e', 23, 1, 4, 11); R(ctx, '#2a2e36', 23, 1, 4, 1); R(ctx, '#8a92a0', 23, 5, 4, 1); // chimenea
    R(ctx, O, 7, 22, 12, 12); R(ctx, '#3a3e48', 8, 23, 10, 10); R(ctx, '#ff9a3a', 9, 24, 8, 4); R(ctx, '#fff0a0', 11, 25, 4, 2); // convertidor al rojo
    R(ctx, '#ffd060', 6, 20, 1, 1); R(ctx, '#ffd060', 19, 21, 1, 1); R(ctx, '#ff9a3a', 9, 19, 1, 1); R(ctx, '#ff9a3a', 16, 18, 1, 1); // chispas
    R(ctx, O, 21, 28, 8, 6); R(ctx, '#8a9aac', 22, 29, 6, 4); R(ctx, '#c8d4e0', 22, 29, 6, 1); R(ctx, '#5a6676', 22, 32, 6, 1); // vigas de acero
  },
  taller(ctx) {
    sombra(ctx, 2, 36, 30);
    muro(ctx, 3, 18, 28, 19, '#7e7264', '#5e554a');
    tejado(ctx, 1, 9, 32, 10, '#5a5048', '#7a6e62', '#3a322b');
    engranaje(ctx, 9, 13, 4, '#d8b040'); engranaje(ctx, 23, 14, 3, '#c8901c');
    R(ctx, O, 8, 23, 18, 14); R(ctx, '#3a2e24', 9, 24, 16, 13); R(ctx, '#5a4a3a', 9, 24, 16, 1); // portón
    R(ctx, O, 12, 28, 10, 6); R(ctx, '#7d5230', 13, 29, 8, 3); R(ctx, '#8a92a0', 20, 27, 2, 3); // catapulta dentro
    R(ctx, O, 13, 33, 3, 3); R(ctx, O, 18, 33, 3, 3);
  },
  taberna(ctx) {
    sombra(ctx, 3, 36, 28);
    muro(ctx, 4, 20, 26, 16, '#c9a06a', '#9a7444');
    tejado(ctx, 2, 8, 30, 13, '#7a3a22', '#a8502e', '#5a2a18');
    puerta(ctx, 14, 28, 5, 8);
    ventana(ctx, 7, 25); ventana(ctx, 24, 25);
    // cartel colgado con una jarra
    R(ctx, O, 26, 12, 6, 7); R(ctx, '#e8c880', 27, 13, 4, 5); R(ctx, '#c8901c', 28, 14, 2, 3); R(ctx, '#ffffff', 28, 14, 2, 1);
  },
  // v0.44: ayuntamiento, campo de tiro, arsenal y ballesta pesada (mapa mental)
  ayuntamiento(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 2, 18, 30, 18, '#d8c8a0', '#a8946a');
    tejado(ctx, 0, 11, 32, 8, '#7a3a22', '#a8502e', '#5a2a18');
    R(ctx, O, 12, 2, 10, 11); R(ctx, '#d8c8a0', 13, 3, 8, 9); R(ctx, O, 11, 0, 12, 3); R(ctx, '#a8502e', 12, 1, 10, 1); // torre del reloj
    R(ctx, O, 14, 5, 6, 6); R(ctx, '#ffffff', 15, 6, 4, 4); R(ctx, O, 17, 6, 1, 3); R(ctx, O, 17, 8, 2, 1); // reloj
    for (const x of [5, 10, 22, 27]) { R(ctx, O, x - 1, 20, 3, 16); R(ctx, '#f4ecd8', x, 21, 1, 15); } // columnas
    puerta(ctx, 15, 28, 4, 8);
    R(ctx, O, 2, 35, 30, 2); R(ctx, '#b3a796', 3, 35, 28, 1); // escalinata
  },
  plaza_armas(ctx) { ERA_DIB.plaza_armas![0](ctx); },
  campo_tiro(ctx) {
    sombra(ctx, 1, 36, 32);
    R(ctx, O, 1, 26, 32, 11); R(ctx, '#8aa04a', 2, 27, 30, 9); R(ctx, '#a8b860', 2, 27, 30, 2); // césped
    for (const [x, y] of [[7, 14], [24, 12]] as const) { // dianas de paja en caballetes
      R(ctx, O, x - 1, y + 7, 2, 12); R(ctx, O, x + 5, y + 7, 2, 12); R(ctx, '#7d5230', x, y + 8, 1, 10);
      R(ctx, O, x - 2, y - 1, 10, 10); R(ctx, '#e8d48a', x - 1, y, 8, 8); R(ctx, '#d8432e', x + 1, y + 2, 4, 4); R(ctx, '#ffffff', x + 2, y + 3, 2, 2);
    }
    R(ctx, O, 13, 22, 9, 3); R(ctx, '#7d5230', 14, 23, 7, 1); // valla de tiro
    R(ctx, O, 28, 16, 1, 6); R(ctx, '#d9c8a0', 26, 17, 5, 1); // flecha clavada
  },
  arsenal(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 2, 16, 30, 20, '#8e8a84', '#6a6660');
    for (let x = 2; x < 32; x += 6) { R(ctx, O, x, 12, 4, 5); R(ctx, '#8e8a84', x + 1, 13, 2, 4); } // almenas
    R(ctx, O, 11, 22, 12, 14); R(ctx, '#3a2e24', 12, 23, 10, 13); R(ctx, '#5a4a3a', 12, 23, 10, 1); // portón
    R(ctx, O, 4, 21, 6, 8); R(ctx, '#c8452e', 5, 22, 4, 6); R(ctx, '#f2c230', 6, 24, 2, 2); // escudo
    R(ctx, O, 25, 20, 2, 12); R(ctx, '#aab2bd', 25, 21, 1, 10); R(ctx, O, 23, 23, 6, 2); R(ctx, '#c8901c', 24, 23, 4, 1); // espada
  },
  ballesta(ctx) {
    sombra(ctx, 3, 36, 28);
    R(ctx, O, 6, 26, 22, 10); R(ctx, '#8a6a48', 7, 27, 20, 8); R(ctx, '#a8865e', 7, 27, 20, 2); // plataforma de troncos
    R(ctx, O, 15, 18, 4, 9); R(ctx, '#7d5230', 16, 19, 2, 8); // soporte
    R(ctx, O, 4, 15, 26, 4); R(ctx, '#9a6b3c', 5, 16, 24, 2); // arco
    R(ctx, O, 3, 13, 3, 4); R(ctx, O, 28, 13, 3, 4);
    R(ctx, '#e8dcc0', 6, 19, 22, 1); // cuerda
    R(ctx, O, 15, 8, 4, 12); R(ctx, '#7d5230', 16, 9, 2, 10); R(ctx, O, 14, 5, 6, 4); R(ctx, '#aab2bd', 15, 6, 4, 2); // virote
  },
  // v0.46: foso, gremio de mercaderes, gabinete de inventores y laboratorio alquímico
  foso(ctx) {
    sombra(ctx, 1, 36, 32);
    R(ctx, O, 1, 22, 32, 15); R(ctx, '#6a5038', 2, 23, 30, 13); // tierra removida
    R(ctx, O, 3, 26, 28, 8); R(ctx, '#2f5f9a', 4, 27, 26, 6); R(ctx, '#5d8fc8', 5, 28, 8, 1); R(ctx, '#5d8fc8', 18, 30, 9, 1); // agua
    for (const x of [3, 9, 15, 21, 27]) { R(ctx, O, x, 18, 3, 6); R(ctx, '#c8b890', x + 1, 19, 1, 4); } // estacas en el borde
  },
  gremio(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 3, 18, 28, 18, '#c8a468', '#9a7a4a');
    tejado(ctx, 1, 9, 32, 10, '#2f6fb0', '#4a8ad0', '#1f4a80');
    puerta(ctx, 14, 28, 5, 8); ventana(ctx, 6, 24); ventana(ctx, 25, 24);
    R(ctx, O, 12, 11, 10, 7); R(ctx, '#f2c230', 13, 12, 8, 5); R(ctx, '#c8901c', 16, 13, 2, 3); // escudo con moneda
    for (const x of [4, 26]) { R(ctx, O, x, 30, 5, 6); R(ctx, '#8a5a2a', x + 1, 31, 3, 4); R(ctx, '#e8d48a', x + 1, 31, 3, 1); } // fardos
  },
  gabinete(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 3, 16, 28, 20, '#8e7a68', '#6a5a4a');
    tejado(ctx, 1, 8, 32, 9, '#5a5048', '#7a6e62', '#3a322b');
    engranaje(ctx, 9, 22, 4, '#d8b040'); engranaje(ctx, 17, 25, 3, '#c8901c'); // engranajes en la fachada
    puerta(ctx, 23, 28, 5, 8);
    R(ctx, O, 24, 0, 4, 10); R(ctx, '#aab2bd', 25, 1, 2, 8); R(ctx, O, 22, 0, 8, 2); R(ctx, '#d8b040', 23, 0, 6, 1); // pararrayos
    R(ctx, '#7fe0ff', 21, 3, 2, 1); R(ctx, '#7fe0ff', 29, 4, 2, 1);
  },
  laboratorio(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 3, 18, 28, 18, '#8a9a78', '#6a7a58');
    tejado(ctx, 1, 10, 32, 9, '#4a6a3a', '#6a9a4a', '#2a4a22');
    puerta(ctx, 6, 28, 5, 8);
    R(ctx, O, 16, 22, 12, 12); R(ctx, '#3a2e24', 17, 23, 10, 10); // ventanal
    for (const [x, c] of [[18, '#6ab84a'], [22, '#c47aff'], [25, '#d8432e']] as const) { R(ctx, O, x - 1, 26, 3, 6); R(ctx, c, x, 27, 1, 4); } // redomas
    R(ctx, O, 23, 2, 5, 9); R(ctx, '#aab2bd', 24, 3, 3, 7); R(ctx, '#6ab84a', 22, 0, 4, 3); R(ctx, '#9fdc7a', 26, -1, 3, 3); // chimenea con humo verde
  },
  // v0.48: bestias y salón del trono
  domador(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 4, 18, 18, 18, '#a8824e', '#7a5a34');
    tejado(ctx, 2, 10, 22, 9, '#8a5a2a', '#b07a3a', '#5a3a1a');
    puerta(ctx, 10, 28, 5, 8);
    R(ctx, O, 24, 22, 2, 14); R(ctx, '#7d5230', 24, 23, 1, 13); // poste
    R(ctx, '#e8dcc0', 25, 23, 5, 1); R(ctx, '#e8dcc0', 29, 24, 1, 6); R(ctx, '#e8dcc0', 27, 29, 3, 1); // lazo
    R(ctx, O, 6, 12, 4, 3); R(ctx, '#d8c8a0', 7, 13, 2, 1); R(ctx, O, 16, 12, 4, 3); R(ctx, '#d8c8a0', 17, 13, 2, 1); // cráneos colgados
  },
  establo(ctx) {
    sombra(ctx, 1, 36, 32);
    muro(ctx, 2, 18, 30, 18, '#9a6b3c', '#6b4426');
    tejado(ctx, 0, 10, 34, 9, '#c8a050', '#e0c070', '#8a6a30'); // paja
    for (const x of [5, 15, 25]) { R(ctx, O, x - 1, 23, 7, 13); R(ctx, '#3a2a1a', x, 24, 5, 12); R(ctx, '#7d5230', x, 29, 5, 1); } // cuadras
    R(ctx, O, 6, 24, 4, 3); R(ctx, '#6ab84a', 7, 25, 3, 2); R(ctx, '#f2c230', 9, 25, 1, 1); // cabeza de raptor asomando
    R(ctx, O, 26, 25, 4, 3); R(ctx, '#d8a050', 27, 26, 3, 2);
  },
  corral(ctx) {
    sombra(ctx, 0, 36, 34);
    R(ctx, O, 0, 24, 34, 12); R(ctx, '#8a7a4a', 1, 25, 32, 10); // tierra pisada
    for (let x = 0; x < 34; x += 4) { R(ctx, O, x, 16, 3, 20); R(ctx, '#7d5230', x + 1, 17, 1, 18); R(ctx, '#a8824e', x + 1, 16, 1, 2); } // empalizada
    R(ctx, O, 8, 20, 18, 10); R(ctx, '#7a9a5a', 9, 21, 16, 8); R(ctx, O, 23, 17, 6, 6); R(ctx, '#7a9a5a', 24, 18, 4, 4); R(ctx, '#e8e0cc', 27, 16, 1, 3); R(ctx, '#e8e0cc', 25, 15, 1, 3); // triceratops
    R(ctx, O, 10, 29, 3, 4); R(ctx, O, 20, 29, 3, 4);
  },
  nido_dragones(ctx) {
    sombra(ctx, 1, 36, 32);
    R(ctx, O, 3, 14, 28, 22); R(ctx, '#6a6058', 4, 15, 26, 21); R(ctx, '#8a8078', 6, 16, 10, 8); R(ctx, '#4a423c', 18, 26, 10, 9); // peñasco
    R(ctx, O, 7, 9, 20, 7); R(ctx, '#8a5a2a', 8, 10, 18, 5); R(ctx, '#c8901c', 9, 10, 16, 1); // nido de ramas
    for (const [x, c] of [[11, '#d8432e'], [16, '#7fc4ff'], [21, '#f2c230']] as const) { R(ctx, O, x - 1, 6, 5, 6); R(ctx, c, x, 7, 3, 4); R(ctx, '#ffffff', x, 7, 1, 1); } // huevos
    R(ctx, '#ff8a3a', 4, 30, 3, 3); R(ctx, '#f2c230', 5, 31, 1, 1); // brasas
  },
  trono(ctx) {
    sombra(ctx, 0, 36, 34);
    muro(ctx, 2, 16, 30, 20, '#b8aa96', '#8a7c68');
    tejado(ctx, 0, 7, 34, 10, '#c8322e', '#e05a4a', '#7a1a16');
    R(ctx, O, 12, 22, 10, 14); R(ctx, '#7a1a16', 13, 23, 8, 13); R(ctx, '#c8322e', 15, 24, 4, 12); // puerta grande con alfombra
    for (const x of [4, 26]) { R(ctx, O, x, 18, 4, 18); R(ctx, '#e8dfc8', x + 1, 19, 2, 17); } // columnas
    R(ctx, O, 13, 1, 8, 7); R(ctx, '#f2c230', 14, 3, 6, 4); R(ctx, '#f2c230', 14, 1, 1, 2); R(ctx, '#f2c230', 16, 1, 2, 2); R(ctx, '#f2c230', 19, 1, 1, 2); R(ctx, '#d8432e', 16, 4, 2, 2); // corona
  },
  // v0.50: puesto avanzado
  puesto(ctx) {
    sombra(ctx, 6, 36, 22);
    for (const x of [9, 22]) { R(ctx, O, x, 14, 3, 22); R(ctx, '#8a8078', x + 1, 15, 1, 21); } // patas de piedra
    R(ctx, O, 8, 24, 17, 3); R(ctx, '#6a6058', 9, 25, 15, 1); // travesaño
    R(ctx, O, 6, 8, 21, 8); R(ctx, '#b8aa96', 7, 9, 19, 6); for (let x = 7; x < 26; x += 4) R(ctx, O, x, 8, 2, 2); // garita almenada
    R(ctx, O, 15, 0, 2, 9); R(ctx, '#7d5230', 15, 1, 1, 8); R(ctx, O, 17, 1, 7, 5); R(ctx, '#d8432e', 17, 2, 6, 3); // bandera
    R(ctx, O, 12, 11, 4, 3); R(ctx, '#f2d46a', 13, 12, 2, 1); // tronera con luz
  },
  trampa(ctx) {
    // foso de tierra con pinchos de madera afilados asomando
    sombra(ctx, 4, 36, 26);
    R(ctx, O, 3, 20, 28, 16); R(ctx, '#5a4430', 4, 21, 26, 14); R(ctx, '#3e2e1e', 4, 31, 26, 4);
    for (const [x, y] of [[7, 24], [13, 22], [19, 25], [25, 23], [10, 29], [16, 28], [22, 30], [27, 28]] as const) {
      R(ctx, O, x - 1, y - 6, 4, 9); R(ctx, '#d9c8a0', x, y - 5, 2, 7); R(ctx, '#ffffff', x, y - 5, 1, 2);
    }
  },
  tesla(ctx) {
    sombra(ctx, 8, 36, 18);
    R(ctx, O, 11, 14, 12, 23); R(ctx, '#6a6e78', 12, 15, 10, 21); R(ctx, '#8a92a0', 12, 15, 2, 21);
    for (let y = 18; y < 34; y += 4) R(ctx, '#c8901c', 11, y, 12, 1); // bobinas de latón
    R(ctx, O, 9, 9, 16, 6); R(ctx, '#a8801c', 10, 10, 14, 4);
    R(ctx, O, 13, 2, 8, 8); R(ctx, '#7fe0ff', 14, 3, 6, 6); R(ctx, '#ffffff', 15, 4, 2, 2); // esfera
    R(ctx, '#7fe0ff', 8, 4, 3, 1); R(ctx, '#7fe0ff', 23, 6, 3, 1); R(ctx, '#7fe0ff', 7, 5, 1, 2); R(ctx, '#7fe0ff', 26, 7, 1, 2); // chispas
  },
  puerto(ctx) {
    sombra(ctx, 1, 36, 32);
    // muelle de tablas sobre pilotes y caseta con grúa
    R(ctx, O, 0, 28, 34, 6); R(ctx, '#9a6b3c', 1, 29, 32, 4); for (let x = 3; x < 33; x += 4) R(ctx, '#6b4426', x, 29, 1, 4);
    for (const x of [2, 12, 22, 31]) { R(ctx, O, x, 33, 2, 4); R(ctx, '#5a3a22', x, 33, 1, 4); }
    muro(ctx, 3, 16, 14, 13, '#c8b896', '#9a8a6a');
    tejado(ctx, 1, 9, 18, 8, '#3f6fa8', '#5d8fc8', '#2a4a74');
    puerta(ctx, 8, 22, 4, 6);
    R(ctx, O, 23, 6, 2, 23); R(ctx, '#7d5230', 24, 7, 1, 22); R(ctx, O, 23, 6, 10, 2); R(ctx, '#7d5230', 24, 6, 9, 1); R(ctx, '#d6dce4', 31, 8, 1, 8); // grúa
    R(ctx, O, 29, 16, 5, 4); R(ctx, '#c8901c', 30, 17, 3, 2); // carga colgando
    for (const [x, y] of [[19, 25], [26, 25]]) { R(ctx, O, x - 1, y - 1, 5, 4); R(ctx, '#8a5a30', x, y, 3, 2); } // barriles
  },
  fundicion(ctx) {
    sombra(ctx, 2, 36, 30);
    muro(ctx, 3, 20, 20, 17, '#6e6258', '#4e443c');
    // alto horno de ladrillo con boca al rojo
    R(ctx, O, 20, 6, 11, 31); R(ctx, '#8e4a36', 21, 7, 9, 29); for (let y = 9; y < 35; y += 3) R(ctx, '#6e3626', 21, y, 9, 1);
    R(ctx, O, 22, 2, 7, 5); R(ctx, '#5a5048', 23, 3, 5, 4);
    R(ctx, O, 22, 26, 7, 7); R(ctx, '#2a1410', 23, 27, 5, 5); R(ctx, '#ff7a2a', 23, 29, 5, 3); R(ctx, '#ffd27a', 24, 30, 3, 1);
    // lingotes de hierro apilados y tejadillo
    tejado(ctx, 1, 13, 22, 8, '#5a5048', '#7a6e62', '#3a322b');
    for (const [x, y] of [[5, 31], [10, 31], [7, 28]]) { R(ctx, O, x - 1, y - 1, 6, 4); R(ctx, '#8a92a0', x, y, 4, 2); R(ctx, '#c4c9d0', x, y, 4, 1); }
    puerta(ctx, 14, 30, 4, 7);
  },
  academia(ctx) {
    sombra(ctx, 3, 36, 28);
    muro(ctx, 4, 18, 26, 19, '#b8a888', '#8e7e62');
    tejado(ctx, 2, 9, 30, 10, '#7a2a2a', '#a84a3a', '#4a1a1a');
    // estandarte con espadas cruzadas
    R(ctx, O, 13, 19, 8, 10); R(ctx, '#2f6fb0', 14, 20, 6, 8); R(ctx, '#d6dce4', 15, 21, 1, 6); R(ctx, '#d6dce4', 18, 21, 1, 6); R(ctx, '#f2c230', 14, 24, 6, 1);
    for (const x of [7, 25]) { R(ctx, O, x - 1, 21, 5, 6); R(ctx, '#f6ead2', x, 22, 3, 4); }
    // patio de armas: maniquí de prácticas
    R(ctx, O, 6, 30, 3, 7); R(ctx, '#c8a870', 7, 31, 1, 6); R(ctx, '#c8a870', 5, 32, 5, 1);
    puerta(ctx, 23, 30, 4, 7);
  },
  muralla(ctx) {
    sombra(ctx, 1, 36, 32);
    // puerta fortificada (la muralla en sí se dibuja alrededor del territorio)
    R(ctx, O, 0, 14, 34, 23); R(ctx, '#8c8984', 1, 15, 32, 21); for (let y = 18; y < 36; y += 4) R(ctx, '#6d6a66', 1, y, 32, 1);
    for (let x = 1; x < 33; x += 5) { R(ctx, O, x - 1, 9, 5, 6); R(ctx, '#9a968f', x, 10, 3, 5); }
    R(ctx, O, 10, 21, 14, 16); R(ctx, '#2b2118', 11, 22, 12, 15); for (let x = 12; x < 23; x += 3) R(ctx, '#5a4a3a', x, 22, 1, 15); R(ctx, '#5a4a3a', 11, 28, 12, 1);
    R(ctx, O, 15, 2, 2, 9); R(ctx, '#b8322e', 17, 2, 7, 5);
  },
  biblioteca(ctx) {
    sombra(ctx, 3, 36, 28);
    muro(ctx, 4, 18, 26, 19, '#d8cdb4', '#b3a68a');
    // frontón con columnas
    R(ctx, O, 2, 12, 30, 7); R(ctx, '#e8dfc8', 3, 13, 28, 5); R(ctx, '#c4b896', 3, 17, 28, 1);
    for (let i = 0; i < 6; i++) R(ctx, '#c4b896', 16 - i * 2, 13 - Math.min(i, 3), 2 + i * 4 > 28 ? 28 : 2 + i * 4, 1);
    for (const x of [6, 12, 20, 26]) { R(ctx, O, x - 1, 19, 4, 18); R(ctx, '#f4efe0', x, 19, 2, 17); R(ctx, '#cdbf9f', x + 1, 19, 1, 17); }
    puerta(ctx, 15, 29, 4, 7);
    // libro abierto sobre la puerta
    R(ctx, O, 12, 21, 10, 6); R(ctx, '#f6ead2', 13, 22, 4, 4); R(ctx, '#e8d8b0', 17, 22, 4, 4); R(ctx, '#b8322e', 16, 22, 2, 4);
    R(ctx, '#7d6a4a', 14, 23, 2, 1); R(ctx, '#7d6a4a', 18, 24, 2, 1);
  },
  herreria(ctx) {
    sombra(ctx, 3, 36, 28);
    muro(ctx, 4, 20, 24, 17, '#7e7264', '#5e554a');
    tejado(ctx, 2, 11, 28, 10, '#4a4040', '#6a5e58', '#2f2828');
    R(ctx, O, 22, 2, 6, 11); R(ctx, '#8a7f72', 23, 3, 4, 10); // chimenea
    R(ctx, O, 7, 25, 12, 11); R(ctx, '#2a1410', 8, 26, 10, 10); R(ctx, '#ff7a2a', 9, 30, 8, 5); R(ctx, '#ffd27a', 11, 32, 4, 2); // fragua
    // yunque
    R(ctx, O, 20, 30, 9, 4); R(ctx, '#5a6270', 21, 30, 7, 2); R(ctx, '#8a92a0', 21, 30, 7, 1); R(ctx, O, 23, 33, 3, 4); R(ctx, '#5a6270', 24, 33, 1, 3);
    R(ctx, '#c4c9d0', 26, 26, 1, 4); R(ctx, '#7d5230', 26, 25, 3, 1); // martillo
  },
  forja(ctx) {
    sombra(ctx, 2, 36, 30);
    muro(ctx, 3, 19, 26, 18, '#9a6a48', '#6e4a32');
    for (let y = 22; y < 35; y += 4) R(ctx, '#7d5238', 4, y, 24, 1);
    // calderas de latón
    for (const x of [5, 17]) { R(ctx, O, x, 13, 11, 14); R(ctx, '#c8901c', x + 1, 14, 9, 12); R(ctx, '#f2c230', x + 2, 14, 2, 12); R(ctx, '#8a6420', x + 1, 18, 9, 1); R(ctx, '#8a6420', x + 1, 22, 9, 1); }
    R(ctx, O, 12, 1, 5, 13); R(ctx, '#5a5048', 13, 2, 3, 12); R(ctx, '#c4c9d0', 13, 2, 1, 12);
    engranaje(ctx, 10, 31, 4, '#e0b04a'); engranaje(ctx, 21, 31, 3, '#b8622e');
    R(ctx, O, 26, 25, 5, 5); R(ctx, '#f6ead2', 27, 26, 3, 3); R(ctx, '#b8322e', 28, 27, 1, 2);
  },
  canon(ctx) {
    sombra(ctx, 4, 36, 26);
    // bastión de piedra
    R(ctx, O, 4, 22, 25, 15); R(ctx, '#9a8f80', 5, 23, 23, 13); R(ctx, '#bfb4a3', 5, 23, 23, 2);
    for (let x = 5; x < 28; x += 5) R(ctx, O, x, 20, 3, 3);
    for (let y = 27; y < 36; y += 4) R(ctx, '#7a6f62', 5, y, 23, 1);
    // cañón de latón apuntando arriba a la derecha
    ctx.save(); ctx.translate(16, 20); ctx.rotate(-0.55);
    R(ctx, O, -3, -4, 18, 8); R(ctx, '#c8901c', -2, -3, 16, 6); R(ctx, '#f2c230', -2, -3, 16, 2); R(ctx, O, 13, -4, 3, 8); R(ctx, '#1a1410', 14, -2, 2, 4);
    ctx.restore();
    engranaje(ctx, 12, 23, 4, '#6b4426');
    // balas
    for (const [x, y] of [[22, 30], [25, 30], [23.5, 28]]) { R(ctx, O, x - 1, y - 1, 4, 4); R(ctx, '#3a3a42', x, y, 2, 2); }
  },
  fabrica(ctx) {
    sombra(ctx, 2, 36, 30);
    muro(ctx, 2, 16, 28, 21, '#8e4a36', '#6a3426');
    // tejado de dientes de sierra
    for (let i = 0; i < 4; i++) { R(ctx, O, 2 + i * 7, 10, 8, 7); R(ctx, '#5a5a62', 3 + i * 7, 12, 6, 4); R(ctx, '#a8c8d8', 3 + i * 7, 11, 2, 5); }
    for (const x of [5, 13]) { R(ctx, O, x, 0, 5, 12); R(ctx, '#6a3426', x + 1, 1, 3, 11); R(ctx, '#e0e0e0', x + 1, 1, 3, 1); }
    for (let x = 4; x < 28; x += 6) ventana(ctx, x + 1, 21);
    puerta(ctx, 13, 29, 6, 7);
    engranaje(ctx, 25, 31, 4, '#c8901c');
  },
  banco(ctx) {
    sombra(ctx, 3, 36, 28);
    muro(ctx, 4, 17, 26, 20, '#ece4d0', '#c8bea4');
    // cúpula verde de cobre
    ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(17, 17, 10, 9, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#4f9a84'; ctx.beginPath(); ctx.ellipse(17, 17, 9, 8, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#7fcab2'; ctx.beginPath(); ctx.ellipse(14, 16, 3, 6, 0, Math.PI, 0); ctx.fill();
    R(ctx, O, 16, 4, 2, 6); R(ctx, '#f2c230', 15, 3, 4, 2);
    for (const x of [7, 12, 21, 26]) { R(ctx, O, x - 1, 19, 3, 18); R(ctx, '#fffaf0', x, 19, 1, 17); }
    puerta(ctx, 15, 28, 4, 8);
    // moneda gigante
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(17, 23, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(17, 23, 3, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#c8901c', 16, 21, 2, 4);
  },
  hangar(ctx) {
    sombra(ctx, 1, 36, 31);
    // arco del hangar
    ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(16, 37, 16, 22, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8a8f98'; ctx.beginPath(); ctx.ellipse(16, 37, 15, 21, 0, Math.PI, 0); ctx.fill();
    for (let x = 4; x < 30; x += 4) R(ctx, '#6a707a', x, 18, 1, 19);
    ctx.fillStyle = '#20202a'; ctx.beginPath(); ctx.ellipse(16, 37, 9, 13, 0, Math.PI, 0); ctx.fill();
    // dirigible asomando
    R(ctx, O, 8, 25, 16, 7); R(ctx, '#d8c08a', 9, 26, 14, 5); R(ctx, '#f0dca8', 9, 26, 14, 1); R(ctx, '#b8322e', 14, 26, 2, 5);
    R(ctx, O, 13, 31, 6, 3); R(ctx, '#6b4426', 14, 31, 4, 2);
    R(ctx, '#f2c230', 15, 15, 2, 2);
  },
  reloj(ctx) {
    sombra(ctx, 4, 37, 26);
    // torre alta de latón
    R(ctx, O, 9, 10, 15, 28); R(ctx, '#c8901c', 10, 11, 13, 26); R(ctx, '#f2c230', 10, 11, 3, 26); R(ctx, '#8a6420', 20, 11, 3, 26);
    for (let y = 16; y < 36; y += 5) R(ctx, '#8a6420', 10, y, 13, 1);
    // tejado puntiagudo
    for (let i = 0; i < 9; i++) R(ctx, i < 3 ? '#e09a4c' : '#b8622e', 16 - Math.ceil(i * 0.9), 1 + i, Math.ceil(i * 1.8) + 1, 1);
    // esfera del reloj
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(16.5, 17, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(16.5, 17, 5, 0, Math.PI * 2); ctx.fill();
    R(ctx, O, 16, 13, 1, 4); R(ctx, O, 16, 17, 3, 1);
    engranaje(ctx, 6, 31, 4, '#e0b04a'); engranaje(ctx, 27, 29, 3, '#e0b04a');
    puerta(ctx, 14, 30, 5, 7);
  },
};


/** v1.0.0-rc.8: la casa cambia con la era (0 = Tribal ... 4 = Éter). */
const CASAS_ERA: ((ctx: Ctx) => void)[] = [
  // Era Tribal: choza de troncos con tejado de paja y un cráneo de reptil sobre la puerta
  (ctx) => {
    sombra(ctx, 5, 36, 24);
    R(ctx, O, 6, 24, 22, 12); R(ctx, '#8a5a30', 7, 25, 20, 10); R(ctx, '#6b4426', 7, 32, 20, 3);
    for (let x = 9; x < 27; x += 4) R(ctx, '#a8743e', x, 25, 1, 10);
    for (let i = 0; i < 16; i++) { const w = Math.round(4 + i * 1.6); R(ctx, O, 17 - w / 2 - 1, 7 + i, w + 2, 1); }
    for (let i = 0; i < 16; i++) { const w = Math.round(4 + i * 1.6); R(ctx, i % 3 === 0 ? '#c8a838' : '#e0c04a', 17 - w / 2, 8 + i, w, 1); }
    R(ctx, O, 3, 23, 28, 1);
    R(ctx, O, 16, 2, 2, 6); R(ctx, '#7d5230', 16, 3, 1, 5);
    puerta(ctx, 14, 29, 5, 7);
    R(ctx, O, 13, 25, 7, 4); R(ctx, '#efe2c4', 14, 26, 5, 2); R(ctx, O, 15, 26, 1, 1); R(ctx, O, 17, 26, 1, 1);
  },
  // Era del Hierro: la casa de siempre (cal y teja)
  (ctx) => DIBUJO.casa(ctx),
  // Era del Vapor: ladrillo, chimenea de humo y tubería de latón
  (ctx) => {
    sombra(ctx, 3, 36, 28);
    muro(ctx, 4, 20, 26, 16, '#b0583c', '#8a3e28');
    for (let y = 22; y < 34; y += 3) R(ctx, '#8a3e28', 5, y, 24, 1);
    tejado(ctx, 2, 9, 30, 12, '#4a525c', '#6a727e', '#343a42');
    R(ctx, O, 22, 1, 6, 11); R(ctx, '#8e4a36', 23, 2, 4, 10); R(ctx, '#6e3626', 23, 5, 4, 1);
    puerta(ctx, 14, 29, 5, 7);
    ventana(ctx, 7, 26); ventana(ctx, 24, 26);
    R(ctx, O, 29, 22, 3, 14); R(ctx, '#d8b040', 30, 23, 1, 13);
  },
  // Era Industrial: bloque de dos pisos con balcones y chimenea alta
  (ctx) => {
    sombra(ctx, 2, 36, 30);
    muro(ctx, 3, 14, 28, 22, '#9a4a36', '#7a3626');
    for (let y = 16; y < 34; y += 3) R(ctx, '#7a3626', 4, y, 26, 1);
    tejado(ctx, 2, 6, 30, 9, '#3e4650', '#5a6470', '#2a3038');
    R(ctx, O, 5, 0, 5, 9); R(ctx, '#8e4a36', 6, 1, 3, 8);
    for (const x of [6, 14, 23]) { ventana(ctx, x, 18); ventana(ctx, x, 26); }
    R(ctx, O, 5, 23, 7, 2); R(ctx, '#2a2e36', 6, 23, 5, 1); R(ctx, O, 21, 23, 7, 2); R(ctx, '#2a2e36', 22, 23, 5, 1);
    puerta(ctx, 14, 30, 5, 6);
  },
  // Era del Éter (v0.58): casa de ladrillo fino con cúpula de cobre, remaches, engranajes y farol de éter
  (ctx) => {
    sombra(ctx, 3, 36, 28);
    muro(ctx, 4, 18, 26, 18, '#a8583a', '#7e3e28');
    for (let y = 20; y < 34; y += 3) R(ctx, '#8a4630', 5, y, 24, 1);
    R(ctx, O, 4, 21, 26, 2); R(ctx, '#d8b040', 5, 21, 24, 1); // friso de latón
    R(ctx, O, 7, 8, 20, 11); R(ctx, '#b0642c', 8, 9, 18, 9); R(ctx, '#e0904a', 9, 9, 16, 2); R(ctx, '#7a3e1a', 8, 16, 18, 2); // cúpula de cobre
    for (let x = 9; x < 26; x += 4) R(ctx, '#f0c070', x, 12, 1, 1); // remaches
    R(ctx, O, 12, 4, 10, 6); R(ctx, '#b0642c', 13, 5, 8, 4); R(ctx, '#e0904a', 14, 5, 6, 1);
    engranaje(ctx, 17, 3, 2, '#d8b040');
    crist(ctx, 8, 25); crist(ctx, 22, 25); // faroles de éter
    puerta(ctx, 14, 29, 5, 7);
  },
];

/** v1.0.0-rc.9: granja, cuartel y torre también cambian con la era (cada dibujo = una mejora real, ver juego/mejorasEra.ts). */
type Dib = (ctx: Ctx) => void;
const surcos = (ctx: Ctx, x: number, y: number, w: number, h: number, base: string, fila: string, brote: string) => {
  R(ctx, O, x - 1, y - 1, w + 2, h + 2); R(ctx, base, x, y, w, h);
  for (let yy = y + 1; yy < y + h; yy += 3) { R(ctx, fila, x, yy, w, 1); for (let xx = x + 1; xx < x + w; xx += 4) R(ctx, brote, xx, yy - 1, 2, 1); }
};

// ----- piezas reutilizables para las etapas de era (rc.10) -----
const chim = (ctx: Ctx, x: number, y: number, h: number, c = '#8e4a36', humo = true) => { R(ctx, O, x - 1, y, 5, h); R(ctx, c, x, y + 1, 3, h - 1); R(ctx, 'rgba(0,0,0,0.18)', x + 2, y + 1, 1, h - 1); if (humo) { R(ctx, '#eef2f4', x - 1, y - 3, 5, 3); R(ctx, '#d9e0e6', x, y - 4, 3, 2); } };
/** v0.58: farol de éter: jaula de latón remachada con el líquido azul dentro (antes, un cristal flotante). */
const crist = (ctx: Ctx, x: number, y: number) => {
  R(ctx, O, x - 1, y - 2, 6, 10); R(ctx, '#b8862a', x, y - 1, 4, 8); R(ctx, '#5fc8f0', x + 1, y + 1, 2, 4); R(ctx, '#a8ecff', x + 1, y + 1, 1, 2);
  R(ctx, '#f0d070', x, y - 1, 4, 1); R(ctx, '#7a5418', x, y + 6, 4, 1); R(ctx, O, x + 1, y - 3, 2, 1);
};
const caldera = (ctx: Ctx, x: number, y: number) => { R(ctx, O, x, y, 9, 9); R(ctx, '#8a92a0', x + 1, y + 1, 7, 7); R(ctx, '#d6dce4', x + 1, y + 1, 2, 7); R(ctx, '#d8b040', x + 1, y + 4, 7, 1); };
/** v0.58: lo que gana todo edificio en la Era del Éter: tubería de cobre con válvula, engranaje grande de latón y
 *  manómetro (el vapor animado sale de la boca de la tubería: ver BOCA_VAPOR y main.ts). */
export const BOCA_VAPOR: [number, number] = [29, 6];
function mejoraEter(ctx: Ctx) {
  R(ctx, O, 27, 6, 4, 26); R(ctx, '#b0642c', 28, 7, 2, 25); R(ctx, '#e0904a', 28, 7, 1, 25); // tubería de cobre
  for (const y of [14, 26]) R(ctx, '#d8b040', 27, y, 4, 1); // abrazaderas de latón
  R(ctx, O, 26, 4, 6, 3); R(ctx, '#8a5a28', 27, 5, 4, 1); // boca
  engranaje(ctx, 5, 12, 3, '#d8b040'); R(ctx, O, 4, 11, 2, 2); R(ctx, '#f0d878', 4, 11, 1, 1); // engranaje grande
  engranaje(ctx, 9, 9, 2, '#c8783a');
  R(ctx, O, 22, 22, 5, 5); R(ctx, '#efe6cc', 23, 23, 3, 3); R(ctx, '#c8372a', 24, 23, 1, 2); // manómetro
}
const sobre = (t: keyof typeof DIBUJO, f: Dib): Dib => (ctx) => { DIBUJO[t](ctx); f(ctx); };
const rotulo = (ctx: Ctx, x: number, y: number, w: number, c: string, c2: string) => { R(ctx, O, x - 1, y - 1, w + 2, 7); R(ctx, c, x, y, w, 5); R(ctx, c2, x + 1, y + 1, w - 2, 1); };
/** v1.4: cochera de transporte, una por era (el vehículo cambia: porteadores → carreta de bueyes → carro de vapor → camión → carruaje de vapor con caldera de éter). */
const cobertizo = (ctx: Ctx, tejado1: string, tejado2: string) => {
  sombra(ctx, 1, 37, 31);
  muro(ctx, 2, 14, 30, 23, '#a8805a', '#80603e');
  tejado(ctx, 0, 5, 34, 10, tejado1, tejado2, '#5a3a22');
  R(ctx, O, 5, 17, 24, 19); R(ctx, '#3a2a22', 6, 18, 22, 17); // portón abierto
};
const COCHERA_DIB: Dib[] = [
  (ctx) => { cobertizo(ctx, '#9a7a4a', '#c8a468'); R(ctx, O, 9, 28, 8, 6); R(ctx, '#c8955a', 10, 29, 6, 4); R(ctx, O, 19, 28, 8, 6); R(ctx, '#c8955a', 20, 29, 6, 4); R(ctx, '#e8d0a8', 12, 22, 2, 4); R(ctx, '#e8d0a8', 22, 22, 2, 4); }, // sacos y porteadores
  (ctx) => { cobertizo(ctx, '#b8622e', '#e09a4c'); R(ctx, O, 8, 28, 14, 6); R(ctx, '#9a6b3c', 9, 29, 12, 4); R(ctx, O, 9, 33, 5, 5); R(ctx, '#5a3a22', 10, 34, 3, 3); R(ctx, O, 18, 33, 5, 5); R(ctx, '#5a3a22', 19, 34, 3, 3); R(ctx, O, 23, 26, 8, 6); R(ctx, '#6a4a32', 24, 27, 6, 4); R(ctx, '#e8dcc0', 29, 25, 2, 2); }, // carreta con buey
  (ctx) => { cobertizo(ctx, '#6a727e', '#8e96a4'); R(ctx, O, 8, 24, 16, 10); R(ctx, '#4a5a7a', 9, 25, 14, 8); R(ctx, O, 22, 18, 4, 8); R(ctx, '#aab2bd', 23, 19, 2, 6); R(ctx, '#e8e8e8', 22, 15, 4, 3); R(ctx, O, 9, 33, 6, 5); R(ctx, '#2a2a30', 10, 34, 4, 3); R(ctx, O, 18, 33, 6, 5); R(ctx, '#2a2a30', 19, 34, 4, 3); }, // carro de vapor
  (ctx) => { cobertizo(ctx, '#4a4a52', '#7a7a86'); R(ctx, O, 7, 26, 20, 8); R(ctx, '#d8b040', 8, 27, 18, 6); R(ctx, '#7fb0e0', 9, 28, 5, 3); R(ctx, O, 9, 33, 5, 5); R(ctx, '#2a2a30', 10, 34, 3, 3); R(ctx, O, 20, 33, 5, 5); R(ctx, '#2a2a30', 21, 34, 3, 3); R(ctx, '#f2f2d0', 25, 29, 2, 2); }, // camión
  (ctx) => { cobertizo(ctx, '#5a4636', '#8a7458'); R(ctx, O, 7, 24, 20, 10); R(ctx, '#b0642c', 8, 25, 18, 8); R(ctx, '#e0904a', 8, 25, 18, 1); R(ctx, O, 21, 16, 5, 9); R(ctx, '#d8b040', 22, 17, 3, 8); crist(ctx, 10, 27); R(ctx, O, 8, 33, 6, 5); R(ctx, '#2a2a30', 9, 34, 4, 3); R(ctx, '#d8b040', 10, 35, 2, 1); R(ctx, O, 19, 33, 6, 5); R(ctx, '#2a2a30', 20, 34, 4, 3); R(ctx, '#d8b040', 21, 35, 2, 1); }, // carruaje de vapor con caldera de éter
];
/** v1.4: teatro, uno por era (anfiteatro → teatro de ópera → cine de vapor → cine → gran ópera de éter). */
const escenario = (ctx: Ctx, fachada: string, borde: string, cartel: string) => {
  sombra(ctx, 1, 37, 31);
  muro(ctx, 2, 16, 30, 21, fachada, borde);
  R(ctx, O, 0, 8, 34, 9); R(ctx, borde, 1, 9, 32, 7); R(ctx, cartel, 2, 10, 30, 2);
  puerta(ctx, 13, 26, 8, 11);
  R(ctx, O, 5, 19, 5, 6); R(ctx, cartel, 6, 20, 3, 4); R(ctx, O, 24, 19, 5, 6); R(ctx, cartel, 25, 20, 3, 4);
};
const TEATRO_DIB: Dib[] = [
  (ctx) => { sombra(ctx, 1, 37, 31); R(ctx, O, 1, 14, 32, 22); R(ctx, '#b8a888', 2, 15, 30, 20); for (const y of [18, 22, 26]) R(ctx, '#a89878', 3, y, 28, 2); R(ctx, O, 8, 28, 18, 8); R(ctx, '#7d5230', 9, 29, 16, 6); R(ctx, '#e8d0a8', 11, 24, 2, 4); R(ctx, '#e2614f', 20, 24, 2, 4); },
  (ctx) => escenario(ctx, '#d8c8a8', '#9a2e2e', '#f2c230'),
  (ctx) => { escenario(ctx, '#8e96a4', '#4a5a7a', '#ffe08a'); R(ctx, O, 26, 0, 4, 9); R(ctx, '#aab2bd', 27, 1, 2, 8); R(ctx, 'rgba(240,240,240,0.7)', 26, 0, 4, 2); },
  (ctx) => { escenario(ctx, '#3a3a44', '#d8432e', '#ffffff'); R(ctx, '#ffe08a', 4, 3, 26, 3); },
  (ctx) => { escenario(ctx, '#2a3a5a', '#7fe0ff', '#ffffff'); R(ctx, '#7fe0ff', 8, 2, 18, 2); R(ctx, '#c47aff', 12, 0, 10, 2); },
];
/** v1.4: fuente, parque y despensa por era. */
const fuenteEra = (ctx: Ctx, piedra: string, agua: string, extra: (c: Ctx) => void) => {
  sombra(ctx, 4, 36, 26);
  R(ctx, O, 4, 24, 26, 12); R(ctx, piedra, 5, 25, 24, 10); R(ctx, agua, 7, 27, 20, 6); R(ctx, '#e8f4ff', 9, 28, 8, 2);
  R(ctx, O, 14, 12, 6, 14); R(ctx, piedra, 15, 13, 4, 12); extra(ctx);
};
const FUENTE_DIB: Dib[] = [
  (ctx) => { sombra(ctx, 6, 36, 22); R(ctx, O, 8, 20, 18, 16); R(ctx, '#8c8984', 9, 21, 16, 14); R(ctx, '#3a5a8a', 11, 24, 12, 8); R(ctx, O, 6, 10, 3, 14); R(ctx, '#7d5230', 7, 11, 1, 12); R(ctx, O, 25, 10, 3, 14); R(ctx, '#7d5230', 26, 11, 1, 12); R(ctx, O, 6, 8, 22, 3); R(ctx, '#7d5230', 7, 9, 20, 1); R(ctx, '#c8955a', 16, 12, 1, 9); },
  (ctx) => fuenteEra(ctx, '#e8e4dc', '#5d8fc8', (c) => { R(c, O, 10, 8, 14, 6); R(c, '#e8e4dc', 11, 9, 12, 4); R(c, '#9ad0f0', 15, 3, 4, 6); R(c, '#ffffff', 16, 2, 2, 3); }),
  (ctx) => fuenteEra(ctx, '#8e96a4', '#4a7aa8', (c) => { R(c, O, 10, 8, 14, 6); R(c, '#aab2bd', 11, 9, 12, 4); R(c, O, 21, 2, 5, 10); R(c, '#d8b040', 22, 3, 3, 8); R(c, 'rgba(240,240,240,0.7)', 14, 2, 5, 4); }),
  (ctx) => fuenteEra(ctx, '#6a727e', '#3a8ad8', (c) => { R(c, O, 12, 4, 10, 10); R(c, '#9aa4b0', 13, 5, 8, 8); R(c, '#7fb0e0', 15, 6, 4, 2); R(c, '#2a2a30', 15, 10, 4, 1); }),
  (ctx) => fuenteEra(ctx, '#2a3a5a', '#7fe0ff', (c) => { R(c, O, 10, 8, 14, 6); R(c, '#4a5a7a', 11, 9, 12, 4); R(c, '#c47aff', 15, 1, 4, 8); R(c, '#ffffff', 16, 2, 2, 3); R(c, '#7fe0ff', 8, 4, 2, 2); R(c, '#7fe0ff', 24, 5, 2, 2); }),
];
const parqueEra = (ctx: Ctx, cesped: string, extra: (c: Ctx) => void) => {
  sombra(ctx, 1, 36, 32);
  R(ctx, O, 1, 22, 32, 15); R(ctx, cesped, 2, 23, 30, 13); R(ctx, '#c9b89a', 14, 23, 5, 13);
  for (const [x, y] of [[4, 8], [24, 10]]) { R(ctx, O, x + 4, y + 12, 3, 8); R(ctx, '#7d5230', x + 5, y + 13, 1, 7); R(ctx, O, x, y, 11, 14); R(ctx, '#2f7a2a', x + 1, y + 1, 9, 12); R(ctx, '#4aa83a', x + 2, y + 2, 4, 4); }
  extra(ctx);
};
const PARQUE_DIB: Dib[] = [
  (ctx) => parqueEra(ctx, '#4a9a3a', () => {}),
  (ctx) => parqueEra(ctx, '#5ab04a', (c) => { R(c, O, 8, 28, 6, 3); R(c, '#7d5230', 9, 29, 4, 1); R(c, '#e2614f', 20, 30, 2, 2); R(c, '#f2c230', 24, 28, 2, 2); R(c, '#e86ad8', 4, 31, 2, 2); }),
  (ctx) => parqueEra(ctx, '#4a9a3a', (c) => { R(c, O, 15, 14, 3, 14); R(c, '#2a2a30', 16, 15, 1, 12); R(c, '#ffe08a', 14, 12, 5, 3); R(c, O, 8, 28, 6, 3); R(c, '#7d5230', 9, 29, 4, 1); }),
  (ctx) => parqueEra(ctx, '#3f8a3a', (c) => { R(c, O, 6, 28, 8, 3); R(c, '#9aa4b0', 7, 29, 6, 1); R(c, O, 20, 26, 8, 8); R(c, '#7fb0e0', 21, 27, 6, 6); R(c, '#2a2a30', 15, 15, 3, 12); R(c, '#fff0b0', 14, 13, 5, 3); }),
  (ctx) => parqueEra(ctx, '#2f6a5a', (c) => { R(c, '#7fe0ff', 6, 28, 4, 4); R(c, '#c47aff', 22, 28, 4, 4); R(c, '#ffffff', 8, 27, 1, 1); R(c, '#7fe0ff', 15, 6, 3, 3); R(c, '#c47aff', 14, 12, 5, 8); }),
];
const despensaEra = (ctx: Ctx, muroC: string, muroB: string, toldo: string, extra: (c: Ctx) => void) => {
  sombra(ctx, 2, 36, 30);
  muro(ctx, 4, 18, 26, 18, muroC, muroB);
  tejado(ctx, 2, 10, 30, 9, toldo, '#e0654a', '#5a2a1e');
  R(ctx, O, 6, 22, 22, 7); R(ctx, '#e8dcc0', 7, 23, 20, 5); extra(ctx);
};
const DESPENSA_DIB: Dib[] = [
  (ctx) => { sombra(ctx, 4, 36, 26); R(ctx, O, 5, 24, 24, 12); R(ctx, '#9a7a4a', 6, 25, 22, 10); R(ctx, '#d94a3a', 9, 26, 3, 3); R(ctx, '#f2c230', 14, 26, 3, 3); R(ctx, '#6ab84a', 19, 26, 3, 3); R(ctx, O, 3, 12, 28, 4); R(ctx, '#e8dcc0', 4, 13, 26, 2); R(ctx, O, 3, 12, 2, 24); R(ctx, O, 29, 12, 2, 24); },
  (ctx) => despensaEra(ctx, '#c9a46a', '#8e6a3a', '#c8452e', (c) => { R(c, '#d94a3a', 9, 24, 3, 3); R(c, '#f2c230', 14, 24, 3, 3); R(c, '#6ab84a', 19, 24, 3, 3); R(c, '#c8901c', 23, 24, 2, 3); }),
  (ctx) => despensaEra(ctx, '#8e96a4', '#5a6270', '#6a727e', (c) => { R(c, '#d94a3a', 9, 24, 3, 3); R(c, '#aab2bd', 14, 24, 4, 3); R(c, O, 24, 4, 4, 8); R(c, '#aab2bd', 25, 5, 2, 6); }),
  (ctx) => despensaEra(ctx, '#d8dce4', '#9aa4b0', '#d8432e', (c) => { R(c, '#7fb0e0', 8, 23, 18, 4); R(c, '#ffffff', 9, 24, 3, 2); R(c, '#d94a3a', 15, 24, 3, 2); R(c, '#2a2a30', 6, 29, 22, 1); }),
  (ctx) => despensaEra(ctx, '#2a3a5a', '#4a5a7a', '#4a5a7a', (c) => { R(c, '#7fe0ff', 8, 23, 18, 4); R(c, '#c47aff', 10, 24, 3, 2); R(c, '#ffffff', 16, 24, 3, 2); R(c, '#7fe0ff', 15, 4, 4, 6); }),
];
/** v1.4: plaza, templo, taberna y baños cambian con la era (dibujo base + detalles de cada época). */
const farola = (ctx: Ctx, x: number, c: string) => { R(ctx, O, x, 6, 3, 22); R(ctx, '#2a2a30', x + 1, 7, 1, 20); R(ctx, c, x - 1, 3, 5, 4); };
const ERA4_DIB = {
  plaza: [
    (ctx: Ctx) => DIBUJO.plaza(ctx),
    sobre('plaza', (ctx) => { for (const x of [2, 29]) { R(ctx, O, x, 4, 2, 16); R(ctx, '#7d5230', x, 5, 1, 14); R(ctx, '#c8452e', x + 1, 5, 5, 6); R(ctx, '#f2c230', x + 2, 7, 3, 1); } }),
    sobre('plaza', (ctx) => { farola(ctx, 4, '#ffe08a'); farola(ctx, 27, '#ffe08a'); }),
    sobre('plaza', (ctx) => { farola(ctx, 4, '#ffffff'); R(ctx, O, 23, 12, 9, 8); R(ctx, '#d8432e', 24, 13, 7, 6); R(ctx, '#ffffff', 25, 15, 5, 1); }),
    sobre('plaza', (ctx) => { R(ctx, '#7fe0ff', 14, 0, 6, 8); R(ctx, '#ffffff', 16, 1, 2, 3); R(ctx, '#c47aff', 4, 6, 3, 3); R(ctx, '#c47aff', 27, 8, 3, 3); }),
  ] as Dib[],
  templo: [
    (ctx: Ctx) => DIBUJO.templo(ctx),
    (ctx: Ctx) => DIBUJO.templo(ctx),
    sobre('templo', (ctx) => { R(ctx, O, 27, 0, 4, 12); R(ctx, '#aab2bd', 28, 1, 2, 10); R(ctx, 'rgba(240,240,240,0.7)', 27, 0, 4, 2); }),
    sobre('templo', (ctx) => { R(ctx, O, 2, 0, 3, 12); R(ctx, '#8e96a4', 3, 1, 1, 10); R(ctx, O, 29, 0, 3, 12); R(ctx, '#8e96a4', 30, 1, 1, 10); R(ctx, '#7fb0e0', 15, 12, 4, 4); }),
    sobre('templo', (ctx) => { R(ctx, '#7fe0ff', 15, 0, 4, 6); R(ctx, '#c47aff', 7, 5, 2, 8); R(ctx, '#c47aff', 25, 5, 2, 8); R(ctx, '#ffffff', 16, 1, 2, 2); }),
  ] as Dib[],
  taberna: [
    (ctx: Ctx) => DIBUJO.taberna(ctx),
    sobre('taberna', (ctx) => { rotulo(ctx, 22, 12, 9, '#c8901c', '#f2c230'); }),
    sobre('taberna', (ctx) => { R(ctx, O, 25, 0, 4, 11); R(ctx, '#aab2bd', 26, 1, 2, 9); R(ctx, 'rgba(240,240,240,0.7)', 25, 0, 4, 2); }),
    sobre('taberna', (ctx) => { rotulo(ctx, 22, 12, 9, '#d8432e', '#ffffff'); R(ctx, '#ffe08a', 23, 14, 7, 1); }),
    sobre('taberna', (ctx) => { rotulo(ctx, 22, 12, 9, '#4a5a7a', '#7fe0ff'); R(ctx, '#c47aff', 23, 14, 7, 1); }),
  ] as Dib[],
  banos: [
    (ctx: Ctx) => DIBUJO.banos(ctx),
    (ctx: Ctx) => DIBUJO.banos(ctx),
    (ctx: Ctx) => DIBUJO.banos(ctx),
    sobre('banos', (ctx) => { R(ctx, O, 3, 2, 8, 8); R(ctx, '#d8dce4', 4, 3, 6, 6); R(ctx, '#7fb0e0', 5, 4, 4, 2); }),
    sobre('banos', (ctx) => { R(ctx, '#7fe0ff', 7, 28, 6, 2); R(ctx, '#c47aff', 20, 29, 6, 2); R(ctx, '#ffffff', 15, 1, 3, 3); }),
  ] as Dib[],
};
/** v1.4: servicios de emergencia, uno por era. */
const servicio = (ctx: Ctx, muroC: string, muroB: string, techo: string, techo2: string, extra: (c: Ctx) => void, alto = 0) => {
  sombra(ctx, 1, 37, 31);
  muro(ctx, 2, 14 - alto, 30, 23 + alto, muroC, muroB);
  tejado(ctx, 0, 6 - alto, 34, 9, techo, techo2, '#3a2a22');
  extra(ctx);
};
const BOMBEROS_DIB: Dib[] = [
  (ctx) => servicio(ctx, '#a8805a', '#80603e', '#9a7a4a', '#c8a468', (c) => { R(c, O, 7, 20, 20, 17); R(c, '#3a2a22', 8, 21, 18, 16); R(c, O, 20, 26, 5, 9); R(c, '#7a8aaa', 21, 27, 3, 7); R(c, '#c8322e', 10, 29, 6, 5); }),
  (ctx) => servicio(ctx, '#b8502e', '#7a3626', '#8a4620', '#c8622e', (c) => { R(c, O, 7, 20, 20, 17); R(c, '#3a2a22', 8, 21, 18, 16); R(c, O, 9, 28, 12, 6); R(c, '#c8322e', 10, 29, 10, 4); R(c, '#e8e0c8', 12, 27, 6, 1); R(c, O, 22, 2, 5, 12); R(c, '#b8a888', 23, 3, 3, 10); }),
  (ctx) => servicio(ctx, '#b84a3a', '#7a3626', '#6a727e', '#8e96a4', (c) => { R(c, O, 7, 20, 20, 17); R(c, '#3a2a22', 8, 21, 18, 16); R(c, O, 9, 27, 14, 7); R(c, '#d8322e', 10, 28, 12, 5); R(c, '#aab2bd', 21, 24, 3, 5); R(c, 'rgba(240,240,240,0.7)', 20, 20, 5, 3); }),
  (ctx) => servicio(ctx, '#d8dce4', '#9aa4b0', '#d8322e', '#e86a5a', (c) => { R(c, O, 6, 20, 22, 17); R(c, '#3a3a44', 7, 21, 20, 16); R(c, O, 8, 27, 16, 7); R(c, '#e82e2e', 9, 28, 14, 5); R(c, '#ffe08a', 12, 25, 8, 2); R(c, '#2a2a30', 10, 33, 3, 3); R(c, '#2a2a30', 19, 33, 3, 3); }, 2),
  (ctx) => servicio(ctx, '#2a3a5a', '#4a5a7a', '#7a8aaa', '#aab2d8', (c) => { R(c, O, 6, 20, 22, 17); R(c, '#1a2a4a', 7, 21, 20, 16); R(c, O, 12, 24, 10, 5); R(c, '#7fe0ff', 13, 25, 8, 3); R(c, '#e82e2e', 6, 12, 3, 3); R(c, '#e82e2e', 25, 12, 3, 3); }, 2),
];
const COMISARIA_DIB: Dib[] = [
  (ctx) => servicio(ctx, '#a8805a', '#80603e', '#5a6a8a', '#7a8aaa', (c) => { puerta(c, 13, 24, 8, 12); R(c, O, 4, 18, 6, 6); R(c, '#7a8aaa', 5, 19, 4, 4); R(c, O, 24, 18, 6, 6); R(c, '#7a8aaa', 25, 19, 4, 4); }),
  (ctx) => servicio(ctx, '#c8c0b0', '#8e8472', '#3a5a9a', '#5a7aba', (c) => { puerta(c, 13, 24, 8, 12); R(c, O, 14, 16, 6, 7); R(c, '#f2c230', 15, 17, 4, 5); R(c, '#3a5a9a', 16, 19, 2, 2); }),
  (ctx) => servicio(ctx, '#8e96a4', '#5a6270', '#3a5a9a', '#5a7aba', (c) => { puerta(c, 13, 24, 8, 12); R(c, O, 14, 16, 6, 7); R(c, '#f2c230', 15, 17, 4, 5); R(c, O, 26, 2, 4, 12); R(c, '#aab2bd', 27, 3, 2, 10); R(c, '#3a8ad8', 26, 0, 4, 3); }),
  (ctx) => servicio(ctx, '#d8dce4', '#9aa4b0', '#2a4a9a', '#4a6aba', (c) => { puerta(c, 13, 24, 8, 12); R(c, '#2a4a9a', 4, 17, 26, 2); R(c, '#ffffff', 10, 17, 14, 2); R(c, '#3a8ad8', 8, 8, 4, 2); R(c, '#d8322e', 22, 8, 4, 2); }, 2),
  (ctx) => servicio(ctx, '#2a3a5a', '#4a5a7a', '#4a5a9a', '#7a8aca', (c) => { puerta(c, 13, 24, 8, 12); R(c, '#7fe0ff', 5, 17, 24, 1); R(c, '#c47aff', 14, 4, 6, 3); R(c, '#7fe0ff', 15, 1, 4, 3); }, 2),
];
/** sanidad: SIEMPRE cruz blanca sobre fondo rojo (la cruz roja sobre blanco es un emblema protegido por ley) */
const cruz = (c: Ctx, x: number, y: number, k = 1) => { R(c, '#c8281e', x - 1, y - 1, 3 * k + 2, 3 * k + 2); R(c, '#ffffff', x, y + k, 3 * k, k); R(c, '#ffffff', x + k, y, k, 3 * k); };
const HOSPITAL_DIB: Dib[] = [
  (ctx) => servicio(ctx, '#c8b898', '#8e7a58', '#8a6a3a', '#b8944a', (c) => { puerta(c, 13, 24, 8, 12); cruz(c, 15, 16); R(c, O, 4, 22, 5, 8); R(c, '#6a9a4a', 5, 23, 3, 6); }),
  (ctx) => servicio(ctx, '#e8dcc0', '#b8a888', '#9a6a3a', '#c8944a', (c) => { puerta(c, 13, 24, 8, 12); cruz(c, 15, 15, 2 / 2); R(c, '#e8f4ff', 5, 20, 4, 4); R(c, '#e8f4ff', 25, 20, 4, 4); cruz(c, 5, 6); }),
  (ctx) => servicio(ctx, '#d8d4cc', '#9a968e', '#6a727e', '#8e96a4', (c) => { puerta(c, 13, 24, 8, 12); cruz(c, 15, 15); R(c, O, 25, 0, 5, 12); R(c, '#aab2bd', 26, 1, 3, 10); R(c, 'rgba(240,240,240,0.7)', 25, 0, 5, 2); }),
  (ctx) => servicio(ctx, '#f0f4f8', '#aab4c0', '#d8dce4', '#ffffff', (c) => { puerta(c, 13, 24, 8, 12); cruz(c, 15, 15, 2); R(c, '#7fb0e0', 5, 19, 4, 3); R(c, '#7fb0e0', 25, 19, 4, 3); R(c, '#7fb0e0', 5, 25, 4, 3); R(c, '#7fb0e0', 25, 25, 4, 3); }, 3),
  (ctx) => servicio(ctx, '#e8f0ff', '#8aa0c8', '#7fe0ff', '#c8f4ff', (c) => { puerta(c, 13, 24, 8, 12); cruz(c, 15, 15, 2); R(c, '#c47aff', 6, 20, 3, 6); R(c, '#c47aff', 25, 20, 3, 6); R(c, '#7fe0ff', 15, 0, 4, 5); }, 3),
];
// v0.99.79: CENTRALES DE EMERGENCIAS: el servicio de su era, más grande: una torre, más vehículos y su enseña.
// Cada era se ve distinta (la base cambia) y sus añadidos también (campana → sirena → baliza de éter…).
const torreServ = (c: Ctx, x: number, muroC: string, techo: string, ventC = '#f2d46a') => {
  R(c, O, x, 4, 9, 26); R(c, muroC, x + 1, 5, 7, 24); R(c, 'rgba(0,0,0,0.16)', x + 6, 5, 2, 24);
  R(c, O, x - 1, 4, 11, 3); R(c, techo, x, 4, 9, 2);
  for (const y of [9, 15, 21]) { R(c, O, x + 2, y, 5, 4); R(c, ventC, x + 3, y + 1, 3, 2); }
};
const CENTRAL_BOMBEROS_DIB: Dib[] = BOMBEROS_DIB.map((base, i) => (ctx: Ctx) => {
  base(ctx);
  const muroC = ['#a8805a', '#b8502e', '#b84a3a', '#d8dce4', '#2a3a5a'][i], techo = ['#9a7a4a', '#8a4620', '#6a727e', '#d8322e', '#7a8aaa'][i];
  torreServ(ctx, 23, muroC, techo);
  // la alarma en lo alto: campana, campana de bronce, silbato de vapor, sirena, baliza de éter
  if (i <= 1) { R(ctx, O, 25, 1, 5, 4); R(ctx, i ? '#c8901c' : '#8a6a3a', 26, 2, 3, 3); }
  else if (i === 2) { R(ctx, O, 26, 1, 3, 4); R(ctx, '#aab2bd', 27, 2, 1, 3); R(ctx, '#eef2f4', 25, 0, 5, 1); }
  else if (i === 3) { R(ctx, O, 25, 1, 5, 4); R(ctx, '#e82e2e', 26, 2, 3, 2); R(ctx, '#ffe080', 27, 2, 1, 1); }
  else { R(ctx, O, 25, 0, 5, 5); R(ctx, '#7fe0ff', 26, 1, 3, 3); }
  // segunda cochera con su vehículo (carro con cubas → bomba de mano → bomba de vapor → camión → globo cisterna)
  R(ctx, O, 1, 26, 10, 11); R(ctx, '#3a2a22', 2, 27, 8, 10);
  const veh = ['#8a6a3a', '#c8322e', '#d8322e', '#e82e2e', '#7fe0ff'][i];
  R(ctx, O, 2, 31, 8, 5); R(ctx, veh, 3, 32, 6, 3); R(ctx, i >= 2 ? '#aab2bd' : '#6a4a2a', 3, 31, 6, 1); R(ctx, O, 3, 35, 2, 2); R(ctx, O, 7, 35, 2, 2);
  // escudo de los bomberos
  R(ctx, O, 12, 9, 9, 5); R(ctx, '#c8322e', 13, 10, 7, 3); R(ctx, '#ffe080', 15, 10, 3, 1); R(ctx, '#ffe080', 16, 11, 1, 2);
});
const CENTRAL_POLICIA_DIB: Dib[] = COMISARIA_DIB.map((base, i) => (ctx: Ctx) => {
  base(ctx);
  const muroC = ['#a8805a', '#c8c0b0', '#8e96a4', '#d8dce4', '#2a3a5a'][i], techo = ['#5a6a8a', '#3a5a9a', '#3a5a9a', '#2a4a9a', '#4a5a9a'][i];
  torreServ(ctx, 1, muroC, techo, i >= 3 ? '#cfe4ff' : '#f2d46a');
  // farol de vigilancia en la torre: antorcha, farol, farol de vapor, foco azul, foco de éter
  const luz = ['#ff8a2a', '#f2d46a', '#f2d46a', '#3a8ad8', '#7fe0ff'][i];
  R(ctx, O, 3, 0, 5, 5); R(ctx, luz, 4, 1, 3, 3);
  // estrella de la jefatura y dos agentes de guardia en la puerta
  R(ctx, O, 21, 9, 7, 7); R(ctx, '#f2c230', 22, 11, 5, 3); R(ctx, '#f2c230', 23, 10, 3, 5); R(ctx, '#c8901c', 24, 12, 1, 1);
  const uni = ['#6a5a3a', '#3a5a9a', '#3a4a6a', '#2a4a9a', '#3a3a6a'][i];
  for (const x of [11, 22]) { R(ctx, O, x - 1, 28, 4, 8); R(ctx, uni, x, 30, 2, 5); R(ctx, '#e8c8a0', x, 28, 2, 2); R(ctx, uni, x - 0.5, 27, 3, 1); }
});
const CENTRAL_HOSPITAL_DIB: Dib[] = HOSPITAL_DIB.map((base, i) => (ctx: Ctx) => {
  base(ctx);
  const muroC = ['#c8b898', '#e8dcc0', '#d8d4cc', '#f0f4f8', '#e8f0ff'][i], techo = ['#8a6a3a', '#9a6a3a', '#6a727e', '#d8dce4', '#7fe0ff'][i];
  torreServ(ctx, 23, muroC, techo, '#e8f4ff');
  R(ctx, O, 24, 0, 7, 6); R(ctx, '#ffffff', 25, 1, 5, 4); cruz(ctx, 26, 1); // cruz grande en lo alto
  // ambulancia: camilla con mula → carreta → coche de vapor → ambulancia → cápsula de éter
  const veh = ['#8a6a3a', '#e8dcc0', '#c8c0b0', '#ffffff', '#c8f4ff'][i];
  R(ctx, O, 1, 30, 10, 6); R(ctx, veh, 2, 31, 8, 4); cruz(ctx, 4, 31); R(ctx, O, 2, 35, 2, 2); R(ctx, O, 8, 35, 2, 2);
  if (i >= 3) { R(ctx, '#e82e2e', 4, 29, 2, 1); R(ctx, '#3a8ad8', 6, 29, 2, 1); }
  if (i === 2) { R(ctx, O, 8, 27, 2, 4); R(ctx, '#eef2f4', 7, 25, 4, 2); }
});

/** v1.4: mina de extracción, una por era. */
const boca = (ctx: Ctx, marco: string) => {
  sombra(ctx, 1, 37, 31);
  R(ctx, O, 1, 12, 32, 25); R(ctx, '#8f8579', 2, 13, 30, 23); R(ctx, '#b9afa0', 3, 14, 12, 5); R(ctx, '#6e655a', 20, 22, 11, 12); // ladera de roca
  R(ctx, O, 9, 19, 16, 18); R(ctx, '#1a1410', 10, 20, 14, 17); // boca
  R(ctx, O, 8, 17, 18, 4); R(ctx, marco, 9, 18, 16, 2); R(ctx, O, 8, 19, 3, 18); R(ctx, marco, 9, 20, 1, 16); R(ctx, O, 23, 19, 3, 18); R(ctx, marco, 24, 20, 1, 16); // entibado
};
const MINAYAC_DIB: Dib[] = [
  (ctx) => { boca(ctx, '#7d5230'); R(ctx, O, 14, 4, 2, 14); R(ctx, '#7d5230', 14, 5, 1, 12); R(ctx, O, 19, 4, 2, 14); R(ctx, '#7d5230', 19, 5, 1, 12); R(ctx, O, 13, 3, 9, 3); R(ctx, '#c8955a', 14, 4, 7, 1); R(ctx, '#c8b890', 17, 6, 1, 10); R(ctx, O, 15, 15, 5, 4); R(ctx, '#8a6a3a', 16, 16, 3, 2); }, // cuerda y cubo
  (ctx) => { boca(ctx, '#9a6b3c'); R(ctx, O, 3, 30, 28, 3); R(ctx, '#7a7a82', 4, 31, 26, 1); R(ctx, O, 12, 25, 10, 6); R(ctx, '#8a6a3a', 13, 26, 8, 4); R(ctx, '#d8b040', 14, 26, 6, 1); R(ctx, O, 13, 31, 3, 3); R(ctx, '#2a2a30', 14, 32, 1, 1); R(ctx, O, 19, 31, 3, 3); R(ctx, '#2a2a30', 20, 32, 1, 1); }, // vagoneta
  (ctx) => { boca(ctx, '#8e96a4'); R(ctx, O, 22, 0, 6, 14); R(ctx, '#6a727e', 23, 1, 4, 12); R(ctx, 'rgba(240,240,240,0.7)', 22, 0, 6, 3); R(ctx, O, 2, 8, 12, 9); R(ctx, '#aab2bd', 3, 9, 10, 7); R(ctx, '#d8b040', 4, 11, 8, 1); R(ctx, O, 3, 30, 28, 3); R(ctx, '#7a7a82', 4, 31, 26, 1); }, // caldera y chimenea
  (ctx) => { boca(ctx, '#aab2bd'); R(ctx, O, 2, 26, 8, 8); R(ctx, '#c8452e', 3, 27, 6, 6); R(ctx, '#f2c230', 4, 29, 4, 1); R(ctx, O, 3, 30, 28, 3); R(ctx, '#7a7a82', 4, 31, 26, 1); R(ctx, O, 13, 22, 10, 8); R(ctx, '#4a5a7a', 14, 23, 8, 6); R(ctx, '#e8e8e8', 15, 24, 3, 2); R(ctx, O, 10, 6, 14, 5); R(ctx, '#d8b040', 11, 7, 12, 3); }, // dinamita y cinta
  (ctx) => { boca(ctx, '#7fe0ff'); R(ctx, '#7fe0ff', 12, 24, 2, 8); R(ctx, '#c47aff', 20, 26, 2, 6); R(ctx, '#ffffff', 12, 24, 1, 2); R(ctx, O, 12, 2, 10, 10); R(ctx, '#4a5a7a', 13, 3, 8, 8); R(ctx, '#7fe0ff', 15, 5, 4, 4); R(ctx, '#ffffff', 16, 6, 1, 1); R(ctx, O, 3, 30, 28, 3); R(ctx, '#7a7a82', 4, 31, 26, 1); }, // taladro de éter
];
const COLONIA_DIB: Dib[] = [
  (ctx) => { sombra(ctx, 3, 31, 28); R(ctx, O, 6, 12, 22, 19); R(ctx, '#d8c8a0', 7, 13, 20, 17); R(ctx, O, 14, 4, 6, 10); R(ctx, '#b84a3a', 15, 5, 4, 8); R(ctx, O, 12, 20, 10, 11); R(ctx, '#3a2a1a', 13, 21, 8, 10); R(ctx, O, 16, 1, 1, 6); R(ctx, '#e8d048', 17, 1, 4, 3); },
  (ctx) => { sombra(ctx, 2, 31, 30); for (let i = 0; i < 7; i++) { R(ctx, O, 2 + i * 4, 22, 4, 10); R(ctx, '#8a6a3a', 3 + i * 4, 23, 2, 8); } muro(ctx, 8, 12, 18, 14, '#a8824e', '#7a5a34'); tejado(ctx, 6, 5, 22, 8, '#c8a050', '#e0c070', O); puerta(ctx, 15, 18, 4, 8); R(ctx, '#e8d048', 26, 2, 5, 3); R(ctx, O, 26, 2, 1, 12); },
  (ctx) => { sombra(ctx, 2, 31, 30); muro(ctx, 5, 12, 24, 19, '#b08a5a', '#7e5e3a'); tejado(ctx, 3, 4, 28, 9, '#8a4a3a', '#b46a50', O); puerta(ctx, 15, 24, 4, 7); R(ctx, '#f2e08a', 8, 17, 4, 4); R(ctx, '#f2e08a', 22, 17, 4, 4); R(ctx, O, 28, 0, 1, 9); R(ctx, '#3a7ac8', 29, 0, 5, 4); },
  (ctx) => { sombra(ctx, 2, 31, 30); muro(ctx, 4, 10, 26, 21, '#b05a3a', '#7e3a24'); tejado(ctx, 2, 4, 30, 7, '#4a4e5a', '#6a6e7a', O); R(ctx, O, 23, 0, 5, 9); R(ctx, '#5a5e6a', 24, 0, 3, 8); R(ctx, 'rgba(240,240,240,0.6)', 23, -1, 5, 3); puerta(ctx, 15, 24, 4, 7); R(ctx, '#f2c230', 7, 16, 4, 4); R(ctx, '#f2c230', 23, 16, 4, 4); },
  (ctx) => { sombra(ctx, 2, 31, 30); R(ctx, O, 7, 14, 20, 17); R(ctx, '#8e96a4', 8, 15, 18, 15); R(ctx, O, 12, 4, 10, 12); R(ctx, '#aab2bd', 13, 5, 8, 10); R(ctx, O, 16, -1, 2, 6); R(ctx, '#7fe0ff', 16, -1, 2, 3); R(ctx, '#7fe0ff', 10, 20, 3, 6); R(ctx, '#7fe0ff', 21, 20, 3, 6); R(ctx, '#c47aff', 14, 9, 6, 2); puerta(ctx, 15, 25, 4, 6); },
];
/** v0.99.11: farola y estatua, distintas en cada era (alumbran y alegran más). Base: un trozo de empedrado pisable. */
const losa = (ctx: Ctx, c: string, cL: string) => { sombra(ctx, 6, 36, 22); R(ctx, O, 6, 30, 22, 7); R(ctx, c, 7, 31, 20, 5); for (const x of [9, 14, 19, 24]) R(ctx, cL, x, 32, 3, 1); };
const FAROLA_DIB: Dib[] = [
  (ctx) => { // antorcha de brea
    losa(ctx, '#8a7a62', '#a8977a');
    for (const [x, y] of [[10, 31], [20, 32]] as const) { R(ctx, O, x, y, 5, 4); R(ctx, '#9a9088', x + 1, y + 1, 3, 2); }
    R(ctx, O, 15, 12, 4, 22); R(ctx, '#7d5230', 16, 13, 2, 21); R(ctx, '#5a3a22', 16, 20, 2, 1); R(ctx, '#5a3a22', 16, 27, 2, 1);
    R(ctx, O, 14, 9, 6, 5); R(ctx, '#3a2a1a', 15, 10, 4, 3); // brea
    R(ctx, '#e2614f', 14, 3, 6, 7); R(ctx, '#f2a03a', 15, 2, 4, 7); R(ctx, '#ffe08a', 16, 4, 2, 4); R(ctx, '#ffffff', 16, 6, 1, 1);
  },
  (ctx) => { // farol de aceite
    losa(ctx, '#9a8f80', '#b8ad9a');
    R(ctx, O, 15, 10, 4, 24); R(ctx, '#7d5230', 16, 11, 2, 23); R(ctx, O, 13, 32, 8, 3); R(ctx, '#5a3a22', 14, 33, 6, 1);
    R(ctx, O, 17, 8, 8, 2); R(ctx, '#4a4a52', 18, 8, 6, 1); // brazo de hierro
    R(ctx, O, 20, 9, 7, 9); R(ctx, '#f2d46a', 21, 11, 5, 6); R(ctx, '#c8901c', 23, 11, 1, 6); R(ctx, O, 19, 8, 9, 2); R(ctx, '#4a4a52', 22, 6, 3, 2);
  },
  (ctx) => { // farola de gas
    losa(ctx, '#7e7a76', '#a09a92');
    R(ctx, O, 13, 30, 8, 5); R(ctx, '#3a3a44', 14, 31, 6, 3);
    R(ctx, O, 15, 12, 4, 19); R(ctx, '#3a3a44', 16, 13, 2, 18); R(ctx, '#5a5a66', 16, 18, 1, 8);
    R(ctx, O, 12, 4, 10, 10); R(ctx, '#ffe8a0', 13, 6, 8, 7); R(ctx, '#fff6d0', 15, 7, 3, 4); R(ctx, '#3a3a44', 16, 6, 1, 7);
    R(ctx, O, 11, 2, 12, 3); R(ctx, '#3a3a44', 12, 3, 10, 1); R(ctx, O, 16, 0, 2, 2);
  },
  (ctx) => { // farola de arco de carbón: dos globos, latón
    losa(ctx, '#6a6a70', '#8e8e96');
    R(ctx, O, 12, 29, 10, 6); R(ctx, '#2a2a30', 13, 30, 8, 4); R(ctx, '#c8901c', 13, 30, 8, 1);
    R(ctx, O, 15, 8, 4, 22); R(ctx, '#2a2a30', 16, 9, 2, 21); R(ctx, '#c8901c', 16, 16, 2, 1); R(ctx, '#c8901c', 16, 23, 2, 1);
    R(ctx, O, 7, 7, 20, 2); R(ctx, '#2a2a30', 8, 7, 18, 1);
    for (const x of [5, 22]) { R(ctx, O, x, 8, 7, 8); R(ctx, '#fff6e0', x + 1, 9, 5, 6); R(ctx, '#ffffff', x + 2, 10, 2, 2); R(ctx, '#c8901c', x + 1, 8, 5, 1); }
    R(ctx, O, 15, 3, 4, 5); R(ctx, '#c8901c', 16, 4, 2, 3);
  },
  (ctx) => { // farol de éter: latón con el éter azul dentro del cristal
    losa(ctx, '#5a4636', '#7a6450');
    R(ctx, O, 12, 29, 10, 6); R(ctx, '#c8901c', 13, 30, 8, 4); R(ctx, '#f0c050', 13, 30, 8, 1);
    R(ctx, O, 15, 11, 4, 19); R(ctx, '#c8901c', 16, 12, 2, 18); R(ctx, '#8a5a24', 17, 12, 1, 18);
    R(ctx, O, 11, 2, 12, 11); R(ctx, '#c8901c', 12, 3, 10, 9); R(ctx, '#3ab0e8', 13, 4, 8, 7); R(ctx, '#9ae8ff', 15, 5, 3, 4); R(ctx, '#c8901c', 16, 4, 1, 7);
    R(ctx, O, 10, 1, 14, 2); R(ctx, '#f0c050', 11, 1, 12, 1); engranaje(ctx, 21, 20, 2, '#c8901c');
  },
];
const pedestal = (ctx: Ctx, c: string, cL: string, cO: string) => { losa(ctx, '#8a7f70', '#a89c8a'); R(ctx, O, 10, 24, 14, 11); R(ctx, c, 11, 25, 12, 9); R(ctx, cL, 11, 25, 12, 1); R(ctx, cO, 11, 32, 12, 2); };
/** Figura del Rey: corona, cabeza, capa y espada. */
const reyFigura = (ctx: Ctx, cuerpo: string, luz: string, corona: string) => {
  R(ctx, O, 12, 9, 10, 16); R(ctx, cuerpo, 13, 10, 8, 14); R(ctx, luz, 13, 10, 2, 14);
  R(ctx, O, 14, 3, 6, 7); R(ctx, cuerpo, 15, 4, 4, 5); R(ctx, luz, 15, 4, 1, 5);
  R(ctx, corona, 14, 1, 6, 2); R(ctx, corona, 14, 0, 1, 1); R(ctx, corona, 16, 0, 2, 1); R(ctx, corona, 19, 0, 1, 1);
  R(ctx, O, 22, 6, 3, 15); R(ctx, luz, 23, 7, 1, 13); R(ctx, O, 21, 18, 5, 2);
};
const ESTATUA_DIB: Dib[] = [
  (ctx) => { // tótem de piedra tallada
    losa(ctx, '#8a7a62', '#a8977a');
    R(ctx, O, 11, 4, 12, 31); R(ctx, '#9a9088', 12, 5, 10, 29); R(ctx, '#b8ad9a', 12, 5, 2, 29);
    R(ctx, O, 14, 8, 2, 2); R(ctx, O, 18, 8, 2, 2); R(ctx, O, 15, 12, 4, 1); R(ctx, '#d94a3a', 14, 16, 6, 2); R(ctx, O, 14, 21, 2, 2); R(ctx, O, 18, 21, 2, 2); R(ctx, O, 15, 25, 4, 1);
    R(ctx, O, 7, 6, 5, 3); R(ctx, '#7d5230', 8, 7, 3, 1); R(ctx, O, 22, 6, 5, 3); R(ctx, '#7d5230', 23, 7, 3, 1); // alas de escamas
    R(ctx, '#f2c230', 15, 2, 4, 2);
  },
  (ctx) => { pedestal(ctx, '#c8c0b0', '#e8e4dc', '#9a9288'); reyFigura(ctx, '#e8e4dc', '#ffffff', '#f2c230'); },
  (ctx) => { pedestal(ctx, '#8e96a4', '#aab2bd', '#6a727e'); reyFigura(ctx, '#a8743e', '#d8a060', '#f2c230'); R(ctx, O, 3, 26, 7, 9); R(ctx, '#6a727e', 4, 27, 5, 7); R(ctx, O, 5, 20, 3, 7); R(ctx, '#4a4a52', 6, 21, 1, 6); R(ctx, 'rgba(240,240,240,0.7)', 4, 16, 5, 4); },
  (ctx) => { pedestal(ctx, '#5a5e6a', '#7a8090', '#3a3e48'); R(ctx, '#c8901c', 13, 28, 8, 3); reyFigura(ctx, '#4a5058', '#8a929e', '#d8b040'); R(ctx, O, 6, 12, 3, 20); R(ctx, '#d8432e', 7, 13, 6, 6); R(ctx, '#2a2a30', 7, 12, 1, 20); },
  (ctx) => { pedestal(ctx, '#c8901c', '#f0c050', '#8a5a24'); reyFigura(ctx, '#d8a040', '#ffe08a', '#3ab0e8'); R(ctx, '#3ab0e8', 13, 27, 8, 4); R(ctx, '#9ae8ff', 15, 28, 3, 2); engranaje(ctx, 8, 30, 2, '#c8901c'); engranaje(ctx, 26, 30, 2, '#c8901c'); },
];
/** Dibujos antiguos por era: obligatorios para los mejorables que aún no se han rehecho con el kit (fachadas.ts). */
const ERA_DIB: Record<Exclude<TipoMejorable, TipoRehecho>, Dib[]> & Partial<Record<TipoMejorable, Dib[]>> = {
  farola: FAROLA_DIB, estatua: ESTATUA_DIB,
  cuerpo_guardia: [ // v0.99.12: de la hoguera de vigías a la vigilancia del éter
    (ctx) => { sombra(ctx, 2, 36, 30); R(ctx, O, 4, 22, 12, 14); R(ctx, '#a8743e', 5, 23, 10, 12); R(ctx, O, 2, 16, 16, 7); R(ctx, '#c8a060', 3, 17, 14, 5); puerta(ctx, 8, 29, 4, 6);
      R(ctx, O, 20, 28, 10, 6); R(ctx, '#7d5230', 21, 29, 8, 4); R(ctx, '#e2614f', 22, 22, 6, 7); R(ctx, '#f2a03a', 23, 21, 4, 7); R(ctx, '#ffe08a', 24, 24, 2, 3);
      R(ctx, O, 26, 6, 2, 22); R(ctx, '#2f4a7a', 28, 6, 4, 4); },
    sobre('comisaria', (ctx) => { R(ctx, O, 26, 2, 6, 7); R(ctx, '#ffe08a', 27, 3, 4, 5); R(ctx, '#2f4a7a', 2, 2, 5, 4); }),
    sobre('comisaria', (ctx) => { R(ctx, O, 27, 6, 2, 26); R(ctx, '#3a3a44', 28, 7, 1, 25); R(ctx, O, 25, 1, 6, 6); R(ctx, '#ffe8a0', 26, 2, 4, 4); R(ctx, '#2f4a7a', 2, 2, 5, 4); }),
    sobre('comisaria', (ctx) => { chim(ctx, 3, 0, 8, '#6a727e'); R(ctx, O, 25, 1, 7, 7); R(ctx, '#fff6e0', 26, 2, 5, 5); R(ctx, '#c8901c', 26, 2, 5, 1); R(ctx, '#d8432e', 14, 2, 4, 3); }),
    sobre('comisaria', (ctx) => { R(ctx, O, 25, 0, 7, 8); R(ctx, '#c8901c', 26, 1, 5, 6); R(ctx, '#3ab0e8', 27, 2, 3, 4); engranaje(ctx, 5, 5, 3, '#c8901c'); }),
  ],
  // v0.50
  puesto: [
    (ctx) => { sombra(ctx, 6, 36, 22); for (const x of [9, 22]) { R(ctx, O, x, 12, 3, 24); R(ctx, '#7d5230', x + 1, 13, 1, 23); } R(ctx, O, 9, 22, 16, 2); R(ctx, '#9a6b3c', 10, 22, 14, 1);
      R(ctx, O, 6, 8, 21, 6); R(ctx, '#9a6b3c', 7, 9, 19, 4); tejado(ctx, 5, 2, 23, 7, '#c8a050', '#e0c070', O); }, // atalaya de troncos con techo de paja
    (ctx) => DIBUJO.puesto(ctx),
    sobre('puesto', (ctx) => { R(ctx, O, 23, 10, 8, 3); R(ctx, '#d8b040', 24, 11, 6, 1); R(ctx, '#7fe0ff', 30, 11, 1, 1); chim(ctx, 6, 2, 7, '#6a727e'); }), // catalejo de latón
    sobre('puesto', (ctx) => { R(ctx, O, 10, 3, 6, 5); R(ctx, '#e8f0ff', 11, 4, 4, 3); R(ctx, 'rgba(255,240,160,0.55)', 0, 4, 11, 3); R(ctx, '#6a727e', 25, 0, 1, 9); }), // reflector y antena
    sobre('puesto', (ctx) => { crist(ctx, 14, 1); R(ctx, '#7fe0ff', 9, 15, 1, 21); R(ctx, '#7fe0ff', 23, 15, 1, 21); R(ctx, '#c47aff', 7, 14, 19, 1); }),
  ],
  // v0.48
  domador: [
    (ctx) => { sombra(ctx, 2, 36, 30); R(ctx, O, 4, 20, 20, 16); R(ctx, '#8a6a48', 5, 21, 18, 15); tejado(ctx, 2, 12, 24, 9, '#9a7a4a', '#c8a060', O); puerta(ctx, 11, 29, 4, 7);
      R(ctx, O, 25, 24, 2, 12); R(ctx, '#7d5230', 25, 25, 1, 11); R(ctx, '#d8c8a0', 26, 24, 4, 1); R(ctx, O, 7, 14, 4, 3); R(ctx, '#d8c8a0', 8, 15, 2, 1); }, // choza con cráneo
    (ctx) => DIBUJO.domador(ctx),
    sobre('domador', (ctx) => { chim(ctx, 17, 3, 8, '#6a727e'); engranaje(ctx, 28, 20, 3, '#d8b040'); }),
    sobre('domador', (ctx) => { R(ctx, O, 2, 2, 22, 6); R(ctx, '#3a5a9a', 3, 3, 20, 4); R(ctx, '#ffffff', 5, 4, 16, 1); R(ctx, '#ffe08a', 6, 24, 3, 3); R(ctx, '#7fe0ff', 29, 23, 1, 7); }), // rótulo y látigo eléctrico
    sobre('domador', (ctx) => { crist(ctx, 12, 2); R(ctx, '#c47aff', 25, 23, 5, 1); R(ctx, '#7fe0ff', 4, 35, 18, 1); }),
  ],
  establo: [
    (ctx) => { sombra(ctx, 1, 36, 32); for (let x = 1; x < 33; x += 4) { R(ctx, O, x, 20, 3, 16); R(ctx, '#7d5230', x + 1, 21, 1, 15); } R(ctx, O, 1, 24, 32, 2); R(ctx, '#a8824e', 1, 24, 32, 1);
      R(ctx, O, 10, 26, 10, 6); R(ctx, '#6ab84a', 11, 27, 8, 4); R(ctx, O, 18, 23, 5, 4); R(ctx, '#6ab84a', 19, 24, 3, 2); R(ctx, '#f2c230', 21, 24, 1, 1); }, // cercado de estacas con un raptor
    (ctx) => DIBUJO.establo(ctx),
    sobre('establo', (ctx) => { chim(ctx, 28, 2, 8, '#6a727e'); R(ctx, O, 2, 6, 8, 5); R(ctx, '#8a92a0', 3, 7, 6, 3); R(ctx, '#d8b040', 3, 8, 6, 1); }), // abrevadero de vapor
    sobre('establo', (ctx) => { for (const x of [5, 15, 25]) R(ctx, '#ffe08a', x + 1, 21, 3, 1); R(ctx, '#6a727e', 0, 18, 34, 1); R(ctx, '#7fe0ff', 1, 17, 1, 1); R(ctx, '#7fe0ff', 32, 17, 1, 1); }), // farolas y cable
    sobre('establo', (ctx) => { crist(ctx, 15, 2); R(ctx, '#7fe0ff', 2, 35, 30, 1); R(ctx, '#c47aff', 7, 25, 1, 1); }),
  ],
  corral: [
    (ctx) => DIBUJO.corral(ctx),
    sobre('corral', (ctx) => { for (const x of [0, 30]) { R(ctx, O, x, 10, 4, 26); R(ctx, '#8c8984', x + 1, 11, 2, 25); R(ctx, '#b8b4ac', x + 1, 11, 2, 2); } }), // torres de piedra en las esquinas
    sobre('corral', (ctx) => { R(ctx, O, 29, 0, 3, 18); R(ctx, '#6a727e', 30, 1, 1, 17); R(ctx, O, 18, 0, 14, 2); R(ctx, '#d8b040', 19, 0, 12, 1); R(ctx, '#aab2bd', 19, 2, 1, 6); chim(ctx, 2, 6, 10, '#6a727e'); }), // grúa de vapor
    sobre('corral', (ctx) => { R(ctx, '#aab2bd', 0, 15, 34, 1); R(ctx, '#7fe0ff', 4, 15, 1, 1); R(ctx, '#7fe0ff', 16, 15, 1, 1); R(ctx, '#7fe0ff', 28, 15, 1, 1); R(ctx, '#ffe08a', 2, 12, 2, 2); R(ctx, '#ffe08a', 30, 12, 2, 2); }), // valla eléctrica
    sobre('corral', (ctx) => { crist(ctx, 2, 4); crist(ctx, 28, 4); R(ctx, '#c47aff', 9, 21, 16, 1); }),
  ],
  nido_dragones: [
    (ctx) => { sombra(ctx, 1, 36, 32); R(ctx, O, 4, 18, 26, 18); R(ctx, '#6a6058', 5, 19, 24, 17); R(ctx, O, 9, 13, 16, 6); R(ctx, '#8a5a2a', 10, 14, 14, 4); R(ctx, O, 14, 10, 5, 6); R(ctx, '#d8432e', 15, 11, 3, 4); }, // peñasco con un huevo
    (ctx) => DIBUJO.nido_dragones(ctx),
    sobre('nido_dragones', (ctx) => { caldera(ctx, 22, 24); R(ctx, O, 26, 18, 2, 7); R(ctx, '#aab2bd', 26, 19, 1, 5); }), // calderas que dan calor a los huevos
    sobre('nido_dragones', (ctx) => { R(ctx, O, 2, 4, 30, 2); R(ctx, '#aab2bd', 3, 4, 28, 1); for (const x of [2, 31]) { R(ctx, O, x, 4, 2, 12); R(ctx, '#6a727e', x, 5, 1, 11); } }), // jaula de acero
    sobre('nido_dragones', (ctx) => { crist(ctx, 26, 18); R(ctx, '#c47aff', 7, 9, 20, 1); R(ctx, '#7fe0ff', 4, 34, 26, 1); }),
  ],
  trono: [
    (ctx) => { sombra(ctx, 1, 36, 32); R(ctx, O, 3, 18, 28, 18); R(ctx, '#8a6a48', 4, 19, 26, 17); tejado(ctx, 1, 10, 32, 9, '#8a5a2a', '#b07a3a', O); R(ctx, O, 13, 25, 8, 11); R(ctx, '#3a2a1a', 14, 26, 6, 10);
      R(ctx, '#c8a050', 6, 22, 4, 3); R(ctx, '#e8dcc0', 24, 22, 4, 3); R(ctx, O, 15, 4, 4, 6); R(ctx, '#f2c230', 16, 5, 2, 4); }, // gran cabaña con pieles
    (ctx) => DIBUJO.trono(ctx),
    sobre('trono', (ctx) => { chim(ctx, 28, 0, 8, '#6a727e'); engranaje(ctx, 6, 12, 3, '#d8b040'); }),
    sobre('trono', (ctx) => { R(ctx, '#ffe08a', 4, 18, 4, 1); R(ctx, '#ffe08a', 26, 18, 4, 1); R(ctx, O, 1, 32, 32, 4); R(ctx, '#e8dfc8', 2, 33, 30, 2); R(ctx, '#d8432e', 14, 33, 6, 2); }), // escalinata y focos
    sobre('trono', (ctx) => { crist(ctx, 15, 9); R(ctx, '#7fe0ff', 4, 17, 4, 1); R(ctx, '#7fe0ff', 26, 17, 4, 1); R(ctx, '#c47aff', 13, 0, 8, 1); }),
  ],
  // v0.46
  foso: [
    (ctx) => { sombra(ctx, 1, 36, 32); R(ctx, O, 1, 24, 32, 12); R(ctx, '#5a4430', 2, 25, 30, 10); R(ctx, '#3e2e1e', 4, 28, 26, 5); for (const x of [4, 10, 16, 22, 28]) { R(ctx, O, x - 1, 20, 3, 8); R(ctx, '#d9c8a0', x, 21, 1, 6); } }, // zanja seca con estacas
    (ctx) => DIBUJO.foso(ctx),
    sobre('foso', (ctx) => { R(ctx, O, 14, 17, 6, 8); R(ctx, '#8a92a0', 15, 18, 4, 6); R(ctx, '#d8b040', 15, 20, 4, 1); R(ctx, O, 16, 12, 2, 6); R(ctx, '#6a727e', 16, 13, 1, 4); }), // compuerta de vapor
    sobre('foso', (ctx) => { for (let x = 2; x < 31; x += 2) { R(ctx, '#aab2bd', x, 21, 1, 1); R(ctx, '#aab2bd', x + 1, 22, 1, 1); } R(ctx, '#6a727e', 2, 21, 29, 1); }), // alambre de espino
    sobre('foso', (ctx) => { R(ctx, '#7fe0ff', 4, 27, 26, 6); R(ctx, '#ffffff', 6, 28, 4, 1); R(ctx, '#c47aff', 18, 30, 6, 1); R(ctx, '#7fe0ff', 1, 20, 1, 5); R(ctx, '#7fe0ff', 32, 20, 1, 5); }), // éter
  ],
  gremio: [
    (ctx) => { sombra(ctx, 2, 36, 30); muro(ctx, 4, 20, 26, 16, '#a8824e', '#7a5a34'); tejado(ctx, 2, 11, 30, 10, '#c8a050', '#e0c070', O); puerta(ctx, 15, 28, 4, 8);
      for (const x of [3, 26]) { R(ctx, O, x, 29, 6, 7); R(ctx, '#8a5a2a', x + 1, 30, 4, 5); R(ctx, '#e8d48a', x + 1, 30, 4, 1); } R(ctx, O, 15, 13, 5, 5); R(ctx, '#f2c230', 16, 14, 3, 3); }, // lonja de porteadores
    (ctx) => DIBUJO.gremio(ctx),
    sobre('gremio', (ctx) => { chim(ctx, 27, 2, 8, '#6a727e'); R(ctx, O, 2, 3, 8, 6); R(ctx, '#aab2bd', 3, 4, 6, 4); R(ctx, '#d8b040', 4, 5, 4, 1); }),
    sobre('gremio', (ctx) => { R(ctx, O, 2, 2, 30, 6); R(ctx, '#d8432e', 3, 3, 28, 4); R(ctx, '#ffffff', 5, 4, 24, 1); R(ctx, '#ffe08a', 6, 24, 3, 3); R(ctx, '#ffe08a', 25, 24, 3, 3); }), // rótulo luminoso
    sobre('gremio', (ctx) => { crist(ctx, 15, 1); R(ctx, '#7fe0ff', 3, 17, 28, 1); R(ctx, '#c47aff', 5, 31, 3, 3); R(ctx, '#c47aff', 27, 31, 3, 3); }),
  ],
  gabinete: [
    (ctx) => { sombra(ctx, 2, 36, 30); muro(ctx, 5, 20, 24, 16, '#8a6a48', '#6a4a32'); tejado(ctx, 3, 11, 28, 10, '#9a7a4a', '#c8a060', O); puerta(ctx, 15, 28, 4, 8); R(ctx, O, 7, 24, 5, 5); R(ctx, '#e8dcc0', 8, 25, 3, 3); R(ctx, '#2a2a30', 9, 26, 1, 1); }, // choza del sabio (pergaminos)
    (ctx) => { sombra(ctx, 2, 36, 30); muro(ctx, 4, 18, 26, 18, '#b0a08a', '#8a7a64'); tejado(ctx, 2, 9, 30, 10, '#7a3a22', '#a8502e', O); puerta(ctx, 15, 28, 4, 8); R(ctx, O, 12, 11, 10, 8); R(ctx, '#ffffff', 13, 12, 8, 6); R(ctx, O, 17, 13, 1, 3); R(ctx, O, 17, 15, 2, 1); engranaje(ctx, 7, 24, 2, '#c8901c'); }, // relojeros
    (ctx) => DIBUJO.gabinete(ctx),
    sobre('gabinete', (ctx) => { R(ctx, '#ffe08a', 4, 18, 4, 3); R(ctx, '#ffe08a', 12, 18, 4, 3); R(ctx, '#7fe0ff', 22, 1, 1, 8); R(ctx, '#7fe0ff', 30, 2, 1, 6); R(ctx, O, 2, 32, 8, 4); R(ctx, '#4a5a7a', 3, 33, 6, 2); }), // bombillas y dinamo
    sobre('gabinete', (ctx) => { crist(ctx, 10, 10); R(ctx, '#c47aff', 20, 0, 12, 1); R(ctx, '#7fe0ff', 4, 34, 26, 1); }),
  ],
  laboratorio: [
    (ctx) => { sombra(ctx, 2, 36, 30); R(ctx, O, 5, 18, 24, 18); R(ctx, '#7a6a48', 6, 19, 22, 17); tejado(ctx, 3, 9, 28, 10, '#4a6a3a', '#6a9a4a', O); puerta(ctx, 15, 28, 4, 8);
      R(ctx, O, 7, 30, 6, 6); R(ctx, '#2a2622', 8, 31, 4, 4); R(ctx, '#6ab84a', 9, 31, 2, 1); R(ctx, '#d8c8a0', 22, 22, 2, 6); R(ctx, '#d8c8a0', 25, 23, 2, 5); }, // cabaña con caldero y huesos
    (ctx) => DIBUJO.laboratorio(ctx),
    sobre('laboratorio', (ctx) => { caldera(ctx, 2, 6); R(ctx, O, 10, 9, 13, 2); R(ctx, '#d8b040', 11, 9, 11, 1); }), // destilería
    sobre('laboratorio', (ctx) => { R(ctx, O, 3, 20, 10, 6); R(ctx, '#e8f0ff', 4, 21, 8, 4); R(ctx, '#4a8ad0', 5, 22, 6, 2); R(ctx, '#ffffff', 17, 23, 10, 1); }), // ventanas de cristal y bata blanca
    sobre('laboratorio', (ctx) => { crist(ctx, 10, 2); R(ctx, '#7fe0ff', 17, 23, 10, 10); R(ctx, '#c47aff', 19, 26, 2, 5); R(ctx, '#ffffff', 23, 25, 2, 2); }),
  ],
  // v0.44
  ayuntamiento: [
    (ctx) => { sombra(ctx, 2, 36, 30); muro(ctx, 4, 20, 26, 16, '#a8824e', '#7a5a34'); tejado(ctx, 2, 10, 30, 11, '#c8a050', '#e0c070', O); puerta(ctx, 15, 28, 4, 8);
      R(ctx, O, 16, 0, 2, 12); R(ctx, '#7d5230', 16, 1, 1, 10); R(ctx, '#d8432e', 18, 1, 6, 4); R(ctx, '#f2c230', 19, 2, 3, 1); R(ctx, O, 6, 30, 4, 6); R(ctx, '#d8c8a0', 7, 31, 2, 4); }, // casa del consejo con tótem
    (ctx) => DIBUJO.ayuntamiento(ctx),
    sobre('ayuntamiento', (ctx) => { chim(ctx, 27, 4, 8, '#6a727e'); R(ctx, O, 3, 14, 8, 4); R(ctx, '#d8b040', 4, 15, 6, 2); }),
    sobre('ayuntamiento', (ctx) => { R(ctx, '#ffe08a', 15, 6, 4, 4); R(ctx, O, 17, 6, 1, 3); R(ctx, O, 1, 0, 1, 12); R(ctx, '#aab2bd', 0, 10, 3, 1); for (const x of [4, 24]) { R(ctx, '#ffe08a', x, 22, 5, 3); } }),
    sobre('ayuntamiento', (ctx) => { crist(ctx, 15, -2); R(ctx, '#7fe0ff', 3, 19, 28, 1); R(ctx, '#c47aff', 5, 25, 2, 6); R(ctx, '#c47aff', 27, 25, 2, 6); }),
  ],
  plaza_armas: [ // v0.99.525: patio de tropas: de tierra con estacas a explanada del éter
    ['#a8824e', '#96703e', '#7d5230', '#d8432e', ''], ['#b8b0a4', '#a29a8e', '#8c8984', '#3a6ab8', ''], ['#b0a48c', '#988c76', '#7a4a38', '#d8b040', '#ffe08a'], ['#8e8e92', '#7c7c82', '#5a5e68', '#d8432e', '#ffffff'], ['#c8cce0', '#aab0cc', '#6a6a9a', '#c47aff', '#7fe0ff'],
  ].map(([su, ra, bo, ba, luz]) => (ctx: Ctx) => {
    R(ctx, O, 0, 8, 34, 30); R(ctx, bo, 1, 9, 32, 28); R(ctx, su, 3, 12, 28, 23); for (let y = 15; y < 34; y += 4) for (let x = 4 + (y % 8 ? 2 : 0); x < 30; x += 4) R(ctx, ra, x, y, 2, 1); // suelo
    R(ctx, su, 13, 35, 8, 2); // salida
    for (const x of [2, 30]) { R(ctx, O, x, 0, 2, 12); R(ctx, ba, x === 2 ? 4 : 25, 1, 5, 4); if (luz) R(ctx, luz, x, 33, 2, 2); }
    R(ctx, O, 11, 5, 12, 5); for (let x = 12; x < 22; x += 2) R(ctx, '#aab2bd', x, 3, 1, 6); // armero
  }),
  campo_tiro: [
    (ctx) => DIBUJO.campo_tiro(ctx),
    sobre('campo_tiro', (ctx) => { R(ctx, O, 2, 18, 4, 9); R(ctx, '#7d5230', 3, 19, 2, 7); R(ctx, O, 1, 17, 6, 2); R(ctx, '#aab2bd', 2, 17, 4, 1); }), // soporte de ballestas
    sobre('campo_tiro', (ctx) => { R(ctx, O, 13, 4, 9, 9); R(ctx, '#8a92a0', 14, 5, 7, 7); R(ctx, '#d8b040', 14, 8, 7, 1); chim(ctx, 16, 0, 5, '#6a727e'); }), // máquina de platos de vapor
    sobre('campo_tiro', (ctx) => { for (const x of [4, 12, 20, 28]) { R(ctx, O, x, 31, 3, 4); R(ctx, '#c8c8c8', x + 1, 32, 1, 2); } R(ctx, '#d8432e', 13, 2, 8, 3); R(ctx, '#ffffff', 14, 3, 6, 1); }), // siluetas metálicas y cartel
    sobre('campo_tiro', (ctx) => { R(ctx, '#7fe0ff', 7, 16, 4, 4); R(ctx, '#7fe0ff', 24, 14, 4, 4); R(ctx, '#ffffff', 8, 17, 1, 1); R(ctx, '#c47aff', 13, 2, 9, 1); R(ctx, '#c47aff', 13, 5, 9, 1); }), // dianas holográficas
  ],
  arsenal: [
    (ctx) => { sombra(ctx, 2, 36, 30); muro(ctx, 4, 20, 26, 16, '#8a6a48', '#6a4a32'); tejado(ctx, 2, 12, 30, 9, '#9a7a4a', '#c8a060', O); R(ctx, O, 12, 26, 10, 10); R(ctx, '#3a2e24', 13, 27, 8, 9);
      R(ctx, O, 5, 24, 5, 7); R(ctx, '#c8a060', 6, 25, 3, 5); R(ctx, O, 25, 22, 2, 12); R(ctx, '#d9c8a0', 25, 23, 1, 10); }, // cabaña de pieles con lanzas
    (ctx) => DIBUJO.arsenal(ctx),
    sobre('arsenal', (ctx) => { chim(ctx, 27, 2, 11, '#6a727e'); R(ctx, O, 12, 17, 10, 4); R(ctx, '#d8b040', 13, 18, 8, 2); }),
    sobre('arsenal', (ctx) => { R(ctx, O, 3, 30, 28, 3); R(ctx, '#7a7a82', 4, 31, 26, 1); R(ctx, O, 13, 17, 8, 4); R(ctx, '#4a5a7a', 14, 18, 6, 2); R(ctx, '#ffffff', 15, 18, 2, 1); }), // raíles y rótulo industrial
    sobre('arsenal', (ctx) => { crist(ctx, 15, 4); R(ctx, '#7fe0ff', 5, 22, 4, 6); R(ctx, '#7fe0ff', 12, 22, 10, 1); }),
  ],
  ballesta: [
    (ctx) => { sombra(ctx, 3, 36, 28); R(ctx, O, 6, 26, 22, 10); R(ctx, '#8a6a48', 7, 27, 20, 8); R(ctx, O, 15, 18, 4, 9); R(ctx, '#7d5230', 16, 19, 2, 8);
      R(ctx, O, 4, 15, 26, 4); R(ctx, '#7d5230', 5, 16, 24, 2); R(ctx, '#c8b890', 6, 19, 22, 1); R(ctx, O, 15, 8, 4, 12); R(ctx, '#7d5230', 16, 9, 2, 10); R(ctx, O, 14, 5, 6, 4); R(ctx, '#8a8f98', 15, 6, 4, 2); }, // todo de madera, punta de piedra
    (ctx) => DIBUJO.ballesta(ctx),
    sobre('ballesta', (ctx) => { caldera(ctx, 22, 24); chim(ctx, 25, 18, 6, '#6a727e'); }),
    sobre('ballesta', (ctx) => { R(ctx, O, 2, 20, 8, 7); R(ctx, '#4a5058', 3, 21, 6, 5); for (const y of [21, 23, 25]) R(ctx, '#aab2bd', 4, y, 4, 1); }), // cargador de repetición
    sobre('ballesta', (ctx) => { R(ctx, '#7fe0ff', 6, 19, 22, 1); R(ctx, '#7fe0ff', 15, 3, 4, 3); R(ctx, '#ffffff', 16, 4, 2, 1); R(ctx, '#c47aff', 3, 13, 3, 4); R(ctx, '#c47aff', 28, 13, 3, 4); }),
  ],
  colonia: COLONIA_DIB,
  mina_yac: MINAYAC_DIB,
  bomberos: BOMBEROS_DIB, comisaria: COMISARIA_DIB, hospital: HOSPITAL_DIB,
  central_bomberos: CENTRAL_BOMBEROS_DIB, jefatura: CENTRAL_POLICIA_DIB, hospital_general: CENTRAL_HOSPITAL_DIB, puesto_socorro: HOSPITAL_DIB, hospital_militar: CENTRAL_HOSPITAL_DIB,
  plaza: ERA4_DIB.plaza, templo: ERA4_DIB.templo, taberna: ERA4_DIB.taberna, banos: ERA4_DIB.banos,
  fuente: FUENTE_DIB, parque: PARQUE_DIB, despensa: DESPENSA_DIB,
  teatro: TEATRO_DIB,
  cochera: COCHERA_DIB,
  aserradero: [
    (ctx) => { sombra(ctx, 2, 37, 30); R(ctx, O, 3, 30, 24, 7); R(ctx, '#a8743e', 4, 31, 22, 5); for (let x = 5; x < 26; x += 5) R(ctx, '#e0b47a', x, 32, 3, 3);
      R(ctx, O, 4, 22, 16, 3); R(ctx, '#7d5230', 5, 23, 14, 1); R(ctx, O, 6, 22, 2, 9); R(ctx, O, 16, 22, 2, 9); R(ctx, '#7d5230', 6, 25, 1, 5); R(ctx, '#7d5230', 16, 25, 1, 5);
      R(ctx, O, 21, 10, 8, 20); R(ctx, '#7d5230', 22, 11, 6, 18); R(ctx, '#2f7a3a', 19, 4, 12, 9); R(ctx, '#4a9a52', 21, 5, 8, 4); R(ctx, '#e0b47a', 23, 18, 2, 1); },
    (ctx) => DIBUJO.aserradero(ctx),
    sobre('aserradero', (ctx) => { chim(ctx, 15, 2, 9, '#6a727e'); caldera(ctx, 22, 3); }),
    sobre('aserradero', (ctx) => { chim(ctx, 14, 0, 11); R(ctx, O, 3, 33, 28, 4); R(ctx, '#4a525c', 4, 34, 26, 2); for (const x of [6, 14, 22]) R(ctx, '#c8d0d8', x, 33, 2, 1); }),
    sobre('aserradero', (ctx) => { crist(ctx, 14, 0); R(ctx, '#7fe0ff', 2, 20, 20, 1); R(ctx, O, 23, 12, 9, 9); R(ctx, '#d6dce4', 24, 13, 7, 7); R(ctx, '#7fe0ff', 26, 15, 3, 3); }),
  ],
  cantera: [
    (ctx) => { sombra(ctx, 2, 37, 30); for (const [x, y] of [[3, 29], [12, 29], [21, 29], [8, 22], [17, 22]] as const) { R(ctx, O, x, y, 8, 7); R(ctx, '#b3a796', x + 1, y + 1, 6, 5); R(ctx, '#d6ccbc', x + 1, y + 1, 6, 1); }
      R(ctx, O, 25, 14, 2, 18); R(ctx, '#7d5230', 25, 15, 1, 17); R(ctx, O, 21, 12, 9, 3); R(ctx, '#9aa0a8', 22, 13, 7, 1); },
    (ctx) => DIBUJO.cantera(ctx),
    sobre('cantera', (ctx) => { caldera(ctx, 1, 4); chim(ctx, 5, 0, 4, '#6a727e'); R(ctx, O, 10, 8, 1, 6); }),
    sobre('cantera', (ctx) => { R(ctx, O, 1, 8, 9, 8); R(ctx, '#7a3626', 2, 9, 7, 6); for (const x of [3, 5, 7]) { R(ctx, '#e2614f', x, 9, 1, 6); R(ctx, '#f2c230', x, 9, 1, 1); } R(ctx, O, 1, 35, 31, 2); R(ctx, '#7a7a82', 2, 35, 29, 1); }),
    sobre('cantera', (ctx) => { crist(ctx, 3, 4); R(ctx, '#ff6a8a', 8, 14, 1, 14); R(ctx, '#ffd0da', 8, 14, 1, 2); R(ctx, '#7fe0ff', 12, 3, 1, 3); }),
  ],
  mina: [
    (ctx) => { sombra(ctx, 1, 37, 31); ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(1, 37); ctx.lineTo(10, 16); ctx.lineTo(22, 14); ctx.lineTo(31, 37); ctx.fill();
      ctx.fillStyle = '#8d8070'; ctx.beginPath(); ctx.moveTo(3, 36); ctx.lineTo(11, 18); ctx.lineTo(21, 16); ctx.lineTo(29, 36); ctx.fill();
      R(ctx, '#140e08', 12, 26, 8, 11); R(ctx, '#7d5230', 11, 25, 10, 2); R(ctx, '#7d5230', 11, 25, 2, 12); R(ctx, '#7d5230', 19, 25, 2, 12);
      R(ctx, O, 23, 31, 7, 5); R(ctx, '#7a5a2c', 24, 32, 5, 3); R(ctx, '#2a2622', 24, 31, 5, 1); },
    (ctx) => DIBUJO.mina(ctx),
    sobre('mina', (ctx) => { caldera(ctx, 1, 26); chim(ctx, 4, 14, 12, '#6a727e'); R(ctx, O, 10, 4, 1, 6); R(ctx, '#d8b040', 6, 3, 9, 2); }),
    sobre('mina', (ctx) => { R(ctx, O, 1, 4, 5, 32); R(ctx, '#6a7280', 2, 5, 3, 31); R(ctx, O, 1, 4, 14, 3); R(ctx, '#6a7280', 2, 5, 12, 1); engranaje(ctx, 12, 12, 3, '#c8901c'); R(ctx, O, 1, 35, 31, 2); R(ctx, '#7a7a82', 2, 35, 29, 1); }),
    sobre('mina', (ctx) => { crist(ctx, 14, 12); R(ctx, '#7fe0ff', 13, 24, 7, 1); R(ctx, '#b0f0ff', 14, 28, 5, 1); }),
  ],
  almacen: [
    (ctx) => { sombra(ctx, 2, 37, 28); R(ctx, O, 3, 20, 26, 17); R(ctx, '#8a6a3a', 4, 21, 24, 15); for (let x = 6; x < 28; x += 4) R(ctx, '#a8803c', x, 21, 1, 15);
      for (let i = 0; i < 8; i++) { const w = 4 + i * 3; R(ctx, O, 16 - w / 2 - 1, 11 + i, w + 2, 1); R(ctx, i % 2 ? '#c8a838' : '#e0c04a', 16 - w / 2, 12 + i, w, 1); }
      R(ctx, O, 12, 27, 8, 10); R(ctx, '#3e2816', 13, 28, 6, 9); for (const x of [4, 22]) { R(ctx, O, x, 31, 6, 6); R(ctx, '#d9c8a0', x + 1, 32, 4, 4); R(ctx, O, x + 2, 32, 1, 4); } },
    (ctx) => DIBUJO.almacen(ctx),
    sobre('almacen', (ctx) => { R(ctx, O, 21, 2, 10, 20); R(ctx, '#aab2bd', 22, 3, 8, 18); R(ctx, '#d6dce4', 22, 3, 2, 18); for (const y of [8, 14]) R(ctx, '#d8b040', 22, y, 8, 1); R(ctx, O, 20, 0, 12, 4); R(ctx, '#8e4a36', 21, 1, 10, 2); }),
    sobre('almacen', (ctx) => { R(ctx, O, 20, 0, 11, 28); R(ctx, '#c2cad6', 21, 1, 9, 26); R(ctx, '#e6ecf2', 21, 1, 2, 26); for (let y = 5; y < 26; y += 5) R(ctx, '#6a7280', 21, y, 9, 1); R(ctx, O, 19, 0, 13, 3); R(ctx, '#b8322e', 20, 0, 11, 1); R(ctx, O, 3, 2, 5, 16); R(ctx, '#8e4a36', 4, 3, 3, 15); }),
    sobre('almacen', (ctx) => { R(ctx, O, 19, 4, 12, 18); R(ctx, '#e6ecf2', 20, 5, 10, 16); R(ctx, '#7fe0ff', 20, 10, 10, 1); R(ctx, '#7fe0ff', 20, 16, 10, 1); R(ctx, O, 21, 0, 8, 6); R(ctx, '#c2cad6', 22, 1, 6, 4); crist(ctx, 3, 0); }),
  ],
  mercado: [
    (ctx) => { sombra(ctx, 1, 37, 31); R(ctx, O, 2, 28, 28, 9); R(ctx, '#b8322e', 3, 29, 26, 7); R(ctx, '#f6ead2', 3, 32, 26, 1);
      for (const [x, c] of [[5, '#d9c04a'], [11, '#e0562a'], [17, '#7dbd52'], [23, '#9a6b3c']] as const) { R(ctx, O, x - 1, 22, 7, 7); R(ctx, c, x, 23, 5, 5); R(ctx, '#ffffff', x, 23, 2, 1); }
      R(ctx, O, 4, 10, 2, 14); R(ctx, '#7d5230', 4, 11, 1, 13); R(ctx, O, 26, 10, 2, 14); R(ctx, '#7d5230', 26, 11, 1, 13);
      R(ctx, O, 3, 7, 26, 6); for (let i = 0; i < 26; i += 4) { R(ctx, '#e0c04a', 4 + i, 8, 2, 4); R(ctx, '#c8a838', 6 + i, 8, 2, 4); } },
    (ctx) => DIBUJO.mercado(ctx),
    sobre('mercado', (ctx) => { R(ctx, O, 11, 0, 10, 10); R(ctx, '#f6ead2', 12, 1, 8, 8); R(ctx, O, 15, 2, 1, 4); R(ctx, O, 15, 5, 3, 1); R(ctx, '#d8b040', 11, 0, 10, 1); chim(ctx, 0, 6, 8, '#6a727e'); }),
    sobre('mercado', (ctx) => { rotulo(ctx, 8, 0, 16, '#0e1a2a', '#3a8ad8'); for (let i = 0; i < 6; i++) R(ctx, i % 2 ? '#7dbd52' : '#e0562a', 9 + i * 2, 4 - (i * 5 % 3), 1, 1 + (i * 5 % 3)); R(ctx, O, 14, 5, 4, 3); }),
    sobre('mercado', (ctx) => { R(ctx, '#7fe0ff', 7, 1, 18, 1); R(ctx, '#7fe0ff', 7, 9, 18, 1); R(ctx, 'rgba(127,224,255,0.35)', 8, 2, 16, 7); for (let i = 0; i < 5; i++) R(ctx, '#b0f0ff', 9 + i * 3, 7 - i, 2, 1 + i); R(ctx, '#ffffff', 21, 3, 2, 2); }),
  ],
  criadero: [
    (ctx) => { sombra(ctx, 1, 37, 31); R(ctx, O, 1, 20, 30, 17); R(ctx, '#b89a4a', 2, 21, 28, 15); for (let i = 0; i < 9; i++) R(ctx, '#d8c070', 3 + ((i * 7) % 25), 23 + ((i * 5) % 11), 3, 1);
      for (let x = 1; x < 31; x += 3) { R(ctx, O, x, 14, 3, 9); R(ctx, '#a8743e', x + 1, 15, 1, 7); R(ctx, '#e8d8b0', x + 1, 14, 1, 1); }
      R(ctx, O, 12, 26, 7, 6); R(ctx, '#e8d4b0', 13, 27, 5, 4); R(ctx, '#7a5c3a', 15, 28, 1, 1); R(ctx, O, 21, 25, 7, 4); R(ctx, '#6b4426', 22, 26, 5, 2); },
    (ctx) => DIBUJO.criadero(ctx),
    sobre('criadero', (ctx) => { chim(ctx, 11, 0, 9, '#6a727e'); R(ctx, O, 15, 6, 12, 2); R(ctx, '#d8b040', 16, 7, 10, 1); }),
    sobre('criadero', (ctx) => { R(ctx, O, 0, 12, 32, 3); R(ctx, '#aab2bd', 1, 13, 30, 1); for (let x = 2; x < 31; x += 5) { R(ctx, O, x, 14, 2, 5); R(ctx, '#6a7280', x, 15, 1, 4); } chim(ctx, 19, 2, 9); }),
    sobre('criadero', (ctx) => { R(ctx, 'rgba(158,232,255,0.30)', 0, 6, 32, 30); R(ctx, '#7fe0ff', 0, 6, 32, 1); R(ctx, '#7fe0ff', 0, 35, 32, 1); R(ctx, '#7fe0ff', 0, 6, 1, 30); R(ctx, '#7fe0ff', 31, 6, 1, 30); crist(ctx, 26, 0); }),
  ],
  incubadora: [
    (ctx) => { sombra(ctx, 2, 37, 29); ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(16, 36, 14, 12, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#7e7264'; ctx.beginPath(); ctx.ellipse(16, 36, 13, 11, 0, Math.PI, 0); ctx.fill();
      for (const [x, y] of [[6, 30], [11, 27], [18, 27], [23, 30], [14, 31]] as const) { R(ctx, O, x - 1, y - 1, 6, 6); R(ctx, '#e8d4b0', x, y, 4, 4); R(ctx, '#ff9a3a', x, y + 3, 4, 1); }
      R(ctx, '#ff9a3a', 8, 35, 16, 1); R(ctx, '#ffd27a', 10, 36, 12, 1); },
    (ctx) => DIBUJO.incubadora(ctx),
    sobre('incubadora', (ctx) => { R(ctx, O, 1, 12, 7, 22); R(ctx, '#8a92a0', 2, 13, 5, 20); R(ctx, '#d6dce4', 2, 13, 1, 20); R(ctx, '#d8b040', 2, 20, 5, 1); }),
    sobre('incubadora', (ctx) => { R(ctx, O, 2, 0, 1, 34); R(ctx, '#5a3a22', 2, 1, 1, 33); R(ctx, O, 0, 4, 5, 2); R(ctx, '#d8b040', 1, 4, 3, 1); R(ctx, '#fff0a0', 3, 8, 1, 4); R(ctx, '#fff0a0', 2, 12, 1, 3); R(ctx, '#fff0a0', 4, 15, 1, 3); }),
    sobre('incubadora', (ctx) => { crist(ctx, 2, 4); R(ctx, '#7fe0ff', 0, 30, 3, 1); R(ctx, '#7fe0ff', 29, 30, 3, 1); R(ctx, '#b0f0ff', 8, 12, 16, 1); }),
  ],

  granja: [
    // Tribal: parcela con surcos, choza de paja y una azada de hueso clavada
    (ctx) => {
      sombra(ctx, 2, 37, 30);
      surcos(ctx, 2, 20, 28, 16, '#7a5a2c', '#5a4020', '#9fbf3c');
      R(ctx, O, 4, 8, 14, 12); R(ctx, '#8a5a30', 5, 11, 12, 8); R(ctx, '#e0c04a', 5, 8, 12, 4); R(ctx, '#c8a838', 6, 10, 10, 1);
      R(ctx, O, 9, 14, 4, 5); R(ctx, '#3e2816', 10, 15, 2, 4);
      R(ctx, O, 24, 10, 2, 12); R(ctx, '#f0e8d0', 24, 11, 1, 10); R(ctx, O, 21, 10, 6, 2); R(ctx, '#f0e8d0', 22, 10, 4, 1);
    },
    (ctx) => DIBUJO.granja(ctx),
    // Vapor: establo y una segadora de vapor con caldera y chimenea
    (ctx) => {
      sombra(ctx, 2, 37, 30);
      surcos(ctx, 1, 22, 20, 14, '#7a5a2c', '#5a4020', '#c8d84a');
      muro(ctx, 2, 10, 14, 12, '#a33a2a', '#7a2a1e'); tejado(ctx, 1, 5, 16, 7, '#4a525c', '#6a727e', '#343a42');
      R(ctx, '#f6ead2', 8, 14, 3, 7); R(ctx, O, 9, 14, 1, 7);
      R(ctx, O, 21, 22, 11, 12); R(ctx, '#8a92a0', 22, 23, 9, 10); R(ctx, '#d8b040', 22, 27, 9, 1);
      R(ctx, O, 25, 12, 4, 11); R(ctx, '#6a6e78', 26, 13, 2, 10); R(ctx, '#eef2f4', 24, 9, 5, 3);
      engranaje(ctx, 26, 31, 3, '#c8901c');
    },
    // Industrial: silo de chapa y un tractor de carbón
    (ctx) => {
      sombra(ctx, 2, 37, 30);
      surcos(ctx, 1, 25, 18, 11, '#7a5a2c', '#5a4020', '#d8e060');
      R(ctx, O, 21, 3, 10, 34); R(ctx, '#aab2bd', 22, 4, 8, 32); R(ctx, '#d6dce4', 22, 4, 2, 32);
      for (let y = 8; y < 34; y += 5) R(ctx, '#6a7280', 22, y, 8, 1);
      R(ctx, O, 20, 0, 12, 5); R(ctx, '#8e4a36', 21, 1, 10, 3);
      R(ctx, O, 2, 14, 14, 8); R(ctx, '#b8322e', 3, 15, 12, 6); R(ctx, '#e2614f', 3, 15, 12, 1);
      R(ctx, O, 12, 9, 3, 6); R(ctx, '#2a2622', 13, 10, 1, 5);
      for (const x of [4, 12]) { R(ctx, O, x - 1, 20, 6, 6); R(ctx, '#2a2e36', x, 21, 4, 4); R(ctx, '#8a92a0', x + 1, 22, 2, 2); }
    },
    // Éter: invernadero de cristal con cultivos que brillan
    (ctx) => {
      sombra(ctx, 2, 37, 30);
      R(ctx, O, 2, 18, 28, 19); R(ctx, '#3a2a4a', 3, 19, 26, 17);
      R(ctx, O, 4, 8, 24, 12); R(ctx, '#9fe8ff', 5, 9, 22, 10); R(ctx, '#d4f6ff', 6, 10, 8, 3); R(ctx, '#ffffff', 7, 10, 3, 1);
      for (const x of [11, 17, 23]) R(ctx, '#7fe0ff', x, 9, 1, 10);
      for (let x = 6; x < 26; x += 4) { R(ctx, '#2a6a3a', x, 14, 2, 5); R(ctx, '#b8ff9a', x, 13, 2, 2); }
      for (let y = 22; y < 35; y += 4) { R(ctx, '#2a6a3a', 4, y, 24, 1); for (let x = 5; x < 28; x += 5) R(ctx, '#b8ff9a', x, y - 1, 2, 2); }
      R(ctx, O, 14, 2, 4, 6); R(ctx, '#7fe0ff', 15, 3, 2, 4);
    },
  ],
  cuartel: [
    // Tribal: empalizada de estacas con tienda y estandarte
    (ctx) => {
      sombra(ctx, 1, 37, 31);
      R(ctx, O, 2, 16, 28, 21); R(ctx, '#8a7040', 3, 17, 26, 19);
      for (let x = 2; x < 30; x += 3) { R(ctx, O, x, 11, 3, 9); R(ctx, '#a8743e', x + 1, 12, 1, 8); R(ctx, '#d9c8a0', x + 1, 11, 1, 1); }
      for (let i = 0; i < 9; i++) { const w = 2 + i * 2; R(ctx, O, 16 - w / 2 - 1, 20 + i, w + 2, 1); R(ctx, i % 2 ? '#c9a46a' : '#b88a4a', 16 - w / 2, 21 + i, w, 1); }
      R(ctx, O, 14, 30, 5, 7); R(ctx, '#3e2816', 15, 31, 3, 6);
      R(ctx, O, 26, 0, 1, 12); R(ctx, '#b8322e', 27, 1, 5, 4); R(ctx, '#f2c230', 28, 2, 2, 1);
    },
    (ctx) => DIBUJO.cuartel(ctx),
    // Vapor: cuartel de piedra con chimenea, tubería y engranaje de latón
    (ctx) => {
      sombra(ctx, 1, 37, 31);
      muro(ctx, 2, 16, 28, 21, '#9a8f80', '#6f665a');
      for (let x = 2; x < 30; x += 5) { R(ctx, O, x, 13, 4, 4); R(ctx, '#9a8f80', x + 1, 14, 2, 3); }
      puerta(ctx, 12, 26, 8, 11);
      R(ctx, O, 4, 2, 5, 12); R(ctx, '#8e4a36', 5, 3, 3, 11); R(ctx, '#eef2f4', 3, 0, 6, 3);
      R(ctx, O, 25, 17, 4, 18); R(ctx, '#d8b040', 26, 18, 2, 17);
      engranaje(ctx, 8, 28, 3, '#c8901c');
      R(ctx, O, 26, 0, 1, 14); R(ctx, '#b8322e', 27, 1, 5, 4); R(ctx, '#f2c230', 28, 2, 2, 1);
    },
    // Industrial: nave de ladrillo con tejado en dientes de sierra y gran chimenea
    (ctx) => {
      sombra(ctx, 1, 37, 31);
      muro(ctx, 2, 18, 28, 19, '#9a4a36', '#7a3626');
      for (let y = 20; y < 36; y += 3) R(ctx, '#7a3626', 3, y, 26, 1);
      for (let i = 0; i < 4; i++) { const x = 3 + i * 7; R(ctx, O, x, 9, 8, 10); R(ctx, '#3e4650', x + 1, 12, 6, 6); R(ctx, '#9fe0ff', x + 1, 10, 1, 8); R(ctx, '#3e4650', x + 2, 10, 5, 2); }
      R(ctx, O, 26, 0, 5, 12); R(ctx, '#8e4a36', 27, 1, 3, 11);
      puerta(ctx, 12, 27, 8, 10);
      R(ctx, '#b8322e', 4, 22, 5, 4); R(ctx, '#f2c230', 5, 23, 3, 1);
    },
    // Éter: cuartel metálico con antena y cristal de éter
    (ctx) => {
      sombra(ctx, 1, 37, 31);
      muro(ctx, 2, 16, 28, 21, '#c2cad6', '#8a94a4');
      R(ctx, '#7fe0ff', 3, 20, 26, 1); R(ctx, '#7fe0ff', 3, 33, 26, 1);
      R(ctx, O, 4, 11, 24, 6); R(ctx, '#6a7488', 5, 12, 22, 4);
      puerta(ctx, 12, 26, 8, 11); R(ctx, '#7fe0ff', 13, 27, 6, 1);
      R(ctx, O, 15, 0, 2, 12); R(ctx, '#8a94a4', 15, 1, 1, 11);
      R(ctx, O, 12, 3, 8, 6); R(ctx, '#7fe0ff', 13, 4, 6, 4); R(ctx, '#ffffff', 14, 4, 2, 2);
      R(ctx, '#b8322e', 4, 22, 4, 5); R(ctx, '#f2c230', 5, 23, 2, 1);
    },
  ],
  torre: [
    // Tribal: atalaya de troncos con plataforma de arqueros
    (ctx) => {
      sombra(ctx, 6, 37, 22);
      for (const x of [9, 21]) { R(ctx, O, x - 1, 14, 5, 23); R(ctx, '#8a5a30', x, 14, 3, 22); }
      R(ctx, O, 10, 22, 14, 3); R(ctx, '#a8743e', 11, 23, 12, 1); R(ctx, O, 10, 30, 14, 3); R(ctx, '#a8743e', 11, 31, 12, 1);
      R(ctx, O, 7, 8, 18, 8); R(ctx, '#8a5a30', 8, 9, 16, 6); R(ctx, '#6b4426', 8, 13, 16, 2);
      for (let x = 8; x < 24; x += 4) R(ctx, '#a8743e', x, 9, 1, 5);
      R(ctx, O, 12, 3, 8, 6); R(ctx, '#e0c04a', 13, 4, 6, 4);
      R(ctx, O, 14, 10, 4, 4); R(ctx, '#140e08', 15, 11, 2, 2);
    },
    (ctx) => DIBUJO.torre(ctx),
    // Mosquetes: torre de piedra con aros de latón y bocas de mosquete
    (ctx) => {
      sombra(ctx, 6, 37, 22);
      muro(ctx, 9, 10, 14, 27, '#9a8f80', '#6f665a');
      R(ctx, '#bfb4a3', 10, 11, 3, 25);
      for (const y of [16, 26]) { R(ctx, O, 8, y, 16, 3); R(ctx, '#d8b040', 9, y + 1, 14, 1); }
      for (let x = 7; x < 25; x += 4) { R(ctx, O, x, 5, 3, 6); R(ctx, '#9a8f80', x + 1, 6, 1, 5); }
      R(ctx, O, 7, 9, 18, 2);
      for (const x of [12, 18]) { R(ctx, O, x, 19, 3, 5); R(ctx, '#140e08', x + 1, 20, 1, 3); }
      R(ctx, O, 21, 0, 4, 10); R(ctx, '#8a92a0', 22, 1, 2, 9); R(ctx, '#eef2f4', 20, 0, 5, 2);
    },
    // Fusiles de repetición: torre de ladrillo con casamata de hierro y foco
    (ctx) => {
      sombra(ctx, 6, 37, 22);
      muro(ctx, 9, 12, 14, 25, '#9a4a36', '#7a3626');
      for (let y = 14; y < 36; y += 3) R(ctx, '#7a3626', 10, y, 12, 1);
      R(ctx, O, 6, 5, 20, 9); R(ctx, '#4a525c', 7, 6, 18, 7); R(ctx, '#6a727e', 7, 6, 18, 1);
      for (const x of [9, 14, 19]) { R(ctx, O, x, 8, 4, 3); R(ctx, '#140e08', x + 1, 9, 2, 1); }
      for (const x of [8, 23]) R(ctx, '#c8d0d8', x, 7, 1, 1);
      R(ctx, O, 13, 0, 6, 6); R(ctx, '#fff0a0', 14, 1, 4, 4); R(ctx, '#ffffff', 14, 1, 2, 1);
      R(ctx, O, 14, 24, 4, 8); R(ctx, '#140e08', 15, 25, 2, 6);
    },
    // Éter: aguja metálica con cristal flotante que lanza rayos
    (ctx) => {
      sombra(ctx, 8, 37, 18);
      R(ctx, O, 11, 14, 10, 23); R(ctx, '#c2cad6', 12, 15, 8, 21); R(ctx, '#e6ecf2', 12, 15, 2, 21);
      for (let y = 18; y < 34; y += 5) R(ctx, '#7fe0ff', 12, y, 8, 1);
      R(ctx, O, 9, 12, 14, 4); R(ctx, '#8a94a4', 10, 13, 12, 2);
      R(ctx, O, 12, 1, 8, 9); R(ctx, '#3a8ad8', 13, 2, 6, 7); R(ctx, '#7fe0ff', 14, 3, 4, 5); R(ctx, '#ffffff', 15, 3, 2, 2);
      R(ctx, '#7fe0ff', 8, 5, 3, 1); R(ctx, '#7fe0ff', 21, 5, 3, 1); R(ctx, '#7fe0ff', 7, 7, 2, 1); R(ctx, '#7fe0ff', 23, 7, 2, 1);
    },
  ],
};
export const spriteEra = {} as Record<TipoMejorable, HTMLCanvasElement[]>;
export const casaEra: HTMLCanvasElement[] = [];
export const spriteEd = {} as Record<TipoEd, HTMLCanvasElement>;
export let andamio: HTMLCanvasElement;
/** v0.99.50: edificios rehechos con el kit: un dibujo por era (índice = era - 1) y la boca de su chimenea en cada era. */
export const spriteEdEra: Partial<Record<TipoEd, HTMLCanvasElement[]>> = {};
export const bocaEra: Partial<Record<TipoEd, ([number, number] | null)[]>> = {};
/** v0.99.103b: GRAVEDAD. Banderas y chimeneas sueltas (piezas pequeñas sin tocar el cuerpo del edificio, arriba) caen hasta
 *  apoyarse en el tejado. Devuelve la boca de humo ya corregida. */
export function asentar(c: HTMLCanvasElement, boca: [number, number] | null): [number, number] | null {
  const x = c.getContext('2d')!, W = c.width, H = c.height, im = x.getImageData(0, 0, W, H), d = im.data;
  const on = (i: number) => d[i * 4 + 3] >= 128;
  const lab = new Int32Array(W * H).fill(-1), comps: number[][] = [];
  for (let i = 0; i < W * H; i++) {
    if (lab[i] >= 0 || !on(i)) continue;
    const id = comps.length, st = [i], lista: number[] = []; lab[i] = id;
    while (st.length) { const j = st.pop()!; lista.push(j); const px = j % W, py = (j / W) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = px + dx, ny = py + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const k = ny * W + nx; if (lab[k] < 0 && on(k)) { lab[k] = id; st.push(k); } } }
    comps.push(lista);
  }
  if (comps.length < 2) return boca;
  let main = 0; comps.forEach((q, i) => { if (q.length > comps[main].length) main = i; });
  const copia = new Uint8ClampedArray(d); let nb = boca;
  comps.forEach((q, id) => {
    if (id === main || q.length < 8 || q.length > 60) return;
    const miny = Math.min(...q.map((j) => (j / W) | 0)); if (miny >= 14) return;
    let caida = -1;
    for (let dy = 1; dy <= 14 && caida < 0; dy++) for (const j of q) { const px = j % W, py = ((j / W) | 0) + dy; if (py + 1 >= H) continue; if (lab[py * W + px] === main || lab[(py + 1) * W + px] === main) { caida = dy; break; } }
    if (caida < 1) return;
    for (const j of q) d[j * 4 + 3] = 0;
    for (const j of q) { const px = j % W, py = ((j / W) | 0) + caida, k = (py * W + px) * 4, o = j * 4; d[k] = copia[o]; d[k + 1] = copia[o + 1]; d[k + 2] = copia[o + 2]; d[k + 3] = copia[o + 3]; }
    if (boca && q.some((j) => Math.abs((j % W) - boca[0]) <= 3 && Math.abs(((j / W) | 0) - boca[1]) <= 3)) nb = [boca[0], boca[1] + caida];
  });
  x.putImageData(im, 0, 0);
  return nb;
}
/** v0.99.103: ROTACIÓN. Cada sprite sabe regenerarse visto desde otro lado (la fachada se vuelve a pintar con `lado` y se
 *  compone: trasera = vista en espejo con puerta de servicio; laterales = fachada estrecha con ventana/postigo en lugar de puerta). */
const fuenteRot = new WeakMap<HTMLCanvasElement, (lado: number) => { c: HTMLCanvasElement; boca: [number, number] | null }>();
const cacheRot = new WeakMap<HTMLCanvasElement, ({ c: HTMLCanvasElement; boca: [number, number] | null } | undefined)[]>();
const ESTRECHO = 0.78;
/** v0.99.104b: objetos casi simétricos (fuentes, cañones, torres, estatuas, minas, puertos…): de lado se ven casi igual de anchos;
 *  no se «estrechan» como una casa, solo cambian el sombreado y los detalles. Revisado edificio por edificio. */
const SIMETRICOS = new Set<string>(['plaza_armas', 'fuente', 'parque', 'plaza', 'trampa', 'canon', 'ballesta', 'tesla', 'foso', 'farola', 'estatua', 'coloso', 'faro', 'reloj', 'monumento', 'pozo_eter', 'observatorio', 'fosil', 'hangar', 'nido_dragones', 'corral', 'puerto', 'astillero', 'dique', 'mina', 'mina_carbon', 'mina_cobre', 'mina_yac', 'cantera', 'muralla', 'banos', 'vertedero', 'garaje', 'cementerio', 'torre', 'puesto', 'fundicion', 'aceria', 'colonia', 'trono', 'criadero', 'ganaderia', 'granja', 'pesqueria', 'hipodromo', 'estacion', 'fabrica', 'altar_piedra', 'santuario', 'laberinto', 'fuente_bendita', 'herbolario', 'banos_rituales', 'jardin_sanacion', 'circulo_piedras', 'refugio', 'puerta_ciudad', 'monasterio', 'monolito', 'cripta_heroes', 'nido_sagrado', 'oraculo', 'aduana', 'estandarte_sagrado', 'altar_sacrificio', 'altar_eter', 'pozo_profecias', 'torre_vigilia', 'torre_estrellas']);
let tipoActual = '';
const anchoDe = (lado: number) => (lado === 2 ? 1 : SIMETRICOS.has(tipoActual) ? 0.94 : ESTRECHO);
/** Convierte el dibujo frontal en la vista del lado pedido. Devuelve también dónde queda la boca de humo. */
export function componerLado(frente: HTMLCanvasElement, lado: number, boca: [number, number] | null): { c: HTMLCanvasElement; boca: [number, number] | null } {
  const { c, ctx } = lienzo(ED_W, ED_H);
  const ancho = Math.round(ED_W * anchoDe(lado)), x0 = Math.round((ED_W - ancho) / 2);
  ctx.save();
  if (lado === 2 || lado === 3) { ctx.translate(ED_W, 0); ctx.scale(-1, 1); }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(frente, 0, 0, ED_W, ED_H, lado === 2 ? 0 : (lado === 3 ? ED_W - x0 - ancho : x0), 0, ancho, ED_H);
  ctx.restore();
  if (lado !== 2) { // sombra en el lado que se aleja
    ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(0,0,0,0.16)';
    if (lado === 1) ctx.fillRect(x0 + ancho * 0.62, 0, ancho, ED_H); else ctx.fillRect(0, 0, ED_W - x0 - ancho * 0.62, ED_H);
    ctx.globalCompositeOperation = 'source-over';
  } else { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, 0, ED_W, ED_H); ctx.globalCompositeOperation = 'source-over'; }
  let b: [number, number] | null = null;
  if (boca) { const bx = lado === 2 ? ED_W - boca[0] : lado === 1 ? x0 + boca[0] * anchoDe(lado) : ED_W - x0 - boca[0] * anchoDe(lado); b = [Math.round(bx), boca[1]]; }
  return { c, boca: asentar(c, b) };
}
/** Vista de un sprite del edificio desde el lado `lado` (0 = tal cual). */
export function vistaRot(spr: HTMLCanvasElement, lado: number, boca: [number, number] | null = null): { c: HTMLCanvasElement; boca: [number, number] | null } {
  const l = ((lado % 4) + 4) % 4;
  if (!l) return { c: spr, boca };
  let arr = cacheRot.get(spr); if (!arr) { arr = []; cacheRot.set(spr, arr); }
  if (!arr[l]) { const f = fuenteRot.get(spr); if (!f) tipoActual = ''; arr[l] = f ? f(l) : componerLado(spr, l, boca); }
  return arr[l]!;
}
export const esRehecho = (t: string) => t in spriteEdEra;
/** v0.99.279: el molino de viento (era 1) y el de éter (era 5) con las aspas girando: fotograma `n` (0-5) visto desde `lado`. Null en las otras eras. */
const molinoCache = new Map<string, HTMLCanvasElement>();
export function molinoGira(era: number, lado: number, n: number): HTMLCanvasElement | null {
  const e = Math.max(era, DEF.molino.era ?? 1); if (e !== 1 && e !== 5) return null;
  lado = ((lado % 4) + 4) % 4; n = ((n % 6) + 6) % 6;
  const clave = `${e}${lado}${n}`; let c = molinoCache.get(clave); if (c) return c;
  const l = lienzo(ED_W, ED_H), f = FACHADAS.molino as Fachada, bo = f(l.ctx, { ...mat(e), lado, aspa: n }) ?? null;
  if (lado) { tipoActual = 'molino'; c = componerLado(l.c, lado, bo).c; } else { asentar(l.c, bo); c = l.c; }
  molinoCache.set(clave, c); return c;
}
/** v0.99.381: la casa de cada vecino: 6 formas y colores (fachadasCasas.ts); las de varias plantas cambian de colores. Se pintan la primera vez que salen. */
const casasForma = new Map<number, { c: HTMLCanvasElement; boca: [number, number] | null }>();
export function casaDe(id: number, era: number, pisos: number): { c: HTMLCanvasElement; boca: [number, number] | null } {
  const f = formaCasa(id), e = Math.min(5, Math.max(1, era)), clave = f * 100 + e * 10 + pisos; let r = casasForma.get(clave); if (r) return r;
  if (!f) r = { c: casaPisos[e - 1][pisos - 1], boca: bocaCasaPisos[e - 1][pisos - 1] };
  else {
    const pinta = (ctx: Ctx, lado?: number) => (pisos > 1 ? casaAlta(ctx, matCasa({ ...mat(e), lado }, f), pisos) : casaForma(ctx, { ...mat(e), lado }, f)) ?? null;
    const l = lienzo(ED_W, ED_H); r = { boca: asentar(l.c, pinta(l.ctx)), c: l.c };
    fuenteRot.set(l.c, (lado) => { const l2 = lienzo(ED_W, ED_H), b2 = pinta(l2.ctx, lado); tipoActual = 'casa'; return componerLado(l2.c, lado, b2); });
  }
  casasForma.set(clave, r); return r;
}
/** v0.99.53: casas por era y por plantas: casaPisos[era-1][pisos-1] y la boca de su chimenea. */
export const casaPisos: HTMLCanvasElement[][] = [], bocaCasaPisos: ([number, number] | null)[][] = [];
export const iconoRecurso = {} as Record<Recurso, string>;
/** v0.99.204: iconos 16×16 del panel de la izquierda (habitantes, casas, paciencia) */
export const iconoPanel = {} as Record<'gente' | 'casa' | 'paciencia', string>;
export let iconoCorona = '';

export function crearEdificios() {
  for (const t of Object.keys(DIBUJO) as TipoEd[]) {
    const { c, ctx } = lienzo(ED_W, ED_H);
    DIBUJO[t](ctx);
    spriteEd[t] = c;
  }
  // v0.58: la quinta etapa (Éter) se pinta con la paleta steampunk y lleva tubería, engranajes y manómetro
  const etapa = (f: Dib, i: number) => { const l = lienzo(ED_W, ED_H); if (i === 4) { PAL = PAL_ETER; f(l.ctx); PAL = null; mejoraEter(l.ctx); } else f(l.ctx); return l.c; };
  for (const t of TIPOS_MEJORABLES) { const d = ERA_DIB[t]; if (d) spriteEra[t] = d.map(etapa); }
  CASAS_ERA.forEach((f, i) => casaEra.push(etapa(f, i)));
  // v0.99.50: los rehechos sustituyen a los dibujos viejos (en las eras anteriores a la suya se usa el de su era)
  for (const t of Object.keys(FACHADAS) as TipoEd[]) {
    const base = DEF[t].era ?? 1, lista: HTMLCanvasElement[] = [], bocas: ([number, number] | null)[] = [];
    for (let e = 1; e <= 5; e++) { const l = lienzo(ED_W, ED_H); const bo = asentar(l.c, (FACHADAS[t as TipoRehecho] as Fachada)(l.ctx, mat(Math.max(e, base))) ?? null); lista.push(l.c); bocas.push(bo);
      fuenteRot.set(l.c, (lado) => { const l2 = lienzo(ED_W, ED_H); const b2 = (FACHADAS[t as TipoRehecho] as Fachada)(l2.ctx, { ...mat(Math.max(e, base)), lado }); tipoActual = t; return componerLado(l2.c, lado, b2 ?? null); }); }
    spriteEdEra[t] = lista; bocaEra[t] = bocas; spriteEd[t] = lista[base - 1];
    if (t === 'casa') casaEra.splice(0, 5, ...lista);
    if (t === 'casa') for (let e = 1; e <= 5; e++) { const fila = [lista[e - 1]], bf = [bocas[e - 1]]; for (let p = 2; p <= 4; p++) { const l = lienzo(ED_W, ED_H); bf.push(asentar(l.c, casaAlta(l.ctx, mat(e), p) ?? null)); fila.push(l.c); fuenteRot.set(l.c, (lado) => { const l2 = lienzo(ED_W, ED_H); const b2 = casaAlta(l2.ctx, { ...mat(e), lado }, p); tipoActual = 'casa'; return componerLado(l2.c, lado, b2 ?? null); }); } casaPisos[e - 1] = fila; bocaCasaPisos[e - 1] = bf; }
    else if ((TIPOS_MEJORABLES as string[]).includes(t)) spriteEra[t as TipoMejorable] = lista;
  }
  const { c, ctx } = lienzo(ED_W, ED_H);
  sombra(ctx, 2, 37, 30);
  R(ctx, '#c9a46a', 3, 30, 26, 6);
  for (const x of [3, 15, 27]) R(ctx, '#7d5230', x, 12, 2, 25);
  for (const y of [12, 21]) R(ctx, '#7d5230', 3, y, 26, 2);
  for (let i = 0; i < 6; i++) R(ctx, '#5a3a22', 5 + i * 4, 14 + i * 1.2, 2, 2);
  R(ctx, '#d6ccbc', 8, 31, 6, 4); R(ctx, '#b07a44', 18, 32, 8, 2);
  andamio = c;

  // v0.99.204: iconos de recursos a 16×16 (antes 8×8) para que se entienda qué es cada uno
  const ICONOS: Record<Recurso, [string[], Record<string, string>]> = {
    comida: [["................", "....oooo........", "...oMMMMoo......", "..oMmMMMMMo.....", ".oMmMMMMMMMo....", ".oMMMMMMMMMo....", ".oMMMMMMMMDo....", ".oMMMMMMMDDo....", "..oMMMMMDDo.....", "...oDDDDDoBo....", "....oooooBWBo...", ".........oBWBoo.", "..........oBWWBo", "..........oBWWBo", "...........oBBo.", "............oo.."], {"o": "#3a1e0c", "M": "#c0642e", "m": "#e89a5a", "D": "#8a3e1a", "B": "#d8cdb4", "W": "#fbf6e8"}],
    madera: [["................", ".oooooooooooooo.", "oLLLobbbbbbbbbbo", "oLlLLobBbbbbbBbo", "oLLlLobbbbbbbbbo", "oLlLLobbbBbbbbbo", "oLLLobbbbbbbbbbo", ".oooooooooooooo.", ".oooooooooooooo.", "oLLLobbbbbbbbbbo", "oLlLLobbbbBbbbbo", "oLLlLobbBbbbbbbo", "oLlLLobbbbbbBbbo", "oLLLobbbbbbbbbbo", ".oooooooooooooo.", "................"], {"o": "#3e2816", "b": "#a8743e", "B": "#7d5230", "L": "#e8c48a", "l": "#b8844a"}],
    piedra: [["................", "................", ".....oooooo.....", "....oLLLLLlo....", "....oLlllllo....", "....oDDDDDDo....", "..oooooooooooo..", ".oLLLLlooLLLLlo.", ".oLllllooLllllo.", ".oDDDDDooDDDDDo.", "oooooooooooooooo", "oLLLLloLLLLLloLo", "oLlllloLlllllolo", "oDDDDDoDDDDDDoDo", "oooooooooooooooo", "................"], {"o": "#3a3229", "L": "#e4dccc", "l": "#b8ac9a", "D": "#7e7264"}],
    hierro: [["................", "................", "................", ".....oooooooo...", "....oLLLLLLLLo..", "...oLLllllllDo..", "..oLllllllllDo..", ".ooooooooooooo..", ".oLLLLLLLLo.....", "oLLllllllLLo....", "oLllllllllDDo...", "oDDDDDDDDDDDo...", "oddddddddddddo..", "oooooooooooooo..", "................", "................"], {"o": "#1e2228", "L": "#eef2f6", "l": "#a9b0bb", "D": "#6a7280", "d": "#4a525e"}],
    carbon: [["................", "................", ".......ooo......", "......oKkKo.....", ".....oKKKkKo....", "...oooKKKKKo....", "..oKkKoKKKooo...", "..oKKKKoooKkKo..", ".oKKkKKKoKKKKKo.", ".oKKKKKKoKKkKKo.", "oKkKKKKoKKKKKKKo", "oKKKKkKoKKKkKKKo", "oKKKKKKKKKKKKKKo", ".oooooooooooooo.", "................", "................"], {"o": "#000000", "K": "#2e2a26", "k": "#6a6460"}],
    cobre: [["................", "................", "......oooo......", ".....oCCCCo.....", "....oCcCCCDo....", "...oCccCCCCDo...", "..oCCcCCCCCDDo..", "..oCCCCCCCCCDo..", ".ooCCCCCCCCDDoo.", "oRRoCCCCCCDDoRRo", "oRrRooooooooRrRo", "oRRRRRrRRRRRRRRo", "oRrRRRRRRRrRRRRo", ".oooooooooooooo.", "................", "................"], {"o": "#3a1a08", "C": "#d8783a", "c": "#f8c08a", "D": "#9a4a22", "R": "#8a7a68", "r": "#b0a090"}],
    laton: [["................", "......oooo......", "..oo..oYYo..oo..", ".oYYooYyyYooYYo.", ".oYyyyyyyyyyyYo.", "..oyyyyyyyyyyo..", ".ooyyyoooooyyyoo", "oYyyyo.....oyyyo", "oYyyyo.....oyyDo", ".ooyyyoooooyyDoo", "..oyyyyyyyyyDo..", ".oYyyyyyyyyyDDo.", ".oYDooYyyDooDDo.", "..oo..oDDo..oo..", "......oooo......", "................"], {"o": "#4a3410", "Y": "#fff0a0", "y": "#d8b040", "D": "#a8801c"}],
    acero: [["................", "................", "oooooooooooooooo", "oLLLLLLLLLLLLLLo", "olllllllllllllDo", "ooooooLlDoooooo.", ".....oLlDo......", ".....oLlDo......", ".....oLlDo......", ".....oLlDo......", "ooooooLlDoooooo.", "oLLLLLLLLLLLLLLo", "olllllllllllllDo", "oooooooooooooooo", "................", "................"], {"o": "#1e242c", "L": "#dce6f0", "l": "#8a9aac", "D": "#5a6676"}],
    eter: [[".......oo.......", "......oWAo......", ".....oWaaAo.....", "....oWaaaaAo....", "...oAaWaaaaAo...", "...oAaaaaaaAo...", "..oAaaaaaaaaAo..", "..oAaWaaaaaaAo..", "..oAaaaaaaaaAo..", "...oAaaaaaaAo...", "...oAaaaaaaAo...", "....oAaaaaAo....", ".....oAaaAo.....", "......oAAo......", ".......oo.......", "................"], {"o": "#1a2a4a", "A": "#3a8ad8", "a": "#7fe0ff", "W": "#ffffff"}],
    oro: [["................", "......oooooo....", ".....oYYYYyCo...", ".....oyyyyyyo...", ".....oCCCCCCo...", "....oooooooooo..", "...oYYYYYyyyCo..", "...oyyyyyyyyyo..", "..ooCCCCCCCCCo..", ".oYYYYYYyyyCoo..", ".oyyyyyyyyyyyo..", ".oCCCCCCCCCCCo..", ".oYYYYYyyyyyCo..", ".oyyyyyyyyyyyo..", ".oCCCCCCCCCCCo..", ".ooooooooooooo.."], {"o": "#6a4a10", "Y": "#fff0a0", "y": "#f2c230", "C": "#c8901c"}],
  };
  for (const r of Object.keys(ICONOS) as Recurso[]) iconoRecurso[r] = arte(...ICONOS[r]).toDataURL();
  const PANEL: Record<'gente' | 'casa' | 'paciencia', [string[], Record<string, string>]> = {
    gente: [["................", ".....oooo.......", "....oSSSSo......", "....oSeSeo......", "....oSSSSo......", ".....oSSo..oooo.", "...oooooooooSSSo", "..oRRRRRRooSeSeo", ".oRRrRRRRRooSSo.", ".oRRrRRRRRoBBBBo", ".oSoRRRRRoBBbBBo", ".oSoRRRRRoBbBBBo", "...oNNNNNoBBBBBo", "...oNooNNooNNNo.", "...oNo.oNo.oNo..", "...ooo.ooo.ooo.."], {"o": "#2a1a0c", "S": "#e8b890", "e": "#2a1a0c", "R": "#b8402e", "r": "#e07050", "B": "#3f6ea8", "b": "#86b4dc", "N": "#6a4a2a"}],
    casa: [["................", ".......oo.......", "......oRRo..oo..", ".....oRRRRo.oSo.", "....oRRrRRRooSo.", "...oRRrRRRRRRSo.", "..oRRRRRRRrRRRo.", ".oRRRRRRRRRRRRRo", "oooooooooooooooo", ".oWWWWWWWWWWWWo.", ".oWooWWWWWooWWo.", ".oWoBWWnnWoBWWo.", ".oWooWWnnWooWWo.", ".oWWWWWnnWWWWWo.", ".oooooooooooooo.", "................"], {"o": "#3a1e0c", "R": "#a8402a", "r": "#d4664a", "W": "#efe2c2", "B": "#86b4dc", "n": "#7a5230", "S": "#8a8a92"}],
    paciencia: [[".......oo.......", "......oYYo......", ".......oo.......", ".oooooooooooooo.", ".oYYYYYYYYYYYYo.", ".ooo...oo...ooo.", ".oYo...oo...oYo.", "oYoYo..oo..oYoYo", "oY.Yo..oo..oY.Yo", "oYYYo..oo..oYYYo", ".ooo...oo...ooo.", ".......oo.......", ".....oooooo.....", "....oYYYYYYo....", "....oooooooo....", "................"], {"o": "#4a3410", "Y": "#d8b040"}],
  };
  for (const k of Object.keys(PANEL) as (keyof typeof PANEL)[]) iconoPanel[k] = arte(...PANEL[k]).toDataURL();
  { const hd = crearIconosRecursos(); for (const r of Object.keys(iconoRecurso) as Recurso[]) if (hd[r]) iconoRecurso[r] = hd[r]; for (const k of Object.keys(iconoPanel) as (keyof typeof PANEL)[]) if (hd[k]) iconoPanel[k] = hd[k]; } // v0.99.273: a 32x32
  iconoCorona = arte(['........', 'o..o..o.', 'oYoYoYo.', 'oYYYYYo.', 'oYrYrYo.', 'oCCCCCo.', 'ooooooo.', '........'], { o: '#6a4a10', Y: '#f2c230', C: '#c8901c', r: '#b8322e' }).toDataURL();
}
