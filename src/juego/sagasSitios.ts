/** v0.99.376: dónde ocurre cada capítulo de las sagas. Se decide al empezar el paso, cerca del Rey, y se guarda en la partida.
 *  Claves: puerto · isla · refugio (siempre la misma isla) · mar · cerca · ciudad:<reino del hielo> · fuera:<reino> · pueblo:<anillo> · fuera:<anillo> · capital. */
import * as M from '../mundo/mundo';
import * as IS from './islas';
import * as MRA from './marea';
import * as PL from './puertosLibres';
import * as RH from './reinosHielo';
import * as TOPO from './imperioTopo';
import type { Sitio } from './sagas';

export interface CtxSitio { rey: { x: number; y: number }; usados: string[]; pisable: (x: number, y: number) => boolean; navega: (x: number, y: number) => boolean; topo: () => TOPO.PlazaTopo[]; azar: () => number; /** v0.99.499: lejos de ruinas y guaridas: si no, sus guardianes se juntan con los del capítulo */ libre?: (x: number, y: number) => boolean; /** ¿ya la has conquistado? */ tomada?: (clave: string) => boolean }
type P = { x: number; y: number };
const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const cercano = <T extends P>(l: T[], r: P): T | null => l.reduce<T | null>((m, q) => (!m || dist(q, r) < dist(m, r) ? q : m), null);
/** Un punto llano (con sitio alrededor) a entre d0 y d1 de `c`; si no hay, se busca cada vez más lejos. */
function llano(c: P, d0: number, d1: number, pisable: CtxSitio['pisable'], azar: () => number, vale: (p: P) => boolean = () => true): P | null {
  for (let k = 0; k < 900; k++) {
    const a = azar() * Math.PI * 2, d = d0 + azar() * (d1 - d0) * (1 + k / 300), x = Math.floor(c.x + Math.cos(a) * d) + 0.5, y = Math.floor(c.y + Math.sin(a) * d) + 0.5;
    const hueco = k < 500 ? 2 : 1; let ok = pisable(x, y);
    for (let i = 0; i < 8 && ok; i++) ok = pisable(x + Math.cos((i * Math.PI) / 4) * hueco, y + Math.sin((i * Math.PI) / 4) * hueco);
    if (ok && vale({ x, y })) return { x, y };
  }
  return null;
}
const REFUGIO = 'refugio:', claveIsla = (l: M.Isla) => `${l.i},${l.j}`;
/** Radio de la muralla de la plaza que se infiltra y datos para dibujarla (null si no es una plaza). */
export interface PlazaSaga { clave: string; x: number; y: number; rango: 'capital' | 'ciudad' | 'aldea'; f: string; radio: number; nombre: string }
export function plazaDe(clave: string | undefined, topo: () => TOPO.PlazaTopo[]): PlazaSaga | null {
  if (clave?.startsWith('hielo:')) { const q = RH.ciudadHieloDe(clave); return q ? { clave, x: q.x, y: q.y, rango: RH.rangoCiudad(q.rango), f: 'hielo:' + q.reino, radio: RH.RADIO_HIELO[q.rango], nombre: q.nombre } : null; }
  if (clave?.startsWith('topo:')) { const p = topo().find((q) => q.clave === clave); return p ? { clave, x: p.x, y: p.y, rango: p.capital ? 'capital' : 'ciudad', f: TOPO.FACCION, radio: TOPO.radio(p), nombre: p.nombre } : null; }
  return null;
}
function ciudadHielo(id: RH.IdHielo, r: P): RH.CiudadHielo | null {
  for (const d of [3000, 9000, 30000]) { const c = cercano(RH.ciudadesHieloEn(r.x - d, r.y - d, r.x + d, r.y + d).filter((q) => q.reino === id && (q.rango !== 'puesto')), r); if (c) return c; }
  return RH.capitalDe(id);
}
export function resolver(clave: string, c: CtxSitio): Sitio | null {
  const [t, arg] = clave.split(':'), r = c.rey;
  const libre = (l: M.Isla) => ['virgen', 'salvaje', 'santuario'].includes(l.tipo) && !l.pueblo && !PL.esPuertoLibre(l) && !MRA.esIslaDeMarea(l) && !c.usados.some((u) => u.endsWith(claveIsla(l)));
  const enIsla = (l: M.Isla, pre: string): Sitio | null => { const gs = IS.gruposDe(l), p = llano(l, 0, Math.min(l.rx, l.ry) * 0.6, c.pisable, c.azar, (q) => gs.every((g) => dist(g, q) > 22) && q.x < 0 && Math.hypot((q.x - l.x) / l.rx, (q.y - l.y) / l.ry) < 0.8); return p && { ...p, nombre: l.nombre, clave: pre + claveIsla(l), r: 5 }; };
  const despejado = (f: (vale: (q: P) => boolean) => P | null) => (c.libre ? f((q) => c.libre!(q.x, q.y)) : null) ?? f(() => true);
  const refugio = () => { const u = c.usados.find((k) => k.startsWith(REFUGIO)); return u ? M.islas().find((l) => claveIsla(l) === u.slice(REFUGIO.length)) ?? null : null; };
  switch (t) {
    case 'puerto': { const l = cercano(M.islas().filter(PL.esPuertoLibre), r); return l && { x: l.x, y: l.y, nombre: PL.nombrePuerto(l), clave: claveIsla(l), r: Math.max(l.rx, l.ry) + PL.RADIO_PUERTO }; }
    case 'isla': case 'refugio': {
      const ya = t === 'refugio' ? refugio() : null; if (ya) return enIsla(ya, REFUGIO);
      const l = M.islas().filter(libre).sort((a, b) => dist(a, r) - dist(b, r));
      for (const q of l.slice(0, 12)) { const s = enIsla(q, t === 'refugio' ? REFUGIO : ''); if (s) return s; }
      return null;
    }
    case 'mar': {
      const ref: P = refugio() ?? { x: Math.min(r.x, -900), y: Math.max(400, Math.min(M.ALTO - 400, r.y)) };
      for (let k = 0; k < 900; k++) {
        const a = c.azar() * Math.PI * 2, d = 110 + c.azar() * (160 + k), x = ref.x + Math.cos(a) * d, y = ref.y + Math.sin(a) * d;
        if (x > -60 || x < M.X_MIN + 60 || y < 60 || y > M.ALTO - 60 || !c.navega(x, y)) continue;
        let ok = true; for (let i = 0; i < 24 && ok; i++) ok = c.navega(x + Math.cos(i * 0.785) * (i < 8 ? 6 : i < 16 ? 12 : 18), y + Math.sin(i * 0.785) * (i < 8 ? 6 : i < 16 ? 12 : 18));
        if (ok) return { x, y, nombre: 'alta mar', r: 45 };
      }
      return null;
    }
    case 'cerca': { const p = llano(r, 45, 110, c.pisable, c.azar, (q) => (r.y < 0) === (q.y < 0) && RH.ciudadesHieloEn(q.x - 60, q.y - 60, q.x + 60, q.y + 60).length === 0); return p && { ...p, nombre: 'un campamento en la nieve', r: 5 }; }
    // v0.99.499 (H042): primero, las que aún son del enemigo; si ya son todas tuyas, la más cercana y se cumple preguntando
    case 'capital': case 'pueblo': { const l = t === 'capital' ? c.topo().slice(0, 1) : c.topo().filter((q) => q.anillo === Number(arg)), p = cercano(l.filter((q) => !c.tomada?.(q.clave)), r) ?? cercano(l, r); return p && { x: p.x, y: p.y, nombre: p.nombre, clave: p.clave, r: TOPO.radio(p), ...(c.tomada?.(p.clave) ? { mia: true } : {}) }; }
    case 'ciudad': { const q = ciudadHielo(arg as RH.IdHielo, r); return q && { x: q.x, y: q.y, nombre: q.nombre, clave: q.clave, r: RH.RADIO_HIELO[q.rango], ...(c.tomada?.(q.clave) ? { mia: true } : {}) }; }
    case 'fuera': {
      if (/^\d$/.test(arg)) { // cuevas: en los túneles, lejos de las murallas
        const p = cercano(c.topo().filter((q) => q.anillo === Number(arg)), r); if (!p) return null;
        const s = despejado((vale) => llano(p, TOPO.radio(p) + 16, TOPO.radio(p) + 60, c.pisable, c.azar, (q) => q.y >= M.Y_SUP && c.topo().every((o) => dist(o, q) > TOPO.radio(o) + 14) && vale(q))); return s && { ...s, nombre: `los túneles cerca de ${cercano(c.topo(), s)!.nombre}`, r: 5 }; /* H046: el nombre, de la plaza que de verdad queda más cerca */
      }
      const q = ciudadHielo(arg as RH.IdHielo, r); if (!q) return null;
      const s = despejado((vale) => llano(q, RH.RADIO_HIELO[q.rango] + 24, RH.RADIO_HIELO[q.rango] + 70, c.pisable, c.azar, vale)); return s && { ...s, nombre: `la nieve, cerca de ${q.nombre}`, r: 5 };
    }
  }
  return null;
}
