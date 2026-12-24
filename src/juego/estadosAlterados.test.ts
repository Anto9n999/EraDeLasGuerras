import { describe, it, expect } from 'vitest';
import * as EA from './estadosAlterados';
describe('estados alterados del Rey', () => {
  it('zonas y efecto por naturaleza del enemigo', () => {
    expect(EA.zonaEn(10, 10, 1000)).toBe(1); expect(EA.zonaEn(-5, 10, 1000)).toBe(2); expect(EA.zonaEn(2000, 10, 1000)).toBe(3); expect(EA.zonaEn(10, -5, 1000)).toBe(4);
    expect(EA.efectoDeEnemigo('basilisco')).toBe('veneno');
    expect(EA.efectoDeEnemigo('dragon_rojo')).toBe('quemadura');
    // el nombre manda sobre «dragón»: los de hielo congelan, el de tormenta da descargas y los demás siguen quemando
    for (const t of ['dragon_hielo', 'sierpe_escarcha', 'fenix_escarcha', 'wyrm_escarcha']) expect(EA.efectoNatural(t, 'Un dragón que arde con llamas azules'), t).toBe('congelar');
    expect(EA.efectoNatural('dragon_tormenta', 'Lanza rayos.')).toBe('rayo'); expect(EA.efectoNatural('dragon_fuego', 'Aliento de fuego.')).toBe('quemadura'); expect(EA.efectoNatural('dragon_albo', 'El dragón blanco del norte')).toBe('quemadura');
    expect(EA.ORDEN_ESTADOS).toContain(EA.efectoDeEnemigo('xyz'));
    expect(EA.PROB_ZONA[4]).toBeGreaterThan(EA.PROB_ZONA[2]);
  });
  it('quemadura hace daño y se apaga; sangrado revienta a las 3 cargas; aturdir da inmunidad', () => {
    const e = EA.nuevoEstado();
    EA.aplicar(e, 'quemadura', 10, 3, 100);
    const r = EA.actualizar(e, 1); expect(r.dano).toBeCloseTo(2.7);
    EA.actualizar(e, 10); expect(EA.activos(e)).not.toContain('quemadura');
    EA.aplicar(e, 'sangrado', 5, 3, 100); EA.aplicar(e, 'sangrado', 5, 3, 100);
    expect(EA.aplicar(e, 'sangrado', 5, 3, 100).desgarro).toBe(true);
    EA.aplicar(e, 'aturdir', 5, 2, 100); expect(EA.actualizar(e, 0.1).aturdido).toBe(true);
    EA.actualizar(e, 1); EA.aplicar(e, 'aturdir', 5, 2, 100); expect(EA.actualizar(e, 0.1).aturdido).toBe(false);
    EA.aplicar(e, 'veneno', 5, 1, 100); EA.limpiar(e, ['veneno']); expect(EA.activos(e)).toEqual([]);
  });
});
import { PIEZAS_EFECTO, PIEZA_REY } from './arsenalRey';
import { EQUIPO } from './heroes';
describe('armas de efecto', () => {
  it('18 armas, 3 por efecto, de la Z2 a la Z4 y cada vez mejores', () => {
    expect(PIEZAS_EFECTO.length).toBe(18);
    expect(PIEZA_REY.re_quemadura_1.zona).toBe(2);
    expect(PIEZA_REY.re_rayo_3.zona).toBe(4);
    expect(PIEZA_REY.re_veneno_3.ataque!).toBeGreaterThan(PIEZA_REY.re_veneno_1.ataque!);
    expect(EQUIPO.re_sangrado_2).toBeTruthy();
  });
});
import * as RPG from './rpg';
describe('maná de las varas', () => {
  it('crece con el nivel y solo lo gastan las varas', () => {
    expect(RPG.manaMax(1)).toBe(100); expect(RPG.manaMax(11)).toBe(130);
    expect(RPG.esVara('vara_eter')).toBe(true); expect(RPG.esVara('espada')).toBe(false);
  });
});

import { ALTURAS, poderAltura, alturaDe } from './rpg';
describe('altura del Rey (v0.99.235)', () => {
  it('equilibrada: más alto = más vida y fuerza pero más lento', () => {
    for (const a of ALTURAS) expect(Math.abs(poderAltura(a) - 1)).toBeLessThan(0.02);
    for (let i = 1; i < ALTURAS.length; i++) { expect(ALTURAS[i].vida).toBeGreaterThan(ALTURAS[i - 1].vida); expect(ALTURAS[i].vel).toBeLessThan(ALTURAS[i - 1].vel); }
    expect(alturaDe(undefined).nombre).toBe('Normal');
  });
});
