import { describe, it, expect } from 'vitest';
import * as PP from './puntosParados';
import * as SAB from './arbolSaber';
import type { Consejo } from './consejoSaber';
const saber = (pd: number, nivel = 40) => Object.assign(SAB.nuevo(), { pd, nivel });
const pasa = (s: ReturnType<typeof saber>, seg: number) => { for (let i = 0; i < seg; i++) PP.tick(s, 1); };
describe('puntos del Árbol del Saber sin gastar (v0.99.534)', () => {
  it('hacen falta puntos y un rato sin gastarlos', () => {
    const poco = saber(38); pasa(poco, 2000); expect(PP.toca(poco)).toBe(false); // nivel 40: 13 por nivel
    const s = saber(39); pasa(s, PP.ESPERA_S - 1); expect(PP.toca(s)).toBe(false); pasa(s, 1); expect(PP.toca(s)).toBe(true);
  });
  it('al empezar no molesta: con los puntos de dos niveles no sale', () => { const s = saber(6, 3); pasa(s, 2000); expect(PP.toca(s)).toBe(false); });
  it('aprender algo o abrir el Árbol lo quita otro rato', () => {
    const s = saber(200); pasa(s, 600); s.ap.push('x'); pasa(s, 1); expect(PP.toca(s)).toBe(false); pasa(s, 600); expect(PP.toca(s)).toBe(true); PP.mirado(s); expect(PP.toca(s)).toBe(false);
  });
  it('«Ahora no» lo calla hasta tener la mitad más, también tras guardar y cargar', () => {
    let s = saber(200); pasa(s, 600); PP.callar(s); s = JSON.parse(JSON.stringify(s)); pasa(s, 5000); expect(PP.toca(s)).toBe(false); s.pd = 300; pasa(s, 600); expect(PP.toca(s)).toBe(true);
  });
  it('«Ahora no» no lo calla para siempre: si gasta y vuelve a juntar, sale', () => { const s = saber(200); pasa(s, 600); PP.callar(s); s.pd = 0; s.ap.push('x'); pasa(s, 1); s.pd = 60; pasa(s, 600); expect(PP.toca(s)).toBe(true); });
  it('gastarlos lo apaga al momento, y sin Árbol no falla', () => { const s = saber(200); pasa(s, 600); s.pd = 5; expect(PP.toca(s)).toBe(false); expect(PP.toca(undefined)).toBe(false); });
  it('solo cuenta lo que se puede aprender ya y sirve', () => {
    const c = (id: string, tema: Consejo['tema'], falta: string | null) => ({ id, tema, falta, porque: '', nota: 4 }); expect(PP.utiles([c('a', 'oro', 'Faltan 5'), c('b', 'otro', null), c('d', 'tropa', null)]).map((x) => x.id)).toEqual(['d']);
    expect(PP.utiles([{ ...c('m', 'mar', null), nota: 1 }])).toEqual([]); // barcos sin puerto
  });
});
