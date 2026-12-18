import { describe, it, expect } from 'vitest';
import { FAUNA_NORTE, PLANTAS_NORTE } from './vidaPolar';
import { FAUNA, especieSalvaje } from './fauna';
import { PLANTAS, plantaEn } from './flora';
import { IDS_BP, DEF_BESTIARIO_POLAR, GRUPOS_BP, BOTIN_BP, FAMILIAS, esElite } from './bestiarioPolar';
import { DEFU } from './combate';
import { BOTIN_FAUNA, faunaPolarEn } from './faunaPolar';
import { T, BIOMAS_POLARES, VELOCIDAD, NOMBRE_TIPO, NUM_TIPOS } from '../mundo/mundo';

describe('v0.99.190 vida del continente helado', () => {
  it('unos 100 animales, 100 enemigos y 50 plantas nuevos, sin pisar a los de antes', () => {
    expect(Object.keys(FAUNA_NORTE).length).toBeGreaterThanOrEqual(100);
    expect(IDS_BP.length).toBe(100);
    expect(Object.keys(PLANTAS_NORTE).length).toBe(50);
    for (const id of Object.keys(FAUNA_NORTE)) expect((FAUNA as Record<string, { soloNorte?: boolean }>)[id].soloNorte, id).toBe(true);
    for (const id of Object.keys(PLANTAS_NORTE)) expect(PLANTAS[id].soloNorte, id).toBe(true);
    for (const t of IDS_BP) expect(DEFU[t].nombre).toBe(DEF_BESTIARIO_POLAR[t].nombre);
  });
  it('los animales y plantas del norte solo salen en el norte', () => {
    const norte = new Set<string>(), sur = new Set<string>();
    for (const t of [T.TUNDRA, T.TAIGA, ...BIOMAS_POLARES, T.MAR_HELADO]) for (let r = 0.001; r < 1; r += 0.003) {
      const a = especieSalvaje(t, r, true), b = especieSalvaje(t, r, false);
      if (a) norte.add(a); if (b) sur.add(b);
      const p = plantaEn(t, r, undefined, false); if (p) expect(PLANTAS[p].soloNorte, p).toBeFalsy();
    }
    for (const id of sur) expect((FAUNA as Record<string, { soloNorte?: boolean }>)[id].soloNorte, id).toBeFalsy();
    expect([...norte].filter((id) => id in FAUNA_NORTE).length).toBeGreaterThan(60);
  });
  it('cada bioma polar es transitable, tiene nombre y su propia vida', () => {
    expect(NOMBRE_TIPO.length).toBe(NUM_TIPOS); expect(VELOCIDAD.length).toBe(NUM_TIPOS);
    for (const t of BIOMAS_POLARES) {
      expect(VELOCIDAD[t]).toBeGreaterThan(0);
      expect(Object.values(FAUNA_NORTE).some((f) => f.terreno.includes(t)), NOMBRE_TIPO[t]).toBe(true);
      expect(Object.values(PLANTAS_NORTE).some((p) => p.terreno.includes(t)), NOMBRE_TIPO[t]).toBe(true);
    }
    for (const t of [T.GEISERES, T.TURBERA_HELADA, T.BOSQUE_ESCARCHA, T.AGUJAS_HIELO, T.ESTEPA_MAMUT]) expect(GRUPOS_BP[t]?.length).toBeGreaterThan(5);
  });
  it('cada enemigo vive en algún sitio, da botín y las élites son más duras y van escoltadas', () => {
    const vivos = new Set(Object.values(GRUPOS_BP).flatMap((l) => l!.map((g) => g.tipo)));
    for (const t of IDS_BP) {
      expect(vivos.has(t), t).toBe(true);
      expect(BOTIN_FAUNA[t].oro).toBeGreaterThan(0);
      expect(Object.keys(BOTIN_BP[t].mat).length).toBeGreaterThan(0);
    }
    for (const fam of Object.values(FAMILIAS)) {
      const el = fam.filter(esElite), tropa = fam.filter((t) => !esElite(t));
      expect(el.length).toBeGreaterThan(0);
      for (const e of el) expect(DEF_BESTIARIO_POLAR[e].vida).toBeGreaterThan(Math.max(...tropa.map((t) => DEF_BESTIARIO_POLAR[t].vida)));
    }
    const g = Object.values(GRUPOS_BP).flat().find((x) => x!.con)!;
    expect(g.n).toBe(1); expect(g.con!.n).toBeGreaterThan(0);
  });
  it('salen grupos del bestiario por el continente helado', () => {
    const tipoEn = (x: number, y: number) => (Math.floor(x / 40) % 2 ? T.GEISERES : T.TURBERA_HELADA) + 0 * y;
    const gs = faunaPolarEn(9000, -8000, 11000, -6000, tipoEn, () => true);
    expect(gs.length).toBeGreaterThan(10);
    expect(gs.some((g) => g.guardia.some((t) => (IDS_BP as string[]).includes(t)))).toBe(true);
  });
});
