/** v0.99.508, v0.99.513: DECORAR EL CASTILLO en 3D, sin salir de él. La barra de abajo elige la pieza (o Mover, Girar y Recoger) y se toca la sala. */
import * as CC from './juego/casaCastillo';
import * as DC from './juego/decorarCasa';
import * as DCO from './juego/decoracion';
import type { Interior } from './juego/interiorCastillo';
import { ESTILO_BARRA, htmlBarra, type ItemBarra } from './interfaz/barraDeco';
import { miniatura, spriteAdorno } from './render/adornos';
import { spriteMueble } from './render/muebles';

export interface Ajuste3 {
  catalogo(): ItemBarra[]; fabricar(id: string): string | null; resumen(): string; taller(): DC.Taller; interior(): Interior;
  /** la foto de un mueble de la casa */ foto(tipo: string): string;
  cambia(): void; avisar(t: string): void; sonar(n: string, v: number): void; cerrado(): void;
}
type Modo = 'mover' | 'girar' | 'recoger';
let a: Ajuste3 | null = null, sel: string | null = null, modo: Modo = 'mover', mano: string | null = null, pestana = 'casa', barra: HTMLElement | null = null;
export const activo = () => a !== null;
const mini = (id: string) => (id.startsWith(DC.CASA) ? a?.foto(id.slice(DC.CASA.length)) ?? '' : miniatura((DCO.IDS_MUEBLE as string[]).includes(id) ? spriteMueble(id as DCO.IdMueble) : spriteAdorno(id), id + '#c8a040', 40));
const AVISO: Record<Modo, string> = { mover: 'Toca algo para cogerlo y luego dónde lo quieres.', girar: 'Toca algo para girarlo.', recoger: 'Toca algo para guardarlo: queda en esta barra.' };
/** los muebles recogidos salen como una pestaña más */
const catalogo = (): ItemBarra[] => { const n = CC.enBaul(a!.taller().deco.casa), l = Object.keys(n).map((t) => ({ id: DC.CASA + t, nombre: CC.NOMBRES[t], n: n[t], como: 'recogido', cat: 'casa' })); return [...l, ...a!.catalogo()]; };
function pintar() {
  if (!a || !barra) return; const cat = catalogo(); if (!cat.some((m) => m.cat === pestana)) pestana = cat[0]?.cat ?? 'ganados'; if (sel && !cat.some((m) => m.id === sel && m.n > 0)) sel = null;
  const sub = [...barra.querySelectorAll('div')].map((d) => [d.scrollLeft, d.scrollTop]);
  barra.innerHTML = htmlBarra({ cat, pestana, sel, girando: false, estrecho: innerWidth < 600, resumen: a.resumen(), mini, fabrica: true, modo, aviso: mano ? 'Toca dónde lo quieres (o tócalo otra vez para dejarlo como estaba).' : AVISO[modo] }) + '<button data-reponer style="padding:6px 14px;border-radius:6px;border:1px solid #8a6a3a;background:#fffdf6;color:#33281a;font-size:13px;cursor:pointer" title="Los muebles de la casa vuelven a su sitio de siempre; tus adornos se quedan donde están">Muebles como al principio</button><button data-hecho style="padding:6px 18px;border-radius:6px;border:2px solid #c8a040;background:#a8401f;color:#fff;font-weight:600;font-size:14px;cursor:pointer">Hecho</button>';
  barra.querySelectorAll('div').forEach((d, i) => { if (sub[i]) { d.scrollLeft = sub[i][0]; d.scrollTop = sub[i][1]; } });
}
export function abrir(x: Ajuste3) {
  a = x; sel = null; mano = null; modo = 'mover';
  if (!barra) {
    barra = document.createElement('div'); barra.id = 'barra-deco3'; barra.style.cssText = ESTILO_BARRA + ';position:fixed;z-index:30'; document.body.append(barra);
    barra.addEventListener('click', (ev) => {
      const t = ev.target as HTMLElement; ev.stopPropagation(); if (!a) return;
      if (t.closest('[data-hecho]')) return cerrar();
      if (t.closest('[data-reponer]')) { mano = sel = null; return hecho(DC.comoAlPrincipio(a.taller()), 'construir'); }
      const c = t.closest<HTMLElement>('[data-cat]'), f = t.closest<HTMLElement>('[data-fab]'), b = t.closest<HTMLElement>('[data-m]'), m = t.closest<HTMLElement>('[data-modo]');
      if (c) pestana = c.dataset.cat!; else if (f) { const no = a.fabricar(f.dataset.fab!); if (no) a.avisar(no); else a.sonar('construir', 0.5); } else if (m) { modo = m.dataset.modo as Modo; sel = mano = null; } else if (b) { mano = null; sel = sel === b.dataset.m ? null : b.dataset.m!; } else return;
      if (!f) a.sonar('clic', 0.3); pintar();
    });
  }
  barra.style.display = 'flex'; document.body.classList.add('decorando3'); pintar();
}
export function cerrar() { if (!a) return; const q = a; a = null; mano = null; if (barra) barra.style.display = 'none'; document.body.classList.remove('decorando3'); q.cerrado(); }
function hecho(no: string | null, son: string) { if (!a) return; if (no) { a.avisar(no); a.sonar('derrota', 0.25); } else { a.sonar(son, 0.4); a.cambia(); } pintar(); }
/** cómo se coloca lo que se tiene elegido o en la mano */
const como = (): CC.Colocacion => { if (sel) return sel.startsWith(DC.CASA) ? CC.comoVa(sel.slice(DC.CASA.length)) : DCO.colocacion(sel); if (!mano || !a) return 'suelo'; const d = a.taller().deco;
  if (mano.startsWith('p:')) return DCO.colocacion(d.casa.piezas[+mano.slice(2)]?.id ?? ''); if (mano.startsWith('v:')) { const m = a.interior().muebles.find((q) => q.k === mano), l = d.piezas.filter((p) => `v:${p.x},${p.y}` === mano); return DCO.colocacion(l.find((p) => m && (DCO.colocacion(p.id) === 'pared') === (m.y % 1 < 0.1))?.id ?? l[0]?.id ?? ''); } return CC.comoVa(CC.tipoDe(mano)); };
/** la casilla (del castillo) que se toca */
export const casilla = (x: number, y: number) => DC.casilla(a!.interior(), como(), x, y);
/** toque en (x, y) del castillo (casillas con decimales) */
export function tocar(x: number, y: number) {
  if (!a) return; const l = a.interior(), t = a.taller();
  if (sel || mano) {
    const c = casilla(x, y), k = mano; if (k && DC.enPunto(l, x, y) === k) { mano = null; return pintar(); }
    const no = k ? DC.mover(t, k, c.x, c.y, c.r) : DC.poner(t, sel!, c.x, c.y, c.r); if (!no) mano = null; return hecho(no, 'construir');
  }
  const k = DC.enPunto(l, x, y); if (!k) return hecho(modo === 'recoger' ? 'Ahí no hay nada que recoger.' : modo === 'girar' ? 'Ahí no hay nada que girar.' : 'Eso no se puede mover: es del salón del trono o de la obra.', '');
  if (modo === 'mover') { mano = k; a.sonar('clic', 0.4); return pintar(); }
  if (modo === 'girar') return hecho(DC.girar(t, k), 'clic');
  const sirve = CC.SIRVE[k], no = DC.recoger(t, k); if (!no && !k.startsWith('v:') && !k.startsWith('p:')) { pestana = 'casa'; if (sirve) a.avisar(`Mientras esté recogido no podrás ${sirve} aquí.`); } hecho(no, 'clic');
}
/** hay algo elegido o en la mano: se marca la casilla donde caería */
export const eligiendo = () => sel ?? mano;
/** lo que se señala (o se lleva en la mano), para marcarlo */
export const senalado = (x: number, y: number) => (a ? mano ?? (sel ? null : DC.enPunto(a.interior(), x, y)) : null);
