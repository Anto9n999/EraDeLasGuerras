import { describe, expect, it } from 'vitest';
import '../juego/mazmorras'; // apunta también a los jefes
import { CRIATURAS } from '../juego/cuevas';
import { RECETAS } from './criaturasCuevaHD';
describe('criaturas de cuevas y mazmorras', () => {
  it('cada una tiene su dibujo, y no sobra ninguno', () => { expect(Object.keys(CRIATURAS).filter((id) => !RECETAS[id])).toEqual([]); expect(Object.keys(RECETAS).filter((id) => !CRIATURAS[id])).toEqual([]); });
});
