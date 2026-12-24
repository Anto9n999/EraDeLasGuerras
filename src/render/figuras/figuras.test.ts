// Recorre TODAS las figuras (soldados, saurios, clanes y jinetes) en todos sus fotogramas: ninguna puede tocar el borde de su lienzo
// (saldría cortada; abajo, donde pisan, solo puede llegar la línea oscura del contorno), y todos los fotogramas de una figura miden lo mismo (si no, daría saltos al cambiar de animación).
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { Anim } from '../animar';

/** lienzo de mentira: lo justo para rellenar rectángulos y leer o poner píxeles */
class Falso {
  private w = 0; private h = 0; d = new Uint8ClampedArray(0);
  get width() { return this.w; } set width(v: number) { this.w = v; this.d = new Uint8ClampedArray(v * this.h * 4); }
  get height() { return this.h; } set height(v: number) { this.h = v; this.d = new Uint8ClampedArray(this.w * v * 4); }
  globalCompositeOperation = 'source-over'; fillStyle = '#000000'; globalAlpha = 1; imageSmoothingEnabled = false;
  getContext() { return this; }
  get canvas() { return this; }
  createImageData(w: number, h: number) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; }
  getImageData(_x: number, y: number, w: number, h: number) { return { width: w, height: h, data: this.d.slice(y * w * 4, (y + h) * w * 4) }; }
  putImageData(i: { data: Uint8ClampedArray }) { this.d.set(i.data); }
  private tx = 0; private f = 1; translate(x: number) { this.tx = x; } scale(x: number) { this.f = x; }
  drawImage(o: Falso, dx = 0, dy = 0) { for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const X = this.f < 0 ? this.tx - 1 - (x + dx) : x + dx, Y = y + dy, k = (y * o.w + x) * 4; if (X >= 0 && Y >= 0 && X < this.w && Y < this.h && o.d[k + 3]) this.d.set(o.d.subarray(k, k + 4), (Y * this.w + X) * 4); } }
  fillRect(x: number, y: number, w: number, h: number) { for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) { const k = (j * this.w + i) * 4; if (this.globalCompositeOperation === 'source-atop' && !this.d[k + 3]) continue; const c = parseInt(this.fillStyle.slice(1, 7), 16); this.d.set([c >> 16, (c >> 8) & 255, c & 255, 255], k); } }
}
const g = globalThis as unknown as { document?: unknown }; let antes: unknown;
beforeAll(() => { antes = g.document; g.document = { createElement: () => new Falso() }; });
afterAll(() => { g.document = antes; });

const FR: [Anim, number[]][] = [['reposo', [0, 2]], ['andar', [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]], ['ataque', [0, 1, 2, 3]], ['herido', [0]], ['muerte', [0, 1, 2]]];
const MARGEN = 14;
/** qué fotogramas se salen o cambian de medida; además se vuelven a dibujar con MARGEN casillas de más por los lados y por arriba, y se cuentan los píxeles que caen fuera del lienzo de verdad */
async function malos(de: (I: typeof import('./indice')) => [string, () => HTMLCanvasElement[]][], anims = FR) {
  const I = await import('./indice'), { fotograma } = await import('../animar'), { conMargen } = await import('./lapiz'), { densidad } = await import('../hd'), mal: string[] = [];
  for (const [n, f] of de(I)) {
    const b = f(), w = b[0].width, h = b[0].height;
    for (const [a, l] of anims) for (const i of l) {
      const c = fotograma(b, a, i) as unknown as Falso, k = c.d; let toca = '';
      if (c.width !== w || c.height !== h) toca = 'medida';
      for (let x = 0; x < w; x++) { if (k[x * 4 + 3]) toca = 'arriba'; /* herido: destello blanco */ const o = ((h - 1) * w + x) * 4; if (a !== 'herido' && k[o + 3] && k[o] + k[o + 1] + k[o + 2] > 190) toca = 'abajo'; }
      for (let y = 0; y < h; y++) { if (k[y * w * 4 + 3]) toca = 'izquierda'; if (k[(y * w + w - 1) * 4 + 3]) toca = 'derecha'; }
      if (toca) mal.push(`${n} ${a}${i} ${toca}`);
    }
    conMargen(MARGEN, () => { const B = f(), m = MARGEN * densidad(B[0]); for (const [a, l] of anims) for (const i of l) {
      const c = fotograma(B, a, i) as unknown as Falso; let fuera = 0; if (c.width !== w + 2 * m || c.height !== h + m) mal.push(`${n} ${a}${i} el margen no ha hecho efecto`);
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if ((y < m || x < m || x >= m + w) && c.d[(y * c.width + x) * 4 + 3] > 250) fuera++; /* menos de 250: la estela del golpe, que es transparente */
      if (fuera) mal.push(`${n} ${a}${i} pierde ${fuera} píxeles`);
    } });
  }
  return mal;
}
describe('figuras del mapa', () => {
  it('el busto de los parientes del Rey no sale cortado por arriba ni por la derecha, y cada uno tiene su cara', async () => {
    const { busto, BUSTO } = await import('./busto'), caras = new Set<string>(), mal: string[] = [];
    for (const nombre of ['Aldo', 'Brisa', 'Cael', 'Dara', 'Edric', 'Faye', 'Hugo', 'Iris', 'Joren', 'Kira']) for (const edad of [5, 17, 35, 70]) for (const realeza of [false, true]) for (const corona of realeza && edad > 14 ? [false, true] : [false]) {
      const c = busto({ clave: nombre + edad, familia: 'Escama', ella: 'BDFIK'.includes(nombre[0]), edad, vivo: true, realeza, corona }) as unknown as Falso, n = `${nombre} ${edad} ${realeza} ${corona}`; caras.add(c.d.join());
      if (c.width !== BUSTO || c.height !== BUSTO) mal.push(n + ' medida'); let hay = 0; for (let i = 3; i < c.d.length; i += 4) if (c.d[i]) hay++; if (hay < 180) mal.push(n + ' casi vacío');
      for (let x = 0; x < BUSTO; x++) if (c.d[x * 4 + 3]) { mal.push(n + ' arriba'); break; }
      for (let y = 0; y < 15; y++) if (c.d[(y * BUSTO + BUSTO - 1) * 4 + 3]) { mal.push(n + ' derecha'); break; }
    }
    expect(mal).toEqual([]); expect(caras.size).toBeGreaterThan(80);
  }, 900000);
  it('ni el autómata de latón ni la serpiente marina pierden un píxel', async () => { const { FICHAS } = await import('../criaturas'); expect(await malos((I) => [['laton', () => I.figuraAnimal('lobo_laton', { ...FICHAS.lobo, r: ['orejas'] })], ['serpiente_mar', () => I.figuraAnimal('serpiente_mar', { ...FICHAS.serpiente, alto: 5, r: ['aleta-alta', 'cobra'] })]])).toEqual([]); }, 900000);
  it('ningún soldado toca el borde', async () => { const { HUMANOS } = await import('./tropas'); expect(await malos((I) => Object.entries(HUMANOS).map(([n, t]) => [n, () => I.figuraHumana(t)]))).toEqual([]); }, 900000);
  it('ningún saurio ni asaltador toca el borde', async () => { const { SAURIOS } = await import('./tropas'); expect(await malos((I) => Object.entries(SAURIOS).map(([n, t]) => [n, () => I.figuraSaurio(t)]))).toEqual([]); }, 900000);
  it('ningún jinete ni montura toca el borde', async () => { const { MONTADOS } = await import('./montados'); expect(await malos((I) => Object.entries(MONTADOS).map(([n, t]) => [n, () => I.figuraMontada(t)]))).toEqual([]); }, 900000);
  const TODO: [Anim, number[]][] = [...FR.slice(0, 4), ['muerte', [0, 1, 2, 3]]];
  it('a ninguna fiera, montura grande ni bicho largo se le pierde un píxel en ningún fotograma', async () => { const { FIERAS } = await import('./fieras'); expect(await malos((I) => Object.entries(FIERAS).map(([n, t]) => [n, () => I.figuraFiera(t)]), TODO)).toEqual([]); }, 900000);
  it('a ninguna máquina de tierra ni del aire se le pierde un píxel', async () => { const { MAQUINAS_FIG } = await import('./maquinas'); expect(await malos((I) => Object.entries(MAQUINAS_FIG).map(([n, t]) => [n, () => I.figuraMaquina(n, t)]), TODO)).toEqual([]); }, 900000);
  it('a ningún barco se le pierde un píxel', async () => { const { BARCOS_FIG } = await import('./barcos'); expect(await malos((I) => Object.entries(BARCOS_FIG).map(([n, t]) => [n, () => I.figuraMaquina(n, t)]), [['reposo', [0]], ['andar', [0, 1.5, 3]], ['ataque', [1]], ['muerte', [0, 2]]])).toEqual([]); }, 900000);
  for (let k = 0; k < 5; k++) it(`a ningún animal del mapa se le pierde un píxel (${k + 1} de 5)`, async () => { const { FICHAS } = await import('../criaturas'); expect(await malos((I) => Object.entries(FICHAS).filter((_, j) => j % 5 === k).map(([n, d]) => [n, () => I.figuraAnimal(n, d)]), [['reposo', [0, 2]], ['andar', [0, 1, 2, 3]], ['ataque', [0, 1, 2]], ['herido', [0]], ['muerte', [1, 2]]])).toEqual([]); }, 900000);
  const CORTO: [Anim, number[]][] = [['reposo', [0]], ['andar', [0, 1.5]], ['ataque', [0, 1]], ['herido', [0]], ['muerte', [1, 3]]];
  for (let k = 0; k < 4; k++) it(`ningún monstruo ni jefe toca el borde (${k + 1} de 4)`, async () => { const { BRUTOS } = await import('./brutos'); expect(await malos((I) => Object.entries(BRUTOS).filter((_, j) => j % 4 === k).map(([n, b]) => [n, () => I.figuraBruta(b)]), CORTO)).toEqual([]); }, 600000);
  it('ninguna araña, ningún cangrejo ni el Rey Saurio tocan el borde', async () => { const { BICHOS } = await import('./brutos'); expect(await malos((I) => [...Object.entries(BICHOS).map(([n, b]) => [n, () => I.figuraBicho(b)] as [string, () => HTMLCanvasElement[]]), ['rey saurio', () => I.figuraReySaurio(true)]], CORTO)).toEqual([]); }, 600000);
  it('los 100 enemigos de clan tampoco', async () => { const { VARIANTES } = await import('../../juego/hordas'); expect(await malos((I) => VARIANTES.map((v) => [v.nombre, () => I.figuraClan(v.clan, v.papel, true)]), [['reposo', [0]], ['andar', [0, 1]], ['ataque', [0, 1, 2]], ['muerte', [2]]])).toEqual([]); }, 600000);
  it('cada tropa de los reinos y de las hordas nuevas tiene su traje propio', async () => {
    const { HUMANOS, SAURIOS } = await import('./tropas'), { MONTADOS } = await import('./montados'), { ORDEN_EJ } = await import('../../juego/ejercitos'), { ORDEN_HORDA_NUEVA } = await import('../../juego/hordaNueva'), { ORDEN_ASALTADORES } = await import('../../juego/asaltadores');
    expect([...ORDEN_EJ, ...ORDEN_HORDA_NUEVA, ...ORDEN_ASALTADORES].filter((t) => !HUMANOS[t] && !SAURIOS[t] && !MONTADOS[t])).toEqual([]);
  });
  it('ningún vecino toca los lados ni el techo de su lienzo, ni trabajando', async () => {
    const V = await import('../vecinos'), mal: string[] = [], OF = ['campo', 'lena', 'pico', 'pesca', 'forja', 'tienda', 'sabio', 'guardia', 'cura', 'ingeniero', 'domador', 'noble', 'otro', 'martillo', 'hacha'] as const, RO = ['nada', 'obrero', 'policia', 'ladron', 'campo', 'guardia', 'noble', 'sabio', 'cura'] as const;
    const mira = (n: string, c: HTMLCanvasElement) => { const w = c.width, h = c.height, k = (c as unknown as Falso).d; let t = ''; for (let x = 0; x < w; x++) if (k[x * 4 + 3]) t = 'arriba'; for (let y = 0; y < h; y++) { if (k[y * w * 4 + 3]) t = 'izquierda'; if (k[(y * w + w - 1) * 4 + 3]) t = 'derecha'; } if (t) mal.push(n + ' ' + t); };
    for (let v = 0; v < 96; v += 4) for (const t of OF) for (let f = 0; f < 4; f++) mira(`${v} ${t} ${f}`, V.fotoTrabajo(v, t, f, f % 2 === 1, t === 'martillo' || t === 'hacha' ? 'obrero' : t === 'otro' ? 'nada' : t));
    for (let v = 0; v < 96; v += 3) for (const r of RO) for (let d = 0; d < 4; d++) for (let f = -1; f < 4; f++) mira(`${v} ${r} dir${d} paso${f}`, V.vecino(v, d, f, r));
    expect(mal).toEqual([]);
  }, 600000);
  it('el Rey no se corta por ningún lado, ni en el mapa ni en el hueco cuadrado de las salas', async () => {
    const { dibujarRey, reyCuadro, fichaRey } = await import('./rey'), { PIELES_REY } = await import('../sprites'), mal: string[] = [];
    const mira = (n: string, c: HTMLCanvasElement) => { const w = c.width, h = c.height, k = (c as unknown as Falso).d; let t = '', n0 = 0; for (let x = 0; x < w; x++) { if (k[x * 4 + 3]) t = 'arriba'; if (k[((h - 1) * w + x) * 4 + 3]) t = 'abajo'; } for (let y = 0; y < h; y++) { if (k[y * w * 4 + 3]) t = 'izquierda'; if (k[(y * w + w - 1) * 4 + 3]) t = 'derecha'; } for (let j = 3; j < k.length; j += 4) if (k[j]) n0++; if (n0 < 200) t = 'vacío'; if (t) mal.push(`${n} ${t}`); };
    const CL = [null, 'guerrero', 'cazador', 'arcanista', 'caudillo', 'paladin', 'sombrio', 'embaucador'], AR = [null, 'placas', 'puas', 'armadura_tesla', 'coraza_vapor', 'escafandra', 'sombras', 'cota'], PE = ['corto', 'largo', 'rizado', 'coleta', 'calvo'];
    for (let sk = 0; sk < 10; sk++) for (const u of [null, 'vacia', 'nadie'] as const) {
      const ar = AR[(sk + 3) % 8], o = { ...fichaRey(sk, PIELES_REY[sk], { era: 1 + (sk % 5), clase: CL[sk % 8], armadura: ar ? { tipo: ar, M: '#8a9ab0', L: '#d8e4f0' } : null, unico: u, peinado: PE[sk % 5], barba: 'larga', complemento: sk % 2 ? 'cuernos' : 'nada' }), talla: sk % 2 ? 1.16 : 0.84, raton: true };
      for (const v of ['F', 'E', 'L'] as const) for (const [a, i] of [['reposo', 0], ['andar', 0], ['andar', 1], ['andar', 2], ['ataque', 0], ['ataque', 1], ['guardia', 0]] as const) { mira(`${sk} ${u} ${v} ${a}${i}`, dibujarRey(o, v, a, i)); if (a === 'ataque' && !i) mira(`${sk} ${u} ${v} montado`, dibujarRey({ ...o, sentado: true }, v, a, 1)); }
      for (let d = 0; d < 4; d++) for (const i of [0, 1, 2]) mira(`sala ${sk} ${u} ${d} ${i}`, reyCuadro(o, d, i ? 'andar' : 'reposo', i));
    }
    expect(mal).toEqual([]);
  }, 600000);
  it('ni carros, ni objetos de la mano, ni cortesanos, ni las protagonistas de las historias tocan los lados o el techo', async () => {
    const C = await import('./carros'), { trajeCorte } = await import('./cortesanos'), { spriteFicha } = await import('../acompanante'), { DAMAS } = await import('../retratos'), mal: string[] = [], casa = { techo: '#7a2a5a', techoL: '#a84a7a', muro: '#8a8290', adorno: '#e8c84a' };
    const mira = (n: string, c: HTMLCanvasElement) => { const w = c.width, h = c.height, k = (c as unknown as Falso).d; let t = ''; for (let x = 0; x < w; x++) if (k[x * 4 + 3]) t = 'arriba'; for (let y = 0; y < h; y++) { if (k[y * w * 4 + 3]) t = 'izquierda'; if (k[(y * w + w - 1) * 4 + 3]) t = 'derecha'; } if (t) mal.push(`${n} ${t}`); };
    for (const t of ['mano', 'buey', 'vapor', 'motor', 'eter', 'camion'] as const) for (let d = 0; d < 4; d++) for (let f = 0; f < 4; f++) for (const c of [null, '#c8506a']) mira(`${t} ${d} ${f}`, C.carro(t, d, f, c));
    const { barcoRey } = await import('./barcoRey'); for (const t of [1, 2, 3, 4, 5, 'gaviota'] as const) for (const q of [false, true]) for (let f = 0; f < 4; f++) mira(`barco del Rey ${t} ${q} ${f}`, barcoRey(t, q, f));
    for (const o of ['cubo', 'cubo_vacio', 'cesta', 'jarra', 'farol', 'vela'] as const) mira(o, C.objeto(o));
    for (const [id, f] of Object.entries(DAMAS)) for (const [d, l] of spriteFicha(id, f).entries()) for (const [i, c] of l.entries()) mira(`${id} ${d} ${i}`, c);
    mal.push(...await malos((I) => (['dama', 'noble', 'villano', 'consejero', 'guardia', 'criado'] as const).flatMap((a) => ['a', 'bb', 'ccc', 'dddd'].map((n) => [`${a} ${n}`, () => I.figuraHumana(trajeCorte(n, a, casa))] as [string, () => HTMLCanvasElement[]]))));
    expect(mal).toEqual([]);
  }, 600000);
});
