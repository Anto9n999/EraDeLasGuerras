import { expect, test } from 'vitest';
import { modelos } from './modelos';
import { CASTILLO, MODELOS } from './vista';
import { DEF, type TipoEd } from '../juego/economia';
import { tam } from '../juego/huella';

test('cada edificio con vista 3D usa modelos que existen, y caben en las paletas', () => {
  const L = modelos(), hay = new Set(L.map((m) => m.n));
  expect(hay.size).toBe(L.length);
  for (const f of Object.values(MODELOS)) for (let era = 1; era <= 5; era++) for (let id = 0; id < 12; id++) for (const [m] of f(era, id) ?? []) expect(hay.has(m), m).toBe(true);
  for (const l of Object.values(CASTILLO)) for (const [m] of l) expect(hay.has(m), m).toBe(true);
  for (const m of ['banco', 'flores', 'lena', 'tendedero', 'barriles', 'arbusto', 'macetas', 'secuoya2', 'arbol3', 'pino3', 'mata3', 'roca1', 'cascada', 'pareds12', 'paredc02', 'parede01', 'faldon', 'derrubio2', 'a_pino1', 'p_hierba0', 'f_arco1', 'obra22', 'obra32', 'obra54', 'obra64', 'obra33', 'obra43', 'mura1c', 'mura1b', 'mura1p', 'mura1t', 'mura2c', 'mura2b', 'mura2p', 'mura2t']) expect(hay.has(m), m).toBe(true);
});
test('toda la Era Tribal tiene modelo 3D, y andamio de su tamaño', () => {
  const hay = new Set(modelos().map((m) => m.n)), T = (Object.keys(DEF) as TipoEd[]).filter((t) => (DEF[t].era ?? 1) === 1 && !['aeropuerto', 'santuario_norte', 'pabellon_princesas', 'forja_ascenso'].includes(t)); // esos cuatro los abre un hallazgo lejano, no la aldea
  expect(T.length).toBe(24);
  for (const t of T) { expect(MODELOS[t]?.(1, 0), t).toBeTruthy(); const [w, h] = tam({ tipo: t }, 0); expect(hay.has(`obra${w}${h}`), `${t} ${w}x${h}`).toBe(true); }
});
