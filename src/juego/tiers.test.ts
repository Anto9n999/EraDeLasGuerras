import { describe, it, expect } from 'vitest';
import { tierMaquina, vaEter } from './tiers';
import { colorTier } from '../render/paletaTier';

describe('paleta de tier (v0.99.157)', () => {
  it('cada máquina tiene su tier y lo polar es el 4', () => {
    expect(tierMaquina('catapulta')).toBe(1);
    expect(tierMaquina('zepelin_cazador')).toBe(2);
    expect(tierMaquina('acorazado_celeste')).toBe(3);
    expect(tierMaquina('leviatan_eter')).toBe(3);
    expect(tierMaquina('destructor_polar')).toBe(4);
    expect(tierMaquina('trineo_vapor')).toBe(4);
    expect(tierMaquina('rompevientos')).toBe(4);
    expect(tierMaquina('jinete_buho')).toBeNull(); // es un animal, no una máquina
    expect(tierMaquina('lancero')).toBeNull();
  });
  it('el tier anterior al polar y el polar ya no se pintan igual', () => {
    expect(colorTier(0xc8, 0x90, 0x2c, 3)).toBeNull(); // el latón del tier 3, como siempre
    const plata = colorTier(0xc8, 0x90, 0x2c, 4)!;
    expect(plata[2]).toBeGreaterThan(plata[0]); // azulado
    const cobre = colorTier(0xc8, 0x90, 0x2c, 2)!, bronce = colorTier(0xc8, 0x90, 0x2c, 1)!;
    expect(cobre).not.toEqual(bronce);
    expect(colorTier(0xff, 0xd2, 0x7a, 4)).toBeNull(); // las luces no cambian
    expect(colorTier(0x5f, 0xc8, 0xf0, 4)).toBeNull(); // el éter tampoco
  });
  it('el éter se reconoce', () => {
    expect(vaEter('leviatan_eter')).toBe(true);
    expect(vaEter('acorazado_celeste')).toBe(true);
    expect(vaEter('catapulta')).toBe(false);
  });
});
