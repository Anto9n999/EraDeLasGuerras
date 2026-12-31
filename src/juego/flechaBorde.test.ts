import { describe, expect, it } from 'vitest';
import * as F from './flechaBorde';

describe('v0.99.499 (H046): las flechas del borde y los menús', () => {
  const W = 1000, H = 600, cajas: F.Caja[] = [{ x0: 0, y0: 0, x1: 1000, y1: 50 }, { x0: 900, y0: 130, x1: 990, y1: 380 }, { x0: 785, y0: 385, x1: 1000, y1: 600 }];
  const toca = (x: number, y: number, m: number) => cajas.some((c) => x > c.x0 - m && x < c.x1 + m && y > c.y0 - m && y < c.y1 + m);
  it('en cualquier dirección, ni la flecha ni su letrero quedan debajo', () => {
    for (let g = 0; g < 360; g += 5) {
      const a = (g * Math.PI) / 180, p = F.punta(500 + Math.cos(a) * 5000, 300 + Math.sin(a) * 5000, W, H, 40, cajas, 18), l = F.letrero(p, 250, 16, W, H, cajas, 30);
      expect(toca(p.x, p.y, 14), `${g}`).toBe(false); expect(Math.hypot(p.x - 500, p.y - 300)).toBeGreaterThan(150);
      expect(cajas.some((c) => l.x + 125 > c.x0 && l.x - 125 < c.x1 && l.y + 8 > c.y0 && l.y - 8 < c.y1), `letrero ${g}`).toBe(false);
    }
  });
  it('sin cajas, igual que siempre: pegada al borde', () => { const p = F.punta(9000, 300, W, H, 40, [], 18); expect(p.x).toBeGreaterThan(950); expect(p.y).toBeCloseTo(300); });
  it('lo que está en pantalla pero tapado también necesita flecha', () => { expect(F.seVe(500, 300, W, H, 40, cajas)).toBe(true); expect(F.seVe(940, 200, W, H, 40, cajas)).toBe(false); });
  it('H092: tres letreros en el mismo sitio no se pisan; el primero no se mueve; sin hueco, no se pone', () => {
    const hud = [{ x0: 0, y0: 520, x1: 1000, y1: 600 }], puestos: F.Caja[] = []; for (let i = 0; i < 3; i++) { const q = F.apartar({ x: 500 + i * 20, y: 480 }, 300, 18, W, H, hud, puestos)!; if (!i) expect(q).toEqual({ x: 500, y: 480 }); const c = { x0: q.x - 150, x1: q.x + 150, y0: q.y - 9, y1: q.y + 9 }; for (const p of [...puestos, ...hud]) expect(c.x1 <= p.x0 || c.x0 >= p.x1 || c.y1 <= p.y0 || c.y0 >= p.y1).toBe(true); puestos.push(c); }
    expect(F.apartar({ x: 500, y: 300 }, 300, 18, W, H, hud, [{ x0: 0, y0: 0, x1: 1000, y1: 520 }])).toBeNull();
  });
  it('v0.99.538 (H124): la flecha se aparta del botón de acción', () => {
    expect(F.TAPAN).toContain('b-accion'); const boton = { x0: 124, x1: 294, y0: 560, y1: 608 }, p = F.punta(210, 1500, 390, 780, 40, [boton], 18);
    expect(p.y).toBeLessThan(boton.y0 - 10);
  });
});
