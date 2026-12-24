import main from '../main.ts?raw';
import * as CN from '../juego/ciudadesNpc';
import { PIEZAS_PROPIAS } from './ciudades';
import * as MV from '../juego/maravillas';
import * as AZ from '../juego/alcazar';
import { piezasDe } from './alcazarPiezas';
import { expect, test } from 'vitest';
import { modelos } from './modelos';
import { CASTILLO, MODELOS } from './vista';
import { DEF, type TipoEd } from '../juego/economia';
import { tam } from '../juego/huella';

test('cada edificio con vista 3D usa modelos que existen, y caben en las paletas', () => {
  const L = modelos(), hay = new Set(L.map((m) => m.n));
  expect(hay.size).toBe(L.length);
  for (const f of Object.values(MODELOS)) for (let era = 1; era <= 6; era++) for (let id = 0; id < 12; id++) for (const [m] of f(era, id, 1 + (id % 5)) ?? []) expect(hay.has(m), m).toBe(true);
  for (const l of Object.values(CASTILLO)) for (const [m] of l) expect(hay.has(m), m).toBe(true);
  for (const m of ['banco', 'flores', 'lena', 'tendedero', 'barriles', 'arbusto', 'macetas', 'secuoya2', 'arbol3', 'pino3', 'mata3', 'roca1', 'cascada', 'pareds12', 'paredc02', 'parede01', 'faldon', 'derrubio2', 'a_pino1', 'p_hierba0', 'f_arco1', 'obra22', 'obra32', 'obra54', 'obra64', 'obra33', 'obra43', 'mura1c', 'mura1b', 'mura1p', 'mura1t', 'mura2c', 'mura2b', 'mura2p', 'mura2t', 'mura3c', 'mura3b', 'mura3p', 'mura3t', 'mura4c', 'mura4b', 'mura4p', 'mura4t', 'mura5c', 'mura5b', 'mura5p', 'mura5t', 'mura6c', 'mura6b', 'mura6p', 'mura6t']) expect(hay.has(m), m).toBe(true);
});
test('toda la Era Tribal tiene modelo 3D, y andamio de su tamaño', () => {
  const hay = new Set(modelos().map((m) => m.n)), T = (Object.keys(DEF) as TipoEd[]).filter((t) => (DEF[t].era ?? 1) === 1 && !['aeropuerto', 'santuario_norte', 'pabellon_princesas', 'forja_ascenso'].includes(t)); // esos cuatro los abre un hallazgo lejano, no la aldea
  expect(T.length).toBe(25);
  for (const t of T) { expect(MODELOS[t]?.(1, 0, 1), t).toBeTruthy(); const [w, h] = tam({ tipo: t }, 0); expect(hay.has(`obra${w}${h}`), `${t} ${w}x${h}`).toBe(true); }
  const H = (Object.keys(DEF) as TipoEd[]).filter((t) => (DEF[t].era ?? 1) <= 2 && !['aeropuerto', 'santuario_norte', 'pabellon_princesas', 'forja_ascenso'].includes(t)); expect(H.length).toBeGreaterThan(100);
  for (const era of [3, 4, 5, 6]) for (const t of (Object.keys(DEF) as TipoEd[]).filter((t) => (DEF[t].era ?? 1) <= era)) { expect(MODELOS[t]?.(era, 0, 1), `${t} en la era ${era}`).toBeTruthy(); const [w, h] = tam({ tipo: t }, 0); expect(hay.has(`obra${w}${h}`), `${t} ${w}x${h}`).toBe(true); }
  for (const t of H) { expect(MODELOS[t]?.(2, 0, 1), t + ' del Hierro').toBeTruthy(); const [w, h] = tam({ tipo: t }, 0); expect(hay.has(`obra${w}${h}`), `${t} ${w}x${h}`).toBe(true); }
});
test('los sitios para explorar que pide main.ts tienen modelo', () => {
  const hay = new Set(modelos().map((m) => m.n));
  const piden = [...main.matchAll(/'(s_[a-z_]+[0-9]?)'/g)].map((m) => m[1]).flatMap((n) => (hay.has(n) ? [n] : [n + '0', n + '1'])); // los que acaban en número lo llevan aparte
  expect(piden.length).toBeGreaterThan(25);
  for (const n of piden) expect(hay.has(n) || n === 's_campamento0', n).toBe(true);
  for (const n of ['torre', 'estatua', 'arbolgigante', 'faro', 'arcoviejo', 'obelisco', 'descanso', 'atalaya', 'estatuarey', 'trono', 'guarida', 'mz_cripta', 'mz_templo', 'mz_forja', 'mz_nido', 'mz_cubil', 'campamento2', 'campamento3']) expect(hay.has('s_' + n), n).toBe(true);
});
test('cada reino, casa, tejado, edificio emblemático, maravilla y pieza de ciudad tiene modelo', () => {
  const hay = new Set(modelos().map((m) => m.n));
  for (const [f, e] of Object.entries(CN.ESTILOS)) { if (e.propio) { for (const c of PIEZAS_PROPIAS) expect(hay.has(`r_${e.propio}_${c}`), f + c).toBe(true); continue; } expect(hay.has('r_f_' + e.firma), f).toBe(true); for (const c of ['c0', 'c1', 'c2', 'c3', 'c4', 't', 'g', 'n']) expect(hay.has(`r_te_${e.tejado}_${c}`), f + c).toBe(true); }
  for (const t of Object.keys(MV.TIPOS)) expect(hay.has('r_m_' + t), t).toBe(true);
  for (const n of [0, 1, 2, 3, 4].map((v) => 'casa' + v).concat(['castillo', 'torreon', 'torre', 'torremad', 'puerta', 'rastrillo', 'taberna', 'mercado', 'templo', 'plaza', 'fiesta', 'puerto', 'barco', 'pozo', 'almiar', 'molino', 'hongo', 'ruina', 'escombro', 'cimiento', 'puertolibre', 'velas', 'paso', ...['muro', 'pali'].flatMap((m) => ['c', 'b', 'd'].map((x) => m + x))])) expect(hay.has('r_' + n), n).toBe(true);
  for (const [, m] of main.slice(main.indexOf('const ARBOL3')).split('\n')[0].matchAll(/'(a_[a-z]+)'/g)) expect(hay.has(m + '0') && hay.has(m + '1'), m).toBe(true);
});
test('el castillo modular tiene modelo para todas sus piezas, en cualquier combinación', () => {
  const hay = new Set(modelos().map((m) => m.n)), ids = [...AZ.IDS, 'n'], azarosa = (k: number) => { const v = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1; return v; };
  for (let s = 0; s < 40; s++) { const m = new Map<string, string>(); for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { const q = azarosa(s * 100 + y * 7 + x); if (q < 0.25) continue; const a = ids[Math.floor(q * 997) % ids.length]; m.set(x + ',' + y, a === 'j' ? 'j' : a.repeat(1 + (Math.floor(q * 7919) % 4))); }
    for (const [k, p] of m) { const [x, y] = k.split(',').map(Number); for (const [n] of piezasDe(x, y, p, (a, b) => m.get(a + ',' + b) ?? '')) { expect(hay.has(n), n).toBe(true); for (const v of ['v_', 'i_', 'e_', 'n_']) expect(hay.has(v + n), v + n).toBe(true); } } }
  expect(hay.has('n_k_porton') && hay.has('e_k_porton') && hay.has('i_k_porton') && hay.has('v_k_porton') && hay.has('k_porton')).toBe(true);
});
