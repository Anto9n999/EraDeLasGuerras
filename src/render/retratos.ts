/** v0.99.126: retratos en pixel art grande (64×64) para los personajes de las historias que te hablan. Se generan por
 *  capas (fondo, hombros, cuello, cabeza con sombreado, ojos, pelo y complementos) a partir de una ficha por personaje. */
import type { Emocion } from '../juego/emociones';
import { arteListo, hayCapasRey, hayRetrato, pintarRetrato, T } from './arte';
import { claveRey, reyActual } from './retratoRey';
export type Peinado = 'largo' | 'corto' | 'mono' | 'trenza' | 'calvo' | 'melena' | 'capucha' | 'rizos' | 'coleta'
  /** v0.99.146: peinados de las protagonistas */ | 'recogido' | 'dobleMono' | 'ondas' | 'trenzaCorona';
export type Torso = 'vestido' | 'armadura' | 'tunica' | 'uniforme' | 'capa' | 'harapos' | /** v0.99.146 */ 'gala';
export type Extra = 'corona' | 'tiara' | 'casco' | 'cicatriz' | 'barba' | 'bigote' | 'escamas' | 'cuernos' | 'monoculo' | 'gafas'
  | 'engranaje' | 'velo' | 'flor' | 'pendientes' | 'pluma' | 'tricornio' | 'copa' | 'ojera' | 'pintura' | 'collar' | 'rayo' | 'llave' | 'arrugas' | 'parche';
export interface Ficha {
  piel: string; pelo: string; ojos: string; ropa: string; ropa2: string; fondo: string;
  peinado: Peinado; torso: Torso; extras?: Extra[]; especie?: 'humano' | 'saurio' | 'automata' | 'topo' /* topo + reptil + hormiga */; mujer?: boolean;
  /** v0.99.144: rasgos de las caras procedurales (consortes de la corte: chicas corrientes) */
  rasgos?: Rasgos;
  /** v0.99.144: protagonista de una historia: marco dorado (son únicas) */
  unica?: boolean;
  /** v0.99.170: princesa del norte (el siguiente tier): marco de plata y hielo, fondo de su reino, tocado y vestido más ricos */
  norte?: 'escarcha' | 'mamut' | 'aurora' | 'colmillo' | /** v0.99.332: la princesa arcana del subsuelo */ 'arcana';
  /** v0.99.245: gente mayor (los padres del Rey): frente surcada, patas de gallo, bolsas, surcos de la nariz y mejillas hundidas */
  viejo?: boolean;
  /** v0.99.257: hijos e hijas del Rey (18 años): cara más pequeña y redonda, ojos con más brillo, colorete y boca pequeña */
  joven?: boolean;
}
export interface Rasgos { ancho: number; alto: number; pecas: boolean; lunar: 0 | 1 | 2; colorete: number; cejaGruesa: boolean; bocaAncha: boolean; ojosJuntos: boolean; panuelo?: string; diadema?: string; fondo2: string }

const cache = new Map<string, HTMLCanvasElement>();
const hx = (h: string) => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const tono = (h: string, f: number) => '#' + hx(h).map((v) => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))))).map((v) => v.toString(16).padStart(2, '0')).join('');

/** Marco del retrato según quién sea (plata y hielo, oro y amatista, dorado de protagonista o uno sencillo). */
function marcoRetrato(g: CanvasRenderingContext2D, f: Ficha, S: number) {
  const nt = f.norte, cx = 32, R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, px = (x: number, y: number, col: string) => R(col, x, y, 1, 1);
  // marco (las protagonistas de las historias, dorado con esquinas: son únicas)
  if (nt) { // v0.99.170: marco de plata y hielo con gemas de su reino y una coronita arriba
    const gem = nt === 'escarcha' ? '#5ac8ff' : nt === 'mamut' ? '#ff8a2a' : nt === 'aurora' ? '#7affc8' : nt === 'arcana' ? '#ff8ad8' : '#9ad8ff';
    if (nt === 'arcana') { // marco de oro y amatista, el mejor de todos
      g.strokeStyle = '#5a2a6a'; g.lineWidth = 4; g.strokeRect(2, 2, S - 4, S - 4); g.strokeStyle = '#f2c230'; g.lineWidth = 1; g.strokeRect(1.5, 1.5, S - 3, S - 3); g.strokeStyle = '#fff3a0'; g.strokeRect(3.5, 3.5, S - 7, S - 7);
      for (const [a, b] of [[0, 0], [S - 7, 0], [0, S - 7], [S - 7, S - 7]]) { R('#5a2a6a', a, b, 7, 7); R('#f2c230', a + 1, b + 1, 5, 5); R('#a87aff', a + 2, b + 2, 3, 3); px(a + 2, b + 2, '#ffffff'); }
      for (let a = 9; a < S - 9; a += 6) { const col = ['#ff8ad8', '#a87aff', '#7ac8ff'][(a / 6) % 3 | 0]; R(col, a, 1, 2, 2); R(col, a, S - 3, 2, 2); R(col, 1, a, 2, 2); R(col, S - 3, a, 2, 2); }
      return;
    }
    g.strokeStyle = '#3a4a6a'; g.lineWidth = 4; g.strokeRect(2, 2, S - 4, S - 4); g.strokeStyle = '#e8f4ff'; g.lineWidth = 1; g.strokeRect(1.5, 1.5, S - 3, S - 3); g.strokeStyle = '#a8c0d8'; g.strokeRect(3.5, 3.5, S - 7, S - 7);
    for (const [a, b] of [[0, 0], [S - 7, 0], [0, S - 7], [S - 7, S - 7]]) { R('#3a4a6a', a, b, 7, 7); R('#e8f4ff', a + 1, b + 1, 5, 5); R(gem, a + 2, b + 2, 3, 3); px(a + 2, b + 2, '#ffffff'); }
    for (const a of [S / 2 - 1, 15, S - 17]) { R(gem, a, 1, 2, 2); R(gem, a, S - 3, 2, 2); R(gem, 1, a, 2, 2); R(gem, S - 3, a, 2, 2); }
    R('#3a4a6a', cx - 6, 0, 12, 4); R('#e8f4ff', cx - 5, 1, 10, 2); for (let k = 0; k < 3; k++) px(cx - 4 + k * 4, 0, '#ffffff'); px(cx, 2, gem);
    return;
  }
  if (f.unica) { g.strokeStyle = '#8a6a1a'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, S - 3, S - 3); g.strokeStyle = '#f2c230'; g.lineWidth = 1; g.strokeRect(1.5, 1.5, S - 3, S - 3);
    for (const [a, b] of [[0, 0], [S - 5, 0], [0, S - 5], [S - 5, S - 5]]) { R('#f2c230', a, b, 5, 5); R('#fff3a0', a + 1, b + 1, 2, 2); R('#a87a1a', a + 3, b + 3, 1, 1); } }
  else { g.strokeStyle = tono(f.fondo, -0.5); g.lineWidth = 2; g.strokeRect(1, 1, S - 2, S - 2); }
}

export function retrato(f: Ficha, clave?: string, emo: Emocion = 'normal'): HTMLCanvasElement {
  if ((clave === 'rey' || clave === 'saga:rey') && hayCapasRey()) { // v0.99.436: el Rey sale con el aspecto que le ha puesto el jugador
    const kr = 'rey:' + claveRey(), y = cache.get(kr); if (y) return y; const z = reyActual(); if (z) { const q = z.getContext('2d')!; q.setTransform(T / 64, 0, 0, T / 64, 0, 0); marcoRetrato(q, f, 64); q.setTransform(1, 0, 0, 1, 0, 0); cache.set(kr, z); return z; }
  }
  const conArte = !!clave && hayRetrato(clave), k = (clave ?? JSON.stringify(f)) + (emo === 'normal' ? '' : '#' + emo) + (conArte && !arteListo() ? '~' : ''); const ya = cache.get(k); if (ya) return ya;
  const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d')!;
  if (conArte && arteListo()) { c.width = c.height = T; pintarRetrato(g, clave!, emo); g.setTransform(T / S, 0, 0, T / S, 0, 0); marcoRetrato(g, f, S); g.setTransform(1, 0, 0, 1, 0, 0); cache.set(k, c); return c; }
  const px = (x: number, y: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  /** Elipse rellena; `col` puede depender de la posición (sombreado). */
  const elipse = (cx: number, cy: number, rx: number, ry: number, col: string | ((x: number, y: number) => string | null)) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const t = 1 - ((y + 0.5 - cy) / ry) ** 2; if (t < 0) continue;
      const w = rx * Math.sqrt(t);
      for (let x = Math.round(cx - w); x < Math.round(cx + w); x++) { const cc = typeof col === 'string' ? col : col(x, y); if (cc) px(x, y, cc); }
    }
  };
  const ex = new Set(f.extras ?? []), top = f.especie === 'topo', sau = f.especie === 'saurio' || top, aut = f.especie === 'automata';
  const piel = f.piel, pielS = tono(piel, -0.22), pielL = tono(piel, 0.18), pielO = tono(piel, -0.4);
  const pelo = f.pelo, peloS = tono(pelo, -0.3), peloL = tono(pelo, 0.25);
  const ropa = f.ropa, ropaS = tono(ropa, -0.3), ropaL = tono(ropa, 0.22);
  // fondo: degradado vertical con viñeta
  for (let y = 0; y < S; y++) R(tono(f.fondo, 0.12 - y / S * 0.45), 0, y, S, 1);
  for (let r = 26; r > 8; r -= 3) elipse(32, 28, r, r, tono(f.fondo, 0.05 + (26 - r) * 0.008));
  const nt = f.norte;
  if (nt === 'escarcha') for (const [a, b] of [[8, 10], [54, 8], [6, 34], [57, 30], [14, 22], [50, 20]]) { R('#ffffff', a - 2, b, 5, 1); R('#ffffff', a, b - 2, 1, 5); px(a, b, '#9ad8ff'); px(a - 1, b - 1, '#dff4ff'); px(a + 1, b + 1, '#dff4ff'); }
  if (nt === 'mamut') { for (let k = 0; k < 14; k++) px((k * 23 + 5) % 64, (k * 17 + 7) % 40, k % 2 ? '#ffd060' : '#ff8a3a'); for (let x = 0; x < 64; x++) { const h = 6 + Math.round(Math.sin(x / 7) * 2 + Math.sin(x / 3) * 1); R(tono(f.fondo, -0.25), x, 64 - h - 14, 1, h); } }
  if (nt === 'aurora') { for (const [y0, col, am] of [[6, '#3affa8', 3], [12, '#c8a0ff', 2], [17, '#7affc8', 2]] as [number, string, number][]) for (let x = 0; x < 64; x++) { const y = Math.round(y0 + Math.sin(x / 6 + y0) * am); R(tono(col, -0.45), x, y + 1, 1, 4); px(x, y, col); } for (let k = 0; k < 16; k++) px((k * 29 + 3) % 64, (k * 13 + 22) % 44, '#ffffff'); }
  if (nt === 'arcana') { // v0.99.332: salón arcano: cristales rosas, morados y azules y runas flotantes
    for (const [a, h, col] of [[4, 22, '#ff8ad8'], [10, 14, '#a87aff'], [52, 26, '#7ac8ff'], [58, 16, '#ff8ad8'], [46, 12, '#a87aff']] as [number, number, string][]) for (let k = 0; k < h; k++) { const w = Math.max(1, 4 - Math.floor(k * 4 / h)); R(tono(col, -0.35), a - w, 46 - k, w * 2 + 1, 1); R(col, a - w + 1, 46 - k, w, 1); px(a, 46 - h + 1, '#ffffff'); }
    for (let k = 0; k < 14; k++) { const x = (k * 37 + 6) % 60 + 2, y = (k * 23 + 5) % 34 + 2; px(x, y, k % 3 ? '#e8d8ff' : '#ffffff'); if (k % 4 === 0) { px(x + 1, y, '#c8a0ff'); px(x, y + 1, '#c8a0ff'); } }
  }
  if (nt === 'colmillo') { elipse(50, 12, 9, 9, '#c8d0e8'); elipse(50, 12, 8, 8, '#eef2ff'); elipse(47, 10, 2, 2, '#d0d8ea'); elipse(53, 15, 2, 1.5, '#d0d8ea'); for (let k = 0; k < 12; k++) px((k * 19 + 2) % 40, (k * 11 + 3) % 30, '#ffffff'); for (let x = 0; x < 64; x += 5) for (let y = 0; y < 9; y++) R(tono(f.fondo, -0.4), x + 2 - Math.floor(y / 3), 36 + y, 1 + Math.floor(y / 3) * 2, 1); }
  const ra = f.rasgos, cx = 32, cy = 27, rx = (sau ? 12 : 11) + (ra?.ancho ?? 0) - (f.joven ? 1 : 0), ry = (sau ? 12 : 13) + (ra?.alto ?? 0) - (f.joven ? 2 : 0);
  if (ra) { // v0.99.144: fondo sencillo de habitación (pared y zócalo), nada de aureolas
    R(ra.fondo2, 0, 0, S, S); R(tono(ra.fondo2, -0.18), 0, 44, S, S - 44); R(tono(ra.fondo2, 0.12), 0, 43, S, 1);
    for (let y = 0; y < 44; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < S; x += 8) px(x, y + 3, tono(ra.fondo2, -0.08));
  }
  // pelo de detrás
  if (f.peinado === 'ondas') { // v0.99.146: melena larga ondulada, con volumen
    elipse(cx, cy + 2, 17, 16, (x, y) => ((x + y) % 6 === 0 ? peloL : (x + y) % 5 === 0 ? peloS : pelo));
    for (let y = cy + 8; y < 60; y++) { const o = Math.round(Math.sin(y / 2.2) * 1.5), w = 17 - (y - cy - 8) * 0.1; R(pelo, Math.round(cx - w) + o, y, 6, 1); R(peloS, Math.round(cx + w - 6) - o, y, 6, 1); if (y % 4 === 0) { px(Math.round(cx - w) + o + 2, y, peloL); px(Math.round(cx + w - 3) - o, y, peloL); } }
  }
  if (f.peinado === 'largo' || f.peinado === 'trenza' || f.peinado === 'melena' || f.peinado === 'rizos') {
    const ancho = f.peinado === 'melena' ? 17 : f.peinado === 'rizos' ? 15 : 14;
    elipse(cx, cy + 1, ancho, 15, (x, y) => ((x + y) % 5 === 0 ? peloS : pelo));
    if (f.peinado !== 'trenza') for (let y = cy + 8; y < 54; y++) { const w = ancho - (y - cy - 8) * 0.12; R(pelo, Math.round(cx - w), y, 5, 1); R(peloS, Math.round(cx + w - 5), y, 5, 1); }
  }
  if (f.peinado === 'capucha') elipse(cx, cy + 1, 16, 17, ropaS);
  if (nt === 'mamut') { elipse(cx, cy + 2, 18, 19, (x, y) => ((x * 3 + y * 5) % 7 === 0 ? '#c8b898' : (x + y) % 4 === 0 ? '#f8f0e0' : '#e8dcc0')); for (const sx of [-1, 1]) elipse(cx + sx * 13, cy - 15, 4, 5, (x, y) => ((x + y) % 3 ? '#e8dcc0' : '#c8b898')); }
  if (nt === 'colmillo') { elipse(cx, cy + 4, 17, 18, (x, y) => ((x * 2 + y) % 6 === 0 ? '#a8b0bc' : (x + y) % 5 === 0 ? '#f4f6fa' : '#d8dee6')); for (let y = cy + 8; y < 60; y++) { R(y % 3 ? '#d8dee6' : '#a8b0bc', cx - 18 + Math.round(Math.sin(y / 3)), y, 5, 1); R(y % 3 ? '#c8d0d8' : '#98a0ac', cx + 13 - Math.round(Math.sin(y / 3)), y, 5, 1); } }
  // hombros y torso
  elipse(cx, 66, 27, 20, (x) => (x > cx + 12 ? ropaS : x < cx - 16 ? ropaL : ropa));
  if (f.torso === 'armadura') {
    if (f.unica) elipse(cx, 66, 29, 21, (x, y) => (Math.abs(x - cx) > 18 || y > 61 ? (x > cx ? ropaS : ropa) : null)); // capa detrás
    elipse(cx - 15, 51, 9, 6, (x) => (x < cx - 18 ? '#e8e8f0' : '#a8acb8')); elipse(cx + 15, 51, 9, 6, (x) => (x > cx + 18 ? '#6a6e7a' : '#a8acb8'));
    R('#8a8e9a', cx - 9, 52, 18, 12); R('#c8ccd8', cx - 9, 52, 18, 2); R(f.ropa2, cx - 2, 54, 4, 10);
    if (f.unica) { for (const sx of [-1, 1]) { for (let k = 0; k < 12; k++) px(cx + sx * (8 + k), 47 + Math.round(Math.abs(k - 6) * 0.35), f.ropa2); elipse(cx + sx * 15, 51, 2, 2, tono(f.ropa2, 0.3)); }
      elipse(cx, 57, 3, 3, f.ropa2); px(cx, 57, '#ffffff'); for (let x = cx - 8; x <= cx + 8; x += 2) px(x, 63, f.ropa2); }
  } else if (f.torso === 'gala') { // v0.99.146: vestido de gala, hombros descubiertos, mangas abullonadas y bordado
    for (let y = 44; y < 56; y++) { const w = 16 - Math.max(0, y - 50) * 0.5; R(piel, Math.round(cx - w), y, Math.round(w * 2), 1); }
    R(pielS, cx - 16, 52, 32, 1);
    elipse(cx, 70, 22, 16, (x) => (x > cx + 10 ? ropaS : x < cx - 12 ? ropaL : ropa));
    for (const sx of [-1, 1]) elipse(cx + sx * 19, 56, 7, 5, (x, y) => ((x + y) % 3 === 0 ? tono(f.ropa2, -0.1) : f.ropa2));
    for (let x = cx - 16; x <= cx + 16; x++) { const y = 54 + Math.round(((x - cx) / 16) ** 2 * 2); px(x, y, f.ropa2); if ((x - cx) % 3 === 0) px(x, y + 2, tono(f.ropa2, 0.3)); }
    R(f.ropa2, cx - 1, 56, 2, 8); for (let y = 57; y < 64; y += 3) { px(cx - 3, y, tono(f.ropa2, 0.3)); px(cx + 2, y, tono(f.ropa2, 0.3)); }
    if (!ex.has('collar')) { for (let x = cx - 6; x <= cx + 6; x++) px(x, 47 + Math.round(((x - cx) / 6) ** 2 * -2 + 2), '#e8e0f0'); elipse(cx, 49, 1.5, 1.5, f.ropa2); }
  } else if (f.torso === 'vestido') {
    for (let y = 46; y < 58; y++) { const w = Math.max(0, 8 - (y - 46) * 0.7); R(piel, Math.round(cx - w), y, Math.round(w * 2), 1); }
    for (let x = cx - 14; x < cx + 14; x++) { const y = 46 + Math.round(Math.abs(x - cx) * 0.15); px(x, y + 12 - Math.round(Math.max(0, 8 - Math.abs(x - cx)) * 1.4), f.ropa2); }
    R(f.ropa2, cx - 20, 58, 40, 1);
  } else if (f.torso === 'uniforme') {
    R(f.ropa2, cx - 6, 47, 12, 17); R(ropa, cx - 1, 47, 2, 17); for (let y = 50; y < 64; y += 4) { px(cx - 4, y, '#e8c84a'); px(cx + 3, y, '#e8c84a'); }
    R('#e8c84a', cx - 22, 49, 8, 2); R('#e8c84a', cx + 14, 49, 8, 2);
  } else if (f.torso === 'capa') {
    elipse(cx, 66, 29, 21, (x, y) => (Math.abs(x - cx) > 10 || y > 60 ? (x > cx ? ropaS : ropa) : null)); R(f.ropa2, cx - 4, 47, 8, 3); px(cx, 48, '#e8c84a');
  } else if (f.torso === 'tunica') {
    for (let y = 46; y < 64; y++) { px(cx - 7 + Math.floor((y - 46) / 3), y, f.ropa2); px(cx + 6 - Math.floor((y - 46) / 3), y, f.ropa2); }
  } else if (f.torso === 'harapos') {
    for (let x = cx - 24; x < cx + 24; x += 3) R(ropaS, x, 58 + (x % 2), 2, 6); R(ropaL, cx - 10, 48, 4, 3);
  }
  if (ex.has('collar')) for (let x = cx - 7; x <= cx + 7; x++) px(x, 46 + Math.round(((x - cx) / 7) ** 2 * -3 + 3), '#e8c84a');
  if (ex.has('engranaje')) { elipse(cx + 4, 56, 5, 5, '#c8963a'); elipse(cx + 4, 56, 2, 2, '#ff6a4a'); for (const [a, b] of [[0, -6], [0, 5], [-6, 0], [5, 0]]) R('#a87a2a', cx + 4 + a, 56 + b, 2, 2); }
  if (ex.has('llave')) { R('#e8c84a', cx - 1, 50, 2, 9); R('#e8c84a', cx - 3, 49, 6, 2); R('#e8c84a', cx + 1, 56, 3, 1); }
  if (nt) { // v0.99.170: bordados y joyas del siguiente tier
    const g2 = f.ropa2, gL = tono(g2, 0.4), gem = nt === 'escarcha' ? '#5ac8ff' : nt === 'mamut' ? '#ff8a2a' : nt === 'aurora' ? '#7affc8' : '#9ad8ff';
    for (let x = cx - 20; x <= cx + 20; x += 4) { const y = 62 - Math.round(Math.abs(x - cx) * 0.1); px(x, y, g2); px(x + 1, y - 1, gL); px(x + 2, y, g2); } // cenefa bordada abajo
    for (const sx of [-1, 1]) { const ox = cx + sx * 9; elipse(ox, 59, 2, 2, g2); px(ox, 59, gem); for (let k = 0; k < 4; k++) px(ox + sx * (k + 2), 58 - (k % 2), gL); }
    if (nt === 'arcana') { for (let x = cx - 22; x <= cx + 22; x += 3) { const y = 49 + Math.round(((x - cx) / 22) ** 2 * 5); px(x, y, '#fff4c0'); px(x + 1, y, '#ff8ad8'); } elipse(cx, 52, 3, 3, '#f2c230'); elipse(cx, 52, 2, 2, '#7ac8ff'); px(cx - 1, 51, '#ffffff'); for (const sx of [-1, 1]) { R('#fff4c0', cx + sx * 15 - 1, 47, 3, 1); R('#ff8ad8', cx + sx * 15, 48, 1, 3); } for (let k = 0; k < 8; k++) px(cx - 14 + k * 4, 57 + (k % 2), '#ffffff'); } // collar de oro con gemas, hombreras y bordados de perlas
    if (nt === 'escarcha') for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const x = cx + sx * (16 + k * 2), h = 4 + (k % 2) * 3; R('#1a2a44', x - 1, 51 - h, 3, h + 1); R('#dff6ff', x, 51 - h, 1, h); px(x, 51 - h, '#ffffff'); }
    if (nt === 'mamut') { for (let x = cx - 17; x <= cx + 17; x++) { const y = 53 + Math.round(((x - cx) / 17) ** 2 * 2); px(x, y, x % 2 ? '#f8f0e0' : '#e8dcc0'); px(x, y + 1, (x + 1) % 3 ? '#e8dcc0' : '#c8b898'); } }
    if (nt === 'aurora') for (const [a, b] of [[-12, 57], [-6, 61], [6, 60], [12, 56], [0, 62], [-15, 61], [15, 61]]) { px(cx + a, b, '#ffffff'); px(cx + a - 1, b, tono(gem, -0.2)); px(cx + a + 1, b, tono(gem, -0.2)); }
    if (nt === 'colmillo') for (const sx of [-1, 1]) { elipse(cx + sx * 17, 52, 8, 5, (x, y) => ((x + y) % 3 === 0 ? '#a8b0bc' : '#e8eef4')); for (let k = 0; k < 3; k++) R('#f4f0d8', cx + sx * (12 + k * 3), 55, 1, 3); }
    // collar de gala con colgante
    for (let x = cx - 7; x <= cx + 7; x++) px(x, 46 + Math.round(((x - cx) / 7) ** 2 * -3 + 3), x % 2 ? '#e8e0f0' : g2);
    R(tono(gem, -0.4), cx - 2, 49, 4, 4); R(gem, cx - 1, 49, 2, 3); px(cx - 1, 49, '#ffffff'); px(cx, 53, g2);
  }
  // cuello
  R(aut ? '#5a5a62' : pielS, cx - 4, cy + 10, 8, 9); R(aut ? '#6a6a72' : piel, cx - 4, cy + 10, 5, 9);
  if (aut) for (let y = cy + 11; y < cy + 19; y += 2) R('#3a3a42', cx - 4, y, 8, 1);
  // cabeza
  const colCara = (x: number, y: number) => {
    const dx = (x - cx) / rx, dy = (y - cy) / ry;
    if (dx > 0.5 || dy > 0.72) return pielS;
    if (dx < -0.45 && dy < 0.2) return pielL;
    return piel;
  };
  elipse(cx, cy, rx, ry, colCara);
  if (sau && !top) { elipse(cx + 2, cy + 7, 9, 6, (x) => (x > cx + 6 ? pielS : piel)); R(pielO, cx + 3, cy + 7, 2, 1); R(pielO, cx + 8, cy + 7, 1, 1); for (let x = cx - 5; x < cx + 10; x++) px(x, cy + 11, pielO); }
  if (aut) { for (let y = cy - 10; y < cy + 12; y += 5) for (let x = cx - 9; x < cx + 9; x += 6) px(x, y, tono(piel, -0.45)); R(tono(piel, -0.4), cx - rx + 1, cy, rx * 2 - 2, 1); }
  // orejas
  if (!sau && f.peinado !== 'capucha') { elipse(cx - rx, cy + 1, 2, 3, pielS); elipse(cx + rx, cy + 1, 2, 3, pielS); if (ex.has('pendientes')) { R('#e8c84a', cx - rx - 1, cy + 4, 2, 2); R('#e8c84a', cx + rx - 1, cy + 4, 2, 2); } }
  if (ex.has('escamas') || sau) for (let y = cy - 9; y < cy + 6; y += 3) for (let x = cx - 9 + (y % 2) * 2; x < cx + 9; x += 4) if (Math.abs(x - cx) > (sau ? 2 : 5)) px(x, y, tono(piel, sau ? -0.18 : -0.12));
  if (ex.has('pintura')) { R('#c8322a', cx - 8, cy + 3, 5, 1); R('#c8322a', cx + 3, cy + 3, 5, 1); R('#c8322a', cx - 1, cy - 9, 2, 6); }
  // ojos
  const ojoY = cy + 1;
  for (const s of [-1, 1]) {
    const ox = (s < 0 ? cx - 7 : cx + 3) + (ra?.ojosJuntos ? -s : 0);
    if (ex.has('parche') && s > 0) { R('#1a1414', ox - 1, ojoY - 1, 6, 4); R('#1a1414', cx - rx, ojoY - 4, rx * 2, 1); continue; }
    if (aut) { R('#1a1a22', ox, ojoY, 4, 3); R(f.ojos, ox + 1, ojoY + 1, 2, 1); px(ox + 1, ojoY, tono(f.ojos, 0.6)); continue; }
    R(top ? f.ojos : sau ? '#e8d070' : '#f2f2ee', ox, ojoY, 4, 3);
    if (sau) R('#1a1a1a', ox + 2, ojoY, 1, 3);
    else { R(f.ojos, ox + 1 + (s > 0 ? 0 : 1), ojoY, 2, 3); px(ox + 1 + (s > 0 ? 0 : 1) + (s > 0 ? 1 : 0), ojoY + 1, '#101010'); px(ox + 1 + (s > 0 ? 0 : 1), ojoY, '#ffffff'); if (f.joven) { px(ox + 2 + (s > 0 ? 0 : 1), ojoY + 2, '#ffffff'); R(f.ojos, ox + 1 + (s > 0 ? 0 : 1), ojoY + 3, 2, 1); } }
    R(f.mujer ? '#2a1a1a' : pielO, ox, ojoY - 1, 4, 1); // párpado / pestañas
    if (f.mujer) px(s < 0 ? ox - 1 : ox + 4, ojoY - 1, '#2a1a1a');
    R(sau ? pielO : peloS, ox - (s < 0 ? 1 : 0), ojoY - 4 + (ex.has('ojera') ? 1 : 0), 5, ra?.cejaGruesa ? 2 : 1); // ceja
    if (ex.has('ojera')) R(pielS, ox, ojoY + 3, 4, 1);
  }
  // nariz y boca
  if (!sau && !aut) { px(cx, cy + 4, pielS); px(cx + 1, cy + 5, pielS); px(cx - 1, cy + 6, pielO); px(cx + 1, cy + 6, pielO); }
  if (!sau) {
    const lab = aut ? '#3a3a42' : f.mujer ? '#b84a4a' : tono(piel, -0.35);
    const bw = (ra?.bocaAncha ? 8 : 6) - (f.joven ? 2 : 0); R(lab, cx - bw / 2, cy + 9, bw, 1); if (f.mujer) R(tono(lab, 0.25), cx - bw / 2 + 1, cy + 10, bw - 2, 1);
    if (emo !== 'normal') { // v0.99.148: expresión (se redibuja la boca y las cejas)
      const x0 = cx - bw / 2;
      R(piel, x0 - 1, cy + 8, bw + 2, 4);
      if (emo === 'alegre') { px(x0, cy + 8, lab); px(x0 + bw - 1, cy + 8, lab); R(lab, x0 + 1, cy + 9, bw - 2, 1); R('#f6f0f0', x0 + 2, cy + 10, bw - 4, 1); }
      else if (emo === 'triste') { R(lab, x0 + 1, cy + 9, bw - 2, 1); px(x0, cy + 10, lab); px(x0 + bw - 1, cy + 10, lab); px(cx - 7, ojoY + 4, '#8ac8ff'); }
      else if (emo === 'enfadada') { R(lab, x0 + 1, cy + 10, bw - 2, 1); R(tono('#e84a3a', 0.1), cx - 9, cy + 5, 3, 1); R(tono('#e84a3a', 0.1), cx + 6, cy + 5, 3, 1); }
      else { R('#5a1a1a', cx - 1, cy + 9, 3, 2); R(lab, cx - 2, cy + 9, 1, 2); R(lab, cx + 2, cy + 9, 1, 2); }
      if (emo !== 'alegre') for (const sg of [-1, 1]) {
        const ox = (sg < 0 ? cx - 7 : cx + 3) + (ra?.ojosJuntos ? -sg : 0), y0 = ojoY - 4 + (ex.has('ojera') ? 1 : 0), col = sau ? pielO : peloS;
        R(piel, ox - 1, y0 - 1, 6, 2);
        const interior = sg < 0 ? [ox + 3, ox + 4] : [ox - 1, ox];
        if (emo === 'enfadada') { R(col, ox, y0, 5, 1); R(col, interior[0], y0 + 1, 2, 1); }
        else if (emo === 'triste') { R(col, ox, y0, 5, 1); R(col, interior[0], y0 - 1, 2, 1); }
        else R(col, ox, y0 - 1, 5, 1);
      }
    }
    if (f.joven && !f.mujer && !aut) { R(tono('#e87a7a', 0.55), cx - 9, cy + 5, 3, 1); R(tono('#e87a7a', 0.45), cx + 6, cy + 5, 3, 1); }
    if (f.mujer && !aut) { const cr = ra ? 0.45 - ra.colorete * 0.15 : 0.3; R(tono('#e87a7a', cr), cx - 9, cy + 5, 3, 2); R(tono('#e87a7a', cr - 0.15), cx + 6, cy + 5, 3, 2); }
    if (ra?.pecas) for (const [a, b] of [[-8, 3], [-6, 4], [-9, 5], [-5, 2], [5, 3], [7, 4], [4, 4], [8, 2]]) px(cx + a, cy + b, tono(piel, -0.3));
    if (ra?.lunar) px(ra.lunar === 1 ? cx - 5 : cx + 5, cy + (ra.lunar === 1 ? 8 : 3), '#3a2018');
  }
  if (ex.has('arrugas')) { R(pielO, cx - 9, cy - 6, 4, 1); R(pielO, cx + 5, cy - 6, 4, 1); px(cx - 5, cy + 7, pielO); px(cx + 4, cy + 7, pielO); }
  if (f.viejo) {
    const sur = tono(piel, -0.22), luz = tono(piel, 0.12);
    for (const dy of [-9, -11]) { R(sur, cx - 6, cy + dy, 5, 1); R(sur, cx + 2, cy + dy, 5, 1); px(cx - 1, cy + dy + 1, sur); } // frente surcada
    for (const sg of [-1, 1]) { const ex0 = sg < 0 ? cx - 10 : cx + 9; px(ex0, cy - 1, sur); px(ex0, cy + 1, sur); px(ex0 + sg, cy, sur); } // patas de gallo
    R(sur, cx - 8, cy + 2, 4, 1); R(sur, cx + 4, cy + 2, 4, 1); R(luz, cx - 8, cy + 3, 4, 1); R(luz, cx + 4, cy + 3, 4, 1); // bolsas bajo los ojos
    for (let k = 0; k < 4; k++) { px(cx - 4 - (k > 1 ? 1 : 0), cy + 4 + k, sur); px(cx + 3 + (k > 1 ? 1 : 0), cy + 4 + k, sur); } // surcos de la nariz a la boca
    R(sur, cx - 10, cy + 5, 1, 3); R(sur, cx + 9, cy + 5, 1, 3); // mejillas hundidas
    R(sur, cx - 2, cy + 12, 4, 1); // papada
  }
  if (ex.has('cicatriz')) for (let k = 0; k < 9; k++) px(cx + 2 + Math.floor(k / 2), cy - 4 + k, '#a83a3a');
  if (ex.has('barba')) elipse(cx, cy + 10, 9, 6, (x, y) => (y > cy + 7 ? ((x + y) % 3 ? pelo : peloS) : null));
  if (ex.has('bigote') || ex.has('barba')) { R(pelo, cx - 5, cy + 7, 4, 2); R(pelo, cx + 1, cy + 7, 4, 2); }
  // pelo de delante
  const flequillo = (alto: number) => elipse(cx, cy - ry + alto / 2 + 1, rx + 1, alto, (x, y) => (y < cy - ry + alto + (Math.abs(x - cx) > 6 ? 3 : 0) ? ((x * 3 + y) % 7 === 0 ? peloL : (x > cx + 5 ? peloS : pelo)) : null));
  switch (f.peinado) {
    case 'largo': case 'melena': flequillo(8); R(pelo, cx - rx - 1, cy - 6, 3, 18); R(peloS, cx + rx - 2, cy - 6, 3, 18); break;
    case 'trenza': flequillo(7); for (let y = cy - 2; y < 58; y += 3) { elipse(cx + rx + 1 - (y > 44 ? 2 : 0), y, 3, 2, (y / 3) % 2 ? pelo : peloS); } break;
    case 'corto': flequillo(6); break;
    case 'coleta': flequillo(6); elipse(cx - rx - 3, cy - 4, 3, 7, pelo); break;
    case 'rizos': flequillo(7); for (let k = 0; k < 9; k++) elipse(cx - 13 + k * 3.3, cy - ry + 2 + (k % 2) * 2, 3, 3, k % 2 ? pelo : peloL); break;
    case 'mono': flequillo(6); elipse(cx, cy - ry - 3, 6, 5, (x) => (x > cx + 2 ? peloS : pelo)); R(f.ropa2, cx - 6, cy - ry, 12, 1); break;
    case 'capucha': elipse(cx, cy - 4, rx + 4, ry - 2, (x, y) => (y < cy - 6 || Math.abs(x - cx) > rx - 2 ? (x > cx ? ropaS : ropa) : null)); R(tono(piel, -0.45), cx - rx + 2, cy - 6, rx * 2 - 4, 2); break;
    case 'calvo': R(pielL, cx - 4, cy - ry + 2, 4, 2); break;
    case 'recogido': // moño alto con mechones a los lados y un pasador
      flequillo(7); elipse(cx + 1, cy - ry - 4, 8, 6, (x, y) => ((x * 2 + y) % 5 === 0 ? peloL : x > cx + 4 ? peloS : pelo)); elipse(cx + 1, cy - ry - 4, 3, 2, peloS);
      R(f.ropa2, cx + 6, cy - ry - 8, 2, 6); px(cx + 7, cy - ry - 9, tono(f.ropa2, 0.4));
      for (const sx of [-1, 1]) for (let y = cy - 4; y < cy + 9; y++) px(cx + sx * (rx + 1) + (y % 3 === 0 ? sx : 0), y, y % 2 ? pelo : peloS); break;
    case 'dobleMono': // dos moños con lazos
      flequillo(7); for (const sx of [-1, 1]) { elipse(cx + sx * 9, cy - ry - 1, 5, 5, (x, y) => ((x + y) % 4 === 0 ? peloL : sx > 0 ? peloS : pelo)); R(f.ropa2, cx + sx * 9 - 3, cy - ry + 3, 6, 2); }
      for (const sx of [-1, 1]) for (let y = cy - 2; y < cy + 12; y++) px(cx + sx * (rx + 1), y, pelo); break;
    case 'ondas': flequillo(8); for (const sx of [-1, 1]) for (let y = cy - 6; y < cy + 16; y++) R(sx < 0 ? pelo : peloS, cx + sx * (rx + 1) - 1 + Math.round(Math.sin(y / 2) * sx), y, 3, 1);
      if (f.unica) { elipse(cx - 8, cy - ry + 4, 2, 2, f.ropa2); px(cx - 8, cy - ry + 4, '#ffffff'); } break;
    case 'trenzaCorona': // trenza que rodea la cabeza como una corona, y melena detrás
      flequillo(6); for (let k = 0; k < 9; k++) elipse(cx - 12 + k * 3, cy - ry + 3 - Math.round(Math.sin((k / 8) * Math.PI) * 3), 2.5, 2, k % 2 ? pelo : peloL);
      for (const sx of [-1, 1]) for (let y = cy - 4; y < cy + 14; y++) R(sx < 0 ? pelo : peloS, cx + sx * (rx + 1) - 1, y, 3, 1); break;
  }
  if (ra?.panuelo) { elipse(cx, cy - ry + 4, rx + 2, 7, (x, y) => (y < cy - ry + 7 ? ((x + y) % 4 === 0 ? tono(ra.panuelo!, 0.2) : ra.panuelo!) : null)); R(tono(ra.panuelo, -0.25), cx - rx - 1, cy - ry + 6, rx * 2 + 2, 1); }
  if (ra?.diadema) { R(ra.diadema, cx - rx + 1, cy - ry + 3, rx * 2 - 2, 1); R(tono(ra.diadema, 0.3), cx - rx + 2, cy - ry + 3, 3, 1); }
  if (ex.has('flor')) { elipse(cx - 9, cy - 9, 3, 3, '#ff9ac8'); px(cx - 9, cy - 9, '#ffe060'); }
  if (ex.has('velo')) for (let y = cy - ry; y < cy + 16; y++) for (let x = cx - rx - 3; x < cx + rx + 3; x++) if ((x + y) % 2 === 0 && (Math.abs(x - cx) > rx - 3 || y < cy - ry + 4)) px(x, y, '#ffffff55');
  if (ex.has('cuernos')) for (const s of [-1, 1]) for (let k = 0; k < 8; k++) R(k < 4 ? '#e8dcc0' : '#c8b898', cx + s * (6 + k) - 1, cy - ry - k + 2, 3, 2);
  if (ex.has('casco')) { elipse(cx, cy - 5, rx + 2, 10, (x, y) => (y < cy - 3 ? (x < cx - 4 ? '#e8e8f0' : x > cx + 5 ? '#6a6e7a' : '#a8acb8') : null)); R('#8a8e9a', cx - 1, cy - 4, 2, 10); R(f.ropa2, cx - 1, cy - ry - 6, 2, 5); }
  if (ex.has('corona')) { R('#e8c84a', cx - 9, cy - ry - 1, 18, 4); for (let k = 0; k < 5; k++) R('#e8c84a', cx - 9 + k * 4, cy - ry - 4, 2, 3); R('#c83a3a', cx - 1, cy - ry, 2, 2); R('#fff3a0', cx - 9, cy - ry - 1, 18, 1); }
  if (ex.has('tiara')) { R('#e8e0f0', cx - 8, cy - ry + 3, 16, 1); R('#8ad8ff', cx - 1, cy - ry + 1, 2, 2); }
  if (ex.has('tricornio')) { R('#1a1a22', cx - 15, cy - ry + 1, 30, 3); elipse(cx, cy - ry - 1, 10, 5, '#22222c'); R('#e8c84a', cx - 15, cy - ry + 3, 30, 1); R(f.ropa2, cx - 1, cy - ry - 4, 2, 2); }
  if (ex.has('copa')) { R('#1a1a1e', cx - 14, cy - ry + 2, 28, 2); R('#1a1a1e', cx - 8, cy - ry - 10, 16, 12); R(f.ropa2, cx - 8, cy - ry - 1, 16, 2); }
  if (ex.has('pluma')) for (let k = 0; k < 10; k++) R(k % 2 ? '#e8e0d0' : '#c8322a', cx + 7 + Math.floor(k / 2), cy - ry - 6 - k, 2, 2);
  if (ex.has('gafas')) { for (const s of [-1, 1]) { elipse(cx + s * 5, cy - ry + 5, 4, 3, '#5a3a1a'); elipse(cx + s * 5, cy - ry + 5, 2, 2, '#8ad8ff'); } R('#3a2a1a', cx - rx, cy - ry + 5, rx * 2, 1); }
  if (ex.has('monoculo')) { g.strokeStyle = '#e8c84a'; g.lineWidth = 1; g.strokeRect(cx + 2.5, ojoY - 1.5, 5, 5); R('#e8c84a', cx + 7, ojoY + 4, 1, 8); }
  if (ex.has('rayo')) { const z = [[cx - 12, cy - 14], [cx - 9, cy - 9], [cx - 12, cy - 8], [cx - 8, cy - 2]]; for (const [a, b] of z) R('#f2e040', a, b, 3, 2); }
  if (nt === 'escarcha') { // corona alta de picos de hielo
    R('#1a2a44', cx - 11, cy - ry, 22, 4); R('#bfeaff', cx - 10, cy - ry + 1, 20, 2); R('#ffffff', cx - 10, cy - ry + 1, 20, 1);
    [[-8, 6], [-4, 9], [0, 14], [4, 9], [8, 6]].forEach(([dx, h]) => { for (let k = 0; k < h; k++) { const w = Math.max(1, 3 - Math.floor((k * 3) / h)); R('#1a2a44', cx + dx - Math.floor(w / 2) - 1, cy - ry - k, w + 2, 1); R(k % 3 ? '#bfeaff' : '#dff6ff', cx + dx - Math.floor(w / 2), cy - ry - k, w, 1); } px(cx + dx, cy - ry - h + 1, '#ffffff'); });
    elipse(cx, cy - ry + 2, 2, 2, '#5ac8ff'); px(cx - 1, cy - ry + 1, '#ffffff');
  }
  if (nt === 'mamut') { // diadema de oro con ámbar y colgantes de marfil
    R('#8a6a1a', cx - 11, cy - ry + 3, 22, 3); R('#f2c230', cx - 10, cy - ry + 3, 20, 2); R('#fff3a0', cx - 10, cy - ry + 3, 20, 1);
    elipse(cx, cy - ry + 4, 2.5, 2.5, '#ff8a2a'); px(cx - 1, cy - ry + 3, '#ffe0a0');
    for (const sx of [-1, 1]) { R('#f8f0e0', cx + sx * (rx + 1) - 1, cy + 3, 2, 5); px(cx + sx * (rx + 1) - (sx > 0 ? 0 : 1), cy + 8, '#e8dcc0'); }
  }
  if (nt === 'aurora') { // corona de luces flotantes y diadema de estrellas
    R('#c8a0ff', cx - 9, cy - ry + 3, 18, 1); for (let k = 0; k < 7; k++) { const a = Math.PI * (1.1 + k * 0.13), x = Math.round(cx + Math.cos(a) * 15), y = Math.round(cy - 4 + Math.sin(a) * 15); elipse(x, y, 1.5, 1.5, k % 2 ? '#7affc8' : '#c8a0ff'); px(x, y, '#ffffff'); }
    R('#ffffff', cx - 1, cy - ry + 1, 2, 3); R('#ffffff', cx - 2, cy - ry + 2, 4, 1);
  }
  if (nt === 'arcana') { // tiara de oro con un gran cristal flotante, dos más pequeños y una marca arcana en la frente
    R('#8a6a1a', cx - 11, cy - ry + 3, 22, 2); R('#f2c230', cx - 10, cy - ry + 3, 20, 1);
    for (const [dx, h, col] of [[-7, 4, '#ff8ad8'], [0, 9, '#a87aff'], [7, 4, '#7ac8ff']] as [number, number, string][]) for (let k = 0; k < h; k++) { const w = Math.max(1, 3 - Math.floor(Math.abs(k - h / 2) * 4 / h)); R(tono(col, -0.4), cx + dx - w, cy - ry + 1 - k, w * 2, 1); R(col, cx + dx - w + 1, cy - ry + 1 - k, Math.max(1, w - 1), 1); }
    px(cx, cy - ry - 6, '#ffffff'); px(cx - 1, cy - ry - 4, '#ffffff'); px(cx - 9, cy - ry - 2, '#ffffff'); px(cx + 9, cy - ry - 2, '#ffffff');
    px(cx, cy - 7, '#7ac8ff'); px(cx - 1, cy - 6, '#c8a0ff'); px(cx + 1, cy - 6, '#c8a0ff'); px(cx, cy - 5, '#ffffff');
  }
  if (nt === 'colmillo') { // la cabeza de la loba como capucha, con una luna de plata
    elipse(cx, cy - ry + 2, rx + 3, 7, (x, y) => (y < cy - ry + 5 ? ((x + y) % 4 === 0 ? '#a8b0bc' : '#e8eef4') : null));
    for (const sx of [-1, 1]) for (let k = 0; k < 7; k++) R(k < 2 ? '#e8eef4' : '#c8d0d8', cx + sx * (7 + Math.floor(k / 2)) - 1, cy - ry - 2 - k, 3 - Math.floor(k / 3), 1);
    R('#c8d0d8', cx - 4, cy - ry + 2, 8, 4); R('#1a1a24', cx - 1, cy - ry + 5, 2, 1); px(cx - 3, cy - ry + 3, '#5ab8ff'); px(cx + 2, cy - ry + 3, '#5ab8ff');
    px(cx, cy - 7, '#d8e8ff'); px(cx - 1, cy - 6, '#9ad8ff'); px(cx + 1, cy - 6, '#9ad8ff'); px(cx, cy - 5, '#d8e8ff'); // marca de plata en la frente (antes rayas azules bajo los ojos, que parecían lágrimas)
    elipse(cx, cy - ry - 3, 2, 2, '#eef2ff'); px(cx + 1, cy - ry - 4, tono(f.fondo, 0)); px(cx + 1, cy - ry - 3, tono(f.fondo, 0));
  }
  if (top) { // v0.99.378: ser topo-reptil-hormiga: pelo de topo, placas de escamas, hocico rosa, mandíbulas y antenas acodadas
    const Q = '#1e1410', am = '#e8a23a', amL = '#ffd888';
    for (let k = 0; k < 26; k++) { const a = k * 2.4, x = Math.round(cx + Math.cos(a) * (rx - 1)), y = Math.round(cy - 3 + Math.sin(a) * (ry - 2)); if (y < cy + 1 && y > cy - 7) R(pielO, x, y, 1, 2); }
    for (let y = cy - 8; y < cy + 9; y += 3) for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { const a = 9 + i * 2 - (y > cy + 4 ? 2 : 0) - (y < cy - 5 ? 2 : 0), x = cx + sx * a - 1; if (i && Math.abs(y - cy) > 5) continue; R('#4a6234', x, y + i, 3, 3); R('#86a856', x, y + i, 2, 2); px(x, y + i, '#b8d488'); } // escamas verdes en sienes y mejillas
    elipse(cx, cy + 9, 7, 5.5, Q); elipse(cx, cy + 9, 6, 4.5, (x) => (x > cx + 3 ? pielS : pielL)); R(pielL, cx - 2, cy + 1, 4, 5); R(pielS, cx + 2, cy + 2, 1, 4); // hocico largo que baja entre los ojos
    elipse(cx, cy + 9, 3, 2, '#b05a5e'); R('#f0a0a0', cx - 2, cy + 7, 4, 3); R('#ffd8d4', cx - 2, cy + 7, 2, 1); px(cx - 3, cy + 9, '#5a2028'); px(cx + 2, cy + 9, '#5a2028'); R(Q, cx - 3, cy + 12, 6, 1); R('#fff6e0', cx - 2, cy + 13, 1, 1); R('#fff6e0', cx + 1, cy + 13, 1, 1);
    for (const sx of [-1, 1]) { for (let k = 0; k < 3; k++) for (let q = 0; q < 6; q++) px(cx + sx * (7 + q) - (sx < 0 ? 1 : 0), cy + 8 + Math.round((k - 1) * (1 + q * 0.5)), '#e8dcc8'); // bigotes
      const mand: [number, number, number][] = [[7, 11, 3], [9, 13, 3], [9, 15, 3], [7, 17, 3], [4, 18, 3]];
      for (const [a, b, w] of mand) R(Q, (sx < 0 ? cx - a - 1 : cx + a - w + 1) - 1, cy + b - 1, w + 2, 4);
      for (const [a, b, w] of mand) { const x = sx < 0 ? cx - a - 1 : cx + a - w + 1; R(am, x, cy + b, w, 2); px(x, cy + b, amL); } // mandíbulas de hormiga
      const linea = (x0: number, y0: number, x1: number, y1: number, col: string, g2: number) => { for (let k = 0; k <= 12; k++) R(col, Math.round(cx + sx * (x0 + ((x1 - x0) * k) / 12)) - (g2 > 2 ? 1 : 0), Math.round(y0 + ((y1 - y0) * k) / 12), g2, g2); };
      const y0 = cy - ry + 3; linea(5, y0, 10, y0 - 13, Q, 3); linea(10, y0 - 13, 21, y0 - 9, Q, 3); linea(5, y0, 10, y0 - 13, '#7a5236', 1); linea(10, y0 - 13, 21, y0 - 9, '#7a5236', 1); // antenas acodadas
      elipse(cx + sx * 21, y0 - 8, 3, 3, Q); elipse(cx + sx * 21, y0 - 8, 2, 2, am); px(cx + sx * 21 - 1, y0 - 9, amL);
      for (let k = 0; k < 3; k++) { elipse(cx + sx * (15 + k * 4), 53 + k * 3, 5, 3.5, Q); elipse(cx + sx * (15 + k * 4), 53 + k * 3, 4, 2.6, (_x, y) => (y < 52 + k * 3 ? '#e8b050' : '#a8682a')); } } // hombreras de quitina
  }
  marcoRetrato(g, f, S);
  cache.set(k, c); return c;
}

// ---------------- fichas de los personajes ----------------
const F = (o: Partial<Ficha> & Pick<Ficha, 'peinado' | 'torso'>): Ficha => ({ piel: '#e8b890', pelo: '#5a3a1a', ojos: '#4a7aa8', ropa: '#6a4a8a', ropa2: '#e8c84a', fondo: '#3a3a5a', ...o });
/** Las 14 protagonistas (por id de historia). */
export const DAMAS: Record<string, Ficha> = {
  // v0.99.146: piel clara, peinados largos o recogidos (ninguna con el pelo corto), ropas de gala y pelos de colores
  marfil: F({ mujer: true, piel: '#f8e2d0', pelo: '#f6eed8', ojos: '#3a8ac8', ropa: '#e8e4d8', ropa2: '#d8b048', fondo: '#8a7a4a', peinado: 'trenzaCorona', torso: 'armadura', extras: ['tiara', 'cicatriz'] }),
  escudo: F({ mujer: true, piel: '#f6dccb', pelo: '#3a5ad8', ojos: '#5a6a9a', ropa: '#2a2a42', ropa2: '#6a9af2', fondo: '#2a3a5a', peinado: 'recogido', torso: 'armadura', extras: ['pendientes'] }),
  jade: F({ mujer: true, piel: '#f8e0c8', pelo: '#141018', ojos: '#2a6a4a', ropa: '#3a9a6a', ropa2: '#ffb0d8', fondo: '#2a5a3a', peinado: 'dobleMono', torso: 'gala', extras: ['flor', 'collar'] }),
  sal: F({ mujer: true, piel: '#f6dcc8', pelo: '#3ac8d0', ojos: '#2a7aa8', ropa: '#2a5a8a', ropa2: '#eef4f4', fondo: '#4a7a9a', peinado: 'ondas', torso: 'gala', extras: ['pendientes', 'collar'] }),
  vapor: F({ mujer: true, piel: '#f8e0cc', pelo: '#c8401a', ojos: '#5a8a3a', ropa: '#7a3a2a', ropa2: '#d8a040', fondo: '#4a3a3a', peinado: 'recogido', torso: 'uniforme', extras: ['gafas'] }),
  ambar: F({ mujer: true, piel: '#f8e4d0', pelo: '#f0b840', ojos: '#8a5a1a', ropa: '#a8302a', ropa2: '#f2c230', fondo: '#7a4a1a', peinado: 'ondas', torso: 'gala', extras: ['collar', 'pendientes'] }),
  ceniza: F({ mujer: true, piel: '#f2d4bc', pelo: '#ff6a5a', ojos: '#c85a1a', ropa: '#8a2a1e', ropa2: '#ffb03a', fondo: '#4a2a1a', peinado: 'trenza', torso: 'gala', extras: ['pintura', 'pendientes', 'collar'] }),
  laton: F({ mujer: true, piel: '#f6e0d0', pelo: '#4ad89a', ojos: '#3a9ac8', ropa: '#6a5a42', ropa2: '#d8a040', fondo: '#4a3a2a', peinado: 'dobleMono', torso: 'uniforme', extras: ['engranaje'] }),
  brea: F({ mujer: true, piel: '#f8e2d4', pelo: '#9a4ad8', ojos: '#8a5a2a', ropa: '#2a2230', ropa2: '#ff9a3c', fondo: '#2a2a1e', peinado: 'ondas', torso: 'gala', extras: ['copa', 'collar'] }),
  eter: F({ mujer: true, piel: '#f8e8e0', pelo: '#eae8ff', ojos: '#a87aff', ropa: '#3a2e5a', ropa2: '#bfa8ff', fondo: '#2a1e4a', peinado: 'trenzaCorona', torso: 'gala', extras: ['tiara'] }),
  tormenta: F({ mujer: true, piel: '#f4dcc8', pelo: '#2a8aff', ojos: '#5aa8e8', ropa: '#1e2a4a', ropa2: '#f2e040', fondo: '#1e2a4a', peinado: 'ondas', torso: 'uniforme', extras: ['tricornio', 'rayo'] }),
  legion: F({ mujer: true, piel: '#f4dccb', pelo: '#f25aa8', ojos: '#6a4a3a', ropa: '#6a2a1e', ropa2: '#d8a040', fondo: '#3a2a22', peinado: 'recogido', torso: 'armadura', extras: ['cicatriz', 'pluma'] }),
  draconis: F({ mujer: true, especie: 'saurio', piel: '#b4dcaa', pelo: '#c81a3a', ojos: '#e8d070', ropa: '#8a2a1e', ropa2: '#e8c84a', fondo: '#4a1a14', peinado: 'ondas', torso: 'gala', extras: ['cuernos', 'collar'] }),
  corona: F({ mujer: true, piel: '#f8e4d4', pelo: '#f2d878', ojos: '#6a4a8a', ropa: '#6a4a8a', ropa2: '#e8d080', fondo: '#3a2a4a', peinado: 'recogido', torso: 'gala', extras: ['corona', 'llave'] }),
};
for (const d of Object.values(DAMAS)) d.unica = true; // v0.99.144: marco dorado: las de las historias son únicas
/** v0.99.170: las cuatro princesas del norte (el siguiente tier de princesas): mismas caras que las de las historias, con tocado,
 *  vestido de gala más rico, joyas, fondo de su reino y marco de plata y hielo. */
export const PRINCESAS_NORTE: Record<'escarcha' | 'mamut' | 'aurora' | 'colmillo', Ficha> = {
  escarcha: F({ mujer: true, norte: 'escarcha', piel: '#f8eef2', pelo: '#f4f8ff', ojos: '#3aa8e8', ropa: '#3a6aa8', ropa2: '#bfeaff', fondo: '#2a4a7a', peinado: 'ondas', torso: 'gala', extras: ['pendientes'] }),
  mamut: F({ mujer: true, norte: 'mamut', piel: '#f8e6d6', pelo: '#b8602a', ojos: '#4a8a3a', ropa: '#8a3a22', ropa2: '#f2c230', fondo: '#6a3a1a', peinado: 'trenzaCorona', torso: 'gala' }),
  aurora: F({ mujer: true, norte: 'aurora', piel: '#f8eef6', pelo: '#5af0b8', ojos: '#a87aff', ropa: '#1e4a5a', ropa2: '#c8a0ff', fondo: '#0e2a3a', peinado: 'ondas', torso: 'gala', extras: ['pendientes'] }),
  colmillo: F({ mujer: true, norte: 'colmillo', piel: '#f6eaea', pelo: '#1a1a2a', ojos: '#4ab0ff', ropa: '#2a3a5a', ropa2: '#c8d0e0', fondo: '#1a1a2e', peinado: 'ondas', torso: 'gala', extras: ['pendientes'] }),
};
/** v0.99.332: la princesa arcana del subsuelo: humana de piel ligeramente azulada, pelo de plata lavanda, ojos violeta. */
export const PRINCESA_ARCANA: Ficha = F({ mujer: true, norte: 'arcana', piel: '#cfe0fa', pelo: '#c8b0f0', ojos: '#8a4aff', ropa: '#5a2a8a', ropa2: '#f2c230', fondo: '#2a1a4a', peinado: 'trenzaCorona', torso: 'gala', extras: ['pendientes'] });
/** Fichas de los personajes de las escenas de castillo (por `historia:actor`). */
export const ACTORES: Record<string, Ficha> = {
  'marfil:corvan': F({ pelo: '#e8dcb0', ojos: '#3a8ac8', ropa: '#5a5a5a', ropa2: '#c8a040', fondo: '#4a3a2a', peinado: 'corto', torso: 'harapos', extras: ['cicatriz', 'ojera'] }),
  'marfil:viejo': F({ pelo: '#f2f2f2', ojos: '#3a8ac8', ropa: '#c8a040', ropa2: '#ffffff', fondo: '#8a7a4a', peinado: 'corto', torso: 'capa', extras: ['corona', 'barba', 'arrugas'] }),
  'escudo:senescal': F({ pelo: '#8a8a8a', ojos: '#5a6a8a', ropa: '#2a4a8a', ropa2: '#a8b0c0', fondo: '#2a3a5a', peinado: 'calvo', torso: 'armadura', extras: ['bigote', 'arrugas'] }),
  'jade:abad': F({ piel: '#e8c098', pelo: '#e8e8e8', ojos: '#2a2a2a', ropa: '#c8862a', ropa2: '#a8302a', fondo: '#2a5a3a', peinado: 'calvo', torso: 'tunica', extras: ['arrugas', 'collar'] }),
  'jade:enfermo': F({ piel: '#c8c098', pelo: '#3a2a1a', ojos: '#3a3a3a', ropa: '#6a5a3a', ropa2: '#4a3a2a', fondo: '#3a4a2a', peinado: 'corto', torso: 'harapos', extras: ['ojera'] }),
  'sal:maestre': F({ piel: '#d8a078', pelo: '#8a8a8a', ojos: '#3a5a6a', ropa: '#3a6a8a', ropa2: '#e8c84a', fondo: '#4a7a9a', peinado: 'calvo', torso: 'capa', extras: ['barba', 'collar'] }),
  'sal:contable': F({ pelo: '#3a2a1a', ojos: '#3a3a3a', ropa: '#4a4a52', ropa2: '#eef4f4', fondo: '#4a7a9a', peinado: 'corto', torso: 'uniforme', extras: ['monoculo'] }),
  'vapor:consul': F({ pelo: '#3a3a3a', ojos: '#4a4a3a', ropa: '#3a3a42', ropa2: '#c8963a', fondo: '#4a3a3a', peinado: 'corto', torso: 'uniforme', extras: ['copa', 'bigote'] }),
  'vapor:general': F({ pelo: '#5a5a5a', ojos: '#2a2a2a', ropa: '#5a2a1a', ropa2: '#c8963a', fondo: '#3a2a2a', peinado: 'calvo', torso: 'uniforme', extras: ['bigote', 'cicatriz', 'monoculo'] }),
  'ambar:decana': F({ mujer: true, pelo: '#e8e8e8', ojos: '#8a5a1a', ropa: '#a8402a', ropa2: '#f2c230', fondo: '#7a4a1a', peinado: 'mono', torso: 'vestido', extras: ['arrugas', 'collar'] }),
  'ambar:socio': F({ pelo: '#2a1a1a', ojos: '#3a3a2a', ropa: '#3a2a1a', ropa2: '#f2c230', fondo: '#5a3a1a', peinado: 'corto', torso: 'uniforme', extras: ['bigote', 'monoculo'] }),
  'ceniza:gharr': F({ piel: '#b87a50', pelo: '#2a1a14', ojos: '#c85a1a', ropa: '#3a2e26', ropa2: '#ff6a2a', fondo: '#4a1a0a', peinado: 'melena', torso: 'harapos', extras: ['barba', 'pintura', 'cicatriz'] }),
  'ceniza:chaman': F({ mujer: true, piel: '#a87050', pelo: '#e8e8e8', ojos: '#c85a1a', ropa: '#5a4a3e', ropa2: '#ff6a2a', fondo: '#4a2a1a', peinado: 'largo', torso: 'harapos', extras: ['pluma', 'arrugas', 'pintura'] }),
  'laton:herrero': F({ pelo: '#3a2a1a', ojos: '#3a3a3a', ropa: '#6a4a2a', ropa2: '#c8963a', fondo: '#4a3a2a', peinado: 'calvo', torso: 'tunica', extras: ['gafas', 'barba'] }),
  'laton:capataz': F({ pelo: '#1a1a1a', ojos: '#2a2a2a', ropa: '#3a3a3a', ropa2: '#c8963a', fondo: '#2a2a2a', peinado: 'corto', torso: 'uniforme', extras: ['bigote', 'cicatriz'] }),
  'brea:baron': F({ pelo: '#1a1a14', ojos: '#3a2a1a', ropa: '#1a1a14', ropa2: '#ff9a3c', fondo: '#2a2a1e', peinado: 'calvo', torso: 'capa', extras: ['copa', 'bigote', 'monoculo'] }),
  'brea:baron2': F({ pelo: '#5a4a3a', ojos: '#3a3a2a', ropa: '#3a3a2a', ropa2: '#ff9a3c', fondo: '#2a2a1e', peinado: 'corto', torso: 'uniforme', extras: ['copa', 'barba'] }),
  'eter:archimago': F({ pelo: '#f2f2ff', ojos: '#a87aff', ropa: '#6a4aa8', ropa2: '#bfa8ff', fondo: '#2a1e4a', peinado: 'capucha', torso: 'capa', extras: ['barba', 'arrugas'] }),
  'eter:aprendiz': F({ pelo: '#5a3a1a', ojos: '#5a4a8a', ropa: '#3a2e5a', ropa2: '#bfa8ff', fondo: '#2a1e4a', peinado: 'capucha', torso: 'tunica' }),
  'tormenta:vharos': F({ piel: '#c89870', pelo: '#3a3a4a', ojos: '#5aa8e8', ropa: '#1e2a4a', ropa2: '#f2e040', fondo: '#1e2a3a', peinado: 'melena', torso: 'uniforme', extras: ['tricornio', 'barba', 'parche', 'ojera'] }),
  'tormenta:capitan': F({ piel: '#b88a60', pelo: '#2a2a2a', ojos: '#3a5a8a', ropa: '#2a3a5a', ropa2: '#f2e040', fondo: '#1e2a4a', peinado: 'coleta', torso: 'uniforme', extras: ['bigote'] }),
  'legion:tribuno': F({ piel: '#d8a078', pelo: '#3a3a3a', ojos: '#3a3a2a', ropa: '#6a2a1e', ropa2: '#b8452e', fondo: '#3a2a22', peinado: 'corto', torso: 'armadura', extras: ['casco'] }),
  'legion:veterano': F({ piel: '#c89068', pelo: '#8a8a8a', ojos: '#3a3a2a', ropa: '#5a524a', ropa2: '#b8452e', fondo: '#3a2a22', peinado: 'calvo', torso: 'armadura', extras: ['cicatriz', 'barba', 'arrugas'] }),
  'draconis:ignaroth': F({ especie: 'saurio', piel: '#8a2a1e', pelo: '#2a1414', ojos: '#ffd24a', ropa: '#2a1414', ropa2: '#e8c84a', fondo: '#3a0a0a', peinado: 'calvo', torso: 'capa', extras: ['cuernos', 'corona', 'cicatriz'] }),
  'draconis:chaman': F({ especie: 'saurio', piel: '#5a7a3a', pelo: '#2a1414', ojos: '#e8d070', ropa: '#4a3a2a', ropa2: '#b8322e', fondo: '#3a1a14', peinado: 'capucha', torso: 'capa', extras: ['collar'] }),
  'corona:relojero': F({ especie: 'automata', piel: '#a8a0b8', pelo: '#2a1e3a', ojos: '#ffd24a', ropa: '#4a3a5a', ropa2: '#e8d080', fondo: '#2a1e3a', peinado: 'calvo', torso: 'capa', extras: ['corona', 'monoculo'] }),
  'corona:cronista': F({ pelo: '#e8e8e8', ojos: '#4a3a5a', ropa: '#4a3a5a', ropa2: '#e8d080', fondo: '#3a2a4a', peinado: 'calvo', torso: 'tunica', extras: ['monoculo', 'arrugas', 'barba'] }),
};
/** v0.99.147: retratos de los villanos de las historias (por nombre), para la carta que sale cuando bajan al campo. */
export const VILLANOS_FICHA: Record<string, Ficha> = {
  'Gorrak Colmillo Rojo': F({ especie: 'saurio', piel: '#6a9a5a', pelo: '#2a1a1a', ojos: '#e8c030', ropa: '#5a2a2a', ropa2: '#c8a040', fondo: '#3a1a1a', peinado: 'calvo', torso: 'armadura', extras: ['cuernos', 'cicatriz', 'pintura'] }),
  'Barbanegra el Desollador': F({ pelo: '#141414', ojos: '#3a2a1a', ropa: '#2a2a3a', ropa2: '#a8302a', fondo: '#1a2a3a', peinado: 'melena', torso: 'capa', extras: ['barba', 'parche', 'cicatriz'] }),
  'Sombra Verde, rey de los saqueadores': F({ piel: '#c8a078', pelo: '#1a2a1a', ojos: '#8ad84a', ropa: '#2a5a3a', ropa2: '#c8a040', fondo: '#1a3a2a', peinado: 'capucha', torso: 'capa', extras: ['pintura', 'cicatriz'] }),
  'Capitán Alquitrán': F({ piel: '#b88a68', pelo: '#2a2a2a', ojos: '#3a3a3a', ropa: '#2a2a3a', ropa2: '#c8963a', fondo: '#1a2a3a', peinado: 'coleta', torso: 'capa', extras: ['tricornio', 'barba'] }),
  'Kharn Máscara de Hollín': F({ piel: '#8a7a6a', pelo: '#1a1a1a', ojos: '#ff6a2a', ropa: '#3a3a3a', ropa2: '#ff6a2a', fondo: '#2a1a1a', peinado: 'calvo', torso: 'armadura', extras: ['casco', 'cicatriz'] }),
  'Rask, corsario de Mordaunt': F({ piel: '#c89870', pelo: '#6a3a1a', ojos: '#3a5a6a', ropa: '#6a2a2a', ropa2: '#f2c230', fondo: '#3a2a1a', peinado: 'largo', torso: 'capa', extras: ['tricornio', 'parche', 'bigote'] }),
  'Gharr Tizón, el caudillo': ACTORES['ceniza:gharr'],
  'Capataz mayor Ferrus': ACTORES['laton:capataz'],
  'Barón Graso': ACTORES['brea:baron'],
  'Archimago Vesper': ACTORES['eter:archimago'],
  'Vharos el Trueno': ACTORES['tormenta:vharos'],
  'Emperador Ignaroth': ACTORES['draconis:ignaroth'],
  'Tribuno Varro': ACTORES['legion:tribuno'],
  'Legado Magno Vexilo': F({ piel: '#d8a078', pelo: '#c8c8c8', ojos: '#8a3a2a', ropa: '#3a3a3a', ropa2: '#d8a040', fondo: '#3a2a2a', peinado: 'corto', torso: 'armadura', extras: ['casco', 'cicatriz', 'arrugas'] }),
  'General Engranaje, mano del Rey Relojero': F({ especie: 'automata', piel: '#8a8a92', pelo: '#3a3a3a', ojos: '#ffd84a', ropa: '#4a3a2a', ropa2: '#c8963a', fondo: '#2a2a3a', peinado: 'calvo', torso: 'uniforme', extras: ['engranaje', 'monoculo'] }),
};

/** Ficha genérica para un guardia o un personaje sin ficha propia (colores del reino). */
export function fichaGenerica(aspecto: string, ropa: string, ropa2: string, fondo: string): Ficha {
  if (aspecto === 'guardia') return F({ ropa: '#8a8e9a', ropa2, fondo, peinado: 'corto', torso: 'armadura', extras: ['casco'] });
  return F({ ropa, ropa2, fondo, peinado: aspecto === 'dama' ? 'largo' : 'corto', torso: aspecto === 'dama' ? 'vestido' : 'tunica', mujer: aspecto === 'dama' });
}
/** El Rey (tú): corona y capa. */
export const REY: Ficha = F({ pelo: '#5a3a1a', ojos: '#3a5a8a', ropa: '#8a2a2a', ropa2: '#e8c84a', fondo: '#3a2a1a', peinado: 'corto', torso: 'capa', extras: ['corona', 'barba'] });
/** v0.99.126: retrato de una esposa de la corte: el origen da la ropa; el nombre, la piel, el pelo y los ojos. */
/** v0.99.144: consortes de la corte: CHICAS CORRIENTES generadas a partir de su nombre (cara, pelo, ropa y fondo al
 *  azar dentro del estilo de su origen). No llevan marco dorado: ése es de las protagonistas de las historias. */
export function fichaCorte(origen: string, nombre: string): Ficha {
  let h = 2166136261; for (const ch of origen + ':' + nombre) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const az = () => { h = (h + 0x6d2b79f5) >>> 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const de = <T,>(l: T[]) => l[Math.floor(az() * l.length)];
  const hsl = (hh: number, ss: number, ll: number) => { const a = ss * Math.min(ll, 1 - ll), f = (n: number) => { const k = (n + hh / 30) % 12; return Math.round(255 * (ll - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; };
  const rango = (a: number, b: number) => a + az() * (b - a);
  const piel = de(['#f6dcc4', '#f2d0b0', '#e8c0a0', '#e8b890', '#d8a078', '#c89068', '#b07a58', '#8a5a40', '#f0d8c8']);
  const pelo = de(['#1a1410', '#2a1a14', '#3a2a1a', '#5a3a1a', '#7a4a22', '#a85a2a', '#a83a1a', '#c89040', '#e8c070', '#f2e0b0', '#4a3a30']);
  const ojos = de(['#3a8ac8', '#4a6aa8', '#5a7a3a', '#6a4a2a', '#3a3a3a', '#8a5a1a', '#5a8a8a']);
  // ropa según el origen (tono, saturación y luz dentro de un rango)
  const R0: Record<string, [number, number, number, number, number, number, Torso[]]> = {
    pueblo: [20, 60, 0.18, 0.4, 0.3, 0.45, ['tunica', 'vestido']], mercader: [0, 50, 0.45, 0.7, 0.35, 0.5, ['vestido', 'vestido', 'tunica']],
    noble: [200, 330, 0.35, 0.6, 0.28, 0.42, ['vestido', 'capa']], veterano: [40, 110, 0.15, 0.35, 0.28, 0.4, ['uniforme', 'tunica']],
    sabia: [190, 240, 0.2, 0.45, 0.25, 0.4, ['capa', 'tunica']], extranjera: [150, 200, 0.3, 0.55, 0.3, 0.45, ['vestido', 'tunica']],
  };
  const [h0, h1, s0, s1, l0, l1, torsos] = R0[origen] ?? R0.extranjera;
  const hue = rango(h0, h1), ropa = hsl(hue, rango(s0, s1), rango(l0, l1)), ropa2 = hsl((hue + rango(150, 210)) % 360, rango(0.2, 0.5), rango(0.65, 0.82));
  const extras: Extra[] = [];
  const quiza = (e: Extra, p: number) => { if (az() < p) extras.push(e); };
  switch (origen) {
    case 'pueblo': quiza('flor', 0.35); break;
    case 'mercader': quiza('pendientes', 0.6); quiza('collar', 0.5); break;
    case 'noble': quiza('collar', 0.6); quiza('pendientes', 0.5); break;
    case 'veterano': quiza('cicatriz', 0.2); break;
    case 'sabia': quiza('gafas', 0.35); break;
    default: quiza('velo', 0.4); quiza('pendientes', 0.5);
  }
  const rasgos: Rasgos = { ancho: Math.floor(rango(-1, 2)), alto: Math.floor(rango(-1, 2)), pecas: az() < 0.3, lunar: de([0, 0, 0, 1, 2] as const), colorete: Math.floor(rango(0, 3)),
    cejaGruesa: az() < 0.3, bocaAncha: az() < 0.35, ojosJuntos: az() < 0.3,
    panuelo: origen === 'pueblo' && az() < 0.4 ? hsl(rango(0, 360), 0.35, 0.5) : undefined,
    diadema: (origen === 'mercader' || origen === 'noble') && az() < 0.4 ? de(['#e8c84a', '#c8c8d8', '#a83a4a', '#3a5aa8']) : undefined,
    fondo2: hsl(rango(20, 50), rango(0.1, 0.25), rango(0.3, 0.45)) };
  return F({ piel, pelo, ojos, mujer: true, peinado: de<Peinado>(['largo', 'largo', 'trenza', 'mono', 'rizos', 'coleta', 'melena', 'corto']), torso: de(torsos), ropa, ropa2, fondo: rasgos.fondo2, extras, rasgos });
}

/** v0.99.257: ficha de un hijo o una hija del Rey a partir de la de su madre (ya preparada para cada esposa): se le parece
 *  (piel, ojos, colores de su casa, fondo de su tierra) pero con 18 años; los chicos, con pelo corto y ropa de príncipe. */
export function fichaHijo(m: Ficha, mujer: boolean, sem: number): Ficha {
  const h = (n: number) => (((sem * 9301 + n * 49297 + 1) % 233280) + 233280) % 233280 / 233280;
  const fuera: Extra[] = ['corona', 'arrugas', 'ojera', 'cicatriz', 'barba', 'bigote', 'parche', 'monoculo', 'copa', 'casco', 'tricornio', 'gafas'];
  let extras = (m.extras ?? []).filter((e) => !fuera.includes(e));
  const base: Ficha = { ...m, joven: true, viejo: false, unica: false };
  if (mujer) {
    if (!extras.includes('tiara') && !extras.includes('flor')) extras = [...extras, h(1) < 0.5 ? 'flor' : 'tiara'];
    const largos: Peinado[] = ['largo', 'trenza', 'melena', 'ondas', 'rizos'];
    const peinado = largos.includes(m.peinado) ? m.peinado : largos[Math.floor(h(5) * largos.length)];
    return { ...base, mujer: true, extras, peinado, torso: m.torso === 'armadura' || m.torso === 'uniforme' || m.torso === 'harapos' ? 'vestido' : m.torso };
  }
  extras = extras.filter((e) => !['tiara', 'velo', 'flor', 'pendientes', 'collar'].includes(e));
  return { ...base, mujer: false, extras, peinado: 'corto',
    norte: undefined, torso: m.torso === 'armadura' ? 'armadura' : h(3) < 0.5 ? 'tunica' : 'capa', pelo: h(4) < 0.35 ? '#5a3a1a' : m.pelo,
    rasgos: m.rasgos ? { ...m.rasgos, panuelo: undefined, diadema: undefined, colorete: 0 } : undefined };
}
/** v0.99.257: el bebé envuelto en su trapo (el color del trapo y el mechón de pelo salen de su madre). */
export function retratoBebe(m: Ficha, mujer: boolean, clave: string): HTMLCanvasElement {
  const k = 'bebe:' + clave; const ya = cache.get(k); if (ya) return ya;
  const S = 64, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!;
  const px = (x: number, y: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const R = (col: string, x: number, y: number, w: number, hh: number) => { g.fillStyle = col; g.fillRect(x, y, w, hh); };
  const elipse = (cx: number, cy: number, rx: number, ry: number, col: string | ((x: number, y: number) => string | null)) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) { const t = 1 - ((y + 0.5 - cy) / ry) ** 2; if (t < 0) continue; const w = rx * Math.sqrt(t);
      for (let x = Math.round(cx - w); x < Math.round(cx + w); x++) { const cc = typeof col === 'string' ? col : col(x, y); if (cc) px(x, y, cc); } }
  };
  for (let y = 0; y < S; y++) R(tono(m.fondo, 0.2 - y / S * 0.4), 0, y, S, 1);
  for (let r = 24; r > 8; r -= 4) elipse(32, 30, r, r, tono(m.fondo, 0.1 + (24 - r) * 0.01));
  // cuna de mimbre
  elipse(32, 58, 28, 9, (x, y) => ((x + y) % 4 === 0 ? '#8a5a2a' : (x - y) % 4 === 0 ? '#b8844a' : '#a87038'));
  R('#6a4018', 4, 56, 56, 1);
  // trapo (fardo) con pliegues
  const trapo = mujer ? '#f2c8d8' : '#c8dcf2', trS = tono(trapo, -0.18), trL = tono(trapo, 0.4);
  elipse(32, 42, 17, 16, (x) => (x > 40 ? trS : x < 22 ? trL : trapo));
  for (let k = 0; k < 4; k++) for (let x = 18; x < 47; x++) { const y = 40 + k * 5 + Math.round(Math.sin(x / 4 + k) * 1.2); if (Math.abs(x - 32) < 15 - k) px(x, y, trS); }
  R(tono(m.ropa2, 0), 20, 49, 24, 2); px(32, 50, '#ffffff'); // lazo con el color de la casa de su madre
  // capucha del trapo alrededor de la cara
  elipse(32, 27, 13, 12, (x) => (x > 38 ? trS : trapo));
  // cara redonda, ojos cerrados, mofletes
  const piel = m.especie === 'automata' ? '#f0d8c0' : m.piel, pS = tono(piel, -0.18), pO = tono(piel, -0.45);
  elipse(32, 28, 9, 8.5, (x, y) => (x > 37 || y > 33 ? pS : piel));
  R(tono(m.pelo, 0.05), 29, 20, 6, 2); px(33, 19, m.pelo); px(34, 18, m.pelo); // mechón
  for (const ox of [27, 34]) { px(ox, 27, pO); R(pO, ox + 1, 28, 2, 1); px(ox + 3, 27, pO); } // ojos cerrados
  R(tono('#e87a7a', 0.35), 25, 30, 3, 2); R(tono('#e87a7a', 0.35), 37, 30, 3, 2);
  px(32, 30, pS); R(tono('#e87a7a', -0.1), 31, 32, 2, 1); // naricilla y boca
  // estrellitas de sueño
  for (const [a, b] of [[50, 12], [55, 7], [12, 14]]) { px(a, b, '#ffffff'); px(a - 1, b, '#fff0c0'); px(a + 1, b, '#fff0c0'); px(a, b - 1, '#fff0c0'); px(a, b + 1, '#fff0c0'); }
  cache.set(k, c); return c;
}
