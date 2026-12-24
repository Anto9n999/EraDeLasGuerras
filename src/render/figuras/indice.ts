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
import { ZF, sinHundir } from './lapiz';
import type { Clan, Papel } from '../../juego/hordas';

type Dibuja = (a: Anim, i: number) => HTMLCanvasElement;
/** golpe blanco y tinte rojo al recibir daño; el caído, apagado */
function tinte(c: HTMLCanvasElement, f: (r: number, g: number, b: number) => [number, number, number]) {
  const g = c.getContext('2d', { willReadFrequently: true })!, im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let k = 0; k < d.length; k += 4) if (d[k + 3]) [d[k], d[k + 1], d[k + 2]] = f(d[k], d[k + 1], d[k + 2]);
  g.putImageData(im, 0, 0); return c;
}
/** la estela de siempre (animar.ts), a la medida de estas figuras: un arco de barrido o tres rayas, solo donde no hay dibujo */
function estela(c: HTMLCanvasElement, arma: Arma, alto: number) {
  const mj = MANEJO[arma], w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true })!, im = g.getImageData(0, 0, w, h), d = im.data, cx = w / 2 + 2 * ZF, hy = h - alto * ZF;
  const pon = (x: number, y: number, f: number) => { x = Math.round(x); y = Math.round(y); if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) return; const k = (y * w + x) * 4; if (d[k + 3]) return; d[k] = 255; d[k + 1] = 250; d[k + 2] = 225; d[k + 3] = Math.round(120 + 110 * f); };
  if (mj === 'filo' || mj === 'mazo') { const R = (mj === 'filo' ? 9.6 : 9) * ZF; for (let t = 0; t <= 1; t += 0.008) { const an = -Math.PI * 0.46 + Math.PI * 0.42 * t, f = Math.sin(Math.PI * t) * (0.35 + t * 0.65), n = Math.max(1, Math.round(f * 5)); for (let q = 0; q < n; q++) pon(cx + Math.cos(an) * (R - q), hy + Math.sin(an) * (R - q), f); } }
  else if (mj === 'asta' || mj === 'punos') for (const [dy, l] of [[-3, 5], [2, 7], [5, 4]] as const) for (let x = 0; x < l * ZF; x++) pon(cx + 5 * ZF + x, hy + dy, 1 - x / (l * ZF));
  else return c;
  g.putImageData(im, 0, 0); return c;
}
const clave = (a: Anim) => (a === 'estocada' || a === 'mazazo' || a === 'embestida' || a === 'disparo' ? 'ataque' : a);
/** Los dos dibujos base (quieto y respirando) con todas sus poses detrás. */
export function figura(dib: Dibuja, arma: Arma, vis: [number, number], alto = 8): HTMLCanvasElement[] {
  const m = new Map<string, HTMLCanvasElement>();
  const de: Dibuja = (a0, i) => {
    const a = clave(a0), f = a === 'andar' ? Math.floor(i * 2) / 2 : Math.floor(i), k = a + f; let c = m.get(k); if (c) return c;
    if (a === 'reposo' && f % 2) c = de(a, f - 1); // respira en dos tiempos
    else {
      c = marcarVis(sinHundir(() => dib(a, a === 'muerte' && f === 3 ? 2 : f)), vis);
      if (a === 'ataque' && f === 1) estela(c, arma, alto);
      if (a === 'herido') tinte(c, f ? (r, g, b) => [Math.min(255, r * 0.8 + 70), g * 0.7, b * 0.7] : () => [255, 255, 255]);
      if (a === 'muerte' && f === 3) tinte(c, (r, g, b) => [r * 0.7, g * 0.62, b * 0.62]);
    }
    m.set(k, c); return c;
  };
  const copia = (o: HTMLCanvasElement) => { const c = document.createElement('canvas'); c.width = o.width; c.height = o.height; c.getContext('2d')!.drawImage(o, 0, 0); return hereda(o, c); };
  // el primero no puede ser el mismo lienzo que devuelve «reposo»: quien lo recolorea lo guarda por lienzo
  return [conPoses(copia(de('reposo', 0)), de), conPoses(copia(de('reposo', 2)), de)];
}
export const figuraHumana = (t: Traje) => figura((a, i) => dibujarHumano(t, a, i), t.arma, [16, 16]);
export const figuraSaurio = (t: TrajeSaurio) => figura((a, i) => dibujarSaurio(t, a, i), t.arma, [17, 17]);
export const figuraMontada = (t: TrajeMontado) => { const j = t.jinete ?? t.saurio, r = t.bicho.clase === 'raptor'; return figura((a, i) => dibujarMontado(t, a, i), j ? j.arma : 'ninguna', [22, j ? (r ? 20 : 21) : 15], j ? 13 : 9); };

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
export function figuraClan(clan: Clan, papel: Papel): HTMLCanvasElement[] {
  const k = clan.id + ':' + papel.id; let f = clanes.get(k); if (f) return f;
  const t = trajeClan(clan, papel);
  f = papel.base === 'raptor' ? figuraMontada({ bicho: { clase: 'raptor', piel: tono(t.piel, papel.id === 'jinete' ? -0.12 : 0.04), vientre: t.vientre, ojo: '#ffd040', cresta: clan.adorno, rayas: true, silla: papel.id === 'jinete' ? t.tela : undefined, borde: clan.adorno }, saurio: papel.id === 'jinete' ? t : undefined }) : figuraSaurio(t);
  clanes.set(k, f); return f;
}
/** Pone en `spriteU` las figuras nuevas (se dibujan la primera vez que alguien las mira). */
export function vestir(sprites: Record<string, HTMLCanvasElement[]>, horda: Record<string, { pal: { G: string; e: string; L: string }; arma: Parameters<typeof trajeHorda>[2] }>) {
  for (const t in HUMANOS) perezosa(sprites, t, () => figuraHumana(HUMANOS[t]));
  for (const t in SAURIOS) perezosa(sprites, t, () => figuraSaurio(SAURIOS[t]));
  for (const t in horda) if (!SAURIOS[t] && !MONTADOS[t]) perezosa(sprites, t, () => figuraSaurio(trajeHorda(t, horda[t].pal, horda[t].arma)));
  for (const t in MONTADOS) perezosa(sprites, t, () => figuraMontada(MONTADOS[t]));
}
