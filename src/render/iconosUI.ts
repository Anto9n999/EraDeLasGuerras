// v0.99.202: iconos de pixel art para la interfaz (barra de mando, menús). El usuario no quiere emoticonos:
// cada icono es un mapa de 12×12 caracteres; cada letra es un color de la paleta y el punto, transparente.
const PALETA: Record<string, string> = {
  k: '#2a1a0c', y: '#c8901e', Y: '#f0cf7a', b: '#3f6ea8', B: '#86b4dc', g: '#4f8a3a', G: '#8cc06a',
  w: '#f3e7c8', r: '#a8402a', R: '#d4664a', s: '#6e6e78', S: '#c8c8d0', n: '#7a5230', N: '#b07c48', p: '#8a4aa0',
};
export const MAPAS: Record<string, string[]> = {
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
  aldea: ['............', '...kk...kk..', '..krrk.krrk.', '.krrrrkrrrrk', 'kkkkkkkkkkkk', '.kwwk..kwwk.', '.kwnk..knwk.', '.kwnkkkknwk.', '.kkkkkkkkkk.', '............', '............', '............'],
};
const cache = new Map<string, string>();
/** dataURL del icono (cada píxel del mapa a 2×2: 12×12 → 24×24, 16×16 → 32×32). */
export function iconoUI(n: keyof typeof MAPAS | string): string {
  const hit = cache.get(n); if (hit) return hit;
  const m = MAPAS[n]; if (!m || typeof document === 'undefined') return '';
  const c = document.createElement('canvas'); c.width = m[0].length * 2; c.height = m.length * 2;
  const g = c.getContext('2d'); if (!g) return '';
  m.forEach((fila, y) => [...fila].forEach((ch, x) => { const col = PALETA[ch]; if (col) { g.fillStyle = col; g.fillRect(x * 2, y * 2, 2, 2); } }));
  const url = c.toDataURL(); cache.set(n, url); return url;
}
