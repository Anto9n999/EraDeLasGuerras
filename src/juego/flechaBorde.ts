/** v0.99.499 (H046): LAS FLECHAS DEL BORDE NO SE METEN DEBAJO DE LOS MENÚS. La flecha sale del centro hacia su destino y se para antes de tocar el borde
 *  o una caja de la interfaz; su letrero se aparta de ellas. Lógica pura, en píxeles del lienzo. */
export interface Caja { x0: number; y0: number; x1: number; y1: number }
const dentro = (c: Caja, x: number, y: number, m: number) => x > c.x0 - m && x < c.x1 + m && y > c.y0 - m && y < c.y1 + m;
/** ¿se ve ese punto? (en pantalla y sin nada encima) */
export const seVe = (x: number, y: number, W: number, H: number, m: number, cajas: Caja[]) => x > m && y > m && x < W - m && y < H - m && !cajas.some((c) => dentro(c, x, y, 0));
/** Dónde va la flecha hacia (x, y): lo más lejos posible del centro, a `m` del borde y a `aire` de las cajas. Las que ya tapan el centro no cuentan. */
export function punta(x: number, y: number, W: number, H: number, m: number, cajas: Caja[], aire: number): { x: number; y: number; ang: number } {
  const cx = W / 2, cy = H / 2, ang = Math.atan2(y - cy, x - cx), c = Math.cos(ang), s = Math.sin(ang), tope = Math.min((W / 2 - m) / Math.abs(c || 1e-6), (H / 2 - m) / Math.abs(s || 1e-6));
  const l = cajas.filter((q) => !dentro(q, cx, cy, aire * 2)), paso = Math.max(1, aire / 5); let t = 0;
  while (t + paso < tope && !l.some((q) => dentro(q, cx + c * (t + paso), cy + s * (t + paso), aire))) t += paso;
  return { x: cx + c * t, y: cy + s * t, ang };
}
/** Centro del letrero (ancho `w`, alto `h`), junto a la flecha pero fuera de las cajas. */
export function letrero(p: { x: number; y: number; ang: number }, w: number, h: number, W: number, H: number, cajas: Caja[], sep: number): { x: number; y: number } {
  let x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, p.x - Math.cos(p.ang) * sep)); let y = Math.max(h, Math.min(H - h, p.y - Math.sin(p.ang) * sep * 0.8));
  const aire = h / 2 + sep * 0.45; if (Math.abs(x - p.x) < w / 2 + sep * 0.3 && Math.abs(y - p.y) < aire) y = p.y + (p.y - aire > h && Math.sin(p.ang) >= 0 ? -aire : aire); // v0.99.528: en el móvil, el largo caía encima de su propia flecha
  for (const c of cajas) if (x + w / 2 > c.x0 && x - w / 2 < c.x1 && y + h / 2 > c.y0 && y - h / 2 < c.y1) x = c.x0 + c.x1 > W ? c.x0 - w / 2 - 6 : c.x1 + w / 2 + 6;
  return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)), y };
}
/** v0.99.527 (H092): si el letrero cae encima de otro ya puesto, sube o baja hasta un hueco; si no lo hay, null (queda la flecha sola). El primero que llega se queda el sitio. */
export function apartar(q: { x: number; y: number }, w: number, h: number, W: number, H: number, cajas: Caja[], puestos: Caja[]): { x: number; y: number } | null {
  const choca = (y: number, l: Caja[]) => l.some((c) => q.x + w / 2 > c.x0 && q.x - w / 2 < c.x1 && y + h / 2 > c.y0 && y - h / 2 < c.y1);
  if (!choca(q.y, puestos)) return q; const cabe = (y: number) => y > h && y < H - h && !choca(y, puestos) && !choca(y, cajas);
  for (let k = 1; k <= 8; k++) for (const y of [q.y - (k * h) / 2, q.y + (k * h) / 2]) if (cabe(y)) return { x: q.x, y };
  return null;
}
/** Lo que la interfaz tapa (id, o clase con punto): las flechas se apartan. v0.99.538 (H124): también el botón de acción, que escondía la flecha con el Rey junto al castillo. */
export const TAPAN = ['ci-top', 'ci-barra', 'mapa-caja', 'hud-rpg', 'guia', 'his-hud', 'joystick', 'b-espada', 'b-grito', 'b-hacha', 'b-accion', '.hr-cab', 'barra-trazo', 'colocar-ed', 'tira-ed', 'ci-saltos'];
