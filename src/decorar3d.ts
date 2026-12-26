/** v0.99.508: DECORAR EL SALÓN DEL TRONO en 3D, sin salir del castillo. La barra de abajo elige la pieza; se toca el suelo (o un muro) para ponerla. */
import * as DCO from './juego/decoracion';
import * as S3 from './juego/salon3d';
import { ESTILO_BARRA, htmlBarra, type ItemBarra } from './interfaz/barraDeco';
import { miniatura, spriteAdorno } from './render/adornos';
import { spriteMueble } from './render/muebles';

export interface Ajuste3 {
  catalogo(): ItemBarra[]; fabricar(id: string): string | null; resumen(): string;
  /** en casillas del plano de siempre */ poner(id: string, x: number, y: number): string | null; quitar(x: number, y: number): void; girar(x: number, y: number): void;
  piezas(): readonly DCO.Pieza[]; zonas(): S3.Zona[]; /** ¿hay un mueble de la casa en esa casilla (del castillo)? */ fijo(x: number, y: number): boolean;
  cambia(): void; avisar(t: string): void; sonar(n: string, v: number): void; cerrado(): void;
}
let a: Ajuste3 | null = null, sel: string | null = null, girando = false, pestana = 'ganados', barra: HTMLElement | null = null;
export const activo = () => a !== null;
const mini = (id: string) => miniatura((DCO.IDS_MUEBLE as string[]).includes(id) ? spriteMueble(id as DCO.IdMueble) : spriteAdorno(id), id + '#c8a040', 40);
function pintar() {
  if (!a || !barra) return; const cat = a.catalogo(); if (!cat.some((m) => m.cat === pestana)) pestana = cat[0]?.cat ?? 'ganados';
  const sub = [...barra.querySelectorAll('div')].map((d) => [d.scrollLeft, d.scrollTop]);
  barra.innerHTML = htmlBarra({ cat, pestana, sel, girando, estrecho: innerWidth < 600, resumen: a.resumen(), mini, fabrica: true }) + '<button data-hecho style="padding:6px 18px;border-radius:6px;border:2px solid #c8a040;background:#a8401f;color:#fff;font-weight:600;font-size:14px;cursor:pointer">Hecho</button>';
  barra.querySelectorAll('div').forEach((d, i) => { if (sub[i]) { d.scrollLeft = sub[i][0]; d.scrollTop = sub[i][1]; } });
}
export function abrir(x: Ajuste3) {
  a = x; sel = null; girando = false;
  if (!barra) {
    barra = document.createElement('div'); barra.id = 'barra-deco3'; barra.style.cssText = ESTILO_BARRA + ';position:fixed;z-index:30'; document.body.append(barra);
    barra.addEventListener('click', (ev) => {
      const t = ev.target as HTMLElement; ev.stopPropagation(); if (!a) return;
      if (t.closest('[data-hecho]')) return cerrar();
      const c = t.closest<HTMLElement>('[data-cat]'), f = t.closest<HTMLElement>('[data-fab]'), b = t.closest<HTMLElement>('[data-m]');
      if (c) pestana = c.dataset.cat!; else if (f) { const no = a.fabricar(f.dataset.fab!); if (no) a.avisar(no); else a.sonar('construir', 0.5); } else if (t.closest('[data-girar]')) { girando = !girando; if (girando) sel = null; } else if (b) { girando = false; sel = sel === b.dataset.m ? null : b.dataset.m!; } else return;
      if (!f) a.sonar('clic', 0.3); pintar();
    });
  }
  barra.style.display = 'flex'; document.body.classList.add('decorando3'); pintar();
}
export function cerrar() { if (!a) return; const q = a; a = null; if (barra) barra.style.display = 'none'; document.body.classList.remove('decorando3'); q.cerrado(); }
const pared = () => sel !== null && DCO.colocacion(sel) === 'pared';
/** la casilla (del castillo) que se toca: lo de pared va al muro más cercano, porque al pinchar un muro se señala el suelo de detrás */
export function casilla(x: number, y: number): { x: number; y: number } {
  const c = { x: Math.floor(x), y: Math.floor(y) }; if (!a || !pared()) return c; let d = 2.8, m = c;
  for (const z of a.zonas()) for (let i = z.x0; i <= z.x1; i++) { const X = i + z.dx, Y = z.y0 - 1 + z.dy, q = Math.hypot(X + 0.5 - x, (Y + 0.5 - y) * 0.7); if (q < d) { d = q; m = { x: X, y: Y }; } }
  return m;
}
/** toque en (x, y) del castillo (casillas con decimales) */
export function tocar(x: number, y: number) {
  if (!a) return; const zs = a.zonas(), c = casilla(x, y), p = S3.aPlano(zs, c.x, c.y), en = (q: { x: number; y: number } | null) => (q ? a!.piezas().filter((o) => o.x === q.x && o.y === q.y && (!sel || girando || (DCO.colocacion(o.id) === 'plano') === (DCO.colocacion(sel) === 'plano'))) : []);
  // sin pieza elegida (o girando) vale la que esté más cerca: lo alto se toca por arriba, no por los pies
  let hay: { x: number; y: number } | null = en(p).length ? p : null;
  if (!hay && !sel) { let d = 1.9; for (const o of a.piezas()) { const z = S3.zonaDe(zs, o); if (!z) continue; const q = Math.hypot(o.x + z.dx + 0.5 - x, o.y + z.dy + 0.5 - y); if (q < d) { d = q; hay = { x: o.x, y: o.y }; } } }
  let no: string | null = null;
  if (girando) { if (hay) a.girar(hay.x, hay.y); else no = 'Ahí no hay nada que girar.'; }
  else if (hay) a.quitar(hay.x, hay.y);
  else if (!sel) no = 'Elige primero una pieza de la barra.';
  else if (!p) no = 'Los adornos van en el salón del trono y en sus alas.';
  else no = !pared() && a.fijo(c.x, c.y) ? 'Ahí ya hay algo.' : a.poner(sel, p.x, p.y);
  if (no) { a.avisar(no); a.sonar('derrota', 0.25); } else { a.sonar(hay ? 'clic' : 'construir', 0.4); a.cambia(); }
  pintar();
}
export const eligiendo = () => sel;
