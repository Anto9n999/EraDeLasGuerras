import { describe, it, expect } from 'vitest';
import * as AH from './ahora';
import * as G from './guia';
import * as E from './economia';

const c = (id: string, peso: number) => ({ id, peso });
describe('qué hago ahora', () => {
  it('ordena por urgencia: hambre, prisa, grave, objetivo, avisos, peticiones e hito', () => {
    const l = [c('hito', AH.PESO.hito), c('obj', AH.PESO.objetivo), c('aviso', AH.pesoDe({ id: 'almacen', nivel: 'aviso' })), c('casas', AH.pesoDe({ id: 'vivienda', nivel: 'mal' })), c('conjura', AH.PESO.prisa), c('comida', AH.pesoDe({ id: 'comida', nivel: 'mal' })), c('recado', AH.PESO.peticion)];
    expect(AH.ordenar(l).map((x) => x.id)).toEqual(['comida', 'conjura', 'casas', 'obj', 'aviso', 'recado', 'hito']);
    expect(AH.cual(l, null)!.id).toBe('comida'); expect(AH.cual([], null)).toBeNull();
  });
  it('se respeta lo que elige el jugador hasta que se resuelve o llega algo nuevo con más prisa', () => {
    const obj = c('obj', 3), hito = c('hito', 6), casas = c('casas', 2), sel = { id: 'hito', habia: ['obj', 'casas', 'hito'] };
    expect(AH.cual([obj, casas, hito], sel)!.id).toBe('hito'); // ya estaba cuando eligió
    expect(AH.cual([obj, casas, hito, c('comida', 0)], sel)!.id).toBe('comida');
    expect(AH.cual([obj, c('nuevo', 5), hito], sel)!.id).toBe('hito'); // lo nuevo sin prisa no le quita la tarjeta
    expect(AH.cual([obj, casas], sel)!.id).toBe('casas');
  });
  it('cada problema lleva a un edificio que lo tiene, y si no hay ninguno al castillo', () => {
    const e = E.nuevaEconomia(); expect(AH.edificioDe('comida', e)).toBe('castillo');
    const ed = (id: number, tipo: E.TipoEd, asig: number) => ({ id, tipo, x: id * 5, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig }) as E.Edificio;
    e.edificios.push(ed(1, 'casa', 0), ed(2, 'granja', E.puestos(ed(2, 'granja', 0))), ed(3, 'granja', 0), ed(4, 'aserradero', 1));
    expect(AH.edificioDe('comida', e)).toBe(3); // la que tiene puestos vacíos
    expect(AH.edificioDe('vivienda', e)).toBe(1); expect(AH.edificioDe('lena', e)).toBe(4); expect(AH.edificioDe('servicios', e)).toBe(1); expect(AH.edificioDe('almacen', e)).toBe('castillo');
  });
  it('todo objetivo de la guía tiene sitio, menos fundar y el campamento (que lo busca el mapa)', () => {
    expect(G.PASOS.map((p) => p.id).filter((id) => !AH.LUGAR_OBJETIVO[id])).toEqual(['fundar', 'campamento']);
  });
  it('el atajo de problemas va de lo peor a lo menor y no cuenta obras ni puestos cerrados a mano', () => {
    const e = E.nuevaEconomia(), ed = (id: number, tipo: E.TipoEd, mas: Partial<E.Edificio> = {}) => ({ id, tipo, x: id * 5, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig: 1, ...mas }) as E.Edificio;
    e.edificios.push(ed(1, 'granja', { asig: 0 }), ed(2, 'granja', { asig: 0, tope: 0 }), ed(3, 'casa'), ed(4, 'aserradero'), ed(5, 'cantera'), ed(6, 'cantera', { obra: 9, asig: 0 })); e.fuegos = [5];
    expect(AH.conProblema(e, (b) => b.id === 3 || b.id === 6, () => true).map((x) => x.id)).toEqual([5, 3, 4, 1]);
    e.fuegos = []; expect(AH.conProblema(e, () => false).map((x) => x.que)).toEqual(['no tiene trabajadores']);
  });
  it('un almacén sin trabajadores guarda igual: no es un problema', () => {
    const e = E.nuevaEconomia(); e.edificios = [{ id: 1, tipo: 'almacen', x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig: 0 } as E.Edificio];
    expect(AH.conProblema(e, () => false)).toEqual([]);
    expect(AH.conProblema(e, () => true).map((x) => x.id)).toEqual([1]);
  });
});

describe('v0.99.535: la obra parada', () => {
  it('la de un adorno no tapa el objetivo ni los demás consejos; la de una granja, sí va primero', () => {
    expect(AH.pesoObra('parque')).toBeGreaterThan(AH.PESO.peticion); expect(AH.pesoObra('parque')).toBeLessThan(AH.PESO.hito); expect(AH.pesoObra('granja')).toBe(AH.PESO.prisa); expect(AH.pesoObra('plaza')).toBe(AH.PESO.prisa);
  });
});
