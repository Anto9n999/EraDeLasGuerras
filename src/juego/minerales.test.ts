import { describe, it, expect } from 'vitest';
import * as MI from './minerales';
describe('100 minerales y picos', () => {
  it('hay 100, únicos, 10 por nivel', () => {
    expect(MI.IDS_MINERALES).toHaveLength(200); // v0.99.345: 100 compartidos + 100 exclusivos de zona (y 100 más en las cuevas de la Z5)
    expect(new Set(MI.IDS_MINERALES).size).toBe(200);
    expect(new Set(MI.IDS_MINERALES.map((i) => MI.MINERALES[i].nombre)).size).toBe(200);
    for (let t = 0; t < 10; t++) expect(MI.minerales(t)).toHaveLength(10);
    expect([1, 2, 3, 4].map((z) => MI.exclusivosDe(z).length)).toEqual([15, 25, 30, 30]);
    // cuanto más lejos la zona, más alto el nivel medio
    const media = (z: number) => MI.exclusivosDe(z).reduce((a, i) => a + MI.MINERALES[i].tier, 0) / MI.exclusivosDe(z).length;
    expect(media(1)).toBeLessThan(media(2)); expect(media(2)).toBeLessThan(media(3)); expect(media(3)).toBeLessThan(media(4));
  });
  it('las recetas de picos usan minerales que existen y del nivel anterior o inferior', () => {
    for (const p of MI.PICOS) for (const r of p.receta) { expect(MI.MINERALES[r.mineral!], r.mineral).toBeTruthy(); expect(MI.MINERALES[r.mineral!].tier, p.id).toBeLessThanOrEqual(p.nivel - 1); }
  });
  it('cada pico permite minar lo que necesita el siguiente', () => {
    for (const p of MI.PICOS.slice(1)) for (const r of p.receta) expect(MI.PICOS[MI.MINERALES[r.mineral!].tier].nivel).toBeLessThan(p.nivel);
  });
  it('como Minecraft: hace falta el pico adecuado', () => {
    const q = MI.nuevoEquipo();
    expect(MI.puedeMinar(q, 'granito')).toBe(true); expect(MI.puedeMinar(q, 'hierro')).toBe(false); expect(MI.textoPicar(q, 'granito')).toBe('Picar granito (E)'); expect(MI.textoPicar(q, 'hierro')).toContain('te falta un pico');
    q.minerales = { granito: 3, silex: 2 };
    expect(MI.motivoNoCraftear(q, 10, MI.PICOS[1])).toBeNull(); MI.craftear(q, MI.PICOS[1]);
    expect(MI.mejorPico(q).nivel).toBe(1); expect(MI.puedeMinar(q, 'carbon')).toBe(true); expect(MI.puedeMinar(q, 'hierro')).toBe(false);
    expect(MI.motivoNoCraftear(q, 10, MI.PICOS[2])).toContain('Te falta');
  });
  it('mineral más duro tarda más y el pico bueno acelera; el pico se rompe', () => {
    expect(MI.tiempoMinado('oro', MI.PICOS[5])).toBeGreaterThan(MI.tiempoMinado('arcilla', MI.PICOS[5]));
    expect(MI.tiempoMinado('hierro', MI.PICOS[4])).toBeLessThan(MI.tiempoMinado('hierro', MI.PICOS[3]));
    const q = MI.nuevoEquipo(); q.picos[1] = 1;
    expect(MI.gastar(q, MI.PICOS[1])).toBe(true); expect(q.picos[1]).toBeUndefined(); expect(MI.mejorPico(q).nivel).toBe(0);
  });
  it('primer mineral de cada tipo se avisa una vez', () => { const q = MI.nuevoEquipo(); expect(MI.dar(q, 'hierro')).toBe(true); expect(MI.dar(q, 'hierro')).toBe(false); });
});
