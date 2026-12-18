// v0.99.224 — ICONOS DE HABILIDAD del HUD del Rey (estilo Diablo): 24×24 con contorno, luces y sombras, más detalle
// que los iconos de la interfaz (12×12). Y el RATÓN dibujado para las acciones que van con clic.
type R = (x: number, y: number, w: number, h: number, c: string) => void;
const K = '#1a100a';
function lienzo(w: number, h: number, dib: (r: R, p: (x: number, y: number, c: string) => void, lin: (x0: number, y0: number, x1: number, y1: number, c: string, g?: number) => void) => void, contorno = true): string {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  const r: R = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
  const p = (x: number, y: number, col: string) => r(x, y, 1, 1, col);
  const lin = (x0: number, y0: number, x1: number, y1: number, col: string, gr = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) r(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), gr, gr, col); };
  dib(r, p, lin);
  if (contorno) { // contorno oscuro de 1 px
    const im = g.getImageData(0, 0, w, h), d = im.data, a = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120, m: number[] = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) m.push(x, y);
    g.fillStyle = K; for (let i = 0; i < m.length; i += 2) g.fillRect(m[i], m[i + 1], 1, 1);
  }
  return c.toDataURL();
}
const DIB: Record<string, () => string> = {
  // dos espadas cruzadas con guardas de latón y destello
  atacar: () => lienzo(24, 24, (r, p, lin) => {
    for (const [x0, y0, x1, y1] of [[3, 3, 17, 17], [20, 3, 6, 17]] as const) { lin(x0, y0, x1, y1, '#c8ccd8', 2); lin(x0, y0, x1 - 2 * Math.sign(x1 - x0), y1 - 2, '#f4f6ff', 1); }
    r(13, 15, 6, 2, '#c8901e'); r(13, 15, 6, 1, '#f0cf7a'); r(5, 15, 6, 2, '#c8901e'); r(5, 15, 6, 1, '#f0cf7a');
    lin(18, 18, 21, 21, '#7a4a22', 2); lin(5, 18, 2, 21, '#7a4a22', 2); r(21, 21, 2, 2, '#f0cf7a'); r(1, 21, 2, 2, '#f0cf7a');
    p(11, 2, '#ffffff'); p(12, 1, '#ffffffaa'); p(10, 1, '#ffffffaa');
  }),
  // bota alada con estela: esquivar
  esquiva: () => lienzo(24, 24, (r, p, lin) => {
    lin(1, 8, 7, 8, '#a8c8e8'); lin(0, 12, 6, 12, '#a8c8e8'); lin(2, 16, 7, 16, '#a8c8e8');
    r(10, 4, 7, 11, '#8a5a2a'); r(10, 4, 7, 2, '#b07c48'); r(16, 5, 1, 10, '#5a3a1a'); r(9, 14, 13, 4, '#8a5a2a'); r(9, 14, 13, 1, '#b07c48'); r(9, 18, 14, 2, '#3a2414'); r(19, 15, 3, 2, '#b07c48');
    r(10, 9, 7, 1, '#c8901e'); r(10, 11, 7, 1, '#c8901e');
    // ala
    r(14, 1, 3, 2, '#ffffff'); r(17, 0, 4, 2, '#ffffff'); r(19, 2, 4, 2, '#e8f0ff'); r(17, 4, 5, 2, '#c8d8f0'); r(17, 6, 3, 1, '#a8c0e0'); p(16, 3, '#e8f0ff');
  }),
  // escudo de cometa con umbo y chispa: bloquear
  guardia: () => lienzo(24, 24, (r, p) => {
    for (let y = 2; y < 22; y++) { const w = y < 13 ? 16 : Math.max(2, 16 - (y - 13) * 2); r(12 - w / 2, y, w, 1, y < 4 ? '#e8c870' : '#b8322e'); r(12 - w / 2, y, 1, 1, '#e8c870'); r(12 + w / 2 - 1, y, 1, 1, '#8a6a30'); }
    r(11, 3, 2, 17, '#e8c870'); r(5, 9, 14, 2, '#e8c870'); r(10, 8, 4, 4, '#c8ccd8'); r(10, 8, 2, 2, '#ffffff');
    p(20, 2, '#ffffff'); p(21, 1, '#fff4a0'); p(19, 1, '#fff4a0'); p(21, 3, '#fff4a0'); p(22, 2, '#fff4a0');
  }),
  // estandarte de guerra con asta de latón y cuerno: órdenes
  ordenes: () => lienzo(24, 24, (r, p) => {
    r(4, 1, 2, 22, '#8a5a2a'); r(4, 1, 1, 22, '#b07c48'); r(3, 0, 4, 2, '#f0cf7a');
    r(6, 2, 14, 10, '#b8322e'); r(6, 2, 14, 2, '#d85a4a'); r(18, 12, 2, 2, '#b8322e'); r(14, 12, 2, 3, '#b8322e'); r(10, 12, 2, 2, '#b8322e'); r(6, 11, 14, 1, '#7a1a14');
    r(10, 5, 6, 4, '#f0cf7a'); r(11, 4, 1, 1, '#f0cf7a'); r(14, 4, 1, 1, '#f0cf7a'); r(12, 3, 2, 2, '#f0cf7a'); // corona
    r(9, 17, 9, 3, '#e8dcc0'); r(9, 17, 9, 1, '#fffaf0'); r(16, 15, 4, 3, '#e8dcc0'); r(19, 14, 2, 2, '#c8901e'); r(8, 18, 2, 1, '#c8901e'); // cuerno
    p(21, 13, '#fff4a0'); p(22, 12, '#fff4a0'); p(22, 15, '#fff4a0');
  }),
  // coraza con hombreras y cinturón: equipo
  equipo: () => lienzo(24, 24, (r, p) => {
    r(2, 4, 6, 5, '#8a96a8'); r(16, 4, 6, 5, '#8a96a8'); r(2, 4, 6, 1, '#d0d8e4'); r(16, 4, 6, 1, '#d0d8e4');
    r(6, 3, 12, 17, '#8a96a8'); r(7, 3, 10, 2, '#d0d8e4'); r(9, 2, 6, 2, '#5a6270'); r(11, 6, 2, 10, '#d0d8e4'); r(7, 6, 3, 8, '#a8b4c4'); r(17, 5, 1, 15, '#5a6270');
    r(6, 14, 12, 2, '#7a4a22'); r(11, 14, 2, 2, '#f0cf7a'); r(7, 16, 10, 4, '#6a7280'); r(7, 19, 10, 1, '#3a4250');
    p(8, 8, '#ffffff'); p(15, 10, '#c8901e'); p(9, 10, '#c8901e');
  }),
  // redomas por defecto
  cura: () => lienzo(24, 24, (r, p) => { r(10, 1, 4, 3, '#8a5a2a'); r(9, 4, 6, 3, '#c8e0f0'); r(5, 7, 14, 15, '#c8e0f0'); r(6, 11, 12, 10, '#c8221c'); r(6, 11, 12, 2, '#ff6a5a'); r(9, 13, 2, 1, '#ff9a8a'); r(7, 8, 2, 4, '#ffffff'); r(10, 14, 4, 4, '#ff9a8a'); r(9, 15, 6, 2, '#ff9a8a'); }),
  vigor: () => lienzo(24, 24, (r, p, lin) => { r(10, 1, 4, 3, '#8a5a2a'); r(9, 4, 6, 3, '#c8e0f0'); r(5, 7, 14, 15, '#c8e0f0'); r(6, 11, 12, 10, '#d8a010'); r(6, 11, 12, 2, '#fff4a0'); r(7, 8, 2, 4, '#ffffff'); lin(13, 12, 10, 16, '#fffaf0'); lin(10, 16, 14, 16, '#fffaf0'); lin(14, 16, 11, 20, '#fffaf0'); }),
};
const cache = new Map<string, string>();
/** dataURL del icono de habilidad (24×24). */
export function iconoHab(id: string): string { let u = cache.get(id); if (!u && DIB[id]) { u = DIB[id](); cache.set(id, u); } return u ?? ''; }
/** Ratón pixel (9×13) con el botón izquierdo o derecho encendido. */
export function iconoRaton(boton: 'izq' | 'der'): string {
  const k = `raton_${boton}`; let u = cache.get(k);
  if (!u) {
    u = lienzo(9, 13, (r) => {
      r(1, 1, 7, 11, '#e8dcc0'); r(1, 1, 7, 1, '#fffaf0'); r(7, 2, 1, 10, '#a89878'); r(1, 11, 7, 1, '#a89878');
      r(boton === 'izq' ? 1 : 5, 1, 3, 5, '#e8402a'); r(boton === 'izq' ? 1 : 5, 1, 3, 1, '#ff8a6a'); r(4, 1, 1, 5, '#6a5a40'); r(1, 6, 7, 1, '#6a5a40');
    });
    cache.set(k, u);
  }
  return u;
}
