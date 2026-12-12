import { it, expect } from 'vitest';
import { simularPrimeraHora } from './ritmo';

it('primera hora: la guía se completa a tiempo y el bot nunca se atasca', () => {
  const inf = simularPrimeraHora();
  const mm = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  if ((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.RITMO) {
    console.log(inf.hitos.map((h) => `${mm(h.t)} ${h.texto}`).join('\n'));
    console.log(inf.hordas.map((h) => `horda min ${h.min}: ${h.saurios} saurios, quedan ${h.soldados} soldados, ${h.torres} torres, saqueo ${h.saqueo}%`).join('\n'));
    console.log(inf.muestras.map((m) => `min ${m.min}: pob ${m.pob}/${m.viv} sold ${m.soldados} ${JSON.stringify(m.rec)}`).join('\n'));
  }
  expect(inf.hitos.filter((h) => h.texto.startsWith('ATASCADO'))).toEqual([]);
  const t = (txt: string) => inf.hitos.find((h) => h.texto === txt)?.t ?? Infinity;
  expect(t('cuartel')).toBeLessThan(5 * 60); // cuartel antes del minuto 5
  expect(t('soldado')).toBeLessThan(8 * 60); // primer soldado antes de la primera horda
  expect(inf.hordas[0].saqueo).toBe(0); // la primera horda se puede parar siguiendo la guía
});
