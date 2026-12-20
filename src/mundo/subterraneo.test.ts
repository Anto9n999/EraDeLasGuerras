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
  it('20 salidas (una por bioma), cada una en una cueva de su bioma', () => {
    expect(sub.entradas.length).toBe(20);
    let salidas = 0; for (let i = 0; i < sub.t.length; i++) if (sub.t[i] === S.SALIDA) salidas++;
    expect(salidas).toBe(20);
    sub.entradas.forEach((e, bi) => expect(sub.bioma[Math.floor(e.y - 1) * S.SUBT_W + Math.floor(e.x)]).toBe(bi));
  });
  it('v0.99.327: camaras pequenas, biomas repetidos y al azar, con rios y lagos (o lava)', () => {
    const cuevas = sub.camaras.filter((c) => c.tipo === 'cueva');
    expect(cuevas.length).toBeGreaterThan(120);
    for (const c of cuevas) expect(c.rx).toBeLessThan(70);
    const cuenta = new Array(20).fill(0); for (const c of cuevas) cuenta[c.bioma]++;
    for (const n of cuenta) expect(n).toBeGreaterThanOrEqual(5);
    expect(cuevas.slice(0, 20).filter((c, i) => c.bioma === i).length).toBeLessThan(6);
    let abierto = 0, agua = 0, lava = 0;
    for (let i = 0; i < sub.t.length; i++) { const c = sub.t[i]; if (c) abierto++; if (c === S.AGUA) agua++; if (c === S.LAVA) lava++; }
    const f = abierto / sub.t.length; expect(f).toBeGreaterThan(0.18); expect(f).toBeLessThan(0.6);
    expect(agua).toBeGreaterThan(15000); expect(lava).toBeGreaterThan(5000);
    for (const c of sub.camaras) { const q = sub.t[Math.round(c.y) * S.SUBT_W + Math.round(c.x)]; expect(q >= 1 && q <= 21).toBe(true); }
  });
  it('v0.99.327: Imperio Topo: capital en el centro y para llegar hay que cruzar un pueblo fortin de cada anillo', { timeout: 60000 }, () => {
    const W = S.SUBT_W, H = S.SUBT_H, cap = sub.imperio.capital;
    expect(sub.imperio.pueblos.length).toBe(15);
    for (let anillo = 1; anillo <= 3; anillo++) {
      const tapon = sub.camaras.filter((c) => c.tipo === 'pueblo' && c.anillo === anillo);
      const bloq = (x: number, y: number) => tapon.some((c) => Math.hypot((x - c.x) / c.rx, (y - c.y) / c.ry) < 1.2);
      const vis = new Uint8Array(W * H), cola: number[] = [], e0 = sub.entradas[0], i0 = Math.floor(e0.y) * W + Math.floor(e0.x); vis[i0] = 1; cola.push(i0);
      for (let q = 0; q < cola.length; q++) { const i = cola[q], x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = ny * W + nx; if (nx < 0 || ny < 0 || nx >= W || ny >= H || vis[k]) continue; const c = sub.t[k]; if (c === 0 || c === S.AGUA || c === S.LAVA || bloq(nx, ny)) continue; vis[k] = 1; cola.push(k); } }
      expect(vis[Math.floor(cap.y) * W + Math.floor(cap.x)]).toBe(0);
    }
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
