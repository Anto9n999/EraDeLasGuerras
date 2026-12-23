/** v0.99.440: la forma nueva del mundo solo la usan las partidas nuevas; las de siempre no cambian ni una casilla. */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as MJ from '../juego/modos';
type Mundo = typeof import('./mundo');
async function mundo(cfg: MJ.ConfigModo | null): Promise<Mundo> {
  vi.resetModules();
  vi.stubGlobal('localStorage', { getItem: (k: string) => (k === MJ.CLAVE_MODO && cfg ? JSON.stringify(cfg) : null), setItem() {}, removeItem() {} });
  return import('./mundo');
}
const solo = (semilla: number, mapa: MJ.TipoMapa = 'procedural'): MJ.ConfigModo => ({ modo: 'solo', mapa, semilla, partida: 'x1' });
describe('forma nueva del mundo', () => {
  it('el mundo compartido y las partidas guardadas siguen igual', async () => {
    for (const cfg of [null, solo(0, 'actual')]) {
      const M = await mundo(cfg); expect(M.SEMILLA).toBe(M.SEMILLA_ORIGINAL); expect(M.FORMA2).toBe(false);
      let h = 0; for (let i = 0; i < 20000; i++) h = (Math.imul(h, 31) + Math.round(M.continente((i * 7919) % 65536, (i * 104729) % 32768) * 1e6)) | 0;
      expect(h).toBe(492076041);
    }
    for (const s of [1, 77, 1_999_999_999, 2_000_000_000]) expect(MJ.esForma2(s)).toBe(false);
  });
  it('las partidas nuevas estrenan la forma, y la semilla cabe en 32 bits', () => {
    for (const a of [0, 0.5, 0.999999999]) { const s = MJ.nuevaSemilla(() => a); expect(MJ.esForma2(s)).toBe(true); expect(s).toBeLessThan(2 ** 31); }
    const c = MJ.normalizarModo(solo(MJ.SEMILLA_MAPA_NUEVO, 'actual')); expect(MJ.semillaDe(c, 1, 2)).toBe(MJ.SEMILLA_MAPA_NUEVO);
    expect(MJ.semillaDe(MJ.normalizarModo(solo(0, 'actual')), 1, 2)).toBe(2);
    const p: MJ.PartidaSolo = { id: 'x1', nombre: 'A', mapa: 'actual', semilla: MJ.SEMILLA_MAPA_NUEVO, creada: 1 }; expect(MJ.configDePartida(p).semilla).toBe(MJ.SEMILLA_MAPA_NUEVO);
  });
  describe.each([MJ.SEMILLA_MAPA_NUEVO, MJ.SEMILLA_FORMA2 + 1234566, MJ.SEMILLA_FORMA2 + 69999999])('semilla %i', (s) => {
    let M: Mundo; beforeAll(async () => { M = await mundo(solo(s)); });
    it('hay tierra de sobra en las dos zonas y mar entre ellas', () => {
      const seca = (a: number, b: number) => { let n = 0, t = 0; for (let y = 0; y < M.ALTO; y += 256) for (let x = a; x < b; x += 256) { t++; if (M.continente(x, y) >= 0.5) n++; } return n / t; };
      expect(seca(0, M.ANCHO_VIEJO)).toBeGreaterThan(0.33); expect(seca(M.ANCHO_VIEJO, M.ANCHO)).toBeGreaterThan(0.27);
      for (let y = 100; y < M.ALTO; y += 131) for (const d of [0, 400, 800, M.MARGEN_ZONA - 1]) { expect(M.continente(M.ANCHO_VIEJO - 1 - d, y)).toBeLessThan(0.5); expect(M.continente(M.ANCHO_VIEJO + d, y)).toBeLessThan(0.5); }
    });
    it('los continentes de la Z1 no se tocan', () => {
      const P = 192, W = Math.ceil(M.ANCHO_VIEJO / P), H = Math.ceil(M.ALTO / P), g = new Int32Array(W * H), tam: number[] = [];
      for (let k = 0; k < W * H; k++) if (M.continente((k % W) * P, Math.floor(k / W) * P) < 0.5) g[k] = -1;
      for (let k = 0; k < W * H; k++) { if (g[k]) continue; const c = [k]; g[k] = tam.length + 1; let n = 0; while (c.length) { const q = c.pop()!, i = q % W; n++; for (const v of [i > 0 ? q - 1 : -1, i < W - 1 ? q + 1 : -1, q - W, q + W]) if (v >= 0 && v < W * H && g[v] === 0) { g[v] = tam.length + 1; c.push(v); } } tam.push(n); }
      tam.sort((a, b) => b - a); const total = tam.reduce((a, b) => a + b, 0);
      expect(tam[0] / total).toBeLessThan(0.5); expect(tam.filter((n) => n * P * P > 12e6).length).toBeGreaterThanOrEqual(4);
    });
    it('se empieza en una pradera con sitio', () => { const [x, y] = M.inicio(); expect(M.tipoEn(x, y)).toBe(M.T.PRADERA); expect(Math.hypot(x - 8192, y - 8192)).toBeLessThan(2500); });
  });
});
