import { describe, it, expect } from 'vitest';
import * as TU from './tutorial';
const base = (): TU.CtxTut => ({ movido: 0, eligiendo: false, ciudad: false, menuConstruir: false, dlgFundar: false, colocando: null, tiene: {}, panelAbierto: false, panelVisto: null, dialogos: {}, caminos: false, modoAerea: false, calle: false, piezas: {}, movil: false });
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
  it('señala siempre el edificio (si la tira está cerrada, la interfaz señala su categoría)', () => {
    const casa = TU.NUCLEO.find((p) => p.id === 'casa')!;
    expect(casa.foco!(base())).toBe('[data-ed="casa"]');
  });
  it('recorre todo el núcleo hasta el final', () => {
    const e = TU.nuevoTut(); const c = { ...base(), movido: 9, ciudad: true, menuConstruir: true, tiene: { casa: true, granja: true, aserradero: true } };
    for (let i = 0; i < 6; i++) { TU.avanzar(e, { ...c, panelVisto: TU.NUCLEO[e.paso]?.id ?? null }); // en cada paso, el jugador abre el panel que se le pide y lo cierra
 const p = TU.actual(e, c); if (p?.manual) TU.siguiente(e); }
    expect(TU.nucleoTerminado(e)).toBe(true);
  });
  it('tras el núcleo enseña cada menú al desbloquearse, uno a uno', () => {
    const e = { ...TU.nuevoTut(), paso: TU.NUCLEO.length }, c = { ...base(), piezas: { mochila: 1 as const, rey: 1 as const } };
    expect(TU.actual(e, c)?.id).toBe('mochila');
    c.dialogos = { mochila: true }; TU.avanzar(e, c); expect(TU.actual(e, c)?.id).toBe('rey');
    c.dialogos = { mochila: true, rey: true }; TU.avanzar(e, c); expect(TU.actual(e, c)).toBeNull();
  });
  it('con el edificio ya elegido se trabaja en el mapa: no se vuelve a señalar su botón', () => {
    for (const id of ['granja', 'aserradero']) {
      const p = TU.NUCLEO.find((q) => q.id === id)!, c = { ...base(), colocando: id };
      expect(p.foco!(c)).toBeNull(); expect(p.mapa!(c)).toBe(true); expect(p.texto(false, c)).toMatch(/calle/);
      expect(p.foco!(base())).toBe(`[data-ed="${id}"]`);
    }
  });
  it('el paso del aserradero no acaba hasta que tiene árboles, y dice qué pulsar', () => {
    const p = TU.NUCLEO.find((q) => q.id === 'aserradero')!, c = (sinArboles: TU.CtxTut['sinArboles']) => ({ ...base(), tiene: { aserradero: true }, sinArboles });
    for (const [q, foco, txt] of [['elegir', '#bca-llenar', /Llenar solo/], ['plantar', '#bca-plantar', /Plantar/], ['cerrada', null, /Elegir parcelas/]] as const) { expect(p.hecho(c(q))).toBe(false); expect(p.foco!(c(q))).toBe(foco); expect(p.texto(true, c(q))).toMatch(txt); }
    expect(p.hecho(c(null))).toBe(true);
  });
  it('los pasos del panel y de los trabajadores esperan a que se lea el panel', () => {
    for (const id of ['panel', 'trabajadores']) {
      const paso = TU.NUCLEO.findIndex((q) => q.id === id), e = { ...TU.nuevoTut(), paso }, c = { ...base(), tiene: { casa: true, granja: true } }, abierto = { ...c, panelAbierto: true };
      TU.avanzar(e, c); expect(e.paso).toBe(paso); TU.avanzar(e, abierto); expect(e.paso).toBe(paso); // se está leyendo
      expect(TU.NUCLEO[paso].foco!(abierto)).toBe('#panel-ed'); expect(TU.NUCLEO[paso].entendido!(abierto)).toBe(true);
      TU.avanzar(e, { ...c, panelVisto: id }); expect(e.paso).toBeGreaterThan(paso);
    }
    expect(TU.NUCLEO.find((q) => q.id === 'trabajadores')!.entendido!({ ...base(), granjaEnObras: true })).toBe(false);
  });
  it('saltar y repetir', () => {
    const e = TU.nuevoTut(); TU.saltar(e); expect(TU.actual(e, base())).toBeNull();
    TU.repetir(e); expect(TU.actual(e, base())?.id).toBe('mover');
  });
  it('la tarjeta no tapa lo que señala, en ninguna pantalla', () => {
    const caja = { w: 340, h: 210 };
    for (const vista of [{ w: 1440, h: 810 }, { w: 1024, h: 600 }, { w: 844, h: 390 }]) for (const r of [{ left: vista.w / 2 - 215, top: vista.h / 2 - 125, width: 430, height: 250 }, { left: 20, top: vista.h - 70, width: 80, height: 60 }, { left: vista.w - 90, top: 4, width: 80, height: 40 }]) {
      const [x, y] = TU.sitioCaja(caja, vista, r);
      if (vista.w - r.width < 2 * caja.w && r.height > 100 && vista.h - r.height < 2 * caja.h) continue; // no cabe por ningún lado
      expect(x < r.left + r.width && x + caja.w > r.left && y < r.top + r.height && y + caja.h > r.top).toBe(false);
      expect(x).toBeGreaterThanOrEqual(0); expect(x + caja.w).toBeLessThanOrEqual(vista.w); expect(y).toBeGreaterThanOrEqual(0); expect(y + caja.h).toBeLessThanOrEqual(vista.h);
    }
  });
  it('al fundar se trabaja sobre el mapa y, con la ventana abierta, el texto habla del nombre', () => {
    const p = TU.NUCLEO.find((q) => q.id === 'fundar')!, c = { ...base(), eligiendo: true };
    expect(p.mapa!(c)).toBe(true); expect(p.texto(false, c)).toMatch(/clic/);
    expect(p.mapa!({ ...c, dlgFundar: true })).toBe(false); expect(p.texto(false, { ...c, dlgFundar: true })).toMatch(/nombre/);
  });
});
