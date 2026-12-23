// v0.99.151 — Z4 fase 3: LA VIDA DEL NORTE (lógica pura).
//  · Fauna polar (mamut lanudo, oso polar, lobo blanco, morsa) en grupos por el continente helado y sus islitas, y dos
//    JEFES LEGENDARIOS (Mamut ancestral, Sierpe de escarcha) en guaridas sueltas. Dan los materiales del norte:
//    MARFIL de mamut y CRISTAL DE ESCARCHA (confin.ts).
//  · VENTISCAS: cada cierto tiempo una tormenta de nieve barre el norte (aviso antes): frena al Rey y apenas se ve.
//    Se evita con la armadura de escarcha (mejora de la climatizada) o refugiándose en un puesto avanzado.
//  · PUESTOS AVANZADOS: campamentos con hoguera que monta el Rey en el norte: dentro no hace frío ni frena la ventisca.
import { X_MIN, ANCHO, NORTE, BANQUISA, DESHIELO, T, azar } from '../mundo/mundo';
import type { DefU, TipoU } from './combate';
import { GRUPOS_BP, BOTIN_BP, type TipoBP } from './bestiarioPolar';
export { DEF_BESTIARIO_POLAR } from './bestiarioPolar';
import type { IdMat } from './confin';
import { mirarCelda } from './presupuestoCelda';

export type TipoFaunaPolar = 'mamut_lanudo' | 'oso_polar' | 'lobo_blanco' | 'morsa' | 'mamut_ancestral' | 'sierpe_escarcha' | 'trompapala';
export const DEF_FAUNA_POLAR: Record<TipoFaunaPolar, DefU> = {
  mamut_lanudo: { nombre: 'Mamut lanudo', desc: 'Una montaña de lana y colmillos. Tranquilo hasta que lo enfadas.', vida: 900, ataque: 30, alcance: 1.5, vel: 3.2, cd: 1.6 },
  oso_polar: { nombre: 'Oso polar', desc: 'Zarpazos que parten escudos. Caza solo o en pareja.', vida: 420, ataque: 26, alcance: 1.2, vel: 4.6, cd: 1.1 },
  lobo_blanco: { nombre: 'Lobo blanco', desc: 'Manadas rápidas que rodean a su presa.', vida: 120, ataque: 14, alcance: 1, vel: 6.4, cd: 0.8 },
  morsa: { nombre: 'Morsa', desc: 'Lenta en tierra, pero sus colmillos hacen daño de verdad.', vida: 300, ataque: 16, alcance: 1.1, vel: 2.6, cd: 1.3 },
  mamut_ancestral: { nombre: 'Mamut ancestral', desc: 'JEFE LEGENDARIO. El mamut más viejo del mundo: el hielo cruje bajo sus pasos.', vida: 5200, ataque: 70, alcance: 2, vel: 3, cd: 1.6 },
  sierpe_escarcha: { nombre: 'Sierpe de escarcha', desc: 'JEFE LEGENDARIO. Un dragón de hielo que duerme bajo el glaciar. Vuela y congela todo lo que toca.', vida: 4200, ataque: 64, alcance: 4, vel: 4.4, cd: 1.5, vuela: true, distancia: true },
  // v0.99.152: animal raro y manso (no forma grupos): se doma y abre sendas en la nieve
  trompapala: { nombre: 'Trompapala', desc: 'Animal raro del norte con una trompa ancha como una pala: aparta la nieve al andar y deja una senda por la que pasan las tropas normales (la nieve vuelve a los 20 min).', vida: 700, ataque: 8, alcance: 1.3, vel: 3.6, cd: 1.6 },
};
export const ORDEN_FAUNA_POLAR = Object.keys(DEF_FAUNA_POLAR) as TipoFaunaPolar[];

// ---------------- grupos de fauna ----------------
export const CELDA_FP = 40;
type GrupoDef = { tipo: TipoFaunaPolar | TipoBP; n: number; con?: { tipo: TipoBP; n: number } };
const GRUPOS: Partial<Record<number, GrupoDef[]>> = {
  [T.TUNDRA]: [{ tipo: 'lobo_blanco', n: 4 }, { tipo: 'mamut_lanudo', n: 2 }],
  [T.TAIGA]: [{ tipo: 'lobo_blanco', n: 5 }, { tipo: 'oso_polar', n: 2 }],
  [T.GLACIAR]: [{ tipo: 'oso_polar', n: 2 }],
  // v0.99.296: la Z4 ya no tiene tundra ni taiga: sus grupos pasan a la estepa del mamut y al bosque de escarcha
  [T.ESTEPA_MAMUT]: [{ tipo: 'lobo_blanco', n: 4 }, { tipo: 'mamut_lanudo', n: 2 }],
  [T.BOSQUE_ESCARCHA]: [{ tipo: 'lobo_blanco', n: 5 }, { tipo: 'oso_polar', n: 2 }],
  [T.MONTANA_HIELO]: [{ tipo: 'oso_polar', n: 1 }],
  [T.COLINA]: [{ tipo: 'mamut_lanudo', n: 2 }, { tipo: 'oso_polar', n: 1 }],
};
// v0.99.190: el bestiario del norte se suma a los grupos de siempre en cada bioma
for (const [t, l] of Object.entries(GRUPOS_BP)) GRUPOS[+t] = [...(GRUPOS[+t] ?? []), ...l!];
export interface GrupoPolar { clave: string; x: number; y: number; nivel: number; guardia: TipoU[]; mult: number }
/** Grupos de fauna polar (deterministas) en un rectángulo: van como campamentos de clave «polar:i,j». */
export function faunaPolarEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number, transitable: (x: number, y: number) => boolean): GrupoPolar[] {
  const out: GrupoPolar[] = [];
  if (y0 > -DESHIELO) return out;
  for (let j = Math.floor(y0 / CELDA_FP); j <= Math.floor(Math.min(-DESHIELO, y1) / CELDA_FP); j++)
    for (let i = Math.floor(Math.max(X_MIN, x0) / CELDA_FP); i <= Math.floor(Math.min(ANCHO - 1, x1) / CELDA_FP); i++) {
      if (azar(i, j, 8801) > 0.16) continue;
      const x = i * CELDA_FP + 6 + Math.floor(azar(i, j, 8802) * (CELDA_FP - 12)), y = j * CELDA_FP + 6 + Math.floor(azar(i, j, 8803) * (CELDA_FP - 12));
      if (!transitable(x, y)) continue;
      const enIsla = -y < BANQUISA; // islitas de la banquisa: morsas
      const g = enIsla ? { tipo: 'morsa' as const, n: 3 } : (() => { const l = GRUPOS[tipoEn(x, y)]; return l ? l[Math.floor(azar(i, j, 8804) * l.length)] : null; })();
      if (!g) continue;
      out.push({ clave: `polar:${i},${j}`, x: x + 0.5, y: y + 0.5, nivel: 1, guardia: [...Array(g.n).fill(g.tipo), ...('con' in g && g.con ? Array(g.con.n).fill(g.con.tipo) : [])], mult: 1 + (-y > BANQUISA + 4000 ? 0.4 : 0) });
    }
  return out;
}
/** Qué había en un grupo (por su clave), para el botín. */
export function grupoDe(clave: string, tipoEn: (x: number, y: number) => number): TipoFaunaPolar | TipoBP | null {
  const m = /^polar:(-?\d+),(-?\d+)$/.exec(clave);
  if (!m) return null;
  const i = Number(m[1]), j = Number(m[2]);
  const x = i * CELDA_FP + 6 + Math.floor(azar(i, j, 8802) * (CELDA_FP - 12)), y = j * CELDA_FP + 6 + Math.floor(azar(i, j, 8803) * (CELDA_FP - 12));
  if (-y < BANQUISA) return 'morsa';
  const l = GRUPOS[tipoEn(x, y)];
  return l ? l[Math.floor(azar(i, j, 8804) * l.length)].tipo : null;
}

// ---------------- jefes legendarios ----------------
export const CELDA_JEFE = 3000;
export interface GuaridaJefe { clave: string; x: number; y: number; tipo: 'mamut_ancestral' | 'sierpe_escarcha'; nombre: string }
const cacheJefe = new Map<string, GuaridaJefe | null>();
function jefeDe(i: number, j: number, transitable: (x: number, y: number) => boolean): GuaridaJefe | null {
  let out: GuaridaJefe | null = null;
  const x0 = i * CELDA_JEFE, y0 = j * CELDA_JEFE;
  if (x0 >= X_MIN + 2000 && x0 + CELDA_JEFE <= ANCHO && y0 >= -NORTE && y0 + CELDA_JEFE <= -(BANQUISA + 600) && azar(i, j, 8901) < 0.35) {
    for (let n = 0; n < 30 && !out; n++) {
      const x = x0 + 200 + Math.floor(azar(i, j, 8902 + n) * (CELDA_JEFE - 400)), y = y0 + 200 + Math.floor(azar(i, j, 8940 + n) * (CELDA_JEFE - 400));
      if (!transitable(x, y)) continue;
      const tipo = azar(i, j, 8903) < 0.5 ? 'mamut_ancestral' : 'sierpe_escarcha';
      out = { clave: `leyhielo:${i},${j}`, x: x + 0.5, y: y + 0.5, tipo, nombre: tipo === 'mamut_ancestral' ? 'Guarida del Mamut ancestral' : 'Cubil de la Sierpe de escarcha' };
    }
  }
  return out;
}
export function jefesEn(x0: number, y0: number, x1: number, y1: number, transitable: (x: number, y: number) => boolean): GuaridaJefe[] {
  const out: GuaridaJefe[] = [];
  if (y0 > -BANQUISA) return out;
  for (let j = Math.floor(y0 / CELDA_JEFE); j <= Math.floor(Math.min(-1, y1) / CELDA_JEFE); j++)
    for (let i = Math.floor(Math.max(X_MIN, x0) / CELDA_JEFE); i <= Math.floor(Math.min(ANCHO - 1, x1) / CELDA_JEFE); i++) {
      const k = i + ',' + j; if (!cacheJefe.has(k) && !mirarCelda(cacheJefe, k, () => jefeDe(i, j, transitable))) continue; const g = cacheJefe.get(k);
      if (g && g.x >= x0 && g.x <= x1 && g.y >= y0 && g.y <= y1) out.push(g);
    }
  return out;
}
export function jefeDeClave(clave: string, transitable: (x: number, y: number) => boolean): GuaridaJefe | null {
  const m = /^leyhielo:(-?\d+),(-?\d+)$/.exec(clave);
  if (!m) return null; const k = m[1] + ',' + m[2]; if (!cacheJefe.has(k)) cacheJefe.set(k, jefeDe(Number(m[1]), Number(m[2]), transitable)); return cacheJefe.get(k)!;
}

// ---------------- botín: los materiales del norte ----------------
export type MatNorte = 'marfil' | 'escarcha';
export const BOTIN_FAUNA: Record<TipoFaunaPolar | TipoBP, { mat: Partial<Record<IdMat, number>>; oro: number; comida: number }> = {
  ...BOTIN_BP, // v0.99.190
  mamut_lanudo: { mat: { marfil: 3 }, oro: 60, comida: 180 },
  oso_polar: { mat: { escarcha: 1 }, oro: 50, comida: 90 },
  lobo_blanco: { mat: { escarcha: 1 }, oro: 40, comida: 60 },
  morsa: { mat: { marfil: 2 }, oro: 40, comida: 120 },
  mamut_ancestral: { mat: { marfil: 20, escarcha: 5 }, oro: 1500, comida: 600 },
  sierpe_escarcha: { mat: { escarcha: 20, marfil: 5 }, oro: 1500, comida: 300 },
  trompapala: { mat: {}, oro: 0, comida: 0 }, // no se caza: se doma
};

// ---------------- ventiscas ----------------
/** Ciclo de las ventiscas (s): cada CICLO llega una que dura DURA, avisada AVISO s antes. */
export const CICLO_VENTISCA = 420, DURA_VENTISCA = 75, AVISO_VENTISCA = 25;
/** Frenazo de la ventisca (multiplica la velocidad del Rey). */
export const FRENO_VENTISCA = 0.55;
/** Estado de la ventisca a un momento (segundos): 'calma', 'aviso' (llega pronto) o 'ventisca' (con su fuerza 0-1). */
export function ventisca(t: number): { fase: 'calma' | 'aviso' | 'ventisca'; fuerza: number; falta: number } {
  const c = ((t % CICLO_VENTISCA) + CICLO_VENTISCA) % CICLO_VENTISCA, ini = CICLO_VENTISCA - DURA_VENTISCA;
  if (c >= ini) { const p = (c - ini) / DURA_VENTISCA; return { fase: 'ventisca', fuerza: Math.min(1, Math.min(p, 1 - p) * 6), falta: 0 }; }
  if (c >= ini - AVISO_VENTISCA) return { fase: 'aviso', fuerza: 0, falta: Math.ceil(ini - c) };
  return { fase: 'calma', fuerza: 0, falta: Math.ceil(ini - c) };
}
/** ¿Hay ventisca aquí? (sólo en el continente helado y la banquisa lejos del mundo) */
export const zonaVentisca = (y: number) => y < -DESHIELO;

// ---------------- armadura de escarcha y puestos avanzados ----------------
/** Mejora de la armadura climatizada con cristal de escarcha: la ventisca ya no frena. */
export const COSTE_ARMADURA_ESCARCHA = { mat: { escarcha: 15, marfil: 5 }, rec: { oro: 1200, carbon: 200 } } as const;
export const MAX_PUESTOS = 3, RADIO_PUESTO = 14;
export const COSTE_PUESTO = { mat: { marfil: 4 }, rec: { madera: 300, carbon: 120, comida: 200, oro: 400 } } as const;
/** v0.99.152: los puestos son TEMPORALES: la hoguera se apaga a los 20 min y el puesto desaparece. */
export const DURA_PUESTO = 20 * 60;
export interface Puesto { x: number; y: number; /** ms en que se apaga (0 = aún sin poner) */ fin?: number }
/** Puestos que siguen encendidos y los que se acaban de apagar. */
export function caducarPuestos(ps: Puesto[], ahora: number): { siguen: Puesto[]; apagados: Puesto[] } {
  for (const p of ps) if (!p.fin) p.fin = ahora + DURA_PUESTO * 1000;
  return { siguen: ps.filter((p) => p.fin! > ahora), apagados: ps.filter((p) => p.fin! <= ahora) };
}
export const enPuesto = (ps: Puesto[] | undefined, x: number, y: number) => (ps ?? []).some((p) => Math.hypot(p.x - x, p.y - y) <= RADIO_PUESTO);
/** Por qué no se puede montar un puesto aquí (null = se puede). */
export function motivoPuesto(ps: Puesto[] | undefined, x: number, y: number, tierra: boolean): string | null {
  if (y > -DESHIELO) return 'Los puestos avanzados se montan en el norte helado.';
  if (!tierra) return 'Hace falta tierra firme.';
  if ((ps ?? []).some((p) => Math.hypot(p.x - x, p.y - y) < RADIO_PUESTO * 3)) return 'Ya tienes un puesto muy cerca.';
  if ((ps ?? []).length >= MAX_PUESTOS) return `Como mucho ${MAX_PUESTOS} puestos avanzados (desmonta uno desde el panel ❄).`;
  return null;
}

// ---------------- v0.99.152: la trompapala (animal raro que se doma) ----------------
export const CELDA_TP = 900;
export const COSTE_DOMAR_TP = { comida: 600, oro: 300 } as const;
export interface Trompapala { clave: string; x: number; y: number }
/** Trompapalas salvajes (muy pocas: 1 de cada 8 celdas, en tundra o taiga del continente). */
export function trompapalasEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number): Trompapala[] {
  const out: Trompapala[] = [];
  if (y0 > -BANQUISA) return out;
  for (let j = Math.floor(y0 / CELDA_TP); j <= Math.floor(Math.min(-1, y1) / CELDA_TP); j++)
    for (let i = Math.floor(Math.max(X_MIN, x0) / CELDA_TP); i <= Math.floor(Math.min(ANCHO - 1, x1) / CELDA_TP); i++) {
      if (azar(i, j, 9871) >= 0.125) continue;
      const x = Math.floor(i * CELDA_TP + 100 + azar(i, j, 9872) * (CELDA_TP - 200)) + 0.5, y = Math.floor(j * CELDA_TP + 100 + azar(i, j, 9873) * (CELDA_TP - 200)) + 0.5;
      const t = tipoEn(Math.floor(x), Math.floor(y));
      if (y < -BANQUISA - 300 && y > -NORTE + 200 && (t === T.TUNDRA || t === T.TAIGA || t === T.ESTEPA_MAMUT || t === T.BOSQUE_ESCARCHA) && x >= x0 && x <= x1 && y >= y0 && y <= y1) out.push({ clave: `tp:${i},${j}`, x, y });
    }
  return out;
}
