// Signos de los menús que antes compartían dibujo (el cuerno hacía de horda, de sonido y de fiesta; la silla, de Rey y de cuenta), a 24×24.
import { Obra, type Lado, type P2 } from './obra';
import { liso, madera } from './materiales';
import { obraEscudo } from './escudos';

const ACERO = liso('#b8c0cc', '#ffffff', 1.3), ORO = liso('#e0a52c', '#fff6c8', 1.25), CUERO = liso('#a8683a', '#f0c890'), ROJO = liso('#d03a2c', '#ffb098'), PALO = madera('#9a6636'), ESCAMA = liso('#5a9a3a', '#d8f090', 1.2), HUESO = liso('#f0e6cc', '#ffffff', 0.9), NEGRO = liso('#3a2a2a', '#8a7070', 0.8);
const ondas = (o: Obra) => { for (const r of [9, 16]) { const p: P2[] = []; for (let i = -4; i <= 4; i++) { const a = (i / 4) * 0.85; p.push([5 + Math.cos(a) * r, Math.sin(a) * r]); } o.curva(ORO, p, 3.6); } };
const HAZ: Record<string, (o: Obra) => void> = {
  // cabeza de saurio de perfil, con la boca abierta
  saurio: (o) => { for (const [x, y] of [[-17, -4], [-13, -13], [-5, -18]] as P2[]) o.pol(ROJO, [[x - 4, y - 6], [x + 5, y - 1], [x, y + 6]], 1.4); o.pol(ESCAMA, [[-15, 22], [-16, 2], [-10, -11], [0, -16], [9, -12], [21, -6], [22, 0], [6, 2], [4, 7], [18, 10], [17, 15], [3, 17], [0, 22]], 4, 0.6); for (const x of [8, 13, 18]) o.pol(HUESO, [[x - 2, 0], [x + 2.4, -0.4], [x, 6]], 0.6); o.bola(liso('#ffe040', '#ffffff'), 1, -7, 3.6, 3.4); o.bola(NEGRO, 2, -7, 1.4, 2.8); },
  altavoz: (o) => { o.pol(ACERO, [[-21, -7], [-13, -7], [-2, -18], [-2, 18], [-13, 7], [-21, 7]], 3, 0.6); ondas(o); },
  farolillo: (o) => { o.tubo(PALO, -20, -21, 20, -21, 3.4); o.tubo(ORO, 0, -20, 0, -14, 2.4); o.bola(ROJO, 0, 1, 16, 14); o.raya(ROJO, 5, [[-6, -10], [-8, 1], [-6, 12]]); o.raya(ROJO, 1, [[7, -10], [9, 1], [7, 12]]); o.tubo(ORO, -7, -13, 7, -13, 4); o.tubo(ORO, -7, 14, 7, 14, 4); for (const x of [-4, 0, 4]) o.tubo(ORO, x, 16, x, 23, 1.8); },
  peto: (o) => { for (const s of [-1, 1]) o.bola(ACERO, s * 16, -11, 7.5, 7.5); o.pol(ACERO, [[-12, -18], [-6, -17], [0, -11], [6, -17], [12, -18], [15, 1], [11, 18], [-11, 18], [-15, 1]], 4, 0.6); o.tubo(ORO, 0, -8, 0, 14, 2.6); o.tubo(CUERO, -11, 17, 11, 17, 5); o.bola(ORO, 0, 17, 3.2, 3.2); },
  espada_larga: (o) => { o.pol(ACERO, [[21, -22], [22, -15], [-5, 11], [-10, 6], [15, -21]], 2, 0.7); o.tubo(ORO, -16, 1, -1, 16, 4.6); o.tubo(CUERO, -10, 10, -18, 18, 4.6); o.bola(ORO, -19, 19, 3.8, 3.8); },
  espada_corta: (o) => { o.pol(ACERO, [[14, -17], [17, -9], [-1, 10], [-9, 2], [7, -15]], 2.6, 0.7); o.tubo(ORO, -14, -2, 2, 14, 5.4); o.tubo(CUERO, -8, 8, -15, 15, 6); o.bola(ORO, -16, 16, 4.6, 4.6); },
  cuchillo: (o) => { o.pol(ACERO, [[0, -21], [6, -12], [5, 4], [-5, 4], [-5, -9]], 2, 0.7); o.tubo(ORO, -8, 5, 8, 5, 4); o.tubo(CUERO, 0, 8, 0, 19, 6.6); o.bola(ORO, 0, 20, 3.6, 3); },
  corona: (o) => { o.pol(ORO, [[-19, 14], [-22, -9], [-11, 1], [0, -17], [11, 1], [22, -9], [19, 14]], 3, 0.6); for (const [x, y] of [[-21, -10], [0, -18], [21, -10]] as P2[]) o.bola(ORO, x, y, 3.4, 3.4); o.tubo(ORO, -18, 13, 18, 13, 6); for (const x of [-11, 0, 11]) o.bola(ROJO, x, 12, 3, 3); },
  // zarpa: tres garras y su palma
  garra: (o) => { for (const [x, y] of [[-15, -5], [-5, -12], [6, -12], [16, -5]] as P2[]) { o.bola(CUERO, x, y, 4.8, 6); o.pol(HUESO, [[x - 2.4, y - 5], [x + 2.4, y - 5], [x, y - 11]], 0.8); } o.bola(CUERO, 0, 10, 13, 10.5); },
  bocina: (o) => { o.curva(HUESO, [[-20, 9], [-12, 14], [0, 12], [9, 3], [14, -10]], 4, 14); o.tubo(ORO, 8, -13, 21, -7, 4.6); o.tubo(ORO, -21, 5, -19, 12, 4.4); o.tubo(ORO, -3, 6, 1, 17, 3.4); },
  marcha: (o) => { o.pol(ORO, [[-21, -6], [2, -6], [2, -17], [21, 0], [2, 17], [2, 6], [-21, 6]], 3, 0.6); },
  casco: (o) => { o.pol(CUERO, [[-17, 6], [-15, -7], [-7, -16], [7, -16], [15, -7], [17, 6]], 5, 0.6); o.tubo(ACERO, 0, -17, 0, 5, 4.4); o.tubo(ACERO, -18, 7, 18, 7, 6); for (const x of [-13, 13]) o.bola(ORO, x, 7, 2, 2); o.tubo(CUERO, -14, 11, -10, 19, 4); o.tubo(CUERO, 14, 11, 10, 19, 4); },
  llave: (o) => { o.aro(ORO, -11, -9, 8, 5); o.tubo(ORO, -5, -3, 17, 18, 5); o.tubo(ORO, 13, 14, 19, 8, 4.4); o.tubo(ORO, 7, 8, 12, 3, 4.4); },
};
export const SIGNOS = Object.keys(HAZ);
const hechos = new Map<string, string>();
/** La imagen de un signo a 24×24, o null si no es de esta hoja */
export function urlSigno(id: string): string | null {
  if (!(id in HAZ) && id !== 'escudo') return null;
  let u = hechos.get(id);
  if (!u) { const c = document.createElement('canvas'), n = c.width = c.height = 24, g = c.getContext('2d')!; obraSigno(id).fin().forEach((q, i) => { if (q) { g.fillStyle = `rgb(${q.join()})`; g.fillRect(i % n, Math.floor(i / n), 1, 1); } }); hechos.set(id, u = c.toDataURL()); }
  return u;
}
export const obraSigno = (id: string) => (id === 'escudo' ? obraEscudo({ forma: 'heraldico', material: 'acero', color: '#b4bcc8', luz: '#ffffff', borde: '#e0a52c', calidad: 1, emblema: '#2f6fc0' }, 24 as Lado)! : Obra.encajar(24 as Lado, HAZ[id], 'signo_' + id));
/** El signo de cada hueco vacío del Rey: el mismo en la ventana del Rey y en la de Equipo */
export const ICONO_HUECO: Record<string, string> = { larga: 'espada_larga', corta: 'espada_corta', cuchillo: 'cuchillo', escudo: 'escudo', armadura: 'peto', amuleto: 'anillo' };
