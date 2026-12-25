import { describe, it, expect } from 'vitest';
// @ts-expect-error los tipos de Node no están instalados (solo se usa en las pruebas)
import { readdirSync, readFileSync } from 'node:fs';
import { SIGNOS } from './objetos/signos';
import * as IC from './iconos';

describe('v0.99.6 iconos propios en pixel art', () => {
  it('cada icono es de 12×12 y solo usa colores de la paleta', () => {
    for (const [n, arte] of Object.entries(IC._ARTE)) {
      expect(arte.length, n).toBe(12);
      for (const fila of arte) {
        expect(fila.length, `${n}: «${fila}»`).toBe(12);
        for (const ch of fila) expect(ch === '.' || ch in IC._PAL, `${n}: ${ch}`).toBe(true);
      }
    }
  });
  it('todos los emojis llevan a un icono que existe', () => {
    for (const [e, n] of Object.entries(IC._DE_EMOJI)) expect(IC._ARTE[n] ?? IC.ICONOS32[n] ?? SIGNOS.includes(n), e).toBeTruthy();
    expect(Object.keys(IC._ARTE).length).toBeGreaterThanOrEqual(60);
  });
  it('detecta los emojis en un texto', () => {
    expect(IC.tieneEmoji('🔥 ¡Incendio!')).toBe(true);
    expect(IC.tieneEmoji('⚔️ Horda')).toBe(true);
    expect(IC.tieneEmoji('sin nada')).toBe(false);
  });
});
describe('v0.99.264: sin emoticonos', () => {
  it('quita los emojis sin icono propio y deja los símbolos normales', async () => {
    const IC = await import('./iconos');
    expect(IC.quitarEmojis('🐉 Gran Caldera 😡')).toBe('Gran Caldera ');
    expect(IC.quitarEmojis('★★☆ · 50 % © ok')).toBe('★★☆ · 50 % © ok');
    const con = IC.EMOJIS[0];
    expect(IC.quitarSueltos(`${con} sí 🫠 no`)).toBe(`${con} sí no`);
  });
});
describe('v0.99.448: cada material tiene su icono', () => {
  it('todos tienen dibujo y ninguno lo comparte con otro', async () => {
    const { MATERIALES } = await import('../juego/confin'); const L = Object.values(MATERIALES).map((m) => IC._DE_EMOJI[m.icono]);
    for (const n of L) expect(IC._ARTE[n] ?? IC.ICONOS32[n]).toBeTruthy(); expect(new Set(L).size).toBe(L.length);
  });
  it('en el lienzo no queda el signo privado', () => { expect(IC.quitarEmojis('+2 \uE100 éter')).toBe('+2 éter'); });
});
describe('v0.99.449: iconos finos de 32×32', () => {
  it('cada uno es cuadrado (24 o 32) y usa sus colores', () => { for (const [n, [col, d]] of Object.entries(IC.ICONOS32)) { expect([576, 1024], n).toContain(d.length); for (const ch of d) expect(ch === '.' || parseInt(ch, 32) < col.length, n).toBe(true); } });
});
describe('I018: ninguna tarjeta sin su dibujo', () => {
  it('todos los «icono:» de src/juego con un signo tienen el suyo', () => {
    const sin: string[] = [];
    for (const f of readdirSync('src/juego')) if (f.endsWith('.ts') && !f.includes('.test.')) for (const m of readFileSync(`src/juego/${f}`, 'utf8').matchAll(/icono: '([^']+)'/g)) { const e = m[1].replace('\uFE0F', ''); if (/^\p{Extended_Pictographic}/u.test(e) && !IC._DE_EMOJI[e]) sin.push(`${f} ${e}`); }
    expect(sin).toEqual([]);
  });
});
