// v0.99.413: CÓMO ANDA UN ANIMAL (lógica pura). Antes cada fotograma decidía de nuevo hacia dónde ir, así que junto a una pared, o con el
// Rey justo a la distancia de asustarse, temblaban y se daban la vuelta sin parar. Ahora tienen inercia, rodean los obstáculos por un lado
// y no cambian de idea a cada instante.
export interface Andar {
  x: number; y: number; flip: boolean; /** velocidad que lleva */ vx?: number; vy?: number;
  /** casa alrededor de la que pasea y dónde nació */ hx: number; hy: number; ox?: number; oy?: number;
  /** por qué lado rodea lo que tiene delante */ lado?: 1 | -1; /** ángulo con el que rodea y cuánto le queda haciéndolo */ rodeo?: number; rodeoT?: number; atasco?: number; /** lleva un rato sin acercarse */ cerca?: number; cansado?: number; giroT?: number;
  /** está nervioso por el Rey, y cuánto le queda quieto mirando después del susto */ nervioso?: boolean; calma?: number;
}
export const MARGEN_NERVIOS = 2.5, CALMA_S = 3, LEJOS_CASA = 14;
const ANGULOS = [0, 0.55, 1.1, 1.7, 2.4];
/** Da un paso hacia (tx, ty) a `vel` casillas/s. Devuelve lo que se ha movido. */
export function andar(a: Andar, tx: number, ty: number, vel: number, dt: number, pisa: (x: number, y: number) => boolean): number {
  const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy), v = d < 0.05 ? 0 : Math.min(vel, d * 3);
  let ux = d > 1e-6 ? dx / d : 0, uy = d > 1e-6 ? dy / d : 0;
  if (v > 0 && pisa(a.x, a.y)) { // mira un poco por delante y, si no se puede, rodea por el lado que ya había elegido
    const ve = (x: number, y: number) => pisa(a.x + x * 0.45, a.y + y * 0.45) && pisa(a.x + x * 0.2, a.y + y * 0.2), l0 = a.lado ?? 1;
    let ok = false; a.rodeoT = Math.max(0, (a.rodeoT ?? 0) - dt);
    for (const g of ANGULOS) { if (a.rodeoT > 0 && g < (a.rodeo ?? 0)) continue; // ya que rodea, sigue un poco (si no, volvería a chocar)
      for (const l of g ? [l0, -l0] : [l0]) { const c = Math.cos(g * l), s = Math.sin(g * l), x = ux * c - uy * s, y = ux * s + uy * c; if (ve(x, y)) { if (g) { a.lado = l as 1 | -1; if (!(a.rodeoT > 0 && g === a.rodeo)) a.rodeoT = 0.7; a.rodeo = g; } ux = x; uy = y; ok = true; break; } } if (ok) break; }
    if (!ok) { a.vx = a.vy = 0; a.atasco = (a.atasco ?? 0) + dt; if (a.atasco > 1.2) { a.hx = a.x; a.hy = a.y; a.atasco = 0; } return 0; }
  }
  a.atasco = 0;
  if (d < (a.cerca ?? 1e9) - 0.15 || d < 0.6) { a.cerca = d; a.cansado = 0; } else if (v > 0 && (a.cansado = (a.cansado ?? 0) + dt) > 5) { a.hx = a.x; a.hy = a.y; a.cansado = 0; a.cerca = undefined; } // no hay manera: se queda por aquí
  const k = Math.min(1, dt * (vel > 2 ? 9 : 5)); // tarda un poco en arrancar, girar y pararse
  a.vx = (a.vx ?? 0) + (ux * v - (a.vx ?? 0)) * k; a.vy = (a.vy ?? 0) + (uy * v - (a.vy ?? 0)) * k;
  let nx = a.x + a.vx * dt, ny = a.y + a.vy * dt;
  if (pisa(a.x, a.y) && !pisa(nx, ny)) { if (pisa(nx, a.y)) { ny = a.y; a.vy = 0; } else if (pisa(a.x, ny)) { nx = a.x; a.vx = 0; } else { nx = a.x; ny = a.y; a.vx = a.vy = 0; } }
  const mov = Math.hypot(nx - a.x, ny - a.y); a.x = nx; a.y = ny; return mov;
}
/** Se da la vuelta solo si lleva un momento yendo hacia el otro lado (sin parpadear). */
export function mirar(a: Andar, izquierda: boolean, dt: number) {
  if (izquierda === a.flip) { a.giroT = 0; return; }
  a.giroT = (a.giroT ?? 0) + dt; if (a.giroT > 0.16) { a.flip = izquierda; a.giroT = 0; }
}
/** ¿Se aparta del Rey? Una vez nervioso, no se le pasa hasta que el Rey se aleja un poco más; luego se queda quieto mirando y adopta ese sitio. */
export function nervios(a: Andar, dist: number, alcance: number, asustado: boolean, dt: number): 'huye' | 'quieto' | 'tranquilo' {
  a.ox ??= a.hx; a.oy ??= a.hy;
  if (asustado || dist < alcance + (a.nervioso ? MARGEN_NERVIOS : 0)) { a.nervioso = true; a.calma = CALMA_S; return 'huye'; }
  if (a.nervioso) { a.nervioso = false; const lejos = Math.hypot(a.x - a.ox, a.y - a.oy) > LEJOS_CASA; a.hx = lejos ? a.ox : a.x; a.hy = lejos ? a.oy : a.y; }
  if ((a.calma ?? 0) > 0) { a.calma! -= dt; return 'quieto'; }
  return 'tranquilo';
}
