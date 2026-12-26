// LA LÍNEA DEL TIEMPO: qué se va desbloqueando en cada rato de juego, en orden. No es una lista escrita a mano: se saca de los hitos de
// población (arbolSaber.ts), el ritmo de los sucesos (ritmo.ts), los menús (desbloqueos.ts) y las tropas (combate.ts), así que lo nuevo
// entra solo. La usan la Guía del Jugador (Ayuda) y scripts/guia-jugador.mjs. Un test vigila que la forma sea un triángulo suave.
//
// LOS MINUTOS SON APROXIMADOS: los edificios llegan por población y los sucesos por minutos. Para ponerlo todo en la misma línea se cuenta
// lo que tarda en llegar cada vecino (`ritmoLlegada`) si nunca faltan casas ni comida: es lo más rápido que se puede ir; lo normal es tardar más.
import { DEF, REQUISITO, ritmoLlegada, nuevaEconomia, type TipoEd } from './economia';
import { DEFU, ENTRENABLES, type TipoU } from './combate';
import { ERA_POLAR, HITOS, HITO_DE, NODOS_S, NODO_S, motivoNo, nombreEra, nuevo } from './arbolSaber';
import { esZ4 } from './vehiculosZ4'; // vehículos de nieve y rompehielos: los dan los reinos del hielo
import { ERA_TODO, RIT, RITMO } from './ritmo';
import { AL_FUNDAR, IDS_PIEZAS, PIEZAS, type IdPieza, type Progreso } from './desbloqueos';

export type ClaseNovedad = 'edificio' | 'tropas' | 'menu' | 'suceso';
export const CLASES: { id: ClaseNovedad; nombre: string }[] = [
  { id: 'edificio', nombre: 'Edificios' }, { id: 'tropas', nombre: 'Tropas' }, { id: 'menu', nombre: 'Menús' }, { id: 'suceso', nombre: 'Sucesos' }];
export interface Novedad {
  id: string; clase: ClaseNovedad; ref: string; nombre: string; desc: string; /** qué hay que hacer para que llegue */ como: string;
  era: number; pob: number; /** minutos de juego activo, aproximados */ min: number; /** edificio cuyo dibujo la representa */ ed?: TipoEd; /** nombres de las tropas del grupo */ tropas?: string[];
}
export interface Tramo { n: number; era: number; nombre: string; desdePob: number; hastaPob: number; desde: number; hasta: number; /** hitos que abarca (índices de HITOS) */ hitos: [number, number]; nov: Novedad[] }

/** en cuántos ratos se parte cada era (cada rato son varios hitos seguidos) */
export const RATOS_ERA = [4, 6, 4, 3, 2];

/** Minutos de juego para llegar a esa población si nunca faltan casas ni comida (estimado). */
export function minutosDe(pob: number): number { let s = 0; for (let p = nuevaEconomia().poblacion; p < pob; p++) s += ritmoLlegada(p); return s / 60; }
/** Y al revés: habitantes que habría a esos minutos. */
export function poblacionA(min: number): number { let s = 0, p = nuevaEconomia().poblacion; while (s + ritmoLlegada(p) <= min * 60) s += ritmoLlegada(p++); return p; }
/** «25 min», «2 h 10 min» (redondeado a 5 minutos) */
export function textoMin(m: number): string { const r = m < 10 ? Math.round(m) : Math.round(m / 5) * 5, h = Math.floor(r / 60), k = r % 60; return !h ? `${r} min` : k ? `${h} h ${k} min` : `${h} h`; }

const hitoDe = (t: string) => HITO_DE['ed:' + t];
const eraTxt = (e: number) => (e > 1 ? ` y la ${nombreEra(e)}` : '');
const primerHito = (era: number) => HITOS.find((h) => h.era === era)!;

/** Una partida corriente con esa población, para saber cuándo aparece cada menú (estimado: un edificio cada 4 vecinos, un soldado cada 4 desde el cuartel; el Rey sube de nivel con la primera horda). */
function partidaTipica(pob: number): Progreso {
  const hitos = HITOS.filter((h) => h.pob <= pob).length, cu = HITOS[hitoDe('cuartel')].pob, era = HITOS[Math.max(0, hitos - 1)].era, ed = Math.floor(pob / 4);
  return { ciudad: true, nivelCiudad: 1, edificios: ed, casas: Math.floor(ed / 2), poblacion: pob, era, nivelRey: minutosDe(pob) >= RIT.hordas.min + 5 ? 2 : 1, soldados: Math.max(0, Math.floor((pob - cu) / 4)), imperiosVistos: 0, items: 0, enLinea: false, minerales: 0, hitos, minutos: minutosDe(pob), damas: 0, dioses: 0, fama: 0 };
}

const TODO: Novedad[] = [], SUELTAS: Novedad[] = [];
{
  const ini = nuevaEconomia().poblacion;
  const edificio = (t: TipoEd, x: Pick<Novedad, 'era' | 'pob' | 'min' | 'como'>) => TODO.push({ id: 'ed:' + t, clase: 'edificio', ref: t, nombre: DEF[t].nombre, desc: DEF[t].desc, ed: t, ...x });
  for (const id of nuevo().ap) if (id.startsWith('ed:')) edificio(NODO_S[id].ref as TipoEd, { era: 1, pob: ini, min: 0, como: 'Desde el principio.' });
  for (const h of HITOS) for (const id of h.eds) edificio(NODO_S[id].ref as TipoEd, { era: h.era, pob: h.pob, min: Math.min(h.min ?? Infinity, minutosDe(h.pob)), como: `Llega con ${h.pob} habitantes${eraTxt(h.era)}${h.min ? `, o hacia el minuto ${h.min} de juego` : ''}.` });
  // tropas: las de cada edificio y era van juntas; se pueden aprender desde que existe el edificio y se está en su era
  const G = new Map<string, TipoU[]>();
  for (const t of ENTRENABLES) { const k = `${esZ4(t) ? ERA_POLAR : NODO_S['tr:' + t].era}:${DEFU[t].en ?? 'cuartel'}`; G.set(k, [...(G.get(k) ?? []), t]); }
  for (const [k, ts] of G) {
    const [e, en] = k.split(':'), h = hitoDe(en), polar = +e === ERA_POLAR || h === undefined, a = polar ? null : [HITOS[h], primerHito(+e)].sort((x, y) => y.pob - x.pob)[0];
    const nov: Novedad = { id: 'tr:' + k, clase: 'tropas', ref: en, nombre: `Tropas: ${DEF[en as TipoEd].nombre}`, desc: `${ts.length > 1 ? 'Tropas nuevas' : 'Tropa nueva'}: ${ts.map((t) => DEFU[t].nombre).join(', ')}.`, tropas: ts.map((t) => DEFU[t].nombre), ed: en as TipoEd,
      como: `Se aprenden en el Árbol del Saber y se entrenan en: ${DEF[en as TipoEd].nombre}.`, era: polar ? ERA_POLAR : a!.era, pob: a?.pob ?? 0, min: a ? minutosDe(a.pob) : 0 };
    (polar ? SUELTAS : TODO).push(nov);
  }
  for (const d of RITMO) {
    const min = Math.min(minutosDe(primerHito(ERA_TODO).pob), Math.max(d.min, minutosDe(d.pob), (d.era ?? 1) > 1 ? minutosDe(primerHito(d.era!).pob) : 0)); // al entrar en ERA_TODO llega todo lo que falte
    TODO.push({ id: 'su:' + d.id, clase: 'suceso', ref: d.id, nombre: d.nombre, desc: d.aviso || d.llega.replace(/^./, (c) => c.toUpperCase()), como: `Llega hacia el minuto ${d.min} de juego${d.pob ? `, con ${d.pob} habitantes` : ''}${eraTxt(d.era ?? 1)}.`, era: 0, pob: poblacionA(min), min });
  }
  for (const id of IDS_PIEZAS) {
    const d = PIEZAS[id]; let pob = ini; if (!AL_FUNDAR.includes(id)) { while (pob <= HITOS[HITOS.length - 1].pob && !d.ok(partidaTipica(pob))) pob++; }
    else if (!d.ok(partidaTipica(ini))) pob = Infinity;
    const nov: Novedad = { id: 'me:' + id, clase: 'menu', ref: id, nombre: d.nombre, desc: d.pista, como: `${d.falta}.`, era: 0, pob, min: 0 };
    if (pob > HITOS[HITOS.length - 1].pob) { SUELTAS.push(nov); continue; } // no va con el crecimiento: aparece cuando te pasa
    nov.min = minutosDe(pob); TODO.push(nov);
  }
  for (const n of NODOS_S) if (n.tipo === 'ed' && HITO_DE[n.id] === undefined && !nuevo().ap.includes(n.id)) SUELTAS.push({ id: n.id, clase: 'edificio', ref: n.ref, nombre: n.nombre, desc: n.desc, como: motivoNo(nuevo(), n.id, { era: 5 }) ?? '', era: ERA_POLAR, pob: 0, min: 0, ed: n.ref as TipoEd });
}

export const TRAMOS: Tramo[] = (() => {
  const L: Tramo[] = [{ n: 0, era: 1, nombre: 'Fundar la ciudad', desdePob: nuevaEconomia().poblacion, hastaPob: HITOS[0].pob - 1, desde: 0, hasta: 0, hitos: [-1, -1], nov: [] }];
  RATOS_ERA.forEach((k, i) => {
    const ix = HITOS.map((_, j) => j).filter((j) => HITOS[j].era === i + 1);
    for (let r = 0; r < k; r++) { const a = ix[Math.round((r * ix.length) / k)], b = ix[Math.round(((r + 1) * ix.length) / k) - 1]; L.push({ n: L.length, era: i + 1, nombre: HITOS[a].nombre, desdePob: HITOS[a].pob, hastaPob: 0, desde: minutosDe(HITOS[a].pob), hasta: 0, hitos: [a, b], nov: [] }); }
  });
  L.forEach((t, i) => { t.hastaPob = L[i + 1] ? L[i + 1].desdePob - 1 : HITOS[HITOS.length - 1].pob; t.hasta = L[i + 1]?.desde ?? minutosDe(t.hastaPob); });
  for (const v of [...TODO].sort((a, b) => a.min - b.min)) { const t = [...L].reverse().find((x) => v.min >= x.desde - 1e-6)!; if (!v.era) v.era = t.era; t.nov.push(v); }
  return L;
})();
/** lo que no depende de crecer: menús que salen cuando te pasa algo, y la Era Polar (se llega explorando) */
export const AL_DESCUBRIR = SUELTAS.filter((x) => x.clase === 'menu');
export const POLAR = SUELTAS.filter((x) => x.clase !== 'menu');

/** En qué rato va una partida: el del último hito alcanzado (el 0, recién fundada; -1, sin ciudad). */
export function tramoActual(hayCiudad: boolean, hitosHechos: number): number { return !hayCiudad ? -1 : TRAMOS.reduce((r, t) => (t.hitos[0] >= 0 && hitosHechos > t.hitos[0] ? t.n : r), 0); }
/** ¿Ya ha llegado? (menús: los desbloqueados de verdad) */
export function llegada(v: Novedad, x: { sabe: (id: string) => boolean; menu: (id: IdPieza) => boolean; activo: (id: string) => boolean; era: number }): boolean {
  return v.clase === 'edificio' ? x.sabe(v.id) : v.clase === 'menu' ? x.menu(v.ref as IdPieza) : v.clase === 'suceso' ? x.activo(v.ref) : x.era >= +v.id.split(':')[1] && x.sabe('ed:' + v.ref);
}
/** Lo que un edificio pide que aún llega después que él (tiene que estar vacío: lo mira el test). */
export const pideDespues = () => Object.keys(HITO_DE).flatMap((id) => (REQUISITO[id.slice(3) as TipoEd]?.ed ?? []).filter((t) => (hitoDe(t) ?? -1) > HITO_DE[id]).map((t) => `${id} pide ${t}`));
/** tabla corta para mirar la forma: cuántas cosas nuevas hay en cada rato */
export const forma = () => TRAMOS.map((t) => ({ rato: t.n, era: t.era, desde: Math.round(t.desde), hasta: Math.round(t.hasta), pob: `${t.desdePob}-${t.hastaPob}`, total: t.nov.length, ...Object.fromEntries(CLASES.map((c) => [c.id, t.nov.filter((v) => v.clase === c.id).length])) }));
/** Cuántas cosas nuevas llegan en cada media hora de reloj (el último trozo puede ser más corto). */
export const mediasHoras = () => { const r: number[] = []; for (const v of TRAMOS.flatMap((t) => t.nov)) { const k = Math.floor(v.min / 30); while (r.length <= k) r.push(0); r[k]++; } return r; };
/** Minutos para poder salir de la Era Tribal. */
export const salidaTribal = () => minutosDe(primerHito(2).pob);
