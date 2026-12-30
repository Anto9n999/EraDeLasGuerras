import { describe, it, expect } from 'vitest';
import { ColaAvisos, clasificar, duracion, soloLibro, soloLista, resumir, normalizarHistoria, TOPE_COLA, CADUCA, CADUCA_MAL, TOPE_HISTORIA } from './colaAvisos';

import * as CA from './colaAvisos';
import * as TRG from './tregua';
import { DEJA_GUARNICION } from './historias';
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
    expect(soloLista('Amanece: 3 criaturas de la noche vuelven a esconderse.')).toBe(true); expect(soloLista('Cae la noche: se acercan 2 lobos.')).toBe(false);
  });
  it('en plena horda solo salen las malas noticias; las demás esperan sin caducar', () => {
    const c = new ColaAvisos(); c.meter(clasificar('Tu Rey sube a nivel 3', 'bien', 0)); c.meter(clasificar('¡Sin madera!', 'mal', 0));
    expect(c.sacar(1, false, true)!.texto).toBe('¡Sin madera!'); expect(c.sacar(CADUCA + 40, false, true)).toBeUndefined(); expect(c.sacar(CADUCA + 41)!.texto).toBe('Tu Rey sube a nivel 3');
  });
  it('no crece sin fin, caduca y da tiempo a leer', () => {
    const c = new ColaAvisos(); for (let i = 0; i < 20; i++) c.meter(clasificar('Aviso ' + i, i === 0 ? 'mal' : '', 0));
    expect(c.cola).toHaveLength(TOPE_COLA); expect(c.cola[0].texto).toBe('Aviso 0'); expect(c.sinVer).toBe(20 - TOPE_COLA);
    expect(c.sacar(CADUCA + 1)!.texto).toBe('Aviso 0'); expect(c.sinVer).toBe(19); c.meter(clasificar('¡Sin madera!', 'mal', 0)); expect(c.sacar(CADUCA_MAL + 1)).toBeUndefined();
    expect(duracion(clasificar('x'.repeat(100), '', 0))).toBeGreaterThan(6);
  });
  it('la lista junta lo repetido y se guarda con la partida', () => {
    const c = new ColaAvisos(); for (const [i, x] of ['A', 'B', 'A', 'A'].entries()) c.anotar({ texto: x, tipo: '', t: i });
    expect(c.historia).toEqual([{ texto: 'A', tipo: '', t: 3, n: 3 }, { texto: 'B', tipo: '', t: 1 }]); expect(normalizarHistoria(JSON.parse(JSON.stringify(c.historia)))).toEqual(c.historia);
    expect(normalizarHistoria(undefined)).toEqual([]); expect(normalizarHistoria([null, { texto: 1 }, ...Array(90).fill({ texto: 'x', tipo: 'raro', t: 1 })])).toHaveLength(TOPE_HISTORIA);
  });
  it('lo largo se resume por frases', () => {
    expect(resumir('Corto.')).toBe('Corto.'); const t = resumir(`Una frase que dice lo importante de verdad ahora mismo. ${'palabra '.repeat(30)}`); expect(t).toBe('Una frase que dice lo importante de verdad ahora mismo. …');
    expect(resumir('palabra '.repeat(30)).length).toBeLessThan(134);
  });
});
describe('avisos de la familia', () => {
  it('una boda sale antes que lo corriente y no se cae de la cola llena', () => {
    const c = new ColaAvisos(); c.meter(clasificar('El Rey se casa con Marta.', 'bien', 0));
    for (let i = 0; i < 12; i++) c.meter(clasificar(`Aviso malo ${i}`, 'mal', 1));
    expect(c.sacar(100)?.texto).toContain('se casa');
  });
});
describe('v0.99.499 (H054): los avisos que explican una regla no se cortan', () => {
  const a = (t: string) => CA.clasificar(t, 'bien', 0), sale = (t: string) => CA.resumir(t, CA.cabe(a(t)));
  it('la tregua y los capítulos lejanos salen enteros; lo demás, resumido como siempre', () => {
    let t = ''; const tr = TRG.nueva(), c = { hechos: {}, capituloLejos: true, asaltoEspera: false, x: 9, y: 9, dist: 5000, radio: 20, pelea: false, horda: { proxima: 900, oleada: 3 }, atacan: false }; t = TRG.tick(tr, c, 1).aviso!;
    expect(sale(t)).toBe(t); expect(sale(`Engranajes y Cenizas · capítulo 5: «El juicio». ${DEJA_GUARNICION}`)).toContain('Deja tropa y torres en casa'); expect(CA.duracion(a(t))).toBeGreaterThan(9);
    const l = 'Una frase cualquiera que se alarga. '.repeat(8); expect(sale(l).length).toBeLessThan(134); expect(CA.duracion(a(l))).toBeLessThanOrEqual(9);
  });
  it('v0.99.526: lo del castillo sale urgente y entero', () => { for (const t of ['Tu castillo ha estado a punto de caer. El enemigo se retira, pero solo por esta vez: la próxima, si cae, se acaba la partida. Entrena soldados y levanta torres.', 'Atacan tu ciudad y estás lejos. Si cae el castillo, pierdes el reino: el guía te lleva a casa gratis, en Imperios, «Historias».']) { const a = CA.clasificar(t, 'mal', 0); expect(a.clase).toBe('urgente'); expect(CA.cabe(a)).toBeGreaterThan(t.length); } });
  it('H088: volver cerca de casa con la horda encima sale enseguida y entero', () => { const a = CA.clasificar('El Rey ya está cerca de casa y la tregua se para: la próxima horda llega en 2 min. Y el ataque de la historia, en unos 2 min.', 'mal', 0); expect(a.clase).toBe('urgente'); expect(CA.cabe(a)).toBeGreaterThan(a.texto.length); });
});
