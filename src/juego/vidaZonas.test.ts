import { describe, it, expect } from 'vitest';
import { ENCANTADOS, premioEncanto, FAUNA_ZONAS } from './vidaZonas';
import { FAUNA, especieSalvaje } from './fauna';
import { FICHAS_Z5 } from '../render/vidaZ5';
import * as MI from './minerales';

describe('v0.99.346: animales encantados del Poniente y las Reinadas', () => {
  it('30 por zona, nombres e ids únicos, con dibujo y en la fauna', () => {
    expect(ENCANTADOS.filter((e) => e.zona === 2)).toHaveLength(30);
    expect(ENCANTADOS.filter((e) => e.zona === 3)).toHaveLength(30);
    expect(new Set(ENCANTADOS.map((e) => e.id)).size).toBe(60);
    for (const e of ENCANTADOS) { expect(FAUNA[e.id as keyof typeof FAUNA]).toBe(FAUNA_ZONAS[e.id]); expect(FICHAS_Z5[e.id]).toBeTruthy(); }
  });
  it('salen en los biomas de su zona', () => {
    for (const e of ENCANTADOS) {
      const vistos = new Set<string>();
      for (let r = 0; r < 1; r += 0.002) { const s = especieSalvaje(e.terreno[0], r); if (s) vistos.add(s); }
      expect(vistos.has(e.id as never), e.id).toBe(true);
    }
  });
  it('al cazarlos dejan su encanto y minerales exclusivos de su zona', () => {
    for (const e of ENCANTADOS) { const p = premioEncanto(e.id, 0.5)!; expect(MI.MINERALES[p.mineral].zona).toBe(e.zona); expect(p.n).toBeGreaterThan(0); }
    expect(premioEncanto('lobo', 0.5)).toBeNull();
  });
  it('los monstruos de las Reinadas hacen más daño que los del Poniente', () => {
    const t = (z: number) => Math.max(...ENCANTADOS.filter((e) => e.zona === z && e.monstruo).map((e) => FAUNA_ZONAS[e.id].tam));
    expect(t(3)).toBeGreaterThan(t(2));
  });
});
