// v0.99.413: CONSEJOS DEL ÁRBOL DEL SABER. Con más de 2.000 puntos, quien empieza no sabe por dónde tirar. Aquí se mira cómo va
// el reino (comida, oro, ejército, vida del Rey...) y se eligen tres cosas que ahora mismo le vienen bien, con el porqué en una frase.
import * as SAB from './arbolSaber';
import { REQUISITO, type Saber, type TipoEd } from './economia';

export interface Situacion {
  poblacion: number; /** lo que gana o pierde por minuto */ comida: number; oro: number; soldados: number; /** 0-100 */ felicidad: number;
  /** edificios levantados (tipos) */ eds: ReadonlySet<string>; /** minutos hasta la primera horda (0: ya atacan) */ horda?: number;
  /** v0.99.501 (H066): edificios que faltan para el siguiente castillo o la siguiente era, y quién los pide («el castillo 6») */ pide?: { ed: TipoEd; quien: string }[];
  /** ¿esta pieza del Rey es mejor que la que lleva y puede forjarla ya? */ util?: (ref: string) => boolean;
}
export type Tema = 'tropa' | 'pieza' | 'comida' | 'oro' | 'obras' | 'golpe' | 'vida' | 'andar' | 'ejercito' | 'animo' | 'recursos' | 'saber' | 'bestias' | 'mar' | 'abre' | 'otro';
export interface Consejo { id: string; tema: Tema; porque: string; /** null: se puede aprender ya */ falta: string | null; nota: number }

const TEMAS: [Tema, RegExp][] = [
  ['abre', /desbloquea|llave/i], ['ejercito', /tus tropas|tropas y torres|de ataque\.$/i], ['comida', /comida|cosecha/i], ['obras', /obras?\b/i], ['oro', /impuesto|ventas?|\boro\b/i],
  ['animo', /felicidad|contentos/i], ['golpe', /ataque del rey|daño con cada golpe|daño del rey/i], ['vida', /vida del rey|vida máxima|menos daño|recupera/i], ['andar', /camina|rey \+\d+ % más rápido|velocidad/i],
  ['recursos', /todos los recursos|recursos/i], ['saber', /investigaci/i], ['bestias', /bestia|captur|huevo|criadero/i], ['mar', /barco|naveg|pesc/i],
];
export function temaDe(n: SAB.NodoS): Tema {
  if (n.tipo === 'tropa') return 'tropa'; if (n.tipo === 'pieza') return 'pieza'; if (n.tipo === 'ax') return 'ejercito';
  return TEMAS.find(([, r]) => r.test(n.desc))?.[0] ?? 'otro';
}
/** Cuánto interesa cada tema según cómo va el reino, y por qué. */
function interes(t: Tema, q: Situacion, s: Saber): [number, string] {
  const clases = s.ap.filter((x) => x.startsWith('tr:')).length, sinTropas = !clases;
  switch (t) {
    case 'tropa': return !q.eds.has('cuartel') ? [2, 'Para cuando levantes el cuartel.'] : sinTropas ? [12, 'Tienes cuartel, pero aún no sabes entrenar a nadie.'] : clases === 1 ? [6.4, 'Solo sabes entrenar una clase de soldado: otra distinta cubre lo que la primera no puede.'] /* v0.99.499 (H060) */ : [clases === 2 ? 5 : 3.4, 'Una tropa distinta cubre lo que las otras no pueden.'];
    case 'pieza': return [6, 'Mejor que lo que lleva tu Rey. Luego fórjala en su menú: te alcanza.'];
    case 'comida': return q.comida < 0 ? [10, 'Tu pueblo gasta más comida de la que produce.'] : [4.5, 'Con más comida puede crecer el pueblo.'];
    case 'oro': return q.oro < 0 ? [10, 'Pierdes oro cada minuto.'] : [4.2, 'Más oro para todo lo demás.'];
    case 'obras': return [q.poblacion < 40 ? 5 : 3.5, 'Estás construyendo mucho: acabarás antes.'];
    case 'golpe': return [q.soldados < 6 ? 5.2 : 3.6, q.soldados < 6 ? 'Con pocos soldados, la pelea la gana tu Rey.' : 'Tu Rey también pelea: que pegue más.'];
    case 'vida': return [q.soldados < 6 ? 5 : 3.6, 'Para que tu Rey aguante más en la pelea.'];
    case 'andar': return [4, 'El mundo es grande: llegarás antes a todas partes.'];
    case 'ejercito': return [q.soldados >= 5 ? 5.4 : 2.5, 'Ya tienes tropas: que peguen más.'];
    case 'animo': return q.felicidad < 50 ? [8, 'Tu gente está descontenta.'] : [3.4, 'Un pueblo contento crece y paga mejor.'];
    case 'recursos': return [4.6, 'Un poco más de todo, siempre viene bien.'];
    case 'saber': return [3, 'Aprenderás más deprisa.'];
    case 'bestias': return [q.eds.has('criadero') ? 4 : 1.5, 'Sirve para tu criadero y tus capturas.'];
    case 'mar': return [q.eds.has('puerto') ? 4 : 1, 'Para tus barcos y las islas.'];
    case 'abre': return [2.4, 'Abre un edificio o un paso nuevo.'];
    default: return [1.5, 'Una mejora más para el reino.'];
  }
}
/** v0.99.501 (H066): el punto del Árbol que hay que aprender YA para acabar pudiendo levantar un edificio (el primero de la cadena que falte), o null si no le falta nada que aprender. */
export function puntoPara(s: Saber, c: SAB.Ctx, ed: TipoEd): string | null {
  const tec = REQUISITO[ed]?.tec; if (!tec) return null;
  for (const id of SAB.antepasados('tec:' + tec).reverse()) { const n = SAB.NODO_S[id]; if (SAB.sabido(s, id) || !SAB.esReal(n) || n.tipo === 'ed') continue; return SAB.motivoNo({ ...s, pd: 999 }, id, { ...c, puedePagar: undefined }) === null ? id : null; }
  return null;
}
/** Los mejores consejos, cada uno de un tema distinto. Si no llegan los puntos, dice qué falta. */
export function consejos(s: Saber, c: SAB.Ctx, q: Situacion, cuantos = 3): Consejo[] {
  const rico: Saber = { ...s, pd: 999 }, L: Consejo[] = [];
  for (const n of SAB.NODOS_S) {
    if (!SAB.esReal(n) || n.tipo === 'ed' || SAB.motivoNo(rico, n.id, { ...c, puedePagar: undefined }) !== null) continue;
    if (n.tipo === 'pieza' && !q.util?.(n.ref)) continue;
    const tema = temaDe(n), [v, porque] = interes(tema, q, s), falta = SAB.motivoNo(s, n.id, c);
    L.push({ id: n.id, tema, porque, falta, nota: v - (n.coste - 1) * 0.6 - (falta ? 1.5 : 0) - n.prof * 0.05 });
  }
  const pide: Consejo[] = []; // lo que pide el siguiente castillo o la siguiente era va lo primero
  for (const x of q.pide ?? []) { const id = puntoPara(s, c, x.ed); if (id && !pide.some((y) => y.id === id)) pide.push({ id, tema: 'abre', porque: `Te lo pide ${x.quien}: hace falta para levantar «${SAB.NODO_S['ed:' + x.ed]?.nombre ?? x.ed}».`, falta: SAB.motivoNo(s, id, c), nota: 20 }); }
  L.sort((a, b) => b.nota - a.nota || a.id.localeCompare(b.id));
  const r: Consejo[] = pide.slice(0, 2), vistos = new Set<Tema>();
  for (const x of L) { if (r.some((y) => y.id === x.id)) continue; if (vistos.has(x.tema)) continue; vistos.add(x.tema); r.push(x); if (r.length >= cuantos) break; }
  return r;
}
/** Lo que se puede aprender ya en un sector (lo más barato y básico primero). */
export function disponibles(s: Saber, c: SAB.Ctx, sector: SAB.IdSector, util?: Situacion['util']): SAB.NodoS[] {
  const rico: Saber = { ...s, pd: 999 };
  return SAB.NODOS_S.filter((n) => n.sector === sector && SAB.esReal(n) && n.tipo !== 'ed' && SAB.motivoNo(rico, n.id, { ...c, puedePagar: undefined }) === null)
    .sort((a, b) => +(b.tipo === 'pieza' && !!util?.(b.ref)) - +(a.tipo === 'pieza' && !!util?.(a.ref)) || a.era - b.era || a.coste - b.coste || a.prof - b.prof);
}
