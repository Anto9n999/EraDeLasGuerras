import { describe, it, expect } from 'vitest';
import * as VJ from './viajes';
const L = { clave: 'c:draconis', nombre: 'Draconia Magna', x: 20497, y: 12302 }, c: VJ.CtxViaje = { x: 8160, y: 8247, ySup: 40000, oro: 999, muerto: false, navegando: false, pelea: false, atacan: false, anunciada: false, dentro: false };
describe('v0.99.499: viajar con guía', () => {
  it('se puede en calma, y no peleando, con la horda anunciada o encima, dentro de algún sitio, muerto o navegando', () => {
    const v = VJ.nuevo(); expect(VJ.motivoNo(v, L, 250, c)).toBeNull();
    for (const k of ['muerto', 'navegando', 'pelea', 'atacan', 'anunciada', 'dentro'] as const) expect(VJ.motivoNo(v, L, 250, { ...c, [k]: true }), k).not.toBeNull();
    expect(VJ.motivoNo(v, L, 250, { ...c, oro: 200 })).toMatch(/250 de oro/); expect(VJ.motivoNo(v, { ...L, x: 8400, y: 8247 }, 5, c)).toMatch(/cerca/);
  });
  it('hay que descansar entre viajes, y a tierras nuevas (norte, cuevas, Poniente) se llega la primera vez por su pie', () => {
    const v = VJ.nuevo(); v.espera = 170; expect(VJ.motivoNo(v, L, 0, c)).toMatch(/espera 3 min/); expect(VJ.motivoNo(v, { ...L, clave: 'casa' }, 0, c)).toBeNull(); /* H072: a casa se vuelve siempre */ v.espera = 0;
    for (const [x, y, z] of [[9000, -900, 'norte'], [800, 45696, 'cuevas'], [-900, 9000, 'poniente']] as const) {
      expect(VJ.zona(x, y, 40000)).toBe(z); expect(VJ.motivoNo(v, { ...L, x, y }, 0, c)).toMatch(/primera vez/); v.zonas[z] = 1; expect(VJ.motivoNo(v, { ...L, x, y }, 0, c)).toBeNull();
    }
  });
  it('volver a casa es gratis y a donde ya has estado, la mitad', () => { expect(VJ.coste(24000, false, false)).toBe(480); expect(VJ.coste(24000, true, false)).toBe(240); expect(VJ.coste(24000, true, true)).toBe(0); });
  it('recuerda los últimos sitios sin repetir, y una partida vieja (sin viajes) carga bien', () => {
    const v = VJ.normalizar(undefined); expect(v).toEqual(VJ.nuevo()); for (let i = 0; i < 14; i++) VJ.anotar(v, { ...L, clave: 'k' + (i % 12) });
    expect(v.sitios.length).toBe(VJ.MAX_SITIOS); expect(v.sitios[0].clave).toBe('k1'); expect(new Set(v.sitios.map((s) => s.clave)).size).toBe(VJ.MAX_SITIOS);
    expect(VJ.normalizar({ sitios: [null, { clave: 1 }] as never, espera: 1e9 })).toEqual({ ...VJ.nuevo(), espera: VJ.DESCANSO });
  });
});
