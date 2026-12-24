// v0.99.210: cada objeto del inventario usa el sprite que YA existe en el juego: el de la planta de la que sale
// (flor, seta, bayas…) o el del animal que lo suelta (lana → oveja, huevo → gallina…). Si no tiene, se usa el icono genérico.
import { ITEMS, PLANTAS, IDS_PLANTAS } from '../juego/flora';
import { spriteP } from './flora';
import { spriteF } from './criaturas';
import { LADO, pixeles } from './ingredientes';

const DE_ANIMAL: Record<string, string> = { carne: 'cerdo', cuero: 'vaca', leche: 'vaca', lana: 'oveja', huevo: 'gallina', plumas: 'gallina', pescado: 'salmon', cuerno: 'ciervo', colmillo: 'jabali', escama: 'lagartija', miel: 'abeja', grasa: 'cerdo' };
let dePlanta: Record<string, string> | null = null;
const urls = new Map<string, string>();

/** Sprite existente del objeto (canvas), o null si solo tiene el icono genérico de su tipo. */
const dibujados = new Map<string, HTMLCanvasElement | null>();
/** dibujo propio de 32×32 (ingredientes.ts) */
function dibujado(id: string): HTMLCanvasElement | null {
  if (dibujados.has(id)) return dibujados.get(id)!;
  const p = pixeles(id); let c: HTMLCanvasElement | null = null;
  if (p) { c = document.createElement('canvas'); c.width = c.height = LADO; const g = c.getContext('2d')!; p.forEach((q, i) => { if (q) { g.fillStyle = `rgb(${q})`; g.fillRect(i % LADO, (i / LADO) | 0, 1, 1); } }); }
  dibujados.set(id, c); return c;
}
export function spriteItem(id: string): HTMLCanvasElement | null {
  { const c = dibujado(id); if (c) return c; }
  if (!dePlanta) { dePlanta = {}; for (const p of IDS_PLANTAS) { const it = PLANTAS[p].da[0]; if ((p as string) === it || PLANTAS[p].nombre === (ITEMS as Record<string, { nombre: string }>)[it]?.nombre) dePlanta[it] = p; } /* v0.99.416: primero la planta que se llama igual (el girasol salía azul) */ for (const p of IDS_PLANTAS) { const it = PLANTAS[p].da[0]; if (PLANTAS[p].forma !== 'hierba' && !dePlanta[it]) dePlanta[it] = p; } }
  const p = dePlanta[id];
  if (p && spriteP[p]) return spriteP[p];
  const a = DE_ANIMAL[id];
  if (a && spriteF[a as keyof typeof spriteF]?.[0]) return spriteF[a as keyof typeof spriteF][0];
  return consumible(id);
}
// v0.99.221: dibujos pixel de lo que se PREPARA (pociones, platos, remedios): frasco con su color, cuenco, venda, cecina…
const LIQ: Record<string, string> = { pocion_vida: '#d83a3a', pocion_vida_mayor: '#ff2a5a', pocion_vigor: '#4ac85a', pocion_celeridad: '#5ac8e8', pocion_fuerza: '#e87a2a', pocion_piedra: '#9a9aa8', pocion_calma: '#c8a0e8', pocion_cazador: '#c8c83a', elixir_ambar: '#f0a020', polvo_fosil: '#d8c8a0', elixir_aurora: '#7af0d0', pocion_setas: '#a04ac8', infusion: '#e8a050', antidoto: '#5ac84a', elixir_eter: '#5fc8f0', tonico_vigor: '#f2d030' };
const SOPA: Record<string, string> = { estofado: '#8a4a2a', sopa: '#d8c890', guiso_setas: '#7a5a3a', caldo_norte: '#c89a5a', abono: '#5a4a2a', conserva: '#e07a3a' };
const cacheC = new Map<string, HTMLCanvasElement | null>();
function consumible(id: string): HTMLCanvasElement | null {
  if (cacheC.has(id)) return cacheC.get(id)!;
  const it = (ITEMS as Record<string, { tipo: string }>)[id]; if (!it || it.tipo === 'ingrediente') { cacheC.set(id, null); return null; }
  // v0.99.229: a 32×32 (antes 16) y con contorno automático, para que se entienda qué es cada cosa en la barra
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d')!;
  const r = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const circ = (cx: number, cy: number, rad: number, col: string) => { for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad + rad * 0.6) r(cx + x, cy + y, 1, 1, col); };
  const vapor = (x: number) => { for (let i = 0; i < 3; i++) { r(x + i * 5, 2 + (i % 2), 1, 2, '#ffffffb0'); r(x + 1 + i * 5, 4 + (i % 2), 1, 2, '#ffffffb0'); r(x + i * 5, 6 + (i % 2), 1, 1, '#ffffff70'); } };
  if (id === 'venda') { // rollo de venda con la cruz blanca sobre rojo y la tira suelta
    r(4, 9, 18, 16, '#e8dcc0'); r(4, 9, 18, 3, '#fffaf0'); r(4, 22, 18, 3, '#c8b898'); for (let y = 12; y < 22; y += 3) r(4, y, 18, 1, '#d8c8a8');
    r(7, 12, 12, 11, '#c8281e'); r(7, 12, 12, 1, '#e85a4a'); r(11, 13, 4, 9, '#ffffff'); r(9, 16, 8, 3, '#ffffff');
    r(22, 18, 6, 5, '#f3e7c8'); r(26, 22, 4, 5, '#f3e7c8'); r(22, 18, 6, 1, '#fffaf0'); r(9, 7, 3, 2, '#6aa84a'); r(12, 6, 2, 2, '#4f8a3a'); // hierbas
  } else if (id === 'cecina' || id === 'brocheta') {
    if (id === 'brocheta') { r(1, 15, 30, 2, '#c8a070'); r(1, 15, 30, 1, '#e8c898'); [[5, '#a8402a'], [12, '#e8c040'], [19, '#a8402a'], [25, '#5a9a3a']].forEach(([x, col]) => { r(x as number, 11, 5, 10, col as string); r(x as number, 11, 5, 2, '#ffffff40'); }); }
    else { // tiras de carne curada atadas con cordel
      [[4, 6, 22], [6, 13, 22], [3, 20, 22]].forEach(([x, y, w]) => { r(x, y, w, 6, '#8a2a1a'); r(x + 1, y + 1, w - 2, 4, '#b8482e'); r(x + 1, y + 1, w - 2, 1, '#d8705a'); r(x + 4, y + 3, 3, 1, '#f3e7c8'); r(x + 12, y + 2, 2, 1, '#f3e7c8'); r(x + 17, y + 4, 2, 1, '#f3e7c8'); });
      r(14, 4, 3, 24, '#d8c090'); r(14, 4, 1, 24, '#f0e0b0'); r(17, 26, 4, 2, '#d8c090');
    }
  } else if (id === 'infusion') { // taza humeante con hoja
    vapor(9); r(5, 12, 18, 14, '#f0e8d8'); r(5, 12, 18, 2, '#ffffff'); r(7, 13, 14, 3, LIQ.infusion); r(7, 13, 14, 1, '#f8c880');
    r(23, 15, 4, 8, '#f0e8d8'); r(25, 17, 2, 4, '#00000000'); g.clearRect(24, 17, 2, 4); r(4, 26, 22, 3, '#d8d0c0'); r(9, 19, 4, 3, '#5a9a3a'); r(11, 18, 3, 2, '#7ac85a'); r(13, 22, 2, 1, '#c8a0e8');
  } else if (id === 'tortilla' || id === 'pastel' || id === 'banquete') {
    r(2, 22, 28, 6, '#e8e0d0'); r(2, 22, 28, 1, '#ffffff'); r(4, 27, 24, 1, '#b8b0a0');
    if (id === 'pastel') { r(7, 10, 18, 13, '#e8c890'); r(7, 10, 18, 4, '#c87ac8'); r(7, 13, 18, 1, '#a04aa0'); r(15, 4, 2, 6, '#f0e8d0'); r(15, 2, 2, 2, '#ffb040'); r(10, 17, 12, 1, '#c89a5a'); }
    else if (id === 'banquete') { circ(16, 16, 8, '#b8682a'); circ(14, 14, 4, '#d88a4a'); r(22, 8, 3, 10, '#f3e7c8'); r(21, 7, 5, 3, '#f3e7c8'); r(6, 18, 4, 4, '#5a9a3a'); r(25, 19, 3, 3, '#d83a3a'); }
    else { circ(16, 17, 8, '#e8b040'); circ(14, 15, 4, '#f8d060'); r(12, 18, 2, 2, '#c87a20'); r(19, 14, 2, 2, '#c87a20'); }
  } else if (SOPA[id] || it.tipo === 'comida' || it.tipo === 'mejora') { // cuenco humeante con cuchara
    const col = SOPA[id] ?? '#c89a5a';
    vapor(10); r(3, 13, 26, 3, col); r(3, 13, 26, 1, '#ffffff50'); r(8, 14, 3, 2, '#e8c070'); r(17, 14, 3, 2, '#5a9a3a'); r(23, 14, 2, 2, '#d8705a');
    r(3, 16, 26, 4, '#a8703a'); r(5, 20, 22, 4, '#8a5a2a'); r(8, 24, 16, 3, '#6a4220'); r(3, 16, 26, 1, '#c89058'); r(10, 27, 12, 2, '#5a3818');
    r(22, 4, 2, 10, '#c8c8d0'); r(21, 3, 4, 3, '#e8e8f0');
  } else { // frasco: redondo (pociones), alto y facetado (elixires y tónicos)
    const col = LIQ[id] ?? '#d83a3a', alto = id.startsWith('elixir') || id === 'tonico_vigor' || id === 'antidoto', mayor = id.includes('mayor');
    const osc = '#00000040';
    r(13, 1, 6, 4, '#a8703a'); r(13, 1, 6, 1, '#d8a060'); r(12, 5, 8, 1, '#5a3818'); r(13, 6, 6, 4, '#c8e0f0'); r(13, 6, 2, 4, '#ffffff');
    if (alto) { r(9, 10, 14, 19, '#c8e0f0'); r(10, 15, 12, 13, col); r(10, 15, 12, 2, '#ffffff60'); r(10, 25, 12, 3, osc); r(10, 11, 2, 15, '#ffffffa0'); r(8, 28, 16, 2, '#a8c0d0'); }
    else { const rad = mayor ? 11 : 10; circ(16, 20, rad, '#c8e0f0'); for (let y = 15; y <= 20 + rad; y++) for (let x = -rad; x <= rad; x++) { const dy = y - 20; if (x * x + dy * dy <= (rad - 1) * (rad - 1)) r(16 + x, y, 1, 1, y > 26 ? '#0000' : col); } r(7, 26, 18, 3, osc); r(9, 15, 14, 1, '#ffffff70'); r(9, 16, 2, 5, '#ffffffc0'); r(10, 14, 2, 2, '#ffffff'); }
    r(13, 20, 2, 2, '#ffffff90'); r(18, 23, 1, 1, '#ffffff90'); r(16, 18, 1, 1, '#ffffff70'); // burbujas
    if (id === 'tonico_vigor') { r(17, 15, 3, 2, '#fffaf0'); r(15, 17, 4, 2, '#fffaf0'); r(14, 19, 3, 2, '#fffaf0'); r(13, 21, 2, 3, '#fffaf0'); }
    if (id === 'antidoto') { r(12, 18, 3, 2, '#2a6a2a'); r(14, 16, 4, 6, '#2a6a2a'); r(17, 19, 3, 2, '#2a6a2a'); }
    if (mayor) { r(24, 8, 2, 2, '#fff4a0'); r(26, 6, 1, 1, '#fff4a0'); r(5, 10, 1, 1, '#fff4a0'); }
  }
  // contorno oscuro de 1 px alrededor de todo lo dibujado
  const d = g.getImageData(0, 0, 32, 32), a = d.data, o = new Uint8ClampedArray(a);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const i = (y * 32 + x) * 4; if (a[i + 3] > 40) continue;
    const lleno = (xx: number, yy: number) => xx >= 0 && yy >= 0 && xx < 32 && yy < 32 && a[(yy * 32 + xx) * 4 + 3] > 120;
    if (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1)) { o[i] = 0x2a; o[i + 1] = 0x1a; o[i + 2] = 0x0c; o[i + 3] = 255; }
  }
  d.data.set(o); g.putImageData(d, 0, 0);
  cacheC.set(id, c); return c;
}

/** <img> del objeto en una caja de `tam` píxeles, siempre a escala entera (1×, 2×…); si no hay dibujo, devuelve `alterno` (el icono genérico). */
export function imgItem(id: string, alterno: string, tam = 32): string {
  const c = spriteItem(id); if (!c) return alterno;
  let u = urls.get(id); if (!u) { u = c.toDataURL(); urls.set(id, u); }
  const k = Math.max(1, Math.floor(tam / Math.max(c.width, c.height)));
  return `<img class="px-obj" src="${u}" alt="" width="${c.width * k}" height="${c.height * k}">`;
}
export const _ITEMS = ITEMS;
