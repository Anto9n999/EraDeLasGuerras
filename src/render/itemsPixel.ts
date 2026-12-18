// v0.99.210: cada objeto del inventario usa el sprite que YA existe en el juego: el de la planta de la que sale
// (flor, seta, bayas…) o el del animal que lo suelta (lana → oveja, huevo → gallina…). Si no tiene, se usa el icono genérico.
import { ITEMS, PLANTAS, IDS_PLANTAS } from '../juego/flora';
import { spriteP } from './flora';
import { spriteF } from './criaturas';

const DE_ANIMAL: Record<string, string> = { carne: 'cerdo', cuero: 'vaca', leche: 'vaca', lana: 'oveja', huevo: 'gallina', plumas: 'gallina', pescado: 'salmon', cuerno: 'ciervo', colmillo: 'jabali', escama: 'lagartija', miel: 'abeja', grasa: 'cerdo' };
let dePlanta: Record<string, string> | null = null;
const urls = new Map<string, string>();

/** Sprite existente del objeto (canvas), o null si solo tiene el icono genérico de su tipo. */
export function spriteItem(id: string): HTMLCanvasElement | null {
  if (!dePlanta) { dePlanta = {}; for (const p of IDS_PLANTAS) { const it = PLANTAS[p].da[0]; if (PLANTAS[p].forma !== 'hierba' && !dePlanta[it]) dePlanta[it] = p; } }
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
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d')!;
  const r = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const k = '#2a1a0c';
  if (id === 'venda') { r(3, 5, 10, 7, k); r(4, 6, 8, 5, '#f3e7c8'); r(4, 6, 8, 1, '#fffaf0'); r(7, 6, 2, 5, '#4f8a3a'); r(10, 9, 4, 3, k); r(11, 10, 3, 1, '#f3e7c8'); }
  else if (id === 'cecina' || id === 'brocheta') { r(2, 6, 12, 5, k); r(3, 7, 10, 3, '#a8402a'); r(3, 7, 10, 1, '#d4664a'); r(5, 8, 1, 1, '#f3e7c8'); r(9, 8, 2, 1, '#f3e7c8'); if (id === 'brocheta') { r(0, 8, 16, 1, '#b07c48'); r(6, 6, 1, 5, '#4f8a3a'); } }
  else if (id === 'tortilla' || id === 'pastel' || id === 'banquete') { r(1, 9, 14, 4, k); r(2, 10, 12, 2, '#e8e0d0'); r(3, 5, 10, 5, k); r(4, 6, 8, 3, id === 'pastel' ? '#8a4aa0' : id === 'banquete' ? '#a8402a' : '#f0cf7a'); r(4, 6, 8, 1, id === 'pastel' ? '#c08ad0' : id === 'banquete' ? '#d4664a' : '#fff0b0'); if (id === 'banquete') r(11, 3, 2, 3, '#f3e7c8'); }
  else if (SOPA[id] || it.tipo === 'comida' || it.tipo === 'mejora') { const col = SOPA[id] ?? '#c89a5a'; r(1, 6, 14, 2, k); r(2, 7, 12, 1, col); r(2, 8, 12, 4, k); r(3, 8, 10, 3, '#b07c48'); r(3, 8, 10, 1, '#d8a870'); r(5, 12, 6, 2, k); r(5, 3, 1, 2, '#e8e8f0'); r(9, 2, 1, 3, '#e8e8f0'); }
  else { // frasco
    const col = LIQ[id] ?? '#d83a3a', mayor = id.includes('mayor') || id.startsWith('elixir') || id === 'tonico_vigor';
    r(6, 0, 4, 2, '#8a5a2a'); r(6, 2, 4, 2, k); r(7, 2, 2, 2, '#c8e0f0');
    r(mayor ? 2 : 3, 4, mayor ? 12 : 10, 11, k); r(mayor ? 3 : 4, 5, mayor ? 10 : 8, 9, '#c8e0f0'); r(mayor ? 3 : 4, 8, mayor ? 10 : 8, 6, col); r(mayor ? 4 : 5, 6, 1, 3, '#ffffff'); r(mayor ? 3 : 4, 8, mayor ? 10 : 8, 1, '#ffffff60');
    if (id === 'tonico_vigor') { r(7, 9, 2, 1, k); r(6, 10, 2, 1, k); r(8, 11, 2, 1, k); }
  }
  cacheC.set(id, c); return c;
}

/** <img> del objeto con su sprite; si no hay, devuelve `alterno` (el icono genérico). */
export function imgItem(id: string, alterno: string, tam = 32): string {
  let u = urls.get(id);
  if (u === undefined) { u = spriteItem(id)?.toDataURL() ?? ''; if (u) urls.set(id, u); }
  if (!u) return alterno;
  return `<img src="${u}" alt="" style="width:${tam}px;height:${tam}px;object-fit:contain;image-rendering:pixelated">`;
}
export const _ITEMS = ITEMS;
