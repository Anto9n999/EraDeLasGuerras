import { describe, it, expect } from 'vitest';
import * as AE from './armasEnemigas';
import { PIEZA_GUERRA, TIPOS_GUERRA } from './armasGuerra';
import { CLANES } from './hordas';
import { ORDEN_TEMAS } from './mazmorras';

const azar = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
describe('armas de los enemigos (v0.99.76)', () => {
  it('cada clan y cada mazmorra tiene armas que existen', () => {
    for (const c of CLANES) expect(AE.ARMAS_CLAN[c.id]?.length).toBeGreaterThan(0);
    for (const t of ORDEN_TEMAS) expect(TIPOS_GUERRA[AE.ARMAS_MAZMORRA[t]]).toBeDefined();
    for (const l of Object.values(AE.ARMAS_CLAN)) for (const t of l) expect(TIPOS_GUERRA[t]).toBeDefined();
  });
  it('da piezas reales del arsenal, del tier que toca', () => {
    const r = azar(7);
    for (let n = 1; n <= 5; n++) for (let i = 0; i < 20; i++) {
      const a = AE.armaDeClan('barro', n, 5, r)!;
      expect(PIEZA_GUERRA[a.id]).toBeDefined();
      expect(PIEZA_GUERRA[a.id].tier).toBe(n);
    }
  });
  it('no salen armas de una era que el reino no ha alcanzado', () => {
    const r = azar(3);
    for (let i = 0; i < 50; i++) { const a = AE.armaDeClan('engranaje', 2, 1, r)!; expect(TIPOS_GUERRA[a.tipo].era ?? 1).toBeLessThanOrEqual(1); }
  });
  it('tipo de daño y fuerza según el arma', () => {
    expect(AE.danoArma('rg_lanzallamas_hierro')).toBe('fuego');
    expect(AE.danoArma('rg_martillo_pesado_hierro')).toBe('contundente');
    expect(AE.danoArma('rg_vara_escarcha_eter')).toBe('frio');
    expect(AE.multArma('rg_espada_larga_eter')).toBeGreaterThan(AE.multArma('rg_espada_larga_bronce'));
    expect(AE.nivelPorOleada(1)).toBe(1); expect(AE.nivelPorOleada(80)).toBe(5);
  });
});
