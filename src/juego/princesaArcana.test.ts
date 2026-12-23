import { describe, it, expect } from 'vitest';
import * as PA from './princesaArcana';
import * as CRT from './cortejo';
import { HISTORIAS } from './historias';
import { DEFU } from './combate';
import { muestra, PRADO_UNI, GLACIAR_ROSA, T, enPradoUni, enGlaciarRosa } from '../mundo/mundo';

describe('princesa arcana (v0.99.332)', () => {
  it('es la mejor esposa: sus bonos superan a los de cualquier otra', () => {
    for (const [o, d] of Object.entries(CRT.DEF)) if (o !== PA.ORIGEN) for (const k of ['prod', 'oro', 'ataque'] as const) expect(PA.BONO[k]!).toBeGreaterThanOrEqual(d.bono[k] ?? 0);
  });
  it('sus bestias existen en combate', () => { for (const t of Object.keys(PA.DEF_ARCANA)) expect(DEFU[t as keyof typeof DEFU]).toBeTruthy(); });
  it('guardar y cargar no pierde nada (la cita no se guarda)', () => {
    const e = PA.nuevoPA(); e.libre = true; e.hecho.montura = true; e.guaridas.hielo = 3; e.cita = { t: 40 };
    const n = PA.normalizarPA(JSON.parse(JSON.stringify(e)));
    expect(n.libre).toBe(true); expect(n.hecho.montura).toBe(true); expect(n.guaridas.hielo).toBe(3); expect(n.cita).toBeNull();
    expect(PA.normalizarPA(null).libre).toBe(false);
  });
  it('su celda solo se abre con la Ciudadela tomada, 1 princesa polar y 4 de la zona 3', () => {
    const z3 = [...PA.PRINCESAS_Z3], e = PA.nuevoPA(), n = PA.cuentaSello(z3.slice(0, 4), ['norte_escarcha', 'pueblo']);
    expect(n).toEqual({ polar: 1, z3: 4 }); expect(PA.abrirCelda(e, n)).toBe(false); e.caida = true;
    expect(PA.abrirCelda(e, PA.cuentaSello(z3.slice(0, 3).concat(['marfil', 'jade'] as never[]), ['norte_escarcha']))).toBe(false);
    expect(PA.abrirCelda(e, PA.cuentaSello(z3, ['pueblo']))).toBe(false);
    expect(PA.normalizarPA(JSON.parse(JSON.stringify(e))).caida).toBe(true);
    expect(PA.abrirCelda(e, n)).toBe(true); expect(e.libre).toBe(true); expect(PA.abrirCelda(e, n)).toBe(false);
  });
  it('las princesas de la zona 3 son las de las historias de los reinos', () => {
    expect(Object.values(HISTORIAS).filter((h) => h.origen === 'reino').map((h) => h.id).sort()).toEqual([...PA.PRINCESAS_Z3].sort());
  });
  it('vencer guaridas: cacería, corazón y alicornio', () => {
    const e = PA.nuevoPA(); e.libre = true;
    expect(PA.vencer(e, 'arcana:hielo:3')).toBe('hielo'); expect(e.guaridas.hielo).toBe(1);
    expect(PA.vencer(e, 'arcana:coloso')).toBe('corazon'); expect(e.corazon).toBe(true);
    e.alicornio = { x: 1, y: 1, hasta: 9e12 }; expect(PA.vencer(e, 'arcana:alicornio:5')).toBe('alicornio'); expect(e.hecho.montura).toBe(true); expect(e.alicornio).toBeNull();
    expect(PA.vencer(e, 'topo:1')).toBeNull();
  });
  it('el alicornio solo aparece en el prado, si ella lo pide, y muy rara vez', () => {
    const e = PA.nuevoPA();
    expect(PA.tiradaAlicornio(e, true, 0, 0)).toBe(false); e.libre = true;
    expect(PA.tiradaAlicornio(e, false, 0, 0)).toBe(false);
    expect(PA.tiradaAlicornio(e, true, 0, 0.01)).toBe(true);
    expect(PA.tiradaAlicornio(e, true, 0, 0.5)).toBe(false);
    expect(PA.PROB_ALICORNIO).toBeLessThan(0.05);
  });
  it('la cita: cuenta dentro del glaciar y se estropea con intrusos o si ella sufre daño', () => {
    const e = PA.nuevoPA(); e.cita = { t: 0 };
    expect(PA.tickCita(e, 10, false, false, false)).toBeNull(); expect(e.cita!.t).toBe(0);
    PA.tickCita(e, 10, true, false, false); expect(e.cita!.t).toBe(10);
    expect(PA.tickCita(e, 1, true, true, false)).toBe('intruso'); expect(e.cita).toBeNull();
    e.cita = { t: 0 }; expect(PA.tickCita(e, 1, true, false, true)).toBe('herida');
    e.cita = { t: 0 }; expect(PA.tickCita(e, PA.CITA_T, true, false, false)).toBe('hecha'); expect(e.hecho.cita).toBe(true);
  });
  it('los retos de entrega piden de todo y la boda espera a los seis caprichos', () => {
    const e = PA.nuevoPA(); e.libre = true;
    const c: PA.CtxPA = { mineral: () => 0, mat: () => 0, item: () => 0, oro: 0 };
    const mins = Array.from({ length: 20 }, (_, i) => ({ id: 'm' + i, nombre: 'M' + i, bioma: 'b' + i, rareza: 4 }));
    const rs = PA.renglones(e, 'corona', c, mins, (x) => x, (x) => x); expect(rs.length).toBe(20);
    expect(PA.puedeEntregar(e, 'corona', rs)).toBeTruthy();
    expect(PA.puedeEntregar(e, 'corona', PA.renglones(e, 'corona', { ...c, mineral: () => 9 }, mins, (x) => x, (x) => x))).toBeNull();
    const co = CRT.nuevaCorte(); co.arcana = e;
    expect(CRT.casarArcana(co)).toBeNull();
    for (const k of PA.CAPRICHOS) e.hecho[k] = true;
    expect(CRT.casarArcana(co)?.nombre).toBe(PA.NOMBRE); expect(CRT.casada(co, PA.ORIGEN)).toBe(true);
    expect(CRT.normalizarCorte(JSON.parse(JSON.stringify(co))).esposas.some((x) => x.origen === PA.ORIGEN)).toBe(true);
  });
  it('los dos biomas únicos están en el sur, pegados, y solo existen ahí', () => {
    let p = 0, g = 0;
    for (let i = 0; i < 60; i++) { const a = i * 0.7, r = (i % 6) * 40; if (muestra(PRADO_UNI.x + Math.cos(a) * r, PRADO_UNI.y + Math.sin(a) * r).tipo === T.PRADO_UNICORNIO) p++; if (muestra(GLACIAR_ROSA.x + Math.cos(a) * r, GLACIAR_ROSA.y + Math.sin(a) * r).tipo === T.HIELO_ROSA) g++; }
    expect(p).toBeGreaterThan(40); expect(g).toBeGreaterThan(40);
    expect(Math.hypot(PRADO_UNI.x - GLACIAR_ROSA.x, PRADO_UNI.y - GLACIAR_ROSA.y)).toBeLessThan(PRADO_UNI.r + GLACIAR_ROSA.r + 20);
    for (const [x, y] of [[10000, 40000], [50000, 41000], [30000, 36000], [8000, 8000]]) { expect(enPradoUni(x, y)).toBe(false); expect(enGlaciarRosa(x, y)).toBe(false); }
  });
  it('guaridas deterministas dentro de cada bioma', () => {
    const ok = () => true, a = PA.guaridas({ prado: PRADO_UNI, hielo: GLACIAR_ROSA }, ok), b = PA.guaridas({ prado: PRADO_UNI, hielo: GLACIAR_ROSA }, ok);
    expect(a).toEqual(b); expect(a.filter((x) => x.bioma === 'hielo').length).toBe(PA.N_GUARIDAS.hielo);
    expect(PA.N_GUARIDAS.hielo).toBeGreaterThanOrEqual(PA.CACERIA.hielo); expect(PA.N_GUARIDAS.prado).toBeGreaterThanOrEqual(PA.CACERIA.prado);
  });
});
