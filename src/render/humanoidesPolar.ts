// v0.99.190 — Pincel de HUMANOIDES y criaturas raras del bestiario del norte (yetis, trolls, autómatas de los Antiguos,
// brujas, espectros, elementales, ents), más arañas y fuegos fatuos. El pincel de animales (criaturas.ts) hace bípedos de
// dinosaurio: estos van de pie, con brazos, cabeza, ropa o armadura y su ARMA en la mano. Dos fotogramas: andar.
import { G, tono, dosFotogramas, type Dib } from './criaturas';
import { lienzo } from './sprites';

export type Arma = 'porra' | 'lanza' | 'baston' | 'fusil' | 'espada' | 'ancla' | 'arco' | 'honda' | 'taladro' | 'garras' | 'farol' | 'ninguna';
export type Cuerpo = 'peludo' | 'liso' | 'armadura' | 'tunica' | 'espectro' | 'hielo' | 'arbol' | 'musgo';
export interface Hum {
  w: number; h: number; tipo: Cuerpo; piel: string; ropa?: string; ojo?: string;
  cab?: number; ancho?: number; arma?: Arma; armaCol?: string;
  cuernos?: string; barba?: string; unOjo?: boolean; orejas?: boolean; corona?: string; melena?: string;
  chimenea?: boolean; carambanos?: boolean; aura?: string; joroba?: boolean; capa?: string;
}
const OSC = '#1a1418', BLANCO = '#f8fbff';
const hsh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

function humanoide(s: Hum, fr: number): HTMLCanvasElement {
  const { w, h } = s, g = new G(w, h);
  const vestido = s.tipo === 'tunica' || s.tipo === 'espectro';
  const R = s.cab ?? Math.max(2, Math.round(h * 0.13));
  const cx = Math.round(w * 0.45), anchoT = Math.max(4, Math.round(w * 0.42 * (s.ancho ?? 1)));
  const piernas = vestido ? 0 : Math.max(2, Math.round(h * 0.3));
  const yCab = R + (s.cuernos || s.corona ? 2 : 1), yHombro = yCab + R, yCadera = h - 1 - piernas;
  const osc = tono(s.piel, -0.3), luz = tono(s.piel, 0.25), ropa = s.ropa ?? s.piel, paso = fr ? 1 : -1;
  // capa por detrás
  if (s.capa) g.tri(cx - anchoT / 2, yHombro, cx - anchoT / 2 - 3, h - 2, cx + 1, h - 2, s.capa);
  // chimenea a la espalda (autómatas) con humo que sube
  if (s.chimenea) { const xc = cx - Math.round(anchoT / 2) - 1; g.r(xc - 1, yHombro - R - 2, 3, R + 4, '#3a3438'); g.r(xc - 1, yHombro - R - 2, 3, 1, '#8a8088'); g.elipse(xc - (fr ? 1 : 0), yHombro - R - 5 - fr, 2, 1, 'rgba(230,236,242,0.85)'); g.p(xc + 1, yHombro - R - 8 + fr, 'rgba(230,236,242,0.6)'); }
  // brazo de atrás
  const brazo = Math.max(2, Math.round(anchoT / 4)), largoB = Math.max(4, yCadera - yHombro + (vestido ? -2 : 1));
  g.r(cx - Math.round(anchoT / 2) + 1 - paso, yHombro + 1, brazo, largoB, osc);
  // piernas
  if (!vestido) {
    const pw = Math.max(2, Math.round(anchoT / 3));
    const piernaCol = s.tipo === 'armadura' ? tono(ropa, -0.2) : osc;
    g.r(cx - Math.round(anchoT / 4) - Math.floor(pw / 2) - paso, yCadera, pw, piernas, piernaCol);
    g.r(cx + Math.round(anchoT / 4) - Math.floor(pw / 2) + paso, yCadera, pw, piernas, s.tipo === 'armadura' ? ropa : s.piel);
    g.r(cx - Math.round(anchoT / 4) - Math.floor(pw / 2) - paso - 1, h - 2, pw + 1, 2, OSC);
    g.r(cx + Math.round(anchoT / 4) - Math.floor(pw / 2) + paso, h - 2, pw + 1, 2, OSC);
  }
  // torso
  const tTop = yHombro - 1, tBot = vestido ? h - 1 : yCadera + 1, tMid = Math.round((tTop + tBot) / 2);
  if (vestido) {
    g.tri(cx - anchoT / 2, tTop, cx - anchoT / 2 - Math.round(w * 0.12), tBot, cx + anchoT / 2 + Math.round(w * 0.14), tBot, ropa);
    g.tri(cx - anchoT / 2, tTop, cx + anchoT / 2, tTop, cx + anchoT / 2 + Math.round(w * 0.14), tBot, ropa);
    g.r(cx - 1, tTop + 2, 2, tBot - tTop - 2, tono(ropa, -0.18));
    if (s.tipo === 'espectro') for (let x = 0; x < w; x++) for (let y = tBot - 3; y <= tBot; y++) if ((x + y + fr) % 3 === 0 || y === tBot) g.clr(x, y);
  } else if (s.tipo === 'arbol') {
    g.r(cx - anchoT / 2, tTop, anchoT, tBot - tTop, s.piel);
    for (let x = cx - anchoT / 2 + 1; x < cx + anchoT / 2; x += 2) g.r(x, tTop + 1, 1, tBot - tTop - 2, osc);
  } else if (s.tipo === 'hielo') {
    for (let k = 0; k < 4; k++) { const bx = cx - anchoT / 2 + (k % 2) * Math.round(anchoT / 2), by = tTop + Math.floor(k / 2) * Math.round((tBot - tTop) / 2); g.r(bx, by, Math.round(anchoT / 2), Math.round((tBot - tTop) / 2) + 1, k % 3 ? s.piel : luz); g.r(bx, by, Math.round(anchoT / 2), 1, BLANCO); }
    g.tri(cx - anchoT / 2, tTop, cx - anchoT / 2 - 2, tTop - 4, cx - anchoT / 2 + 3, tTop, luz); g.tri(cx + anchoT / 2 - 3, tTop, cx + anchoT / 2 + 2, tTop - 4, cx + anchoT / 2, tTop, luz);
  } else {
    g.elipse(cx, tMid, Math.round(anchoT / 2), Math.round((tBot - tTop) / 2), s.tipo === 'armadura' ? ropa : s.piel);
    if (s.joroba) g.elipse(cx - Math.round(anchoT / 3), tTop + 1, Math.round(anchoT / 3), 2, s.piel);
    if (s.tipo === 'peludo' || s.tipo === 'musgo') {
      g.elipse(cx + 1, tMid + 1, Math.max(1, Math.round(anchoT / 4)), Math.max(1, Math.round((tBot - tTop) / 3)), luz);
      for (let y = tTop + 1; y < tBot; y += 2) { const r = Math.round(anchoT / 2) + 1; if (hsh(y, 1) > 0.3) g.p(cx - r, y, s.piel); if (hsh(y, 2) > 0.3) g.p(cx + r - 1, y + 1, osc); }
      if (s.tipo === 'musgo') for (let k = 0; k < 4; k++) g.r(cx - anchoT / 2 + 1 + k * Math.round(anchoT / 4), tBot - 1, 1, 2 + (k + fr) % 2, tono(s.piel, -0.35));
      if (s.tipo === 'musgo') { // v0.99.276: matas de musgo, piedras incrustadas y barro que gotea (más cuanto más grande)
        const n = Math.max(3, Math.round(anchoT / 3)), verde = '#5a8a3a', verdeL = '#8ab85a';
        for (let k = 0; k < n; k++) { const x = Math.round(cx - anchoT / 2 + 2 + hsh(k, 7) * (anchoT - 4)), y = Math.round(tTop + 1 + hsh(k, 9) * (tBot - tTop - 3)); g.r(x, y, 2 + (k % 2), 1 + (k % 3 === 0 ? 1 : 0), verde); g.p(x, y, verdeL); }
        for (let k = 0; k < Math.max(2, Math.round(anchoT / 6)); k++) { const x = Math.round(cx - anchoT / 3 + hsh(k, 13) * anchoT * 0.66), y = Math.round(tMid + (hsh(k, 17) - 0.5) * (tBot - tTop) * 0.6); g.r(x, y, 2, 2, '#8a8478'); g.p(x, y, '#b8b2a4'); }
        for (let k = 0; k < 3; k++) { const x = Math.round(cx - anchoT / 2 + 2 + k * anchoT / 3); g.r(x, tBot, 1, 2 + ((k + fr) % 2) * 2, osc); }
      }
    }
    if (s.tipo === 'armadura') {
      g.r(cx - Math.round(anchoT / 2) + 1, tTop + 2, anchoT - 2, 1, tono(ropa, 0.3));
      for (let y = tTop + 3; y < tBot - 1; y += 3) for (let x = cx - Math.round(anchoT / 2) + 2; x < cx + Math.round(anchoT / 2) - 1; x += 3) g.p(x, y, tono(ropa, -0.45));
      const mr = Math.max(1, Math.round(anchoT / 6)); g.elipse(cx + 1, tMid, mr, mr, '#f4ecd8'); g.p(cx + 1, tMid - mr + 1, '#c8301e'); g.p(cx + 1 + (fr ? 1 : 0), tMid, OSC); // manómetro
    }
    if (s.tipo === 'liso') g.r(cx - Math.round(anchoT / 2) + 1, tMid, anchoT - 2, 1, tono(ropa, -0.2));
  }
  if (s.carambanos) for (let k = 0; k < 3; k++) { const x = cx - Math.round(anchoT / 2) + 1 + k * Math.round(anchoT / 3); g.tri(x, tTop + 1, x + 2, tTop + 1, x + 1, tTop + 4 + (k % 2) * 2, '#d8f4ff'); }
  // cabeza
  const hx = cx + 1, hy = yCab;
  if (s.melena) g.elipse(hx - 1, hy + 1, R + 1, R + 1, s.melena);
  if (s.orejas) { g.tri(hx - R, hy - 1, hx - R - 3, hy - R - 2, hx - R + 2, hy - R + 1, s.piel); g.tri(hx + R - 2, hy - R + 1, hx + R + 2, hy - R - 2, hx + R, hy - 1, s.piel); }
  g.elipse(hx, hy, R, R, s.tipo === 'armadura' ? tono(ropa, 0.1) : s.tipo === 'espectro' ? tono(s.piel, 0.15) : s.piel);
  if (s.tipo === 'peludo') { g.r(hx - R + 1, hy - R, 2 * R - 1, 1, luz); g.elipse(hx + Math.round(R / 3), hy + 1, Math.max(1, Math.round(R / 2)), Math.max(1, Math.round(R / 2)), tono(s.piel, -0.12)); }
  if (s.tipo === 'arbol') for (const [dx, a] of [[-R, -1], [R - 1, 1]] as const) { g.linea(hx + dx, hy - R + 1, hx + dx + a * 3, hy - R - 4, '#6a5040'); g.linea(hx + dx + a * 3, hy - R - 4, hx + dx + a * 5, hy - R - 3, '#6a5040'); g.p(hx + dx + a * 3, hy - R - 5, BLANCO); g.p(hx + dx + a * 5, hy - R - 4, BLANCO); }
  if (s.cuernos) { g.tri(hx - R + 1, hy - R + 2, hx - R - 2, hy - R - 3, hx - R + 3, hy - R + 1, s.cuernos); g.tri(hx + R - 3, hy - R + 1, hx + R + 2, hy - R - 3, hx + R - 1, hy - R + 2, s.cuernos); }
  if (s.corona) { g.r(hx - R + 1, hy - R - 1, 2 * R - 1, 2, s.corona); for (let x = hx - R + 1; x < hx + R; x += 2) g.p(x, hy - R - 2, s.corona); g.p(hx, hy - R - 1, '#3ab0e8'); }
  // cara (mira a la derecha)
  const ojo = s.ojo ?? OSC, ex = hx + Math.max(1, Math.round(R * 0.4)), ey = hy - Math.max(0, Math.round(R * 0.2));
  if (s.unOjo) { g.elipse(hx + 1, ey, Math.max(1, Math.round(R / 2)), Math.max(1, Math.round(R / 2)), BLANCO); g.p(hx + 2, ey, ojo); }
  else if (s.tipo === 'armadura' || s.tipo === 'espectro' || s.tipo === 'hielo') { g.r(ex - 1, ey, 2, 1, ojo); g.r(ex + 2, ey, 1, 1, ojo); }
  else { g.p(ex, ey, ojo); g.p(ex + 2, ey, ojo); }
  if (s.tipo === 'peludo' && R >= 4) { g.r(ex - 1, hy + Math.round(R / 2), 4, 1, OSC); g.p(ex, hy + Math.round(R / 2), BLANCO); g.p(ex + 2, hy + Math.round(R / 2), BLANCO); }
  if (s.barba) g.tri(hx - 1, hy + Math.round(R / 2), hx + R + 1, hy + Math.round(R / 2), hx + 1, hy + R + Math.round(R * 0.9), s.barba);
  // brazo de delante y arma
  const bx = cx + Math.round(anchoT / 2) - brazo + 1 + paso, by = yHombro + 1;
  g.r(bx, by, brazo, largoB, s.tipo === 'armadura' ? tono(ropa, 0.1) : s.tipo === 'tunica' || s.tipo === 'espectro' ? tono(ropa, 0.12) : s.piel);
  const mx = bx + Math.floor(brazo / 2), my = by + largoB, col = s.armaCol ?? '#8a6a48';
  g.elipse(mx, my, Math.max(1, Math.floor(brazo / 2)), 1, s.tipo === 'armadura' ? tono(ropa, -0.2) : osc);
  switch (s.arma ?? 'ninguna') {
    case 'porra': g.linea(mx, my, mx + 3, my - Math.round(h * 0.35), col, 2); g.elipse(mx + 3, my - Math.round(h * 0.35), 2, 3, tono(col, 0.15)); break;
    case 'lanza': g.r(mx, my - Math.round(h * 0.6), 1, Math.round(h * 0.7), col); g.tri(mx - 1, my - Math.round(h * 0.6), mx + 2, my - Math.round(h * 0.6), mx, my - Math.round(h * 0.6) - 4, '#d8e8f4'); break;
    case 'baston': g.r(mx, my - Math.round(h * 0.55), 1, Math.round(h * 0.65), col); g.elipse(mx, my - Math.round(h * 0.55) - 1, 2, 2, s.aura ?? '#9ae0ff'); g.p(mx - 1, my - Math.round(h * 0.55) - 2, BLANCO); break;
    case 'fusil': g.r(mx - 2, my - 2, Math.round(w * 0.4), 2, '#4a4448'); g.r(mx - 2, my - 2, 3, 3, col); g.r(mx + Math.round(w * 0.4) - 3, my - 3, 1, 1, col); if (fr) g.p(mx + Math.round(w * 0.4) - 1, my - 2, '#ffd870'); break;
    case 'espada': g.linea(mx, my, mx + 4, my - Math.round(h * 0.4), '#d8e0e8', 1); g.r(mx - 1, my - 1, 3, 1, col); break;
    case 'ancla': g.r(mx, my - Math.round(h * 0.45), 2, Math.round(h * 0.5), '#5a5a62'); g.r(mx - 2, my + 2, 6, 1, '#5a5a62'); g.p(mx - 3, my + 1, '#5a5a62'); g.p(mx + 4, my + 1, '#5a5a62'); g.r(mx - 1, my - Math.round(h * 0.45), 4, 1, '#5a5a62'); break;
    case 'arco': for (let k = -4; k <= 4; k++) g.p(mx + 2 + Math.round(2 - Math.abs(k) / 2), my - 4 + k, col); g.r(mx + 1, my - 8, 1, 9, '#e8e4dc'); break;
    case 'honda': g.linea(mx, my, mx + 2, my - 4, '#8a6a48'); g.elipse(mx + 2 - fr, my - 5, 1, 1, '#d8ecff'); break;
    case 'taladro': g.tri(mx, my - 3, mx, my + 2, mx + Math.round(w * 0.3), my, '#8a9098'); g.p(mx + 3, my - 1, '#5a6068'); g.p(mx + 5, my + 1, '#5a6068'); break;
    case 'garras': for (let k = 0; k < 3; k++) g.r(mx + 1 + k, my + 1, 1, 2, BLANCO); break;
    case 'farol': g.r(mx, my, 1, 2, '#3a3438'); g.r(mx - 1, my + 2, 3, 3, s.aura ?? '#ffd870'); g.p(mx, my + 3, BLANCO); break;
    default: break;
  }
  // aura (chispas que cambian de un fotograma a otro)
  if (s.aura) for (let k = 0; k < 6; k++) { const x = Math.floor(hsh(k, fr + 3) * w), y = Math.floor(hsh(k + 9, fr + 5) * h * 0.8); g.p(x, y, k % 2 ? s.aura : BLANCO); }
  g.contorno();
  return g.c;
}

/** Araña (de hielo, reina o autómata): cuerpo, abdomen y ocho patas que se mueven. */
function arana(w: number, h: number, c1: string, c2: string, ojo: string, fr: number, laton = false): HTMLCanvasElement {
  const g = new G(w, h), cy = Math.round(h * 0.45), bx = Math.round(w * 0.38), rb = Math.max(3, Math.round(w * 0.2)), rc = Math.max(2, Math.round(w * 0.12));
  for (let k = 0; k < 4; k++) {
    const x0 = bx + rb - 2 + k * Math.round(rc * 0.8), alt = (k + fr) % 2 ? -1 : 1;
    g.linea(x0, cy, x0 - 3 - k, cy - Math.round(h * 0.3) + alt, tono(c1, -0.35)); g.linea(x0 - 3 - k, cy - Math.round(h * 0.3) + alt, x0 - 6 - k, h - 1, tono(c1, -0.35));
    g.linea(x0, cy, x0 + 3, cy - Math.round(h * 0.25) - alt, c1); g.linea(x0 + 3, cy - Math.round(h * 0.25) - alt, x0 + 5 + k, h - 1, c1);
  }
  g.elipse(bx, cy, rb, Math.round(rb * 0.8), c1); g.elipse(bx - 1, cy - 1, Math.round(rb * 0.6), Math.round(rb * 0.4), c2);
  if (laton) for (let x = bx - rb + 2; x < bx + rb; x += 3) g.p(x, cy + 1, tono(c1, -0.45));
  else { g.r(bx - 1, cy - Math.round(rb * 0.6), 2, Math.round(rb * 1.2), '#e8f8ff'); g.r(bx - Math.round(rb * 0.6), cy, Math.round(rb * 1.2), 1, '#e8f8ff'); }
  g.elipse(bx + rb + rc - 1, cy + 1, rc, Math.round(rc * 0.8), tono(c1, -0.1));
  for (const [dx, dy] of [[0, -1], [2, -1], [1, 0], [3, 0]]) g.p(bx + rb + rc + dx - 1, cy + dy, ojo);
  g.contorno();
  return g.c;
}
/** Fuego fatuo / llama viva / carámbano viviente. */
function llama(w: number, h: number, c1: string, c2: string, fr: number, carambano = false): HTMLCanvasElement {
  const g = new G(w, h), cx = Math.round(w / 2);
  if (carambano) {
    g.r(1, 0, w - 2, 2, '#e8f8ff'); g.tri(1, 2, w - 2, 2, cx, h - 1, c1); g.tri(cx - 1, 2, cx + 2, 2, cx, h - 3, c2);
    g.p(cx - 2, 5, '#1a2a48'); g.p(cx + 1, 5, '#1a2a48'); g.r(cx - 1, 8, 2, 1, '#1a2a48');
    if (fr) g.p(cx, h - 1, '#ffffff');
  } else {
    const t = fr ? 1 : 0;
    g.tri(cx - Math.round(w * 0.4), h - 3, cx + Math.round(w * 0.4), h - 3, cx + t, 1, c1);
    g.elipse(cx, h - 4, Math.round(w * 0.38), Math.round(h * 0.25), c1);
    g.tri(cx - Math.round(w * 0.2), h - 4, cx + Math.round(w * 0.2), h - 4, cx - t, Math.round(h * 0.35), c2);
    g.p(cx - 1, h - 5, '#1a1418'); g.p(cx + 2, h - 5, '#1a1418');
    for (let k = 0; k < 3; k++) g.p(cx - 3 + k * 3 + t, 1 + (k % 2) * 2, k % 2 ? c2 : '#ffffff');
  }
  g.contorno();
  return g.c;
}

/** Jinete sobre su montura: la bestia con el pincel de animales y el humanoide sentado encima. */
function montado(m: Dib, jin: Hum, dx: number, dy: number, fr: number): HTMLCanvasElement {
  const base = dosFotogramas(m)[fr], r = humanoide({ ...jin, tipo: jin.tipo === 'peludo' ? 'peludo' : jin.tipo }, 0);
  const alto = Math.round(r.height * 0.62), { c, ctx } = lienzo(Math.max(base.width, dx + r.width), base.height + Math.max(0, alto - dy));
  const oy = Math.max(0, alto - dy);
  ctx.drawImage(base, 0, oy); ctx.drawImage(r, 0, 0, r.width, alto, dx, oy + dy - alto + (fr ? 1 : 0), r.width, alto);
  return c;
}
const L = '#c8902c', L2 = '#f2c230', ETER = '#6ad8ff';
/** Los enemigos que se dibujan con estos pinceles (el resto, con el de animales). */
export const PINCEL_BP: Record<string, (fr: number) => HTMLCanvasElement> = {
  yeti_jinete: (fr) => montado({ f: 'cuad', w: 30, h: 26, c1: '#d8d0c0', c2: '#f0ece4', c3: '#8a7a64', largo: 15, alto: 7, patas: 7, cab: 5, hocico: 3, cuello: 2, cola: 2, cuerno: '#a89070', r: ['cuernos', 'lana', 'orejas'] }, { w: 22, h: 30, tipo: 'peludo', piel: '#eef3f8', ojo: '#3a5a9a', arma: 'lanza', armaCol: '#a89070', cab: 5 }, 6, 10, fr),
  cabrero_trasgo: (fr) => montado({ f: 'cuad', w: 24, h: 22, c1: '#f4f6f8', c2: '#dce4ec', c3: '#3a4250', largo: 12, alto: 6, patas: 7, cab: 5, hocico: 3, cuello: 3, cola: 2, cuerno: '#2a2e38', r: ['cuernos', 'barba', 'orejas'] }, { w: 14, h: 18, tipo: 'peludo', piel: '#e4ecf2', ojo: '#d83a2a', orejas: true, arma: 'lanza', cab: 4 }, 5, 8, fr),
  trasgo_nieve: (fr) => humanoide({ w: 14, h: 18, tipo: 'peludo', piel: '#e4ecf2', ojo: '#d83a2a', orejas: true, arma: 'garras', cab: 4 }, fr),
  trasgo_hondero: (fr) => humanoide({ w: 15, h: 18, tipo: 'peludo', piel: '#d8e2ea', ojo: '#d83a2a', orejas: true, arma: 'honda', cab: 4 }, fr),
  trasgo_chaman: (fr) => humanoide({ w: 15, h: 20, tipo: 'tunica', piel: '#e4ecf2', ropa: '#6a4a8a', ojo: '#f0e040', orejas: true, cuernos: '#f0e8d4', arma: 'baston', aura: '#c870ff', cab: 4 }, fr),
  yeti_guerrero: (fr) => humanoide({ w: 28, h: 34, tipo: 'peludo', piel: '#eef3f8', ojo: '#3a5a9a', arma: 'porra', armaCol: '#e8dcc0', cab: 6, ancho: 1.2 }, fr),
  yeti_lanzador: (fr) => humanoide({ w: 28, h: 33, tipo: 'peludo', piel: '#e2eaf2', ojo: '#3a5a9a', arma: 'garras', cab: 6, ancho: 1.2, joroba: true }, fr),
  yeti_chaman: (fr) => humanoide({ w: 26, h: 34, tipo: 'peludo', piel: '#eef3f8', ojo: '#c870ff', arma: 'baston', armaCol: '#a89070', cuernos: '#bfe8ff', aura: '#c870ff', cab: 6 }, fr),
  yeti_anciano: (fr) => humanoide({ w: 36, h: 46, tipo: 'peludo', piel: '#fafcfe', ojo: '#3a8aff', arma: 'porra', armaCol: '#a8dcff', barba: '#ffffff', cuernos: '#bfe8ff', carambanos: true, cab: 7, ancho: 1.25, aura: '#9ae0ff' }, fr),
  ogro_glaciar: (fr) => humanoide({ w: 32, h: 38, tipo: 'liso', piel: '#6a8ab8', ropa: '#5a4a3a', unOjo: true, ojo: '#1a1a2a', arma: 'ancla', cab: 7, ancho: 1.3, barba: '#3a4a6a' }, fr),
  troll_escarcha: (fr) => humanoide({ w: 30, h: 36, tipo: 'peludo', piel: '#7a9aa8', ojo: '#f0e040', orejas: true, arma: 'porra', armaCol: '#6a5040', carambanos: true, cab: 6, joroba: true }, fr),
  gigante_escarcha: (fr) => humanoide({ w: 42, h: 56, tipo: 'liso', piel: '#8ab0d8', ropa: '#4a5a7a', ojo: '#ffffff', arma: 'lanza', armaCol: '#5a4030', barba: '#e8f4ff', corona: '#d8ecff', carambanos: true, cab: 8, ancho: 1.2, aura: '#bfe8ff' }, fr),
  elemental_hielo: (fr) => humanoide({ w: 28, h: 34, tipo: 'hielo', piel: '#8ac0e8', ojo: '#ffffff', arma: 'garras', cab: 6, ancho: 1.3, aura: '#bfe8ff' }, fr),
  golem_glaciar: (fr) => humanoide({ w: 42, h: 50, tipo: 'hielo', piel: '#5a9ad8', ojo: '#3ab0ff', arma: 'garras', cab: 8, ancho: 1.4, corona: '#2a5ab8', aura: '#bfe8ff' }, fr),
  dama_blanca: (fr) => humanoide({ w: 18, h: 30, tipo: 'espectro', piel: '#f4f8ff', ropa: '#dce8fa', ojo: '#3a6aff', melena: '#ffffff', arma: 'ninguna', cab: 4, aura: '#9ac8ff' }, fr),
  aparecido_helado: (fr) => humanoide({ w: 18, h: 28, tipo: 'liso', piel: '#9aa8b8', ropa: '#5a4a3a', ojo: '#bfe8ff', barba: '#d8e8f4', arma: 'farol', aura: '#9ae0ff', carambanos: true, cab: 4 }, fr),
  guardian_cristal: (fr) => humanoide({ w: 28, h: 38, tipo: 'hielo', piel: '#9ac8f0', ojo: '#f2c230', arma: 'espada', armaCol: L2, corona: L2, cab: 6, capa: '#6a8ac0' }, fr),
  reina_hielo_espectral: (fr) => humanoide({ w: 28, h: 42, tipo: 'espectro', piel: '#e8f4ff', ropa: '#a8d0ff', ojo: '#3a6aff', melena: '#ffffff', corona: L2, arma: 'baston', armaCol: '#d8ecff', aura: '#c8e8ff', cab: 6 }, fr),
  eco_cristal: (fr) => humanoide({ w: 18, h: 26, tipo: 'hielo', piel: '#c8e4ff', ojo: '#3a6aff', arma: 'espada', armaCol: '#bfe8ff', cab: 4 }, fr),
  ent_escarcha: (fr) => humanoide({ w: 32, h: 44, tipo: 'arbol', piel: '#7a6252', ojo: '#9ae0ff', arma: 'garras', cab: 6, ancho: 1.2, carambanos: true }, fr),
  driade_helada: (fr) => humanoide({ w: 18, h: 30, tipo: 'tunica', piel: '#c8e8e0', ropa: '#5ab8a0', ojo: '#1a4a3a', melena: '#e8fff8', arma: 'arco', armaCol: '#d8f4ff', cab: 4, aura: '#bfffe8' }, fr),
  cazador_perdido: (fr) => humanoide({ w: 20, h: 28, tipo: 'peludo', piel: '#8a6a48', ojo: '#1a1418', barba: '#5a4030', arma: 'arco', armaCol: '#5a3a24', cab: 4, capa: '#e8e4dc' }, fr),
  elemental_vapor: (fr) => humanoide({ w: 26, h: 32, tipo: 'espectro', piel: '#eef2f6', ropa: '#dfe6ec', ojo: '#e8502a', arma: 'garras', cab: 6, aura: '#f8c050' }, fr),
  centinela_vapor: (fr) => humanoide({ w: 24, h: 34, tipo: 'armadura', piel: L, ropa: L, ojo: ETER, arma: 'fusil', armaCol: L2, chimenea: true, cab: 5 }, fr),
  ahogado_turbera: (fr) => humanoide({ w: 18, h: 28, tipo: 'liso', piel: '#7a6a52', ropa: '#4a3a2a', ojo: '#c8e0a0', arma: 'garras', cab: 4, carambanos: true }, fr),
  bruja_turbera: (fr) => humanoide({ w: 20, h: 30, tipo: 'tunica', piel: '#8a9a6a', ropa: '#3a3048', ojo: '#e8e040', melena: '#5a5a48', arma: 'baston', armaCol: '#4a3a2a', aura: '#9af07a', cab: 4 }, fr),
  musgoso: (fr) => humanoide({ w: 28, h: 30, tipo: 'musgo', piel: '#5a7a3a', ojo: '#e8e040', arma: 'garras', cab: 6, ancho: 1.35 }, fr),
  coloso_cieno: (fr) => humanoide({ w: 44, h: 52, tipo: 'musgo', piel: '#6a5a3a', ojo: '#d8f06a', arma: 'garras', cab: 8, ancho: 1.45, aura: '#7a9a5a' }, fr),
  hechicera_pantano: (fr) => humanoide({ w: 26, h: 40, tipo: 'tunica', piel: '#7a8a5a', ropa: '#2a3a28', ojo: '#7af0c8', melena: '#3a3a30', cuernos: '#5a4a3a', arma: 'baston', armaCol: '#5a4030', aura: '#7af0c8', cab: 5 }, fr),
  automata_soldado: (fr) => humanoide({ w: 18, h: 30, tipo: 'armadura', piel: L, ropa: '#8a6a3a', ojo: ETER, arma: 'lanza', armaCol: L2, chimenea: true, carambanos: true, cab: 4 }, fr),
  automata_fusilero: (fr) => humanoide({ w: 20, h: 30, tipo: 'armadura', piel: L, ropa: '#7a6a5a', ojo: ETER, arma: 'fusil', armaCol: L2, chimenea: true, cab: 4 }, fr),
  automata_minero: (fr) => humanoide({ w: 26, h: 30, tipo: 'armadura', piel: L, ropa: '#6a6a72', ojo: '#e8502a', arma: 'taladro', chimenea: true, cab: 5, ancho: 1.3 }, fr),
  automata_centinela: (fr) => humanoide({ w: 24, h: 40, tipo: 'armadura', piel: L, ropa: '#a8743e', ojo: ETER, arma: 'fusil', armaCol: L2, chimenea: true, carambanos: true, cab: 5 }, fr),
  automata_caballero: (fr) => humanoide({ w: 26, h: 36, tipo: 'armadura', piel: L, ropa: '#9aa0a8', ojo: ETER, arma: 'espada', armaCol: L2, cuernos: L2, chimenea: true, cab: 5, capa: '#8a2a2a' }, fr),
  coloso_engranajes: (fr) => humanoide({ w: 46, h: 56, tipo: 'armadura', piel: L, ropa: '#a8743e', ojo: ETER, arma: 'garras', cuernos: L2, chimenea: true, carambanos: true, cab: 8, ancho: 1.4, aura: '#bfe8ff' }, fr),
  archivista_antiguo: (fr) => humanoide({ w: 28, h: 42, tipo: 'tunica', piel: L, ropa: '#4a3a5a', ojo: '#9ae8ff', barba: L2, arma: 'baston', armaCol: L2, aura: '#9ae8ff', chimenea: true, cab: 5 }, fr),
  arana_hielo: (fr) => arana(26, 16, '#c8e0f4', '#5a8ab8', '#e83a5a', fr),
  arana_reina: (fr) => arana(40, 24, '#a8c8e8', '#2a4a7a', '#e83a5a', fr),
  automata_explorador: (fr) => arana(24, 15, L, L2, ETER, fr, true),
  fuego_fatuo_azul: (fr) => llama(12, 16, '#6ab8ff', '#e8f8ff', fr),
  fuego_turba: (fr) => llama(14, 18, '#e86a2a', '#ffe08a', fr),
  carambano_vivo: (fr) => llama(10, 20, '#a8dcff', '#e8f8ff', fr, true),
};
