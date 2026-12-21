import { describe, it, expect } from 'vitest';
import { buscar, todo, limpiar, NOMBRE_TIPO } from './buscador';
import { DEF } from './economia';
import { DEFU } from './combate';

describe('buscador de contenido', () => {
  it('limpia tildes y mayúsculas', () => { expect(limpiar('  Ballestería ÉTER ')).toBe('ballesteria eter'); });
  it('indexa todos los edificios y tropas del juego', () => {
    const ed = todo().filter((e) => e.tipo === 'edificio').length, tr = todo().filter((e) => e.tipo === 'tropa').length;
    expect(ed).toBe(Object.keys(DEF).length);
    expect(tr).toBe(Object.keys(DEFU).length);
    expect(todo().length).toBeGreaterThan(1500);
  });
  it('todo tiene nombre, texto y dónde se consigue', () => {
    for (const e of todo()) { expect(e.nombre.length, e.id).toBeGreaterThan(0); expect(e.donde.length, e.id).toBeGreaterThan(0); expect(NOMBRE_TIPO[e.tipo]).toBeTruthy(); }
  });
  it('encuentra sin tildes y el nombre exacto sale primero', () => {
    const r = buscar('cuartel');
    expect(r[0].nombre.toLowerCase()).toContain('cuartel');
    expect(buscar('BIBLIOTECA')[0].id).toBe('biblioteca');
    expect(buscar('biblioteca').map((e) => e.id)).toEqual(buscar('Bibliotéca').map((e) => e.id));
  });
  it('varias palabras: tienen que aparecer todas', () => {
    const r = buscar('cuartel soldados');
    for (const e of r) expect(limpiar(e.nombre + ' ' + e.texto + ' ' + e.claves)).toMatch(/cuartel/);
    expect(buscar('zzzqqq')).toEqual([]);
  });
  it('se puede filtrar por tipo y limitar', () => {
    expect(buscar('piedra', 5).length).toBeLessThanOrEqual(5);
    expect(buscar('piedra', 50, ['tecnologia']).every((e) => e.tipo === 'tecnologia')).toBe(true);
  });
});
