import { expect, it } from 'vitest';
import { masCercano } from './cercaCampamento';
it('elige el campamento al que se llega antes andando, y ninguno si están al otro lado del agua', () => {
  const a = { x: 40, y: 0, id: 'a' }, b = { x: -60, y: 0, id: 'b' }, rio = (x: number) => x < 20 || x > 24;
  expect(masCercano({ x: 0, y: 0 }, [a, b], () => true)!.id).toBe('a');
  expect(masCercano({ x: 0, y: 0 }, [a, b], rio)!.id).toBe('b');
  expect(masCercano({ x: 0, y: 0 }, [a], rio)).toBeNull(); expect(masCercano({ x: 0, y: 0 }, [], () => true)).toBeNull();
});
