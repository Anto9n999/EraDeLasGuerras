import { describe, it, expect } from 'vitest';
import * as D from './diplomacia';

const base = { aliado: false, distancia: 5, radio: 14, fuerza: 50, misPuntos: 200, susPuntos: 200, tregua: 0, fundada: 0, ultimoAsalto: 0, ahora: 1e10, tengoCiudad: true };

describe('PvP con reinos sin conexión (v0.19)', () => {
  it('se puede asaltar con ejército dentro de su territorio', () => {
    expect(D.motivoNoAsaltoLejano(base)).toBeNull();
  });
  it('tregua, novato, aliado, espera, distancia y ejército', () => {
    expect(D.motivoNoAsaltoLejano({ ...base, tregua: base.ahora + 60000 })).toMatch(/tregua/);
    expect(D.motivoNoAsaltoLejano({ ...base, fundada: base.ahora - 1000 })).toMatch(/protegida/);
    expect(D.motivoNoAsaltoLejano({ ...base, aliado: true })).toMatch(/aliado/);
    expect(D.motivoNoAsaltoLejano({ ...base, ultimoAsalto: base.ahora - 1000 })).toMatch(/descansan/);
    expect(D.motivoNoAsaltoLejano({ ...base, distancia: 40 })).toMatch(/Acércate/);
    expect(D.motivoNoAsaltoLejano({ ...base, fuerza: 3 })).toMatch(/ejército/);
    expect(D.motivoNoAsaltoLejano({ ...base, tengoCiudad: false })).toMatch(/Funda/);
  });
  it('los grandes no abusan de los pequeños (igual que el servidor)', () => {
    expect(D.demasiadoPequeno(1000, 400)).toBe(true);
    expect(D.demasiadoPequeno(1000, 500)).toBe(false);
    expect(D.demasiadoPequeno(250, 10)).toBe(false); // los dos pequeños: vale
    expect(D.motivoNoAsaltoLejano({ ...base, misPuntos: 2000, susPuntos: 300 })).toMatch(/pequeño/);
  });
  it('puntos del reino', () => {
    expect(D.puntosReino({ edificios: [{ nivel: 2, obra: 0 }, { nivel: 1, obra: 5 }], castillo: 2, era: 2, poblacion: 15 })).toBe(20 + 100 + 250 + 15);
  });
  it('errores del servidor en palabras', () => {
    expect(D.textoErrorAsalto('ERA_TREGUA:37')).toMatch(/37 min/);
    expect(D.textoErrorAsalto('ERA_ESPERA:4')).toMatch(/4 min/);
  });
});
