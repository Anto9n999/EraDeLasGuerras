// Los cofres: uno por rareza (madera, bronce y hierro, plata y joya, oro real), cerrado y abierto, a 48×48 y a 32×32.
import { Obra, mat, type Lado, type Mat, type P2 } from './obra';
import { GEMA, liso, madera } from './materiales';

const DENTRO = liso('#2a1a12', '#5a3a24', 0.8), ORO = liso('#f0b83a', '#fff6c8', 1.25);
const CAJA: { caja: Mat; tira: Mat; joya: string }[] = [
  { caja: madera('#8a5a30'), tira: liso('#77736e', '#e0e4ec', 1.1), joya: '' }, { caja: madera('#7a3e22'), tira: liso('#5ab4e8', '#ffffff', 1.2), joya: '#4a9ae8' },
  { caja: madera('#4a3a7a'), tira: liso('#d87ae8', '#ffffff', 1.2), joya: '#b050f0' }, { caja: madera('#8a2430'), tira: liso('#f0a828', '#fff6c8', 1.3), joya: '#38c870' },
];
export function obraCofre(rareza: number, abierto: boolean, L: Lado): Obra {
  const { caja, tira, joya } = CAJA[Math.max(0, Math.min(3, rareza))];
  return Obra.encajar(L, (o) => {
    const y0 = 0, frente: P2[] = [[-20, y0], [20, y0], [19, 18], [-19, 18]];
    const tapa = (cy: number, alto: number) => { // tapa en bóveda, vista un poco desde arriba
      o.pieza(caja, (x, y) => { const t = (cy - y) / alto; if (t < 0 || t > 1 || Math.abs(x) > 21 - t * t * 3) return null; return (Math.abs((t * 3) % 1 - 0.5) > 0.42 ? -0.2 : 0) + 0.42 + t * 0.42 - x / 110; });
      for (const x of [-20, -9, 9, 20]) o.curva(tira, [[x, cy], [x * 0.98, cy - alto * 0.5], [x * 0.9, cy - alto + 1]], 3.6);
      o.tubo(tira, -21, cy - 0.5, 21, cy - 0.5, 3.4);
    };
    if (abierto) {
      o.pol(DENTRO, [[-19, -17], [19, -17], [20, 1], [-20, 1]], 1, 0.4); tapa(-13, 9);
      const m = mat('#f0b028', '#fff8c8', 1.2); // el tesoro asoma
      o.bola(m, 0, 0, 18, 9); for (const [x, y] of [[-12, -4], [-5, -8], [3, -7], [11, -4], [-15, -1], [15, -1], [-2, -3], [7, -2], [-8, -1]]) { o.bola(ORO, x, y, 3.4, 2.6); o.raya(ORO, 5, [[x - 1, y - 1], [x + 1, y - 1]]); }
      if (rareza > 0) o.pol(liso(joya || '#4a9ae8', '#ffffff', 1.4), [[-9, -10], [-5, -13], [-1, -10], [-5, -5]], 1.4, 0.65);
      if (rareza > 1) o.bola(liso('#e02a4a', '#ffffff', 1.4), 9, -8, 3.2, 3.2);
      if (rareza > 2) o.pol(ORO, [[-1, -9], [-2, -17], [2, -13], [5, -18], [8, -13], [12, -17], [11, -9]], 1.2, 0.75);
    }
    o.pol(caja, frente, 1.6, 0.5); for (const y of [6, 12]) o.raya(caja, 1, [[-19, y], [19, y]]);
    for (const x of [-18.5, -9, 9, 18.5]) { o.tubo(tira, x, y0, x * 0.96, 18, 3.8); for (const y of [4, 14]) o.punto(tira, 5, x, y).punto(tira, 0, x + 1, y + 1); }
    o.tubo(tira, -20, 17.5, 20, 17.5, 3); if (!abierto) tapa(0, 17);
    o.tubo(tira, -21, 1, 21, 1, 3.2); // canto de la caja
    o.pol(ORO, [[-5, -2], [5, -2], [5, 6], [0, 10], [-5, 6]], 1.6, 0.62); if (rareza && !abierto) o.bola(liso(joya || GEMA[2], '#ffffff', 1.4), 0, 1, 2.4, 2.2); o.punto(DENTRO, 0, 0, 5).raya(DENTRO, 0, [[0, 5], [0, 7]]);
    if (rareza > 1 && !abierto) for (const x of [-9, 9]) o.bola(liso(joya, '#ffffff', 1.4), x * 0.95, -9, 2.2, 2.2);
  }, `k${rareza}${abierto}`);
}
