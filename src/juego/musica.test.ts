// @ts-ignore: solo en las pruebas (Node)
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BATALLA, CALMA_ERA, DE_ESCENA, FIESTA, FUERTE, JEFE, MAR, NOCHE, SALA, TONO, TRAMOS_TONO, deEscena, descanso, elegir, ganancia, legibles, tonoEn } from './musica';
describe('música', () => {
  const todas = [...new Set([...CALMA_ERA.flat(), ...NOCHE])];
  it('todas las piezas existen y tienen medida su fuerza', () => { for (const n of [...todas, ...BATALLA, ...JEFE, ...MAR, ...FIESTA, ...DE_ESCENA]) { expect(existsSync(`public/musica/${n}`), n).toBe(true); expect(FUERTE[n], n).toBeDefined(); } });
  it('todas tienen su tono apuntado', () => { for (const n of Object.keys(FUERTE)) expect(TONO[n], n).toBeDefined(); });
  it('la sala de música tiene todas las piezas, una vez cada una', () => { const l = SALA.flatMap((g) => g.piezas.map((p) => p.n)); expect(new Set(l).size).toBe(l.length); expect([...l].sort()).toEqual(Object.keys(FUERTE).sort()); });
  it('no repite ninguna de las tres últimas', () => { for (const l of [...CALMA_ERA, NOCHE]) { const u: string[] = []; for (let i = 0; i < 60; i++) { const n = elegir(l, u, (i * 0.37) % 1); expect(u.slice(-3)).not.toContain(n); u.push(n); } } });
  it('con una sola pieza, la repite', () => expect(elegir(['a'], ['a', 'a'])).toBe('a'));
  it('todas acaban sonando igual de fuerte y la de combate, menos', () => { for (const n of todas) expect(FUERTE[n] + 20 * Math.log10(ganancia(n))).toBeCloseTo(-21, 5); for (const n of BATALLA) expect(FUERTE[n] + 20 * Math.log10(ganancia(n))).toBeCloseTo(-23, 5); });
  it('las escenas sin repuesto suenan con su pieza y las demás se turnan', () => { expect(deEscena('corral.mp3')).toEqual(['corral.mp3']); expect(deEscena('old-tower-inn.mp3').length).toBeGreaterThan(1); });
  it('todas las canciones propias suenan en algún momento del juego', () => { const l = [...todas, ...BATALLA, ...JEFE, ...MAR, ...FIESTA, ...DE_ESCENA]; for (const n of Object.keys(FUERTE)) if (n.startsWith('cancion-')) expect(l, n).toContain(n); });
  it('las que suben de tono a mitad lo dicen con sus segundos', () => { for (const [n, l] of Object.entries(TRAMOS_TONO)) { expect(tonoEn(n, 0), n).toBe(TONO[n]); l.forEach(([s, t], i) => { expect(tonoEn(n, s - 1), n).toBe(i ? l[i - 1][1] : TONO[n]); expect(tonoEn(n, s + 1), n).toBe(t); }); } expect(tonoEn('batalla.mp3', 50)).toBe(TONO['batalla.mp3']); });
  it('descansos largos en paz y cortos en combate', () => { expect(descanso(false, 0)).toBeGreaterThanOrEqual(45); expect(descanso(true, 1)).toBeLessThan(30); });
  it('sin .ogg, cada época sigue teniendo al menos dos piezas', () => { for (const l of [...CALMA_ERA, NOCHE]) { const q = legibles(l, false); expect(q.length).toBeGreaterThan(1); expect(q.every((n) => n.endsWith('.mp3'))).toBe(true); } });
});
