import { describe, it, expect } from 'vitest';
import * as V from './vida';
import * as SO from './sociedad';
import * as E from './economia';

describe('horario por horas (v0.67)', () => {
  it('sin rejilla sigue igual que antes', () => {
    const h = { ...V.HORARIO_INI };
    expect(V.horasDe(h).length).toBe(24);
    expect(V.horasTrabajo(h)).toBe(13);
    expect(V.bloques(h, 'sueno')).toBe(1);
  });
  it('pintar una hora cambia la fase y el resumen', () => {
    const h = { ...V.HORARIO_INI };
    V.pintarHora(h, 12, 'comida');
    expect(V.faseDe(12.5, h)).toBe('comida');
    expect(V.horasTrabajo(h)).toBe(12);
    V.pintarHora(h, 14, 'sueno');
    expect(h.sueno).toBe(9);
    expect(V.bloques(h, 'sueno')).toBe(2);
  });
  it('las plantillas son de 24 horas y el ánimo premia comer a su hora y castiga dormir a trozos', () => {
    for (const p of Object.values(V.PLANTILLAS)) expect(p.horas.length).toBe(24);
    const so = SO.nuevaSociedad(), e = E.nuevaEconomia();
    V.PLANTILLAS.normal.horas.forEach((f, i) => V.pintarHora(so.horario, i, f));
    const bien = SO.causas(so, e).find((c) => c.texto.startsWith('Comen a su hora'));
    expect(bien?.valor).toBe(5);
    V.pintarHora(so.horario, 6, 'trabajo'); V.pintarHora(so.horario, 12, 'trabajo');
    V.pintarHora(so.horario, 14, 'sueno');
    const cs = SO.causas(so, e);
    expect(cs.some((c) => c.texto.startsWith('Comen a deshoras'))).toBe(true);
    expect(cs.find((c) => c.texto.startsWith('Duermen a trozos'))!.valor).toBe(-5);
    const copia = SO.normalizar(JSON.parse(JSON.stringify(so)));
    expect(copia.horario.horas).toEqual(so.horario.horas);
  });
});
