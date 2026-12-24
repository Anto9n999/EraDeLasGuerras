// Efectos de combate: (1) TODO lo del juego tiene su efecto, asignado a propósito; (2) ningún dibujo sale recortado.
import { describe, expect, it } from 'vitest';
import { DEFU } from '../juego/combate';
import { PIEZAS_REY, RAREZAS_ARS, colorMat } from '../juego/arsenalRey';
import { TIPOS_GUERRA, GOLPE_BASE, type IdTipoGuerra } from '../juego/armasGuerra';
import { ORDEN_ESTADOS } from '../juego/estadosAlterados';
import { ATAQUES, REPERTORIO, type IdAtaque } from '../juego/ataquesJefe';
import { CLASES, type IdClase } from '../juego/clasesRey';
import { CALIDADES as CAL_MAZ, TIPOS_MAZ } from '../juego/armasMazmorra';
import { CLANES, PAPELES } from '../juego/hordas';
import * as T from './tablas';
import * as F from './formas';
import { Trama, rampaDe } from './trama';

const V3: F.Vista = { ux: 22, uy: 16.5, vx: -22, vy: 15.5 }, V2 = F.VISTA_PLANA, V3b: F.Vista = { ux: -16, uy: 16.5, vx: -16, vy: -16 };
const claves = (o: object) => Object.keys(o);

describe('cada cosa del juego tiene su efecto', () => {
  it('todas las armas del Rey: gesto, calidad y remate de cada efecto', () => {
    const faltan: string[] = [];
    for (const p of PIEZAS_REY) if (p.hueco === 'arma') { if (!T.gestoArma(p.tipo)) faltan.push(p.id); if (!T.CALIDADES[p.rareza]) faltan.push(p.id + ' calidad'); for (const e of p.efectos ?? []) if (!T.REMATE[e]) faltan.push(p.id + ' ' + e); }
    expect(faltan).toEqual([]); expect(claves(TIPOS_GUERRA).filter((t) => !T.gestoArma(t))).toEqual([]);
  });
  it('las armas que disparan dicen qué proyectil sueltan', () => {
    for (const [t, d] of Object.entries(TIPOS_GUERRA)) if (d.g.forma === 'disparo') expect(T.gestoArma(t)!.proy, t).toBeTruthy();
    for (const g of Object.values(T.GESTO_ARMA)) if (g.proy) expect(T.PROY[g.proy]).toBeTruthy();
  });
  it('cada calidad se ve mejor que la anterior', () => {
    expect(T.CALIDADES.length).toBe(RAREZAS_ARS.length);
    for (let i = 1; i < T.CALIDADES.length; i++) { const a = T.CALIDADES[i - 1], b = T.CALIDADES[i]; expect(b.dura).toBeGreaterThan(a.dura); expect(b.dibujos).toBeGreaterThan(a.dibujos); expect(b.grueso).toBeGreaterThan(a.grueso); expect(b.chispas).toBeGreaterThan(a.chispas); expect(b.remate).toBeGreaterThan(a.remate); }
  });
  it('estados, clases, armas de mazmorra y defensas', () => {
    for (const e of ORDEN_ESTADOS) expect(T.ESTADO[e], e).toBeTruthy();
    for (const c of claves(CLASES)) expect(T.ESPECIAL[c as IdClase], c).toBeTruthy(); expect(new Set(Object.values(T.ESPECIAL).map((e) => e.que)).size).toBe(claves(CLASES).length);
    for (const t of claves(TIPOS_MAZ)) expect(T.RELIQUIA[t as keyof typeof T.RELIQUIA], t).toBeTruthy(); expect(CAL_MAZ.length).toBe(T.CALIDADES.length);
    for (const t of Object.values(T.TORRE)) if (t.proy) expect(T.PROY[t.proy]).toBeTruthy();
  });
  it('todas las unidades (tropas, vehículos, bestias, enemigos y jefes): ataque propio, sin usar el de reserva', () => {
    const faltan: string[] = []; for (const [k, d] of Object.entries(DEFU)) { const p = T.perfil(k, d); if (p.falta) faltan.push(`${k}: ${p.falta}`); if (d.distancia && !p.lejos) faltan.push(k + ': proyectil'); if (!T.MATERIA[p.hecho] || !T.RAMPA[p.elem]) faltan.push(k + ': material o elemento'); }
    expect(faltan).toEqual([]);
  });
  it('clanes y papeles de la horda', () => { for (const c of CLANES) expect(T.CLAN[c.id], c.id).toBeTruthy(); for (const p of PAPELES) expect(T.PAPEL[p.id], p.id).toBeTruthy(); expect(new Set(Object.values(T.CLAN)).size).toBe(CLANES.length); });
  it('los ataques avisados de los jefes y su muerte', () => {
    for (const a of claves(ATAQUES)) expect(T.ATAQUE_JEFE[a as IdAtaque], a).toBeTruthy(); expect(new Set(Object.values(T.ATAQUE_JEFE).map((a) => a.golpe)).size).toBe(claves(ATAQUES).length);
    for (const f of claves(REPERTORIO)) expect(T.MUERTE_JEFE[f as keyof typeof T.MUERTE_JEFE], f).toBeTruthy();
  });
  it('el motor sabe a quién dispara cada uno: solo hay nombres conocidos en las defensas', () => { for (const de of ['torre', 'canon', 'tesla', 'ballesta', 'barco', 'trampa']) expect(T.TORRE[de as keyof typeof T.TORRE], de).toBeTruthy(); });
});

/** dibuja y comprueba: nada perdido fuera de la hoja y margen vacío alrededor donde haya contorno */
const mal: string[] = []; let hechos = 0; const crecen: Record<string, number> = {};
function mira(que: string, t: Trama) { hechos++; if (t.fuera) mal.push(`${que}: ${t.fuera}`); if (t.crecidos) { const k = que.split(' ')[0]; crecen[k] = (crecen[k] ?? 0) + 1; } }
const PASOS = [0, 0.04, 0.12, 0.2, 0.3, 0.42, 0.55, 0.7, 0.85, 0.97, 1];
const DIRS = [0, 0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6];

describe('ningún efecto sale recortado', () => {
  const fin = () => { const m = mal.splice(0); expect(m.slice(0, 20)).toEqual([]); };
  it('la hoja crece sola, también al rellenar y con el contorno', () => {
    const t = new Trama(0, 0, 3, 3); t.p(40, -25, 7); expect(t.lee(40, -25)).toBe(7); t.pinta((x, y) => (Math.hypot(x, y) < 30 ? 9 : 0)); expect(t.lee(-29, 0)).toBe(9); expect(t.lee(0, 29)).toBe(9); t.contorno(5); expect(t.lee(-30, 0)).toBe(5); expect(t.lee(41, -25)).toBe(5); expect(t.fuera).toBe(0);
    t.p(5000, 0, 1); expect(t.fuera).toBe(1); // solo se pierde lo imposible, y se cuenta
  });
  it('armas: todos los tipos, calidades y elementos', () => {
    const R = rampaDe(colorMat('acero').color, '#ffffff'), els: (T.Elem | undefined)[] = [undefined, ...(claves(T.RAMPA) as T.Elem[])];
    let n = 0; for (const [tipo, gesto] of Object.entries(T.GESTO_ARMA)) for (let cal = 0; cal < 6; cal++) for (const e of cal === 5 || tipo === 'espada_larga' || tipo === 'pica' ? els : [els[n % els.length]]) { n++;
      const g = TIPOS_GUERRA[tipo as IdTipoGuerra]?.g ?? GOLPE_BASE; for (const p of [PASOS[n % 11], 0.42]) mira(`arma ${tipo} ${cal} ${e} ${p}`, F.tajo(n % 5 ? V3 : V2, { forma: g.forma, alcance: g.alcance * 1.12, min: g.min, ancho: g.ancho, dir: DIRS[n % 8], espejo: n % 2 > 0, gesto, cal, R, E: T.RAMPA[e ?? 'fisico'], elem: e, hayElem: !!e }, p, n % 13)); }
    fin();
  }, 600000);
  it('especiales de las clases', () => { for (const [k, e] of Object.entries(T.ESPECIAL)) for (const V of [V3, V2, V3b]) for (const d of [0, 2.4, 4.8]) for (const p of PASOS) mira(`especial ${k} ${p}`, F.especial(e.que, V, d, CLASES[k as IdClase].especial.golpe.alcance, p, Math.floor(p * 12), T.RAMPA[e.elem])); fin(); }, 600000);
  it('proyectiles, bocas, uniones y llegadas', () => {
    for (const q of claves(T.PROY) as T.Proy[]) for (let c = 0; c < 6; c++) for (const d of DIRS) mira(`proyectil ${q} ${c}`, F.proyectil(q, Math.cos(d), Math.sin(d), c * 3 + 1, T.RAMPA.fuego, c));
    for (const q of ['cuerda', 'fogonazo', 'canon', 'vapor', 'eter', 'aliento', 'mano']) for (let c = 0; c < 6; c++) for (const p of PASOS) { const t = new Trama(-20, -20, 20, 20); F.boca(t, q, 0, 0, 0.8, -0.6, p, T.RAMPA.fisico, T.RAMPA.eter, c); mira(`boca ${q} ${c}`, t.contorno(1)); }
    for (const q of ['rayo', 'haz', 'lengua', 'cadena'] as const) for (let c = 0; c < 6; c++) for (const [x, y] of [[160, -40], [-90, 120], [3, 2]]) for (const p of PASOS) mira(`union ${q} ${c}`, F.union(q, x, y, p, Math.floor(p * 9), T.RAMPA.rayo, c));
    for (const q of ['clavada', 'chispa', 'explosion', 'salpica', 'elemento', 'polvo'] as const) for (const S of [6, 14, 30, 60]) for (let s = 0; s < 4; s++) for (const p of PASOS) mira(`llegada ${q} ${S}`, F.llegada(q, p, 3, S, T.RAMPA.fuego, s)); fin();
  }, 600000);
  it('impactos, estados y auras', () => {
    for (const m of claves(T.MATERIA) as T.Materia[]) for (const cr of [false, true]) for (let s = 0; s < 4; s++) for (const p of PASOS) mira(`impacto ${m}`, F.impacto(m, p, s, 14 + s * 16, s / 3, cr, s, Math.cos(s * 2), Math.sin(s * 2)));
    for (const r of new Set([...Object.values(T.REMATE), ...Object.values(T.ESTADO)].map((x) => x.remate))) for (const k of [0.6, 1, 1.5]) for (let s = 0; s < 4; s++) for (const p of PASOS) mira(`remate ${r}`, F.remate(r, T.RAMPA.fuego, p, Math.floor(p * 9), 16 + s * 18, k, s, Math.cos(s * 1.7), Math.sin(s * 1.7)));
    for (const a of [...Object.values(T.ESTADO).map((e) => e.aura), 'furia', 'piedra', 'brillo']) for (const S of [12, 22, 40, 70]) for (let i = 0; i < 8; i++) mira(`aura ${a}`, F.aura(a, i, S, S * 0.8, T.RAMPA.frio)); fin();
  }, 600000);
  it('enemigos, jefes, muertes y gestos', () => {
    const gs = new Set<T.Garra>(); for (const [k, d] of Object.entries(DEFU)) gs.add(T.perfil(k, d).cerca); for (const g of gs) for (const ta of [1, 1.5, 2.4]) for (const d of DIRS) for (const p of PASOS) mira(`ataque ${g}`, F.garra(g, p, Math.floor(p * 9), Math.cos(d), Math.sin(d), T.RAMPA.veneno, ta, d > 3 ? V3 : V2));
    for (const a of Object.values(T.ATAQUE_JEFE)) for (const r of [0.8, 1.6, 3.2]) for (const p of PASOS) mira(`golpazo ${a.golpe}`, F.golpazo(a.golpe, r < 1 ? V2 : V3, r, p, Math.floor(p * 14), T.RAMPA[a.elem ?? 'fuego'], 2, 1));
    for (const r of [0.8, 2.2, 5]) for (const p of PASOS) mira('aviso', F.aviso(V3, r, p, 3, T.RAMPA.fuego));
    for (const m of Object.values(T.MUERTE_JEFE)) for (const S of [24, 44, 90]) for (let s = 0; s < 3; s++) for (const p of PASOS) mira(`muerte_jefe ${m.trozos}`, F.muerteJefe(p, Math.floor(p * 18), S, T.RAMPA[m.elem], m.trozos, s));
    for (const m of claves(T.MATERIA) as T.Materia[]) for (const S of [12, 24, 60]) for (const p of PASOS) mira(`muerte ${m}`, F.muerte(p, 1, S, T.RAMPA.sombra, m, 1));
    for (const g of claves(T.GESTO) as T.Gesto[]) for (const d of DIRS) for (const p of PASOS) mira(`gesto ${g}`, F.gesto(g, p, Math.floor(p * 9), Math.cos(d), Math.sin(d), T.RAMPA[T.GESTO[g]], V3)); for (const n of ['7', '128', '99999']) for (const p of PASOS) mira('cifra', F.cifra(n, p)); for (let s = 0; s < 3; s++) for (const p of PASOS) mira('pinchos', F.pinchos(V3, 1.8, p, 3, s)); fin();
    if ((globalThis as { process?: { env: Record<string, string> } }).process?.env.EFECTOS_INFORME) console.log(hechos, JSON.stringify(crecen)); expect(hechos).toBeGreaterThan(5000);
  }, 600000);
});
