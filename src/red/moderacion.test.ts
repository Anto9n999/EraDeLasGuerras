import { describe, expect, it } from 'vitest';
import { nombreOfensivo, nombreSustituto, normalizarNombre } from './moderacion';

const MALOS = [
  'hitler', 'Hitler88', 'H1tl3r', 'h i t l e r', 'AdolfHitler', 'nigga', 'N1gg@', 'niiiiigga', 'Nigger_', 'puta', 'PUTA',
  'pvta', 'Put4', 'hijoputa', 'beach', 'bech', 'BitchQueen', 'b1tch', 'nazi', 'N4zi_lover', 'mierda', 'cabrón', 'Cabron123',
  'fuck', 'f.u.c.k', 'FuckYou', 'maricón', 'gilipollas', 'gilipolas', 'kkk', 'xXxPornxXx', 'pedófilo', 'subnormal', 'zorra',
  'whore', 'shit', 'Sh1t', 'asshole', 'joder', 'idiota', 'malparido', 'violador',
  // v1.0
  'fvuckDeadAssNigghas', 'KillYourself', 'kys_now', 'suicidio', 'Matate', 'MuerteALosGays', 'gaysdie', 'HateGays', 'odio_gays', 'TransAsco',
  'NegrosFuera', 'fag_hater', 'tranny', 'bollera', 'Fvck3r', 'phuck', 'dumbass', 'pendejo', 'hentaiLover', 'Nibba', 'WhitePower88',
];
const BUENOS = [
  'Anto9n999', 'Pulpo1234', 'Computadora', 'Disputa', 'Reputación', 'Diputado', 'MariCarmen', 'Kraken', 'Dumbo', 'Capitán',
  'Bechamel', 'Follaje', 'Nemo', 'Garfio', 'Beto', 'Ana', 'Octavio', 'Coralina', 'Perla', 'Pola', 'Zora', 'Bicho',
  'Canal', 'Músculo', 'Conocer', 'Fukushima', 'Apollo', 'Vergara', 'Sputnik', 'Shitake', 'Escultor', 'Pajarito', 'Hdez',
  'Penelope', 'Crisis', 'Transporte', 'Mateo', 'Diego', 'Homero', 'Mongolia', 'PeacockBlue', 'Skillful', 'Gaspar', 'Matemáticas', 'OrgulloGay', 'Negroni', 'Dickens',
];

describe('moderación de nombres (la de Colecpulpos)', () => {
  it('normaliza tildes, leetspeak y separadores', () => {
    expect(normalizarNombre('H1tl3r!')).toBe('hitleri');
    expect(normalizarNombre('Cabrón')).toBe('cabron');
  });
  it.each(MALOS)('«%s» es ofensivo', (n) => expect(nombreOfensivo(n)).toBe(true));
  it.each(BUENOS)('«%s» se permite', (n) => expect(nombreOfensivo(n)).toBe(false));
  it('nombres de reyes y ciudades normales pasan', () => {
    for (const n of ['Rey Torunas', 'Villavapor', 'Nueva Corona', 'Engranaje', 'Bastión']) expect(nombreOfensivo(n), n).toBe(false);
  });
  it('el sustituto es «Rey» + número y es válido', () => {
    const n = nombreSustituto(() => 0.5);
    expect(n).toMatch(/^Rey \d{4,6}$/);
    expect(nombreOfensivo(n)).toBe(false);
  });
});
