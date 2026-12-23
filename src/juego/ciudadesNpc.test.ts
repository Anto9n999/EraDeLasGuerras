import { describe, expect, it } from 'vitest';
import * as CN from './ciudadesNpc';

const FACC = Object.keys(CN.ESTILOS);
/** Mar al este a partir de x ≥ 13. */
const costaEste: CN.Terreno = (x) => (x >= 13 ? 'agua' : 'tierra');
const cuenta = (c: CN.Ciudad, t: CN.TipoPieza) => c.piezas.filter((p) => p.t === t).length;

describe('ciudades de los reinos NPC', () => {
  it('cada reino tiene estilo, emblema único y trazado propio', () => {
    expect(FACC.length).toBe(19); // v0.99.150: + 4 reinos del hielo; v0.99.327: + Imperio Topo
    expect(new Set(FACC.map((f) => CN.ESTILOS[f].firma)).size).toBe(19);
    for (const f of FACC) expect(CN.TRAZAS[f], f).toBeTruthy();
    expect(new Set(FACC.map((f) => CN.TRAZAS[f][0])).size).toBe(5);
    expect(new Set(FACC.map((f) => CN.TRAZAS[f][1])).size).toBe(5);
  });
  it('una capital tiene castillo, plaza, taberna, mercado, emblema, puertas, calles y muchas casas', () => {
    for (const f of FACC) {
      const c = CN.ciudad('capital', 12345, f);
      expect(cuenta(c, 'castillo'), f).toBe(1);
      for (const t of ['plaza', 'taberna', 'mercado', 'firma'] as CN.TipoPieza[]) expect(cuenta(c, t), `${f} ${t}`).toBe(1);
      expect(cuenta(c, 'casa'), f).toBeGreaterThanOrEqual(20);
      expect(cuenta(c, 'torre'), f).toBeGreaterThanOrEqual(6);
      expect(c.suelo.filter((b) => b.s === 'calle').length, f).toBeGreaterThan(40);
      expect(cuenta(c, 'puerto'), f).toBe(0);
    }
  });
  it('las piezas caben en la ciudad y los edificios no se pisan', () => {
    for (const f of FACC) for (const rango of ['capital', 'ciudad', 'aldea'] as CN.Rango[]) {
      const c = CN.ciudad(rango, 777, f), lim = CN.zona(rango);
      for (const p of c.piezas) { expect(Math.abs(p.x), `${f} ${rango}`).toBeLessThanOrEqual(lim); expect(Math.abs(p.y), `${f} ${rango}`).toBeLessThanOrEqual(lim); }
      const casas = c.piezas.filter((p) => p.t === 'casa');
      for (let i = 0; i < casas.length; i++) for (let j = i + 1; j < casas.length; j++) expect(Math.abs(casas[i].x - casas[j].x) >= (casas[i].v === 4 || casas[j].v === 4 ? 1 : 2) || Math.abs(casas[i].y - casas[j].y) >= 2, `${f} ${rango} casas`).toBe(true);
    }
  });
  it('variedad: trazados distintos dan calles distintas', () => {
    const firma = (f: string) => CN.ciudad('capital', 99, f).suelo.filter((b) => b.s === 'calle').map((b) => `${b.x},${b.y}`).sort().join(';');
    expect(new Set(['marfil', 'ceniza', 'jade', 'sal', 'vapor'].map(firma)).size).toBe(5);
  });
  it('puerto con muelles y barcos sólo en la costa, y la muralla no se mete en el agua', () => {
    for (const f of FACC) {
      const c = CN.ciudad('ciudad', 4242, f, costaEste);
      expect(c.costa, f).toBe(true);
      expect(c.suelo.some((b) => b.s === 'muelle'), f).toBe(true);
      expect(c.suelo.filter((b) => b.s === 'muelle').every((b) => b.x >= 13), f).toBe(true);
      for (const p of c.piezas) if (p.t === 'muralla' || p.t === 'torre' || p.t === 'casa') expect(Math.floor(p.x), `${f} ${p.t}`).toBeLessThan(13);
    }
  });
  it('la muralla rodea las montañas', () => {
    const roca: CN.Terreno = (x, y) => (x > 3 && y < -2 ? 'roca' : 'tierra');
    const c = CN.ciudad('capital', 5, 'marfil', roca);
    for (const p of c.piezas) if (p.t !== 'barco') expect(Math.floor(p.x) > 3 && Math.floor(p.y - 1) < -2, `${p.t} ${p.x},${p.y}`).toBe(false);
  });
  it('v0.99.131: la muralla sabe con quién se une (máscara de vecinos) y tiene almenas por fuera', () => {
    for (const f of FACC) {
      const c = CN.ciudad('capital', 99, f), muros = c.piezas.filter((p) => p.t === 'muralla' || p.t === 'torre');
      const hay = new Set(muros.map((p) => `${Math.floor(p.x)},${Math.floor(p.y) - 1}`));
      for (const p of c.piezas.filter((q) => q.t === 'muralla')) {
        const x = Math.floor(p.x), y = Math.floor(p.y) - 1;
        expect(!!(p.v & 1), `${f} N ${x},${y}`).toBe(hay.has(`${x},${y - 1}`));
        expect(!!(p.v & 2), `${f} E ${x},${y}`).toBe(hay.has(`${x + 1},${y}`));
        expect(!!(p.v & 4), `${f} S ${x},${y}`).toBe(hay.has(`${x},${y + 1}`));
        expect(!!(p.v & 8), `${f} O ${x},${y}`).toBe(hay.has(`${x - 1},${y}`));
      }
      expect(c.piezas.filter((q) => q.t === 'muralla' && (q.v & 240)).length, f).toBeGreaterThan(20);
    }
  });
  it('v0.99.131: campiña con cultivos variados, molino y foso en las capitales; nada en el agua', () => {
    for (const f of FACC) {
      const c = CN.ciudad('capital', 4242, f, costaEste), agua = (x: number, y: number) => x >= 13;
      const campos = c.suelo.filter((b) => b.s === 'campo');
      expect(campos.length, f).toBeGreaterThan(40);
      expect(new Set(campos.map((b) => b.v)).size, f).toBeGreaterThanOrEqual(3);
      expect(c.suelo.some((b) => b.s === 'foso'), f).toBe(true);
      for (const b of c.suelo) if (b.s === 'campo' || b.s === 'foso') expect(agua(b.x, b.y), `${f} ${b.s} ${b.x}`).toBe(false);
      for (const b of campos) expect(Math.hypot(b.x, b.y), f).toBeLessThanOrEqual(CN.zona('capital') + 1);
      for (const t of ['molino', 'almiar', 'casa'] as CN.TipoPieza[]) for (const p of c.piezas.filter((q) => q.t === t)) expect(agua(Math.floor(p.x), Math.floor(p.y) - 1), `${f} ${t}`).toBe(false);
    }
    expect(FACC.reduce((n, f) => n + cuenta(CN.ciudad('capital', 4242, f), 'molino'), 0)).toBeGreaterThan(7);
  });
  it('un puesto es una torre con dos casas', () => {
    const c = CN.ciudad('puesto', 1, 'sal');
    expect(c.piezas.map((p) => p.t).sort()).toEqual(['casa', 'casa', 'torre']);
  });
  it('v0.99.408: por apretado que esté el terreno, nunca falta la taberna (ni mercado y templo donde los hay)', () => {
    for (const f of FACC) for (const ancho of [2, 3, 4, 6]) for (let k = 0; k < 6; k++) {
      const t: CN.Terreno = (x, y) => (Math.abs(x) <= ancho && Math.abs(y) <= 6 ? 'tierra' : 'roca');
      expect(cuenta(CN.ciudad('aldea', 100 + k, f, t), 'taberna'), `${f} ${ancho}`).toBe(1);
      const c = CN.ciudad('capital', 100 + k, f, t); for (const q of ['taberna', 'mercado', 'templo'] as CN.TipoPieza[]) expect(cuenta(c, q), `${f} ${ancho} ${q}`).toBeGreaterThan(0);
    }
  });
});
