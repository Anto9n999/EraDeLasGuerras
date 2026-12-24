import { describe, it, expect } from 'vitest';
import * as IX from './indice';
import * as DS from './descubrimiento';
describe('Libro del mundo', () => {
  it('todos los capítulos tienen entradas', () => { for (const c of IX.CAPITULOS) expect(IX.deCapitulo(c.id).length, c.id).toBeGreaterThan(0); });
  it('claves únicas y textos no vacíos', () => {
    const t = IX.todas(), ks = new Set(t.map((e) => e.clave));
    expect(ks.size).toBe(t.length);
    for (const e of t) { expect(e.nombre.length, e.clave).toBeGreaterThan(0); expect(e.desc.length, e.clave).toBeGreaterThan(0); }
  });
  it('lo desconocido no revela nada', () => {
    const e = IX.todas()[0], v = IX.vista(e, false);
    expect(v.titulo).toBe('???'); expect(v.datos.length).toBe(0);
    expect(IX.vista(e, true).titulo).toBe(e.nombre);
  });
  it('el progreso cuenta lo descubierto', () => {
    const d: DS.Descubierto = {}, e = IX.deCapitulo('fauna')[0];
    expect(IX.progreso(d, 'fauna').conocidas).toBe(0);
    DS.descubrir(d, e.clave);
    expect(IX.progreso(d, 'fauna').conocidas).toBe(1);
  });
  it('enemigos no incluyen tropas del jugador', () => { for (const e of IX.deCapitulo('enemigos')) expect(IX.esTropa(e.id)).toBe(false); });
  it('los datos se leen en español: recursos y ambientes con su tilde, decimales con coma', () => {
    for (const e of IX.todas()) for (const d of e.datos) { expect(d).not.toMatch(/\b(carbon|laton|eter|arido|humedo|frio)\b/); expect(d).not.toMatch(/\d\.\d/); }
  });
});
