import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as C from './combate';
import * as MD from './mando';
import * as MS from './mandoSoldado';

const O = 5000, DT = 1 / 30;
beforeEach(() => { let s = 77; vi.spyOn(Math, 'random').mockImplementation(() => (s = (s * 16807) % 2147483647) / 2147483647); });
afterEach(() => { vi.restoreAllMocks(); });
function campo(n: number, extra: Partial<C.Entorno> = {}) {
  const c = C.nuevoCombate(); c.horda.proxima = 1e9; const rey = { x: O, y: O };
  for (let i = 0; i < n; i++) C.crearUnidad(c, (['lancero', 'espadachin', 'arquero'] as const)[i % 3], 'rey', O - 3 + Math.random() * 6, O - 3 + Math.random() * 6);
  const env: C.Entorno = { rey, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, ...extra };
  return { c, rey, anda: (seg: number, vx = 0, vy = 0, ver?: () => void) => { for (let t = 0; t < seg; t += DT) { rey.x += vx * DT; rey.y += vy * DT; C.actualizarCombate(c, env, DT); ver?.(); } } };
}
const sitios = (c: C.Combate) => c.unidades.map((u) => [u.x, u.y]);
const lejos = (u: { x: number; y: number }, r: { x: number; y: number }) => Math.hypot(u.x - r.x, u.y - r.y);
const media = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;

describe('el soldado con cabeza propia', () => {
  it('con el Rey parado descansan cerca, cada uno en su sitio, sin moverse, sin pisarse y sin taparlo', () => {
    for (const n of [3, 12, 40]) {
      const q = campo(n); q.anda(8); const a = sitios(q.c); q.anda(2); const b = sitios(q.c);
      expect(a.filter((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1]) < 0.05).length).toBeGreaterThan(n * 0.8);
      for (const u of q.c.unidades) { expect(lejos(u, q.rey)).toBeLessThan(MS.radioCorro(n) + 2.2); expect(lejos(u, q.rey)).toBeGreaterThan(1.2); expect(Math.abs(u.x - q.rey.x) < 0.5 && u.y > q.rey.y && u.y < q.rey.y + 1.6).toBe(false); }
      for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) expect(Math.hypot(b[i][0] - b[j][0], b[i][1] - b[j][1])).toBeGreaterThan(0.45);
      expect(q.c.unidades.every((u) => C.estadoSoldado(u) === 'descansa')).toBe(true);
    }
  });
  it('los pasitos del Rey no los mueven, y no copian su movimiento', () => {
    const q = campo(12); q.anda(8); const a = sitios(q.c); let mov = 0, n = 0;
    for (let i = 0; i < 6; i++) { const z = i % 2 ? -1 : 1; let ant = sitios(q.c); q.anda(0.2, 2.5 * z, 0, () => { const h = sitios(q.c); h.forEach((p, j) => { n++; if (Math.hypot(p[0] - ant[j][0], p[1] - ant[j][1]) / DT > 0.3) mov++; }); ant = h; }); q.anda(0.6); }
    expect(mov / n).toBeLessThan(0.2);
    expect(media(sitios(q.c).map((p, i) => Math.hypot(p[0] - a[i][0], p[1] - a[i][1])))).toBeLessThan(0.7);
  });
  it('cuando se va, arrancan cada uno a su tiempo, lo siguen de cerca (también corriendo) y al parar se quedan junto a él', () => {
    for (const [n, v] of [[3, 2.9], [12, 2.9], [12, 4.35], [40, 2.9]] as const) {
      const q = campo(n); q.anda(6); const x0 = sitios(q.c), sale = new Map<number, number>(); let t = 0;
      q.anda(6, v, 0, () => { t += DT; q.c.unidades.forEach((u, i) => { if (!sale.has(u.id) && Math.hypot(u.x - x0[i][0], u.y - x0[i][1]) > 0.3) sale.set(u.id, t); }); });
      const s = [...sale.values()]; expect(s.length).toBe(n); if (n > 3) expect(Math.max(...s) - Math.min(...s)).toBeGreaterThan(0.4); // no salen todos a la vez
      expect(media(q.c.unidades.map((u) => lejos(u, q.rey)))).toBeLessThan(MS.radioCorro(n) + 2.6);
      q.anda(5); for (const u of q.c.unidades) expect(lejos(u, q.rey)).toBeLessThan(MS.radioCorro(n) + 2.2);
    }
  });
  it('se apartan si el Rey camina hacia ellos', () => {
    const q = campo(12); q.anda(8); let roza = 0, n = 0;
    q.anda(2, -2.9, 0, () => { for (const u of q.c.unidades) { n++; if (lejos(u, q.rey) < 0.45) roza++; } });
    expect(roza / n).toBeLessThan(0.02);
  });
  it('miran hacia donde andan, no hacia donde mira el Rey', () => {
    const q = campo(6); q.anda(6); q.anda(5, -3, 0); expect(q.c.unidades.every((u) => u.flip)).toBe(true); // hacia la izquierda
    q.anda(5); expect(new Set(q.c.unidades.map((u) => u.flip)).size).toBe(2); // parados, cada uno a su lado
  });
  it('cruzan el puente y la puerta por donde pasó el Rey, sin atascarse ni quedarse encima', () => {
    const agua = (x: number) => x >= O + 8 && x < O + 11, puente = (x: number, y: number) => agua(x) && y >= O - 1 && y < O + 1, muro = (x: number, y: number) => x >= O + 20 && x < O + 21 && !(y >= O - 0.5 && y < O + 0.7);
    for (const n of [3, 12, 40]) {
      const q = campo(n, { transitable: (x, y) => (!agua(x) || puente(x, y)) && !muro(x, y), puente }), r0 = C.rutasBuscadas.n;
      q.anda(3); q.anda(10, 2.9, 0); q.anda(10);
      for (const u of q.c.unidades) { expect(u.x).toBeGreaterThan(O + 21); expect(lejos(u, q.rey)).toBeLessThan(MS.radioCorro(n) + 2.5); }
      expect(C.rutasBuscadas.n - r0).toBeLessThan(n); // casi nadie necesita el buscador de caminos
    }
  });
  it('si el Rey salta a donde no se ve paso, buscan camino y acaban llegando', () => {
    const roca = (x: number, y: number) => x >= O + 5 && x < O + 7 && y < O + 14;
    const q = campo(6, { transitable: (x, y) => !roca(x, y) }); q.anda(4); q.rey.x = O + 10; q.anda(30);
    for (const u of q.c.unidades) expect(lejos(u, q.rey)).toBeLessThan(5);
  });
  it('una formación pedida expresamente se respeta; sin pedirla, la escolta va suelta', () => {
    const q = campo(5); for (const [i, u] of q.c.unidades.entries()) { u.esc = true; u.orden = { x: O - 4, y: O - 2 + i }; }
    q.anda(8); for (const u of q.c.unidades) { expect(C.estadoSoldado(u)).toBe('forma'); expect(lejos(u, u.orden!)).toBeLessThan(0.3); }
    const c = MD.crear(MD.nuevo(), 'capitan', [1, 2]); expect(MD.enFormacion(c)).toBe(false); c.expresa = true; expect(MD.enFormacion(c)).toBe(true);
    delete c.expresa; c.formacion = 'cuna'; expect(MD.enFormacion(c)).toBe(true); // partidas de antes
  });
});
