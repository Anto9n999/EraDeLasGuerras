// v0.99.303 — Edificios de las CADENAS INDUSTRIALES (industria.ts). Cada uno con su forma: cobertizo abierto con sierra y troncos,
// taller de ventanales, silo redondo con torre de molienda, nave baja con tanques, nave larguísima de dos chimeneas,
// gran nave con grúa pórtico y andén de carga con vagón. Cuatro vistas (k.lado: 0 frente, 1 derecha, 2 trasera, 3 izquierda).
import { type Ctx, type Mat, O, R, LAT, LAT_L, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, tubo, barril, caja } from './kit';

const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const humo = (ctx: Ctx, x: number, y: number) => { R(ctx, 'rgba(210,210,210,0.7)', x - 1, y - 3, 3, 2); R(ctx, 'rgba(210,210,210,0.5)', x + 1, y - 6, 3, 2); R(ctx, 'rgba(210,210,210,0.3)', x - 1, y - 9, 3, 2); };
const LADRILLO: [string, string, string] = ['#a84a32', '#c8644a', '#7a3424'];
const ACERO: [string, string, string] = ['#7a8290', '#a4acb8', '#545c68'];
const TRONCO = '#6a4a2a', TRONCO_L = '#8a6238', ASERRIN = '#e8d49a';

export const FACHADAS_CADENAS = {
  // TABLONERA: cobertizo abierto sobre postes, pilas de troncos a un lado, tablones apilados al otro y una sierra circular en medio
  tablonera(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    for (const x of [1, 15, 29]) { R(ctx, O, x - 1, 17, 4, 20); R(ctx, k.madera[1], x, 18, 2, 18); }
    R(ctx, O, 0, 14, 32, 5); R(ctx, k.tejado[0], 1, 15, 30, 3); R(ctx, k.tejado[1], 1, 15, 30, 1); R(ctx, k.tejado[2], 1, 17, 30, 1);
    const [cx, cy] = chimenea(ctx, k, 24, 3, 12, 4); humo(ctx, cx, cy);
    if (lado === 0 || lado === 2) {
      for (let f = 0; f < 3; f++) for (let i = 0; i < 4 - f; i++) { circ(ctx, O, 5 + i * 4 + f * 2, 33 - f * 3, 2.3); circ(ctx, TRONCO_L, 5 + i * 4 + f * 2, 33 - f * 3, 1.6); } // pila de troncos
      for (let i = 0; i < 4; i++) { R(ctx, O, 20, 24 + i * 3, 11, 4); R(ctx, ASERRIN, 21, 25 + i * 3, 9, 2); R(ctx, '#b8a068', 21, 26 + i * 3, 9, 1); } // tablones
      circ(ctx, O, 14, 27, 5); circ(ctx, '#c8d0d8', 14, 27, 4); circ(ctx, '#6a727e', 14, 27, 1.5); for (let a = 0; a < 8; a++) R(ctx, '#e8eef4', Math.round(14 + Math.cos(a * 0.785) * 4.6), Math.round(27 + Math.sin(a * 0.785) * 4.6), 1, 1); // sierra
      R(ctx, O, 8, 31, 12, 3); R(ctx, k.madera[1], 9, 32, 10, 1); // mesa
    } else { for (let i = 0; i < 5; i++) { R(ctx, O, 5 + i * 5, 24, 4, 12); R(ctx, TRONCO, 6 + i * 5, 25, 2, 10); } }
    R(ctx, ASERRIN, 3, 36, 26, 1);
  },
  // EBANISTERÍA: taller de tejado a dos aguas con muchos ventanales, muebles terminados en la puerta y un rótulo de silla
  ebanisteria(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 2, 18, 28, 19); zocalo(ctx, k, 2, 34, 28, 3);
    for (let y = 0; y < 9; y++) { const hw = 15 - Math.round(y * 1.5); R(ctx, O, 16 - hw - 1, 9 + y, hw * 2 + 2, 1); R(ctx, y < 2 ? k.tejado[1] : k.tejado[0], 16 - hw, 10 + y, hw * 2, 1); }
    R(ctx, O, 1, 18, 30, 1);
    const [cx, cy] = chimenea(ctx, k, 24, 2, 11, 3); humo(ctx, cx, cy);
    if (lado === 0) {
      for (const x of [4, 22]) { ventana(ctx, k, x, 22, 6, 7); R(ctx, O, x + 3, 22, 1, 7); }
      puerta(ctx, k, 13, 26, 6, 11);
      R(ctx, O, 11, 12, 10, 6); R(ctx, '#e8d8a8', 12, 13, 8, 4); R(ctx, O, 14, 14, 4, 1); R(ctx, O, 14, 14, 1, 3); R(ctx, O, 17, 14, 1, 3); R(ctx, O, 14, 16, 4, 1); // rótulo: silla
      R(ctx, O, 3, 31, 7, 5); R(ctx, '#a8602a', 4, 32, 5, 3); R(ctx, O, 23, 30, 6, 6); R(ctx, '#7a4a22', 24, 31, 4, 1); R(ctx, '#7a4a22', 24, 34, 4, 1); // muebles fuera
    } else if (lado === 2) { for (const x of [5, 13, 21]) ventana(ctx, k, x, 23, 4, 6); }
    else { ventana(ctx, k, 6, 24, 4, 5); ventana(ctx, k, 22, 24, 4, 5); puerta(ctx, k, 13, 27, 5, 10); }
  },
  // MOLINO DE VAPOR: silo redondo de ladrillo con cúpula y torre de molienda alta con chimenea, sacos en la puerta
  molino_vapor(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    // silo (izquierda)
    R(ctx, O, 2, 14, 16, 23); R(ctx, LADRILLO[0], 3, 15, 14, 22); R(ctx, LADRILLO[1], 3, 15, 4, 22); R(ctx, LADRILLO[2], 14, 15, 3, 22);
    for (let y = 17; y < 36; y += 4) R(ctx, ACERO[2], 3, y, 14, 1); // aros
    for (let y = 0; y < 6; y++) { const hw = 8 - y * 1.3; R(ctx, O, 10 - hw - 1, 9 + y, hw * 2 + 2, 1); R(ctx, y < 2 ? ACERO[1] : ACERO[0], 10 - hw, 10 + y, hw * 2, 1); }
    R(ctx, O, 10, 6, 1, 4); R(ctx, ACERO[1], 10, 6, 1, 3);
    // torre de molienda (derecha)
    pared(ctx, k, 18, 10, 11, 27, LADRILLO); zocalo(ctx, k, 18, 34, 11, 3); tejado(ctx, k, 17, 7, 13, 4);
    const [cx, cy] = chimenea(ctx, k, 22, -3, 11, 4); humo(ctx, cx, cy);
    tubo(ctx, k, 17, 18, 9, 3); // tubería del silo a la torre
    if (lado === 0) {
      ventana(ctx, k, 21, 14, 3, 4); ventana(ctx, k, 21, 22, 3, 4); puerta(ctx, k, 5, 28, 6, 9);
      for (const x of [20, 25]) { R(ctx, O, x, 32, 4, 5); R(ctx, '#e8dcc0', x + 1, 33, 2, 3); R(ctx, '#c8b890', x + 1, 35, 2, 1); } // sacos de harina
    } else if (lado === 2) { ventana(ctx, k, 21, 16, 3, 4); R(ctx, O, 6, 20, 5, 7); R(ctx, '#3a3a42', 7, 21, 3, 5); } // trampilla
    else { ventana(ctx, k, 21, 18, 3, 4); }
  },
  // CONSERVERA: nave baja y ancha con tanques de acero a un lado, cintas con latas en la fachada y un cartel de lata
  conservera(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 0, 22, 22, 15, LADRILLO); zocalo(ctx, k, 0, 34, 22, 3); tejado(ctx, k, -1, 18, 24, 5);
    for (let x = 1; x < 22; x += 3) R(ctx, LADRILLO[2], x, 24, 1, 8); // pilastras
    // tanques cilíndricos
    for (const [x, h] of [[23, 16], [28, 12]] as const) { R(ctx, O, x - 1, 37 - h - 1, 6, h + 1); R(ctx, ACERO[0], x, 37 - h, 4, h); R(ctx, ACERO[1], x, 37 - h, 1, h); R(ctx, ACERO[2], x, 37 - h + 3, 4, 1); R(ctx, ACERO[2], x, 35, 4, 1); R(ctx, O, x + 1, 37 - h - 3, 2, 3); }
    tubo(ctx, k, 22, 24, 8, 3);
    const [cx, cy] = chimenea(ctx, k, 4, 6, 12, 3); humo(ctx, cx, cy);
    if (lado === 0) {
      puerta(ctx, k, 3, 27, 6, 10); ventana(ctx, k, 12, 26, 3, 4);
      R(ctx, O, 14, 29, 8, 5); R(ctx, '#5a5a62', 15, 30, 6, 3); for (const x of [15, 17, 19]) { R(ctx, O, x, 28, 2, 3); R(ctx, '#e8c050', x, 28, 2, 2); R(ctx, '#d8d8e0', x, 28, 2, 1); } // cinta con latas
      R(ctx, O, 8, 19, 6, 4); R(ctx, '#d8d8e0', 9, 20, 4, 2); R(ctx, '#d8432e', 9, 21, 4, 1); // cartel: lata
    } else if (lado === 2) { for (const x of [3, 9, 15]) ventana(ctx, k, x, 26, 3, 4); }
    else { ventana(ctx, k, 4, 26, 3, 4); ventana(ctx, k, 13, 26, 3, 4); }
  },
  // LAMINADORA: nave larguísima con dos chimeneas, tejado de chapa, rodillos al aire a un lado y lingotes al rojo en la puerta
  laminadora(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 0, 22, 32, 15, ACERO); zocalo(ctx, k, 0, 35, 32, 2); tejado(ctx, k, -1, 18, 34, 5);
    for (let x = 0; x < 32; x += 4) R(ctx, O, x, 18, 1, 5); // costillas del techo
    for (const x of [6, 24]) { const [cx, cy] = chimenea(ctx, k, x, -2, 20, 4); humo(ctx, cx, cy); }
    if (lado === 0) {
      for (const x of [3, 9, 18, 27]) ventana(ctx, k, x, 25, 3, 4);
      puerta(ctx, k, 12, 27, 5, 10);
      R(ctx, O, 20, 31, 11, 6); R(ctx, '#3a3a42', 21, 32, 9, 4); for (const y of [32, 34]) { R(ctx, '#5a626e', 21, y, 9, 1); circ(ctx, '#8a929e', 21, y, 1.4); circ(ctx, '#8a929e', 30, y, 1.4); } // rodillos
      R(ctx, O, 1, 33, 8, 3); R(ctx, '#ff7a2a', 2, 34, 6, 1); R(ctx, '#ffc060', 3, 34, 3, 1); // lingote al rojo
    } else if (lado === 2) { for (const x of [4, 12, 20, 27]) ventana(ctx, k, x, 25, 3, 4); }
    else { ventana(ctx, k, 4, 25, 3, 4); ventana(ctx, k, 25, 25, 3, 4); R(ctx, O, 12, 27, 7, 10); R(ctx, '#ff7a2a', 13, 28, 5, 8); R(ctx, '#ffc060', 14, 30, 3, 5); } // boca del horno
  },
  // FÁBRICA DE MAQUINARIA: gran nave con chimenea enorme y una GRÚA PÓRTICO sobre la fachada, engranaje grande en el frontón
  fabrica_maquinaria(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 0, 18, 32, 19, LADRILLO); zocalo(ctx, k, 0, 34, 32, 3); tejado(ctx, k, -1, 14, 34, 5);
    for (let y = 20; y < 34; y += 2) R(ctx, LADRILLO[2], 0, y, 32, 1);
    const [cx, cy] = chimenea(ctx, k, 26, -6, 20, 5); humo(ctx, cx, cy);
    // grúa pórtico: dos patas y un carril con gancho
    R(ctx, O, 3, 8, 2, 28); R(ctx, ACERO[0], 3, 9, 1, 27); R(ctx, O, 17, 8, 2, 28); R(ctx, ACERO[0], 17, 9, 1, 27);
    R(ctx, O, 2, 7, 18, 3); R(ctx, LAT, 3, 8, 16, 1);
    R(ctx, O, 10, 10, 1, 8); R(ctx, '#d8d8e0', 10, 10, 1, 7); R(ctx, O, 8, 17, 5, 3); R(ctx, LAT, 9, 18, 3, 1);
    if (lado === 0) {
      R(ctx, O, 20, 22, 10, 14); R(ctx, '#2a2a32', 21, 23, 8, 13); // portón
      for (const x of [22, 25]) R(ctx, '#3a3a44', x, 24, 1, 12);
      ventana(ctx, k, 7, 26, 3, 4); ventana(ctx, k, 13, 26, 3, 4);
      circ(ctx, O, 25, 17, 4); circ(ctx, LAT, 25, 17, 3); for (let a = 0; a < 8; a++) R(ctx, LAT_L, Math.round(25 + Math.cos(a * 0.785) * 4), Math.round(17 + Math.sin(a * 0.785) * 4), 1, 1); R(ctx, O, 24, 16, 2, 2); // engranaje
      caja(ctx, k, 3, 32, 5, 4); R(ctx, ACERO[1], 4, 33, 3, 2);
    } else if (lado === 2) { for (const x of [5, 12, 19, 26]) ventana(ctx, k, x, 25, 3, 4); }
    else { ventana(ctx, k, 5, 26, 3, 4); ventana(ctx, k, 25, 26, 3, 4); R(ctx, O, 12, 24, 8, 12); R(ctx, '#2a2a32', 13, 25, 6, 11); }
  },
  // TERMINAL DE CARGA: cobertizo con andén elevado, una grúa de carga, un vagón de mercancías sobre la vía y un camión
  terminal_carga(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 0, 18, 18, 14, k.pared); zocalo(ctx, k, 0, 30, 18, 2); tejado(ctx, k, -1, 14, 20, 5);
    R(ctx, O, 0, 31, 32, 3); R(ctx, '#8a8a92', 1, 32, 30, 1); // andén
    R(ctx, O, 0, 34, 32, 3); R(ctx, '#3a3a42', 0, 35, 32, 1); for (let x = 1; x < 32; x += 4) R(ctx, '#6a4a2a', x, 36, 2, 1); // vía
    // grúa
    R(ctx, O, 21, 6, 3, 26); R(ctx, LAT, 22, 7, 1, 25); R(ctx, O, 17, 5, 14, 3); R(ctx, LAT, 18, 6, 12, 1); R(ctx, O, 28, 8, 1, 9); R(ctx, '#d8d8e0', 28, 8, 1, 8); R(ctx, O, 26, 16, 5, 3); R(ctx, '#7a4a22', 27, 17, 3, 1);
    if (lado === 0) {
      puerta(ctx, k, 3, 20, 7, 12); ventana(ctx, k, 12, 21, 3, 4);
      R(ctx, O, 2, 26, 12, 6); // vagón sobre la vía
      R(ctx, O, 3, 28, 16, 7); R(ctx, '#8a4a2a', 4, 29, 14, 5); R(ctx, '#a8602a', 4, 29, 14, 1); R(ctx, '#3a2a1e', 10, 29, 1, 5); for (const x of [6, 15]) { circ(ctx, O, x, 35, 1.8); circ(ctx, '#6a6a72', x, 35, 1); }
      for (const x of [20, 24]) { caja(ctx, k, x, 28, 3, 3); }
    } else if (lado === 2) { ventana(ctx, k, 4, 21, 3, 4); ventana(ctx, k, 11, 21, 3, 4); barril(ctx, k, 6, 26); }
    else { puerta(ctx, k, 6, 22, 5, 10); barril(ctx, k, 14, 26); }
  },

  // FÁBRICA DE BOMBAS (Z5): búnker bajo y ancho de hormigón con franja de aviso, tolva de carga, silos y una torre de vigía; las vistas laterales sin puerta
  // POZO DE MINA (v0.99.334): castillete alto de vigas de hierro con la gran rueda de cables arriba, caseta del montacargas
  // con la boca del pozo, casa de máquinas con chimenea y una vía de vagonetas. Cuatro vistas.
  pozo_mina(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0, t = 1.2; // dibujo fijo (los edificios se hornean una vez)
    suelo(ctx, 0, 37, 32);
    const fr = lado === 1 || lado === 3; // de lado: el castillete se ve como una A
    const cx = lado === 3 ? 20 : 12;
    // patas del castillete
    for (let i = 0; i < 18; i++) {
      const a = Math.round(i * (fr ? 0.33 : 0.18));
      R(ctx, O, cx - 6 + a, 30 - i, 2, 1); R(ctx, O, cx + 5 - a, 30 - i, 2, 1);
    }
    for (let i = 0; i < 18; i++) { const a = Math.round(i * (fr ? 0.33 : 0.18)); R(ctx, ACERO[1], cx - 5 + a, 30 - i, 1, 1); R(ctx, ACERO[2], cx + 5 - a, 30 - i, 1, 1); }
    for (const y of [27, 21, 16]) { const a = Math.round((30 - y) * (fr ? 0.33 : 0.18)); R(ctx, O, cx - 5 + a, y, 11 - 2 * a, 1); } // travesaños
    for (const [y0, y1] of [[27, 21], [21, 16]] as const) for (let i = 0; i <= y0 - y1; i++) { const a = Math.round((30 - y0 + i) * (fr ? 0.33 : 0.18)); R(ctx, ACERO[0], cx - 4 + a + i, y0 - i, 1, 1); } // aspas
    // la rueda de cables, que gira
    const ry = 10, rr = fr ? 2.5 : 4.5;
    R(ctx, O, cx - 1, ry, 2, 3);
    ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, ry, rr, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c8b46a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(cx, ry, rr, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
    for (let a = 0; a < 4; a++) { const g = t * 2 + a * Math.PI / 4; R(ctx, '#8a7a4a', Math.round(cx + Math.cos(g) * rr * 0.8), Math.round(ry + Math.sin(g) * 3.6), 1, 1); }
    R(ctx, '#3a3a3a', cx, ry + 4, 1, 16); // cable
    // caseta del montacargas con la boca del pozo
    R(ctx, O, cx - 5, 28, 11, 9); R(ctx, '#5a4a3a', cx - 4, 29, 9, 7); R(ctx, '#7a6248', cx - 4, 29, 9, 1);
    R(ctx, '#151210', cx - 2, 31, 5, 5); R(ctx, '#e8b02a', cx - 2, 31, 5, 1);
    // casa de máquinas con chimenea
    const mx = lado === 3 ? 1 : 20;
    pared(ctx, k, mx, 22, 11, 15); zocalo(ctx, k, mx, 34, 11, 3);
    R(ctx, O, mx - 1, 20, 13, 3); R(ctx, k.tejado[0], mx, 21, 11, 1);
    const [hx, hy] = chimenea(ctx, k, mx + 7, 6, 15, 3); humo(ctx, hx, hy - Math.round((t * 3) % 2));
    if (lado === 0 || lado === 2) ventana(ctx, k, mx + 3, 25, 4, 4); else puerta(ctx, k, mx + 3, 28, 5, 9);
    // vía y vagoneta
    R(ctx, '#3a2a1e', 0, 36, 32, 1); for (let x = 1; x < 32; x += 4) R(ctx, '#6a4a2a', x, 35, 2, 1);
    if (lado === 0 || lado === 2) { const vx = 2 + Math.round((Math.sin(t * 0.7) + 1) * 3); R(ctx, O, vx, 31, 8, 5); R(ctx, '#6a6a72', vx + 1, 32, 6, 3); R(ctx, '#8a7a6a', vx + 1, 31, 6, 1); for (const w of [vx + 2, vx + 6]) circ(ctx, O, w, 36, 1.2); }
    else caja(ctx, k, lado === 3 ? 26 : 2, 31, 4, 4);
  },
  // TALLER DE AMULETOS: sala de piedra con cúpula de cristal, una gran estatua en el patio y un portón con joyas
  taller_amuletos(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 2, 20, 28, 17); zocalo(ctx, k, 2, 34, 28, 3);
    R(ctx, O, 8, 12, 16, 9); R(ctx, '#7a6a8a', 9, 13, 14, 8); R(ctx, '#a898ba', 9, 13, 14, 2); R(ctx, '#4a3e5a', 9, 19, 14, 2); // cúpula
    R(ctx, O, 12, 8, 8, 5); R(ctx, '#9ad8ee', 13, 9, 6, 4); R(ctx, '#e8fbff', 14, 9, 2, 2); R(ctx, O, 15, 5, 2, 4); R(ctx, '#ffd84a', 15, 5, 2, 2); // linterna de cristal
    if (lado === 0) {
      R(ctx, O, 13, 25, 6, 12); R(ctx, '#3a3040', 14, 26, 4, 11); R(ctx, '#c86ad8', 15, 28, 2, 2); R(ctx, '#5ad8c8', 15, 31, 2, 2); // portón con gemas
      for (const x of [5, 23]) { R(ctx, O, x, 24, 4, 5); R(ctx, '#1a1a2a', x + 1, 25, 2, 3); R(ctx, '#ffd84a', x + 1, 25, 2, 1); }
    } else if (lado === 2) { for (const x of [5, 13, 23]) { R(ctx, O, x, 25, 4, 5); R(ctx, '#1a1a2a', x + 1, 26, 2, 3); } }
    else { for (const x of [6, 22]) { R(ctx, O, x, 25, 4, 5); R(ctx, '#1a1a2a', x + 1, 26, 2, 3); R(ctx, '#c86ad8', x + 1, 26, 2, 1); } R(ctx, O, 13, 27, 6, 10); R(ctx, '#3a3040', 14, 28, 4, 9); }
    R(ctx, O, 25, 17, 5, 3); R(ctx, '#bfb8aa', 26, 14, 3, 6); R(ctx, '#d8d2c4', 26, 12, 3, 2); // estatua pequeña
  },
  fabrica_bombas(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 0, 22, 32, 15); R(ctx, '#8a8478', 1, 23, 30, 13); R(ctx, '#a8a296', 1, 23, 30, 2); R(ctx, '#6a645a', 1, 33, 30, 3);
    for (let x = 1; x < 31; x += 6) { R(ctx, '#e8b02a', x, 30, 3, 2); R(ctx, '#2a2420', x + 3, 30, 3, 2); } // franja de aviso
    for (const [x, h] of [[3, 13], [24, 16]] as const) { // silos de pólvora
      R(ctx, O, x - 1, 22 - h - 1, 8, h + 2); R(ctx, ACERO[0], x, 22 - h, 6, h); R(ctx, ACERO[1], x, 22 - h, 2, h); R(ctx, ACERO[2], x + 4, 22 - h, 2, h);
      R(ctx, O, x + 1, 22 - h - 3, 4, 3); R(ctx, '#c8442a', x + 2, 22 - h - 2, 2, 1);
    }
    R(ctx, O, 13, 9, 6, 14); R(ctx, '#6a645a', 14, 10, 4, 12); R(ctx, O, 12, 7, 8, 3); R(ctx, '#c8442a', 13, 8, 6, 1); // torre de vigía y sirena
    const [cx, cy] = chimenea(ctx, k, 9, 12, 14, 3); humo(ctx, cx, cy);
    if (lado === 0) {
      R(ctx, O, 12, 26, 8, 11); R(ctx, '#3a3630', 13, 27, 6, 10); R(ctx, '#e8b02a', 13, 27, 6, 1); // portón blindado
      for (const x of [4, 24]) { R(ctx, O, x, 26, 4, 3); R(ctx, '#1a1814', x + 1, 27, 2, 1); } // troneras
      for (const x of [6, 9]) { R(ctx, O, x, 33, 3, 3); R(ctx, '#2a2a2a', x, 34, 3, 2); R(ctx, '#c8442a', x + 1, 33, 1, 1); } // bombas en el suelo
    } else if (lado === 2) { for (const x of [5, 13, 21]) { R(ctx, O, x, 26, 4, 3); R(ctx, '#1a1814', x + 1, 27, 2, 1); } }
    else { R(ctx, O, 6, 26, 4, 3); R(ctx, '#1a1814', 7, 27, 2, 1); R(ctx, O, 22, 26, 4, 3); R(ctx, '#1a1814', 23, 27, 2, 1); R(ctx, O, 13, 28, 6, 9); R(ctx, '#3a3630', 14, 29, 4, 8); }
  },
  // SASTRERÍA: nave de ventanales corridos con tejado de dientes de sierra, rollos de tela en la puerta y un rótulo de percha
  sastreria(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 1, 20, 30, 17); zocalo(ctx, k, 1, 34, 30, 3);
    for (const x0 of [1, 11, 21]) for (let i = 0; i < 10; i++) { const h = Math.round(i * 0.6); R(ctx, O, x0 + i, 18 - h, 1, h + 3); R(ctx, i > 6 ? '#bfd8e8' : k.tejado[1], x0 + i, 19 - h, 1, h + 2); }
    const [cx, cy] = chimenea(ctx, k, 26, 4, 14, 3); humo(ctx, cx, cy);
    if (lado === 0) {
      for (const x of [3, 21]) { ventana(ctx, k, x, 24, 8, 6); R(ctx, O, x + 4, 24, 1, 6); }
      puerta(ctx, k, 13, 27, 6, 10);
      R(ctx, O, 12, 15, 8, 5); R(ctx, '#e8d8a8', 13, 16, 6, 3); R(ctx, O, 14, 16, 4, 1); R(ctx, O, 16, 17, 1, 2); R(ctx, O, 14, 18, 5, 1); // rótulo: percha
      for (const [x, c] of [[2, '#c83a4a'], [5, '#3a6ac8'], [23, '#e8c83a'], [26, '#3aa86a']] as const) { R(ctx, O, x, 31, 3, 6); R(ctx, c, x, 32, 3, 4); R(ctx, '#ffffff55', x, 32, 1, 4); } // rollos de tela
    } else if (lado === 2) { for (const x of [4, 12, 20, 26]) ventana(ctx, k, x, 25, 3, 5); }
    else { ventana(ctx, k, 4, 25, 4, 5); ventana(ctx, k, 22, 25, 4, 5); R(ctx, O, 13, 27, 6, 10); R(ctx, '#3a2a1e', 14, 28, 4, 9); }
  },
  // TALLER DEL MOBILIARIO REAL (única): palacete con cúpula dorada, columnata y escalinata, dos alas de talleres y una silla real en lo alto
  taller_real(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 0, 22, 32, 15, ['#e8dcc0', '#f4ecd8', '#b8a888']); zocalo(ctx, k, 0, 34, 32, 3); tejado(ctx, k, -1, 19, 34, 4);
    pared(ctx, k, 9, 12, 14, 10, ['#e8dcc0', '#f4ecd8', '#b8a888']);
    for (let y = 0; y < 9; y++) { const hw = Math.round(7 * Math.sqrt(Math.max(0, 1 - ((8 - y) / 9) ** 2))); R(ctx, O, 16 - hw - 1, 3 + y, hw * 2 + 2, 1); R(ctx, y < 3 ? LAT_L : LAT, 16 - hw, 4 + y, hw * 2, 1); } // cúpula dorada
    R(ctx, O, 15, 0, 2, 4); R(ctx, LAT_L, 15, 0, 1, 3);
    R(ctx, O, 14, 5, 4, 5); R(ctx, '#a8322e', 15, 6, 2, 3); R(ctx, O, 14, 9, 4, 1); // silla real en la cúpula
    if (lado === 0) {
      for (const x of [10, 14, 18, 21]) { R(ctx, O, x, 22, 2, 12); R(ctx, '#f4ecd8', x, 22, 1, 12); } // columnata
      puerta(ctx, k, 13, 26, 6, 11);
      for (const x of [2, 24]) { ventana(ctx, k, x, 25, 5, 6); }
      for (let i = 0; i < 3; i++) R(ctx, '#c8b898', 11 - i, 35 + (i === 2 ? 0 : 0), 10 + i * 2, 1); // escalinata
    } else if (lado === 2) { for (const x of [3, 12, 21, 26]) ventana(ctx, k, x, 25, 3, 5); }
    else { ventana(ctx, k, 3, 26, 4, 5); ventana(ctx, k, 25, 26, 4, 5); puerta(ctx, k, 13, 27, 6, 10); }
  },
  // GRAN CONSERVERÍA IMPERIAL (única): nave larga de ladrillo con TRES SILOS altos de distinta altura y una chimenea con el escudo
  conserveria_imperial(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 0, 24, 32, 13, LADRILLO); zocalo(ctx, k, 0, 34, 32, 3); tejado(ctx, k, -1, 20, 34, 5);
    for (const [x, h] of [[2, 22], [10, 28], [18, 18]] as const) { // silos
      R(ctx, O, x - 1, 37 - h - 1, 9, h + 1); R(ctx, ACERO[0], x, 37 - h, 7, h); R(ctx, ACERO[1], x, 37 - h, 2, h); R(ctx, ACERO[2], x + 5, 37 - h, 2, h);
      for (let y = 37 - h + 4; y < 35; y += 5) R(ctx, ACERO[2], x, y, 7, 1);
      R(ctx, O, x + 2, 37 - h - 3, 3, 3); R(ctx, ACERO[1], x + 2, 37 - h - 2, 3, 1); // tapa
    }
    const [cx, cy] = chimenea(ctx, k, 27, -4, 24, 5); humo(ctx, cx, cy);
    R(ctx, O, 25, 6, 9, 8); R(ctx, '#d8432e', 26, 7, 7, 6); R(ctx, LAT_L, 28, 8, 3, 4); R(ctx, O, 29, 9, 1, 2); // escudo imperial en la chimenea
    if (lado === 0) { puerta(ctx, k, 22, 26, 7, 11); for (const x of [10, 15]) ventana(ctx, k, x, 29, 3, 4); R(ctx, O, 1, 33, 8, 4); R(ctx, '#d8d8e0', 2, 34, 6, 2); for (const x of [3, 5, 7]) R(ctx, '#e8c050', x, 34, 1, 2); }
    else if (lado === 2) { for (const x of [4, 12, 20]) ventana(ctx, k, x, 28, 3, 4); }
    else { ventana(ctx, k, 5, 28, 3, 4); puerta(ctx, k, 13, 27, 6, 10); }
  },
  // FÁBRICA DE LOCOMOTORAS (única): inmensa nave con una locomotora a medio montar asomando, puente grúa y dos chimeneas
  fabrica_locomotoras(ctx: Ctx, k: Mat) {
    const lado = k.lado ?? 0;
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 0, 14, 32, 23, ACERO); zocalo(ctx, k, 0, 34, 32, 3); tejado(ctx, k, -1, 10, 34, 5);
    for (let x = 0; x < 32; x += 4) R(ctx, O, x, 10, 1, 5);
    for (const x of [4, 24]) { const [cx, cy] = chimenea(ctx, k, x, -8, 20, 5); humo(ctx, cx, cy); }
    R(ctx, O, 0, 15, 32, 3); R(ctx, LAT, 1, 16, 30, 1); R(ctx, O, 12, 15, 1, 7); R(ctx, '#d8d8e0', 12, 17, 1, 5); R(ctx, O, 10, 21, 5, 3); R(ctx, LAT, 11, 22, 3, 1); // puente grúa
    if (lado === 0) {
      R(ctx, O, 6, 24, 22, 13); R(ctx, '#1e1e26', 7, 25, 20, 12); // portón enorme abierto
      R(ctx, O, 9, 28, 14, 7); R(ctx, '#2a2a32', 10, 29, 12, 5); R(ctx, '#d8432e', 10, 33, 12, 1); // locomotora: caldera
      R(ctx, O, 20, 24, 4, 6); R(ctx, '#2a2a32', 21, 25, 2, 5); R(ctx, LAT_L, 21, 24, 2, 1); // chimenea de la loco
      for (const x of [12, 17, 22]) { circ(ctx, O, x, 35, 2.2); circ(ctx, '#8a929e', x, 35, 1.4); } // ruedas
      R(ctx, '#ffe8a0', 4, 20, 2, 2); R(ctx, '#ffe8a0', 26, 20, 2, 2);
    } else if (lado === 2) { for (const x of [4, 11, 18, 25]) ventana(ctx, k, x, 22, 4, 5); for (const x of [4, 11, 18, 25]) ventana(ctx, k, x, 29, 4, 4); }
    else { ventana(ctx, k, 4, 22, 4, 5); ventana(ctx, k, 24, 22, 4, 5); R(ctx, O, 11, 26, 10, 11); R(ctx, '#1e1e26', 12, 27, 8, 10); }
  },
};
