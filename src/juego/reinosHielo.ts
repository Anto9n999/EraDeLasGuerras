// v0.99.150 — Z4 fase 2: LOS REINOS DEL HIELO. El continente helado del norte (y < 0, pasada la banquisa) es de cuatro
// reinos hostiles que no negocian, como los del Confín (reinos.ts): sus ciudades son fortalezas con guarnición que se
// pueden asaltar y saquear. Al saquear las CUATRO capitales se consigue la tecnología de VUELO POLAR (z4.vuelo): no deja
// volar sola, pero permite acondicionar los voladores que ya tienes y entrenar tropas nacidas para las turbulencias.
// Todo es determinista (la semilla del mundo). Lógica pura.
import { ANCHO, X_MIN, NORTE, BANQUISA, VELOCIDAD, azar, esAgua, tipoEn } from '../mundo/mundo';
import type { TipoU } from './combate';
import { multTier, type Rango } from './reinos';

export type IdHielo = 'escarcha' | 'mamut' | 'aurora' | 'colmillo';
export interface ReinoHielo {
  id: IdHielo; nombre: string; icono: string; color: string; lema: string; desc: string;
  /** centro de su territorio (x) */
  cx: number;
  guardia: Record<Rango, TipoU[]>;
  silabas: [string[], string[]];
}
const Y_SEM = -(BANQUISA + 3500);
const ANCHO_N = ANCHO - (X_MIN + 2000), x4 = (i: number) => Math.round(X_MIN + 2000 + ANCHO_N * (i + 0.5) / 4);
const G = (inf: TipoU, tir: TipoU, el: TipoU): Record<Rango, TipoU[]> => ({
  puesto: [inf, inf, tir, tir],
  ciudad: [inf, inf, inf, tir, tir, tir, el],
  capital: [inf, inf, inf, inf, tir, tir, tir, tir, el, el, el],
});
export const REINOS_HIELO: ReinoHielo[] = [
  { id: 'escarcha', nombre: 'Trono de Escarcha', icono: '❄', color: '#9ad8ff', lema: 'El invierno no se rinde.', cx: x4(0),
    desc: 'Un reino de lanceros vestidos de pieles blancas y magos que congelan el aire. Su reina nunca ha visto el verano.',
    guardia: G('lancero_escarcha', 'arquero_escarcha', 'mago_escarcha'),
    silabas: [['Nieve', 'Escar', 'Gela', 'Albo', 'Brum', 'Crista'], ['lia', 'mar', 'dal', 'vik', 'heim', 'nor']] },
  { id: 'mamut', nombre: 'Clanes del Mamut', icono: '🦣', color: '#b08a5a', lema: 'Lo que pisa el mamut, es del clan.', cx: x4(1),
    desc: 'Clanes de cazadores con hachas de hueso, jabalinas y osos de guerra blancos. Viven en ciudades de troncos y colmillos.',
    guardia: G('hachero_mamut', 'jabalinero_mamut', 'jinete_oso'),
    silabas: [['Colmi', 'Hueso', 'Tundra', 'Pelaje', 'Rug', 'Mamu'], ['gard', 'vald', 'stad', 'rok', 'hal', 'mund']] },
  { id: 'aurora', nombre: 'Teocracia de la Aurora', icono: '✶', color: '#7affc8', lema: 'La luz del norte nos guía.', cx: x4(2),
    desc: 'Sacerdotes que leen la aurora boreal. Sus videntes lanzan rayos de luz verde y sus gólems de hielo no sienten nada.',
    guardia: G('guardian_aurora', 'vidente_aurora', 'golem_hielo'),
    silabas: [['Aurí', 'Lumen', 'Boreal', 'Clari', 'Vela', 'Astra'], ['dia', 'sis', 'ora', 'nis', 'quia', 'lis']] },
  { id: 'colmillo', nombre: 'Horda del Colmillo Blanco', icono: '🐺', color: '#c8d0d8', lema: 'La manada caza unida.', cx: x4(3),
    desc: 'Saqueadores que montan lobos gigantes y disparan ballestas de hueso. Atacan en manada y no dejan nada atrás.',
    guardia: G('saqueador_colmillo', 'ballestero_colmillo', 'jinete_lobo'),
    silabas: [['Aull', 'Garra', 'Lobo', 'Fauce', 'Ventis', 'Hiel'], ['grim', 'fang', 'olf', 'mark', 'ulf', 'skar']] },
];
export const DEF_HIELO = Object.fromEntries(REINOS_HIELO.map((r) => [r.id, r])) as Record<IdHielo, ReinoHielo>;
export const ORDEN_HIELO = REINOS_HIELO.map((r) => r.id);

/** Reino del hielo de un punto del norte (por franjas de este a oeste). */
export function reinoHieloEn(x: number): IdHielo {
  const i = Math.max(0, Math.min(3, Math.floor((x - (X_MIN + 2000)) / (ANCHO_N / 4))));
  return REINOS_HIELO[i].id;
}
/** Dureza: el norte es la zona más dura del mundo (3-4; más al norte, más fuerte). */
export const tierHielo = (y: number) => (-y > BANQUISA + 4200 ? 4 : 3);

export const CELDA_HIELO = 1400;
export interface CiudadHielo { clave: string; reino: IdHielo; nombre: string; x: number; y: number; rango: Rango; tier: number }
const firme = (x: number, y: number) => { const t = tipoEn(x, y); return VELOCIDAD[t] > 0 && !esAgua(t); };
/** Un sitio firme de 7×7 en la celda (o null). */
function sitio(i: number, j: number, intentos: number): [number, number] | null {
  const x0 = i * CELDA_HIELO, y0 = j * CELDA_HIELO;
  for (let k = 0; k < intentos; k++) {
    const x = x0 + 120 + Math.floor(azar(i, j, 9702 + (k % 18)) * (CELDA_HIELO - 240));
    const y = y0 + 120 + Math.floor(azar(i, j, 9740 + k) * (CELDA_HIELO - 240));
    let ok = true;
    for (let dy = -3; dy <= 3 && ok; dy += 3) for (let dx = -3; dx <= 3 && ok; dx += 3) ok = firme(x + dx, y + dy);
    if (ok) return [x, y];
  }
  return null;
}
const celdaValida = (i: number, j: number) => {
  const x0 = i * CELDA_HIELO, y0 = j * CELDA_HIELO;
  return x0 >= X_MIN + 2000 && x0 + CELDA_HIELO <= ANCHO && y0 >= -NORTE + 400 && y0 + CELDA_HIELO <= -(BANQUISA + 600);
};
/** Celda de la capital de cada reino: la más cercana a su centro donde haya sitio (en espiral). */
const cacheCap = new Map<IdHielo, [number, number] | null>();
export function celdaCapital(id: IdHielo): [number, number] | null {
  if (cacheCap.has(id)) return cacheCap.get(id)!;
  const r = DEF_HIELO[id], ci = Math.floor(r.cx / CELDA_HIELO), cj = Math.floor(Y_SEM / CELDA_HIELO);
  let out: [number, number] | null = null;
  for (let rad = 0; rad <= 5 && !out; rad++)
    for (let dj = -rad; dj <= rad && !out; dj++) for (let di = -rad; di <= rad && !out; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== rad) continue;
      const i = ci + di, j = cj + dj;
      if (celdaValida(i, j) && reinoHieloEn(i * CELDA_HIELO + CELDA_HIELO / 2) === id && sitio(i, j, 40)) out = [i, j];
    }
  cacheCap.set(id, out);
  return out;
}
function nombreCiudad(r: ReinoHielo, i: number, j: number) {
  const [a, b] = r.silabas;
  return a[Math.floor(azar(i, j, 9711) * a.length)] + b[Math.floor(azar(i, j, 9712) * b.length)];
}
const cacheCelda = new Map<string, CiudadHielo | null>();
/** La ciudad del hielo de una celda (o null). */
export function ciudadHieloDeCelda(i: number, j: number): CiudadHielo | null {
  const k = `${i},${j}`;
  if (cacheCelda.has(k)) return cacheCelda.get(k)!;
  let out: CiudadHielo | null = null;
  if (celdaValida(i, j)) {
    const reino = reinoHieloEn(i * CELDA_HIELO + CELDA_HIELO / 2), cap = celdaCapital(reino), capital = !!cap && cap[0] === i && cap[1] === j;
    if (capital || azar(i, j, 9701) < 0.5) {
      const s = sitio(i, j, capital ? 40 : 6);
      if (s) {
        const tier = capital ? 4 : tierHielo(s[1]);
        out = { clave: `hielo:${reino}:${i},${j}`, reino, nombre: nombreCiudad(DEF_HIELO[reino], i, j), x: s[0] + 0.5, y: s[1] + 0.5, tier,
          rango: capital ? 'capital' : azar(i, j, 9703) < 0.3 ? 'ciudad' : 'puesto' };
      }
    }
  }
  cacheCelda.set(k, out);
  return out;
}
/** Ciudades del hielo dentro de un rectángulo. */
export function ciudadesHieloEn(x0: number, y0: number, x1: number, y1: number): CiudadHielo[] {
  const out: CiudadHielo[] = [];
  if (y0 > -BANQUISA) return out;
  for (let j = Math.floor(y0 / CELDA_HIELO); j <= Math.floor(Math.min(-1, y1) / CELDA_HIELO); j++)
    for (let i = Math.floor(Math.max(X_MIN, x0) / CELDA_HIELO); i <= Math.floor(Math.min(ANCHO - 1, x1) / CELDA_HIELO); i++) {
      const c = ciudadHieloDeCelda(i, j);
      if (c && c.x >= x0 && c.x <= x1 && c.y >= y0 && c.y <= y1) out.push(c);
    }
  return out;
}
export function ciudadHieloDe(clave: string): CiudadHielo | null {
  const m = /^hielo:\w+:(-?\d+),(-?\d+)$/.exec(clave);
  return m ? ciudadHieloDeCelda(Number(m[1]), Number(m[2])) : null;
}
/** La capital de un reino (o null si el mapa no le dejó sitio). */
export function capitalDe(id: IdHielo): CiudadHielo | null { const c = celdaCapital(id); return c ? ciudadHieloDeCelda(c[0], c[1]) : null; }

// ---------------- guarniciones y botín ----------------
export function guarnicionHielo(c: CiudadHielo): TipoU[] {
  const base = [...DEF_HIELO[c.reino].guardia[c.rango]];
  for (let t = 1; t < c.tier; t++) base.push(base[t % base.length]);
  return base;
}
export const REPOBLAR_MIN: Record<Rango, number> = { puesto: 25, ciudad: 50, capital: 150 };
export function botinHielo(c: CiudadHielo): { oro: number; hierro: number; carbon: number; comida: number } {
  const k = { puesto: 1, ciudad: 2.5, capital: 7 }[c.rango] * (1 + 0.5 * (c.tier - 1));
  return { oro: Math.round(220 * k), hierro: Math.round(70 * k), carbon: Math.round(50 * k), comida: Math.round(60 * k) };
}

/** v0.99.151: materiales del norte del saqueo (marfil de los clanes, cristal de escarcha del Trono y la Aurora). */
export function materialesHielo(c: CiudadHielo): Partial<Record<'marfil' | 'escarcha', number>> {
  const n = { puesto: 2, ciudad: 4, capital: 10 }[c.rango] + (c.tier - 3);
  return c.reino === 'mamut' ? { marfil: n } : c.reino === 'colmillo' ? { marfil: Math.ceil(n / 2), escarcha: Math.ceil(n / 2) } : { escarcha: n };
}

// ---------------- estado ----------------
export interface EstadoHielo { arrasadas: Record<string, number>; victorias: Partial<Record<IdHielo, number>>; capitales: IdHielo[]; conocidos: IdHielo[] }
export const nuevoHielo = (): EstadoHielo => ({ arrasadas: {}, victorias: {}, capitales: [], conocidos: [] });
export function normalizarHielo(e?: Partial<EstadoHielo> | null): EstadoHielo {
  const ok = (l: unknown) => (Array.isArray(l) ? l.filter((x): x is IdHielo => ORDEN_HIELO.includes(x)) : []);
  return { arrasadas: { ...(e?.arrasadas ?? {}) }, victorias: { ...(e?.victorias ?? {}) }, capitales: ok(e?.capitales), conocidos: ok(e?.conocidos) };
}
export const arrasadaHielo = (e: EstadoHielo, clave: string, ahora: number) => (e.arrasadas[clave] ?? 0) > ahora;
/** ¿Has saqueado las cuatro capitales? (→ tecnología de vuelo polar) */
export const todosVencidos = (e: EstadoHielo) => ORDEN_HIELO.every((id) => e.capitales.includes(id));
/** El Rey ha vencido a la guarnición. Devuelve el aviso y si con esto caen todos los reinos (primera vez). */
export function saquearHielo(e: EstadoHielo, c: CiudadHielo, ahora: number): { texto: string; vuelo: boolean } {
  e.arrasadas[c.clave] = ahora + REPOBLAR_MIN[c.rango] * 60 * 1000;
  e.victorias[c.reino] = (e.victorias[c.reino] ?? 0) + 1;
  const d = DEF_HIELO[c.reino], antes = todosVencidos(e);
  if (c.rango === 'capital' && !e.capitales.includes(c.reino)) {
    e.capitales.push(c.reino);
    const faltan = ORDEN_HIELO.length - e.capitales.length;
    return { texto: `👑 ¡Has saqueado ${c.nombre}, capital del ${d.nombre}!${faltan ? ` Quedan ${faltan} capital${faltan === 1 ? '' : 'es'} del hielo.` : ''}`, vuelo: !antes && todosVencidos(e) };
  }
  return { texto: `${d.icono} ¡${c.rango === 'puesto' ? 'Puesto' : 'Ciudad'} de ${c.nombre} (${d.nombre}) saqueado!`, vuelo: false };
}
/** Ciudades con guarnición cerca (para el combate: como campamentos). */
export function hostilesHielo(e: EstadoHielo, cerca: { x: number; y: number }, radio: number, ahora: number) {
  if (cerca.y - radio > -BANQUISA) return [];
  return ciudadesHieloEn(cerca.x - radio, cerca.y - radio, cerca.x + radio, cerca.y + radio)
    .filter((c) => !arrasadaHielo(e, c.clave, ahora) && Math.hypot(c.x - cerca.x, c.y - cerca.y) <= radio)
    .map((c) => ({ clave: c.clave, x: c.x, y: c.y, nivel: 4, guardia: guarnicionHielo(c), mult: multTier(c.tier) }));
}
/** El Rey pisa tierra de un reino del hielo: la primera vez, aviso de descubrimiento. */
export function pisarHielo(e: EstadoHielo, x: number, y: number, tierra: boolean): string | null {
  if (y > -BANQUISA || !tierra) return null;
  const id = reinoHieloEn(x);
  if (e.conocidos.includes(id)) return null;
  e.conocidos.push(id);
  const d = DEF_HIELO[id];
  return `${d.icono} Entras en tierras del ${d.nombre}: «${d.lema}» ${d.desc} Son hostiles: aquí sólo se asaltan ciudades. Saquea las cuatro capitales del hielo para conseguir la tecnología de vuelo polar.`;
}
