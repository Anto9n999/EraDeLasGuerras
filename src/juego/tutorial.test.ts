import { describe, it, expect } from 'vitest';
import * as TU from './tutorial';
const base = (): TU.CtxTut => ({ movido: 0, eligiendo: false, ciudad: false, menuConstruir: false, dlgFundar: false, colocando: null, tiene: {}, panelAbierto: false, asignados: false, dialogos: {}, caminos: false, modoAerea: false, calle: false, piezas: {}, movil: false });
describe('tutorial guiado', () => {
  it('empieza por mover al Rey y avanza al caminar', () => {
    const e = TU.nuevoTut(), c = base();
    expect(TU.actual(e, c)?.id).toBe('mover');
    c.movido = 6; TU.avanzar(e, c); expect(TU.actual(e, c)?.id).toBe('elegir');
  });
  it('salta pasos ya cumplidos y se detiene en los manuales', () => {
    const e = TU.nuevoTut(), c = { ...base(), movido: 9, ciudad: true };
    TU.avanzar(e, c); expect(TU.actual(e, c)?.id).toBe('recursos'); // manual
    TU.siguiente(e); TU.avanzar(e, c); expect(TU.actual(e, c)?.id).toBe('calle'); // v0.99.7: primero una calle
    TU.avanzar(e, { ...c, calle: true }); expect(TU.actual(e, { ...c, calle: true })?.id).toBe('construir');
  });
  it('el foco de los edificios depende de si el menú está abierto', () => {
    const casa = TU.NUCLEO.find((p) => p.id === 'casa')!;
    expect(casa.foco!(base())).toBe('#b-construir');
    expect(casa.foco!({ ...base(), menuConstruir: true })).toBe('[data-ed="casa"]');
  });
  it('recorre todo el núcleo hasta el final', () => {
    const e = TU.nuevoTut(); const c = { ...base(), movido: 9, ciudad: true, menuConstruir: true, panelAbierto: true, asignados: true, tiene: { casa: true, granja: true, aserradero: true } };
    for (let i = 0; i < 6; i++) { TU.avanzar(e, c); const p = TU.actual(e, c); if (p?.manual) TU.siguiente(e); }
    expect(TU.nucleoTerminado(e)).toBe(true);
  });
  it('tras el núcleo enseña cada menú al desbloquearse, uno a uno', () => {
    const e = { ...TU.nuevoTut(), paso: TU.NUCLEO.length }, c = { ...base(), piezas: { mochila: 1 as const, rey: 1 as const } };
    expect(TU.actual(e, c)?.id).toBe('mochila');
    c.dialogos = { mochila: true }; TU.avanzar(e, c); expect(TU.actual(e, c)?.id).toBe('rey');
    c.dialogos = { mochila: true, rey: true }; TU.avanzar(e, c); expect(TU.actual(e, c)).toBeNull();
  });
  it('saltar y repetir', () => {
    const e = TU.nuevoTut(); TU.saltar(e); expect(TU.actual(e, base())).toBeNull();
    TU.repetir(e); expect(TU.actual(e, base())?.id).toBe('mover');
  });
});
