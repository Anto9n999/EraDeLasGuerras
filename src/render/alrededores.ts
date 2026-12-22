// v0.99.383 — ALREDEDORES: el suelo que rodea a los edificios. Cada puerta tiene su caminito hasta la calle y cada casa, su patio
// (flores, leña, tendedero, banco… de adorno; el patio que da comida es juego/patios.ts). El reparto es una función pura; se pinta una sola vez, dentro de los trozos de calle.
export interface Rect { x: number; y: number; w: number; h: number }
export interface Obra { id: number; casa: boolean; r: Rect; puerta: Rect | null; /** centro de la puerta en la fachada, en píxeles (16 por casilla); si falta, la mitad */ eje?: number }
export const CLASES_PATIO = ['banco', 'flores', 'lena', 'tendedero', 'barriles', 'arbusto', 'macetas', 'seto', 'arbolillo', 'cajas', 'huerto', 'farol'] as const;
const DE_CASA = CLASES_PATIO.slice(0, 7), DE_CALLE: ClasePatio[] = ['arbolillo', 'seto', 'flores', 'arbolillo', 'banco', 'seto', 'arbusto'], DE_OBRA: ClasePatio[] = ['cajas', 'barriles', 'arbusto', 'seto', 'lena'];
export type ClasePatio = (typeof CLASES_PATIO)[number];
/** Una casilla: sendero (tramos rectos: ¿vertical?, y dónde cae su centro en píxeles, que puede ser el borde con la de al lado) o un rincón de patio */
export interface CasillaPatio { x: number; y: number; tramos?: [boolean, number][]; clase?: ClasePatio; s: number }
const LARGO = 5, ANCHO = 3;
const azar = (x: number, y: number, k: number) => { let h = Math.imul(x * 374761393 + y * 668265263 + k * 1274126177, 1103515245); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
const cl = (x: number, y: number) => y * 65536 + x;

/** Reparte senderos y patios. `calle` dice si hay calle; `libre`, si el suelo vale (nada construido, ni agua, ni árbol, ni escalón respecto a la casilla de al lado). */
export function repartir(obras: Obra[], calle: (x: number, y: number) => boolean, libre: (x: number, y: number, dx: number, dy: number) => boolean): CasillaPatio[] {
  const send = new Map<number, CasillaPatio>();
  for (const o of obras) {
    if (!o.puerta) continue;
    const p = o.puerta, dx = p.x >= o.r.x + o.r.w ? 1 : p.x + p.w <= o.r.x ? -1 : 0, dy = dx ? 0 : p.y >= o.r.y + o.r.h ? 1 : -1;
    const eje = (dx ? o.r.y : o.r.x) * 16 + (o.eje ?? (dx ? o.r.h : o.r.w) * 8), t = Math.floor(eje / 16), tr: [number, number][] = [];
    let x = dx ? (dx > 0 ? p.x : p.x + p.w - 1) : t, y = dx ? t : dy > 0 ? p.y : p.y + p.h - 1, ok = false;
    for (let n = 0; n <= LARGO; n++) { if (calle(x, y)) { ok = true; break; } if (!libre(x, y, dx, dy)) break; tr.push([x, y]); x += dx; y += dy; }
    if (!ok || !tr.length) continue;
    tr.unshift([tr[0][0] - dx, tr[0][1] - dy]); // empieza bajo la propia casa, que lo tapa: así no queda hueco delante de la puerta
    for (const [cx, cy] of tr) for (const q of [-1, 0, 1]) { // el ancho puede pisar la casilla de al lado
      const c = eje - (t + q) * 16; if (c <= -ANCHO || c >= 16 + ANCHO) continue;
      const X = dx ? cx : cx + q, Y = dx ? cy + q : cy, k = cl(X, Y); if (q && !libre(X, Y, 0, 0) && cx + cy !== tr[0][0] + tr[0][1]) continue;
      const v = send.get(k), T: [boolean, number] = [!dx, c]; if (!v) send.set(k, { x: X, y: Y, tramos: [T], s: azar(X, Y, 1) }); else if (!v.tramos!.some((u) => u[0] === T[0] && u[1] === c)) v.tramos!.push(T);
    }
  }
  const out = new Map(send);
  const cerca = (x: number, y: number) => calle(x + 1, y) || calle(x - 1, y) || calle(x, y + 1) || calle(x, y - 1);
  for (const o of obras) for (let y = o.r.y - 3; y <= o.r.y + o.r.h + 2; y++) for (let x = o.r.x - 3; x <= o.r.x + o.r.w + 2; x++) { // farolas, árboles y setos a la orilla de las calles
    const k = cl(x, y); if (out.has(k) || calle(x, y) || !cerca(x, y)) continue; const q = azar(x, y, 7), luz = (((x + y) % 7) + 7) % 7 === 0; if ((!luz && q % 100 >= 34) || !libre(x, y, 0, 0)) continue;
    out.set(k, { x, y, clase: luz ? 'farol' : DE_CALLE[(q >>> 8) % DE_CALLE.length], s: q }); }
  for (const o of obras) {
    const r = o.r;
    for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) {
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) continue;
      const k = cl(x, y); if (out.has(k) || calle(x, y)) continue;
      const q = azar(x, y, 2); if (q % 100 >= (o.casa ? 52 : 26) || !libre(x, y, 0, 0)) continue; // no todo lleno: que respire
      out.set(k, { x, y, clase: o.casa ? (q % 100 < 6 ? 'huerto' : DE_CASA[azar(x, y, 3 + (o.id % 5)) % DE_CASA.length]) : DE_OBRA[azar(x, y, 4) % DE_OBRA.length], s: q });
    }
  }
  return [...out.values()];
}

type G = CanvasRenderingContext2D;
/** Pinta una casilla (16×16) en su sitio. */
export function pintarPatio(g: G, c: CasillaPatio, ox: number, oy: number, piedra: boolean, nieve: boolean, soloSuelo = false) {
  const R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(ox + x, oy + y, w, h); }, s = c.s;
  if (c.tramos) {
    const [a, b, l] = piedra ? ['#a89e8e', '#857b6a', '#bdb3a2'] : ['#a9834f', '#866439', '#bd9762'];
    const S = (col: string, x0: number, y0: number, w: number, h: number) => { const x = Math.max(0, x0), y = Math.max(0, y0), X = Math.min(16, x0 + w), Y = Math.min(16, y0 + h); if (X > x && Y > y) R(col, x, y, X - x, Y - y); };
    for (const [v, e] of c.tramos) for (let i = 0; i < 16; i += 4) { // losas de lado a lado, con su junta y su brillo
      const q = ((i * 7 + (v ? c.y : c.x) * 5) >> 2) & 1;
      if (v) { S(b, e - ANCHO, i, 6, 4); S(q ? a : l, e - ANCHO, i, 6, 3); S(a, e - ANCHO + (q ? 0 : 3), i, 3, 3); }
      else { S(b, i, e - ANCHO, 4, 6); S(q ? a : l, i, e - ANCHO, 3, 6); S(a, i, e - ANCHO + (q ? 0 : 3), 3, 3); }
    }
    return;
  }
  if (soloSuelo || (nieve && c.clase === 'flores')) return; // soloSuelo: en la vista 3D los rincones son modelos
  const FL = ['#e85a7a', '#f2c230', '#ffffff', '#9a6ad8', '#ff9a3c'], V = nieve ? '#dfe8ee' : '#4f8a3a', VO = nieve ? '#b4c4d0' : '#37682a', VL = nieve ? '#ffffff' : '#74ae4c', som = 'rgba(20,24,16,0.22)';
  switch (c.clase) {
    case 'banco': R(som, 2, 13, 13, 1); R('#2a1c14', 2, 5, 12, 8); R('#a86a3a', 3, 6, 10, 2); R('#c0844a', 3, 9, 10, 2); if (nieve) R('#ffffff', 2, 5, 12, 1); break;
    case 'flores': for (let i = 0; i < 6; i++) { const x = 2 + ((s >> i) * 5 + i * 5) % 11, y = 3 + ((s >> (i + 3)) * 3 + i * 4) % 10; R(VO, x, y + 1, 1, 2); R(nieve ? '#ffffff' : FL[(s + i) % 5], x, y, 2, 1); if (!nieve) R(FL[(s + i) % 5], x, y - 1, 1, 1); } break;
    case 'lena': R(som, 2, 12, 13, 2); R('#2a1c14', 2, 5, 12, 8); for (let y = 6; y < 12; y += 3) for (let x = 3; x < 13; x += 3) { R('#8a5a30', x, y, 2, 2); R('#d8a868', x, y, 1, 1); } if (nieve) R('#ffffff', 2, 4, 12, 2); break;
    case 'tendedero': R(som, 1, 13, 14, 1); R('#5a3a1e', 1, 3, 1, 11); R('#5a3a1e', 14, 3, 1, 11); R('#e8e0d0', 2, 4, 12, 1); R('#f4eee0', 3, 5, 3, 5); R(FL[s % 5], 7, 5, 3, 4); R('#6a9ac8', 11, 5, 2, 5); break;
    case 'barriles': R(som, 3, 13, 11, 1); for (const [x, y] of [[3, 5], [8, 7]]) { R('#2a1c14', x, y, 6, 7); R('#96602e', x + 1, y + 1, 4, 5); R('#c0874a', x + 1, y + 1, 1, 5); R('#6a6a72', x, y + 2, 6, 1); R('#6a6a72', x, y + 5, 6, 1); if (nieve) R('#ffffff', x, y, 6, 1); } break;
    case 'seto': case 'arbolillo': case 'arbusto': R(som, 3, 12, 11, 2); R(VO, 3, 6, 10, 7); R(V, 4, 5, 8, 6); R(VL, 5, 5, 4, 2); if (!nieve) { R('#d8432e', 6, 8, 1, 1); R('#d8432e', 9, 7, 1, 1); R('#d8432e', 8, 10, 1, 1); } break;
    case 'macetas': for (let i = 0; i < 3; i++) { const x = 2 + i * 5; R('#8a3f22', x, 9, 4, 4); R('#c0643a', x, 9, 4, 1); R(V, x, 6, 4, 3); if (!nieve) R(FL[(s + i) % 5], x + 1, 6, 2, 1); } break;
    default: break;
  }
}
