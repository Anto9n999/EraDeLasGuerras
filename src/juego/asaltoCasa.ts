// v0.99.522 (U039): las hordas vienen a destruir la ciudad y el castillo, no a robar. Si el castillo cae, se pierde la partida. Lógica pura.
import * as E from './economia';
import * as HU from './huella';
import { rectDeCastillo } from './escalas';
import type { Ciudad, Economia, Edificio } from './economia';

/** Golpes que aguanta un edificio: según lo que cuesta de material y su nivel. */
export function vidaEdificio(b: Pick<Edificio, 'tipo' | 'nivel'>): number {
  const c = E.DEF[b.tipo].coste, mat = (c.madera ?? 0) + (c.piedra ?? 0) * 1.6 + (c.hierro ?? 0) * 3;
  return Math.round(Math.min(900, Math.max(140, mat * 1.2)) * (1 + 0.35 * (b.nivel - 1)));
}
export const vidaCastillo = (nivel: number) => 2000 + 700 * (nivel - 1);
/** Lo que se recompone solo por segundo cuando no hay ataque (fracción de su vida). */
export const REPARA_ED = 1 / 500, REPARA_CASTILLO = 1 / 700;
/** Los que van a por las casas las buscan hasta esta distancia; el resto va derecho al castillo. */
export const BUSCA = 6;
export type Pieza = { x: number; y: number; id: number | 'castillo' };

const enRect = (r: { x: number; y: number; w: number; h: number }, x: number, y: number) => ({ x: Math.max(r.x, Math.min(r.x + r.w, x)), y: Math.max(r.y, Math.min(r.y + r.h, y)) });
/** El muro más cercano que puede golpear quien está en (x, y): el castillo si lo tiene a mano; si no, un edificio de la ciudad (solo quien va arrasando). */
export function blanco(e: Pick<Economia, 'edificios'>, c: Ciudad, x: number, y: number, arrasa: boolean, castillo = true): Pieza | null {
  const k = enRect(rectDeCastillo(c.x, c.y, c.tam ?? c.nivel, c.rot), x, y), dk = Math.hypot(k.x - x, k.y - y);
  if (castillo && dk < 2.2) return { ...k, id: 'castillo' };
  let mejor: Pieza | null = null, dm = arrasa ? BUSCA : 1.4; // aunque vaya al castillo, tira lo que le estorba
  for (const b of e.edificios) {
    if (b.colonia !== undefined || Math.abs(b.x - x) > BUSCA + 8 || Math.abs(b.y - y) > BUSCA + 8) continue;
    const p = enRect(HU.rectDe(b), x, y), d = Math.hypot(p.x - x, p.y - y);
    if (d < dm) { dm = d; mejor = { ...p, id: b.id }; }
  }
  return mejor;
}
/** Golpe a una pieza. Devuelve el edificio si se viene abajo, 'castillo' si cae el castillo, o null. */
export function golpear(e: Pick<Economia, 'edificios'>, c: Ciudad, id: Pieza['id'], dano: number): Edificio | 'castillo' | null {
  if (id === 'castillo') { c.golpes = Math.min(1, (c.golpes ?? 0) + dano / vidaCastillo(c.nivel)); return c.golpes >= 1 ? 'castillo' : null; }
  const b = e.edificios.find((q) => q.id === id); if (!b) return null;
  b.golpes = Math.min(1, (b.golpes ?? 0) + dano / vidaEdificio(b));
  return b.golpes >= 1 ? b : null;
}
export function reparar(e: Pick<Economia, 'edificios'>, c: Ciudad, dt: number) {
  if (c.golpes) { c.golpes -= dt * REPARA_CASTILLO; if (c.golpes <= 0) delete c.golpes; }
  for (const b of e.edificios) if (b.golpes) { b.golpes -= dt * REPARA_ED; if (b.golpes <= 0) delete b.golpes; }
}
