// v0.99.533 (H112): el final no se puede quedar cerrado. Todo lo que piden los castillos 2-15, las maravillas y el asedio final
// se consigue desde la zona de casa, o el panel dice adónde ir a por ello.
import { describe, it, expect } from 'vitest';
import * as OF from './ofrendas';
import * as MI from './minerales';
import * as CU from './cuevas';
import * as E from './economia';
import * as IG from './confin';
import * as F from './finale';
import * as SAB from './arbolSaber';
import * as M from '../mundo/mundo';
import type { IdReino } from './reinos';

const eq = (minerales: Record<string, number>, picos: Record<number, number>) => ({ ...MI.normalizarEquipo(undefined), minerales: { ...minerales }, picos }) as MI.Equipo;
/** entra en cuevas del Continente (zona de casa) hasta reunir el pico y la ofrenda, picando solo lo que deja el pico que lleva */
function reunir(n: number, e: MI.Equipo, prof: number): number {
  let v = 0;
  for (; v < 40; v++) {
    for (let p = OF.picoQueToca(n, e); p && !MI.motivoNoCraftear(e, 99, p); p = OF.picoQueToca(n, e)) MI.craftear(e, p);
    if (OF.completa(OF.falta(n, e)) && !OF.picoQueToca(n, e)) return v;
    const pide = OF.paraCueva(n, e), alto = Math.max(...pide.map((id) => MI.MINERALES[id].tier));
    // sin pico bastante se entra a la cueva del pico; la profunda, después
    const p = OF.faltaPico(n, e).minerales.map(([id]) => MI.MINERALES[id].tier), q = Math.min(prof, OF.profDe(p.length ? Math.max(...p) : alto));
    const m = CU.generar({ clave: `z${n}:${v}`, x: 8000, y: 8000, prof: q, semilla: n * 997 + v * 31 }, pide);
    for (const id of Object.values(m.mena)) if (MI.puedeMinar(e, id)) { MI.dar(e, id); }
  }
  return v;
}

describe('H112: el pico de cada castillo se puede hacer con lo que hay cerca de casa', () => {
  it('la cueva cuenta la receta del pico y el castillo, no solo el castillo', () => {
    // la partida que se quedó cerrada: castillo 13, pico de éter y 2 fragmentos (la ofrenda del 14 ya tenía el suyo)
    const nivel = OF.nivelQuePideMineral('cristal_primigenio', 1) ?? 14;
    const e = eq({ ...Object.fromEntries(OF.OFRENDAS[nivel].minerales.filter(([id]) => MI.MINERALES[id].tier < 9)), fragmento_estelar: 2, draconita: 9 }, { 8: 500 });
    expect(OF.picoQueFalta(nivel, e)?.id).toBe('pico_draconita');
    const f = OF.faltaPico(nivel, e).minerales, pide = OF.OFRENDAS[nivel].minerales.find(([id]) => id === 'fragmento_estelar')?.[1] ?? 0;
    expect(f).toEqual([['fragmento_estelar', 2, 3 + pide]]); expect(OF.paraCueva(nivel, e)).toContain('fragmento_estelar');
    for (let k = 0; k < 20; k++) expect(Object.values(CU.generar({ clave: 'k' + k, x: 500, y: 2000, prof: 4, semilla: k * 71 + 3 }, OF.paraCueva(nivel, e)).mena).filter((x) => x === 'fragmento_estelar').length).toBeGreaterThanOrEqual(3);
  });
  it('de pico de madera al castillo 15 sin salir de casa, también si ya se había picado de menos', () => {
    for (const quita of [0, 1, 2]) {
      const e = eq({}, { 0: 9999 });
      for (let n = 2; n <= 15; n++) {
        if (quita) for (const r of MI.PICOS.flatMap((p) => p.receta)) e.minerales[r.mineral!] = Math.min(e.minerales[r.mineral!] ?? 0, quita); // va justo de todo lo de los picos
        const v = reunir(n, e, 5); expect(v, `castillo ${n}`).toBeLessThan(12); OF.entregar(n, e);
      }
      expect(MI.mejorPico(e).nivel).toBe(9);
    }
  }, 60000);
  it('hay cueva de cada profundidad en el continente de casa y el juego la encuentra', () => {
    for (let p = 1; p <= 5; p++) { const q = CU.masCercana(8192, 8192, p, M.tipoEn, M.BASE / 2); expect(q, 'profundidad ' + p).toBeTruthy(); expect(q!.prof).toBeGreaterThanOrEqual(p); expect(Math.hypot(q!.x - 8192, q!.y - 8192)).toBeLessThan(9000); }
  });
  it('lo que no sale en el Continente es solo de nivel 8 o 9, y eso lo pone la garantía', () => {
    const sale = new Set([1, 2, 3, 4, 5].flatMap((p) => CU.mineralesDeCueva(p, 1)));
    for (const o of Object.values(OF.OFRENDAS)) for (const [id] of o.minerales) if (!sale.has(id)) expect(OF.profDe(MI.MINERALES[id].tier), id).toBeLessThanOrEqual(5);
  });
});

describe('H112: lo demás del camino al final', () => {
  const REC_INICIAL = ['oro'];
  const hace = (r: string) => REC_INICIAL.includes(r) || Object.values(E.DEF).some((d) => d.produce?.r === r) || r === 'laton' || r === 'acero';
  /** se puede levantar sin salir de casa: ni hallazgos de otras tierras, ni eras más altas, ni requisitos en círculo */
  function sePuede(t: E.TipoEd, era: number, castillo: number, via: string[] = []): string | null {
    if (via.includes(t)) return `${via.join(' > ')} > ${t}: en círculo`;
    const d = E.DEF[t], r = E.REQUISITO[t], h = SAB.HITOS[SAB.HITO_DE['ed:' + t]];
    if ((d.era ?? 1) > era || (h && h.era > era)) return `${t} es de una era más alta que ${era}`;
    if (r?.hallazgo) return `${t} pide un hallazgo (${r.hallazgo})`;
    if ((r?.castillo ?? 0) > castillo) return `${t} pide castillo ${r!.castillo}`;
    for (const k of Object.keys(d.coste)) if (!hace(k)) return `${t} cuesta ${k}, que no lo hace nadie`;
    for (const x of r?.ed ?? []) { const q = sePuede(x, era, castillo, [...via, t]); if (q) return q; }
    return null;
  }
  it('los edificios que pide cada castillo se pueden levantar antes de subirlo', () => {
    E.CASTILLO.forEach((c, i) => { for (const t of c.req?.ed ?? []) expect(sePuede(t, c.era, i), `castillo ${i + 1}: ${t}`).toBeNull(); for (const k of Object.keys(c.coste)) expect(hace(k), `castillo ${i + 1}: ${k}`).toBe(true); });
  });
  it('las cuatro maravillas se pueden levantar en casa en la última era', () => { for (const t of F.MARAVILLAS) expect(sePuede(t, F.ERA_FINAL, F.NIVEL_FINAL), t).toBeNull(); });
  it('los materiales del Confín son los únicos de fuera, y de cada uno se dice de dónde sale', () => {
    for (let n = 1; n <= 15; n++) for (const m of Object.keys(IG.pideCastillo(n)) as IG.IdMat[]) expect(IG.MATERIALES[m].de.length, m).toBeGreaterThan(10);
    const mats = new Set(['puesto', 'ciudad', 'capital'].flatMap((r) => (['laton', 'eter', 'brea', 'ceniza', 'corona'] as IdReino[]).flatMap((k) => Object.keys(IG.botinCiudad(k, r as 'puesto', 1)))));
    for (const m of ['laton', 'eter', 'brea', 'cristal', 'ascua', 'sello']) expect(mats.has(m), m).toBe(true);
  });
});
