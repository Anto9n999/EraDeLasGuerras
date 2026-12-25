// v0.99.202: iconos de pixel art para la interfaz (barra de mando, menús). El usuario no quiere emoticonos:
// cada icono es un mapa de 12×12 caracteres; cada letra es un color de la paleta y el punto, transparente.
import { urlSigno } from './objetos/signos';
const PALETA: Record<string, string> = {
  k: '#2a1a0c', o: '#2a1a0c', W: '#fbf6e8', M: '#c0642e', m: '#e89a5a', D: '#8a3e1a', y: '#c8901e', Y: '#f0cf7a', b: '#3f6ea8', B: '#86b4dc', g: '#4f8a3a', G: '#8cc06a',
  w: '#f3e7c8', r: '#a8402a', R: '#d4664a', s: '#6e6e78', S: '#c8c8d0', n: '#7a5230', N: '#b07c48', p: '#8a4aa0', P: '#c8a0ff', c: '#d8283a',
};
export const MAPAS: Record<string, string[]> = {
  e_quemadura: ['.....k......', '....kYk.....', '...kYmk..k..', '...kmmk.kYk.', '..kmmYmkkmk.', '..kmYYmmmmk.', '.kMmYYYmmMk.', '.kMmYWYYmMk.', '.kMmYWWYmMk.', '.kDMmYYmMDk.', '..kDMMMMDk..', '...kkkkkk...'],
  e_veneno: ['.....kk.....', '....kGGk....', '....kGGk....', '...kGGGGk...', '..kGGWGGgk..', '..kGWGGGgk..', '.kGGGGGGggk.', '.kGGGGGgggk.', '.kgGGGggggk.', '..kggggggk..', '...kkkkkk...', '............'],
  e_sangrado: ['.....k......', '....kck.....', '....kck.....', '...kcRck....', '...kcRck..k.', '..kcRRcck.kc', '..kcRWcck..k', '..kccRcck...', '...kcccck...', '....kkkk....', '.k........k.', 'kck......kck'],
  e_congelar: ['.....kk.....', '..k..BB..k..', '.kBk.BB.kBk.', '..kBkBBkBk..', '...kBWWBk...', 'kBBBWWWWBBBk', 'kBBBWWWWBBBk', '...kBWWBk...', '..kBkBBkBk..', '.kBk.BB.kBk.', '..k..BB..k..', '.....kk.....'],
  e_aturdir: ['..k.....k...', '.kYk...kYk..', 'kYYYk.kYYYk.', '.kYk...kYk..', '..k.kk..k...', '...kSSk.....', '..kSSSSk....', '..kSkkSk....', '..kSSSSk....', '...kSSk..k..', '....kk..kYk.', '.........k..'],
  e_rayo: ['......kkk...', '.....kPPk...', '....kPPk....', '...kPPk.....', '..kPPPkkk...', '.kPWPPPPk...', '.kkkkPPk....', '....kPPk....', '...kPPk.....', '...kPk......', '..kPk.......', '..kk........'],
  antidoto: ['....kkkk....', '....kNNk....', '....kwwk....', '...kkwwkk...', '..kwwwwwwk..', '.kwGGGGGGwk.', '.kGGWGGGGGk.', '.kGGkkkGGgk.', '.kGGGkGGggk.', '.kgGGkGgggk.', '..kggggggk..', '...kkkkkk...'],
  cura: ['....kkkk....', '....kNNk....', '....kwwk....', '...kkwwkk...', '..kwwwwwwk..', '.kwRRRRRRwk.', '.kRRRRRRRRk.', '.kRRWRRRRrk.', '.kRRRRRRrrk.', '.krRRRRrrrk.', '..krrrrrrk..', '...kkkkkk...'],
  vigor: ['....kkkk....', '....kNNk....', '....kwwk....', '...kkwwkk...', '..kwwwwwwk..', '.kwYYkYYYwk.', '.kYYkkYYYYk.', '.kYkkkkkYYk.', '.kYYYkkYYyk.', '.kyYYkYYyyk.', '..kyyyyyyk..', '...kkkkkk...'],
  mundo: ['....kkkk....', '..kkbbggkk..', '.kbbbggggbk.', '.kbggggbbbk.', 'kbbggggbbbbk', 'kbbbgggbbbbk', 'kbbbbggggbbk', 'kbbbbbgggbbk', '.kbbbbbggbk.', '.kbbbbbbbbk.', '..kkbbbbkk..', '....kkkk....'],
  engranaje: ['.....kk.....', '..kk.kk.kk..', '..kSkSSkSk..', '...kSSSSk...', '.kkSSkkSSkk.', 'kkSSk..kSSkk', 'kkSSk..kSSkk', '.kkSSkkSSkk.', '...kSSSSk...', '..kSkSSkSk..', '..kk.kk.kk..', '.....kk.....'],
  libro: ['............', '.kkkk..kkkk.', 'kwwwwkkwwwwk', 'kwkkwkkwkkwk', 'kwwwwkkwwwwk', 'kwkkwkkwkkwk', 'kwwwwkkwwwwk', 'kwkkwkkwkkwk', 'kwwwwkkwwwwk', 'knnnnkknnnnk', '.kkkkkkkkkk.', '............'],
  anillo: ['....kBBk....', '...kBwwBk...', '....kBBk....', '...kkkkkk...', '..kyykkyyk..', '.kyk....kyk.', '.kY......yk.', '.kY......yk.', '.kyk....kyk.', '..kyykkyyk..', '...kkkkkk...', '............'],
  tridente: ['.k...kk...k.', '.y...yy...y.', '.y...yy...y.', '.yk..yy..ky.', '.yyyyyyyyyy.', '..kyyYYyyk..', '....kyyk....', '.....yy.....', '.....yy.....', '.....yy.....', '.....yy.....', '.....kk.....'],
  linaje: ['....kkkk....', '....kYYk....', '....kkkk....', '.....kk.....', '..kkkkkkkk..', '..k......k..', '.kkkk..kkkk.', '.kGGk..kRRk.', '.kkkk..kkkk.', '..k......k..', '.kkk....kkk.', '.kBk....kBk.'],
  trono: ['...kkkkkk...', '...kRyyRk...', '...krrrrk...', '...krRrrk...', '...krrrrk...', '.kkkrrrrkkk.', '.kYYYYYYYYk.', '.kyyyyyyyyk.', '.kkkkkkkkkk.', '.kn......nk.', '.kn......nk.', '.kk......kk.'],
  pantalla: ['kkkk....kkkk', 'kSSk....kSSk', 'kSk......kSk', 'kk........kk', '............', '............', '............', '............', 'kk........kk', 'kSk......kSk', 'kSSk....kSSk', 'kkkk....kkkk'],
  mapa: ['............', 'kkkkkkkkkkkk', 'kwwGGwwbbwwk', 'kwGGGwbbbwwk', 'kwGGwwwbwwrk', 'kwwwwNNwwwwk', 'kwbbwNNNwGwk', 'kwbbbwNwGGwk', 'kwwbwwwwGGwk', 'kkkkkkkkkkkk', '............', '............'],
  ayuda: ['...kkkkkk...', '..kYYYYYYk..', '.kYYkkkkYYk.', '.kYkYYYYkYk.', '.kYYYYYkYYk.', '.kYYYYkYYYk.', '.kYYYkYYYYk.', '.kYYYYYYYYk.', '.kYYYkYYYYk.', '..kYYYYYYk..', '...kkkkkk...', '............'],
  lista: ['..kkkkkkkk..', '..kwwwwwwk..', '..kwkkkkwk..', '..kwwwwwwk..', '..kwkkkwwk..', '..kwwwwwwk..', '..kwkkkkwk..', '..kwwwwwwk..', '..kwkkwwwk..', '..kwwwwwwk..', '..kkkkkkkk..', '............'],
  reloj: ['...kkkkkk...', '..kwwwwwwk..', '.kwwwkwwwwk.', '.kwwwkwwwwk.', '.kwwwkwwwwk.', '.kwwwkkkwwk.', '.kwwwwwwwwk.', '.kwwwwwwwwk.', '..kwwwwwwk..', '...kkkkkk...', '............', '............'],
  martillo: ['............', '.kkkkkk.....', '.kSSSSSk....', '.kSSSSSk....', '.kkkkkkk....', '....kNk.....', '....kNk.....', '....kNk.....', '....kNk.....', '....kNk.....', '....kNk.....', '....kkk.....'],
  pico: ['............', '..kkkkkkk...', '.kSSSSSSSk..', 'kSk..kNk.kSk', 'kk...kNk..kk', '.....kNk....', '.....kNk....', '.....kNk....', '.....kNk....', '.....kNk....', '.....kkk....', '............'],
  muro: ['k.k.k.k.k.k.', 'kkkkkkkkkkkk', 'kSSkSSSkSSSk', 'kkkkkkkkkkkk', 'kSSSkSSSkSSk', 'kkkkkkkkkkkk', 'kSSkSSSkSSSk', 'kkkkkkkkkkkk', 'kSSSkSSSkSSk', 'kkkkkkkkkkkk', '............', '............'],
  rampa: ['............', '..........kk', '........kkGk', '......kkGGGk', '....kkGGNNNk', '..kkGGNNNNNk', 'kkGGNNNNNNNk', 'kNNNNNNNNNNk', 'kkkkkkkkkkkk', '............', '............', '............'],
  camino: ['....kNNk....', '....kNNk....', '...kNNNNk...', '...kNNNNk...', '..kNNNNNNk..', '..kNNYNNNk..', '.kNNNNNNNNk.', '.kNNNNYNNNk.', 'kNNNNNNNNNNk', 'kNNNNNNNNNNk', 'kNNNNNYNNNNk', 'kNNNNNNNNNNk'],
  candado: ['............', '....kkkk....', '...kSkkSk...', '...kk..kk...', '...kk..kk...', '..kkkkkkkk..', '..kyYYYYyk..', '..kyyykyyk..', '..kyyykyyk..', '..kyyyyyyk..', '..kkkkkkkk..', '............'],
  espadas: ['k.........k.', 'kSk.....kSk.', '.kSk...kSk..', '..kSk.kSk...', '...kSkSk....', '....kSk.....', '...kSkSk....', '..kSk.kSk...', '.kNk...kNk..', 'kyk.....kyk.', 'kNk.....kNk.', '.k.......k..'],
  engranajes: ['..........k.k...', '....k.k..kSkSk..', '...kSkSk.kSSSk..', '..kkSSSkkkSkSkk.', '..kSSkSSk.kSk...', '...kSSSk...k....', '..kSkSkSk.......', '...k.k.k.yk.yk..', '.........kyykyk.', '.......kyyyyyyk.', '......kyyykkyyyk', '.......kyyk.kyyk', '......kyyyk.kyyk', '.......kyyykyyk.', '........kykkyk..', '.........k..k...'],
  hoja: ['................', '..........ooo...', '........ooGGGo..', '......ooGGgGGo..', '.....oGGGgGGGo..', '....oGGGgGGGGo..', '...oGGGgGGGGo...', '...oGGgGGGGGo...', '..oGGgGGGGGo....', '..oGgGGGGoo.....', '..ogGGGoo.......', '.onoooo.........', '.on.............', 'on..............', 'o...............', '................'],
  frasco: ['......oooo......', '......onno......', '......oooo......', '.......oWo......', '.......oWo......', '......oWWWo.....', '.....oWWWWWo....', '....oWWWWWWWo...', '...oWRRRRRRRWo..', '...oRrRRRRRRRo..', '...oRRRRRrRRRo..', '...oRRRRRRRRRo..', '...oRRRrRRRRRo..', '....oRRRRRRRo...', '.....ooooooo....', '................'],
  plato: ['................', '................', '.....oooooo.....', '....oMMMMmMo....', '...oMMmMMMMMo...', '...oMMMMMMMDo...', '....oDDDDDDo....', '.oooooooooooooo.', 'oWWWWWWWWWWWWWWo', 'oSWWWWWWWWWWWWSo', '.oSSWWWWWWWWSSo.', '..ooSSSSSSSSoo..', '....oooooooo....', '................', '................', '................'],
  pergamino: ['................', '.oooooooooooo...', 'oNWWWWWWWWWWNo..', 'oNoWWWWWWWWWNo..', '.oWWkkkkkkWWo...', '.oWWWWWWWWWWo...', '.oWWkkkkkWWWo...', '.oWWWWWWWWWWo...', '.oWWkkkkkkkWo...', '.oWWWWWWWWWWo...', '.oWWkkkWWWWWo...', '.oWWWWWWWWWWo...', 'oNWWWWWWWWWWNo..', 'oNoooooooooNo...', '.oooooooooooo...', '................'],
  // v0.99.213: barra de acciones del Rey
  esquiva: ['......kk....', '.....kmmk...', '.....kmmk...', 'ss...kkk....', '....kRRRk...', 'sss.kRRRRkk.', '....kRRk....', 'ss..kRRk....', '...kDDkDk...', '..kDk..kDk..', '.kDk....kDk.', '.kk......kk.'],
  mochila: ['....kkkk....', '...kN..Nk...', '..kkkkkkkk..', '.kNNNNNNNNk.', '.kNMMMMMMNk.', '.kNMkyykMNk.', '.kNMMMMMMNk.', '.kNNNNNNNNk.', '.kNMMMMMMNk.', '.kNNNNNNNNk.', '..kkkkkkkk..', '............'],
  // v0.99.213: rueda de órdenes
  bandera: ['..k.........', '..kkkkkkk...', '..kRRRRRRk..', '..kRrrrrRRk.', '..kRRRRRRk..', '..kkkkkkk...', '..k.........', '..k.........', '..k.........', '..k.........', '.kkk........', 'kkkkk.......'],
  cuerno: ['............', '..........kk', '........kkYk', '......kkYYYk', '....kkYYYYk.', '..kkYYYYYk..', '.kYYYYyYk...', 'kYYyyyYk....', 'kYYyyYk.....', '.kkYYk......', '...kk.......', '............'],
  flecha: ['.....kk.....', '....kGGk....', '...kGGGGk...', '..kGGGGGGk..', '.kkkkGGkkkk.', '....kGGk....', '....kGGk....', '....kGGk....', '....kkkk....', '...k....k...', '..k..kk..k..', '...kkkkkk...'],
  escudo: ['.kkkkkkkkkk.', '.kSSSSSSSSk.', '.kSWWWWWWSk.', '.kSWRRRRWSk.', '.kSWRRRRWSk.', '.kSWWRRWWSk.', '.kSSWRRWSSk.', '..kSSWWSSk..', '..kkSSSSkk..', '...kkSSkk...', '....kkkk....', '............'],
  monedas: ['............', '....kkkk....', '...kyYYyk...', '...kYyyYk...', '...kkkkkk...', '.kkkkkkkkkk.', 'kyYYykkyYYyk', 'kYyyYkkYyyYk', 'kkkkkkkkkkkk', 'kYyyYkkYyyYk', '.kkkk..kkkk.', '............'],
  aldea: ['............', '...kk...kk..', '..krrk.krrk.', '.krrrrkrrrrk', 'kkkkkkkkkkkk', '.kwwk..kwwk.', '.kwnk..knwk.', '.kwnkkkknwk.', '.kkkkkkkkkk.', '............', '............', '............'],
};
const cache = new Map<string, string>();
/** dataURL del icono (cada píxel del mapa a 2×2: 12×12 → 24×24, 16×16 → 32×32). */
export function iconoUI(n: keyof typeof MAPAS | string): string {
  const hit = cache.get(n); if (hit) return hit;
  const signo = typeof document === 'undefined' ? null : urlSigno(n); if (signo) return signo; // los finos mandan
  const m = MAPAS[n]; if (!m || typeof document === 'undefined') return '';
  const c = document.createElement('canvas'); c.width = m[0].length * 2; c.height = m.length * 2;
  const g = c.getContext('2d'); if (!g) return '';
  m.forEach((fila, y) => [...fila].forEach((ch, x) => { const col = PALETA[ch]; if (col) { g.fillStyle = col; g.fillRect(x * 2, y * 2, 2, 2); } }));
  const url = c.toDataURL(); cache.set(n, url); return url;
}

// ---------- v0.99.206: iconos de calidad hechos con geometría (pixel a pixel, con sombreado y contorno) ----------
type Celda = string | null;
function pintar(grid: Celda[][], escala: number): string {
  const h = grid.length, w = grid[0].length;
  const c = document.createElement('canvas'); c.width = w * escala; c.height = h * escala;
  const g = c.getContext('2d'); if (!g) return '';
  // contorno: celda vacía con vecina llena → tinta oscura
  const out = grid.map((f, y) => f.map((v, x) => v ?? ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => grid[y + dy]?.[x + dx]) ? '#2a1a0c' : null)));
  out.forEach((f, y) => f.forEach((v, x) => { if (v) { g.fillStyle = v; g.fillRect(x * escala, y * escala, escala, escala); } }));
  return c.toDataURL();
}
const vacia = (n: number): Celda[][] => Array.from({ length: n }, () => Array<Celda>(n).fill(null));
/** Varios engranajes (botón de Ajustes). 22×22 a 2×. */
export function iconoEngranajes(): string {
  const k = 'engranajes2'; const hit = cache.get(k); if (hit) return hit; if (typeof document === 'undefined') return '';
  const N = 24, grid = vacia(N);
  const ruedas = [
    { cx: 17, cy: 7.2, ro: 5.8, ri: 3.6, h: 1.4, n: 6, rot: 0.26, luz: '#f8e09a', med: '#dcaa3e', osc: '#946418' },
    { cx: 10, cy: 14.4, ro: 8.6, ri: 5.8, h: 2.2, n: 8, rot: 0.2, luz: '#f2f4f8', med: '#b8bec9', osc: '#666e7e' },
  ];
  for (const r of ruedas) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x + 0.5 - r.cx, dy = y + 0.5 - r.cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const dentro = d < r.ri || (d < r.ro && Math.cos(r.n * (a + r.rot)) > 0.1);
    if (!dentro) continue;
    if (d < r.h) { grid[y][x] = null; continue; }
    const l = (-dx - dy) / (d || 1);
    grid[y][x] = d < r.h + 1.1 ? r.osc : l > 0.3 ? r.luz : l < -0.4 ? r.osc : r.med;
  }
  const u = pintar(grid, 2); cache.set(k, u); return u;
}
/** Medalla de latón con «?» (botón de Ayuda). 22×22 a 2×. */
export function iconoAyuda(): string {
  const k = 'ayuda2'; const hit = cache.get(k); if (hit) return hit; if (typeof document === 'undefined') return '';
  const N = 22, grid = vacia(N), c = 10.5;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x + 0.5 - c - 0.5, dy = y + 0.5 - c - 0.5, d = Math.hypot(dx, dy);
    if (d > 9.6) continue;
    const l = (-dx - dy) / (d || 1);
    grid[y][x] = d > 8.4 ? (l > 0 ? '#f6dc8a' : '#9a6a1c') : d > 7.6 ? '#b8862a' : l > 0.5 && d > 4 ? '#f8e6a8' : '#e2b84e';
  }
  const Q = ['.kkkkk.', 'kk...kk', 'kk...kk', '.....kk', '....kk.', '...kk..', '...kk..', '.......', '...kk..', '...kk..'];
  Q.forEach((f, y) => [...f].forEach((ch, x) => { if (ch === 'k') grid[6 + y][8 + x] = '#4a2a0c'; }));
  const u = pintar(grid, 2); cache.set(k, u); return u;
}

/** v0.99.208: cabeza de saurio con los colores de su clan (recuadro de la horda). 16×16 a 2×. */
export function iconoClan(color: string, adorno: string): string {
  const k = 'clan:' + color + adorno; const hit = cache.get(k); if (hit) return hit; if (typeof document === 'undefined') return '';
  const m = ['................', '................', '....oooooo......', '...oCCCCCCoo....', '..oCCAoCCCCCo...', '..oCCooCCCCCCo..', '.oCCCCCCCCCCCCo.', '.oCCCCCCCCWoWoWo', '.oCCCCCCooooooo.', '.oCCCCCCoWoWoWo.', '..oCCCCCCooooo..', '..oCCCCCCo......', '...oCCCCo.......', '...oAAAAo.......', '....oooo........', '................'];
  const pal: Record<string, string> = { o: '#2a1a0c', C: color, A: adorno, W: '#fbf6e8' };
  const c = document.createElement('canvas'); c.width = 32; c.height = 32; const g = c.getContext('2d'); if (!g) return '';
  m.forEach((f, y) => [...f].forEach((ch, x) => { const col = pal[ch]; if (col) { g.fillStyle = col; g.fillRect(x * 2, y * 2, 2, 2); } }));
  const u = c.toDataURL(); cache.set(k, u); return u;
}
