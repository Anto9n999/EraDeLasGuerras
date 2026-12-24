// FIGURAS: quién monta qué.
import { HUMANOS, SAURIOS } from './tropas';
import type { TrajeMontado } from './montura';
import { NORTE_FIG as N } from './norte';

const H = HUMANOS;
export const MONTADOS: Record<string, TrajeMontado> = {
  raptor: { bicho: { clase: 'raptor', piel: '#6a9a3c', vientre: '#d8d088', ojo: '#ffb040', cresta: '#c8502c', rayas: true } },
  jinete: { bicho: { clase: 'raptor', piel: '#a8743c', vientre: '#ecd09a', cresta: '#6a3a24', silla: '#b8322e', borde: '#f2c230', rayas: true }, jinete: { ...H.lancero, escudo: undefined, casco: 'capacete', cresta: '#d8432e' } },
  lagarto_explorador: { bicho: { clase: 'lagarto', piel: '#5a9a6a', vientre: '#d0e0a0', cresta: '#e0a040', silla: '#6a5236', borde: '#d8c080', rayas: true }, jinete: { ...H.guardabosques, capa: undefined, espalda: 'mochila' } },
  caballeria_raptor: { bicho: { clase: 'raptor', piel: '#5a6a8a', vientre: '#c8d0dc', cresta: '#d8432e', silla: '#3a5a9a', borde: '#e8c050', testera: '#c8d0da' }, jinete: { ...H.coracero_acero, metal: '#c8d0da', arma: 'lanza', capa: '#b8322e', hombreras: undefined } },
  jinete_dunas: { bicho: { clase: 'lagarto', piel: '#d8a45c', vientre: '#f4dca4', cresta: '#a8602c', silla: '#a8343c', borde: '#f2d070', rayas: true }, jinete: { ...H.guardia_sal, escudo: undefined, arma: 'alfanje', ropa: '#e8dcc0', bufanda: '#3a8ab0' } },
  triceratops_carga: { bicho: { clase: 'tricornio', piel: '#7a8a5c', vientre: '#d0cc9c', cresta: '#c8683c', silla: '#8a5a34', borde: '#e0b050' }, jinete: { ...H.zapador, arma: 'vara', espalda: 'mochila', gafas: undefined, casco: 'ala' } },
  varano: { bicho: { clase: 'lagarto', piel: '#8a7a44', vientre: '#d8c888', cresta: '#5a4a24', silla: '#8a3a5a', borde: '#e8d0a0', rayas: true }, saurio: { ...SAURIOS.saqueador, arma: 'lanza', piel: '#5f8f3a' } },
  salteador_jinete: { bicho: { clase: 'raptor', piel: '#a8603c', vientre: '#e8b888', cresta: '#3a2a24', silla: '#4a3a5a', borde: '#c8a050', rayas: true }, saurio: { ...SAURIOS.salteador_cuchillo, piel: '#8a7a4c', arma: 'maza', casco: 'hierro', cresta: 'nada' } },
  paladin_marfil: { bicho: { clase: 'caballo', piel: '#f0ece0', vientre: '#d8d0bc', cresta: '#d8b878', silla: '#f4f0e4', borde: '#e0b040', testera: '#f2c850' }, jinete: { ...H.guardia_dorado, metal: '#f4f0e4', arma: 'lanza', cresta: '#f2c230', capa: '#e8d8a8', hombreras: '#e0b448', emblema: '#d8a83a' } },
  caballero_orden: { bicho: { clase: 'caballo', piel: '#7a5a3e', vientre: '#a88460', cresta: '#2e2018', silla: '#3f64b8', borde: '#f0ecdf', testera: '#b0bccc' }, jinete: { ...H.escudero_orden, torso: 'latas', arma: 'espada', escudo: 'cometa', cresta: '#4a74d0', capa: '#2e4a94' } },
  caballero_vapor: { bicho: { clase: 'caballo', piel: '#7c8694', vientre: '#565e6a', cresta: '#c8902c', ojo: '#ff7a30', silla: '#a8322a', borde: '#f2c850', testera: '#d8a040' }, jinete: { ...H.coracero_acero, metal: '#aeb8c6', arma: 'lanza', cresta: '#d8432e', capa: '#a8322a' } },
  jinete_oso: { bicho: { clase: 'oso', piel: '#eeeee6', vientre: '#d4d4cc', ojo: '#5a3a1c', silla: '#8a4a30', borde: '#f0e4c8', testera: '#b8a888' }, jinete: { ...H.hachero_mamut } },
  jinete_lobo: { bicho: { clase: 'lobo', piel: '#ccd4dc', vientre: '#f0f4f8', ojo: '#7ad0ff', silla: '#4a5662', borde: '#c8d0d8' }, jinete: { ...H.saqueador_colmillo, capa: undefined, arma: 'alfanje' } },
  yeti_jinete: { escala: 1.4, bicho: { clase: 'caballo', piel: '#d8d0c0', vientre: '#b8ac98', cresta: '#a89878', ojo: '#5a3a1c', cuernos: '#a88c64', lana: true, silla: '#6a4a8a', borde: '#e8d8b0' }, bruto: { ...N.yeti_guerrero, arma: 'lanza', hoja: '#c8ecff', abajo: 'sentado', hombros: 2.7, pecho: 2.2, tripa: 1.9, brazo: 1.05, puno: 1, pierna: 1.15, talle: 8.6 } },
  cabrero_trasgo: { escala: 1.05, bicho: { clase: 'caballo', piel: '#eef2f6', vientre: '#ccd6e0', cresta: '#c4ced8', ojo: '#e8b030', cuernos: '#4a4a58', lana: true, silla: '#7a5236', borde: '#8ad4f8' }, bruto: { ...N.trasgo_nieve, arma: 'lanza', hoja: '#c8ecff', abajo: 'sentado' } },
};
