// Sonido: efectos con Web Audio (Kenney, CC0) y música en streaming (RandomMind, CC0). Créditos en public/CREDITOS.txt.
// Los navegadores no dejan sonar nada hasta el primer clic: desbloquear() se llama al pulsar «Jugar».
const BASE = './'; // vite base './': rutas relativas a la página

export type Efecto =
  | 'clic' | 'interruptor' | 'menu-abrir' | 'menu-cerrar' | 'construir' | 'obra' | 'terminado'
  | 'golpe' | 'entrenar' | 'botin' | 'monedas' | 'horda' | 'objetivo' | 'derrota' | 'victoria';

const ARCHIVOS: Record<Efecto, string[]> = {
  clic: ['clic.wav'], interruptor: ['interruptor.wav'], 'menu-abrir': ['menu-abrir.ogg'], 'menu-cerrar': ['menu-cerrar.ogg'],
  construir: ['construir.ogg'], obra: ['obra.ogg'], terminado: ['terminado.ogg'], golpe: ['golpe1.ogg', 'golpe2.ogg', 'golpe3.ogg'],
  entrenar: ['entrenar.ogg'], botin: ['botin.ogg'], monedas: ['monedas.ogg'], horda: ['horda.ogg'], objetivo: ['objetivo.ogg'],
  derrota: ['derrota.ogg'], victoria: ['victoria.ogg'],
};
/** Volumen propio de cada efecto (algunos vienen muy fuertes). */
const GANANCIA: Partial<Record<Efecto, number>> = { clic: 0.5, interruptor: 0.5, golpe: 0.45, horda: 0.8, 'menu-abrir': 0.7, 'menu-cerrar': 0.7 };
const MUSICA = { calma: ['old-tower-inn.mp3', 'bards-tale.mp3', 'minstrel-dance.mp3'], batalla: ['batalla.mp3'] };
/** v0.28: música según dónde está el Rey (todas CC0 de RandomMind). */
export type Contexto = 'ciudad' | 'campo' | 'cosecha' | 'mar';
const LISTAS: Record<Contexto, string[]> = {
  ciudad: ['mercado.mp3', 'old-tower-inn.mp3', 'minstrel-dance.mp3'],
  campo: ['exploracion.mp3', 'bards-tale.mp3'],
  cosecha: ['cosecha.mp3', 'minstrel-dance.mp3'],
  mar: ['mar.mp3', 'exploracion.mp3'],
};

export const opciones = { musica: 0.5, efectos: 0.8 };
const CLAVE = 'era-de-las-guerras.opciones';
try { Object.assign(opciones, JSON.parse(localStorage.getItem(CLAVE) ?? '{}')); } catch { /* sin almacenamiento */ }
export function guardarOpciones() { try { localStorage.setItem(CLAVE, JSON.stringify(opciones)); } catch { /* sin almacenamiento */ } }

let ac: AudioContext | null = null;
let salida: GainNode | null = null;
const buffers = new Map<string, AudioBuffer | 'cargando' | 'error'>();
const ultimo = new Map<Efecto, number>();

async function cargar(nombre: string) {
  if (!ac || buffers.has(nombre)) return;
  buffers.set(nombre, 'cargando');
  try {
    const r = await fetch(`${BASE}audio/${nombre}`);
    buffers.set(nombre, await ac.decodeAudioData(await r.arrayBuffer()));
  } catch { buffers.set(nombre, 'error'); }
}

export function desbloquear() {
  if (!ac) {
    try {
      ac = new AudioContext();
      salida = ac.createGain();
      salida.gain.value = opciones.efectos;
      salida.connect(ac.destination);
      for (const lista of Object.values(ARCHIVOS)) for (const n of lista) void cargar(n);
    } catch { ac = null; }
  }
  void ac?.resume();
  musica.arrancar();
}

/** Reproduce un efecto. `vol` (0-1) para atenuar los lejanos; `minMs` evita que se amontone el mismo sonido. */
export function sonar(e: Efecto, vol = 1, minMs = 60) {
  if (!ac || !salida || opciones.efectos <= 0 || vol <= 0.02) return;
  const ahora = performance.now();
  if (ahora - (ultimo.get(e) ?? 0) < minMs) return;
  ultimo.set(e, ahora);
  const lista = ARCHIVOS[e];
  const b = buffers.get(lista[Math.floor(Math.random() * lista.length)]);
  if (!(b instanceof AudioBuffer)) return;
  const src = ac.createBufferSource();
  src.buffer = b;
  src.playbackRate.value = e === 'golpe' ? 0.9 + Math.random() * 0.25 : 1;
  const g = ac.createGain();
  g.gain.value = vol * (GANANCIA[e] ?? 1);
  src.connect(g).connect(salida);
  src.start();
}

export function volumenEfectos(v: number) {
  opciones.efectos = v;
  if (salida) salida.gain.value = v;
  guardarOpciones();
}
export function volumenMusica(v: number) {
  opciones.musica = v;
  musica.aplicarVolumen();
  guardarOpciones();
}

// ---------------- Música: lista de calma y tema de batalla durante las hordas, con fundido ----------------
const musica = new (class {
  el: HTMLAudioElement | null = null;
  modo: 'calma' | 'batalla' = 'calma';
  ctx: Contexto = 'ciudad';
  pista = Math.floor(Math.random() * MUSICA.calma.length);
  fundido = 1; // 0..1 del elemento actual
  saliendo: HTMLAudioElement | null = null;
  activa = false;

  arrancar() {
    if (this.activa) return;
    this.activa = true;
    this.tocar();
  }
  tocar() {
    if (!this.activa || opciones.musica <= 0) return;
    const lista = this.modo === 'batalla' ? MUSICA.batalla : LISTAS[this.ctx];
    const nombre = lista[this.pista % lista.length];
    if (this.el) { this.saliendo?.pause(); this.saliendo = this.el; }
    const el = new Audio(`${BASE}musica/${nombre}`);
    el.preload = 'auto';
    el.loop = this.modo === 'batalla';
    el.volume = 0;
    el.addEventListener('ended', () => { if (el === this.el) { this.pista++; this.tocar(); } });
    void el.play().catch(() => { /* bloqueado hasta un gesto */ });
    this.el = el;
    this.fundido = 0;
  }
  /** Cambia la lista de calma; si suena calma, pasa a la nueva con fundido (salvo que siga siendo parecida). */
  contexto(c: Contexto) {
    if (c === this.ctx) return;
    const antes = this.ctx;
    this.ctx = c;
    if (this.modo === 'calma' && this.activa && (c === 'mar' || antes === 'mar' || c === 'ciudad' || antes === 'ciudad')) { this.pista = 0; this.tocar(); }
  }
  cambiarModo(m: 'calma' | 'batalla') {
    if (m === this.modo) return;
    this.modo = m;
    if (m === 'calma') this.pista++;
    else this.pista = 0;
    this.tocar();
  }
  aplicarVolumen() {
    if (opciones.musica <= 0) { this.el?.pause(); this.saliendo?.pause(); this.el = this.saliendo = null; return; }
    if (this.activa && !this.el) this.tocar();
    if (this.el) this.el.volume = opciones.musica * this.fundido * (this.modo === 'batalla' ? 0.8 : 0.6);
  }
  /** Llamar en cada fotograma: hace los fundidos. */
  paso(dt: number) {
    if (this.el && this.fundido < 1) { this.fundido = Math.min(1, this.fundido + dt / 2); this.aplicarVolumen(); }
    if (this.saliendo) {
      const v = this.saliendo.volume - dt * 0.5;
      if (v <= 0) { this.saliendo.pause(); this.saliendo = null; } else this.saliendo.volume = v;
    }
  }
})();

export const musicaBatalla = (si: boolean) => musica.cambiarModo(si ? 'batalla' : 'calma');
export const pasoAudio = (dt: number) => musica.paso(dt);
export const audioActivo = () => !!ac;
/** v0.28: dónde está el Rey (cambia la música de calma). */
export function contextoMusica(c: Contexto) { musica.contexto(c); }
