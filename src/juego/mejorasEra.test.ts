import * as ME from './mejorasEra';
import { describe, it, expect } from 'vitest';
import * as M from './mejorasEra';

describe('mejoras por era', () => {
  it('todos los edificios mejorables tienen 5 nombres y 5 valores que nunca empeoran', () => {
    expect(M.TIPOS_MEJORABLES.length).toBeGreaterThanOrEqual(10);
    for (const t of M.TIPOS_MEJORABLES) {
      expect(M.MEJORAS[t].nombres).toHaveLength(5);
      expect(M.MEJORAS[t].valores).toHaveLength(5);
      for (let i = 1; i < 5; i++) expect(M.MEJORAS[t].valores[i]).toBeGreaterThanOrEqual(M.MEJORAS[t].valores[i - 1]);
      expect(M.MEJORAS[t].valores[4]).toBeGreaterThan(M.MEJORAS[t].valores[0]); // la era 5 mejora de verdad
      for (let e = 1; e <= 5; e++) expect(M.textoMejoraEra(t, e)).toBeTruthy();
    }
  });
  it('la era 1 no cambia nada y se acota fuera de rango', () => {
    expect(M.multProduccion('granja', 1)).toBe(1); expect(M.danoTorre(1)).toBe(1); expect(M.alcanceTorre(1)).toBe(0);
    expect(M.velEntreno(1)).toBe(1); expect(M.defensaTorreEra(1)).toBe(0);
    expect(M.multAlmacen(1)).toBe(1); expect(M.bonoVentaMercado(1)).toBe(0);
    expect(M.multProduccion('granja', 9)).toBe(1.6); expect(M.multProduccion('granja', 0)).toBe(1);
    expect(M.multProduccion('casa', 5)).toBe(1);
    expect(M.multProduccion('pesqueria', 5)).toBe(1.6); // v0.99.50
    expect(M.valorEra('trampa', 5)).toBe(3); expect(M.valorEra('canon', 3)).toBe(1); expect(M.valorEra('academia', 4)).toBe(0.12); // v0.99.51
    expect(M.valorEra('embajada', 5)).toBe(4); expect(M.valorEra('biblioteca', 1)).toBe(1); // v0.99.52
    expect(M.valorEra('bloque_pisos', 5)).toBe(1.7); expect(M.valorEra('mansion', 3)).toBe(9); // v0.99.343
    expect(M.multProduccion('mina_carbon', 5)).toBe(1.7); expect(M.valorEra('puerto', 4)).toBe(1.6); // v0.99.53
  });
  it('los textos salen bien', () => {
    expect(M.textoMejoraEra('granja', 3)).toMatch(/×1,25/);
    expect(M.textoMejoraEra('torre', 5)).toMatch(/×4/);
    expect(M.textoMejoraEra('cuartel', 2)).toMatch(/11 %/);
    expect(M.textoMejoraEra('mercado', 5)).toMatch(/\+15 %/);
    expect(M.textoMejoraEra('casa', 2)).toBeNull();
  });
  it('textos de la fe bien escritos y sin nombres de futuro en el Éter (I037, I038)', () => {
    const t = Object.keys(M.MEJORAS).flatMap((id) => [1, 2, 3, 4, 5].map((e) => String(M.textoMejoraEra(id as never, e)))).join('|');
    expect(t).not.toMatch(/− ?\+|ánimo -|éter del éter|dron|láser|biodomo|holo|matriz/i); expect(M.textoMejoraEra('ermita', 1)).toContain('crimen −0,1');
  });
  it('H009: sin mejora todavía no se dice «0 % más rápido»', () => {
    expect(ME.textoMejoraEra('cuartel', 1)).toBe(ME.MEJORAS.cuartel.nombres[0]); expect(ME.textoMejoraEra('cuartel', 2)).toMatch(/: entrena \d+ % más rápido/);
    for (const t of Object.keys(ME.MEJORAS)) for (let e = 1; e <= 5; e++) expect(ME.textoMejoraEra(t, e)).not.toMatch(/(^|[^\d,])0 %/);
  });
});
