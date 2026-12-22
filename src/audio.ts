import type { Voz } from './juego/fauna';
import type { Superficie, Fondo } from './juego/sonidoRey';
// Sonido: efectos con Web Audio (Kenney, CC0) y música en streaming (RandomMind, CC0). Créditos en public/CREDITOS.txt.
// Los navegadores no dejan sonar nada hasta el primer clic: desbloquear() se llama al pulsar «Jugar».
const BASE = './'; // vite base './': rutas relativas a la página

export type Efecto =
  | 'clic' | 'interruptor' | 'menu-abrir' | 'menu-cerrar' | 'construir' | 'obra' | 'terminado'
  | 'golpe' | 'entrenar' | 'botin' | 'monedas' | 'horda' | 'objetivo' | 'derrota' | 'victoria'
  /** v0.99.128: escenas de castillo y ciudades NPC */
  | 'puerta' | 'paso' | 'pagina' | 'campana' | 'fuego' | 'trueno' | 'gente' | 'gaviota' | 'aplauso' | 'maquina'
  /** v0.99.350: interfaz (Kenney «Interface Sounds» y «RPG Audio», CC0) */
  | 'ui-tick' | 'ui-pestana' | 'ui-error' | 'ui-confirmar' | 'ui-tela' | 'ui-cuero' | 'ui-cierre';

const ARCHIVOS: Record<Efecto, string[]> = {
  clic: ['clic.wav'], interruptor: ['interruptor.wav'], 'menu-abrir': ['menu-abrir.ogg'], 'menu-cerrar': ['menu-cerrar.ogg'],
  construir: ['construir.ogg'], obra: ['obra.ogg'], terminado: ['terminado.ogg'], golpe: ['golpe1.ogg', 'golpe2.ogg', 'golpe3.ogg'],
  entrenar: ['entrenar.ogg'], botin: ['botin.ogg'], monedas: ['monedas.ogg'], horda: ['horda.ogg'], objetivo: ['objetivo.ogg'],
  derrota: ['derrota.ogg'], victoria: ['victoria.ogg'],
  puerta: ['puerta.ogg'], paso: ['paso.ogg'], pagina: ['pagina.ogg'], campana: ['campana.ogg'], fuego: ['fuego.ogg'], trueno: ['trueno.ogg'],
  gente: ['gente.ogg'], gaviota: ['gaviota.ogg'], aplauso: ['aplauso.ogg'], maquina: ['maquina.ogg'],
  'ui-tick': ['ui-tick.ogg'], 'ui-pestana': ['ui-pestana.ogg'], 'ui-error': ['ui-error.ogg'], 'ui-confirmar': ['ui-confirmar.ogg'],
  'ui-tela': ['ui-tela.ogg'], 'ui-cuero': ['ui-cuero.ogg'], 'ui-cierre': ['ui-cierre.ogg'],
};
/** Volumen propio de cada efecto (algunos vienen muy fuertes). */
const GANANCIA: Partial<Record<Efecto, number>> = { 'ui-tick': 0.18, 'ui-pestana': 0.35, 'ui-error': 0.4, 'ui-confirmar': 0.45, 'ui-tela': 0.5, 'ui-cuero': 0.45, 'ui-cierre': 0.35, clic: 0.5, interruptor: 0.5, golpe: 0.45, horda: 0.8, 'menu-abrir': 0.7, 'menu-cerrar': 0.7, paso: 0.35, gente: 0.5, gaviota: 0.5, fuego: 0.6, maquina: 0.5 };
/** v0.99.407: en la ciudad, música CALMADA (arpa, guitarra, flautas, piano), con un rato de silencio entre pieza y pieza; por era (1-5) */
export const CIUDAD_ERA: string[][] = [
  ['calma-arpa.mp3', 'calma-llanura.mp3', 'calma-pueblo.mp3'],
  ['calma-pueblo.mp3', 'calma-arpa.mp3', 'calma-aldea.mp3', 'calma-llanura.mp3'],
  ['calma-piano.mp3', 'calma-aldea.mp3', 'calma-llanura.mp3', 'calma-nomeolvides.mp3'],
  ['calma-nomeolvides.mp3', 'calma-piano.mp3', 'calma-nieve.mp3', 'calma-aldea.mp3'],
  ['calma-nieve.mp3', 'calma-nomeolvides.mp3', 'calma-llanura.mp3', 'calma-piano.mp3'],
];
/** la que antes sonaba en la ciudad: ahora es la de VIAJE, también según la era */
export const VIAJE_ERA: string[][] = [
  ['exploracion.mp3', 'mercado.mp3', 'bards-tale.mp3', 'cosecha.mp3', 'old-tower-inn.mp3', 'minstrel-dance.mp3'],
  ['festin.mp3', 'exploracion.mp3', 'mercado.mp3', 'bards-tale.mp3', 'old-tower-inn.mp3'],
  ['vapor.mp3', 'exploracion.mp3', 'festin.mp3', 'bards-tale.mp3', 'mercado.mp3'],
  ['vapor.mp3', 'festin.mp3', 'exploracion.mp3', 'minstrel-dance.mp3', 'bards-tale.mp3'],
  ['eter.mp3', 'vapor.mp3', 'exploracion.mp3', 'festin.mp3', 'bards-tale.mp3'],
];
/** cuánto suena cada archivo de fuerte (LUFS): se igualan todos para que ninguno pegue un grito */
const FUERTE: Record<string, number> = { 'mercado.mp3': -8.6, 'cosecha.mp3': -11.6, 'old-tower-inn.mp3': -13.4, 'mar.mp3': -13.7, 'batalla.mp3': -13.9, 'eter.mp3': -14.1, 'vapor.mp3': -14.2, 'festin.mp3': -14.5, 'noche.mp3': -15.1, 'fiesta.mp3': -15.1, 'minstrel-dance.mp3': -16.7, 'lamento.mp3': -17, 'bards-tale.mp3': -17.2 };
const gananciaPista = (n: string) => 10 ** ((-17 - Math.max(-17, FUERTE[n] ?? -20)) / 20);
const SILENCIO_CIUDAD = 9; // segundos entre pieza y pieza en la ciudad
const MUSICA = { batalla: ['batalla.mp3'] };
/** v0.28: música según dónde está el Rey (todas CC0 de RandomMind). */
export type Contexto = 'ciudad' | 'campo' | 'mar';
const LISTAS: Record<Exclude<Contexto, 'ciudad' | 'campo'>, string[]> = {
  mar: ['mar.mp3', 'exploracion.mp3'],
};

export const opciones = { musica: 0.5, efectos: 0.8, interfaz: 0.8 }; // v0.99.350: volumen propio de los sonidos de menús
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
  g.gain.value = vol * (GANANCIA[e] ?? 1) * (UI_EFECTOS.has(e) ? opciones.interfaz : 1);
  src.connect(g).connect(salida);
  src.start();
}
/** v0.99.350: efectos que cuentan como sonidos de la interfaz (los regula su propio deslizador). */
const UI_EFECTOS = new Set<Efecto>(['clic', 'interruptor', 'menu-abrir', 'menu-cerrar', 'ui-tick', 'ui-pestana', 'ui-error', 'ui-confirmar', 'ui-tela', 'ui-cuero', 'ui-cierre']);
export function volumenInterfaz(v: number) { opciones.interfaz = Math.max(0, Math.min(1, v)); guardarOpciones(); }


// ---------------- v1.1: voces de criaturas (sintetizadas con Web Audio: sin archivos, sin licencias) ----------------
interface DefVoz {
  tipo?: OscillatorType; f0: number; f1?: number; f2?: number; dur: number;
  vib?: [number, number]; // [Hz, profundidad en Hz]
  trem?: [number, number]; // [Hz, profundidad 0-1]
  ruido?: number; // 0 = solo tono, 1 = solo ruido
  filtro?: [BiquadFilterType, number, number?];
  pulsos?: number; sep?: number; ataque?: number; vol?: number;
}
const VOCES: Record<Voz, DefVoz> = {
  rugido: { tipo: 'sawtooth', f0: 110, f1: 45, dur: 0.95, vib: [9, 6], ruido: 0.35, filtro: ['lowpass', 700], ataque: 0.05, vol: 0.9 },
  chillido: { tipo: 'sawtooth', f0: 1800, f1: 900, dur: 0.35, vib: [30, 60], ruido: 0.1, filtro: ['bandpass', 1800, 2], vol: 0.5 },
  siseo: { f0: 100, dur: 0.7, ruido: 1, filtro: ['highpass', 3500], ataque: 0.12, vol: 0.45 },
  mugido: { tipo: 'sawtooth', f0: 140, f1: 105, dur: 1, vib: [5, 4], filtro: ['lowpass', 520], ataque: 0.1, vol: 0.8 },
  balido: { tipo: 'sawtooth', f0: 380, f1: 320, dur: 0.6, trem: [28, 0.5], filtro: ['bandpass', 900, 1.5], vol: 0.6 },
  cloqueo: { tipo: 'square', f0: 520, f1: 700, dur: 0.07, pulsos: 3, sep: 0.11, filtro: ['bandpass', 900, 1.5], vol: 0.35 },
  cacareo: { tipo: 'sawtooth', f0: 600, f1: 1200, dur: 0.5, vib: [20, 80], filtro: ['bandpass', 1400, 1.2], vol: 0.5 },
  cuac: { tipo: 'square', f0: 380, f1: 300, dur: 0.12, pulsos: 2, sep: 0.15, ruido: 0.2, filtro: ['bandpass', 800, 1.5], vol: 0.45 },
  oink: { tipo: 'square', f0: 220, f1: 140, dur: 0.25, pulsos: 2, sep: 0.2, ruido: 0.25, filtro: ['lowpass', 900], vol: 0.55 },
  relincho: { tipo: 'sawtooth', f0: 450, f1: 420, f2: 950, dur: 0.9, vib: [12, 25], filtro: ['bandpass', 1100, 1.2], vol: 0.55 },
  aullido: { tipo: 'sine', f0: 330, f1: 380, f2: 620, dur: 1.4, vib: [6, 10], ataque: 0.2, vol: 0.55 },
  gruñido: { tipo: 'sawtooth', f0: 75, f1: 55, dur: 0.6, ruido: 0.4, trem: [22, 0.4], filtro: ['lowpass', 500], vol: 0.8 },
  trino: { tipo: 'sine', f0: 2400, f1: 3400, dur: 0.07, pulsos: 4, sep: 0.09, vol: 0.3 },
  graznido: { tipo: 'square', f0: 330, f1: 250, dur: 0.14, pulsos: 2, sep: 0.18, ruido: 0.3, filtro: ['bandpass', 700, 1.2], vol: 0.45 },
  bramido: { tipo: 'sawtooth', f0: 260, f1: 170, dur: 1, vib: [4, 6], ruido: 0.25, filtro: ['lowpass', 900], ataque: 0.08, vol: 0.7 },
  croar: { tipo: 'square', f0: 140, f1: 110, dur: 0.08, pulsos: 3, sep: 0.1, filtro: ['lowpass', 600], vol: 0.4 },
  chapoteo: { f0: 100, dur: 0.35, ruido: 1, filtro: ['bandpass', 1200, 1], vol: 0.5 },
  llama: { tipo: 'sawtooth', f0: 60, f1: 45, dur: 0.9, ruido: 0.85, filtro: ['lowpass', 500], ataque: 0.1, vol: 0.9 },
  cristal: { tipo: 'sine', f0: 2093, f1: 3136, dur: 0.5, pulsos: 2, sep: 0.14, vol: 0.3 },
  trueno: { tipo: 'sawtooth', f0: 45, f1: 30, dur: 1.2, ruido: 0.8, filtro: ['lowpass', 250], ataque: 0.04, vol: 1 },
  zumbido: { tipo: 'sawtooth', f0: 220, f1: 240, dur: 0.5, trem: [40, 0.8], filtro: ['bandpass', 800, 1], vol: 0.2 },
  canto: { tipo: 'sine', f0: 700, f1: 1500, dur: 0.9, vib: [8, 40], ataque: 0.05, vol: 0.45 },
  ladrido: { tipo: 'sawtooth', f0: 300, f1: 180, dur: 0.1, pulsos: 2, sep: 0.16, ruido: 0.2, filtro: ['bandpass', 800, 1.2], vol: 0.6 },
  maullido: { tipo: 'sine', f0: 500, f1: 600, f2: 900, dur: 0.6, vib: [7, 15], filtro: ['bandpass', 1200, 1], vol: 0.45 },
  ulular: { tipo: 'sine', f0: 400, f1: 330, dur: 0.3, pulsos: 2, sep: 0.35, vol: 0.4 },
  chasquido: { f0: 100, dur: 0.08, pulsos: 2, sep: 0.08, ruido: 1, filtro: ['highpass', 3000], vol: 0.35 },
  // v0.99.328: el Imperio Topo: chasquido de mandíbulas de hormiga con chillido de topo, y tambores de guerra que retumban en la roca
  chirrido_topo: { tipo: 'square', f0: 1300, f1: 800, dur: 0.06, pulsos: 4, sep: 0.07, ruido: 0.35, filtro: ['bandpass', 1500, 2], vol: 0.35 },
  // v0.99.331: vehículos de mina de la Z5 (ataque y motor/pasos de cada uno)
  vagoneta_golpe: { tipo: 'square', f0: 190, f1: 110, dur: 0.13, pulsos: 2, sep: 0.09, ruido: 0.55, filtro: ['bandpass', 650, 1.4], vol: 0.6 },
  vagoneta_rieles: { f0: 100, dur: 0.045, pulsos: 4, sep: 0.13, ruido: 1, filtro: ['bandpass', 1900, 3], vol: 0.3 },
  taladro_broca: { tipo: 'sawtooth', f0: 230, f1: 270, dur: 0.8, trem: [46, 0.8], ruido: 0.45, filtro: ['lowpass', 1500], ataque: 0.04, vol: 0.6 },
  taladro_vapor: { f0: 100, dur: 0.55, ruido: 1, filtro: ['highpass', 2600], ataque: 0.12, vol: 0.25 },
  arana_dardo: { tipo: 'square', f0: 950, f1: 520, dur: 0.06, pulsos: 2, sep: 0.07, ruido: 0.2, filtro: ['bandpass', 1400, 2], vol: 0.4 },
  arana_patas: { tipo: 'square', f0: 1500, f1: 1150, dur: 0.03, pulsos: 6, sep: 0.06, filtro: ['highpass', 1000], vol: 0.18 },
  oruga_rayo: { tipo: 'sine', f0: 1600, f1: 3200, dur: 0.42, vib: [22, 90], ataque: 0.02, vol: 0.4 },
  oruga_zumbido: { tipo: 'sine', f0: 880, f1: 900, dur: 0.6, trem: [12, 0.6], ataque: 0.1, vol: 0.18 },
  coloso_martillo: { tipo: 'sawtooth', f0: 70, f1: 38, dur: 0.55, ruido: 0.6, filtro: ['lowpass', 420], ataque: 0.01, vol: 1 },
  coloso_pisada: { tipo: 'sine', f0: 58, f1: 34, dur: 0.32, pulsos: 2, sep: 0.5, ruido: 0.3, filtro: ['lowpass', 220], ataque: 0.01, vol: 0.8 },
  tambor_topo: { tipo: 'sine', f0: 95, f1: 50, dur: 0.32, pulsos: 3, sep: 0.42, ruido: 0.3, filtro: ['lowpass', 260], ataque: 0.01, vol: 0.95 },
};
let ruidoBuf: AudioBuffer | null = null;
const ultimaVoz = new Map<Voz, number>();
/** Voz de una criatura. `vol` baja con la distancia; `minMs` evita que la misma voz se amontone. */
export function voz(v: Voz, vol = 1, minMs = 500) {
  if (!ac || !salida || opciones.efectos <= 0 || vol <= 0.02) return;
  const ahora = performance.now();
  if (ahora - (ultimaVoz.get(v) ?? 0) < minMs) return;
  ultimaVoz.set(v, ahora);
  const d = VOCES[v];
  if (!ruidoBuf) { ruidoBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const dat = ruidoBuf.getChannelData(0); for (let i = 0; i < dat.length; i++) dat[i] = Math.random() * 2 - 1; }
  const afin = 0.94 + Math.random() * 0.12; // cada animal suena un poco distinto
  for (let k = 0; k < (d.pulsos ?? 1); k++) {
    const t0 = ac.currentTime + k * (d.sep ?? 0), dur = d.dur, ata = Math.min(d.ataque ?? 0.01, dur * 0.4);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * (d.vol ?? 0.5)), t0 + ata);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let ultimo: AudioNode = g;
    if (d.trem) { const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = d.trem[0]; lg.gain.value = d.trem[1] * 0.5; const base = ac.createGain(); base.gain.value = 1 - d.trem[1] * 0.5; lfo.connect(lg).connect(base.gain); g.connect(base); ultimo = base; lfo.start(t0); lfo.stop(t0 + dur + 0.05); }
    ultimo.connect(salida);
    let entrada: AudioNode = g;
    if (d.filtro) { const f = ac.createBiquadFilter(); f.type = d.filtro[0]; f.frequency.value = d.filtro[1]; f.Q.value = d.filtro[2] ?? 0.7; f.connect(g); entrada = f; }
    const tono = (d.ruido ?? 0) < 1, mezcla = d.ruido ?? 0;
    if (tono) {
      const o = ac.createOscillator(); o.type = d.tipo ?? 'sine';
      const f0 = d.f0 * afin, f1 = (d.f1 ?? d.f0) * afin;
      o.frequency.setValueAtTime(f0, t0);
      if (d.f2) { o.frequency.exponentialRampToValueAtTime(d.f2 * afin, t0 + dur * 0.5); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur); }
      else o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
      if (d.vib) { const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = d.vib[0]; lg.gain.value = d.vib[1]; lfo.connect(lg).connect(o.frequency); lfo.start(t0); lfo.stop(t0 + dur + 0.05); }
      const og = ac.createGain(); og.gain.value = 1 - mezcla * 0.6; o.connect(og).connect(entrada);
      o.start(t0); o.stop(t0 + dur + 0.05);
    }
    if (mezcla > 0) {
      const n = ac.createBufferSource(); n.buffer = ruidoBuf; n.loop = true;
      const ng = ac.createGain(); ng.gain.value = mezcla; n.connect(ng).connect(entrada);
      n.start(t0); n.stop(t0 + dur + 0.05);
    }
  }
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
  era = 1;
  /** v0.99.94: música de momento (noche en la ciudad, ceremonia real) */
  momento: 'noche' | 'fiesta' | null = null;
  /** v0.99.128: música de escena (castillo, lamento): manda sobre todo lo demás mientras dure */
  escena: string | null = null;
  pista = 0; nombre = ''; silencio = 0;
  fundido = 1; // 0..1 del elemento actual
  saliendo: HTMLAudioElement | null = null;
  activa = false; cambioT = 0;

  arrancar() {
    if (this.activa) return;
    this.activa = true;
    this.tocar();
  }
  tocar() {
    if (!this.activa || opciones.musica <= 0) return;
    const lista = this.escena ? [this.escena] : this.modo === 'batalla' ? MUSICA.batalla : this.momento && this.ctx === 'ciudad' ? [this.momento === 'fiesta' ? 'fiesta.mp3' : 'noche.mp3'] : this.ctx === 'ciudad' ? CIUDAD_ERA[this.era - 1] : this.ctx === 'campo' ? VIAJE_ERA[this.era - 1] : LISTAS[this.ctx];
    const nombre = lista[this.pista % lista.length]; this.silencio = 0; this.nombre = nombre;
    if (this.el) { this.saliendo?.pause(); this.saliendo = this.el; }
    const el = new Audio(`${BASE}musica/${nombre}`);
    el.preload = 'auto';
    el.loop = this.modo === 'batalla' || !!this.escena;
    el.volume = 0;
    el.addEventListener('ended', () => { if (el !== this.el) return; this.pista++; if (this.ctx === 'ciudad' && this.modo === 'calma' && !this.escena) this.silencio = SILENCIO_CIUDAD; else this.tocar(); });
    void el.play().catch(() => { /* bloqueado hasta un gesto */ });
    this.el = el;
    this.fundido = 0;
    if (this.escena) { this.fundido = 1; this.saliendo?.pause(); this.saliendo = null; this.aplicarVolumen(); } // en las escenas el bucle principal está parado: sin fundidos
  }
  ponerEscena(n: string | null) { if (n === this.escena) return; this.escena = n; if (this.activa) { this.pista = 0; this.tocar(); } }
  /** Cambia la lista de calma; si suena calma, pasa a la nueva con fundido (salvo que siga siendo parecida). */
  contexto(c: Contexto) {
    if (c === this.ctx) { this.cambioT = 0; return; }
    if (this.activa && c !== 'mar' && this.ctx !== 'mar') { const t = performance.now(); this.cambioT ||= t; if (t - this.cambioT < 5000) return; } // en el borde de la ciudad no va y viene
    this.cambioT = 0;
    const antes = this.ctx;
    this.ctx = c;
    if (this.modo === 'calma' && this.activa && (c === 'mar' || antes === 'mar' || c === 'ciudad' || antes === 'ciudad')) { this.pista = 0; this.tocar(); }
  }
  ponerMomento(m: 'noche' | 'fiesta' | null) {
    if (m === this.momento) return;
    this.momento = m;
    if (this.activa && this.modo === 'calma' && this.ctx === 'ciudad') { this.pista = 0; this.tocar(); }
  }
  ponerEra(e: number) {
    const n = Math.max(1, Math.min(5, Math.round(e)));
    if (n === this.era) return;
    this.era = n;
    if (this.activa && this.modo === 'calma' && this.ctx === 'ciudad') { this.pista = 0; this.tocar(); }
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
    if (this.el) this.el.volume = opciones.musica * this.fundido * (this.modo === 'batalla' ? 0.8 : 0.6) * gananciaPista(this.nombre) * 1.15;
  }
  /** Llamar en cada fotograma: hace los fundidos. */
  paso(dt: number) {
    if (this.silencio > 0 && (this.silencio -= dt) <= 0) this.tocar();
    if (this.el && this.fundido < 1) { this.fundido = Math.min(1, this.fundido + dt / 2); this.aplicarVolumen(); }
    if (this.saliendo) {
      const v = this.saliendo.volume - dt * 0.5;
      if (v <= 0) { this.saliendo.pause(); this.saliendo = null; } else this.saliendo.volume = v;
    }
  }
})();

export const musicaBatalla = (si: boolean) => musica.cambiarModo(si ? 'batalla' : 'calma');
/** v0.99.128: música propia de una escena (p. ej. «corte.mp3» dentro de un castillo); null para volver a la normal. */
export const musicaEscena = (n: string | null) => musica.ponerEscena(n);
export const pasoAudio = (dt: number) => musica.paso(dt);
export const audioActivo = () => !!ac;
/** v0.28: dónde está el Rey (cambia la música de calma). */
export function contextoMusica(c: Contexto) { musica.contexto(c); }
/** v0.99.43: la música de la ciudad cambia con la era. */
export function eraMusica(e: number) { musica.ponerEra(e); }
/** v0.99.94: música según el momento (noche, ceremonia). */
export function momentoMusica(m: 'noche' | 'fiesta' | null) { musica.ponerMomento(m); }

// ---------------- v0.94 «Jugo»: tintineos sintetizados (sin archivos) para recompensas ----------------
export type Tintineo = 'recoger' | 'moneda' | 'subir' | 'racha' | 'cofre' | 'mision' | 'critico';
const NOTAS: Record<Tintineo, { f: number[]; sep: number; dur: number; tipo: OscillatorType; vol: number }> = {
  recoger: { f: [880, 1320], sep: 0.05, dur: 0.09, tipo: 'square', vol: 0.12 },
  moneda: { f: [1568, 2093], sep: 0.06, dur: 0.12, tipo: 'square', vol: 0.1 },
  subir: { f: [523, 659, 784, 1047, 1319], sep: 0.08, dur: 0.22, tipo: 'triangle', vol: 0.28 },
  racha: { f: [660, 990], sep: 0.04, dur: 0.08, tipo: 'sawtooth', vol: 0.08 },
  cofre: { f: [392, 523, 659, 784, 1047, 1568], sep: 0.07, dur: 0.3, tipo: 'triangle', vol: 0.3 },
  mision: { f: [784, 988, 1175, 1568], sep: 0.09, dur: 0.25, tipo: 'square', vol: 0.12 },
  critico: { f: [220, 110], sep: 0.03, dur: 0.12, tipo: 'sawtooth', vol: 0.18 },
};
const ultimoTin = new Map<Tintineo, number>();
/** Arpegio corto. `tono` sube la afinación (rachas que suben de nota en nota). */
export function tintineo(t: Tintineo, tono = 1, minMs = 50) {
  if (!ac || !salida || opciones.efectos <= 0) return;
  const ahora = performance.now();
  if (ahora - (ultimoTin.get(t) ?? 0) < minMs) return;
  ultimoTin.set(t, ahora);
  const d = NOTAS[t];
  d.f.forEach((f, i) => {
    const t0 = ac!.currentTime + i * d.sep, o = ac!.createOscillator(), g = ac!.createGain();
    o.type = d.tipo; o.frequency.value = f * tono;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(d.vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d.dur);
    o.connect(g).connect(salida!); o.start(t0); o.stop(t0 + d.dur + 0.02);
  });
}

// ---------------- v0.99.65: sonido propio de cada arma del Rey (sintetizado, sin archivos) ----------------
export type SonidoArma = 'silbido' | 'tajo' | 'pesado' | 'disparo' | 'cuerda' | 'fuego' | 'rayo' | 'cadena' | 'chasquido' | 'perforar';
let bufArma: AudioBuffer | null = null;
function ruido(t0: number, dur: number, vol: number, filtro: BiquadFilterType, f0: number, f1: number) {
  if (!ac || !salida) return;
  if (!bufArma) { bufArma = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = bufArma.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = bufArma; f.type = filtro; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur); f.Q.value = 1.2;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f).connect(g).connect(salida); s.start(t0); s.stop(t0 + dur + 0.02);
}
function tono(t0: number, dur: number, vol: number, tipo: OscillatorType, f0: number, f1: number) {
  if (!ac || !salida) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(salida); o.start(t0); o.stop(t0 + dur + 0.02);
}
let ultimaArma = 0;
/** Golpe del arma: silbido fino (florete, guadaña), tajo, golpe pesado (mazas), disparo, cuerda (arcos), fuego, rayo… */
export function arma(s: SonidoArma, acierta: boolean, critico = false) {
  if (!ac || !salida || opciones.efectos <= 0) return;
  const ahora = performance.now();
  if (ahora - ultimaArma < 40) return;
  ultimaArma = ahora;
  const t = ac.currentTime, v = 0.5 * opciones.efectos;
  switch (s) {
    case 'silbido': ruido(t, 0.16, v * 0.5, 'bandpass', 5200, 1800); break;
    case 'tajo': ruido(t, 0.12, v * 0.6, 'bandpass', 2600, 900); break;
    case 'pesado': ruido(t, 0.22, v * 0.7, 'lowpass', 900, 120); if (acierta) tono(t + 0.02, 0.2, v * 0.6, 'sine', 120, 45); break;
    case 'disparo': ruido(t, 0.35, v * 0.9, 'lowpass', 3000, 200); tono(t, 0.12, v * 0.5, 'square', 180, 60); break;
    case 'cuerda': tono(t, 0.18, v * 0.4, 'triangle', 220, 140); ruido(t + 0.02, 0.1, v * 0.25, 'highpass', 3000, 6000); break;
    case 'fuego': ruido(t, 0.4, v * 0.6, 'bandpass', 700, 1600); break;
    case 'rayo': tono(t, 0.16, v * 0.35, 'sawtooth', 1800, 300); ruido(t, 0.14, v * 0.4, 'highpass', 4000, 8000); break;
    case 'cadena': for (let i = 0; i < 4; i++) tono(t + i * 0.035, 0.05, v * 0.25, 'square', 2400 + i * 300, 1800); ruido(t + 0.1, 0.18, v * 0.5, 'lowpass', 1200, 150); break;
    case 'chasquido': ruido(t + 0.08, 0.05, v * 0.9, 'highpass', 2500, 7000); ruido(t, 0.1, v * 0.2, 'bandpass', 900, 2500); break;
    case 'perforar': ruido(t, 0.1, v * 0.5, 'bandpass', 1800, 3600); break;
  }
  if (acierta && s !== 'pesado' && s !== 'disparo') tono(t + 0.03, 0.08, v * 0.3, 'square', 260, 120); // el impacto
  if (critico) tono(t + 0.05, 0.18, v * 0.4, 'sawtooth', 880, 1760);
}

// ---------------- v0.99.77: sonido por FAMILIA de arma y TIMBRE de material (sonidosArmas.ts) ----------------
/** Resonancia metálica: dos parciales inarmónicos que se apagan (el «cantar» del acero). */
function campana(t0: number, f: number, dur: number, vol: number) {
  tono(t0, dur, vol, 'sine', f, f * 0.995);
  tono(t0, dur * 0.6, vol * 0.5, 'sine', f * 2.76, f * 2.74);
  tono(t0, dur * 0.35, vol * 0.25, 'sine', f * 5.4, f * 5.38);
}
/** v0.99.332: GLACIAR DE CRISTAL ROSA: el viento soplando entre cristales gigantes. Sintetizado aquí (sin archivos: es nuestro,
 *  gratis y se puede usar en un juego comercial). Una ráfaga de viento suave (ruido filtrado que sube y baja) y 2-5 cristales que
 *  cantan como copas de vidrio (notas de una escala pentatónica aguda con armónicos de vidrio y cola larga). `vol` 0-1. */
const PENTA = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
export function cristalesViento(vol = 1) {
  if (!ac || !salida || opciones.efectos <= 0 || vol <= 0.02) return;
  const t = ac.currentTime, v = 0.32 * opciones.efectos * vol;
  ruido(t, 2.6, v * 0.18, 'bandpass', 500 + Math.random() * 300, 1400 + Math.random() * 600); // la ráfaga
  const n = 2 + Math.floor(Math.random() * 4), base = 880 * (Math.random() < 0.5 ? 1 : 1.5);
  for (let i = 0; i < n; i++) {
    const t0 = t + 0.25 + i * (0.18 + Math.random() * 0.35), f = base * PENTA[Math.floor(Math.random() * PENTA.length)], d = 1.6 + Math.random() * 1.4, a = v * (0.25 + Math.random() * 0.2);
    tono(t0, d, a, 'sine', f, f * 0.998); tono(t0, d * 0.55, a * 0.35, 'sine', f * 2.32, f * 2.31); tono(t0, d * 0.3, a * 0.18, 'sine', f * 4.25, f * 4.24); // copa de vidrio
  }
}
const ultimaFam = new Map<string, number>();
/**
 * Golpe de un arma de la familia `fam` con el timbre de su material. `vol` 0-1 (los enemigos lejanos suenan menos).
 * Silbido del aire al blandirla + el sonido propio de la familia + el impacto (que resuena según el material) si acierta.
 */
export function armaFamilia(fam: import('./juego/sonidosArmas').FamiliaSonido, tim: import('./juego/sonidosArmas').Timbre, acierta: boolean, critico = false, vol = 1) {
  if (!ac || !salida || opciones.efectos <= 0 || vol <= 0.02) return;
  const ahora = performance.now();
  if (ahora - (ultimaFam.get(fam) ?? 0) < 45) return;
  ultimaFam.set(fam, ahora);
  const t = ac.currentTime, v = 0.5 * opciones.efectos * vol, a = tim.agudo, cu = tim.cuerpo;
  const zas = (dur: number, f0: number, f1: number, k = 0.5) => ruido(t, dur, v * k, 'bandpass', f0 * a, f1 * a);
  let impacto = 0.03; // cuándo llega el golpe
  switch (fam) {
    case 'espada': zas(0.14, 2400, 800); break;
    case 'mandoble': zas(0.26, 1500, 380, 0.65); impacto = 0.09; break;
    case 'fina': zas(0.1, 6200, 2600, 0.45); break;
    case 'curva': zas(0.18, 3600, 1200, 0.55); ruido(t + 0.06, 0.06, v * 0.25, 'highpass', 5000 * a, 9000); break;
    case 'daga': zas(0.07, 4200, 2400, 0.4); impacto = 0.02; break;
    case 'hacha': zas(0.2, 1200, 300, 0.6); impacto = 0.07; break;
    case 'maza': zas(0.22, 800, 160, 0.6); impacto = 0.08; break;
    case 'martillo': zas(0.3, 600, 100, 0.7); impacto = 0.12; break;
    case 'vapor': ruido(t, 0.28, v * 0.5, 'highpass', 3000, 6000); tono(t, 0.12, v * 0.3, 'sawtooth', 90, 60); for (let i = 0; i < 3; i++) tono(t + i * 0.04, 0.04, v * 0.2, 'square', 1400 + i * 200, 900); impacto = 0.1; break;
    case 'asta': zas(0.12, 2000, 3600, 0.45); impacto = 0.05; break;
    case 'guadana': zas(0.32, 1800, 5200, 0.5); impacto = 0.12; break;
    case 'cadena': for (let i = 0; i < 5; i++) tono(t + i * 0.03, 0.045, v * 0.22, 'square', (2200 + i * 260) * a, 1700 * a); impacto = 0.14; break;
    case 'baston': zas(0.16, 1100, 500, 0.45); impacto = 0.05; break;
    case 'arco': tono(t, 0.2, v * 0.45, 'triangle', 210 * a, 130 * a); ruido(t + 0.02, 0.14, v * 0.3, 'highpass', 3000, 7000); impacto = 0.16; break;
    case 'ballesta': ruido(t, 0.04, v * 0.8, 'highpass', 2500, 6000); tono(t, 0.1, v * 0.4, 'square', 160, 90); ruido(t + 0.03, 0.1, v * 0.3, 'highpass', 4000, 8000); impacto = 0.12; break;
    case 'polvora': ruido(t, 0.4, v * 0.95, 'lowpass', 3200, 180); tono(t, 0.14, v * 0.55, 'square', 170, 55); ruido(t + 0.12, 0.3, v * 0.2, 'lowpass', 900, 200); impacto = 0.18; break;
    case 'canon': ruido(t, 0.6, v * 1.1, 'lowpass', 1800, 60); tono(t, 0.35, v * 0.8, 'sine', 90, 30); ruido(t, 0.5, v * 0.35, 'highpass', 2500, 5000); impacto = 0.25; break;
    case 'arpon': ruido(t, 0.18, v * 0.5, 'highpass', 2500, 5500); for (let i = 0; i < 6; i++) tono(t + 0.05 + i * 0.025, 0.03, v * 0.15, 'square', 1800, 1400); impacto = 0.2; break;
    case 'fuego': ruido(t, 0.5, v * 0.65, 'bandpass', 600, 1800); ruido(t, 0.4, v * 0.25, 'highpass', 5000, 3000); impacto = 0.1; break;
    case 'tesla': tono(t, 0.18, v * 0.35, 'sawtooth', 2000 * a, 260); ruido(t, 0.16, v * 0.45, 'highpass', 4000, 9000); for (let i = 0; i < 3; i++) ruido(t + 0.03 + i * 0.04, 0.02, v * 0.5, 'highpass', 6000, 8000); break;
    case 'vara': tono(t, 0.3, v * 0.3, 'sine', 520 * a, 1040 * a); tono(t, 0.3, v * 0.18, 'triangle', 780 * a, 1560 * a); ruido(t, 0.2, v * 0.15, 'bandpass', 3000, 6000); impacto = 0.14; break;
    case 'arrojadiza': for (let i = 0; i < 3; i++) ruido(t + i * 0.06, 0.07, v * 0.3, 'bandpass', 1400 * a, 2400 * a); impacto = 0.2; break;
    case 'abanico': for (let i = 0; i < 4; i++) ruido(t + i * 0.025, 0.06, v * 0.25, 'bandpass', 2800 * a, 1600 * a); break;
  }
  if (acierta) {
    const ti = t + impacto, golpeGrave = 80 + (1 - cu) * 140;
    ruido(ti, 0.08 + cu * 0.1, v * (0.35 + cu * 0.4), 'lowpass', 1800 - cu * 900, 120); // el choque
    if (cu > 0.55 || fam === 'maza' || fam === 'martillo') tono(ti, 0.18, v * 0.5 * cu, 'sine', golpeGrave, 40);
    if (tim.metal > 0.15 && fam !== 'fuego' && fam !== 'polvora' && fam !== 'canon') campana(ti, 620 * a * (fam === 'fina' || fam === 'daga' ? 1.6 : fam === 'martillo' || fam === 'maza' ? 0.6 : 1), 0.15 + tim.metal * 0.45, v * 0.22 * tim.metal);
    if (tim.metal <= 0.15) ruido(ti, 0.06, v * 0.35, 'bandpass', 900 * a, 500 * a); // hueso, colmillo: seco
  }
  switch (tim.extra) {
    case 'cristal': for (let i = 0; i < 3; i++) tono(t + impacto + i * 0.05, 0.12, v * 0.12, 'sine', [2093, 2637, 3136][i] * (a / 1.4), [2093, 2637, 3136][i] * (a / 1.4)); break;
    case 'eter': tono(t, 0.35, v * 0.12, 'sine', 880, 1320); tono(t + 0.02, 0.35, v * 0.1, 'sine', 1110, 1660); break;
    case 'brasa': for (let i = 0; i < 4; i++) ruido(t + impacto + i * 0.04 + Math.random() * 0.02, 0.02, v * 0.3, 'highpass', 5000, 7000); break;
    case 'veneno': ruido(t + impacto, 0.2, v * 0.15, 'bandpass', 400, 900); break;
    case 'hielo': tono(t + impacto, 0.2, v * 0.12, 'triangle', 2400, 3200); break;
  }
  if (critico) { tono(t + impacto + 0.02, 0.2, v * 0.4, 'sawtooth', 880, 1760); campana(t + impacto + 0.02, 1320, 0.4, v * 0.18); }
}

// ---------------- v0.99.301: pisadas y fondo del modo Rey (sintetizados) ----------------
let ultPisada = 0;
function bufRuido(): AudioBuffer | null {
  if (!ac) return null;
  if (!ruidoBuf) { ruidoBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const dat = ruidoBuf.getChannelData(0); for (let i = 0; i < dat.length; i++) dat[i] = Math.random() * 2 - 1; }
  return ruidoBuf;
}
/** Un soplo de ruido filtrado: `dur` s, `ata` de subida, filtro (tipo, Hz, Q) y volumen. */
function soplo(tipo: BiquadFilterType, hz: number, q: number, dur: number, ata: number, vol: number, hz2?: number) {
  const b = bufRuido(); if (!ac || !salida || !b) return;
  const t0 = ac.currentTime, n = ac.createBufferSource(); n.buffer = b; n.loop = true;
  const f = ac.createBiquadFilter(); f.type = tipo; f.frequency.setValueAtTime(hz, t0); if (hz2) f.frequency.exponentialRampToValueAtTime(hz2, t0 + dur); f.Q.value = q;
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + ata); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  n.connect(f).connect(g).connect(salida); n.start(t0, Math.random()); n.stop(t0 + dur + 0.05);
}
const PISADA: Record<Superficie, [BiquadFilterType, number, number, number, number]> = {
  // filtro, Hz, Q, duración, volumen
  hierba: ['bandpass', 900, 0.8, 0.09, 0.16], tierra: ['lowpass', 500, 0.9, 0.08, 0.22], arena: ['highpass', 1800, 0.6, 0.14, 0.12],
  nieve: ['bandpass', 2600, 1.4, 0.13, 0.15], roca: ['bandpass', 1500, 2.2, 0.05, 0.2], agua: ['bandpass', 700, 1.2, 0.2, 0.2],
  madera: ['bandpass', 420, 3, 0.07, 0.26], ceniza: ['lowpass', 1100, 0.7, 0.11, 0.14], cristal: ['highpass', 3800, 3, 0.07, 0.12], barro: ['lowpass', 380, 1.5, 0.17, 0.22],
};
/** Una pisada del Rey sobre `s`. El volumen se afina un poco al azar para que no suene a máquina. */
export function pisada(s: Superficie, vol = 1) {
  if (!ac || !salida || opciones.efectos <= 0 || vol <= 0.02) return;
  const ahora = performance.now(); if (ahora - ultPisada < 120) return;
  ultPisada = ahora;
  const [t, hz, q, dur, v] = PISADA[s], k = 0.85 + Math.random() * 0.3;
  soplo(t, hz * k, q, dur, 0.012, v * vol * opciones.efectos);
}
/** Un sonido del fondo del bioma (los animales con sus voces, el viento y las olas con ruido). */
export function fondoAmbiente(f: Fondo, vol = 1) {
  if (!ac || !salida || opciones.efectos <= 0 || vol <= 0.02) return;
  switch (f) {
    case 'pajaros': voz('trino', 0.5 * vol, 700); break;
    case 'ranas': voz('croar', 0.5 * vol, 700); break;
    case 'cuervos': voz('graznido', 0.4 * vol, 1500); break;
    case 'cristal': voz('cristal', 0.3 * vol, 1500); break;
    case 'brasas': for (let i = 0; i < 3; i++) setTimeout(() => voz('chasquido', 0.5 * vol, 0), i * 140 + Math.random() * 90); break;
    case 'grillos': for (let i = 0; i < 4; i++) setTimeout(() => { soplo('bandpass', 4300 + Math.random() * 300, 8, 0.05, 0.005, 0.05 * vol); }, i * 70); break;
    case 'viento': soplo('bandpass', 380, 0.9, 3.2, 1.4, 0.13 * vol, 900); break;
    case 'olas': soplo('lowpass', 500, 0.7, 3.6, 1.6, 0.17 * vol, 1300); break;
    default: break;
  }
}
