// Conexión con Supabase (plan gratuito, proyecto propio EraDeLasGuerras: cuentas SOLO de este juego).
// Configuración en .env.local (no se sube): VITE_SUPABASE_URL y VITE_SUPABASE_KEY (clave pública por diseño;
// la protección son las políticas RLS de supabase/esquema.sql). Sin configuración, el juego va solo en local.
import { nombreOfensivo } from './moderacion';
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { deFila, nombreDeError, type CiudadPublica, type EdificioPublico } from '../juego/vecinos';
import type { Caravana, Tratado } from '../juego/comercio';
import type { Amistad } from '../juego/modos';

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_KEY as string | undefined;
/** `?sinred` en el ordenador de desarrollo: ni leer ni escribir en el servidor real, donde juega gente. En la web publicada
 *  no vale (allí la cuenta es obligatoria). */
export const pideSinRed = (host: string, busca: string) => ['localhost', '127.0.0.1'].includes(host) && new URLSearchParams(busca).has('sinred');
export const nubeConfigurada = !!(URL_ && KEY) && !(typeof location !== 'undefined' && pideSinRed(location.hostname, location.search));

let cliente: SupabaseClient | null = null;
let sesion: Session | null = null;
function db(): SupabaseClient {
  if (!nubeConfigurada) throw new Error('Supabase no está configurado');
  cliente ??= createClient(URL_!, KEY!, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'era.auth' } });
  return cliente;
}

export interface Cuenta { uid: string; email: string; nombre: string }
let cuenta: Cuenta | null = null;
/** v0.99.293: solo el modo Mundial usa el mundo compartido (partida en la nube, ciudades, asaltos, buzón, alianzas…).
 *  En Un jugador y en Privado todo eso queda apagado aquí, en un solo sitio; la cuenta y los amigos siguen funcionando. */
let compartido = true;
export function usarMundoCompartido(si: boolean) { compartido = si; }
export const mundoCompartido = () => compartido;
const SOLO_MUNDIAL = 'Solo en el modo Mundial.';
export const cuentaActual = () => cuenta;

function deSesion(s: Session | null): Cuenta | null {
  if (!s) return null;
  const meta = s.user.user_metadata ?? {};
  const nombre = String(meta.era_nombre ?? meta.username ?? s.user.email?.split('@')[0] ?? 'Rey').slice(0, 20);
  return { uid: s.user.id, email: s.user.email ?? '', nombre };
}

/** Espera como mucho `ms` a una promesa; si tarda más, devuelve `porDefecto`. */
function conLimite<T>(p: PromiseLike<T>, ms: number, porDefecto: T): Promise<T> {
  return Promise.race([Promise.resolve(p), new Promise<T>((r) => setTimeout(() => r(porDefecto), ms))]);
}

/** Recupera la sesión guardada en el navegador (sin pedir nada al usuario). */
export async function iniciarCuenta(): Promise<Cuenta | null> {
  if (!nubeConfigurada) return null;
  const c = db();
  c.auth.onAuthStateChange((_e, s) => { sesion = s; cuenta = deSesion(s); });
  const { data } = await conLimite(c.auth.getSession(), 6000, { data: { session: null } } as Awaited<ReturnType<typeof c.auth.getSession>>);
  sesion = data.session;
  cuenta = deSesion(sesion);
  return cuenta;
}

export function textoError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Ya existe una cuenta de Era de las Guerras con ese correo. Si es tuya, pulsa «Ya tengo cuenta» y entra; si no, usa otro correo.';
  if (m.includes('email not confirmed')) return 'Confirma tu correo con el enlace que te hemos enviado antes de entrar.';
  if (m.includes('password should be') || m.includes('at least 6')) return 'La contraseña debe tener al menos 6 caracteres.';
  if (m.includes('invalid') && m.includes('email')) return 'El correo no es válido.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Demasiados intentos. Espera un minuto y vuelve a probar.';
  if (m.includes('failed to fetch') || m.includes('network') || m.includes('load failed')) return 'No se pudo conectar con el servidor de cuentas.';
  return message;
}

export type Resultado = { ok: true; aviso?: string } | { ok: false; error: string };

export async function crearCuenta(email: string, clave: string, nombre: string): Promise<Resultado> {
  const n = nombre.trim().slice(0, 20);
  if (!n) return { ok: false, error: 'Elige un nombre de Rey.' };
  if (nombreOfensivo(n)) return { ok: false, error: 'Ese nombre no está permitido: elige otro.' };
  try {
    const { data, error } = await db().auth.signUp({ email: email.trim(), password: clave, options: { data: { username: n.slice(0, 16), era_nombre: n } } });
    if (error) return { ok: false, error: textoError(error.message) };
    if (!data.session) return { ok: true, aviso: 'Te hemos enviado un correo: confirma la cuenta y luego pulsa Entrar.' };
    return { ok: true };
  } catch (e) { return { ok: false, error: textoError(String((e as Error).message ?? e)) }; }
}

export async function entrar(email: string, clave: string): Promise<Resultado> {
  try {
    const { error } = await db().auth.signInWithPassword({ email: email.trim(), password: clave });
    return error ? { ok: false, error: textoError(error.message) } : { ok: true };
  } catch (e) { return { ok: false, error: textoError(String((e as Error).message ?? e)) }; }
}

export async function salir(): Promise<void> {
  try { await db().auth.signOut(); } catch { /* sin red: se borra igualmente la sesión local */ }
  cuenta = null;
  sesion = null;
}

/** Cambia el nombre de Rey (se guarda en la cuenta). */
export async function cambiarNombre(nombre: string): Promise<boolean> {
  const n = nombre.trim().slice(0, 20);
  if (!n || !cuenta || nombreOfensivo(n)) return false;
  const { error } = await db().auth.updateUser({ data: { era_nombre: n } });
  if (!error) cuenta = { ...cuenta, nombre: n };
  return !error;
}

// ---------------- Partida en la nube ----------------
export interface PartidaNube { datos: { t?: number } & Record<string, unknown>; actualizado: number }

/** undefined = no se pudo consultar (sin red); null = la cuenta aún no tiene partida. */
export async function cargarPartida(): Promise<PartidaNube | null | undefined> {
  if (!compartido) return undefined;
  if (!cuenta) return undefined;
  const r = await conLimite(db().from('era_partidas').select('datos,actualizado').eq('user_id', cuenta.uid).maybeSingle(), 8000, null);
  if (!r || r.error) return undefined;
  if (!r.data) return null;
  return { datos: r.data.datos as PartidaNube['datos'], actualizado: Date.parse(r.data.actualizado as string) };
}

export async function guardarPartida(datos: object): Promise<boolean> {
  if (!compartido) return false;
  if (!cuenta) return false;
  const { error } = await db().from('era_partidas').upsert({ user_id: cuenta.uid, datos, actualizado: new Date().toISOString() });
  return !error;
}

/** Guardado al cerrar la pestaña: fetch con keepalive (supabase-js no sobrevive al cierre). */
export function guardarAlCerrar(datos: object): void {
  if (!compartido) return;
  if (!cuenta || !sesion || !URL_ || !KEY) return;
  const cuerpo = JSON.stringify({ user_id: cuenta.uid, datos, actualizado: new Date().toISOString() });
  if (cuerpo.length > 60000) return; // límite de keepalive: ya se guardó hace unos segundos
  try {
    void fetch(`${URL_}/rest/v1/era_partidas?on_conflict=user_id`, {
      method: 'POST',
      keepalive: true,
      headers: { apikey: KEY, Authorization: `Bearer ${sesion.access_token}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: cuerpo,
    }).catch(() => {});
  } catch { /* nada */ }
}

// ---------------- Ciudades del mundo compartido ----------------
export async function listarCiudades(): Promise<CiudadPublica[] | null> {
  if (!compartido) return null;
  if (!nubeConfigurada) return null;
  const r = await conLimite(db().from('era_ciudades').select('user_id,jugador,nombre,x,y,nivel,radio,edificios,puntos,defensa,riqueza,era,tregua_hasta,fundada,bandera,reto,rot').limit(2000), 8000, null);
  if (!r || r.error || !r.data) return null;
  return r.data.map((f) => deFila(f as Record<string, unknown>)).filter((c): c is CiudadPublica => !!c);
}

export interface MiCiudad { nombre: string; x: number; y: number; nivel: number; radio: number; edificios: EdificioPublico[]; puntos: number; defensa: number; riqueza: Record<string, number>; era: number; bandera?: string; /** v0.99.37: modo reto (fuera del PvP) */ reto?: boolean; /** cuartos de vuelta del castillo */ rot?: number }
export type ResultadoCiudad = { ok: true } | { ok: false; cerca?: string; error: string };

/** Publica (o actualiza) la ciudad del jugador en el mapa compartido. */
export async function publicarCiudad(c: MiCiudad): Promise<ResultadoCiudad> {
  if (!compartido) return { ok: false, error: SOLO_MUNDIAL };
  if (!cuenta) return { ok: false, error: 'Sin cuenta' };
  try {
    const { error } = await db().from('era_ciudades').upsert({
      user_id: cuenta.uid, jugador: cuenta.nombre, nombre: c.nombre.slice(0, 24), x: c.x, y: c.y,
      nivel: c.nivel, radio: c.radio, edificios: c.edificios.slice(0, 400),
      puntos: Math.round(c.puntos), defensa: Math.round(c.defensa), riqueza: c.riqueza, era: c.era,
      ...(c.bandera ? { bandera: c.bandera } : {}), reto: !!c.reto, rot: c.rot ?? 0,
    });
    if (!error) return { ok: true };
    const cerca = nombreDeError(error.message);
    return cerca ? { ok: false, cerca, error: `Demasiado cerca de ${cerca}.` } : { ok: false, error: textoError(error.message) };
  } catch (e) { return { ok: false, error: textoError(String((e as Error).message ?? e)) }; }
}

/** Borra la partida de la cuenta en la nube (para empezar de cero). */
export async function borrarPartida(): Promise<boolean> {
  if (!compartido) return false;
  if (!cuenta) return false;
  const { error } = await db().from('era_partidas').delete().eq('user_id', cuenta.uid);
  return !error;
}

/** v0.99.511 (U021): todo lo que hace falta para dibujar la ciudad propia (juego/vistaCiudad.ts), para quien la visite sin que el dueño esté */
export async function publicarVista(firma: string, vista: object): Promise<boolean> {
  if (!compartido || !cuenta) return false;
  try { const { error } = await db().from('era_vistas').upsert({ user_id: cuenta.uid, firma, vista, actualizado: new Date().toISOString() }); return !error; } catch { return false; }
}
/** la de otro; 'igual' si sigue siendo la que ya se tiene, null si no hay */
export async function pedirVista(uid: string, tengo: string): Promise<{ firma: string; vista: unknown } | 'igual' | null> {
  if (!compartido || !nubeConfigurada) return null;
  const a = await conLimite(db().from('era_vistas').select('firma').eq('user_id', uid).maybeSingle(), 8000, null), firma = (a?.data as { firma?: string } | null)?.firma;
  if (!firma) return null; if (firma === tengo) return 'igual';
  const r = await conLimite(db().from('era_vistas').select('firma,vista').eq('user_id', uid).maybeSingle(), 12000, null);
  return r?.data ? (r.data as { firma: string; vista: unknown }) : null;
}

export async function borrarCiudad(): Promise<void> {
  if (!compartido) return;
  if (!cuenta) return;
  await db().from('era_ciudades').delete().eq('user_id', cuenta.uid);
}

// ---------------- Semilla del mundo (v0.16) ----------------
/** Semilla del mundo compartido (null si no hay nube o falla). */
export async function leerSemillaMundo(): Promise<number | null> {
  if (!compartido) return null;
  if (!nubeConfigurada) return null;
  try {
    const { data, error } = await db().from('era_mundo').select('semilla').eq('id', 1).maybeSingle();
    if (error || !data) return null;
    return Number(data.semilla);
  } catch { return null; }
}
/** Solo el administrador: cambia la semilla para todos (y borra las ciudades publicadas). */
export async function nuevoMundoParaTodos(semilla: number): Promise<boolean> {
  if (!compartido) return false;
  if (!nubeConfigurada || !cuenta) return false;
  try {
    const { error } = await db().rpc('era_nuevo_mundo', { nueva: semilla });
    return !error;
  } catch { return false; }
}

// ---------------- v0.19: asaltos sin conexión, buzón y mensajes ----------------
export type ResultadoAsalto = { ok: true; exito: boolean; botin: Record<string, number>; defensa: number } | { ok: false; error: string };
/** Asalta la ciudad de otro rey (aunque no esté conectado): lo resuelve el servidor. */
export async function asaltar(objetivo: string, fuerza: number, incursion = false): Promise<ResultadoAsalto> {
  if (!compartido) return { ok: false, error: SOLO_MUNDIAL };
  if (!cuenta) return { ok: false, error: 'ERA_SIN_CUENTA' };
  const r = await conLimite(db().rpc(incursion ? 'era_incursion' : 'era_asaltar', { objetivo, fuerza: Math.round(fuerza) }), 10000, null); // v0.85: incursión
  if (!r) return { ok: false, error: 'Sin conexión con la nube.' };
  if (r.error) return { ok: false, error: r.error.message };
  const d = r.data as { exito: boolean; botin: Record<string, number>; defensa: number };
  return { ok: true, exito: !!d.exito, botin: d.botin ?? {}, defensa: Number(d.defensa) || 0 };
}
export interface Carta { id: number; de: string | null; deNombre: string; tipo: 'mensaje' | 'asalto' | 'defensa' | 'sistema'; titulo: string; texto: string; datos: Record<string, unknown>; leido: boolean; aplicado: boolean; creado: number }
/** Las últimas 60 cartas del buzón (null = no se pudo leer). */
export async function leerBuzon(): Promise<Carta[] | null> {
  if (!compartido) return null;
  if (!cuenta) return null;
  const r = await conLimite(db().from('era_buzon').select('id,de,de_nombre,tipo,titulo,texto,datos,leido,aplicado,creado').eq('para', cuenta.uid).order('creado', { ascending: false }).limit(60), 8000, null);
  if (!r || r.error || !r.data) return null;
  return r.data.map((f) => ({
    id: Number(f.id), de: (f.de as string) ?? null, deNombre: String(f.de_nombre ?? ''), tipo: f.tipo as Carta['tipo'], titulo: String(f.titulo ?? ''), texto: String(f.texto ?? ''),
    datos: (f.datos as Record<string, unknown>) ?? {}, leido: !!f.leido, aplicado: !!f.aplicado, creado: Date.parse(String(f.creado)) || 0,
  }));
}
export async function marcarCartas(ids: number[], cambios: { leido?: boolean; aplicado?: boolean }): Promise<boolean> {
  if (!compartido) return false;
  if (!cuenta || !ids.length) return false;
  const { error } = await db().from('era_buzon').update(cambios).in('id', ids);
  return !error;
}
export async function borrarCarta(id: number): Promise<void> {
  if (!compartido) return;
  if (!cuenta) return;
  await db().from('era_buzon').delete().eq('id', id);
}
export async function enviarMensaje(destino: string, titulo: string, texto: string): Promise<string | null> {
  if (!compartido) return SOLO_MUNDIAL;
  if (!cuenta) return 'Necesitas una cuenta.';
  const { error } = await db().rpc('era_enviar_mensaje', { destino, titulo, texto });
  return error ? error.message : null;
}

// ---------------- v0.20: tratados y caravanas ----------------
type Rpc<T> = { ok: true; data: T } | { ok: false; error: string };
async function rpc<T>(f: string, args: Record<string, unknown>): Promise<Rpc<T>> {
  if (!compartido) return { ok: false, error: SOLO_MUNDIAL };
  if (!cuenta) return { ok: false, error: 'ERA_SIN_CUENTA' };
  const r = await conLimite(db().rpc(f, args), 10000, null);
  if (!r) return { ok: false, error: 'Sin conexión con la nube.' };
  return r.error ? { ok: false, error: r.error.message } : { ok: true, data: r.data as T };
}
export const proponerTratado = (destino: string, tipo: Tratado['tipo'], datos: Record<string, unknown>) => rpc<number>('era_proponer_tratado', { destino, tipo, datos });
export const responderTratado = (tratado: number, acepta: boolean) => rpc<null>('era_responder_tratado', { tratado, acepta });
export const romperTratado = (tratado: number) => rpc<null>('era_romper_tratado', { tratado });
export const pagarTributo = (tratado: number) => rpc<Record<string, number>>('era_pagar_tributo', { tratado });
export const sabotear = (destino: string) => rpc<number>('era_sabotear', { destino });
export const enviarCaravana = (destino: string, carga: Record<string, number>) => rpc<{ id: number }>('era_enviar_caravana', { destino, carga });
export const asaltarCaravana = (caravana: number) => rpc<Record<string, number>>('era_asaltar_caravana', { caravana });
export const escoltarCaravana = (caravana: number) => rpc<null>('era_escoltar_caravana', { caravana });
/** v0.99.375: gran invasión cooperativa (supabase/invasion_v099375.sql) */
export interface EstadoInvasion { total: number; mio: number; cobrado: number }
const aEstadoInv = (d: unknown): EstadoInvasion | null => { const o = d as Partial<EstadoInvasion> | null; return o && typeof o.total === 'number' ? { total: o.total, mio: Number(o.mio) || 0, cobrado: Number(o.cobrado) || 0 } : null; };
export async function invasionAportar(bloque: number, n: number): Promise<EstadoInvasion | null> { const r = await rpc<unknown>('era_invasion_aportar', { bloque, n }); return r.ok ? aEstadoInv(r.data) : null; }
export async function invasionEstado(bloque: number): Promise<EstadoInvasion | null> { const r = await rpc<unknown>('era_invasion_estado', { bloque }); return r.ok ? aEstadoInv(r.data) : null; }
/** Cobra los tramos alcanzados (llegan por el buzón). Devuelve null si no se pudo (p. ej. aún no toca). */
export async function invasionCobrar(bloque: number): Promise<{ tramos: number; nuevo: boolean } | null> { const r = await rpc<{ tramos: number; nuevo: boolean }>('era_invasion_cobrar', { bloque }); return r.ok ? (r.data as { tramos: number; nuevo: boolean }) : null; }
export async function listarTratados(): Promise<Tratado[] | null> {
  if (!compartido) return null;
  if (!cuenta) return null;
  const r = await conLimite(db().from('era_tratados').select('id,a,b,tipo,estado,datos,creado,ultimo_pago').limit(100), 8000, null);
  if (!r || r.error || !r.data) return null;
  return r.data.map((f) => ({
    id: Number(f.id), a: String(f.a), b: String(f.b), tipo: f.tipo as Tratado['tipo'], estado: f.estado as Tratado['estado'],
    datos: (f.datos as Tratado['datos']) ?? {}, creado: Date.parse(String(f.creado)) || 0, ultimoPago: Date.parse(String(f.ultimo_pago ?? '')) || 0,
  }));
}
export async function entregarCaravanas(): Promise<void> {
  if (!compartido) return;
  if (!nubeConfigurada) return;
  await conLimite(db().rpc('era_entregar_caravanas'), 8000, null);
}
export async function listarCaravanas(): Promise<Caravana[] | null> {
  if (!compartido) return null;
  if (!nubeConfigurada) return null;
  const r = await conLimite(db().from('era_caravanas').select('id,de,para,de_nombre,para_nombre,x0,y0,x1,y1,salida,llegada,carga,asaltada,escolta,escolta_nombre').limit(400), 8000, null);
  if (!r || r.error || !r.data) return null;
  return r.data.map((f) => ({
    id: Number(f.id), de: String(f.de), para: String(f.para), deNombre: String(f.de_nombre ?? ''), paraNombre: String(f.para_nombre ?? ''),
    x0: Number(f.x0), y0: Number(f.y0), x1: Number(f.x1), y1: Number(f.y1),
    salida: Date.parse(String(f.salida)) || 0, llegada: Date.parse(String(f.llegada)) || 0,
    carga: (f.carga as Caravana['carga']) ?? {}, asaltada: !!f.asaltada,
    escolta: f.escolta ? String(f.escolta) : undefined, escoltaNombre: String(f.escolta_nombre ?? ''),
  }));
}

// ---------------- v0.20b: alianzas ----------------
export interface Alianza { id: number; nombre: string; etiqueta: string; /** v0.86 */ gremio?: string | null; capital?: string | null }
export interface Miembro { uid: string; alianza: number; nombre: string; rango: 'lider' | 'oficial' | 'miembro'; unido: number }
export interface MensajeAlianza { id: number; de: string | null; deNombre: string; texto: string; creado: number }
export async function listarAlianzas(): Promise<{ alianzas: Alianza[]; miembros: Miembro[] } | null> {
  if (!compartido) return null;
  if (!nubeConfigurada) return null;
  const [a, m] = await Promise.all([
    conLimite(db().from('era_alianzas').select('id,nombre,etiqueta,gremio,capital').limit(500), 8000, null),
    conLimite(db().from('era_miembros').select('user_id,alianza,nombre,rango,unido').limit(3000), 8000, null),
  ]);
  if (!a || a.error || !m || m.error) return null;
  return {
    alianzas: (a.data ?? []).map((f) => ({ id: Number(f.id), nombre: String(f.nombre), etiqueta: String(f.etiqueta), gremio: f.gremio ? String(f.gremio) : null, capital: f.capital ? String(f.capital) : null })),
    miembros: (m.data ?? []).map((f) => ({ uid: String(f.user_id), alianza: Number(f.alianza), nombre: String(f.nombre), rango: f.rango as Miembro['rango'], unido: Date.parse(String(f.unido)) || 0 })),
  };
}
export async function misInvitaciones(): Promise<number[]> {
  if (!compartido) return [];
  if (!cuenta) return [];
  const r = await conLimite(db().from('era_invitaciones').select('alianza').eq('para', cuenta.uid), 8000, null);
  return r && !r.error && r.data ? r.data.map((f) => Number(f.alianza)) : [];
}
export async function chatAlianza(alianza: number): Promise<MensajeAlianza[] | null> {
  if (!compartido) return null;
  if (!cuenta) return null;
  const r = await conLimite(db().from('era_chat_alianza').select('id,de,de_nombre,texto,creado').eq('alianza', alianza).order('creado', { ascending: false }).limit(50), 8000, null);
  if (!r || r.error || !r.data) return null;
  return r.data.map((f) => ({ id: Number(f.id), de: (f.de as string) ?? null, deNombre: String(f.de_nombre ?? ''), texto: String(f.texto ?? ''), creado: Date.parse(String(f.creado)) || 0 })).reverse();
}
export const crearAlianza = (nombre: string, etiqueta: string) => rpc<number>('era_crear_alianza', { nombre, etiqueta });
export const invitarAlianza = (destino: string) => rpc<null>('era_invitar_alianza', { destino });
export const unirseAlianza = (alianza: number) => rpc<null>('era_unirse_alianza', { alianza });
export const rechazarAlianza = (alianza: number) => rpc<null>('era_rechazar_alianza', { alianza });
export const salirAlianza = () => rpc<null>('era_salir_alianza', {});
export const rangoAlianza = (destino: string, rango: Miembro['rango']) => rpc<null>('era_rango_alianza', { destino, rango });
export const gremioAlianza = (gremio: string | null) => rpc<null>('era_gremio_alianza', { gremio }); // v0.86
export const capitalAlianza = (destino: string) => rpc<null>('era_capital_alianza', { destino });
export const expulsarAlianza = (destino: string) => rpc<null>('era_expulsar_alianza', { destino });
export const enviarChatAlianza = (texto: string) => rpc<null>('era_chat_alianza_enviar', { texto });

// ---------------- v0.20c: pasos estratégicos ----------------
export interface DuenoPaso { clave: string; dueno: string | null; duenoNombre: string; tomado: number }
export async function listarPasos(): Promise<DuenoPaso[] | null> {
  if (!compartido) return null;
  if (!nubeConfigurada) return null;
  const r = await conLimite(db().from('era_pasos').select('clave,dueno,dueno_nombre,tomado').limit(2000), 8000, null);
  if (!r || r.error || !r.data) return null;
  return r.data.map((f) => ({ clave: String(f.clave), dueno: f.dueno ? String(f.dueno) : null, duenoNombre: String(f.dueno_nombre ?? ''), tomado: Date.parse(String(f.tomado)) || 0 }));
}
export const tomarPaso = (clave: string, nombre: string) => rpc<null>('era_tomar_paso', { clave, nombre });
export const pagarPeaje = (clave: string) => rpc<number>('era_peaje', { clave });

// ---------------- v0.99.333: territorios (quién domina cada ciudad NPC) ----------------
export interface DuenoTerr { clave: string; dueno: string | null; duenoNombre: string }
export async function listarTerritorios(): Promise<DuenoTerr[] | null> {
  if (!compartido) return null;
  if (!nubeConfigurada) return null;
  const r = await conLimite(db().from('era_territorios').select('clave,dueno,dueno_nombre').limit(5000), 8000, null);
  if (!r || r.error || !r.data) return null;
  return r.data.map((f) => ({ clave: String(f.clave), dueno: f.dueno ? String(f.dueno) : null, duenoNombre: String(f.dueno_nombre ?? '') }));
}
export const tomarTerritorio = (clave: string, nombre: string) => rpc<null>('era_tomar_territorio', { clave, nombre });

// ---------------- v0.99.56: rampas compartidas ----------------
export async function listarRampas(semilla: number): Promise<[number, number, number][] | null> {
  if (!compartido) return null;
  if (!nubeConfigurada) return null;
  const r = await conLimite(db().from('era_rampas').select('x,y,d').eq('semilla', semilla).limit(5000), 8000, null);
  if (!r || r.error || !r.data) return null;
  return r.data.map((f) => [Number(f.x), Number(f.y), Number(f.d)] as [number, number, number]);
}
export const ponerRampa = (semilla: number, celdas: [number, number][], d: number) => rpc<null>('era_poner_rampa', { semilla, celdas, d });

// ---------------- v0.88: maravillas del mundo ----------------
export interface EstadoMaravilla { clave: string; nombre: string; progreso: Record<string, number>; duenoBando: string | null; duenoNombre: string }
export async function listarMaravillas(): Promise<EstadoMaravilla[] | null> {
  if (!compartido) return null;
  if (!nubeConfigurada) return null;
  const r = await conLimite(db().from('era_maravillas').select('clave,nombre,progreso,dueno_bando,dueno_nombre').limit(500), 8000, null);
  if (!r || r.error || !r.data) return null;
  return r.data.map((f) => ({ clave: String(f.clave), nombre: String(f.nombre ?? ''), progreso: (f.progreso ?? {}) as Record<string, number>, duenoBando: f.dueno_bando ? String(f.dueno_bando) : null, duenoNombre: String(f.dueno_nombre ?? '') }));
}
export const aportarMaravilla = (clave: string, nombre: string, puntos: number) => rpc<string | null>('era_maravilla_aportar', { clave, nombre, puntos });

// ---------------- v0.28: temporadas ----------------
export interface PuntosTemporada { uid: string; nombre: string; puntos: number }
export async function rankingTemporada(temporada: number): Promise<PuntosTemporada[] | null> {
  if (!compartido) return null;
  if (!nubeConfigurada) return null;
  const r = await conLimite(db().from('era_temporada').select('user_id,nombre,puntos').eq('temporada', temporada).order('puntos', { ascending: false }).limit(200), 8000, null);
  if (!r || r.error || !r.data) return null;
  return r.data.map((f) => ({ uid: String(f.user_id), nombre: String(f.nombre ?? ''), puntos: Number(f.puntos) || 0 }));
}
export const subirPuntosTemporada = (temporada: number, puntos: number) => rpc<null>('era_puntos_temporada', { temporada, puntos: Math.floor(puntos) });

// ---------------- v0.99.293: amigos y salas privadas (funcionan en cualquier modo, con cuenta) ----------------
export interface Perfil { uid: string; nombre: string }
/** Deja mi nombre de Rey a la vista para que me encuentren mis amigos. */
export async function publicarPerfil(): Promise<void> {
  if (!cuenta) return;
  await conLimite(db().from('era_perfiles').upsert({ user_id: cuenta.uid, nombre: cuenta.nombre, visto: new Date().toISOString() }), 8000, null);
}
export async function buscarJugadores(texto: string): Promise<Perfil[] | null> {
  if (!cuenta) return null;
  const t = texto.trim().replace(/[%_\\,()]/g, '').slice(0, 20);
  if (!t) return [];
  const r = await conLimite(db().from('era_perfiles').select('user_id,nombre').ilike('nombre', `%${t}%`).neq('user_id', cuenta.uid).limit(10), 8000, null);
  if (!r || r.error) return null;
  return (r.data ?? []).map((f) => ({ uid: f.user_id as string, nombre: f.nombre as string }));
}
export async function nombresDe(uids: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (!cuenta || !uids.length) return out;
  const r = await conLimite(db().from('era_perfiles').select('user_id,nombre').in('user_id', uids), 8000, null);
  for (const f of r && !r.error ? r.data ?? [] : []) out[f.user_id as string] = f.nombre as string;
  return out;
}
export async function listarAmistades(): Promise<Amistad[] | null> {
  if (!cuenta) return null;
  const r = await conLimite(db().from('era_amistades').select('de,a,estado'), 8000, null);
  if (!r || r.error) return null;
  return (r.data ?? []) as Amistad[];
}
export async function pedirAmistad(uid: string): Promise<string | null> {
  if (!cuenta) return 'Necesitas una cuenta.';
  const r = await conLimite(db().from('era_amistades').insert({ de: cuenta.uid, a: uid }), 8000, null);
  if (!r) return 'Sin conexión con la nube.';
  return r.error ? (r.error.code === '23505' ? 'Ya se lo habías pedido.' : r.error.message) : null;
}
export async function aceptarAmistad(uid: string): Promise<boolean> {
  if (!cuenta) return false;
  const r = await conLimite(db().from('era_amistades').update({ estado: 'aceptada' }).eq('de', uid).eq('a', cuenta.uid), 8000, null);
  return !!r && !r.error;
}
export async function quitarAmistad(uid: string): Promise<boolean> {
  if (!cuenta) return false;
  const r = await conLimite(db().from('era_amistades').delete().or(`and(de.eq.${cuenta.uid},a.eq.${uid}),and(de.eq.${uid},a.eq.${cuenta.uid})`), 8000, null);
  return !!r && !r.error;
}
export interface SalaPrivada { codigo: string; nombre: string; anfitrion: string; anfitrionNombre: string; mapa: 'actual' | 'procedural'; semilla: number; invitados: string[]; creada: number }
const deSala = (f: Record<string, unknown>): SalaPrivada => ({
  codigo: f.codigo as string, nombre: String(f.nombre ?? ''), anfitrion: f.anfitrion as string, anfitrionNombre: f.anfitrion_nombre as string,
  mapa: f.mapa === 'procedural' ? 'procedural' : 'actual', semilla: Number(f.semilla) || 0, invitados: (f.invitados as string[]) ?? [], creada: Date.parse(f.creada as string),
});
/** Las salas donde soy anfitrión o me han invitado. */
export async function misSalas(): Promise<SalaPrivada[] | null> {
  if (!cuenta) return null;
  const r = await conLimite(db().from('era_salas_privadas').select('*').order('creada', { ascending: false }).limit(20), 8000, null);
  if (!r || r.error) return null;
  return (r.data ?? []).map(deSala);
}
export async function leerSala(codigo: string): Promise<SalaPrivada | null | undefined> {
  if (!cuenta) return undefined;
  const r = await conLimite(db().from('era_salas_privadas').select('*').eq('codigo', codigo).maybeSingle(), 8000, null);
  if (!r || r.error) return undefined;
  return r.data ? deSala(r.data) : null;
}
export async function guardarSala(s: { codigo: string; nombre: string; mapa: 'actual' | 'procedural'; semilla: number; invitados: string[] }): Promise<string | null> {
  if (!cuenta) return 'Necesitas una cuenta.';
  const r = await conLimite(db().from('era_salas_privadas').upsert({ ...s, anfitrion: cuenta.uid, anfitrion_nombre: cuenta.nombre }), 8000, null);
  if (!r) return 'Sin conexión con la nube.';
  return r.error ? (/row-level|policy/i.test(r.error.message) ? 'Solo puedes invitar a amigos que hayan aceptado.' : r.error.message) : null;
}
export async function borrarSala(codigo: string): Promise<boolean> {
  if (!cuenta) return false;
  const r = await conLimite(db().from('era_salas_privadas').delete().eq('codigo', codigo).eq('anfitrion', cuenta.uid), 8000, null);
  return !!r && !r.error;
}
