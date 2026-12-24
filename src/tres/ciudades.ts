// VISTA 3D: qué reino tiene ya ciudad propia. La clave es `Estilo.propio` de juego/ciudadesNpc.ts; cada uno trae c0-c4 (casas), torre,
// torreon, castillo, taberna, templo y firma, y en el horno se llaman r_<clave>_<pieza>. Quien no esté aquí usa los cuerpos y tejados de reinos.ts.
import { LATON } from './latonia';
import { ETERIA } from './eteria';
import { BREA } from './brea';
import { LEGION } from './legion';
import { CORONA } from './corona';
import { ESCARCHA } from './escarcha';
import { MAMUT } from './mamut';
import { AURORA } from './aurora';
import { COLMILLO } from './colmillo';
import { DRACONIA } from './draconia';
import { CLANES } from './clanes';
import { TORMENTA } from './tormenta';
import { MARFILIA } from './marfilia';
import { ESCUDO } from './escudo';
import { AMBAR } from './ambar';
import { REPUBLICA } from './republica';
import { SALINA } from './salina';
import { JADE } from './jade';
import { TOPERA } from './topera';
import type { Escena } from '../render/iso/modelo';

const TODAS: Record<string, Record<string, (e: Escena) => void>> = { laton: LATON, eter: ETERIA, brea: BREA, ceniza: LEGION, corona: CORONA, escarcha: ESCARCHA, mamut: MAMUT, aurora: AURORA, colmillo: COLMILLO, draconis: DRACONIA, clanes: CLANES, tormenta: TORMENTA, marfil: MARFILIA, escudo: ESCUDO, ambar: AMBAR, vapor: REPUBLICA, sal: SALINA, jade: JADE, topo: TOPERA };
export const PIEZAS_PROPIAS = ['c0', 'c1', 'c2', 'c3', 'c4', 'torre', 'torreon', 'castillo', 'taberna', 'templo', 'firma'];
export const CIUDADES: Record<string, (e: Escena) => void> = Object.fromEntries(Object.entries(TODAS).flatMap(([r, l]) => Object.entries(l).map(([n, f]) => [r + '_' + n, f])));
