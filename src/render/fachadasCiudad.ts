// v0.99.95 — EDIFICIOS DE CIUDAD pedidos por el usuario: hospicio, vertedero, dique y cementerio. Cada uno cambia con la era
// (materiales y piezas propias) igual que su efecto (mejorasEra.ts). 32×40 px; el suelo está en y≈37.
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, tubo, farol, cartel, valla, luzEter, rueda, LAT, LAT_L } from './kit';
import type { Fachada } from './fachadas';

const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);
const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
/** Vecinito con ropa de color (de 3×5 px). */
const gente = (ctx: Ctx, x: number, y: number, c: string) => { R(ctx, O, x - 1, y - 1, 4, 7); R(ctx, '#e8c8a0', x, y, 2, 2); R(ctx, c, x, y + 2, 2, 3); };

export const FACHADAS_CIUDAD = {
  // hospicio: casa de caridad (era 1) → hospicio de piedra → comedor social de vapor → asilo de ladrillo → casa de acogida del éter
  hospicio(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const b = k.era >= 2 ? chimenea(ctx, k, 22, 6, 7) : undefined;
    pared(ctx, k, 3, 15, 26, 22);
    if (k.era > 1) zocalo(ctx, k, 3, 35, 26, 2);
    tejado(ctx, k, 1, 8, 30, 8);
    for (const x of [6, 22]) ventana(ctx, k, x, 20, 4, 4);
    puerta(ctx, k, 14, 27, 5, 10);
    if (k.era >= 3) { R(ctx, O, 2, 14, 28, 1); }
    // cola de gente con cuenco: pan para los pobres
    gente(ctx, 2, 31, '#8a6a4a'); gente(ctx, 7, 31, '#6a7a8a'); gente(ctx, 24, 31, '#9a5a4a'); gente(ctx, 28, 31, '#7a8a5a');
    R(ctx, O, 11, 34, 3, 3); R(ctx, '#d8a868', 12, 35, 1, 1); // cesto de pan
    cartel(ctx, k, 11, k.era === 1 ? 4 : 2, 'cruz', k.era === 1);
    if (k.era === 3) { R(ctx, O, 25, 17, 4, 3); R(ctx, '#ffd870', 26, 18, 2, 1); }
    if (k.era === 4) for (const x of [9, 25]) { R(ctx, O, x, 10, 1, 3); px(ctx, '#ffd870', x, 10); }
    if (k.era === 5) { luzEter(ctx, 16, 24); luzEter(ctx, 5, 17); }
    return b;
  },
  // vertedero: foso con basura y cuervos (1) → vertedero vallado (2) → incinerador de vapor (3) → compactadora (4) → reciclador del éter (5)
  vertedero(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const monton = (x: number, y: number, w: number, c: string) => { for (let i = 0; i < w; i += 2) { const h = 3 + ((i * 7 + x) % 5); R(ctx, O, x + i - 1, y - h - 1, 4, h + 2); R(ctx, c, x + i, y - h, 2, h); } };
    if (k.era === 1) { R(ctx, O, 1, 28, 30, 9); R(ctx, '#4a3a2a', 2, 29, 28, 7); monton(4, 30, 22, '#8a7a5a'); for (const x of [6, 16, 24]) { R(ctx, '#1a1a1a', x, 20 + (x % 5), 3, 1); px(ctx, '#1a1a1a', x - 1, 19 + (x % 5)); } valla(ctx, k, 0, 35, 32); }
    else if (k.era === 2) { monton(3, 36, 18, '#9a8a6a'); valla(ctx, k, 0, 28, 32); pared(ctx, k, 21, 20, 9, 16); tejado(ctx, k, 20, 15, 11, 6); puerta(ctx, k, 23, 28, 4, 8); }
    else if (k.era === 3) { pared(ctx, k, 4, 18, 14, 19); zocalo(ctx, k, 4, 35, 14, 2); tubo(ctx, k, 20, 4, 33, 6); R(ctx, O, 19, 3, 8, 3); R(ctx, '#6a4a3a', 20, 4, 6, 1); for (const x of [7, 12]) R(ctx, '#ff8a2a', x, 28, 3, 3); monton(20, 37, 10, '#8a7a6a'); }
    else if (k.era === 4) { pared(ctx, k, 3, 16, 20, 21); for (let y = 18; y < 34; y += 4) R(ctx, k.metal[1], 4, y, 18, 1); R(ctx, O, 24, 12, 7, 25); R(ctx, k.metal[0], 25, 13, 5, 23); R(ctx, O, 25, 20, 5, 4); R(ctx, '#ffd870', 26, 21, 3, 2); monton(0, 37, 6, '#8a8a8a'); tubo(ctx, k, 8, 2, 14, 5); }
    else { circ(ctx, O, 16, 26, 13); circ(ctx, '#3a5a6a', 16, 26, 12); circ(ctx, '#6ad8c0', 16, 26, 7); circ(ctx, '#bff4ff', 16, 26, 3); R(ctx, O, 3, 36, 26, 2); luzEter(ctx, 16, 14); luzEter(ctx, 5, 30); luzEter(ctx, 27, 30); }
    cartel(ctx, k, 21, k.era === 1 ? 6 : 3, 'caldero', false);
    return k.era === 3 ? ([23, 4] as [number, number]) : k.era === 4 ? ([10, 2] as [number, number]) : undefined;
  },
  // dique: estacas y tierra (1) → muro de piedra con compuerta (2) → compuerta de hierro (3) → esclusa de hormigón (4) → barrera de éter (5)
  dique(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 0, 28, 32, 9); R(ctx, '#2e6a9a', 1, 29, 30, 7); for (let x = 2; x < 30; x += 5) R(ctx, '#6ab0e0', x, 31, 3, 1); // agua
    if (k.era === 1) { R(ctx, O, 0, 19, 32, 9); R(ctx, '#7a5a3a', 1, 20, 30, 7); for (let x = 1; x < 31; x += 3) { R(ctx, O, x, 14, 2, 14); R(ctx, k.madera[1], x, 15, 1, 12); } R(ctx, '#5a4a2a', 1, 20, 30, 2); }
    else {
      const z = k.era >= 4 ? k.metal : k.zocalo;
      R(ctx, O, 0, 16, 32, 13); R(ctx, z[0], 1, 17, 30, 11); for (let y = 19; y < 28; y += 3) for (let x = 1 + (y % 2) * 2; x < 31; x += 5) { R(ctx, z[1], x, y, 3, 1); R(ctx, z[2], x, y + 1, 3, 1); }
      R(ctx, O, 12, 14, 9, 15); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[1], 13, 15, 7, 13); // compuerta
      for (let y = 17; y < 27; y += 3) R(ctx, k.era >= 3 ? k.metal[2] : k.madera[2], 13, y, 7, 1);
      R(ctx, O, 15, 8, 3, 7); R(ctx, k.metal[1], 16, 9, 1, 5); if (k.era >= 3) { circ(ctx, O, 16.5, 8, 3.5); circ(ctx, k.metal[0], 16.5, 8, 2.5); px(ctx, k.metal[1], 15, 7); } // manivela / rueda
    }
    if (k.era === 5) { for (const x of [4, 9, 24, 28]) luzEter(ctx, x, 14); R(ctx, '#6ad8c0', 1, 28, 30, 1); }
    if (k.era >= 3) farol(ctx, k, 28, 14);
    cartel(ctx, k, 2, 3, 'gota', false);
    return;
  },
  // crematorio: nave baja con su gran chimenea; un ciprés y la puerta oscura
  crematorio(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32); const b = chimenea(ctx, k, 22, 2, 14);
    pared(ctx, k, 4, 18, 24, 19); if (k.era > 1) zocalo(ctx, k, 4, 35, 24, 2); tejado(ctx, k, 2, 11, 28, 8);
    ventana(ctx, k, 7, 22, 4, 4); puerta(ctx, k, 14, 27, 6, 10); R(ctx, O, 0, 20, 5, 17); R(ctx, '#2f5a3a', 1, 21, 3, 14);
    if (k.era === 5) luzEter(ctx, 24, 24);
    return b;
  },
  // cementerio: túmulos y cruces de madera (1) → camposanto con capilla (2) → verja de hierro y panteón (3) → mausoleo de piedra (4) → jardín de las almas (5)
  cementerio(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    valla(ctx, k, 0, 33, 32);
    const lapida = (x: number, y: number, tipo: number) => {
      if (k.era === 1 || tipo === 0) { R(ctx, O, x - 1, y - 1, 5, 7); R(ctx, '#7a4e2a', x + 1, y, 1, 5); R(ctx, '#7a4e2a', x, y + 1, 3, 1); R(ctx, '#7a5a3a', x - 1, y + 5, 5, 2); }
      else { R(ctx, O, x - 1, y - 1, 5, 7); R(ctx, '#b8b0a4', x, y, 3, 5); R(ctx, '#e0d8cc', x, y, 1, 5); px(ctx, '#7a7268', x + 1, y + 1); px(ctx, '#7a7268', x + 1, y + 2); }
    };
    for (const [x, y, t] of [[3, 30, 0], [9, 32, 1], [14, 29, 1], [20, 32, 0], [26, 30, 1], [6, 26, 1], [24, 25, 0]] as const) lapida(x, y, t);
    if (k.era >= 2) { pared(ctx, k, 10, 14, 12, 14); zocalo(ctx, k, 10, 26, 12, 2); tejado(ctx, k, 8, 8, 16, 7); puerta(ctx, k, 14, 20, 4, 8); R(ctx, O, 15, 2, 1, 7); R(ctx, k.adorno[1], 15, 3, 1, 5); R(ctx, k.adorno[1], 13, 5, 5, 1); }
    if (k.era === 3) for (const x of [2, 28]) { R(ctx, O, x, 18, 2, 15); for (let y = 19; y < 33; y += 3) px(ctx, k.metal[1], x, y); }
    if (k.era >= 4) { R(ctx, O, 9, 12, 14, 2); R(ctx, k.zocalo[1], 10, 12, 12, 1); for (const x of [11, 19]) { R(ctx, O, x, 14, 2, 14); R(ctx, '#ece4d4', x, 14, 1, 14); } }
    if (k.era === 5) { for (const [x, y] of [[4, 22], [27, 20], [16, 12], [8, 18]]) luzEter(ctx, x, y); }
    if (k.era === 1) { circ(ctx, O, 16, 20, 7); circ(ctx, '#5a4a3a', 16, 20, 6); R(ctx, O, 12, 25, 9, 3); }
    cartel(ctx, k, 22, k.era >= 2 ? 1 : 8, 'cruz', false);
    return;
  },
  // monumento a los caídos: túmulo de piedras (1) → obelisco (2) → estatua de bronce en pedestal (3) → monumento de mármol con escalinata (4) → llama eterna de éter (5)
  monumento(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    if (k.era === 1) { R(ctx, O, 6, 22, 20, 14); R(ctx, '#7a7468', 7, 23, 18, 12); for (const [x, y] of [[9, 24], [15, 22], [20, 26], [12, 29]]) { R(ctx, O, x, y, 6, 5); R(ctx, '#9a9488', x + 1, y + 1, 4, 3); } R(ctx, O, 15, 8, 2, 16); R(ctx, '#5a3a22', 15, 9, 1, 14); R(ctx, '#b8322e', 16, 9, 5, 3); }
    else if (k.era === 2) { R(ctx, O, 8, 30, 16, 6); R(ctx, k.zocalo[1], 9, 31, 14, 4); R(ctx, O, 12, 5, 8, 26); R(ctx, '#a8a296', 13, 6, 6, 24); R(ctx, '#c8c2b4', 13, 6, 2, 24); R(ctx, O, 14, 2, 4, 4); R(ctx, '#a8a296', 15, 3, 2, 2); }
    else if (k.era === 3) { R(ctx, O, 6, 28, 20, 8); R(ctx, k.metal[1], 7, 29, 18, 6); R(ctx, O, 10, 22, 12, 7); R(ctx, '#7a5a30', 11, 23, 10, 5); R(ctx, O, 13, 6, 6, 17); R(ctx, '#a86a2a', 14, 7, 4, 15); R(ctx, O, 12, 3, 8, 5); R(ctx, '#c88a3a', 13, 4, 6, 3); R(ctx, '#e8b860', 14, 4, 2, 1); }
    else if (k.era === 4) { for (const [x, w, y] of [[3, 26, 33], [6, 20, 30], [9, 14, 27]] as const) { R(ctx, O, x, y, w, 4); R(ctx, '#ece4d4', x + 1, y + 1, w - 2, 2); } R(ctx, O, 12, 6, 8, 21); R(ctx, '#f4efe4', 13, 7, 6, 19); R(ctx, '#c8c2b4', 17, 7, 2, 19); R(ctx, O, 11, 3, 10, 4); R(ctx, '#ece4d4', 12, 4, 8, 2); }
    else { R(ctx, O, 6, 29, 20, 7); R(ctx, '#2a3a4a', 7, 30, 18, 5); R(ctx, O, 11, 24, 10, 6); R(ctx, '#3a5a6a', 12, 25, 8, 4); R(ctx, O, 13, 10, 6, 15); R(ctx, '#4a8a9a', 14, 11, 4, 13); luzEter(ctx, 16, 6); luzEter(ctx, 9, 26); luzEter(ctx, 23, 26); R(ctx, '#6ad8c0', 7, 36, 18, 1); }
    cartel(ctx, k, 24, k.era >= 2 ? 1 : 10, 'cruz', false);
    return;
  },
  // bodega: cuba de pieles bajo toldo (1) → bodega de barricas de piedra (2) → bodega con tuberías de vapor (3) → depósitos de acero (4) → alambique de éter (5)
  bodega(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const b = k.era >= 3 ? chimenea(ctx, k, 25, 7, 8) : undefined;
    pared(ctx, k, 3, 16, 26, 21); if (k.era > 1) zocalo(ctx, k, 3, 35, 26, 2);
    tejado(ctx, k, 1, 9, 30, 8);
    puerta(ctx, k, 21, 28, 5, 9); ventana(ctx, k, 6, 21, 4, 4);
    for (const [x, y] of [[6, 30], [12, 30], [9, 25]]) { R(ctx, O, x - 1, y - 1, 7, 8); R(ctx, k.madera[1], x, y, 5, 6); R(ctx, k.madera[2], x, y + 2, 5, 1); R(ctx, k.metal[0], x, y + 1, 5, 1); R(ctx, '#7a2a4a', x + 2, y + 3, 1, 1); } // barricas
    if (k.era >= 4) { R(ctx, O, 15, 20, 5, 10); R(ctx, k.metal[1], 16, 21, 3, 8); }
    if (k.era === 5) { luzEter(ctx, 10, 20); luzEter(ctx, 27, 18); }
    cartel(ctx, k, 11, 1, 'jarra', false);
    return b;
  },
  // telar de seda: telar de mano bajo techo de paja (1) → taller de telares de madera (2) → telar de vapor con correas (3) → telar mecánico con rodillos (4) → telar de hilo de éter (5)
  telar(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const b = k.era >= 3 ? chimenea(ctx, k, 6, 7, 8) : undefined;
    pared(ctx, k, 3, 16, 26, 21); if (k.era > 1) zocalo(ctx, k, 3, 35, 26, 2);
    tejado(ctx, k, 1, 9, 30, 8);
    puerta(ctx, k, 14, 28, 5, 9);
    R(ctx, O, 5, 21, 9, 9); R(ctx, k.madera[1], 6, 22, 7, 7); for (let x = 7; x < 13; x += 2) R(ctx, ['#d8438a', '#e8c030', '#4a8ad8'][(x >> 1) % 3], x, 22, 1, 7); R(ctx, k.madera[0], 6, 25, 7, 1); // telar con hilos
    R(ctx, O, 21, 24, 8, 12); R(ctx, '#e8c8e0', 22, 25, 6, 10); R(ctx, '#c88ab8', 22, 25, 2, 10); R(ctx, '#f8e8f0', 25, 25, 1, 10); // rollo de seda
    if (k.era >= 3) { rueda(ctx, k, 17, 22, 3); }
    if (k.era === 5) { luzEter(ctx, 26, 20); luzEter(ctx, 8, 19); }
    cartel(ctx, k, 11, 1, 'rueda', false);
    return b;
  },
  // joyería: banco de orfebre con toldo (1) → joyería de gremio con escaparate (2) → joyería con reja de hierro (3) → escaparate de cristal (4) → joyería del éter (5)
  joyeria(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 3, 16, 26, 21); if (k.era > 1) zocalo(ctx, k, 3, 35, 26, 2);
    tejado(ctx, k, 1, 9, 30, 8);
    puerta(ctx, k, 19, 28, 5, 9);
    R(ctx, O, 5, 22, 11, 11); R(ctx, k.vidrio[0], 6, 23, 9, 9); R(ctx, k.vidrio[1], 6, 27, 9, 1); // escaparate
    for (const [x, c] of [[7, '#e8402a'], [10, '#3a8ad8'], [13, '#4ad87a']] as const) { R(ctx, O, x, 29, 3, 3); R(ctx, c, x + 1, 30, 1, 1); R(ctx, '#fff0a0', x, 29, 1, 1); } // gemas
    if (k.era >= 3) for (let x = 6; x < 15; x += 3) R(ctx, k.metal[2], x, 23, 1, 9);
    if (k.era >= 4) { R(ctx, '#ffffff', 8, 24, 1, 1); R(ctx, '#ffffff', 12, 25, 1, 1); }
    if (k.era === 5) { luzEter(ctx, 4, 20); luzEter(ctx, 27, 20); }
    cartel(ctx, k, 11, 1, 'corona', false);
    return;
  },
  // hipódromo: pista con cuerdas (1) → gradas de madera (2) → grada de hierro con banderas (3) → estadio con techo y marcador (4) → pista de luz del éter (5)
  hipodromo(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 0, 27, 32, 10); R(ctx, '#b8884a', 1, 28, 30, 8); R(ctx, '#d8aa6a', 1, 28, 30, 1); for (let x = 3; x < 30; x += 6) R(ctx, '#9a6a34', x, 32, 3, 1); // pista
    for (const x of [0, 8, 16, 24, 30]) { R(ctx, O, x, 24, 2, 5); R(ctx, k.madera[1], x, 25, 1, 3); } R(ctx, O, 0, 25, 32, 1);
    for (const [x, c] of [[5, '#5aa040'], [15, '#d8802a'], [24, '#4a8ad8']] as const) { R(ctx, O, x - 1, 29, 6, 4); R(ctx, c, x, 30, 4, 2); R(ctx, c, x + 4, 29, 1, 1); R(ctx, O, x, 33, 1, 2); R(ctx, O, x + 3, 33, 1, 2); } // lagartos corriendo
    if (k.era === 1) { for (const x of [2, 28]) { R(ctx, O, x, 14, 2, 11); R(ctx, k.madera[1], x, 15, 1, 9); } R(ctx, O, 2, 14, 28, 1); for (let x = 4; x < 28; x += 4) R(ctx, ['#d8432e', '#f0d27a'][(x / 4) % 2], x, 15, 2, 5); }
    else { pared(ctx, k, 1, 12, 30, 12, k.era >= 3 ? k.metal : k.madera); if (k.era >= 3) for (let x = 3; x < 30; x += 4) R(ctx, O, x, 13, 1, 10); tejado(ctx, k, -1, 6, 34, 7); for (const x of [6, 14, 22]) for (let y = 15; y < 22; y += 3) { px(ctx, '#e8d0a0', x, y); px(ctx, '#d8432e', x + 2, y + 1); } }
    if (k.era === 2) for (const x of [4, 27]) { R(ctx, O, x, 2, 1, 7); R(ctx, '#d8432e', x + 1, 2, 4, 3); }
    if (k.era === 3) for (const x of [3, 28]) { R(ctx, O, x, 1, 1, 6); R(ctx, '#3a8ad8', x + 1, 1, 4, 3); }
    if (k.era === 4) { R(ctx, O, 11, 1, 10, 6); R(ctx, '#1a1a2a', 12, 2, 8, 4); for (const x of [13, 16, 19]) px(ctx, '#ffd870', x, 4); }
    if (k.era === 5) { for (const x of [3, 10, 22, 29]) luzEter(ctx, x, 10); R(ctx, '#6ad8c0', 1, 36, 30, 1); }
    cartel(ctx, k, 11, k.era === 1 ? 4 : 0, 'corona', false);
    return;
  },
  // oficina del censo: escribanía con libros (1) → registro de piedra (2) → oficina de vapor con archivo (3) → oficina de fichas perforadas (4) → registro del éter (5)
  censo(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    const b = k.era >= 3 ? chimenea(ctx, k, 24, 8, 7) : undefined;
    pared(ctx, k, 3, 16, 26, 21); if (k.era > 1) zocalo(ctx, k, 3, 35, 26, 2);
    tejado(ctx, k, 1, 9, 30, 8);
    for (const x of [6, 22]) ventana(ctx, k, x, 21, 4, 5);
    puerta(ctx, k, 14, 28, 5, 9);
    R(ctx, O, 8, 31, 5, 6); R(ctx, '#e8d8a8', 9, 32, 3, 4); R(ctx, '#7a5a3a', 9, 33, 3, 1); // mesa con pergamino
    for (const [x, c] of [[19, '#8a3a2a'], [21, '#2a5a8a'], [23, '#5a7a3a']] as const) { R(ctx, O, x - 1, 30, 3, 7); R(ctx, c, x, 31, 1, 5); } // libros
    if (k.era >= 4) for (let x = 6; x < 26; x += 4) R(ctx, '#f4ecd8', x, 18, 2, 2);
    if (k.era === 5) { luzEter(ctx, 16, 24); luzEter(ctx, 5, 18); }
    cartel(ctx, k, 11, 2, 'libro', false);
    return b;
  },
  // v0.99.359 casa del cartógrafo: torre redonda de vigía con cono de paja y mapa en caballete (1) → torre de piedra almenada (2)
  // → cúpula de latón con catalejo (3) → cúpula de acero con globo de observación (4) → esfera del éter que flota (5). Ala baja con taller.
  cartografo(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 15, 22, 15, 15); if (k.era > 1) zocalo(ctx, k, 15, 35, 15, 2);
    if (k.era <= 2) tejado(ctx, k, 13, 16, 19, 7);
    else { R(ctx, O, 14, 20, 17, 3); R(ctx, k.metal[0], 15, 21, 15, 1); for (let x = 15; x < 30; x += 3) R(ctx, O, x, 17, 1, 4); }
    ventana(ctx, k, 24, 26, 4, 4); puerta(ctx, k, 17, 29, 4, 8);
    // torre redonda (sombras a los lados para que parezca cilíndrica)
    pared(ctx, k, 2, 11, 13, 26); R(ctx, 'rgba(0,0,0,.22)', 2, 11, 2, 26); R(ctx, 'rgba(0,0,0,.1)', 4, 11, 1, 26); R(ctx, 'rgba(255,255,255,.14)', 11, 11, 2, 26);
    if (k.era > 1) zocalo(ctx, k, 2, 35, 13, 2);
    ventana(ctx, k, 7, 15, 3, 4); ventana(ctx, k, 7, 25, 3, 4);
    if (k.era === 1) { for (let i = 0; i < 9; i++) { const w = 2 + i * 1.5; R(ctx, O, Math.round(8.5 - w / 2) - 1, 2 + i, Math.round(w) + 2, 1); R(ctx, k.tejado[0], Math.round(8.5 - w / 2), 2 + i, Math.round(w), 1); } R(ctx, O, 8, 0, 1, 3); }
    else if (k.era === 2) { R(ctx, O, 1, 8, 15, 4); R(ctx, k.pared[0], 2, 9, 13, 2); for (const x of [2, 6, 10, 13]) { R(ctx, O, x - 1, 5, 4, 4); R(ctx, k.pared[1], x, 6, 2, 3); } }
    else {
      const cup = k.era === 3 ? LAT : k.era === 4 ? k.metal[0] : '#3a5a6a';
      circ(ctx, O, 8.5, 11, 7); circ(ctx, cup, 8.5, 11, 6); R(ctx, 'rgba(255,255,255,.3)', 6, 7, 2, 2); R(ctx, O, 1, 11, 15, 1);
      R(ctx, O, 10, 4, 9, 3); R(ctx, k.era === 3 ? LAT_L : k.metal[1], 11, 5, 7, 1); R(ctx, O, 18, 3, 2, 5); // catalejo
      if (k.era === 4) { circ(ctx, O, 25, 6, 4.5); circ(ctx, '#c84a3a', 25, 6, 3.5); R(ctx, '#f4ecd8', 23, 5, 4, 1); R(ctx, O, 25, 10, 1, 7); }
      if (k.era === 5) { circ(ctx, '#6ad8c0', 25, 7, 3.5); circ(ctx, '#bff4ff', 25, 7, 1.5); luzEter(ctx, 8, 20); }
    }
    // caballete con un mapa delante del taller
    R(ctx, O, 27, 29, 1, 8); R(ctx, O, 30, 29, 1, 8); R(ctx, O, 26, 27, 6, 6); R(ctx, '#e8d8a8', 27, 28, 4, 4); R(ctx, '#c8322e', 28, 29, 2, 1); R(ctx, '#3a7ac0', 27, 31, 3, 1);
    cartel(ctx, k, 19, 18, 'brujula', false);
    return;
  },
  // v0.99.366 cámara de comercio y oficios: edificio ancho de dos plantas con pórtico de columnas, frontón y torre del reloj
  // con 8 banderolas (una por vocación). Era 1 lonja de madera; 2 piedra con arcos; 3 latón; 4 acero y cristal; 5 éter.
  camara_comercio(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 1, 16, 30, 19); if (k.era > 1) zocalo(ctx, k, 1, 33, 30, 2);
    // torre central del reloj
    pared(ctx, k, 12, 4, 8, 13); R(ctx, O, 11, 3, 10, 2); R(ctx, k.era === 3 ? LAT : k.era >= 4 ? k.metal[0] : k.zocalo[0], 12, 2, 8, 1);
    circ(ctx, O, 16, 9, 3); circ(ctx, k.era === 5 ? '#bff4ff' : '#f4ecd8', 16, 9, 2.3); R(ctx, O, 16, 7, 1, 2); R(ctx, O, 16, 9, 2, 1);
    if (k.era === 5) luzEter(ctx, 16, 1);
    // frontón
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(0, 17); ctx.lineTo(16, 12); ctx.lineTo(32, 17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = k.era === 3 ? LAT : k.era >= 4 ? k.metal[1] : k.zocalo[0]; ctx.beginPath(); ctx.moveTo(3, 16); ctx.lineTo(16, 13); ctx.lineTo(29, 16); ctx.closePath(); ctx.fill();
    // pórtico: columnas
    const col = k.era === 1 ? k.madera[0] : k.era === 4 ? k.metal[0] : k.era === 5 ? '#d8f4f0' : '#e8e0cc';
    for (const x of [3, 8, 22, 27]) { R(ctx, O, x - 1, 18, 3, 15); R(ctx, col, x, 18, 1, 15); }
    // puerta y ventanas de la planta alta
    R(ctx, O, 12, 24, 8, 11); R(ctx, '#3a2a1a', 13, 25, 6, 10); R(ctx, '#e8c050', 15, 29, 1, 1);
    ventana(ctx, k, 4, 19, 3, 3); ventana(ctx, k, 25, 19, 3, 3);
    // banderolas de las 8 vocaciones bajo el frontón
    ['#8a8a92', '#e870a0', '#e8c050', '#7cc070', '#6ad8f0', '#a070e8', '#f0d890', '#3a7ac0'].forEach((c, i) => { R(ctx, O, 2 + i * 3.6, 17, 2, 4); R(ctx, c, 2.5 + i * 3.6, 17, 1, 3); });
    // escalinata
    R(ctx, O, 9, 35, 14, 1); R(ctx, '#b8b0a0', 10, 34, 12, 1);
    cartel(ctx, k, 21, 24, 'balanza', false);
    return;
  },
  // v0.99.365 sala de armas: nave larga con bóveda de cañón, armero de lanzas y escudos delante y un muñeco de prácticas.
  // Era 1 empalizada y lona; 2 bóveda de piedra; 3 bóveda de latón con remaches; 4 nave de acero con lucernario; 5 cristal y éter.
  sala_armas(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, '#9a8a6a', 0, 33, 32, 4); for (let x = 2; x < 30; x += 5) R(ctx, '#b8a888', x, 34, 3, 1); // arena del patio
    pared(ctx, k, 4, 18, 24, 15); if (k.era > 1) zocalo(ctx, k, 4, 31, 24, 2);
    const boveda = k.era === 1 ? '#c8b088' : k.era === 2 ? k.zocalo[0] : k.era === 3 ? LAT : k.era === 4 ? k.metal[0] : '#6ad8c0';
    // bóveda de medio cañón (vista de frente: un arco)
    circ(ctx, O, 16, 19, 13); circ(ctx, boveda, 16, 19, 12); R(ctx, O, 2, 19, 28, 2); R(ctx, k.pared[0], 4, 20, 24, 1);
    if (k.era === 1) for (let x = 6; x < 27; x += 4) R(ctx, '#a08860', x, 9, 1, 10); // costuras de la lona
    if (k.era === 3) for (let a = 0.2; a < Math.PI; a += 0.35) R(ctx, O, Math.round(16 - Math.cos(a) * 10), Math.round(19 - Math.sin(a) * 10), 1, 1); // remaches
    if (k.era === 4) { R(ctx, O, 11, 6, 10, 3); R(ctx, '#bfe4f4', 12, 7, 8, 1); } // lucernario
    if (k.era === 5) { circ(ctx, '#bff4ff', 16, 13, 3); luzEter(ctx, 16, 10); }
    // portón con dos espadas cruzadas encima
    R(ctx, O, 12, 24, 8, 9); R(ctx, '#3a2a1a', 13, 25, 6, 8); R(ctx, O, 16, 25, 1, 8);
    R(ctx, '#d8d8e0', 11, 20, 1, 1); R(ctx, '#d8d8e0', 12, 21, 1, 1); R(ctx, '#d8d8e0', 13, 22, 1, 1); R(ctx, '#d8d8e0', 20, 20, 1, 1); R(ctx, '#d8d8e0', 19, 21, 1, 1); R(ctx, '#d8d8e0', 18, 22, 1, 1);
    ventana(ctx, k, 6, 23, 3, 4); ventana(ctx, k, 23, 23, 3, 4);
    // armero de lanzas (izquierda) y escudos colgados
    R(ctx, O, 0, 26, 4, 1); for (const x of [0, 2]) { R(ctx, O, x, 19, 1, 14); R(ctx, '#d8d8e0', x, 18, 1, 2); }
    circ(ctx, O, 6, 30, 2); circ(ctx, '#c83a2a', 6, 30, 1.4); circ(ctx, O, 26, 30, 2); circ(ctx, '#3a6ac0', 26, 30, 1.4);
    // muñeco de prácticas (derecha)
    R(ctx, O, 29, 24, 1, 10); R(ctx, O, 27, 26, 5, 1); circ(ctx, '#c8a060', 29.5, 23, 1.6); R(ctx, '#c8a060', 28, 25, 3, 4);
    cartel(ctx, k, 12, 14, 'espada', false);
    return;
  },
  // v0.99.360 casa de fieras: nave larga y baja con tres puertas de jaula + pajarera de cúpula de barrotes al lado.
  // Era 1 paja y troncos; 2 piedra; 3 cúpula de latón; 4 acero y remaches; 5 barrotes de luz del éter.
  casa_fieras(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    // pajarera: cúpula de barrotes (izquierda)
    const bar = k.era === 1 ? k.madera[0] : k.era === 3 ? LAT : k.era === 5 ? '#6ad8c0' : k.metal[0];
    R(ctx, 'rgba(120,170,90,.35)', 2, 16, 11, 20); circ(ctx, 'rgba(120,170,90,.35)', 7.5, 16, 5.5);
    for (let x = 2; x <= 12; x += 3) R(ctx, bar, x, 16, 1, 20);
    ctx.strokeStyle = O; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(7.5, 16.5, 6, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = bar; ctx.beginPath(); ctx.arc(7.5, 16.5, 5, Math.PI, 0); ctx.stroke(); R(ctx, O, 1, 16, 13, 1); R(ctx, O, 1, 35, 13, 2);
    R(ctx, O, 7, 9, 1, 2); R(ctx, '#3a3a3a', 6, 25, 3, 1); R(ctx, '#e8c050', 6, 23, 2, 2); R(ctx, '#c8322e', 8, 23, 1, 1); // pájaro en su percha
    // nave larga de las jaulas
    pared(ctx, k, 13, 23, 19, 14); if (k.era > 1) zocalo(ctx, k, 13, 35, 19, 2);
    if (k.era <= 2) tejado(ctx, k, 12, 18, 21, 6);
    else { R(ctx, O, 12, 20, 21, 4); R(ctx, k.era === 3 ? LAT : k.metal[0], 13, 21, 19, 2); for (let x = 14; x < 32; x += 4) R(ctx, O, x, 21, 1, 1); }
    for (const x of [14, 20, 26]) { R(ctx, O, x, 27, 5, 10); R(ctx, '#2a2420', x + 1, 28, 3, 9); for (let i = x + 1; i < x + 4; i += 1) if ((i - x) % 2 === 1) R(ctx, bar, i, 28, 1, 9); }
    R(ctx, '#8a6a4a', 22, 34, 2, 2); R(ctx, '#e8e0d0', 16, 35, 1, 1); // una cría asomada y un hueso
    if (k.era === 5) { luzEter(ctx, 7, 12); luzEter(ctx, 28, 25); }
    cartel(ctx, k, 21, 18, 'huella', false);
    return;
  },
  // aduana: garita con barrera (1) → casa de peaje de piedra (2) → aduana con balanza de hierro (3) → puesto fronterizo con inspección (4) → portal de aduanas del éter (5)
  aduana(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, '#8a7a62', 0, 33, 32, 4); for (let x = 1; x < 31; x += 4) R(ctx, '#b0a088', x, 35, 2, 1); // camino
    pared(ctx, k, 1, 14, 9, 23, k.era >= 3 ? k.pared : k.pared); pared(ctx, k, 22, 14, 9, 23);
    tejado(ctx, k, -1, 8, 13, 7); tejado(ctx, k, 20, 8, 13, 7);
    R(ctx, O, 11, 13, 10, 5); R(ctx, k.zocalo[0], 12, 14, 8, 3); // dintel
    ventana(ctx, k, 3, 21, 4, 4); ventana(ctx, k, 24, 21, 4, 4);
    R(ctx, O, 10, 29, 12, 3); for (let x = 11; x < 21; x += 4) { R(ctx, '#d8432e', x, 30, 2, 1); R(ctx, '#f4ecd8', x + 2, 30, 2, 1); } R(ctx, O, 9, 27, 2, 10); // barrera rayada
    gente(ctx, 25, 31, '#4a6aa8');
    if (k.era === 5) { luzEter(ctx, 16, 22); luzEter(ctx, 16, 27); } else if (k.era >= 3) farol(ctx, k, 15, 20);
    cartel(ctx, k, 11, 1, 'balanza', false);
    return;
  },
  // refugio: cueva con puerta de tablas (1) → sótano de piedra (2) → búnker de hierro (3) → búnker de hormigón (4) → cúpula del éter (5)
  // v0.99.252 escuela de capitanes de navío: nave larga de aulas + torre-faro con mástil de señales y aparejo.
  // pilotos con mástil de troncos (1) → escuela de piedra con cúpula de vigía (2) → academia de vapor con chimenea (3) → academia de acero con reloj (4) → almirantazgo del éter
  escuela_naval(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 0, 34, 32, 3); R(ctx, '#2e5a8a', 1, 35, 30, 1); // muelle de prácticas con agua
    pared(ctx, k, 2, 22, 19, 13); if (k.era > 1) zocalo(ctx, k, 2, 33, 19, 2);
    tejado(ctx, k, 0, 17, 23, 6);
    for (const x of [4, 9, 14]) ventana(ctx, k, x, 25, 3, 4);
    puerta(ctx, k, 17, 27, 3, 7);
    // torre de vigía redonda
    R(ctx, O, 21, 9, 9, 26); R(ctx, k.era >= 4 ? k.metal[1] : k.era >= 2 ? '#b8b0a0' : k.madera[1], 22, 10, 7, 24);
    for (let y = 14; y < 32; y += 5) R(ctx, O, 23, y, 2, 2);
    if (k.era >= 2) { ctx.fillStyle = O; ctx.beginPath(); ctx.arc(25.5, 9, 5, Math.PI, 0); ctx.fill(); ctx.fillStyle = k.era >= 5 ? '#7fe0ff' : k.era >= 3 ? '#d8b040' : '#4a8a7a'; ctx.beginPath(); ctx.arc(25.5, 9, 4, Math.PI, 0); ctx.fill(); }
    else { R(ctx, O, 20, 7, 11, 3); R(ctx, k.madera[2], 21, 8, 9, 1); }
    // mástil de señales con banderas y aparejo hasta la nave
    R(ctx, O, 25, 0, 1, 6); R(ctx, '#c8322e', 26, 1, 4, 2); R(ctx, '#f2c230', 26, 3, 3, 1);
    ctx.strokeStyle = O; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(25, 1); ctx.lineTo(3, 18); ctx.moveTo(25, 2); ctx.lineTo(12, 17); ctx.stroke();
    // maqueta de barco en el muelle
    R(ctx, O, 4, 33, 9, 2); R(ctx, k.madera[1], 5, 33, 7, 1); R(ctx, O, 8, 28, 1, 5); R(ctx, '#e8e4d8', 9, 29, 3, 3);
    if (k.era >= 3) chimenea(ctx, k, 4, 12, 6);
    if (k.era === 4) { circ(ctx, O, 11, 20, 2); circ(ctx, '#f0ece0', 11, 20, 1); }
    if (k.era === 5) { luzEter(ctx, 25, 6); luzEter(ctx, 8, 24); }
    cartel(ctx, k, 7, k.era === 1 ? 19 : 18, 'ancla', k.era === 1);
    return;
  },
  // v0.99.253 calabozo: bloque bajo y macizo semienterrado con torreón redondo y rejas; empalizada con cepo (1) →
  // mazmorra de piedra (2) → prisión de hierro con remaches (3) → penal de acero con focos (4) → celdas de éter
  calabozo(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    if (k.era === 1) { for (let x = 1; x < 31; x += 3) { R(ctx, O, x, 20, 3, 17); R(ctx, k.madera[1], x + 1, 21, 1, 16); px(ctx, O, x + 1, 19); } R(ctx, O, 8, 29, 16, 3); R(ctx, k.madera[2], 9, 30, 14, 1); for (const x of [11, 15, 19]) R(ctx, O, x, 30, 2, 2); cartel(ctx, k, 11, 14, 'casco', true); return; }
    // bloque macizo
    R(ctx, O, 1, 20, 22, 17); R(ctx, k.era >= 3 ? k.metal[2] : '#8a8478', 2, 21, 20, 16);
    for (let y = 23; y < 36; y += 4) R(ctx, k.era >= 3 ? k.metal[1] : '#6a6458', 2, y, 20, 1);
    for (const x of [4, 10, 16]) { R(ctx, O, x, 25, 4, 4); for (let i = 0; i < 4; i += 2) R(ctx, '#2a2a30', x + i, 25, 1, 4); }
    R(ctx, O, 9, 31, 6, 6); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[1], 10, 32, 4, 5);
    if (k.era >= 3) for (let x = 3; x < 22; x += 3) px(ctx, '#d8d0b8', x, 21);
    // torreón redondo
    R(ctx, O, 21, 8, 10, 29); R(ctx, k.era >= 3 ? k.metal[1] : '#9a9488', 22, 9, 8, 28);
    for (let x = 21; x <= 29; x += 3) R(ctx, O, x, 5, 2, 4);
    R(ctx, O, 24, 15, 3, 5); R(ctx, '#2a2a30', 25, 15, 1, 5);
    if (k.era >= 4) { R(ctx, O, 25, 2, 2, 4); R(ctx, '#fff0a0', 26, 2, 1, 2); ctx.fillStyle = 'rgba(255,240,160,0.18)'; ctx.beginPath(); ctx.moveTo(26, 3); ctx.lineTo(10, 18); ctx.lineTo(16, 20); ctx.fill(); }
    if (k.era === 5) { luzEter(ctx, 12, 27); luzEter(ctx, 26, 12); }
    cartel(ctx, k, 7, 18, 'casco', false);
    return;
  },
  // v0.99.254 molino de coral: nave baja junto a una gran rueda de paletas (o trituradora), montones de coral rosa y sacos de pasta.
  // rueda de madera (1) → molino de piedra (2) → trituradora de vapor (3) → trituradora de acero (4) → molino de éter
  molino_coral(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 0, 33, 12, 4); R(ctx, '#2e5a8a', 1, 34, 10, 2); // canal
    // gran rueda
    const rx = 7, ry = 25;
    circ(ctx, O, rx, ry, 8); circ(ctx, k.era >= 3 ? k.metal[1] : k.madera[1], rx, ry, 7); circ(ctx, O, rx, ry, 2);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; R(ctx, O, Math.round(rx + Math.cos(a) * 6), Math.round(ry + Math.sin(a) * 6), 2, 2); }
    // nave
    pared(ctx, k, 13, 20, 17, 17); if (k.era > 1) zocalo(ctx, k, 13, 35, 17, 2);
    tejado(ctx, k, 11, 14, 21, 7);
    ventana(ctx, k, 16, 24, 3, 3); puerta(ctx, k, 23, 28, 4, 9);
    if (k.era >= 3) chimenea(ctx, k, 26, 4, 7);
    // coral rosa y sacos de pasta
    for (const [x, y] of [[13, 33], [16, 34]]) { R(ctx, O, x, y - 3, 4, 4); R(ctx, '#f07a8a', x + 1, y - 2, 2, 2); px(ctx, '#ffb0b8', x + 1, y - 3); }
    for (const x of [28, 30]) { R(ctx, O, x - 1, 31, 3, 6); R(ctx, '#e8dcc0', x, 32, 1, 4); }
    if (k.era === 4) R(ctx, O, 13, 19, 17, 1);
    if (k.era === 5) { luzEter(ctx, rx, ry); luzEter(ctx, 20, 18); }
    cartel(ctx, k, 15, 12, 'piedra', false);
    return;
  },
  faro_costa(ctx: Ctx, k: Mat) { // v0.99.263: torre alta y estrecha sobre las rocas; la luz cambia con la era
    suelo(ctx, 0, 37, 32);
    for (const [x, w] of [[3, 9], [20, 10], [9, 14]] as [number, number][]) { R(ctx, O, x, 31, w, 6); R(ctx, '#7a7a80', x + 1, 32, w - 2, 5); R(ctx, '#9a9aa2', x + 1, 32, w - 2, 1); } // rocas
    const pie = k.era >= 3 ? k.metal[1] : k.zocalo[1], banda = k.era >= 2 ? '#c83a3a' : k.madera[1];
    for (let y = 9; y < 33; y++) { const w = 6 + Math.round((y - 9) * 0.18); R(ctx, O, 16 - w / 2 - 1, y, w + 2, 1); R(ctx, (Math.floor((y - 9) / 5) % 2 && k.era >= 2) ? banda : pie, 16 - w / 2, y, w, 1); }
    puerta(ctx, k, 14, 28, 4, 5); ventana(ctx, k, 15, 18, 2, 3);
    R(ctx, O, 11, 7, 10, 2); R(ctx, k.era >= 4 ? k.metal[0] : '#3a3a40', 12, 7, 8, 1); // balcón
    R(ctx, O, 13, 2, 6, 5); R(ctx, k.era === 5 ? '#9ad8ff' : k.era >= 3 ? '#fff2a0' : '#ff9a3a', 14, 3, 4, 3); // linterna
    R(ctx, O, 12, 1, 8, 1); px(ctx, O, 16, 0);
    if (k.era >= 3) { ctx.fillStyle = k.era === 5 ? 'rgba(154,216,255,0.35)' : 'rgba(255,240,160,0.3)'; ctx.beginPath(); ctx.moveTo(18, 4); ctx.lineTo(32, 0); ctx.lineTo(32, 9); ctx.closePath(); ctx.fill(); }
    if (k.era === 1) { px(ctx, '#ffd04a', 15, 2); px(ctx, '#ff6a2a', 16, 1); }
    if (k.era === 5) luzEter(ctx, 16, 4);
    return;
  },
  refugio(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(16, 37, 15, 17, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = k.era >= 4 ? '#6a6e74' : k.era === 3 ? '#7a6a58' : '#6a8a4a'; ctx.beginPath(); ctx.ellipse(16, 37, 14, 16, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = k.era >= 4 ? '#8a8e94' : '#8aaa5a'; ctx.beginPath(); ctx.ellipse(12, 27, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, O, 10, 25, 12, 12); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[1], 11, 26, 10, 11);
    for (let y = 28; y < 36; y += 3) R(ctx, k.era >= 3 ? k.metal[2] : k.madera[2], 11, y, 10, 1);
    if (k.era >= 3) { circ(ctx, O, 16, 31, 3); circ(ctx, k.metal[1], 16, 31, 2); }
    if (k.era === 5) { luzEter(ctx, 16, 14); luzEter(ctx, 6, 30); luzEter(ctx, 26, 30); }
    for (const x of [2, 28]) { R(ctx, O, x, 30, 2, 7); px(ctx, '#ffd870', x, 29); }
    cartel(ctx, k, 11, 6, 'casco', false);
    return;
  },
  // puerta de la ciudad: portón de troncos con puente levadizo (1) → arco de piedra con rastrillo (2) → puerta blindada (3) → puerta de acero con compuerta (4) → portal de éter (5)
  puerta_ciudad(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 0, 33, 32, 4); R(ctx, '#2e5a8a', 1, 34, 30, 2); // foso
    pared(ctx, k, 0, 10, 9, 24, k.zocalo); pared(ctx, k, 23, 10, 9, 24, k.zocalo);
    for (const x of [0, 4, 23, 27]) R(ctx, k.zocalo[1], x, 7, 3, 4);
    R(ctx, O, 8, 12, 16, 22); R(ctx, k.zocalo[0], 9, 13, 14, 3); R(ctx, '#2a1a10', 9, 16, 14, 18);
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(16, 18, 7, Math.PI, 0); ctx.fill();
    if (k.era === 1) { for (let x = 10; x < 23; x += 3) { R(ctx, O, x, 14, 2, 20); R(ctx, k.madera[1], x, 15, 1, 18); } }
    else { for (let x = 10; x < 23; x += 3) R(ctx, k.metal[k.era >= 3 ? 0 : 2], x, 16, 1, 18); for (let y = 20; y < 33; y += 4) R(ctx, k.metal[1], 9, y, 14, 1); }
    R(ctx, O, 9, 31, 14, 6); R(ctx, k.madera[1], 10, 32, 12, 4); for (let x = 11; x < 22; x += 3) R(ctx, k.madera[2], x, 32, 1, 4); // puente levadizo
    if (k.era === 5) { luzEter(ctx, 16, 6); luzEter(ctx, 4, 8); luzEter(ctx, 27, 8); }
    cartel(ctx, k, 11, 0, 'llave', false);
    return;
  },
  // caldera de barrio: brasero común (1-2) → caldera de vapor (3) → caldera de acero con tuberías (4) → núcleo de éter (5)
  caldera(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 4, 18, 24, 19); if (k.era > 1) zocalo(ctx, k, 4, 35, 24, 2);
    tejado(ctx, k, 2, 12, 28, 7);
    const b = chimenea(ctx, k, 22, 1, 12, 4);
    circ(ctx, O, 12, 28, 8); circ(ctx, k.era >= 4 ? k.metal[0] : '#6a4a3a', 12, 28, 7); circ(ctx, k.era >= 4 ? k.metal[1] : '#8a6a4a', 10, 26, 3);
    R(ctx, O, 9, 33, 7, 4); R(ctx, '#ff8a2a', 10, 34, 5, 2); R(ctx, '#ffd870', 11, 35, 3, 1); // fogón
    tubo(ctx, k, 20, 20, 12, 5); R(ctx, O, 20, 26, 10, 3); R(ctx, k.metal[0], 21, 27, 8, 1);
    puerta(ctx, k, 24, 28, 4, 9);
    if (k.era === 5) { luzEter(ctx, 12, 26); luzEter(ctx, 26, 20); }
    cartel(ctx, k, 11, 3, 'fuego', false);
    return b;
  },
  // red de tuberías de vapor: caseta de bombeo con tubos (1-2: acueducto de madera) → válvulas de latón (3) → colector de acero (4) → red de éter (5)
  tuberias(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 3, 19, 14, 18); tejado(ctx, k, 1, 13, 18, 7); puerta(ctx, k, 7, 28, 4, 9);
    const col = k.era >= 4 ? k.metal : k.era === 3 ? ['#b8782a', '#e0a050', '#7a4a1a'] : k.madera;
    R(ctx, O, 17, 27, 15, 4); R(ctx, col[0], 18, 28, 13, 2); R(ctx, col[1], 18, 28, 13, 1);
    for (const x of [20, 28]) { R(ctx, O, x - 1, 20, 4, 9); R(ctx, col[0], x, 21, 2, 7); }
    R(ctx, O, 19, 19, 11, 3); R(ctx, col[0], 20, 20, 9, 1);
    for (const [x, y] of [[20, 20], [28, 20]]) { circ(ctx, O, x + 1, y, 3); circ(ctx, '#e8e0c8', x + 1, y, 2); R(ctx, O, x + 1, y - 1, 1, 1); }
    for (let x = 18; x < 30; x += 4) { px(ctx, '#ffffff', x, 17 - (x % 3)); px(ctx, '#e0e8f0', x + 1, 15 - (x % 3)); } // vapor
    if (k.era === 5) { luzEter(ctx, 24, 24); luzEter(ctx, 8, 16); }
    cartel(ctx, k, 4, 1, 'rueda', false);
    return;
  },
} satisfies Record<string, Fachada>;
