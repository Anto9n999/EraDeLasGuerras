import { describe, it, expect } from 'vitest';
import * as PZ from './plazaMayor';
describe('plaza mayor que crece', () => {
  it('piezas y efectos según lo que pasa', () => {
    const vacia = PZ.piezas({ hordas: 0, mercado: false, fiesta: false, detenidos: 0, vencidas: 0 });
    expect(PZ.efectos(vacia)).toEqual({ animo: 0, oro: 0, crimenMin: 0 });
    const llena = PZ.piezas({ hordas: 45, mercado: true, fiesta: true, detenidos: 9, vencidas: 1 });
    expect(llena.estatuas).toBe(3);
    expect(PZ.efectos(llena)).toEqual({ animo: 10, oro: 0.04, crimenMin: 1.5 });
    expect(PZ.texto(llena).length).toBe(4);
  });
});
