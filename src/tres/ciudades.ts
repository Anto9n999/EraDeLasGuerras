// VISTA 3D: qué reino tiene ya ciudad propia. La clave es `Estilo.propio` de juego/ciudadesNpc.ts; cada uno trae c0-c4 (casas), torre,
// torreon, castillo, taberna, templo y firma (la muralla, la puerta, la plaza y el mercado, en murallas.ts), y en el horno se llaman r_<clave>_<pieza>.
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
import { cerca } from './murallas';
import { restos } from './derrumbe';
import type { Escena } from '../render/iso/modelo';

const TODAS: Record<string, Record<string, (e: Escena) => void>> = { laton: LATON, eter: ETERIA, brea: BREA, ceniza: LEGION, corona: CORONA, escarcha: ESCARCHA, mamut: MAMUT, aurora: AURORA, colmillo: COLMILLO, draconis: DRACONIA, clanes: CLANES, tormenta: TORMENTA, marfil: MARFILIA, escudo: ESCUDO, ambar: AMBAR, vapor: REPUBLICA, sal: SALINA, jade: JADE, topo: TOPERA };
export const PIEZAS_PROPIAS = ['c0', 'c1', 'c2', 'c3', 'c4', 'torre', 'torreon', 'castillo', 'taberna', 'templo', 'firma', 'muroc', 'murob', 'murod', 'puerta', 'plaza', 'mercado',
  ...['c0', 'c1', 'c2', 'c3', 'c4', 'torre', 'torreon', 'castillo', 'taberna', 'templo', 'firma', 'mercado', 'puerta', 'muro'].map((n) => 'x_' + n)]; // x_: lo que queda al derribarla (derrumbe.ts)
export const CIUDADES: Record<string, (e: Escena) => void> = Object.fromEntries(Object.entries(TODAS).flatMap(([r, l]) => { const q = { ...l, ...cerca(r, l.torre) }; return Object.entries({ ...q, ...restos(q) }).map(([n, f]) => [r + '_' + n, f]); }));
