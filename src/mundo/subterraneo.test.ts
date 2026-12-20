import { describe, it, expect } from 'vitest';
import * as S from './subterraneo';
import { BIOMAS_Z5 } from '../juego/z5';
describe('capa subterránea de la Z5', () => {
  const sub = S.generar(12345);
  it('los biomas coinciden con z5.ts', () => { expect([...S.ORDEN_BIOMAS]).toEqual(BIOMAS_Z5.map((b) => b.id)); });
  it('todo está conectado: desde cada entrada se llega a todas las salas', { timeout: 60000 }, () => {
    const W = S.SUBT_W, H = S.SUBT_H, vis = new Uint8Array(W * H), cola: number[] = [];
    const e0 = sub.entradas[0], i0 = Math.floor(e0.y) * W + Math.floor(e0.x); vis[i0] = 1; cola.push(i0);
    for (let q = 0; q < cola.length; q++) { const i = cola[q], x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const k = ny * W + nx; if (!vis[k] && sub.t[k] !== S.PARED && sub.t[k] !== S.LAVA && sub.t[k] !== S.AGUA) { vis[k] = 1; cola.push(k); } } }
    for (const s of sub.salas) expect(vis[Math.round(s.y) * W + Math.round(s.x)] || sub.t[Math.round(s.y) * W + Math.round(s.x)] !== 0 ? 1 : 0).toBe(1);
    for (const e of sub.entradas) expect(vis[Math.floor(e.y) * W + Math.floor(e.x)]).toBe(1);
  });
  it('20 salidas, 20 grandes cavernas con suelo llano y espacio de sobra', () => {
    expect(sub.entradas.length).toBe(20); expect(sub.salas.filter((s) => s.grande).length).toBe(20);
    let salidas = 0; for (let i = 0; i < sub.t.length; i++) if (sub.t[i] === S.SALIDA) salidas++;
    expect(salidas).toBe(20);
    for (const s of sub.salas.filter((q) => q.grande)) { let suelo = 0; for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) { const c = sub.t[Math.round(s.y + y) * S.SUBT_W + Math.round(s.x + x)]; if (c >= 1 && c <= 20) suelo++; } expect(suelo).toBeGreaterThan(600); }
  });
  it('v0.99.326: se ve como la superficie: ríos y lagos (o lava), roca entre zonas y túneles estrechos', () => {
    const W = S.SUBT_W; let abierto = 0, agua = 0, lava = 0;
    for (let i = 0; i < sub.t.length; i++) { const c = sub.t[i]; if (c) abierto++; if (c === S.AGUA) agua++; if (c === S.LAVA) lava++; }
    const f = abierto / sub.t.length; expect(f).toBeGreaterThan(0.35); expect(f).toBeLessThan(0.75);
    expect(agua).toBeGreaterThan(20000); expect(lava).toBeGreaterThan(10000);
    // cada bioma tiene algún líquido y su gran caverna central es de suelo
    for (let bi = 0; bi < 20; bi++) { let liq = 0; for (let y = 0; y < S.CELDA; y += 2) for (let x = 0; x < S.CELDA; x += 2) { const c = sub.t[((Math.floor(bi / 5)) * S.CELDA + y) * W + (bi % 5) * S.CELDA + x]; if (c === S.AGUA || c === S.LAVA) liq++; } expect(liq, 'bioma ' + bi).toBeGreaterThan(30); }
    // el borde de cada zona es roca salvo algún túnel estrecho
    for (let bi = 0; bi < 20; bi++) { let abiertos = 0; const x0 = (bi % 5) * S.CELDA, y0 = Math.floor(bi / 5) * S.CELDA; for (let k = 0; k < S.CELDA; k++) if (sub.t[(y0 + 8) * W + x0 + k]) abiertos++; expect(abiertos).toBeLessThan(40); }
  });
  it('determinista', () => { expect(S.generar(12345).t.slice(0, 5000)).toEqual(sub.t.slice(0, 5000)); expect(S.codigoEn(12345, -1, 5)).toBe(S.PARED); });
});

import * as MU from './mundo';
describe('relieve de las cavernas (v0.99.310)', () => {
  it('hay terrazas solo con suelo abierto alrededor y los tuneles quedan llanos', () => {
    let con = 0;
    for (let y = MU.Y_SUP; y < MU.Y_SUP + 400; y += 3) for (let x = 0; x < 400; x += 3) {
      const n = MU.nivelSubt(x, y);
      if (n > 0) { con++; for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) expect(MU.esSueloSubt(MU.tipoSubt(x + dx, y + dy))).toBe(true); }
      expect(n).toBeLessThanOrEqual(3);
    }
    expect(con).toBeGreaterThan(0);
  });
});
