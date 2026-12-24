// FIGURAS: de un traje a un personaje listo para el juego. Cada fotograma se dibuja la primera vez que se pide y se guarda; todos los de una
// misma figura tienen el mismo lienzo (los pies siempre en el mismo sitio), así que nada salta al cambiar de animación.
import { conPoses, type Anim } from '../animar';
import { marcarVis, hereda, perezosa } from '../hd';
import { tono } from '../criaturas';
import { dibujarHumano, type Traje } from './humano';
import { dibujarSaurio, type TrajeSaurio } from './saurio';
import { dibujarMontado, type TrajeMontado } from './montura';
import { MANEJO, type Arma } from './armas';
import { HUMANOS, SAURIOS, trajeHorda } from './tropas';
import { MONTADOS } from './montados';
import { dibujarBruto, zDe, type Bruto } from './bruto';
import { BRUTOS, BICHOS } from './brutos';
import { dibujarBicho, type Bicho } from './bicho';
import { dibujarFiera, type Fiera } from './fiera';
import { FIERAS } from './fieras';
import { dibujarMaquina, type Maquina } from './maquina';
import { MAQUINAS_FIG } from './maquinas';
import { BARCOS_FIG } from './barcos';
import { CHIMENEAS_U } from '../maquinas';
import { pintarTier } from '../paletaTier';
import { tierMaquina } from '../../juego/tiers';
import { ZF, sinHundir, conEscala } from './lapiz';
import { encarga, recoge, espera } from './adelanto';
import type { Clan, Papel } from '../../juego/hordas';

import { dibujarAnimalito, medida } from './animales';
import type { Dib } from '../criaturas';

type Dibuja = (a: Anim, i: number) => HTMLCanvasElement;
/** golpe blanco y tinte rojo al recibir daño; el caído, apagado */
function tinte(c: HTMLCanvasElement, f: (r: number, g: number, b: number) => [number, number, number]) {
  const g = c.getContext('2d', { willReadFrequently: true })!, im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let k = 0; k < d.length; k += 4) if (d[k + 3]) [d[k], d[k + 1], d[k + 2]] = f(d[k], d[k + 1], d[k + 2]);
  g.putImageData(im, 0, 0); return c;
}
/** la estela de siempre (animar.ts), a la medida de estas figuras: un arco de barrido o tres rayas, solo donde no hay dibujo */
function estela(c: HTMLCanvasElement, arma: Arma, alto: number, ZF: number) {
  const mj = MANEJO[arma], w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true })!, im = g.getImageData(0, 0, w, h), d = im.data, cx = w / 2 + 2 * ZF, hy = h - alto * ZF;
  const pon = (x: number, y: number, f: number) => { x = Math.round(x); y = Math.round(y); if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) return; const k = (y * w + x) * 4; if (d[k + 3]) return; d[k] = 255; d[k + 1] = 250; d[k + 2] = 225; d[k + 3] = Math.round(120 + 110 * f); };
  if (mj === 'filo' || mj === 'mazo') { const R = (mj === 'filo' ? 9.6 : 9) * ZF; for (let t = 0; t <= 1; t += 0.008) { const an = -Math.PI * 0.46 + Math.PI * 0.42 * t, f = Math.sin(Math.PI * t) * (0.35 + t * 0.65), n = Math.max(1, Math.round(f * 1.7 * ZF)); for (let q = 0; q < n; q++) pon(cx + Math.cos(an) * (R - q), hy + Math.sin(an) * (R - q), f); } }
  else if (mj === 'asta' || mj === 'punos') for (const [dy, l] of [[-3, 5], [2, 7], [5, 4]] as const) for (let x = 0; x < l * ZF; x++) pon(cx + 5 * ZF + x, hy + dy, 1 - x / (l * ZF));
  else return c;
  g.putImageData(im, 0, 0); return c;
}
/** a los jefes (dibujos de más de tantos píxeles de alto) les pega medio ejército a la vez: si el destello fuera blanco entero, no se les vería en toda la pelea */
const GRANDE = 150;
/** todas las poses distintas, en el orden en que suelen hacer falta */
const POSES = ['reposo,0', 'reposo,2', ...Array.from({ length: 8 }, (_, i) => 'andar,' + i / 2), 'ataque,0', 'ataque,1', 'ataque,2', 'ataque,3', 'herido,0', 'herido,1', 'muerte,0', 'muerte,1', 'muerte,2', 'muerte,3'];
/** Los que se pueden pedir por su nombre. */
const CON_NOMBRE = new Set<string>();
/** Avisa de que alguien va a salir: sus poses se dibujan en otro hilo, para que al verlo no haya tirón. */
export function anticipa(k: string, prio = 1) { if (k[0] !== 'u' || CON_NOMBRE.has(k)) encarga(k, k[0] === 'a' ? POSES.slice(0, TRANQUILAS) : k[0] === 'b' ? POSES.slice(TRANQUILAS) : POSES, prio); }
const conBase = new Set<string>();
/** ¿Están ya las dos poses de base de un animal («a:vaca»)? Si no, se encargan y sale en cuanto llegan (menos de medio segundo) */
export function baseLista(k: string): boolean { if (conBase.has(k)) return true; anticipa(k, 3); if ([espera(k, 'reposo,0'), espera(k, 'reposo,2')].some((q) => q)) return false; conBase.add(k); return true; }
/** Los animales van en dos tandas: «a:vaca», quieta y andando, y «b:vaca», atacar, herida y caer, que casi nunca hacen falta. */
const TRANQUILAS = 10, tanda = (nombre: string, a: Anim) => (nombre[0] === 'a' && a !== 'reposo' && a !== 'andar' ? 'b' + nombre.slice(1) : nombre);
const clave = (a: Anim) => (a === 'estocada' || a === 'mazazo' || a === 'embestida' || a === 'disparo' ? 'ataque' : a);
/** Los dos dibujos base (quieto y respirando) con todas sus poses detrás. */
export function figura(dib: Dibuja, arma: Arma, vis: [number, number], alto = 8, u = ZF, nombre = ''): HTMLCanvasElement[] {
  const m = new Map<string, HTMLCanvasElement>();
  const de: Dibuja = (a0, i) => {
    const a = clave(a0), f = a === 'andar' ? Math.floor(i * 2) / 2 : Math.floor(i), k = a + f; let c = m.get(k); if (c) return c;
    if (a === 'reposo' && f % 2) c = de(a, f - 1); // respira en dos tiempos
    else if (nombre[0] === 'a' && a === 'andar' && m.size && espera(nombre, a + ',' + f)) return m.get('andar' + (f ? f - 0.5 : 3.5)) ?? m.values().next().value!; // un animal que echa a andar: la pose llega enseguida del otro hilo; hacerla aquí era un tirón
    else if (nombre && (c = recoge(tanda(nombre, a), a + ',' + f) ?? undefined)) { /* ya la dibujó el otro hilo */ }
    else {
      c = marcarVis(sinHundir(() => dib(a, a === 'muerte' && f === 3 ? 2 : f)), vis);
      if (a === 'ataque' && f === 1) estela(c, arma, alto, u);
      if (a === 'herido') tinte(c, f ? (r, g, b) => [Math.min(255, r * 0.8 + 70), g * 0.7, b * 0.7] : c.height > GRANDE ? (r, g, b) => [r * 0.6 + 102, g * 0.6 + 102, b * 0.6 + 102] : () => [255, 255, 255]);
      if (a === 'muerte' && f === 3) tinte(c, (r, g, b) => [r * 0.7, g * 0.62, b * 0.62]);
    }
    m.set(k, c); return c;
  };
  const copia = (o: HTMLCanvasElement) => { const c = document.createElement('canvas'); c.width = o.width; c.height = o.height; c.getContext('2d')!.drawImage(o, 0, 0); return hereda(o, c); };
  // el primero no puede ser el mismo lienzo que devuelve «reposo»: quien lo recolorea lo guarda por lienzo
  return [conPoses(copia(de('reposo', 0)), de), conPoses(copia(de('reposo', 2)), de)];
}
export const figuraHumana = (t: Traje, nombre = '') => figura((a, i) => dibujarHumano(t, a, i), t.arma, [16, 16], 8, ZF, nombre);
export const figuraSaurio = (t: TrajeSaurio, nombre = '') => figura((a, i) => dibujarSaurio(t, a, i), t.arma, [17, 17], 8, ZF, nombre);
export const figuraMontada = (t: TrajeMontado, nombre = '') => { const j = t.jinete ?? t.saurio ?? t.bruto, e = t.escala ?? 1, r = t.bicho.clase === 'raptor'; return figura((a, i) => dibujarMontado(t, a, i), j ? j.arma : 'ninguna', [22 * e, (j ? (r ? 20 : 21) : 15) * e], j ? 13 : 9, ZF * e, nombre); };

export const figuraBruta = (b: Bruto, nombre = '') => figura((a, i) => dibujarBruto(b, a, i), b.arma, b.vis ?? [b.alto, b.alto], 9, (b.alto / 16) * (b.Z ?? zDe(b.alto)), nombre);

export const figuraBicho = (b: Bicho, nombre = '') => figura((a, i) => dibujarBicho(b, a, i), 'ninguna', b.vis ?? [b.ancho, b.ancho * 0.6], 5, (b.ancho / 16) * (b.Z ?? zDe(b.ancho)), nombre);
export const figuraFiera = (b: Fiera, nombre = '') => figura((a, i) => dibujarFiera(b, a, i), 'ninguna', b.vis, 5, b.Z ?? 3, nombre);
/** Un animal del mapa, a partir de su ficha. */
export const figuraAnimal = (id: string, d: Dib, nombre = '') => { const m = medida(id, d); return figura((a, i) => dibujarAnimalito(id, d, a, i), 'ninguna', m.vis, 5, m.Z, nombre); };
/** Las máquinas llevan la paleta de su tier (bronce, cobre, latón o polar) y dicen dónde tienen las chimeneas, para el vapor. */
export const figuraMaquina = (t: string, b: Maquina, nombre = '') => { const tier = tierMaquina(t); return figura((a, i) => { const c = dibujarMaquina(b, a, i); if (tier) pintarTier(c, tier); return c; }, 'ninguna', b.vis, 5, b.Z ?? 3, nombre); };
/** El REY SAURIO: el doble y pico de grande que nadie, así que lleva ocho píxeles por casilla: escamas, joyas, cráneos y capa de piel. */
const REY_SAURIO: TrajeSaurio = { piel: '#3e6e4e', vientre: '#d8cc90', ojo: '#ff5a2a', cresta: 'gola', crestaCol: '#c8402c', cuerpo: 1.32, morro: 1.12, equipo: 'placas', metal: '#c8963a', capa: '#8a1e2c', tela: '#8a1e2c', arma: 'alabarda', hoja: '#8af0d8', luz: '#5af0c8', rayas: true,
  extra: (l, P, cad, pec, [x, y]) => {
    const H = '#efe4c8', O = '#f0c040', u = 1 / 8;
    // cuello de piel, hombreras de cráneo con cuernos y púas por el lomo
    for (let k = 0; k < 7; k++) l.bola(pec[0] - 2.5 + k * 0.62, pec[1] + 1.75 - Math.abs(k - 3) * 0.1, 0.72, k % 2 ? '#e8dcc4' : '#cbb898', 1.15, { textura: 'pelo' });
    for (const [s, z] of [[-1.9, 2.3], [2.1, 0.5]] as const) { const X = pec[0] + s, Y = pec[1] + 0.7; l.bola(X, Y, 1.55, H, z); l.cap(X + 0.5, Y - 0.9, 0.7, X + 1, Y - 1, 0.55, H, z + 0.4); l.curva([[X - 0.9, Y + 0.9], [X - 1.9, Y + 1.8], [X - 1.7, Y + 3.5]], 0.45, 0.1, '#cdbb92', z + 0.3, {}, 9); l.curva([[X + 0.4, Y + 1.1], [X + 0.7, Y + 2.3], [X + 0.1, Y + 3.5]], 0.4, 0.1, '#cdbb92', z + 0.3, {}, 9);
      l.px((p) => { p(X - 0.1, Y + 0.3, '#3a2620', 0.62, 0.62); p(X + 0.9, Y + 0.3, '#3a2620', 0.5, 0.62); p(X + 0.1, Y + 0.12, '#ff6a2a', 0.25, 0.25); p(X + 1.05, Y + 0.12, '#ff6a2a', 0.2, 0.25); for (let k = 0; k < 4; k++) p(X + 0.2 + k * 0.3, Y - 1.25, '#3a2620', u, 0.35); }); }
    if (!P.giro) for (let k = 0; k < 4; k++) { const X = cad[0] - 1.9 - k * 1.35, Y = cad[1] - 0.1 - k * 0.95; l.tri([X - 0.55, Y - 0.4], [X + 0.55, Y], [X - 0.75, Y + 1.7 - k * 0.2], k % 2 ? '#e05a3a' : '#c8402c', -0.6, 0.5); }
    // corona de tres pisos con joyas y cuernos dorados
    l.curva([[x - 1.8, y + 1.5], [x - 0.3, y + 2.1], [x + 1.3, y + 1.7]], 0.55, 0.5, O, 3, {}, 9); for (const [q, h] of [[-1.8, 2], [-0.9, 2.9], [0, 3.6], [0.9, 2.5]] as const) { l.tri([x + q - 0.5, y + 1.7], [x + q + 0.5, y + 1.9], [x + q - 0.25, y + 1.9 + h], O, 3.1, 0.7); l.bola(x + q - 0.25, y + 1.9 + h, 0.22, '#5af0c8', 3.4); }
    l.curva([[x - 0.9, y + 1], [x - 3.3, y + 1.4], [x - 3.9, y + 3.9], [x - 2.7, y + 5.2]], 0.72, 0.12, H, 2.7, {}, 14); for (const q of [0.25, 0.42]) l.bola(x - 0.9 - q * 6, y + 1.1 + q * 1.6, 0.62, O, 2.9);
    l.px((p) => { // joyas, cicatriz del ojo, colmillos y tachuelas
      for (const [q, c] of [[-1.35, '#e8402e'], [-0.35, '#5af0c8'], [0.65, '#e8402e']] as const) { p(x + q - u, y + 2.3, '#7a5418', 0.6, 0.6); p(x + q, y + 2.2, c, 0.38, 0.38); p(x + q, y + 2.2, '#ffffff', u, u); }
      p(x + 1.7, y + 1.5, '#e8a898', u, 1.9); p(x + 1.6, y + 0.9, '#e8a898', 0.38, u);
      for (const q of [1.7, 2.6]) p(x + q, y - 0.9, '#fff8e4', 0.3, 1.05); if (P.grito) p(x + 1.5, y - 1.5, '#ff9a4a', 1.6, 0.25);
      for (let k = 0; k < 5; k++) { p(pec[0] - 1.1 + k * 0.62, pec[1] - 1.55, '#7a5418', 0.35, 0.35); p(pec[0] - 1.1 + k * 0.62, pec[1] - 1.55, '#ffe898', 0.2, 0.2); }
      p(pec[0] - 0.1, pec[1] + 0.3, '#7a5418', 1.15, 1.15); p(pec[0] + 0.05, pec[1] + 0.15, '#5af0c8', 0.85, 0.85); p(pec[0] + 0.05, pec[1] + 0.15, '#e8fff8', 0.38, 0.25);
    });
  } };
let reyS: HTMLCanvasElement[] | null = null;
export const figuraReySaurio = (otra = false) => (reyS = (!otra && reyS) || figura((a, i) => conEscala(1, 8, () => dibujarSaurio(REY_SAURIO, a, i)), 'alabarda', [20, 18], 9, 8, otra ? '' : 'rey'));

const mezcla = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
/** lo que distingue a cada clan, además del color de la piel */
const DE_CLAN: Record<string, Partial<TrajeSaurio>> = {
  barro: { cresta: 'aleta', tela: '#5a4424', rayas: true }, colmillo: { cresta: 'puas', collar: '#f4e8cc', tela: '#4a2420' }, ceniza: { cresta: 'llamas', tela: '#7a3420', luz: '#ffa040' }, escarcha: { cresta: 'cristales', crestaCol: '#d8f4ff', tela: '#e4f0f8', hoja: '#c8f0ff' },
  pantano: { cresta: 'gola', crestaCol: '#c0d860', tela: '#4a5a2a', rayas: true }, hueso: { casco: 'craneo', equipo: 'hueso', cresta: 'nada', hoja: '#f0e6cc', tela: '#5a4a3a' }, tormenta: { cresta: 'plumas', crestaCol: '#f2e05a', tela: '#34305a', hoja: '#fff4a0' },
  engranaje: { casco: 'gafas', equipo: 'placas', metal: '#c8943c', cresta: 'puas', crestaCol: '#8a94a0', hombrera: '#b8863a' }, humo: { casco: 'capucha', cresta: 'nada', tela: '#a83028', luz: '#ff7a40' }, eter: { cresta: 'cristales', crestaCol: '#8af0ff', luz: '#7af0ff', tela: '#3a2470', hoja: '#a8f4ff' },
};
/** El enemigo de un clan: su papel dice el cuerpo y el arma; el clan, la piel, la cresta y los adornos. */
export function trajeClan(clan: Clan, papel: Papel): TrajeSaurio {
  const b = SAURIOS[papel.base === 'raptor' ? 'saqueador' : papel.base], c = DE_CLAN[clan.id] ?? {}, piel = mezcla(clan.color, b.piel, 0.22), t: TrajeSaurio = { ...b, ...c, piel, vientre: mezcla(tono(clan.color, 0.45), b.vientre, 0.4), crestaCol: c.crestaCol ?? clan.adorno, pintura: clan.adorno };
  switch (papel.id) {
    case 'escudero': return { ...t, arma: 'lanza', escudo: clan.era >= 4 ? 'metal' : clan.id === 'hueso' ? 'hueso' : 'tablas', escudoCol: mezcla(clan.color, '#8a5e34', 0.45), escudoBorde: clan.adorno, equipo: t.equipo === 'taparrabos' ? 'cuero' : t.equipo };
    case 'berserker': return { ...t, arma: 'hacha', escudo: undefined, casco: c.casco === 'craneo' ? 'craneo' : undefined, cresta: c.cresta === 'nada' ? 'puas' : t.cresta, cuerpo: 1.12, equipo: 'taparrabos', rayas: true, hombrera: undefined };
    case 'tirador': return { ...t, arma: clan.era >= 4 ? 'mosquete' : 'ballesta', espalda: 'carcaj' };
    case 'jinete': return { ...t, arma: 'lanza', espalda: undefined };
    case 'coloso': return { ...t, cuerpo: 1.26, escudo: undefined, arma: clan.era >= 4 ? 'martillo' : 'garrote', equipo: clan.era >= 3 ? 'placas' : 'hueso', metal: c.metal ?? mezcla(clan.adorno, '#8a929e', 0.6), hombrera: clan.adorno };
    case 'caudillo': return { ...t, cuerpo: 1.14, casco: 'corona', cresta: t.cresta === 'nada' ? 'cuernos' : t.cresta, equipo: 'placas', metal: mezcla(clan.adorno, '#b89048', 0.55), capa: tono(clan.color, -0.35), hombrera: clan.adorno };
    case 'chaman': return { ...t, equipo: 'tunica', tela: c.tela ?? b.tela, luz: c.luz ?? clan.adorno, casco: undefined, cresta: t.cresta === 'nada' ? 'plumas' : t.cresta };
    default: return t;
  }
}
const clanes = new Map<string, HTMLCanvasElement[]>();
export function figuraClan(clan: Clan, papel: Papel, otra = false): HTMLCanvasElement[] {
  const k = clan.id + ':' + papel.id; let f = clanes.get(k); if (f && !otra) return f;
  const t = trajeClan(clan, papel);
  f = papel.base === 'raptor' ? figuraMontada({ bicho: { clase: 'raptor', piel: tono(t.piel, papel.id === 'jinete' ? -0.12 : 0.04), vientre: t.vientre, ojo: '#ffd040', cresta: clan.adorno, rayas: true, silla: papel.id === 'jinete' ? t.tela : undefined, borde: clan.adorno }, saurio: papel.id === 'jinete' ? t : undefined }, otra ? '' : 'c:' + k) : figuraSaurio(t, otra ? '' : 'c:' + k);
  clanes.set(k, f); return f;
}
/** Pone en `spriteU` las figuras nuevas (se dibujan la primera vez que alguien las mira). */
export function vestir(sprites: Record<string, HTMLCanvasElement[]>, horda: Record<string, { pal: { G: string; e: string; L: string }; arma: Parameters<typeof trajeHorda>[2] }>) {
  const pon = (t: string, f: (n: string) => HTMLCanvasElement[]) => { const n = 'u:' + t; CON_NOMBRE.add(n); perezosa(sprites, t, () => f(n)); };
  for (const t in HUMANOS) pon(t, (n) => figuraHumana(HUMANOS[t], n));
  for (const t in SAURIOS) pon(t, (n) => figuraSaurio(SAURIOS[t], n));
  for (const t in horda) if (!SAURIOS[t] && !MONTADOS[t]) pon(t, (n) => figuraSaurio(trajeHorda(t, horda[t].pal, horda[t].arma), n));
  for (const t in BRUTOS) pon(t, (n) => figuraBruta(BRUTOS[t], n));
  for (const t in BICHOS) pon(t, (n) => figuraBicho(BICHOS[t], n));
  for (const L of [MAQUINAS_FIG, BARCOS_FIG]) for (const t in L) { const b = L[t], ch = CHIMENEAS_U as Record<string, [number, number][]>; pon(t, (n) => figuraMaquina(t, b, n)); if (b.humo) ch[t] = b.humo.map(([x, y]) => [b.W / 2 + x, b.H - y - 1]); else delete ch[t]; }
  for (const t in FIERAS) pon(t, (n) => figuraFiera(FIERAS[t], n));
  for (const t in MONTADOS) pon(t, (n) => figuraMontada(MONTADOS[t], n));
}
