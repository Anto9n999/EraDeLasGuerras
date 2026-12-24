// v0.99.210: cada objeto del inventario usa el sprite que YA existe en el juego: el de la planta de la que sale
// (flor, seta, bayas…) o el del animal que lo suelta (lana → oveja, huevo → gallina…). Si no tiene, se usa el icono genérico.
import { ITEMS, PLANTAS, IDS_PLANTAS } from '../juego/flora';
import { spriteP } from './flora';
import { spriteF } from './criaturas';
import { LADO, pixeles } from './ingredientes';
import { imgPieza, lienzoObjeto } from './objetos/indice';
import { CONSUMIBLES_DIB } from './objetos/consumibles';

const esConsumible = (id: string) => CONSUMIBLES_DIB.includes(id); // pociones, platos y mejoras: a 48×48 y 32×32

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
  { const c = dibujado(id) ?? lienzoObjeto(id, 32); if (c) return c; }
  if (!dePlanta) { dePlanta = {}; for (const p of IDS_PLANTAS) { const it = PLANTAS[p].da[0]; if ((p as string) === it || PLANTAS[p].nombre === (ITEMS as Record<string, { nombre: string }>)[it]?.nombre) dePlanta[it] = p; } /* v0.99.416: primero la planta que se llama igual (el girasol salía azul) */ for (const p of IDS_PLANTAS) { const it = PLANTAS[p].da[0]; if (PLANTAS[p].forma !== 'hierba' && !dePlanta[it]) dePlanta[it] = p; } }
  const p = dePlanta[id];
  if (p && spriteP[p]) return spriteP[p];
  const a = DE_ANIMAL[id];
  if (a && spriteF[a as keyof typeof spriteF]?.[0]) return spriteF[a as keyof typeof spriteF][0];
  return null;
}
/** <img> del objeto en una caja de `tam` píxeles, siempre a escala entera (1×, 2×…); si no hay dibujo, devuelve `alterno` (el icono genérico). */
export function imgItem(id: string, alterno: string, tam = 32): string {
  if (esConsumible(id)) return imgPieza(id, tam === 48 || tam === 96 ? tam : tam >= 64 ? 64 : 32);
  const c = spriteItem(id); if (!c) return alterno;
  let u = urls.get(id); if (!u) { u = c.toDataURL(); urls.set(id, u); }
  const k = Math.max(1, Math.floor(tam / Math.max(c.width, c.height)));
  return `<img class="px-obj" src="${u}" alt="" width="${c.width * k}" height="${c.height * k}">`;
}
export const _ITEMS = ITEMS;
