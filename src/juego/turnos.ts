/** v0.99.176 (Frostpunk): turnos de trabajo en las COLONIAS (las mineras y las del norte).
 *  - Turno normal, largo o extremo: más producción, pero más accidentes y más descontento.
 *  - Los accidentes NO se pueden evitar (aunque el turno normal tiene muy pocos): el colono queda herido.
 *    Con camas de hospital se cura y vuelve a trabajar; sin cama, se muere al cabo de un rato.
 *  - Si mueren muchos o el descontento llega al 100 %, la colonia se REBELA y se hace independiente,
 *    quedándose con todas sus tropas. Se puede evitar: turno normal, hospital, y hacer caso del aviso.
 *  Módulo puro (main.ts y economia.ts lo usan). */

export type Turno = 'normal' | 'largo' | 'extremo';
export const IDS_TURNO: Turno[] = ['normal', 'largo', 'extremo'];
export interface DefTurno { nombre: string; horas: number; prod: number; /** accidentes por colono y minuto */ acc: number; /** descontento por minuto (negativo = se calma) */ animo: number }
export const TURNOS: Record<Turno, DefTurno> = {
  normal: { nombre: 'Normal', horas: 8, prod: 1, acc: 0.002, animo: -3 },
  largo: { nombre: 'Largo', horas: 12, prod: 1.35, acc: 0.01, animo: 1.5 },
  extremo: { nombre: 'Extremo', horas: 16, prod: 1.7, acc: 0.025, animo: 4 },
};
/** Segundos que tarda en curarse un herido con cama, y en morirse sin ella. */
export const CURA_S = 60, MUERE_S = 150;
/** Descontento que da cada muerto, y cómo se olvidan los muertos (uno cada OLVIDO_S). */
export const POR_MUERTO = 12, OLVIDO_S = 150;
/** Umbrales: aviso y revuelta. */
export const AVISO_DESC = 70, AVISO_MUERTOS = 4, REVUELTA_MUERTOS = 7;
/** Camas por nivel de hospital de la colonia (el general, más). */
export const CAMAS = { hospital: 3, hospital_general: 6, enfermeria: 4 } as const;

export interface Herido { t: number }
export interface EstadoTurno { turno: Turno; heridos: Herido[]; descontento: number; muertos: number; acc: number; aviso?: boolean }
export const nuevoTurno = (): EstadoTurno => ({ turno: 'normal', heridos: [], descontento: 0, muertos: 0, acc: 0 });
export function normalizarTurno(x?: Partial<EstadoTurno> | null): EstadoTurno {
  const n = nuevoTurno();
  if (!x) return n;
  return {
    turno: IDS_TURNO.includes(x.turno as Turno) ? (x.turno as Turno) : 'normal',
    heridos: Array.isArray(x.heridos) ? x.heridos.filter((h) => h && typeof h.t === 'number').map((h) => ({ t: h.t })) : [],
    descontento: typeof x.descontento === 'number' ? Math.max(0, Math.min(100, x.descontento)) : 0,
    muertos: typeof x.muertos === 'number' ? Math.max(0, x.muertos) : 0,
    acc: typeof x.acc === 'number' ? x.acc : 0,
    aviso: !!x.aviso,
  };
}
export const multProd = (s: EstadoTurno | undefined) => TURNOS[s?.turno ?? 'normal'].prod;

export interface Resultado { accidentes: number; curados: number; muertos: number; avisar: boolean; revuelta: boolean }
/** Avanza `dt` segundos. `trabajan` = colonos que están trabajando (los heridos ya no cuentan). */
export function tickTurno(s: EstadoTurno, trabajan: number, camas: number, dt: number, azar: () => number = Math.random): Resultado {
  const r: Resultado = { accidentes: 0, curados: 0, muertos: 0, avisar: false, revuelta: false };
  const d = TURNOS[s.turno];
  // accidentes: se acumula la probabilidad y salta cuando toca (un poco de azar para que no sea un reloj)
  s.acc += Math.max(0, trabajan) * d.acc * (dt / 60) * (0.5 + azar());
  while (s.acc >= 1 && trabajan - r.accidentes > 0) { s.acc -= 1; r.accidentes++; s.heridos.push({ t: 0 }); }
  if (trabajan - r.accidentes <= 0) s.acc = Math.min(s.acc, 1);
  // heridos: los primeros `camas` se curan; los demás se van apagando
  const siguen: Herido[] = [];
  s.heridos.forEach((h, i) => {
    h.t += dt;
    if (i < camas) { if (h.t >= CURA_S) { r.curados++; return; } }
    else if (h.t >= MUERE_S) { r.muertos++; return; }
    siguen.push(h);
  });
  s.heridos = siguen;
  registrarMuertes(s, r.muertos);
  s.descontento = Math.max(0, Math.min(100, s.descontento + d.animo * (dt / 60)));
  s.muertos = Math.max(0, s.muertos - dt / OLVIDO_S);
  const peligro = s.descontento >= AVISO_DESC || s.muertos >= AVISO_MUERTOS;
  if (peligro && !s.aviso) { s.aviso = true; r.avisar = true; }
  if (!peligro && s.descontento < AVISO_DESC - 15 && s.muertos < AVISO_MUERTOS - 1) s.aviso = false;
  r.revuelta = s.descontento >= 100 || s.muertos > REVUELTA_MUERTOS - 0.1; // margen: el olvido de este mismo paso no cuenta
  return r;
}
/** Muertes de otra causa (frío, hambre, bandidos…) también enfadan a los colonos. */
export function registrarMuertes(s: EstadoTurno, n: number) {
  if (n <= 0) return;
  s.muertos += n; s.descontento = Math.min(100, s.descontento + POR_MUERTO * n);
}
/** Texto del estado de ánimo. */
export const etiqueta = (s: EstadoTurno) => (s.descontento >= 85 || s.muertos >= REVUELTA_MUERTOS - 1 ? '¡a punto de rebelarse!' : s.aviso ? 'muy descontentos' : s.descontento >= 40 ? 'quejosos' : 'tranquilos');

// ---- colonias rebeldes (independientes) ----
export interface Rebelde { id: number; nombre: string; x: number; y: number; tropas: string[]; desde: number; /** era una colonia del norte (al recuperarla vuelve a ser tuya) */ hielo?: boolean }
/** Soldados que defienden la ciudad rebelde (mínimo una milicia de 3). */
export const guardiaRebelde = (r: Rebelde, base = 'lancero') => (r.tropas.length ? r.tropas.slice(0, 24) : [base, base, base]);
export const claveRebelde = (r: Rebelde) => `rebelde:${r.id}`;
export const idDeClave = (k: string) => (k.startsWith('rebelde:') ? +k.slice(8) : NaN);
