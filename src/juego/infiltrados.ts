// v0.99.68 — INFILTRADOS (idea del usuario: «más monstruos como el cambiapiel, con otra habilidad y otras
// contramedidas»). Como el cambiapiel, no atacan de frente: se cuelan en la ciudad escondidos y cada noche hacen su
// daño sin que se les vea. Cada uno entra por un sitio distinto, hace una cosa distinta y tiene SU remedio, que se
// prepara en el Cuerpo de guardia: con él, los guardias lo desenmascaran y sale a pelear (hay que tumbarlo).
// Sin remedio, los guardias solo lo descubren de vez en cuando (un 6 % por guardia, hasta un 30 %).
import type { Noche } from './nocturnos';

export type TipoInf = 'mimocofre' | 'sosias' | 'carcoma' | 'ahogapozos' | 'usurpador';
export interface DefInf {
  nombre: string; icono: string; dia: number;
  /** por dónde se cuela (y qué hace falta en la ciudad para que pueda) */ entra: string; requiere?: string;
  /** qué hace cada noche si nadie lo descubre */ hace: string;
  /** pista que oyes por la mañana cuando actúa */ pista: string;
  remedio: { nombre: string; icono: string; desc: string; coste: Partial<Record<'comida' | 'oro' | 'madera' | 'piedra' | 'carbon' | 'hierro', number>> };
}
export const INFILTRADOS: Record<TipoInf, DefInf> = {
  mimocofre: {
    nombre: 'Mimocofre', icono: '🧰', dia: 5, requiere: 'mercado', entra: 'Llega con las mercancías del mercado: parece un cofre más.',
    hace: 'Cada noche se come parte del oro del tesoro (un 8 %, hasta 300).', pista: 'Falta oro en el tesoro y nadie ha forzado la puerta… dicen que un cofre se movió solo.',
    remedio: { nombre: 'Sal de roca', icono: '🧂', desc: 'Esparcida sobre los cofres: el mimocofre no la soporta, abre la boca y se delata.', coste: { piedra: 60, comida: 30 } },
  },
  sosias: {
    nombre: 'Sosias', icono: '🪞', dia: 9, requiere: 'guardias', entra: 'Copia la cara de uno de tus guardias y hace la ronda con ellos.',
    hace: 'Cada noche mata a un guardia en silencio y ABRE LA PUERTA: entran 4 lamesombras y 1 trepatejados más.', pista: 'Un guardia no volvió de la ronda y la puerta amaneció abierta…',
    remedio: { nombre: 'Santo y seña', icono: '🗝', desc: 'Una contraseña nueva cada noche: el sosias no la sabe y se descubre en el primer relevo.', coste: { oro: 70 } },
  },
  carcoma: {
    nombre: 'Carcoma de corteza', icono: '🪵', dia: 7, requiere: 'aserradero', entra: 'Viene dentro de los troncos del aserradero: un bicho hecho de corteza.',
    hace: 'Cada noche pudre la madera del almacén (un 12 %) y se reproduce: si no la paras, cada vez hay más.', pista: 'La madera del almacén amanece podrida y llena de agujeros…',
    remedio: { nombre: 'Resina ardiente', icono: '🔥', desc: 'Se unta en las pilas de troncos: la carcoma sale huyendo del calor y se la ve.', coste: { carbon: 30, madera: 40 } },
  },
  ahogapozos: {
    nombre: 'Ahogapozos', icono: '💧', dia: 11, entra: 'Sube por los pozos y las fuentes: es agua que respira.',
    hace: 'Cada noche envenena el agua: se pierde un 10 % de la comida y enferma un vecino (se muere).', pista: 'El agua de los pozos sabe rara y hay vecinos con fiebre…',
    remedio: { nombre: 'Agua bendita', icono: '⛲', desc: 'Echada en los pozos: el ahogapozos se retuerce, sube a la superficie y se le puede pegar.', coste: { oro: 50, comida: 40 } },
  },
  usurpador: {
    nombre: 'Usurpador', icono: '👑', dia: 16, entra: 'Se hace pasar por un consejero del Rey: viste bien, habla bien y nadie sospecha.',
    hace: 'Cada noche roba de los impuestos (un 5 % del oro) y convence a 2 vecinos de irse del reino.', pista: 'Corren rumores de que el Rey va a subir los impuestos… y faltan monedas en las cuentas.',
    remedio: { nombre: 'Espejo de plata', icono: '🪩', desc: 'Puesto en la sala del consejo: el espejo enseña su cara de verdad.', coste: { oro: 120, piedra: 40 } },
  },
};
export const ORDEN_INF = Object.keys(INFILTRADOS) as TipoInf[];
export const DOSIS_REMEDIO = 3;
export const MAX_INF = 3;

export interface ConInf { inf?: Partial<Record<TipoInf, number>>; rem?: Partial<Record<TipoInf, number>> }
/** Qué hay en la ciudad (para saber por dónde pueden entrar). */
export interface Ciudad { mercado: boolean; aserradero: boolean; guardias: number }
const puedeEntrar = (t: TipoInf, c: Ciudad) => { const r = INFILTRADOS[t].requiere; return !r || (r === 'mercado' ? c.mercado : r === 'aserradero' ? c.aserradero : c.guardias > 0); };
/** Probabilidad de que llegue uno esta noche (sube con los días). */
export const probLlegar = (t: TipoInf, dia: number) => (dia < INFILTRADOS[t].dia ? 0 : Math.min(0.5, 0.15 + 0.012 * (dia - INFILTRADOS[t].dia)));
/** Probabilidad de descubrir a uno: con su remedio casi seguro; sin él, por los guardias. */
export const probDescubrir = (remedio: boolean, guardias: number) => (remedio ? 0.9 : Math.min(0.3, 0.06 * guardias));

/** Lo que le hacen a la ciudad los que siguen escondidos (n de cada tipo). */
export interface Dano { oro: number; madera: number; comida: number; vecinos: number; guardias: number; extra: { lamesombras?: number; trepatejados?: number } }
export function dano(escondidos: Partial<Record<TipoInf, number>>, rec: { oro: number; madera: number; comida: number }): Dano {
  const d: Dano = { oro: 0, madera: 0, comida: 0, vecinos: 0, guardias: 0, extra: {} };
  const k = (t: TipoInf) => escondidos[t] ?? 0;
  if (k('mimocofre')) d.oro += Math.min(300 * k('mimocofre'), Math.floor(rec.oro * 0.08 * k('mimocofre')));
  if (k('usurpador')) { d.oro += Math.floor(rec.oro * 0.05 * k('usurpador')); d.vecinos += 2 * k('usurpador'); }
  if (k('carcoma')) d.madera = Math.floor(rec.madera * Math.min(0.5, 0.12 * k('carcoma')));
  if (k('ahogapozos')) { d.comida = Math.floor(rec.comida * Math.min(0.4, 0.1 * k('ahogapozos'))); d.vecinos += k('ahogapozos'); }
  if (k('sosias')) { d.guardias = k('sosias'); d.extra = { lamesombras: 4 * k('sosias'), trepatejados: k('sosias') }; }
  return d;
}

/** La noche de los infiltrados: llegan nuevos, se gasta el remedio de los que están, se descubre a algunos y los demás
 *  hacen su daño. Devuelve los desenmascarados (salen a pelear), los que llegaron y los que siguen escondidos. */
export function nocheInfiltrados(n: Noche & ConInf, dia: number, c: Ciudad, azar: () => number) {
  const inf = (n.inf ??= {}), rem = (n.rem ??= {});
  const llegan: TipoInf[] = [], fuera: TipoInf[] = [], escondidos: Partial<Record<TipoInf, number>> = {}, remedios: TipoInf[] = [];
  for (const t of ORDEN_INF) {
    if ((inf[t] ?? 0) < MAX_INF && puedeEntrar(t, c) && azar() < probLlegar(t, dia)) { inf[t] = (inf[t] ?? 0) + 1; llegan.push(t); }
    let k = inf[t] ?? 0;
    if (!k) continue;
    const conRem = (rem[t] ?? 0) > 0;
    if (conRem) { rem[t]!--; remedios.push(t); }
    const p = probDescubrir(conRem, c.guardias);
    for (let i = 0; i < (inf[t] ?? 0); i++) if (azar() < p) { fuera.push(t); k--; }
    inf[t] = k;
    if (k) escondidos[t] = k;
    // la carcoma se reproduce si nadie la para
    if (t === 'carcoma' && k && !conRem && k < MAX_INF && azar() < 0.35) inf[t] = k + 1;
  }
  return { llegan, fuera, escondidos, remedios };
}
export function prepararRemedio(n: ConInf, t: TipoInf) { (n.rem ??= {})[t] = (n.rem[t] ?? 0) + DOSIS_REMEDIO; }
