// v1.8: 15 aspectos del castillo (3 por era). Todo pixel art generado por código, como el resto del juego.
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

function dibujar(era: number, a: number) {
  const c = document.createElement('canvas'); c.width = W_CAST; c.height = H_CAST;
  const g = c.getContext('2d')!;
  const R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const S = ESTILOS[era - 1], SUELO = 60;
  R('rgba(0,0,0,0.25)', 2, SUELO - 1, 60, 4);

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
      for (let i = 0; i < h; i++) { const ww = Math.round(w * Math.sqrt(1 - Math.pow(1 - i / h, 2)) ); R(i < h * 0.3 ? S.techoL : S.techo, cx - ww / 2, y - h + i, ww, 1); }
      R(S.borde, cx, y - h - 4, 1, 4); R(S.acento, cx + 1, y - h - 4, 3, 2);
    } else if (era === 4) { // losa de acero con chimeneas
      R(S.borde, cx - w / 2 - 1, y - 5, w + 2, 6); R(S.techo, cx - w / 2, y - 4, w, 4); R(S.techoL, cx - w / 2, y - 4, w, 1);
    } else if (era === 5) { // aguja de cristal
      for (let i = 0; i < h + 4; i++) { const ww = Math.max(1, Math.round(w * (i + 1) / (h + 4))); R(i % 5 < 2 ? S.techoL : S.techo, cx - ww / 2, y - h - 4 + i, ww, 1); }
      R(S.acento, cx - 1, y - h - 8, 2, 4);
    } else for (let i = 0; i < h; i++) { // cono (paja o pizarra)
      const ww = Math.round((w + 4) * (i + 1) / h); R(era === 1 ? (i % 3 === 0 ? S.techoL : S.techo) : (i < h * 0.3 ? S.techoL : S.techo), cx - ww / 2, y - h + i, ww, 1);
    }
  };
  const bandera = (x: number, y: number, col: string) => { R(S.borde, x, y, 1, 9); R(col, x + 1, y, 6, 3); R(S.acento2, x + 3, y + 1, 2, 1); };
  const humo = (x: number, y: number) => { R('rgba(236,240,244,0.85)', x, y - 3, 3, 3); R('rgba(220,226,232,0.7)', x + 2, y - 6, 4, 3); R('rgba(210,216,224,0.5)', x - 1, y - 9, 5, 3); };

  // muralla
  const mx = a === 0 ? 8 : 2, mw = a === 0 ? 48 : 60, my = a === 0 ? 48 : 42;
  if (era === 1) { // empalizada de estacas
    for (let x = mx; x < mx + mw; x += 4) { const top = my - 2 + ((x / 4) % 2) * 2; R(S.borde, x, top - 3, 4, SUELO - top + 3); R(S.base, x + 1, top - 2, 2, SUELO - top + 2); R(S.baseL, x + 1, top - 2, 1, SUELO - top + 2); R(S.borde, x + 1, top - 5, 2, 2); }
  } else { bloque(mx, my, mw, SUELO - my, true); }
  // torres laterales
  if (a >= 1) for (const tx of [0, 52]) {
    const th = 34 + a * 4;
    bloque(tx, SUELO - th, 12, th, era !== 4 && era !== 5 && era !== 3);
    ventana(tx + 5, SUELO - th + 8); if (a === 2) ventana(tx + 5, SUELO - th + 18);
    techo(tx + 6, SUELO - th, 12);
    if (era === 4) { R(S.borde, tx + 8, SUELO - th - 18, 4, 14); R('#5a5a64', tx + 9, SUELO - th - 17, 2, 13); humo(tx + 8, SUELO - th - 18); }
  }
  // torre del homenaje
  const kw = a === 0 ? 20 : a === 1 ? 24 : 28, kh = a === 0 ? 26 : a === 1 ? 34 : 42, kx = 32 - kw / 2;
  bloque(kx, SUELO - kh, kw, kh, era !== 3 && era !== 5 && era !== 4);
  ventana(32 - 1, SUELO - kh + 6); ventana(kx + 4, SUELO - kh + 14); ventana(kx + kw - 6, SUELO - kh + 14);
  if (a >= 1) { ventana(kx + 4, SUELO - kh + 24); ventana(kx + kw - 6, SUELO - kh + 24); }
  techo(32, SUELO - kh, kw);
  // puerta
  R(S.borde, 26, SUELO - 14, 12, 15); R(S.puerta, 27, SUELO - 13, 10, 14); R(S.baseO, 31, SUELO - 13, 2, 14);
  if (era === 2 || era === 3 || era === 4) for (let y = SUELO - 12; y < SUELO; y += 3) R(S.baseO, 27, y, 10, 1);
  R(S.acento2, 35, SUELO - 6, 1, 2);
  // adornos de era
  if (era === 1) { // cráneos y cuernos
    R('#e8e0c8', 29, SUELO - 19, 6, 4); R(S.borde, 30, SUELO - 18, 1, 1); R(S.borde, 33, SUELO - 18, 1, 1);
    if (a >= 1) { R('#e8e0c8', 4, SUELO - 12, 3, 3); R('#e8e0c8', 57, SUELO - 12, 3, 3); }
    if (a === 2) { R('#e87a2a', 2, SUELO - 48, 3, 4); R('#ffd060', 3, SUELO - 47, 1, 2); R('#e87a2a', 59, SUELO - 48, 3, 4); R('#ffd060', 60, SUELO - 47, 1, 2); }
  }
  if (era === 2 && a === 2) { R(S.acento2, 30, SUELO - 40, 4, 4); R(S.acento, 31, SUELO - 39, 2, 2); }
  if (era === 3) { // tuberías, engranajes y chimeneas con vapor
    R(S.borde, kx + kw - 1, SUELO - kh + 4, 3, kh - 6); R(S.acento2, kx + kw, SUELO - kh + 4, 1, kh - 6);
    R(S.borde, kx + kw + 1, SUELO - kh - 6, 5, 8); R('#5a5048', kx + kw + 2, SUELO - kh - 5, 3, 7); humo(kx + kw + 2, SUELO - kh - 6);
    for (let i = 0; i < 4; i++) { R(S.borde, 14 + Math.cos(i * 1.57) * 3 + 3, SUELO - 8 + Math.sin(i * 1.57) * 3, 2, 2); }
    R(S.acento2, 15, SUELO - 8, 4, 4); R(S.borde, 16, SUELO - 7, 2, 2);
    if (a >= 1) { R(S.acento2, 44, SUELO - 8, 4, 4); R(S.borde, 45, SUELO - 7, 2, 2); }
  }
  if (era === 4) { // reloj y chimeneas de fábrica
    R(S.borde, 27, SUELO - kh + 8, 10, 10); R('#f4efe6', 28, SUELO - kh + 9, 8, 8); R(S.borde, 31, SUELO - kh + 10, 1, 4); R(S.borde, 31, SUELO - kh + 13, 3, 1);
    R(S.borde, 40, SUELO - kh - 14, 4, 14); R('#5a5a64', 41, SUELO - kh - 13, 2, 13); humo(41, SUELO - kh - 14);
    if (a >= 1) { R(S.borde, 20, SUELO - kh - 10, 4, 10); R('#5a5a64', 21, SUELO - kh - 9, 2, 9); humo(21, SUELO - kh - 10); }
    if (a === 2) for (let x = 8; x < 56; x += 10) R(S.acento, x, my + 3, 2, 8);
  }
  if (era === 5) { // cristales flotantes y resplandor
    g.globalAlpha = 0.12; for (let r = 14; r > 4; r -= 3) { g.fillStyle = S.acento; g.beginPath(); g.arc(32, SUELO - kh - 4, r, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
    const cristal = (x: number, y: number, s: number) => { R(S.borde, x - s - 1, y - s * 2 - 1, s * 2 + 3, s * 4 + 3); R(S.acento, x - s, y - s * 2, s * 2 + 1, s * 4 + 1); R('#fff', x - s + 1, y - s * 2 + 1, 1, s); };
    cristal(10, SUELO - 56 + (a === 0 ? 8 : 0), 2); cristal(54, SUELO - 54 + (a === 0 ? 8 : 0), 2); if (a >= 1) cristal(32, SUELO - kh - (a === 2 ? 14 : 20), 3);
    if (a === 2) { R(S.acento2, kx, SUELO - kh + 2, kw, 2); }
  }
  // banderas
  bandera(32 + kw / 2 - 2, SUELO - kh - (era === 5 ? 22 : era === 3 ? 22 : era === 1 ? 20 : 20), S.acento);
  if (a === 2 && era !== 1) bandera(kx - 4, SUELO - kh - 6, S.acento2);
  return c;
}
export function crearCastillos() { for (let era = 1; era <= 5; era++) for (let a = 0; a < 3; a++) spriteCastillo[(era - 1) * 3 + a] = dibujar(era, a); }
