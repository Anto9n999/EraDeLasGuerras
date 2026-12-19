/** v0.99.277: bestias grandes dibujadas a mano con el pincel de las bestias del norte (capas nítidas, contorno, luz y sombra),
 *  para las que el generador se quedaba corto: mamuts (cuerpo con joroba, pelo largo que cuelga, trompa y colmillos curvos)
 *  y mantis de nieve. Dos fotogramas de verdad. Miran a la derecha. */
import { lienzo, poli, elip, linea, junto, type P } from './bestiasNorte';
import { tono } from './criaturas';

interface PalMamut { pelo: string; colmillo: string; hielo?: boolean; ojo?: string }
/** Mamut de w de ancho (el alto sale solo): todo se dibuja en una rejilla de 46×38 escalada. */
export function mamut(w: number, p: PalMamut, fr: number): HTMLCanvasElement {
  const s = w / 46, h = Math.round(38 * s), q = (x: number, y: number): P => [x * s, y * s], a = fr ? 1 : 0;
  const { c, capa, R } = lienzo(Math.round(w), h);
  const osc = tono(p.pelo, -0.3), cla = tono(p.pelo, 0.25), lin = Math.max(1, Math.round(s * 1.2));
  const r = (col: string, x: number, y: number, ww: number, hh: number) => R(col, x * s, y * s, Math.max(1, ww * s), Math.max(1, hh * s));
  // patas del otro lado (más oscuras), cola
  capa(tono(osc, -0.15), junto(poli([q(9 + a, 24), q(15 + a, 24), q(15 + a, 36), q(9 + a, 36)]), poli([q(27 - a, 24), q(33 - a, 24), q(33 - a, 36), q(27 - a, 36)])), '#140c08', 0.15, 0.3);
  capa(osc, linea([q(4, 14), q(1, 20), q(2, 24)], lin * 2), '#140c08');
  // cuerpo con joroba y flecos de pelo que cuelgan
  capa(p.pelo, junto(elip(19 * s, 17 * s, 16 * s, 11 * s), elip(27 * s, 11 * s, 9 * s, 8 * s),
    poli([q(4, 20), q(36, 20), q(35, 28), q(32, 25), q(29, 29), q(25, 25), q(21, 29), q(17, 25), q(13, 29), q(9, 25), q(5, 28)])), '#140c08', 0.28, 0.3);
  // patas de este lado, con el pelo cayendo encima
  capa(p.pelo, junto(poli([q(12 - a, 24), q(19 - a, 24), q(18 - a, 37), q(12 - a, 37)]), poli([q(30 + a, 24), q(37 + a, 24), q(36 + a, 37), q(30 + a, 37)])), '#140c08', 0.25, 0.3);
  r(tono(p.pelo, -0.45), 12 - a, 36, 7, 1); r(tono(p.pelo, -0.45), 30 + a, 36, 7, 1); // pezuñas
  // cabeza abombada, oreja pequeña, trompa que cuelga y se enrosca
  capa(p.pelo, junto(elip(37 * s, 12 * s, 7 * s, 8 * s), elip(38 * s, 6 * s, 5 * s, 4 * s)), '#140c08', 0.3, 0.28);
  capa(osc, elip(33 * s, 12 * s, 2.5 * s, 3.5 * s), '#140c08', 0.2, 0.3);
  capa(p.pelo, linea([q(42, 14), q(44, 22), q(43 + a, 29), q(41 + a * 2, 31)], lin * 3), '#140c08', 0.25, 0.3);
  capa(p.colmillo, junto(linea([q(40, 18), q(43, 23), q(46, 22), q(46, 18)], lin * 2)), '#3a2a1a', 0.35, 0.25); // colmillos curvos
  // mechones de pelo: rayas oscuras y claras
  for (let i = 0; i < 9; i++) { const x = 7 + i * 3.3, y = 9 + (i % 3) * 3; r(osc, x, y + 6, 1, 4); r(cla, x + 1, y + 3, 1, 2); }
  for (let i = 0; i < 6; i++) r(osc, 8 + i * 5, 25, 1, 3);
  r(p.ojo ?? '#140c08', 39, 9, 2, 2); r('#ffffff', 39, 9, 1, 1);
  r(cla, 33, 3, 5, 1); r(cla, 14, 7, 7, 1);
  if (p.hielo) { for (const [x, y] of [[10, 6], [20, 4], [28, 3], [16, 27], [26, 28]]) { r('#e8f8ff', x, y, 2, 1); r('#bfe8ff', x + 1, y + 1, 1, 2); } r('#bfe8ff', 44, 17, 2, 1); }
  return c;
}

/** Mantis de nieve: abdomen largo, tórax alzado, guadañas plegadas con púas, cabeza triangular con ojos grandes y alas. */
export function mantisNieve(fr: number): HTMLCanvasElement {
  const { c, capa, R } = lienzo(28, 28), a = fr ? 1 : 0;
  const cuerpo = '#e8f0ec', osc = '#a8c8b8', ojo = '#3aa88a';
  capa(osc, junto(linea([[7, 19], [4, 24], [2, 27]], 1), linea([[11, 19], [10, 24], [8 + a, 27]], 1), linea([[15, 18], [17, 23], [19 - a, 27]], 1), linea([[17, 17], [21, 22], [23, 27]], 1)), '#1e2a24');
  capa('#d0e8f0', poli([[4, 15], [16, 13], [12, 9 - a]]), '#5a7a8a', 0.3, 0.2); // alas plegadas, casi transparentes
  capa(cuerpo, junto(elip(9, 17, 7, 3), linea([[15, 16], [19, 9]], 3)), '#1e2a24', 0.3, 0.3);
  for (let x = 4; x < 15; x += 2) R(osc, x, 18, 1, 1);
  capa(cuerpo, junto(linea([[18, 11], [24, 15 - a], [26, 9 - a]], 3)), '#1e2a24', 0.3, 0.3); // guadaña: brazo grueso y antebrazo con púas
  R('#ffffff', 25, 12 - a, 1, 1); R('#ffffff', 26, 10 - a, 1, 1); R('#ffffff', 24, 14 - a, 1, 1); R('#ffffff', 27, 8 - a, 1, 1);
  capa(cuerpo, poli([[17, 6], [25, 6], [22, 11]]), '#1e2a24', 0.35, 0.25); // cabeza triangular ancha
  capa(ojo, junto(elip(17.5, 6, 2, 2), elip(24.5, 6, 2, 2)), '#1e2a24', 0.4, 0.2); // ojos compuestos a los lados
  R('#ffffff', 17, 5, 1, 1); R('#ffffff', 24, 5, 1, 1); R('#5a7a6a', 21, 10, 1, 1);
  capa(osc, junto(linea([[20, 5], [23, 1], [27, 0 + a]], 1), linea([[22, 5], [26, 2], [28, 2 - a]], 1)), '#1e2a24'); // antenas hacia delante
  return c;
}

export const BESTIAS_HD: Record<string, (fr: number) => HTMLCanvasElement> = {
  mamut_furioso: (fr) => mamut(46, { pelo: '#6a3a22', colmillo: '#f0e8d0', ojo: '#e83a2a' }, fr),
  madre_manada: (fr) => mamut(56, { pelo: '#7a4a2e', colmillo: '#ffffff', hielo: true }, fr),
  mamut_lanudo: (fr) => mamut(40, { pelo: '#5a3a22', colmillo: '#f0e8d0' }, fr),
  mamut_ancestral: (fr) => mamut(64, { pelo: '#3a2a22', colmillo: '#bfe8ff', hielo: true, ojo: '#6ad8ff' }, fr),
  mantis_nieve: mantisNieve,
};
/** Para la fauna (animales salvajes): los mismos mamuts. */
export const FAUNA_HD: Record<string, (fr: number) => HTMLCanvasElement> = {
  mamut: (fr) => mamut(44, { pelo: '#6a4a30', colmillo: '#f0ece0' }, fr),
  mamutillo: (fr) => mamut(26, { pelo: '#9a5a2e', colmillo: '#f4ecd8' }, fr),
  mamut_cristal: (fr) => mamut(46, { pelo: '#8ac0e8', colmillo: '#ffffff', hielo: true }, fr),
};
