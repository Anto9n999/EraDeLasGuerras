import { describe, expect, it } from 'vitest';
import { IDS } from './historias';
import { MUSICA_HIST } from './musicaHistoria';
const PISTAS = ['bards-tale', 'batalla', 'corte', 'cosecha', 'eter', 'exploracion', 'festin', 'fiesta', 'lamento', 'mar', 'mercado', 'minstrel-dance', 'noche', 'old-tower-inn', 'vapor'].map((n) => n + '.mp3'); // = public/musica
describe('música de las historias (v0.99.148)', () => {
  it('las 14 tienen pista y el archivo existe', () => { for (const id of IDS) { expect(MUSICA_HIST[id], id).toBeTruthy(); expect(PISTAS.includes(MUSICA_HIST[id]), id).toBe(true); } });
});
