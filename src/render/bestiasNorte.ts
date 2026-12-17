// v0.99.170 — Los 8 enemigos de los encargos de las princesas del norte, DIBUJADOS A MANO (pedido del usuario: «que tengan el
// nivel de las otras criaturas»). Cada parte es una capa pixelizada con contorno oscuro, luz arriba-izquierda y sombra
// abajo-derecha (como los retratos de los dioses), y encima los detalles a píxel: ojos que brillan, brasas, escarcha, runas.
// Dos fotogramas por bicho (paso / aleteo). Miran a la derecha, como el resto de sprites.
import type { TipoPrincesa } from '../juego/princesasNorte';

type G = CanvasRenderingContext2D;
type P = [number, number];
const hex = (c: string) => { const n = parseInt(c.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** Un sprite de w×h al que se le van sumando capas. */
function lienzo(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; const t = tmp.getContext('2d', { willReadFrequently: true })!;
  /** Dibuja una capa: forma nítida + contorno + luz y sombra en el borde. */
  const capa = (col: string, dib: (g: G) => void, contorno = '#120c16', luz = 0.3, sombra = 0.32) => {
    t.clearRect(0, 0, w, h); t.fillStyle = t.strokeStyle = col; t.lineCap = 'round'; t.lineJoin = 'round'; dib(t);
    const im = t.getImageData(0, 0, w, h), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] >= 110 ? 255 : 0;
    const o = new Uint8ClampedArray(d), a = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : o[(y * w + x) * 4 + 3]), [cr, cg, cb] = hex(contorno);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (a(x, y)) {
        if (!a(x - 1, y) || !a(x, y - 1)) for (let j = 0; j < 3; j++) d[i + j] += (255 - d[i + j]) * luz;
        else if (!a(x + 1, y) || !a(x, y + 1)) for (let j = 0; j < 3; j++) d[i + j] *= 1 - sombra;
      } else if (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1)) { d[i] = cr; d[i + 1] = cg; d[i + 2] = cb; d[i + 3] = 255; }
    }
    t.putImageData(im, 0, 0); g.drawImage(tmp, 0, 0);
  };
  const R = (col: string, x: number, y: number, ww: number, hh: number) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  return { c, g, capa, R };
}
const poli = (p: P[]) => (g: G) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const elip = (x: number, y: number, rx: number, ry: number, rot = 0) => (g: G) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); };
const linea = (p: P[], ancho: number) => (g: G) => { g.lineWidth = ancho; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const junto = (...fs: ((g: G) => void)[]) => (g: G) => { for (const f of fs) f(g); };

// ---------------- guardianes de los jardines ----------------
/** Caballero hueco de hielo con lanza de carámbano y yelmo con cresta de picos. */
function centinela(fr: number) {
  const { c, capa, R } = lienzo(26, 32), a = fr ? 1 : 0;
  capa('#4a7aa8', junto(linea([[11, 20], [10 - a, 30]], 3), linea([[15, 20], [16 + a, 30]], 3))); // piernas
  capa('#8ab8e0', poli([[7, 10], [19, 10], [18, 21], [8, 21]])); // coraza
  capa('#bfe0f8', junto(elip(7, 11, 3.5, 3), elip(19, 11, 3.5, 3))); // hombreras
  capa('#3a2a1a', linea([[22, 30], [22, 3]], 1.5)); // asta de la lanza
  capa('#dff6ff', poli([[20, 4], [22, -1], [24, 4], [22, 7]]), '#1a3a5a'); // punta de carámbano
  capa('#8ab8e0', junto(linea([[19, 12], [22, 16]], 2.5), linea([[7, 12], [5, 18]], 2.5)));
  capa('#a8d0f0', junto(elip(13, 7, 4.5, 4.5), poli([[9, 6], [17, 6], [17, 10], [9, 10]]))); // yelmo
  capa('#dff6ff', junto(poli([[10, 4], [11, -1], [12, 4]]), poli([[12, 3], [13.5, -2], [15, 3]]), poli([[15, 4], [16, 0], [17, 4]])), '#1a3a5a'); // cresta de picos
  R('#0a1424', 10, 7, 7, 2); R('#7affff', 11, 7, 2, 1); R('#7affff', 15, 7, 2, 1); // visera y ojos
  R('#5ac8ff', 12, 14, 2, 3); R('#ffffff', 12, 14, 1, 1); R('#3a6a9a', 9, 19, 9, 1); // gema del pecho y cinturón
  R('#ffffff', 23, 1, 1, 2); R('#dff6ff', 5 - a, 29, 2, 1); R('#dff6ff', 18 + a, 29, 2, 1);
  return c;
}
/** Jabalí enorme con brasas vivas en el lomo y colmillos curvos. */
function jabali(fr: number) {
  const { c, capa, R } = lienzo(32, 22), a = fr ? 1 : 0;
  capa('#2a1810', junto(linea([[8, 14], [7 - a, 20]], 3), linea([[12, 15], [13 + a, 20]], 3), linea([[20, 15], [19 + a, 20]], 3), linea([[24, 14], [25 - a, 20]], 3))); // patas
  capa('#4a2a1a', junto(elip(15, 11, 11, 6), elip(5, 10, 3, 3))); // cuerpo
  capa('#5a3424', junto(elip(25, 11, 5, 4.5), poli([[27, 9], [31, 11], [30, 14], [26, 14]]))); // cabeza y hocico
  capa('#ff7a2a', poli([[6, 6], [8, 1], [10, 5], [12, 0], [14, 5], [16, 1], [18, 5], [20, 2], [22, 6]]), '#3a0a04'); // cresta de brasas
  capa('#f4ecd8', junto(linea([[28, 13], [30, 10], [29, 8]], 1.4)), '#3a2a1a'); // colmillo
  R('#ffd060', 9, 3, 1, 2); R('#ffd060', 13, 2, 1, 2); R('#ffd060', 17, 3, 1, 2); R('#ffffff', 13, 2, 1, 1);
  R('#ff4a1a', 10, 10, 4, 1); R('#ff8a2a', 14, 11, 3, 1); R('#ff4a1a', 17, 12, 2, 1); // grietas encendidas
  R('#ffd060', 26, 9, 2, 1); R('#ffffff', 27, 9, 1, 1); R('#1a0a04', 30, 12, 1, 1); R('#8a5a3a', 22, 7, 2, 2); // ojo, nariz, oreja
  R('#ff8a2a', 9 + a, 0, 1, 1); R('#ffd060', 18 - a, 0, 1, 1);
  return c;
}
/** Polilla gigante con alas de aurora y ocelos. */
function polilla(fr: number) {
  const { c, capa, R } = lienzo(28, 22), up = fr ? -3 : 0;
  capa('#2a8a6a', junto(poli([[13, 10], [2, 1 + up], [0, 8 + up], [5, 13], [13, 13]]), poli([[15, 10], [26, 1 + up], [28, 8 + up], [23, 13], [15, 13]])), '#0a2a1a'); // alas de arriba
  capa('#7a5ac8', junto(poli([[13, 12], [4, 14], [6, 20], [13, 15]]), poli([[15, 12], [24, 14], [22, 20], [15, 15]])), '#1a0a2a'); // alas de abajo
  capa('#c8b8a0', junto(elip(14, 12, 2.5, 6), elip(14, 6, 2.5, 2.5)), '#2a1a10'); // cuerpo peludo
  for (const s of [-1, 1]) { const x = 14 + s * 8; R('#e8fff4', x - 2, 6 + up / 2, 4, 3); R('#3affa8', x - 1, 7 + up / 2, 2, 1); R('#0a2a1a', x, 7 + up / 2, 1, 1); } // ocelos
  R('#c8a0ff', 3, 9 + up, 3, 1); R('#c8a0ff', 22, 9 + up, 3, 1); R('#7affc8', 7, 16, 2, 1); R('#7affc8', 19, 16, 2, 1);
  R('#2a1a10', 12, 1, 1, 3); R('#2a1a10', 16, 1, 1, 3); R('#c8a0ff', 11, 0, 2, 1); R('#c8a0ff', 16, 0, 2, 1); // antenas
  R('#ff3a5a', 13, 6, 1, 1); R('#ff3a5a', 15, 6, 1, 1); for (let y = 9; y < 17; y += 2) R('#8a7a68', 13, y, 3, 1);
  for (let i = 0; i < 4; i++) R('#e8fff4', 4 + i * 6, 19 + (i % 2) - (fr ? 1 : 0), 1, 1); // polvo de luz
  return c;
}
/** Lobo de sombra: cuerpo de humo, ojos rojos, fauces abiertas. */
function loboSombra(fr: number) {
  const { c, capa, R } = lienzo(30, 18), a = fr ? 2 : 0;
  capa('#1a1424', junto(poli([[6, 8], [1, 4 - a / 2], [0, 7], [4, 11]]), elip(2, 5, 2, 1.5))); // cola de humo
  capa('#141020', junto(linea([[9, 11], [6 + a, 17]], 2.5), linea([[12, 11], [14 - a, 17]], 2.5), linea([[19, 11], [17 + a, 17]], 2.5), linea([[22, 11], [24 - a, 17]], 2.5)));
  capa('#2a2238', junto(elip(15, 9, 9, 4), elip(22, 8, 4, 4)), '#05030a'); // cuerpo y pecho
  capa('#2a2238', junto(poli([[23, 6], [29, 8], [29, 10], [24, 11]]), poli([[21, 5], [22, 0], [24, 4]]), poli([[24, 5], [26, 1], [26, 6]])), '#05030a'); // cabeza
  R('#ff2a2a', 24, 7, 2, 1); R('#ffffff', 24, 7, 1, 1); R('#5a1a1a', 26, 10, 3, 1); R('#ffffff', 26, 9, 1, 1); R('#ffffff', 28, 9, 1, 1); // ojo y dientes
  for (let i = 0; i < 6; i++) R('#3a2a5a', 7 + i * 3, 5 + (i % 2), 2, 1); // pelo erizado
  for (let i = 0; i < 4; i++) R('rgba(90,60,140,0.6)', i * 2, 12 + (i + fr) % 3, 2, 1); // humo
  return c;
}
// ---------------- los monstruos legendarios ----------------
/** Gigante de hielo con corona de picos, núcleo que brilla y puños de carámbano. */
function coloso(fr: number) {
  const { c, capa, R } = lienzo(52, 60), a = fr ? 2 : 0;
  capa('#3a6a98', junto(linea([[19, 40], [17 - a, 57]], 8), linea([[33, 40], [35 + a, 57]], 8)), '#0a1424'); // piernas
  capa('#5a8ab8', junto(poli([[10, 18], [42, 18], [38, 42], [14, 42]]), elip(26, 18, 15, 6)), '#0a1424'); // torso
  capa('#8ab8e0', junto(elip(10, 19, 8, 7), elip(42, 19, 8, 7)), '#0a1424'); // hombros
  capa('#5a8ab8', junto(linea([[7, 22], [4, 32 + a], [6, 40 + a]], 7), linea([[45, 22], [48, 32 - a], [46, 40 - a]], 7)), '#0a1424'); // brazos
  capa('#bfe0f8', junto(elip(6, 43 + a, 5, 5), elip(46, 43 - a, 5, 5)), '#0a1424'); // puños
  capa('#dff6ff', junto(poli([[3, 46 + a], [5, 54 + a], [8, 46 + a]]), poli([[44, 46 - a], [46, 54 - a], [49, 46 - a]]), poli([[2, 16], [5, 3], [8, 14]]), poli([[44, 14], [47, 3], [50, 16]]), poli([[11, 13], [13, 6], [16, 13]]), poli([[36, 13], [39, 6], [41, 13]])), '#1a3a5a'); // carámbanos
  capa('#7aa8d0', junto(elip(26, 12, 7, 6)), '#0a1424'); // cabeza hundida
  capa('#dff6ff', junto(poli([[20, 8], [21, 0], [23, 7]]), poli([[24, 7], [26, -2], [28, 7]]), poli([[29, 7], [31, 0], [32, 8]])), '#1a3a5a'); // corona
  R('#0a1424', 21, 11, 10, 3); R('#7affff', 22, 12, 3, 1); R('#7affff', 27, 12, 3, 1); R('#ffffff', 22, 12, 1, 1); // ojos
  R('#e8f6ff', 22, 15, 8, 2); for (let x = 22; x < 30; x += 2) R('#bfe0f8', x, 17, 1, 3); // barba de carámbanos
  capa('#5ac8ff', elip(26, 29, 4.5, 4.5), '#1a3a5a'); R('#dff6ff', 25, 27, 2, 2); R('#ffffff', 25, 27, 1, 1); // núcleo
  for (const [x, y] of [[15, 24], [36, 26], [18, 35], [33, 36], [24, 38]]) R('#bfe0f8', x, y, 2, 1); // grietas
  R('#dff6ff', 12 - a, 56, 6, 2); R('#dff6ff', 33 + a, 56, 6, 2); // escarcha a sus pies
  return c;
}
/** Bestia colosal de lana negra con cuernos de carbón, colmillos y ojos de brasa. */
function behemot(fr: number) {
  const { c, capa, R } = lienzo(70, 50), a = fr ? 2 : 0;
  capa('#1a1210', junto(linea([[14, 34], [13 - a, 48]], 7), linea([[24, 36], [25 + a, 48]], 7), linea([[42, 36], [41 + a, 48]], 7), linea([[52, 34], [53 - a, 48]], 7)), '#050302'); // patas
  capa('#2a1e1a', junto(elip(32, 26, 24, 14), elip(26, 16, 16, 10), elip(10, 24, 6, 6)), '#050302'); // cuerpo con joroba
  capa('#3a2a24', junto(elip(56, 30, 10, 9), poli([[58, 34], [66, 38], [64, 42], [56, 40]])), '#050302'); // cabeza baja
  capa('#4a4040', junto(linea([[52, 24], [48, 14], [56, 10], [62, 16]], 4), linea([[60, 24], [66, 18], [69, 24]], 3)), '#050302'); // cuernos de carbón
  capa('#f0e6d0', junto(linea([[60, 39], [66, 44], [68, 40]], 2), linea([[56, 40], [60, 46], [63, 44]], 2)), '#3a2a1a'); // colmillos
  for (let x = 10; x < 54; x += 3) R('#120c0a', x, 36 + ((x * 7) % 3), 2, 4); // flecos de lana
  for (let x = 12; x < 46; x += 4) R('#4a3a34', x, 12 + ((x * 3) % 5), 2, 1); // brillos de la lana
  R('#ff8a2a', 22, 18, 3, 1); R('#ffd060', 30, 14, 2, 1); R('#ff4a1a', 38, 20, 3, 1); R('#ffd060', 18, 26, 2, 1); // brasas en la lana
  R('#ffd060', 57, 27, 3, 2); R('#ff4a1a', 59, 27, 1, 2); R('#ffffff', 57, 27, 1, 1); // ojo de brasa
  R('#0a0606', 64, 37, 2, 1); R('#ff8a2a', 47 + a, 6, 1, 1); R('#ffd060', 35 - a, 3, 1, 1); // nariz y chispas
  return c;
}
/** Serpiente de luz que nada por el cielo: cuerpo sinuoso, aletas de aurora, cabeza con cuernos y fauces. */
function sierpe(fr: number) {
  const { c, capa, R } = lienzo(72, 42), ph = fr ? 0.9 : 0;
  const ys = (x: number) => 22 + Math.sin(x / 9 + ph) * 7;
  const cuerpo: P[] = []; for (let x = 2; x <= 56; x += 2) cuerpo.push([x, ys(x)]);
  capa('#7affc8', (g) => { for (let x = 6; x <= 54; x += 4) { const y = ys(x); g.beginPath(); g.moveTo(x - 3, y - 2); g.lineTo(x, y - 9 - (x % 8 ? 0 : 3)); g.lineTo(x + 3, y - 2); g.fill(); } }, '#0a3a2a'); // aletas
  capa('#2a8a6a', (g) => { for (let i = 0; i < cuerpo.length - 1; i++) { g.lineWidth = 2 + (cuerpo[i][0] / 56) * 6; g.beginPath(); g.moveTo(...cuerpo[i]); g.lineTo(...cuerpo[i + 1]); g.stroke(); } }, '#04140e');
  capa('#c8f8e0', (g) => { for (let i = 4; i < cuerpo.length - 1; i++) { g.lineWidth = 1 + (cuerpo[i][0] / 56) * 2; g.beginPath(); g.moveTo(cuerpo[i][0], cuerpo[i][1] + 2); g.lineTo(cuerpo[i + 1][0], cuerpo[i + 1][1] + 2); g.stroke(); } }, '#2a8a6a', 0.1, 0.1); // vientre claro
  const hy = ys(56);
  capa('#3aaa8a', junto(elip(61, hy - 1, 7, 5), poli([[63, hy - 3], [71, hy - 1], [70, hy + 1], [63, hy + 1]]), poli([[64, hy + 2], [71, hy + 5], [68, hy + 6], [62, hy + 4]])), '#04140e'); // cabeza y mandíbulas abiertas
  capa('#e8fff4', junto(poli([[57, hy - 4], [54, hy - 12], [60, hy - 5]]), poli([[61, hy - 5], [62, hy - 13], [64, hy - 5]])), '#2a4a3a'); // cuernos
  R('#c8a0ff', 60, hy - 2, 2, 2); R('#ffffff', 60, hy - 2, 1, 1); R('#ffffff', 66, hy + 1, 1, 1); R('#ffffff', 68, hy + 2, 1, 1); R('#ff6a9a', 65, hy + 2, 4, 1); // ojo, dientes, lengua
  for (let x = 8; x < 54; x += 6) { const y = ys(x); R('#c8a0ff', x, y - 1, 2, 1); R('#ffffff', x + 3, y + 1, 1, 1); } // escamas que brillan
  for (let i = 0; i < 6; i++) R(i % 2 ? '#c8a0ff' : '#7affc8', 2 + i * 9, 38 - (i % 3) - fr, 1, 1); // chispas de luz
  return c;
}
/** El lobo más grande del mundo: melena, cola alzada, zancada, siete manchas de luna en la frente. */
function loboLunas(fr: number) {
  const { c, capa, R } = lienzo(62, 42), a = fr ? 3 : 0;
  capa('#8a94a8', junto(poli([[10, 18], [2, 6 + a / 2], [1, 10], [4, 16], [8, 22]]), elip(3, 8, 3, 3)), '#14141c'); // cola alzada
  capa('#6a7488', junto(linea([[16, 26], [12 - a, 33], [10 - a, 40]], 5), linea([[24, 27], [27 + a, 40]], 5)), '#14141c'); // patas de atrás
  capa('#6a7488', junto(linea([[40, 27], [43 + a, 40]], 5), linea([[46, 26], [44 - a, 34], [48 - a, 40]], 5)), '#14141c'); // patas de delante
  capa('#a8b2c4', junto(elip(28, 20, 17, 8), elip(42, 18, 9, 10)), '#14141c'); // cuerpo y pecho
  capa('#d8e0ec', junto(poli([[36, 10], [40, 6], [44, 9], [48, 6], [50, 12], [50, 26], [40, 28], [36, 24]])), '#14141c'); // melena
  capa('#b8c4d8', junto(elip(52, 12, 7, 6), poli([[54, 10], [62, 14], [61, 17], [54, 18]]), poli([[48, 8], [50, 0], [53, 6]]), poli([[53, 7], [56, 1], [57, 8]])), '#14141c'); // cabeza, hocico y orejas
  for (let i = 0; i < 6; i++) { R('#a8b4c8', 38 + i * 2, 10 + (i % 2) * 2, 1, 14 - (i % 3) * 3); R('#ffffff', 39 + i * 2, 9 + (i % 3), 1, 2); } // mechones de la melena
  R('#ff3a2a', 54, 11, 2, 1); R('#ffffff', 54, 11, 1, 1); R('#14141c', 61, 14, 1, 1); R('#5a1a1a', 56, 16, 5, 1); R('#ffffff', 57, 15, 1, 1); R('#ffffff', 59, 15, 1, 1); // ojo, nariz, fauces
  for (let i = 0; i < 7; i++) R('#ffffff', 48 + (i % 4) * 2, 7 + Math.floor(i / 4) * 2, 1, 1); // las siete lunas
  for (let x = 14; x < 40; x += 3) R('#e8eef8', x, 13 + (x % 2), 2, 1); for (let x = 16; x < 40; x += 4) R('#7a8498', x, 26, 2, 1); // pelaje
  R('#e8eef8', 2, 5 + a / 2, 2, 1);
  return c;
}
const DIB: Record<TipoPrincesa, (fr: number) => HTMLCanvasElement> = {
  centinela_carambano: centinela, jabali_brasa: jabali, polilla_aurora: polilla, lobo_sombra: loboSombra,
  coloso_escarcha: coloso, behemot_tundra: behemot, sierpe_aurora: sierpe, lobo_siete_lunas: loboLunas,
};
export function spritesBestiasNorte(): Record<TipoPrincesa, HTMLCanvasElement[]> {
  return Object.fromEntries(Object.entries(DIB).map(([t, f]) => [t, [f(0), f(1)]])) as Record<TipoPrincesa, HTMLCanvasElement[]>;
}
