// Mundo compartido EN TIEMPO REAL, de navegador a navegador (WebRTC con PeerJS).
// - Hay una sola sala para todo el mundo y como mucho 4 reyes a la vez.
// - Anfitrión = el primero que llega. Si se va, lo releva el que tenga MEJOR CONEXIÓN (v0.40: menor ping
//   medido con el anfitrión; a igualdad, el más veterano); los demás se reconectan a él. No hace falta servidor propio: el servidor público
//   de PeerJS solo presenta a los navegadores; los datos van directos entre ellos.
// - Cada uno simula su propia partida; por la red viajan el Rey (posición, montura), la ciudad y los mensajes.
import Peer, { type DataConnection } from 'peerjs';
import type { CiudadPublica } from '../juego/vecinos';
import { nombreOfensivo } from './moderacion';

/** Lo que llega de otro jugador: nombres de rey y de ciudad limpios (filtro anti nombres obscenos). */
export function limpiarJugador<J extends { id: string; nombre: string; ciudad: CiudadPublica | null }>(j: J): J {
  const num = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return 1000 + (Math.abs(h) % 99000); };
  const nombre = nombreOfensivo(j.nombre) ? `Rey ${num(j.id)}` : j.nombre.slice(0, 24);
  const ciudad = j.ciudad && nombreOfensivo(j.ciudad.nombre) ? { ...j.ciudad, nombre: `Ciudad ${num(j.id)}`, jugador: nombre } : j.ciudad ? { ...j.ciudad, jugador: nombre } : null;
  return { ...j, nombre, ciudad };
}

export const SALA = 'eradelasguerras-mundo-v1';
export const ID_ANFITRION = SALA + '-anfitrion';
export const MAX_JUGADORES = 4;
const RITMO_MS = 200;
/** v0.84 INTERÉS POR ZONA: a cada rey el anfitrión le manda al momento (cada RITMO_MS) los reyes que tiene cerca;
 *  los lejanos solo cada CADA_LEJOS envíos (2 s), con la lista de quién sigue conectado para no borrarlos. */
export const RADIO_INTERES = 250, CADA_LEJOS = 10;
/** v0.84 ESCALADO: si una sala está llena (MAX_JUGADORES), se prueba la siguiente (hasta MAX_SALAS). */
export const MAX_SALAS = 8;
export const idSala = (base: string, n: number) => (n === 0 ? base : `${base}-${n + 1}`) + '-anfitrion';
/** Lo que el anfitrión manda a un rey en este envío: los cercanos siempre; los lejanos, de vez en cuando. Pura, con tests. */
export function interes<J extends Pick<Jugador, 'id' | 'x' | 'y'>>(lista: readonly J[], para: Pick<Jugador, 'x' | 'y'>, tick: number): { lista: J[]; ids: string[] } {
  const todo = tick % CADA_LEJOS === 0;
  return { lista: lista.filter((j) => todo || Math.hypot(j.x - para.x, j.y - para.y) <= RADIO_INTERES), ids: lista.map((j) => j.id) };
}

export interface Jugador {
  id: string; // id de PeerJS de esta sesión
  uid: string; // id estable del jugador (cuenta o invitado)
  nombre: string;
  x: number; y: number; dir: number; mov: boolean;
  montura: string | null;
  ciudad: CiudadPublica | null;
  desde: number; // cuándo entró en la sala (ms del reloj del anfitrión)
  fuerza?: number; defensa?: number; fundada?: number;
  /** v0.40: ida y vuelta de un mensaje con el anfitrión, en ms (lo mide cada cliente). */
  ping?: number;
}
export interface Mensaje { de: string; nombre: string; texto: string; para?: string; tipo?: string; datos?: unknown }

type Msg =
  | { t: 'hola'; yo: Jugador }
  | { t: 'yo'; yo: Jugador }
  | { t: 'todos'; lista: Jugador[]; ahora: number; ids?: string[] }
  | { t: 'lleno' }
  | { t: 'msg'; m: Mensaje }
  | { t: 'ping'; ts: number }
  | { t: 'pong'; ts: number };

export type EstadoRed = 'apagada' | 'conectando' | 'anfitrion' | 'cliente' | 'lleno' | 'sin-red';

/** Pings parecidos (a menos de esto) cuentan como iguales: así un vaivén de pocos ms no cambia el orden. */
export const MARGEN_PING = 15;
/** Orden de relevo: quién intenta ser anfitrión primero cuando se va el actual. Va primero el de MEJOR CONEXIÓN
 *  (menor ping, en tramos de MARGEN_PING; sin medir = al final); a igualdad, el más veterano y luego el id.
 *  Todos calculan lo mismo con la última lista del anfitrión. Pura, con tests. */
export function rangoRelevo(lista: readonly Pick<Jugador, 'id' | 'desde' | 'ping'>[], anfitrionCaido: string, yo: string) {
  const tramo = (j: Pick<Jugador, 'ping'>) => (j.ping === undefined || !Number.isFinite(j.ping) ? Infinity : Math.floor(j.ping / MARGEN_PING));
  const quedan = lista.filter((j) => j.id !== anfitrionCaido).sort((a, b) => (tramo(a) - tramo(b) || a.desde - b.desde || (a.id < b.id ? -1 : 1)));
  const i = quedan.findIndex((j) => j.id === yo);
  return i < 0 ? quedan.length : i;
}

export class Red {
  estado: EstadoRed = 'apagada';
  otros = new Map<string, Jugador & { vx: number; vy: number }>();
  private peer: Peer | null = null;
  private anfitrion: DataConnection | null = null; // si soy cliente
  private clientes = new Map<string, DataConnection>(); // si soy anfitrión
  private jugadores = new Map<string, Jugador>(); // si soy anfitrión: todos menos yo
  private reloj = 0;
  private desde = 0;
  private ultimaLista: Jugador[] = [];
  private t = 0;
  private parado = false;
  /** Última vez que supe del anfitrión (si soy cliente) o de cada cliente (si soy anfitrión): para notar caídas bruscas. */
  private oido = 0;
  /** Mi ping con el anfitrión (media suavizada) y contador para medirlo cada ~2 s. */
  private ping: number | undefined;
  private tictac = 0;
  private oidoCliente = new Map<string, number>();
  private idAnfitrion = ID_ANFITRION;
  private base = SALA;
  /** v0.84: número de sala (0 = la principal; si está llena se pasa a la siguiente) */
  salaN = 0;
  private envios = 0;
  constructor(private yo: () => Omit<Jugador, 'id' | 'desde'>, private alMensaje: (m: Mensaje) => void, private alCambio: (e: EstadoRed, texto?: string) => void) {}
  /** Otra sala (para pruebas): así no se mezclan con los jugadores de verdad. */
  usarSala(sala: string) { this.base = sala; this.salaN = 0; this.idAnfitrion = idSala(sala, 0); }

  get miId() { return this.peer?.id ?? ''; }
  get enLinea() { return this.estado === 'anfitrion' || this.estado === 'cliente'; }
  /** Todos los reyes conectados menos yo. */
  lista(): (Jugador & { vx: number; vy: number })[] { return [...this.otros.values()]; }

  conectar() {
    this.parado = false;
    this.cambiar('conectando');
    this.intentarAnfitrion();
  }
  parar() {
    this.parado = true;
    this.peer?.destroy();
    this.peer = null;
    this.otros.clear();
    this.cambiar('apagada');
  }

  /** Mensaje a todos (o a uno con `para`). */
  enviar(m: Omit<Mensaje, 'de' | 'nombre'>) {
    const msg: Msg = { t: 'msg', m: { ...m, de: this.miId, nombre: this.yo().nombre } };
    if (this.estado === 'anfitrion') this.repartir(msg, this.miId);
    else this.anfitrion?.send(msg);
  }

  /** Cada fotograma: interpola a los demás y manda mi estado al ritmo de la red. */
  paso(dt: number) {
    const k = Math.min(1, dt * 10);
    for (const o of this.otros.values()) { o.vx += (o.x - o.vx) * k; o.vy += (o.y - o.vy) * k; if (Math.hypot(o.x - o.vx, o.y - o.vy) > 30) { o.vx = o.x; o.vy = o.y; } }
    this.t += dt * 1000;
    if (this.t < RITMO_MS) return;
    this.t = 0;
    const ahora = performance.now();
    if (this.estado === 'anfitrion') {
      // clientes que llevan 6 s callados: se han ido aunque la conexión no lo haya dicho
      for (const [id, t] of this.oidoCliente) if (ahora - t > 6000) this.quitarCliente(id);
      this.difundir();
    } else if (this.estado === 'cliente') {
      if (ahora - this.oido > 4000) { this.anfitrionCaido(); return; }
      if (this.anfitrion?.open) {
        this.anfitrion.send({ t: 'yo', yo: this.miJugador() } satisfies Msg);
        if (++this.tictac % 10 === 0) this.anfitrion.send({ t: 'ping', ts: ahora } satisfies Msg);
      }
    }
  }

  // ---------------- interno ----------------
  private cambiar(e: EstadoRed, texto?: string) { this.estado = e; this.alCambio(e, texto); }
  private miJugador(): Jugador { return { ...this.yo(), id: this.miId, desde: this.desde, ping: this.ping }; }

  private intentarAnfitrion() {
    if (this.parado) return;
    this.peer?.destroy();
    const p = new Peer(this.idAnfitrion, { debug: 0 });
    this.peer = p;
    p.on('open', () => {
      this.reloj = Date.now();
      this.desde = this.desde || Date.now();
      this.clientes.clear();
      this.jugadores.clear();
      // los que ya estaban (si heredo la sala) se reconectarán solos
      this.cambiar('anfitrion');
    });
    p.on('connection', (c) => this.nuevoCliente(c));
    p.on('error', (err: { type?: string }) => {
      if (this.peer !== p) return;
      if (err.type === 'unavailable-id') { p.destroy(); this.hacerCliente(); }
      else if (err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error' || err.type === 'browser-incompatible') this.sinRed();
    });
    p.on('disconnected', () => { if (this.peer === p && !this.parado) p.reconnect(); });
  }

  private hacerCliente(reintentos = 0) {
    if (this.parado) return;
    const p = new Peer({ debug: 0 });
    this.peer = p;
    p.on('open', () => {
      const c = p.connect(this.idAnfitrion, { reliable: true });
      this.anfitrion = c;
      // si en 7 s no hay respuesta, el anfitrión registrado está muerto: volver a intentar coger la sala
      const espera = setTimeout(() => { if (this.peer === p && this.estado !== 'cliente') { p.destroy(); this.intentarAnfitrion(); } }, 7000);
      c.on('open', () => { clearTimeout(espera); this.oido = performance.now(); c.send({ t: 'hola', yo: this.miJugador() } satisfies Msg); });
      c.on('data', (d) => this.deAnfitrion(d as Msg));
      c.on('close', () => { if (this.peer === p && this.estado === 'cliente') this.anfitrionCaido(); });
    });
    p.on('error', (err: { type?: string }) => {
      if (this.peer !== p) return;
      // el anfitrión acaba de irse y nadie ha cogido aún la sala: intentar cogerla yo
      if (err.type === 'peer-unavailable') { p.destroy(); setTimeout(() => this.intentarAnfitrion(), 300 + Math.random() * 700); }
      else if (reintentos < 3 && (err.type === 'network' || err.type === 'server-error')) { p.destroy(); setTimeout(() => this.hacerCliente(reintentos + 1), 2000); }
      else this.sinRed();
    });
  }

  private sinRed() {
    this.peer?.destroy();
    this.peer = null;
    this.otros.clear();
    this.cambiar('sin-red', 'No se pudo conectar con el mundo compartido: sigues jugando sin conexión.');
    if (!this.parado) setTimeout(() => { if (this.estado === 'sin-red' && !this.parado) this.conectar(); }, 30000);
  }

  private anfitrionCaido() {
    if (this.parado || this.estado === 'lleno' || this.estado === 'conectando') return;
    const viejo = this.ultimaLista[0]?.id ?? '';
    const rango = rangoRelevo(this.ultimaLista, viejo, this.miId);
    this.otros.clear();
    this.ping = undefined;
    this.cambiar('conectando', 'El anfitrión se ha ido: buscando al de mejor conexión…');
    this.peer?.destroy();
    this.peer = null;
    setTimeout(() => this.intentarAnfitrion(), 400 + rango * 1500);
  }

  private deAnfitrion(m: Msg) {
    this.oido = performance.now();
    if (m.t === 'lleno') {
      if (this.salaN < MAX_SALAS - 1) { // v0.84: escalado: probar la sala siguiente
        this.salaN++; this.idAnfitrion = idSala(this.base, this.salaN);
        this.peer?.destroy(); this.peer = null; this.otros.clear();
        this.cambiar('conectando', `Sala llena: entrando en la sala ${this.salaN + 1} del mundo…`);
        setTimeout(() => this.intentarAnfitrion(), 300);
        return;
      }
      this.parado = true;
      this.peer?.destroy();
      this.otros.clear();
      this.cambiar('lleno', `El mundo ya tiene ${MAX_JUGADORES} reyes conectados: juegas sin conexión. Prueba más tarde.`);
      return;
    }
    if (m.t === 'todos') {
      if (this.estado !== 'cliente') { this.cambiar('cliente'); }
      // v0.84: con interés por zona la lista puede venir incompleta: se completa con lo último que se supo de los demás (en el orden del anfitrión)
      if (m.ids) { const ant = new Map(this.ultimaLista.map((j) => [j.id, j])), nue = new Map(m.lista.map((j) => [j.id, j])); this.ultimaLista = m.ids.map((id) => nue.get(id) ?? ant.get(id)).filter((j): j is Jugador => !!j); }
      else this.ultimaLista = m.lista;
      const me = m.lista.find((j) => j.id === this.miId);
      if (me) this.desde = me.desde;
      this.actualizarOtros(m.lista.filter((j) => j.id !== this.miId), m.ids);
      return;
    }
    if (m.t === 'pong') {
      const rtt = Math.max(0, performance.now() - m.ts);
      this.ping = this.ping === undefined ? rtt : this.ping * 0.7 + rtt * 0.3;
      return;
    }
    if (m.t === 'msg') this.recibir(m.m);
  }

  private nuevoCliente(c: DataConnection) {
    c.on('data', (d) => {
      const m = d as Msg;
      this.oidoCliente.set(c.peer, performance.now());
      if (m.t === 'ping') { if (c.open) c.send({ t: 'pong', ts: m.ts } satisfies Msg); return; }
      if (m.t === 'hola') {
        if (this.clientes.size >= MAX_JUGADORES - 1 && !this.clientes.has(c.peer)) { c.send({ t: 'lleno' } satisfies Msg); setTimeout(() => c.close(), 500); return; }
        this.clientes.set(c.peer, c);
        this.jugadores.set(c.peer, { ...m.yo, id: c.peer, desde: m.yo.desde || Date.now() });
        this.difundir();
      } else if (m.t === 'yo' && this.jugadores.has(c.peer)) {
        const j = this.jugadores.get(c.peer)!;
        this.jugadores.set(c.peer, { ...m.yo, id: c.peer, desde: j.desde });
      } else if (m.t === 'msg' && this.jugadores.has(c.peer)) {
        const msg = { ...m.m, de: c.peer, nombre: this.jugadores.get(c.peer)!.nombre };
        this.repartir({ t: 'msg', m: msg }, c.peer);
      }
    });
    c.on('close', () => this.quitarCliente(c.peer));
  }
  private quitarCliente(id: string) {
    this.clientes.get(id)?.close();
    this.clientes.delete(id); this.jugadores.delete(id); this.otros.delete(id); this.oidoCliente.delete(id);
    this.difundir();
  }

  /** Anfitrión: reenvía un mensaje (a todos menos al que lo manda, o solo a su destinatario) y lo recibe él mismo si le toca. */
  private repartir(msg: Extract<Msg, { t: 'msg' }>, origen: string) {
    const para = msg.m.para;
    for (const [id, c] of this.clientes) if (id !== origen && (!para || para === id) && c.open) c.send(msg);
    if (origen !== this.miId && (!para || para === this.miId)) this.recibir(msg.m);
  }

  private difundir() {
    const lista = [this.miJugador(), ...this.jugadores.values()];
    this.ultimaLista = lista;
    const ahora = Date.now() - this.reloj, tick = this.envios++;
    for (const [id, c] of this.clientes) {
      if (!c.open) continue;
      const para = this.jugadores.get(id), f = para ? interes(lista, para, tick) : { lista, ids: undefined };
      c.send({ t: 'todos', lista: f.lista, ahora, ids: f.ids } satisfies Msg); // v0.84: interés por zona
    }
    this.actualizarOtros([...this.jugadores.values()]);
  }

  private actualizarOtros(lista: Jugador[], ids?: string[]) {
    const vistos = new Set<string>(ids ?? []);
    for (const j0 of lista) {
      const j = limpiarJugador(j0);
      vistos.add(j.id);
      const o = this.otros.get(j.id);
      if (o) Object.assign(o, j);
      else this.otros.set(j.id, { ...j, vx: j.x, vy: j.y });
    }
    for (const id of [...this.otros.keys()]) if (!vistos.has(id)) this.otros.delete(id);
  }

  private recibir(m: Mensaje) { this.alMensaje(m); }
}
