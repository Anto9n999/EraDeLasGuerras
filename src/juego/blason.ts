// v0.99.20: BLASÓN DEL REINO. Bandera pintada a mano por el jugador (pixel art de 12×8), colores del Rey
// (ropa, piel, pelo) y pintura de la armadura del ejército (metal y tela). Lógica pura (sin canvas): el dibujo está en main.

/** 16 colores de la bandera (índice hexadecimal 0-f). */
export const PALETA = [
  '#f4efe6', '#1a1414', '#b8322e', '#e86a2a', '#f2c230', '#2a8a4a', '#7fc04a', '#2f6fb0',
  '#7fe0ff', '#5a2fa0', '#c84a9a', '#6a4a2a', '#a9b0bb', '#4a4e58', '#d8b040', '#82201e',
];
export const BANDERA_W = 12, BANDERA_H = 8, TAM = BANDERA_W * BANDERA_H;
const HEX = '0123456789abcdef';

/** Una bandera son 96 caracteres 0-f (fila a fila). */
export type Bandera = string;
export const valida = (b: unknown): b is Bandera => typeof b === 'string' && b.length === TAM && /^[0-9a-f]+$/.test(b);
export const colorEn = (b: Bandera, x: number, y: number) => PALETA[HEX.indexOf(b[y * BANDERA_W + x])] ?? PALETA[0];
export function pintar(b: Bandera, x: number, y: number, i: number): Bandera {
  if (x < 0 || y < 0 || x >= BANDERA_W || y >= BANDERA_H || i < 0 || i > 15) return b;
  const p = y * BANDERA_W + x;
  return b.slice(0, p) + HEX[i] + b.slice(p + 1);
}
/** Rellena la mancha del mismo color (cubo de pintura). */
export function rellenar(b: Bandera, x: number, y: number, i: number): Bandera {
  if (x < 0 || y < 0 || x >= BANDERA_W || y >= BANDERA_H) return b;
  const a = [...b], viejo = a[y * BANDERA_W + x], nuevo = HEX[i];
  if (viejo === nuevo) return b;
  const pila = [[x, y]];
  while (pila.length) {
    const [px, py] = pila.pop()!;
    if (px < 0 || py < 0 || px >= BANDERA_W || py >= BANDERA_H || a[py * BANDERA_W + px] !== viejo) continue;
    a[py * BANDERA_W + px] = nuevo;
    pila.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
  }
  return a.join('');
}

export type Plantilla = 'lisa' | 'franjas' | 'tercios' | 'cruz' | 'aspa' | 'cuartel' | 'sol' | 'dragon' | 'engranaje' | 'torre';
export const PLANTILLAS: { id: Plantilla; nombre: string }[] = [
  { id: 'lisa', nombre: 'Lisa' }, { id: 'franjas', nombre: 'Franjas' }, { id: 'tercios', nombre: 'Tercios' }, { id: 'cruz', nombre: 'Cruz' },
  { id: 'aspa', nombre: 'Aspa' }, { id: 'cuartel', nombre: 'Cuartelada' }, { id: 'sol', nombre: 'Sol' }, { id: 'dragon', nombre: 'Dragón' },
  { id: 'engranaje', nombre: 'Engranaje' }, { id: 'torre', nombre: 'Torre' },
];
// figuras de 6×6 centradas (x 3-8, y 1-6)
const FIGURAS: Partial<Record<Plantilla, string[]>> = {
  sol: ['..#..#', '.####.', '######', '######', '.####.', '#..#..'],
  dragon: ['##....', '.##..#', '..####', '.#####', '##.#..', '#..##.'],
  engranaje: ['.#..#.', '######', '##..##', '##..##', '######', '.#..#.'],
  torre: ['#.#.#.', '#####.', '.###..', '.#.#..', '.###..', '#####.'],
};
/** Bandera a partir de una plantilla y dos colores (índices de la paleta). */
export function plantilla(id: Plantilla, fondo: number, figura: number): Bandera {
  const f = HEX[fondo & 15], g = HEX[figura & 15], a: string[] = [];
  for (let y = 0; y < BANDERA_H; y++) for (let x = 0; x < BANDERA_W; x++) {
    let usa = false;
    if (id === 'franjas') usa = y % 4 >= 2;
    else if (id === 'tercios') usa = x >= 4 && x < 8;
    else if (id === 'cruz') usa = x === 4 || x === 5 || y === 3 || y === 4;
    else if (id === 'aspa') usa = Math.abs(x * (BANDERA_H / BANDERA_W) - y) < 0.8 || Math.abs((BANDERA_W - 1 - x) * (BANDERA_H / BANDERA_W) - y) < 0.8;
    else if (id === 'cuartel') usa = (x < 6) !== (y < 4);
    else if (FIGURAS[id]) { const fy = y - 1, fx = x - 3; usa = fy >= 0 && fy < 6 && fx >= 0 && fx < 6 && FIGURAS[id]![fy][fx] === '#'; }
    a.push(usa ? g : f);
  }
  return a.join('');
}
/** v0.99.507: el color de la paleta más parecido a uno cualquiera (el estandarte ya no es solo de los prefijados). */
export function masParecido(h: string) {
  const [r, g, b] = /^#[0-9a-f]{6}$/i.test(h) ? hexRgb(h) : hexRgb(PALETA[2]), d = PALETA.map((c) => { const [x, y, z] = hexRgb(c); return (x - r) ** 2 + (y - g) ** 2 + (z - b) ** 2; });
  return d.indexOf(Math.min(...d));
}
/** Bandera por defecto: lisa del color del estandarte con un sol dorado. */
export function porDefecto(estandarte = '#b8322e'): Bandera {
  const i = masParecido(estandarte);
  return plantilla('sol', i, i === 4 ? 2 : 4);
}
/** Color dominante (el más repetido): para el estandarte y las marcas del mapa. */
export function dominante(b: Bandera) {
  const n = new Map<string, number>();
  for (const ch of b) n.set(ch, (n.get(ch) ?? 0) + 1);
  let mejor = '2', k = -1;
  for (const [ch, v] of n) if (v > k) { k = v; mejor = ch; }
  return PALETA[HEX.indexOf(mejor)];
}

// ---------------- colores del Rey y del ejército ----------------
export const ROPAS = ['#b8322e', '#2f6fb0', '#2a8a4a', '#7a2a8a', '#c8901c', '#2a2a2a', '#e8e0d0', '#3a8ab0', '#8a1c2e', '#5a6a3a'];
export const PIELES = ['#f6d8b8', '#f0c8a0', '#d9a477', '#b8845a', '#8a5a3a', '#5a3a24'];
export const PELOS = ['#5a3a22', '#2a1c14', '#c8901c', '#8a3a1c', '#d8d0c0', '#a9b0bb'];
export const METALES = ['#a9b0bb', '#d8b040', '#b87333', '#4a4e58', '#e8e8f0', '#7fe0ff', '#2a2a30'];
export const TELAS = ['#b8322e', '#2f6fb0', '#2a8a4a', '#7a2a8a', '#c8901c', '#2a2a2a', '#e8e0d0', '#e86a2a'];

export interface Blason {
  bandera?: Bandera;
  /** Rey: ropa, piel y pelo (vacío = los del rango) */
  ropa?: string; piel?: string; pelo?: string;
  /** Ejército: metal de la armadura y tela del uniforme (vacío = los de siempre) */
  metal?: string; tela?: string;
}

// ---------------- recoloreado de sprites (lógica pura, por píxel) ----------------
export const hexRgb = (h: string): [number, number, number] => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const rgbHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const oscurecer = (h: string, f = 0.7) => { const [r, g, b] = hexRgb(h); return rgbHex(r * f, g * f, b * f); };
/** ¿Qué es este píxel de una tropa? metal (gris claro), tela (rojo del uniforme) o nada (piel, madera, contorno…). */
export function clasificar(r: number, g: number, b: number): 'metal' | 'tela' | null {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510, sat = mx === 0 ? 0 : (mx - mn) / mx;
  if (sat < 0.16 && l > 0.42 && l < 0.9) return 'metal';
  if (r > 100 && r > g * 2 && r > b * 2 && sat > 0.5) return 'tela';
  return null;
}
/** Nuevo color de un píxel: el tono elegido con la luz del original (para que las sombras sigan siendo sombras). */
export function tintar(r: number, g: number, b: number, destino: string, tipo: 'metal' | 'tela'): [number, number, number] {
  const [dr, dg, db] = hexRgb(destino), l = (r + g + b) / 3, ref = tipo === 'metal' ? 175 : (184 + 50 + 46) / 3;
  const f = Math.max(0.45, Math.min(1.35, l / ref));
  return [dr * f, dg * f, db * f].map((v) => Math.max(0, Math.min(255, Math.round(v)))) as [number, number, number];
}
