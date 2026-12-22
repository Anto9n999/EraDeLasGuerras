// CASTILLO MODULAR en 3D: qué trozo va en cada casilla según lo que tenga alrededor (paredes solo donde da al aire, tejado que se une al del
// vecino, almenas en los bordes). Los trozos son modelos `k_*` de alcazar.ts.
export const PLANTA = 36, TEJADO = 22; // alto de una planta y del tejado
type Pieza = [m: string, dx: number, dy: number, dz?: number, r?: number];
const LADOS = [[0, 1], [-1, 0], [0, -1], [1, 0]], LLANAS = 'mb', TORRE = 'v', SUELO = 'jl'; /* jardín y patio: no tienen altura */ // 0 sur, 1 oeste, 2 norte, 3 este
export const conTejado = (id: string) => !!id && !LLANAS.includes(id) && id !== TORRE && !SUELO.includes(id);
export function piezasDe(x: number, y: number, p: string, de: (x: number, y: number) => string): Pieza[] {
  const L: Pieza[] = []; if (p === 'l') return [['k_l' + (((x * 7 + y * 3) % 5) + 5) % 5 % 3, 0, 0, 0, 0]]; if (p === 'j') return [['k_j' + ((x * 7 + y * 3) & 1), 0, 0, 0, (x + y * 3) & 3]];
  const v = LADOS.map(([a, b]) => { const q = de(x + a, y + b); return q && SUELO.includes(q) ? '' : q; }), H = p.length, Z = H * PLANTA, id = p[H - 1];
  for (let f = 0; f < H; f++) { const z = f * PLANTA, c = p[f]; if (c === TORRE) { L.push(['k_v', 0, 0, z]); continue; }
    for (let r = 0; r < 4; r++) { if (v[r].length > f) continue; L.push([`k_${c}${f ? 1 : 0}`, 0, 0, z, r]); if (!f && r === 0 && c !== 'n' && c !== 'b' && (x * 5 + y) % 3 === 0) L.push(['k_puerta', 0, 0, 0, 0]); if (v[(r + 3) & 3].length <= f) L.push(['k_esq', 0, 0, z, r]); } }
  if (id === TORRE) { L.push(['k_vt', 0, 0, Z]); return L; }
  const solo = (dx: number, dy: number) => { const q = de(x + dx, y + dy); return !(q.length === H && q[H - 1] === id); }, primera = solo(-1, 0) && solo(0, -1);
  if (!conTejado(id)) { L.push(['k_azotea', 0, 0, Z]); for (let r = 0; r < 4; r++) if (!(v[r].length > H || (v[r].length === H && LLANAS.includes(v[r][H - 1])))) L.push(['k_almena', 0, 0, Z, r]); if (primera && id === 'm') L.push(['k_rm', 0, 0, Z]); return L; }
  const une = (q: string) => q.length > H || (q.length === H && conTejado(q[H - 1]));
  for (let r = 0; r < 4; r++) { const s = LADOS[r], e = LADOS[(r + 3) & 3], a = une(v[r]), b = une(v[(r + 3) & 3]), d = a && b && une(de(x + s[0] + e[0], y + s[1] + e[1])); L.push([`k_t${id}${d ? 'p' : a && b ? 'i' : a ? 'y' : b ? 'x' : 'e'}`, 0, 0, Z, r]); }
  if (primera) L.push(['k_r' + id, 0, 0, Z + TEJADO]); return L; }
