/** v0.99.106: LUJOS POR CLASE (lógica pura). Las casas acomodadas y las mansiones piden vino, seda y joyas.
 *  Cadena: materias primas (comida, madera, piedra, oro) → taller de lujo (bodega, telar, joyería) → stock → consumo de la nobleza.
 *  Si piden y no hay, se enfadan (ánimo y descontento); se evita construyendo la cadena a tiempo. Sin casas ricas, no piden nada. */
export type Lujo = 'vino' | 'seda' | 'joyas';
export const LUJOS: Lujo[] = ['vino', 'seda', 'joyas'];
export const INFO: Record<Lujo, { nombre: string; icono: string; ed: 'bodega' | 'telar' | 'joyeria'; gasta: Record<string, number>; porMin: number; stockMax: number }> = {
  vino: { nombre: 'Vino', icono: '🍷', ed: 'bodega', gasta: { comida: 3 }, porMin: 2, stockMax: 60 },
  seda: { nombre: 'Seda', icono: '🧵', ed: 'telar', gasta: { madera: 2, comida: 1 }, porMin: 1.5, stockMax: 40 },
  joyas: { nombre: 'Joyas', icono: '💎', ed: 'joyeria', gasta: { piedra: 2, oro: 4 }, porMin: 1, stockMax: 30 },
};
export interface Lujos { stock: Record<Lujo, number>; falta: Record<Lujo, number>; vendidos: number }
export const nuevosLujos = (): Lujos => ({ stock: { vino: 0, seda: 0, joyas: 0 }, falta: { vino: 0, seda: 0, joyas: 0 }, vendidos: 0 });
export const normalizarLujos = (x?: Partial<Lujos>): Lujos => { const b = nuevosLujos(); return { stock: { ...b.stock, ...(x?.stock ?? {}) }, falta: { ...b.falta, ...(x?.falta ?? {}) }, vendidos: x?.vendidos ?? 0 }; };
export interface EntLujos { /** v0.99.499 (H058): ¿se puede levantar ya su edificio? Si no, nadie lo echa de menos */ puede?: Record<Lujo, boolean>; /** casas de categoría 3 (acomodada) y 4 (mansión), ya multiplicadas por nivel */ acomodadas: number; mansiones: number; /** niveles de bodega, telar, joyería (ya escalados por era) */ niv: Record<Lujo, number>; recursos: Record<string, number>; era: number }
/** Lujos por minuto que piden entre todas las casas ricas (la mansión pide el doble; las joyas solo desde la Era 2). */
export const demanda = (e: EntLujos, l: Lujo) => ((l === 'joyas' && e.era < 2) || (e.niv[l] <= 0 && e.puede && !e.puede[l]) ? 0 : (e.acomodadas * 0.15 + e.mansiones * 0.4) * (l === 'vino' ? 1 : l === 'seda' ? 0.8 : 0.5));
export interface EfectosLujos { gasto: Record<string, number>; animo: number; oroMult: number; descontento: number; aviso?: string }
/** Pasa `dt` segundos: fabrica lo que pueda con los recursos disponibles y la nobleza consume. */
export function tick(s: Lujos, e: EntLujos, dt: number): EfectosLujos {
  const gasto: Record<string, number> = {}; let animo = 0, oro = 0, desc = 0, aviso: string | undefined;
  const disp = { ...e.recursos };
  for (const l of LUJOS) {
    const inf = INFO[l], n = e.niv[l];
    if (n > 0 && s.stock[l] < inf.stockMax) { // fabricar: solo si hay para pagar la receta
      const k = Math.min((inf.porMin * n * dt) / 60, inf.stockMax - s.stock[l]);
      const posible = Math.min(k, ...Object.entries(inf.gasta).map(([r, c]) => (disp[r] ?? 0) / c));
      if (posible > 0) { s.stock[l] += posible; for (const [r, c] of Object.entries(inf.gasta)) { gasto[r] = (gasto[r] ?? 0) + c * posible; disp[r] = (disp[r] ?? 0) - c * posible; } }
    }
    const d = demanda(e, l);
    if (d <= 0) { s.falta[l] = Math.max(0, s.falta[l] - dt); continue; }
    const pide = (d * dt) / 60;
    if (s.stock[l] >= pide) { s.stock[l] -= pide; s.vendidos += pide; s.falta[l] = Math.max(0, s.falta[l] - dt * 2); animo += 1; oro += 0.04; }
    else { s.vendidos += s.stock[l]; s.stock[l] = 0; s.falta[l] += dt; if (s.falta[l] > 30) { animo -= 1.5; desc += 1; } if (s.falta[l] > 30 && s.falta[l] - dt <= 30) aviso = `${INFO[l].icono} La nobleza se queda sin ${INFO[l].nombre.toLowerCase()}: construye ${INFO[l].ed === 'bodega' ? 'una Bodega' : INFO[l].ed === 'telar' ? 'un Telar de seda' : 'una Joyería'}.`; }
  }
  return { gasto, animo, oroMult: Math.min(0.12, oro), descontento: desc, aviso };
}
