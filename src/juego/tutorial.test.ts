import { describe, it, expect } from 'vitest';
import * as TU from './tutorial';
const base = (): TU.CtxTut => ({ movido: 0, eligiendo: false, ciudad: false, menuConstruir: false, dlgFundar: false, colocando: null, tiene: {}, panelAbierto: false, panelVisto: null, dialogos: {}, caminos: false, modoAerea: false, calle: false, piezas: {}, movil: false });
describe('tutorial guiado', () => {
  it('son siete pasos: sitio, calle, cerrar las calles, casa, granja, madera y cuartel (I061)', () => {
    expect(TU.NUCLEO.map((p) => p.id)).toEqual(['fundar', 'calle', 'cerrar', 'casa', 'granja', 'aserradero', 'cuartel']);
    expect(TU.NUCLEO.some((p) => p.manual)).toBe(false); // ninguno espera a que se pulse «Entendido»
  });
  it('empieza por el sitio y avanza al fundar; salta los pasos ya cumplidos', () => {
    const e = TU.nuevoTut(), c = base(), p = TU.actual(e, c)!;
    expect(p.id).toBe('fundar'); expect(p.foco!(c)).toBe('#b-elegir'); expect(p.texto(false, c)).toMatch(/Elegir sitio/);
    expect(p.foco!({ ...c, eligiendo: true })).toBe('#colocar-castillo');
    TU.avanzar(e, { ...c, ciudad: true }); expect(TU.actual(e, c)?.id).toBe('calle');
    TU.avanzar(e, { ...c, ciudad: true, calle: true, tiene: { casa: true } }); expect(TU.actual(e, c)?.id).toBe('granja');
  });
  it('una partida guardada con el tutorial largo sigue por el paso que le toca', () => {
    const v = (paso: number) => TU.ponerAlDia({ paso, saltado: false, vistos: { mochila: 1 } });
    expect([0, 2, 4, 6, 9, 11, 12, 13].map((n) => v(n).paso)).toEqual([0, 0, 1, 3, 4, 5, 7, 7]);
    expect(v(13).vistos).toEqual({ mochila: 1, 'p:recursos': 1, 'p:trabajadores': 1 }); expect(TU.nucleoTerminado(v(13))).toBe(true);
    expect(TU.ponerAlDia({ paso: 3, saltado: true, vistos: {}, v: 3 })).toEqual({ paso: 3, saltado: true, vistos: {}, v: 3 });
  });
  it('la guardada con el tutorial de seis pasos no retrocede ni se salta ninguno', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((paso) => TU.ponerAlDia({ paso, saltado: false, vistos: {}, v: 2 }).paso)).toEqual([0, 1, 3, 4, 5, 6, 7]);
  });
  it('tras la calle pide cerrar la barra de calles, señala su botón y sigue con la casa en cuanto se cierra', () => {
    const e = { ...TU.nuevoTut(), paso: 1 }, c = { ...base(), ciudad: true, calle: true, caminos: true };
    TU.avanzar(e, c); const p = TU.actual(e, c)!; expect(p.id).toBe('cerrar'); expect(p.foco!(c)).toBe('#bt-salir'); expect(p.texto(true, c)).not.toMatch(/Esc/);
    TU.avanzar(e, c); expect(TU.actual(e, c)?.id).toBe('cerrar'); // no se pasa solo mientras siga abierta
    TU.avanzar(e, { ...c, caminos: false }); expect(TU.actual(e, c)?.id).toBe('casa');
  });
  it('si la barra ya está cerrada (al volver a cargar), va directo a la casa', () => {
    const e = { ...TU.nuevoTut(), paso: 1 }, c = { ...base(), ciudad: true, calle: true }; TU.avanzar(e, c); expect(TU.actual(e, c)?.id).toBe('casa');
  });
  it('señala siempre el edificio (si la tira está cerrada, la interfaz señala su categoría)', () => {
    const casa = TU.NUCLEO.find((p) => p.id === 'casa')!;
    expect(casa.foco!(base())).toBe('[data-ed="casa"]');
  });
  it('recorre todo el núcleo hasta el final', () => {
    const e = TU.nuevoTut(); TU.avanzar(e, { ...base(), ciudad: true, calle: true, tiene: { casa: true, granja: true, aserradero: true, cuartel: true } });
    expect(TU.nucleoTerminado(e)).toBe(true);
  });
  it('tras el núcleo enseña cada menú al desbloquearse, uno a uno', () => {
    const e = { ...TU.nuevoTut(), paso: TU.NUCLEO.length }, c = { ...base(), piezas: { mochila: 1 as const, rey: 1 as const } };
    expect(TU.actual(e, c)?.id).toBe('mochila');
    c.dialogos = { mochila: true }; TU.avanzar(e, c); expect(TU.actual(e, c)?.id).toBe('rey');
    c.dialogos = { mochila: true, rey: true }; TU.avanzar(e, c); expect(TU.actual(e, c)).toBeNull();
  });
  it('con el edificio ya elegido se trabaja en el mapa: no se vuelve a señalar su botón', () => {
    for (const id of ['casa', 'granja', 'aserradero', 'cuartel']) {
      const p = TU.NUCLEO.find((q) => q.id === id)!, c = { ...base(), colocando: id };
      expect(p.foco!(c)).toBeNull(); expect(p.mapa!(c)).toBe(true); expect(p.texto(false, c)).toMatch(/calle/);
      expect(p.foco!(base())).toBe(`[data-ed="${id}"]`);
    }
  });
  it('v0.99.494 (H003): mientras se acaban las obras no manda a un botón que aún no existe', () => {
    const n = (t: string) => ({ casa: 'Casa', granja: 'Granja', aserradero: 'Aserradero' })[t] ?? t, pide = ['casa', 'granja', 'aserradero'];
    const eds = [{ tipo: 'casa', obra: 0, obraTotal: 10 }, { tipo: 'granja', obra: 6, obraTotal: 10 }, { tipo: 'aserradero', obra: 10, obraTotal: 10 }];
    const espera = TU.obrasAntes(eds, pide, n); expect(espera).toBe('Granja (40 %) y Aserradero (en cola)');
    const p = TU.NUCLEO.find((q) => q.id === 'cuartel')!, c = { ...base(), esperaCuartel: espera };
    expect(p.texto(false, c)).toContain('Granja (40 %)'); expect(p.foco!(c)).toBeNull(); expect(p.mapa!(c)).toBe(true);
    expect(TU.obrasAntes(eds.map((b) => ({ ...b, obra: 0 })), pide, n)).toBeNull(); expect(p.foco!({ ...base(), esperaCuartel: null })).toContain('cuartel');
  });
  it('el cuartel no se señala mientras no se pueda pagar: dice qué falta y deja jugar', () => {
    const p = TU.NUCLEO.find((q) => q.id === 'cuartel')!, c = { ...base(), faltaCuartel: '40 de madera' };
    expect(p.foco!(c)).toBeNull(); expect(p.mapa!(c)).toBe(true); expect(p.texto(false, c)).toContain('40 de madera');
  });
  it('E118: con los campos de la granja a medias, la tarjeta habla de ellos y no los tapa', () => {
    const p = TU.NUCLEO.find((q) => q.id === 'granja')!, c = { ...base(), tiene: { granja: true }, eligeCampos: true };
    expect(p.hecho(c)).toBe(false); expect(p.mapa!(c)).toBe(true); expect(p.foco!(c)).toContain('#barra-campos'); expect(p.texto(false, c)).toContain('Llenar solo');
    expect(p.hecho({ ...c, eligeCampos: false })).toBe(true);
  });
  it('el paso del aserradero no acaba hasta que tiene árboles, y dice qué pulsar', () => {
    const p = TU.NUCLEO.find((q) => q.id === 'aserradero')!, c = (sinArboles: TU.CtxTut['sinArboles']) => ({ ...base(), tiene: { aserradero: true }, sinArboles });
    for (const [q, foco, txt] of [['elegir', '#bca-llenar', /Llenar solo/], ['plantar', '#bca-plantar', /Plantar/], ['cerrada', null, /Elegir parcelas/]] as const) { expect(p.hecho(c(q))).toBe(false); expect(p.foco!(c(q))).toBe(foco); expect(p.texto(true, c(q))).toMatch(txt); }
    expect(p.hecho(c(null))).toBe(true);
  });
  it('saltar y repetir', () => {
    const e = TU.nuevoTut(); TU.saltar(e); expect(TU.actual(e, base())).toBeNull();
    TU.repetir(e); expect(TU.actual(e, base())?.id).toBe('fundar');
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
  it('v0.99.499 (H050): con la calle llena dice que hay que alargarla, y trazando no oscurece el mapa; las presentaciones se pueden cerrar con «Entendido»', () => {
    const p = TU.NUCLEO.find((x) => x.id === 'cuartel')!, c = { ...base(), ciudad: true, calle: true, sinHueco: true, colocando: 'cuartel' };
    expect(p.texto(true, c)).toMatch(/no cabe.*Alárgala/); expect(p.foco!(c)).toBe('#b-caminos');
    const t = { ...c, colocando: null, caminos: true }; expect(p.mapa!(t)).toBe(true); expect(p.foco!(t)).toBe('#bt-plan'); expect(p.texto(true, t).length).toBeLessThan(80);
    for (const i of TU.ORDEN_INTROS) expect(TU.INTROS[i]!.entendido!(c), i).toBe(true);
  });
});
