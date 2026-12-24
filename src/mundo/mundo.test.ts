// Comprueba el mundo procedural: que sea siempre el mismo, que el relieve por terrazas
// tenga sentido (acantilados solo donde cambia el nivel) y que todo se pueda recorrer por escaleras.
import { describe, it, expect } from 'vitest';
import * as M from './mundo';
import { T } from './mundo';

const [IX, IY] = M.inicio();

describe('mundo procedural', () => {
  it('es determinista: la misma semilla da el mismo mundo a todos', () => {
    const firma = () => {
      let h = 0;
      for (let i = 0; i < 400; i++) { const m = M.muestra((i * 7919) % M.ANCHO, (i * 104729) % M.ALTO); h = (h * 31 + m.tipo * 8 + m.nivel) | 0; }
      return h;
    };
    expect(firma()).toBe(firma());
  });

  it('el Rey aparece en pradera llana, no en un acantilado', () => {
    expect(M.tipoEn(IX, IY)).toBe(T.PRADERA);
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) expect(M.VELOCIDAD[M.tipoEn(IX + i, IY + j)]).toBeGreaterThan(0);
  });

  it('hay mar, tierra y varios niveles de altura', () => {
    let agua = 0, total = 0, niveles = new Set<number>();
    for (let y = 200; y < M.ALTO; y += 400) for (let x = 200; x < M.ANCHO; x += 400) {
      const m = M.muestra(x, y); total++;
      if (M.esAgua(m.tipo)) agua++; else niveles.add(m.nivel);
    }
    // v0.99.13: con las Tierras Reinadas el mundo es el doble de ancho: se mira la proporción
    expect(agua / total).toBeGreaterThan(0.18);
    expect(agua / total).toBeLessThan(0.8);
    expect(niveles.size).toBeGreaterThanOrEqual(6);
  });

  it('el mar está siempre a nivel 0, también el bravo y el helado (I058)', () => {
    for (const [cx, cy] of [[17730, -3725], [-7425, 7372]]) for (let y = cy - 14; y < cy + 14; y++) for (let x = cx - 18; x < cx + 18; x++) {
      const t = M.tipoEn(x, y); expect(t, `${x},${y}`).not.toBe(T.CASCADA); if (M.esAgua(t)) expect(M.nivelEn(x, y), `${x},${y}`).toBe(0);
    }
  });

  it('los acantilados están justo donde la terraza baja y las escaleras unen niveles', () => {
    let escaleras = 0;
    for (let y = IY - 200; y < IY + 200; y++)
      for (let x = IX - 200; x < IX + 200; x++) {
        const t = M.tipoEn(x, y), n = M.nivelEn(x, y);
        let baja = false;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) if (M.nivelEn(x + dx, y + dy) < n) baja = true;
        expect(t === T.ACANTILADO || t === T.ESCALERA || t === T.CASCADA, `${x},${y}`).toBe(baja);
        if (t === T.ESCALERA) {
          escaleras++;
          const e = M.escaleraEn(x, y);
          const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][e - 1];
          // v0.99.415: UNA casilla por rampa, que baja UN nivel justo (sin rampas dobles ni agujeros), con suelo pisable en las dos puntas
          expect(M.nivelEn(x + dx, y + dy)).toBe(n - 1); expect(M.nivelEn(x - dx, y - dy)).toBe(n);
          for (const q of [1, -1]) { const tq = M.tipoEn(x + dx * q, y + dy * q); expect(tq).not.toBe(T.ESCALERA); expect(M.VELOCIDAD[tq]).toBeGreaterThan(0); }
        }
      }
    expect(escaleras).toBeGreaterThan(20);
  });

  it('no se cambia de nivel andando salvo por escaleras (y ríos)', () => {
    for (let y = IY - 120; y < IY + 120; y++)
      for (let x = IX - 120; x < IX + 120; x++) {
        const a = M.tipoEn(x, y), b = M.tipoEn(x + 1, y), c = M.tipoEn(x, y + 1);
        const pasa = (t: number) => M.VELOCIDAD[t] > 0 && t !== T.ESCALERA && t !== T.RIO;
        if (pasa(a) && pasa(b)) expect(M.nivelEn(x, y)).toBe(M.nivelEn(x + 1, y));
        if (pasa(a) && pasa(c)) expect(M.nivelEn(x, y)).toBe(M.nivelEn(x, y + 1));
      }
  });

  it('desde el inicio se llega andando a casi toda la tierra cercana', () => {
    const R = 220;
    let pisables = 0;
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (M.VELOCIDAD[M.tipoEn(IX + x, IY + y)] > 0) pisables++;
    expect(M.alcanzables(IX, IY, R) / pisables).toBeGreaterThan(0.9);
  });

  it('cada región grande tiene nombre', () => {
    const n = M.nombres();
    expect(n.length).toBeGreaterThan(40);
    expect(n.some((x) => x.tipo === 'mar')).toBe(true);
  });
});

describe('ríos, lagos y nieve (v0.18)', () => {
  it('el agua de un río nunca sube: cada tramo baja o se queda igual', () => {
    const tramos = M.tramosDeRio();
    expect(tramos.length).toBeGreaterThan(1000);
    for (const t of tramos) for (let s = 1; s < t.lv.length; s++) expect(t.lv[s]).toBeLessThanOrEqual(t.lv[s - 1]);
  });

  it('cada río acaba en el mar y nunca sube de una celda a la siguiente', () => {
    const cs = M.caucesDelMundo(), porCelda = new Map(cs.map((c) => [c.k, c]));
    for (const c of cs) {
      expect(c.fin).toBeLessThanOrEqual(c.ini);
      let cur = c, pasos = 0;
      while (!M.celdaEsMar(cur.d)) {
        const sig = porCelda.get(cur.d);
        expect(sig, `el río de la celda ${c.k} se corta en ${cur.d}`).toBeDefined();
        expect(sig!.ini).toBeLessThanOrEqual(cur.fin);
        cur = sig!;
        expect(++pasos).toBeLessThan(5000);
      }
    }
  });

  it('los ríos nacen en la montaña o en un lago (o son afluentes)', () => {
    const cs = M.caucesDelMundo();
    expect(cs.some((c) => c.fuente === 'monte')).toBe(true);
    const monte = cs.filter((c) => c.fuente === 'monte'), bajos = monte.filter((c) => c.ini < M.FUENTE_MONTE - 2);
    expect(bajos.length / monte.length).toBeLessThan(0.05); // alguno nace en una ladera que el propio río ya ha excavado
  });

  it('pocos lagos y separados', () => {
    const l = M.lagosDelMundo();
    expect(l.length).toBeLessThan(800);
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) expect(Math.hypot(l[i].x - l[j].x, l[i].y - l[j].y)).toBeGreaterThan(300);
  });

  it('la nieve solo en los polos o en lo más alto', () => {
    for (let y = 300; y < M.ALTO; y += 160) for (let x = 300; x < M.ANCHO; x += 160) {
      const m = M.muestra(x, y);
      if (m.tipo === T.CUMBRE) expect(m.nivel).toBeGreaterThanOrEqual(M.NIVEL_NIEVE);
      if (m.tipo === T.GLACIAR || m.tipo === T.TUNDRA) expect(Math.abs(y / M.ALTO - 0.5) * 2).toBeGreaterThan(0.55); // v0.99.412: un solo ecuador
    }
  });
});

describe('separación entre zonas (v0.99.412)', () => {
  it('ninguna tierra llega a menos de MARGEN_ZONA casillas de la frontera de su zona', () => {
    const mira = (x: number, y: number) => { if (M.continente(x, y) >= 0.5) throw new Error(`tierra pegada a la frontera en ${x},${y}`); };
    for (let d = 40; d < M.MARGEN_ZONA; d += 90) for (const s of [-1, 1]) {
      for (let t = 60; t < M.ALTO; t += 90) { mira(d * s, t); mira(M.ANCHO_VIEJO + d * s, t); } // Z2|Z1 y Z1|Z3
      for (let x = s < 0 ? M.X_MIN : 60; x < M.ANCHO; x += 90) mira(x, d * s); // Z4 al norte y las demás al sur
      for (let x = 60; x < M.ANCHO; x += 90) mira(x, M.ALTO + d * s); // Z5
    }
    expect(M.SEPARACION_ZONAS).toBeGreaterThanOrEqual(2400);
  });
});

describe('v0.99.440: icebergs en el sur', () => {
  it('la banquisa de la Z5 tiene icebergs, como la del norte', () => {
    let n = 0, s = 0; for (let x = 4000; x < 30000 && (!n || !s); x += 37) for (let d = 1300; d < 4600; d += 41) { if (!n && M.tipoEn(x, -d) === M.T.ICEBERG) n++; if (!s && M.tipoEn(x, M.ALTO + d) === M.T.ICEBERG) s++; }
    expect(n).toBe(1); expect(s).toBe(1);
  });
});
describe('biomas nuevos (v1.4)', () => {
  it('aparecen lejos del inicio y nunca cerca de él', () => {
    const nuevos: number[] = [M.T.TAIGA, M.T.ESTEPA, M.T.MANGLAR, M.T.TIERRAS_ROJAS];
    const vistos = new Set<number>();
    const [ix, iy] = M.inicio();
    for (let j = 0; j < 100; j++) for (let i = 0; i < 100; i++) {
      const x = 400 + i * 320, y = 400 + j * 320, t = M.tipoEn(x, y);
      if (nuevos.includes(t)) { vistos.add(t); if (Math.hypot(x - M.BASE / 2, y - M.BASE / 2) < 5200) throw new Error(`bioma nuevo cerca del inicio ${x},${y} ini ${ix},${iy}`); }
    }
    for (const t of nuevos) expect(vistos.has(t), M.NOMBRE_TIPO[t]).toBe(true);
  });
  it('heredan terreno de sus hermanos', () => { expect(M.ampliarTerreno([M.T.BOSQUE])).toContain(M.T.TAIGA); expect(M.ampliarTerreno([M.T.LAGO])).toEqual([M.T.LAGO]); });
});

describe('v0.99.13 Tierras Reinadas', () => {
  it('el mundo es el doble de ancho y la mitad este es otra región', () => {
    expect(M.ANCHO).toBe(2 * M.ANCHO_VIEJO);
    expect(M.enReinadas(M.ANCHO_VIEJO - 1)).toBe(false);
    expect(M.enReinadas(M.ANCHO_VIEJO)).toBe(true);
  });
  it('tiene biomas propios que no salen en el mundo viejo', () => {
    const nuevos = new Set<number>([M.T.CENIZA, M.T.BOSQUE_ARCANO, M.T.CRISTALES, M.T.BREA, M.T.CHATARRAL]), vistos = new Set<number>();
    for (let y = 300; y < M.ALTO; y += 173) for (let x = M.ANCHO_VIEJO + 900; x < M.ANCHO; x += 211) { const t = M.muestra(x, y).tipo; if (nuevos.has(t)) vistos.add(t); }
    expect(vistos.size).toBe(5);
    for (let y = 300; y < M.ALTO; y += 997) for (let x = 300; x < M.ANCHO_VIEJO; x += 1013) expect(nuevos.has(M.muestra(x, y).tipo)).toBe(false);
  });
  it('las calzadas de latón cruzan el Estrecho del Confín', () => {
    for (const c of M.calzadas()) {
      let mar = 0;
      for (let x = c.x0 + 10; x < c.x1; x += 40) { const y = Math.round(c.y); for (let d = -3; d <= 3; d++) if (M.enCalzada(x, y + d)) { mar++; break; } }
      expect(mar).toBeGreaterThan(10);
    }
  });
});

describe('v0.99.16: Mar del Poniente (oeste)', () => {
  it('claves de casilla únicas también con x negativa', () => {
    for (const [x, y] of [[-1, 0], [-16384, 5], [-7, 32767], [0, 3], [65535, 32767], [-16384, 32767]]) expect(M.deClaveXY(M.claveXY(x, y))).toEqual([x, y]);
    expect(M.claveXY(-1, 1)).not.toBe(M.claveXY(65535, 0));
  });
  it('hay muchas islas, separadas por mar bravo, de todos los tipos', () => {
    const l = M.islas();
    expect(l.length).toBeGreaterThan(100);
    for (const t of ['fortaleza', 'mazmorra', 'pirata', 'virgen', 'salvaje', 'santuario']) expect(l.some((i) => i.tipo === t), t).toBe(true);
    const i = l[10];
    expect(M.esAgua(M.tipoEn(i.x, i.y))).toBe(false);
    expect(M.tipoEn(i.x + i.rx + 400, i.y)).toBe(M.T.MAR_BRAVO);
    for (const a of l.slice(0, 40)) for (const b of l) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(500);
  });
  it('el mundo viejo no cambia y el Poniente no tiene ríos ni calzadas', () => {
    expect(M.enPoniente(-5)).toBe(true);
    expect(M.enPoniente(0)).toBe(false);
    expect(M.muestra(-20000, 100).tipo).toBe(M.T.PROFUNDO);
    expect(M.tipoEn(-300, 16000)).not.toBe(M.T.MAR_BRAVO);
  });
});

describe('cordilleras (v0.99.191)', () => {
  it('lejos del mundo original: alta montaña, muchos acantilados, pocas rampas e ibones', () => {
    expect(M.fuerzaCordillera(M.BASE / 2, M.BASE / 2)).toBe(0);
    let cx = 0, cy = 0;
    for (let y = M.BASE + 2000; y < M.ALTO && !cx; y += 400) for (let x = 0; x < M.ANCHO_VIEJO; x += 400) if (M.fuerzaCordillera(x, y) > 0.95 && M.continente(x, y) > 0.55) { cx = x; cy = y; break; }
    expect(cx).toBeGreaterThan(0);
    const c: Record<number, number> = {};
    for (let y = cy - 70; y < cy + 70; y++) for (let x = cx - 70; x < cx + 70; x++) { const t = M.tipoEn(x, y); c[t] = (c[t] ?? 0) + 1; }
    expect(c[M.T.ALTA_MONTANA] ?? 0).toBeGreaterThan(1000);
    expect(c[M.T.ACANTILADO] ?? 0).toBeGreaterThan(140 * 140 * 0.04);
    expect((c[M.T.ESCALERA] ?? 0) * 24).toBeLessThan(c[M.T.ACANTILADO]);
  });
});

describe('continentes marcados (v0.99.415)', () => {
  const mar = (a: [number, number], b: [number, number]) => { let n = 0, max = 0; const N = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60); for (let i = 0; i <= N; i++) { const t = i / N; if (M.continente(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) < 0.5) max = Math.max(max, ++n); else n = 0; } return max * 60; };
  it('entre dos continentes de la Z1 siempre hay mar', () => { const C = M.CONTINENTES_Z1; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) for (const a of C[i]) for (const b of C[j]) expect(mar(a, b), `${a} ${b}`).toBeGreaterThan(700); });
  it('cada reino de la Z3 tiene su continente', () => { const C = M.CONTINENTES_Z3; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) expect(mar(C[i], C[j]), `${C[i]} ${C[j]}`).toBeGreaterThan(700); });
});
