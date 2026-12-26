import { describe, expect, it } from 'vitest';
import * as R from './respiro';
import { DIA_MS, esDeNoche, horaDe } from './clima';
import { DIFICULTADES } from './dificultad';
import { ENTRE_HORDAS } from './combate';
const H = (proxima: number, mas: Partial<R.HordaR> = {}): R.HordaR => ({ proxima, oleada: 9, ...mas });
describe('v0.99.501 (H071): respiro entre ataques especiales', () => {
  it('luna roja y, dos minutos después, la invasión de la estación: entre las dos hordas pasan al menos ocho minutos', () => {
    const h = H(300); expect(R.adelantar(h, 30, false)).toBe(30); R.pasa(h, 30); h.proxima = 1080; h.oleada++; R.salida(h); // sale la de la luna
    R.pasa(h, 90); h.proxima -= 90; const s = R.adelantar(h, 90, false)!; expect(s + 90).toBeGreaterThanOrEqual(480); expect(s).toBeLessThan(600);
  });
  it('sin nada antes, llega cuando se pide; nunca retrasa la que ya venía ni cambia la que ya se ha anunciado', () => {
    expect(R.adelantar(H(900), 90, false)).toBe(90); expect(R.adelantar(H(60), 90, false)).toBe(60); expect(R.adelantar(H(250, { prep: {} }), 30, false)).toBe(250);
  });
  it('la gran horda no se adelanta ni se junta con la luna roja', () => {
    const h = H(500); expect(R.adelantar(h, 30, true)).toBeNull(); expect(h.proxima).toBe(500); R.antesDeLuna(h, 400, true); expect(h.proxima).toBe(400 + R.RESPIRO); const q = H(1000); R.antesDeLuna(q, 400, true); expect(q.proxima).toBe(1000);
  });
  it('el reloj cuenta la luna desde la víspera, sin saltos', () => {
    const h = H(1080); let ant = h.proxima; for (let s = 700; s > 200; s--) { R.antesDeLuna(h, s, false); if (s < 700) expect(ant - h.proxima).toBeLessThan(1.01); ant = h.proxima; h.proxima--; } expect(Math.abs(h.proxima - 230)).toBeLessThan(2);
  });
  it('el próximo anochecer es de noche y un poco antes no', () => { for (const t of [0, 1e6, 5e6 + 77, DIA_MS * 3.9]) { const n = R.proximaNoche(t); expect(n).toBeGreaterThanOrEqual(t); expect(n - t).toBeLessThanOrEqual(DIA_MS); expect(Math.abs(horaDe(n) - R.ANOCHECE)).toBeLessThan(0.01); expect(esDeNoche(n + 9000)).toBe(true); expect(esDeNoche(n - 9000)).toBe(false); } });
  it('los textos', () => { expect([R.enCuanto(30), R.enCuanto(90), R.enCuanto(300)]).toEqual(['30 s', '2 min', '5 min']); });
  it('H082: el rival espera si acaba de haber ataque o la horda está cerca, y al atacar la aparta', () => {
    expect(R.hayHueco(H(40))).toBe(false); expect(R.hayHueco(H(280))).toBe(false); expect(R.hayHueco(H(900, { calma: 200 }))).toBe(false); expect(R.hayHueco(H(250, { prep: {} }))).toBe(false); expect(R.hayHueco(H(500))).toBe(true);
    const h = H(320); R.apartar(h); expect(h.proxima).toBe(R.RESPIRO); expect(h.calma).toBe(R.RESPIRO); const l = H(900); R.apartar(l); expect(l.proxima).toBe(900);
  });
  it('H082: el rival siempre encuentra hueco entre dos hordas, también con la dificultad que más las junta', () => {
    for (const d of Object.values(DIFICULTADES)) { const h = H(1); R.salida(h); h.proxima = ENTRE_HORDAS * d.entreHordas; let hueco = 0; while (h.proxima > 0) { if (R.hayHueco(h)) hueco++; h.proxima--; R.pasa(h, 1); } expect(hueco).toBeGreaterThan(30); }
  });
});
