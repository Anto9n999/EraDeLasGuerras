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
  const w = [18, 22, 16, 24, 14][v] ?? 18, { c, ctx } = lienzo(28, 30), x = (28 - w) / 2, alto = [11, 13, 10, 17, 19][v] ?? 11, y = 30 - alto;
  if (E.firma === 'hormiguero') { // v0.99.327: casas topo: montículos de tierra (bóveda baja o cono de hormiguero), puerta redonda y ojos de buey
    const cono = v === 3, h = cono ? alto + 4 : Math.round(w * 0.42), cx = 14, base = 30;
    for (let i = 0; i < h; i++) { const t = i / h, a = cono ? Math.round((w / 2) * (1 - t * 0.85)) : Math.round((w / 2) * Math.sqrt(Math.max(0, 1 - t * t))); if (a <= 0) continue;
      R(ctx, O, cx - a - 1, base - 1 - i, a * 2 + 2, 1); R(ctx, i % 4 === 0 ? E.muroL : i % 3 === 0 ? E.techo : E.muro, cx - a, base - 1 - i, a * 2, 1); R(ctx, E.techoL, cx - a, base - 1 - i, 1, 1); }
    R(ctx, O, cx - 3, base - 7, 6, 7); R(ctx, '#140c08', cx - 2, base - 6, 4, 6); R(ctx, E.adorno, cx - 3, base - 8, 6, 1);
    for (const dx of v >= 3 ? [-6, 5] : [5]) { R(ctx, O, cx + dx - 1, base - 10, 3, 3); R(ctx, (v + dx) % 3 ? LUZ : '#e8a23a', cx + dx, base - 9, 1, 1); }
    if (cono) { R(ctx, O, cx - 1, base - h - 3, 1, 4); R(ctx, O, cx + 1, base - h - 3, 1, 4); R(ctx, E.adorno, cx - 2, base - h - 4, 1, 1); R(ctx, E.adorno, cx + 2, base - h - 4, 1, 1); }
    return c;
  }
  if (E.tejado === 'tienda') { // tiendas de pieles con humo y tótem
    tejado(ctx, E, 'tienda', x - 1, 30, w + 2, 20); R(ctx, O, 13, 22, 3, 8); R(ctx, '#ff6a2a', 14, 25, 1, 2); R(ctx, '#8a8a8a66', 13, 6, 2, 3); return c;
  }
  caja(ctx, E, x, y, w, alto);
  R(ctx, E.madera, x + w / 2 - 2, y + alto - 6, 4, 6); ventanas(ctx, x + 3, y + 3, Math.floor((w - 4) / 6), 6, v);
  if (v >= 3) { ventanas(ctx, x + 3, y + 9, Math.floor((w - 4) / 6), 6, v + 1); R(ctx, '#00000030', x, y + 7, w, 1); R(ctx, E.adorno, x - 1, y + 7, w + 2, 1); } // dos plantas
  tejado(ctx, E, E.tejado === 'espinas' || E.tejado === 'cupula' ? 'pico' : E.tejado, x, y, w, [8, 9, 7, 8, 9][v] ?? 8);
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
/** v0.99.135: templo (se puede entrar): nave con escalinata, rosetón y campanario. */
function templo(E: CN.Estilo): HTMLCanvasElement {
  const { c, ctx } = lienzo(40, 46), x = 5, w = 26, y = 22, h = 22;
  if (E.tejado === 'tienda') { tejado(ctx, E, 'tienda', 4, 46, 32, 30); R(ctx, O, 18, 36, 5, 10); R(ctx, '#ffd070', 19, 38, 3, 6); R(ctx, '#e8dcc0', 19, 10, 2, 8); R(ctx, '#e8dcc0', 16, 12, 8, 2); return c; }
  caja(ctx, E, x, y, w, h);
  R(ctx, E.muroL, x + 2, y + 2, w - 4, 1); R(ctx, '#00000030', x, y + h - 1, w, 1);
  R(ctx, O, x + 10, y + 10, 6, 12); R(ctx, E.madera, x + 11, y + 11, 4, 11); R(ctx, '#ffd070', x + 12, y + 13, 2, 1); // portón con luz de velas
  R(ctx, O, x + 9, y + 3, 8, 6); for (const [k, col] of [[0, '#c83a3a'], [1, '#3a6ac8'], [2, '#e8c84a'], [3, '#3a9a5a']] as [number, string][]) R(ctx, col, x + 10 + (k % 2) * 3, y + 4 + Math.floor(k / 2) * 2, 3, 2); // rosetón
  for (const vx of [x + 3, x + w - 6]) { R(ctx, O, vx - 1, y + 7, 5, 9); R(ctx, '#5a6a9a', vx, y + 8, 3, 7); R(ctx, '#ffd070', vx + 1, y + 10, 1, 3); }
  R(ctx, E.muroL, x + 7, y + h, 12, 2); R(ctx, '#00000030', x + 7, y + h + 1, 12, 1);       // escalinata
  tejado(ctx, E, E.tejado === 'cupula' ? 'cupula' : E.tejado === 'espinas' ? 'pico' : E.tejado, x, y, w, 10);
  const tx = x + w - 8; caja(ctx, E, tx, 4, 7, y - 4); R(ctx, O, tx + 2, 8, 3, 5); R(ctx, '#c8963a', tx + 3, 10, 1, 2); // campanario con campana
  R(ctx, O, tx + 3, 0, 1, 4); R(ctx, '#e8c84a', tx + 2, 1, 3, 1);
  return c;
}
function plaza(E: CN.Estilo, fiesta = false): HTMLCanvasElement {
  if (fiesta) { // v0.99.131: guirnaldas de banderines (boda real)
    const base = plaza(E), { c, ctx } = lienzo(52, 44); ctx.drawImage(base, 0, 14);
    for (const [px] of [[2], [48]]) { R(ctx, O, px, 0, 2, 30); R(ctx, E.adorno, px, 0, 2, 2); }
    const cols = [E.adorno, '#f2e040', '#e84a6a', '#4ac8e8', '#ffffff'];
    for (let x = 4; x < 48; x += 4) { const y = 3 + Math.round(Math.sin((x - 4) / 44 * Math.PI) * 6); R(ctx, '#3a2a1a', x, y, 4, 1); R(ctx, cols[(x / 4) % cols.length], x + 1, y + 1, 2, 3); R(ctx, cols[(x / 4) % cols.length], x + 1.5, y + 4, 1, 1); }
    return c;
  }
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
/** v0.99.131: torre de la muralla con su plataforma almenada (o atalaya de troncos). */
function torre(E: CN.Estilo, grande: boolean): HTMLCanvasElement {
  const w = grande ? 22 : 18, h = grande ? 30 : 22, tH = grande ? 12 : 10, W = w + 6, Hs = h + tH + 12, { c, ctx } = lienzo(W, Hs), x = 3, y0 = Hs - h - tH;
  if (E.empalizada) { // atalaya: cuatro postes, plataforma y techo de pieles
    for (const px of [x + 1, x + w - 4]) { R(ctx, O, px - 1, y0, 5, h + tH); R(ctx, E.madera, px, y0, 3, h + tH); }
    for (let k = 0; k < h; k += 8) { R(ctx, '#00000055', x + 3, y0 + tH + k + 3, w - 6, 1); }
    R(ctx, O, x - 1, y0 - 1, w + 2, tH + 2); R(ctx, E.madera, x, y0, w, tH); for (let i = 0; i < w; i += 3) R(ctx, '#00000030', x + i, y0, 1, tH);
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(x - 2, y0 + 1); ctx.lineTo(x + w / 2, y0 - 11); ctx.lineTo(x + w + 2, y0 + 1); ctx.fill();
    ctx.fillStyle = E.techoL; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + w / 2, y0 - 9); ctx.lineTo(x + w, y0); ctx.fill();
    R(ctx, E.adorno, x + w / 2 - 1, y0 - 12, 2, 4); return c;
  }
  const top = mezcla(E.muroL, '#b0aca0');
  R(ctx, O, x - 1, y0 - 1, w + 2, h + tH + 2);
  R(ctx, E.muro, x, y0 + tH, w, h); R(ctx, E.muroL, x, y0 + tH, 3, h); R(ctx, '#00000033', x + w - 3, y0 + tH, 3, h);
  for (let yy = y0 + tH + 4; yy < Hs - 1; yy += 5) R(ctx, '#00000022', x + 1, yy, w - 2, 1);
  R(ctx, '#00000040', x, Hs - 4, w, 3);
  R(ctx, top, x, y0, w, tH); R(ctx, '#00000018', x + 2, y0 + 2, w - 4, tH - 4); R(ctx, '#0000004a', x + w / 2 - 2, y0 + tH / 2 - 2, 4, 4); // trampilla
  for (let i = 0; i < w; i += 4) { R(ctx, O, x + i, y0 - 4, 3, 4); R(ctx, E.muroL, x + i, y0 - 3, 2, 3); R(ctx, O, x + i, y0 + tH - 3, 3, 4); R(ctx, E.muro, x + i, y0 + tH - 2, 2, 2); }
  R(ctx, VENT, x + w / 2 - 1, y0 + tH + 6, 2, 5); R(ctx, VENT, x + w / 2 - 1, y0 + tH + 16, 2, 4);
  if (grande) bandera(ctx, E, x + w / 2, y0 - 12);
  return c;
}
/** v0.99.131: tramo de muralla que se une a sus vecinos (máscara en `v`): paseo de ronda, almenas por fuera y cara de piedra. */
function muralla(E: CN.Estilo, v: number): HTMLCanvasElement {
  const P = 4, Tp = 4, H = E.empalizada ? 12 : 10, { c, ctx } = lienzo(16 + 2 * P, Tp + 16 + H);
  const n = v & 1, e = v & 2, s = v & 4, w = v & 8;
  const x0 = P + (w || !(v & 2) ? 0 : 1), x1 = P + 16 - (e || !(v & 8) ? 0 : 1), y0 = Tp + (n ? 0 : 2), y1 = Tp + 16;
  const top = E.empalizada ? mezcla(E.madera, '#9a7a4a') : mezcla(E.muroL, '#b0aca0'), cara = E.empalizada ? E.madera : E.muro, luz = E.empalizada ? mezcla(E.madera, '#c09a60') : E.muroL;
  const tri = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, col: string) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.fill(); };
  // contorno y uniones en diagonal (para que los escalones de la muralla se lean como un muro seguido)
  R(ctx, O, x0 - 1, y0 - 1, x1 - x0 + 2, (s ? y1 - y0 + 1 : y1 - y0 + H + 1));
  if (v & 256) tri(x1, y0, x1 + P + 1, y0, x1, y0 + P + 2, top);
  if (v & 2048) tri(x0, y0, x0 - P - 1, y0, x0, y0 + P + 2, top);
  if (v & 512) { tri(x1, y1 + H, x1 + P + 1, y1 + H, x1, y1 - P - 2, cara); tri(x1, y1, x1 + P + 1, y1, x1, y1 - P - 2, top); }
  if (v & 1024) { tri(x0, y1 + H, x0 - P - 1, y1 + H, x0, y1 - P - 2, cara); tri(x0, y1, x0 - P - 1, y1, x0, y1 - P - 2, top); }
  if (!s) { // cara frontal
    R(ctx, cara, x0, y1, x1 - x0, H); R(ctx, '#00000040', x0, y1 + H - 3, x1 - x0, 3);
    if (E.empalizada) for (let i = x0; i < x1; i += 3) { R(ctx, '#00000030', i, y1, 1, H); R(ctx, luz, i + 1, y1, 1, H - 3); }
    else { for (let yy = y1 + 3; yy < y1 + H - 2; yy += 3) R(ctx, '#00000024', x0, yy, x1 - x0, 1); for (let i = x0 + ((v >> 2) & 3); i < x1; i += 5) R(ctx, '#00000024', i, y1 + 3 + (i % 2) * 3, 1, 3); R(ctx, luz, x0, y1, x1 - x0, 1); }
  }
  // paseo de ronda
  R(ctx, top, x0, y0, x1 - x0, y1 - y0);
  if (E.empalizada) for (let yy = y0 + 2; yy < y1; yy += 3) R(ctx, '#00000022', x0, yy, x1 - x0, 1);
  else for (let k = 0; k < 6; k++) R(ctx, '#00000016', x0 + ((v * 7 + k * 5) % Math.max(1, x1 - x0 - 2)), y0 + ((v * 3 + k * 7) % Math.max(1, y1 - y0 - 2)), 3, 1);
  // sombra del lado de fuera en los tramos verticales (se lee el grosor del muro)
  if (v & 128 && !w) R(ctx, '#00000038', x0, y0, 3, y1 - y0); if (v & 32 && !e) R(ctx, '#00000038', x1 - 3, y0, 3, y1 - y0);
  if (!w && !(v & 128)) R(ctx, '#ffffff18', x0, y0, 2, y1 - y0); if (!e && !(v & 32)) R(ctx, '#ffffff18', x1 - 2, y0, 2, y1 - y0);
  // almenas (o puntas de los troncos) en los lados que dan fuera
  const almena = (x: number, y: number, ww: number, hh: number) => { R(ctx, O, x - 1, y - 1, ww + 2, hh + 1); R(ctx, E.empalizada ? luz : E.muroL, x, y, ww, hh); if (!E.empalizada) R(ctx, '#00000030', x, y + hh - 1, ww, 1); };
  if (v & 16) for (let x = x0; x < x1 - 1; x += 4) almena(x, y0 - 3, 2, 4);
  if (v & 64) for (let x = x0; x < x1 - 1; x += 4) almena(x, y1 - 4, 2, 4);
  if (v & 32) for (let y = y0 + 1; y < y1 - 2; y += 4) almena(x1 - 2, y - 2, 2, 4);
  if (v & 128) for (let y = y0 + 1; y < y1 - 2; y += 4) almena(x0, y - 2, 2, 4);
  return c;
}
/** v0.99.131: molino de viento junto a los trigales. */
function molino(E: CN.Estilo): HTMLCanvasElement {
  const { c, ctx } = lienzo(34, 46), B = 46;
  ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(9, B); ctx.lineTo(12, 18); ctx.lineTo(22, 18); ctx.lineTo(25, B); ctx.fill();
  ctx.fillStyle = E.empalizada ? E.madera : mezcla(E.muroL, '#e8e0d0'); ctx.beginPath(); ctx.moveTo(10, B - 1); ctx.lineTo(13, 19); ctx.lineTo(21, 19); ctx.lineTo(24, B - 1); ctx.fill();
  R(ctx, '#00000022', 19, 20, 4, B - 21); R(ctx, VENT, 16, B - 8, 3, 7); R(ctx, VENT, 16, 27, 2, 3);
  ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(10, 20); ctx.lineTo(17, 10); ctx.lineTo(24, 20); ctx.fill(); ctx.fillStyle = E.techo; ctx.beginPath(); ctx.moveTo(12, 19); ctx.lineTo(17, 12); ctx.lineTo(22, 19); ctx.fill();
  // aspas (en aspa, con su entramado)
  ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(3, 3); ctx.lineTo(31, 31); ctx.moveTo(31, 3); ctx.lineTo(3, 31); ctx.stroke();
  ctx.fillStyle = '#e8dcc0'; for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let k = 4; k < 14; k += 1) R(ctx, (k % 3) ? '#e8dcc0' : '#8a7a5a', 17 + dx * k - (dy > 0 ? 0 : 0), 17 + dy * k - 1, 2, 2);
  R(ctx, O, 15, 15, 4, 4); R(ctx, E.adorno, 16, 16, 2, 2);
  return c;
}
function almiar(): HTMLCanvasElement {
  const { c, ctx } = lienzo(14, 12);
  ctx.fillStyle = '#5a4420'; ctx.beginPath(); ctx.ellipse(7, 8, 7, 5, 0, Math.PI, 0); ctx.fill(); R(ctx, '#5a4420', 0, 8, 14, 3);
  ctx.fillStyle = '#d8b850'; ctx.beginPath(); ctx.ellipse(7, 8, 6, 4.5, 0, Math.PI, 0); ctx.fill(); R(ctx, '#d8b850', 1, 8, 12, 2);
  R(ctx, '#f0d878', 4, 5, 3, 1); R(ctx, '#a88a30', 2, 9, 10, 1); R(ctx, '#00000030', 1, 11, 12, 1);
  return c;
}
function puerta(E: CN.Estilo, cerrada = false): HTMLCanvasElement {
  const { c, ctx } = lienzo(36, 30);
  for (const tx of [0, 26]) { if (E.empalizada) { R(ctx, O, tx, 4, 10, 26); R(ctx, E.madera, tx + 1, 4, 8, 26); } else { caja(ctx, E, tx + 1, 6, 9, 24); for (let i = 0; i < 9; i += 3) R(ctx, E.muro, tx + 1 + i, 3, 2, 3); } }
  R(ctx, O, 9, 8, 18, 5); R(ctx, E.empalizada ? E.madera : E.muro, 10, 9, 16, 4); R(ctx, E.adorno, 16, 9, 4, 3);
  R(ctx, '#00000066', 11, 13, 14, 17);
  if (cerrada) { for (let i = 11; i < 25; i += 3) R(ctx, '#2a2a2e', i, 13, 2, 17); for (let y = 16; y < 30; y += 4) R(ctx, '#2a2a2e', 11, y, 14, 1); R(ctx, '#5a5a62', 11, 13, 14, 1); } // v0.99.131: rastrillo bajado (alerta)
  else R(ctx, E.madera, 11, 22, 14, 2); // el rastrillo levantado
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
/** v0.99.129: árbol de parque, con la especie del reino (cerezo en Jade, árbol muerto en Draconis, cristal en Éter…). */
function arbol(f: string, v: number): HTMLCanvasElement {
  const { c, ctx } = lienzo(20, 26);
  const copa: Record<string, [string, string]> = { jade: ['#e88ab8', '#f8b8d8'], ambar: ['#d87a2a', '#f2a24a'], 'reino:eter': ['#8a6ae8', '#bfa8ff'], sal: ['#3a8a6a', '#5ab88a'], marfil: ['#4a8a3a', '#6ab04a'], 'reino:corona': ['#6a4a8a', '#9a7ab8'] };
  ctx.fillStyle = '#00000030'; ctx.beginPath(); ctx.ellipse(10, 24, 7, 2, 0, 0, Math.PI * 2); ctx.fill();
  if (f === 'topo') { // v0.99.327: bajo tierra no hay árboles: setas gigantes que dan luz
    const [p, l] = v % 2 ? ['#8a5ac8', '#c8a8ff'] : ['#c86a3a', '#ffb070'];
    R(ctx, O, 8, 11, 4, 13); R(ctx, '#e8dcc0', 9, 11, 2, 13);
    ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(10, 11, 9, 6, 0, Math.PI, 0); ctx.fill(); R(ctx, O, 1, 10, 18, 2);
    ctx.fillStyle = p; ctx.beginPath(); ctx.ellipse(10, 10, 8, 5, 0, Math.PI, 0); ctx.fill();
    for (const [x, y] of [[5, 8], [10, 6], [14, 8]] as const) R(ctx, l, x, y, 2, 1);
    R(ctx, '#ffffff', 9, 6, 1, 1);
    return c;
  }
  if (f === 'draconis' || f === 'ceniza' || f === 'reino:brea' || f === 'reino:ceniza') { // árbol seco
    R(ctx, O, 9, 8, 3, 16); R(ctx, '#4a3a2a', 10, 8, 1, 16); R(ctx, O, 5, 10, 5, 1); R(ctx, O, 4, 7, 1, 4); R(ctx, O, 12, 6, 5, 1); R(ctx, O, 16, 3, 1, 4); R(ctx, O, 11, 13, 4, 1);
    return c;
  }
  if (f === 'reino:eter') { for (const [x, h] of [[6, 12], [10, 18], [14, 10]]) { R(ctx, O, x - 2, 24 - h, 5, h); R(ctx, '#8a6ae8', x - 1, 24 - h, 3, h); R(ctx, '#d8c8ff', x - 1, 24 - h, 1, h - 2); } return c; }
  const [cc, cl] = copa[f] ?? ['#3a7a2a', '#5aa03a'];
  R(ctx, O, 9, 14, 3, 10); R(ctx, '#6a4a2a', 10, 14, 1, 10);
  const r0 = 7 + (v % 2);
  ctx.fillStyle = O; ctx.beginPath(); ctx.arc(10, 10, r0 + 1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = cc; ctx.beginPath(); ctx.arc(10, 10, r0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = cl; ctx.beginPath(); ctx.arc(8, 8, r0 * 0.55, 0, Math.PI * 2); ctx.fill();
  if (v === 2) for (const [x, y] of [[6, 12], [13, 9], [10, 6]]) R(ctx, f === 'jade' ? '#ffffff' : '#e84a3a', x, y, 2, 2);
  return c;
}
/** v0.99.129: pozo de piedra con tejadillo. */
function pozo(E: CN.Estilo): HTMLCanvasElement {
  const { c, ctx } = lienzo(16, 20);
  R(ctx, O, 2, 12, 12, 8); R(ctx, E.muro, 3, 13, 10, 6); R(ctx, E.muroL, 3, 13, 10, 1); R(ctx, '#1a2a3a', 4, 13, 8, 2);
  R(ctx, O, 3, 4, 1, 9); R(ctx, O, 12, 4, 1, 9); R(ctx, O, 2, 3, 12, 2); R(ctx, E.techo, 1, 2, 14, 2); R(ctx, E.madera, 7, 5, 2, 4);
  return c;
}
/** v0.99.127: barco amarrado con la vela del reino. */
function barco(E: CN.Estilo, espejo: boolean): HTMLCanvasElement {
  const { c, ctx } = lienzo(30, 26);
  if (espejo) { ctx.translate(30, 0); ctx.scale(-1, 1); }
  R(ctx, '#ffffff40', 2, 23, 26, 1);
  R(ctx, O, 3, 17, 24, 6); R(ctx, E.madera, 4, 17, 22, 4); R(ctx, '#00000040', 4, 20, 22, 1); R(ctx, O, 25, 15, 3, 3); R(ctx, E.madera, 25, 16, 2, 2);
  R(ctx, O, 13, 2, 1, 15); R(ctx, '#e8e0d0', 6, 4, 7, 10); R(ctx, E.adorno, 6, 7, 7, 3); R(ctx, '#e8e0d0', 14, 5, 6, 9); R(ctx, '#00000020', 18, 5, 2, 9);
  R(ctx, E.adorno, 13, 0, 4, 2);
  return c;
}
/** v0.99.127: suelo de la ciudad (calles, plaza, muelles, canales, huertos y campos) pintado en un solo lienzo. */
export function sueloCiudad(f: string, c: CN.Ciudad): { img: HTMLCanvasElement; x0: number; y0: number } {
  const E = CN.estiloDe(f), T = 16;
  let x0 = 0, y0 = 0, x1 = 0, y1 = 0; for (const b of c.suelo) { x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x); y1 = Math.max(y1, b.y); }
  const { c: cv, ctx } = lienzo((x1 - x0 + 1) * T, (y1 - y0 + 1) * T);
  const tierra = E.empalizada || f === 'draconis' || f === 'reino:brea', adoq = tierra ? '#7a6248' : mezcla(E.muro, '#8a8a80'), adoqL = tierra ? '#8a7258' : mezcla(E.muroL, '#a8a8a0');
  const h = (x: number, y: number) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
  const campos = new Map<string, number>(); for (const b of c.suelo) if (b.s === 'campo') campos.set(`${b.x},${b.y}`, b.v ?? ((Math.floor(b.x / 4) + Math.floor(b.y / 3)) % 2 === 0 ? 0 : 1));
  for (const b of c.suelo) {
    const X = (b.x - x0) * T, Y = (b.y - y0) * T, k = h(b.x, b.y);
    switch (b.s) {
      case 'calle': case 'camino':
        if (b.s === 'camino' || tierra) { R(ctx, b.s === 'camino' ? '#8a7050' : adoq, X, Y, T, T); for (let i = 0; i < 5; i++) R(ctx, '#00000020', X + ((k >> (i * 3)) % 14), Y + ((k >> (i * 2 + 1)) % 14), 2, 1); }
        else { R(ctx, adoq, X, Y, T, T); for (let yy = 0; yy < T; yy += 4) for (let xx = ((yy / 4) % 2) * 2; xx < T; xx += 4) R(ctx, (k + xx + yy) % 5 ? adoqL : adoq, X + xx, Y + yy, 3, 3); }
        break;
      case 'plaza': R(ctx, mezcla(E.muroL, '#e8e0d0'), X, Y, T, T); R(ctx, '#00000018', X, Y, T, 1); R(ctx, '#00000018', X, Y, 1, T); if ((b.x + b.y) % 2 === 0) R(ctx, mezcla(E.adorno, '#ffffff'), X + 6, Y + 6, 4, 4); break;
      case 'muelle': R(ctx, '#3a2a1a', X, Y, T, T); for (let yy = 1; yy < T; yy += 4) R(ctx, (k >> yy) % 2 ? '#8a5a2a' : '#7a4e22', X, Y + yy, T, 3); R(ctx, '#2a1a0e', X, Y + T - 1, T, 1); R(ctx, '#2a1a0e', X + 1, Y + T - 3, 2, 3); R(ctx, '#2a1a0e', X + T - 3, Y + T - 3, 2, 3); break;
      case 'canal': R(ctx, '#5a6a72', X, Y, T, T); R(ctx, '#2a5a8a', X, Y + 2, T, T - 4); R(ctx, '#4a7aaa', X + (k % 9), Y + 6, 5, 1); R(ctx, '#4a7aaa', X + ((k >> 4) % 9), Y + 10, 4, 1); break;
      case 'puente': R(ctx, '#2a5a8a', X, Y, T, T); R(ctx, E.madera, X + 2, Y, T - 4, T); for (let yy = 0; yy < T; yy += 3) R(ctx, '#00000030', X + 2, Y + yy, T - 4, 1); R(ctx, '#2a1a0e', X + 1, Y, 1, T); R(ctx, '#2a1a0e', X + T - 2, Y, 1, T); break;
      case 'patio': R(ctx, tierra ? '#52463a' : mezcla(adoq, '#7a7a5a'), X, Y, T, T); for (let i = 0; i < 4; i++) R(ctx, i % 2 ? '#00000018' : '#ffffff14', X + ((k >> (i * 4)) % 15), Y + ((k >> (i * 3 + 2)) % 15), 1, 1); if (k % 9 === 0) { R(ctx, '#5a7a3a', X + 4, Y + 9, 2, 2); R(ctx, '#6a8a42', X + 5, Y + 8, 1, 1); } break;
      case 'huerto': R(ctx, '#4a3a22', X, Y, T, T); for (let yy = 2; yy < T; yy += 5) for (let xx = 1; xx < T; xx += 3) R(ctx, (k + xx) % 4 ? '#4a8a3a' : '#c84a3a', X + xx, Y + yy, 2, 2); break;
      case 'campo': { // v0.99.131: trigo, verde, arado, viña y flores, con lindes
        const v = b.v ?? ((Math.floor(b.x / 4) + Math.floor(b.y / 3)) % 2 === 0 ? 0 : 1);
        const [fon, raya] = v === 0 ? ['#b89a4a', '#d8ba5a'] : v === 1 ? ['#5a7a32', '#6a9a3a'] : v === 2 ? ['#6a4a2a', '#4e3420'] : v === 3 ? ['#6a5a3a', '#3a6a2a'] : (f === 'reino:eter' || f === 'reino:corona' ? ['#5a4a7a', '#9a7ad8'] : ['#5a7a32', '#e8c840']);
        R(ctx, fon, X, Y, T, T);
        if (v === 3) for (let yy = 2; yy < T; yy += 4) { R(ctx, '#3a2a1a', X, Y + yy + 1, T, 1); for (let xx = 1; xx < T; xx += 3) R(ctx, raya, X + xx, Y + yy - 1, 2, 2); }
        else if (v === 4) for (let yy = 1; yy < T; yy += 3) for (let xx = (yy % 2); xx < T; xx += 3) R(ctx, raya, X + xx, Y + yy, 1, 1);
        else for (let yy = 1; yy < T; yy += 3) R(ctx, raya, X, Y + yy, T, 1);
        const otro = (dx: number, dy: number) => { const o = campos.get(`${b.x + dx},${b.y + dy}`); return o !== v; };
        if (otro(0, -1)) R(ctx, '#3a4a22', X, Y, T, 1); if (otro(0, 1)) R(ctx, '#3a4a22', X, Y + T - 1, T, 1);
        if (otro(-1, 0)) R(ctx, '#3a4a22', X, Y, 1, T); if (otro(1, 0)) R(ctx, '#3a4a22', X + T - 1, Y, 1, T);
        break; }
      case 'foso': R(ctx, '#5a5a50', X, Y, T, T); R(ctx, '#2a4a6a', X + 1, Y + 1, T - 2, T - 2); R(ctx, '#3a6a8a', X + 2 + (k % 8), Y + 5, 4, 1); R(ctx, '#3a6a8a', X + 2 + ((k >> 3) % 8), Y + 10, 3, 1); break;
    }
  }
  return { img: cv, x0, y0 };
}
function mezcla(a: string, b: string) { const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round((v + B[i]) / 2).toString(16).padStart(2, '0')).join(''); }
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
    // v0.99.150: reinos del hielo
    case 'trono_hielo': for (const [x, h] of [[6, 30], [13, 44], [20, 52], [27, 38]] as const) { R(ctx, O, x - 1, B - h - 1, 7, h + 1); R(ctx, E.techoL, x, B - h, 5, h); R(ctx, '#ffffff', x + 1, B - h, 1, h - 4); R(ctx, E.techo, x + 3, B - h + 4, 2, h - 4); }
      R(ctx, O, 11, B - 16, 14, 16); R(ctx, E.techo, 12, B - 15, 12, 15); R(ctx, '#e8f4ff', 14, B - 22, 8, 7); R(ctx, E.adorno, 16, B - 12, 4, 4); break;
    case 'colmillos': for (const s of [-1, 1]) { ctx.strokeStyle = O; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(18 + s * 14, B); ctx.quadraticCurveTo(18 + s * 16, 14, 18 + s * 2, 8); ctx.stroke(); ctx.strokeStyle = '#f0e8d0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(18 + s * 14, B); ctx.quadraticCurveTo(18 + s * 16, 14, 18 + s * 2, 8); ctx.stroke(); }
      R(ctx, E.madera, 8, B - 6, 20, 6); R(ctx, '#ff8a2a', 15, B - 12, 6, 6); R(ctx, '#ffe040', 17, B - 14, 2, 4); break;
    case 'circulo_aurora': for (let i = 0; i < 5; i++) { const x = 3 + i * 7, h = i === 2 ? 34 : 22 + (i % 2) * 6; R(ctx, O, x - 1, B - h - 1, 6, h + 1); R(ctx, E.muro, x, B - h, 4, h); R(ctx, '#7affc8', x + 1, B - h + 4, 2, 2); }
      ctx.fillStyle = 'rgba(122,255,200,0.45)'; ctx.fillRect(0, 2, 36, 4); ctx.fillStyle = 'rgba(160,120,255,0.35)'; ctx.fillRect(4, 7, 28, 3); break;
    case 'totem_lobo': R(ctx, O, 15, 10, 6, B - 10); R(ctx, E.madera, 16, 11, 4, B - 11);
      R(ctx, O, 10, 6, 16, 12); R(ctx, '#d8dce0', 11, 7, 14, 10); R(ctx, '#d8dce0', 10, 2, 4, 5); R(ctx, '#d8dce0', 22, 2, 4, 5); R(ctx, '#2a3a4a', 14, 10, 2, 2); R(ctx, '#2a3a4a', 20, 10, 2, 2); R(ctx, '#ffffff', 15, 14, 6, 2);
      R(ctx, E.adorno, 6, 24, 24, 10); R(ctx, O, 6, 24, 24, 1); R(ctx, '#5a626a', 9, 27, 18, 4); break;
    case 'hormiguero': { // v0.99.327: torre-hormiguero de tierra con galerías iluminadas y la corona de ámbar del Emperador
      for (let i = 0; i < B - 6; i++) { const a = Math.round(4 + (i / (B - 6)) * 13); R(ctx, O, 18 - a - 1, B - 1 - i, a * 2 + 2, 1); R(ctx, i % 5 === 0 ? E.muroL : i % 2 ? E.muro : E.techo, 18 - a, B - 1 - i, a * 2, 1); }
      for (const [x, y] of [[13, 16], [21, 22], [11, 32], [23, 36], [16, 44], [9, 46], [26, 46]] as const) { R(ctx, O, x - 1, y - 1, 4, 4); R(ctx, (x + y) % 3 ? LUZ : '#e8a23a', x, y, 2, 2); }
      R(ctx, O, 13, 2, 10, 5); R(ctx, E.adorno, 14, 3, 8, 3); R(ctx, '#ffe08a', 14, 1, 2, 2); R(ctx, '#ffe08a', 17, 0, 2, 3); R(ctx, '#ffe08a', 20, 1, 2, 2);
      R(ctx, O, 14, B - 9, 8, 9); R(ctx, '#140c08', 15, B - 8, 6, 8); break;
    }
  }
  return c;
}
const cache = new Map<string, HTMLCanvasElement>();
/** Dibujo de una pieza de la ciudad de un reino (cacheado). */
export function spritePieza(f: string, t: CN.TipoPieza, v: number): HTMLCanvasElement {
  const k = `${f}|${t}|${v}`, ya = cache.get(k); if (ya) return ya;
  const E = CN.estiloDe(f);
  const s = t === 'casa' ? casa(E, v) : t === 'taberna' ? taberna(E) : t === 'mercado' ? mercado(E) : t === 'templo' ? templo(E) : t === 'plaza' ? plaza(E, v === 1) : t === 'castillo' ? castillo(E, false) : t === 'torreon' ? castillo(E, true)
    : t === 'torre' ? torre(E, v === 0) : t === 'muralla' ? muralla(E, v) : t === 'puerta' ? puerta(E, v === 1) : t === 'molino' ? molino(E) : t === 'almiar' ? almiar() : t === 'puerto' ? puerto(E) : t === 'barco' ? barco(E, v === 1)
    : t === 'arbol' ? arbol(f, v) : t === 'pozo' ? pozo(E) : firma(E);
  cache.set(k, s); return s;
}
