// OBJETOS: qué dibujo le toca a cada pieza de las listas del juego (armas, armaduras, escudos, amuletos) y su imagen a 48×48 o 32×32.
// Las casillas los enseñan siempre a un múltiplo exacto: 48 y 96 con el de 48; 32 y 64 con el de 32.
import * as AR from '../../juego/arsenalRey';
import * as AM from '../../juego/armasMazmorra';
import { PIEZA } from '../../juego/armeria';
import { ESCUDO, MATS_ESCUDO } from '../../juego/equipoRey';
import { MINERALES } from '../../juego/minerales';
import { ESPECIES } from '../../mundo/arboles';
import type { Lado, Obra } from './obra';
import { obraArma } from './armas';
import { TIPOS_ARMADURA_DIB, obraArmadura } from './armaduras';
import { obraCofre } from './cofres';
import { obraConsumible } from './consumibles';
import { obraGesto } from './gestos';
import { obraMineral } from './minerales';
import { obraRareza } from './rarezas';
import { obraAmuleto, obraEscudo } from './escudos';

/** Piezas únicas cuyo nombre pide otra forma (o material) que la de su tipo. */
const UNICA: Record<string, [string, string?]> = {
  ru_tridente_coral: ['tridente', 'coral'], ru_pistola_negra: ['trabuco', 'meteorito'], ru_alfanje_sal: ['cimitarra'], ru_capa_nadie: ['sombras'], ru_manto_eter: ['capa_eter'], ru_peto_brea: ['brigantina_guerra', 'brea'],
  ru_escamas_ceniza: ['salamandra', 'ascua'], ru_armadura_vacia: ['placas_gruesas'], ru_coraza_laton: ['blindaje_vapor'], ru_placas_corona: ['placas_guerra', 'sello'], ru_espada_primer_rey: ['mandoble', 'sello'], ru_espada_eter: ['hoja_tesla'], ru_hacha_kraken: ['hacha_doble', 'coral'], ru_sable_sin_puerto: ['sable_caballeria', 'plata'],
};
/** Las piezas de siempre: [forma, material, calidad]. */
const BASE: Record<string, [string, string, number]> = {
  lanza_colmillo: ['lanza', 'colmillo', 1], espada_hierro: ['espada', 'hierro', 0], espada_laton: ['espada_larga', 'laton', 2], hoja_eter: ['espada_bastarda', 'eter', 4],
  armadura_escamas: ['escamas', 'bronce', 1], coraza_fosil: ['armadura_hueso', 'hueso', 2], cota: ['cota', 'hierro', 0], coraza_laton: ['coraza', 'laton', 2], armadura_eter: ['placas', 'eter', 4],
};
const TROFEO_ARMA = ['lanza', 'hacha', 'arco', 'maza', 'espada', 'alabarda', 'ballesta', 'mandoble', 'tridente', 'arpon_vapor', 'espada_larga', 'hoja_tesla'];
const TROFEO_ARMADURA = ['jubon_seda', 'placas', 'cota', 'coraza', 'gambeson', 'escamas', 'anillas', 'brigantina', 'coraza_vapor', 'placas_gruesas', 'manto_runico', 'capa_eter'];
const RESISTE: Record<string, string> = { fuego: 'quemadura', frio: 'congelar', veneno: 'veneno', eter: 'rayo' };

/** Con qué forma y colores se ve un arma o una armadura del Rey: lo usan su dibujo y la figura que la lleva puesta. */
export function vistaPieza(id: string): { hueco: 'arma' | 'armadura'; tipo: string; material: string; color: string; luz: string; madera?: string; calidad: number } | null {
  const p = AR.PIEZA_REY[id];
  if (p) { const u = UNICA[id], material = u?.[1] ?? p.material, c = AR.colorMat(material); return { hueco: p.hueco, tipo: u?.[0] ?? p.tipo, material, color: c.color, luz: c.luz, madera: p.madera != null ? ESPECIES[p.madera].tronco : undefined, calidad: Math.max(0, Math.min(5, p.rareza)) }; }
  const t = /^tr_(arma|armadura)_(\d+)$/.exec(id), b = BASE[id];
  const d = t ? ([(t[1] === 'arma' ? TROFEO_ARMA : TROFEO_ARMADURA)[+t[2]], PIEZA[id]?.minerales[0]?.[0] ?? 'hierro', Math.min(5, Math.floor(+t[2] / 2.4))] as [string, string, number]) : b;
  if (!d) return null;
  const c = AR.colorMat(d[1]); return { hueco: t ? (t[1] as 'arma') : TIPOS_ARMADURA_DIB.includes(d[0]) ? 'armadura' : 'arma', tipo: d[0], material: d[1], color: c.color, luz: c.luz, calidad: d[2] };
}
/** El arma, la armadura, el escudo o el amuleto `id`, modelado (null si no tiene dibujo). */
export function obraDe(id: string, L: Lado, emblema = '#b8322e'): Obra | null {
  const v = vistaPieza(id), p = AR.PIEZA_REY[id];
  if (v) {
    const adorno = p?.receta ? MINERALES[p.receta.minerales[1]?.[0]]?.color : undefined;
    if (v.hueco === 'arma') return obraArma({ ...v, adorno, efecto: p?.efectos?.[0] ?? p?.golpe?.efecto }, L);
    const r = Object.entries(p?.resist ?? {}).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0)).find(([k]) => RESISTE[k]);
    return obraArmadura({ ...v, adorno, efecto: r && RESISTE[r[0]] }, L);
  }
  const e = ESCUDO[id]; if (e) { const m = MATS_ESCUDO[e.material]; return obraEscudo({ forma: e.forma, material: e.material, color: m.color, luz: m.luz, borde: m.borde, calidad: e.rareza, emblema }, L); }
  const a = AM.ARMA_MAZ[id]; if (a) { const c = COLOR_MAZ[a.tipo]; return obraArma({ tipo: `maz_${a.tipo}`, material: 'acero', color: c[0], luz: '#ffffff', madera: c[1], calidad: a.calidad, modelo: a.modelo }, L); }
  const k = /^cofre_(\d)(_abierto)?$/.exec(id); if (k) return obraCofre(+k[1], !!k[2], L);
  const c = obraConsumible(id, L) ?? obraGesto(id, L) ?? (id.startsWith('min_') ? obraMineral(id.slice(4), L) : id.startsWith('rareza_') ? obraRareza(id.slice(7), L) : null); if (c) return c;
  return obraAmuleto(id, L);
}
/** metal y madera de cada arma de mazmorra */
const COLOR_MAZ: Record<AM.TipoArmaMaz, [string, string]> = { latigo: ['#8a8a92', '#5a3a1a'], guadana: ['#a8b0c0', '#6a4424'], mangual: ['#8a7a6a', '#5a3a1a'], arpon: ['#5a8aa0', '#7a5a3a'], ancla: ['#5a6c80', '#4a3a2a'], sable_pistola: ['#b0b8c8', '#5a3420'], lanza_canon: ['#a86a3a', '#5a3a22'], guantelete: ['#c8963a', '#5a3a1a'], chakram: ['#8cc8ec', '#4a2a18'], baculo_aurora: ['#6ab8a8', '#5a4468'] };

const lienzos = new Map<string, HTMLCanvasElement | null>(), urls = new Map<string, string>();
export function lienzoObjeto(id: string, L: Lado = 48, emblema?: string): HTMLCanvasElement | null {
  const k = `${id}|${L}|${emblema ?? ''}`, v = lienzos.get(k); if (v !== undefined) return v;
  const o = obraDe(id, L, emblema); let c: HTMLCanvasElement | null = null;
  if (o) { c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d')!, d = g.createImageData(L, L); o.fin().forEach((q, i) => { if (q) { d.data[i * 4] = q[0]; d.data[i * 4 + 1] = q[1]; d.data[i * 4 + 2] = q[2]; d.data[i * 4 + 3] = 255; } }); g.putImageData(d, 0, 0); }
  lienzos.set(k, c); return c;
}
/** la imagen del objeto, lista para un <img> (null si no tiene dibujo) */
export function urlObjeto(id: string, L: Lado = 48, emblema?: string): string | null {
  const k = `${id}|${L}|${emblema ?? ''}`; let u = urls.get(k);
  if (!u) { const c = lienzoObjeto(id, L, emblema); if (!c) return null; urls.set(k, u = c.toDataURL()); }
  return u;
}
/** qué dibujo toca para verlo a `tam` píxeles sin deformarlo */
export const ladoPara = (tam: number): Lado => (tam % 48 === 0 ? 48 : 32);
/** <img> del objeto a `tam` píxeles (múltiplo de 32 o de 48), o '' si no tiene dibujo */
export function imgPieza(id: string, tam: 32 | 48 | 64 | 96 = 48, emblema?: string): string {
  const u = urlObjeto(id, ladoPara(tam), emblema); return u ? `<img class="px-obj" src="${u}" alt="" width="${tam}" height="${tam}" style="width:${tam}px;height:${tam}px;image-rendering:pixelated">` : '';
}
/** la medida exacta (múltiplo de 32 o de 48) más cercana a `t` píxeles, para pintar un objeto en el mapa sin deformarlo */
export function medidaExacta(t: number): { L: Lado; t: number } {
  const a = Math.max(1, Math.round(t / 32)) * 32, b = Math.max(1, Math.round(t / 48)) * 48;
  return Math.abs(b - t) <= Math.abs(a - t) ? { L: 48, t: b } : { L: 32, t: a };
}
