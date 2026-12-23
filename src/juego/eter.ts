// v0.25: SANTUARIOS DE ÉTER. En medio de glaciares y arrecifes (casillas a las que no se llega andando ni en barco)
// hay cristales arcanos. Solo se recogen volando: con el Rey montado en una bestia voladora o con tropas que vuelan
// a su lado, pulsando E a menos de RADIO_SANTUARIO casillas. Vuelven a crecer a la hora.
import { fuera } from '../mundo/despejado';
import { azar, T, VELOCIDAD, ALTO } from '../mundo/mundo';
import { navegable } from './mar';
import type { Recurso } from './economia';
import { quedaTiempo, registrar, centroCelda } from './presupuestoCelda';


export const CELDA_SANTUARIO = 220;
export const RADIO_SANTUARIO = 12;
export const REPONER_SANTUARIO = 60 * 60 * 1000;
export interface Santuario { clave: string; x: number; y: number; botin: Partial<Record<Recurso, number>>; tipo: 'glaciar' | 'arrecife' }

/** Casillas donde puede haber santuario: inaccesibles a pie y en barco. */
const inaccesible = (t: number) => t === T.GLACIAR || t === T.ARRECIFE;

const cache = new Map<string, Santuario | null>();
const BUSCA = registrar({ id: 'santuario', celda: CELDA_SANTUARIO, borde: 30, s: 661, prob: 0.7, radio: 90, margen: 90, yMax: ALTO }); // v0.99.371
function deCelda(i: number, j: number, tipoEn: (x: number, y: number) => number): Santuario | null {
  const c = centroCelda(BUSCA, i, j); if (!c) return null;
  const [cx, cy] = c;
  for (let r = 0; r <= 80; r += 4)
    for (let a = 0; a < Math.max(1, r); a++) {
      const ang = (a / Math.max(1, r)) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r);
      const t = tipoEn(x, y);
      if (!inaccesible(t)) continue;
      // bien metido: un 5×5 entero inaccesible
      let ok = true;
      for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2 && ok; dx++) ok = inaccesible(tipoEn(x + dx, y + dy));
      if (!ok) continue;
      // y que el Rey pueda acercarse (a pie o en barco) a menos de 10 casillas
      let orilla = false;
      for (let rr = 4; rr <= 10 && !orilla; rr += 2) for (let q = 0; q < 16 && !orilla; q++) { const tt = tipoEn(x + Math.cos((q / 16) * Math.PI * 2) * rr, y + Math.sin((q / 16) * Math.PI * 2) * rr); orilla = VELOCIDAD[tt] > 0 || navegable(tt); }
      if (!orilla) continue;
      const k = azar(i, j, 664);
      return {
        clave: `eter:${i},${j}`, x: x + 0.5, y: y + 0.5, tipo: t === T.GLACIAR ? 'glaciar' : 'arrecife',
        botin: { eter: 120 + Math.floor(k * 180), oro: 300 + Math.floor(k * 400), ...(k > 0.75 ? { laton: 150 } : {}) },
      };
    }
  return null;
}
export const santuariosEn = (...a: Parameters<typeof santuariosEn0>) => fuera(santuariosEn0(...a));
function santuariosEn0(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number): Santuario[] {
  y1 = Math.min(y1, ALTO - 1); if (y0 > y1) return []; // v0.99.306: el desierto nevado (Z5) no hereda esto del mundo de arriba
  const out: Santuario[] = [];
  // el punto puede quedar hasta 90 casillas fuera de su celda: mirar también las vecinas
  for (let j = Math.floor((y0 - 90) / CELDA_SANTUARIO); j <= Math.floor((y1 + 90) / CELDA_SANTUARIO); j++)
    for (let i = Math.floor((x0 - 90) / CELDA_SANTUARIO); i <= Math.floor((x1 + 90) / CELDA_SANTUARIO); i++) {
      const k = i + ',' + j;
      if (!cache.has(k)) { if (!quedaTiempo()) continue; cache.set(k, deCelda(i, j, tipoEn)); }
      const s = cache.get(k);
      if (s && s.x >= x0 && s.x <= x1 && s.y >= y0 && s.y <= y1) out.push(s);
    }
  return out;
}
/** ¿Puede recogerlo? Hace falta volar: montura voladora o alguna tropa voladora cerca del Rey. */
export function puedeRecoger(dist: number, monturaVuela: boolean, voladoresCerca: number) {
  return dist <= RADIO_SANTUARIO && (monturaVuela || voladoresCerca > 0);
}
