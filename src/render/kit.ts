// v0.99.50 — KIT DE CONSTRUCCIÓN para los edificios rehechos. Cada era tiene sus materiales (Tribal: troncos y paja;
// Hierro: entramado y teja; Vapor: ladrillo, pizarra y cobre; Industrial: ladrillo oscuro, hierro remachado y chapa;
// Éter: sillería clara, latón y cobre verdín con luz de éter). Los edificios se dibujan con estas piezas, así cambian de
// aspecto con la era sin dibujarlos cinco veces a mano, y llevan un CARTEL con un dibujo de lo que son.
// Lienzo de cada edificio: 32×40 píxeles (2×2 casillas de planta + 8 px de altura). Luz desde arriba a la izquierda.

export type Ctx = CanvasRenderingContext2D;
export const O = '#241a10'; // contorno
export type Tono = [string, string, string]; // base, luz, sombra

export interface Mat {
  /** v0.99.103: lado desde el que se ve el edificio: 0 frente · 1 derecha · 2 trasera · 3 izquierda (sin definir = frente) */
  lado?: number;
  /** v0.99.279: fase de giro de las aspas del molino (0-5, de 15 en 15 grados); sin definir = aspas quietas en cruz */
  aspa?: number;
  era: number;
  pared: Tono; zocalo: Tono; tejado: Tono; madera: Tono; metal: Tono; adorno: Tono;
  vidrio: [string, string]; // encendido, marco
  bandera: string;
}
export const MAT: Mat[] = [
  { era: 1, pared: ['#94643a', '#b47e4a', '#6a4426'], zocalo: ['#8a8072', '#a89e90', '#625a50'], tejado: ['#d4ae4e', '#f0d27a', '#9a7a34'], madera: ['#7a4e2a', '#a06a3a', '#55341a'], metal: ['#d8ccb0', '#f4ecd8', '#a89c80'], adorno: ['#b8442e', '#e06a4a', '#7e2a1a'], vidrio: ['#f2b84a', '#3a2614'], bandera: '#c8402a' },
  { era: 2, pared: ['#eadcbc', '#fff4d8', '#c4b290'], zocalo: ['#a39a8a', '#c4bcae', '#787064'], tejado: ['#b8402e', '#e2684e', '#842a1e'], madera: ['#5e3a1e', '#7e5230', '#3e2412'], metal: ['#6a707a', '#9aa0aa', '#464b54'], adorno: ['#2e5a9a', '#4a7ac8', '#1e3a6a'], vidrio: ['#f2d46a', '#4a3018'], bandera: '#2e5a9a' },
  { era: 3, pared: ['#a8482e', '#cc6a4a', '#782e1c'], zocalo: ['#8e8678', '#aaa294', '#645c50'], tejado: ['#4c5668', '#6e7a8e', '#323a4a'], madera: ['#5a3a22', '#7a5232', '#3a2414'], metal: ['#c47a3a', '#f0aa68', '#86481c'], adorno: ['#c49a2c', '#f0cc5a', '#8a6a18'], vidrio: ['#ffd870', '#3a2a1a'], bandera: '#8a2a3a' },
  { era: 4, pared: ['#6e3e32', '#8e5646', '#4a2820'], zocalo: ['#5e646e', '#80868e', '#3e434a'], tejado: ['#868c94', '#b2b8c0', '#5a5f66'], madera: ['#4a4038', '#6a5e52', '#2e2822'], metal: ['#3e434c', '#6a717c', '#262a30'], adorno: ['#d8a028', '#f4c850', '#9a7018'], vidrio: ['#ffe27a', '#262a30'], bandera: '#d8a028' },
  { era: 5, pared: ['#e6d8b8', '#fff2d6', '#bca986'], zocalo: ['#b09a70', '#d0bc90', '#80704e'], tejado: ['#4e9a80', '#7fcab0', '#2e6a56'], madera: ['#6a4a2a', '#8a6a3e', '#46301a'], metal: ['#c89a3a', '#f2d070', '#8a6420'], adorno: ['#3a8ad8', '#7fe0ff', '#1e4a8a'], vidrio: ['#9ae8ff', '#6a4a1a'], bandera: '#3a8ad8' },
];
/** v0.99.160: materiales de la ERA POLAR (era 6) (Z4): sillería de PIEDRA AZUL, tejado de pizarra azul oscura, metal de plata y adornos azul hielo (sin nieve: pedido del usuario). */
export const MAT_POLAR: Mat = { era: 5, pared: ['#5a7898', '#7a9ab8', '#3e5670'], zocalo: ['#44566c', '#5e7088', '#2c3a4a'], tejado: ['#34485e', '#4e6680', '#22303e'], madera: ['#3a4a5c', '#52667c', '#26323e'], metal: ['#c8d4e0', '#eef6ff', '#8a9aab'], adorno: ['#3a8ad8', '#9ad8ff', '#1e4a8a'], vidrio: ['#9ae8ff', '#22303e'], bandera: '#9ad8ff' };
export const mat = (era: number) => MAT[Math.min(4, Math.max(0, Math.floor(era) - 1))];

export const R = (ctx: Ctx, c: string, x: number, y: number, w: number, h: number) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);

/** Sombra en el suelo y una base de tierra pisada bajo el edificio. */
export function suelo(ctx: Ctx, x: number, y: number, w: number) {
  R(ctx, 'rgba(0,0,0,0.25)', x + 1, y, w, 3);
  R(ctx, 'rgba(0,0,0,0.12)', x + 3, y + 3, w - 2, 1);
}

/** Muro con la textura de la era (troncos, entramado, ladrillo, ladrillo oscuro con remaches, sillería). */
export function pared(ctx: Ctx, k: Mat, x: number, y: number, w: number, h: number, tono: Tono = k.pared) {
  R(ctx, O, x, y, w, h);
  const [b, l, s] = tono, ix = x + 1, iy = y + 1, iw = w - 2, ih = h - 2;
  R(ctx, b, ix, iy, iw, ih);
  if (k.era === 1) { // troncos verticales con nudos
    for (let i = 0; i < iw; i += 3) { R(ctx, l, ix + i, iy, 1, ih); R(ctx, s, ix + i + 2, iy, 1, ih); }
    for (let i = 1; i < iw - 1; i += 6) px(ctx, s, ix + i + 1, iy + ((i * 7) % Math.max(1, ih - 2)) + 1);
  } else if (k.era === 2) { // entramado: yeso con vigas oscuras
    const [m] = k.madera;
    R(ctx, m, ix, iy, iw, 1); R(ctx, m, ix, iy + ih - 2, iw, 2);
    for (let i = 0; i <= iw - 1; i += Math.max(5, Math.floor(iw / 3))) R(ctx, m, ix + i, iy, 1, ih);
    R(ctx, m, ix + iw - 1, iy, 1, ih);
    if (ih > 7) R(ctx, m, ix, iy + Math.floor(ih / 2), iw, 1);
    R(ctx, l, ix + 1, iy + 1, iw - 2, 1);
  } else if (k.era === 3 || k.era === 4) { // ladrillo
    for (let r = 0, yy = iy; yy < iy + ih; r++, yy += 2) {
      R(ctx, s, ix, yy + 1, iw, 1);
      for (let xx = ix + (r % 2 ? 1 : 3); xx < ix + iw; xx += 4) px(ctx, s, xx, yy);
    }
    R(ctx, l, ix, iy, iw, 1);
    if (k.era === 4) { R(ctx, k.metal[0], ix, iy + ih - 3, iw, 2); for (let xx = ix + 1; xx < ix + iw; xx += 3) px(ctx, k.metal[1], xx, iy + ih - 3); }
  } else { // sillería clara con banda de latón
    for (let r = 0, yy = iy + 3; yy < iy + ih; r++, yy += 3) {
      R(ctx, s, ix, yy, iw, 1);
      for (let xx = ix + (r % 2 ? 2 : 5); xx < ix + iw; xx += 6) R(ctx, s, xx, yy - 2, 1, 2);
    }
    R(ctx, l, ix, iy, iw, 1);
    R(ctx, k.metal[0], ix, iy + 1, iw, 1);
  }
  R(ctx, l, ix, iy, 1, ih); // luz a la izquierda
  R(ctx, s, ix + iw - 1, iy, 1, ih);
}

/** Zócalo de piedra (o de troncos tumbados en la era tribal) a lo ancho de la fachada. */
export function zocalo(ctx: Ctx, k: Mat, x: number, y: number, w: number, h = 3) {
  R(ctx, O, x, y, w, h + 1);
  const [b, l, s] = k.zocalo;
  R(ctx, b, x + 1, y, w - 2, h);
  R(ctx, l, x + 1, y, w - 2, 1);
  for (let i = x + 2; i < x + w - 2; i += 4) px(ctx, s, i, y + 1 + (i % 2));
}

/** Tejado a dos aguas visto desde arriba y delante, con la textura de la era. `pico` = alto de la cumbrera. */
export function tejado(ctx: Ctx, k: Mat, x: number, y: number, w: number, h: number, tono: Tono = k.tejado) {
  const [b, l, s] = tono;
  R(ctx, O, x - 1, y, w + 2, h + 1);
  R(ctx, b, x, y + 1, w, h - 1);
  if (k.era === 1) { // paja: mechones y borde deshilachado
    for (let yy = y + 2; yy < y + h; yy += 2) for (let xx = x + ((yy / 2) % 2); xx < x + w; xx += 2) px(ctx, (xx + yy) % 3 ? l : s, xx, yy);
    for (let xx = x; xx < x + w; xx += 2) { px(ctx, s, xx, y + h); px(ctx, O, xx + 1, y + h + 1); }
    R(ctx, s, x, y + h - 1, w, 1);
  } else if (k.era === 2) { // tejas: hileras festoneadas
    for (let yy = y + 3; yy < y + h; yy += 3) { R(ctx, s, x, yy, w, 1); for (let xx = x + ((yy / 3) % 2 ? 1 : 3); xx < x + w; xx += 4) px(ctx, l, xx, yy - 1); }
  } else if (k.era === 3) { // pizarra: escamas
    for (let yy = y + 2; yy < y + h; yy += 2) { R(ctx, s, x, yy, w, 1); for (let xx = x + ((yy / 2) % 2 ? 0 : 2); xx < x + w; xx += 4) px(ctx, l, xx, yy - 1); }
  } else if (k.era === 4) { // chapa ondulada
    for (let xx = x + 1; xx < x + w; xx += 2) R(ctx, s, xx, y + 2, 1, h - 3);
    R(ctx, k.metal[0], x, y + h - 2, w, 1);
  } else { // cobre verdín con remates de latón
    for (let yy = y + 3; yy < y + h; yy += 3) R(ctx, s, x, yy, w, 1);
    for (let xx = x + 2; xx < x + w; xx += 5) R(ctx, l, xx, y + 2, 1, h - 3);
    R(ctx, k.metal[1], x, y + h - 1, w, 1);
  }
  R(ctx, l, x, y + 1, w, 1); // cumbrera iluminada
  if (k.era === 5) { R(ctx, k.metal[0], x + Math.floor(w / 2) - 1, y - 2, 2, 3); px(ctx, k.adorno[1], x + Math.floor(w / 2) - 1, y - 3); }
  if ((k.lado === 1 || k.lado === 3) && w >= 12 && h >= 4) { // visto de lado, el tejado es el FRONTÓN: un triángulo en vez de un alero ancho
    for (let i = 0; i <= h; i++) {
      const dentro = Math.floor(((h - i) / h) * (w / 2) * 0.85);
      if (dentro > 0) { ctx.clearRect(x - 1, y + i, dentro, 1); ctx.clearRect(x + w + 1 - dentro, y + i, dentro, 1); px(ctx, O, x - 1 + dentro, y + i); px(ctx, O, x + w - dentro, y + i); }
    }
  }
}

/** Ventana con el estilo de la era. `luz` = encendida (amarilla) o apagada. */
export function ventana(ctx: Ctx, k: Mat, x: number, y: number, w = 4, h = 4, luz = true) {
  const [vl, marco] = k.vidrio;
  if (k.era === 1) { R(ctx, O, x, y, w, h); R(ctx, luz ? '#c47a2a' : '#2a1a0e', x + 1, y + 1, w - 2, h - 2); R(ctx, k.madera[1], x - 1, y - 1, w + 2, 1); return; }
  R(ctx, O, x - 1, y - 1, w + 2, h + 2);
  R(ctx, marco, x, y, w, h);
  R(ctx, luz ? vl : '#3a4a5a', x, y, w, h);
  if (k.era === 5) { R(ctx, '#ffffff', x, y, 1, 1); R(ctx, k.metal[1], x - 1, y - 1, w + 2, 1); return; }
  if (w >= 3) R(ctx, marco, x + Math.floor(w / 2), y, 1, h);
  if (h >= 4) R(ctx, marco, x, y + Math.floor(h / 2), w, 1);
  if (k.era === 2) { R(ctx, k.adorno[0], x - 2, y, 1, h); R(ctx, k.adorno[0], x + w + 1, y, 1, h); } // contraventanas
  if (k.era === 3) R(ctx, k.metal[1], x, y - 1, w, 1);
}

/** Puerta: piel colgada (tribal), madera con herrajes, o con arco y farolillo. */
export function puerta(ctx: Ctx, k: Mat, x: number, y: number, w = 4, h = 6) {
  if (k.lado === 2) { // trasera: sin puerta de calle; una ventana con postigos en su lugar (la entrada de servicio, si la hay, es un portón bajo cerrado)
    ventana(ctx, { ...k, lado: 0 }, x + 1, y + 1, Math.max(2, w - 2), Math.max(3, Math.min(5, h - 3)), false);
    R(ctx, k.madera[0], x, y + h - 1, w, 1); return;
  }
  if (k.lado === 1 || k.lado === 3) { // lateral: en vez de puerta, una ventana (derecha) o un postigo cerrado (izquierda)
    if (k.lado === 1) ventana(ctx, { ...k, lado: 0 }, x + 1, y + 1, Math.max(2, w - 2), Math.max(3, h - 3));
    else { R(ctx, O, x, y + 1, w, h - 2); R(ctx, k.madera[1], x + 1, y + 2, w - 2, h - 4); R(ctx, k.madera[2], x + 1, y + Math.floor(h / 2), w - 2, 1); }
    return;
  }
  R(ctx, O, x - 1, y - 1, w + 2, h + 1);
  if (k.era === 1) { R(ctx, '#c8a070', x, y, w, h); R(ctx, '#9a7650', x + w - 1, y, 1, h); R(ctx, '#e0c090', x, y, 1, h); return; }
  R(ctx, k.madera[0], x, y, w, h);
  R(ctx, k.madera[1], x, y, 1, h);
  for (let yy = y + 1; yy < y + h; yy += 2) R(ctx, k.madera[2], x + 1, yy, w - 1, 1);
  px(ctx, k.metal[1], x + w - 1, y + Math.floor(h / 2));
  if (k.era >= 3) { R(ctx, k.zocalo[1], x - 1, y - 2, w + 2, 1); }
  if (k.era === 5) { px(ctx, k.adorno[1], x - 2, y); px(ctx, k.adorno[1], x + w + 1, y); }
}

/** Chimenea; devuelve dónde sale el humo (para que lo pinte el juego). */
export function chimenea(ctx: Ctx, k: Mat, x: number, y: number, h: number, w = 3): [number, number] {
  if (k.lado === 1 || k.lado === 3) x = Math.round(16 + (x - 16) * 0.3 - w / 2 + 1); // de lado la chimenea queda sobre la cumbrera
  if (k.era === 1) { R(ctx, O, x, y + h - 2, w, 2); return [x + w / 2, y + h - 2]; } // agujero de humo
  R(ctx, O, x - 1, y - 1, w + 2, h + 1);
  const t: Tono = k.era === 2 ? k.zocalo : k.era === 4 ? k.metal : k.era === 5 ? k.metal : k.pared;
  R(ctx, t[0], x, y, w, h); R(ctx, t[1], x, y, 1, h);
  if (k.era >= 3) { R(ctx, k.era === 3 ? k.zocalo[1] : k.metal[2], x - 1, y, w + 2, 1); }
  if (k.era === 4) for (let yy = y + 3; yy < y + h; yy += 4) R(ctx, k.metal[2], x, yy, w, 1);
  return [x + w / 2, y];
}

/** Tubo de vapor (eras 3-5): de (x,y) hacia abajo `h` y luego `w` a la derecha. */
export function tubo(ctx: Ctx, k: Mat, x: number, y: number, h: number, w = 0) {
  if (k.era < 3) return;
  const [b, l] = k.era === 4 ? k.metal : k.metal;
  R(ctx, O, x - 1, y, 4, h + 1); R(ctx, b, x, y, 2, h); R(ctx, l, x, y, 1, h);
  if (w) { R(ctx, O, x, y + h - 2, w + 1, 4); R(ctx, b, x, y + h - 1, w, 2); R(ctx, l, x, y + h - 1, w, 1); }
  R(ctx, k.adorno[0], x - 1, y + Math.floor(h / 2), 4, 1); // abrazadera
}

/** Farol junto a la puerta: antorcha, farol de aceite, de gas, eléctrico o de éter. */
export function farol(ctx: Ctx, k: Mat, x: number, y: number) {
  if (k.era === 1) { R(ctx, k.madera[2], x, y, 1, 4); R(ctx, '#ff9a2a', x - 1, y - 2, 3, 2); px(ctx, '#ffe07a', x, y - 2); return; }
  R(ctx, O, x - 1, y - 1, 3, 4); R(ctx, k.era === 5 ? '#7fe0ff' : '#ffd870', x, y, 1, 2); px(ctx, k.metal[0], x, y - 1);
}

/** Banderín en un mástil, con el color de la era (o el que se pida). */
export function banderin(ctx: Ctx, k: Mat, x: number, y: number, h = 8, color = k.bandera) {
  if (k.lado === 1 || k.lado === 3) x = Math.round(16 + (x - 16) * 0.3);
  R(ctx, O, x, y, 1, h); R(ctx, color, x + 1, y, 4, 3); R(ctx, O, x + 1, y + 3, 4, 1); px(ctx, color, x + 1, y + 3);
}

// ---------------- Pictogramas de los carteles (7×7) ----------------
// '#' tinta, '+' color, '-' color en sombra, '*' brillo. Sobre fondo de pergamino claro: se leen en todas las eras.
export const PICTO: Record<string, [string[], string, string]> = {
  brujula: [['..###..', '.#*+-#.', '#+.#.-#', '#+###-#', '#+.#.-#', '.#+--#.', '..###..'], '#e8d8a0', '#b8402e'], // v0.99.59
  pizarra: [['#######', '#+++++#', '#+-+-+#', '#++-++#', '#+-+-+#', '#######', '.#...#.'], '#2e6a4a', '#f4f0e0'],
  vaca: [['#.....#', '.#####.', '#*+#+-#', '#+#++-#', '.#+++#.', '.#-#-#.', '.#.#.#.'], '#f4f0e8', '#3a2e24'], // v0.99.64
  trigo: [['.#.#.#.', '#+#+#+#', '.#+++#.', '..#+#..', '..#-#..', '..#-#..', '..###..'], '#e8b830', '#a87a18'],
  tronco: [['.......', '.#####.', '#*+++-#', '#+#-#-#', '#++-+-#', '.#####.', '.......'], '#c89050', '#8a5a2e'],
  pico: [['.####..', '#*++-#.', '.##.#-#', '...#.##', '..#....', '.#.....', '#......'], '#c8ccd4', '#7a828e'],
  piedra: [['.......', '..###..', '.#*++#.', '#*+++-#', '#++--+#', '.#####.', '.......'], '#b8b0a2', '#7a7266'],
  moneda: [['..###..', '.#*++#.', '#*+#+-#', '#++#+-#', '#+++--#', '.#---#.', '..###..'], '#f2c230', '#b8861a'],
  saco: [['...#...', '..#+#..', '.##-##.', '#*+++-#', '#++++-#', '#+---+#', '.#####.'], '#d8bc84', '#9a7c48'],
  yunque: [['.......', '#######', '#*++++#', '.##+##.', '..#+#..', '.#####.', '.#---#.'], '#9aa2ae', '#5a626e'],
  espada: [['.....#.', '....#*#', '...#+#.', '#.#+#..', '.##.#..', '.##....', '#..#...'], '#e0e4ea', '#8a929e'],
  arco: [['..##...', '.#+.#..', '#+...#.', '#+....#', '#+...#.', '.#+.#..', '..##...'], '#b07a42', '#6a4422'],
  escudo: [['#######', '#*+#--#', '#++#--#', '#++#--#', '.#+#-#.', '..###..', '...#...'], '#d04a32', '#8a2a1a'],
  libro: [['.......', '##...##', '#*#.#+#', '#+#.#+#', '#+###-#', '###.###', '.......'], '#f0e4c8', '#b8a880'],
  pez: [['.......', '..###.#', '.#*++##', '#+#+-#.', '.#+--##', '..###.#', '.......'], '#6ab0e0', '#2e6a9a'],
  jarra: [['.#####.', '.#***#.', '#+++++#', '#+++-##', '#++--#.', '#++--#.', '.####..'], '#e8a030', '#a86818'],
  cruz: [['.......', '...+...', '...+...', '.+++++.', '...+...', '...+...', '.......'], '#ffffff', '#ffffff'],
  gota: [['...#...', '..#+#..', '.#*++#.', '#*+++-#', '#++++-#', '.#+--#.', '..###..'], '#5aa8e8', '#2a6aa8'],
  rueda: [['..###..', '.#+#+#.', '#+.#.+#', '####+##', '#+.#.-#', '.#-#-#.', '..###..'], '#c89a3a', '#8a6420'],
  rayo: [['...###.', '..#++#.', '.#++#..', '#####..', '..#+#..', '.#+#...', '.##....'], '#f6e040', '#c8a818'],
  huevo: [['..###..', '.#*+#..', '#*+++#.', '#++++-#', '#+++--#', '.#+--#.', '..###..'], '#f0e8d4', '#b8ac90'],
  garra: [['#..#..#', '#..#..#', '+#.+#.+', '+#.+#.+', '#+++++#', '.#+--#.', '..###..'], '#e8d8b8', '#a89878'],
  matraz: [['..###..', '..#.#..', '..#.#..', '.#+*+#.', '#++++-#', '#+---+#', '.#####.'], '#6ad86a', '#2e8a3a'],
  corona: [['#..#..#', '#+.#.+#', '#++#++#', '#*++++#', '#+-+-+#', '#######', '.......'], '#f2c230', '#b8861a'],
  campana: [['...#...', '..###..', '.#*+#..', '.#++-#.', '#++++-#', '#######', '...#...'], '#e0a830', '#9a6a18'],
  ancla: [['..###..', '..#.#..', '..###..', '...#...', '#..#..#', '##.#.##', '.#####.'], '#9aa2ae', '#5a626e'],
  balanza: [['...#...', '#######', '.#.#.#.', '#+#.#+#', '###.###', '...#...', '.#####.'], '#d8a838', '#9a6a18'],
  mascara: [['.#####.', '#*+++-#', '#+#+#-#', '#+++++#', '#+#-#-#', '.#+++#.', '..###..'], '#f0d050', '#b89020'],
  fuego: [['...#...', '..#+#..', '.#+*+#.', '#+#*#+#', '#+***+#', '#++*++#', '.#####.'], '#f07a2a', '#c04a18'],
  ojo: [['.......', '..###..', '.#+++#.', '#+#*#+#', '.#+++#.', '..###..', '.......'], '#5ac8f0', '#2a7aa8'],
  estrella: [['...#...', '..#+#..', '###*###', '#+++++#', '.#+-+#.', '#+#.#+#', '##...##'], '#f2c230', '#b8861a'],
  engranaje: [['.#.#.#.', '#######', '.#+++#.', '##+#+##', '.#+++#.', '#######', '.#.#.#.'], '#c89a3a', '#8a6420'],
  casco: [['..###..', '.#*++#.', '#+++++#', '#+#-#-#', '#+#.#-#', '#.#.#.#', '.......'], '#b8c0c8', '#6a727e'],
  hoja: [['....###', '...#*+#', '..#*++#', '.#++-#.', '.#+-#..', '#.##...', '#......'], '#6ac03a', '#3a7a1e'],
  llave: [['.###...', '#+.+#..', '#+.+#..', '.###...', '..#+#..', '..#+##.', '..###..'], '#d8a838', '#9a6a18'],
  caldero: [['.#.#.#.', '#######', '#*+++-#', '#+++--#', '#++--+#', '.#####.', '.#...#.'], '#6ad86a', '#2e8a3a'],
  tren: [['.##....', '.##.###', '#######', '#*+#+-#', '#######', '.#.#.#.', '.......'], '#c83a3a', '#7a1e1e'],
  barco: [['...#...', '...#+..', '...#++.', '...#+++', '#######', '.#+++#.', '..###..'], '#f0e4c8', '#a89878'],
  nota: [['...####', '...#..#', '...#..#', '.###.##', '#++#+##', '#++#...', '.##....'], '#4a3a6a', '#2a1a4a'],
  carta: [['.......', '#######', '##*+###', '#+#+#-#', '#++#--#', '#######', '.......'], '#f0e4c8', '#b8a880'],
  hueso: [['##...##', '#+#.#+#', '.#+++#.', '..#*#..', '.#+++#.', '#+#.#-#', '##...##'], '#f0e8d0', '#b8ac90'],
  pluma: [['.....##', '....#*#', '...#+#.', '..#+#..', '.#+#...', '.##....', '#......'], '#e8e0d0', '#a89878'],
  bandera: [['#......', '#####..', '#*++##.', '#+++-#.', '#####..', '#......', '#......'], '#d04a32', '#8a2a1a'],
  cerdo: [['.......', '.#####.', '#*+++-#', '##+++##', '#++++-#', '.#####.', '.#...#.'], '#f0a0a0', '#b86a6a'],
  arana: [['#.#.#.#', '.#+#+#.', '##+++##', '.#+*+#.', '##+++##', '.#.#.#.', '#.....#'], '#8a6ab8', '#4a2a7a'],
  telescopio: [['.....##', '....#*#', '...#+#.', '..#+#..', '.#+#...', '..#.#..', '.#...#.'], '#c89a3a', '#8a6420'],
  cama: [['.......', '#......', '#.###..', '#######', '#*+++-#', '#.....#', '.......'], '#c84a4a', '#8a2a2a'],
  ballesta: [['...#...', '#.###.#', '.#+#+#.', '..#*#..', '...#...', '...#...', '..###..'], '#b07a42', '#6a4422'],
  canon: [['.......', '....###', '..####.', '.#*++#.', '#+##+-#', '#-#.#-#', '.#...#.'], '#5a5f68', '#2e323a'],
  vapor: [['.#..#..', '#..#...', '.#..#..', '#######', '#*+++-#', '#++--+#', '.#####.'], '#c87a3a', '#86481c'],
  manzana: [['....#..', '.##-##.', '#*++++#', '#+++++#', '#++++-#', '.#+--#.', '..###..'], '#e04a3a', '#9a2a1a'],
  sol: [['#..#..#', '.#.#.#.', '..###..', '###*###', '..#+#..', '.#.#.#.', '#..#..#'], '#f2c230', '#b8861a'],
  lingote: [['..###..', '.#*+-#.', '#######', '.#*+-#.', '#*+++-#', '#######', '.......'], '#b8c0c8', '#6a727e'],
  martillo: [['#####..', '#*++-#.', '#####..', '..#+#..', '..#+#..', '..#+#..', '..###..'], '#9aa2ae', '#5a626e'],
  carbon: [['.......', '..##...', '.#+-#..', '#+--###', '#-#+--#', '.#--+-#', '..####.'], '#6a6a76', '#34343e'],
  cobre: [['...#...', '..#+#..', '.#*+-#.', '#+*--+#', '#+--+-#', '.#+-+#.', '..###..'], '#e07a3a', '#9a4a1a'],
  herramienta: [['##.##..', '#+.+#..', '.#+#...', '..#+#..', '...#+#.', '....#+#', '.....##'], '#b8c0c8', '#6a727e'],
  bombilla: [['..###..', '.#*++#.', '#*+++-#', '#++++-#', '.#+-+#.', '..###..', '..#-#..'], '#f6e040', '#c8a818'],
  carro: [['.......', '#######', '#*++++#', '#++++-#', '#######', '.##.##.', '.##.##.'], '#c89050', '#8a5a2e'],
  tanque: [['.......', '..###..', '.#*+###', '#######', '#+++++#', '#-#-#-#', '.#####.'], '#7a8a4a', '#4a5a2a'],
  globo: [['.#####.', '#*++++#', '#+++++#', '.#+--#.', '..###..', '..#+#..', '..###..'], '#d8b870', '#9a7a40'],
  lagarto: [['.......', '##.....', '#*#..#.', '.#+##+#', '..#++#.', '.#.#.#.', '.......'], '#6ab04a', '#3a7a2a'],
  herradura: [['.#####.', '#*+++-#', '#+#.#-#', '#+#.#-#', '#+#.#-#', '##...##', '.......'], '#b8c0c8', '#6a727e'],
  huella: [['#..#..#', '#..#..#', '.#.#.#.', '..###..', '.#+++#.', '.#+*+#.', '..###..'], '#8a6a48', '#5a4028'],
  dragon: [['..#....', '.#+#...', '#*++###', '#+#+++#', '#++--#.', '.#+#...', '..#....'], '#c83a3a', '#7a1e1e'],
  diana: [['..###..', '.#+++#.', '#+***+#', '#+*#*+#', '#+***+#', '.#+++#.', '..###..'], '#d84a3a', '#8a2a1a'],
  eter: [['...#...', '..#+#..', '.#+*+#.', '#++*++#', '.#+++#.', '..#+#..', '...#...'], '#7fe0ff', '#3a8ad8'],
};

/** Cartel con el pictograma del edificio. (x, y) = esquina del cartel (9×9). `colgado`: cuelga de una ménsula. */
export function cartel(ctx: Ctx, k: Mat, x: number, y: number, picto: keyof typeof PICTO, colgado = true) {
  if (k.lado) return; // el cartel solo se ve desde el frente
  const [filas, col, som] = PICTO[picto];
  if (colgado) { R(ctx, O, x - 1, y - 2, 11, 1); px(ctx, O, x + 1, y - 1); px(ctx, O, x + 7, y - 1); }
  const borde = k.era === 1 ? k.madera[0] : k.era === 2 ? k.madera[0] : k.era === 4 ? k.metal[1] : k.metal[0];
  R(ctx, O, x - 1, y - 1, 11, 11); R(ctx, borde, x, y, 9, 9); R(ctx, picto === 'cruz' ? '#c8281e' : '#f4e8c8', x + 1, y + 1, 7, 7); // la cruz, blanca sobre rojo
  filas.forEach((f, j) => { for (let i = 0; i < 7; i++) { const ch = f[i]; if (ch === '.') continue; px(ctx, ch === '#' ? '#2a1a0e' : ch === '*' ? '#ffffff' : ch === '-' ? som : col, x + 1 + i, y + 1 + j); } });
  if (k.era >= 3) { px(ctx, k.metal[1], x, y); px(ctx, k.metal[1], x + 8, y); }
}

/** Valla baja (estacas, cerca de piedra, verja de hierro…) a lo ancho. */
export function valla(ctx: Ctx, k: Mat, x: number, y: number, w: number) {
  if (k.era === 1) { for (let i = 0; i < w; i += 2) { R(ctx, O, x + i, y - 1, 1, 4); R(ctx, k.madera[1], x + i, y, 1, 3); } R(ctx, k.madera[2], x, y + 1, w, 1); return; }
  if (k.era === 2) { R(ctx, O, x, y, w, 3); R(ctx, k.zocalo[0], x, y, w, 2); R(ctx, k.zocalo[1], x, y, w, 1); return; }
  R(ctx, O, x, y, w, 1); for (let i = 0; i < w; i += 2) R(ctx, k.metal[k.era === 5 ? 1 : 0], x + i, y - 2, 1, 4);
  R(ctx, k.metal[0], x, y + 1, w, 1);
}

/** Barril (o tinaja) pequeño. */
export function barril(ctx: Ctx, k: Mat, x: number, y: number) {
  R(ctx, O, x - 1, y - 1, 5, 6); R(ctx, k.madera[0], x, y, 3, 4); R(ctx, k.madera[1], x, y, 1, 4);
  R(ctx, k.era >= 3 ? k.metal[0] : k.madera[2], x, y + 1, 3, 1); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[2], x, y + 3, 3, 1);
}
/** Caja de madera. */
export function caja(ctx: Ctx, k: Mat, x: number, y: number, w = 4, h = 3) {
  R(ctx, O, x - 1, y - 1, w + 2, h + 2); R(ctx, k.madera[1], x, y, w, h); R(ctx, k.madera[2], x, y + h - 1, w, 1); R(ctx, k.madera[2], x + Math.floor(w / 2), y, 1, h);
}
/** Engranaje de latón (eras 3-5). */
export function rueda(ctx: Ctx, k: Mat, cx: number, cy: number, r: number) {
  ctx.fillStyle = O; ctx.beginPath(); ctx.arc(cx, cy, r + 1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = k.metal[0]; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  for (let a = 0; a < 8; a++) R(ctx, k.metal[0], Math.round(cx + Math.cos((a * Math.PI) / 4) * (r + 1)) - 1, Math.round(cy + Math.sin((a * Math.PI) / 4) * (r + 1)) - 1, 2, 2);
  R(ctx, k.metal[1], Math.round(cx - r / 2), Math.round(cy - r / 2), 1, 1);
  R(ctx, O, Math.round(cx) - 1, Math.round(cy) - 1, 2, 2);
}
/** Brillo de éter (era 5): un farol azul con halo. */
export function luzEter(ctx: Ctx, x: number, y: number) {
  R(ctx, 'rgba(127,224,255,0.28)', x - 2, y - 2, 5, 5);
  R(ctx, O, x - 1, y - 1, 3, 3); R(ctx, '#7fe0ff', x, y, 1, 1);
}

/** v0.99.161-162: adornos STEAMPUNK de latón para los edificios polares (piedra azul): gárgola-dragón que echa vapor azul,
 *  engranaje y manómetro. Para que todos los edificios de la Era Polar compartan el mismo estilo. */
export const LAT = '#c8902c', LAT_L = '#f2c230', LAT_O = '#8a6420';
export function latonPolar(ctx: Ctx) {
  const gargola = (x: number, y: number, dir: number) => { // cabeza de dragón de latón con cuernos que echa vapor azul
    R(ctx, O, x - 1, y - 1, 5, 4); R(ctx, LAT, x, y, 3, 2); R(ctx, LAT_L, x, y, 3, 1); R(ctx, LAT_O, x + (dir > 0 ? 3 : -1), y + 1, 1, 1);
    R(ctx, '#e8dcc0', x + (dir > 0 ? 0 : 2), y - 2, 1, 2); R(ctx, '#ff6a2a', x + 1, y, 1, 1); R(ctx, 'rgba(154,216,255,0.7)', x + (dir > 0 ? 4 : -3), y + 1, 2, 1);
  };
  const engranaje = (cx: number, cy: number, r: number) => {
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(cx, cy, r + 1.5, 0, Math.PI * 2); ctx.fill();
    for (let a = 0; a < 8; a++) R(ctx, LAT_O, Math.round(cx + Math.cos((a * Math.PI) / 4) * (r + 1)), Math.round(cy + Math.sin((a * Math.PI) / 4) * (r + 1)), 1, 1);
    ctx.fillStyle = LAT; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); R(ctx, LAT_L, cx - 1, cy - r, 2, 1); R(ctx, O, cx, cy, 1, 1);
  };
  const manometro = (x: number, y: number) => { R(ctx, O, x - 1, y - 1, 5, 5); R(ctx, '#eef6ff', x, y, 3, 3); R(ctx, LAT, x - 1, y - 1, 5, 1); R(ctx, '#b8322e', x + 1, y, 1, 2); };
  return { gargola, engranaje, manometro };
}
