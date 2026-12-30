// Pixel art de tropas, saurios y campamentos.
import { DIB_BP } from './bestiarioPolar';
import { PINCEL_BP } from './humanoidesPolar';
import { NOCTURNOS_HD } from './nocturnosHD';
import { BESTIAS_HD, mamut } from './bestiasHD';
import { IDS_BP } from '../juego/bestiarioPolar';
import { spritesDragonCaldera } from './dragonCaldera';
import { spritesBestiasArcanas } from './bestiasArcanas';
import { spritesBestiasNorte, krakenFr as krakenNuevo, ponerJinete, buhoFr } from './bestiasNorte';
import * as HN from '../juego/hordaNueva';
import * as ASL from '../juego/asaltadores';
import * as EJS from '../juego/ejercitos';
import { crearMaquinas } from './maquinas';
import { crearBarcosEnemigos } from './barcosEnemigos';
import { arte, lienzo } from './sprites';
import type { TipoU } from '../juego/combate';
import { ESPECIES_NUEVAS } from '../juego/bestias';
import * as CD from '../juego/caballeriaDino';
import { marcarArma } from './animar';
import { vestir } from './figuras/indice';
import { FICHAS_BESTIAS, dosFotogramas, variar, colorHuevoNuevo, tono, conCuerpo, type Dib } from './criaturas';
import { dosHD, sinMotas } from './cuerpos';
import { perezosa, an, al, densidad, hereda } from './hd';
/** v0.99.38: completa la paleta de un saurio (luz, dientes y cresta) a partir de su color. */
const pS = (p: Record<string, string>): Record<string, string> => ({ l: tono(p.G, 0.28), d: "#f0e8d0", K: p.e, ...p });

const SOLDADO = [
  '................', '.....oooooo.....', '....oHHHHHHo....', '....oHhhhhHo....', '....osssssso....',
  '....oseesseo....', '....osssssso....', '.....oooooo.....', '...oCCCCCCCCo...', '...oCcCCCCcCo...',
  '...osCCCCCCso...', '....oCCCCCCo....', '....oBBBBBBo....', '....obbo.obbo...', '....obbo.obbo...', '.....oo...oo....',
];
const RAPTOR = [
  '...........ooo..', '..........oGGGo.', '.........oGGeGGo', '.........oGGGooo', '........oGGGo...',
  'oo.....oGGGGo...', 'oGoo..oGGGGGo...', '.oGGooGGGGGGo...', '..oGGGGGGGGGo...', '...ooGGGGGGo....',
  '.....oGGoGGo....', '.....oGo.oGo....', '....oGo..oGo....', '....oo..ooo.....',
];
/** v0.99.38: saurio de la horda redibujado (perfil con hocico, dientes, cresta, luz y sombra). Mismo tamaño: las armas encajan igual. */
const SAURIO = [
  '.......oo.o.....',
  '......oKoKoo....',
  '.....oGlllGoo...',
  '.....oGlGGGGGoo.',
  '.....oGGeoGGGGGo',
  '.....ogGGGGdgdgo',
  '......oggGooooo.',
  '.....oGGGGo.....',
  '...ooGlGGGGoo...',
  '..ogGlGLLGGgGo..',
  '.ogo.oGLLGooGGo.',
  'og..oGGLLGGo.oo.',
  'o..ogGGooGGgo...',
  '...ogGo..oGGo...',
  '..ogGo....oGo...',
  '..ooo....oooo...',
];
const P_BASE = { o: '#2a1c14', s: '#f0c8a0', e: '#2a1c14', B: '#5a3a22', b: '#4a3020' };
const P_LANCERO = { ...P_BASE, H: '#8f969f', h: '#c4c9d0', C: '#b8322e', c: '#82201e' };
const P_HONDERO = { ...P_BASE, H: '#7d5230', h: '#a8743e', C: '#3f7a4a', c: '#2b5a34' };
const P_RAPTOR_SALVAJE = { o: '#1f2a12', G: '#6a8f3a', e: '#f2c230' };
const P_RAPTOR_MONTURA = { o: '#2a1c14', G: '#c08a50', e: '#2a1c14' };
const P_SAURIO = { o: '#1f2a12', G: '#5f8f3a', g: '#3f6a2a', e: '#e0562a', L: '#c9c46a' };
const P_LANZADOR = { o: '#22200f', G: '#8a8a3a', g: '#64642a', e: '#e0562a', L: '#d6c88a' };
const P_JEFE = { o: '#200a14', G: '#8a3a5a', g: '#5e2440', e: '#f2c230', L: '#e0a0a0' };

/** sprite[tipo][frame] (mirando a la derecha) */
export const spriteU = {} as Record<TipoU, HTMLCanvasElement[]>;
export let tienda: HTMLCanvasElement;

function conArma(base: HTMLCanvasElement, dib: (ctx: CanvasRenderingContext2D) => void, w = 16, h = 16) {
  const { c, ctx } = lienzo(w, h);
  ctx.drawImage(base, 0, 0);
  const antes = ctx.getImageData(0, 0, w, h).data;
  dib(ctx);
  marcarArma(c, antes, Math.round(w * 0.56)); // v0.99.282: el arma se anima como pieza propia
  return c;
}
const R = (ctx: CanvasRenderingContext2D, col: string, x: number, y: number, w: number, h: number) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
function engranajePeq(ctx: CanvasRenderingContext2D, x: number, y: number) { R(ctx, '#2a1c14', x - 1, y - 1, 3, 3); R(ctx, '#f2c230', x, y, 1, 1); }
/** v0.99.38: saurio armado: brazo estirado hacia delante (hasta x=15) y el arma en la mano, fuera de la cabeza. */
function saurioArmado(pal: Record<string, string>, dib: (ctx: CanvasRenderingContext2D) => void, w = 19, h = 16) {
  const p = pS(pal);
  return conArma(arte(SAURIO, p), (ctx) => { R(ctx, p.o, 13, 9, 3, 3); R(ctx, p.G, 13, 10, 3, 1); R(ctx, p.l, 13, 10, 1, 1); dib(ctx); }, w, h);
}
/** v0.99.123: armas de los soldados de los reinos NPC (en la mano, a la derecha del cuerpo). */
const ARMAS_EJ: Record<EJS.ArmaEj, (ctx: CanvasRenderingContext2D) => void> = {
  lanza: (c) => { R(c, '#5a3a22', 14, 1, 1, 14); R(c, '#d8dce0', 13, 0, 3, 2); },
  alabarda: (c) => { R(c, '#5a3a22', 14, 1, 1, 14); R(c, '#d8dce0', 12, 1, 4, 3); R(c, '#2a1c14', 15, 0, 1, 1); },
  ballesta: (c) => { R(c, '#5a3a22', 11, 9, 5, 1); R(c, '#2a1c14', 15, 7, 1, 5); R(c, '#d8dce0', 12, 8, 3, 1); },
  arco: (c) => { R(c, '#7a5a2a', 14, 4, 1, 10); R(c, '#7a5a2a', 13, 3, 1, 1); R(c, '#7a5a2a', 13, 14, 1, 1); R(c, '#e8e4d8', 13, 4, 1, 10); },
  espada: (c) => { R(c, '#d8dce0', 14, 2, 1, 8); R(c, '#f2c230', 13, 9, 3, 1); R(c, '#5a3a22', 14, 10, 1, 2); },
  alfanje: (c) => { R(c, '#d8dce0', 13, 4, 1, 6); R(c, '#d8dce0', 14, 3, 1, 3); R(c, '#2a1c14', 12, 10, 3, 1); },
  arpon: (c) => { R(c, '#5a3a22', 9, 8, 7, 1); R(c, '#d8dce0', 15, 7, 1, 3); R(c, '#f2e040', 14, 7, 1, 1); },
  mosquete: (c) => { R(c, '#5a3a22', 8, 9, 5, 2); R(c, '#3a3a42', 12, 8, 4, 1); R(c, '#c8963a', 9, 9, 1, 1); },
  pistola: (c) => { R(c, '#3a3a42', 13, 9, 3, 1); R(c, '#5a3a22', 13, 10, 1, 2); R(c, '#d8dce0', 2, 6, 1, 7); },
  baculo: (c) => { R(c, '#7a5a2a', 14, 0, 1, 16); R(c, '#4a9a6a', 13, 0, 3, 1); },
  hacha: (c) => { R(c, '#5a3a22', 14, 4, 1, 10); R(c, '#a8b0b8', 12, 3, 3, 3); R(c, '#2a1c14', 12, 6, 1, 1); },
  maza: (c) => { R(c, '#5a3a22', 14, 6, 1, 8); R(c, '#4a4a52', 13, 3, 3, 3); R(c, '#ff6a2a', 14, 4, 1, 1); },
  antorcha: (c) => { R(c, '#5a3a22', 14, 6, 1, 7); R(c, '#ff6a2a', 13, 3, 3, 3); R(c, '#ffe040', 14, 3, 1, 2); },
  escudo: (c) => { R(c, '#2a1c14', 9, 7, 7, 8); R(c, '#9ab0d0', 10, 8, 5, 6); R(c, '#e8e4d8', 12, 9, 1, 4); R(c, '#e8e4d8', 11, 10, 3, 1); },
  llave: (c) => { R(c, '#c8963a', 14, 4, 1, 9); R(c, '#c8963a', 13, 2, 3, 2); R(c, '#2a1c14', 14, 2, 1, 1); },
  daga: (c) => { R(c, '#bfa8ff', 14, 7, 1, 3); R(c, '#2a1c14', 13, 10, 3, 1); R(c, '#ffffff', 14, 7, 1, 1); },
  jabalina: (c) => { R(c, '#5a3a22', 13, 2, 1, 11); R(c, '#4a4a52', 13, 0, 1, 2); R(c, '#4a4a52', 15, 4, 1, 9); },
  bomba: (c) => { R(c, '#1a1a14', 12, 8, 4, 4); R(c, '#4a4a3a', 13, 9, 1, 1); R(c, '#ff9a3c', 14, 6, 1, 2); R(c, '#ffe040', 15, 5, 1, 1); },
};
/** v0.99.123: soldado de un reino NPC: el soldado de siempre con su uniforme, arma, cresta, capa o montura. */
function soldadoEj(a: EJS.Aspecto): HTMLCanvasElement {
  const pal = { ...P_BASE, H: a.H, h: a.h, C: a.C, c: a.c, ...(a.B ? { B: a.B } : {}), ...(a.s ? { s: a.s } : {}), ...(a.robot ? { e: '#ff9a3c' } : {}) };
  const base = conArma(arte(SOLDADO, pal), (ctx) => {
    if (a.capa) R(ctx, a.capa, 2, 8, 2, 7);
    if (a.cresta) { R(ctx, a.cresta, 6, 0, 4, 1); R(ctx, a.cresta, 7, 1, 2, 1); }
    if (a.robot) { R(ctx, '#ff9a3c', 7, 9, 2, 2); R(ctx, '#4a4a52', 11, 1, 1, 2); }
    if (a.topo) { // v0.99.327: topo-reptil-hormiga: antenas, hocico rosado de topo, ojillos rojos, cola de reptil y garras claras
      R(ctx, '#1e1410', 5, 0, 1, 2); R(ctx, '#1e1410', 10, 0, 1, 2); R(ctx, '#e8a23a', 4, 0, 1, 1); R(ctx, '#e8a23a', 11, 0, 1, 1);
      R(ctx, '#1e1410', 11, 5, 3, 2); R(ctx, '#e89a9a', 11, 5, 2, 1); R(ctx, '#c06a6a', 13, 5, 1, 1);
      R(ctx, '#ff3a2a', 6, 5, 1, 1); R(ctx, '#ff3a2a', 9, 5, 1, 1);
      R(ctx, '#1e1410', 0, 12, 4, 2); R(ctx, a.s ?? '#6a5040', 1, 12, 3, 1); R(ctx, '#1e1410', 0, 14, 1, 1);
      R(ctx, '#e8dcc0', 3, 11, 1, 1); R(ctx, '#e8dcc0', 12, 11, 1, 1);
    }
    ARMAS_EJ[a.arma](ctx);
  });
  if (!a.montura) return base;
  const { c, ctx } = lienzo(22, 20);
  // caballo de perfil y el jinete encima (sin piernas)
  R(ctx, '#2a1c14', 3, 11, 15, 6); R(ctx, a.montura, 4, 12, 13, 4); R(ctx, '#2a1c14', 15, 7, 6, 5); R(ctx, a.montura, 16, 8, 4, 3); R(ctx, '#2a1c14', 19, 9, 1, 1);
  R(ctx, '#2a1c14', 2, 11, 2, 4); for (const x of [5, 8, 13, 16]) R(ctx, '#2a1c14', x, 16, 2, 4); R(ctx, a.c, 6, 12, 8, 2);
  ctx.drawImage(base, 0, 0, 16, 13, 3, 0, 16, 13);
  return c;
}
const subir = (c: HTMLCanvasElement) => { const { c: o, ctx } = lienzo(c.width, c.height); ctx.drawImage(c, 0, -1); return o; };

export function crearUnidades() {
  const lancero = conArma(arte(SOLDADO, P_LANCERO), (ctx) => { R(ctx, '#5a3a22', 13, 2, 1, 13); R(ctx, '#d6dce4', 12, 0, 3, 2); R(ctx, '#d6dce4', 13, 0, 1, 3); });
  const hondero = conArma(arte(SOLDADO, P_HONDERO), (ctx) => { R(ctx, '#5a3a22', 12, 9, 1, 3); R(ctx, '#5a3a22', 13, 7, 1, 2); R(ctx, '#8a7f72', 13, 6, 2, 2); });
  const montura = arte(RAPTOR, P_RAPTOR_MONTURA);
  const jinete = (() => {
    const { c, ctx } = lienzo(16, 18);
    ctx.drawImage(montura, 0, 4);
    R(ctx, '#2a1c14', 5, 0, 5, 9); R(ctx, '#f0c8a0', 6, 1, 3, 2); R(ctx, '#8f969f', 6, 0, 3, 1); R(ctx, '#b8322e', 6, 3, 3, 5);
    R(ctx, '#5a3a22', 10, 0, 1, 8); R(ctx, '#d6dce4', 10, 0, 1, 1); R(ctx, '#7d5230', 4, 9, 7, 2);
    return c;
  })();
  const saqueador = saurioArmado(P_SAURIO, (ctx) => { R(ctx, '#2a1c14', 15, 4, 3, 10); R(ctx, '#6a4a2a', 16, 8, 1, 6); R(ctx, '#8a7f72', 16, 5, 1, 3); R(ctx, '#c4beb4', 16, 5, 1, 1); R(ctx, '#d6dce4', 15, 6, 1, 1); R(ctx, '#d6dce4', 17, 6, 1, 1); }); // maza con pinchos
  const lanzador = saurioArmado(P_LANZADOR, (ctx) => { R(ctx, '#5a3a22', 16, 2, 1, 14); R(ctx, '#2a1c14', 15, 0, 3, 3); R(ctx, '#c4c9d0', 16, 0, 1, 3); R(ctx, '#b8322e', 15, 4, 1, 2); }); // jabalina con plumas
  const raptor = arte(RAPTOR, P_RAPTOR_SALVAJE);
  const jefe = saurioArmado(P_JEFE, (ctx) => { R(ctx, '#2a1c14', 6, 0, 6, 2); R(ctx, '#f2c230', 7, 0, 1, 2); R(ctx, '#f2c230', 9, 0, 1, 2); R(ctx, '#f2c230', 6, 1, 5, 1); R(ctx, '#ff4a2a', 8, 1, 1, 1); R(ctx, '#3a3229', 16, 3, 1, 12); R(ctx, '#2a1c14', 17, 2, 3, 6); R(ctx, '#c4c9d0', 17, 3, 2, 4); R(ctx, '#f0f4f8', 17, 3, 1, 1); }, 20); // corona y hacha
  // v0.99.8: especialistas de asedio de la horda
  const escalador = (() => { // saurio con una escala de madera a la espalda
    const base = arte(SAURIO, pS(P_SAURIO)), { c, ctx } = lienzo(base.width + 3, base.height + 3);
    R(ctx, '#4a2e18', 0, 0, 1, base.height + 3); R(ctx, '#4a2e18', 3, 0, 1, base.height + 3);
    for (let y = 1; y < base.height + 2; y += 3) R(ctx, '#b08850', 1, y, 2, 1);
    ctx.drawImage(base, 3, 3);
    R(ctx, '#3a3229', 18, 13, 1, 5); R(ctx, '#8a7f72', 17, 12, 2, 2); // garfio
    return c;
  })();
  const globo = (() => { // globo de pieles cosidas con un cesto de mimbre y dos saurios dentro
    const { c, ctx } = lienzo(20, 26);
    ctx.fillStyle = '#2a1c14'; ctx.beginPath(); ctx.ellipse(10, 8, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9a6a3a'; ctx.beginPath(); ctx.ellipse(10, 8, 8, 7, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#c89a5a', 4, 3, 3, 9); R(ctx, '#7a4a24', 9, 1, 2, 14); R(ctx, '#c89a5a', 13, 3, 2, 9); // gajos de piel
    R(ctx, '#e0c08a', 5, 4, 1, 3); R(ctx, '#2a1c14', 6, 9, 1, 1); R(ctx, '#2a1c14', 13, 6, 1, 1); // costuras
    R(ctx, '#b8322e', 7, 14, 6, 1); // banda del clan
    R(ctx, '#2a1c14', 5, 15, 1, 5); R(ctx, '#2a1c14', 14, 15, 1, 5); // cuerdas
    R(ctx, '#2a1c14', 5, 19, 10, 6); R(ctx, '#a8804a', 6, 20, 8, 4); R(ctx, '#7a5a2a', 6, 22, 8, 1); // cesto
    R(ctx, '#4f7a3a', 7, 17, 2, 3); R(ctx, '#4f7a3a', 11, 17, 2, 3); R(ctx, '#ff4a2a', 7, 17, 1, 1); R(ctx, '#ff4a2a', 12, 17, 1, 1); // saurios asomando
    R(ctx, '#ff9a3c', 9, 15, 2, 2); R(ctx, '#fff0a0', 9, 16, 1, 1); // brasero que lo hincha
    return c;
  })();
  const aeronave = (() => { // aeronave de vapor de la horda: tela engrasada, cuadernas y una góndola de hierro
    const { c, ctx } = lienzo(28, 20);
    ctx.fillStyle = '#1a1410'; ctx.beginPath(); ctx.ellipse(14, 6, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.ellipse(14, 6, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#7a6a52', 4, 3, 20, 1); for (let x = 5; x < 24; x += 4) R(ctx, '#2a1c14', x, 2, 1, 8); // cuadernas
    R(ctx, '#b8322e', 12, 1, 3, 10); R(ctx, '#2a1c14', 0, 3, 3, 6); R(ctx, '#b8322e', 0, 4, 2, 4); // banda y timón
    R(ctx, '#2a1c14', 8, 12, 12, 6); R(ctx, '#4a4a52', 9, 12, 10, 5); R(ctx, '#ff9a3c', 10, 13, 1, 1); R(ctx, '#ff9a3c', 13, 13, 1, 1); R(ctx, '#ff9a3c', 16, 13, 1, 1); // góndola con ojos de buey
    R(ctx, '#8a7f72', 20, 13, 4, 2); R(ctx, '#d9d3c9', 23, 12, 1, 1); // chimenea
    R(ctx, '#2a1c14', 9, 11, 1, 2); R(ctx, '#2a1c14', 18, 11, 1, 2);
    return c;
  })();
  const arieteSa = (() => { // tronco con cabeza de hierro bajo un techo de pieles, sobre ruedas
    const { c, ctx } = lienzo(26, 16);
    R(ctx, '#2a1c14', 3, 1, 18, 7); R(ctx, '#9a6a3a', 4, 2, 16, 5); R(ctx, '#c89a5a', 5, 2, 14, 1); R(ctx, '#b8322e', 10, 3, 4, 2);
    R(ctx, '#2a1c14', 1, 9, 24, 3); R(ctx, '#6a4a2a', 2, 9, 22, 2); R(ctx, '#8a8a92', 22, 8, 4, 5); R(ctx, '#c4c9d0', 24, 9, 2, 3); // cabeza de hierro
    for (const x of [4, 12, 18]) { R(ctx, '#2a1c14', x, 12, 4, 4); R(ctx, '#7a5a2a', x + 1, 13, 2, 2); }
    return c;
  })();
  const torreAs = (() => { // torre de madera con ruedas, puente levadizo y un saurio arriba
    const { c, ctx } = lienzo(18, 30);
    R(ctx, '#2a1c14', 2, 4, 14, 22); R(ctx, '#7a5a30', 3, 5, 12, 20); for (const y of [9, 15, 21]) R(ctx, '#4a2e18', 3, y, 12, 1); R(ctx, '#4a2e18', 8, 5, 1, 20);
    R(ctx, '#2a1c14', 1, 1, 16, 4); R(ctx, '#b8322e', 2, 2, 14, 2); R(ctx, '#4f7a3a', 7, 0, 3, 3); R(ctx, '#ff4a2a', 8, 1, 1, 1);
    R(ctx, '#9a6a3a', 0, 10, 2, 8); R(ctx, '#2a1c14', 0, 10, 1, 8); // puente
    for (const x of [2, 11]) { R(ctx, '#2a1c14', x, 25, 5, 5); R(ctx, '#7a5a2a', x + 1, 26, 3, 3); }
    return c;
  })();
  spriteU.ariete_saurio = [arieteSa, subir(arieteSa)]; spriteU.torre_asedio = [torreAs, subir(torreAs)];
  for (const [t, sp] of [['escalador', escalador], ['globo_saurio', globo], ['aeronave_saurio', aeronave]] as [TipoU, HTMLCanvasElement][]) spriteU[t] = [sp, subir(sp)];
  // v0.99.12: bestiario nocturno y guardia de la ciudad
  const lamesombras = (() => { const { c, ctx } = lienzo(14, 10);
    ctx.fillStyle = '#0c0a14'; ctx.beginPath(); ctx.ellipse(7, 6, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241c34'; ctx.beginPath(); ctx.ellipse(7, 5, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#0c0a14', 1, 8, 2, 2); R(ctx, '#0c0a14', 11, 8, 2, 2); R(ctx, '#0c0a14', 6, 9, 2, 1);
    R(ctx, '#f2f06a', 4, 4, 2, 1); R(ctx, '#f2f06a', 8, 4, 2, 1); R(ctx, '#ffffff', 4, 4, 1, 1); R(ctx, '#ffffff', 8, 4, 1, 1); return c; })();
  const trepatejados = (() => { const { c, ctx } = lienzo(16, 12);
    R(ctx, '#0e0c10', 3, 4, 10, 4); R(ctx, '#2a2632', 4, 5, 8, 2); R(ctx, '#0e0c10', 12, 3, 4, 3); R(ctx, '#ff3a2a', 14, 4, 1, 1);
    R(ctx, '#0e0c10', 0, 6, 4, 1); R(ctx, '#0e0c10', 1, 7, 2, 1); // cola
    for (const x of [3, 6, 9, 11]) { R(ctx, '#0e0c10', x, 8, 1, 3); R(ctx, '#d8d0c0', x, 11, 1, 1); } // garras
    R(ctx, '#4a4058', 5, 4, 1, 1); R(ctx, '#4a4058', 8, 4, 1, 1); return c; })();
  const cambiapiel = (() => { const { c, ctx } = lienzo(12, 16);
    R(ctx, '#2a1c14', 3, 0, 6, 6); R(ctx, '#d8d0b8', 4, 1, 4, 4); R(ctx, '#9a1a1a', 4, 3, 1, 1); R(ctx, '#9a1a1a', 7, 3, 1, 1); R(ctx, '#2a1c14', 5, 5, 2, 1);
    R(ctx, '#2a1c14', 2, 6, 8, 7); R(ctx, '#7a6a5a', 3, 7, 6, 5); R(ctx, '#c8b89a', 3, 7, 2, 2); // piel de colono a medio quitar
    R(ctx, '#5a8a4a', 7, 8, 2, 4); R(ctx, '#2a1c14', 0, 7, 2, 5); R(ctx, '#2a1c14', 10, 7, 2, 5); R(ctx, '#d8d0c0', 0, 12, 1, 1); R(ctx, '#d8d0c0', 11, 12, 1, 1);
    R(ctx, '#2a1c14', 3, 13, 2, 3); R(ctx, '#2a1c14', 7, 13, 2, 3); return c; })();
  const acechador = (() => { const { c, ctx } = lienzo(26, 18);
    ctx.fillStyle = '#1a2014'; ctx.beginPath(); ctx.ellipse(12, 10, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a4a2a'; ctx.beginPath(); ctx.ellipse(12, 9, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#1a2014', 18, 5, 8, 6); R(ctx, '#3a4a2a', 19, 6, 6, 4); R(ctx, '#f2c230', 22, 6, 1, 1); R(ctx, '#e8e0d0', 20, 10, 1, 2); R(ctx, '#e8e0d0', 23, 10, 1, 2);
    for (const x of [5, 9, 13, 17]) R(ctx, '#5a6a3a', x, 4, 2, 2); // escamas del lomo
    for (const x of [4, 9, 14, 18]) R(ctx, '#1a2014', x, 14, 3, 4);
    R(ctx, '#2a4a3a', 2, 8, 3, 1); R(ctx, '#2a4a3a', 0, 9, 2, 1); return c; })();
  const guardia = conArma(arte(SOLDADO, { ...P_BASE, H: '#2a3a5a', h: '#4a5a8a', C: '#2f4a7a', c: '#1f3a66' }), (ctx) => { R(ctx, '#5a3a22', 12, 4, 1, 8); R(ctx, '#2a1c14', 11, 9, 3, 4); R(ctx, '#ffe08a', 12, 10, 1, 2); });
  // v0.99.19: Polilla de brasa (alas encendidas) y Bruma ciega (niebla con ojos)
  const polillaB = (() => { const { c, ctx } = lienzo(14, 10);
    R(ctx, '#ff7a1a', 0, 1, 5, 4); R(ctx, '#ffd04a', 1, 2, 3, 2); R(ctx, '#ff7a1a', 9, 1, 5, 4); R(ctx, '#ffd04a', 10, 2, 3, 2);
    R(ctx, '#c83a10', 1, 5, 4, 3); R(ctx, '#c83a10', 9, 5, 4, 3); R(ctx, '#ffe9a0', 2, 6, 1, 1); R(ctx, '#ffe9a0', 11, 6, 1, 1);
    R(ctx, '#2a1a10', 6, 2, 2, 7); R(ctx, '#4a3020', 6, 3, 2, 4); R(ctx, '#2a1a10', 5, 0, 1, 2); R(ctx, '#2a1a10', 8, 0, 1, 2); R(ctx, '#ff3a2a', 6, 2, 1, 1); R(ctx, '#ff3a2a', 7, 2, 1, 1); return c; })();
  const bruma = (() => { const { c, ctx } = lienzo(24, 16);
    for (const [x, y, rx, ry, col] of [[12, 10, 12, 6, 'rgba(150,160,170,0.55)'], [8, 7, 7, 5, 'rgba(180,188,196,0.6)'], [16, 7, 7, 5, 'rgba(180,188,196,0.6)'], [12, 5, 6, 4, 'rgba(210,214,220,0.65)']] as [number, number, number, number, string][]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
    R(ctx, '#1a1c24', 9, 6, 2, 2); R(ctx, '#1a1c24', 14, 6, 2, 2); R(ctx, '#9ae0ff', 9, 6, 1, 1); R(ctx, '#9ae0ff', 14, 6, 1, 1); return c; })();
  // v0.99.68: infiltrados desenmascarados
  const mimocofre = (() => { const { c, ctx } = lienzo(16, 14);
    R(ctx, '#2a1a0e', 1, 2, 14, 11); R(ctx, '#7a4a22', 2, 3, 12, 3); R(ctx, '#6a3a1a', 2, 9, 12, 3); R(ctx, '#c8902c', 2, 5, 12, 1); R(ctx, '#c8902c', 7, 9, 2, 2); // tapa y caja con herrajes
    R(ctx, '#5a0e14', 2, 6, 12, 3); R(ctx, '#e04a5a', 5, 7, 6, 2); // boca abierta con lengua
    for (const x of [2, 4, 6, 8, 10, 12]) { R(ctx, '#f0ead8', x, 6, 1, 1); R(ctx, '#f0ead8', x + 1, 8, 1, 1); } // dientes
    R(ctx, '#ffe04a', 4, 3, 1, 1); R(ctx, '#ffe04a', 11, 3, 1, 1); R(ctx, '#2a1a0e', 3, 13, 2, 1); R(ctx, '#2a1a0e', 11, 13, 2, 1); return c; })();
  const sosias = conArma(arte(SOLDADO, { ...P_BASE, H: '#2a3a5a', h: '#4a5a8a', C: '#3a2a4a', c: '#2a1a3a' }), (ctx) => { R(ctx, '#c8d8e8', 4, 1, 3, 3); R(ctx, '#ffffff', 5, 1, 1, 1); R(ctx, '#2a2a3a', 5, 2, 2, 1); R(ctx, '#8a9aaa', 4, 3, 1, 1); R(ctx, '#d8e0f0', 12, 3, 1, 8); R(ctx, '#ffffff', 12, 3, 1, 2); });
  const carcoma = (() => { const { c, ctx } = lienzo(14, 10);
    R(ctx, '#3a2414', 2, 3, 10, 5); R(ctx, '#6a4424', 3, 3, 8, 3); for (const x of [3, 6, 9]) R(ctx, '#2a180c', x, 4, 1, 2); // corteza
    R(ctx, '#3a2414', 11, 2, 3, 4); R(ctx, '#c8e04a', 12, 3, 1, 1); R(ctx, '#e8d8b0', 13, 5, 1, 1);
    for (const x of [2, 5, 8, 11]) { R(ctx, '#2a180c', x, 8, 1, 2); } R(ctx, '#8aa83a', 4, 2, 1, 1); R(ctx, '#8aa83a', 8, 2, 1, 1); return c; })();
  const ahogapozos = (() => { const { c, ctx } = lienzo(12, 16);
    ctx.fillStyle = 'rgba(70,140,170,0.85)'; ctx.beginPath(); ctx.ellipse(6, 9, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(140,210,230,0.7)'; ctx.beginPath(); ctx.ellipse(5, 6, 3, 3, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#0e2a3a', 3, 5, 2, 2); R(ctx, '#0e2a3a', 7, 5, 2, 2); R(ctx, '#d8fff0', 3, 5, 1, 1); R(ctx, '#d8fff0', 7, 5, 1, 1); R(ctx, '#0e2a3a', 4, 9, 4, 1);
    R(ctx, '#5ab0c8', 0, 8, 2, 4); R(ctx, '#5ab0c8', 10, 8, 2, 4); R(ctx, '#8ad83a', 2, 13, 1, 1); R(ctx, '#8ad83a', 8, 12, 1, 1); R(ctx, '#3a7a9a', 2, 15, 8, 1); return c; })();
  const usurpador = (() => { const { c, ctx } = lienzo(14, 20);
    R(ctx, '#f2c230', 4, 0, 6, 2); R(ctx, '#f2c230', 4, 0, 1, 3); R(ctx, '#f2c230', 9, 0, 1, 3); R(ctx, '#f2c230', 6, 0, 2, 1); // corona robada
    R(ctx, '#1a1020', 4, 2, 6, 5); R(ctx, '#3a2a4a', 5, 3, 4, 3); R(ctx, '#ff3a6a', 5, 4, 1, 1); R(ctx, '#ff3a6a', 8, 4, 1, 1);
    R(ctx, '#4a0e2a', 1, 7, 12, 11); R(ctx, '#7a1a3a', 3, 7, 8, 10); R(ctx, '#2a1020', 6, 7, 2, 11); R(ctx, '#f2c230', 3, 8, 8, 1); // capa
    R(ctx, '#f2c230', 0, 13, 2, 2); R(ctx, '#f2c230', 12, 13, 2, 2); R(ctx, '#1a1020', 4, 18, 2, 2); R(ctx, '#1a1020', 8, 18, 2, 2); return c; })();
  for (const [t, sp] of [['lamesombras', lamesombras], ['trepatejados', trepatejados], ['cambiapiel', cambiapiel], ['acechador', acechador], ['guardia', guardia], ['polilla', polillaB], ['bruma', bruma], ['mimocofre', mimocofre], ['sosias', sosias], ['carcoma', carcoma], ['ahogapozos', ahogapozos], ['usurpador', usurpador]] as [TipoU, HTMLCanvasElement][]) spriteU[t] = [sp, subir(sp)];
  // v0.99.38: acechador y trepatejados con el generador (patas que se mueven, ojos que brillan)
  perezosa(spriteU, 'acechador', () => dosHD({ f: 'cuad', w: 30, h: 16, c1: '#34442a', c2: '#6a7a4a', c3: '#c8d070', largo: 16, alto: 6, patas: 3, cab: 5, hocico: 5, cuello: 0, cola: 10, r: ['placas', 'dientes', 'ojo-grande', 'cola-larga'] }));
  perezosa(spriteU, 'trepatejados', () => dosHD({ f: 'cuad', w: 20, h: 13, c1: '#1c1a22', c2: '#3a3446', c3: '#ff3a2a', largo: 10, alto: 4, patas: 3, cab: 4, hocico: 2, cuello: 0, cola: 8, r: ['orejas', 'ojo-grande', 'cola-curva', 'pelaje'] }));
  // v0.99.69 / v0.99.70: CABALLERÍA DE DINOSAURIOS (caballeriaDino.ts). El dinosaurio sale del generador de criaturas y
  // encima se pinta su equipo: barda (tela, cuero, placas, oro, camuflaje…), silla con estribo, riendas hasta la cabeza
  // y un jinete detallado con el casco y el arma de su orden. Cada orden lleva además lo suyo (torre, cañón, estandarte…).
  {
    type M = Parameters<typeof dosFotogramas>[0];
    type Casco = 'yelmo' | 'capucha' | 'corona' | 'gafas' | 'morrion' | 'cuernos' | 'sombrero';
    type Barda = 'tela' | 'cuero' | 'placas' | 'oro' | 'camuflaje' | 'sombra' | 'escamas';
    interface Eq { m: M; metal: string; tela: string; trim: string; casco: Casco; barda: Barda; arma: 'lanza' | 'hacha' | 'arco' | 'daga' | 'estandarte' | 'arpon' | 'mosqueton' | 'ninguna'; extra?: 'puas' | 'torre' | 'canon' | 'troodon' | 'banderin' | 'carcaj' | 'cuernos_acero' }
    const g = (c1: string, c2: string, c3: string, d: Omit<M, 'c1' | 'c2' | 'c3'>): M => ({ c1, c2, c3, ...d } as M);
    const EQ: Record<CD.TipoDino, Eq> = {
      jinete_tirano: { m: g('#6a3a2a', '#c89a6a', '#f2c230', { f: 'bipedo', w: 40, h: 34, largo: 18, alto: 11, patas: 10, cab: 9, hocico: 6, cuello: 4, cola: 16, r: ['dientes', 'cresta'] }), metal: '#6a707c', tela: '#8a1a1a', trim: '#e0b040', casco: 'cuernos', barda: 'placas', arma: 'hacha', extra: 'puas' },
      flanqueador: { m: g('#5a6a8a', '#c8d0e0', '#e0402a', { f: 'bipedo', w: 26, h: 22, largo: 10, alto: 6, patas: 8, cab: 5, hocico: 4, cuello: 3, cola: 12, r: ['cresta', 'cola-larga', 'rayas'] }), metal: '#8a92a0', tela: '#2a5a2a', trim: '#c8b070', casco: 'capucha', barda: 'cuero', arma: 'lanza', extra: 'banderin' },
      rompedor: { m: g('#7a6a4a', '#c8b890', '#e8e0cc', { f: 'cuad', w: 40, h: 26, largo: 22, alto: 10, patas: 6, cab: 8, hocico: 3, cuello: 0, cola: 8, r: ['cuernos', 'placas'] }), metal: '#5a606c', tela: '#3a3a44', trim: '#a8b0b8', casco: 'yelmo', barda: 'placas', arma: 'hacha', extra: 'cuernos_acero' },
      guardia_alosaurio: { m: g('#8a3a2a', '#e0b080', '#f2c230', { f: 'bipedo', w: 36, h: 32, largo: 16, alto: 10, patas: 10, cab: 8, hocico: 5, cuello: 4, cola: 14, r: ['dientes', 'cresta', 'rayas'] }), metal: '#e0b040', tela: '#5a1a6a', trim: '#f2d060', casco: 'corona', barda: 'oro', arma: 'estandarte' },
      orden_cielo: { m: g('#3a7a9a', '#e8e0d0', '#e8402a', { f: 'ave', w: 36, h: 24, largo: 12, alto: 6, cab: 6, cuello: 3, patas: 3, cola: 3, r: ['vuela', 'alas-grandes', 'cresta-ave'] }), metal: '#a8b0b8', tela: '#2a4a7a', trim: '#e8e8f0', casco: 'gafas', barda: 'cuero', arma: 'lanza' },
      lomo_polvora: { m: g('#8a7a6a', '#b8a890', '#5a4a3a', { f: 'cuad', w: 44, h: 34, largo: 22, alto: 13, patas: 12, cab: 8, hocico: 4, cuello: 3, cola: 3, r: ['orejas', 'joroba'] }), metal: '#c8902c', tela: '#6a2a1a', trim: '#f2c230', casco: 'morrion', barda: 'tela', arma: 'ninguna', extra: 'canon' },
      montaraz_pantano: { m: g('#4a6a4a', '#b8c8a0', '#2a4a3a', { f: 'cuad', w: 34, h: 22, largo: 18, alto: 7, patas: 5, cab: 6, hocico: 9, cuello: 3, cola: 12, r: ['dientes', 'hocico-largo', 'manchas'] }), metal: '#7a7a6a', tela: '#4a5a2a', trim: '#8a9a4a', casco: 'sombrero', barda: 'camuflaje', arma: 'arpon' },
      agente_sombra: { m: g('#3a3442', '#6a6478', '#f2e04a', { f: 'bipedo', w: 22, h: 20, largo: 8, alto: 5, patas: 7, cab: 5, hocico: 3, cuello: 3, cola: 10, r: ['ojo-grande', 'cola-larga'] }), metal: '#5a5468', tela: '#1a1620', trim: '#6a2a8a', casco: 'capucha', barda: 'sombra', arma: 'daga', extra: 'troodon' },
      cuerpo_asedio: { m: g('#7a8a6a', '#d0d8b0', '#5a6a4a', { f: 'cuad', w: 52, h: 46, largo: 24, alto: 12, patas: 10, cab: 6, hocico: 2, cuello: 22, cola: 16, r: ['cola-larga'] }), metal: '#6a707c', tela: '#8a2a1a', trim: '#e0b040', casco: 'yelmo', barda: 'tela', arma: 'arco', extra: 'torre' },
      desgarrador_rio: { m: g('#2a6a7a', '#c8dca0', '#d8502a', { f: 'cuad', w: 44, h: 30, largo: 26, alto: 9, patas: 6, cab: 7, hocico: 9, cuello: 3, cola: 14, r: ['vela', 'dientes', 'hocico-largo'] }), metal: '#4a6a7a', tela: '#1a3a5a', trim: '#8ad8e8', casco: 'morrion', barda: 'escamas', arma: 'arpon', extra: 'carcaj' },
    };
    const O = '#1a120c', PIEL = '#f0c8a0', ACE = '#d6dce4', MAD = '#5a3a22';
    /** Caja del lomo (x, y, ancho, alto) del dinosaurio, la misma cuenta que el generador (criaturas.ts). */
    const lomo = (m: M) => {
      const largo = m.largo ?? Math.round(m.w * 0.5), alto = m.alto ?? Math.round(m.h * 0.34), patas = m.patas ?? 3, cab = m.cab ?? 5, hoc = m.hocico ?? 2;
      if (m.f === 'ave') { const rx = Math.round(largo / 2), ry = Math.round(alto / 2), cx = Math.round(m.w * 0.5) - 1, cy = Math.round(m.h * 0.55); return { x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2, hx: Math.min(m.w - cab - 2, cx + rx - 1), hy: cy - ry - (m.cuello ?? 1) - Math.round(cab / 2) + 2 }; }
      const by = m.h - patas - alto, headX = m.w - cab - hoc, bx = Math.max(1, headX - largo + 2);
      return { x: bx, y: by, w: largo, h: alto, hx: headX + 1, hy: Math.max(0, by - (m.cuello ?? 1) - cab + 3) + 2 };
    };
    const barda = (ctx: CanvasRenderingContext2D, e: Eq, b: { x: number; y: number; w: number; h: number }) => {
      const x = b.x + 2, w = b.w - 4, y = b.y + 1, h = Math.max(3, Math.round(b.h * 0.75));
      switch (e.barda) {
        case 'tela': R(ctx, O, x - 1, y, w + 2, h + 1); R(ctx, e.tela, x, y, w, h); R(ctx, e.trim, x, y + h - 1, w, 1); for (let i = x + 1; i < x + w - 1; i += 4) R(ctx, e.trim, i, y + h, 2, 1); R(ctx, e.trim, x + (w >> 1) - 1, y + 2, 3, 3); R(ctx, e.tela, x + (w >> 1), y + 3, 1, 1); break;
        case 'cuero': R(ctx, O, x, y, w, h); R(ctx, '#7a5030', x, y, w, h - 1); R(ctx, '#9a6a40', x, y, w, 1); R(ctx, e.tela, x + 1, y + h - 2, w - 2, 1); break;
        case 'placas': R(ctx, O, x - 1, y - 1, w + 2, h + 2); for (let i = 0; i < w; i += 4) { R(ctx, e.metal, x + i, y, Math.min(4, w - i), h); R(ctx, tono(e.metal, 0.35), x + i, y, Math.min(4, w - i), 1); R(ctx, O, x + i, y, 1, h); R(ctx, tono(e.metal, 0.5), x + i + 2, y + 2, 1, 1); } R(ctx, e.tela, x, y + h - 1, w, 1); break;
        case 'oro': R(ctx, O, x - 1, y - 1, w + 2, h + 2); R(ctx, e.tela, x, y, w, h); R(ctx, e.metal, x, y, w, 2); R(ctx, e.metal, x, y + h - 1, w, 1); for (let i = x + 2; i < x + w - 1; i += 4) { R(ctx, e.trim, i, y + 3, 1, 1); R(ctx, e.metal, i, y + h, 1, 2); } break;
        case 'camuflaje': for (let i = 0; i < w; i += 2) { R(ctx, i % 4 ? '#5a7a3a' : '#3a5a2a', x + i, y - 1, 2, h); R(ctx, '#8a9a4a', x + i + 1, y - 2 - (i % 3), 1, 2); } R(ctx, '#7a6a3a', x, y + 1, w, 1); break;
        case 'sombra': R(ctx, '#0e0a14', x, y, w, h); R(ctx, e.trim, x, y + h - 1, w, 1); R(ctx, '#2a2234', x, y, w, 1); break;
        case 'escamas': R(ctx, O, x - 1, y - 1, w + 2, h + 2); for (let i = 0; i < w; i += 3) for (let k = 0; k < h; k += 2) { R(ctx, e.metal, x + i + (k % 4 ? 1 : 0), y + k, 3, 2); R(ctx, tono(e.metal, 0.4), x + i + (k % 4 ? 1 : 0), y + k, 2, 1); } break;
      }
    };
    const jinete = (ctx: CanvasRenderingContext2D, e: Eq, sx: number, sy: number, hx: number, hy: number) => {
      // silla con estribo y la pierna del jinete colgando por el costado
      R(ctx, O, sx - 4, sy - 2, 10, 4); R(ctx, '#6a4424', sx - 3, sy - 1, 8, 2); R(ctx, '#9a6a40', sx - 3, sy - 1, 8, 1); R(ctx, O, sx - 4, sy - 4, 2, 3); R(ctx, '#6a4424', sx + 4, sy - 3, 2, 2);
      R(ctx, O, sx, sy, 3, 6); R(ctx, e.tela, sx, sy, 2, 4); R(ctx, '#2a1c14', sx, sy + 4, 3, 2); R(ctx, ACE, sx - 1, sy + 5, 1, 1); // pierna y bota con estribo
      // cuerpo, cinturón, brazo y capa
      if (e.casco !== 'gafas') { R(ctx, O, sx - 4, sy - 9, 3, 8); R(ctx, e.tela, sx - 3, sy - 8, 2, 7); } // capa al viento
      R(ctx, O, sx - 2, sy - 10, 7, 9); R(ctx, e.tela, sx - 1, sy - 9, 5, 7); R(ctx, e.metal, sx - 1, sy - 9, 5, 3); R(ctx, tono(e.metal, 0.4), sx - 1, sy - 9, 5, 1); R(ctx, '#3a2414', sx - 1, sy - 4, 5, 1); R(ctx, e.trim, sx + 1, sy - 4, 1, 1);
      R(ctx, O, sx + 3, sy - 7, 3, 3); R(ctx, e.metal, sx + 3, sy - 7, 2, 2); R(ctx, PIEL, sx + 5, sy - 6, 1, 1); // brazo y mano
      // riendas hasta la boca del dinosaurio
      const n = Math.max(1, Math.round(Math.hypot(hx - sx - 5, hy - sy + 6)));
      for (let i = 1; i < n; i += 1) { const t = i / n; R(ctx, '#3a2414', Math.round(sx + 5 + (hx - sx - 5) * t), Math.round(sy - 6 + (hy - sy + 6) * t + Math.sin(t * Math.PI) * 2), 1, 1); }
      // cabeza y casco
      const cx = sx - 1, cy = sy - 15;
      R(ctx, O, cx - 1, cy - 1, 7, 7); R(ctx, PIEL, cx, cy, 5, 5); R(ctx, O, cx + 3, cy + 2, 1, 1);
      switch (e.casco) {
        case 'yelmo': R(ctx, e.metal, cx - 1, cy - 1, 7, 3); R(ctx, tono(e.metal, 0.4), cx, cy - 1, 4, 1); R(ctx, O, cx + 2, cy + 2, 3, 1); R(ctx, e.metal, cx, cy + 2, 2, 2); break;
        case 'cuernos': R(ctx, e.metal, cx - 1, cy - 1, 7, 3); R(ctx, '#e8e0cc', cx - 2, cy - 4, 1, 4); R(ctx, '#e8e0cc', cx + 6, cy - 4, 1, 4); R(ctx, '#e8e0cc', cx - 1, cy - 4, 1, 1); R(ctx, '#e8e0cc', cx + 5, cy - 4, 1, 1); break;
        case 'capucha': R(ctx, e.tela, cx - 1, cy - 2, 7, 4); R(ctx, e.tela, cx - 1, cy, 2, 5); R(ctx, tono(e.tela, 0.25), cx, cy - 2, 4, 1); R(ctx, '#1a1010', cx + 2, cy + 3, 3, 1); break;
        case 'corona': R(ctx, e.metal, cx - 1, cy - 1, 7, 3); R(ctx, e.metal, cx - 1, cy - 3, 1, 2); R(ctx, e.metal, cx + 2, cy - 4, 1, 3); R(ctx, e.metal, cx + 5, cy - 3, 1, 2); R(ctx, '#c83a4a', cx + 2, cy - 1, 1, 1); R(ctx, '#f4f0e8', cx - 2, cy - 6, 2, 4); break;
        case 'gafas': R(ctx, '#6a4424', cx - 1, cy - 1, 7, 2); R(ctx, '#7fe0ff', cx + 1, cy + 1, 2, 1); R(ctx, '#7fe0ff', cx + 4, cy + 1, 2, 1); R(ctx, O, cx + 3, cy + 1, 1, 1); R(ctx, e.trim, cx - 4, cy + 4, 4, 1); R(ctx, e.trim, cx - 6, cy + 5, 3, 1); break; // bufanda al viento
        case 'morrion': R(ctx, e.metal, cx - 2, cy - 1, 9, 2); R(ctx, e.metal, cx, cy - 3, 5, 2); R(ctx, '#c83a2a', cx + 2, cy - 5, 1, 2); break;
        case 'sombrero': R(ctx, '#5a4a2a', cx - 3, cy - 1, 11, 1); R(ctx, '#6a5a3a', cx, cy - 3, 5, 2); R(ctx, '#8a9a4a', cx + 5, cy - 4, 1, 3); break;
      }
      // arma
      const ax = sx + 6;
      switch (e.arma) {
        case 'lanza': R(ctx, MAD, ax, sy - 20, 1, 20); R(ctx, ACE, ax, sy - 23, 1, 3); R(ctx, ACE, ax - 1, sy - 21, 3, 1); if (e.extra === 'banderin') { R(ctx, e.tela, ax + 1, sy - 20, 4, 2); R(ctx, e.tela, ax + 1, sy - 18, 2, 1); } break;
        case 'hacha': R(ctx, MAD, ax, sy - 16, 1, 11); R(ctx, O, ax + 1, sy - 18, 5, 6); R(ctx, ACE, ax + 1, sy - 17, 4, 4); R(ctx, '#ffffff', ax + 4, sy - 17, 1, 4); break;
        case 'arco': R(ctx, '#7d5230', ax, sy - 15, 1, 10); R(ctx, '#7d5230', ax - 1, sy - 16, 1, 1); R(ctx, '#7d5230', ax - 1, sy - 5, 1, 1); R(ctx, '#e8e0cc', ax - 1, sy - 15, 1, 10); break;
        case 'daga': R(ctx, ACE, ax - 1, sy - 9, 1, 3); R(ctx, '#8a5ad8', ax - 1, sy - 6, 1, 1); break;
        case 'estandarte': R(ctx, MAD, ax, sy - 26, 1, 26); R(ctx, e.metal, ax, sy - 27, 1, 1); R(ctx, O, ax + 1, sy - 26, 8, 7); R(ctx, e.tela, ax + 1, sy - 25, 7, 5); R(ctx, e.metal, ax + 3, sy - 24, 3, 3); R(ctx, e.tela, ax + 4, sy - 23, 1, 1); R(ctx, e.tela, ax + 1, sy - 20, 2, 2); R(ctx, e.tela, ax + 6, sy - 20, 2, 2); break;
        case 'arpon': R(ctx, MAD, ax, sy - 19, 1, 17); R(ctx, ACE, ax - 1, sy - 21, 3, 2); R(ctx, ACE, ax - 1, sy - 19, 1, 1); R(ctx, ACE, ax + 1, sy - 19, 1, 1); R(ctx, '#e8e0cc', ax + 1, sy - 16, 1, 10); break;
        default: break;
      }
    };
    const extra = (ctx: CanvasRenderingContext2D, e: Eq, b: { x: number; y: number; w: number; h: number; hx: number; hy: number }, sx: number, sy: number) => {
      switch (e.extra) {
        case 'puas': for (let i = b.x + 3; i < b.x + b.w - 3; i += 3) { R(ctx, O, i, b.y - 2, 2, 2); R(ctx, ACE, i, b.y - 2, 1, 1); } R(ctx, e.metal, b.hx, b.hy - 2, 5, 2); R(ctx, ACE, b.hx + 1, b.hy - 2, 2, 1); break; // púas y testera
        case 'cuernos_acero': R(ctx, ACE, b.hx + 4, b.hy - 3, 3, 1); R(ctx, ACE, b.hx + 6, b.hy - 4, 2, 1); R(ctx, e.metal, b.hx, b.hy - 1, 6, 3); break; // capuchones de acero y testera
        case 'canon': { const x = sx - 9, y = b.y - 8; R(ctx, O, x - 1, y - 1, 18, 9); R(ctx, MAD, x, y + 4, 16, 3); R(ctx, '#9a6a40', x, y + 4, 16, 1); R(ctx, O, x + 6, y, 12, 4); R(ctx, e.metal, x + 7, y + 1, 10, 2); R(ctx, '#ffe08a', x + 7, y + 1, 10, 1); R(ctx, O, x + 17, y + 1, 1, 2); R(ctx, '#3a3229', x + 2, y + 6, 3, 3); R(ctx, '#3a3229', x + 11, y + 6, 3, 3); R(ctx, '#ff8a2a', x + 7, y - 1, 1, 1); break; } // cañón sobre su cureña
        case 'torre': { const x = sx - 10, y = b.y - 12; R(ctx, O, x - 1, y - 1, 22, 13); R(ctx, MAD, x, y, 20, 11); R(ctx, '#7d5230', x, y, 20, 1); for (let i = 0; i < 20; i += 4) { R(ctx, O, x + i, y - 3, 3, 3); R(ctx, '#9a9088', x + i, y - 3, 2, 2); } for (let i = 2; i < 18; i += 5) R(ctx, O, x + i, y + 4, 1, 3); R(ctx, e.tela, x + 2, y + 8, 16, 2); R(ctx, e.trim, x + 2, y + 9, 16, 1); // torre almenada con aspilleras
          for (const ax of [x + 3, x + 13]) { R(ctx, O, ax - 1, y - 8, 5, 6); R(ctx, PIEL, ax, y - 7, 3, 2); R(ctx, e.metal, ax, y - 8, 3, 1); R(ctx, e.tela, ax, y - 5, 3, 3); R(ctx, '#7d5230', ax + 3, y - 9, 1, 6); } // arqueros asomados
          R(ctx, MAD, x + 19, y - 12, 1, 12); R(ctx, e.tela, x + 20, y - 12, 5, 3); break; }
        case 'troodon': { const x = Math.max(0, b.x - 9), y = b.y + b.h + 2; R(ctx, O, x, y, 7, 4); R(ctx, '#4a4458', x + 1, y + 1, 5, 2); R(ctx, O, x + 6, y - 2, 3, 3); R(ctx, '#4a4458', x + 6, y - 1, 2, 1); R(ctx, '#f2e04a', x + 7, y - 1, 1, 1); R(ctx, O, x + 2, y + 4, 1, 2); R(ctx, O, x + 4, y + 4, 1, 2); R(ctx, O, x - 2, y + 1, 2, 1); break; } // troodonte que le acompaña
        case 'carcaj': R(ctx, O, sx - 6, sy - 10, 3, 9); R(ctx, '#6a4424', sx - 5, sy - 9, 1, 8); R(ctx, ACE, sx - 6, sy - 12, 1, 2); R(ctx, ACE, sx - 4, sy - 13, 1, 3); break; // arpones de repuesto
      }
    };
    for (const t of CD.ORDEN_DINO) {
      const e = EQ[t], base = dosHD(e.m), b = lomo(e.m), ARRIBA = 30, IZQ = 6;
      spriteU[t] = base.map((img, fr) => {
        const k = densidad(img), { c, ctx } = lienzo((an(img) + IZQ + 6) * k, (al(img) + ARRIBA) * k); hereda(img, c); ctx.imageSmoothingEnabled = false; ctx.scale(k, k);
        ctx.drawImage(img, IZQ, ARRIBA, an(img), al(img));
        const bb = { x: b.x + IZQ, y: b.y + ARRIBA + (e.m.f === 'ave' && fr ? 1 : 0), w: b.w, h: b.h, hx: b.hx + IZQ, hy: b.hy + ARRIBA };
        barda(ctx, e, bb);
        const sx = Math.round(bb.x + bb.w * (e.m.f === 'cuad' ? 0.42 : 0.5)), sy = bb.y + (e.m.f === 'ave' ? 1 : 0);
        if (e.extra === 'canon') { jinete(ctx, { ...e, arma: 'ninguna' }, sx - 7, sy, bb.hx, bb.hy); extra(ctx, e, bb, sx + 5, sy); } // el artillero detrás y el cañón delante
        else if (e.extra === 'torre') { extra(ctx, e, bb, sx, sy); jinete(ctx, e, bb.x + bb.w + 1, sy + 1, bb.hx, bb.hy); }
        else { jinete(ctx, e, sx, sy, bb.hx, bb.hy); extra(ctx, e, bb, sx, sy); }
        return c;
      }) as [HTMLCanvasElement, HTMLCanvasElement];
    }
  }
  // v0.99.14: Reinos del Confín (vapor y éter) y fauna de las Tierras Reinadas
  const fusVapor = conArma(arte(SOLDADO, { ...P_BASE, H: '#6a4a2a', h: '#c8963a', C: '#5a4a3a', c: '#3a2e24' }), (ctx) => { R(ctx, '#3a3229', 9, 8, 7, 2); R(ctx, '#c8963a', 13, 7, 2, 1); R(ctx, '#d9d3c9', 15, 8, 1, 1); R(ctx, '#8a8a92', 5, 1, 6, 1); });
  const golemL = (() => { const { c, ctx } = lienzo(20, 22);
    R(ctx, '#2a1c14', 4, 2, 12, 18); R(ctx, '#b07a2a', 5, 3, 10, 16); R(ctx, '#d8a84a', 6, 4, 8, 3); R(ctx, '#2a1c14', 7, 5, 2, 1); R(ctx, '#2a1c14', 11, 5, 2, 1);
    R(ctx, '#ff9a3c', 7, 10, 6, 4); R(ctx, '#ffe08a', 9, 11, 2, 2); // caldera
    R(ctx, '#2a1c14', 0, 7, 5, 9); R(ctx, '#8a5a20', 1, 8, 3, 7); R(ctx, '#2a1c14', 15, 7, 5, 9); R(ctx, '#8a5a20', 16, 8, 3, 7);
    R(ctx, '#4a4a52', 13, 0, 2, 3); R(ctx, '#d9d3c9', 13, 0, 1, 1); R(ctx, '#2a1c14', 6, 19, 3, 3); R(ctx, '#2a1c14', 11, 19, 3, 3); engranajePeq(ctx, 10, 16); return c; })();
  const cabVapor = (() => { const { c, ctx } = lienzo(20, 20);
    R(ctx, '#2a1c14', 2, 9, 15, 6); R(ctx, '#5a5a62', 3, 10, 13, 4); R(ctx, '#2a1c14', 15, 6, 5, 5); R(ctx, '#7a7a82', 16, 7, 3, 3); R(ctx, '#ff6a2a', 18, 8, 1, 1);
    for (const x of [3, 7, 11, 14]) R(ctx, '#2a1c14', x, 15, 2, 5); R(ctx, '#d9d3c9', 0, 8, 2, 1); R(ctx, '#2a1c14', 2, 10, 1, 2);
    R(ctx, '#2a1c14', 7, 0, 6, 10); R(ctx, '#b8452e', 8, 4, 4, 5); R(ctx, '#8a8a92', 8, 1, 4, 3); R(ctx, '#2a1c14', 9, 2, 3, 1);
    R(ctx, '#5a3a22', 13, 0, 1, 9); R(ctx, '#d6dce4', 13, 0, 1, 2); return c; })();
  const arcanista = conArma(arte(SOLDADO, { ...P_BASE, H: '#3a2a6a', h: '#6a4aba', C: '#4a3a8a', c: '#2a1e5a', s: '#d8c8e8' }), (ctx) => { R(ctx, '#5a3a22', 13, 3, 1, 12); R(ctx, '#bfa8ff', 12, 0, 3, 3); R(ctx, '#ffffff', 13, 1, 1, 1); R(ctx, '#8a6aff', 3, 10, 1, 1); });
  const golemC = (() => { const { c, ctx } = lienzo(20, 22);
    ctx.fillStyle = '#1e2a3a'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(18, 7); ctx.lineTo(16, 19); ctx.lineTo(4, 19); ctx.lineTo(2, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7ac8e8'; ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(16, 7); ctx.lineTo(14, 17); ctx.lineTo(6, 17); ctx.lineTo(4, 7); ctx.closePath(); ctx.fill();
    R(ctx, '#d8f4ff', 7, 4, 2, 6); R(ctx, '#bfa8ff', 9, 9, 3, 3); R(ctx, '#ffffff', 10, 10, 1, 1);
    R(ctx, '#1e2a3a', 0, 8, 3, 8); R(ctx, '#7ac8e8', 0, 9, 2, 6); R(ctx, '#1e2a3a', 17, 8, 3, 8); R(ctx, '#7ac8e8', 18, 9, 2, 6);
    R(ctx, '#1e2a3a', 5, 19, 3, 3); R(ctx, '#1e2a3a', 12, 19, 3, 3); return c; })();
  const bombBrea = conArma(arte(SOLDADO, { ...P_BASE, H: '#2a2a22', h: '#4a4a3a', C: '#3a3a2a', c: '#22221a' }), (ctx) => { R(ctx, '#2a1c14', 10, 6, 6, 6); R(ctx, '#5a3a22', 11, 7, 4, 4); R(ctx, '#1a1a14', 11, 8, 4, 1); R(ctx, '#ff9a3c', 13, 4, 1, 2); R(ctx, '#ffe08a', 13, 3, 1, 1); });
  const legCeniza = conArma(arte(SOLDADO, { ...P_BASE, H: '#2a2422', h: '#4a3e3a', C: '#5a2a22', c: '#3a1a16', s: '#c8a890' }), (ctx) => { R(ctx, '#2a1c14', 0, 7, 4, 7); R(ctx, '#b8452e', 1, 8, 2, 5); R(ctx, '#5a3a22', 13, 2, 1, 12); R(ctx, '#c4c9d0', 12, 1, 3, 2); R(ctx, '#ff6a2a', 7, 0, 2, 1); });
  const dirigibleR = (() => { const { c, ctx } = lienzo(32, 22);
    ctx.fillStyle = '#1a1410'; ctx.beginPath(); ctx.ellipse(16, 7, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a7a5a'; ctx.beginPath(); ctx.ellipse(16, 7, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#c8b88a', 5, 4, 22, 1); for (let x = 6; x < 28; x += 4) R(ctx, '#2a1c14', x, 2, 1, 10);
    R(ctx, '#e8d080', 14, 1, 4, 12); R(ctx, '#2a1c14', 0, 3, 3, 8); R(ctx, '#e8d080', 0, 4, 2, 6);
    R(ctx, '#2a1c14', 8, 14, 16, 7); R(ctx, '#5a5a62', 9, 14, 14, 6); for (const x of [10, 14, 18]) R(ctx, '#ff9a3c', x, 15, 1, 1);
    R(ctx, '#2a1c14', 22, 17, 6, 2); R(ctx, '#2a1c14', 4, 17, 5, 2); R(ctx, '#2a1c14', 10, 12, 1, 2); R(ctx, '#2a1c14', 21, 12, 1, 2); return c; })();
  const archimago = (() => { const { c, ctx } = lienzo(18, 22);
    R(ctx, '#1a1030', 5, 0, 8, 7); R(ctx, '#3a2a6a', 6, 1, 6, 5); R(ctx, '#d8c8e8', 7, 4, 4, 3); R(ctx, '#bfa8ff', 7, 5, 1, 1); R(ctx, '#bfa8ff', 10, 5, 1, 1); R(ctx, '#e8e0f0', 7, 7, 4, 3);
    R(ctx, '#1a1030', 3, 7, 12, 14); R(ctx, '#4a3a8a', 4, 8, 10, 12); R(ctx, '#e8d080', 8, 8, 2, 12); R(ctx, '#2a1e5a', 4, 17, 10, 3);
    R(ctx, '#5a3a22', 15, 2, 1, 18); R(ctx, '#bfa8ff', 14, 0, 3, 3); R(ctx, '#ffffff', 15, 1, 1, 1); R(ctx, '#8a6aff', 0, 9, 2, 2); return c; })();
  const salamandra = (() => { const { c, ctx } = lienzo(18, 10);
    R(ctx, '#2a1410', 3, 3, 11, 5); R(ctx, '#b8452e', 4, 4, 9, 3); R(ctx, '#ffb347', 5, 4, 1, 1); R(ctx, '#ffb347', 8, 4, 1, 1); R(ctx, '#ffb347', 11, 4, 1, 1);
    R(ctx, '#2a1410', 13, 2, 5, 4); R(ctx, '#d8652e', 14, 3, 3, 2); R(ctx, '#ffe08a', 16, 3, 1, 1); R(ctx, '#2a1410', 0, 5, 4, 1); R(ctx, '#ff6a2a', 0, 4, 1, 1);
    for (const x of [4, 7, 10, 12]) R(ctx, '#2a1410', x, 8, 1, 2); return c; })();
  const polilla = (() => { const { c, ctx } = lienzo(16, 12);
    ctx.fillStyle = '#2a1e5a'; ctx.beginPath(); ctx.ellipse(4, 5, 4, 5, -0.4, 0, Math.PI * 2); ctx.ellipse(12, 5, 4, 5, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6aff'; ctx.beginPath(); ctx.ellipse(4, 5, 3, 4, -0.4, 0, Math.PI * 2); ctx.ellipse(12, 5, 3, 4, 0.4, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#d8f4ff', 3, 4, 2, 2); R(ctx, '#d8f4ff', 11, 4, 2, 2); R(ctx, '#1a1030', 7, 2, 2, 9); R(ctx, '#bfa8ff', 6, 0, 1, 2); R(ctx, '#bfa8ff', 9, 0, 1, 2); return c; })();
  const cangrejo = (() => { const { c, ctx } = lienzo(18, 12);
    R(ctx, '#1e2a3a', 3, 3, 12, 6); R(ctx, '#7ac8e8', 4, 4, 10, 4); R(ctx, '#d8f4ff', 6, 3, 2, 2); R(ctx, '#d8f4ff', 10, 3, 2, 2);
    R(ctx, '#1e2a3a', 0, 1, 4, 4); R(ctx, '#7ac8e8', 1, 2, 2, 2); R(ctx, '#1e2a3a', 14, 1, 4, 4); R(ctx, '#7ac8e8', 15, 2, 2, 2);
    for (const x of [3, 6, 11, 14]) R(ctx, '#1e2a3a', x, 9, 1, 3); R(ctx, '#2a1c14', 7, 6, 1, 1); R(ctx, '#2a1c14', 10, 6, 1, 1); return c; })();
  const cieno = (() => { const { c, ctx } = lienzo(20, 14);
    ctx.fillStyle = '#0e0e0a'; ctx.beginPath(); ctx.ellipse(10, 9, 10, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(10, 6, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a2a1e'; ctx.beginPath(); ctx.ellipse(10, 7, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#5a5a3a', 7, 4, 2, 1); R(ctx, '#ff9a3c', 8, 6, 1, 1); R(ctx, '#ff9a3c', 12, 6, 1, 1); R(ctx, '#4a4a32', 14, 9, 2, 2); R(ctx, '#4a4a32', 3, 10, 2, 1); return c; })();
  const rataC = (() => { const { c, ctx } = lienzo(14, 8);
    R(ctx, '#2a2422', 2, 2, 8, 4); R(ctx, '#8a8a92', 3, 3, 6, 2); R(ctx, '#c8963a', 5, 3, 2, 1); R(ctx, '#2a2422', 9, 2, 4, 3); R(ctx, '#8a8a92', 10, 3, 2, 1); R(ctx, '#ff3a2a', 12, 2, 1, 1);
    R(ctx, '#2a2422', 0, 4, 3, 1); R(ctx, '#c8963a', 0, 5, 1, 1); for (const x of [3, 5, 8, 10]) R(ctx, '#2a2422', x, 6, 1, 2); return c; })();
  for (const [t, sp] of [['fusilero_vapor', fusVapor], ['golem_laton', golemL], ['caballero_vapor', cabVapor], ['arcanista', arcanista], ['golem_cristal', golemC], ['bombardero_brea', bombBrea], ['legionario_ceniza', legCeniza], ['dirigible_guerra', dirigibleR], ['archimago', archimago], ['salamandra_ceniza', salamandra], ['polilla_arcana', polilla], ['cangrejo_cristal', cangrejo], ['cieno_brea', cieno], ['rata_chatarra', rataC]] as [TipoU, HTMLCanvasElement][]) spriteU[t] = [sp, subir(sp)];
  // v0.99.17: islas del Poniente
  const marinoB = conArma(arte(SOLDADO, { ...P_BASE, H: '#1e2a4a', h: '#2e3e6a', C: '#e8e4d8', c: '#2a3a6a' }), (ctx) => { R(ctx, '#3a3229', 9, 8, 7, 2); R(ctx, '#8a8a92', 14, 7, 2, 1); R(ctx, '#b8322e', 5, 1, 6, 1); });
  const canonB = (() => { const { c, ctx } = lienzo(20, 14);
    R(ctx, '#2a1c14', 3, 4, 14, 5); R(ctx, '#b07a2a', 4, 5, 12, 3); R(ctx, '#2a1c14', 15, 4, 5, 4); R(ctx, '#1a1410', 18, 5, 2, 2);
    for (const x of [3, 12]) { R(ctx, '#2a1c14', x, 8, 5, 5); R(ctx, '#7a5a3a', x + 1, 9, 3, 3); R(ctx, '#2a1c14', x + 2, 10, 1, 1); } return c; })();
  const capitanB = (() => { const { c, ctx } = lienzo(18, 22);
    R(ctx, '#1a1410', 3, 0, 12, 3); R(ctx, '#e8d080', 4, 1, 10, 1); R(ctx, '#2a1c14', 5, 3, 8, 6); R(ctx, '#f0c8a0', 6, 4, 6, 4); R(ctx, '#2a1c14', 7, 5, 1, 1); R(ctx, '#2a1c14', 10, 5, 1, 1); R(ctx, '#e8e4d8', 7, 7, 4, 1);
    R(ctx, '#1a1410', 3, 9, 12, 9); R(ctx, '#1e2a4a', 4, 10, 10, 7); R(ctx, '#e8d080', 4, 10, 2, 2); R(ctx, '#e8d080', 12, 10, 2, 2); R(ctx, '#e8d080', 8, 11, 2, 6);
    R(ctx, '#2a1c14', 5, 18, 3, 4); R(ctx, '#2a1c14', 10, 18, 3, 4); R(ctx, '#c4c9d0', 15, 6, 1, 12); R(ctx, '#e8d080', 14, 16, 3, 1); return c; })();
  const naufrago = conArma(arte(SOLDADO, { ...P_BASE, s: '#a8c0a8', H: '#3a4a3a', h: '#5a6a4a', C: '#4a5a6a', c: '#3a4a5a', e: '#d8f0ff' }), (ctx) => { R(ctx, '#3a6a4a', 4, 9, 2, 3); R(ctx, '#3a6a4a', 10, 12, 2, 2); R(ctx, '#8a7f72', 12, 4, 1, 9); R(ctx, '#c4c9d0', 11, 3, 3, 1); });
  const espectro = (() => { const { c, ctx } = lienzo(14, 18);
    ctx.fillStyle = 'rgba(160,220,255,0.55)'; ctx.beginPath(); ctx.ellipse(7, 6, 6, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(1, 6, 12, 8);
    for (const x of [1, 5, 9]) { ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x + 2, 18); ctx.lineTo(x + 4, 14); ctx.fill(); }
    R(ctx, '#0e2a3a', 4, 5, 2, 2); R(ctx, '#0e2a3a', 8, 5, 2, 2); R(ctx, '#ffffff', 4, 5, 1, 1); R(ctx, '#ffffff', 8, 5, 1, 1); R(ctx, '#0e2a3a', 6, 9, 2, 2); return c; })();
  const golemCoral = (() => { const { c, ctx } = lienzo(20, 22);
    R(ctx, '#5a1a2a', 4, 2, 12, 18); R(ctx, '#e8785a', 5, 3, 10, 16); R(ctx, '#ffb09a', 6, 4, 3, 3); R(ctx, '#ffb09a', 11, 9, 3, 3); R(ctx, '#c8504a', 7, 13, 6, 2);
    R(ctx, '#2a0a14', 7, 5, 2, 1); R(ctx, '#2a0a14', 11, 5, 2, 1); R(ctx, '#5a1a2a', 0, 6, 5, 10); R(ctx, '#e8785a', 1, 7, 3, 8); R(ctx, '#5a1a2a', 15, 6, 5, 10); R(ctx, '#e8785a', 16, 7, 3, 8);
    R(ctx, '#ffb09a', 2, 1, 1, 4); R(ctx, '#ffb09a', 17, 0, 1, 5); R(ctx, '#5a1a2a', 6, 19, 3, 3); R(ctx, '#5a1a2a', 11, 19, 3, 3); return c; })();
  const guardian = (() => { const { c, ctx } = lienzo(22, 26);
    R(ctx, '#0e1a2a', 5, 0, 12, 9); R(ctx, '#e8d080', 6, 0, 2, 2); R(ctx, '#e8d080', 10, 0, 2, 2); R(ctx, '#e8d080', 14, 0, 2, 2); R(ctx, '#a8c0c8', 7, 3, 8, 6); R(ctx, '#6ae0ff', 8, 5, 2, 1); R(ctx, '#6ae0ff', 12, 5, 2, 1);
    R(ctx, '#0e1a2a', 2, 9, 18, 13); R(ctx, '#2a4a6a', 3, 10, 16, 11); R(ctx, '#6ae0ff', 10, 11, 2, 8); R(ctx, '#8a8a92', 0, 12, 3, 2); R(ctx, '#8a8a92', 19, 12, 3, 2);
    R(ctx, '#0e1a2a', 5, 22, 4, 4); R(ctx, '#0e1a2a', 13, 22, 4, 4); R(ctx, '#c4c9d0', 20, 2, 1, 16); R(ctx, '#6ae0ff', 19, 1, 3, 2); return c; })();
  const corsario = conArma(arte(SOLDADO, { ...P_BASE, H: '#b8322e', h: '#d8524a', C: '#e8e4d8', c: '#2a2a2a' }), (ctx) => { R(ctx, '#c4c9d0', 12, 5, 1, 7); R(ctx, '#c4c9d0', 13, 4, 1, 2); R(ctx, '#e8d080', 11, 11, 3, 1); R(ctx, '#1a1410', 7, 5, 2, 1); });
  const capitanP = (() => { const { c, ctx } = lienzo(18, 22);
    R(ctx, '#1a1410', 2, 0, 14, 4); R(ctx, '#e8e4d8', 7, 1, 4, 2); R(ctx, '#2a1c14', 5, 4, 8, 6); R(ctx, '#f0c8a0', 6, 5, 6, 4); R(ctx, '#1a1410', 6, 6, 3, 1); R(ctx, '#2a1c14', 10, 6, 1, 1); R(ctx, '#5a2a14', 6, 8, 6, 2);
    R(ctx, '#1a1410', 3, 10, 12, 8); R(ctx, '#8a1a1a', 4, 11, 10, 6); R(ctx, '#e8d080', 8, 11, 2, 6); R(ctx, '#2a1c14', 5, 18, 3, 4); R(ctx, '#c8963a', 11, 18, 2, 4);
    R(ctx, '#c4c9d0', 0, 13, 3, 1); R(ctx, '#c4c9d0', 0, 12, 1, 2); R(ctx, '#c4c9d0', 15, 8, 1, 10); return c; })();
  const cangrejoT = (() => { const { c, ctx } = lienzo(28, 18);
    ctx.fillStyle = '#3a0e0a'; ctx.beginPath(); ctx.ellipse(14, 10, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8402a'; ctx.beginPath(); ctx.ellipse(14, 9, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#ff7a5a', 9, 6, 3, 2); R(ctx, '#ff7a5a', 16, 6, 3, 2); R(ctx, '#3a0e0a', 0, 2, 7, 6); R(ctx, '#c8402a', 1, 3, 5, 4); R(ctx, '#3a0e0a', 21, 2, 7, 6); R(ctx, '#c8402a', 22, 3, 5, 4);
    R(ctx, '#3a0e0a', 11, 3, 1, 3); R(ctx, '#3a0e0a', 16, 3, 1, 3); R(ctx, '#ffffff', 11, 2, 1, 1); R(ctx, '#ffffff', 16, 2, 1, 1);
    for (const x of [5, 9, 18, 22]) R(ctx, '#3a0e0a', x, 14, 2, 4); return c; })();
  const fragata = (() => { const { c, ctx } = lienzo(32, 26);
    R(ctx, '#2a1c14', 2, 17, 28, 7); R(ctx, '#5a3a22', 3, 18, 26, 5); for (const x of [6, 11, 16, 21, 26]) R(ctx, '#1a1410', x, 19, 2, 2);
    R(ctx, '#2a1c14', 10, 2, 1, 15); R(ctx, '#2a1c14', 21, 4, 1, 13); R(ctx, '#e8e4d8', 5, 4, 11, 7); R(ctx, '#e8e4d8', 17, 6, 9, 7); R(ctx, '#1a1410', 9, 6, 3, 3);
    R(ctx, '#3a3a42', 14, 12, 3, 5); R(ctx, '#8a8a8a', 14, 10, 3, 2); R(ctx, '#1a1410', 10, 0, 6, 3); R(ctx, '#e8e4d8', 12, 1, 2, 1); return c; })();
  for (const [t, sp] of [['marino_bastion', marinoB], ['canonero_bastion', canonB], ['capitan_bastion', capitanB], ['naufrago', naufrago], ['espectro_cripta', espectro], ['golem_coral', golemCoral], ['guardian_cripta', guardian], ['pirata_tierra', corsario], ['capitan_pirata', capitanP], ['cangrejo_titan', cangrejoT], ['fragata_pirata', fragata]] as [TipoU, HTMLCanvasElement][]) spriteU[t] = [sp, subir(sp)];
  for (const [t, s] of [['lancero', lancero], ['hondero', hondero], ['jinete', jinete], ['saqueador', saqueador], ['lanzador', lanzador], ['raptor', raptor], ['jefe', jefe]] as [TipoU, HTMLCanvasElement][])
    spriteU[t] = [s, subir(s)];

  // ---------------- Eras 2-5 ----------------
  const P_ESPADA = { ...P_BASE, H: '#8f969f', h: '#d6dce4', C: '#6a7280', c: '#4a5260', B: '#3a3229' };
  const espadachin = conArma(arte(SOLDADO, P_ESPADA), (ctx) => { R(ctx, '#d6dce4', 13, 3, 1, 9); R(ctx, '#c8901c', 12, 11, 3, 1); R(ctx, '#6b4426', 1, 8, 3, 5); R(ctx, '#c8901c', 2, 9, 1, 3); });
  const P_BALLESTA = { ...P_BASE, H: '#6b4426', h: '#8a5a32', C: '#2f5a8a', c: '#1f3f66' };
  const ballestero = conArma(arte(SOLDADO, P_BALLESTA), (ctx) => { R(ctx, '#5a3a22', 10, 9, 6, 1); R(ctx, '#3a3229', 14, 7, 1, 5); R(ctx, '#d6dce4', 15, 9, 1, 1); });
  const P_MOSQUETE = { ...P_BASE, H: '#2a1c14', h: '#c8901c', C: '#2f6fb0', c: '#1f4f80', B: '#efe2c4' };
  const mosquetero = conArma(arte(SOLDADO, P_MOSQUETE), (ctx) => { R(ctx, '#3a3229', 9, 9, 7, 1); R(ctx, '#7d5230', 9, 10, 3, 1); R(ctx, '#c8901c', 15, 8, 1, 2); R(ctx, '#f2c230', 4, 1, 8, 1); });
  const automata = (() => {
    const { c, ctx } = lienzo(16, 16);
    R(ctx, '#2a1c14', 3, 1, 10, 15); R(ctx, '#c8901c', 4, 2, 8, 5); R(ctx, '#f2c230', 4, 2, 2, 5); R(ctx, '#7fe0ff', 6, 4, 4, 1);
    R(ctx, '#8a6420', 4, 7, 8, 6); R(ctx, '#c8901c', 5, 8, 6, 4); R(ctx, '#e0562a', 7, 9, 2, 2);
    R(ctx, '#2a1c14', 1, 7, 3, 6); R(ctx, '#8a6420', 2, 8, 1, 4); R(ctx, '#2a1c14', 12, 7, 3, 6); R(ctx, '#8a6420', 13, 8, 1, 4);
    R(ctx, '#5a5048', 5, 13, 2, 3); R(ctx, '#5a5048', 9, 13, 2, 3); R(ctx, '#d6dce4', 7, 0, 2, 2);
    return c;
  })();
  const P_FUSIL = { ...P_BASE, H: '#4a5a3a', h: '#6a7a52', C: '#5a6a42', c: '#3f4a2e', B: '#3a3229' };
  const fusilero = conArma(arte(SOLDADO, P_FUSIL), (ctx) => { R(ctx, '#2a2e36', 8, 9, 8, 1); R(ctx, '#6b4426', 8, 10, 3, 1); R(ctx, '#2a2e36', 15, 8, 1, 1); });
  const tanque = (() => {
    const { c, ctx } = lienzo(22, 16);
    R(ctx, '#2a1c14', 1, 10, 20, 6); R(ctx, '#4a4a52', 2, 11, 18, 4); for (let x = 3; x < 20; x += 3) R(ctx, '#7a7a82', x, 12, 2, 2);
    R(ctx, '#2a1c14', 3, 4, 15, 7); R(ctx, '#8a6420', 4, 5, 13, 5); R(ctx, '#c8901c', 4, 5, 13, 1);
    R(ctx, '#2a1c14', 6, 1, 7, 4); R(ctx, '#5a5048', 7, 2, 5, 3); R(ctx, '#2a1c14', 12, 2, 10, 2); R(ctx, '#3a3a42', 12, 2, 9, 1);
    R(ctx, '#8a7f72', 4, 0, 2, 4); R(ctx, '#d9d3c9', 4, 0, 2, 1);
    return c;
  })();
  const dirigible = (() => {
    const { c, ctx } = lienzo(24, 18);
    ctx.fillStyle = '#2a1c14'; ctx.beginPath(); ctx.ellipse(12, 6, 11, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8c08a'; ctx.beginPath(); ctx.ellipse(12, 6, 10, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    R(ctx, '#f0dca8', 4, 3, 14, 1); R(ctx, '#b8322e', 11, 2, 2, 9); R(ctx, '#2a1c14', 1, 3, 2, 6); R(ctx, '#b8322e', 1, 4, 1, 4);
    R(ctx, '#2a1c14', 8, 11, 8, 4); R(ctx, '#6b4426', 9, 11, 6, 3); R(ctx, '#f2d46a', 10, 12, 1, 1); R(ctx, '#f2d46a', 13, 12, 1, 1);
    R(ctx, '#5a5048', 8, 10, 1, 2); R(ctx, '#5a5048', 15, 10, 1, 2);
    R(ctx, 'rgba(0,0,0,0.18)', 7, 16, 10, 2);
    return c;
  })();
  const dragon = (() => {
    const { c, ctx } = lienzo(24, 18);
    const o = '#2a1c14', g = '#8a6420', l = '#c8901c', y = '#f2c230';
    R(ctx, o, 4, 6, 14, 6); R(ctx, g, 5, 7, 12, 4); R(ctx, l, 5, 7, 12, 1); // cuerpo
    R(ctx, o, 16, 3, 7, 5); R(ctx, l, 17, 4, 5, 3); R(ctx, '#7fe0ff', 20, 4, 1, 1); R(ctx, '#ff7a2a', 22, 6, 2, 1); // cabeza y fuego
    R(ctx, o, 0, 9, 5, 2); R(ctx, g, 1, 9, 4, 1); // cola
    R(ctx, o, 6, 0, 8, 7); R(ctx, '#b8622e', 7, 1, 6, 5); for (let x = 7; x < 13; x += 2) R(ctx, y, x, 1, 1, 5); // ala
    R(ctx, o, 6, 12, 2, 4); R(ctx, o, 13, 12, 2, 4);
    engranajePeq(ctx, 10, 9);
    return c;
  })();
  const P_BRUTO = { o: '#1a1410', G: '#5a6a3a', g: '#3a4a26', e: '#ff4a2a', L: '#a89a6a' };
  const bruto = saurioArmado(P_BRUTO, (ctx) => { R(ctx, '#2a1c14', 15, 1, 4, 13); R(ctx, '#5a3a22', 16, 6, 2, 7); R(ctx, '#7a5a3a', 16, 2, 2, 4); R(ctx, '#a8804a', 16, 2, 1, 1); R(ctx, '#2a1c14', 2, 8, 4, 6); R(ctx, '#8a7f72', 3, 9, 2, 4); R(ctx, '#c4beb4', 3, 9, 1, 1); }); // tronco-garrote y escudo de hueso
  // v0.99.66: los 16 enemigos nuevos de las hordas: saurio con su paleta y su arma (juego/hordaNueva.ts)
  const ARMAS_H: Record<HN.ArmaHorda, (ctx: CanvasRenderingContext2D) => void> = {
    hacha: (c) => { R(c, '#5a3a22', 16, 2, 1, 12); R(c, '#2a1c14', 15, 1, 4, 5); R(c, '#8a8a8a', 16, 2, 3, 3); R(c, '#c8c8c8', 18, 2, 1, 3); },
    honda: (c) => { R(c, '#7a5a3a', 15, 6, 1, 4); R(c, '#7a5a3a', 16, 5, 2, 1); R(c, '#8a8278', 17, 3, 2, 2); },
    maza: (c) => { R(c, '#c8b88a', 16, 5, 1, 9); R(c, '#2a1c14', 15, 1, 4, 5); R(c, '#e8e0c8', 16, 2, 2, 3); },
    ballesta: (c) => { R(c, '#5a3a22', 13, 8, 6, 2); R(c, '#2a1c14', 17, 4, 1, 9); R(c, '#c8c8c8', 18, 8, 1, 1); },
    dardos: (c) => { R(c, '#7a6a3a', 13, 8, 6, 1); R(c, '#c0ff40', 18, 7, 1, 2); },
    escudo: (c) => { R(c, '#2a1c14', 13, 2, 6, 12); R(c, '#8a6a3a', 14, 3, 4, 10); R(c, '#c8a060', 15, 6, 2, 3); },
    antorcha: (c) => { R(c, '#5a3a22', 16, 5, 1, 9); R(c, '#ff8a2a', 15, 1, 3, 4); R(c, '#ffe040', 16, 2, 1, 2); },
    hielo: (c) => { R(c, '#3a7aa8', 16, 3, 1, 12); R(c, '#d8f0ff', 15, 0, 3, 4); R(c, '#ffffff', 16, 0, 1, 2); },
    mortero: (c) => { R(c, '#2a2a30', 13, 6, 6, 6); R(c, '#5a5a64', 14, 7, 4, 4); R(c, '#0a0a0a', 15, 6, 2, 1); },
    mosquete: (c) => { R(c, '#2a2a30', 12, 8, 7, 1); R(c, '#5a3a22', 12, 9, 3, 2); R(c, '#f2c230', 14, 8, 1, 1); },
    lanzallamas: (c) => { R(c, '#a8642a', 1, 5, 4, 7); R(c, '#4a4c54', 13, 8, 4, 2); R(c, '#ff8a2a', 17, 7, 2, 3); R(c, '#ffe040', 18, 8, 1, 1); },
    coraza: (c) => { R(c, '#5a646e', 6, 4, 8, 6); R(c, '#a8b0b8', 7, 5, 6, 1); R(c, '#2a2a30', 15, 2, 3, 11); R(c, '#8a929a', 16, 3, 1, 9); },
    brea: (c) => { R(c, '#2a1c14', 14, 5, 5, 5); R(c, '#0a0a08', 15, 6, 3, 3); R(c, '#c0ff40', 16, 5, 1, 1); },
    baculo: (c) => { R(c, '#3a2e4a', 16, 3, 1, 13); R(c, '#9ae8ff', 15, 0, 3, 3); R(c, '#ffffff', 16, 1, 1, 1); },
    cristal: (c) => { R(c, '#d0c0ff', 6, 1, 2, 3); R(c, '#d0c0ff', 10, 0, 2, 4); R(c, '#8a6aff', 15, 2, 3, 9); R(c, '#ffffff', 16, 3, 1, 3); },
    alas: (c) => { for (let i = 0; i < 6; i++) { R(c, '#2a1414', 6 - i, 2 + i, 2 + i, 1); R(c, '#7a3a2a', 7 - i, 3 + i, i, 1); } R(c, '#2a1414', 6, 1, 1, 7); R(c, '#ffb040', 3, 6, 1, 1); R(c, '#ffb040', 5, 4, 1, 1); R(c, '#ff6a1a', 17, 9, 2, 1); },
  };
  for (const t of HN.ORDEN_HORDA_NUEVA) { const d = HN.HORDA_NUEVA[t], sp = saurioArmado(d.pal, ARMAS_H[d.arma]); spriteU[t as TipoU] = [sp, subir(sp)]; }
  for (const t of ASL.ORDEN_ASALTADORES) { const d = ASL.ASALTADORES[t], sp = saurioArmado(d.pal, ARMAS_H[d.arma]); spriteU[t as TipoU] = [sp, subir(sp)]; } // v0.99.348: asaltadores de caminos
  // v0.99.123: soldados propios de cada reino NPC (juego/ejercitos.ts): su uniforme, su arma y sus adornos
  for (const t of EJS.ORDEN_EJ) { const sp = soldadoEj(EJS.EJ[t].aspecto); spriteU[t as TipoU] = [sp, subir(sp)]; }
  const P_CHAMAN = { o: '#1a0f22', G: '#5a4a8a', g: '#3a2e66', e: '#7fe0ff', L: '#c0b0e0' };
  const chaman = saurioArmado(P_CHAMAN, (ctx) => { R(ctx, '#5a3a22', 16, 3, 1, 13); R(ctx, '#2a1c14', 15, 0, 3, 3); R(ctx, '#7fe0ff', 15, 0, 3, 3); R(ctx, '#ffffff', 16, 1, 1, 1); R(ctx, '#e8e0d0', 15, 4, 1, 1); R(ctx, '#e8e0d0', 17, 4, 1, 1); }); // báculo con orbe y colmillos
  const varano = (() => {
    const base = arte(RAPTOR, { o: '#1a1410', G: '#7a6a3a', e: '#ff4a2a' });
    const { c, ctx } = lienzo(16, 18);
    ctx.drawImage(base, 0, 4);
    R(ctx, '#1a1410', 5, 0, 5, 9); R(ctx, '#5f8f3a', 6, 1, 3, 3); R(ctx, '#8a3a5a', 6, 4, 3, 4); R(ctx, '#3a3229', 10, 0, 1, 8);
    return c;
  })();
  const wyvern = (() => {
    const { c, ctx } = lienzo(22, 16);
    const o = '#1a0f0f', g = '#7a2a2a', l = '#b84a3a';
    R(ctx, o, 4, 6, 12, 5); R(ctx, g, 5, 7, 10, 3); R(ctx, o, 14, 3, 7, 5); R(ctx, l, 15, 4, 5, 3); R(ctx, '#f2c230', 18, 4, 1, 1);
    R(ctx, o, 0, 8, 5, 2); R(ctx, o, 5, 0, 8, 7); R(ctx, l, 6, 1, 6, 5); R(ctx, g, 7, 2, 1, 4); R(ctx, g, 10, 2, 1, 4);
    R(ctx, o, 7, 11, 2, 3); R(ctx, o, 12, 11, 2, 3);
    return c;
  })();
  const ariete = (() => {
    const { c, ctx } = lienzo(22, 16);
    const o = '#2a1c14';
    R(ctx, o, 2, 2, 18, 6); R(ctx, '#7d5a30', 3, 3, 16, 4); R(ctx, '#9a6b3c', 3, 3, 16, 1); // tejadillo
    R(ctx, o, 0, 8, 22, 3); R(ctx, '#6b4426', 1, 9, 17, 1); R(ctx, '#5a6270', 18, 8, 4, 3); R(ctx, '#8a92a0', 19, 9, 2, 1); // tronco con cabeza de hierro
    for (const x of [3, 15]) { R(ctx, o, x - 1, 11, 5, 5); R(ctx, '#5a3a22', x, 12, 3, 3); R(ctx, '#c8901c', x + 1, 13, 1, 1); } // ruedas
    return c;
  })();
  const pirata = (() => {
    const { c, ctx } = lienzo(22, 18);
    const o = '#1a1410';
    R(ctx, o, 10, 0, 2, 12); R(ctx, o, 3, 1, 15, 9); R(ctx, '#2a2a2a', 4, 2, 13, 7); R(ctx, '#e8e0d0', 9, 3, 3, 3); R(ctx, '#e8e0d0', 9, 6, 1, 1); R(ctx, '#e8e0d0', 11, 6, 1, 1); // vela negra con calavera
    R(ctx, '#b8322e', 12, 0, 4, 2);
    R(ctx, o, 0, 11, 22, 5); R(ctx, '#4a6a2a', 1, 12, 20, 3); R(ctx, '#6a8a3a', 1, 12, 20, 1); R(ctx, o, 2, 16, 18, 2); // casco de escamas
    R(ctx, '#e8f4ff', 0, 16, 3, 1); R(ctx, '#e8f4ff', 19, 16, 3, 1);
    return c;
  })();
  const granadero = conArma(arte(SOLDADO, P_MOSQUETE), (ctx) => { R(ctx, '#2a2622', 11, 6, 4, 4); R(ctx, '#5a5450', 12, 7, 2, 2); R(ctx, '#ff9a3a', 14, 4, 1, 2); R(ctx, '#f2c230', 14, 3, 1, 1); });
  const anquilosaurio = (() => {
    const { c, ctx } = lienzo(24, 16);
    const o = '#1a1410';
    R(ctx, o, 3, 4, 17, 8); R(ctx, '#6a7a3a', 4, 5, 15, 6); for (let x = 5; x < 19; x += 3) { R(ctx, '#c8901c', x, 4, 2, 2); R(ctx, '#f2c230', x, 4, 1, 1); } // placas de latón
    R(ctx, o, 19, 6, 5, 5); R(ctx, '#7a8a4a', 20, 7, 3, 3); R(ctx, '#ff4a2a', 22, 7, 1, 1); // cabeza
    R(ctx, o, 0, 6, 4, 3); R(ctx, '#5a6a2a', 0, 7, 3, 1); R(ctx, o, 0, 5, 3, 5); R(ctx, '#8a92a0', 0, 6, 2, 3); // cola con maza
    for (const x of [5, 9, 14, 17]) R(ctx, o, x, 12, 2, 4);
    return c;
  })();
  const catapulta = (() => {
    const { c, ctx } = lienzo(22, 18);
    const o = '#2a1c14';
    R(ctx, o, 2, 10, 18, 4); R(ctx, '#7d5230', 3, 11, 16, 2); // base
    R(ctx, o, 12, 2, 2, 10); R(ctx, '#9a6b3c', 12, 3, 1, 9); R(ctx, o, 3, 1, 10, 3); R(ctx, '#9a6b3c', 4, 2, 8, 1); R(ctx, '#8a7f72', 3, 0, 3, 3); // brazo y piedra
    R(ctx, o, 15, 5, 5, 6); R(ctx, '#c8901c', 16, 6, 3, 4); R(ctx, 'rgba(220,220,220,0.6)', 16, 2, 3, 3); // caldera de latón
    for (const x of [3, 15]) { R(ctx, o, x - 1, 13, 5, 5); R(ctx, '#5a3a22', x, 14, 3, 3); }
    return c;
  })();
  const artilleria = (() => {
    const { c, ctx } = lienzo(22, 16);
    const o = '#1a1410';
    R(ctx, o, 6, 4, 15, 4); R(ctx, '#4a5058', 7, 5, 13, 2); R(ctx, '#6a7078', 7, 5, 13, 1); // cañón
    R(ctx, o, 3, 7, 10, 5); R(ctx, '#5a6270', 4, 8, 8, 3); R(ctx, '#c8901c', 4, 8, 8, 1); // cureña
    for (const x of [3, 11]) { R(ctx, o, x - 1, 10, 6, 6); R(ctx, '#5a3a22', x, 11, 4, 4); R(ctx, '#c8901c', x + 1, 12, 2, 2); }
    R(ctx, o, 0, 11, 4, 2);
    return c;
  })();
  const mecha = (() => {
    const { c, ctx } = lienzo(18, 22);
    const o = '#1a1410';
    R(ctx, o, 4, 4, 10, 10); R(ctx, '#6a7078', 5, 5, 8, 8); R(ctx, '#8a92a0', 5, 5, 8, 1); R(ctx, '#7fe0ff', 7, 7, 4, 2); // cuerpo y cabina
    R(ctx, o, 6, 0, 3, 5); R(ctx, '#5a5048', 7, 1, 1, 4); R(ctx, 'rgba(200,200,200,0.6)', 6, 0, 3, 1); // chimenea
    R(ctx, o, 0, 5, 5, 8); R(ctx, '#c8901c', 1, 6, 3, 6); R(ctx, o, 13, 5, 5, 8); R(ctx, '#c8901c', 14, 6, 3, 6); // brazos
    R(ctx, o, 4, 14, 4, 8); R(ctx, '#4a5058', 5, 15, 2, 6); R(ctx, o, 10, 14, 4, 8); R(ctx, '#4a5058', 11, 15, 2, 6); // piernas
    return c;
  })();
  const jineteWyvern = (() => {
    const { c, ctx } = lienzo(22, 18);
    const o = '#1a0f0f', g = '#2a6a4a', l = '#4aa86a';
    R(ctx, o, 4, 8, 12, 5); R(ctx, g, 5, 9, 10, 3); R(ctx, o, 14, 5, 7, 5); R(ctx, l, 15, 6, 5, 3); R(ctx, '#f2c230', 18, 6, 1, 1);
    R(ctx, o, 0, 10, 5, 2); R(ctx, o, 5, 2, 8, 7); R(ctx, l, 6, 3, 6, 5); R(ctx, g, 7, 4, 1, 4); R(ctx, g, 10, 4, 1, 4);
    R(ctx, o, 8, 3, 4, 6); R(ctx, '#b8322e', 9, 4, 2, 3); R(ctx, '#e8c8a0', 9, 2, 2, 2); // jinete
    R(ctx, o, 7, 13, 2, 3); R(ctx, o, 12, 13, 2, 3);
    return c;
  })();
  const ornitoptero = (() => {
    const { c, ctx } = lienzo(22, 14);
    const o = '#1a1410';
    R(ctx, o, 7, 5, 10, 5); R(ctx, '#c8901c', 8, 6, 8, 3); R(ctx, '#7fe0ff', 14, 6, 2, 2); // cuerpo
    R(ctx, o, 1, 1, 9, 5); R(ctx, '#e8dcc0', 2, 2, 7, 3); R(ctx, o, 12, 1, 9, 5); R(ctx, '#e8dcc0', 13, 2, 7, 3); // alas de lona
    R(ctx, '#7d5230', 5, 3, 1, 2); R(ctx, '#7d5230', 16, 3, 1, 2);
    R(ctx, o, 3, 7, 5, 2); R(ctx, '#8a7f72', 3, 7, 4, 1); R(ctx, o, 9, 10, 2, 3); R(ctx, o, 14, 10, 2, 3);
    return c;
  })();
  const cocheBlindado = (() => {
    const { c, ctx } = lienzo(22, 14);
    const o = '#1a1410';
    R(ctx, o, 2, 4, 18, 7); R(ctx, '#4a5a3a', 3, 5, 16, 5); R(ctx, '#6a7a4a', 3, 5, 16, 1); // casco
    R(ctx, o, 8, 1, 7, 4); R(ctx, '#3a4a2a', 9, 2, 5, 2); R(ctx, o, 14, 2, 7, 1); // torreta y ametralladora
    R(ctx, '#7fe0ff', 4, 6, 2, 2);
    for (const x of [3, 9, 15]) { R(ctx, o, x, 10, 5, 4); R(ctx, '#2a2e36', x + 1, 11, 3, 2); }
    return c;
  })();
  // v0.99.54: más máquinas de guerra (obús, carro lanzallamas, tanque ligero y tanque pesado)
  const obus = (() => {
    const { c, ctx } = lienzo(20, 16);
    const o = '#1a1410';
    for (let i = 0; i < 5; i++) R(ctx, o, 6 + i * 2, 7 - i * 1.5 | 0, 5, 5); // tubo grueso inclinado hacia arriba
    for (let i = 0; i < 5; i++) { R(ctx, '#3a3f48', 7 + i * 2, 8 - i * 1.5 | 0, 3, 3); R(ctx, '#6a7078', 7 + i * 2, 8 - i * 1.5 | 0, 3, 1); }
    R(ctx, o, 15, 0, 4, 4); R(ctx, '#1a1a1a', 16, 1, 2, 2); // boca
    R(ctx, o, 4, 8, 12, 4); R(ctx, '#7a5a2a', 5, 9, 10, 2); R(ctx, '#c8901c', 5, 9, 10, 1); R(ctx, o, 0, 10, 5, 2); // cureña y pala
    for (const x of [3, 12]) { R(ctx, o, x - 1, 10, 6, 6); R(ctx, '#5a3a22', x, 11, 4, 4); R(ctx, '#c8901c', x + 1, 12, 2, 2); }
    R(ctx, o, 16, 12, 3, 3); R(ctx, '#2a2e36', 17, 13, 1, 1); // balas apiladas
    return c;
  })();
  const lanzallamas = (() => {
    const { c, ctx } = lienzo(22, 15);
    const o = '#1a1410';
    R(ctx, o, 2, 3, 12, 9); R(ctx, '#8a3a22', 3, 4, 10, 7); R(ctx, '#c85a2a', 3, 4, 10, 1); for (const y of [6, 9]) R(ctx, '#c8901c', 3, y, 10, 1); // caldera
    R(ctx, o, 4, 0, 3, 4); R(ctx, '#5a5048', 5, 1, 1, 3); R(ctx, o, 13, 6, 5, 2); R(ctx, '#6a7078', 14, 6, 4, 1); // chimenea y boquilla
    R(ctx, '#ff7a2a', 18, 5, 3, 3); R(ctx, '#ffd23a', 18, 6, 2, 1); R(ctx, '#ffb02a', 21, 5, 1, 2);
    for (const x of [2, 9]) { R(ctx, o, x, 10, 5, 5); R(ctx, '#2a2e36', x + 1, 11, 3, 3); R(ctx, '#c8901c', x + 2, 12, 1, 1); }
    return c;
  })();
  const tanqueLigero = (() => {
    const { c, ctx } = lienzo(20, 13);
    const o = '#1a1410';
    R(ctx, o, 1, 8, 18, 5); R(ctx, '#4a4a52', 2, 9, 16, 3); for (let x = 3; x < 18; x += 3) R(ctx, '#7a7a82', x, 10, 1, 1); // orugas finas
    R(ctx, o, 3, 4, 13, 5); R(ctx, '#6a7a3a', 4, 5, 11, 3); R(ctx, '#8a9a4a', 4, 5, 11, 1); // casco bajo
    R(ctx, o, 6, 1, 6, 4); R(ctx, '#5a6a2a', 7, 2, 4, 2); R(ctx, o, 11, 2, 8, 2); R(ctx, '#3a3a42', 12, 2, 6, 1); R(ctx, '#7fe0ff', 7, 2, 1, 1); // torreta y cañón fino
    return c;
  })();
  const tanquePesado = (() => {
    const { c, ctx } = lienzo(28, 20);
    const o = '#1a1410';
    R(ctx, o, 0, 13, 28, 7); R(ctx, '#3a3a42', 1, 14, 26, 5); for (let x = 2; x < 26; x += 3) R(ctx, '#7a7a82', x, 15, 2, 3); // orugas anchas
    R(ctx, o, 2, 6, 23, 8); R(ctx, '#a8801c', 3, 7, 21, 6); R(ctx, '#d8b040', 3, 7, 21, 1); for (let x = 5; x < 23; x += 4) R(ctx, '#6a5010', x, 10, 1, 1); // casco de latón con remaches
    R(ctx, o, 8, 1, 10, 6); R(ctx, '#8a6420', 9, 2, 8, 4); R(ctx, '#c8901c', 9, 2, 8, 1); // torreta
    R(ctx, o, 17, 2, 11, 2); R(ctx, '#3a3a42', 18, 2, 9, 1); R(ctx, o, 17, 5, 9, 2); R(ctx, '#3a3a42', 18, 5, 7, 1); // dos cañones
    R(ctx, o, 3, 2, 3, 5); R(ctx, '#5a5048', 4, 3, 1, 4); R(ctx, '#5fc8f0', 10, 3, 2, 2); // chimenea y mirilla de éter
    return c;
  })();
  const submarino = (() => {
    const { c, ctx } = lienzo(22, 12);
    const o = '#0e1420';
    R(ctx, o, 1, 4, 20, 6); R(ctx, '#3a5a6a', 2, 5, 18, 4); R(ctx, '#5a8a9a', 2, 5, 18, 1); R(ctx, o, 8, 1, 5, 4); R(ctx, '#3a5a6a', 9, 2, 3, 2); R(ctx, o, 11, 0, 1, 2);
    for (const x of [5, 10, 15]) R(ctx, '#d8b040', x, 6, 2, 2);
    R(ctx, o, 20, 5, 2, 4); R(ctx, '#e8f4ff', 0, 10, 22, 1);
    return c;
  })();
  const fortaleza = (() => {
    const { c, ctx } = lienzo(30, 24);
    const o = '#1a1410';
    R(ctx, o, 2, 8, 26, 10); R(ctx, '#6a7078', 3, 9, 24, 8); R(ctx, '#8a92a0', 3, 9, 24, 1); // casco de hierro
    for (let x = 3; x < 27; x += 4) { R(ctx, o, x, 5, 3, 4); R(ctx, '#8a92a0', x, 6, 2, 2); } // almenas
    R(ctx, o, 11, 0, 8, 6); R(ctx, '#6a7078', 12, 1, 6, 5); R(ctx, '#b8322e', 14, 0, 3, 2); // torre del homenaje
    for (const x of [6, 14, 22]) { R(ctx, '#1a1410', x, 12, 2, 2); } // troneras
    for (const x of [4, 13, 22]) { R(ctx, o, x, 18, 5, 4); R(ctx, '#3a8ad8', x + 1, 18, 3, 3); R(ctx, '#7fe0ff', x + 2, 19, 1, 2); } // motores de éter
    return c;
  })();
  // v0.99.38: dragón ancestral con el generador de criaturas (como los dragones de la fauna, pero enorme, negro y oro)
  const DRAGON_ANC = { f: 'cuad', w: 58, h: 46, c1: '#5a1616', c2: '#e0a040', c3: '#f2c230', largo: 26, alto: 14, patas: 7, cab: 8, hocico: 6, cuello: 5, cola: 22, cuerno: '#f2d870', r: ['alas-grandes', 'cuernos', 'cresta', 'llamas', 'cola-larga', 'dientes'] } as const;
  const [dragonAncestral, dragonAncestral2] = dosFotogramas({ ...DRAGON_ANC, r: [...DRAGON_ANC.r] });
  // v0.99.38: leviatán redibujado (volumen, aletas, espuma) con dos fotogramas propios; el kraken está en bestiasNorte.ts (v0.99.172)
  const leviatanFr = (fr: number) => {
    const { c, ctx } = lienzo(48, 24);
    const o = '#04101a', a = '#1a6a7a', l = '#4ab4c4', b = '#c8e8d0', f = '#e0563a';
    const ys = (x: number) => 13 + Math.round(Math.sin(x * 0.26 + fr * 1.1) * 4);
    for (let x = 1; x < 37; x++) { const y = ys(x), r = x < 6 ? 1 + x * 0.4 : 3; R(ctx, o, x - 1, y - r - 1, 3, r * 2 + 3); }
    for (let x = 1; x < 37; x++) {
      const y = ys(x), r = x < 6 ? 1 + x * 0.4 : 3; R(ctx, a, x, y - r, 1, r * 2 + 1); R(ctx, l, x, y - r, 1, 1); if (r >= 2) R(ctx, b, x, y + r - 1, 1, 1);
      if (x % 4 === 0 && x > 5) { R(ctx, o, x - 1, y - r - 4, 3, 4); R(ctx, f, x, y - r - 3, 1, 3); } // aleta dorsal
    }
    const hy = ys(36) - 4; // cabeza con mandíbula abierta
    R(ctx, o, 35, hy - 1, 12, 9); R(ctx, a, 36, hy, 10, 7); R(ctx, l, 36, hy, 9, 2); R(ctx, o, 40, hy + 4 + fr, 7, 1);
    R(ctx, b, 41, hy + 5, 5, 2); for (let x = 40; x < 47; x += 2) { R(ctx, '#ffffff', x, hy + 3 + fr, 1, 1); }
    R(ctx, o, 41, hy + 1, 3, 2); R(ctx, '#ff4a2a', 42, hy + 1, 1, 1); R(ctx, o, 37, hy - 4, 2, 4); R(ctx, f, 38, hy - 3, 1, 3); // ojo y cuerno-aleta
    R(ctx, '#2a6aa0', 0, 20, 48, 4); R(ctx, '#e8f4ff', 0, 20, 48, 1); for (let x = 2 + fr * 2; x < 48; x += 5) R(ctx, '#ffffff', x, 21, 2, 1);
    return c;
  };
  const kraken = krakenNuevo(0), leviatan = leviatanFr(0);
  const general = conArma(arte(SOLDADO, { ...P_BASE, H: '#d6dce4', h: '#8a92a0', C: '#7a2a2a', c: '#4a1a1a', B: '#f2c230' }), (ctx) => { R(ctx, '#d6dce4', 13, 1, 1, 11); R(ctx, '#f2c230', 12, 11, 3, 1); R(ctx, '#b8322e', 2, 3, 4, 7); R(ctx, '#f2c230', 3, 4, 2, 2); });
  const domadora = conArma(arte(SOLDADO, { ...P_BASE, H: '#5a7a2a', h: '#3a5a1a', C: '#2a6a4a', c: '#1a4a2a', B: '#e8c8a0' }), (ctx) => { R(ctx, '#7d5230', 12, 2, 1, 11); R(ctx, '#7d5230', 13, 2, 2, 1); R(ctx, '#c8901c', 14, 3, 1, 3); R(ctx, '#f2c230', 6, 0, 4, 1); });
  const inventor = conArma(arte(SOLDADO, { ...P_BASE, H: '#5a5048', h: '#3a3229', C: '#a8801c', c: '#6a5010', B: '#efe2c4' }), (ctx) => { R(ctx, '#7fe0ff', 5, 3, 2, 2); R(ctx, '#7fe0ff', 9, 3, 2, 2); R(ctx, '#3a3229', 7, 3, 2, 1); R(ctx, '#8a92a0', 12, 7, 4, 3); R(ctx, '#c8901c', 15, 8, 1, 1); });
  for (const [t, sp] of [['heroe_general', general], ['heroe_domadora', domadora], ['heroe_inventor', inventor], ['dragon_ancestral', dragonAncestral], ['kraken', kraken], ['leviatan', leviatan], ['ornitoptero', ornitoptero], ['coche_blindado', cocheBlindado], ['obus', obus], ['lanzallamas_vapor', lanzallamas], ['tanque_ligero', tanqueLigero], ['tanque_pesado', tanquePesado], ['submarino', submarino], ['fortaleza', fortaleza], ['artilleria', artilleria], ['mecha', mecha], ['jinete_wyvern', jineteWyvern], ['granadero', granadero], ['anquilosaurio', anquilosaurio], ['catapulta', catapulta], ['pirata', pirata], ['ariete', ariete], ['espadachin', espadachin], ['ballestero', ballestero], ['mosquetero', mosquetero], ['automata', automata], ['fusilero', fusilero], ['tanque', tanque],
    ['dirigible', dirigible], ['dragon', dragon], ['bruto', bruto], ['chaman', chaman], ['varano', varano], ['wyvern', wyvern]] as [TipoU, HTMLCanvasElement][])
    spriteU[t] = [sp, subir(sp)];
  spriteU.kraken = [kraken, krakenNuevo(1)]; spriteU.leviatan = [leviatan, leviatanFr(1)]; spriteU.dragon_ancestral = [dragonAncestral, dragonAncestral2]; // v0.99.38
  // v0.99.42: gólems redibujados: cuerpo encorvado con hombros enormes, brazos largos y puños, 2 fotogramas al andar
  type PalG = { o: string; f: string; l: string; s: string; ojo: string };
  const golemFr = (p: PalG, fr: number, deco: (ctx: CanvasRenderingContext2D, fr: number) => void) => {
    const { c, ctx } = lienzo(24, 25), a = fr ? 1 : 0, b = fr ? 0 : 1;
    const cajas: [number, number, number, number][] = [
      [7, 16 + a, 4, 7 - a], [13, 16 + b, 4, 7 - b], // piernas
      [6, 22, 6, 2], [12, 22, 6, 2], // pies
      [6, 7, 12, 9], [8, 14, 8, 3], // torso y cintura
      [2, 4, 8, 6], [14, 4, 8, 6], // hombros
      [1, 9 + a, 3, 7], [20, 9 + b, 3, 7], // brazos (separados del cuerpo)
      [0, 15 + a, 5, 5], [19, 15 + b, 5, 5], // puños
      [9, 2, 6, 5], // cabeza hundida entre los hombros
    ];
    for (const [x, y, w, h] of cajas) R(ctx, p.o, x - 1, y - 1, w + 2, h + 2);
    for (const [x, y, w, h] of cajas) { R(ctx, p.f, x, y, w, h); R(ctx, p.l, x, y, w, 1); R(ctx, p.s, x, y + h - 1, w, 1); R(ctx, p.s, x + w - 1, y + 1, 1, h - 1); }
    R(ctx, p.o, 10, 4, 4, 2); R(ctx, p.ojo, 10, 4, 1, 1); R(ctx, p.ojo, 13, 4, 1, 1); // ceño y ojos
    R(ctx, p.s, 8, 11, 8, 1); R(ctx, p.o, 11, 17, 2, 1); // pecho y entrepierna
    R(ctx, p.o, 0, 18 + a, 5, 1); R(ctx, p.o, 19, 18 + b, 5, 1); // nudillos
    ctx.save(); ctx.translate(1, 0);
    deco(ctx, fr); ctx.restore();
    return c;
  };
  const golemLatonFr = (fr: number) => golemFr({ o: '#2a1c14', f: '#b07a2a', l: '#e0b050', s: '#7a5018', ojo: '#ffe08a' }, fr, (k) => {
    R(k, '#2a1c14', 8, 9, 6, 5); R(k, '#ff9a3c', 9, 10, 4, 3); R(k, '#ffe08a', 10, 11, 2, 1); // caldera encendida
    for (const [x, y] of [[3, 6], [7, 6], [14, 6], [18, 6], [6, 15], [15, 15]]) R(k, '#f2d080', x, y, 1, 1); // remaches
    R(k, '#2a1c14', 15, 0, 3, 6); R(k, '#4a4a52', 16, 1, 1, 5); R(k, 'rgba(220,220,220,0.7)', 16, 0, 2, 1); // chimenea
    engranajePeq(k, 4, 8);
  });
  const golemCoralFr = (fr: number) => golemFr({ o: '#4a0e1e', f: '#e0705a', l: '#ffa890', s: '#a84040', ojo: '#7ae8ff' }, fr, (k, f) => {
    for (const [x, h] of [[3, 4], [6, 3], [15, 3], [18, 5]] as [number, number][]) { R(k, '#ffb8a8', x, 5 - h, 1, h); R(k, '#ffb8a8', x - 1, 4 - h + (x % 2), 1, 1); R(k, '#ffb8a8', x + 1, 3 - h + 1, 1, 1); } // ramas de coral
    for (const [x, y] of [[7, 9], [12, 13], [9, 15], [2, 12], [18, 13]]) { R(k, '#f0e8d0', x, y, 2, 1); R(k, '#8a7a6a', x, y + 1, 2, 1); } // percebes
    R(k, '#3a8a7a', 14, 8 + f, 1, 4); R(k, '#3a8a7a', 6, 13, 1, 3); // algas
  });
  const golemCristalFr = (fr: number) => golemFr({ o: '#1a2638', f: '#6ab8e0', l: '#d0f2ff', s: '#3a7aa8', ojo: '#ffffff' }, fr, (k) => {
    for (const [x, h] of [[2, 4], [5, 6], [15, 5], [18, 3]] as [number, number][]) { R(k, '#1a2638', x - 1, 5 - h, 3, h); R(k, '#a8e4ff', x, 5 - h, 1, h); R(k, '#ffffff', x, 5 - h, 1, 1); } // esquirlas
    R(k, '#1a2638', 9, 9, 4, 4); R(k, '#bfa8ff', 10, 10, 2, 2); R(k, '#ffffff', 10, 10, 1, 1); // núcleo arcano
    R(k, '#d0f2ff', 6, 8, 1, 6); R(k, '#d0f2ff', 15, 12, 1, 3); // facetas
  });
  spriteU.golem_laton = [golemLatonFr(0), golemLatonFr(1)];
  spriteU.golem_coral = [golemCoralFr(0), golemCoralFr(1)];
  spriteU.golem_cristal = [golemCristalFr(0), golemCristalFr(1)];
  // v0.99.42: lamesombras (sombra con zarcillos que se arrastran), rata de chatarra y salamandra de ceniza con el generador
  const lameFr = (fr: number) => { const { c, ctx } = lienzo(18, 12);
    ctx.fillStyle = '#0c0a14'; ctx.beginPath(); ctx.ellipse(9, 7, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1e3e'; ctx.beginPath(); ctx.ellipse(9, 6, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3e2e58'; ctx.beginPath(); ctx.ellipse(8, 5, 3, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 5; i++) { const x = 2 + i * 3 + (fr ? 1 : 0), l = 2 + ((i + fr) % 2); R(ctx, '#0c0a14', x, 10, 1, l); R(ctx, '#0c0a14', x + (i % 2 ? 1 : -1), 10 + l - 1, 1, 1); } // zarcillos
    R(ctx, '#0c0a14', 13, 3, 4, 2); R(ctx, '#e8e0f0', 14, 5, 1, 1); R(ctx, '#e8e0f0', 16, 5, 1, 1); // boca con colmillos
    R(ctx, '#f2f06a', 10, 4, 2, 1); R(ctx, '#f2f06a', 13, 4, 1, 1); R(ctx, '#ffffff', 10, 4, 1, 1); return c; };
  spriteU.lamesombras = [lameFr(0), lameFr(1)];
  spriteU.rata_chatarra = dosFotogramas({ f: 'cuad', w: 20, h: 12, c1: '#6a6a72', c2: '#9a9aa2', c3: '#ff3a2a', largo: 9, alto: 4, patas: 2, cab: 4, hocico: 3, cuello: 0, cola: 8, r: ['orejas', 'ojo-grande', 'cola-curva', 'pelaje'] }).map((cv) => { const k = cv.getContext('2d')!; R(k, '#c8963a', 8, 5, 3, 1); R(k, '#4a4a52', 6, 4, 1, 1); R(k, '#c8963a', 11, 4, 1, 1); return cv; }) as [HTMLCanvasElement, HTMLCanvasElement];
  // v0.99.151: fauna del norte (Z4) y sus dos jefes legendarios
  spriteU.mamut_lanudo = dosFotogramas({ f: 'cuad', w: 40, h: 32, c1: '#5a3a22', c2: '#8a6040', c3: '#f0e8d0', largo: 20, alto: 12, patas: 7, cab: 8, hocico: 2, cuello: 0, cola: 4, r: ['trompa', 'colmillos', 'lana', 'joroba', 'cola-corta'] });
  perezosa(spriteU, 'oso_polar', () => dosHD({ f: 'cuad', w: 30, h: 20, c1: '#c8ccd0', c2: '#f4f6f8', c3: '#1a1a1a', largo: 15, alto: 8, patas: 4, cab: 6, hocico: 3, cuello: 1, cola: 2, r: ['pelaje', 'orejas', 'cola-corta'] }));
  for (const t of IDS_BP) if (PINCEL_BP[t]) spriteU[t] = [PINCEL_BP[t](0), PINCEL_BP[t](1)]; else perezosa(spriteU, t, () => dosDe(DIB_BP[t]));
  for (const [t, f] of Object.entries(NOCTURNOS_HD)) spriteU[t as TipoU] = [f(0), f(1)]; // v0.99.276: nocturnos redibujados // v0.99.190: los 100 enemigos del continente helado (humanoides con su propio pincel)
  perezosa(spriteU, 'lobo_blanco', () => dosHD({ f: 'cuad', w: 24, h: 15, c1: '#a8b0b8', c2: '#e8ecf0', c3: '#7ab8e0', largo: 11, alto: 5, patas: 4, cab: 5, hocico: 4, cuello: 1, cola: 7, r: ['pelaje', 'orejas', 'cola-curva', 'dientes'] }));
  perezosa(spriteU, 'morsa', () => dosHD({ f: 'cuad', w: 30, h: 16, c1: '#6a4a3a', c2: '#a87a5a', c3: '#f0e8d0', largo: 18, alto: 7, patas: 1, cab: 6, hocico: 2, cuello: 0, cola: 4, r: ['colmillos', 'barba', 'cola-corta'] }));
  spriteU.mamut_ancestral = dosFotogramas({ f: 'cuad', w: 64, h: 48, c1: '#3a2a22', c2: '#6a5a4a', c3: '#bfe8ff', largo: 32, alto: 18, patas: 11, cab: 12, hocico: 3, cuello: 0, cola: 5, r: ['trompa', 'colmillos', 'lana', 'joroba', 'hielo', 'cola-corta'] });
  perezosa(spriteU, 'sierpe_escarcha', () => dosHD({ f: 'cuad', w: 60, h: 44, c1: '#3a6a90', c2: '#bfe8ff', c3: '#ffffff', largo: 26, alto: 10, patas: 7, cab: 9, hocico: 6, cuello: 6, cola: 22, cuerno: '#e8f4ff', r: ['alas-grandes', 'cuernos', 'hielo', 'cola-larga', 'dientes', 'cresta'] }));
  // v0.99.152: la trompapala (animal raro del norte): lanuda, con la trompa acabada en una pala ancha de hueso
  spriteU.trompapala = dosFotogramas({ f: 'cuad', w: 40, h: 30, c1: '#7a6a8a', c2: '#a89ab8', c3: '#e8e0d0', largo: 19, alto: 10, patas: 6, cab: 8, hocico: 2, cuello: 0, cola: 3, r: ['trompa', 'lana', 'orejas', 'cola-corta'] }).map((cv) => {
    const k = cv.getContext('2d')!, W = cv.width, H = cv.height;
    // la pala: una placa ancha y curva al final de la trompa, a ras de suelo
    R(k, '#2a2430', W - 6, 18, 4, H - 22); R(k, '#7a6a8a', W - 5, 18, 2, H - 22); R(k, '#a89ab8', W - 5, 19, 1, H - 24); // la trompa, de la cabeza al suelo
    R(k, '#3a3440', W - 12, H - 6, 12, 4); R(k, '#e8e0d0', W - 11, H - 5, 10, 2); R(k, '#ffffff', W - 11, H - 5, 10, 1); R(k, '#c8bca8', W - 11, H - 3, 10, 1);
    R(k, '#e8f4ff', W - 13, H - 3, 2, 2); R(k, '#e8f4ff', W - 2, H - 4, 2, 2); // nieve apartada
    return cv;
  });
  for (const m of [spritesBestiasNorte(), spritesDragonCaldera(), spritesBestiasArcanas()]) for (const [k, v] of Object.entries(m)) spriteU[k as TipoU] = v.map((c) => sinMotas(c)); // v0.99.332: + bestias arcanas // v0.99.173: + dragones de caldera
  // // v0.99.169-170: guardianes y monstruos de los encargos de las princesas del norte (dibujados a mano)
  perezosa(spriteU, 'salamandra_ceniza', () => dosHD({ f: 'cuad', w: 26, h: 12, c1: '#3a2a26', c2: '#ff7a2a', c3: '#ffd04a', largo: 12, alto: 4, patas: 2, cab: 4, hocico: 3, cuello: 0, cola: 10, r: ['llamas', 'cola-larga', 'ojo-grande'] }));
  // v0.99.41: dragón (tuyo, con silla de latón y engranajes) y wyvern de la horda, con el generador de criaturas
  const conSilla = (cv: HTMLCanvasElement) => {
    const k = cv.getContext('2d')!, x = Math.round(an(cv) * 0.42), y = Math.round(al(cv) * 0.5); k.save(); k.scale(densidad(cv), densidad(cv));
    R(k, '#2a1c14', x - 1, y - 1, 9, 4); R(k, '#c8901c', x, y, 7, 2); R(k, '#f2c230', x, y, 7, 1); // silla de latón
    R(k, '#2a1c14', x + 2, y + 2, 1, 4); R(k, '#5a3a22', x + 1, y + 5, 3, 1); // estribo
    engranajePeq(k, x + 6, y + 2); k.restore();
    return cv;
  };
  spriteU.dragon = dosHD({ f: 'cuad', w: 38, h: 30, c1: '#8a6420', c2: '#e8c060', c3: '#7fe0ff', largo: 16, alto: 8, patas: 6, cab: 6, hocico: 4, cuello: 4, cola: 13, cuerno: '#f2d870', r: ['alas-grandes', 'cuernos', 'cresta', 'cola-larga', 'dientes'] }).map(conSilla) as [HTMLCanvasElement, HTMLCanvasElement];
  // dragón de la luna (v0.99.172): ya no es el dragón de siempre recoloreado: más esbelto, cuello largo, alas de PLUMAS plateadas,
  // escarcha y una media luna en la frente
  spriteU.dragon_luna = dosHD({ f: 'cuad', w: 40, h: 32, c1: '#7a8ab8', c2: '#e8eef8', c3: '#bfe4ff', largo: 15, alto: 7, patas: 7, cab: 6, hocico: 4, cuello: 6, cola: 15, cuerno: '#eef4ff', r: ['alas-plumas', 'cuernos', 'cola-larga', 'hielo'] }).map((cv) => {
    return conSilla(cv);
  }) as [HTMLCanvasElement, HTMLCanvasElement];
  spriteU.jinete_wyvern = dosFotogramas({ f: 'bipedo', w: 32, h: 30, c1: '#2e6a4a', c2: '#a8d890', c3: '#f2c230', largo: 13, alto: 6, patas: 5, cab: 5, hocico: 4, cuello: 4, cola: 12, cuerno: '#e8dcb8', r: ['alas', 'cuernos', 'cola-larga'] }).map((cv) => {
    conSilla(cv); ponerJinete(cv, Math.round(cv.width * 0.42), Math.round(cv.height * 0.5) - 13, { casco: '#8a92a0', tela: '#b8322e', capa: '#7a1a1a', punta: '#d8dce4', pluma: '#f2c230' }); // v0.99.172: jinete grande y claro
    return cv;
  }) as [HTMLCanvasElement, HTMLCanvasElement];
  // v0.99.150: jinete de búho nival (tropa polar de la Z4): búho blanco moteado, jinete con pieles y lanza
  spriteU.jinete_buho = [0, 1].map((fr) => ponerJinete(buhoFr(fr), 17, 5, { casco: '#f0f0ea', tela: '#d8dce0', capa: '#5a8ab0', punta: '#9ad8ff', pluma: '#9ad8ff' }, fr)) as [HTMLCanvasElement, HTMLCanvasElement]; // v0.99.172: búho de verdad con jinete claro
  perezosa(spriteU, 'wyvern', () => dosHD({ f: 'bipedo', w: 32, h: 26, c1: '#7a2a2a', c2: '#d08060', c3: '#f2c230', largo: 13, alto: 6, patas: 5, cab: 5, hocico: 4, cuello: 4, cola: 12, cuerno: '#e8dcb8', r: ['alas', 'cuernos', 'cola-larga', 'dientes'] }));

  // ---------------- v0.42: tropas nuevas ----------------
  const P_ARQUERO = { ...P_BASE, H: '#3f6a2a', h: '#5a8a3a', C: '#4a6a2a', c: '#33501e' };
  const arquero = conArma(arte(SOLDADO, P_ARQUERO), (ctx) => {
    R(ctx, '#7d5230', 13, 3, 1, 1); R(ctx, '#7d5230', 14, 4, 1, 6); R(ctx, '#7d5230', 13, 10, 1, 1); R(ctx, '#e8e0cc', 13, 4, 1, 6); // arco y cuerda
    R(ctx, '#6b4426', 2, 7, 2, 5); R(ctx, '#d6dce4', 2, 6, 1, 1); R(ctx, '#d6dce4', 3, 5, 1, 1); // carcaj con flechas
  });
  const explorador = (() => {
    const base = arte(RAPTOR, { o: '#1f2a12', G: '#8ab84a', e: '#2a1c14' });
    const { c, ctx } = lienzo(16, 17);
    ctx.drawImage(base, 0, 3);
    R(ctx, '#2a1c14', 5, 0, 4, 8); R(ctx, '#f0c8a0', 6, 1, 2, 2); R(ctx, '#3f6a2a', 6, 3, 2, 4); R(ctx, '#c8901c', 5, 0, 4, 1); // jinete ligero con capucha
    R(ctx, '#e8e0cc', 9, 3, 3, 1); // catalejo
    return c;
  })();
  const caballeriaRaptor = (() => {
    const base = arte(RAPTOR, { o: '#1a1410', G: '#8a5a30', e: '#ff4a2a' });
    const { c, ctx } = lienzo(16, 18);
    ctx.drawImage(base, 0, 4);
    R(ctx, '#5a6270', 7, 9, 6, 2); R(ctx, '#8a92a0', 7, 9, 6, 1); // barda de hierro
    R(ctx, '#2a1c14', 5, 0, 5, 9); R(ctx, '#8f969f', 6, 0, 3, 3); R(ctx, '#d6dce4', 6, 1, 3, 1); R(ctx, '#6a7280', 6, 3, 3, 5); // jinete con yelmo y cota
    R(ctx, '#5a3a22', 10, 0, 1, 9); R(ctx, '#d6dce4', 10, 0, 1, 2); R(ctx, '#b8322e', 11, 1, 2, 2); // lanza con banderola
    return c;
  })();
  const triceratopsCarga = (() => {
    const base = arte(TRICERATOPS, PALETAS.triceratops[0]);
    const { c, ctx } = lienzo(28, 24);
    ctx.drawImage(base, 0, 8);
    R(ctx, '#2a1c14', 5, 11, 12, 3); R(ctx, '#b8322e', 6, 12, 10, 1); R(ctx, '#c8901c', 6, 13, 10, 1); // manta
    R(ctx, '#2a1c14', 6, 2, 10, 10); R(ctx, '#7d5230', 7, 3, 8, 8); R(ctx, '#9a6b3c', 7, 3, 8, 1); for (let x = 7; x < 15; x += 2) R(ctx, '#2a1c14', x, 2, 1, 1); // torre de madera
    R(ctx, '#f0c8a0', 9, 0, 2, 2); R(ctx, '#8f969f', 9, 0, 2, 1); R(ctx, '#5a3a22', 12, 0, 1, 4); R(ctx, '#d6dce4', 12, 0, 1, 1); // guerrero en la torre
    return c;
  })();
  const P_INGENIERO = { ...P_BASE, H: '#c8901c', h: '#f2c230', C: '#8a5a2a', c: '#6a4420', B: '#3a3229' };
  const ingeniero = conArma(arte(SOLDADO, P_INGENIERO), (ctx) => {
    R(ctx, '#7fe0ff', 5, 4, 2, 1); R(ctx, '#7fe0ff', 9, 4, 2, 1); // gafas
    R(ctx, '#8a92a0', 13, 6, 1, 6); R(ctx, '#8a92a0', 12, 5, 3, 1); R(ctx, '#8a92a0', 12, 5, 1, 2); // llave inglesa
    R(ctx, '#2a1c14', 0, 10, 4, 4); R(ctx, '#b8322e', 1, 11, 2, 2); // caja de herramientas
  });
  for (const [t, sp] of [['arquero', arquero], ['lagarto_explorador', explorador], ['caballeria_raptor', caballeriaRaptor], ['triceratops_carga', triceratopsCarga], ['ingeniero', ingeniero]] as [TipoU, HTMLCanvasElement][])
    spriteU[t] = [sp, subir(sp)];

  // tienda del campamento saurio (32x26)
  const { c, ctx } = lienzo(40, 28);
  R(ctx, 'rgba(0,0,0,0.25)', 3, 24, 34, 3);
  for (const [x, w, col, osc] of [[2, 18, '#9a6b3c', '#6b4426'], [18, 20, '#7d5a30', '#553a1c']] as [number, number, string, string][]) {
    for (let y = 0; y < 18; y++) {
      const half = Math.round(((y + 1) / 18) * (w / 2));
      R(ctx, '#2a1c14', x + w / 2 - half - 1, 6 + y, half * 2 + 2, 1);
      R(ctx, col, x + w / 2 - half, 6 + y, half, 1);
      R(ctx, osc, x + w / 2, 6 + y, half, 1);
    }
    R(ctx, '#140e08', x + w / 2 - 2, 17, 4, 7);
    R(ctx, '#5a3a22', x + w / 2, 2, 1, 5);
  }
  R(ctx, '#e8e0cc', 1, 22, 4, 1); R(ctx, '#e8e0cc', 2, 21, 1, 3); R(ctx, '#e8e0cc', 34, 23, 5, 1);
  R(ctx, '#b8322e', 21, 2, 5, 3);
  tienda = c;
  crearTropasNuevas();
  crearBestias();
  Object.assign(spriteU, crearMaquinas()); // v0.99.58: máquinas de guerra rehechas y dirigibles de guerra nuevos
  // v0.99.157: el Rompevientos tiene ya su dibujo propio en render/maquinas.ts
  Object.assign(spriteU, crearBarcosEnemigos()); // v0.99.62: 50 piratas de la Z2 y 10 navíos de la Z3
  for (const [t, f] of Object.entries(BESTIAS_HD)) spriteU[t as TipoU] = [f(0), f(1)]; // v0.99.277: mantis a mano
  for (const [t, d] of Object.entries(MAMUTS)) perezosa(spriteU, t as TipoU, () => dosHD(d)); // v0.99.386
  // v0.99.290: tropas de tierra de la Era Polar (Bastión de las nieves)
  spriteU.jinete_mamut = [0, 1].map((fr) => {
    const m = mamut(44, { pelo: '#7a5236', colmillo: '#f4ecd8' }, fr), { c, ctx } = lienzo(m.width, m.height + 12);
    ctx.drawImage(m, 0, 12);
    const x = Math.round(m.width * 0.5), y = 12 + Math.round(m.height * 0.12);
    R(ctx, '#2a1c14', x - 4, y - 1, 13, 4); R(ctx, '#b8322e', x - 3, y, 11, 2); R(ctx, '#f2c230', x - 3, y, 11, 1); // manta de guerra
    for (const xx of [x - 3, x + 7]) { R(ctx, '#2a1c14', xx, y + 2, 1, 6); R(ctx, '#c8901c', xx, y + 8, 2, 1); } // correas
    return ponerJinete(c, x - 2, y - 14, { casco: '#e8e8f0', tela: '#5a8ab0', capa: '#2e4a6a', punta: '#bfe8ff', pluma: '#9ad8ff' }, fr);
  }) as [HTMLCanvasElement, HTMLCanvasElement];
  spriteU.husar = dosFotogramas({ f: 'cuad', w: 32, h: 28, c1: '#3a2414', c2: '#6a4428', c3: '#140c08', largo: 16, alto: 8, patas: 10, cab: 5, hocico: 4, cuello: 6, cola: 6, r: ['crin', 'cola-crin', 'orejas', 'calcetines'] }).map((cv, fr) => { // v0.99.292: húsar a caballo (caballo castaño oscuro)
    conSilla(cv); return ponerJinete(cv, Math.round(cv.width * 0.42), Math.round(cv.height * 0.5) - 13, { casco: '#1a1a22', tela: '#2e4a8a', capa: '#b8322e', punta: '#d8dce4', pluma: '#f2c230' }, fr);
  }) as [HTMLCanvasElement, HTMLCanvasElement];
  spriteU.jinete_grifo = dosFotogramas({ f: 'cuad', w: 38, h: 32, c1: '#e8eef8', c2: '#ffffff', c3: '#3a6ab0', largo: 17, alto: 8, patas: 7, cab: 6, hocico: 0, cuello: 4, cola: 9, r: ['alas', 'cabeza-ave', 'cola-larga'] }).map((cv, fr) => {
    conSilla(cv); return ponerJinete(cv, Math.round(cv.width * 0.42), Math.round(cv.height * 0.5) - 13, { casco: '#c8902c', tela: '#2e5a8a', capa: '#1e3a5a', punta: '#7fe0ff', pluma: '#7fe0ff' }, fr); // v0.99.291
  }) as [HTMLCanvasElement, HTMLCanvasElement];
  spriteU.oso_guerra = dosFotogramas({ f: 'cuad', w: 32, h: 22, c1: '#cfd4d8', c2: '#f8fafc', c3: '#1a1a1a', largo: 16, alto: 9, patas: 5, cab: 6, hocico: 3, cuello: 1, cola: 1, r: ['orejas', 'pelaje', 'cola-corta'] }).map((cv) => {
    const k = cv.getContext('2d')!, x = Math.round(cv.width * 0.3), y = Math.round(cv.height * 0.32);
    R(k, '#2a1c14', x - 1, y - 1, 12, 5); R(k, '#7a4a2a', x, y, 10, 3); R(k, '#8a92a0', x + 1, y, 3, 2); R(k, '#8a92a0', x + 6, y, 3, 2); R(k, '#d8dce4', x + 1, y, 3, 1); R(k, '#d8dce4', x + 6, y, 3, 1); // barda de cuero y placas
    return cv;
  }) as [HTMLCanvasElement, HTMLCanvasElement];
  vestir(spriteU as unknown as Record<string, HTMLCanvasElement[]>, { ...HN.HORDA_NUEVA, ...ASL.ASALTADORES }); // LO ÚLTIMO, para que mande sobre los dibujos viejos: soldados, saurios y jinetes con volumen y poses propias (render/figuras/)
}

// ---------------- v0.99.21: tropas nuevas (arsenal.ts) ----------------
type Arma = 'lanza' | 'alabarda' | 'arco' | 'espada' | 'maza' | 'hacha' | 'arcabuz' | 'escudo' | 'farol' | 'arpon' | 'canon' | 'florete' | 'llave' | 'piolet' | 'red' | 'taladro' | 'sellos' | 'garfio' | 'carga';
const ACERO = '#d6dce4', MADERA = '#5a3a22';
function dibArma(ctx: CanvasRenderingContext2D, a: Arma) {
  switch (a) {
    case 'lanza': R(ctx, MADERA, 13, 2, 1, 13); R(ctx, ACERO, 12, 0, 3, 2); break;
    case 'alabarda': R(ctx, MADERA, 13, 1, 1, 14); R(ctx, ACERO, 14, 1, 2, 4); R(ctx, ACERO, 12, 0, 1, 2); break;
    case 'arco': R(ctx, '#7d5230', 13, 4, 1, 8); R(ctx, '#7d5230', 12, 3, 1, 1); R(ctx, '#7d5230', 12, 12, 1, 1); R(ctx, '#e8e0cc', 12, 4, 1, 8); break;
    case 'espada': R(ctx, ACERO, 13, 3, 1, 7); R(ctx, '#c8901c', 12, 10, 3, 1); R(ctx, MADERA, 13, 11, 1, 2); break;
    case 'maza': R(ctx, MADERA, 13, 6, 1, 7); R(ctx, '#4a4e58', 12, 3, 3, 3); R(ctx, ACERO, 11, 4, 1, 1); R(ctx, ACERO, 15, 4, 1, 1); R(ctx, ACERO, 13, 2, 1, 1); break;
    case 'hacha': R(ctx, MADERA, 13, 4, 1, 9); R(ctx, ACERO, 14, 3, 2, 4); break;
    case 'arcabuz': R(ctx, '#3a3229', 9, 8, 7, 2); R(ctx, MADERA, 9, 9, 3, 2); R(ctx, '#e86a2a', 15, 7, 1, 1); break;
    case 'escudo': R(ctx, '#7d5230', 1, 7, 4, 6); R(ctx, '#c8901c', 2, 9, 2, 2); R(ctx, ACERO, 13, 4, 1, 7); break;
    case 'farol': R(ctx, '#3a3229', 13, 7, 1, 2); R(ctx, '#2a1c14', 12, 9, 3, 3); R(ctx, '#ffe08a', 13, 10, 1, 1); R(ctx, '#e8e8f0', 2, 4, 1, 7); break;
    case 'arpon': R(ctx, MADERA, 13, 3, 1, 12); R(ctx, ACERO, 12, 1, 3, 2); R(ctx, ACERO, 12, 3, 1, 1); R(ctx, ACERO, 14, 3, 1, 1); R(ctx, '#e8e0cc', 14, 6, 1, 6); break;
    case 'canon': R(ctx, '#d8b040', 8, 9, 8, 3); R(ctx, '#8a6a1c', 8, 12, 3, 2); R(ctx, '#2a1c14', 15, 10, 1, 1); break;
    case 'florete': R(ctx, '#e8e8f0', 13, 1, 1, 10); R(ctx, '#d8b040', 12, 11, 3, 1); break;
    case 'llave': R(ctx, '#8a8f98', 13, 5, 1, 9); R(ctx, '#8a8f98', 12, 2, 3, 3); R(ctx, '#2a1c14', 13, 3, 1, 1); break;
    case 'piolet': R(ctx, MADERA, 13, 4, 1, 10); R(ctx, ACERO, 11, 3, 5, 1); R(ctx, ACERO, 11, 4, 1, 1); break;
    case 'red': R(ctx, '#c8b88a', 11, 6, 5, 5); R(ctx, '#7a6a4a', 12, 7, 1, 1); R(ctx, '#7a6a4a', 14, 9, 1, 1); R(ctx, MADERA, 1, 5, 1, 9); break;
    case 'taladro': R(ctx, '#d8b040', 10, 8, 4, 3); R(ctx, '#8a8f98', 14, 8, 2, 1); R(ctx, '#8a8f98', 14, 10, 2, 1); R(ctx, '#e8e8f0', 11, 6, 1, 2); break;
    case 'sellos': R(ctx, '#d8b040', 12, 7, 3, 3); R(ctx, '#7fe0ff', 13, 8, 1, 1); R(ctx, '#7fe0ff', 12, 4, 1, 1); R(ctx, '#7fe0ff', 13, 3, 1, 1); break;
    case 'garfio': R(ctx, '#8a8f98', 13, 3, 1, 9); R(ctx, '#8a8f98', 12, 2, 1, 2); R(ctx, '#8a8f98', 14, 2, 1, 2); R(ctx, '#c8b88a', 14, 6, 1, 7); break;
    case 'carga': R(ctx, '#7a3a1c', 12, 8, 3, 4); R(ctx, '#3a3229', 13, 6, 1, 2); R(ctx, '#ffd04a', 13, 5, 1, 1); break;
  }
}
/** [tipo, casco claro/oscuro, ropa clara/oscura, piel, arma, extra] */
const NUEVAS: [TipoU, string, string, string, string, Arma, ((ctx: CanvasRenderingContext2D) => void)?][] = [
  ['rodelero', '#8f969f', '#c4c9d0', '#7a4a2a', '#54321c', 'escudo'],
  ['alabardero', '#8f969f', '#c4c9d0', '#c8901c', '#8f6514', 'alabarda'],
  ['arcabucero', '#3a3229', '#5a4a3a', '#6a2a2a', '#4a1c1c', 'arcabuz'],
  ['zapador', '#c8963a', '#6a4a2a', '#5a4a3a', '#3a2e24', 'taladro'],
  ['guardabosques', '#2a5a2a', '#3f7a4a', '#3f7a4a', '#2a5232', 'arco'],
  ['cazador_nieve', '#e8e8f0', '#ffffff', '#d8d8e0', '#a9b0bb', 'lanza'],
  ['guerrillero_selva', '#3a5a1c', '#5a8a2a', '#6a8a3a', '#4a6a2a', 'hacha'],
  ['montero', '#7a5a3a', '#a87a4a', '#8a6a4a', '#5a4430', 'piolet'],
  ['batidor_pantano', '#5a6a3a', '#7a8a4a', '#4a5a3a', '#34402a', 'red'],
  ['coracero_ceniza', '#3a3a3e', '#5a5a62', '#3a3a3e', '#24242a', 'maza', (ctx) => R(ctx, '#e86a2a', 6, 9, 4, 1)],
  ['cazasombras', '#2a2a3a', '#4a4a5a', '#2a2a3a', '#1a1a24', 'farol'],
  ['rompesaurios', '#8f969f', '#c4c9d0', '#6a3a1c', '#4a2812', 'maza'],
  ['cazabestias', '#7a5a3a', '#a87a4a', '#7a6a3a', '#54482a', 'red'],
  ['matagigantes', '#5a5048', '#8a8078', '#7a2a2a', '#521c1c', 'arpon'],
  ['exorcista', '#e8e0c8', '#ffffff', '#3a3e48', '#24262e', 'sellos'],
  ['desguazador', '#c8963a', '#e8b860', '#4a5058', '#2e3238', 'llave'],
  ['duelista', '#2a2a2a', '#4a4a4a', '#8a1c2e', '#5a1020', 'florete'],
  ['guardia_real', '#d8b040', '#f2d060', '#b8322e', '#82201e', 'escudo', (ctx) => { R(ctx, '#f2c230', 6, 9, 4, 1); R(ctx, '#e04a3a', 7, 0, 2, 2); }],
  ['asaltador', '#3a3229', '#5a4a3a', '#4a4a3a', '#34342a', 'garfio'],
  ['saboteador', '#3a3229', '#5a4a3a', '#5a3a2a', '#3a2418', 'carga'],
  ['infante_marina', '#1f3a66', '#2f4a7a', '#2f6fb0', '#1f4a7a', 'espada', (ctx) => R(ctx, '#e8e8f0', 6, 9, 4, 1)],
  ['arponero', '#5a6a7a', '#8a9aaa', '#3a8ab0', '#2a6a8a', 'arpon'],
  ['abordador', '#7a2a2a', '#a83a3a', '#2a3a5a', '#1a2a44', 'hacha'],
  ['artillero_naval', '#1f3a66', '#2f4a7a', '#2f4a7a', '#1f3a66', 'canon'],
  // v0.99.290: tropas de tierra de la Era Polar: gorros de piel, capas blancas, hielo y latón
  ['lancero_glaciar', '#e8e8f0', '#ffffff', '#5a8ab0', '#3a6a90', 'lanza', (ctx) => { R(ctx, '#bfe8ff', 12, 0, 3, 2); R(ctx, '#f4f6f8', 2, 8, 2, 6); }],
  ['hachero_escarcha', '#9ab8d0', '#d8ecf8', '#6a7a8a', '#4a5a6a', 'hacha', (ctx) => { R(ctx, '#bfe8ff', 14, 3, 2, 4); R(ctx, '#e8e8f0', 5, 0, 6, 1); }],
  ['tirador_ventisca', '#f0f0f4', '#ffffff', '#e0e4ec', '#b8c0cc', 'arcabuz', (ctx) => { R(ctx, '#c8901c', 11, 7, 3, 1); R(ctx, '#9ad8ff', 13, 7, 1, 1); }],
  ['guardia_aurora', '#c8902c', '#f2c230', '#5a7898', '#3e5670', 'escudo', (ctx) => { R(ctx, '#6ae0a0', 2, 8, 2, 1); R(ctx, '#b88ae8', 2, 10, 2, 1); R(ctx, '#9ad8ff', 7, 0, 2, 2); }],
  // v0.99.292: tropas de la Era Industrial: casacas, chacós con penacho, acero y latón
  ['infante_linea', '#1e2a4a', '#2e3a6a', '#2e4a8a', '#1e3060', 'arcabuz', (ctx) => { R(ctx, '#e8e8f0', 6, 9, 4, 1); R(ctx, '#d8432e', 7, 0, 2, 1); R(ctx, '#d8dce4', 15, 5, 1, 3); }],
  ['tirador_elite', '#3a4a2a', '#5a6a3a', '#4a5a3a', '#2e3a24', 'arcabuz', (ctx) => { R(ctx, '#c8901c', 10, 7, 4, 1); R(ctx, '#9ad8ff', 13, 7, 1, 1); R(ctx, '#3a2a1e', 7, 9, 2, 5); }],
  ['ametrallador', '#4a4a52', '#6a6a72', '#5a4a3a', '#3a3024', 'arcabuz', (ctx) => { R(ctx, '#3a3a42', 9, 10, 7, 1); R(ctx, '#3a3a42', 9, 11, 7, 1); R(ctx, '#c8901c', 2, 8, 3, 5); R(ctx, '#c8c8c8', 3, 6, 1, 2); }],
  ['coracero_acero', '#c4c9d0', '#e8ecf0', '#8f969f', '#6a7078', 'espada', (ctx) => { R(ctx, '#ffffff', 6, 9, 2, 2); R(ctx, '#d8432e', 7, 0, 2, 2); }],
  ['morteristas', '#5a4a3a', '#7a6a5a', '#4a5a3a', '#34402a', 'canon', (ctx) => { R(ctx, '#2a1c14', 11, 7, 4, 5); R(ctx, '#c8901c', 12, 7, 2, 4); R(ctx, '#1a1a14', 12, 6, 2, 1); }],
  // v0.99.291: tropas de la Era del Éter: latón, cristal y brillo azul
  ['fusilero_eter', '#3a4a6a', '#5a6a8a', '#2e5a8a', '#1e3a5a', 'arcabuz', (ctx) => { R(ctx, '#7fe0ff', 12, 8, 3, 1); R(ctx, '#c8901c', 6, 0, 4, 1); }],
  ['caballero_eter', '#c8902c', '#f2c230', '#8a6420', '#5a4214', 'espada', (ctx) => { R(ctx, '#7fe0ff', 6, 9, 1, 3); R(ctx, '#7fe0ff', 9, 9, 1, 3); R(ctx, '#dff8ff', 13, 3, 1, 3); }],
  ['tejedor_eter', '#2a3a5a', '#3a5a8a', '#3a4a8a', '#24306a', 'farol', (ctx) => { R(ctx, '#7fe0ff', 12, 8, 3, 3); R(ctx, '#dff8ff', 13, 9, 1, 1); R(ctx, '#c8901c', 6, 9, 4, 1); }],
  ['guardia_rayo', '#8a92a0', '#c4c9d0', '#b8642a', '#8a4a1c', 'escudo', (ctx) => { R(ctx, '#7fe0ff', 2, 9, 2, 2); R(ctx, '#fff8a0', 1, 7, 1, 1); R(ctx, '#fff8a0', 4, 12, 1, 1); }],
  ['lanzarrayos', '#5a4a3a', '#7a6a5a', '#4a5a4a', '#2e3a2e', 'canon', (ctx) => { R(ctx, '#7fe0ff', 14, 9, 2, 2); R(ctx, '#c8901c', 10, 13, 1, 3); R(ctx, '#c8901c', 13, 13, 1, 3); }],
];
function crearTropasNuevas() {
  for (const [t, H, h, C, c, arma, extra] of NUEVAS) {
    const sp = conArma(arte(SOLDADO, { ...P_BASE, H, h, C, c }), (ctx) => { dibArma(ctx, arma); extra?.(ctx); });
    spriteU[t] = [sp, subir(sp)];
  }
  // jinete de las dunas: lagarto del desierto con jinete de turbante
  const lagarto = arte(RAPTOR, { o: '#2a1c14', G: '#d8a860', e: '#2a1c14' });
  const { c, ctx } = lienzo(16, 18);
  ctx.drawImage(lagarto, 0, 4);
  R(ctx, '#2a1c14', 5, 0, 5, 9); R(ctx, '#f0c8a0', 6, 1, 3, 2); R(ctx, '#e8e0d0', 5, 0, 5, 1); R(ctx, '#e8e0d0', 6, 3, 3, 5);
  R(ctx, '#e8e8f0', 10, 1, 1, 7); R(ctx, '#c8901c', 4, 9, 7, 2);
  spriteU.jinete_dunas = [c, subir(c)];
  crearGuardianes();
}
/** v0.99.27: guardianes legendarios: armaduras plateadas con brillo lunar (y un dragón plateado). */
function crearGuardianes() {
  const G: [TipoU, string, string, string, string, Arma][] = [
    ['vigia_lunar', '#b8c8e8', '#e8f0ff', '#6a7ab0', '#4a5a90', 'arco'],
    ['centinela_hierro', '#6a7078', '#9aa2ac', '#5a6068', '#3a4048', 'escudo'],
    ['cazadora_sombras', '#3a2a5a', '#6a5a9a', '#2a2a4a', '#1a1a34', 'espada'],
    ['farolero_eterno', '#c8a24a', '#f2d070', '#5a4a3a', '#3a2e24', 'farol'],
  ];
  for (const [t, H, h, C, c, arma] of G) {
    const sp = conArma(arte(SOLDADO, { ...P_BASE, H, h, C, c }), (ctx) => { dibArma(ctx, arma); R(ctx, '#bfe4ff', 7, 0, 2, 1); });
    spriteU[t] = [sp, subir(sp)];
  }
}

// ---------------- Bestias (fase 5) ----------------
// Todas miran a la derecha. Cada especie tiene 3 paletas: común, rara (fría) y legendaria (dorada).
const TRICERATOPS = [
  '...................oo.......',
  '..................oFFo......',
  '.................oFfFFo.....',
  '................oFfFFFo.....',
  '.......oooooo..oFfFFFFoHHo..',
  '....oooGGGGGGooFfFFFGGoHHHo.',
  '..ooGGGGgGGgGGGoFFFGGGeGoo..',
  '.oGGgGGGGGGGGGGGoFGGGGGGGGoH',
  'oGGGGGGgGGGGGgGGGoGGGGGGGGHo',
  'oGoGGGGGGGGGGGGGGGoLLLLGGoo.',
  '.o.oGLLLLLLLLLLLLGGooooooo..',
  '...oGGGo.oGGGo..oGGGo.......',
  '...oGGGo.oGGGo..oGGGo.......',
  '...oGGGo.oGGGo..oGGGo.......',
  '..oGGGGooGGGGo.oGGGGo.......',
  '..oooooo.ooooo.oooooo.......',
];
type Pal = Record<string, string>;
const PALETAS: Record<string, [Pal, Pal, Pal]> = {
  raptor: [
    P_RAPTOR_SALVAJE,
    { o: '#10202a', G: '#4f8fb0', e: '#ffffff' },
    { o: '#3a2a08', G: '#e0b440', e: '#b8322e' },
  ],
  basilisco: [
    { o: '#3a2a10', G: '#c9a24a', g: '#9a7a30', L: '#ead9a0', C: '#b8322e', e: '#7dff6a', r: '#d03050' },
    { o: '#14202e', G: '#6a8fb8', g: '#4a6a90', L: '#c8dcf0', C: '#7a4ab0', e: '#7dff6a', r: '#d03050' },
    { o: '#3a2a08', G: '#f2c230', g: '#c8901c', L: '#fff0a0', C: '#e0562a', e: '#ff4a2a', r: '#d03050' },
  ],
  iguana: [
    { o: '#0f2a22', G: '#3fa07a', g: '#2a7a5a', L: '#a8e0b0', S: '#e0b04a', e: '#e0562a', D: '#e07a3a' },
    { o: '#14182e', G: '#5a6ac8', g: '#3f4a9a', L: '#b8c4f0', S: '#7fe0ff', e: '#f2c230', D: '#c84ab0' },
    { o: '#3a2a08', G: '#e8c040', g: '#b88a20', L: '#fff0a0', S: '#ff7a3a', e: '#2a1c14', D: '#e0562a' },
  ],
  triceratops: [
    { o: '#2a1c10', G: '#9a7a52', g: '#7a5c3a', L: '#d6c49a', F: '#b8622e', f: '#e09a4c', H: '#f6ead2', e: '#2a1c14' },
    { o: '#141a24', G: '#6a7a90', g: '#4f5c70', L: '#c4ccd8', F: '#3f7ab0', f: '#7fc4ff', H: '#ffffff', e: '#2a1c14' },
    { o: '#3a2a08', G: '#d8aa3a', g: '#a8801c', L: '#fff0a0', F: '#b8322e', f: '#f2c230', H: '#fff8e0', e: '#2a1c14' },
  ],
  pterodactilo: [
    { o: '#20141e', G: '#8a6a7a', L: '#d6bcc8', C: '#b8322e', W: '#a8889a', w: '#6a4a5c', B: '#e0b04a', e: '#f2c230' },
    { o: '#10182a', G: '#5a7ab0', L: '#c8dcf0', C: '#7fe0ff', W: '#8aa8d8', w: '#4a5c90', B: '#e4e8ee', e: '#ffffff' },
    { o: '#3a2a08', G: '#d8aa3a', L: '#fff0a0', C: '#e0562a', W: '#f2c230', w: '#c8901c', B: '#fff8e0', e: '#b8322e' },
  ],
};
/** spriteB[especie][rareza][frame] */
export const spriteB = {} as Record<string, HTMLCanvasElement[][]>;
/** Nido (40x22) y huevos por especie (6x8) para dibujar dentro. */
export let nido: HTMLCanvasElement;
export const huevo = {} as Record<string, HTMLCanvasElement>;
export const iconoHuevo = {} as Record<string, string>;
const COLOR_HUEVO: Record<string, [string, string]> = {
  raptor: ['#d8e8b0', '#5a7a2a'], basilisco: ['#ead9a0', '#b8322e'], iguana: ['#b0e0c8', '#2a7a5a'],
  triceratops: ['#e8d4b0', '#7a5c3a'], pterodactilo: ['#e0cce0', '#6a4a5c'],
};

const vj = (c1: string, c2: string, c3: string, d: Pick<Dib, 'f' | 'w' | 'h'> & Partial<Dib>): Dib => ({ c1, c2, c3, ...d });
/** v0.99.386: las cinco primeras bestias, también modeladas con volumen (colores por rareza: normal, rara y legendaria). */
const FICHA_VIEJA: Record<string, [Dib, Dib, Dib]> = {
  raptor: [vj('#5a8a2e', '#b8cc78', '#2e4a18', { f: 'bipedo', w: 24, h: 20, largo: 9, alto: 6, patas: 8, cab: 5, hocico: 3, cuello: 4, cola: 10, r: ['cola-larga', 'dientes', 'rayas'] }), vj('#4f8fb0', '#c0dcec', '#24485c', { f: 'bipedo', w: 24, h: 20, largo: 9, alto: 6, patas: 8, cab: 5, hocico: 3, cuello: 4, cola: 10, r: ['cola-larga', 'dientes', 'rayas'] }), vj('#e0b440', '#fff0b0', '#b8322e', { f: 'bipedo', w: 24, h: 20, largo: 9, alto: 6, patas: 8, cab: 5, hocico: 3, cuello: 4, cola: 10, r: ['cola-larga', 'dientes', 'rayas'] })],
  basilisco: [vj('#c9a24a', '#ead9a0', '#b8322e', { f: 'cuad', w: 24, h: 13, largo: 11, alto: 5, patas: 4, cab: 5, hocico: 2, cuello: 0, cola: 8, r: ['cresta', 'lengua', 'manchas', 'cola-larga'] }), vj('#6a8fb8', '#c8dcf0', '#7a4ab0', { f: 'cuad', w: 24, h: 13, largo: 11, alto: 5, patas: 4, cab: 5, hocico: 2, cuello: 0, cola: 8, r: ['cresta', 'lengua', 'manchas', 'cola-larga'] }), vj('#f2c230', '#fff0a0', '#e0562a', { f: 'cuad', w: 24, h: 13, largo: 11, alto: 5, patas: 4, cab: 5, hocico: 2, cuello: 0, cola: 8, r: ['cresta', 'lengua', 'manchas', 'cola-larga'] })],
  iguana: [vj('#3fa07a', '#a8e0b0', '#e07a3a', { f: 'cuad', w: 28, h: 15, largo: 13, alto: 6, patas: 4, cab: 6, hocico: 2, cuello: 1, cola: 10, r: ['cresta', 'cola-larga', 'rayas'] }), vj('#5a6ac8', '#b8c4f0', '#c84ab0', { f: 'cuad', w: 28, h: 15, largo: 13, alto: 6, patas: 4, cab: 6, hocico: 2, cuello: 1, cola: 10, r: ['cresta', 'cola-larga', 'rayas'] }), vj('#e8c040', '#fff0a0', '#e0562a', { f: 'cuad', w: 28, h: 15, largo: 13, alto: 6, patas: 4, cab: 6, hocico: 2, cuello: 1, cola: 10, r: ['cresta', 'cola-larga', 'rayas'] })],
  triceratops: [vj('#9a7a52', '#d6c49a', '#b8622e', { f: 'cuad', w: 38, h: 23, largo: 18, alto: 10, patas: 6, cab: 8, hocico: 3, cuello: 1, cola: 9, r: ['gola'] }), vj('#6a7a90', '#c4ccd8', '#3f7ab0', { f: 'cuad', w: 38, h: 23, largo: 18, alto: 10, patas: 6, cab: 8, hocico: 3, cuello: 1, cola: 9, r: ['gola'] }), vj('#d8aa3a', '#fff0a0', '#b8322e', { f: 'cuad', w: 38, h: 23, largo: 18, alto: 10, patas: 6, cab: 8, hocico: 3, cuello: 1, cola: 9, r: ['gola'] })],
  pterodactilo: [vj('#8a6a7a', '#d6bcc8', '#b8322e', { f: 'ave', w: 32, h: 20, largo: 11, alto: 4, cab: 4, cuello: 2, cola: 0, r: ['ptero', 'vuela'] }), vj('#5a7ab0', '#c8dcf0', '#7fe0ff', { f: 'ave', w: 32, h: 20, largo: 11, alto: 4, cab: 4, cuello: 2, cola: 0, r: ['ptero', 'vuela'] }), vj('#d8aa3a', '#fff0a0', '#e0562a', { f: 'ave', w: 32, h: 20, largo: 11, alto: 4, cab: 4, cuello: 2, cola: 0, r: ['ptero', 'vuela'] })],
};

const mam = (c1: string, c2: string, c3: string, w: number, h: number, k: number, r: Dib['r'] = []): Dib => ({ f: 'cuad', w, h, c1, c2, c3, largo: Math.round(22 * k), alto: Math.round(14 * k), patas: Math.round(9 * k), cab: Math.round(10 * k), hocico: 2, cuello: 0, cola: 4, r: ['trompa', 'colmillos', 'pelaje', 'joroba', 'cola-corta', ...r] });
const MAMUTS: Record<string, Dib> = { mamut_furioso: mam('#6a3a22', '#9a5a38', '#e83a2a', 46, 38, 1.1), madre_manada: mam('#7a4a2e', '#b07a50', '#ffffff', 56, 46, 1.35, ['hielo']), mamut_lanudo: mam('#5a3a22', '#8a6040', '#f0e8d0', 40, 32, 0.95), mamut_ancestral: mam('#3a2a22', '#6a5a4a', '#6ad8ff', 64, 50, 1.5, ['hielo']) };
const dosDe = (d: Dib) => (conCuerpo(d) ? dosHD(d) : dosFotogramas(d).map((c) => sinMotas(c, d.r?.includes('hielo') ? 3 : 1)));
/** los dibujos de las diez rarezas; cada uno se pinta la primera vez que hace falta */
function porRarezas(f: Dib[]) { const v: HTMLCanvasElement[][] = f.map(() => []); f.forEach((d, i) => perezosa(v, i, () => dosDe(d))); return v; }
const DIEZ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
function crearBestias() {
  for (const esp of Object.keys(FICHA_VIEJA)) {
    { const [n, rara, leg] = FICHA_VIEJA[esp]; spriteB[esp] = porRarezas(DIEZ.map((r) => (r === 2 ? rara : r === 6 ? leg : variar(n, r)))); }
    if (esp !== 'raptor') perezosa(spriteU, esp as TipoU, () => spriteB[esp][0]);
    const [cl, mancha] = COLOR_HUEVO[esp];
    huevo[esp] = arte(['..oo..', '.oLLo.', 'oLLMLo', 'oLMLLo', 'oLLLMo', 'oMLLLo', '.oLLo.', '..oo..'], { o: '#2a1c14', L: cl, M: mancha });
    const { c, ctx } = lienzo(16, 16);
    ctx.drawImage(huevo[esp], 0, 0, 6, 8, 2, 0, 12, 16);
    iconoHuevo[esp] = c.toDataURL();
  }
  // v1.1: bestias nuevas (dinosaurios, lagartos, dragones y míticos), dibujadas con el generador de criaturas
  for (const esp of ESPECIES_NUEVAS) {
    spriteB[esp] = porRarezas(DIEZ.map((r) => variar(FICHAS_BESTIAS[esp], r)));
    perezosa(spriteU, esp as TipoU, () => spriteB[esp][0]);
    const [cl, mancha] = colorHuevoNuevo(esp);
    huevo[esp] = arte(['..oo..', '.oLLo.', 'oLLMLo', 'oLMLLo', 'oLLLMo', 'oMLLLo', '.oLLo.', '..oo..'], { o: '#2a1c14', L: cl, M: mancha });
    const { c, ctx } = lienzo(16, 16);
    ctx.drawImage(huevo[esp], 0, 0, 6, 8, 2, 0, 12, 16);
    iconoHuevo[esp] = c.toDataURL();
  }
  // nido de ramas (40x22): anillo de palos con hueco para los huevos
  const { c, ctx } = lienzo(40, 22);
  R(ctx, 'rgba(0,0,0,0.25)', 3, 17, 34, 4);
  ctx.fillStyle = '#2a1c14';
  ctx.beginPath(); ctx.ellipse(20, 13, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d5a30';
  ctx.beginPath(); ctx.ellipse(20, 13, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3020';
  ctx.beginPath(); ctx.ellipse(20, 11, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, r = 15 + (i % 3);
    const x = 20 + Math.cos(a) * r, y = 13 + Math.sin(a) * r * 0.42;
    R(ctx, i % 2 ? '#a8743e' : '#5a3a22', Math.round(x - 2), Math.round(y), 5, 1);
  }
  R(ctx, '#c9b46a', 9, 9, 3, 1); R(ctx, '#c9b46a', 27, 10, 4, 1); R(ctx, '#e8e0cc', 31, 15, 2, 1);
  nido = c;
}
