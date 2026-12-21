import { describe, it, expect } from 'vitest';
import * as R from './rutasComerciales';
import * as CO from './comercio';

const k = (o: Partial<CO.Caravana> = {}): CO.Caravana => ({ id: 1, de: 'a', para: 'b', deNombre: 'A', paraNombre: 'B', x0: 0, y0: 0, x1: 100, y1: 0, salida: 0, llegada: 100000, carga: { oro: 1000 }, asaltada: false, ...o });

describe('rutas comerciales', () => {
  it('valida y limita las rutas', () => {
    expect(R.motivoNoRuta([], 'b', 'oro', 100, 10, 'a')).toBeNull();
    expect(R.motivoNoRuta([], 'a', 'oro', 100, 10, 'a')).toMatch(/otro rey/);
    expect(R.motivoNoRuta([], 'b', 'oro', 0, 10, 'a')).toMatch(/Cantidad/);
    expect(R.motivoNoRuta([], 'b', 'eter', 5, 10, 'a')).toMatch(/Recurso/);
    expect(R.motivoNoRuta([], 'b', 'oro', 9999, 10, 'a')).toMatch(/como mucho/);
    expect(R.motivoNoRuta([], 'b', 'oro', 100, 7, 'a')).toMatch(/Intervalo/);
    const tres = [1, 2, 3].map((i) => R.nuevaRuta('u' + i, 'U', 'oro', 10, 10, 0));
    expect(R.motivoNoRuta(tres, 'z', 'oro', 10, 10, 'a')).toMatch(/3 rutas/);
    expect(R.motivoNoRuta([R.nuevaRuta('b', 'B', 'oro', 10, 10, 0)], 'b', 'oro', 10, 10, 'a')).toMatch(/Ya tienes una ruta/);
  });
  it('envía cuando toca, hay sitio y hay recursos', () => {
    const r = R.nuevaRuta('b', 'B', 'oro', 100, 10, 1000);
    const rec = { oro: 500 };
    expect(R.rutaQueToca([r], 1000 + 9 * 60000, rec, 0)).toBeNull();
    expect(R.rutaQueToca([r], 1000 + 10 * 60000, rec, 0)).toBe(r);
    expect(R.rutaQueToca([r], 1000 + 10 * 60000, rec, 3)).toBeNull();
    expect(R.rutaQueToca([r], 1000 + 10 * 60000, { oro: 50 }, 0)).toBeNull();
    expect(R.faltaRuta(r, 1000 + 4 * 60000)).toBe(6 * 60000);
  });
  it('la más atrasada va primero', () => {
    const a = R.nuevaRuta('b', 'B', 'oro', 10, 10, 5000), b = R.nuevaRuta('c', 'C', 'oro', 10, 10, 1000);
    expect(R.rutaQueToca([a, b], 1e9, { oro: 100 }, 0)).toBe(b);
  });
  it('limpia datos corruptos', () => {
    expect(R.limpiarRutas('x')).toEqual([]);
    const l = R.limpiarRutas([{ destino: 'b', recurso: 'oro', cantidad: 50, cadaMin: 10, ultimo: 3 }, { destino: 'b', recurso: 'nada', cantidad: 5, cadaMin: 10 }, { destino: 'c', recurso: 'oro', cantidad: -4, cadaMin: 10 }]);
    expect(l.length).toBe(1);
    expect(l[0].id).toBe('b:oro');
  });
});

describe('escolta de caravanas', () => {
  const rey = { x: 50, y: 0 }, ahora = 50000; // la caravana va por x = 50
  it('la escolta cobra el 10 % y baja el asalto a un cuarto', () => {
    expect(CO.pagoEscolta({ oro: 1000, madera: 15, piedra: 5 })).toEqual({ oro: 100, madera: 1 });
    expect(CO.parteAsalto(k())).toBe(0.5);
    expect(CO.parteAsalto(k({ escolta: 'z' }))).toBe(0.25);
  });
  it('quién puede escoltar', () => {
    expect(CO.motivoNoEscoltar(k(), 'z', rey, ahora, false)).toBeNull();
    expect(CO.motivoNoEscoltar(k(), 'a', rey, ahora, false)).toMatch(/tu caravana/);
    expect(CO.motivoNoEscoltar(k({ escolta: 'y' }), 'z', rey, ahora, false)).toMatch(/Ya tiene escolta/);
    expect(CO.motivoNoEscoltar(k({ escolta: 'z' }), 'z', rey, ahora, false)).toMatch(/Ya la escoltas/);
    expect(CO.motivoNoEscoltar(k({ asaltada: true }), 'z', rey, ahora, false)).toMatch(/asaltada/);
    expect(CO.motivoNoEscoltar(k(), 'z', rey, ahora, true)).toMatch(/otra caravana/);
    expect(CO.motivoNoEscoltar(k(), 'z', { x: 0, y: 0 }, ahora, false)).toMatch(/Acércate/);
    expect(CO.motivoNoEscoltar(k(), 'z', rey, 200000, false)).toMatch(/llegado/);
  });
  it('el escolta no puede asaltar lo que escolta', () => {
    expect(CO.motivoNoAsaltarCaravana(k({ escolta: 'z' }), 'z', rey, ahora, () => false)).toMatch(/escoltas/);
    expect(CO.motivoNoAsaltarCaravana(k({ escolta: 'y' }), 'z', rey, ahora, () => false)).toBeNull();
  });
});
