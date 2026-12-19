import { describe, it, expect } from 'vitest';
import * as MO from './modos';

const mem = (v: unknown) => ({ getItem: () => JSON.stringify(v) });
describe('modos de juego (v0.99.293)', () => {
  it('lee y valida la configuración guardada', () => {
    expect(MO.leerModo(mem(null))).toBeNull();
    expect(MO.leerModo(mem({ modo: 'raro' }))).toBeNull();
    expect(MO.leerModo(mem({ modo: 'mundial', mapa: 'procedural', semilla: 5 }))).toEqual(MO.MUNDIAL);
    expect(MO.leerModo(mem({ modo: 'solo', mapa: 'procedural' }))).toBeNull(); // procedural sin semilla
    expect(MO.leerModo(mem({ modo: 'solo', mapa: 'procedural', semilla: 77 }))).toEqual({ modo: 'solo', mapa: 'procedural', semilla: 77, partida: 'p77' });
    expect(MO.leerModo(mem({ modo: 'privado', mapa: 'actual', semilla: 0, sala: 'abc' }))).toBeNull(); // código malo
    expect(MO.leerModo(mem({ modo: 'privado', mapa: 'actual', semilla: 0, sala: 'ABCD23', anfitrion: true }))?.anfitrion).toBe(true);
  });
  it('cada modo usa su semilla, su guardado y su red', () => {
    const solo = { modo: 'solo', mapa: 'actual', semilla: 0 } as MO.ConfigModo;
    const proc = { modo: 'solo', mapa: 'procedural', semilla: 99 } as MO.ConfigModo;
    const priv = { modo: 'privado', mapa: 'procedural', semilla: 5, sala: 'QWERTY' } as MO.ConfigModo;
    expect(MO.semillaDe(null, 123, 1)).toBe(123);
    expect(MO.semillaDe(MO.MUNDIAL, 123, 1)).toBe(123);
    expect(MO.semillaDe(solo, 123, 1)).toBe(1);
    expect(MO.semillaDe(proc, 123, 1)).toBe(99);
    expect(new Set([MO.sufijoGuardado(MO.MUNDIAL), MO.sufijoGuardado(solo), MO.sufijoGuardado(proc), MO.sufijoGuardado(priv)]).size).toBe(4);
    expect(MO.sufijoGuardado(null)).toBe('');
    expect(MO.salaRed(solo)).toBeNull();
    expect(MO.salaRed(MO.MUNDIAL)).toBeUndefined();
    expect(MO.salaRed(priv)).toBe('eradelasguerras-priv-QWERTY');
    expect(MO.usaMundoCompartido(priv)).toBe(false);
    expect(MO.necesitaCuenta(solo)).toBe(false);
    expect(MO.necesitaCuenta(priv)).toBe(true);
  });
  it('varias partidas de Un jugador, cada una con su mapa y su guardado (v0.99.294)', () => {
    const a = { id: 'r1', nombre: 'A', mapa: 'actual', semilla: 0, creada: 1 } as MO.PartidaSolo, b = { id: 'r2', nombre: 'B', mapa: 'procedural', semilla: 55, creada: 2 } as MO.PartidaSolo;
    const l = MO.leerPartidas(mem([a, b]), [{ id: 'actual', nombre: 'Antigua', mapa: 'actual', semilla: 0, creada: 0 }]);
    expect(l.map((p) => p.id)).toEqual(['r2', 'r1', 'actual']);
    const ca = MO.configDePartida(a), cb = MO.configDePartida(b);
    expect(MO.sufijoGuardado(ca)).not.toBe(MO.sufijoGuardado(cb));
    expect(MO.semillaDe(ca, 9, 1)).toBe(1); expect(MO.semillaDe(cb, 9, 1)).toBe(55);
    expect(MO.sufijoGuardado({ modo: 'solo', mapa: 'actual', semilla: 0 })).toBe('solo.actual'); // las de antes
    expect(MO.leerModo(mem(cb))).toEqual(cb);
    expect(MO.motivoNoNuevaPartida(l, ' ')).not.toBeNull();
    expect(MO.motivoNoNuevaPartida(Array(MO.MAX_PARTIDAS).fill(a), 'x')).not.toBeNull();
    expect(MO.motivoNoNuevaPartida(l, 'Nueva')).toBeNull();
    expect(MO.nuevoIdPartida(Date.now())).toMatch(/^[a-z0-9]{1,24}$/);
  });
  it('códigos de sala legibles', () => {
    for (let i = 0; i < 50; i++) expect(MO.codigoValido(MO.nuevoCodigo())).toBe(true);
    expect(MO.limpiarCodigo(' ab-cd 23x ')).toBe('ABCD23');
    expect(MO.codigoValido('ABCD0O')).toBe(false);
  });
  it('lista de amigos vista desde cada jugador', () => {
    const l: MO.Amistad[] = [{ de: 'yo', a: 'ana', estado: 'aceptada' }, { de: 'luis', a: 'yo', estado: 'pendiente' }, { de: 'yo', a: 'eva', estado: 'pendiente' }, { de: 'x', a: 'z', estado: 'aceptada' }];
    expect(MO.vistaAmigos(l, 'yo')).toEqual([{ uid: 'luis', estado: 'me-pide' }, { uid: 'ana', estado: 'amigo' }, { uid: 'eva', estado: 'le-pedi' }]);
  });
});
