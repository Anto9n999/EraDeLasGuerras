/** v0.99.276: ANIMACIONES DE LOS SERES VIVOS en pixel art, sacadas del dibujo de cada uno (los 2 fotogramas de andar).
 *  Todo se mueve a PÍXEL ENTERO, nada se escala ni se emborrona, como un animador de sprites:
 *  - reposo (4): respira; la mitad de arriba baja 1 px y vuelve (más píxeles en los sprites grandes).
 *  - andar (4): el cuerpo baja cuando el pie toca el suelo y sube en el paso (v0.99.280), con los pies siempre apoyados.
 *  - golpes (4, v0.99.280): preparación (justo antes de golpear), golpe muy rápido con estela, final mantenido y vuelta.
 *    Tajo, estocada, mazazo o embestida según el arma o el cuerpo (ver `gesto`). Los tiempos van en `fotogramaGolpe`.
 *  - disparo (4): apunta, retrocede con el disparo, mantiene y vuelve.
 *  - herido (2): destello blanco puro y retroceso, luego tinte rojo.
 *  - muerte (4): se tambalea hacia atrás, se dobla y cae tumbado (giro exacto de 90 grados, sin emborronar).
 *  Los sprites miran a la derecha. Todo va en caché por dibujo. */
export type Anim = 'reposo' | 'andar' | 'ataque' | 'estocada' | 'mazazo' | 'embestida' | 'disparo' | 'herido' | 'muerte';
export const FOTOGRAMAS: Record<Anim, number> = { reposo: 4, andar: 4, ataque: 4, estocada: 4, mazazo: 4, embestida: 4, disparo: 4, herido: 2, muerte: 4 };
/** v0.99.278: cada cuerpo a cuerpo golpea a su manera: tajo (espadas, por defecto), estocada (lanzas y picas: el brazo sale recto),
 *  mazazo (mazas, hachas, martillos y grandullones: se echa atrás y descarga de arriba abajo) y embestida (bestias y jinetes: todo el cuerpo se lanza). */
export type Gesto = 'ataque' | 'estocada' | 'mazazo' | 'embestida';
const RE_BESTIA = /^(raptor|iguana|triceratops|trex|estegosaurio|braquiosaurio|espinosaurio|anquilosaurio|varano|wyvern|grifo|hidra|manticora|llama_llamas|quimera|dragon|draco|pterodactilo|salamandra|cangrejo|rata|lobo|oso|morsa|mamut|trompapala|huargo|tigre|rinoceronte|dientes_sable|hiena|lince|gloton|uro|aguila|arana|ciervo|jabali|sapo|escorpion|tortuga|sanguijuela|rana|nube|serpiente|cocodrilo|garza|gusano|wyrm|sierpe|escarabajo|mantis|escolopendra|polilla|abeja|hormiga|halcon|buho|madre_manada|behemot|carcoma|ahogapozos|bruma|cieno|arpia|automata_perro)|jinete|caballeria|bestia|perro|sabueso|fiera/;
const RE_MAZA = /maza|martillo|hach|garrote|bruto|ogro|troll|gigante|golem|coloso|yeti|ariete|rompe|matagigantes|desguazador|mecha|automata|^ent_|senor_bosque|musgoso|minotauro|berserk|verdugo|ciclope|titan|aparecido|carambano/;
const RE_LANZA = /lanc|lanza|pica|alabard|tridente|arpon|legionario|pretoriano|hoplita|falange|duelista|centinela|guardia_real|infante|montaraz|cazador|monje/;
export function gesto(tipo: string, bestia = false): Gesto {
  if (bestia || RE_BESTIA.test(tipo)) return 'embestida';
  if (RE_MAZA.test(tipo)) return 'mazazo';
  return RE_LANZA.test(tipo) ? 'estocada' : 'ataque';
}

interface Datos { w: number; h: number; d: Uint8ClampedArray; x0: number; x1: number; y0: number; y1: number }
const datos = new WeakMap<HTMLCanvasElement, Datos>();
function leer(c: HTMLCanvasElement): Datos {
  let r = datos.get(c); if (r) return r;
  const w = c.width, h = c.height, d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data;
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = 0; x1 = w - 1; y0 = 0; y1 = h - 1; }
  r = { w, h, d, x0, x1, y0, y1 }; datos.set(c, r); return r;
}
/** píxeles que se mueve según el tamaño: 1 en los de 16, 2 en los de 32+, 3 en los enormes */
const unidad = (D: Datos) => Math.max(1, Math.round((D.y1 - D.y0 + 1) / 22));

/** Lienzo nuevo de w×h a partir de una función que dice, para cada píxel de destino, de qué píxel del origen sale. */
function hacer(D: Datos, w: number, h: number, de: (x: number, y: number) => number, tinte?: (p: number[], x: number, y: number) => number[]): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!, im = g.createImageData(w, h), o = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = de(x, y); if (i < 0 || D.d[i * 4 + 3] === 0) continue;
    let p = [D.d[i * 4], D.d[i * 4 + 1], D.d[i * 4 + 2], D.d[i * 4 + 3]];
    if (tinte) p = tinte(p, x, y);
    o.set(p, (y * w + x) * 4);
  }
  g.putImageData(im, 0, 0); return c;
}
const idx = (D: Datos, x: number, y: number) => (x < 0 || y < 0 || x >= D.w || y >= D.h ? -1 : D.d[(y * D.w + x) * 4 + 3] ? y * D.w + x : -1);
/** fila de la cintura: la mitad de arriba es la que respira, se inclina y se dobla */
const cintura = (D: Datos) => D.y0 + Math.round((D.y1 - D.y0 + 1) * 0.52);

/** La mitad de arriba desplazada (dx por fila según la inclinación, dy en bloque); la de abajo quieta debajo. */
function torso(D: Datos, pad: number, dy: number, inclina: number, mueveTodo = 0, desliza = 0): HTMLCanvasElement {
  const cut = cintura(D), alto = Math.max(1, cut - D.y0);
  return hacer(D, D.w + pad * 2, D.h, (x, y) => {
    const sx = x - pad - mueveTodo;
    // arriba: de qué fila viene (bajada en bloque) y cuánto se inclina esa fila
    const yu = y - dy;
    if (yu >= D.y0 && yu < cut) { const dx = Math.round((inclina * (cut - yu)) / alto) + desliza; const i = idx(D, sx - dx, yu); if (i >= 0) return i; }
    return y >= cut ? idx(D, sx, y) : -1;
  });
}

/** Poses de cada golpe: [bajada, inclinación, todo el cuerpo, desliza] para preparación, golpe, final mantenido y vuelta. */
const GOLPES: Partial<Record<Anim, (u: number) => number[][]>> = {
  ataque: (u) => [[0, -u * 2, -u, 0], [0, u * 3, u, 0], [u, u * 3, u, 0], [0, u, 0, 0]], // tajo
  estocada: (u) => [[0, 0, -u, -u], [0, 0, u, u * 3], [0, 0, u, u * 3], [0, 0, 0, u]], // el brazo sale recto
  mazazo: (u) => [[0, -u * 3, 0, 0], [u, u * 4, 0, 0], [u * 2, u * 4, 0, 0], [0, u * 2, 0, 0]], // atrás, descarga, se hunde con el peso, vuelve
  embestida: (u) => [[0, -u, -u * 2, 0], [0, u, u * 3, u], [0, 0, u * 3, u], [0, 0, u, 0]], // se agacha atrás y se lanza
};
/** Estela del golpe (un solo fotograma, el de más velocidad), como en los juegos de pixel art: solo donde no hay cuerpo.
 *  Tajo y mazazo: arco de barrido delante (de arriba hacia delante); estocada: rayas rectas hacia delante a la altura del brazo;
 *  embestida: rayas de velocidad detrás. Grosor de 1 px en los pequeños, más en los grandes; puntas más finas. */
function estela(c: HTMLCanvasElement, a: Anim, u: number): HTMLCanvasElement {
  const w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true })!, im = g.getImageData(0, 0, w, h), d = im.data;
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return c;
  const H = y1 - y0 + 1, pon = (x: number, y: number, f: number) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const k = (y * w + x) * 4; if (d[k + 3]) return; d[k] = 255; d[k + 1] = 250; d[k + 2] = 225; d[k + 3] = Math.round(120 + 110 * f); };
  const arco = (cx: number, cy: number, r: number, a0: number, a1: number) => {
    for (let t = 0; t <= 1; t += 0.02) { const an = a0 + (a1 - a0) * t, f = Math.sin(Math.PI * t), grueso = Math.max(1, Math.round(u * 1.6 * f)); for (let q = 0; q < grueso; q++) pon(cx + Math.cos(an) * (r - q), cy + Math.sin(an) * (r - q), f); }
  };
  const cx = (x0 + x1) / 2;
  if (a === 'ataque') arco(cx, y0 + H * 0.5, H * 0.58, -Math.PI * 0.45, Math.PI * 0.2);
  else if (a === 'mazazo') arco(cx + u, y0 + H * 0.62, H * 0.66, -Math.PI * 0.55, Math.PI * 0.05);
  else if (a === 'estocada') { for (const [fy, l] of [[0.38, 5], [0.5, 7], [0.62, 4]] as const) { const y = Math.round(y0 + H * fy); for (let x = 0; x < l * u; x++) pon(cx + u * 2 + x, y, 1 - x / (l * u)); } }
  else for (const [fy, l] of [[0.25, 4], [0.42, 6], [0.6, 3]] as const) { // embestida: detrás de la espalda
    const y = Math.round(y0 + H * fy); let xb = x0; while (xb < x1 && !d[(y * w + xb) * 4 + 3]) xb++;
    for (let x = 1; x <= l * u; x++) pon(xb - u - x, y, 1 - x / (l * u));
  }
  g.putImageData(im, 0, 0); return c;
}
/** Fotograma del golpe según los milisegundos desde que golpeó (-1 = ya acabó): golpe rápido, final mantenido, vuelta. */
export const fotogramaGolpe = (ms: number) => (ms < 70 ? 1 : ms < 230 ? 2 : ms < 340 ? 3 : -1);
const cache = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();
/** Fotograma i de la animación `a` a partir de los fotogramas base de andar. `inerte`: máquinas y vehículos (no respiran). */
export function fotograma(base: HTMLCanvasElement[], a: Anim, i: number, inerte = false): HTMLCanvasElement {
  const n = FOTOGRAMAS[a]; i = ((i % n) + n) % n;
  const b0 = base[0], src = a === 'andar' ? base[(i >> 1) % base.length] : b0;
  let m = cache.get(src); if (!m) { m = new Map(); cache.set(src, m); }
  const k = `${a}${i}${inerte ? 'i' : ''}`; let c = m.get(k); if (c) return c;
  const D = leer(src), u = unidad(D);
  if (inerte) {
    if (a === 'andar') c = src;
    else if (a === 'muerte') c = hacer(D, D.w, D.h, (x, y) => idx(D, x, y - i * u * 2), (p, _x, y) => { const f = 0.75 - i * 0.12; const ch = (y * 7 + i) % 5 === 0; return [p[0] * f + (ch ? 40 : 0), p[1] * f * 0.85, p[2] * f * 0.8, p[3]]; });
    else if (a === 'herido') c = hacer(D, D.w, D.h, (x, y) => idx(D, x + u, y), (p) => (i ? [Math.min(255, p[0] + 40), p[1] * 0.8, p[2] * 0.8, p[3]] : [p[0] + (255 - p[0]) * 0.65, p[1] + (255 - p[1]) * 0.65, p[2] + (255 - p[2]) * 0.65, p[3]]));
    else if (a !== 'reposo') c = hacer(D, D.w + u * 2, D.h, (x, y) => idx(D, x - [0, 2, 2, 1][i] * u, y)); // retrocede, sacudida, se mantiene, vuelve
    else c = src; // reposo: quieta
  } else if (a === 'reposo') c = i < 2 ? src : torso(D, 0, u, 0);
  // v0.99.280: al andar, el cuerpo baja cuando el pie toca el suelo (fotogramas pares) y sube después; los pies nunca flotan
  else if (a === 'andar') c = i % 2 ? src : torso(D, 0, u, 0);
  else if (a === 'disparo') c = i === 0 ? torso(D, u * 2, 0, -u) : i === 1 ? torso(D, u * 2, 0, -u * 2, -u) : i === 2 ? torso(D, u * 2, 0, -u) : torso(D, u * 2, 0, 0);
  else if (GOLPES[a]) {
    // 0 preparación · 1 golpe (con estela) · 2 se mantiene al final · 3 vuelve. Mismo margen en todos para que la estela cuadre.
    const P = GOLPES[a]!(u), pad = u * 5, f = (q: number[]) => torso(D, pad, q[0], q[1], q[2], q[3]);
    c = i === 1 ? estela(f(P[1]), a, u) : f(P[i]);
  }
  else if (a === 'herido') { // destello blanco puro (un instante) y luego rojo, echado hacia atrás
    c = hacer(D, D.w + u * 2, D.h, (x, y) => idx(D, x - u * 2, y), (p) => (i ? [Math.min(255, p[0] * 0.8 + 70), p[1] * 0.7, p[2] * 0.7, p[3]] : [255, 255, 255, p[3]]));
  } else { // muerte
    if (i < 2) c = torso(D, u * 6, i * u, -u * (i ? 5 : 2));
    else {
      // tumbado: giro exacto de 90 grados (la cabeza hacia atrás), apoyado en el suelo
      const bw = D.x1 - D.x0 + 1, bh = D.y1 - D.y0 + 1, W = Math.max(D.w, bh + 2), H = Math.max(D.h, bw);
      const ox = Math.floor((W - bh) / 2), oy = H - bw;
      c = hacer(D, W, H, (x, y) => { const ny = y - oy, nx = x - ox; if (nx < 0 || ny < 0 || nx >= bh || ny >= bw) return -1; return idx(D, D.x1 - ny, D.y0 + nx); },
        i === 3 ? (p) => [p[0] * 0.7, p[1] * 0.62, p[2] * 0.62, p[3]] : undefined);
    }
  }
  m.set(k, c); return c;
}

/** Elige la animación de un ser que anda: quieto respira; moviéndose, anda. `t` en segundos; `semilla` desfasa a cada uno. */
export const fotogramaReposo = (t: number, semilla: number) => Math.floor(t * 2.6 + semilla * 1.7) % 4;
