// v0.99.371: carga por trozos (mundo.ts + render/cargaTrozos.ts + juego/presupuestoCelda.ts)
import { describe, it, expect } from 'vitest';
import * as M from './mundo';
import { BUSQUEDAS, centroCelda, conPresupuesto } from '../juego/presupuestoCelda';
import * as ET from '../juego/eter';
import * as MAR from '../juego/mar';
import '../juego/pasos';
import '../juego/leyendas';

const falso = (cx: number, cy: number): M.Trozo => ({ cx, cy, tipos: new Uint8Array(0), suelo: new Uint8Array(0), nivel: new Int8Array(0), forma: new Uint16Array(0), esc: new Uint8Array(0), alt: new Float32Array(0), sueP: new Uint8Array(0), nivP: new Int8Array(0) });

describe('carga por trozos', () => {
  it('un trozo calculado aparte (otro hilo) es idéntico al de siempre', () => {
    for (const [cx, cy] of [[262, 46], [100, 300], [-40, 20]] as const) {
      const a = M.trozo(cx, cy), b = M.calcularTrozoSolo(cx, cy);
      for (const k of ['tipos', 'suelo', 'nivel', 'forma', 'esc', 'alt', 'sueP', 'nivP'] as const) expect(Array.from(b[k])).toEqual(Array.from(a[k]));
    }
  });
  it('ponerTrozo no pisa uno que ya está', () => {
    M.trozo(263, 46);
    expect(M.tieneTrozo(263, 46)).toBe(true);
    expect(M.ponerTrozo(falso(263, 46))).toBe(false);
    expect(M.trozo(263, 46).tipos.length).toBe(M.CHUNK * M.CHUNK);
  });
  it('al pasarse de memoria olvida los menos usados, nunca los de una zona fija (la ciudad)', () => {
    const ciudad = M.trozo(262, 46); // 8384..8416, 1472..1504
    M.fijarZonas([{ x: 262 * M.CHUNK + 16, y: 46 * M.CHUNK + 16, r: 20 }]);
    for (let i = 0; i < M.MAX_TROZOS + 50; i++) M.ponerTrozo(falso(2000 + (i % 200), 600 + Math.floor(i / 200)));
    expect(M.trozosEnMemoria()).toBeLessThanOrEqual(M.MAX_TROZOS);
    expect(M.tieneTrozo(262, 46)).toBe(true);
    expect(M.trozo(262, 46)).toBe(ciudad);
    // los primeros falsos (los menos usados) se han olvidado; los últimos siguen
    expect(M.tieneTrozo(2000, 600)).toBe(false);
    expect(M.tieneTrozo(2000 + ((M.MAX_TROZOS + 49) % 200), 600 + Math.floor((M.MAX_TROZOS + 49) / 200))).toBe(true);
    M.fijarZonas([]);
  });
  it('un trozo olvidado se rehace igual (no se pierde nada)', () => {
    const a = Array.from(M.calcularTrozoSolo(300, 80).tipos);
    expect(Array.from(M.trozo(300, 80).tipos)).toEqual(a);
  });
});

describe('búsquedas del mapa', () => {
  it('cada búsqueda está registrada para que los hilos adelanten su terreno', () => {
    expect(BUSQUEDAS.map((b) => b.id).sort()).toEqual(['guarida', 'isla', 'istmo', 'paso', 'ruina', 'santuario', 'tesoro']);
  });
  it('lo que encuentran cae dentro del radio que se adelanta, alrededor del centro de su celda', () => {
    const bs = Object.fromEntries(BUSQUEDAS.map((b) => [b.id, b]));
    const sant = ET.santuariosEn(7600, 800, 9200, 2400, M.tipoEn);
    for (const s of sant) {
      const [i, j] = s.clave.slice(5).split(',').map(Number), c = centroCelda(bs.santuario, i, j)!;
      expect(Math.hypot(s.x - c[0], s.y - c[1])).toBeLessThanOrEqual(bs.santuario.radio);
    }
    for (const t of MAR.tesorosEn(7600, 800, 9200, 2400, M.tipoEn)) {
      const [i, j] = t.clave.slice(7).split(',').map(Number), c = centroCelda(bs.tesoro, i, j)!;
      expect(Math.hypot(t.x - c[0], t.y - c[1])).toBeLessThanOrEqual(bs.tesoro.radio);
    }
  }, 180000);
  it('con límite de tiempo, la lista puede salir a medias y se avisa; sin límite, completa', () => {
    const r = conPresupuesto(-1, () => ET.santuariosEn(20000, 20000, 26000, 26000, M.tipoEn)); // celdas sin mirar: no hay tiempo
    expect(r.completo).toBe(false);
    expect(r.v).toEqual([]);
    const todo = conPresupuesto(-1, () => ET.santuariosEn(7800, 1000, 9000, 2200, M.tipoEn)); // ya miradas: sale entera aunque no haya tiempo
    expect(todo.completo).toBe(true);
  });
});
