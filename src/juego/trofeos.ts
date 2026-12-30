// v0.52: trofeos de las bestias grandes. Cuando el Rey o su ejército derrotan a una bestia salvaje (raptores,
// tiranosaurios, dragones…), deja en el suelo lo que tiene de verdad: escamas, colmillos, cuero, y a veces ámbar o
// fósiles. Van a la mochila y sirven para fabricar equipo del Rey. Las capturadas no dejan nada (siguen vivas).
import { DEFE, type Especie } from './bestias';
import type { IdItem, Mochila } from './flora';

export function trofeosDe(especie: Especie, rareza: number, azar: () => number): Mochila {
  const f = DEFE[especie].familia, k = 1 + Math.round(rareza / 3);
  const m: Mochila = {};
  const sumar = (id: IdItem, n: number) => { if (n > 0) m[id] = (m[id] ?? 0) + n; };
  if (f === 'lagarto') { sumar('escama', 1 + Math.floor(azar() * 2) * k); if (azar() < 0.4) sumar('colmillo', 1); }
  else if (f === 'dinosaurio') { sumar('colmillo', 1 + Math.floor(azar() * 2)); sumar('cuero', 1); if (azar() < 0.12 * k) sumar('fosil', 1); }
  else if (f === 'dragon') { sumar('escama', 3 * k); sumar('colmillo', 1); if (azar() < 0.18 * k) sumar('ambar', 1); }
  else { sumar('colmillo', 2); if (azar() < 0.3 * k) sumar('ambar', 1); if (azar() < 0.15 * k) sumar('fosil', 1); }
  return m;
}
