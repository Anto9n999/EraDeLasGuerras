// v0.99.124 — Pixel art de las ciudades de los reinos NPC (juego/ciudadesNpc.ts): cada pieza con el estilo de su reino.
// Todo se dibuja una vez y se guarda (caché por reino + pieza + variante). El pie del dibujo es la base del edificio.
import { lienzo } from './sprites';
import * as CN from '../juego/ciudadesNpc';

type Ctx = CanvasRenderingContext2D;
const R = (c: Ctx, col: string, x: number, y: number, w: number, h: number) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const O = '#1e1612', VENT = '#2a1c14', LUZ = '#ffd479';

/** Tejado de la forma del reino sobre una caja (x, y = arriba de la pared; w ancho; h alto del tejado). */
function tejado(c: Ctx, E: CN.Estilo, forma: CN.Tejado, x: number, y: number, w: number, h: number) {
  switch (forma) {
    case 'pico': case 'espinas': {
      for (let i = 0; i < h; i++) { const ins = Math.round((i * (w / 2)) / h); R(c, O, x + ins - 1, y - 1 - i, w - 2 * ins + 2, 1); R(c, i % 3 === 0 ? E.techoL : E.techo, x + ins, y - 1 - i, w - 2 * ins, 1); }
      R(c, E.techoL, x + 1, y - 2, Math.max(1, w / 2 - 2), 1);
      if (forma === 'espinas') { R(c, '#e8dcc0', x + w / 2 - 1, y - h - 3, 2, 3); R(c, '#e8dcc0', x - 1, y - 3, 1, 3); R(c, '#e8dcc0', x + w, y - 3, 1, 3); }
      break;
    }
    case 'cupula': {
      c.fillStyle = O; c.beginPath(); c.ellipse(x + w / 2, y, w / 2 + 1, h + 1, 0, Math.PI, 0); c.fill();
      c.fillStyle = E.techo; c.beginPath(); c.ellipse(x + w / 2, y, w / 2, h, 0, Math.PI, 0); c.fill();
      R(c, E.techoL, x + w / 2 - w / 5, y - h + 2, Math.max(1, w / 6), Math.max(1, h / 3)); R(c, E.adorno, x + w / 2 - 0.5, y - h - 3, 1, 3);
      break;
    }
    case 'plano': case 'chimenea': case 'engranaje': {
      R(c, O, x - 2, y - 3, w + 4, 4); R(c, E.techo, x - 1, y - 2, w + 2, 2);
      for (let i = 0; i < w; i += 4) R(c, E.techoL, x + i, y - 4, 2, 2);
      if (forma === 'chimenea') { R(c, O, x + w - 6, y - 9, 4, 7); R(c, E.muroL, x + w - 5, y - 8, 2, 6); R(c, '#8a8a8a88', x + w - 6, y - 12, 4, 3); R(c, '#aaaaaa66', x + w - 4, y - 15, 3, 3); }
      if (forma === 'engranaje') { const cx = x + w / 2, cy = y - 5; c.fillStyle = O; c.beginPath(); c.arc(cx, cy, 4, 0, Math.PI * 2); c.fill(); c.fillStyle = E.techoL; c.beginPath(); c.arc(cx, cy, 3, 0, Math.PI * 2); c.fill(); R(c, O, cx - 1, cy - 1, 2, 2); for (const [a, b] of [[0, -5], [0, 4], [-5, 0], [4, 0]]) R(c, E.techoL, cx + a - 0.5, cy + b - 0.5, 2, 2); }
      break;
    }
    case 'pagoda': {
      for (let t = 0; t < 2; t++) {
        const ww = w + 4 - t * 6, xx = x - 2 + t * 3, yy = y - t * (h / 2 + 1);
        R(c, O, xx - 1, yy - 3, ww + 2, 4); R(c, E.techo, xx, yy - 2, ww, 2); R(c, E.techoL, xx, yy - 3, ww, 1);
        R(c, E.techo, xx - 2, yy - 4, 2, 2); R(c, E.techo, xx + ww, yy - 4, 2, 2); // aleros levantados
        if (t === 0) R(c, E.madera, xx + 2, yy - h / 2 - 1, ww - 4, h / 2 - 2);
      }
      R(c, E.adorno, x + w / 2 - 1, y - h - 4, 2, 3);
      break;
    }
    case 'cristal': {
      for (const [dx, hh] of [[0.2, 0.8], [0.5, 1.2], [0.8, 0.7]] as [number, number][]) {
        const cx = x + w * dx, alto = h * hh + 3;
        for (let i = 0; i < alto; i++) { const a = Math.max(0, Math.round(3 - (i * 3) / alto)); R(c, i % 2 ? E.techo : E.techoL, cx - a, y - 1 - i, a * 2 + 1, 1); }
      }
      R(c, O, x - 1, y - 1, w + 2, 1);
      break;
    }
    case 'tienda': {
      for (let i = 0; i < h; i++) { const ins = Math.round((i * (w / 2)) / h); R(c, i % 4 === 1 ? E.adorno : E.techo, x + ins, y - 1 - i, w - 2 * ins, 1); }
      break;
    }
  }
}
/** Ventanas: algunas con luz. */
function ventanas(c: Ctx, x: number, y: number, n: number, paso: number, semilla: number) { for (let i = 0; i < n; i++) R(c, (semilla + i) % 3 === 0 ? LUZ : VENT, x + i * paso, y, 2, 3); }
function caja(c: Ctx, E: CN.Estilo, x: number, y: number, w: number, h: number) { R(c, O, x - 1, y - 1, w + 2, h + 1); R(c, E.muro, x, y, w, h); R(c, E.muroL, x, y, 2, h); R(c, '#00000022', x, y + h - 2, w, 2); }
function bandera(c: Ctx, E: CN.Estilo, x: number, y: number) { R(c, O, x, y, 1, 9); R(c, E.adorno, x + 1, y, 6, 4); R(c, '#00000033', x + 1, y + 3, 6, 1); }

function casa(E: CN.Estilo, v: number): HTMLCanvasElement {
  const w = [18, 22, 16][v] ?? 18, { c, ctx } = lienzo(28, 30), x = (28 - w) / 2, alto = [11, 13, 10][v] ?? 11, y = 30 - alto;
  if (E.tejado === 'tienda') { // tiendas de pieles con humo y tótem
    tejado(ctx, E, 'tienda', x - 1, 30, w + 2, 20); R(ctx, O, 13, 22, 3, 8); R(ctx, '#ff6a2a', 14, 25, 1, 2); R(ctx, '#8a8a8a66', 13, 6, 2, 3); return c;
  }
  caja(ctx, E, x, y, w, alto);
  R(ctx, E.madera, x + w / 2 - 2, y + alto - 6, 4, 6); ventanas(ctx, x + 3, y + 3, Math.floor((w - 4) / 6), 6, v);
  tejado(ctx, E, E.tejado === 'espinas' || E.tejado === 'cupula' ? 'pico' : E.tejado, x, y, w, [8, 9, 7][v] ?? 8);
  if (E.tejado === 'espinas') { R(ctx, '#e8dcc0', x - 1, y - 3, 1, 3); R(ctx, '#e8dcc0', x + w, y - 3, 1, 3); }
  return c;
}
function taberna(E: CN.Estilo): HTMLCanvasElement {
  const { c, ctx } = lienzo(36, 34), x = 4, w = 26, y = 18;
  if (E.tejado === 'tienda') { tejado(ctx, E, 'tienda', 2, 34, 30, 24); R(ctx, E.madera, 15, 27, 6, 7); R(ctx, '#c8963a', 28, 20, 5, 4); R(ctx, '#ffe08a', 29, 21, 3, 1); return c; }
  caja(ctx, E, x, y, w, 16); R(ctx, E.madera, x + 10, y + 9, 6, 7); ventanas(ctx, x + 3, y + 4, 4, 6, 1);
  tejado(ctx, E, E.tejado === 'cupula' ? 'pico' : E.tejado, x, y, w, 9);
  R(ctx, O, 31, 20, 1, 4); R(ctx, '#5a3a22', 29, 23, 6, 5); R(ctx, '#c8963a', 30, 24, 3, 3); R(ctx, '#ffffff', 30, 24, 3, 1); // cartel con la jarra
  return c;
}
function mercado(E: CN.Estilo): HTMLCanvasElement {
  const { c, ctx } = lienzo(40, 22);
  for (let i = 0; i < 3; i++) {
    const x = 2 + i * 13; R(ctx, O, x, 9, 1, 13); R(ctx, O, x + 10, 9, 1, 13); R(ctx, E.madera, x, 16, 11, 5);
    for (let k = 0; k < 11; k += 2) { R(ctx, i % 2 ? E.adorno : E.techoL, x + k, 7, 2, 3); R(ctx, '#ffffff', x + k + 1, 7, 1, 3); }
    R(ctx, ['#c84a2a', '#f2c230', '#6a9a3a'][i], x + 2, 14, 3, 2); R(ctx, ['#e8dcc0', '#8a5a2a', '#c8a040'][i], x + 6, 14, 3, 2);
  }
  return c;
}
function plaza(E: CN.Estilo): HTMLCanvasElement {
  const { c, ctx } = lienzo(52, 30);
  ctx.fillStyle = '#00000022'; ctx.beginPath(); ctx.ellipse(26, 16, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = E.muroL; ctx.beginPath(); ctx.ellipse(26, 15, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#00000022'; ctx.lineWidth = 1; for (let x = 6; x < 50; x += 6) { ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x, 27); ctx.stroke(); }
  // fuente o hoguera en el centro
  if (E.tejado === 'tienda' || E.firma === 'aguila') { R(ctx, O, 22, 12, 8, 5); R(ctx, '#ff6a2a', 23, 9, 6, 4); R(ctx, '#ffe040', 25, 8, 2, 3); }
  else { ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(26, 15, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#4a8ac8'; ctx.beginPath(); ctx.ellipse(26, 15, 7, 3, 0, 0, Math.PI * 2); ctx.fill(); R(ctx, E.muro, 25, 8, 2, 7); R(ctx, '#9ad0f0', 25, 6, 2, 2); }
  return c;
}
function castillo(E: CN.Estilo, chico: boolean): HTMLCanvasElement {
  const W = chico ? 44 : 88, H = chico ? 56 : 86, { c, ctx } = lienzo(W, H);
  const k = chico ? 0.5 : 1, tw = Math.round(16 * k + (chico ? 6 : 0)), th = Math.round(56 * k + (chico ? 14 : 0)), kw = Math.round(48 * k + (chico ? 6 : 0)), kh = Math.round(40 * k + (chico ? 10 : 0));
  // torres laterales
  for (const tx of chico ? [W - tw - 2] : [2, W - tw - 2]) { caja(ctx, E, tx, H - th, tw, th); ventanas(ctx, tx + tw / 2 - 1, H - th + 8, 1, 0, 1); ventanas(ctx, tx + tw / 2 - 1, H - th + 20, 1, 0, 2); tejado(ctx, E, E.tejado === 'tienda' ? 'pico' : E.tejado, tx, H - th, tw, Math.round(tw * 0.8)); }
  // torre del homenaje
  const kx = chico ? 4 : (W - kw) / 2; caja(ctx, E, kx, H - kh, kw, kh);
  for (let i = 0; i < kw; i += 5) R(ctx, E.muro, kx + i, H - kh - 3, 3, 3);
  ventanas(ctx, kx + 5, H - kh + 8, Math.floor((kw - 8) / 8), 8, 0); ventanas(ctx, kx + 5, H - kh + 18, Math.floor((kw - 8) / 8), 8, 2);
  // portón
  const pw = chico ? 8 : 14, px = kx + kw / 2 - pw / 2; R(ctx, O, px - 1, H - (chico ? 12 : 18), pw + 2, chico ? 12 : 18); R(ctx, E.madera, px, H - (chico ? 11 : 17), pw, chico ? 11 : 17);
  for (let i = 1; i < pw; i += 3) R(ctx, '#00000033', px + i, H - (chico ? 11 : 17), 1, chico ? 11 : 17);
  if (!chico) tejado(ctx, E, E.tejado === 'tienda' ? 'pico' : E.tejado, kx + kw / 2 - 10, H - kh - 3, 20, 14);
  bandera(ctx, E, chico ? W - tw / 2 - 2 : W / 2, chico ? 0 : 0);
  return c;
}
function torre(E: CN.Estilo, grande: boolean): HTMLCanvasElement {
  const w = grande ? 16 : 12, h = grande ? 36 : 26, { c, ctx } = lienzo(w + 6, h + 10), x = 3;
  if (E.empalizada) { R(ctx, O, x, 10, w, h); R(ctx, E.madera, x + 1, 10, w - 2, h); for (let i = 1; i < w - 1; i += 3) R(ctx, '#00000033', x + i, 10, 1, h); R(ctx, E.madera, x - 2, 8, w + 4, 3); R(ctx, E.adorno, x + w / 2 - 1, 2, 2, 6); return c; }
  caja(ctx, E, x, 10, w, h); for (let i = -1; i < w + 1; i += 4) R(ctx, E.muro, x + i, 6, 3, 4); R(ctx, O, x - 2, 9, w + 4, 2); R(ctx, E.muroL, x - 1, 9, w + 2, 1);
  R(ctx, VENT, x + w / 2 - 1, 16, 2, 4); if (grande) bandera(ctx, E, x + w / 2, 0);
  return c;
}
function muralla(E: CN.Estilo, vertical: boolean): HTMLCanvasElement {
  const { c, ctx } = lienzo(16, 18);
  if (E.empalizada) { for (let i = vertical ? 4 : 0; i < (vertical ? 12 : 16); i += 3) { R(ctx, O, i, 3, 3, 15); R(ctx, E.madera, i, 4, 2, 14); R(ctx, E.madera, i, 2, 2, 2); } return c; }
  const x = vertical ? 4 : 0, w = vertical ? 8 : 16;
  R(ctx, O, x, 5, w, 13); R(ctx, E.muro, x, 6, w, 12); R(ctx, E.muroL, x, 6, w, 2);
  for (let i = 0; i < w; i += 4) R(ctx, E.muro, x + i, 2, 2, 4);
  R(ctx, '#00000022', x, 12, w, 1); R(ctx, '#00000022', x + (vertical ? 3 : 7), 8, 1, 4);
  return c;
}
function puerta(E: CN.Estilo): HTMLCanvasElement {
  const { c, ctx } = lienzo(36, 30);
  for (const tx of [0, 26]) { if (E.empalizada) { R(ctx, O, tx, 4, 10, 26); R(ctx, E.madera, tx + 1, 4, 8, 26); } else { caja(ctx, E, tx + 1, 6, 9, 24); for (let i = 0; i < 9; i += 3) R(ctx, E.muro, tx + 1 + i, 3, 2, 3); } }
  R(ctx, O, 9, 8, 18, 5); R(ctx, E.empalizada ? E.madera : E.muro, 10, 9, 16, 4); R(ctx, E.adorno, 16, 9, 4, 3);
  R(ctx, '#00000066', 11, 13, 14, 17); R(ctx, E.madera, 11, 22, 14, 2); // el rastrillo levantado
  return c;
}
function puerto(E: CN.Estilo): HTMLCanvasElement {
  const { c, ctx } = lienzo(52, 30);
  R(ctx, O, 2, 17, 46, 6); for (let i = 3; i < 47; i += 3) R(ctx, i % 6 ? '#8a5a2a' : '#6a4220', i, 18, 2, 4); for (const px of [5, 18, 31, 44]) R(ctx, O, px, 22, 2, 7);
  // grúa
  R(ctx, O, 8, 2, 2, 16); R(ctx, O, 8, 2, 14, 2); R(ctx, '#8a8a8a', 20, 4, 1, 8); R(ctx, '#5a3a22', 18, 12, 5, 4);
  // barco con la vela del reino
  R(ctx, O, 30, 9, 1, 8); R(ctx, E.adorno, 31, 9, 7, 6); R(ctx, '#ffffff55', 31, 9, 7, 1); R(ctx, O, 26, 16, 18, 1);
  return c;
}
/** El edificio emblemático de cada reino. */
function firma(E: CN.Estilo): HTMLCanvasElement {
  const { c, ctx } = lienzo(36, 56), B = 56;
  switch (E.firma) {
    case 'nido': ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(4, B); ctx.lineTo(14, 10); ctx.lineTo(22, 6); ctx.lineTo(32, B); ctx.fill(); ctx.fillStyle = E.muroL; ctx.beginPath(); ctx.moveTo(6, B); ctx.lineTo(15, 12); ctx.lineTo(22, 9); ctx.lineTo(30, B); ctx.fill();
      R(ctx, '#e8dcc0', 14, 8, 8, 4); R(ctx, O, 15, 9, 2, 1); R(ctx, O, 19, 9, 2, 1); R(ctx, '#ff6a2a', 17, 20, 3, 3); R(ctx, '#e8dcc0', 10, 4, 2, 5); R(ctx, '#e8dcc0', 24, 3, 2, 5); break;
    case 'hoguera': for (let i = 0; i < 5; i++) R(ctx, E.madera, 6 + i * 5, B - 10 - (i % 2) * 2, 3, 10); R(ctx, '#ff6a2a', 8, B - 26, 20, 14); R(ctx, '#ffe040', 13, B - 30, 10, 12); R(ctx, '#ffffff', 16, B - 26, 4, 5);
      R(ctx, O, 1, B - 30, 3, 30); R(ctx, '#e8dcc0', 0, B - 33, 5, 4); R(ctx, O, 32, B - 26, 3, 26); R(ctx, E.adorno, 31, B - 28, 5, 3); break;
    case 'pararrayos': caja(ctx, E, 11, 14, 14, B - 14); tejado(ctx, E, 'pico', 11, 14, 14, 8); R(ctx, '#c8c8d0', 17, 0, 2, 8); R(ctx, '#f2e040', 20, 2, 2, 2); R(ctx, '#f2e040', 22, 4, 2, 3); R(ctx, '#f2e040', 20, 7, 2, 2); ventanas(ctx, 17, 22, 1, 0, 0); ventanas(ctx, 17, 34, 1, 0, 1); break;
    case 'torre_blanca': caja(ctx, E, 10, 12, 16, B - 12); tejado(ctx, E, 'cupula', 9, 12, 18, 8); R(ctx, E.adorno, 10, 26, 16, 2); R(ctx, E.adorno, 10, 40, 16, 2); ventanas(ctx, 16, 17, 2, 3, 0); break;
    case 'capilla': caja(ctx, E, 6, 26, 24, B - 26); tejado(ctx, E, 'pico', 6, 26, 24, 10); caja(ctx, E, 14, 6, 8, 20); tejado(ctx, E, 'pico', 14, 6, 8, 6);
      R(ctx, E.adorno, 15, 36, 6, 8); R(ctx, '#e8e4d8', 17, 37, 2, 6); R(ctx, '#e8e4d8', 15, 39, 6, 2); break;
    case 'lonja': caja(ctx, E, 4, 26, 28, B - 26); tejado(ctx, E, 'cupula', 10, 26, 16, 10); for (let i = 0; i < 4; i++) R(ctx, E.muroL, 6 + i * 7, 30, 2, B - 30); R(ctx, '#f2c230', 17, 10, 2, 6); R(ctx, '#f2c230', 15, 44, 6, 6); break;
    case 'fabrica': caja(ctx, E, 2, 26, 32, B - 26); for (let i = 0; i < 4; i++) tejado(ctx, E, 'pico', 2 + i * 8, 26, 8, 5); R(ctx, O, 26, 4, 5, 22); R(ctx, E.muroL, 27, 5, 3, 21); R(ctx, '#8a8a8a88', 25, 0, 6, 4);
      ventanas(ctx, 5, 34, 4, 7, 0); R(ctx, '#c8963a', 8, 44, 6, 6); R(ctx, O, 10, 46, 2, 2); break;
    case 'faro': caja(ctx, E, 12, 12, 12, B - 12); for (let y = 18; y < B; y += 8) R(ctx, '#b8322e', 12, y, 12, 3); R(ctx, O, 11, 6, 14, 6); R(ctx, '#ffe08a', 13, 7, 10, 4); tejado(ctx, E, 'pico', 12, 6, 12, 5); break;
    case 'pagoda': caja(ctx, E, 10, 40, 16, 16); tejado(ctx, E, 'pagoda', 10, 40, 16, 8); caja(ctx, E, 12, 26, 12, 10); tejado(ctx, E, 'pagoda', 12, 26, 12, 7); caja(ctx, E, 14, 14, 8, 8); tejado(ctx, E, 'pagoda', 14, 14, 8, 6); R(ctx, E.madera, 16, 48, 4, 8); break;
    case 'engranaje': caja(ctx, E, 6, 34, 24, B - 34); { const cx = 18, cy = 20; ctx.fillStyle = O; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = E.techoL; ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = E.techo; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill(); R(ctx, O, cx - 2, cy - 2, 4, 4);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; R(ctx, E.techoL, cx + Math.cos(a) * 14 - 2, cy + Math.sin(a) * 14 - 2, 4, 4); } } break;
    case 'aguja': for (let i = 0; i < B - 4; i++) { const a = Math.max(0, Math.round(7 - (i * 7) / (B - 4))); R(ctx, i % 3 ? E.techo : E.techoL, 18 - a, B - 1 - i, a * 2 + 1, 1); } R(ctx, '#ffffff', 17, 8, 2, 2); R(ctx, E.adorno, 17, 30, 2, 2); break;
    case 'pozo_brea': R(ctx, O, 8, 4, 2, B - 4); R(ctx, O, 26, 4, 2, B - 4); for (let y = 8; y < B; y += 8) { R(ctx, O, 8, y, 20, 1); R(ctx, O, 9, y, 1, 8); } R(ctx, O, 6, 2, 24, 3); R(ctx, '#1a1a14', 4, B - 8, 28, 8); R(ctx, '#ff9a3c', 16, B - 12, 4, 4); R(ctx, '#3a3a3a88', 20, 0, 6, 4); break;
    case 'aguila': R(ctx, O, 17, 6, 2, B - 6); R(ctx, E.adorno, 9, 18, 18, 14); R(ctx, '#e8d080', 11, 20, 14, 1); R(ctx, '#e8d080', 11, 30, 14, 1);
      R(ctx, '#e8d080', 13, 2, 10, 4); R(ctx, '#e8d080', 10, 4, 4, 2); R(ctx, '#e8d080', 22, 4, 4, 2); R(ctx, O, 17, 3, 2, 2); R(ctx, E.muro, 12, B - 4, 12, 4); break;
    case 'reloj': caja(ctx, E, 9, 10, 18, B - 10); tejado(ctx, E, 'cupula', 9, 10, 18, 8); ctx.fillStyle = O; ctx.beginPath(); ctx.arc(18, 22, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff8e0'; ctx.beginPath(); ctx.arc(18, 22, 6, 0, Math.PI * 2); ctx.fill();
      R(ctx, O, 18, 17, 1, 5); R(ctx, O, 18, 22, 4, 1); R(ctx, E.adorno, 10, 34, 16, 2); R(ctx, '#bfa8ff', 15, 40, 6, 6); break;
  }
  return c;
}
const cache = new Map<string, HTMLCanvasElement>();
/** Dibujo de una pieza de la ciudad de un reino (cacheado). */
export function spritePieza(f: string, t: CN.TipoPieza, v: number): HTMLCanvasElement {
  const k = `${f}|${t}|${v}`, ya = cache.get(k); if (ya) return ya;
  const E = CN.estiloDe(f);
  const s = t === 'casa' ? casa(E, v) : t === 'taberna' ? taberna(E) : t === 'mercado' ? mercado(E) : t === 'plaza' ? plaza(E) : t === 'castillo' ? castillo(E, false) : t === 'torreon' ? castillo(E, true)
    : t === 'torre' ? torre(E, v === 0) : t === 'muralla' ? muralla(E, v === 1) : t === 'puerta' ? puerta(E) : t === 'puerto' ? puerto(E) : firma(E);
  cache.set(k, s); return s;
}
