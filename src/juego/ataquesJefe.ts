// v0.99.249: LOS JEFES TIENEN MUCHOS ATAQUES (pedido del usuario). Además de su golpe normal, cada jefe tiene un
// repertorio de ataques especiales según su familia (bestia, guerrero, mar, mago, máquina). Cada ataque se AVISA en el
// suelo (círculo, cono o línea roja que se llena) antes de soltarse, para poder esquivarlo (Mayús) o bloquearlo (Q).
// Con menos de la mitad de vida entra en FURIA: ataca más a menudo. Una vez por pelea: refuerzos y curarse.

export type IdAtaque = 'barrido' | 'embestida' | 'onda' | 'aliento' | 'lluvia' | 'salto' | 'refuerzos' | 'curar' | 'rugido' | 'remolino' | 'veneno' | 'rayo';
export interface DefAtaque {
  nombre: string; /** segundos de aviso en el suelo */ aviso: number; /** radio de la zona */ radio: number;
  /** daño = ataque del jefe × mult */ mult: number; /** distancia al objetivo para usarlo */ min: number; max: number;
  forma: 'circulo' | 'cono' | 'linea' | 'lluvia' | 'propio';
  efecto?: 'arde' | 'aturde' | 'empuja' | 'veneno'; /** una vez por pelea */ unaVez?: boolean; /** solo con poca vida */ conVida?: number;
}
export const ATAQUES: Record<IdAtaque, DefAtaque> = {
  barrido: { nombre: 'Barrido', aviso: 0.7, radio: 2.8, mult: 1.3, min: 0, max: 2.5, forma: 'circulo', efecto: 'empuja' },
  embestida: { nombre: 'Embestida', aviso: 0.9, radio: 1.3, mult: 1.8, min: 3, max: 9, forma: 'linea', efecto: 'empuja' },
  onda: { nombre: 'Pisotón', aviso: 1.0, radio: 4.2, mult: 1.0, min: 0, max: 4, forma: 'circulo', efecto: 'aturde' },
  aliento: { nombre: 'Aliento de fuego', aviso: 0.9, radio: 6, mult: 1.2, min: 1.5, max: 6, forma: 'cono', efecto: 'arde' },
  lluvia: { nombre: 'Lluvia de golpes', aviso: 1.1, radio: 1.6, mult: 1.1, min: 3, max: 11, forma: 'lluvia' },
  salto: { nombre: 'Salto aplastante', aviso: 1.0, radio: 2.4, mult: 1.7, min: 3, max: 8, forma: 'circulo', efecto: 'aturde' },
  refuerzos: { nombre: 'Llamada de refuerzos', aviso: 0.8, radio: 0, mult: 0, min: 0, max: 14, forma: 'propio', unaVez: true, conVida: 0.7 },
  curar: { nombre: 'Recuperarse', aviso: 1.4, radio: 0, mult: 0, min: 0, max: 14, forma: 'propio', unaVez: true, conVida: 0.35 },
  rugido: { nombre: 'Rugido de guerra', aviso: 0.6, radio: 7, mult: 0, min: 0, max: 7, forma: 'propio', unaVez: true, conVida: 0.6 },
  remolino: { nombre: 'Remolino', aviso: 0.8, radio: 3.4, mult: 0.9, min: 0, max: 3, forma: 'circulo', efecto: 'empuja' },
  veneno: { nombre: 'Charco de veneno', aviso: 1.0, radio: 2.6, mult: 0.8, min: 2, max: 9, forma: 'circulo', efecto: 'veneno' },
  rayo: { nombre: 'Rayo', aviso: 0.8, radio: 1.0, mult: 1.6, min: 2, max: 10, forma: 'linea', efecto: 'aturde' },
};
export type Familia = 'bestia' | 'guerrero' | 'mar' | 'mago' | 'maquina';
export const REPERTORIO: Record<Familia, IdAtaque[]> = {
  bestia: ['barrido', 'embestida', 'onda', 'aliento', 'salto', 'rugido', 'curar'],
  guerrero: ['barrido', 'embestida', 'salto', 'lluvia', 'rugido', 'refuerzos', 'curar'],
  mar: ['remolino', 'lluvia', 'embestida', 'onda', 'refuerzos', 'curar'],
  mago: ['rayo', 'lluvia', 'veneno', 'remolino', 'refuerzos', 'curar'],
  maquina: ['lluvia', 'embestida', 'onda', 'aliento', 'rayo', 'refuerzos'],
};
const MAR = /kraken|leviatan|pirata|fragata|barco|almirante|serpiente_mar/, MAGO = /chaman|mago|bruj|eter|espectro|lich|archimago/, MAQUINA = /tanque|mecha|automata|zepelin|dirigible|acorazado|ariete|torre_asedio|coloso_vapor|engranaje/;
const BESTIA = /dragon|wyvern|rex|raptor|triceratops|kraken|bestia|lobo|oso|mamut|basilisco|hidra|gusano|llama|iguana|serpiente|araña|escorpion/;
/** Familia de un jefe por su tipo (y su papel en la horda, si lo tiene). */
export function familiaDe(tipo: string, papel?: string): Familia {
  if (papel === 'chaman' || MAGO.test(tipo)) return 'mago';
  if (MAR.test(tipo)) return 'mar';
  if (MAQUINA.test(tipo)) return 'maquina';
  if (BESTIA.test(tipo)) return 'bestia';
  return 'guerrero';
}
/** Segundos entre ataques especiales (en furia, con menos de la mitad de vida, mucho más a menudo). */
export const esperaEspecial = (vida: number) => (vida < 0.5 ? 2.6 : 4.5);
export const enFuria = (vida: number) => vida < 0.5;

/** Elige el siguiente ataque: de los que valen a esa distancia y con esa vida, al azar (sin repetir el último). */
export function elegir(fam: Familia, dist: number, vida: number, usados: string[], ultimo: string | undefined, r: () => number): IdAtaque | null {
  const vale = REPERTORIO[fam].filter((id) => {
    const a = ATAQUES[id];
    if (dist < a.min || dist > a.max) return false;
    if (a.unaVez && usados.includes(id)) return false;
    if (a.conVida !== undefined && vida > a.conVida) return false;
    return id !== ultimo;
  });
  if (!vale.length) return null;
  // los de «una vez» (refuerzos, curarse, rugido) tienen prioridad cuando toca
  const urgente = vale.find((id) => ATAQUES[id].unaVez);
  if (urgente && r() < 0.7) return urgente;
  return vale[Math.floor(r() * vale.length) % vale.length];
}

/** Zonas donde golpea (círculos; el cono y la línea se aproximan con círculos en fila). */
export interface Zona { x: number; y: number; r: number }
export function zonas(id: IdAtaque, jefe: { x: number; y: number }, obj: { x: number; y: number }, r: () => number): Zona[] {
  const a = ATAQUES[id], dx = obj.x - jefe.x, dy = obj.y - jefe.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  switch (a.forma) {
    case 'circulo': return id === 'salto' || id === 'veneno' ? [{ x: obj.x, y: obj.y, r: a.radio }] : [{ x: jefe.x, y: jefe.y, r: a.radio }];
    case 'linea': { const largo = id === 'embestida' ? Math.min(a.max, d + 2) : a.max, out: Zona[] = []; for (let k = 1; k <= largo; k += a.radio) out.push({ x: jefe.x + ux * k, y: jefe.y + uy * k, r: a.radio }); return out; }
    case 'cono': { const out: Zona[] = []; for (let k = 1.2; k <= a.radio; k += 1.1) out.push({ x: jefe.x + ux * k, y: jefe.y + uy * k, r: 0.5 + k * 0.38 }); return out; }
    case 'lluvia': { const out: Zona[] = [{ x: obj.x, y: obj.y, r: a.radio }]; for (let k = 0; k < 4; k++) { const an = r() * Math.PI * 2, rr = 1.5 + r() * 3; out.push({ x: obj.x + Math.cos(an) * rr, y: obj.y + Math.sin(an) * rr, r: a.radio }); } return out; }
    default: return [];
  }
}
export const dentro = (zs: Zona[], x: number, y: number) => zs.some((z) => (x - z.x) ** 2 + (y - z.y) ** 2 <= z.r * z.r);
/** Cuánto cura «Recuperarse» (fracción de la vida máxima) y cuántos refuerzos llama. */
export const CURA = 0.2, REFUERZOS = 3;
