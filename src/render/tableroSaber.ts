// v0.99.281: el tablero del ÁRBOL DEL SABER (como el de Albion): la Corona en el centro y las ramas saliendo en todas
// direcciones. Se arrastra para moverse, se acerca con la rueda o pellizcando, y al tocar un punto se ve qué da y cuánto cuesta.
import { teFaltan } from '../juego/faltaGente';
import { SABERES, type IdSaber } from '../juego/islas';
import { barra } from '../interfaz/piezas';
import * as SAB from '../juego/arbolSaber';
import { ERAS, type Saber } from '../juego/economia';
import { consejos, disponibles, type Situacion } from '../juego/consejoSaber';

export interface OpcTablero {
  saber: () => Saber; ctx: () => SAB.Ctx;
  /** aprende (cobra lo que haga falta y aplica el efecto); devuelve un texto de error o null */
  aprender: (id: string) => string | null;
  icono: (n: SAB.NodoS) => CanvasImageSource | null;
  sonar: (n: string) => void;
  /** v0.99.501 (H069): el coste con sus iconos, en rojo lo que no llega */ coste?: (c: NonNullable<SAB.NodoS['recursos']>) => string;
  /** habitantes ahora (para el siguiente hito de población) */ pob?: () => number;
  /** v0.99.285: la próxima novedad del reino (ritmo.ts), en texto */ novedad?: () => string;
  /** v0.99.413: cómo va el reino, para aconsejar */ situacion: () => Situacion;
  /** empieza mirando este punto */ foco?: string;
  /** botón extra en la cabecera (bestiario e ingenios) */ extra?: { texto: string; f: () => void };
}
interface Pos { x: number; y: number; a: number }
let pos: Record<string, Pos> | null = null, radioMax = 0;
/** v0.99.284: anillo de cada era (radio donde empieza y donde acaba) */
const bandas: { era: number; r0: number; r1: number }[] = [];

/** Reparto en círculo: cada hoja ocupa un trozo de ángulo; el padre queda en el medio de sus hijos. Los anillos se separan
 *  lo justo para que los puntos de un mismo anillo no se pisen. */
function colocar() {
  if (pos) return pos;
  const hojas: Record<string, number> = {};
  const contar = (id: string): number => { const h = SAB.HIJOS[id] ?? []; return (hojas[id] = h.length ? h.reduce((a, c) => a + contar(c), 0) : 1); };
  contar('raiz');
  const ang: Record<string, number> = {};
  const repartir = (id: string, a0: number, a1: number) => {
    ang[id] = (a0 + a1) / 2; const h = SAB.HIJOS[id] ?? []; let a = a0; const tot = hojas[id];
    for (const c of h) { const da = ((a1 - a0) * hojas[c]) / tot; repartir(c, a, a + da); a += da; }
  };
  // cada sector recibe un trozo de la rueda según su tamaño, sin que los grandes se coman a los pequeños
  const secs = SAB.HIJOS.raiz, pesos = secs.map((s) => hojas[s] + 4), tot = pesos.reduce((a, b) => a + b, 0);
  let a = -Math.PI / 2; ang.raiz = 0;
  secs.forEach((s, i) => { const da = (Math.PI * 2 * pesos[i]) / tot; repartir(s, a + da * 0.02, a + da * 0.98); a += da; });
  // v0.99.283: cada punto sale de su padre en línea recta (mismo ángulo de rama) y, si pisaría a otro, se aleja un poco más
  // por su misma rama hasta que haya hueco: nunca se superponen dos puntos.
  pos = { raiz: { x: 0, y: 0, a: 0 } };
  const rejilla = new Map<string, string[]>(), CEL = 80, clave = (x: number, y: number) => `${Math.floor(x / CEL)},${Math.floor(y / CEL)}`;
  const meter = (id: string) => { const p = pos![id], k = clave(p.x, p.y); const l = rejilla.get(k); if (l) l.push(id); else rejilla.set(k, [id]); };
  const pisa = (x: number, y: number, r: number) => {
    const gx = Math.floor(x / CEL), gy = Math.floor(y / CEL);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of rejilla.get(`${gx + i},${gy + j}`) ?? []) {
      const q = pos![o], m = r + RADIO_N(SAB.NODO_S[o]) + HUECO; if ((q.x - x) ** 2 + (q.y - y) ** 2 < m * m) return true;
    }
    return false;
  };
  meter('raiz');
  // v0.99.284: cada era es un anillo: lo de la era 2 empieza donde acaba todo lo de la era 1, y así hasta la 5
  const eraEf: Record<string, number> = { raiz: 1 };
  for (const n of SAB.NODOS_S) if (n.padre) eraEf[n.id] = Math.max(n.era, eraEf[n.padre] ?? 1);
  const orden = SAB.NODOS_S.filter((n) => n.padre).sort((p, q) => eraEf[p.id] - eraEf[q.id] || p.prof - q.prof || ang[p.id] - ang[q.id]);
  // anillos: cada nivel lo justo más lejos que el anterior para que sus puntos (cada uno en su trozo de rueda) quepan sin tocarse
  const porProf: number[][] = [];
  for (const n of orden) if (eraEf[n.id] === 1) (porProf[n.prof] ??= []).push(ang[n.id]);
  const anillo: number[] = [0];
  for (let d = 1; d < porProf.length; d++) {
    const a = (porProf[d] ?? []).slice().sort((x, y) => x - y); let gap = Math.PI * 2;
    for (let i = 1; i < a.length; i++) gap = Math.min(gap, a[i] - a[i - 1]);
    if (a.length > 1) gap = Math.min(gap, a[0] + Math.PI * 2 - a[a.length - 1]);
    const lado = d === 1 ? 2 * 20 + 40 : 2 * 14 + HUECO + 4;
    anillo[d] = Math.max(anillo[d - 1] + (d === 1 ? 230 : d === 2 ? 190 : 64), Math.min(d === 1 ? 1e9 : 900, lado / Math.max(1e-4, 2 * Math.sin(gap / 2))));
  }
  let eraAct = 1, ini = 0; bandas.length = 0;
  for (const n of orden) {
    const t = ang[n.id], rn = RADIO_N(n), e = eraEf[n.id];
    if (e !== eraAct) { const fin = Math.max(radioMax + 70, ini + 420); bandas.push({ era: eraAct, r0: ini, r1: fin }); ini = fin; radioMax = fin; eraAct = e; }
    const pa = pos[n.padre!], rpa = Math.hypot(pa.x, pa.y);
    let r = e === 1 ? Math.max(anillo[n.prof] ?? 0, rpa + (n.prof <= 2 ? 190 : 64)) : Math.max(ini + 80, rpa + 64);
    for (let k = 0; k < 4000 && pisa(Math.cos(t) * r, Math.sin(t) * r, rn); k++) r += 6;
    pos[n.id] = { x: Math.cos(t) * r, y: Math.sin(t) * r, a: t }; meter(n.id);
    if (r > radioMax) radioMax = r;
  }
  { const fin = Math.max(radioMax + 70, ini + 420); bandas.push({ era: eraAct, r0: ini, r1: fin }); radioMax = fin; }
  return pos;
}

/** tamaño de cada punto en el mundo (el centro y los sectores, más grandes) y hueco mínimo entre dos */
const RADIO_N = (n: SAB.NodoS) => (n.tipo === 'raiz' ? 26 : n.tipo === 'sector' ? 20 : n.tipo === 'grupo' ? 14 : 11), HUECO = 9;
const estadoDe = (s: Saber, id: string, ctx: SAB.Ctx) => SAB.sabido(s, id) ? 2 : SAB.motivoNo(s, id, ctx) === null ? 1 : (SAB.NODO_S[id].padre && SAB.sabido(s, SAB.NODO_S[id].padre!)) ? 0.5 : 0;

export function abrirTablero(o: OpcTablero): () => void {
  const P = colocar();
  const fondo = document.createElement('div'); fondo.className = 'tab-saber'; fondo.dataset.test = 'tablero-saber';
  fondo.innerHTML = `<canvas></canvas>
    <div class="ts-cab"><b class="ts-tit">Árbol del Saber</b><span class="ts-cuenta"></span><input class="ts-busca" placeholder="Buscar (espada, cuartel, arquero...)" data-test="saber-busca"><button class="ts-modo" data-test="saber-modo"></button><button class="ts-centro">Centro</button>${o.extra ? '<button class="ts-extra">' + o.extra.texto + '</button>' : ''}<button class="ts-cerrar primario">Cerrar<kbd> · Esc</kbd></button></div>
    <div class="ts-guia" data-test="saber-guia"></div><div class="ts-fama"></div><div class="ts-ficha" hidden></div>`;
  document.body.appendChild(fondo);
  const cv = fondo.querySelector('canvas')!, g = cv.getContext('2d')!, ficha = fondo.querySelector<HTMLDivElement>('.ts-ficha')!;
  const dpr = Math.min(2, devicePixelRatio || 1), fuente = getComputedStyle(document.body).fontFamily || 'sans-serif';
  let W = 0, H = 0, cx = 0, cy = 0, z = 0, sel = '', marcados = new Set<string>(), pedido = 0, guia = true;
  const tam = () => { W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr); cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; };
  tam(); z = (Math.min(W, H) / 2 / 900); // empieza viendo el centro y los primeros anillos
  // v0.99.413: en el árbol entero no se dibuja lo que aún no toca: sectores cerrados y eras a más de una de distancia
  const seVe = (n: SAB.NodoS, s: Saber, c: SAB.Ctx) => n.tipo === 'raiz' || n.tipo === 'sector' || marcados.has(n.id) || n.id === sel || (SAB.sabido(s, 'sec:' + n.sector) && (SAB.eraAbierta(n.era, c) || n.era === Math.min(5, c.era + 1)));
  const pinta = () => { if (guia) return; if (!pedido) pedido = requestAnimationFrame(dibujar); };
  const aPant = (x: number, y: number) => [W / 2 + (x - cx) * z, H / 2 + (y - cy) * z];

  /** casilla cuadrada con las esquinas mordidas, como las del resto de menús */
  const placa = (x: number, y: number, r: number, borde: string, dentro: string, bd: number) => {
    const x0 = Math.round(x - r), y0 = Math.round(y - r), l = Math.round(r * 2), q = r > 6 * dpr ? Math.max(1, Math.round(bd)) : 0; bd = Math.round(bd);
    g.fillStyle = borde; g.fillRect(x0 + q, y0, l - 2 * q, l); if (q) g.fillRect(x0, y0 + q, l, l - 2 * q);
    g.fillStyle = dentro; g.fillRect(x0 + bd, y0 + bd, l - 2 * bd, l - 2 * bd);
  };
  function dibujar() {
    pedido = 0;
    const s = o.saber(), ctx = o.ctx();
    g.fillStyle = '#f3ecdb'; g.fillRect(0, 0, W, H);
    // anillos de fondo
    // v0.99.284: un anillo por era; las que aún no han llegado, en sombra; el borde de la era actual, dorado
    { const [ox, oy] = aPant(0, 0);
      for (let i = bandas.length - 1; i >= 0; i--) {
        const b = bandas[i], cerrada = !SAB.eraAbierta(b.era, ctx), ahora = ctx.polar ? b.era === SAB.ERA_POLAR : b.era === ctx.era;
        g.beginPath(); g.arc(ox, oy, b.r1 * z, 0, Math.PI * 2);
        g.fillStyle = cerrada ? '#e6dcc6' : ['#fffaf0', '#f9f3e4', '#f1f3f1', '#f8efe8', '#f3eef6', '#e9f2f6'][(b.era - 1) % 6]; g.fill();
        g.strokeStyle = ahora ? 'rgba(196,140,20,0.9)' : cerrada ? 'rgba(120,95,60,0.3)' : 'rgba(120,95,60,0.4)';
        g.lineWidth = (ahora ? 3 : 1.5) * dpr; g.setLineDash(cerrada ? [8 * dpr, 8 * dpr] : []); g.stroke(); g.setLineDash([]);
      }
      g.beginPath(); g.arc(ox, oy, (bandas[0]?.r0 ?? 0) * z, 0, Math.PI * 2); g.fillStyle = '#f3ecdb'; g.fill();
      // el nombre de cada era, arriba y abajo de su anillo
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${Math.round(Math.max(11, Math.min(22, 40 * z)) * dpr)}px ${fuente}`;
      for (const b of bandas) {
        const r = b.r1 * z - 14 * dpr; if (r < 60 * dpr || r - b.r0 * z < 30 * dpr) continue;
        const ab = SAB.eraAbierta(b.era, ctx), ah = ctx.polar ? b.era === SAB.ERA_POLAR : b.era === ctx.era;
        const t = SAB.nombreEra(b.era) + (!ab ? (b.era === SAB.ERA_POLAR ? ' · continente helado' : ' · cerrada') : ah ? ' · ahora' : '');
        g.fillStyle = !ab ? 'rgba(90,70,45,0.6)' : ah ? '#8a3a1e' : 'rgba(70,52,30,0.75)';
        for (const sg of [-1, 1]) g.fillText(t, ox, oy + sg * r);
      }
    }
    const m = 40 * dpr, dentro = (x: number, y: number) => x > -m && y > -m && x < W + m && y < H + m;
    // ramas
    for (const n of SAB.NODOS_S) {
      if (!n.padre || !seVe(n, s, ctx)) continue;
      const a = P[n.id], b = P[n.padre], [x1, y1] = aPant(a.x, a.y), [x2, y2] = aPant(b.x, b.y);
      if (!dentro(x1, y1) && !dentro(x2, y2)) continue;
      const sab = SAB.sabido(s, n.id), col = n.sector ? SAB.SECTOR[n.sector].color : '#8a5a1a';
      g.strokeStyle = sab ? col : 'rgba(120,95,60,0.28)'; g.lineWidth = Math.max(1, (sab ? 2.2 : 1.2) * Math.min(1.5, z * 2) * dpr);
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    }
    // puntos
    const rp = Math.max(1.5 * dpr, Math.min(24 * dpr, 11 * z)), conIcono = rp > 9 * dpr, conNombre = rp > 15 * dpr;
    g.textAlign = 'center'; g.textBaseline = 'top'; g.font = `${Math.round(12 * dpr)}px ${fuente}`;
    const rotulos: { n: SAB.NodoS; x: number; y: number; e: number }[] = [];
    for (const n of SAB.NODOS_S) {
      const p = P[n.id], [x, y] = aPant(p.x, p.y); if (!dentro(x, y) || !seVe(n, s, ctx)) continue;
      const e = estadoDe(s, n.id, ctx), col = n.sector ? SAB.SECTOR[n.sector].color : '#f2c230';
      const grande = n.tipo === 'raiz' ? 2.4 : n.tipo === 'sector' ? 1.8 : n.tipo === 'grupo' ? 1.25 : 1, r = rp * grande;
      g.globalAlpha = SAB.eraAbierta(n.era, ctx) ? 1 : 0.45;
      const bd = Math.max(1, Math.round((e === 1 ? 2.5 : 1.5) * dpr));
      if (n.id === sel) placa(x, y, r + 6 * dpr, '#b8301c', '#f0cc68', 3 * dpr);
      else if (marcados.has(n.id)) placa(x, y, r + 4 * dpr, '#1a7fb0', '#d8eef8', 3 * dpr);
      placa(x, y, r, e === 1 ? '#c8860a' : e === 2 ? '#3a2416' : e === 0.5 ? '#a8946e' : '#c8b994', e === 2 ? col : e === 1 ? '#fff6d8' : '#e9e0cc', bd);
      if (conIcono) {
        const ic = o.icono(n);
        if (ic) { const k = r * 1.35, w = (ic as HTMLCanvasElement).width || 16, h = (ic as HTMLCanvasElement).height || 16, f = k / Math.max(w, h);
          const f2 = f >= 1 ? Math.floor(f) : f; // a escala entera cuando cabe
          g.save(); g.imageSmoothingEnabled = f2 < 1; g.globalAlpha = e === 0 ? 0.35 : e === 0.5 ? 0.6 : 1;
          g.drawImage(ic, Math.round(x - (w * f2) / 2), Math.round(y - (h * f2) / 2), Math.round(w * f2), Math.round(h * f2)); g.restore(); }
      }
      g.globalAlpha = 1;
      if (conNombre || n.tipo === 'sector' || n.tipo === 'raiz') rotulos.push({ n, x, y: y + r + 3 * dpr, e });
    }
    // v0.99.283: los nombres no se pisan: primero el centro, los sectores, el elegido y los grupos; los que no caben, se esconden
    const pri = (q: (typeof rotulos)[number]) => (q.n.tipo === 'raiz' ? 0 : q.n.tipo === 'sector' ? 1 : q.n.id === sel ? 2 : q.n.tipo === 'grupo' ? 3 : q.e === 1 ? 4 : 5);
    rotulos.sort((p, q) => pri(p) - pri(q));
    const ocupado: number[][] = [], alto = 13 * dpr;
    for (const q of rotulos) {
      const t = q.n.tipo === 'sector' && q.e !== 2 ? `${q.n.nombre} · cerrado` : q.n.nombre.length > 22 ? q.n.nombre.slice(0, 21) + '…' : q.n.nombre, w = g.measureText(t).width + 6 * dpr, x0 = q.x - w / 2;
      if (ocupado.some((o) => x0 < o[2] && x0 + w > o[0] && q.y < o[3] && q.y + alto > o[1])) continue;
      ocupado.push([x0, q.y, x0 + w, q.y + alto]);
      g.fillStyle = q.e === 2 ? '#33281a' : q.e === 1 ? '#8a3a1e' : 'rgba(80,62,40,0.8)';
      g.strokeStyle = 'rgba(255,250,240,0.92)'; g.lineWidth = 3 * dpr; g.strokeText(t, q.x, q.y); g.fillText(t, q.x, q.y);
    }
    // cabecera: cuántos sabes y la fama de cada sector
    fondo.querySelector('.ts-cuenta')!.textContent = `${s.ap.filter((x) => SAB.NODO_S[x] && SAB.esReal(SAB.NODO_S[x])).length} de ${SAB.TOTAL_REAL} aprendidos`;
    // v0.99.284: nivel del reino, experiencia, puntos por gastar y siguiente hito de población
    SAB.normalizar(s);
    const nv = s.nivel ?? 1, x0 = SAB.xpPara(nv), x1 = SAB.xpPara(nv + 1), pr = Math.max(0, Math.min(1, ((s.xp ?? 0) - x0) / Math.max(1, x1 - x0))), hs = SAB.siguienteHito(s), pob = Math.floor(o.pob?.() ?? 0);
    const html = `<span class="ts-pd"><b>${s.pd ?? 0}</b> ${s.pd === 1 ? 'punto' : 'puntos'}</span>`
      + `<span class="ts-dato"><small>Nivel <b>${nv}</b></small>${barra(pr, 'oro', `${Math.floor(s.xp ?? 0)} / ${x1}`)}</span>`
      + (hs ? `<span class="ts-dato"><small>Siguiente: <b>${hs.nombre}</b>${hs.era > ctx.era ? ' (' + ERAS[hs.era - 1].nombre + ')' : ''}</small>${barra(pob / hs.pob, 'bien', `${Math.min(pob, hs.pob)} / ${hs.pob} habitantes${pob < hs.pob ? `: ${teFaltan(hs.pob, pob)}` : ''}`)}</span>` : '<span>Todos los hitos logrados</span>') + (o.novedad?.() ? `<span class="ts-nov">${o.novedad!()}</span>` : '');
    const fm = fondo.querySelector('.ts-fama')!; if (fm.innerHTML !== html) fm.innerHTML = html;
  }

  function mostrar(id: string) {
    sel = id; const n = SAB.NODO_S[id], s = o.saber(), ctx = o.ctx(), no = SAB.motivoNo(s, id, ctx), sab = SAB.sabido(s, id);
    if (!n) { ficha.hidden = true; return; }
    const sec = n.sector ? SAB.SECTOR[n.sector] : null;
    const rec = n.recursos ? Object.entries(n.recursos).filter(([, v]) => v).map(([k, v]) => `${v} de ${k}`).join(', ') : '';
    const sabs = sab ? '' : Object.entries(n.saberes ?? {}).map(([k, v]) => { const d = SABERES[k as IdSaber]; return `<span class="${ctx.tieneSaberes?.({ [k]: v }) ? 'si' : 'no'}">${v} de ${d.nombre.toLowerCase()} (${d.de})</span>`; }).join(''); // E054: cuánto saber pide y de dónde sale
    const req = n.req.filter((r) => SAB.NODO_S[r]).map((r) => `<span class="${SAB.sabido(s, r) ? 'ok' : 'no'}">${SAB.NODO_S[r].nombre}</span>`).join(', ');
    ficha.innerHTML = `<div class="ts-fc">${dib(n.id)}<div><h3 style="--sec:${sec?.color ?? '#e6b84e'}">${n.nombre}</h3><p class="sub">${sec ? sec.nombre : 'Centro'} · ${({ raiz: 'centro', sector: 'sector', grupo: 'rama', ed: 'edificio', pieza: 'pieza del Rey', tropa: 'tropa', ax: 'arsenal del ejército', tec: 'tecnología', hab: 'habilidad del Rey', arb: 'mejora del reino' } as Record<string, string>)[n.tipo]}${n.era > 1 ? ` · era ${n.era}` : ''}</p></div></div>
      ${efectos(n.desc)}
      ${n.tipo === 'ed' ? `<p>Los edificios no se compran: llegan con la población.${rec ? ` Al aprender pide ${rec}.` : ''}</p>` : n.coste ? `<div class="causas"><span class="${(s.pd ?? 0) >= n.coste ? 'si' : 'no'}">${pts(n.coste)} (tienes ${s.pd ?? 0})</span>${rec && !(o.coste && !sab) ? `<span class="gris">${rec}</span>` : ''}${sabs}</div>${rec && o.coste && !sab ? `<p class="tg-paga">${o.coste(n.recursos!)}</p>` : ''}` : ''}
      ${req ? `<p class="sub">También pide: ${req}</p>` : ''}
      ${sab ? `<p class="ok"><b>${SAB.esReal(n) ? 'Ya lo sabes.' : 'Abierta.'}</b></p>` : n.tipo === 'ed' || !SAB.esReal(n) ? `<p class="no">${no}</p>` : `<button class="primario ts-aprender" data-test="saber-aprender" ${no ? `disabled data-falta="${no.replace(/"/g, '&quot;')}"` : ''}>Aprender</button>${no ? `<p class="no">${no}</p>` : ''}`}`;
    ficha.hidden = false; pintaDib(ficha);
    ficha.querySelector('.ts-aprender')?.addEventListener('click', () => {
      const err = o.aprender(id); if (err) { o.sonar('ui-error'); ficha.querySelector('.no')?.remove(); ficha.insertAdjacentHTML('beforeend', `<p class="no">${err}</p>`); return; }
      o.sonar('victoria'); mostrar(id); pinta();
    });
    pinta();
  }
  function dib(id: string, l = 64) { return `<span class="tg-cas"><canvas class="tg-ic" width="${l}" height="${l}" data-ic="${id}"></canvas></span>`; }
  function pts(n: number) { return `${n} punto${n === 1 ? '' : 's'}`; }
  /** «+3 de ataque · +1 % velocidad» se enseña en etiquetas verdes y rojas; el texto corrido, como estaba */
  function efectos(d: string) {
    const l = (d || '').split(' · ');
    return l.every((t) => t.length < 34 && /\d/.test(l[0])) ? `<div class="causas">${l.map((t) => `<span class="${/^[-−]/.test(t) ? 'no' : /^\+/.test(t) ? 'si' : 'gris'}">${t.replace(/\.$/, '')}</span>`).join('')}</div>` : `<p class="tg-da">${d || ''}</p>`;
  }
  /** pinta los dibujos de las casillas a escala entera */
  function pintaDib(raiz: HTMLElement) {
    raiz.querySelectorAll<HTMLCanvasElement>('canvas[data-ic]').forEach((k) => {
      const ic = o.icono(SAB.NODO_S[k.dataset.ic!]), L = k.width; if (!ic) return;
      const pon = () => { const w = (ic as HTMLCanvasElement).width || 16, h = (ic as HTMLCanvasElement).height || 16, f0 = L / Math.max(w, h), f = f0 >= 1 ? Math.max(1, Math.floor(f0)) : f0, d = k.getContext('2d')!; d.clearRect(0, 0, L, L); d.imageSmoothingEnabled = f < 1; d.drawImage(ic, Math.round((L - w * f) / 2), Math.round((L - h * f) / 2), w * f, h * f); };
      if (ic instanceof HTMLImageElement && !ic.complete) ic.addEventListener('load', pon, { once: true }); else pon();
    });
  }
  const irA = (id: string, acercar = true) => { ponerModo(false); const p = P[id]; if (!p) return; cx = p.x; cy = p.y; if (acercar) z = Math.max(z, 1.1); mostrar(id); };

  // ---------- v0.99.413: LA GUÍA (lo primero que se ve): tres consejos, los sectores y lo que se puede aprender en cada uno ----------
  const caja = fondo.querySelector<HTMLDivElement>('.ts-guia')!, bModo = fondo.querySelector<HTMLButtonElement>('.ts-modo')!; let secSel: SAB.IdSector | '' = '';
  const paga = (n: SAB.NodoS) => n.recursos && o.coste ? `<span class="tg-paga">${o.coste(n.recursos)}</span>` : '';
  const boton = (n: SAB.NodoS, falta: string | null) => `<span class="tg-bot">${paga(n)}${boton0(n, falta)}</span>`;
  const boton0 = (n: SAB.NodoS, falta: string | null) => falta ? `<small class="tg-falta">${falta}</small>` : `<button class="primario" data-apr="${n.id}">Aprender <i class="ts-mon">${n.coste}</i></button>`;
  /** U024: al aprender uno, los otros dos no se mueven y el nuevo entra en el hueco */
  let huecos: string[] = [], altoDe = { w: 0, h: 0, pts: 0 };
  function enSuSitio<T extends { id: string }>(l: T[]): T[] {
    const out: (T | undefined)[] = huecos.map((id) => l.find((k) => k.id === id)), nuevos = l.filter((k) => !huecos.includes(k.id));
    for (let i = 0; i < l.length; i++) out[i] ??= nuevos.shift(); const r = out.filter((k): k is T => !!k); huecos = r.map((k) => k.id); return r;
  }
  function pintarGuia() {
    const s = o.saber(), c = o.ctx(), q = o.situacion(); SAB.normalizar(s);
    const nv = s.nivel ?? 1, x0 = SAB.xpPara(nv), x1 = SAB.xpPara(nv + 1), pr = Math.max(0, Math.min(1, ((s.xp ?? 0) - x0) / Math.max(1, x1 - x0))), hs = SAB.siguienteHito(s), pd = s.pd ?? 0;
    const L = enSuSitio(consejos(s, c, q)), tarjeta = (k: (typeof L)[number]) => { const n = SAB.NODO_S[k.id]; return `<article style="--sec:${SAB.SECTOR[n.sector!].color}"><header>${dib(n.id)}<div><small>${SAB.SECTOR[n.sector!].nombre}</small><h4>${n.nombre}</h4></div></header>${efectos(n.desc)}<p class="tg-pq">${k.porque}</p>${boton(n, k.falta)}</article>`; }, tarj = L.map(tarjeta).join('');
    const secs = SAB.SECTORES.map((x) => {
      const ab = SAB.sectorAbierto(s, x.id), n = ab ? disponibles(s, c, x.id).length : 0;
      return `<button class="tg-sec ${ab ? '' : 'cerrado'} ${secSel === x.id ? 'sel' : ''}" data-sec="${x.id}" style="--sec:${x.color}" ${ab ? '' : 'disabled'}>${dib('sec:' + x.id, 48)}<b>${x.nombre}</b><small>${ab ? (n ? `${n} por aprender` : 'Al día') : SAB.faltaSector(x.id)}</small>${n ? `<i class="ts-mon">${n}</i>` : ''}</button>`; }).join('');
    let lista = '';
    if (secSel) {
      const l = disponibles(s, c, secSel, q.util), ver = l.slice(0, 24);
      lista = `<section class="tg-lista"><h3>${SAB.SECTOR[secSel].nombre}: lo que puedes aprender ahora</h3>${ver.map((n) => `<div style="--sec:${SAB.SECTOR[n.sector!].color}">${dib(n.id, 48)}<span><b>${n.nombre}</b><small>${n.desc}</small></span>${boton(n, SAB.motivoNo(s, n.id, c))}</div>`).join('') || '<p>Nada nuevo por ahora: lo siguiente llega al cambiar de era.</p>'}${l.length > ver.length ? `<p>Y ${l.length - ver.length} más: míralas en el árbol entero o con el buscador.</p>` : ''}</section>`;
    }
    caja.innerHTML = `<div class="tg-pts"><span class="ts-mon g">${pd}</span><span><b>${pd === 1 ? 'punto' : 'puntos'} para gastar</b><small>Llegan al subir de nivel y al crecer el pueblo.</small></span>
        <span class="tg-niv"><b>Nivel ${nv}</b>${barra(pr, 'oro', `${Math.floor(s.xp ?? 0)} / ${x1}`)}<small>Construye, pelea y caza para subir</small></span>
        <span class="tg-niv"><b>${hs ? hs.nombre : 'Edificios'}</b>${hs ? barra(Math.floor(o.pob?.() ?? 0) / hs.pob, 'bien', `${Math.min(Math.floor(o.pob?.() ?? 0), hs.pob)} / ${hs.pob} habitantes${teFaltan(hs.pob, o.pob?.() ?? 0) ? `: ${teFaltan(hs.pob, o.pob?.() ?? 0)}` : ''}`) : ''}<small>${hs ? `${hs.era > c.era ? `En la ${ERAS[hs.era - 1].nombre}: ` : ''}${hs.eds.map((e) => SAB.NODO_S[e].nombre).slice(0, 4).join(', ')}` : 'Todos abiertos'}</small></span></div>
      <h3>Te conviene ahora</h3><div class="tg-cons">${tarj}</div><h3>Por ramas</h3><div class="tg-secs">${secs}</div>${lista}`;
    { // todas las tarjetas con el alto de la más larga que pueda salir
      const g = caja.querySelector<HTMLElement>('.tg-cons')!, p = caja.querySelector<HTMLElement>('.tg-pts')!;
      if (altoDe.w !== caja.clientWidth) { g.innerHTML = consejos(s, c, q, 12).map(tarjeta).join(''); g.style.alignItems = 'start'; const m = Math.max(0, ...[...g.children].map((e) => (e as HTMLElement).offsetHeight)); g.innerHTML = tarj; g.style.alignItems = ''; altoDe = { w: caja.clientWidth, h: m, pts: 0 }; }
      for (const e of g.children) (e as HTMLElement).style.minHeight = `${altoDe.h}px`; altoDe.pts = Math.max(altoDe.pts, p.offsetHeight); p.style.minHeight = `${altoDe.pts}px`;
    }
    pintaDib(caja);
  }
  function ponerModo(g2: boolean) {
    guia = g2; fondo.classList.toggle('con-guia', guia); bModo.textContent = guia ? 'Ver el árbol entero' : 'Volver a la guía';
    if (guia) { sel = ''; ficha.hidden = true; pintarGuia(); } else pinta();
  }
  bModo.addEventListener('click', () => { o.sonar('clic'); ponerModo(!guia); });
  caja.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-apr],[data-sec]'); if (!b) return;
    if (b.dataset.sec) { o.sonar('clic'); secSel = secSel === b.dataset.sec ? '' : b.dataset.sec as SAB.IdSector; pintarGuia(); if (secSel) caja.querySelector('.tg-lista')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    const err = o.aprender(b.dataset.apr!); if (err) { o.sonar('ui-error'); b.outerHTML = `<small class="tg-falta">${err}</small>`; return; }
    o.sonar('victoria'); const arr = caja.scrollTop; pintarGuia(); caja.scrollTop = arr;
  });

  // ratón y dedos: arrastrar, rueda/pellizco, tocar
  const dedos = new Map<number, { x: number; y: number }>(); let movido = 0, dist0 = 0, z0 = 0;
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); movido = 0; if (dedos.size === 2) { const [a, b] = [...dedos.values()]; dist0 = Math.hypot(a.x - b.x, a.y - b.y); z0 = z; } });
  cv.addEventListener('pointermove', (e) => {
    const d = dedos.get(e.pointerId); if (!d) return;
    if (dedos.size === 2) { d.x = e.clientX; d.y = e.clientY; const [a, b] = [...dedos.values()]; z = Math.max(0.03, Math.min(2.5, z0 * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, dist0))); movido = 99; pinta(); return; }
    const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; movido += Math.abs(dx) + Math.abs(dy);
    cx -= (dx * dpr) / z; cy -= (dy * dpr) / z; pinta();
  });
  const suelta = (e: PointerEvent) => {
    if (dedos.size === 1 && movido < 6) { // un toque: el punto más cercano
      const mx = e.clientX * dpr, my = e.clientY * dpr; let mejor = '', md = 1e9;
      for (const n of SAB.NODOS_S) { if (!seVe(n, o.saber(), o.ctx())) continue; const p = P[n.id], [x, y] = aPant(p.x, p.y), dd = Math.hypot(x - mx, y - my); if (dd < md) { md = dd; mejor = n.id; } }
      if (md < Math.max(18 * dpr, 14 * z * 1.6)) { mostrar(mejor); o.sonar('clic'); } else { sel = ''; ficha.hidden = true; pinta(); }
    }
    dedos.delete(e.pointerId);
  };
  cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', (e) => dedos.delete(e.pointerId));
  cv.addEventListener('wheel', (e) => { e.preventDefault(); const f = Math.exp(-e.deltaY * 0.0015), mx = e.clientX * dpr, my = e.clientY * dpr;
    const wx = cx + (mx - W / 2) / z, wy = cy + (my - H / 2) / z; z = Math.max(0.03, Math.min(2.5, z * f)); cx = wx - (mx - W / 2) / z; cy = wy - (my - H / 2) / z; pinta(); }, { passive: false });
  const busca = fondo.querySelector<HTMLInputElement>('.ts-busca')!;
  busca.addEventListener('input', () => {
    const q = busca.value.trim().toLowerCase(); marcados = new Set(q.length >= 2 ? SAB.NODOS_S.filter((n) => n.nombre.toLowerCase().includes(q)).map((n) => n.id) : []);
    const s = o.saber(), primero = [...marcados].sort((a, b) => estadoDe(s, b, o.ctx()) - estadoDe(s, a, o.ctx()))[0]; if (primero) irA(primero, false); pinta();
  });
  busca.addEventListener('keydown', (e) => e.stopPropagation());
  fondo.querySelector('.ts-centro')!.addEventListener('click', () => { cx = cy = 0; z = Math.min(W, H) / 2 / 900; pinta(); });
  const cerrar = () => { removeEventListener('resize', alCambiar); removeEventListener('keydown', tecla, true); if (pedido) cancelAnimationFrame(pedido); fondo.remove(); };
  const alCambiar = () => { tam(); pinta(); };
  const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); cerrar(); } };
  fondo.querySelector('.ts-cerrar')!.addEventListener('click', cerrar);
  fondo.querySelector('.ts-extra')?.addEventListener('click', () => { cerrar(); o.extra!.f(); });
  addEventListener('resize', alCambiar); addEventListener('keydown', tecla, true);
  // empieza mirando lo que se puede aprender ya, si hay algo
  { const s = o.saber(), c = o.ctx(), ya = SAB.NODOS_S.find((n) => n.tipo !== 'grupo' && SAB.motivoNo(s, n.id, c) === null) ?? SAB.NODOS_S.find((n) => SAB.motivoNo(s, n.id, c) === null); if (ya) { cx = P[ya.id].x * 0.5; cy = P[ya.id].y * 0.5; } }
  ponerModo(true); if (o.foco) irA(o.foco);
  return cerrar;
}
