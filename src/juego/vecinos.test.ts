import { describe, expect, it } from 'vitest';
import sql from '../../supabase/esquema.sql?raw';
import { ciudadDemasiadoCerca, deFila, DIST_MIN, nombreDeError, territorioAjeno, type CiudadPublica } from './vecinos';
import { CASTILLO } from './economia';

const c = (uid: string, x: number, y: number, radio = 14): CiudadPublica => ({ uid, jugador: 'J' + uid, nombre: 'C' + uid, x, y, nivel: 1, radio, edificios: [] });

describe('mundo compartido: vecinas', () => {
  it('no se puede fundar encima ni demasiado cerca de otra ciudad', () => {
    const otras = [c('a', 1000, 1000), c('b', 2000, 1500)];
    expect(ciudadDemasiadoCerca(1000, 1000, otras)?.uid).toBe('a');
    expect(ciudadDemasiadoCerca(1000 + DIST_MIN - 1, 1000, otras)?.uid).toBe('a');
    expect(ciudadDemasiadoCerca(1000 + DIST_MIN + 1, 1000, otras)).toBeNull();
    expect(ciudadDemasiadoCerca(1500, 1200, otras)).toBeNull();
  });
  it('la propia ciudad no cuenta y gana la más cercana', () => {
    const otras = [c('yo', 1000, 1000), c('a', 1040, 1000), c('b', 1020, 1000)];
    expect(ciudadDemasiadoCerca(1000, 1000, otras, 'yo')?.uid).toBe('b');
    expect(ciudadDemasiadoCerca(1000, 1000, [c('yo', 1000, 1000)], 'yo')).toBeNull();
  });
  it('con la distancia mínima los territorios máximos nunca se tocan', () => {
    const rmax = CASTILLO[CASTILLO.length - 1].radio;
    expect(DIST_MIN).toBeGreaterThanOrEqual(2 * rmax + 4);
    expect(territorioAjeno(1000 + rmax + 1, 1000, [c('a', 1000, 1000, rmax)])?.uid).toBe('a');
    expect(territorioAjeno(1000 + DIST_MIN - rmax, 1000, [c('a', 1000, 1000, rmax)])).toBeNull();
  });
  it('el servidor usa la misma distancia que el juego', () => {
    expect(sql).toContain(`< ${DIST_MIN} ^ 2`);
  });
  it('lee filas de la base de datos con defensas', () => {
    const v = deFila({ user_id: 'u1', jugador: 'Ana', nombre: 'Escamia', x: '512.5', y: 300, nivel: 2, radio: 18, edificios: [{ t: 'casa', x: 510, y: 302, n: 2 }, null, { t: 'granja', x: 'mal' }] });
    expect(v).toMatchObject({ uid: 'u1', jugador: 'Ana', x: 512.5, nivel: 2, radio: 18 });
    expect(v!.edificios).toEqual([{ t: 'casa', x: 510, y: 302, n: 2 }]);
    const g = deFila({ user_id: 'u3', x: 1, y: 1, rot: 2, edificios: [{ t: 'casa', x: 1, y: 1, n: 1, r: 3 }, { t: 'casa', x: 4, y: 1, n: 1, r: 9 }] })!;
    expect([g.rot, g.edificios[0].r, g.edificios[1].r, v!.rot]).toEqual([2, 3, undefined, 0]);
    expect(deFila({ user_id: 'u2', x: 'nada', y: 1 })).toBeNull();
    expect(deFila({ x: 1, y: 1 })).toBeNull();
  });
  it('traduce el error del servidor', () => {
    expect(nombreDeError('ERA_DEMASIADO_CERCA:Villavapor')).toBe('Villavapor');
    expect(nombreDeError('otra cosa')).toBeNull();
  });
});
