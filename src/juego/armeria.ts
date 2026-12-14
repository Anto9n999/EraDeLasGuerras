/** v0.92: ARMERÍA DE TROFEOS. 36 piezas de equipo para el Rey (12 armas, 12 armaduras, 12 amuletos), cada una hecha
 *  con trofeos de especies concretas: entre todas piden TODOS los animales del juego.
 *  - Armas y armaduras: trofeos de animales que se cazan (se gastan). Lo común primero; lo raro, en las mejores.
 *  - Amuletos: animales que no se cazan (basta con haberlos avistado) y animales de granja (tenerlos en tus granjas).
 *  Además piden dos minerales de su dureza y recursos. Lo forjado se guarda: se puede cambiar de pieza gratis. */
import { FAUNA, IDS_FAUNA, ANIMALES_GRANJA, type IdFauna, type Categoria } from './fauna';
import * as MI from './minerales';
import { rarezaDe } from './descubrimiento';
import type { DefEquipo } from './heroes';

export const PIEZAS_POR_HUECO = 12;
const cazables = IDS_FAUNA.filter((id) => !ANIMALES_GRANJA.includes(id) && FAUNA[id].caza).sort((a, b) => FAUNA[b].peso - FAUNA[a].peso);
const avistables = IDS_FAUNA.filter((id) => !ANIMALES_GRANJA.includes(id) && !FAUNA[id].caza).sort((a, b) => FAUNA[b].peso - FAUNA[a].peso);
const granja = ANIMALES_GRANJA.filter((id) => IDS_FAUNA.includes(id));

/** Trofeos que pide de cada especie, según lo común que es. */
export const trofeosDe = (id: IdFauna) => { const r = rarezaDe(FAUNA[id].peso); return r === 'Común' ? 3 : r === 'Poco común' ? 2 : 1; };
const MATERIAL: Record<Categoria, string> = { granja: 'lana', mamifero: 'colmillo', ave: 'pluma', reptil: 'escama', marino: 'escama', insecto: 'ala' };
export const materialDe = (id: IdFauna) => MATERIAL[FAUNA[id].cat];

const BASE: Record<DefEquipo['hueco'], string[]> = {
  arma: ['Lanza', 'Hacha', 'Arco', 'Maza', 'Espada', 'Alabarda', 'Ballesta', 'Mandoble', 'Tridente', 'Arpón de vapor', 'Espadón de latón', 'Hoja rúnica'],
  armadura: ['Jubón', 'Peto', 'Cota', 'Coraza', 'Gambesón', 'Loriga', 'Arnés', 'Brigantina', 'Coraza de vapor', 'Armadura de latón', 'Arnés rúnico', 'Armadura de éter'],
  amuleto: ['Colgante', 'Talismán', 'Fetiche', 'Amuleto', 'Medallón', 'Broche', 'Anillo', 'Sello', 'Relicario', 'Torque', 'Diadema', 'Ojo del mundo'],
};
/** Nivel del Rey que pide la pieza i (de 1 a 20). */
export const nivelPieza = (i: number) => 1 + Math.round((i * 19) / (PIEZAS_POR_HUECO - 1));

/** Reparte una lista ordenada en n trozos seguidos casi iguales. */
const trozos = <T>(l: T[], n: number) => Array.from({ length: n }, (_, k) => l.slice(Math.round((l.length * k) / n), Math.round((l.length * (k + 1)) / n)));

export interface PiezaArmeria extends DefEquipo { id: string; especies: Partial<Record<IdFauna, number>>; avistar: IdFauna[]; granja: IdFauna[]; minerales: [string, number][] }

function crear(): PiezaArmeria[] {
  const out: PiezaArmeria[] = [];
  // armas y armaduras se reparten las especies cazables alternando (arma 0, armadura 0, arma 1…)
  const grupos = trozos(cazables, PIEZAS_POR_HUECO * 2), amu = trozos([...granja, ...avistables], PIEZAS_POR_HUECO);
  for (let i = 0; i < PIEZAS_POR_HUECO; i++) {
    const nivel = nivelPieza(i), tier = Math.min(9, Math.floor((i * 9) / (PIEZAS_POR_HUECO - 1)));
    const mins = MI.minerales(tier), minerales: [string, number][] = [[mins[i % mins.length], 2], [mins[(i + 5) % mins.length], 2]];
    const coste = { oro: 60 + i * 90, ...(i >= 2 ? { hierro: 30 + i * 25 } : {}), ...(i >= 6 ? { laton: 20 + (i - 6) * 25 } : {}), ...(i >= 9 ? { eter: 15 + (i - 9) * 20 } : {}) };
    for (const hueco of ['arma', 'armadura'] as const) {
      const g = grupos[2 * i + (hueco === 'arma' ? 0 : 1)], estrella = g[g.length - 1]; // la más rara da nombre a la pieza
      const especies = Object.fromEntries(g.map((id) => [id, trofeosDe(id)])) as Partial<Record<IdFauna, number>>;
      const nombre = `${BASE[hueco][i]} de ${materialDe(estrella)} de ${FAUNA[estrella].nombre.toLowerCase()}`;
      out.push(hueco === 'arma'
        ? { id: `tr_arma_${i}`, hueco, nombre, desc: `+${3 + Math.round(i * 3.2)} de ataque`, nivel, coste, ataque: 3 + Math.round(i * 3.2), especies, avistar: [], granja: [], minerales }
        : { id: `tr_armadura_${i}`, hueco, nombre, desc: `+${30 + i * 32} de vida`, nivel, coste, vida: 30 + i * 32, especies, avistar: [], granja: [], minerales });
    }
    const g = amu[i], estrella = g[g.length - 1], vida = 20 + i * 16, vel = i % 2 === 0 ? Math.min(0.16, 0.04 + i * 0.01) : 0, oro = i % 2 === 1 ? Math.min(0.15, 0.04 + i * 0.01) : 0;
    out.push({
      id: `tr_amuleto_${i}`, hueco: 'amuleto', nombre: `${BASE.amuleto[i]} de ${materialDe(estrella)} de ${FAUNA[estrella].nombre.toLowerCase()}`,
      desc: `+${vida} de vida${vel ? ` y camina un ${Math.round(vel * 100)} % más rápido` : ''}${oro ? ` y tus vecinos pagan +${Math.round(oro * 100)} % de impuestos` : ''}`,
      nivel, coste, vida, ...(vel ? { vel } : {}), ...(oro ? { oro } : {}),
      especies: {}, avistar: g.filter((id) => !ANIMALES_GRANJA.includes(id)), granja: g.filter((id) => ANIMALES_GRANJA.includes(id)), minerales,
    });
  }
  return out;
}
export const PIEZAS = crear();
export const PIEZA: Record<string, PiezaArmeria> = Object.fromEntries(PIEZAS.map((p) => [p.id, p]));

export interface Contexto { trofeos: Record<string, number>; avistados: (id: IdFauna) => boolean; granjas: ReadonlySet<string>; minerales: (id: string) => number }
/** Lo que falta para forjar la pieza (lista de textos; vacía = se puede, sin contar recursos ni nivel). */
export function falta(p: PiezaArmeria, c: Contexto) {
  const especies = (Object.entries(p.especies) as [IdFauna, number][]).filter(([id, n]) => (c.trofeos[id] ?? 0) < n);
  return {
    especies,
    avistar: p.avistar.filter((id) => !c.avistados(id)),
    granja: p.granja.filter((id) => !c.granjas.has(id)),
    minerales: p.minerales.filter(([id, n]) => c.minerales(id) < n),
  };
}
export const completa = (f: ReturnType<typeof falta>) => !f.especies.length && !f.avistar.length && !f.granja.length && !f.minerales.length;
/** Especies que alguna pieza pide (todas deberían estar). */
export const especiesPedidas = () => new Set(PIEZAS.flatMap((p) => [...(Object.keys(p.especies) as IdFauna[]), ...p.avistar, ...p.granja]));
/** Piezas que piden esta especie (para avisar al cazar). */
export const piezasQuePiden = (id: IdFauna) => PIEZAS.filter((p) => id in p.especies || p.avistar.includes(id) || p.granja.includes(id));
