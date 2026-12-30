import { describe, it, expect } from 'vitest';
import * as BL from './blason';

describe('v0.99.20 blasón del reino', () => {
  it('bandera: plantillas válidas, pintar y rellenar', () => {
    for (const p of BL.PLANTILLAS) expect(BL.valida(BL.plantilla(p.id, 2, 4))).toBe(true);
    const lisa = BL.plantilla('lisa', 7, 4);
    expect(BL.colorEn(lisa, 3, 3)).toBe(BL.PALETA[7]);
    const p = BL.pintar(lisa, 3, 3, 4);
    expect(BL.colorEn(p, 3, 3)).toBe(BL.PALETA[4]);
    expect(BL.pintar(lisa, 99, 0, 4)).toBe(lisa);
    const r = BL.rellenar(p, 0, 0, 2);
    expect(BL.colorEn(r, 11, 7)).toBe(BL.PALETA[2]);
    expect(BL.colorEn(r, 3, 3)).toBe(BL.PALETA[4]); // la mancha distinta no se toca
    expect(BL.valida('zz')).toBe(false);
    expect(BL.dominante(lisa)).toBe(BL.PALETA[7]);
    expect(BL.valida(BL.porDefecto('#2f6fb0'))).toBe(true);
    // un estandarte de color libre: la bandera de serie sale del tono más parecido, no roja
    expect(BL.dominante(BL.porDefecto('#2c70b4'))).toBe('#2f6fb0'); expect(BL.valida(BL.porDefecto('#12ab9f'))).toBe(true); expect(BL.masParecido('raro')).toBe(2);
  });
  it('recoloreado: metal y tela se reconocen y conservan la sombra', () => {
    expect(BL.clasificar(0x8f, 0x96, 0x9f)).toBe('metal');
    expect(BL.clasificar(0xb8, 0x32, 0x2e)).toBe('tela');
    expect(BL.clasificar(0xf0, 0xc8, 0xa0)).toBeNull(); // piel
    expect(BL.clasificar(0x2a, 0x1c, 0x14)).toBeNull(); // contorno
    const claro = BL.tintar(0xc4, 0xc9, 0xd0, '#d8b040', 'metal'), oscuro = BL.tintar(0x8f, 0x96, 0x9f, '#d8b040', 'metal');
    expect(claro[0]).toBeGreaterThan(oscuro[0]);
    expect(BL.oscurecer('#ffffff', 0.5)).toBe('#808080');
  });
});
