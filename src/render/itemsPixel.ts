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
  return null;
}

/** <img> del objeto con su sprite; si no hay, devuelve `alterno` (el icono genérico). */
export function imgItem(id: string, alterno: string, tam = 32): string {
  let u = urls.get(id);
  if (u === undefined) { u = spriteItem(id)?.toDataURL() ?? ''; if (u) urls.set(id, u); }
  if (!u) return alterno;
  return `<img src="${u}" alt="" style="width:${tam}px;height:${tam}px;object-fit:contain;image-rendering:pixelated">`;
}
export const _ITEMS = ITEMS;
