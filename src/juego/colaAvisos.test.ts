import { describe, it, expect } from 'vitest';
import { ColaAvisos, clasificar, duracion, soloLibro, TOPE_COLA, CADUCA } from './colaAvisos';

describe('cola de avisos', () => {
  it('lo urgente pasa delante y lo malo antes que lo bueno', () => {
    const c = new ColaAvisos();
    c.meter(clasificar('Llega el otoño.', '', 0)); c.meter(clasificar('Tu reino sube al nivel 2', 'bien', 0)); c.meter(clasificar('¡Sin madera! Las casas pasan frío.', 'mal', 0));
    c.meter(clasificar('¡Han prendido fuego a la granja!', 'mal', 0));
    expect([1, 2, 3, 4].map(() => c.sacar(1)!.texto[0] + '')).toEqual(['¡', '¡', 'T', 'L']); expect(c.sacar(1)).toBeUndefined();
  });
  it('ataques, incendios y el Rey son urgentes; las buenas noticias de guerra, no', () => {
    for (const t of ['¡Horda a la vista! Llega por el norte', 'Suena la campana: los vecinos corren a sus casas.', 'El Rey ha caído en combate.']) expect(clasificar(t, 'mal', 0).clase, t).toBe('urgente');
    expect(clasificar('¡La horda ha sido rechazada!', 'bien', 0).clase).toBe('normal');
  });
  it('lo que contesta a un clic sale al momento', () => {
    expect(clasificar('Hecho', 'bien', 0, true).clase).toBe('respuesta'); expect(clasificar('No tienes recursos suficientes.', 'mal', 0).clase).toBe('respuesta');
  });
  it('junta los del mismo tipo', () => {
    const c = new ColaAvisos();
    for (const x of ['Comida', 'Trabajo', 'Agua']) c.meter(clasificar(`${x}: ¡arreglado!`, 'bien', 0));
    expect(c.cola).toHaveLength(1); expect(c.sacar(1)!.texto).toBe('Arreglado: Comida, Trabajo y Agua.');
    for (const x of ['Lunas rojas: Ya puede salir la luna roja.', 'Traiciones: Ya puede haber traiciones.']) c.meter(clasificar(x, '', 0)); expect(c.sacar(1)!.texto).toBe('Desde ahora: Lunas rojas y Traiciones.');
    c.meter(clasificar('Nuevo: Mochila — Lo que llevas.', 'bien', 0)); expect(c.sacar(1)!.texto).toBe('Nuevo: Mochila — Lo que llevas.');
  });
  it('lo corriente del Libro no interrumpe; lo raro sí', () => {
    expect(soloLibro('Descubierto: Vaca')).toBe(true); expect(soloLibro('Descubierto: Colibrí (Poco común)')).toBe(true); expect(soloLibro('Descubierto: Fénix (Legendario)')).toBe(false); expect(soloLibro('Llega el otoño')).toBe(false);
  });
  it('no crece sin fin, caduca y da tiempo a leer', () => {
    const c = new ColaAvisos(); for (let i = 0; i < 20; i++) c.meter(clasificar('Aviso ' + i, i === 0 ? 'mal' : '', 0));
    expect(c.cola).toHaveLength(TOPE_COLA); expect(c.cola[0].texto).toBe('Aviso 0'); expect(c.sacar(CADUCA + 1)).toBeUndefined();
    expect(duracion(clasificar('x'.repeat(100), '', 0))).toBeGreaterThan(6);
  });
});
