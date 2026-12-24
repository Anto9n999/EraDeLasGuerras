/** v0.99.176 (Frostpunk): turnos de trabajo en las COLONIAS (las mineras y las del norte).
 *  - v0.99.177: cada colonia tiene su horario; más horas de trabajo = más producción, pero más accidentes y descontento.
 *  - Los accidentes NO se pueden evitar (aunque el turno normal tiene muy pocos): el colono queda herido.
 *    Con camas de hospital se cura y vuelve a trabajar; sin cama, se muere al cabo de un rato.
 *  - Si mueren muchos o el descontento llega al 100 %, la colonia se REBELA y se hace independiente,
 *    quedándose con todas sus tropas. Se puede evitar: turno normal, hospital, y hacer caso del aviso.
 *  Módulo puro (main.ts y economia.ts lo usan). */

import { coma } from './numeros';
import { type Horario, type Fase, horasDe, horasTrabajo, cuenta, bloques, pintarHora, rejilla as de, MIN_TRABAJO } from './vida';
import { efectos as efLeyes, type EfLeyes } from './leyesNorte';

/** v0.99.177: cada colonia tiene su PROPIO horario de 24 horas (como el de la capital, vida.ts); los turnos
 *  normal/largo/extremo son plantillas de ese horario. Lo que pasa (producción, accidentes, ánimo) sale de las
 *  horas pintadas; las leyes del norte (leyesNorte.ts) ponen el máximo de horas de trabajo y otros efectos. */
export type Turno = 'normal' | 'largo' | 'extremo';
export const IDS_TURNO: Turno[] = ['normal', 'largo', 'extremo'];
export const TURNOS: Record<Turno, { nombre: string; horas: number; rejilla: Fase[] }> = {
  normal: { nombre: 'Normal', horas: 8, rejilla: de('DDDDDDDCTTTTCTTTTOOOODDD') },
  largo: { nombre: 'Largo', horas: 12, rejilla: de('DDDDDDCTTTTTTCTTTTTTOODD') },
  extremo: { nombre: 'Extremo', horas: 16, rejilla: de('DDDDDTTTTTTTTCTTTTTTTTOD') },
};
const horarioDe = (t: Turno): Horario => { const h: Horario = { sueno: 0, ocio: 0 }; TURNOS[t].rejilla.forEach((f, i) => pintarHora(h, i, f)); return h; };
/** Segundos que tarda en curarse un herido con cama, y en morirse sin ella. */
export const CURA_S = 60, MUERE_S = 150;
/** Descontento que da cada muerto, y cómo se olvidan los muertos (uno cada OLVIDO_S). */
export const POR_MUERTO = 12, OLVIDO_S = 150;
/** Umbrales: aviso y revuelta. */
export const AVISO_DESC = 70, AVISO_MUERTOS = 4, REVUELTA_MUERTOS = 7;
/** Camas por nivel de hospital de la colonia (el general, más). */
export const CAMAS = { hospital: 3, hospital_general: 6, enfermeria: 4 } as const;
export { MIN_TRABAJO };

export interface Herido { t: number }
export interface EstadoTurno { horario: Horario; heridos: Herido[]; descontento: number; muertos: number; acc: number; aviso?: boolean }
export const nuevoTurno = (): EstadoTurno => ({ horario: horarioDe('normal'), heridos: [], descontento: 0, muertos: 0, acc: 0 });
export function normalizarTurno(x?: (Partial<EstadoTurno> & { turno?: string }) | null): EstadoTurno {
  const n = nuevoTurno();
  if (!x) return n;
  const hs = x.horario?.horas;
  return {
    // v0.99.176 guardaba solo el nombre del turno: se convierte en su horario
    horario: Array.isArray(hs) && hs.length === 24 && hs.every((f) => ['trabajo', 'comida', 'fiesta', 'sueno'].includes(f)) ? { sueno: cuenta({ sueno: 0, ocio: 0, horas: hs }, 'sueno'), ocio: cuenta({ sueno: 0, ocio: 0, horas: hs }, 'fiesta'), horas: [...hs] } : horarioDe(IDS_TURNO.includes(x.turno as Turno) ? (x.turno as Turno) : 'normal'),
    heridos: Array.isArray(x.heridos) ? x.heridos.filter((h) => h && typeof h.t === 'number').map((h) => ({ t: h.t })) : [],
    descontento: typeof x.descontento === 'number' ? Math.max(0, Math.min(100, x.descontento)) : 0,
    muertos: typeof x.muertos === 'number' ? Math.max(0, x.muertos) : 0,
    acc: typeof x.acc === 'number' ? x.acc : 0,
    aviso: !!x.aviso,
  };
}
/** Pone una plantilla. */
export function ponerTurno(s: EstadoTurno, t: Turno) { s.horario = horarioDe(t); }
/** ¿Coincide el horario con una plantilla? */
export const turnoDe = (s: EstadoTurno): Turno | null => IDS_TURNO.find((t) => TURNOS[t].rejilla.every((f, i) => horasDe(s.horario)[i] === f)) ?? null;
/** Por qué no se puede pintar esa hora (o null) — mínimo de trabajo y máximo de la ley. */
export function motivoPintar(s: EstadoTurno, hora: number, f: Fase, leyes: readonly string[] = []): string | null {
  const prueba: Horario = { ...s.horario, horas: [...horasDe(s.horario)] }; pintarHora(prueba, hora, f);
  const h = horasTrabajo(prueba), max = efLeyes(leyes).maxTrabajo;
  if (h < MIN_TRABAJO) return `Necesitan al menos ${MIN_TRABAJO} horas de trabajo al día.`;
  if (h > max && h > horasTrabajo(s.horario)) return `Las leyes solo permiten ${max} h de trabajo (firma «Turnos largos» o «Turno de emergencia» en la Casa de Ultramar).`;
  return null;
}
export function pintar(s: EstadoTurno, hora: number, f: Fase, leyes: readonly string[] = []) { const m = motivoPintar(s, hora, f, leyes); if (!m) pintarHora(s.horario, hora, f); return m; }
/** Por qué no se puede poner la plantilla (o null). */
export const motivoTurno = (t: Turno, leyes: readonly string[] = []) => (TURNOS[t].horas > efLeyes(leyes).maxTrabajo ? `Hace falta la ley «${t === 'extremo' ? 'Turno de emergencia' : 'Turnos largos'}».` : null);

/** Lo que sale del horario: producción, accidentes por colono y minuto, y descontento por minuto. */
export interface Efecto { trabajo: number; prod: number; acc: number; animo: number; causas: string[] }
export function efecto(s: EstadoTurno | undefined, leyes: readonly string[] = [], ef: EfLeyes = efLeyes(leyes)): Efecto {
  const hor = s?.horario ?? horarioDe('normal'), h = horasTrabajo(hor), sueno = cuenta(hor, 'sueno'), ocio = cuenta(hor, 'fiesta'), com = cuenta(hor, 'comida');
  const prod = (1 + (h - 8) * 0.0875) * ef.prodMult;
  const acc = (h <= 8 ? 0.002 : h <= 12 ? 0.002 + (h - 8) * 0.002 : 0.01 + (h - 12) * 0.00375) * ef.accMult;
  const causas: string[] = [];
  let animo = h <= 8 ? -3 + (8 - h) * 0.2 : h <= 12 ? -3 + (h - 8) * 1.125 : 1.5 + (h - 12) * 0.625;
  if (h > 14) { const x = (h - 14) * 0.625 * (ef.emergencia ? 1 : 0); animo += x; if (x) causas.push(`turno de emergencia (+${coma(x, 1)})`); }
  if (sueno < 7) { animo += (7 - sueno) * 0.8; causas.push(`duermen poco (${sueno} h)`); }
  const tz = bloques(hor, 'sueno'); if (tz > 1) { animo += (tz - 1) * 0.5; causas.push(`duermen a trozos (${tz} veces)`); }
  if (com === 0) { animo += 0.5; causas.push('sin hora de comida'); }
  if (ocio === 0) { animo += 1; causas.push('sin ocio'); } else if (ocio >= 3) { animo -= 0.5 * ef.ocioMult; causas.push(`ocio (${ocio} h)`); } else if (ef.ocioMult > 1) animo -= 0.3 * ocio;
  animo += ef.animoExtra; if (ef.animoExtra) causas.push('tratamiento radical');
  return { trabajo: h, prod, acc, animo, causas };
}
export const multProd = (s: EstadoTurno | undefined, leyes: readonly string[] = []) => efecto(s, leyes).prod;

export interface Resultado { accidentes: number; curados: number; muertos: number; avisar: boolean; revuelta: boolean; /** v0.99.179: pierden un brazo (congelación, o tratamiento radical sin cama): viven pero no trabajan */ mancos: number }
/** Avanza `dt` segundos. `trabajan` = colonos que están trabajando (los heridos ya no cuentan). */
export function tickTurno(s: EstadoTurno, trabajan: number, camas: number, dt: number, azar: () => number = Math.random, leyes: readonly string[] = [], extra: { congela?: number; accMult?: number } = {}): Resultado {
  const r: Resultado = { accidentes: 0, curados: 0, muertos: 0, avisar: false, revuelta: false, mancos: 0 };
  const ef = efLeyes(leyes), d = efecto(s, leyes, ef), plazas = camas * ef.camasMult;
  // accidentes: se acumula la probabilidad y salta cuando toca (un poco de azar para que no sea un reloj)
  s.acc += Math.max(0, trabajan) * d.acc * (extra.accMult ?? 1) * (dt / 60) * (0.5 + azar());
  while (s.acc >= 1 && trabajan - r.accidentes > 0) { s.acc -= 1; r.accidentes++; if (azar() < (extra.congela ?? 0)) r.mancos++; else s.heridos.push({ t: 0 }); } // v0.99.179: en el frío, congelaciones
  if (trabajan - r.accidentes <= 0) s.acc = Math.min(s.acc, 1);
  // heridos: los primeros `plazas` se curan; los demás se van apagando
  const siguen: Herido[] = [];
  s.heridos.forEach((h, i) => {
    h.t += dt;
    if (i < plazas) { if (h.t >= CURA_S * ef.curaMult) { r.curados++; return; } }
    else if (h.t >= MUERE_S) { if (leyes.includes('tratamiento_radical')) r.mancos++; else r.muertos++; return; } // v0.99.179: amputar salva la vida
    siguen.push(h);
  });
  s.heridos = siguen;
  registrarMuertes(s, r.muertos, leyes);
  s.descontento = Math.max(0, Math.min(100, s.descontento + d.animo * (dt / 60)));
  s.muertos = Math.max(0, s.muertos - dt / (OLVIDO_S * ef.olvidoMult));
  const peligro = s.descontento >= AVISO_DESC || s.muertos >= AVISO_MUERTOS;
  if (peligro && !s.aviso) { s.aviso = true; r.avisar = true; }
  if (!peligro && s.descontento < AVISO_DESC - 15 && s.muertos < AVISO_MUERTOS - 1) s.aviso = false;
  r.revuelta = s.descontento >= 100 || s.muertos > REVUELTA_MUERTOS - 0.1; // margen: el olvido de este mismo paso no cuenta
  return r;
}
/** Muertes de otra causa (frío, hambre, bandidos…) también enfadan a los colonos. */
export function registrarMuertes(s: EstadoTurno, n: number, leyes: readonly string[] = []) {
  if (n <= 0) return;
  s.muertos += n; s.descontento = Math.min(100, s.descontento + POR_MUERTO * n * efLeyes(leyes).muertoMult);
}
/** Texto del estado de ánimo. */
export const etiqueta = (s: EstadoTurno) => (s.descontento >= 85 || s.muertos >= REVUELTA_MUERTOS - 1 ? '¡a punto de rebelarse!' : s.aviso ? 'muy descontentos' : s.descontento >= 40 ? 'quejosos' : 'tranquilos');

// ---- colonias rebeldes (independientes) ----
export interface Rebelde { id: number; nombre: string; x: number; y: number; tropas: string[]; desde: number; /** era una colonia del norte (al recuperarla vuelve a ser tuya) */ hielo?: boolean }
/** Soldados que defienden la ciudad rebelde (mínimo una milicia de 3). */
export const guardiaRebelde = (r: Rebelde, base = 'lancero') => (r.tropas.length ? r.tropas.slice(0, 24) : [base, base, base]);
export const claveRebelde = (r: Rebelde) => `rebelde:${r.id}`;
export const idDeClave = (k: string) => (k.startsWith('rebelde:') ? +k.slice(8) : NaN);
