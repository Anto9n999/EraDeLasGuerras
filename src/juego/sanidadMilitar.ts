// v0.99.512 (U027) — SANIDAD MILITAR. El puesto de socorro cura a los soldados que tiene cerca; el hospital militar cura más, llega más lejos y tiene
// camas: a quien cae dentro de su alcance se lo llevan y vuelve al rato. En calma, los heridos de la ciudad van solos a curarse. Sin DOM.
import { vidaMax, type Unidad } from './combate';
import { activo, type Economia, type Edificio } from './economia';
import * as HU from './huella';
import { valorEra } from './mejorasEra';

export type Tipo = 'puesto_socorro' | 'hospital_militar';
export const SANIDAD: Record<Tipo, { radio: number; cura: number; camas: number }> = { puesto_socorro: { radio: 9, cura: 0.015, camas: 0 }, hospital_militar: { radio: 16, cura: 0.025, camas: 3 } };
export const esSanidad = (t: string): t is Tipo => t in SANIDAD;
/** el que está grave en una cama */
export interface Ingresado { u: Unidad; ed: number; t: number }
export interface Sanidad { camas: Ingresado[]; salvados: number; curados: number }
export const nueva = (): Sanidad => ({ camas: [], salvados: 0, curados: 0 });
export const normalizar = (x: Partial<Sanidad> | undefined): Sanidad => ({ ...nueva(), ...(x ?? {}), camas: (Array.isArray(x?.camas) ? x!.camas! : []).filter((q) => q?.u?.tipo && Number.isFinite(q.t)) });
/** segundos en cama */ export const CAMA_S = 75;
/** va al hospital por debajo de esto */ export const HERIDO = 0.6;
export const radio = (b: Edificio) => SANIDAD[b.tipo as Tipo].radio + 1.5 * (b.nivel - 1);
/** vida por segundo (fracción de la suya) */
export const cura = (b: Edificio, era: number) => SANIDAD[b.tipo as Tipo].cura * (1 + 0.25 * (b.nivel - 1)) * valorEra(b.tipo as Tipo, era);
export const camas = (b: Edificio, era: number) => Math.round(SANIDAD[b.tipo as Tipo].camas * b.nivel * valorEra(b.tipo as Tipo, era));
export const edificios = (e: Economia) => e.edificios.filter((b) => esSanidad(b.tipo) && activo(b));
export const centro = (b: Edificio) => { const [w, h] = HU.tam(b); return { x: b.x + w / 2, y: b.y + h / 2 }; };
const cerca = (b: Edificio, x: number, y: number) => { const c = centro(b); return Math.hypot(c.x - x, c.y - y); };
/** la cama libre para quien cae en (x, y): basta con que lo alcance un puesto de socorro o el propio hospital */
export function camaPara(s: Sanidad, e: Economia, x: number, y: number, era: number): Edificio | null {
  const l = edificios(e); if (!l.some((b) => cerca(b, x, y) <= radio(b))) return null;
  return l.filter((b) => b.tipo === 'hospital_militar' && s.camas.filter((q) => q.ed === b.id).length < camas(b, era)).sort((a, b) => cerca(a, x, y) - cerca(b, x, y))[0] ?? null;
}
/** recoge a un caído. false = no había sitio (o nadie llegaba a tiempo) */
export function recoger(s: Sanidad, e: Economia, u: Unidad, x: number, y: number, era: number): boolean {
  const b = camaPara(s, e, x, y, era); if (!b) return false;
  const q = JSON.parse(JSON.stringify(u)) as Unidad & Record<string, unknown>; for (const k of ['ruta', 'apunta', 'foco', 'orden', 'aCurar', 'retira', 'por', 'atasco', 'aparta', 'huida', 'huye', 'lejos', 'jcast', 'flanco']) delete q[k];
  s.camas.push({ u: q, ed: b.id, t: CAMA_S }); return true;
}
type Curable = Unidad & { /** v0.99.512: va a curarse (o se está curando) en este edificio; `antes`, la orden que tenía */ aCurar?: { ed: number; antes?: { x: number; y: number }; x: number; y: number } };
/** `calma`: no hay enemigos en la ciudad. Devuelve los que salen de su cama, ya curados a medias y en la puerta */
export function tick(s: Sanidad, e: Economia, us: Unidad[], ciudad: { x: number; y: number; radio: number }, rey: { x: number; y: number }, calma: boolean, maquina: (t: Unidad['tipo']) => boolean, era: number, dt: number): Unidad[] {
  const l = edificios(e), salen: Unidad[] = [];
  s.camas = s.camas.filter((q) => { const b = l.find((o) => o.id === q.ed); if ((q.t -= dt) > 0 && (b || e.edificios.some((o) => o.id === q.ed))) return true; const p = b ? HU.puertaPunto(b, 0.8) : ciudad; q.u.x = p.x; q.u.y = p.y; q.u.vida = vidaMax(q.u) * 0.5; q.u.cd = 0; s.salvados++; salen.push(q.u); return false; });
  const reyFuera = Math.hypot(rey.x - ciudad.x, rey.y - ciudad.y) > ciudad.radio + 4;
  for (const u of us as Curable[]) {
    if (u.bando !== 'rey' || u.vida <= 0 || u.bestia || maquina(u.tipo)) continue;
    const max = vidaMax(u), f = u.vida / max, a = u.aCurar;
    if (f < 1) { let c = 0; for (const b of l) if (cerca(b, u.x, u.y) <= radio(b)) c = Math.max(c, cura(b, era)); if (c) { u.vida = Math.min(max, u.vida + max * c * dt); if (u.vida >= max) s.curados++; } }
    if (a) {
      const mia = u.orden && u.orden.x === a.x && u.orden.y === a.y; // si el jugador le ha mandado otra cosa, manda el jugador
      if (!mia) delete u.aCurar;
      else if (f >= 0.98 || !calma || (reyFuera && !a.antes) || !l.some((b) => b.id === a.ed)) { if (a.antes) u.orden = a.antes; else delete u.orden; delete u.aCurar; }
      continue;
    }
    if (!calma || reyFuera || f >= HERIDO || !l.length || u.esc || Math.hypot(u.x - ciudad.x, u.y - ciudad.y) > ciudad.radio + 6) continue;
    const b = l.reduce((m, o) => (cerca(o, u.x, u.y) - radio(o) < cerca(m, u.x, u.y) - radio(m) ? o : m)), p = HU.puertaPunto(b, 0.9), k = (u.id % 5) - 2, d = { x: p.x + k * 0.7, y: p.y + (u.id % 3) * 0.5 };
    u.aCurar = { ed: b.id, antes: u.orden, ...d }; u.orden = d;
  }
  return salen;
}
