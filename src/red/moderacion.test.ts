import { afterEach, describe, expect, it } from 'vitest';
import { nombreOfensivo, nombreSustituto, nombreVetado, nombreVisible, normalizarNombre } from './moderacion';
import { usarMundoCompartido } from './nube';
import { limpiarJugador } from './p2p';
import type { CiudadPublica } from '../juego/vecinos';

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

describe('el filtro solo actúa en el Mundial (usuario, 27-12-2026)', () => {
  afterEach(() => usarMundoCompartido(true));
  const j = { id: 'abc', nombre: 'Folla', ciudad: { nombre: 'Villa Folla', jugador: 'Folla' } as unknown as CiudadPublica };
  it('en Un jugador y con amigos vale cualquier nombre', () => {
    usarMundoCompartido(false);
    for (const n of ['Folla', 'Rey Folla', ...MALOS]) { expect(nombreVetado(n), n).toBe(false); expect(nombreVisible(n, 'u1')).toBe(n); }
    expect(limpiarJugador(j)).toMatchObject({ nombre: 'Folla', ciudad: { nombre: 'Villa Folla', jugador: 'Folla' } });
  });
  it('en el Mundial se sigue ocultando, siempre con el mismo sustituto', () => {
    usarMundoCompartido(true);
    expect(nombreVetado('Folla')).toBe(true);
    expect(nombreVisible('Folla', 'u1')).toMatch(/^Rey \d{4,6}$/);
    expect(nombreVisible('Folla', 'u1')).toBe(nombreVisible('Folla', 'u1'));
    expect(nombreVisible('Ana', 'u1')).toBe('Ana');
    expect(limpiarJugador(j).nombre).toMatch(/^Rey \d+$/);
    expect(limpiarJugador(j).ciudad!.nombre).toMatch(/^Ciudad \d+$/);
  });
});
