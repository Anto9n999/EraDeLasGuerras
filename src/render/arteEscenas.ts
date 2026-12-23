/** v0.99.423: escenas ilustradas en los menús: `<canvas class="lam-esc" data-lam="esc_boda">`. La ilustración es fija y encima se mueve
 *  algo pequeño (nieve, lluvia, brasas, motas de luz, pétalos), a saltos de 8 por segundo, para que siga pareciendo pixel art. */
import { hayLamina, lamina } from './arte';
type C = CanvasRenderingContext2D;
export type Mov = 'nieve' | 'lluvia' | 'brasas' | 'motas' | 'petalos' | 'estrellas' | 'polvo' | 'tormenta';
export const MOV: Record<string, Mov> = {
  lam_mar0: 'polvo', lam_mar1: 'polvo', lam_mar2: 'brasas', lam_mar4: 'polvo', lam_mar6: 'tormenta', lam_mar7: 'brasas', lam_mar8: 'motas',
  lam_hielo0: 'nieve', lam_hielo1: 'motas', lam_hielo2: 'brasas', lam_hielo3: 'nieve', lam_hielo4: 'estrellas', lam_hielo5: 'nieve', lam_hielo6: 'nieve', lam_hielo7: 'polvo',
  lam_topo0: 'brasas', lam_topo1: 'polvo', lam_topo2: 'polvo', lam_topo3: 'motas', lam_topo4: 'motas', lam_topo5: 'motas', lam_topo6: 'brasas', lam_topo7: 'motas',
  esc_era1: 'brasas', esc_era2: 'polvo', esc_era3: 'polvo', esc_era4: 'brasas', esc_era5: 'motas', esc_era6: 'nieve', esc_boda: 'petalos', esc_derrota: 'brasas', esc_victoria: 'petalos', esc_horda: 'brasas',
  esc_templo: 'polvo', esc_mazmorra: 'brasas', esc_consejo: 'polvo', esc_dragon: 'brasas', esc_ataque: 'brasas', esc_tesoro: 'motas', esc_nacimiento: 'motas', esc_funeral: 'lluvia', esc_taberna: 'polvo',
  esc_premio_hielo: 'nieve', esc_premio_topo: 'motas', esc_sombras_hielo: 'nieve', esc_sombras_topo: 'polvo', esc_pan_escarcha: 'nieve', esc_pan_mamut: 'brasas', esc_pan_aurora: 'estrellas', esc_pan_colmillo: 'estrellas',
  esc_rei_jade: 'petalos', esc_rei_vapor: 'brasas', esc_rei_ceniza: 'brasas', esc_rei_laton: 'brasas', esc_rei_eter: 'motas', esc_rei_tormenta: 'tormenta', esc_rei_draconis: 'brasas', esc_rei_corona: 'polvo', esc_rei_marfil: 'polvo', esc_rei_legion: 'polvo',
};
const az = (i: number, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const caen = (c: C, w: number, h: number, t: number, n: number, vx: number, vy: number, cols: string[], alto = 1, vaiven = 0) => {
  n = Math.round(n * Math.min(3, Math.max(1, w / 192))); for (let i = 0; i < n; i++) { const v = 0.6 + az(i, 4) * 0.8, x = (((az(i) * w + t * vx * v + Math.sin(t * 1.3 + i) * vaiven) % w) + w) % w, y = (((az(i, 2) * h + t * vy * v) % h) + h) % h; c.fillStyle = cols[i % cols.length]; c.fillRect(Math.floor(x), Math.floor(y), 1, alto); }
};
export function mover(c: C, w: number, h: number, m: Mov, t0: number) {
  const t = Math.floor(t0 * 8) / 8;
  switch (m) {
    case 'nieve': return caen(c, w, h, t, 46, 5, 12, ['#ffffff', '#ffffff', '#cfe4f6'], 1, 3);
    case 'tormenta': if (Math.sin(t * 0.9) > 0.985 || Math.sin(t * 0.9 + 0.25) > 0.99) { c.fillStyle = 'rgba(220,235,255,0.35)'; c.fillRect(0, 0, w, h); } // cae
    // eslint-disable-next-line no-fallthrough
    case 'lluvia': return caen(c, w, h, t, 55, -26, 110, ['rgba(200,220,240,0.55)', 'rgba(160,190,220,0.45)'], 3);
    case 'brasas': return caen(c, w, h, t, 20, 6, -13, ['#ffb84a', '#ff7a2a', '#ffe08a'], 1, 4);
    case 'petalos': return caen(c, w, h, t, 26, 7, 9, ['#ffc8dc', '#fff0f4', '#f28ab0'], 1, 6);
    case 'polvo': for (let i = 0; i < 14; i++) if (Math.sin(t * 1.5 + i * 2.1) > 0.1) { c.fillStyle = 'rgba(255,240,200,0.5)'; c.fillRect(Math.floor((az(i) * w + t * 2 + Math.sin(t * 0.5 + i) * 4) % w), Math.floor(az(i, 2) * h * 0.9 + Math.sin(t * 0.7 + i) * 3), 1, 1); } return;
    case 'motas': for (let i = 0; i < 24; i++) { const s = Math.sin(t * 2 + i * 1.7); if (s < -0.2) continue; c.fillStyle = s > 0.6 ? '#ffffff' : ['#ffe08a', '#a8f0ff', '#e0b8ff'][i % 3]; c.fillRect(Math.floor(az(i) * w), Math.floor((((az(i, 2) * h - t * 2) % h) + h) % h), 1, 1); } return;
    case 'estrellas': for (let i = 0; i < 26; i++) if (Math.sin(t * 2.2 + i * 1.9) > 0.3) { c.fillStyle = i % 4 ? '#e8f4ff' : '#ffffff'; c.fillRect(Math.floor(az(i) * w), Math.floor(az(i, 2) * h * 0.45), 1, 1); } return;
  }
}
/** Pinta la escena `n` en el lienzo (ajusta su tamaño al del dibujo). Devuelve si ya estaba cargada. */
export function pintarEscena(lz: HTMLCanvasElement, n: string, t: number): boolean {
  const i = lamina(n); if (!i) return false;
  if (lz.width !== i.width || lz.height !== i.height) { lz.width = i.width; lz.height = i.height; }
  const c = lz.getContext('2d')!; c.imageSmoothingEnabled = false; c.drawImage(i, 0, 0); if (MOV[n]) mover(c, i.width, i.height, MOV[n], t); return true;
}
/** El HTML de una escena, o nada si no hay dibujo. */
export function htmlEscena(n: string, clase = ''): string { if (!hayLamina(n)) return ''; lamina(n); return `<canvas class="lam-esc ${clase}" data-lam="${n}" width="192" height="76" aria-hidden="true"></canvas>`; }
/** Anima todas las que haya a la vista (la lista es «viva»: si no hay ninguna, no cuesta nada). */
export function animarEscenas() {
  const l = document.getElementsByClassName('lam-esc');
  setInterval(() => { if (document.hidden) return; const t = performance.now() / 1000; for (let k = 0; k < l.length; k++) { const z = l[k] as HTMLCanvasElement; if (z.offsetParent !== null || z.getClientRects().length) pintarEscena(z, z.dataset.lam!, t); } }, 125);
}
/** Franja ilustrada en la cabecera de cada menú grande (id del menú → escena y altura del dibujo que se ve, en %). */
const FRANJAS: Record<string, [string, number]> = {
  'dlg-diario': ['esc_consejo', 45], 'dlg-imperios': ['esc_rei_escudo', 45], 'dlg-panteon': ['esc_templo', 40], 'dlg-mochila': ['esc_tesoro', 60], 'dlg-informes': ['esc_consejo', 60], 'dlg-tren-polar': ['esc_era6', 60],
  'dlg-caldera': ['esc_dragon', 50], 'dlg-ciudadania': ['esc_mercado', 55], 'dlg-libro': ['esc_escuela', 45], 'dlg-fama': ['esc_victoria', 45], 'dlg-harem': ['esc_boda', 50], 'dlg-fundar': ['esc_fundar', 50],
  'dlg-reinos': ['esc_caravana', 55], 'dlg-creditos': ['esc_taberna', 55], 'dlg-propuesta': ['esc_consejo', 45], 'dlg-ayuda': ['esc_era2', 45],
};
export function ponerFranjas() {
  for (const [id, [n, y]] of Object.entries(FRANJAS)) {
    const caja = document.querySelector<HTMLElement>(`#${id} > .caja`); if (!caja || !hayLamina(n) || caja.querySelector(':scope > .lam-franja')) continue;
    // el lienzo va dentro de una ventanita que lo recorta: así se ve a 1x o 2x exactos y los píxeles no se deforman
    const f = document.createElement('div'), z = document.createElement('canvas'); f.className = 'lam-franja'; f.style.setProperty('--y', String(y / 100)); f.setAttribute('aria-hidden', 'true');
    z.className = 'lam-esc'; z.dataset.lam = n; z.width = 576; z.height = 228; f.append(z); caja.prepend(f);
  }
}
