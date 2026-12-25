import { expect, it } from 'vitest';
import { islas } from '../mundo/mundo';
import { pisar, type EstadoIslas } from './islas';
import { esPuertoLibre, nombrePuerto } from './puertosLibres';
it('al pisar un puerto libre no se ofrece fundar una colonia (no se puede)', () => {
  const l = islas().find(esPuertoLibre)!, e = { vistas: [] as string[], conquistadas: [] as string[] } as unknown as EstadoIslas;
  const t = pisar(e, l.x, l.y, (q) => (esPuertoLibre(q) ? nombrePuerto(q) : null));
  expect(t).toContain('puerto libre'); expect(t).not.toContain('colonia'); expect(pisar(e, l.x, l.y)).toBeNull();
});
it('una isla habitada no se anuncia como tierra tranquila', () => {
  const l = islas().find((q) => q.tipo === 'virgen' && q.pueblo)!, t = pisar({ vistas: [], conquistadas: [] } as unknown as EstadoIslas, l.x, l.y)!;
  expect(t).toContain('no está vacía'); expect(t).not.toContain('tranquila'); expect(t).toContain('Peligro');
});
