// v0.99.32: «Elegir camino en cada era» (archivo rumbos.ts porque caminos.ts ya son las calles). Al llegar a cada era el Rey elige UNO de tres caminos:
// más ciudad, más ejército o más comercio. Es para siempre (decisión con peso): da una ventaja grande,
// una pequeña pega y un regalo al elegir. Los efectos de todas las eras se suman.
import type { Recurso } from './economia';

export type Camino = 'ciudad' | 'ejercito' | 'comercio';
export const ORDEN_CAMINOS: Camino[] = ['ciudad', 'ejercito', 'comercio'];
export interface Ef { oro?: number; comida?: number; prod?: number; animo?: number; ataque?: number }
export interface DefCamino { nombre: string; icono: string; desc: string; ef: Ef; regalo: Partial<Record<Recurso, number>> }

// Base de cada camino (se escala con la era) y su pega.
const BASE: Record<Camino, { icono: string; ef: Ef; pega: Ef }> = {
  ciudad: { icono: '🏘', ef: { animo: 3, prod: 0.04, comida: 0.04 }, pega: { ataque: -0.03 } },
  ejercito: { icono: '⚔', ef: { ataque: 0.1 }, pega: { animo: -2 } },
  comercio: { icono: '⚖', ef: { oro: 0.08 }, pega: { comida: -0.03 } },
};

// Nombre y texto de cada camino en cada era (1 Tribal … 5 Éter, steampunk).
const NOMBRES: Record<number, Record<Camino, [string, string]>> = {
  1: { ciudad: ['Aldea de artesanos', 'Chozas firmes y huertos comunales.'], ejercito: ['Banda de guerreros', 'Cada vecino aprende a usar la lanza.'], comercio: ['Ruta del trueque', 'Mercaderes nómadas paran en tu aldea.'] },
  2: { ciudad: ['Villa amurallada', 'Gremios de canteros y calles empedradas.'], ejercito: ['Orden de caballería', 'Juramentos de hierro y forjas sin descanso.'], comercio: ['Feria del hierro', 'Ferias anuales que atraen a todo el reino.'] },
  3: { ciudad: ['Ciudad de los vapores', 'Calderas comunales y agua caliente en cada casa.'], ejercito: ['Regimientos de vapor', 'Fusiles de pistón y botas claveteadas.'], comercio: ['Compañía de las calderas', 'Acciones, letras de cambio y barcos de rueda.'] },
  4: { ciudad: ['Metrópoli de ladrillo', 'Bloques obreros, parques y tranvías.'], ejercito: ['Arsenal del reino', 'Cañones en serie y cuarteles de ladrillo.'], comercio: ['Bolsa del carbón', 'Tu carbón y tu acero se cotizan lejos.'] },
  5: { ciudad: ['Ciudad de cobre y cristal', 'Invernaderos de latón y faroles de éter.'], ejercito: ['Legión de éter', 'Corazas de latón cargadas de éter.'], comercio: ['Imperio de las aeronaves', 'Dirigibles mercantes cruzan tus cielos.'] },
};

const REGALO: Record<Camino, (era: number) => Partial<Record<Recurso, number>>> = {
  ciudad: (e) => ({ madera: 150 * e, piedra: 100 * e }),
  ejercito: (e) => (e >= 2 ? { hierro: 60 * e, comida: 100 * e } : { comida: 150 }),
  comercio: (e) => ({ oro: 200 * e }),
};

/** Escala por era: la ventaja crece un poco en eras altas. */
const escala = (era: number) => 1 + (Math.min(5, Math.max(1, era)) - 1) * 0.25;

export function camino(era: number, c: Camino): DefCamino {
  const b = BASE[c], k = escala(era), [nombre, desc] = NOMBRES[Math.min(5, Math.max(1, era))][c];
  const ef: Ef = {};
  for (const [kk, v] of Object.entries(b.ef) as [keyof Ef, number][]) ef[kk] = kk === 'animo' ? Math.round(v * k) : +(v * k).toFixed(3);
  for (const [kk, v] of Object.entries(b.pega) as [keyof Ef, number][]) ef[kk] = (ef[kk] ?? 0) + v;
  return { nombre, icono: b.icono, desc, ef, regalo: REGALO[c](era) };
}

/** era → camino elegido. */
export type EstadoCaminos = Record<number, Camino>;
export const nuevo = (): EstadoCaminos => ({});
export function normalizar(e?: Record<string, string>): EstadoCaminos {
  const r: EstadoCaminos = {};
  for (const [k, v] of Object.entries(e ?? {})) if (ORDEN_CAMINOS.includes(v as Camino) && +k >= 1 && +k <= 5) r[+k] = v as Camino;
  return r;
}
/** Eras ya alcanzadas sin camino elegido. */
export const pendientes = (e: EstadoCaminos, era: number) => Array.from({ length: Math.min(5, era) }, (_, i) => i + 1).filter((x) => !e[x]);

export function motivoNo(e: EstadoCaminos, eraActual: number, eraElegir: number): string {
  if (eraElegir > eraActual) return 'Aún no has llegado a esa era.';
  if (e[eraElegir]) return 'Ya elegiste el camino de esa era.';
  return '';
}
/** Elige y devuelve el regalo (o null si no se puede). */
export function elegir(e: EstadoCaminos, eraActual: number, eraElegir: number, c: Camino) {
  if (motivoNo(e, eraActual, eraElegir)) return null;
  e[eraElegir] = c;
  return camino(eraElegir, c).regalo;
}

export function efectos(e: EstadoCaminos): Required<Ef> {
  const s: Required<Ef> = { oro: 0, comida: 0, prod: 0, animo: 0, ataque: 0 };
  for (const [era, c] of Object.entries(e)) for (const [k, v] of Object.entries(camino(+era, c).ef) as [keyof Ef, number][]) s[k] += v;
  return s;
}

/** Recuento por tipo (para el título del reino). */
export function titulo(e: EstadoCaminos): string {
  const n = { ciudad: 0, ejercito: 0, comercio: 0 };
  for (const c of Object.values(e)) n[c]++;
  const max = Math.max(n.ciudad, n.ejercito, n.comercio);
  if (max === 0) return '';
  const top = ORDEN_CAMINOS.filter((c) => n[c] === max);
  if (top.length > 1) return 'Reino equilibrado';
  return { ciudad: 'Reino de constructores', ejercito: 'Reino guerrero', comercio: 'Reino mercader' }[top[0]];
}

const pct = (v: number) => `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)} %`;
export function textoEf(ef: Ef): string {
  const p: string[] = [];
  if (ef.oro) p.push(`${pct(ef.oro)} oro`);
  if (ef.comida) p.push(`${pct(ef.comida)} comida`);
  if (ef.prod) p.push(`${pct(ef.prod)} producción`);
  if (ef.animo) p.push(`${ef.animo > 0 ? '+' : '−'}${Math.abs(ef.animo)} ánimo`);
  if (ef.ataque) p.push(`${pct(ef.ataque)} ataque`);
  return p.join(' · ');
}
