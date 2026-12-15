/** v0.99.25: Edictos del Rey. Leyes que el Rey proclama: cada una tiene una ventaja y una desventaja reales.
 *  Se aplican sobre los bonos de la ciudad (ánimo, oro, comida, consumo, producción, ataque) y sobre las noches y las hordas. */
export interface EfEdicto {
  /** puntos de ánimo */ animo?: number;
  /** fracciones (0.2 = +20 %) */ oro?: number; comida?: number; consumo?: number; ataque?: number; prod?: number;
  /** criaturas de la noche (−0.4 = 40 % menos) */ noche?: number;
  /** oro que paga el pueblo por defender la ciudad de una horda */ premioHorda?: number;
}
export interface DefEdicto { nombre: string; icono: string; desc: string; era: number; ef: EfEdicto }
export const EDICTOS = {
  toque_queda: { nombre: 'Toque de queda', icono: '🔔', era: 1, desc: 'Nadie sale de noche: rondan menos criaturas, pero la gente trabaja menos y se aburre.', ef: { noche: -0.4, animo: -6, prod: -0.05 } },
  impuesto_guerra: { nombre: 'Impuesto de guerra', icono: '💰', era: 1, desc: 'Más oro y tropas mejor pagadas, pero al pueblo no le gusta pagar.', ef: { oro: 0.25, ataque: 0.1, animo: -8 } },
  fiestas: { nombre: 'Fiestas del reino', icono: '🎉', era: 1, desc: 'Fiestas cada semana: el pueblo está feliz, pero se come y se gasta más.', ef: { animo: 12, oro: -0.15, consumo: 0.15 } },
  racionamiento: { nombre: 'Racionamiento', icono: '🥖', era: 1, desc: 'Raciones medidas: se come mucho menos, pero el pueblo pasa hambre y se queja.', ef: { consumo: -0.25, animo: -10 } },
  jornada_larga: { nombre: 'Jornada larga', icono: '⏰', era: 1, desc: 'Se trabaja de sol a sol: más producción y más quejas.', ef: { prod: 0.2, animo: -10 } },
  diezmo: { nombre: 'Diezmo de grano', icono: '🌾', era: 1, desc: 'Una parte de la cosecha va al granero real: más comida, menos impuestos.', ef: { comida: 0.2, oro: -0.1 } },
  leva: { nombre: 'Leva obligatoria', icono: '🛡', era: 2, desc: 'Todo joven se entrena con las armas: tropas más fuertes, menos manos en los talleres.', ef: { ataque: 0.2, prod: -0.1 } },
  recompensas: { nombre: 'Recompensas por cabezas', icono: '🏆', era: 2, desc: 'El pueblo paga el doble por cada horda rechazada, y algo de oro se va en premios.', ef: { premioHorda: 1, oro: -0.05 } },
  vigilia: { nombre: 'Vigilia de antorchas', icono: '🔥', era: 2, desc: 'Antorchas en cada esquina toda la noche: menos criaturas, pero el aceite cuesta oro.', ef: { noche: -0.25, oro: -0.1 } },
  libre_mercado: { nombre: 'Libre mercado', icono: '⚖', era: 3, desc: 'Sin aranceles: los mercaderes llenan las arcas, pero los gremios producen algo menos.', ef: { oro: 0.2, prod: -0.05, animo: 2 } },
  ley_marcial: { nombre: 'Ley marcial', icono: '⚔', era: 3, desc: 'Soldados en cada calle: ejército y noches seguras, pero el miedo pesa mucho.', ef: { ataque: 0.3, noche: -0.2, animo: -15, oro: -0.1 } },
  mecenazgo: { nombre: 'Mecenazgo de las artes', icono: '🎭', era: 4, desc: 'El Rey paga a artistas e inventores: pueblo feliz y talleres inspirados, arcas más vacías.', ef: { animo: 8, prod: 0.1, oro: -0.3 } },
} satisfies Record<string, DefEdicto>;
export type IdEdicto = keyof typeof EDICTOS;
export const ORDEN_EDICTOS = Object.keys(EDICTOS) as IdEdicto[];
export const def = (id: IdEdicto): DefEdicto => EDICTOS[id];

export interface EstadoEdictos { activos: IdEdicto[]; /** cuándo se proclamó el último (ms) */ ultimo: number }
export const nuevo = (): EstadoEdictos => ({ activos: [], ultimo: 0 });
export const normalizar = (e?: Partial<EstadoEdictos>): EstadoEdictos => ({ activos: (e?.activos ?? []).filter((i) => i in EDICTOS) as IdEdicto[], ultimo: e?.ultimo ?? 0 });
/** Cuántos edictos puede tener a la vez: 1 en la era 1, 2 desde la 2, 3 desde la 4. */
export const maxEdictos = (era: number) => (era >= 4 ? 3 : era >= 2 ? 2 : 1);
/** Espera entre proclamaciones (el pueblo necesita tiempo para acostumbrarse). */
export const ESPERA_MS = 3 * 60 * 1000;
export const costeProclamar = (era: number) => ({ oro: 60 * era });

export function motivoNo(e: EstadoEdictos, id: IdEdicto, era: number, oro: number, ahora: number): string | null {
  const d = EDICTOS[id];
  if (!d) return 'No existe';
  if (e.activos.includes(id)) return 'Ya está en vigor';
  if (era < d.era) return `Desde la era ${d.era}`;
  if (e.activos.length >= maxEdictos(era)) return `Máximo ${maxEdictos(era)} a la vez: deroga otro`;
  if (ahora - e.ultimo < ESPERA_MS) return `Espera ${Math.ceil((ESPERA_MS - (ahora - e.ultimo)) / 1000)} s`;
  if (oro < costeProclamar(era).oro) return `Cuesta ${costeProclamar(era).oro} oro`;
  return null;
}
export function proclamar(e: EstadoEdictos, id: IdEdicto, ahora: number) { if (!e.activos.includes(id)) e.activos.push(id); e.ultimo = ahora; }
export function derogar(e: EstadoEdictos, id: IdEdicto) { e.activos = e.activos.filter((x) => x !== id); }
/** Suma de los efectos de los edictos en vigor. */
export function efectos(e: EstadoEdictos): Required<EfEdicto> {
  const s: Required<EfEdicto> = { animo: 0, oro: 0, comida: 0, consumo: 0, ataque: 0, prod: 0, noche: 0, premioHorda: 0 };
  for (const id of e.activos) for (const [k, v] of Object.entries(EDICTOS[id].ef) as [keyof EfEdicto, number][]) s[k] += v;
  return s;
}
/** Multiplica el número de criaturas de una incursión nocturna (mínimo 0). */
export function ajustarNoche<K extends string>(inc: Partial<Record<K, number>>, mult: number): Partial<Record<K, number>> {
  const out: Partial<Record<K, number>> = {};
  for (const [k, n] of Object.entries(inc) as [K, number][]) { const v = Math.max(0, Math.round(n * mult)); if (v) out[k] = v; }
  return out;
}
/** Texto corto de los efectos: «+20 % oro · −8 ánimo». */
export function textoEf(ef: EfEdicto): string {
  const pc = (v: number) => `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)} %`;
  const t: [string, string, boolean][] = [];
  if (ef.oro) t.push([`${pc(ef.oro)} oro`, '', ef.oro > 0]);
  if (ef.comida) t.push([`${pc(ef.comida)} comida`, '', ef.comida > 0]);
  if (ef.consumo) t.push([`${pc(ef.consumo)} lo que se come`, '', ef.consumo < 0]);
  if (ef.prod) t.push([`${pc(ef.prod)} producción`, '', ef.prod > 0]);
  if (ef.ataque) t.push([`${pc(ef.ataque)} ataque`, '', ef.ataque > 0]);
  if (ef.noche) t.push([`${pc(ef.noche)} criaturas de noche`, '', ef.noche < 0]);
  if (ef.premioHorda) t.push([`${pc(ef.premioHorda)} premio por horda`, '', ef.premioHorda > 0]);
  if (ef.animo) t.push([`${ef.animo > 0 ? '+' : '−'}${Math.abs(ef.animo)} ánimo`, '', ef.animo > 0]);
  return t.map(([s, , bien]) => `<span class="${bien ? 'pos' : 'neg'}">${s}</span>`).join(' · ');
}
