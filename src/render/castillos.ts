// v1.8: 15 aspectos del castillo (3 por era). Todo pixel art generado por código, como el resto del juego.
// v0.99.22: además crece en cada nivel (tamaño de escalas.ts tamCastillo): ya no vuelve a ser pequeño al cambiar de era.
import { tamCastillo, CASTILLO_K } from '../juego/escalas';
export const W_CAST = 64, H_CAST = 64;
export const spriteCastillo: HTMLCanvasElement[] = [];

interface Estilo { base: string; baseL: string; baseO: string; borde: string; techo: string; techoL: string; acento: string; acento2: string; ventana: string; puerta: string }
const ESTILOS: Estilo[] = [
  { base: '#8a5a2c', baseL: '#a8743a', baseO: '#6b4423', borde: '#2e1c0e', techo: '#c8a050', techoL: '#e0bf70', acento: '#b8322e', acento2: '#e8e0c8', ventana: '#ffb347', puerta: '#3a2410' },
  { base: '#9a8f80', baseL: '#bfb4a3', baseO: '#6f665a', borde: '#2f2820', techo: '#4a6aa8', techoL: '#6a8ac8', acento: '#b8322e', acento2: '#f2c230', ventana: '#ffe08a', puerta: '#4a3020' },
  { base: '#8f8a84', baseL: '#b4aea6', baseO: '#625e58', borde: '#2a2622', techo: '#d8b040', techoL: '#f6dc7a', acento: '#c06a32', acento2: '#e8b84e', ventana: '#ffd060', puerta: '#4a3020' },
  { base: '#a8553c', baseL: '#c8735a', baseO: '#74382a', borde: '#2a1812', techo: '#4a525c', techoL: '#6a7480', acento: '#8a98a8', acento2: '#f0d890', ventana: '#ffd878', puerta: '#2a2a30' },
  { base: '#e8e4f4', baseL: '#ffffff', baseO: '#a8a4c8', borde: '#3a2e5a', techo: '#8a6af0', techoL: '#c8b4ff', acento: '#6af0ff', acento2: '#f2c230', ventana: '#9af4ff', puerta: '#4a3a7a' },
];

/** v0.99.22: dibujo del castillo de nivel `nivel` (estilo de su era) con el tamaño `tam` (1-15): crece un poco en cada nivel. */
function dibujar(nivel: number, tam: number) {
  const era = Math.min(5, Math.ceil(nivel / 3)), { w: wt, h: ht } = tamCastillo(tam), g0 = (tam - 1) / 14;
  // v0.99.38: hueco arriba para dirigibles, cristales flotantes y agujas (antes se cortaban); se dibuja anclado abajo
  const W = Math.round((wt * 16) / CASTILLO_K), H = Math.round(64 + g0 * 60) + (tam === 1 ? 0 : 22);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const S = ESTILOS[era - 1], SUELO = H - 4, CX = W / 2, tema = (nivel - 1) % 3; // 0-2: escalón dentro de la era (más adornos)
  void ht;
  R('rgba(0,0,0,0.25)', 2, SUELO - 1, W - 4, 4);

  const bloque = (x: number, y: number, w: number, h: number, almenas: boolean) => {
    R(S.borde, x - 1, y - 1, w + 2, h + 2); R(S.base, x, y, w, h); R(S.baseL, x, y, Math.max(2, w * 0.15), h); R(S.baseO, x + w - Math.max(2, w * 0.15), y, Math.max(2, w * 0.15), h);
    if (era === 4) for (let yy = y + 3; yy < y + h; yy += 4) R(S.baseO, x, yy, w, 1); // ladrillo
    else if (era !== 1) for (let yy = y + 5; yy < y + h; yy += 5) for (let xx = x + 2 + ((yy / 5) % 2) * 3; xx < x + w - 2; xx += 7) R(S.baseO, xx, yy, 3, 1);
    else for (let xx = x + 3; xx < x + w; xx += 4) R(S.baseO, xx, y, 1, h); // tablones
    if (almenas && era !== 1) for (let xx = x; xx < x + w - 2; xx += 5) { R(S.borde, xx, y - 4, 4, 4); R(S.base, xx + 1, y - 3, 2, 3); }
  };
  const ventana = (x: number, y: number) => { R(S.borde, x - 1, y - 1, 4, 6); R(S.ventana, x, y, 2, 4); };
  const techo = (cx: number, y: number, w: number) => {
    const h = Math.round(w * 0.7);
    if (era === 3) { // cúpula de latón
      for (let i = 0; i < h; i++) { const ww = Math.round(w * Math.sqrt(1 - Math.pow(1 - i / h, 2))); R(i < h * 0.3 ? S.techoL : S.techo, cx - ww / 2, y - h + i, ww, 1); }
      R(S.borde, cx, y - h - 4, 1, 4); R(S.acento, cx + 1, y - h - 4, 3, 2);
    } else if (era === 4) { // losa de acero
      R(S.borde, cx - w / 2 - 1, y - 5, w + 2, 6); R(S.techo, cx - w / 2, y - 4, w, 4); R(S.techoL, cx - w / 2, y - 4, w, 1);
    } else if (era === 5) { // aguja de cristal
      for (let i = 0; i < h + 4; i++) { const ww = Math.max(1, Math.round((w * (i + 1)) / (h + 4))); R(i % 5 < 2 ? S.techoL : S.techo, cx - ww / 2, y - h - 4 + i, ww, 1); }
      R(S.acento, cx - 1, y - h - 8, 2, 4);
    } else for (let i = 0; i < h; i++) { // cono (paja o pizarra)
      const ww = Math.round(((w + 4) * (i + 1)) / h); R(era === 1 ? (i % 3 === 0 ? S.techoL : S.techo) : i < h * 0.3 ? S.techoL : S.techo, cx - ww / 2, y - h + i, ww, 1);
    }
  };
  const bandera = (x: number, y: number, col: string) => { R(S.borde, x, y, 1, 9); R(col, x + 1, y, 6, 3); R(S.acento2, x + 3, y + 1, 2, 1); };
  const humo = (x: number, y: number) => { R('rgba(236,240,244,0.85)', x, y - 3, 3, 3); R('rgba(220,226,232,0.7)', x + 2, y - 6, 4, 3); R('rgba(210,216,224,0.5)', x - 1, y - 9, 5, 3); };
  const torre = (x: number, tw: number, th: number, ventanas: number) => {
    bloque(x, SUELO - th, tw, th, era !== 4 && era !== 5 && era !== 3);
    for (let i = 0; i < ventanas; i++) ventana(x + tw / 2 - 1, SUELO - th + 8 + i * Math.max(10, (th - 20) / ventanas));
    if (era === 5) for (let y = SUELO - th + 14; y < SUELO - 8; y += 16) R('#d8b040', x, y, tw, 1);
    techo(x + tw / 2, SUELO - th, tw);
    if (era === 4) { R(S.borde, x + tw - 4, SUELO - th - 16, 4, 12); R('#5a5a64', x + tw - 3, SUELO - th - 15, 2, 11); humo(x + tw - 4, SUELO - th - 16); }
  };

  // muralla (más ancha y alta en cada nivel)
  const margen = tam === 1 ? 6 : 2, mx = margen, mw = W - margen * 2, my = Math.round(SUELO - (12 + g0 * 14));
  if (era === 1) {
    for (let x = mx; x < mx + mw; x += 4) { const top = my - 2 + ((x / 4) % 2) * 2; R(S.borde, x, top - 3, 4, SUELO - top + 3); R(S.base, x + 1, top - 2, 2, SUELO - top + 2); R(S.baseL, x + 1, top - 2, 1, SUELO - top + 2); R(S.borde, x + 1, top - 4, 2, 1); }
  } else bloque(mx, my, mw, SUELO - my, true);
  // torres: 2 en las esquinas desde el nivel 2, 4 desde el 7 (las de dentro más bajas), y más altas cada nivel
  const tw = Math.round(10 + g0 * 6), th = Math.round(28 + g0 * 44);
  if (tam >= 2) { torre(0, tw, th, 1 + (tam >= 5 ? 1 : 0) + (tam >= 11 ? 1 : 0)); torre(W - tw, tw, th, 1 + (tam >= 5 ? 1 : 0) + (tam >= 11 ? 1 : 0)); }
  if (tam >= 7) { const ti = Math.round(th * 0.78), wi = tw - 2; torre(Math.round(W * 0.24 - wi / 2), wi, ti, 1 + (tam >= 12 ? 1 : 0)); torre(Math.round(W * 0.76 - wi / 2), wi, ti, 1 + (tam >= 12 ? 1 : 0)); }
  // torre del homenaje
  const kw = Math.round(20 + g0 * 22), kh = Math.round(26 + g0 * 56), kx = CX - kw / 2, kTop = SUELO - kh;
  bloque(kx, kTop, kw, kh, era !== 3 && era !== 5 && era !== 4);
  // pocas filas de ventanas repartidas (es un castillo, no una torre de oficinas)
  const filas = Math.min(Math.max(1, Math.floor((kh - 16) / 10)), 2 + Math.floor(tam / 6)), paso = (kh - 22) / Math.max(1, filas);
  ventana(CX - 1, kTop + 6);
  for (let p = 1; p < filas; p++) { const y = kTop + 6 + p * paso; ventana(kx + 4, y); ventana(kx + kw - 6, y); }
  if (era >= 4) for (let p = 1; p < filas; p++) { const y = Math.round(kTop + 2 + p * paso); R(era === 5 ? '#d8b040' : S.baseO, kx, y, kw, 2); if (era === 5) for (let x = kx + 3; x < kx + kw - 2; x += 6) R('#8a6a1c', x, y, 1, 2); } // bandas de latón con remaches
  if (era === 5) { R('#d8b040', kx - 2, kTop + 4, 2, kh - 4); R('#d8b040', kx + kw, kTop + 4, 2, kh - 4); } // contrafuertes de latón
  // cuerpo alto (desde el nivel 10): un piso más estrecho encima del homenaje
  let cima = kTop, anchoCima = kw;
  if (tam >= 10) { const aw = Math.round(kw * 0.55), ah = Math.round(10 + g0 * 10); bloque(CX - aw / 2, kTop - ah, aw, ah, false); ventana(CX - 1, kTop - ah + 3); cima = kTop - ah; anchoCima = aw; }
  techo(CX, cima, anchoCima);
  // puerta (más grande cuanto mayor el castillo)
  const pw = Math.round(10 + g0 * 6), ph = Math.round(14 + g0 * 6);
  R(S.borde, CX - pw / 2 - 1, SUELO - ph, pw + 2, ph + 1); R(S.puerta, CX - pw / 2, SUELO - ph + 1, pw, ph); R(S.baseO, CX - 1, SUELO - ph + 1, 2, ph);
  if (era >= 2 && era <= 4) for (let y = SUELO - ph + 2; y < SUELO; y += 3) R(S.baseO, CX - pw / 2, y, pw, 1);
  R(S.acento2, CX + pw / 2 - 3, SUELO - 6, 1, 2);
  // adornos de cada era (más cuanto más alto el escalón dentro de la era)
  if (era === 1) {
    R('#e8e0c8', CX - 3, SUELO - ph - 5, 6, 4); R(S.borde, CX - 2, SUELO - ph - 4, 1, 1); R(S.borde, CX + 1, SUELO - ph - 4, 1, 1);
    if (tema >= 1) { R('#e8e0c8', 4, SUELO - 12, 3, 3); R('#e8e0c8', W - 7, SUELO - 12, 3, 3); }
    if (tema === 2) for (const x of [3, W - 6]) { R('#e87a2a', x, my - 10, 3, 4); R('#ffd060', x + 1, my - 9, 1, 2); }
  }
  if (era === 2 && tema >= 1) { R(S.acento2, CX - 2, kTop + 16, 4, 4); R(S.acento, CX - 1, kTop + 17, 2, 2); }
  if (era === 2 && tema === 2) for (let x = mx + 6; x < mx + mw - 6; x += 12) { R(S.acento, x, my + 3, 3, 7); R(S.acento2, x + 1, my + 4, 1, 2); } // pendones en la muralla
  if (era === 3) { // tuberías, engranajes y chimeneas con vapor
    R(S.borde, kx + kw - 1, kTop + 4, 3, kh - 6); R(S.acento2, kx + kw, kTop + 4, 1, kh - 6);
    R(S.borde, kx + kw + 1, kTop - 6, 5, 8); R('#5a5048', kx + kw + 2, kTop - 5, 3, 7); humo(kx + kw + 2, kTop - 6);
    const engr = (x: number) => { R(S.acento2, x, SUELO - 8, 4, 4); R(S.borde, x + 1, SUELO - 7, 2, 2); };
    engr(CX - pw / 2 - 8); if (tema >= 1) engr(CX + pw / 2 + 4); if (tema === 2) { engr(mx + 4); engr(mx + mw - 8); }
  }
  if (era === 4) { // reloj y chimeneas de fábrica
    R(S.borde, CX - 5, kTop + 8, 10, 10); R('#f4efe6', CX - 4, kTop + 9, 8, 8); R(S.borde, CX - 1, kTop + 10, 1, 4); R(S.borde, CX - 1, kTop + 13, 3, 1);
    R(S.borde, kx + kw - 6, kTop - 14, 4, 14); R('#5a5a64', kx + kw - 5, kTop - 13, 2, 13); humo(kx + kw - 5, kTop - 14);
    if (tema >= 1) { R(S.borde, kx + 2, kTop - 10, 4, 10); R('#5a5a64', kx + 3, kTop - 9, 2, 9); humo(kx + 3, kTop - 10); }
    if (tema === 2) for (let x = mx + 6; x < mx + mw - 4; x += 10) R(S.acento, x, my + 3, 2, 8);
  }
  if (era === 5) { // cristales flotantes y resplandor
    g.globalAlpha = 0.12; for (let r = 14 + g0 * 8; r > 4; r -= 3) { g.fillStyle = S.acento; g.beginPath(); g.arc(CX, cima - 4, r, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
    const cristal = (x: number, y: number, s2: number) => { R(S.borde, x - s2 - 1, y - s2 * 2 - 1, s2 * 2 + 3, s2 * 4 + 3); R(S.acento, x - s2, y - s2 * 2, s2 * 2 + 1, s2 * 4 + 1); R('#fff', x - s2 + 1, y - s2 * 2 + 1, 1, s2); };
    cristal(8, SUELO - th - 18, 2); cristal(W - 8, SUELO - th - 16, 2); if (tema >= 1) cristal(CX, cima - 28, 3);
    if (tema === 2) { R(S.acento2, kx, kTop + 2, kw, 2); cristal(W * 0.3, cima - 14, 2); cristal(W * 0.7, cima - 16, 2); }
  }
  // v0.99.38: cada nivel añade una obra que se ve (y se queda en los siguientes niveles de esa era)
  const pared = (x: number, y: number, w: number, h: number, col = S.base) => { R(S.borde, x - 1, y - 1, w + 2, h + 2); R(col, x, y, w, h); R(S.baseL, x, y, 1, h); };
  if (era === 1) {
    if (tema >= 1) { // tótems de calaveras y hoguera ante la puerta
      for (const x of [CX - pw / 2 - 7, CX + pw / 2 + 4]) { R(S.borde, x, SUELO - 16, 4, 16); R('#6a4a2a', x + 1, SUELO - 15, 2, 15); R('#e8e0c8', x, SUELO - 18, 4, 3); R(S.borde, x + 1, SUELO - 17, 1, 1); R(S.borde, x + 2, SUELO - 17, 1, 1); R(S.acento, x, SUELO - 12, 4, 1); }
      R('#5a3a1e', CX - 3, SUELO - 2, 6, 2); R('#ff9a2a', CX - 2, SUELO - 5, 4, 3); R('#ffe07a', CX - 1, SUELO - 6, 2, 2);
    }
    if (tema === 2) { // casa larga a un lado, con techo de paja
      const lx = Math.round(W * 0.16), lw = Math.round(W * 0.2), lh = 12;
      pared(lx, SUELO - lh, lw, lh); for (let i = 0; i < 7; i++) R(i % 3 === 0 ? S.techoL : S.techo, lx - 2 + i, SUELO - lh - 7 + i, lw + 4 - i * 2, 1);
      R(S.puerta, lx + lw / 2 - 2, SUELO - 6, 4, 6); R(S.ventana, lx + 2, SUELO - 9, 2, 2);
    }
  }
  if (era === 2) {
    if (tema >= 1) { // barbacana: portón adelantado con rastrillo y dos torrecillas
      const bw = pw + 10, bh = ph + 8, bx = CX - bw / 2;
      pared(bx, SUELO - bh, bw, bh); for (let xx = bx; xx < bx + bw - 2; xx += 4) { R(S.borde, xx, SUELO - bh - 3, 3, 3); R(S.base, xx + 1, SUELO - bh - 2, 1, 2); }
      R(S.borde, CX - pw / 2, SUELO - ph, pw, ph); for (let xx = CX - pw / 2 + 1; xx < CX + pw / 2; xx += 2) R('#6a6e78', xx, SUELO - ph + 1, 1, ph - 1); for (let yy = SUELO - ph + 3; yy < SUELO; yy += 3) R('#6a6e78', CX - pw / 2, yy, pw, 1);
      for (const x of [bx - 4, bx + bw]) { pared(x, SUELO - bh - 6, 4, bh + 6); R(S.techo, x - 1, SUELO - bh - 9, 6, 3); }
    }
    if (tema === 2) for (let x = mx + 4; x < mx + mw - 6; x += 9) { R(S.borde, x, my + 2, 5, 6); R(x % 2 ? S.acento : '#3a5a9a', x + 1, my + 3, 3, 4); R(S.acento2, x + 2, my + 4, 1, 2); } // escudos en la muralla
  }
  if (era === 3) {
    if (tema >= 1) { // gran caldera junto al homenaje, con tubos y manómetro
      const bx = Math.round(kx - 14), by = SUELO - 18;
      R(S.borde, bx - 1, by - 1, 14, 19); R('#8a6a3a', bx, by, 12, 17); R('#c89a50', bx + 1, by + 1, 3, 15); for (let yy = by + 4; yy < SUELO; yy += 5) R('#5a4a2a', bx, yy, 12, 1);
      R(S.borde, bx + 3, by + 6, 6, 6); R('#f4efe6', bx + 4, by + 7, 4, 4); R('#b8322e', bx + 6, by + 8, 1, 2);
      R(S.borde, bx + 11, by + 3, kx - bx - 10, 3); R('#d8b040', bx + 12, by + 4, kx - bx - 12, 1); humo(bx + 4, by - 2);
    }
    if (tema === 2) { // mástil de amarre con un dirigible
      const mxx = Math.round(W * 0.86), top = 3;
      R(S.borde, mxx, top + 8, 2, SUELO - top - 8); R('#5a5048', mxx + 1, top + 8, 1, SUELO - top - 8);
      g.fillStyle = S.borde; g.beginPath(); g.ellipse(mxx - 12, top + 5, 12, 5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c8a060'; g.beginPath(); g.ellipse(mxx - 12, top + 5, 11, 4, 0, 0, Math.PI * 2); g.fill();
      R('#e8c88a', mxx - 20, top + 2, 14, 1); R(S.acento, mxx - 13, top + 1, 2, 9); R(S.borde, mxx - 16, top + 10, 8, 3); R('#5a5048', mxx - 15, top + 10, 6, 2); R(S.borde, mxx - 1, top + 5, 2, 1);
    }
  }
  if (era === 4) {
    if (tema >= 1) for (const x of [Math.round(W * 0.34), Math.round(W * 0.64)]) { // chimeneas altas de fábrica
      const top = Math.max(2, kTop - 22); R(S.borde, x - 1, top, 6, SUELO - top); R(S.base, x, top + 1, 4, SUELO - top - 1); for (let yy = top + 4; yy < SUELO; yy += 6) R(S.baseO, x, yy, 4, 1); R('#4a525c', x - 1, top, 6, 2); humo(x, top);
    }
    if (tema === 2) { // grúa de hierro y foco
      const gx = Math.round(W * 0.12), top = Math.max(2, kTop - 12);
      R(S.borde, gx, top, 2, SUELO - top); for (let yy = top + 2; yy < SUELO; yy += 4) R('#8a98a8', gx - 1, yy, 4, 1); R(S.borde, gx - 2, top, 24, 2); R('#8a98a8', gx - 1, top, 22, 1); R(S.borde, gx + 18, top + 2, 1, 10); R('#f2c230', gx + 16, top + 12, 5, 3);
      R(S.borde, CX - 3, cima - 8, 6, 4); R('#fff6c0', CX - 2, cima - 7, 4, 2); g.fillStyle = 'rgba(255,246,192,0.18)'; g.beginPath(); g.moveTo(CX, cima - 6); g.lineTo(CX - 26, 2); g.lineTo(CX - 10, 0); g.fill();
    }
  }
  if (era === 5) {
    if (tema >= 1) { // anillos de éter que flotan alrededor de la aguja
      for (const [ry, rx] of [[0, 14], [8, 18]]) { g.strokeStyle = S.acento; g.globalAlpha = 0.85; g.lineWidth = 1; g.beginPath(); g.ellipse(CX, cima - 10 + ry, rx, 3, 0, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; }
    }
    if (tema === 2) for (const [x, y] of [[W * 0.18, cima - 6], [W * 0.82, cima - 12]]) { // islotes flotantes con cristales
      R(S.borde, x - 6, y, 12, 3); R('#8a7a6a', x - 5, y, 10, 2); R(S.borde, x - 3, y + 3, 6, 2); R(S.borde, x - 2, y - 7, 4, 7); R(S.acento, x - 1, y - 6, 2, 6); R('#fff', x - 1, y - 6, 1, 2);
      g.fillStyle = 'rgba(106,240,255,0.25)'; g.fillRect(Math.round(x), 0, 1, Math.round(y - 7));
    }
  }
  // banderas en lo alto de la torre del homenaje y de las torres de las esquinas (niveles altos)
  bandera(CX + anchoCima / 2 - 2, cima - (era === 5 || era === 3 ? 22 : 20), S.acento);
  if (tam >= 4 && era !== 1) bandera(kx - 4, kTop - 6, S.acento2);
  if (tam >= 9) { bandera(tw / 2, SUELO - th - 18, S.acento); bandera(W - tw / 2 - 1, SUELO - th - 18, S.acento); }
  return c;
}
const cache = new Map<string, HTMLCanvasElement>();
/** Sprite del castillo de nivel `nivel` construido al tamaño `tam` (por defecto, el del nivel). */
export function castilloDe(nivel: number, tam = nivel) {
  const n = Math.max(1, Math.min(15, nivel)), t = Math.max(1, Math.min(15, tam)), k = n * 100 + t;
  let c = cache.get(String(k));
  if (!c) { c = dibujar(n, t); cache.set(String(k), c); }
  return c;
}
/** spriteCastillo: el estilo de cada nivel en tamaño pequeño (iconos, reinos NPC…). El castillo del jugador usa castilloDe. */
export function crearCastillos() { for (let n = 1; n <= 15; n++) spriteCastillo[n - 1] = castilloDe(n, 1); }
