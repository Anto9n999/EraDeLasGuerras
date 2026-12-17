import * as RQ from './render/reyEquipo';
import * as AE from './juego/armasEnemigas';
import * as SA from './juego/sonidosArmas';
import * as M from './mundo/mundo';
import * as PA from './juego/parcelas';
import * as GN from './juego/ganado';
import * as AR from './mundo/arboles';
import { spriteArbol } from './render/arboles';
import * as NB from './juego/niebla';
import * as OB from './juego/obras';
import * as AN from './juego/andar';
import * as HB from './juego/habitantes';
import * as TP from './juego/transportistas';
import * as TR from './juego/transporte';
import * as MC from './juego/mercantes';
import * as TF from './juego/trofeos';
import * as SU from './juego/suministros';
import * as MT from './juego/mantenimiento';
import { tamCastillo, rectDeCastillo, LARGO_M, escalaPara, CASTILLO_K, CASTILLO_W, CASTILLO_H, ESCALA_BESTIA, escalaMontura, ESCALA_FLORA } from './juego/escalas';
import { T } from './mundo/mundo';
await M.precargarHidrografia(); // v1.9.1: recupera los ríos guardados antes de calcular el punto de inicio
const INICIO = M.inicio();
import { crearTodo, rey as spritesRey, reyPiel, reyPersonal, PIELES_REY, TS, habitante, NUM_HABITANTES, lienzo } from './render/sprites';
import * as BS from './juego/blason';
import { vistaRot, crearEdificios, casaEra, spriteEra, spriteEd, andamio, iconoRecurso, iconoCorona, ED_H, BOCA_VAPOR, spriteEdEra, bocaEra, esRehecho, casaPisos, bocaCasaPisos } from './render/edificios';
import * as MP from './render/mapa';
/** v0.99.78: dibujos de las casillas de camino (ver spriteCamino) */
const cacheCamino = new Map<string, HTMLCanvasElement>();
import { generarVista, vista, dibujarMapa, aPantalla, stats, invalidar, ponerEstacion as ponerEstacionMapa, type Camara } from './render/mapa';
import * as E from './juego/economia';
import type { TipoEd, Recurso, Coste, Edificio, Ciudad, Economia } from './juego/economia';
import * as C from './juego/combate';
import type { TipoU, Unidad } from './juego/combate';
import { crearUnidades, spriteU, spriteB, tienda, nido as spriteNido, huevo as spriteHuevo, iconoHuevo } from './render/unidades';
import * as B from './juego/bestias';
import * as FA from './juego/fauna';
import * as OFR from './juego/ofrendas';
import * as RG from './juego/registro';
import * as ARM from './juego/armeria';
import * as FU from './juego/fusiones';
import * as IF from './juego/infiltrados';
import * as ARD from './juego/armada';
import * as AR2 from './juego/arsenalRey';
import { iconoPieza } from './render/arsenalRey';
import * as BE from './juego/barcosEnemigos';
import * as MUE from './render/muelles';
import * as RR from './juego/recetario';
import * as IM from './juego/imperios';
import * as FL from './juego/flora';
import { crearFlora, spriteP } from './render/flora';
import { crearFauna, spriteF, spriteCaballo } from './render/criaturas';
import type { Especie, Nido } from './juego/bestias';
import * as G from './juego/guia';
import * as A from './audio';
import * as N from './red/nube';
import * as V from './juego/vecinos';
import * as SP from './juego/espionaje';
import * as ME from './juego/mejorasEra';
import { valorEra } from './juego/mejorasEra';
import type { CiudadPublica } from './juego/vecinos';
import { Red, MAX_JUGADORES, type EstadoRed, type Mensaje, type Jugador } from './red/p2p';
import * as D from './juego/diplomacia';
import * as K from './juego/caminos';
import * as MU from './juego/muros';
import * as LN from './juego/lineas';
import * as MO from './juego/modelos';
import * as VH from './render/vehiculos';
import * as FC from './juego/ferrocarril';
import * as HC from './juego/hitosCiudad';
import * as DI from './juego/distritos';
import * as CF from './juego/confort';
import * as COL from './juego/colonias';
import * as EX from './juego/expediciones';
import * as PV from './juego/perspectiva';
import * as GR from './juego/gremios';
import { nombreOfensivo, nombreSustituto } from './red/moderacion';
import type { Relacion, AccionDip } from './juego/diplomacia';
import * as CO from './juego/comercio';
import * as MG from './juego/mercado';
import * as P from './juego/pasos';
import * as ZN from './juego/zonas';
import * as MV from './juego/maravillas';
import * as TC from './juego/tecnologia';
import * as HL from './juego/habilidades';
import * as LU from './juego/luces';
import * as NC from './juego/nocturnos';
import * as RN from './juego/reinos';
import * as RH from './juego/reinosHielo';
import * as ASC from './juego/ascenso';
import * as FP from './juego/faunaPolar';
import * as NV from './juego/nieve';
import * as IG from './juego/confin';
import * as IS from './juego/islas';
import * as GA from './juego/arboles';
import * as MAR from './juego/mar';
import * as ET from './juego/eter';
import * as CL from './juego/clima';
import * as LY from './juego/leyendas';
import * as H from './juego/heroes';
import * as DS from './juego/descubrimiento';
import * as VD from './juego/vida';
import * as SO from './juego/sociedad';
import * as DG from './juego/dogmas';
import { NOMBRE_CAT } from './juego/dogmas';
import * as OF from './juego/ofertas';
import * as EM from './juego/emergencias';
import * as DT from './juego/detectives';
import * as CAL from './juego/calamidades';
import * as VC2 from './juego/vidaCiudad';
import * as PAT from './juego/patios';
import * as ANX from './juego/anexos';
import * as SIT from './juego/sitio';
import * as VET from './juego/veteranos';
import * as LUJ from './juego/lujos';
import * as HU from './juego/huella';
import * as ESC from './juego/escombros';
import * as FES from './juego/festivales';
import * as FAC from './juego/facciones';
import * as AMB from './juego/ambiente';
import * as EDU from './juego/educacion';
import * as NEU from './juego/neutrales';
import * as MAT from './juego/matrimonios';
import * as HIS from './juego/historias';
import * as CRT from './juego/cortejo';
import * as EJS from './juego/ejercitos';
import * as CN from './juego/ciudadesNpc';
import * as RCN from './render/ciudadesNpc';
import * as FE50 from './juego/fe50';
import * as COA from './juego/coaccion';
import * as ESP from './juego/esperanza';
import * as ACO from './juego/acogida';
import * as RD from './juego/rendimiento';
import * as FAM from './juego/familias';
import * as JUS from './juego/justicia';
import * as EVM from './juego/eventosMapa';
import * as MN from './juego/minas';
import * as MI from './juego/minerales';
import * as CU from './juego/cuevas';
import * as DB from './juego/desbloqueos';
import * as TU from './juego/tutorial';
import * as PI from './juego/pistas';
import { iniciarCueva } from './escenaCueva';
import { iniciarCastillo } from './escenaCastillo';
import * as EC from './juego/escenasCastillo';
import * as ETB from './juego/escenasTaberna';
import * as ECO from './juego/escenasConsejo';
import * as EAU from './juego/escenasAudiencia';
import * as AC from './juego/acompanante';
import * as VIL from './juego/villanos';
import { spriteDama } from './render/acompanante';
import * as EL from './juego/escenasLugares';
import * as EEP from './juego/escenasEpilogo';
import * as MH from './juego/musicaHistoria';
import * as Z4 from './juego/z4';
import * as PAS from './juego/pistasAtasco';
import * as HR from './juego/harem';
import * as RHR from './render/harem';
import * as DIO from './juego/dioses';
import * as RDI from './render/dioses';
import * as RTR from './render/retratos';
import { abrirLibro, cerrarLibro, libroAbierto, iniciarLibro } from './libro';
import * as IX from './juego/indice';
import * as JG from './render/jugo';
import * as DR from './juego/diario';
import * as PT from './juego/peticiones';
import * as PB from './juego/pueblo';
import * as HO from './juego/hordas';
import * as MD from './juego/mando';
import * as IN from './render/insignias';
import * as IC from './render/iconos';
import * as CA from './juego/calles';
import * as AS from './juego/asedio';
import * as AX from './juego/arsenal';
import * as MZ from './juego/mazmorras';
import * as ED from './juego/edictos';
import * as LE from './juego/legendarios';
import * as FO from './juego/fortalezas';
import * as CP from './juego/campanas';
import * as RT from './juego/retos';
import * as MDL from './juego/medallas';
import * as RB from './juego/rumbos';
import * as CR from './juego/crisis';
import * as CJ from './juego/consejeros';
import * as TRC from './juego/traiciones';
import * as FN from './juego/finale';
import * as BD from './juego/bardas';
import { conBarda } from './render/bardas';
import * as ANL from './juego/anales';
import * as PRP from './juego/preparativos';
import * as MCO from './juego/menuConstruir';
import { buscarRuta } from './juego/ruta';
import * as BL from './juego/balance';
import * as RC from './juego/recados';
import * as VC from './juego/vecindario';
import * as KS from './juego/castillo';
import * as EV from './juego/eventosEstacion';
import * as EG from './juego/eventosGlobales';
import { crearCastillos, spriteCastillo, castilloDe } from './render/castillos';
import { spriteMineral, imgMineral } from './render/minerales';
import * as LG from './juego/logros';
import type { IdTec } from './juego/tecnologia';
import type { Caravana, Tratado } from './juego/comercio';

import { version as VERSION_PKG } from '../package.json';

// v0.43: niebla de guerra (estado y máscara; se declaran aquí arriba porque cargar() los usa al arrancar)
let niebla = new Set<number>();
/** 1 píxel por zona: opaco = sin descubrir. Se dibuja ampliado y suavizado (bordes difuminados) sobre el mapa. */
const mascara = document.createElement('canvas');
mascara.width = NB.CW; mascara.height = NB.CH;
const mkctx = mascara.getContext('2d')!;
const COLOR_NIEBLA = '#0c0f18';
function rehacerMascara() {
  mkctx.globalCompositeOperation = 'source-over';
  mkctx.fillStyle = COLOR_NIEBLA; mkctx.fillRect(0, 0, NB.CW, NB.CH);
  for (const k of niebla) mkctx.clearRect(k % NB.CW, Math.floor(k / NB.CW), 1, 1);
}
rehacerMascara();
/** Versión visible (sale de package.json). Regla del usuario: hasta que diga que el juego está acabado, todo es 0.x (inferior a la v1). */
export const VERSION = 'v' + VERSION_PKG;

const $ = <H extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as H;

// ---------------- Estado ----------------
const estado = {
  rey: { x: INICIO[0] + 0.5, y: INICIO[1] + 0.5, dir: 0, paso: 0, moviendo: false },
  ciudad: null as Ciudad | null,
  eco: E.nuevaEconomia() as Economia,
  mil: C.nuevoCombate() as C.Combate,
  modo: 'rey' as 'rey' | 'aerea',
  guia: G.nuevaGuia(),
  establo: B.nuevoEstablo(),
  logros: { hordas: 0, campamentos: 0, capturas: 0, crias: 0, nidoVisto: false, navegado: false, abatidos: 0, jefes: 0, ruinas: 0, tesoros: 0, pasos: 0, viajes: 0, hechos: [] as string[], temporada: { n: 0, puntos: 0, subidos: 0 } },
  /** Diplomacia: relación con cada rey (por su uid), último asalto a cada uno y cuándo fundé. */
  dip: { rel: {} as Record<string, Relacion>, asaltos: {} as Record<string, number>, fundada: 0, incursiones: {} as Record<string, number> | undefined, maravillas: {} as Record<string, number> | undefined },
  /** v1.3: mochila (plantas, restos de animales, platos y pociones) y efectos activos. */
  mochila: {} as FL.Mochila,
  /** v0.99.149: la Z4 (arqueología, rompehielos, armadura climatizada) */
  z4: Z4.nuevoZ4(),
  hielo: RH.nuevoHielo(), // v0.99.150: reinos del hielo (Z4)
  /** v1.4: lo que ya has descubierto (animales, plantas, imperios…). */
  descubierto: {} as DS.Descubierto,
  /** v1.4: horario, ánimo, religiones. */
  sociedad: SO.nuevaSociedad(),
  /** v0.99.137: dioses de tu religión (favor, rituales, tiempo de juego activo). */
  panteon: DIO.nuevoPanteon(),
  /** v1.4: contactos encubiertos ya usados (id → hora). */
  ofertas: {} as OF.Hechas,
  /** v1.4: incendios, delincuencia y salud. */
  emerg: EM.nuevasEmergencias(),
  /** v1.4: minería (lo extraído de cada yacimiento y galerías cerradas). */
  minas: MN.nuevasMinas(),
  desbloqueado: {} as Record<string, 1>,
  tutorial: TU.nuevoTut(),
  equipo: MI.nuevoEquipo(),
  /** v0.92: registro de animales cazados y plantas recogidas (para las ofrendas del castillo) */
  registro: RG.nuevo(),
  diario: DR.nuevo(),
  peticiones: PT.nuevo(),
  pueblo: PB.nuevo(),
  cronica: HO.nuevaCronica(),
  /** v0.99.12: noches, impostores y elixir */
  noche: NC.nuevaNoche(),
  /** v0.99.14: ciudades de los Reinos del Confín saqueadas y reinos descubiertos */
  reinos: RN.nuevoEstado(),
  /** v0.99.17: islas del Poniente vencidas, conquistadas y vistas */
  islas: IS.nuevo(),
  /** v0.99.24: mazmorras vencidas (cada jefe vencido la sube de nivel) */
  mazmorras: MZ.nuevo(),
  /** v0.99.25: edictos del Rey en vigor */
  edictos: ED.nuevo(),
  /** v0.99.28: clanes cuya fortaleza arrasaste (ya no mandan hordas) */
  clanesCaidos: [] as string[],
  /** v0.99.29: campañas (cadenas de misiones con jefe final) */
  campanas: CP.nuevo(),
  /** v0.99.30: modo reto (reglas raras elegidas al empezar el reino) */
  retos: RT.nuevo(),
  /** v0.99.31: medallas de ciudad */
  medallas: MDL.nuevo(),
  /** v0.99.32: camino elegido en cada era (rumbos.ts) */
  rumbos: RB.nuevo(),
  /** v0.99.33: crisis de temporada (crisis.ts) */
  crisis: CR.nuevo(),
  /** v0.99.34: consejeros con personalidad (consejeros.ts) */
  consejeros: CJ.nuevo(),
  traiciones: TRC.nuevo(),
  final: FN.nuevo(),
  /** v0.99.36: crónica del reino (anales.ts) */
  anales: ANL.nuevo(),
  /** v0.99.39: preparativos de defensa entre hordas (preparativos.ts) */
  preparativos: PRP.nuevo(),
  mando: MD.nuevo(),
  efectos: {} as FL.Efectos,
  /** v1.2: relación con los imperios NPC (diplomacia, tratados, poder de cada uno). */
  imperios: IM.nuevosImperios(),
  /** v1.2: poblados NPC vencidos que están en tu área de influencia (dan tributo; no son tuyos). */
  influencia: {} as IM.Influencia,
  /** v0.45: caravanas de camino a tu ciudad (nada llega de la nada). */
  transporte: TR.nuevoTransporte(),
  /** v0.27: nivel, equipo, aspecto, héroes y linaje del Rey. */
  reino: H.nuevoRey(),
};
/** true mientras se ve la pantalla de inicio (el mundo se dibuja detrás pero no avanza). */
let enInicio = true;
const cam: Camara = { x: estado.rey.x, y: estado.rey.y, s: 32, W: 0, H: 0 };
/** Cámara de la partida mientras la pantalla de inicio enseña el mundo. */
let camGuardada = { x: cam.x, y: cam.y, s: 32 };
let zoomObjetivo = 32;
const S_MIN = 0.05, S_MAX = 900; // v1.9.2: hasta 900 el Rey ocupa toda la pantalla

// construcción / selección
let colocando: TipoEd | null = null;
/** v0.55: en móvil, la casilla elegida con el dedo (se confirma con ✔ en la barra de abajo). */
let fijoEd: { x: number; y: number } | null = null;
const colocaMovil = () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || innerWidth < 720;
let raton: { x: number; y: number } | null = null; // en casillas
let seleccion: number | 'castillo' | null = null;
let reyMiraIzq = false;

// ---------------- Guardado local ----------------
const CLAVE = 'era-de-las-guerras.v1';
let resumenAusencia = '';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Datos = { t?: number } & Record<string, any>;
/** Clave del guardado local: la del invitado o una por cuenta (copia de la nube por si falla la red). */
const claveLocal = () => (N.cuentaActual() ? `${CLAVE}.${N.cuentaActual()!.uid}` : CLAVE);
function leerLocal(clave: string): Datos | null {
  try { return JSON.parse(localStorage.getItem(clave) ?? 'null'); } catch { return null; }
}
/** Versión del mapa: si cambia, las posiciones guardadas ya no valen. */
const MUNDO = 2;
/**
 * Partida de un mapa anterior: el Rey vuelve al inicio y la ciudad hay que refundarla.
 * Se conservan recursos, bestias, ejército y logros; los edificios se devuelven en recursos.
 */
function mudanza(d: Datos) {
  delete d.rey; delete d.cam;
  if (d.eco?.edificios?.length) {
    for (const b of d.eco.edificios as Edificio[]) {
      const pago: Coste = { ...E.DEF[b.tipo].coste };
      for (let n = 1; n < b.nivel; n++) for (const [r, v] of Object.entries(E.costeMejora(b.tipo, n))) pago[r as Recurso] = (pago[r as Recurso] ?? 0) + (v as number);
      for (const [r, v] of Object.entries(pago)) d.eco.rec[r] = (d.eco.rec[r] ?? 0) + (v as number);
    }
    d.eco.edificios = [];
  }
  if (d.ciudad) resumenAusencia = `El mundo ha cambiado: ${d.ciudad.nombre} se ha disuelto. Funda tu ciudad de nuevo (te devolvemos lo que costaban los edificios).`;
  delete d.ciudad;
  for (const u of d.mil?.unidades ?? []) { u.x = INICIO[0] + 0.5 + (Math.random() - 0.5) * 3; u.y = INICIO[1] + 1.5 + Math.random() * 2; }
  if (d.mil) { d.mil.arrasados = {}; d.mil.nidos = {}; }
}
/** Cada vez que se sube este número, todas las partidas vuelven al momento de fundar el castillo (se conservan las cuentas). */
const EPOCA = 2;
/** v0.99.13: las partidas de antes guardaban las casillas con el ancho viejo (32768): se pasan al nuevo. */
/** v0.99.22: partida de antes del castillo que crece: su tamaño se calcula al primer fotograma (cabe sin pisar nada). */
let tamPendiente = false, huellaAviso = 0;
function migrarClaves(d: Datos) {
  const e = estado.eco, m = (l?: number[]) => l?.map(K.claveVieja);
  e.caminos = m(e.caminos); e.puentes = m(e.puentes); e.calzadas = m(e.calzadas); e.paradas = m(e.paradas);
  e.lineas = e.lineas?.map((l) => l.map(K.claveVieja));
  for (const di of e.distritos ?? []) di.casillas = di.casillas.map(K.claveVieja);
  for (const mu of e.muros ?? []) mu.k = K.claveVieja(mu.k);
  if (Array.isArray(d.talados)) d.talados = (d.talados as [number, number][]).map(([k, t]) => [Math.floor(k / 32768) * M.ANCHO + (k % 32768), t]);
  d.nieblaVieja = 1024;
}
function cargar(d: Datos | null) {
  try {
    if (d && (d.epoca ?? 1) < EPOCA) { resumenAusencia = '🔄 Reinicio del mundo: todos los reinos vuelven al principio. Elige de nuevo dónde fundar tu castillo.'; d = null; }
    if (!d) return;
    if (d.mundo !== MUNDO) mudanza(d);
    if (d.rey) Object.assign(estado.rey, { x: d.rey.x, y: d.rey.y });
    if (d.ciudad) estado.ciudad = { nivel: 1, ...d.ciudad };
    if (estado.ciudad && estado.ciudad.tam === undefined) tamPendiente = true; // v0.99.22: se calcula cuando estén los edificios
    if (d.eco) estado.eco = d.eco;
    if (d.eco && (d.mapaV ?? 1) < 2) migrarClaves(d); // v0.99.13: el mundo es el doble de ancho
    if ((d.mapaV ?? 1) === 2) d.nieblaVieja = 2048; // v0.99.16: la niebla cuenta también el Mar del Poniente
    if (d.cam) { cam.x = d.cam.x; cam.y = d.cam.y; zoomObjetivo = cam.s = d.cam.s; }
    if (d.modo) estado.modo = d.modo;
    if (d.mil) estado.mil = { ...C.nuevoCombate(), ...d.mil, proyectiles: [], captura: null };
    if (d.establo) estado.establo = { ...B.nuevoEstablo(), ...d.establo };
    sincronizarEstablo();
    if (d.logros) Object.assign(estado.logros, d.logros);
    if (d.dip) estado.dip = { rel: {}, asaltos: {}, fundada: 0, ...d.dip };
    estado.imperios = IM.normalizar(d.imperios);
    estado.influencia = d.influencia ?? {};
    estado.transporte = d.transporte ?? TR.nuevoTransporte();
    estado.mochila = d.mochila ?? {};
    estado.z4 = Z4.normalizarZ4(d.z4);
    estado.hielo = RH.normalizarHielo(d.hielo);
    estado.descubierto = d.descubierto ?? {};
    niebla = NB.decodificar(d.niebla);
    if (d.nieblaVieja) niebla = NB.migrar(niebla, typeof d.nieblaVieja === 'number' ? d.nieblaVieja : 1024);
    else if (d.niebla !== undefined && (d.mapaV ?? 1) < 4) niebla = NB.migrarNorte(niebla); // v0.99.149: filas del norte (Z4)
    // partidas de antes de la niebla: lo de alrededor de tu ciudad ya lo conocías
    if (d.niebla === undefined && d.ciudad) NB.descubrir(niebla, d.ciudad.x, d.ciudad.y, 320);
    rehacerMascara();
    estado.sociedad = SO.normalizar(d.sociedad);
    estado.panteon = DIO.normalizarPanteon(d.panteon);
    estado.ofertas = d.ofertas ?? {};
    estado.emerg = EM.normalizar(d.emerg);
    estado.minas = MN.normalizar(d.minas);
    estado.desbloqueado = d.desbloqueado ?? {};
    estado.tutorial = d.tutorial ? { ...TU.nuevoTut(), ...d.tutorial } : (d.ciudad ? { paso: TU.NUCLEO.length, saltado: false, vistos: Object.fromEntries(TU.ORDEN_INTROS.map((i) => [i, 1])) as Record<string, 1> } : TU.nuevoTut());
    migrarDesb = !d.desbloqueado; // partida antigua: se desbloquea lo ya conseguido sin anunciarlo
    // v0.99.10: los avances nuevos que cierran edificios y tropas se regalan si ya los tenías o tu era ya los pasó
    if (d.eco) TC.migrar(estado.eco, E.eraDe(estado.eco), (t) => estado.eco.edificios.some((b) => b.tipo === t) || estado.mil.unidades.some((u) => u.bando === 'rey' && u.tipo === t));
    estado.equipo = MI.normalizarEquipo(d.equipo);
    estado.registro = RG.normalizar(d.registro);
    estado.diario = DR.normalizar(d.diario);
    estado.peticiones = PT.normalizar(d.peticiones);
    estado.pueblo = PB.normalizar(d.pueblo);
    estado.cronica = HO.normalizarCronica(d.cronica);
    estado.noche = NC.normalizar(d.noche);
    estado.reinos = RN.normalizar(d.reinos);
    estado.islas = IS.normalizar(d.islas);
    estado.mazmorras = MZ.normalizar(d.mazmorras);
    estado.edictos = ED.normalizar(d.edictos);
    estado.campanas = CP.normalizar(d.campanas);
    estado.retos = RT.normalizar(d.retos);
    estado.medallas = MDL.normalizar(d.medallas);
    estado.rumbos = RB.normalizar(d.rumbos);
    estado.crisis = CR.normalizar(d.crisis);
    estado.consejeros = CJ.normalizar(d.consejeros);
    estado.traiciones = TRC.normalizar(d.traiciones);
    estado.final = FN.normalizar(d.final);
    if (estado.final.asedio) { estado.final.asedio.lanzada = false; estado.final.asedio.espera = 10; } // las tropas del asedio no se guardan: la fase vuelve a empezar
    estado.traiciones.rebelion = null; // los rebeldes tampoco se guardan
    estado.anales = ANL.normalizar(d.anales);
    estado.preparativos = PRP.normalizar(d.preparativos);
    estado.clanesCaidos = d.clanesCaidos ?? []; HO.ponerCaidos(estado.clanesCaidos);
    estado.mando = MD.normalizar(d.mando);
    estado.efectos = d.efectos ?? {};
    if (d.reino) { const n = H.nuevoRey(); estado.reino = { ...n, ...d.reino, aspecto: { ...n.aspecto, ...d.reino.aspecto }, equipo: { ...n.equipo, ...d.reino.equipo }, linaje: { ...n.linaje, ...d.reino.linaje }, heroes: d.reino.heroes ?? [] }; }
    if (d.talados) M.cargarTalados(d.talados);
    M.cargarRampas(d.rampas); MP.olvidarMascaras(); cacheCamino.clear(); // v0.99.53
    // v0.55: el terreno de los edificios ya hechos (o en obra ya despejada) está limpio; lo que queda, lo despejan los obreros
    for (const b of estado.eco.edificios) if (!b.despejar?.length) for (const [x, y] of M.malezaDe(b.x, b.y)) M.despejar(x, y);
    if (d.guia) estado.guia = { ...G.nuevaGuia(), ...d.guia };
    else if (d.ciudad) G.comprobar(estado.guia, contextoGuia()); // partida de v0.3: saltar sin premio lo ya hecho
    // producción mientras el jugador no estaba (máximo 8 horas)
    if (d.t && estado.ciudad) {
      const ausente = Math.min(8 * 3600, Math.max(0, (Date.now() - d.t) / 1000));
      if (ausente > 30) {
        const antes = { ...estado.eco.rec };
        // mientras no estabas los transportistas siguieron trabajando: lo producido va directo al almacén
        const porteo = estado.eco.porteo; estado.eco.porteo = false;
        for (let t = 0; t < ausente; t += 30) { OB.actualizarObreros(estado.eco, estado.ciudad, Math.min(30, ausente - t)); avanzarCastillo(Math.min(30, ausente - t)); E.simular(estado.eco, estado.ciudad, Math.min(30, ausente - t)); }
        estado.eco.porteo = porteo;
        const gan = E.RECURSOS.map((r) => [r, Math.floor(estado.eco.rec[r] - antes[r])] as const).filter(([, v]) => v > 0);
        if (gan.length) resumenAusencia = 'Mientras no estabas: ' + gan.map(([r, v]) => `+${v} ${E.NOMBRE_RECURSO[r].toLowerCase()}`).join(', ');
      }
    }
  } catch { /* sin almacenamiento */ }
}
function datosPartida() {
  return { v: 2, mapaV: 4, epoca: EPOCA, tutorial: estado.tutorial, mundo: MUNDO, t: Date.now(), rey: { x: estado.rey.x, y: estado.rey.y }, ciudad: estado.ciudad, eco: estado.eco, mil: { ...estado.mil, unidades: estado.mil.unidades.filter((u) => u.bando === 'rey'), proyectiles: [] }, cam: enInicio ? camGuardada : { x: cam.x, y: cam.y, s: zoomObjetivo }, modo: estado.modo, guia: estado.guia, logros: estado.logros, establo: estado.establo, dip: estado.dip, imperios: estado.imperios, influencia: estado.influencia, mochila: estado.mochila, z4: estado.z4, hielo: estado.hielo, descubierto: estado.descubierto, sociedad: estado.sociedad, panteon: estado.panteon, ofertas: estado.ofertas, emerg: estado.emerg, minas: estado.minas, desbloqueado: estado.desbloqueado, equipo: estado.equipo, registro: estado.registro, diario: estado.diario, peticiones: estado.peticiones, pueblo: estado.pueblo, cronica: estado.cronica, noche: estado.noche, reinos: estado.reinos, islas: estado.islas, mando: estado.mando, efectos: estado.efectos, reino: estado.reino, talados: M.taladosLista(), rampas: M.rampasLista(), niebla: NB.codificar(niebla), transporte: estado.transporte,
    // v0.99.34: lo nuevo desde la v0.99.24 también se guarda
    mazmorras: estado.mazmorras, edictos: estado.edictos, clanesCaidos: estado.clanesCaidos, campanas: estado.campanas, retos: estado.retos, medallas: estado.medallas, rumbos: estado.rumbos, crisis: estado.crisis, consejeros: estado.consejeros, anales: estado.anales, preparativos: estado.preparativos, traiciones: estado.traiciones, final: estado.final };
}
/** Guardado tras un cambio importante: local ya y en la nube en 1,5 s. */
function guardar() {
  guardarLocal();
  guardarNubePronto();
}
/** Guardado local (cada 2 s; con cuenta es solo una copia de respaldo de la nube). */
function guardarLocal() {
  if (!listoParaGuardar) return;
  try {
    localStorage.setItem(claveLocal(), JSON.stringify(datosPartida()));
  } catch { /* sin almacenamiento */ }
}

// ---------------- Tiempo real (P2P) ----------------
/** Id estable del jugador: el de su cuenta o uno de invitado guardado en este navegador. */
function miUid() {
  const cu = N.cuentaActual();
  if (cu) return cu.uid;
  try {
    let id = localStorage.getItem(CLAVE + '.id');
    if (!id) { id = 'inv-' + Math.random().toString(36).slice(2, 10); localStorage.setItem(CLAVE + '.id', id); }
    return id;
  } catch { return 'inv-anon'; }
}
function miNombre() {
  const cu = N.cuentaActual();
  if (cu?.nombre) return nombreOfensivo(cu.nombre) ? nombreSustituto(() => 0.37) : cu.nombre;
  try {
    let n = localStorage.getItem(CLAVE + '.nombre');
    if (!n || nombreOfensivo(n)) { n = 'Rey ' + M.nombreProcedural(Math.floor(Math.random() * 1e6), 7, 3); if (nombreOfensivo(n)) n = nombreSustituto(); localStorage.setItem(CLAVE + '.nombre', n); }
    return n;
  } catch { return 'Rey sin nombre'; }
}
const red = new Red(
  () => {
    const c = miCiudadPublica(), mont = B.montura(estado.establo);
    return {
      uid: miUid(), nombre: miNombre(), x: estado.rey.x, y: estado.rey.y, dir: estado.rey.dir, mov: estado.rey.moviendo,
      montura: mont ? mont.especie : null,
      ciudad: c ? { ...c, uid: miUid(), jugador: miNombre() } : null,
      fuerza: miFuerza(), defensa: miDefensa(), fundada: estado.dip.fundada,
    };
  },
  (m) => alMensajeRed(m),
  (e, texto) => alCambioRed(e, texto),
);
function alCambioRed(e: EstadoRed, texto?: string) {
  pintarRed();
  if (texto) avisar(texto, e === 'conectando' ? '' : 'mal');
}
function alMensajeRed(m: Mensaje) {
  if (!m.tipo || m.tipo === 'chat') { avisar(`💬 ${m.nombre}: ${m.texto}`, ''); A.sonar('clic', 0.7); return; }
  if (m.tipo === 'dip') recibirDip(m.de, m.nombre, m.datos as AccionDip);
  if (m.tipo === 'tala' && Array.isArray(m.datos)) { const [x, y] = m.datos as number[]; if (M.talar(x, y)) invalidar(x, y); }
  if (m.tipo === 'jefe-vida' && Array.isArray(m.datos)) {
    const [clave, frac] = m.datos as [string, number];
    if (typeof clave === 'string' && LY.aplicarVidaJefe(estado.mil.unidades, clave, frac, C.vidaMax) && !jefeCompartido.has(clave)) {
      jefeCompartido.add(clave);
      const j = LY.jefeEn(estado.mil.unidades, clave);
      avisar(`⚔ ${m.nombre} también lucha contra el ${j ? LY.NOMBRE_JEFE[j.tipo as LY.Jefe] : 'jefe'}: su vida es compartida, ¡entre los dos!`, 'bien');
    }
  }
  if (m.tipo === 'jefe-muerto' && Array.isArray(m.datos)) {
    const [clave] = m.datos as [string];
    if (typeof clave !== 'string' || !clave.startsWith('jefe:')) return;
    if (!LY.jefeVencidoFuera(estado.mil.unidades, clave) && (estado.mil.arrasados[clave] ?? 0) <= Date.now()) {
      // no estaba peleando: el jefe ha caído igualmente en el mundo compartido (vuelve a la vez para todos)
      estado.mil.arrasados[clave] = Date.now() + LY.REPONER_JEFE;
      avisar(`🐉 ${m.nombre} ha vencido a un jefe del mundo.`);
    }
  }
}
/** v0.40 jefes compartidos: guaridas en las que otro rey también pelea, y lo último que avisé de cada jefe. */
const jefeCompartido = new Set<string>();
const vidaJefeAvisada = new Map<string, number>();
let avisoJefeT = 0;
function compartirJefes(dt: number) {
  if (!red.enLinea) return;
  avisoJefeT -= dt;
  if (avisoJefeT > 0) return;
  avisoJefeT = 0.4;
  for (const u of estado.mil.unidades) {
    if (!u.campamento?.startsWith('jefe:') || !LY.esJefe(u.tipo)) continue;
    const frac = Math.max(0, u.vida / C.vidaMax(u));
    if (LY.avisarVidaJefe(vidaJefeAvisada.get(u.campamento), frac)) { vidaJefeAvisada.set(u.campamento, frac); red.enviar({ tipo: 'jefe-vida', texto: '', datos: [u.campamento, frac] }); }
  }
}
/** v0.26: los árboles talados se comparten con los demás reyes conectados. */
function avisarTala(x: number, y: number) { if (red.enLinea) red.enviar({ tipo: 'tala', texto: '', datos: [x, y] }); }
// ---------------- v0.26: día y noche, estaciones y clima ----------------
const opcionesClima = () => { try { return localStorage.getItem('era.clima') !== 'no'; } catch { return true; } };
$<HTMLInputElement>('op-clima').checked = opcionesClima();
$('op-clima').addEventListener('change', (e) => { try { localStorage.setItem('era.clima', (e.target as HTMLInputElement).checked ? 'si' : 'no'); } catch { /* sin almacenamiento */ } });
// v0.99.131: las cartas de capítulo del modo historia se pueden quitar
/** v0.99.140: la protagonista de la historia activa acompaña al Rey (se puede quitar). */
const opcionAcompana = () => { try { return localStorage.getItem('era.acompana') !== 'no'; } catch { return true; } };
const opcionCartas = () => { try { return localStorage.getItem('era.cartas') !== 'no'; } catch { return true; } };
$<HTMLInputElement>('op-cartas').checked = opcionCartas();
$<HTMLInputElement>('op-acompana').checked = opcionAcompana();
$('op-acompana').addEventListener('change', (e) => { try { localStorage.setItem('era.acompana', (e.target as HTMLInputElement).checked ? 'si' : 'no'); } catch { /* sin almacenamiento */ } });
$('op-cartas').addEventListener('change', (e) => { try { localStorage.setItem('era.cartas', (e.target as HTMLInputElement).checked ? 'si' : 'no'); } catch { /* sin almacenamiento */ } });
$<HTMLInputElement>('op-tercera').checked = (() => { try { return localStorage.getItem('era.tercera') === 'si'; } catch { return false; } })();
$('op-tercera').addEventListener('change', (e) => ponerTercera((e.target as HTMLInputElement).checked)); // v0.83
// v0.96: efectos visuales que se pueden quitar uno a uno
function pintarAjustesVisuales() {
  const caja = $('op-visuales');
  caja.innerHTML = (Object.keys(JG.NOMBRE_AJUSTE) as JG.Ajuste[]).map((a) => `<label class="casilla"><input type="checkbox" data-aj="${a}"${JG.ajustes[a] ? ' checked' : ''} /> ${JG.NOMBRE_AJUSTE[a]}</label>`).join('') +
    '<div class="fila"><button class="mini" data-aj-todo="1">Activar todo</button><button class="mini" data-aj-todo="0">Quitar todo</button></div>';
  document.body.classList.toggle('sin-anim', !JG.ajustes.interfaz);
}
$('op-visuales').addEventListener('change', (e) => { const i = e.target as HTMLInputElement; if (i.dataset.aj) { JG.ponerAjuste(i.dataset.aj as JG.Ajuste, i.checked); pintarAjustesVisuales(); } });
$('op-visuales').addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest('[data-aj-todo]') as HTMLElement | null; if (!b) return; for (const a of Object.keys(JG.NOMBRE_AJUSTE) as JG.Ajuste[]) JG.ponerAjuste(a, b.dataset.ajTodo === '1'); pintarAjustesVisuales(); });
pintarAjustesVisuales();
let tiempoRey: CL.Tiempo = 'despejado', estacionVista = -1, climaT = 0;
/** v1.9: evento de temporada en curso (null = ninguno). */
let avisoLenaT = 0;
let evActual: { ev: EV.EventoEst; hasta: number } | null = null;
/** v0.49: evento global (PvE) activo para todo el mundo. */
let gActual: ReturnType<typeof EG.globalEn> = null;
let gAvisadoProx = 0, gAnunciado = 0;
/** Para las pruebas: forzar el tiempo y la luz. */
const climaForzado: { tiempo?: CL.Tiempo; luz?: number; estacion?: CL.Estacion } = {};
const estAhora = (): CL.Estacion => climaForzado.estacion ?? CL.estacionDe(Date.now());
const FRIOS = new Set<number>([T.TUNDRA, T.GLACIAR, T.CUMBRE]);
function actualizarClima() {
  const t = Date.now();
  if (t - climaT < 1000) return;
  climaT = t;
  const r = estado.rey, c = estado.ciudad;
  tiempoRey = climaForzado.tiempo ?? CL.tiempoEn(r.x, r.y, t, FRIOS.has(M.tipoEn(r.x, r.y)));
  { // eventos de temporada
    const nuevo = EV.eventoEn(t);
    if (nuevo?.ev.id !== evActual?.ev.id) {
      if (nuevo && !enInicio) avisar(`${nuevo.ev.icono} ${nuevo.ev.nombre}: ${nuevo.ev.texto} (10 min)`, 'bien');
      else if (evActual && !enInicio) avisar(`${evActual.ev.icono} Termina: ${evActual.ev.nombre}.`);
    }
    evActual = nuevo;
  }
  { // v0.49: eventos globales
    const g = EG.globalEn(t);
    if (!enInicio && (g?.desde ?? 0) !== gAnunciado) {
      gAnunciado = g?.desde ?? 0;
      if (g) {
        avisar(`${g.ev.icono} EVENTO GLOBAL · ${g.ev.nombre}: ${g.ev.texto} (todo el mundo, ${Math.round(EG.DURACION_G / 60000)} min)`, g.ev.id === 'gran_invasion' || g.ev.id === 'luna_sangre' ? 'mal' : 'bien');
        if (g.ev.id === 'gran_invasion' && estado.ciudad) estado.mil.horda.proxima = Math.min(estado.mil.horda.proxima, 40);
        A.sonar('horda');
      } else if (gActual) avisar(`${gActual.ev.icono} Termina el evento global: ${gActual.ev.nombre}.`);
    }
    gActual = g;
    const eg = $('evento-global');
    eg.hidden = !g || enInicio;
    if (g) { eg.className = g.ev.id === 'gran_invasion' || g.ev.id === 'luna_sangre' ? 'malo' : ''; eg.innerHTML = `${g.ev.icono} <b>${g.ev.nombre}</b> · ${Math.ceil((g.hasta - t) / 60000)} min`; eg.title = `Evento global (todo el mundo a la vez): ${g.ev.texto}`; }
    const px = g ? null : EG.proximoGlobal(t, 2);
    if (px && px.desde - t < 5 * 60 * 1000 && gAvisadoProx !== px.desde && !enInicio) { gAvisadoProx = px.desde; avisar(`${px.ev.icono} Dentro de ${Math.ceil((px.desde - t) / 60000)} min empieza un evento global: ${px.ev.nombre}. ¡Prepárate!`); }
  }
  ponerEstacionMapa(estAhora()); M.ponerHielo(estAhora() === 'invierno'); // v0.99.109: río helado
  if (c && !enInicio && E.sinLena(estado.eco) && t - avisoLenaT > 90000) { avisoLenaT = t; avisar('🥶 ¡Sin madera! Las casas pasan frío y el ánimo cae. Pon más aserraderos o talar leña.', 'mal'); }
  const efe = EV.efectosDe(evActual?.ev ?? null);
  E.ponerEstacion(estAhora() === 'invierno' ? efe.lena * CR.efectos(estado.crisis).lena : 0, efe.oro, efe.felicidad); // v0.99.33: invierno largo
  E.ponerClima((c ? CL.factorComida(t, CL.tiempoEn(c.x, c.y, t, FRIOS.has(M.tipoEn(c.x, c.y)))) : 1) * FL.bonoComida(estado.efectos, t) * efe.comida);
  const ie = CL.indiceEstacion(t);
  if (estacionVista >= 0 && ie !== estacionVista) {
    const est = CL.estacionDe(t);
    invasionDeTemporada(est);
    const EXTRA = { primavera: 'los árboles florecen, brotan flores nuevas y las cosechas suben un 15 %', verano: 'flores de verano, noches de luciérnagas y tiempo despejado', otono: 'las hojas se vuelven naranjas, salen 50 especies de setas y las cosechas suben un 10 %', invierno: 'los ríos se hielan: ¡también los cruzan los enemigos, vigila los vados y los puentes! Nieve en las alturas, las cosechas bajan un 25 % y las casas gastan madera para calentarse' }[est];
    avisar(`${est === 'otono' ? '🍂' : est === 'invierno' ? '❄' : est === 'verano' ? '☀' : '🌸'} Llega ${est === 'otono' ? 'el otoño' : est === 'invierno' ? 'el invierno' : est === 'verano' ? 'el verano' : 'la primavera'}: ${EXTRA}.`, '');

  }
  estacionVista = ie;
  comprobarLogros();
  // música según dónde está el Rey
  const cc = estado.ciudad, dentro = cc && Math.hypot(r.x - cc.x, r.y - cc.y) < cc.radio + 2;
  A.eraMusica(E.eraDe(estado.eco)); // v0.99.43
  { const h = CL.horaDe(t); A.momentoMusica(estado.emerg.aco.ceremoniaFin > Date.now() ? 'fiesta' : h >= 21 || h < 5 ? 'noche' : null); } // v0.99.94
  ambienteNpc(r.x, r.y); // v0.99.128
  A.contextoMusica(estado.mil.navegando ? 'mar' : dentro ? (['primavera', 'otono'].includes(CL.estacionDe(t)) ? 'cosecha' : 'ciudad') : 'campo');
}
/** v0.99.128: ambiente de las ciudades NPC: murmullo de gente cerca y gaviotas junto a los puertos. */
function ambienteNpc(x: number, y: number) {
  if (enCueva || estado.mil.rey.muerto > 0) return;
  let cerca: { c: CN.Ciudad; d: number } | null = null;
  for (const d of imperiosConocidos()) for (const p of IM.poblados(d)) { const dd = Math.hypot(p.x - x, p.y - y); if (dd < 30) { const e = ciudadNpc(p.x, p.y, p.capital ? 'capital' : 'aldea', d.id); if (!cerca || dd < cerca.d) cerca = { c: e.c, d: dd }; } }
  if (x >= M.ANCHO_VIEJO) for (const q of RN.ciudadesEn(x - 30, y - 30, x + 30, y + 30)) { const dd = Math.hypot(q.x - x, q.y - y); if (dd < 30 && !RN.arrasada(estado.reinos, q.clave, Date.now())) { const e = ciudadNpc(q.x, q.y, q.rango, 'reino:' + q.reino); if (!cerca || dd < cerca.d) cerca = { c: e.c, d: dd }; } }
  if (!cerca || cerca.d > cerca.c.R + 6) return;
  const v = Math.max(0.08, 0.35 * (1 - cerca.d / (cerca.c.R + 6)));
  A.sonar('gente', v, 8500);
  if (cerca.c.costa && Math.random() < 0.3) A.sonar('gaviota', v, 6000);
}
/** v0.26b: al cambiar de estación llega una invasión (horda más grande, pronto). */
function invasionDeTemporada(est: CL.Estacion) {
  if (!estado.ciudad) return;
  const h = estado.mil.horda;
  h.proxima = Math.min(h.proxima, 25);
  h.oleada += 2;
  avisar(`⚔ ¡Invasión de ${CL.NOMBRE_ESTACION[est].toLowerCase()}! Una horda más grande de lo normal llega en 25 s.`, 'mal');
}
const gotas: { x: number; y: number; v: number }[] = [];
/** v1.9: partículas de temporada: hojas en otoño, pétalos en primavera, luciérnagas en las noches de verano. */
const partes: { x: number; y: number; v: number; f: number; c: string }[] = [];
const COL_HOJA = ['#e8802a', '#f0c830', '#c83a22', '#d8641e', '#a8a838'], COL_PETALO = ['#f8c8d8', '#ffffff', '#f0a0c0'];
function dibujarParticulasEstacion(luz: number) {
  const est = estAhora(), W = cam.W, H = cam.H;
  const luci = est === 'verano' && (luz < 0.7 || !!evActual?.ev.luciernagas);
  const n = est === 'otono' ? 38 : est === 'primavera' ? 34 : luci ? 32 : 0;
  partes.length = Math.min(partes.length, n);
  if (!n) return;
  while (partes.length < n) partes.push({ x: Math.random() * W, y: Math.random() * H, v: 0.5 + Math.random(), f: Math.random() * 6.28, c: est === 'otono' ? COL_HOJA[(Math.random() * COL_HOJA.length) | 0] : est === 'primavera' ? COL_PETALO[(Math.random() * COL_PETALO.length) | 0] : '#e8ff80' });
  const t = performance.now() / 1000;
  ctx.save();
  for (const q of partes) {
    if (luci) { q.x += Math.sin(t * 0.7 + q.f) * 0.6 * dpr; q.y += Math.cos(t * 0.5 + q.f * 2) * 0.4 * dpr; ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + q.f)); ctx.fillStyle = q.c; ctx.fillRect(q.x, q.y, 3 * dpr, 3 * dpr); ctx.globalAlpha = 0.18; ctx.fillRect(q.x - dpr, q.y - dpr, 5 * dpr, 5 * dpr); }
    else { q.y += (est === 'otono' ? 1.0 : 0.7) * q.v * dpr; q.x += (Math.sin(t * 1.3 + q.f) * 0.9 + 0.5) * q.v * dpr; ctx.globalAlpha = 0.9; ctx.fillStyle = q.c; const z = (est === 'otono' ? 4 : 3) * dpr; ctx.fillRect(q.x, q.y, z, z * 0.7); }
    if (q.y > H + 8) { q.y = -8; q.x = Math.random() * W; }
    if (q.x > W + 8) q.x = -8; else if (q.x < -8) q.x = W + 8;
  }
  ctx.restore();
}
function dibujarClima() {
  const t = Date.now(), luz = luzAhora(), W = cam.W, H = cam.H;
  if (gActual?.ev.tinte) { ctx.fillStyle = gActual.ev.tinte; ctx.fillRect(0, 0, W, H); } // v0.49: tinte del evento global
  if (!opcionesClima()) return;
  const tiempo = tiempoRey;
  if (tiempo === 'lluvia' || tiempo === 'tormenta' || tiempo === 'nieve') {
    const n = tiempo === 'nieve' ? 140 : tiempo === 'tormenta' ? 260 : 170;
    while (gotas.length < n) gotas.push({ x: Math.random() * W, y: Math.random() * H, v: 0.6 + Math.random() * 0.8 });
    gotas.length = n;
    ctx.save();
    if (tiempo === 'nieve') { ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (const g of gotas) { g.y += 1.2 * g.v * dpr; g.x += Math.sin((g.y + g.v * 100) / 40) * 0.5; if (g.y > H) { g.y = -4; g.x = Math.random() * W; } ctx.fillRect(g.x, g.y, 3 * dpr, 3 * dpr); } }
    else { ctx.strokeStyle = 'rgba(200,225,255,0.8)'; ctx.lineWidth = 1.6 * dpr; ctx.beginPath(); for (const g of gotas) { g.y += 9 * g.v * dpr; g.x -= 2 * g.v * dpr; if (g.y > H) { g.y = -10; g.x = Math.random() * W * 1.2; } ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - 3 * dpr, g.y + 13 * dpr); } ctx.stroke(); }
    ctx.restore();
    if (tiempo === 'tormenta' && Math.random() < 0.004) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 0, W, H); }
  }
  if (tiempo === 'despejado' || tiempo === 'niebla') dibujarParticulasEstacion(luz);
  if (tiempo === 'niebla') { ctx.fillStyle = 'rgba(230,235,240,0.28)'; ctx.fillRect(0, 0, W, H); }
  if (tiempo === 'lluvia' || tiempo === 'tormenta') { ctx.fillStyle = 'rgba(30,40,60,0.2)'; ctx.fillRect(0, 0, W, H); }
  if (CL.estacionDe(t) === 'invierno') { ctx.fillStyle = 'rgba(200,220,255,0.07)'; ctx.fillRect(0, 0, W, H); }
  if (luz < 1) { ctx.fillStyle = lunaHoy ? `rgba(60,6,10,${((1 - luz) * 0.55).toFixed(3)})` : `rgba(12,18,48,${((1 - luz) * 0.5).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  if (lunaHoy && luz < 0.6) dibujarLunaRoja(Math.min(1, (0.6 - luz) / 0.3));
  if (luz < 0.85) dibujarLuces(Math.min(1, (0.85 - luz) / 0.35));
}
/** v0.99.26: la luna roja en el cielo (arriba a la derecha) con su halo. */
function dibujarLunaRoja(f: number) {
  const x = cam.W * 0.7, y = cam.H * 0.24, R = Math.min(cam.W, cam.H) * 0.06;
  ctx.save(); ctx.globalAlpha = f;
  const g = ctx.createRadialGradient(x, y, R * 0.6, x, y, R * 3.2); g.addColorStop(0, 'rgba(255,60,40,0.35)'); g.addColorStop(1, 'rgba(255,40,30,0)');
  ctx.fillStyle = g; ctx.fillRect(x - R * 3.2, y - R * 3.2, R * 6.4, R * 6.4);
  ctx.fillStyle = '#c8281e'; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
  ctx.fillStyle = '#9a1a14'; for (const [a, b, r] of [[-0.3, -0.2, 0.22], [0.3, 0.25, 0.16], [0.1, -0.45, 0.1], [-0.35, 0.4, 0.12]]) { ctx.beginPath(); ctx.arc(x + a * R, y + b * R, r * R, 0, 7); ctx.fill(); }
  ctx.restore();
}
/** v0.99: de noche se encienden las casas (unas antes, otras después; de madrugada se van apagando), el castillo,
 *  las tabernas y las forjas. La ciudad se ve habitada desde lejos. */
function dibujarLuces(f: number) {
  if (!estado.ciudad || cam.s < 2) return;
  const s = cam.s, t = performance.now() / 1000, hora = CL.horaDe(Date.now());
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const luz = (x: number, y: number, r: number, a: number, col: string) => {
    const [px, py] = aPantalla(cam, x, y), R = r * s;
    if (px < -R || py < -R || px > cam.W + R || py > cam.H + R) return;
    const g = ctx.createRadialGradient(px, py, 0, px, py, R);
    g.addColorStop(0, `rgba(${col},${(a * f).toFixed(3)})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(px - R, py - R, 2 * R, 2 * R);
  };
  const c = estado.ciudad;
  luz(c.x, c.y + 0.5, 4, 0.35, '255,190,90');
  for (const b of estado.eco.edificios) {
    if (b.obra > 0) continue;
    const parp = 0.85 + 0.15 * Math.sin(t * 7 + b.id * 3.1) * Math.sin(t * 3.3 + b.id);
    if (b.tipo === 'farola') { // v0.99.11: alumbran de verdad (el círculo es su radio jugable)
      const era = E.eraDe(estado.eco), r = ME.valorEra('farola', era) + 0.5 * (b.nivel - 1);
      luz(b.x + 1, b.y + 0.4, r, 0.42 * (era === 1 ? parp : 1), ['255,150,60', '255,200,110', '255,228,160', '255,245,225', '110,205,255'][era - 1]);
      continue;
    }
    if (b.tipo === 'casa') {
      const apaga = (b.id * 7919) % 6; // cada casa se acuesta a una hora (de 22 a 3)
      const despierta = hora >= 17 || hora < 1 + apaga * 0.5 || (hora >= 5.5 && hora < 8);
      if (despierta) { luz(b.x + 1, b.y + 1.3, 1.6, 0.3 * parp, '255,200,110'); if (s >= 8) { const [wx, wy] = aPantalla(cam, b.x + 1, b.y + 1.35); ctx.fillStyle = `rgba(255,210,120,${(0.8 * f * parp).toFixed(2)})`; ctx.fillRect(Math.round(wx - 0.28 * s), Math.round(wy - 0.15 * s), Math.max(2, Math.round(0.16 * s)), Math.max(2, Math.round(0.16 * s))); ctx.fillRect(Math.round(wx + 0.12 * s), Math.round(wy - 0.15 * s), Math.max(2, Math.round(0.16 * s)), Math.max(2, Math.round(0.16 * s))); } }
    } else if (['taberna', 'plaza', 'teatro', 'mercado', 'templo'].includes(b.tipo)) luz(b.x + 1, b.y + 1.4, 2.8, 0.4 * parp, '255,180,80');
    else if (['herreria', 'forja', 'fundicion', 'aceria', 'latoneria', 'fabrica'].includes(b.tipo)) luz(b.x + 1, b.y + 1.5, 2.2, 0.45 * parp, '255,120,40');
    else if (b.tipo === 'torre' || b.tipo === 'cuartel') luz(b.x + 1, b.y + 0.8, 1.8, 0.35 * parp, '255,170,70');
    else if (E.eraDe(estado.eco) >= 5) luz(b.x + 1, b.y + 1, 1.5, 0.25, '120,210,255'); // éter
  }
  ctx.restore();
}

// ---------------- Diplomacia y guerra ----------------
const relacionCon = (uid: string): Relacion => estado.dip.rel[uid] ?? 'paz';
const jugadorPorPeer = (id: string) => red.lista().find((o) => o.id === id);
/** Fuerza de asalto: el Rey (si está vivo) y las tropas que le acompañan. */
function miFuerza() {
  const r = estado.rey, m = estado.mil;
  const cerca = m.unidades.filter((u) => u.bando === 'rey' && Math.hypot(u.x - r.x, u.y - r.y) < 14);
  const asedio = cerca.filter((u) => C.DEFU[u.tipo].asedio).reduce((a, u) => a + D.fuerzaDe([u]) * (C.DEFU[u.tipo].asedio! - 1), 0);
  const pvp = cerca.reduce((a, u) => a + D.fuerzaDe([u]) * ((C.DEFU[u.tipo].pvp ?? 1) - 1), 0); // v0.99.21: tropas de asalto
  return Math.round((D.fuerzaDe(cerca) + asedio + pvp) * AX.multPvpAtaque(estado.eco)) + (m.rey.muerto > 0 ? 0 : D.fuerzaRey(m.rey.vida, C.REY.ataque + m.reyExtra.ataque));
}
/** Defensa de mi ciudad: castillo, torres y tropas que se quedan defendiendo. */
/** v0.86: si mi ciudad es la capital de mi alianza, defensa extra según los miembros. */
function defensaCapitalMia() { const yo = miMiembro(), al = capitalDeAlianza(yo?.uid ?? ''); return al ? GR.defensaCapital(miembros.filter((m) => m.alianza === al.id).length) : 0; }
function miDefensa() {
  const c = estado.ciudad;
  if (!c) return 0;
  const torres = estado.eco.edificios.filter((b) => b.tipo === 'torre' && b.obra <= 0);
  const guardia = estado.mil.unidades.filter((u) => u.bando === 'rey' && Math.hypot(u.x - c.x, u.y - c.y) < c.radio + 2);
  const canones = estado.eco.edificios.filter((b) => b.tipo === 'canon' && b.obra <= 0).reduce((a, b) => a + 30 * b.nivel, 0);
  const torresEra = torres.length * ME.defensaTorreEra(E.eraDe(estado.eco));
  const trampas = estado.eco.edificios.filter((b) => (b.tipo === 'trampa' || b.tipo === 'ballesta' || b.tipo === 'foso') && b.obra <= 0).reduce((a, b) => a + (b.tipo === 'ballesta' ? 20 : b.tipo === 'foso' ? 6 : 8) * b.nivel, 0);
  const ganado = E.ganaderiaDe(estado.eco).defensa;
  const reloj = estado.eco.edificios.some((b) => b.tipo === 'reloj' && b.obra <= 0) ? 100 : 0;
  return Math.round((D.defensaCiudad(E.tierCastillo(c.nivel), torres.length, torres.reduce((a, b) => a + b.nivel, 0)) + canones + trampas + torresEra + ganado + IM.defensaAliados(estado.imperios, c.nivel) + reloj + E.defensaMuralla(estado.eco) + FC.defensa(estado.eco.tren) + E.defensaMaravillas(estado.eco) + MV.defensaExtra(estado.eco) + defensaCapitalMia() + Math.round(SO.suma(estado.sociedad, 'defensa'))) * E.bonoAtaque(estado.eco) * AX.multPvpDefensa(estado.eco)) + D.fuerzaDe(guardia);
}
function enviarDip(o: Jugador, acc: AccionDip) {
  red.enviar({ tipo: 'dip', para: o.id, texto: '', datos: acc });
}
function cambiarRelacion(uid: string, a: AccionDip['a']) {
  estado.dip.rel[uid] = D.relacionTras(relacionCon(uid), a);
  firmaReinos = '';
  guardar();
}
let propuesta: { o: Jugador; tipo: 'alianza' | 'paz' } | null = null;
function recibirDip(de: string, nombre: string, acc: AccionDip) {
  const o = jugadorPorPeer(de);
  if (!o || !acc) return;
  switch (acc.a) {
    case 'proponer-alianza':
    case 'proponer-paz':
      propuesta = { o, tipo: acc.a === 'proponer-alianza' ? 'alianza' : 'paz' };
      $('prop-texto').textContent = acc.a === 'proponer-alianza'
        ? `${nombre} te propone una ALIANZA: no podréis atacaros y os veréis en verde.`
        : `${nombre} te propone FIRMAR LA PAZ y acabar la guerra.`;
      $('dlg-propuesta').hidden = false;
      A.sonar('objetivo');
      break;
    case 'aceptar-alianza': cambiarRelacion(o.uid, acc.a); avisar(`¡${nombre} acepta la alianza!`, 'bien'); A.sonar('victoria', 0.6); break;
    case 'rechazar-alianza': avisar(`${nombre} rechaza tu alianza.`, ''); break;
    case 'romper-alianza': cambiarRelacion(o.uid, acc.a); avisar(`${nombre} rompe vuestra alianza.`, 'mal'); break;
    case 'declarar-guerra': cambiarRelacion(o.uid, acc.a); avisar(`⚔ ¡${nombre} te declara la GUERRA! Ten tu ciudad defendida.`, 'mal'); A.sonar('horda', 0.8); break;
    case 'aceptar-paz': cambiarRelacion(o.uid, acc.a); avisar(`${nombre} firma la paz contigo.`, 'bien'); break;
    case 'rechazar-paz': avisar(`${nombre} rechaza la paz: la guerra sigue.`, 'mal'); break;
    case 'regalo': {
      // v0.45: el regalo viaja en caravana desde la ciudad de quien lo manda
      const carga: TR.Carga = {};
      for (const r of E.RECURSOS) { const v = Math.max(0, Math.floor(acc.rec[r] ?? 0)); if (v) carga[r] = v; }
      const viaje = estado.ciudad ? caravanaHacia(nombre, o.ciudad ?? { x: o.vx, y: o.vy }, carga) : null;
      if (!viaje) { for (const r of E.RECURSOS) estado.eco.rec[r] += carga[r] ?? 0; }
      avisar(`🎁 ${nombre} te regala ${textoRec(acc.rec)}${viaje ? ` · la caravana llega en ${tiempoTexto(viaje.dur)}` : ''}`, 'bien');
      A.sonar('monedas');
      guardar();
      break;
    }
    case 'asalto': defenderAsalto(o, acc.fuerza, acc.id); break;
    case 'resultado-asalto': {
      if (acc.exito) {
        for (const r of E.RECURSOS) estado.eco.rec[r] += Math.max(0, Math.floor(acc.botin[r] ?? 0));
        avisar(`⚔ ¡Asalto victorioso contra ${nombre}! Botín: ${textoRec(acc.botin) || 'nada'}`, 'bien');
        A.sonar('victoria');
      } else { avisar(`⚔ El asalto contra ${nombre} ha fracasado: ${acc.texto}`, 'mal'); A.sonar('derrota', 0.7); }
      guardar();
      break;
    }
  }
}
const textoRec = (r: Partial<Record<Recurso, number>>) => E.RECURSOS.filter((k) => r[k]).map((k) => `${r[k]} ${E.NOMBRE_RECURSO[k].toLowerCase()}`).join(', ');
/** Soy el defensor: decido yo el resultado con mi defensa real y pago yo el botín. */
function defenderAsalto(o: Jugador, fuerza: number, id: string) {
  const c = estado.ciudad;
  const responder = (exito: boolean, botin: Partial<Record<Recurso, number>>, texto: string) => enviarDip(o, { a: 'resultado-asalto', id, exito, botin, texto });
  if (!c) return responder(false, {}, 'ese rey ya no tiene ciudad.');
  if (relacionCon(o.uid) !== 'guerra') return responder(false, {}, 'no estáis en guerra.');
  if (Date.now() - estado.dip.fundada < D.PROTECCION_NOVATO) return responder(false, {}, 'su ciudad aún está protegida.');
  if (estado.retos.reglas.length) return responder(false, {}, 'juega en modo reto: está fuera de la guerra entre jugadores.'); // v0.99.37
  const def = miDefensa();
  const r = D.resolverAsalto(Math.max(0, Math.min(5000, fuerza)), def);
  if (!r.exito) {
    avisar(`🛡 ¡Has rechazado el asalto de ${o.nombre}! (defensa ${def} contra ${fuerza})`, 'bien');
    A.sonar('victoria', 0.7);
    return responder(false, {}, `sus defensas (${def}) han aguantado tu ataque (${fuerza}).`);
  }
  const botin = D.botinDe(estado.eco.rec, r.fraccion);
  for (const k of E.RECURSOS) estado.eco.rec[k] -= botin[k] ?? 0;
  avisar(`⚔ ${o.nombre} ha saqueado tu ciudad: pierdes ${textoRec(botin)}. Refuerza tus defensas.`, 'mal');
  A.sonar('derrota', 0.8);
  guardar();
  responder(true, botin, '');
}
function asaltar(o: Jugador) {
  const no = motivoNoAsaltar(o);
  if (no) return avisar(no, 'mal');
  estado.dip.asaltos[o.uid] = Date.now();
  enviarDip(o, { a: 'asalto', fuerza: miFuerza(), id: Math.random().toString(36).slice(2) });
  avisar(`⚔ ¡Tus tropas asaltan la ciudad de ${o.nombre}!`, '');
  A.sonar('horda', 0.6);
  firmaReinos = '';
  guardar();
}
function motivoNoAsaltar(o: Jugador) {
  if (estado.retos.reglas.length) return RETO_SIN_PVP;
  if (mismaAlianza(o.uid)) return '🛡 Es de tu alianza: no podéis asaltaros (antes tendría que salir de ella).';
  if (!o.ciudad) return `${o.nombre} aún no tiene ciudad.`;
  return D.motivoNoAsalto({
    relacion: relacionCon(o.uid), enLinea: red.lista().some((x) => x.id === o.id),
    distancia: Math.hypot(o.ciudad.x - estado.rey.x, o.ciudad.y - estado.rey.y), radio: o.ciudad.radio,
    ultimoAsalto: estado.dip.asaltos[o.uid] ?? 0, fundada: o.fundada ?? 0, ahora: Date.now(), fuerza: miFuerza(),
  });
}

// ventana de reinos
// ---------------- v0.19: PvP con reinos SIN CONEXIÓN, buzón y clasificación ----------------
type Pestana = 'conectados' | 'mundo' | 'tratados' | 'alianza' | 'temporada' | 'ranking' | 'buzon';
let pestanaReinos: Pestana = 'conectados';
let buzon: N.Carta[] = [];
let buzonT = -1e9, buzonLeyendo = false, asaltando = false;
const ICONO_CARTA: Record<N.Carta['tipo'], string> = { mensaje: '✉', asalto: '⚔', defensa: '🛡', sistema: '📜' };
function cambiarPestana(p: Pestana) {
  pestanaReinos = p;
  for (const b of document.querySelectorAll<HTMLElement>('#reinos-pestanas [data-pest]')) b.classList.toggle('activa', b.dataset.pest === p);
  $('reinos-lista').hidden = p !== 'conectados';
  $('reinos-mundo').hidden = p !== 'mundo';
  $('reinos-ranking').hidden = p !== 'ranking';
  $('reinos-buzon').hidden = p !== 'buzon';
  $('reinos-tratados').hidden = p !== 'tratados';
  $('reinos-alianza').hidden = p !== 'alianza';
  $('reinos-temporada').hidden = p !== 'temporada';
  if (p === 'temporada') void refrescarAlianzas().then(refrescarRankingTemporada);
  if (p === 'tratados') void refrescarTratados();
  if (p === 'alianza') void refrescarVecinas().then(refrescarAlianzas).then(refrescarChatAlianza);
  $('reinos-intro').hidden = p !== 'conectados';
  ($('dlg-reinos').querySelector('.chat') as HTMLElement).hidden = p !== 'conectados';
  firmaReinos = '';
  if (p === 'mundo' || p === 'ranking') void refrescarVecinas().then(() => { firmaReinos = ''; });
  if (p === 'buzon') void refrescarBuzon().then(() => marcarLeidas());
  pintarReinos();
}
$('reinos-pestanas').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-pest]');
  if (b) cambiarPestana(b.dataset.pest as Pestana);
});
const haceCuanto = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? 'ahora' : m < 60 ? `hace ${m} min` : m < 48 * 60 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`;
};
/** v0.99.37: el modo reto saca al reino del PvP (sus reglas lo debilitan a propósito: no sería justo que lo saquearan,
 *  y tampoco que él saquee sin arriesgar nada). Se vuelve al PvP abandonando el reto. */
const RETO_SIN_PVP = '🎯 Juegas en modo reto: estás fuera de la guerra entre jugadores (ni asaltas ni te asaltan). Abandona el reto en el panel del Rey para volver.';
function motivoNoAsaltarLejano(c: CiudadPublica, incursion = false) {
  if (estado.retos.reglas.length) return RETO_SIN_PVP;
  if (c.reto) return '🎯 Ese reino juega en modo reto: está fuera de la guerra entre jugadores.';
  if (mismaAlianza(c.uid)) return '🛡 Es de tu alianza: no podéis asaltaros (antes tendría que salir de ella).';
  if (noAgresionCon(c.uid)) return 'Es tu aliado: tenéis un tratado de no agresión.';
  if (red.lista().some((o) => o.uid === c.uid)) return 'Está conectado: asáltalo desde la pestaña «Conectados» (hay que declarar la guerra).';
  return D.motivoNoAsaltoLejano({
    aliado: relacionCon(c.uid) === 'alianza' || noAgresionCon(c.uid) || mismaAlianza(c.uid), distancia: Math.hypot(c.x - estado.rey.x, c.y - estado.rey.y), radio: c.radio,
    fuerza: miFuerza(), misPuntos: misPuntos(), susPuntos: c.puntos ?? 0, tregua: c.tregua ?? 0, fundada: c.fundada ?? 0,
    ultimoAsalto: (incursion ? estado.dip.incursiones?.[c.uid] : estado.dip.asaltos[c.uid]) ?? 0, ahora: Date.now(), tengoCiudad: !!estado.ciudad, incursion,
  });
}
function firmaPestana() {
  if (pestanaReinos === 'mundo') return 'm' + tratados.length + vecinas.map((c) => c.uid + (motivoNoAsaltarLejano(c) ?? '') + (motivoNoAsaltarLejano(c, true) ?? '') + (c.puntos ?? 0)).join('|') + Math.round(estado.rey.x / 8) + Math.round(estado.rey.y / 8);
  if (pestanaReinos === 'tratados') return 't' + tratados.map((t) => t.id + t.estado).join('|') + vecinas.length;
  if (pestanaReinos === 'alianza') return firmaAlianza();
  if (pestanaReinos === 'temporada') return 'tp' + rankingT.map((j) => j.uid + j.puntos).join('|') + (estado.logros.temporada?.puntos ?? 0) + miembros.length;
  if (pestanaReinos === 'ranking') return 'r' + vecinas.map((c) => c.uid + (c.puntos ?? 0)).join('|') + misPuntos();
  return 'b' + buzon.map((c) => c.id + (c.leido ? 'l' : '')).join('|') + buzonLeyendo;
}
function pintarPestanaExtra() {
  if (!N.nubeConfigurada || !N.cuentaActual()) {
    const el = $(pestanaReinos === 'mundo' ? 'reinos-mundo' : pestanaReinos === 'ranking' ? 'reinos-ranking' : pestanaReinos === 'tratados' ? 'reinos-tratados' : pestanaReinos === 'alianza' ? 'reinos-alianza' : pestanaReinos === 'temporada' ? 'reinos-temporada' : 'reinos-buzon');
    el.innerHTML = '<p class="vacio">Necesitas una cuenta con la nube para ver los reinos del mundo, la clasificación y el buzón.</p>';
    return;
  }
  if (pestanaReinos === 'alianza') { pintarAlianza(); return; }
  if (pestanaReinos === 'temporada') { pintarTemporada(); return; }
  if (pestanaReinos === 'mundo') {
    const r = estado.rey;
    const lista = [...vecinas].sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y)).slice(0, 30);
    $('reinos-mundo').innerHTML = !vecinasCargadas ? '<p class="vacio">Cargando los reinos del mundo…</p>'
      : !lista.length ? '<p class="vacio">Todavía no hay más reinos en el mundo.</p>'
      : `<p class="consejo">Puedes asaltar a reyes que NO estén conectados: lleva tu ejército a su territorio. Defienden su castillo, sus torres y las tropas que dejaron defendiendo. Tras un saqueo tienen 2 h de tregua, y no puedes asaltar a quien tenga menos de la mitad de tus puntos. La 🏹 incursión es un golpe rápido a sus afueras: basta un puñado de soldados, solo pelea contra la mitad de sus defensas y se lleva poco, pero no le da tregua y puedes repetirla cada 3 min.</p>`
      + lista.map((c) => {
        const no = motivoNoAsaltarLejano(c), dist = Math.round(Math.hypot(c.x - r.x, c.y - r.y)), rel = relacionCon(c.uid);
        const tregua = (c.tregua ?? 0) > Date.now() ? ` · 🕊 tregua ${Math.ceil(((c.tregua ?? 0) - Date.now()) / 60000)} min` : '' + (c.reto ? ' · 🎯 en modo reto' : '');
        const enLinea = red.lista().some((o) => o.uid === c.uid) ? ' · <span class="en-linea">conectado</span>' : '';
        return `<div class="reino-fila rel-${rel}">
          <div class="quien"><b>${esc(etiquetaDe(c.uid) + c.jugador)}</b><span class="rel">${mismaAlianza(c.uid) ? '🛡 Tu alianza' : D.NOMBRE_RELACION[rel]}</span></div>
          <div class="datos">${esc(c.nombre)} · nv ${c.nivel} · era ${c.era ?? 1} · <b>${c.puntos ?? 0}</b> puntos · defensa ${E.defensaVista(estado.eco, c.defensa ?? 20)} · a ${dist} casillas${tregua}${enLinea}</div>
          ${no ? `<div class="motivo">${esc(no)}</div>` : ''}
          ${informeEspiaHtml(c.uid)}
          <div class="acciones-dip">
            <button class="mini primario" data-mundo="asaltar" data-uid="${c.uid}" data-test="mundo-asaltar" ${no || asaltando ? `disabled title="${esc(no ?? 'Asaltando…')}"` : ''}>⚔ Asaltar</button>
            ${(() => { const ni = motivoNoAsaltarLejano(c, true); return `<button class="mini" data-mundo="incursion" data-uid="${c.uid}" title="${esc(ni ?? 'Golpe rápido: poco ejército, poco botín (4-8 %), sin tregua para él. Cada 3 min.')}" ${ni || asaltando ? 'disabled' : ''}>🏹 Incursión</button>`; })()}
            <button class="mini" data-mundo="ir" data-uid="${c.uid}">Ir a verlo</button>
            <button class="mini" data-mundo="espiar" data-uid="${c.uid}" data-test="mundo-espiar">🕵 Espiar (${SP.COSTE_ESPIA} oro)</button>
            <button class="mini" data-mundo="sabotear" data-uid="${c.uid}" data-test="mundo-sabotear">💣 Sabotear (${SP.COSTE_SABOTAJE} oro)</button>
          </div>
          <div class="regalo"><input type="text" maxlength="300" placeholder="Mensaje para ${esc(c.jugador)}…" data-msg="${c.uid}" /><button class="mini" data-mundo="mensaje" data-uid="${c.uid}" data-test="mundo-mensaje">✉ Enviar</button></div>
          <div class="regalo"><select data-car-r>${opcionesRecurso()}</select><input type="number" min="1" step="50" value="200" data-car-v /><button class="mini" data-mundo="caravana" data-uid="${c.uid}" data-test="mundo-caravana">🐪 Enviar caravana</button></div>
          <div class="regalo"><select data-trat><option value="no-agresion">📜 No agresión</option><option value="tributo-yo">💰 Ofrecer tributo</option><option value="tributo-el">💰 Pedir tributo</option></select><input type="number" min="1" max="500" value="20" title="Cantidad por hora (tributo)" data-trat-v /><select data-trat-r>${opcionesRecurso()}</select><button class="mini" data-mundo="tratado" data-uid="${c.uid}" data-test="mundo-tratado">Proponer</button></div>
        </div>`;
      }).join('');
    return;
  }
  if (pestanaReinos === 'tratados') return pintarTratados();
  if (pestanaReinos === 'ranking') {
    const yo = N.cuentaActual()!;
    const filas = [...vecinas.map((c) => ({ uid: c.uid, rey: c.jugador, ciudad: c.nombre, era: c.era ?? 1, puntos: c.puntos ?? 0 })),
      ...(estado.ciudad ? [{ uid: yo.uid, rey: yo.nombre, ciudad: estado.ciudad.nombre, era: E.eraDe(estado.eco), puntos: misPuntos() }] : [])]
      .sort((a, b) => b.puntos - a.puntos);
    const pos = filas.findIndex((f) => f.uid === yo.uid);
    $('reinos-ranking').innerHTML = `<p class="consejo">Puntos: 10 por nivel de cada edificio, 50 por nivel del castillo, 250 por era y 1 por habitante.${pos >= 0 ? ` Vas <b>${pos + 1}.º</b> de ${filas.length}.` : ''}</p>
      <table class="clasif"><tr><th>#</th><th>Rey</th><th>Ciudad</th><th>Era</th><th>Puntos</th></tr>
      ${filas.slice(0, 50).map((f, i) => `<tr class="${f.uid === yo.uid ? 'yo' : ''}"><td>${i + 1}</td><td>${esc(f.rey)}</td><td>${esc(f.ciudad)}</td><td>${f.era}</td><td><b>${f.puntos}</b></td></tr>`).join('')}</table>`;
    return;
  }
  $('reinos-buzon').innerHTML = !buzon.length ? `<p class="vacio">${buzonLeyendo ? 'Abriendo el buzón…' : 'El buzón está vacío. Aquí llegan los informes de batalla y los mensajes de otros reyes.'}</p>`
    : buzon.map((c) => {
      const d = c.datos as { exito?: boolean; botin?: Record<string, number>; perdidas?: Record<string, number>; fuerza?: number; defensa?: number };
      const rec = c.tipo === 'asalto' ? d.botin : c.tipo === 'defensa' ? d.perdidas : null;
      const detalle = c.tipo === 'asalto' || c.tipo === 'defensa'
        ? `<div class="datos">Fuerza ${d.fuerza ?? '?'} contra defensa ${d.defensa ?? '?'}${rec && Object.keys(rec).length ? ` · ${c.tipo === 'asalto' ? 'Botín' : 'Perdido'}: ${esc(textoRec(rec as Partial<Record<Recurso, number>>))}` : ''}</div>` : '';
      return `<div class="carta ${c.leido ? '' : 'nueva'} tipo-${c.tipo}">
        <div class="quien"><b>${ICONO_CARTA[c.tipo]} ${esc(c.titulo)}</b><span class="rel">${haceCuanto(c.creado)}</span></div>
        <div class="texto">${c.tipo === 'mensaje' ? `<i>${esc(c.deNombre)}:</i> ` : ''}${esc(c.texto)}</div>${detalle}
        <div class="acciones-dip">${c.de ? `<input type="text" maxlength="300" placeholder="Responder a ${esc(c.deNombre)}…" data-msg="${c.de}" /><button class="mini" data-mundo="mensaje" data-uid="${c.de}">✉ Responder</button>` : ''}<button class="mini" data-mundo="borrar" data-id="${c.id}">Borrar</button></div>
      </div>`;
    }).join('');
}
$('dlg-reinos').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-mundo]');
  if (!b || b.disabled) return;
  const a = b.dataset.mundo!, uid = b.dataset.uid ?? '';
  if (a === 'asaltar' || a === 'incursion') { const c = vecinas.find((v) => v.uid === uid); if (c) void asaltarLejano(c, a === 'incursion'); return; }
  if (a === 'ir') { const c = vecinas.find((v) => v.uid === uid); cerrarReinos(); if (!c || !camaraLibre()) return; cam.x = c.x; cam.y = c.y; if (zoomObjetivo < 10) zoomObjetivo = 24; return; }
  if (a === 'sabotear') { const c = vecinas.find((v) => v.uid === uid); if (c) void enviarSaboteador(c); return; }
  if (a === 'espiar') { const c = vecinas.find((v) => v.uid === uid); if (c) enviarEspia(c); return; }
  if (a === 'mensaje') {
    const inp = b.parentElement!.querySelector<HTMLInputElement>(`[data-msg="${uid}"]`);
    const texto = (inp?.value ?? '').trim();
    if (!texto) return avisar('Escribe el mensaje primero.');
    if (nombreOfensivo(texto)) return avisar('Ese mensaje tiene palabras no permitidas.', 'mal');
    void N.enviarMensaje(uid, 'Mensaje de ' + (N.cuentaActual()?.nombre ?? 'un rey'), texto).then((err) => {
      if (err) return avisar(D.textoErrorAsalto(err), 'mal');
      if (inp) inp.value = '';
      avisar('✉ Mensaje enviado.', 'bien');
    });
    return;
  }
  if (a === 'borrar') { const id = Number(b.dataset.id); buzon = buzon.filter((c) => c.id !== id); firmaReinos = ''; void N.borrarCarta(id); }
});
/** v1.0.0-rc.5: espionaje. Cuesta oro; si sale bien, enseña el reino con detalle durante 10 min. */
function informeEspiaHtml(uid: string) {
  const i = informesEspia.get(uid);
  if (!SP.informeVigente(i, Date.now())) return '';
  const nombres = Object.entries(i!.edificios).map(([t, n]) => `${n}× ${esc(E.DEF[t as E.TipoEd]?.nombre ?? t)}`).join(', ');
  return `<div class="datos">🕵 <b>Informe del espía</b> (${Math.ceil((i!.hasta - Date.now()) / 60000)} min): defensa <b>${i!.defensa}</b> · era ${i!.era} · nv ${i!.nivel} · a la vista: ${esc(textoRec(i!.riqueza as Partial<Record<Recurso, number>>) || 'nada')} · edificios: ${nombres || 'ninguno'}</div>`;
}
async function enviarSaboteador(c: CiudadPublica) {
  if (mismaAlianza(c.uid)) return avisar('Sois de la misma alianza: no puedes sabotearle.', 'mal');
  if (!E.puedePagar(estado.eco, { oro: SP.COSTE_SABOTAJE })) return avisar(`Un saboteador cuesta ${SP.COSTE_SABOTAJE} de oro.`, 'mal');
  const r = await N.sabotear(c.uid);
  if (!r.ok) return avisar(D.textoErrorAsalto(r.error), 'mal');
  E.pagar(estado.eco, { oro: SP.COSTE_SABOTAJE });
  if (relacionCon(c.uid) !== 'guerra') cambiarRelacion(c.uid, 'declarar-guerra');
  guardar();
  avisar(`💣 Tu saboteador ha golpeado los almacenes de ${c.nombre}: pierde hasta ${r.data} de oro.`, 'bien');
}
function enviarEspia(c: CiudadPublica) {
  const ahora = Date.now();
  const espera = SP.esperaRestante(espiadoT.get(c.uid), ahora);
  if (espera > 0) return avisar(`Tu espía aún descansa: ${Math.ceil(espera / 60)} min.`, 'mal');
  if (!E.pagar(estado.eco, { oro: SP.COSTE_ESPIA })) return avisar(`Un espía cuesta ${SP.COSTE_ESPIA} de oro.`, 'mal');
  espiadoT.set(c.uid, ahora);
  const inf = SP.espiar(c, E.tieneEmbajada(estado.eco), ahora, Math.random());
  firmaReinos = '';
  if (!inf) return avisar(`🕵 Tu espía fue descubierto en ${c.nombre}. Pierdes el oro.`, 'mal');
  informesEspia.set(c.uid, inf);
  avisar(`🕵 Tu espía vuelve de ${c.nombre} con un informe.`, 'bien');
}
/** Asalto a un reino sin conexión: el servidor decide con su defensa publicada y paga el botín. */
async function asaltarLejano(c: CiudadPublica, incursion = false) {
  const no = motivoNoAsaltarLejano(c, incursion);
  if (no) return avisar(no, 'mal');
  asaltando = true; firmaReinos = '';
  avisar(incursion ? `🏹 ¡Incursión rápida en las afueras de ${c.nombre}!` : `⚔ ¡Tus tropas asaltan ${c.nombre}!`);
  A.sonar('horda', 0.6);
  try {
    const r = await N.asaltar(c.uid, miFuerza(), incursion);
    if (!r.ok) return avisar(D.textoErrorAsalto(r.error), 'mal');
    if (incursion) (estado.dip.incursiones ??= {})[c.uid] = Date.now(); else estado.dip.asaltos[c.uid] = Date.now();
    if (relacionCon(c.uid) !== 'guerra') cambiarRelacion(c.uid, 'declarar-guerra');
    if (r.exito) {
      for (const k of E.RECURSOS) estado.eco.rec[k] += Math.max(0, Math.floor(r.botin[k] ?? 0));
      avisar(`⚔ ¡Victoria! Has saqueado ${c.nombre}: ${textoRec(r.botin as Partial<Record<Recurso, number>>) || 'no tenían nada'}`, 'bien');
      A.sonar('victoria');
    } else {
      avisar(`✘ Las defensas de ${c.nombre} (${r.defensa}) han rechazado a tus tropas.`, 'mal');
      A.sonar('derrota', 0.7);
    }
    guardar();
    void refrescarVecinas();
    void refrescarBuzon();
  } finally { asaltando = false; firmaReinos = ''; }
}
/** Lee el buzón y cobra las pérdidas de los asaltos sufridos mientras no estaba (una sola vez cada uno). */
let lecturaBuzon: Promise<void> | null = null;
function refrescarBuzon(): Promise<void> {
  if (lecturaBuzon) return lecturaBuzon;
  lecturaBuzon = leerYCobrarBuzon().finally(() => { lecturaBuzon = null; });
  return lecturaBuzon;
}
async function leerYCobrarBuzon() {
  if (!N.cuentaActual() || nubeCaida) return;
  buzonT = performance.now();
  buzonLeyendo = true;
  try {
    const l = await N.leerBuzon();
    if (!l) return;
    buzon = l;
    const pend = l.filter((c) => c.tipo === 'defensa' && !c.aplicado);
    if (pend.length) {
      let total: Partial<Record<Recurso, number>> = {};
      for (const c of pend) {
        const d = c.datos as { exito?: boolean; perdidas?: Record<string, number> };
        if (c.de && relacionCon(c.de) !== 'guerra') estado.dip.rel[c.de] = 'guerra';
        if (!d.exito) continue;
        for (const k of E.RECURSOS) {
          const v = Math.max(0, Math.floor(d.perdidas?.[k] ?? 0));
          if (!v) continue;
          const quita = Math.min(v, estado.eco.rec[k]);
          estado.eco.rec[k] -= quita;
          total = { ...total, [k]: (total[k] ?? 0) + quita };
        }
      }
      await N.marcarCartas(pend.map((c) => c.id), { aplicado: true });
      const ok = pend.filter((c) => (c.datos as { exito?: boolean }).exito).length;
      avisar(ok ? `⚔ Mientras no estabas te asaltaron ${ok} ${ok === 1 ? 'vez' : 'veces'}: pierdes ${textoRec(total) || 'nada'}. Mira el buzón (R).` : '🛡 Mientras no estabas rechazaste asaltos. Mira el buzón (R).', ok ? 'mal' : 'bien');
      guardar();
    }
    // v0.20: lo que llega por el buzón (caravanas, tributos): se cobra una sola vez
    const gan = l.filter((c) => c.tipo === 'sistema' && !c.aplicado && c.datos.ganancia);
    if (gan.length) {
      let total: Partial<Record<Recurso, number>> = {};
      for (const c of gan) {
        const g = c.datos.ganancia as Partial<Record<Recurso, number>>;
        for (const k of E.RECURSOS) { const v = Math.max(0, Math.floor(Number(g[k] ?? 0))); if (v) { estado.eco.rec[k] += v; total = { ...total, [k]: (total[k] ?? 0) + v }; } }
      }
      await N.marcarCartas(gan.map((c) => c.id), { aplicado: true });
      avisar(`📦 Te ha llegado: ${textoRec(total) || 'nada'} (caravanas y tributos; mira el buzón).`, 'bien');
      A.sonar('monedas');
      guardar();
    }
    // v1.0.0-rc.6: sabotajes recibidos: se descuenta una sola vez
    const per = l.filter((c) => c.tipo === 'sistema' && !c.aplicado && c.datos.perdida);
    if (per.length) {
      let total: Partial<Record<Recurso, number>> = {};
      for (const c of per) {
        const g = c.datos.perdida as Partial<Record<Recurso, number>>;
        for (const k of E.RECURSOS) { const v = Math.max(0, Math.floor(Number(g[k] ?? 0))); const q = Math.min(v, estado.eco.rec[k]); if (q) { estado.eco.rec[k] -= q; total = { ...total, [k]: (total[k] ?? 0) + q }; } }
      }
      await N.marcarCartas(per.map((c) => c.id), { aplicado: true });
      avisar(`💣 ¡Sabotaje! Pierdes ${textoRec(total) || 'nada'}. Mira el buzón para ver quién fue.`, 'mal');
      guardar();
    }
    const nuevas = l.filter((c) => !c.leido).length;
    const ins = $('buzon-nuevas');
    ins.hidden = !nuevas;
    ins.textContent = String(nuevas);
    $('b-reinos').classList.toggle('con-aviso', nuevas > 0);
  } finally { buzonLeyendo = false; firmaReinos = ''; }
}
async function marcarLeidas() {
  const ids = buzon.filter((c) => !c.leido).map((c) => c.id);
  if (!ids.length) return;
  for (const c of buzon) c.leido = true;
  $('buzon-nuevas').hidden = true;
  $('b-reinos').classList.remove('con-aviso');
  await N.marcarCartas(ids, { leido: true });
}
// ---------------- v0.20: tratados y caravanas de comercio ----------------
let tratados: Tratado[] = [];
let caravanas: Caravana[] = [];
let caravanasT = -1e9, tratadosT = -1e9;
const avisadas = new Set<number>();
const nombreDe = (uid: string) => vecinas.find((c) => c.uid === uid)?.jugador ?? red.lista().find((o) => o.uid === uid)?.nombre ?? 'un rey';
const noAgresionCon = (uid: string) => tratados.some((t) => t.tipo === 'no-agresion' && t.estado === 'activo' && (t.a === uid || t.b === uid));
const opcionesRecurso = () => E.RECURSOS_BASE.map((r) => `<option value="${r}">${E.NOMBRE_RECURSO[r]}</option>`).join('');
/** Lee los tratados y paga los tributos que debo (una vez por hora, máx. 24 h atrasadas). */
async function refrescarTratados() {
  tratadosT = performance.now();
  const yo = N.cuentaActual()?.uid;
  if (!yo || nubeCaida) return;
  const l = await N.listarTratados();
  if (!l) return;
  tratados = l;
  firmaReinos = '';
  for (const t of l) {
    if (t.tipo !== 'tributo' || t.estado !== 'activo' || t.datos.paga !== yo || Date.now() - (t.ultimoPago || t.creado) < 3600_000) continue;
    const r = await N.pagarTributo(t.id);
    if (!r.ok || !r.data) continue;
    const pago = r.data as Partial<Record<Recurso, number>>;
    for (const k of E.RECURSOS) if (pago[k]) estado.eco.rec[k] = Math.max(0, estado.eco.rec[k] - Number(pago[k]));
    if (Object.keys(pago).length) { avisar(`💰 Pagas tu tributo a ${nombreDe(t.a === yo ? t.b : t.a)}: ${textoRec(pago)}`); guardar(); }
  }
}
/** Entrega las caravanas que ya llegaron (lo hace el servidor) y trae las que viajan, para dibujarlas. */
async function refrescarCaravanas() {
  caravanasT = performance.now();
  await N.entregarCaravanas();
  const l = await N.listarCaravanas();
  if (l) caravanas = l;
}
function caravanaAsaltable() {
  const yo = N.cuentaActual()?.uid;
  if (!yo) return null;
  const ahora = Date.now();
  return caravanas.find((k) => !CO.motivoNoAsaltarCaravana(k, yo, estado.rey, ahora, noAgresionCon)) ?? null;
}
/** Cada fotograma: avisar (una vez) cuando el Rey se acerca a una caravana ajena. */
function avisoCaravanas() {
  const k = caravanaAsaltable();
  if (k && !avisadas.has(k.id)) { avisadas.add(k.id); avisar(`🐪 Caravana de ${k.deNombre} hacia ${k.paraNombre}: pulsa E para asaltarla (te llevas la mitad).`); }
}
async function asaltarCaravanaUI(k: Caravana) {
  const r = await N.asaltarCaravana(k.id);
  if (!r.ok) return avisar(D.textoErrorAsalto(r.error), 'mal');
  const b = (r.data ?? {}) as Partial<Record<Recurso, number>>;
  for (const x of E.RECURSOS) estado.eco.rec[x] += Math.max(0, Math.floor(b[x] ?? 0));
  avisar(`🐪 ¡Has asaltado la caravana de ${k.deNombre}! ${textoRec(b) || 'Iba vacía'}`, 'bien');
  A.sonar('botin');
  k.asaltada = true;
  guardar();
}
async function enviarCaravanaUI(uid: string, r: Recurso, v: number) {
  const carga = { [r]: Math.floor(v) } as Partial<Record<Recurso, number>>;
  const no = !estado.ciudad ? 'Funda tu ciudad antes de comerciar.' : CO.motivoNoCarga(estado.eco.rec, carga);
  if (no) return avisar(no, 'mal');
  const res = await N.enviarCaravana(uid, carga as Record<string, number>);
  if (!res.ok) return avisar(/DEMASIADAS_CARAVANAS/.test(res.error) ? 'Ya tienes 3 caravanas en camino.' : D.textoErrorAsalto(res.error), 'mal');
  estado.eco.rec[r] -= Math.floor(v);
  avisar(`🐪 Caravana en camino hacia ${nombreDe(uid)} con ${textoRec(carga)}. ¡Cuidado con los asaltantes!`, 'bien');
  guardar();
  void refrescarCaravanas();
}
async function proponerTratadoUI(uid: string, clase: string, cantidad: number, recurso: Recurso) {
  const tipo = clase === 'no-agresion' ? 'no-agresion' : 'tributo';
  if (tratados.length >= E.maxTratados(estado.eco)) return avisar(`Ya tienes ${tratados.length} tratados: el máximo sin más embajada es ${E.maxTratados(estado.eco)}. Construye o mejora la Embajada.`, 'mal');
  const r = await N.proponerTratado(uid, tipo, tipo === 'tributo' ? { recurso, cantidad: Math.floor(cantidad), paga: clase === 'tributo-el' ? 'el' : 'yo' } : {});
  if (!r.ok) return avisar(/YA_HAY_TRATADO/.test(r.error) ? 'Ya tenéis (o habéis propuesto) un tratado así.' : D.textoErrorAsalto(r.error), 'mal');
  avisar(`📜 Tratado propuesto a ${nombreDe(uid)}. Te llegará su respuesta al buzón.`, 'bien');
  void refrescarTratados();
}
function pintarTratados() {
  const yo = N.cuentaActual()?.uid ?? '';
  const prop = tratados.filter((t) => t.estado === 'propuesto'), act = tratados.filter((t) => t.estado === 'activo');
  const fila = (t: Tratado, botones: string, nota = '') => `<div class="carta tipo-mensaje"><div class="quien"><b>📜 ${esc(CO.textoTratado(t, yo, nombreDe))}</b><span class="rel">${nota}</span></div><div class="acciones-dip">${botones}</div></div>`;
  $('reinos-tratados').innerHTML = `<p class="consejo">Tratados con otros reyes: la NO AGRESIÓN impide asaltaros (también vuestras caravanas); el TRIBUTO paga cada hora una cantidad de un recurso. Se proponen desde «Todos los reinos».</p>`
    + (!tratados.length ? '<p class="vacio">No tienes tratados.</p>' : '')
    + prop.map((t) => t.b === yo
      ? fila(t, `<button class="mini primario" data-mundo="aceptar" data-id="${t.id}" data-test="trat-aceptar">Aceptar</button><button class="mini" data-mundo="rechazar" data-id="${t.id}">Rechazar</button>`, 'te lo proponen')
      : fila(t, `<button class="mini" data-mundo="romper" data-id="${t.id}">Retirar</button>`, 'esperando respuesta')).join('')
    + act.map((t) => fila(t, `<button class="mini peligro" data-mundo="romper" data-id="${t.id}">Romper</button>`, 'en vigor')).join('');
}
$('dlg-reinos').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-mundo]');
  if (!b || b.disabled) return;
  const a = b.dataset.mundo!, uid = b.dataset.uid ?? '', id = Number(b.dataset.id);
  const val = (sel: string) => b.parentElement!.querySelector<HTMLInputElement | HTMLSelectElement>(sel)?.value ?? '';
  if (a === 'caravana') void enviarCaravanaUI(uid, val('[data-car-r]') as Recurso, Number(val('[data-car-v]')));
  else if (a === 'tratado') void proponerTratadoUI(uid, val('[data-trat]'), Number(val('[data-trat-v]')), val('[data-trat-r]') as Recurso);
  else if (a === 'aceptar' && tratados.filter((t) => t.estado === 'activo').length >= E.maxTratados(estado.eco)) avisar(`No puedes tener más de ${E.maxTratados(estado.eco)} tratados a la vez: mejora la Embajada o rompe alguno.`, 'mal');
  else if (a === 'aceptar' || a === 'rechazar') void N.responderTratado(id, a === 'aceptar').then((r) => { if (!r.ok) avisar(D.textoErrorAsalto(r.error), 'mal'); else avisar(a === 'aceptar' ? '📜 Tratado en vigor.' : 'Tratado rechazado.', a === 'aceptar' ? 'bien' : ''); void refrescarTratados(); });
  else if (a === 'romper') void N.romperTratado(id).then((r) => { if (!r.ok) avisar(D.textoErrorAsalto(r.error), 'mal'); else avisar('Tratado roto.'); void refrescarTratados(); });
});
/** Caravana en el mapa: un carro con cajas tirado por un raptor de carga, con banderín. */
function dibujarCaravana(k: Caravana) {
  const p = CO.posicionCaravana(k, Date.now());
  const [sx, sy] = aPantalla(cam, p.x, p.y);
  if (p.llegada || sx < -40 || sy < -40 || sx > cam.W + 40 || sy > cam.H + 40) return;
  const s = cam.s;
  if (s < 5) { ctx.fillStyle = k.asaltada ? '#8a8f98' : '#e8b84e'; ctx.fillRect(sx - 2 * dpr, sy - 2 * dpr, 4 * dpr, 4 * dpr); return; }
  const kk = Math.max(1, s / TS) * 1.4, m = p.mira, paso = Math.floor(performance.now() / 180) % 2;
  const R = (col: string, a: number, b: number, w: number, h: number) => { ctx.fillStyle = col; ctx.fillRect(Math.round(sx + (m > 0 ? a : -a - w) * kk), Math.round(sy + b * kk), Math.ceil(w * kk), Math.ceil(h * kk)); };
  R('rgba(0,0,0,0.25)', -10, -1, 22, 3);
  // carro
  R('#2a1c14', -10, -9, 13, 6); R('#9a6b3c', -9, -8, 11, 4);
  R(k.asaltada ? '#6e6a62' : '#c8901c', -8, -13, 4, 4); R(k.asaltada ? '#5e5a54' : '#b8322e', -4, -12, 4, 3); R('#2f6fb0', -7, -15, 3, 2);
  R('#2a1c14', -9, -4, 4, 4); R('#2a1c14', -2, -4, 4, 4); R('#cdb994', -8, -3, 2, 2); R('#cdb994', -1, -3, 2, 2);
  // banderín
  R('#2a1c14', -10, -20, 1, 11); R('#e8b84e', -9, -20, 4, 3);
  // raptor de carga
  R('#2a1c14', 4, -9, 8, 5); R('#5e8a3c', 5, -8, 6, 3); R('#5e8a3c', 10, -12, 3, 4); R('#2a1c14', 12, -11, 2, 1);
  R('#3f5e28', paso ? 5 : 7, -4, 1, 4); R('#3f5e28', paso ? 9 : 7, -4, 1, 4);
  if (s >= 10) rotulo(`🐪 ${k.deNombre} → ${k.paraNombre}${k.asaltada ? ' (asaltada)' : ''}`, sx, sy - 24 * kk, 11, k.asaltada ? '#cdb994' : '#ffe6a8');
}
let firmaReinos = '';
const informesEspia = new Map<string, SP.Informe>();
const espiadoT = new Map<string, number>();
// ---------------- v0.20b: alianzas con rangos y chat ----------------
let alianzas: N.Alianza[] = [], miembros: N.Miembro[] = [], invitaciones: number[] = [], chatAl: N.MensajeAlianza[] = [];
let alianzasT = -1e9, chatAlT = -1e9;
const miMiembro = () => miembros.find((m) => m.uid === N.cuentaActual()?.uid) ?? null;
const alianzaDe = (uid: string) => { const m = miembros.find((x) => x.uid === uid); return m ? alianzas.find((a) => a.id === m.alianza) ?? null : null; };
const etiquetaDe = (uid: string) => { const a = alianzaDe(uid); return a ? `[${a.etiqueta}] ` : ''; };
/** v0.86: capital de una alianza (si sigue siendo uno de sus miembros). */
const capitalDe = (al: N.Alianza | null | undefined) => (al?.capital && miembros.some((m) => m.uid === al.capital && m.alianza === al.id) ? al.capital : null);
/** v0.86: ¿es la ciudad de este rey la capital de su alianza? Devuelve la alianza. */
const capitalDeAlianza = (uid: string) => { const al = alianzaDe(uid); return al && capitalDe(al) === uid ? al : null; };
const mismaAlianza = (uid: string) => { const yo = miMiembro(); return !!yo && miembros.some((m) => m.uid === uid && m.alianza === yo.alianza); };
async function refrescarAlianzas() {
  alianzasT = performance.now();
  const l = await N.listarAlianzas();
  if (l) { alianzas = l.alianzas; miembros = l.miembros; }
  { const yo = miMiembro(), al = yo ? alianzas.find((a) => a.id === yo.alianza) : undefined; estado.eco.gremio = al && GR.esGremio(al.gremio) ? al.gremio : null; } // v0.86
  invitaciones = await N.misInvitaciones();
  firmaReinos = '';
}
async function refrescarChatAlianza() {
  chatAlT = performance.now();
  const m = miMiembro();
  if (!m) { chatAl = []; return; }
  const l = await N.chatAlianza(m.alianza);
  if (l) { chatAl = l; firmaReinos = ''; }
}
function firmaAlianza() { return 'a' + alianzas.map((a) => a.id + (a.gremio ?? '') + (a.capital ?? '')).join() + miembros.map((m) => m.uid + m.rango + m.alianza).join('|') + invitaciones.join(',') + chatAl.map((c) => c.id).join(',') + vecinas.length; }
function pintarAlianza() {
  const el = $('reinos-alianza'), yo = miMiembro();
  if (!yo) {
    const inv = invitaciones.map((id) => alianzas.find((a) => a.id === id)).filter((a): a is N.Alianza => !!a);
    el.innerHTML = `<p class="consejo">Una alianza (hasta ${CO.MAX_MIEMBROS} reyes) comparte chat y etiqueta, y sus miembros no pueden asaltarse entre sí. El líder nombra oficiales; líder y oficiales invitan.</p>`
      + inv.map((a) => `<div class="carta nueva tipo-mensaje"><div class="quien"><b>🛡 Te invitan a ${esc(a.nombre)} [${esc(a.etiqueta)}]</b></div>
          <div class="acciones-dip"><button class="mini primario" data-al="unirse" data-id="${a.id}" data-test="al-unirse">Unirme</button><button class="mini" data-al="rechazar" data-id="${a.id}">Rechazar</button></div></div>`).join('')
      + `<div class="carta"><div class="quien"><b>Fundar una alianza</b></div>
          <div class="regalo"><input type="text" maxlength="24" placeholder="Nombre (3-24)" id="al-nombre" data-test="al-nombre" /><input type="text" maxlength="5" placeholder="TAG" id="al-tag" style="max-width:70px" data-test="al-tag" /><button class="mini primario" data-al="crear" data-test="al-crear">Fundar</button></div></div>`
      + (alianzas.length ? `<p class="consejo">Alianzas del mundo: ${alianzas.map((a) => `${esc(a.nombre)} [${esc(a.etiqueta)}] (${miembros.filter((m) => m.alianza === a.id).length})`).join(' · ')}</p>` : '');
    return;
  }
  const al = alianzas.find((a) => a.id === yo.alianza);
  const mios = miembros.filter((m) => m.alianza === yo.alianza).sort((a, b) => (a.rango === 'lider' ? -1 : b.rango === 'lider' ? 1 : a.rango === b.rango ? a.unido - b.unido : a.rango === 'oficial' ? -1 : 1));
  const invitables = vecinas.filter((c) => !miembros.some((m) => m.uid === c.uid));
  const gr = al && GR.esGremio(al.gremio) ? GR.GREMIOS[al.gremio] : null, cap = capitalDe(al), capM = mios.find((m) => m.uid === cap);
  const lider = yo.rango === 'lider';
  el.innerHTML = `<div class="quien"><b>🛡 ${esc(al?.nombre ?? '?')} [${esc(al?.etiqueta ?? '')}]</b><span class="rel">${CO.NOMBRE_RANGO[yo.rango]} · ${mios.length}/${CO.MAX_MIEMBROS}</span></div>
    <div class="dato">${gr ? `${gr.icono} <b>${gr.nombre}</b>: ${gr.desc} (para todos los miembros)` : '⚙ Sin gremio: el líder puede elegir la especialidad de la alianza.'}</div>
    ${lider ? `<div class="regalo"><select id="al-gremio"><option value="">(sin gremio)</option>${GR.LISTA_GREMIOS.map((g) => `<option value="${g}" ${al?.gremio === g ? 'selected' : ''}>${GR.GREMIOS[g].icono} ${GR.GREMIOS[g].nombre}</option>`).join('')}</select><button class="mini primario" data-al="gremio">Elegir gremio</button></div>` : ''}
    <div class="dato">🏰 Capital: ${capM ? `<b>${esc(capM.nombre)}</b> (+${GR.defensaCapital(mios.length)} de defensa por tener ${mios.length} miembros)` : 'ninguna' + (lider ? ' · elige una con «🏰 Capital» junto a un miembro' : '')}</div>
    <div class="miembros">${mios.map((m) => `<div class="miembro"><span>${CO.NOMBRE_RANGO[m.rango]} <b>${esc(m.nombre)}</b></span><span>${
      m.uid === yo.uid ? '' : (CO.puedeCambiarRango(yo.rango) ? (m.rango === 'miembro' ? `<button class="mini" data-al="rango" data-r="oficial" data-uid="${m.uid}">⭐ Oficial</button>` : `<button class="mini" data-al="rango" data-r="miembro" data-uid="${m.uid}">Quitar oficial</button>`) + `<button class="mini" data-al="rango" data-r="lider" data-uid="${m.uid}">👑 Ceder liderazgo</button>` : '')
        + (CO.puedeExpulsar(yo.rango, m.rango) ? `<button class="mini peligro" data-al="expulsar" data-uid="${m.uid}">Expulsar</button>` : '')}${lider && m.uid !== cap ? `<button class="mini" data-al="capital" data-uid="${m.uid}" title="Hacer su ciudad capital de la alianza">🏰 Capital</button>` : m.uid === cap ? ' 🏰' : ''}</span></div>`).join('')}</div>
    ${CO.puedeInvitar(yo.rango) ? `<div class="regalo"><select id="al-invitar">${invitables.map((c) => `<option value="${c.uid}">${esc(c.jugador)} · ${esc(c.nombre)}</option>`).join('') || '<option value="">(nadie sin alianza)</option>'}</select><button class="mini" data-al="invitar" data-test="al-invitar">Invitar</button></div>` : ''}
    <div class="chat-alianza" id="chat-al">${chatAl.map((c) => `<div class="${c.de ? '' : 'sistema'}"><b>${esc(c.deNombre)}</b> ${esc(c.texto)}</div>`).join('') || '<div class="sistema">Aún no hay mensajes.</div>'}</div>
    <div class="regalo"><input type="text" maxlength="300" placeholder="Mensaje para tu alianza…" id="al-chat" data-test="al-chat" /><button class="mini primario" data-al="chat" data-test="al-chat-enviar">Enviar</button></div>
    <div class="acciones-dip"><button class="mini peligro" data-al="salir">Dejar la alianza</button></div>`;
  const ch = $('chat-al');
  ch.scrollTop = ch.scrollHeight;
}
$('dlg-reinos').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-al]');
  if (!b || b.disabled) return;
  const a = b.dataset.al!, uid = b.dataset.uid ?? '', id = Number(b.dataset.id);
  const fin = (ok: string) => (r: { ok: boolean; error?: string }) => {
    if (!r.ok) avisar(/YA_EN_ALIANZA/.test(r.error ?? '') ? 'Ya está en una alianza.' : /NOMBRE_COGIDO/.test(r.error ?? '') ? 'Ese nombre ya lo tiene otra alianza.' : /SIN_PERMISO/.test(r.error ?? '') ? 'No tienes rango para eso.' : /LLENA/.test(r.error ?? '') ? 'La alianza está llena.' : D.textoErrorAsalto(r.error ?? ''), 'mal');
    else if (ok) avisar(ok, 'bien');
    void refrescarAlianzas().then(() => refrescarChatAlianza());
  };
  if (a === 'crear') {
    const nombre = $<HTMLInputElement>('al-nombre').value.trim(), tag = $<HTMLInputElement>('al-tag').value.trim();
    const no = CO.motivoNoAlianza(nombre, tag) ?? (nombreOfensivo(nombre) || nombreOfensivo(tag) ? 'Ese nombre no está permitido.' : null);
    if (no) return avisar(no, 'mal');
    void N.crearAlianza(nombre, tag).then(fin(`🛡 ¡Has fundado la alianza ${nombre}!`));
  } else if (a === 'unirse') void N.unirseAlianza(id).then(fin('🛡 ¡Ya eres de la alianza!'));
  else if (a === 'rechazar') void N.rechazarAlianza(id).then(fin(''));
  else if (a === 'invitar') { const d = $<HTMLSelectElement>('al-invitar').value; if (d) void N.invitarAlianza(d).then(fin('Invitación enviada a su buzón.')); }
  else if (a === 'rango') void N.rangoAlianza(uid, b.dataset.r as N.Miembro['rango']).then(fin('Rango cambiado.'));
  else if (a === 'gremio') { const g = $<HTMLSelectElement>('al-gremio').value || null; void N.gremioAlianza(g).then(fin(g && GR.esGremio(g) ? `${GR.GREMIOS[g].icono} Ahora sois ${GR.GREMIOS[g].nombre.toLowerCase()}.` : 'La alianza ya no tiene gremio.')); } // v0.86
  else if (a === 'capital') void N.capitalAlianza(uid).then(fin('🏰 Nueva capital de la alianza.'));
  else if (a === 'expulsar') { if (confirm('¿Expulsarlo de la alianza?')) void N.expulsarAlianza(uid).then(fin('Expulsado.')); }
  else if (a === 'salir') { if (confirm('¿Dejar la alianza?')) void N.salirAlianza().then(fin('Has dejado la alianza.')); }
  else if (a === 'chat') {
    const inp = $<HTMLInputElement>('al-chat'), t = inp.value.trim();
    if (!t) return;
    if (nombreOfensivo(t)) return avisar('Ese mensaje tiene palabras no permitidas.', 'mal');
    inp.value = '';
    void N.enviarChatAlianza(t).then((r) => { if (!r.ok) avisar(D.textoErrorAsalto(r.error), 'mal'); void refrescarChatAlianza(); });
  }
});

function abrirReinos() { if (bloqueada('reinos')) return; $('dlg-reinos').hidden = false; firmaReinos = ''; pintarReinos(); A.sonar('menu-abrir'); }
function cerrarReinos() { $('dlg-reinos').hidden = true; }
function pintarReinos() {
  const dlg = $('dlg-reinos');
  if (dlg.hidden) return;
  if (pestanaReinos !== 'conectados') { const fp = firmaPestana(); if (fp !== firmaReinos) { firmaReinos = fp; pintarPestanaExtra(); } return; }
  const lista = red.lista();
  const firma = red.estado + lista.map((o) => o.id + relacionCon(o.uid) + (motivoNoAsaltar(o) ?? '') + (o.ciudad?.nombre ?? '')).join('|');
  if (firma === firmaReinos) return;
  firmaReinos = firma;
  const opciones = E.RECURSOS_BASE.map((r) => `<option value="${r}">${E.NOMBRE_RECURSO[r]}</option>`).join('');
  $('reinos-lista').innerHTML = !red.enLinea
    ? `<p class="vacio">${red.estado === 'conectando' ? 'Conectando con el mundo…' : 'Sin conexión: no se ve a otros reyes ahora mismo.'}</p>`
    : !lista.length ? '<p class="vacio">Ahora mismo no hay más reyes conectados. Cuando entren, aparecerán aquí.</p>'
    : lista.map((o) => {
      const rel = relacionCon(o.uid), no = motivoNoAsaltar(o);
      const dist = Math.round(Math.hypot(o.x - estado.rey.x, o.y - estado.rey.y));
      const btn = (acc: string, txt: string, clase = '', extra = '') => `<button class="mini ${clase}" data-dip="${acc}" data-id="${o.id}" data-test="dip-${acc}" ${extra}>${txt}</button>`;
      const acciones = rel === 'paz' ? btn('proponer-alianza', 'Proponer alianza') + btn('declarar-guerra', 'Declarar guerra', 'peligro')
        : rel === 'alianza' ? btn('romper-alianza', 'Romper alianza')
        : btn('proponer-paz', 'Proponer paz') + btn('asaltar', '⚔ Asaltar su ciudad', 'primario', no ? `disabled title="${esc(no)}"` : '');
      return `<div class="reino-fila rel-${rel}">
        <div class="quien"><b>${esc(o.nombre)}</b><span class="rel">${D.NOMBRE_RELACION[rel]}</span></div>
        <div class="datos">${o.ciudad ? `Ciudad: ${esc(o.ciudad.nombre)} (nv ${o.ciudad.nivel})` : 'Sin ciudad'} · a ${dist} casillas · fuerza ${o.fuerza ?? 0} · defensa ${o.defensa ?? 0}</div>
        ${rel === 'guerra' && no ? `<div class="motivo">${esc(no)}</div>` : ''}
        <div class="acciones-dip">${acciones}${btn('ir', 'Ir a verlo')}</div>
        <div class="regalo"><select data-reg="${o.id}">${opciones}</select><input type="number" min="1" step="10" value="100" data-regv="${o.id}" />${btn('regalo', '🎁 Regalar')}</div>
      </div>`;
    }).join('');
}
$('dlg-reinos').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-dip]');
  if (!b || b.disabled) return;
  const o = jugadorPorPeer(b.dataset.id!);
  if (!o) return;
  const a = b.dataset.dip!;
  if (a === 'asaltar') return asaltar(o);
  if (a === 'ir') { cerrarReinos(); if (!camaraLibre()) return; cam.x = o.vx; cam.y = o.vy; if (zoomObjetivo < 10) zoomObjetivo = 24; return; }
  if (a === 'regalo') {
    const r = ($(`dlg-reinos`).querySelector(`[data-reg="${o.id}"]`) as HTMLSelectElement).value as Recurso;
    const v = Math.floor(+($(`dlg-reinos`).querySelector(`[data-regv="${o.id}"]`) as HTMLInputElement).value);
    const regalo = { [r]: v } as Partial<Record<Recurso, number>>;
    if (!D.regaloValido(estado.eco.rec, regalo)) return avisar('No tienes tanto para regalar.', 'mal');
    estado.eco.rec[r] -= v;
    enviarDip(o, { a: 'regalo', rec: regalo });
    avisar(`🎁 Has regalado ${v} ${E.NOMBRE_RECURSO[r].toLowerCase()} a ${o.nombre}`, 'bien');
    guardar();
    return;
  }
  if (a === 'declarar-guerra' && mismaAlianza(o.uid)) return avisar('🛡 Es de tu alianza: no le puedes declarar la guerra.', 'mal');
  const acc = { a } as AccionDip;
  enviarDip(o, acc);
  if (a === 'declarar-guerra' || a === 'romper-alianza') cambiarRelacion(o.uid, acc.a);
  avisar(a === 'declarar-guerra' ? `⚔ Declaras la guerra a ${o.nombre}` : a === 'romper-alianza' ? `Rompes la alianza con ${o.nombre}` : `Propuesta enviada a ${o.nombre}`, a === 'declarar-guerra' ? 'mal' : '');
});
function responderPropuesta(si: boolean) {
  const p = propuesta;
  $('dlg-propuesta').hidden = true;
  propuesta = null;
  if (!p) return;
  const acc = (si ? `aceptar-${p.tipo}` : `rechazar-${p.tipo}`) as AccionDip['a'];
  enviarDip(p.o, { a: acc } as AccionDip);
  if (si) { cambiarRelacion(p.o.uid, acc); avisar(p.tipo === 'alianza' ? `Ahora sois aliados de ${p.o.nombre}` : `Paz firmada con ${p.o.nombre}`, 'bien'); }
}
$('b-prop-si').onclick = () => responderPropuesta(true);
$('b-prop-no').onclick = () => responderPropuesta(false);
$('b-cerrar-reinos').onclick = () => cerrarReinos();
$('red').onclick = () => abrirReinos();
$('b-reinos').onclick = () => abrirReinos();
function enviarChat() {
  const i = $<HTMLInputElement>('chat-texto');
  const t = i.value.trim().slice(0, 140);
  if (!t) return;
  if (!red.enLinea) return avisar('No hay nadie conectado ahora mismo.', 'mal');
  red.enviar({ texto: t });
  avisar(`💬 Tú: ${t}`, '');
  i.value = '';
}
$('b-chat').onclick = () => enviarChat();
let firmaRed = '';
function pintarRed() {
  const el = $('red');
  const n = red.lista().length + 1;
  const firma = red.estado + n + red.lista().map((o) => o.nombre).join();
  if (firma === firmaRed) return;
  firmaRed = firma;
  const txt: Record<EstadoRed, string> = {
    apagada: 'Sin conexión', conectando: 'Conectando…', anfitrion: `En línea · ${n}/${MAX_JUGADORES}`, cliente: `En línea · ${n}/${MAX_JUGADORES}`,
    lleno: 'Mundo lleno', 'sin-red': 'Sin conexión',
  };
  el.className = red.enLinea ? 'en-linea' : red.estado === 'conectando' ? 'conectando' : '';
  el.innerHTML = `<i></i>${txt[red.estado]}`;
  el.title = red.enLinea
    ? `Reyes conectados ahora:\n· ${miNombre()} (tú${red.estado === 'anfitrion' ? ', anfitrión' : ''})\n${red.lista().map((o) => '· ' + o.nombre).join('\n')}`
    : 'El mundo es compartido: cuando haya otros reyes conectados los verás aquí (máximo 4 a la vez).';
}
/** Ciudades ajenas: las de la nube y las de los reyes conectados ahora (estas mandan, son más recientes). */
function todasVecinas(): CiudadPublica[] {
  const m = new Map<string, CiudadPublica>();
  for (const v of vecinas) m.set(v.uid, v);
  for (const o of red.lista()) if (o.ciudad && o.uid !== miUid()) m.set(o.uid, o.ciudad);
  return [...m.values()];
}

// ---------------- Nube: partida y mundo compartido ----------------
let listoParaGuardar = false;
let firmaNube = '', nubeEnCurso = false, nubePronto = 0, nubeT = 0;
let firmaCiudadPub = '', ciudadRechazada = '';
/** Ciudades de los demás jugadores (se ven aunque no estén conectados). */
let vecinas: CiudadPublica[] = [];
let vecinasT = -1e9, vecinasCargadas = false;
const firmaDatos = (d: ReturnType<typeof datosPartida>) =>
  JSON.stringify({ ...d, t: 0, cam: 0, rey: [Math.round(d.rey.x / 8), Math.round(d.rey.y / 8)], eco: { ...d.eco, rec: E.RECURSOS.map((r) => Math.round(d.eco.rec[r] / 25)) }, mil: { ...d.mil, unidades: d.mil.unidades.map((u) => [u.id, u.tipo]), horda: 0 } });
/** Pide un guardado en la nube en breve (tras fundar, construir, mejorar…). */
function guardarNubePronto() { nubePronto = performance.now() + 1500; }
async function guardarNube(forzar = false) {
  if (!N.cuentaActual() || !listoParaGuardar || nubeEnCurso || nubeCaida) return;
  const d = datosPartida();
  const f = firmaDatos(d);
  nubeT = performance.now();
  if (!forzar && f === firmaNube) return;
  nubeEnCurso = true;
  try {
    if (await N.guardarPartida(d)) {
      firmaNube = f;
      // la partida de invitado ya está a salvo en la cuenta
      try { if (localStorage.getItem(CLAVE + '.subir') === N.cuentaActual()?.uid) { localStorage.removeItem(CLAVE + '.subir'); localStorage.removeItem(CLAVE); } } catch { /* nada */ }
    }
    await publicarMiCiudad();
  } catch { /* sin red: se reintenta en el siguiente ciclo */ } finally { nubeEnCurso = false; }
}
/** Puntos del reino (clasificación y límite de asaltos). */
function misPuntos() {
  const c = estado.ciudad;
  return c ? D.puntosReino({ edificios: estado.eco.edificios, castillo: E.tierCastillo(c.nivel), era: E.eraDe(estado.eco), poblacion: estado.eco.poblacion }) : 0;
}
function miCiudadPublica(): N.MiCiudad | null {
  const c = estado.ciudad;
  if (!c) return null;
  const eco = estado.eco;
  return {
    nombre: c.nombre, x: c.x, y: c.y, nivel: c.nivel, radio: c.radio, edificios: eco.edificios.filter((b) => b.obra <= 0 || b.nivel > 1).map((b) => ({ t: b.tipo, x: b.x, y: b.y, n: b.nivel })),
    // v0.19: lo que ven los demás para la clasificación y para asaltarte sin conexión (recursos redondeados a decenas)
    puntos: misPuntos(), defensa: miDefensa(), era: E.eraDe(eco), bandera: miBandera(), reto: estado.retos.reglas.length > 0,
    riqueza: Object.fromEntries(E.RECURSOS_BASE.map((r) => [r, Math.floor(eco.rec[r] / 10) * 10])),
  };
}
async function publicarMiCiudad(): Promise<N.ResultadoCiudad> {
  const m = miCiudadPublica();
  if (!m || !N.cuentaActual() || nubeCaida) return { ok: true };
  const f = JSON.stringify([m, N.cuentaActual()!.nombre]);
  if (f === firmaCiudadPub) return { ok: true };
  const r = await N.publicarCiudad(m);
  if (r.ok) { firmaCiudadPub = f; ciudadRechazada = ''; }
  else if (r.cerca && ciudadRechazada !== r.cerca) {
    // p. ej. una partida de invitado subida a la cuenta que cae junto a otra ciudad
    ciudadRechazada = r.cerca;
    avisar(`Tu ciudad está demasiado cerca de ${r.cerca}: no aparecerá en el mapa de los demás.`);
  }
  return r;
}
async function refrescarVecinas() {
  vecinasT = performance.now();
  const l = await N.listarCiudades();
  if (!l) return;
  const yo = N.cuentaActual()?.uid;
  vecinas = l.filter((c) => c.uid !== yo);
  vecinasCargadas = true;
  if (enInicio) pintarCuentaInicio();
}
/** Cada fotograma: guardados pendientes y lista de vecinas cada 30 s. */
function cicloNube() {
  const t = performance.now();
  if (nubePronto && t >= nubePronto) { nubePronto = 0; void guardarNube(); }
  else if (t - nubeT > 15000) void guardarNube();
  if (N.nubeConfigurada && t - vecinasT > 30000) void refrescarVecinas();
  if (N.nubeConfigurada && !enInicio && t - buzonT > 60000) void refrescarBuzon();
  if (N.nubeConfigurada && !enInicio && t - tratadosT > 60000) void refrescarTratados();
  if (N.nubeConfigurada && !enInicio && t - alianzasT > (pestanaReinos === 'alianza' && !$('dlg-reinos').hidden ? 20000 : 90000)) void refrescarAlianzas();
  if (N.nubeConfigurada && !enInicio && pestanaReinos === 'alianza' && !$('dlg-reinos').hidden && t - chatAlT > 6000) void refrescarChatAlianza();
  if (N.nubeConfigurada && !enInicio && pestanaReinos === 'temporada' && !$('dlg-reinos').hidden && t - rankingTT > 30000) void refrescarRankingTemporada();
  if (N.nubeConfigurada && !enInicio && t - caravanasT > 20000) void refrescarCaravanas();
  if (N.nubeConfigurada && !enInicio) avisoCaravanas();
}
function guardarAlCerrar() {
  guardarLocal();
  if (N.cuentaActual() && listoParaGuardar && !nubeCaida) N.guardarAlCerrar(datosPartida());
}

/** Si el Rey ha quedado en una casilla imposible, buscar la tierra transitable más cercana. */
/** v0.99.16: ¿puede navegar el barco del Rey por este tipo de casilla? */
function navegaRey(t: number) { return MAR.navegablePara(t, TC.tiene(estado.eco, 'casco_vapor'), Z4.puedeRomperHielo(estado.z4)); }
function asegurarSuelo() {
  const { x, y } = estado.rey;
  if (M.VELOCIDAD[M.tipoEn(x, y)] > 0) return;
  if (estado.mil.navegando && navegaRey(M.tipoEn(x, y))) return;
  for (let r = 1; r < 400; r++)
    for (let a = 0; a < 32; a++) {
      const nx = Math.floor(x + Math.cos((a / 32) * Math.PI * 2) * r), ny = Math.floor(y + Math.sin((a / 32) * Math.PI * 2) * r);
      const t = M.tipoEn(nx, ny);
      if (M.VELOCIDAD[t] > 0 && t !== T.RIO) { estado.rey.x = nx + 0.5; estado.rey.y = ny + 0.5; return; }
    }
}

// ---------------- Lienzo ----------------
const canvas = $<HTMLCanvasElement>('juego');
const ctx = canvas.getContext('2d')!;
let dpr = 1;
function redimensionar() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  cam.W = canvas.width;
  cam.H = canvas.height;
}
addEventListener('resize', redimensionar);
const aMundo = (px: number, py: number) => {
  let X = px * dpr, Y = py * dpr;
  if (usaTercera()) { const q = PV.aPlano(proyeccion(), X, Y) ?? PV.aPlano(proyeccion(), X, proyeccion().cielo)!; X = q.x; Y = q.y; } // v0.83
  return { x: cam.x + (X - cam.W / 2) / cam.s, y: cam.y + (Y - cam.H / 2) / cam.s };
};
// ---------------- v0.83: vista en tercera persona del Rey ----------------
let tercera = (() => { try { return localStorage.getItem('era.tercera') === 'si'; } catch { return false; } })();
const usaTercera = () => tercera && estado.modo === 'rey' && !!estado.ciudad;
let proy: PV.Proyeccion | null = null;
const proyeccion = () => (proy && proy.W === cam.W && proy.H === cam.H ? proy : (proy = PV.crear(cam.W, cam.H)));
/** Cuánto adelanta la cámara (en casillas) para que el Rey quede abajo, cerca, y se vea el camino por delante. */
const desfaseTercera = () => (usaTercera() ? (proyeccion().v[Math.round(cam.H * 0.78)] - cam.H / 2) / cam.s : 0);
const plano = document.createElement('canvas'), pctx = plano.getContext('2d')!;
function ponerTercera(v: boolean) {
  tercera = v;
  try { localStorage.setItem('era.tercera', v ? 'si' : 'no'); } catch { /* sin almacenamiento */ }
  ($('op-tercera') as HTMLInputElement).checked = v;
}
/** Copia el dibujo plano y lo vuelve a pintar como un suelo inclinado (franjas cada vez más anchas hacia abajo). */
function proyectarTercera() {
  const p = proyeccion(), W = cam.W, H = cam.H;
  if (plano.width !== W || plano.height !== H) { plano.width = W; plano.height = H; }
  pctx.drawImage(canvas, 0, 0);
  const cielo = ctx.createLinearGradient(0, 0, 0, p.cielo + H * 0.25);
  cielo.addColorStop(0, '#6f8fb8'); cielo.addColorStop(0.55, '#c8b48a'); cielo.addColorStop(1, '#8a7a5a');
  ctx.fillStyle = cielo; ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = false;
  const paso = 2;
  for (let y = p.cielo; y < H; y += paso) {
    const k = p.k[y], v0 = p.v[y], v1 = y + paso < H ? p.v[y + paso] : H;
    ctx.drawImage(plano, 0, v0, W, Math.max(1, v1 - v0), W / 2 - (W / 2) * k, y, W * k, paso);
  }
  // bruma en el horizonte: da profundidad
  const bruma = ctx.createLinearGradient(0, p.cielo, 0, p.cielo + H * 0.22);
  bruma.addColorStop(0, 'rgba(200,180,138,0.75)'); bruma.addColorStop(1, 'rgba(200,180,138,0)');
  ctx.fillStyle = bruma; ctx.fillRect(0, p.cielo, W, H * 0.22);
}

// ---------------- Entrada ----------------
const teclas = new Set<string>();
const escribiendo = () => document.activeElement instanceof HTMLInputElement && ['text', 'email', 'password'].includes(document.activeElement.type);
addEventListener('keydown', (e) => {
  if (!$('dlg-cuenta').hidden) {
    if (e.code === 'Escape') cerrarCuenta();
    else if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); void enviarCuenta(); }
    return;
  }
  if (escribiendo()) {
    if (e.code === 'Enter') confirmarFundar();
    if (e.code === 'Escape') cerrarFundar();
    return;
  }
  if (!$('dlg-opciones').hidden) { if (e.code === 'Escape' || e.code === 'KeyO') cerrarOpciones(); return; }
  if (!$('dlg-reinos').hidden) {
    if (e.code === 'Escape' || (e.code === 'KeyR' && !escribiendo())) cerrarReinos();
    else if (e.code === 'Enter' && document.activeElement === $('chat-texto')) enviarChat();
    else if (e.code === 'Enter' && (document.activeElement as HTMLElement | null)?.id === 'al-chat') document.querySelector<HTMLButtonElement>('[data-al="chat"]')?.click();
    return;
  }
  if (!$('dlg-ciudadania').hidden) { if (e.code === 'Escape' || (e.code === 'KeyN' && !escribiendo())) cerrarCiudadania(); return; }
  if (!$('dlg-fin').hidden) return; // fin de la partida: solo vale el botón
  if (!$('dlg-mando').hidden) { if (e.code === 'Escape') $('dlg-mando').hidden = true; return; }
  if (!$('dlg-diario').hidden) { if (e.code === 'Escape') $('dlg-diario').hidden = true; return; }
  if (!document.getElementById('cofre-abrir')?.hidden && document.getElementById('cofre-abrir')) { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); (document.querySelector('#cofre-abrir button') as HTMLButtonElement | null)?.click(); } return; }
  if (!$('dlg-mochila').hidden) { if (e.code === 'Escape' || (e.code === 'KeyU' && !escribiendo())) cerrarMochila(); return; }
  if (!$('dlg-imperios').hidden) { if (e.code === 'Escape' || (e.code === 'KeyI' && !escribiendo())) cerrarImperios(); return; }
  if (!$('dlg-informes').hidden) { if (e.code === 'Escape' || (e.code === 'KeyP' && !escribiendo())) $('dlg-informes').hidden = true; return; }
  if (!$('dlg-rey').hidden) { if (e.code === 'Escape' || (e.code === 'KeyY' && !escribiendo())) cerrarRey(); return; }
  if (!$('dlg-arbol').hidden) { if (e.code === 'Escape' || (e.code === 'KeyY' && e.shiftKey && !escribiendo())) cerrarArbol(); return; }
  if (!$('dlg-trucos').hidden) { if (e.code === 'Escape' || e.code === 'F9') { e.preventDefault(); $('dlg-trucos').hidden = true; } return; }
  if (libroAbierto()) { if (e.code === 'Escape' || (e.code === 'KeyL' && !escribiendo())) { e.preventDefault(); cerrarLibro(); A.sonar('menu-cerrar'); } return; }
  if (!$('dlg-ayuda').hidden) { if (['Escape', 'KeyH', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); cerrarAyuda(); } return; }
  if (enInicio) { if (e.code === 'Enter' || e.code === 'Space') jugar(); return; }
  if (e.code === 'KeyO') abrirOpciones();
  if (e.code === 'KeyN') abrirCiudadania();
  if (e.code === 'KeyH' || e.code === 'F1') { e.preventDefault(); abrirAyuda(); }
  if (['KeyQ', 'KeyB', 'KeyK', 'KeyG'].includes(e.code) && estado.modo === 'rey' && estado.ciudad && !escribiendo()) { cambiarModo('aerea'); avisar('Vista libre: construye y organiza la defensa. Pulsa V para volver al Rey.'); }
  if (['KeyU', 'KeyY'].includes(e.code) && estado.modo === 'aerea' && !escribiendo()) cambiarModo('rey');
  if (e.code === 'KeyQ') verCiudad();
  if (e.code === 'KeyR' && colocando && !escribiendo()) girarNuevo();
  else if (e.code === 'KeyR') abrirReinos();
  if (e.code === 'KeyY' && e.shiftKey) abrirArbol();
  else if (e.code === 'KeyY') abrirRey();
  if (e.code === 'KeyI') abrirImperios();
  if (e.code === 'KeyU') abrirMochila();
  if (e.code === 'KeyT') gritoDeGuerra();
  if (e.code === 'KeyK') alternarCaminos();
  if (e.code === 'F9') { e.preventDefault(); abrirTrucos(); }
  teclas.add(e.code);
  if (e.code === 'KeyV' && e.shiftKey) { ponerTercera(!tercera); if (estado.modo !== 'rey') cambiarModo('rey'); avisar(tercera ? '🎥 Vista en tercera persona: la cámara va detrás del Rey (Mayús+V para volver a la cenital).' : '🎥 Vista cenital del Rey.'); return; } // v0.83
  if (e.code === 'KeyV') cambiarModo();
  if (e.code === 'Enter' && eligiendoSitio && sitio?.fijo && !estado.ciudad) { void abrirFundar(); return; }
  if (e.code === 'KeyF' && !estado.ciudad) { if (eligiendoSitio && sitio?.fijo) void abrirFundar(); else elegirSitio(true); }
  if (e.code === 'KeyX') elegirSitio();
  if (e.code === 'KeyB') alternarMenu();
  if (e.code === 'KeyG') cambiarOrden();
  if (e.code === 'KeyZ' && !e.repeat) alternarTactico();
  if (e.code === 'KeyP' && !e.repeat) abrirInformes();
  if (e.code === 'KeyE') accion();
  if ((e.code === 'Space' || e.code === 'KeyJ') && !e.repeat) atacarRey();
  if (e.code === 'KeyX' && !e.repeat) hachazo();
  if (e.code === 'KeyM') alternarMontura();
  if (e.code === 'KeyL' && !escribiendo()) { abrirLibro(ctxLibro); return; }
  if (e.code === 'KeyC' || e.code === 'Home') irAlRey();
  if (e.code === 'Escape' && pintandoCamino) { if (!cancelarPlan()) alternarCaminos(false); return; }
  if ((e.code === 'Enter' || e.code === 'NumpadEnter') && pintandoCamino && plan) { confirmarPlan(); return; }
  if (e.code === 'Escape' && moviendoCompania !== null) { moviendoCompania = null; avisar('Orden cancelada.'); return; }
  if (e.code === 'Escape' && tactico) { if (selTropas.size) { selTropas.clear(); avisar('Selección vacía. Esc otra vez para salir del modo táctico.'); } else alternarTactico(false); return; }
  if (e.code === 'Escape') { if (eligiendoSitio) elegirSitio(false); else if (colocando) colocando = null; else if ($('menu-construir').hidden || !menuArriba()) { seleccionar(null); cerrarMenu(); } }
  if (e.code === 'Equal' || e.code === 'NumpadAdd') zoomObjetivo = Math.min(S_MAX, zoomObjetivo * 1.4);
  if (e.code === 'Minus' || e.code === 'NumpadSubtract') zoomObjetivo = Math.max(S_MIN, zoomObjetivo / 1.4);
  const dig = /^Digit([0-9])$/.exec(e.code);
  if (dig && $('menu-construir').hidden && estado.modo === 'rey' && !escribiendo()) { const c = consumibles()[(+dig[1] + 9) % 10]; if (c) usarObjeto(c); }
  if (dig && !$('menu-construir').hidden) { const t = E.ORDEN_ED[(+dig[1] + 9) % 10 + (teclas.has('ShiftLeft') ? 10 : 0)]; if (t) elegirEdificio(t); }
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', (e) => teclas.delete(e.code));
addEventListener('blur', () => teclas.clear());

// ---------------- Administrador y trucos (v0.16) ----------------
const ADMIN_EMAIL = 'andreuplca@gmail.com';
const HASH_ADMIN = 'cd2001593e13c43eb1b0f5e24ad04364d7953bdafe5a012cd1031d417c8b4730';
const trucos = { libre: false, dios: false, rapido: false };
function esAdmin() {
  if (N.cuentaActual()?.email?.toLowerCase() === ADMIN_EMAIL) return true;
  try { return localStorage.getItem(CLAVE + '.admin') === HASH_ADMIN; } catch { return false; }
}
async function probarCodigoAdmin(codigo: string) {
  const datos = new TextEncoder().encode('era-admin:' + codigo.trim().toLowerCase());
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', datos))].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (h !== HASH_ADMIN) return false;
  try { localStorage.setItem(CLAVE + '.admin', h); } catch { /* nada */ }
  return true;
}
function abrirTrucos() {
  if (!esAdmin()) return;
  $('dlg-trucos').hidden = false;
  pintarTrucos();
}
function pintarTrucos() {
  const t = trucos;
  $('trucos-estado').innerHTML = `Mundo: semilla <b>${M.SEMILLA}</b>${M.SEMILLA === M.SEMILLA_ORIGINAL ? ' (original)' : ''} · Era <b>${E.eraDe(estado.eco)}</b> · ${t.libre ? '🔓 todo desbloqueado' : ''} ${t.dios ? '🛡 invulnerable' : ''} ${t.rapido ? '⚡ rápido' : ''}`;
}
async function truco(accion: string) {
  const eco = estado.eco, c = estado.ciudad;
  switch (accion) {
    case 'recursos': for (const r of E.RECURSOS) eco.rec[r] += 10000; eco.poblacion = Math.max(eco.poblacion, 40); avisar('+10.000 de todo', 'bien'); break;
    case 'era': if (eco.era === 5) break; eco.era = E.eraDe(eco) + 1; firmaMenu = ''; avisar(`Ahora: ${E.ERAS[eco.era - 1].nombre}`, 'bien'); break;
    case 'castillo': if (c) { c.nivel = Math.min(E.NIVELES_CASTILLO, c.nivel + 1); c.radio = E.CASTILLO[c.nivel - 1].radio; avisar('Castillo a nivel ' + c.nivel, 'bien'); } break;
    case 'obras': for (const b of eco.edificios) { b.obra = 0; b.falta = undefined; } if (estado.ciudad?.mejora) { estado.ciudad.mejora.falta = undefined; estado.ciudad.mejora.obra = 0.01; } avisar('Obras terminadas', 'bien'); break;
    case 'libre': trucos.libre = !trucos.libre; firmaMenu = ''; break;
    case 'dios': trucos.dios = !trucos.dios; break;
    case 'rapido': trucos.rapido = !trucos.rapido; break;
    case 'horda': estado.mil.horda.proxima = 0; avisar('¡Horda ahora!', 'mal'); break;
    case 'inicio': { const [x, y] = M.inicio(); estado.rey.x = x + 0.5; estado.rey.y = y + 0.5; irAlRey(); break; }
    case 'z4': { const z = estado.z4; z.frag.rompehielos = z.frag.climatizada = Z4.FRAG_NEC; z.hecho.rompehielos = z.hecho.climatizada = true; z.forja = true; z.vuelo = true; estado.eco.hallazgos = [...new Set([...(estado.eco.hallazgos ?? []), 'forja'])]; avisar('❄ Rompehielos, armaduras climatizadas, forja y vuelo polar', 'bien'); break; } // v0.99.149
    case 'rendir': { for (const id of RH.ORDEN_HIELO) if (!estado.hielo.capitales.includes(id)) estado.hielo.capitales.push(id); estado.z4.vuelo = true; avisar('🏳 (truco) Todos los reinos del hielo se te rinden.'); firmaPanel = ''; break; } // v0.99.152
    case 'lejos': { estado.rey.x = 1500 + Math.random() * (M.ANCHO - 3000); estado.rey.y = 1500 + Math.random() * (M.ALTO - 3000); asegurarSuelo(); irAlRey(); break; }
    case 'borrar':
    case 'cero': {
      if (!confirm('¿EMPEZAR DE CERO? Se borra tu partida (también la de la nube) y tu ciudad desaparece del mapa. El Rey vuelve al inicio y podrás elegir otra vez dónde poner tu castillo.')) return;
      listoParaGuardar = false;
      $('dlg-trucos').hidden = true;
      avisar('Borrando tu partida…');
      if (N.cuentaActual() && N.nubeConfigurada) {
        await N.borrarCiudad().catch(() => {});
        if (!(await N.borrarPartida().catch(() => false))) { avisar('No se pudo borrar la partida de la nube. Inténtalo otra vez.', 'mal'); listoParaGuardar = true; return; }
      }
      try {
        // la copia local de la cuenta y la de invitado (si no, una cuenta sin partida adoptaría la de invitado)
        for (const k of [claveLocal(), CLAVE, CLAVE + '.subir']) localStorage.removeItem(k);
      } catch { /* nada */ }
      location.reload();
      return;
    }
    case 'nuevo-mundo':
    case 'mundo-original': {
      const nueva = accion === 'nuevo-mundo' ? 1 + Math.floor(Math.random() * 2_000_000_000) : M.SEMILLA_ORIGINAL;
      if (!confirm(accion === 'nuevo-mundo' ? '¿RESETEAR EL MAPA? Se genera un mundo nuevo y tu partida empieza de cero.' : '¿Volver al mundo original? Tu partida empieza de cero.')) return;
      // con la nube, para todos; si no, en este navegador
      if (N.cuentaActual() && N.nubeConfigurada) await N.nuevoMundoParaTodos(nueva);
      listoParaGuardar = false;
      try { localStorage.setItem(M.CLAVE_SEMILLA, String(nueva)); localStorage.removeItem(claveLocal()); } catch { /* nada */ }
      location.reload();
      return;
    }
  }
  pintarTrucos();
  guardar();
}
/** Cada fotograma: los trucos que duran. */
function aplicarTrucos() {
  if (trucos.dios) { estado.mil.rey.muerto = 0; estado.mil.rey.vida = C.vidaRey(estado.mil); }
}
$('dlg-trucos').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-truco]');
  if (b) void truco(b.dataset.truco!);
});
$('b-cerrar-trucos').onclick = () => { $('dlg-trucos').hidden = true; };
$('b-admin').onclick = async () => {
  const ok = await probarCodigoAdmin($<HTMLInputElement>('codigo-admin').value);
  $<HTMLInputElement>('codigo-admin').value = '';
  if (!ok) return avisar('Código incorrecto.', 'mal');
  avisar('Modo administrador activado: F9 abre los trucos.', 'bien');
  pintarOpcionesAdmin();
};
$('b-abrir-trucos').onclick = () => { cerrarOpciones(); abrirTrucos(); };
function pintarOpcionesAdmin() {
  const a = esAdmin();
  $('op-admin-codigo').hidden = a;
  $('b-abrir-trucos').hidden = !a;
}
/** La nube manda en la semilla: si ha cambiado (el administrador reseteó el mapa), se adopta y se recarga. */
async function sincronizarSemilla() {
  const s = await N.leerSemillaMundo();
  if (!s || s === M.SEMILLA) return;
  try {
    localStorage.setItem(M.CLAVE_SEMILLA, String(s));
    localStorage.removeItem(claveLocal());
  } catch { return; }
  location.reload();
}

// ---------------- Caminos, tráfico y ciudadanos ----------------
let pintandoCamino = false;
/** v0.68: qué pinta la herramienta: camino, tramo de muro o puerta. */
let trazo: 'camino' | 'calzada' | 'parada' | 'distrito' | 'rampa' | 'muelle' | MU.Clase = 'camino';
/** v0.77: distrito que se pinta. */
let distritoSel = 0;
const hayParada = (x: number, y: number) => LN.lineasDe(estado.eco).some((l) => l.includes(K.clave(x, y)));
let servicioLinea: LN.Servicio | null = null;
/** v0.76: línea en la que se ponen las paradas. */
let lineaSel = 0;
const hayCalzada = (x: number, y: number) => (estado.eco.calzadas ?? []).includes(K.clave(x, y));
/** v0.99.54: botones para elegir el modelo de transporte de una clase (modelos.ts). */
function botonesModelo(clase: MO.Clase) {
  const era = E.eraDe(estado.eco), act = MO.elegido(clase, era, estado.eco.modelos);
  return (MO.disponibles(clase, era) as (MO.ModeloLinea | MO.ModeloMercante)[]).map((m) => {
    const datos = 'plazas' in m ? `${m.plazas} plazas · velocidad ${m.vel} · ${m.mant} oro/min por vehículo` : `llega cada ${m.cada} s · carga ×${m.carga} · ${Math.round((m.carga * 180 / m.cada) * 100)} % del oro del clásico`;
    return `<button class="bt mini${m.id === act.id ? ' activo' : ''}" data-modelo="${clase}:${m.id}" title="${esc(`${m.nombre}: ${m.desc} (${datos})`)}">${m.nombre}</button>`;
  }).join('');
}
function barraTrazo() {
  const b = $('barra-trazo');
  b.hidden = !pintandoCamino;
  document.body.classList.toggle('trazando', pintandoCamino);
  if (!pintandoCamino) return;
  const era = E.eraDe(estado.eco), cs = (c: E.Coste) => textoRec(c);
  const r = K.resumen(analisisVial, estado.eco.edificios), trafico = ` · 🚦 ${r.atascos ? `<b class="neg">${r.atascos} tramos atascados</b>` : 'sin atascos'} · frenados ${r.frenados} · aislados ${r.aislados} · rendimiento ${Math.round(r.media * 100)} %`;
  const vh = MO.elegido('linea', era, estado.eco.modelos), ls = LN.lineasDe(estado.eco), sl = servicioLinea;
  lineaSel = Math.min(lineaSel, Math.max(0, ls.length - 1));
  const np = ls[lineaSel]?.length ?? 0, el = sl?.lineas[lineaSel];
  const botones = ls.map((l, i) => `<button class="bt mini${i === lineaSel ? ' activo' : ''}" data-linea="${i}" style="border-color:${LN.COLORES_LINEA[i]}"><i style="display:inline-block;width:9px;height:9px;background:${LN.COLORES_LINEA[i]};margin-right:3px"></i>${i + 1}</button>`).join('')
    + (ls.length < LN.MAX_LINEAS && (!ls.length || ls[ls.length - 1].length) ? '<button class="bt mini" data-linea="nueva">＋ Nueva línea</button>' : '');
  const mant = LN.mantenimiento(estado.eco);
  const modelos = `<br>🚌 Modelo: ${botonesModelo('linea')}${mant ? ` · cuestan ${Math.round(mant * 10) / 10} oro/min` : ''}`;
  const linea = `${botones}${modelos}<br>Línea ${lineaSel + 1}: ${np} paradas · ${LN.numVehiculos(np)} × ${vh.nombre} (${vh.plazas} plazas)${el ? (el.activa ? ' · funciona' : ` · <b class="neg">${el.motivo}</b>`) : ''} · Todas: ${sl?.activa ? `<b>${sl.total}</b> viajeros de ${sl.capacidad} posibles · ${sl.viajeros.size} edificios servidos` : `<b class="neg">${sl?.motivo ?? 'sin paradas'}</b>`}`;
  const ds = estado.eco.distritos ?? [];
  distritoSel = Math.min(distritoSel, Math.max(0, ds.length - 1));
  const dsel = ds[distritoSel];
  const distrito = `${ds.map((d, i) => `<button class="bt mini${i === distritoSel ? ' activo' : ''}" data-distrito="${i}" style="border-color:${DI.COLORES_DISTRITO[i]}"><i style="display:inline-block;width:9px;height:9px;background:${DI.COLORES_DISTRITO[i]};margin-right:3px"></i>${esc(d.nombre)}</button>`).join('')}${ds.length < DI.MAX_DISTRITOS ? '<button class="bt mini" data-distrito="nuevo">＋ Nuevo distrito</button>' : ''}`
    + (dsel ? `<br><b>${esc(dsel.nombre)}</b> · ${dsel.casillas.length} casillas · normas (máx. ${DI.MAX_NORMAS}): ${DI.IDS_NORMAS.map((n) => `<button class="bt mini${dsel.normas.includes(n) ? ' activo' : ''}" data-norma="${n}" title="${esc(DI.NORMAS[n].desc)}">${DI.NORMAS[n].nombre}</button>`).join('')}<br><small>${dsel.normas.map((n) => `${DI.NORMAS[n].nombre}: ${DI.NORMAS[n].desc}`).join(' · ') || 'Sin normas: elige hasta 2 (pasa el ratón por encima para ver qué hacen).'}</small>` : '<br>Crea un distrito y píntalo arrastrando sobre el mapa.');
  const am = ARD.amarres(estado.eco.muelles?.length ?? 0);
  const txt = trazo === 'muelle' ? `⚓ Muelle · ${cs(ARD.costeMuelle(era))} por casilla · arrastra sobre el agua desde la orilla (cerca de tu ciudad) · cada ${ARD.CASILLAS_AMARRE} casillas, un amarre para un barco de guerra · tienes ${am} amarre${am === 1 ? '' : 's'}` : trazo === 'rampa' ? `⛰ Rampa · ${cs(M.COSTE_RAMPA)} · toca el borde recto de un acantilado para tallar una rampa: tu gente, tus tropas y tú podréis subir y bajar por ahí` : trazo === 'distrito' ? `🗺 Distritos · gratis · arrastra para pintar el distrito elegido (sobre él, lo borra) · ${distrito}` : trazo === 'parada' ? `🚏 Parada · ${cs(LN.COSTE_PARADA)} · toca un camino (o una parada para quitarla) · ${linea}` : trazo === 'calzada' ? `Calzada principal · ${cs(K.COSTE_CALZADA)} sobre un camino · ${String(K.CAP_CALZADA).replace(".", ",")}× tráfico y más rápida${trafico}` : trazo === 'camino' ? `Camino · ${cs(K.COSTE_CAMINO)} por casilla${trafico}` : `${MU.nombreMuro(era, trazo)} · ${cs(MU.costeMuro(era, trazo))} · aguanta ${MU.vidaMax(era, trazo)}`;
  const firma = trazo + '|' + lineaSel + '|' + distritoSel + '|' + txt;
  if (b.dataset.f === firma) return;
  b.dataset.f = firma;
  b.querySelectorAll<HTMLElement>('[data-trazo]').forEach((x) => x.classList.toggle('activo', x.dataset.trazo === trazo));
  $('bt-texto').innerHTML = txt + (trazo === 'puerta' ? ' · tus vecinos pasan, el enemigo no' : trazo === 'muro' ? ' · arrastra para trazar' : trazo === 'torreon' ? ' · dispara desde lo alto, en la línea del muro' : '');
}
let analisisVial: K.Analisis = { vial: new Map(), rutas: new Map(), carga: new Map(), atascos: new Set() };
let vialT = 0, firmaVial = '';
// v0.99.4: los caminos en un Set (antes se buscaba en la lista entera cada vez) y la gente los PREFIERE al andar
let setCaminos = new Set<number>(), refCaminos: number[] | undefined, lenCaminos = -1;
function caminosSet() {
  const l = estado.eco.caminos;
  if (l !== refCaminos || (l?.length ?? 0) !== lenCaminos) {
    refCaminos = l; lenCaminos = l?.length ?? 0; setCaminos = new Set(l ?? []);
    // camino nuevo o quitado: todos recalculan su ruta para aprovecharlo
    for (const h of habitantes) { h.ruta = undefined; h.bloq = undefined; }
    for (const r of recados) r.ruta = undefined;
  }
  return setCaminos;
}
function hayCamino(x: number, y: number) { return caminosSet().has(K.clave(x, y)); }
// v0.99.7: las calles unidas al castillo (todo edificio tiene que tocar una) y las casillas sólidas de los edificios
let unidasSet = new Set<number>(), todasCalles = new Set<number>(), firmaUnidas = '';
function callesUnidas() {
  const c = estado.ciudad;
  if (!c) return unidasSet;
  const l = estado.eco.caminos ?? [], pl = estado.eco.puentes ?? [];
  let h = 0;
  for (const k of l) h = (h + k * 7) % 1e12;
  for (const k of pl) h = (h + k * 13) % 1e12;
  const f = `${l.length}/${pl.length}/${h}/${c.x},${c.y},${c.tam ?? c.nivel}`;
  if (f !== firmaUnidas) { firmaUnidas = f; todasCalles = new Set([...l, ...pl]); unidasSet = CA.conectadas(todasCalles, rectCastillo(c)); }
  return unidasSet;
}
let solidoSet = new Set<number>(), firmaSolido = '';
/** Rehace (si cambió algo) las casillas que nadie puede atravesar: los edificios y el castillo. Una vez por fotograma. */
function actualizarSolidos() {
  const c = estado.ciudad, eds = estado.eco.edificios;
  let h = 0;
  for (const b of eds) h += b.id * 31 + b.x * 7 + b.y + (b.rot ?? 0) * 1009;
  const f = `${eds.length}/${h}/${c ? c.x + ',' + c.y + ',' + (c.tam ?? c.nivel) : ''}`;
  if (f === firmaSolido) return;
  firmaSolido = f;
  solidoSet = CA.solidos(eds, c ? rectCastillo(c) : undefined);
  for (const v of habitantes) { v.ruta = undefined; v.bloq = undefined; } // con un edificio nuevo en medio, cada uno busca otro camino
  for (const r of recados) r.ruta = undefined;
}
/** v0.99.7: un edificio de la ciudad que no toca ninguna calle unida al castillo. */
function sinCalle(b: Edificio) {
  const c = estado.ciudad;
  if (!c || CA.SIN_CALLE.has(b.tipo) || b.colonia !== undefined || !dentroCiudad(b.x + 1, b.y + 1)) return false;
  return !CA.tieneCalle(rectEd(b), callesUnidas(), rectCastillo(c));
}
const solido = (x: number, y: number) => solidoSet.has(K.clave(Math.floor(x), Math.floor(y)));
AN.preferencia.coste = (x, y) => (caminosSet().has(K.clave(x, y)) ? 0.35 : 1);
function motivoNoCamino(x: number, y: number): string | null {
  const c = estado.ciudad;
  if (!c) return 'Primero funda tu ciudad.';
  const norte = y < -M.BANQUISA && Math.hypot(x + 0.5 - estado.rey.x, y + 0.5 - estado.rey.y) <= 40; // v0.99.152: carreteras en la nieve del norte, cerca del Rey
  if (!norte && Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y) > c.radio + 6) return 'Demasiado lejos de tu territorio (en el norte helado, se hacen cerca del Rey).';
  const t = M.tipoEn(x, y);
  if (M.VELOCIDAD[t] <= 0 || (t === T.RIO && !M.esVado(x, y))) return 'Ahí no se puede hacer camino (en los ríos, solo por los vados o con puente).';
  const r = rectCastillo(c);
  if (x >= r.x && x < r.x + 3 && y >= r.y - 1 && y < r.y + 3) return 'Ahí está el castillo.';
  if (estado.eco.edificios.some((b) => HU.contiene(b, x, y))) return 'Ahí hay un edificio.';
  { const g = estado.eco.edificios.find((b) => PA.enParcela(b, x, y)); if (g) return `Ahí están los ${g.tipo === 'granja' ? 'campos de la granja' : 'corrales de la granja ganadera'}.`; } // v0.99.66
  return null;
}
/** v0.68: dónde se puede levantar un tramo de muro o una puerta (las puertas sí van sobre un camino). */
function motivoNoMuro(x: number, y: number, clase: MU.Clase): string | null {
  if (RT.activa(estado.retos, 'sin_murallas')) return 'Modo reto «Sin murallas»: en este reino no se levantan muros ni puertas.';
  const no = motivoNoCamino(x, y);
  if (no) return no.replace('hacer camino', 'levantar un muro');
  if (hayPuente(x, y)) return 'No se puede levantar un muro sobre un puente.';
  if (clase !== 'puerta' && hayCamino(x, y)) return 'Ahí hay un camino: pon una puerta o quita el camino.';
  if (Math.hypot(x + 0.5 - estado.rey.x, y + 0.5 - estado.rey.y) < 0.9) return 'El Rey está ahí.';
  return null;
}
function ponerMuro(x: number, y: number, clase: MU.Clase, avisa: boolean) {
  const no = motivoNoMuro(x, y, clase) ?? MU.poner(estado.eco, x, y, clase);
  if (no) { if (avisa || no.startsWith('Te falta')) avisar(no, 'mal'); if (no.startsWith('Te falta')) { pintandoCamino = false; actualizarBotones(); } return false; }
  return true;
}
function ponerCamino(x: number, y: number) {
  { const t = M.tipoEn(x, y); if (!hayPuente(x, y) && (MAR.navegable(t) || t === T.ACANTILADO || NV.hieloPisable(y, t))) return ponerPuente(x, y); } // v0.99.152: puentes sobre el hielo
  if (hayCamino(x, y) || motivoNoCamino(x, y)) return false;
  if (MU.bloquea(estado.eco, x, y, false)) return false; // un muro (sobre una puerta sí vale)
  if (!E.pagar(estado.eco, K.COSTE_CAMINO)) { avisar('Te falta piedra para el camino (2 por casilla).', 'mal'); pintandoCamino = false; actualizarBotones(); return false; }
  (estado.eco.caminos ??= []).push(K.clave(x, y));
  firmaVial = '';
  return true;
}
/** v0.73: convierte un camino en calzada principal (si no hay camino, lo pone primero). */
/** v0.77: pinta una casilla del distrito elegido (dentro del territorio, con un margen). */
function pintarDistrito(x: number, y: number) {
  const c = estado.ciudad;
  if (!c || Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y) > c.radio + 2) return false;
  return DI.pintar(estado.eco, distritoSel, x, y);
}
/** v0.77: los distritos: casillas teñidas con su color (con la herramienta abierta) y su nombre en el centro. */
function dibujarDistritos(nombres = false) {
  const ds = estado.eco.distritos;
  if (!ds?.length || cam.s < 3) return;
  const s = cam.s, ver = pintandoCamino && trazo === 'distrito';
  ds.forEach((d, i) => {
    if (!d.casillas.length) return;
    let sx = 0, sy = 0;
    const col = DI.COLORES_DISTRITO[i], set = new Set(d.casillas);
    for (const k of d.casillas) {
      const [x, y] = K.deClave(k); sx += x; sy += y;
      if (nombres || (!ver && s < 6)) continue;
      const [px, py] = aPantalla(cam, x, y);
      if (px < -s || py < -s || px > cam.W + s || py > cam.H + s) continue;
      if (ver) { ctx.globalAlpha = 0.28; ctx.fillStyle = col; ctx.fillRect(px, py, s, s); ctx.globalAlpha = 1; }
      ctx.fillStyle = col; const w = Math.max(1, s / 10); // borde del distrito
      if (!set.has(K.clave(x, y - 1))) ctx.fillRect(px, py, s, w);
      if (!set.has(K.clave(x, y + 1))) ctx.fillRect(px, py + s - w, s, w);
      if (!set.has(K.clave(x - 1, y))) ctx.fillRect(px, py, w, s);
      if (!set.has(K.clave(x + 1, y))) ctx.fillRect(px + s - w, py, w, s);
    }
    if (nombres && s <= 40) rotulo(d.nombre, ...aPantalla(cam, sx / d.casillas.length + 0.5, sy / d.casillas.length + 0.5), Math.max(11, Math.min(16, s * 0.6)), col);
  });
}
function ponerCalzada(x: number, y: number, avisa: boolean) {
  if (hayCalzada(x, y)) return false;
  if (!hayCamino(x, y)) {
    const no = MU.bloquea(estado.eco, x, y, false) ? 'Ahí hay un muro.' : motivoNoCamino(x, y);
    if (no || hayPuente(x, y)) { if (avisa && no) avisar(no, 'mal'); return false; }
    if (!E.puedePagar(estado.eco, { piedra: K.COSTE_CAMINO.piedra + K.COSTE_CALZADA.piedra, madera: K.COSTE_CALZADA.madera })) { avisar('Te falta material para la calzada.', 'mal'); pintandoCamino = false; actualizarBotones(); return false; }
    if (!ponerCamino(x, y)) return false;
  }
  if (!E.pagar(estado.eco, K.COSTE_CALZADA)) { avisar('Te falta material para la calzada.', 'mal'); pintandoCamino = false; actualizarBotones(); return false; }
  (estado.eco.calzadas ??= []).push(K.clave(x, y));
  firmaVial = '';
  return true;
}
function quitarCalzada(x: number, y: number) {
  const l = estado.eco.calzadas ?? [], i = l.indexOf(K.clave(x, y));
  if (i < 0) return false;
  l.splice(i, 1);
  estado.eco.rec.piedra += Math.floor(K.COSTE_CALZADA.piedra / 2); estado.eco.rec.madera += Math.floor(K.COSTE_CALZADA.madera / 2);
  firmaVial = '';
  return true;
}
function quitarCamino(x: number, y: number) {
  quitarCalzada(x, y);
  for (const l of LN.lineasDe(estado.eco)) { const i = l.indexOf(K.clave(x, y)); if (i >= 0) l.splice(i, 1); }
  if (quitarPuente(x, y)) return true;
  const l = estado.eco.caminos ?? [], i = l.indexOf(K.clave(x, y));
  if (i < 0) return false;
  l.splice(i, 1);
  estado.eco.rec.piedra += K.COSTE_CAMINO.piedra;
  firmaVial = '';
  return true;
}

// ---------------- v0.99.7: trazar en línea y confirmar ----------------
// Arrastrar ya no construye al momento: dibuja una línea recta (un rectángulo para los distritos) que se queda «en
// plano». Se pueden trazar varios tramos; luego ✔ Construir (o Enter) lo hace todo de una vez y ✖ (o Esc) lo borra.
type TrazoPlan = 'camino' | 'calzada' | 'distrito' | 'muelle' | MU.Clase;
let plan: { trazo: TrazoPlan; quitar: boolean; casillas: number[] } | null = null;
let tramo: { x0: number; y0: number; x1: number; y1: number; quitar: boolean } | null = null;
const casillasTramo = (t: NonNullable<typeof tramo>) => (trazo === 'distrito' ? CA.rectangulo(t.x0, t.y0, t.x1, t.y1) : CA.lineaRecta(t.x0, t.y0, t.x1, t.y1));
/** Todas las casillas en plano (las confirmadas a medias y el tramo que se arrastra), sin repetir. */
function casillasPlan(): number[] {
  const l = [...(plan?.casillas ?? [])], vistas = new Set(l);
  if (tramo) for (const [x, y] of casillasTramo(tramo)) { const k = K.clave(x, y); if (!vistas.has(k)) { vistas.add(k); l.push(k); } }
  return l;
}
/** ¿Hay algo que quitar en esa casilla con la herramienta elegida? (al empezar a arrastrar sobre algo, se borra). */
function hayAlgoParaQuitar(x: number, y: number, tz = trazo) {
  if (tz === 'distrito') return DI.distritoEn(estado.eco, x, y) === distritoSel;
  if (tz === 'calzada') return hayCalzada(x, y);
  if (tz === 'muelle') return hayMuelle(x, y);
  if (tz === 'camino') return hayCamino(x, y) || hayPuente(x, y);
  const m = MU.muroEn(estado.eco, x, y);
  return !!m && MU.claseDe(m) === tz;
}
/** Qué pasaría en esa casilla: 'ok' se hace, 'puente' (o túnel) sobre agua o roca, 'no' no se puede, 'ya' ya está hecho. */
function veredicto(x: number, y: number, quitar: boolean, tz: TrazoPlan = trazo as TrazoPlan): 'ok' | 'puente' | 'no' | 'ya' {
  if (quitar) return hayAlgoParaQuitar(x, y, tz) ? 'ok' : 'ya';
  const c = estado.ciudad;
  switch (tz) {
    case 'distrito': return !c || Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y) > c.radio + 2 ? 'no' : DI.distritoEn(estado.eco, x, y) === distritoSel ? 'ya' : 'ok';
    case 'camino': {
      if (hayCamino(x, y) || hayPuente(x, y)) return 'ya';
      const t = M.tipoEn(x, y);
      if (MAR.navegable(t) || t === T.ACANTILADO) return E.eraDe(estado.eco) >= 4 ? 'puente' : 'no';
      return motivoNoCamino(x, y) || MU.bloquea(estado.eco, x, y, false) ? 'no' : 'ok';
    }
    case 'muelle': { // v0.99.60: los muelles del puerto, sobre el agua y pegados a tierra o a otro muelle
      if (hayMuelle(x, y)) return 'ya';
      if (!MAR.navegable(M.tipoEn(x, y)) || !c || Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y) > c.radio + 6) return 'no';
      return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const t = M.tipoEn(x + dx, y + dy); return (M.VELOCIDAD[t] > 0 && !MAR.navegable(t)) || hayMuelle(x + dx, y + dy); }) ? 'ok' : 'no';
    }
    case 'calzada': return hayCalzada(x, y) ? 'ya' : hayCamino(x, y) || (!motivoNoCamino(x, y) && !MU.bloquea(estado.eco, x, y, false) && !hayPuente(x, y)) ? 'ok' : 'no';
    default: {
      const m = MU.muroEn(estado.eco, x, y);
      if (m && MU.claseDe(m) === tz) return 'ya';
      return motivoNoMuro(x, y, tz) ? 'no' : 'ok';
    }
  }
}
/** Lo que costaría construir el plano entero (y cuántas casillas se harían). */
function costePlan(): { coste: Coste; n: number; malas: number } {
  const coste: Coste = {}, sumar = (c: Coste) => { for (const [r, v] of Object.entries(c)) coste[r as Recurso] = (coste[r as Recurso] ?? 0) + (v as number); };
  let n = 0, malas = 0;
  const quitar = plan?.quitar ?? tramo?.quitar ?? false, era = E.eraDe(estado.eco);
  for (const k of casillasPlan()) {
    const [x, y] = K.deClave(k), v = veredicto(x, y, quitar);
    if (v === 'no') { malas++; continue; }
    if (v === 'ya') continue;
    n++;
    if (quitar || trazo === 'distrito') continue;
    if (v === 'puente') sumar(M.tipoEn(x, y) === T.ACANTILADO ? COSTE_TUNEL : COSTE_PUENTE);
    else if (trazo === 'muelle') sumar(ARD.costeMuelle(era));
    else if (trazo === 'camino') sumar(K.COSTE_CAMINO);
    else if (trazo === 'calzada') { sumar(K.COSTE_CALZADA); if (!hayCamino(x, y)) sumar(K.COSTE_CAMINO); }
    else sumar(MU.costeMuro(era, trazo as MU.Clase));
  }
  return { coste, n, malas };
}
function empezarTramo(x: number, y: number) {
  if (trazo === 'parada') return;
  if (trazo === 'distrito' && !estado.eco.distritos?.length) { DI.nuevo(estado.eco); distritoSel = 0; }
  if (plan && plan.trazo !== trazo) plan = null; // otra herramienta: empieza de cero
  tramo = { x0: x, y0: y, x1: x, y1: y, quitar: hayAlgoParaQuitar(x, y) };
  pintarPlan();
}
function cerrarTramo() {
  if (!tramo) return;
  const quitar = tramo.quitar;
  if (plan && plan.quitar !== quitar) plan = null; // de construir a quitar (o al revés): el plano anterior se descarta
  const cs = casillasPlan();
  tramo = null;
  plan = { trazo: trazo as TrazoPlan, quitar, casillas: cs };
  A.sonar('menu-abrir');
  pintarPlan();
}
function cancelarPlan(silencio = false) {
  if (!plan && !tramo) return false;
  plan = null; tramo = null;
  if (!silencio) A.sonar('menu-cerrar');
  pintarPlan();
  return true;
}
/** Construye (o quita) todo lo que hay en plano, en orden, hasta donde lleguen los materiales. */
function confirmarPlan() {
  if (!plan) return;
  const p = plan, tz = p.trazo;
  plan = null;
  let hechas = 0;
  for (const k of p.casillas) {
    const [x, y] = K.deClave(k), v = veredicto(x, y, p.quitar, tz);
    if (v === 'no' || v === 'ya') continue;
    let ok = false;
    if (p.quitar) ok = tz === 'distrito' ? (DI.borrar(estado.eco, x, y), true) : tz === 'calzada' ? quitarCalzada(x, y) : tz === 'muelle' ? quitarMuelle(x, y) : tz === 'camino' ? quitarCamino(x, y) : (MU.quitar(estado.eco, x, y), true);
    else ok = tz === 'distrito' ? !!pintarDistrito(x, y) : tz === 'camino' ? !!ponerCamino(x, y) : tz === 'calzada' ? ponerCalzada(x, y, false) : tz === 'muelle' ? ponerMuelle(x, y) : ponerMuro(x, y, tz, false);
    if (ok) hechas++;
    if (!pintandoCamino) break; // se acabó el material (ya avisaron)
  }
  firmaVial = '';
  if (hechas) {
    A.sonar('construir');
    const [x, y] = K.deClave(p.casillas[Math.floor(p.casillas.length / 2)]);
    if (!p.quitar && tz !== 'distrito') { JG.polvo(x + 0.5, y + 0.5, 10); JG.sacudir(0.05); }
    avisar(`${p.quitar ? 'Quitadas' : tz === 'distrito' ? 'Pintadas' : 'Construidas'} ${hechas} casilla${hechas === 1 ? '' : 's'}.`, 'bien');
    guardar();
  }
  pintarPlan();
  barraTrazo();
}
/** La parte de la barra con el plano: coste y los botones ✔ / ✖. */
function pintarPlan() {
  const caja = document.getElementById('bt-plan');
  if (!caja) return;
  const hay = (!!plan || !!tramo) && pintandoCamino;
  caja.hidden = !hay;
  if (!hay) return;
  const { coste, n, malas } = costePlan(), puede = E.puedePagar(estado.eco, coste);
  const que = (plan?.quitar ?? tramo?.quitar) ? 'Quitar' : (plan?.trazo ?? trazo) === 'distrito' ? 'Pintar' : 'Construir';
  $('bt-plan-txt').innerHTML = `<b>${n}</b> casilla${n === 1 ? '' : 's'}${Object.keys(coste).length ? ` · ${textoRec(coste)}` : ''}${malas ? ` · <span class="neg">${malas} no se pueden</span>` : ''}${!puede ? ' · <span class="neg">te falta material</span>' : ''}`;
  const ok = $('bt-ok') as HTMLButtonElement;
  ok.textContent = `✔ ${que}`;
  ok.disabled = n === 0 || !!tramo;
}
/** Al colocar un edificio: las calles que llegan al castillo en verde y las sueltas en rojo, para saber dónde se puede. */
function dibujarCallesColocar() {
  if (!colocando || CA.SIN_CALLE.has(colocando) || !estado.ciudad || cam.s < 4) return;
  const s = cam.s, u = callesUnidas(), w = Math.max(1, s / 8), t = performance.now() / 1000;
  ctx.save();
  for (const k of todasCalles) {
    const [x, y] = K.deClave(k), [px, py] = aPantalla(cam, x, y);
    if (px < -s || py < -s || px > cam.W + s || py > cam.H + s) continue;
    const bien = u.has(k);
    ctx.fillStyle = bien ? `rgba(130,230,100,${0.16 + 0.08 * Math.sin(t * 4)})` : 'rgba(230,80,60,0.22)';
    ctx.fillRect(px, py, s, s);
    ctx.strokeStyle = bien ? 'rgba(150,240,110,0.8)' : 'rgba(240,90,70,0.8)'; ctx.lineWidth = w;
    ctx.strokeRect(px + w / 2, py + w / 2, s - w, s - w);
  }
  ctx.restore();
}
/** Las casillas en plano sobre el mapa: verdes (se hacen), azules (puente), rojas (no se puede); al quitar, naranjas. */
function dibujarPlan() {
  if (!pintandoCamino || (!plan && !tramo)) return;
  const s = cam.s, quitar = plan?.quitar ?? tramo?.quitar ?? false, t = performance.now() / 1000;
  ctx.save();
  for (const k of casillasPlan()) {
    const [x, y] = K.deClave(k), [px, py] = aPantalla(cam, x, y);
    if (px < -s || py < -s || px > cam.W + s || py > cam.H + s) continue;
    const v = veredicto(x, y, quitar);
    const col = v === 'no' ? '224,70,50' : quitar ? '255,150,60' : v === 'puente' ? '90,170,240' : v === 'ya' ? '200,200,200' : '120,220,90';
    ctx.fillStyle = `rgba(${col},${v === 'ya' ? 0.15 : 0.32 + 0.1 * Math.sin(t * 5)})`;
    ctx.fillRect(px, py, s, s);
    ctx.strokeStyle = `rgba(${col},0.95)`; ctx.lineWidth = Math.max(1, s / 12);
    ctx.strokeRect(px + ctx.lineWidth / 2, py + ctx.lineWidth / 2, s - ctx.lineWidth, s - ctx.lineWidth);
  }
  ctx.restore();
}
// ---------------- v0.24: puentes, túneles y ferrocarril ----------------
let setPuentes = new Set<number>(), firmaPuentes = -1;
function hayPuente(x: number, y: number) {
  const l = estado.eco.puentes;
  if (!l?.length) return false;
  if (l.length !== firmaPuentes) { setPuentes = new Set(l); firmaPuentes = l.length; }
  return setPuentes.has(K.clave(Math.floor(x), Math.floor(y)));
}
/** v0.99.60: muelles del puerto (armada.ts): casillas de agua donde atraca la flota de guerra. */
let setMuelles = new Set<number>(), firmaMuelles = -1;
function hayMuelle(x: number, y: number) {
  const l = estado.eco.muelles;
  if (!l?.length) return false;
  if (l.length !== firmaMuelles) { setMuelles = new Set(l); firmaMuelles = l.length; }
  return setMuelles.has(K.clave(Math.floor(x), Math.floor(y)));
}
function ponerMuelle(x: number, y: number) {
  const l = (estado.eco.muelles ??= []);
  if (l.length >= 120) { avisar('Ya tienes 120 casillas de muelle.', 'mal'); return false; }
  if (!E.pagar(estado.eco, ARD.costeMuelle(E.eraDe(estado.eco)))) { avisar('No te llega el material para más muelle.', 'mal'); pintandoCamino = false; return false; }
  l.push(K.clave(x, y)); firmaMuelles = -1;
  return true;
}
function quitarMuelle(x: number, y: number) {
  const l = estado.eco.muelles ?? [], i = l.indexOf(K.clave(x, y));
  if (i < 0) return false;
  l.splice(i, 1); firmaMuelles = -1;
  return true;
}
function dibujarMuelles() {
  const l = estado.eco.muelles, s = cam.s, w = cam.W / 2 / s + 2, h = cam.H / 2 / s + 2, era = E.eraDe(estado.eco), dano = estado.eco.muelleDano ?? {}, vm = ARD.vidaMuelle(era);
  dibujarPuestosNavales();
  if (!l?.length || s < 1.5) return;
  const sp = MUE.muelleEra(era), tt = performance.now() / 1000;
  for (const k of l) {
    const [x, y] = K.deClave(k);
    if (Math.abs(x - cam.x) > w || Math.abs(y - cam.y) > h) continue;
    const [px, py] = aPantalla(cam, x, y);
    ctx.drawImage(sp, Math.round(px), Math.round(py), Math.ceil(s), Math.ceil(s));
    const d = dano[k];
    if (d) { // quemado por los corsarios: tizne y llamas
      const f = Math.min(1, d / vm);
      ctx.fillStyle = `rgba(30,20,10,${0.25 + f * 0.5})`; ctx.fillRect(px, py, s, s);
      if (f > 0.3) { ctx.fillStyle = (Math.floor(tt * 8 + x) % 2) ? '#ff8a30' : '#ffd060'; ctx.fillRect(px + s * 0.35, py + s * 0.3, s * 0.3, s * 0.4 * f); }
    }
  }
  // la flota atracada: un barco junto a cada amarre, meciéndose
  if (estado.mil.navegando) return;
  (estado.mil.flota ?? []).slice(0, ARD.amarres(l.length)).forEach((u, i) => {
    const [x, y] = K.deClave(l[Math.min(l.length - 1, i * ARD.CASILLAS_AMARRE + 1)]);
    if (Math.abs(x - cam.x) > w || Math.abs(y - cam.y) > h) return;
    const im = spriteU[u.tipo]?.[Math.floor(tt * 1.5 + i) % 2];
    if (!im) return;
    const k2 = s / TS, [px, py] = aPantalla(cam, x + 0.5, y + (i % 2 ? -0.1 : 1.9)), mece = Math.sin(tt * 1.6 + i) * k2;
    ctx.fillStyle = 'rgba(0,20,40,0.25)'; ctx.fillRect(Math.round(px - (im.width * k2) / 2), Math.round(py - k2), im.width * k2, 2 * k2);
    ctx.drawImage(im, Math.round(px - (im.width * k2) / 2), Math.round(py - im.height * k2 + mece), im.width * k2, im.height * k2);
  });
}
/** v0.99.61: puesto naval en cada isla conquistada (allí la flota se repara). */
const orillaIsla = new Map<string, [number, number]>();
function dibujarPuestosNavales() {
  const s = cam.s;
  if (s < 1 || cam.x > 400) return;
  const w = cam.W / 2 / s + 4, h = cam.H / 2 / s + 4, sp = MUE.puestoNaval();
  for (const l of IS.islasCerca(cam.x - w, cam.y - h, cam.x + w, cam.y + h)) {
    if (!estado.islas.conquistadas.includes(l.clave)) continue;
    let p = orillaIsla.get(l.clave);
    if (!p) { // la orilla este de la isla: primera casilla de agua mirando desde el centro
      p = [l.x + l.rx, l.y];
      for (let d = 0; d < l.rx + 20; d++) if (MAR.navegable(M.tipoEn(l.x + d, l.y))) { p = [l.x + d - 1, l.y]; break; }
      orillaIsla.set(l.clave, p);
    }
    if (Math.abs(p[0] - cam.x) > w || Math.abs(p[1] - cam.y) > h) continue;
    const [px, py] = aPantalla(cam, p[0] - 1, p[1] - 1.5);
    ctx.drawImage(sp, Math.round(px), Math.round(py), Math.ceil(2 * s), Math.ceil(2 * s));
  }
}
const COSTE_PUENTE: Coste = { hierro: 6, piedra: 6 }, COSTE_TUNEL: Coste = { piedra: 10, carbon: 4 };
let avisoPuenteT = 0;
function ponerPuente(x: number, y: number) {
  const aviso = (t: string) => { if (performance.now() - avisoPuenteT > 2500) { avisoPuenteT = performance.now(); avisar(t, 'mal'); } return false; };
  if (E.eraDe(estado.eco) < 4) return aviso('Los puentes y túneles llegan en la Era Industrial.');
  const c = estado.ciudad, r = estado.rey;
  const cerca = (c && Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y) <= c.radio + 6) || Math.hypot(x + 0.5 - r.x, y + 0.5 - r.y) <= 40;
  if (!cerca) return aviso('Los puentes se hacen cerca de tu territorio o de tu Rey.');
  const l = (estado.eco.puentes ??= []);
  if (l.length >= 400) return aviso('Ya tienes 400 casillas de puentes y túneles.');
  const pegado = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const t = M.tipoEn(x + dx, y + dy); return (M.VELOCIDAD[t] > 0 && !MAR.navegable(t)) || hayPuente(x + dx, y + dy) || t === T.RIO; });
  if (!pegado) return aviso('Un puente tiene que salir de tierra firme o de otro puente.');
  const tunel = M.tipoEn(x, y) === T.ACANTILADO;
  if (!E.pagar(estado.eco, tunel ? COSTE_TUNEL : COSTE_PUENTE)) return aviso(tunel ? 'Un túnel cuesta 10 de piedra y 4 de carbón por casilla.' : 'Un puente cuesta 6 de hierro y 6 de piedra por casilla.');
  l.push(K.clave(x, y));
  return true;
}
function quitarPuente(x: number, y: number) {
  const l = estado.eco.puentes ?? [], i = l.indexOf(K.clave(x, y));
  if (i < 0) return false;
  l.splice(i, 1);
  return true;
}
function dibujarPuentes() {
  const l = estado.eco.puentes;
  if (!l?.length || cam.s < 1.5) return;
  const s = cam.s, w = cam.W / 2 / s + 2, h = cam.H / 2 / s + 2;
  for (const k of l) {
    const [x, y] = K.deClave(k);
    if (Math.abs(x - cam.x) > w || Math.abs(y - cam.y) > h) continue;
    const [px, py] = aPantalla(cam, x, y);
    if (M.tipoEn(x, y) === T.ACANTILADO) {
      ctx.fillStyle = '#2a2420'; ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#0e0c0a'; ctx.fillRect(px + s * 0.15, py + s * 0.3, s * 0.7, s * 0.7);
      ctx.fillStyle = '#8c8984'; ctx.fillRect(px, py + s * 0.2, s, s * 0.1);
    } else {
      ctx.fillStyle = '#3a3229'; ctx.fillRect(px, py, s, s);
      ctx.fillStyle = '#6a7078'; ctx.fillRect(px, py + s * 0.08, s, s * 0.84);
      ctx.fillStyle = '#8a92a0'; for (let i = 0; i < 4; i++) ctx.fillRect(px, py + s * (0.12 + i * 0.22), s, Math.max(1, s * 0.06));
      ctx.fillStyle = '#2a2e36'; ctx.fillRect(px, py, s, Math.max(1, s * 0.08)); ctx.fillRect(px, py + s * 0.92, s, Math.max(1, s * 0.08));
    }
  }
}
const miEstacion = () => estado.eco.edificios.find((b) => b.tipo === 'estacion' && b.obra <= 0) ?? null;
const costeTren = (d: number) => Math.max(3, Math.ceil((d / 40) * FC.factorCarbon(estado.eco.tren))); // v0.99.58: los vagones de tropas lo abaratan
/** v0.99.57: el tren de mercancías de la estación: elegir locomotora y enganchar/desenganchar vagones. */
function panelTren(b: Edificio) {
  const eco = estado.eco, era = E.eraDe(eco), t = (eco.tren = FC.normalizar(eco.tren)), lo = FC.loco(t), max = FC.maxVagones(b.nivel);
  const p = FC.peso(t), f = FC.factorVel(t), d = FC.duracion(t), mEra = ME.valorEra('estacion', era), c = FC.cargaViaje(t, b.nivel, mEra), pm = FC.porMinuto(t, b.nivel, mEra);
  const pct = Math.min(100, Math.round((p / lo.potencia) * 100)), col = pct >= 100 ? '#e05040' : pct >= 75 ? '#e0a030' : '#60c060';
  const locos = FC.locosDisponibles(era).map((l) => { const tiene = t.locos!.includes(l.id), act = l.id === t.loco, ok = tiene || E.puedePagar(eco, l.coste);
    return `<button class="bt mini${act ? ' activo' : ''}" data-acc="loco" data-v="${l.id}" ${ok ? '' : 'disabled'} title="${esc(`${l.desc} Potencia ${l.potencia} · viaje vacío ${l.t0} s`)}"><img src="${VH.spriteLoco[l.dib][0].toDataURL()}" alt="" style="height:22px;image-rendering:pixelated;vertical-align:middle"> ${l.nombre}${tiene ? '' : ` (${costeHtml(l.coste)})`}</button>`; }).join('');
  const tren = t.vagones.map((v, i) => `<button class="bt mini" data-acc="vagon-" data-v="${i}" title="${esc(`${FC.VAGONES[v].nombre}: desengancharlo (te devuelven ${textoRec(FC.devolucion(v)) || 'nada'})`)}"><img src="${VH.spriteVagon[v][0].toDataURL()}" alt="" style="height:20px;image-rendering:pixelated;vertical-align:middle">✖</button>`).join('');
  const nuevos = FC.vagonesDisponibles(era).map((v) => { const dv = FC.VAGONES[v], ok = t.vagones.length < max && E.puedePagar(eco, dv.coste);
    const trae = [textoRec(dv.carga), dv.familias ? `${dv.familias} familia` : '', dv.defensa ? `+${dv.defensa} defensa` : ''].filter(Boolean).join(', ');
    return `<button class="bt mini" data-acc="vagon+" data-v="${v}" ${ok ? '' : 'disabled'} title="${esc(`${dv.desc} Trae por viaje (nivel 1): ${trae}. Peso ${dv.peso}. Cuesta ${textoRec(dv.coste)}.`)}"><img src="${VH.spriteVagon[v][0].toDataURL()}" alt="" style="height:20px;image-rendering:pixelated;vertical-align:middle"> ＋ ${dv.nombre}</button>`; }).join('');
  return `<h3 style="margin-top:8px;font-size:16px">🚂 Tu tren de mercancías</h3><p class="sub">Engancha vagones para que traiga más cosas en cada viaje, pero cada vagón PESA: cuanto más peso para la potencia de la locomotora, más despacio va. Si te pasas, no arranca.</p>
<div class="dato">Locomotora: ${locos}</div>
<div class="dato">En el andén (${t.vagones.length}/${max}): <img src="${VH.spriteLoco[lo.dib][0].toDataURL()}" alt="" style="height:22px;image-rendering:pixelated;vertical-align:middle">${tren || ' <i>sin vagones</i>'}</div>
<div class="dato">Peso ${Math.round(p * 10) / 10} / potencia ${lo.potencia} <span style="display:inline-block;width:90px;height:8px;background:#333;vertical-align:middle;border-radius:3px"><span style="display:block;height:100%;width:${pct}%;background:${col};border-radius:3px"></span></span> · velocidad <b>${Math.round(f * 100)} %</b></div>
<div class="dato">${isFinite(d) ? `Llega cada <b>${d} s</b> con: ${textoRec(c.rec) || 'nada'}${c.familias ? ` y ${c.familias} familia(s) que se quedan si hay casa` : ''}. Por minuto: ${textoRec(pm) || '—'}.` : '<b style="color:#e05040">¡No arranca! Lleva demasiado peso: quita vagones o pon una locomotora más fuerte.</b>'}${FC.defensa(t) ? ` · 🛡 +${FC.defensa(t)} defensa` : ''}</div>
<div class="dato">${nuevos}</div>
<div class="dato">🚉 Apeaderos en la vía: <b>${t.apeaderos ?? 0}/${FC.MAX_APEADEROS}</b> (cada uno +${Math.round(FC.BONO_APEADERO * 100)} % de carga y +${FC.PARADA_APEADERO} s de viaje)${(t.apeaderos ?? 0) < FC.MAX_APEADEROS ? ` <button class="bt mini" data-acc="apeadero" ${E.puedePagar(eco, FC.costeApeadero(t.apeaderos ?? 0)) ? '' : 'disabled'}>＋ Construir apeadero (${costeHtml(FC.costeApeadero(t.apeaderos ?? 0))})</button>` : ''}</div>
<div class="dato">🏴 Riesgo de asalto de bandidos: <b>${Math.round(FC.riesgoAsalto(t) * 100)} %</b> por viaje (los vagones blindados lo bajan y defienden la carga)${FC.curaHospital(t) ? ` · ✚ cura ${String(FC.curaHospital(t)).replace('.', ',')} vida/s a tus tropas` : ''}${FC.radioTropas(t) > 12 ? ` · 🪖 el Rey se lleva a las tropas a ${FC.radioTropas(t)} casillas` : ''}</div>
<p class="sub">Al subir de nivel la estación caben más vagones (${FC.maxVagones(b.nivel + 1)} en el nivel ${b.nivel + 1}) y cada uno trae más.</p>`;
}
function panelEstacion(b: Edificio) {
  const r = estado.rey, cerca = Math.hypot(r.x - (b.x + 1), r.y - (b.y + 1)) <= 8;
  const dest = todasVecinas().map((v) => ({ v, d: Math.hypot(v.x - (b.x + 1), v.y - (b.y + 1)) })).sort((a, z) => a.d - z.d).slice(0, 10);
  const filas = dest.map(({ v, d }) => {
    const no = !cerca ? 'Lleva al Rey a la estación' : estado.eco.rec.carbon < costeTren(d) ? 'Falta carbón' : '';
    return `<button class="tropa" data-acc="tren" data-x="${Math.round(v.x)}" data-y="${Math.round(v.y)}" data-n="${esc(v.nombre)}" data-test="tren-destino" ${no ? 'disabled' : ''}><span><b>🚂 ${esc(v.nombre)}</b><small>de ${esc(v.jugador)} · ${Math.round(d)} casillas</small><small>${no || `${costeTren(d)} de carbón`}</small></span></button>`;
  }).join('');
  return `<p class="sub">El tren lleva al Rey y a las tropas que tiene cerca hasta las puertas de otro reino. Para volver, pulsa E en el apeadero.${b.nivel >= 2 ? ' Tren blindado de guardia: dispara a los enemigos.' : ' Al nivel 2 tendrás un tren blindado de guardia.'}</p><div class="tropas">${filas || '<p class="vacio">No conoces ningún otro reino todavía.</p>'}</div>`;
}
/** Lleva al Rey (y a las tropas a 12 casillas) hasta un punto transitable a las puertas de otra ciudad. */
function llevarEnTren(tx: number, ty: number, radio: number) {
  const r = estado.rey;
  let ax = tx, ay = ty + radio + 5;
  for (let k = 0; k < 64; k++) {
    const a = (k / 16) * Math.PI * 2, rr = radio + 5 + Math.floor(k / 16) * 3;
    const x = tx + Math.cos(a) * rr, y = ty + Math.sin(a) * rr;
    if (transitable(x, y) && !MAR.navegable(M.tipoEn(x, y))) { ax = Math.floor(x) + 0.5; ay = Math.floor(y) + 0.5; break; }
  }
  const van = estado.mil.unidades.filter((u) => u.bando === 'rey' && Math.hypot(u.x - r.x, u.y - r.y) < FC.radioTropas(estado.eco.tren)); // v0.99.58: vagones de tropas
  van.forEach((u, i) => { u.x = ax + ((i % 4) - 1.5) * 0.9; u.y = ay + 1.5 + Math.floor(i / 4) * 0.9; });
  r.x = ax; r.y = ay;
  irAlRey();
  return { x: ax, y: ay, van: van.length };
}
function viajarEnTren(b: Edificio, tx: number, ty: number, nombre: string) {
  const r = estado.rey, d = Math.hypot(tx - (b.x + 1), ty - (b.y + 1));
  if (Math.hypot(r.x - (b.x + 1), r.y - (b.y + 1)) > 8) return avisar('🚂 Lleva al Rey a la estación para subir al tren.', 'mal');
  if (!E.pagar(estado.eco, { carbon: costeTren(d) })) return avisar('🚂 No tienes carbón suficiente para el viaje.', 'mal');
  const v = todasVecinas().find((c) => Math.round(c.x) === tx && Math.round(c.y) === ty);
  const fin = llevarEnTren(tx, ty, v?.radio ?? 14);
  const vias = (estado.eco.vias ??= []);
  if (!vias.some((q) => q.nombre === nombre)) vias.push({ x: fin.x, y: fin.y, nombre });
  else { const q = vias.find((q) => q.nombre === nombre)!; q.x = fin.x; q.y = fin.y; }
  seleccionar(null);
  estado.logros.viajes++;
  A.sonar('victoria', 0.5);
  avisar(`🚂 ¡Llegas en tren a ${nombre}${fin.van ? ` con ${fin.van} tropa${fin.van === 1 ? '' : 's'}` : ''}! Para volver, pulsa E en el apeadero.`, 'bien');
  guardar();
}
function volverEnTren() {
  const r = estado.rey, est = miEstacion();
  const ap = (estado.eco.vias ?? []).find((q) => Math.hypot(q.x - r.x, q.y - r.y) <= 3);
  if (!ap || !est) return false;
  const d = Math.hypot(ap.x - (est.x + 1), ap.y - (est.y + 1));
  if (!E.pagar(estado.eco, { carbon: costeTren(d) })) { avisar('🚂 No tienes carbón para volver en tren.', 'mal'); return true; }
  const c = estado.ciudad!;
  const fin = llevarEnTren(est.x + 1, est.y + 3, 0);
  void c;
  A.sonar('victoria', 0.5);
  avisar(`🚂 De vuelta en tu estación${fin.van ? ` con ${fin.van} tropa${fin.van === 1 ? '' : 's'}` : ''}.`, 'bien');
  return true;
}
function dibujarVias() {
  const est = miEstacion(), l = estado.eco.vias;
  if (!est || !l?.length || cam.s < 0.4) return;
  const [ax, ay] = aPantalla(cam, est.x + 1, est.y + 2);
  const s = cam.s;
  for (const q of l) {
    const [bx, by] = aPantalla(cam, q.x, q.y);
    ctx.save();
    if (s >= 3) {
      const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, nx = -uy, ny = ux, an = s * 0.35;
      ctx.strokeStyle = '#6b4426'; ctx.lineWidth = Math.max(2, s * 0.18);
      ctx.beginPath();
      for (let t = 0; t < len; t += s * 0.6) { const cx = ax + ux * t, cy = ay + uy * t; if (cx < -50 || cy < -50 || cx > cam.W + 50 || cy > cam.H + 50) continue; ctx.moveTo(cx - nx * an * 1.4, cy - ny * an * 1.4); ctx.lineTo(cx + nx * an * 1.4, cy + ny * an * 1.4); }
      ctx.stroke();
      ctx.strokeStyle = '#c4c9d0'; ctx.lineWidth = Math.max(1, s * 0.08);
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(ax + nx * an * sg, ay + ny * an * sg); ctx.lineTo(bx + nx * an * sg, by + ny * an * sg); ctx.stroke(); }
    } else {
      ctx.strokeStyle = 'rgba(60,50,40,0.8)'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
    ctx.restore();
    // apeadero
    if (s >= 2) {
      ctx.fillStyle = '#2a1c14'; ctx.fillRect(bx - s, by - s * 0.4, s * 2, s * 0.8);
      ctx.fillStyle = '#a86a4a'; ctx.fillRect(bx - s + 2, by - s * 0.4 + 2, s * 2 - 4, s * 0.8 - 4);
      rotulo(`🚉 Apeadero · ${q.nombre}`, bx, by - s * 1.2, 11, '#f2ead2');
    }
  }
}
// ---------------- v0.25: santuarios de éter (solo volando) ----------------
const santuariosCerca = (r: number) => ET.santuariosEn(estado.rey.x - r, estado.rey.y - r, estado.rey.x + r, estado.rey.y + r, M.tipoEn).filter((z) => (estado.mil.arrasados[z.clave] ?? 0) <= Date.now());
// ---------------- v0.26b: jefes de mundo y ruinas ----------------
/** Guaridas y ruinas cerca del Rey que se defienden (los jefes marinos solo si vas en barco). */
function leyendasCerca(): C.Campamento[] {
  const r = estado.rey, R = 60;
  const jefes = LY.guaridasEn(r.x - R, r.y - R, r.x + R, r.y + R, M.tipoEn).filter((g) => !LY.jefeMarino(g.jefe) || estado.mil.navegando);
  return [...jefes, ...LY.ruinasEn(r.x - R, r.y - R, r.x + R, r.y + R, M.tipoEn)];
}
function leyendasVisibles(): (LY.Guarida | LY.Ruina)[] { return memoVista('ley', leyendasVisibles0); }
function leyendasVisibles0(): (LY.Guarida | LY.Ruina)[] {
  if (cam.s < 1.2) return [];
  const w = cam.W / 2 / cam.s + 6, h = cam.H / 2 / cam.s + 6;
  return [...LY.guaridasEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, M.tipoEn), ...LY.ruinasEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, M.tipoEn)];
}
function dibujarLeyenda(l: LY.Guarida | LY.Ruina) {
  const s = cam.s, [x, y] = aPantalla(cam, l.x, l.y), k = Math.max(1, s / 16);
  const px = (ax: number, ay: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(y + ay * k), Math.ceil(w * k), Math.ceil(h * k)); };
  const vencida = (estado.mil.arrasados[l.clave] ?? 0) > Date.now();
  if ('jefe' in l) {
    if (LY.jefeMarino(l.jefe)) { // remolino en el mar
      ctx.save(); ctx.strokeStyle = vencida ? 'rgba(200,230,255,0.25)' : 'rgba(30,20,60,0.6)'; ctx.lineWidth = 2 * k;
      for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(x, y, i * 6 * k, performance.now() / 600 + i, performance.now() / 600 + i + 4.5); ctx.stroke(); }
      ctx.restore();
    } else { // roca negra con calavera
      px(-14, -10, 28, 14, '#1a1410'); px(-12, -12, 24, 4, '#3a3229'); px(-13, -9, 26, 11, '#4a4440');
      px(-4, -8, 8, 7, '#e8e0d0'); px(-3, -6, 2, 2, '#1a1410'); px(1, -6, 2, 2, '#1a1410'); px(-2, -2, 4, 1, '#1a1410');
      if (!vencida) px(10, -16, 3, 3, '#ff7a2a');
    }
    if (s >= 2) rotulo(`${l.nombre}${vencida ? ' · vencido' : ''}`, x, y - 20 * k, 12, vencida ? '#9a9a9a' : '#ff9a80');
    return;
  }
  // ruina: columnas rotas
  for (const [ax, h] of [[-12, 14], [-5, 9], [2, 16], [9, 6]] as [number, number][]) { px(ax - 1, -h - 1, 6, h + 1, '#3a3229'); px(ax, -h, 4, h, '#c8bca8'); px(ax, -h, 1, h, '#e8dcc8'); }
  px(-14, 0, 28, 3, '#3a3229'); px(-13, 0, 26, 2, '#a89c88');
  if (s >= 2) rotulo(`${l.nombre}${vencida ? ' · explorada' : ' · ruinas'}`, x, y - 22 * k, 12, vencida ? '#9a9a9a' : '#e8d8a0');
}
function premioLeyenda(tipo: 'jefe' | 'ruina', clave: string) {
  const eco = estado.eco, c = estado.ciudad, cap = c ? E.capacidad(eco, c) : 1e9, r = estado.rey;
  const dar = (b: Partial<Record<E.Recurso, number>>) => { for (const k of E.RECURSOS) if (b[k]) eco.rec[k] = k === 'oro' ? eco.rec[k] + b[k]! : Math.min(Math.max(cap, eco.rec[k]), eco.rec[k] + b[k]!); };
  const tengo = (eco.reliquias ??= []);
  A.sonar('victoria');
  if (tipo === 'jefe') { estado.logros.jefes++; hazana('jefe'); } else { estado.logros.ruinas++; hazana('ruina'); }
  if (tipo === 'jefe') {
    const g = LY.guaridasEn(r.x - 120, r.y - 120, r.x + 120, r.y + 120, M.tipoEn).find((q) => q.clave === clave);
    if (!g) return;
    dar(LY.BOTIN_JEFE[g.jefe]);
    const rel = LY.reliquiaDeJefe(g.jefe);
    const nueva = !tengo.includes(rel);
    if (nueva) tengo.push(rel);
    avisar(`🐉 ¡Has vencido al ${LY.NOMBRE_JEFE[g.jefe]}! Botín: ${E.RECURSOS.filter((k) => LY.BOTIN_JEFE[g.jefe][k]).map((k) => `+${LY.BOTIN_JEFE[g.jefe][k]} ${E.NOMBRE_RECURSO[k].toLowerCase()}`).join(', ')}${nueva ? `. Reliquia: ${LY.RELIQUIA[rel].nombre} (${LY.RELIQUIA[rel].desc})` : ''}. Vuelve en 2 horas.`, 'bien');
  } else {
    const p = LY.premioRuina(clave, tengo);
    if ('reliquia' in p) { tengo.push(p.reliquia); avisar(`🏺 ¡Ruinas exploradas! Encuentras una reliquia: ${LY.RELIQUIA[p.reliquia].nombre} (${LY.RELIQUIA[p.reliquia].desc}).`, 'bien'); }
    else {
      const s = TC.inv(eco);
      const libre = TC.ORDEN_TEC.find((id) => !s.hechas.includes(id) && (!TC.TEC[id].requiere || s.hechas.includes(TC.TEC[id].requiere!)));
      if (libre) { s.hechas.push(libre); if (s.actual?.id === libre) s.actual = null; avisar(`📜 ¡Ruinas exploradas! Encuentras los planos de «${TC.TEC[libre].nombre}»: ya lo sabes, sin investigar.`, 'bien'); }
      else { dar({ oro: 1500 }); avisar('📜 ¡Ruinas exploradas! Planos que ya conocías: los vendes por 1500 de oro.', 'bien'); }
    }
  }
  firmaPanel = '';
  guardar();
}
function panelReliquias() {
  const l = estado.eco.reliquias ?? [];
  return `<h3 class="tec-titulo">🏺 Reliquias (${l.length}/${Object.keys(LY.RELIQUIA).length})</h3>${l.length ? `<div class="dato">${l.map((id) => `<b>${LY.RELIQUIA[id as LY.IdReliquia]?.nombre ?? id}</b>: ${LY.RELIQUIA[id as LY.IdReliquia]?.desc ?? ''}`).join('<br>')}</div>` : '<p class="sub">Explora ruinas antiguas (vence a sus guardianes) y derrota a los jefes del mundo para conseguirlas.</p>'}`;
}
// ---------------- v0.28: logros, estadísticas y temporadas ----------------
function hazana(h: LG.Hazana, n = 1) {
  if (n <= 0) return;
  const tn = LG.temporadaDe(Date.now()), t = (estado.logros.temporada ??= { n: tn, puntos: 0, subidos: 0 });
  if (t.n !== tn) { if (t.n && t.puntos) avisar(`🏁 Ha terminado la temporada ${t.n} con ${t.puntos} puntos. ¡Empieza la temporada ${tn}!`, 'bien'); t.n = tn; t.puntos = 0; t.subidos = 0; }
  t.puntos += LG.PUNTOS[h] * n;
}
function estadisticas(): LG.Stats {
  const l = estado.logros, eco = estado.eco;
  return {
    hordas: l.hordas, campamentos: l.campamentos, capturas: l.capturas, crias: l.crias, abatidos: l.abatidos ?? 0, jefes: l.jefes ?? 0, ruinas: l.ruinas ?? 0,
    tesoros: l.tesoros ?? 0, pasos: l.pasos ?? 0, nivelRey: H.nivelDe(estado.reino.xp), era: E.eraDe(eco), reliquias: eco.reliquias?.length ?? 0,
    edificios: eco.edificios.length, poblacion: eco.poblacion, maravillas: eco.edificios.filter((b) => ['fosil', 'coloso', 'reloj', 'faro'].includes(b.tipo) && b.obra <= 0).length, viajes: l.viajes ?? 0,
  };
}
let subidaT = 0;
function comprobarLogros() {
  if (!estado.ciudad || enInicio) return;
  const l = estado.logros, hechos = (l.hechos ??= []);
  for (const id of LG.nuevosLogros(estadisticas(), hechos)) {
    hechos.push(id);
    const d = LG.LOGROS[id];
    hazana('logro');
    A.sonar('objetivo');
    avisar(`🏆 Logro: ${d.nombre} (${d.desc}).`, 'bien');
    firmaRey = '';
  }
  const t = l.temporada;
  if (t && N.nubeConfigurada && N.cuentaActual() && t.puntos > (t.subidos ?? 0) && performance.now() - subidaT > 60000) {
    subidaT = performance.now();
    const p = t.puntos;
    void N.subirPuntosTemporada(t.n, p).then((r) => { if (r.ok) t.subidos = p; });
  }
}
let rankingT: N.PuntosTemporada[] = [], rankingTT = -1e9;
async function refrescarRankingTemporada() {
  rankingTT = performance.now();
  const l = await N.rankingTemporada(LG.temporadaDe(Date.now()));
  if (l) { rankingT = l; firmaReinos = ''; }
}
function pintarTemporada() {
  const tn = LG.temporadaDe(Date.now()), fin = LG.finTemporada(tn), dias = Math.max(0, Math.ceil((fin - Date.now()) / 86400000));
  const mios = estado.logros.temporada?.n === tn ? estado.logros.temporada.puntos : 0, yo = N.cuentaActual()?.uid;
  const ali = LG.rankingAlianzas(rankingT, miembros, new Map(alianzas.map((a) => [a.id, `${a.nombre} [${a.etiqueta}]`])));
  $('reinos-temporada').innerHTML = `<p class="consejo">Temporada <b>${tn}</b> · quedan ${dias} días. Llevas <b>${mios}</b> puntos. Se ganan venciendo enemigos (1), hordas (${LG.PUNTOS.horda}), campamentos (${LG.PUNTOS.campamento}), capturas (${LG.PUNTOS.captura}), tesoros (${LG.PUNTOS.tesoro}), ruinas (${LG.PUNTOS.ruina}), pasos (${LG.PUNTOS.paso}), jefes de mundo (${LG.PUNTOS.jefe}) y logros (${LG.PUNTOS.logro}).</p>
    <div class="rama-t">Reyes</div>${rankingT.length ? rankingT.slice(0, 20).map((j, i) => `<div class="miembro"><span>${i + 1}. <b>${esc(etiquetaDe(j.uid) + j.nombre)}</b>${j.uid === yo ? ' (tú)' : ''}</span><span>${j.puntos}</span></div>`).join('') : '<p class="vacio">Aún nadie ha sumado puntos esta temporada.</p>'}
    <div class="rama-t" style="margin-top:8px">Alianzas</div>${ali.length ? ali.slice(0, 10).map((a, i) => `<div class="miembro"><span>${i + 1}. 🛡 <b>${esc(a.nombre)}</b></span><span>${a.puntos}</span></div>`).join('') : '<p class="vacio">Ninguna alianza tiene puntos todavía.</p>'}`;
}
function panelLogros() {
  const s = estadisticas(), hechos = estado.logros.hechos ?? [];
  const filas: [string, number][] = [['Enemigos abatidos', s.abatidos], ['Hordas rechazadas', s.hordas], ['Campamentos arrasados', s.campamentos], ['Bestias capturadas', s.capturas], ['Crías nacidas', s.crias], ['Jefes de mundo', s.jefes], ['Ruinas exploradas', s.ruinas], ['Tesoros de isla', s.tesoros], ['Pasos conquistados', s.pasos], ['Viajes en tren', s.viajes], ['Edificios', s.edificios], ['Reliquias', s.reliquias]];
  return `<h3 class="tec-titulo">📊 Estadísticas del reino</h3><div class="miembros">${filas.map(([n, v]) => `<div class="miembro"><span>${n}</span><span><b>${v}</b></span></div>`).join('')}</div>
    <h3 class="tec-titulo">🏆 Logros (${hechos.length}/${LG.ORDEN_LOGROS.length})</h3><div class="arbol-tec">${LG.ORDEN_LOGROS.map((id) => { const d = LG.LOGROS[id], h = hechos.includes(id); return `<div class="tec ${h ? 'hecha' : 'bloq'}"><b>${h ? '✓ ' : ''}${d.nombre}</b><small>${d.desc}</small></div>`; }).join('')}</div>`;
}
// ---------------- v0.27: el Rey y sus héroes ----------------
let gritoHasta = 0, firmaRey = '';
function ganarXp(n: number) {
  const r = estado.reino, antes = H.nivelDe(r.xp);
  r.xp += n;
  const ahora = H.nivelDe(r.xp);
  if (ahora > antes) {
    A.sonar('victoria', 0.8); A.tintineo('subir');
    { const x = estado.rey.x, y = estado.rey.y; JG.confeti(x, y - 1, 60); JG.estallido(x, y - 0.8, 30, JG.COLOR.oro, 7, { g: 3, vida: 1, t: 0.2 }); JG.anillo(x, y, '#f2c230', 5, 0.7); JG.anillo(x, y, '#fff3c4', 3, 0.5); JG.flotar(x, y - 2.6, `¡NIVEL ${ahora}!`, '#ffe680', true); JG.sacudir(0.35); JG.destello(0.5); }
    avisar(`👑 ¡Tu ${rangoRey().titulo} sube a nivel ${ahora}! (+6 de vida, +1 de ataque y +1 punto de habilidad: ábrelo en 🌳 Árboles)`, 'bien');
    firmaRey = '';
  }
}
function gritoDeGuerra() {
  const r = estado.reino;
  if (H.nivelDe(r.xp) < H.GRITO.nivel) return avisar(`El grito de guerra se aprende a nivel ${H.GRITO.nivel}.`, 'mal');
  if (r.gritoCd > 0) return avisar(`Aún no puedes volver a gritar: ${Math.ceil(r.gritoCd)} s.`, '');
  gritoHasta = Date.now() + H.GRITO.dur * 1000;
  r.gritoCd = H.GRITO.cd;
  A.sonar('horda', 0.8);
  avisar(`📣 ¡GRITO DE GUERRA! +${Math.round(H.GRITO.bono * 100)} % de ataque durante ${H.GRITO.dur} s.`, 'bien');
}
/** Los héroes contratados siguen al Rey; si caen, vuelven a los 3 minutos. El inventor ayuda a la ciudad. */
function actualizarHeroes(dt: number) {
  const r = estado.reino, m = estado.mil, ahora = Date.now();
  r.gritoCd = Math.max(0, r.gritoCd - dt);
  for (const h of r.heroes) {
    const tipo = ('heroe_' + h.tipo) as TipoU;
    const vivo = m.unidades.some((u) => u.tipo === tipo) || (m.abordo ?? []).some((u) => u.tipo === tipo);
    if (vivo) continue;
    if (h.caido > ahora) continue;
    if (h.caido === 0 || h.caido === -1) {
      if (h.caido === -1) { h.caido = ahora + H.REVIVIR_HEROE; avisar(`${H.HEROE[h.tipo].nombre} ha caído. Volverá en 3 minutos.`, 'mal'); continue; }
    }
    // aparece (o vuelve) junto al Rey
    m.unidades.push({ id: m.sigId++, tipo, bando: 'rey', x: estado.rey.x + 1, y: estado.rey.y + 1, vida: C.DEFU[tipo].vida, cd: 0, flip: false, paso: 0, golpe: 0 });
    h.caido = -1; // -1 = en el campo
  }
  E.ponerInventor(H.heroeActivo(r, 'inventor', ahora) && m.unidades.some((u) => u.tipo === 'heroe_inventor'));
}
function abrirRey() { if (bloqueada('rey')) return; firmaRey = ''; pintarRey(); $('dlg-rey').hidden = false; A.sonar('menu-abrir'); }
function cerrarRey() { $('dlg-rey').hidden = true; }
// ---------------- v0.99.12: LA NOCHE (monstruos nocturnos, impostores y guardia de la ciudad) ----------------
let lechuzaHoy = false;
let eraNoche = false, guardiaT = 0, avisoPolilla = false;
/** v0.99.30: luz del momento (con el reto «Noches eternas», el sol solo sale de 11 a 15). */
function luzAhora() { return climaForzado.luz ?? (RT.activa(estado.retos, 'noche_larga') ? RT.luzReto(CL.horaDe(Date.now())) : CL.luzDe(Date.now())); }
const esNocheAhora = () => luzAhora() < 0.35;
const diaReino = () => NC.diaDe(estado.dip.fundada ?? 0, Date.now());
/** v0.99.36: anota un hecho en la Crónica del reino. */
function anotarCronica(tipo: ANL.TipoHecho, a = '', b = '') { if (ANL.anotar(estado.anales, { dia: diaReino(), era: E.eraDe(estado.eco), tipo, a, b })) firmaRey = ''; }
/** Guardias que debería tener cada Cuerpo de guardia (por nivel y era). */
const guardiasDe = (b: Edificio) => ME.valorEra('cuerpo_guardia', E.eraDe(estado.eco)) * b.nivel;
function cicloNoche(dt: number) {
  const c = estado.ciudad, eco = estado.eco;
  if (!c) return;
  // los guardias: se reponen poco a poco y vigilan la puerta de su cuerpo de guardia
  if ((guardiaT -= dt) <= 0) {
    guardiaT = 4;
    const casas = eco.edificios.filter((b) => b.tipo === 'cuerpo_guardia' && b.obra <= 0);
    const vivos = estado.mil.unidades.filter((u) => u.tipo === 'guardia' && u.vida > 0);
    for (const u of vivos) if (!casas.some((b) => b.id === u.guardiaDe)) u.vida = 0; // su cuartel ya no existe
    for (const b of casas) {
      const mios = vivos.filter((u) => u.guardiaDe === b.id);
      if (mios.length < guardiasDe(b)) estado.mil.unidades.push({ id: estado.mil.sigId++, tipo: 'guardia', bando: 'rey', x: b.x + 1, y: b.y + 2.5, vida: C.DEFU.guardia.vida, cd: 0, flip: false, paso: 0, golpe: 0, guardiaDe: b.id, orden: { x: b.x + 1 + (mios.length % 3) - 1, y: b.y + 3 } } as C.Unidad);
    }
  }
  const noche = esNocheAhora();
  if (noche === eraNoche) return;
  eraNoche = noche;
  const n = estado.noche, dia = diaReino();
  if (noche) {
    if (n.ultimaNoche === dia) return; // ya pasó esta noche (recargar la página no repite la incursión)
    n.ultimaNoche = dia;
    // impostores entre los vecinos nuevos
    const nuevos = n.pobAyer ? Math.max(0, Math.floor(eco.poblacion) - n.pobAyer) : 0; // la primera noche no cuenta a los que ya vivían
    n.pobAyer = Math.floor(eco.poblacion);
    n.impostores += NC.llegaImpostor(dia, nuevos, Math.random);
    const guardias = estado.mil.unidades.filter((u) => u.tipo === 'guardia' && u.vida > 0).length;
    // v0.99.19: los guardias beben la pócima contra lo que viene esta noche
    lunaHoy = NC.esLunaRoja(dia, RT.cadaLuna(estado.retos)); lunaIds = [];
    const inc = ED.ajustarNoche(lunaHoy ? NC.incursionLuna(dia) : NC.incursion(dia), 1 + ED.efectos(estado.edictos).noche), bebidas = NC.beberPocimas(n, inc, guardias);
    lechuzaHoy = bebidas.includes('lechuza');
    if (bebidas.includes('toro')) for (const u of estado.mil.unidades) if (u.tipo === 'guardia' && u.vida > 0) u.fa = NC.ATAQUE_TORO;
    if (bebidas.length) avisar(`💂 Tus guardias beben ${bebidas.map((p) => `${NC.POCIMAS[p].icono} ${NC.POCIMAS[p].nombre}`).join(' y ')} antes de la ronda.`, 'bien');
    const r = NC.nocheImpostores(n, guardias, Math.random, bebidas.includes('sabueso'));
    const casas = eco.edificios.filter((b) => b.tipo === 'casa' && b.obra <= 0);
    for (let i = 0; i < r.desenmascarados; i++) {
      const b = casas[Math.floor(Math.random() * casas.length)] ?? { x: c.x, y: c.y + 3 };
      estado.mil.unidades.push({ id: estado.mil.sigId++, tipo: 'cambiapiel', bando: 'horda', horda: true, nocturno: true, x: b.x + 1, y: b.y + 2.5, vida: C.DEFU.cambiapiel.vida, cd: 0, flip: false, paso: 0, golpe: 0 } as C.Unidad);
      verNoc('cambiapiel');
    }
    if (r.desenmascarados) { n.cazados += r.desenmascarados; avisar(`🧪 ¡Tus guardias beben el Elixir de la verdad y desenmascaran ${r.desenmascarados === 1 ? 'a un cambiapiel' : `a ${r.desenmascarados} cambiapieles`} entre los vecinos! ¡A por él!`, 'bien'); }
    if (r.victimas) {
      eco.poblacion = Math.max(0, eco.poblacion - r.victimas); verNoc('cambiapiel');
      avisar(`🩸 Esta noche desaparece${r.victimas > 1 ? 'n' : ''} ${r.victimas} vecino${r.victimas > 1 ? 's' : ''}… Hay un cambiapiel entre los colonos. ${guardias ? (n.elixir > 0 ? '' : 'Prepara Elixir de la verdad en el Cuerpo de guardia.') : 'Construye un Cuerpo de guardia y prepara Elixir de la verdad.'}`, 'mal');
    }
    // v0.99.68: los infiltrados (mimocofre, sosias, carcoma, ahogapozos, usurpador)
    {
      const has = (t: string) => eco.edificios.some((b) => b.tipo === t && b.obra <= 0);
      const ri = IF.nocheInfiltrados(n, dia, { mercado: has('mercado'), aserradero: has('aserradero'), guardias }, Math.random);
      if (ri.remedios.length) avisar(`💂 Tus guardias usan ${ri.remedios.map((t) => `${IF.INFILTRADOS[t].remedio.icono} ${IF.INFILTRADOS[t].remedio.nombre}`).join(' y ')}.`, 'bien');
      for (const t of ri.fuera) {
        const b = eco.edificios[Math.floor(Math.random() * eco.edificios.length)] ?? { x: c.x, y: c.y + 3 };
        estado.mil.unidades.push({ id: estado.mil.sigId++, tipo: t, bando: 'horda', horda: true, nocturno: true, x: b.x + 1, y: b.y + 2.5, vida: C.DEFU[t].vida, cd: 0, flip: false, paso: 0, golpe: 0 } as C.Unidad);
        verNoc(t);
      }
      if (ri.fuera.length) avisar(`🔎 ¡Desenmascarado${ri.fuera.length > 1 ? 's' : ''}: ${ri.fuera.map((t) => `${IF.INFILTRADOS[t].icono} ${IF.INFILTRADOS[t].nombre}`).join(', ')}! Sale a pelear: ¡a por él!`, 'bien');
      const d = IF.dano(ri.escondidos, eco.rec);
      eco.rec.oro -= d.oro; eco.rec.madera -= d.madera; eco.rec.comida -= d.comida;
      if (d.vecinos) eco.poblacion = Math.max(0, eco.poblacion - d.vecinos);
      for (let i = 0; i < d.guardias; i++) { const g = estado.mil.unidades.find((u) => u.tipo === 'guardia' && u.vida > 0); if (g) g.vida = 0; }
      for (const [t, k] of Object.entries(d.extra) as [NC.TipoNoc, number][]) inc[t] = (inc[t] ?? 0) + k;
      for (const t of Object.keys(ri.escondidos) as IF.TipoInf[]) { verNoc(t); avisar(`${IF.INFILTRADOS[t].icono} ${IF.INFILTRADOS[t].pista} (Hay un ${IF.INFILTRADOS[t].nombre.toLowerCase()} escondido: prepara ${IF.INFILTRADOS[t].remedio.icono} ${IF.INFILTRADOS[t].remedio.nombre} en el Cuerpo de guardia.)`, 'mal'); }
    }
    // la incursión de esta noche
    const lista = Object.entries(inc) as [NC.TipoNoc, number][];
    let total = 0;
    for (const [t, k] of lista) for (let i = 0; i < k; i++) {
      const a = Math.random() * Math.PI * 2, R0 = c.radio + 10 + Math.random() * 6;
      let x = c.x + Math.cos(a) * R0, y = c.y + Math.sin(a) * R0;
      for (let p = 0; p < 12 && !transitable(x, y); p++) { x += Math.cos(a); y += Math.sin(a); }
      if (lunaHoy) lunaIds.push(estado.mil.sigId);
      estado.mil.unidades.push({ id: estado.mil.sigId++, tipo: t, bando: 'horda', horda: true, nocturno: true, x, y, vida: C.DEFU[t].vida * (lunaHoy ? NC.VIDA_LUNA : 1), cd: 0, flip: false, paso: 0, golpe: 0, ...(t === 'bruma' && !lechuzaHoy ? { fd: NC.ESQUIVA_BRUMA } : {}) } as C.Unidad);
      if (t !== 'polilla') verNoc(t); total++;
    }
    sacarGuardianes();
    if (lunaHoy) {
      const h = estado.mil.horda; h.proxima = Math.min(h.proxima, 30); h.oleada += 2;
      avisar(`🔴 ¡LUNA ROJA! Esta noche salen ${total} criaturas más fuertes de lo normal y una horda llega en 30 s. Si abates a la mayoría, al amanecer el pueblo te premia con oro y esquirlas de luna.`, 'mal'); A.sonar('horda');
    } else if (NC.diasHastaLuna(dia, RT.cadaLuna(estado.retos)) === 1) avisar('🔴 Mañana por la noche sale la luna roja: prepara farolas, guardias, murallas y pócimas.', 'mal');
    if (total) avisar(`🌙 Cae la noche del día ${dia}: se acercan ${lista.map(([t, k]) => `${k} ${NC.NOCTURNOS[t].nombre.toLowerCase()}`).join(', ')}. ${inc.lamesombras ? '💡 Las farolas los espantan.' : ''} (Bestiario: ⇧Y)`, 'mal');
    else if (dia < NC.NOCTURNOS.lamesombras.dia) avisar(`🌙 Primera noche tranquila. A partir de mañana, criaturas de la noche rondarán la ciudad: pon farolas.`, '');
  } else {
    let n2 = 0;
    const idsLuna = new Set(lunaIds), lunaVivas = estado.mil.unidades.filter((u) => idsLuna.has(u.id) && u.vida > 0).length; // v0.99.26: las que siguen vivas al amanecer
    for (const u of estado.mil.unidades) if (u.nocturno && u.vida > 0) { u.vida = 0; u.fuera = true; n2++; }
    for (const u of estado.mil.unidades) if (u.legendario && u.vida > 0) { u.vida = 0; u.fuera = true; } // v0.99.27: los guardianes vuelven a la ciudadela
    for (const u of estado.mil.unidades) if (u.tipo === 'guardia') delete u.fa; // se pasa el efecto de la Sangre de toro
    if (apagadasHoy.size) avisar(`🔥 Al amanecer se reparan ${apagadasHoy.size} farola${apagadasHoy.size > 1 ? 's' : ''} quemada${apagadasHoy.size > 1 ? 's' : ''}.`, '');
    apagadasHoy.clear(); lucesC = null; avisoPolilla = false; lechuzaHoy = false;
    if (lunaHoy && lunaIds.length) {
      const frac = 1 - lunaVivas / Math.max(1, lunaIds.length);
      const pr = NC.premioLuna(dia, E.eraDe(eco), frac);
      if (pr.oro) { eco.rec.oro += pr.oro; anotarCronica('luna'); n.lunas = (n.lunas ?? 0) + 1; n.esquirlas = (n.esquirlas ?? 0) + pr.esquirlas; avisar(`🔴🌅 ¡Sobrevives a la luna roja! Abatiste el ${Math.round(frac * 100)} % de las criaturas: +${pr.oro} oro y ${pr.esquirlas} esquirla${pr.esquirlas > 1 ? 's' : ''} de luna (tienes ${n.esquirlas}).`, 'bien'); A.sonar('victoria'); }
      else avisar(`🔴🌅 La luna roja se pone. Solo abatiste el ${Math.round(frac * 100)} % de las criaturas: esta vez no hay premio.`, 'mal');
      guardar();
    }
    lunaHoy = false; lunaIds = [];
    if (n2) avisar(`🌅 Amanece: ${n2} criatura${n2 > 1 ? 's' : ''} de la noche vuelve${n2 > 1 ? 'n' : ''} a esconderse.`, '');
  }
}
/** v0.99.26: ¿es noche de luna roja? y qué criaturas salieron (para el premio) */
let lunaHoy = false, lunaIds: number[] = [];
/** v0.99.27: los guardianes legendarios salen del castillo al caer la noche. */
function sacarGuardianes() {
  const c = estado.ciudad, lista = (estado.noche.guardianes ?? []).filter(LE.esGuardian);
  if (!c || !lista.length) return;
  lista.forEach((t, i) => {
    if (estado.mil.unidades.some((u) => u.tipo === t && u.vida > 0)) return;
    const a = (i / lista.length) * Math.PI * 2, x = c.x + Math.cos(a) * 3, y = c.y + 2 + Math.sin(a) * 2;
    estado.mil.unidades.push({ id: estado.mil.sigId++, tipo: t, bando: 'rey', legendario: true, x, y, vida: C.DEFU[t].vida, cd: 0, flip: false, paso: 0, golpe: 0, orden: { x, y } } as C.Unidad);
  });
  avisar(`✨ Tus guardianes legendarios salen de la ciudadela a velar la noche: ${lista.map((t) => LE.GUARDIANES[t].nombre).join(', ')}.`, 'bien');
}
/** v0.99.27: ¿hay un Farolero eterno cerca? (su luz espanta como una farola) */
function faroleroCerca(x: number, y: number) { for (const u of estado.mil.unidades) if (u.tipo === 'farolero_eterno' && u.vida > 0 && Math.hypot(u.x - x, u.y - y) < 4) return true; return false; }
/** v0.99.27: progreso del bestiario completo (para las mejoras permanentes). */
function progresoBestiario(): LE.Progreso {
  const cuevaTotal = CU.IDS_CRIATURAS.length, cueva = CU.IDS_CRIATURAS.filter((t) => DS.sabe(estado.descubierto, IX.claveCriatura(t))).length;
  const temas = new Set(Object.keys(estado.mazmorras.vencidas).map((k) => MZ.mazmorraPorClave(k, M.tipoEn, M.BASE / 2)?.tema).filter(Boolean));
  return { clanes: HO.clanesCompletos(estado.cronica), noc: (estado.noche.abatidos ?? []).length, nocTotal: NC.ORDEN_NOC.length, cueva, cuevaTotal, jefes: temas.size };
}
let bestiarioCache: { t: number; b: LE.Bonos } | null = null;
function bonosBestiario(): LE.Bonos { const t = performance.now(); if (!bestiarioCache || t - bestiarioCache.t > 5000) bestiarioCache = { t, b: LE.bonos(progresoBestiario()) }; return bestiarioCache.b; }
/** v0.99.36: el libro de la Crónica del reino (lo último arriba). */
function analesHtml() {
  const caps = ANL.capitulos(estado.anales).reverse();
  const nombre = estado.ciudad?.nombre ?? 'tu reino';
  const cuerpo = caps.length ? caps.map((c) => `<p class="sub" style="margin:8px 0 2px"><b>Capítulo ${c.era}: ${E.ERAS[c.era - 1]?.nombre ?? ''}</b></p>` +
    c.hechos.slice().reverse().slice(0, 40).map((h) => `<div class="dato" style="font-style:italic">${ANL.ICONO[h.tipo]} <small>Día ${h.dia}.</small> ${esc(h.texto)}</div>`).join('')).join('') : '<p class="sub">El cronista espera a que pase algo digno de contarse.</p>';
  return `<h3 class="tec-titulo">📖 Crónica de ${esc(nombre)} · ${estado.anales.hechos.length} hechos</h3><p class="sub">Un libro que se escribe solo con lo que te pasa.</p>${cuerpo}`;
}
function legendariosHtml() {
  const n = estado.noche, tiene = n.guardianes ?? [], esq = n.esquirlas ?? 0;
  const g = LE.ORDEN_GUARDIANES.map((t) => { const d = LE.GUARDIANES[t], si = tiene.includes(t), no = si ? null : LE.motivoNoReclutar(tiene, t, esq); const sp = spriteU[t]?.[0];
    return `<button class="tropa ${si ? '' : no ? 'bloq' : ''}" data-rey="guardian" data-v="${t}" data-test="guardian-${t}" ${si || no ? 'disabled' : ''}>${sp ? `<img src="${sp.toDataURL()}" alt="">` : ''}<span><b>${si ? '✓ ' : ''}${d.icono} ${d.nombre}</b><small>${d.desc} ${d.vida} vida · ${d.ataque} ataque.</small><small>${si ? 'Vela por tu ciudad cada noche' : no ?? `Reclutar · ${d.esquirlas} esquirla${d.esquirlas > 1 ? 's' : ''}`}</small></span></button>`; }).join('');
  const p = progresoBestiario(), bb = LE.bonos(p);
  const hs = LE.hitos(p).map((h) => `<div class="dato">${h.hecho ? '✅' : '⬜'} <b>${h.nombre}</b> · ${h.prog} · <small>${h.premio}</small></div>`).join('');
  return `<h3 class="tec-titulo">✨ Guardianes legendarios · 🔴 ${esq} esquirla${esq === 1 ? '' : 's'} de luna</h3><p class="sub">Se ganan esquirlas sobreviviendo a las noches de luna roja (cada 10 días). Cada guardián se recluta una vez: sale a defender la ciudad todas las noches y, si cae, vuelve la siguiente.</p><div class="tropas">${g}</div>
    <h3 class="tec-titulo">📖 Bestiario completo · mejoras permanentes</h3>${hs}<p class="sub">Ahora mismo: +${Math.round(bb.ataque * 100)} % ataque · +${Math.round(bb.prod * 100)} % producción · +${Math.round(bb.oro * 100)} % oro · +${bb.animo} ánimo.</p>`;
}
function verNoc(t: NC.TipoNoc) { if (!estado.noche.vistos.includes(t)) { estado.noche.vistos.push(t); firmaArbol = ''; } }
function prepararPocima(p: NC.IdPocima) {
  const d = NC.POCIMAS[p];
  if (!d) return;
  if (!E.pagar(estado.eco, d.coste)) return avisar(`No tienes recursos para ${d.nombre}.`, 'mal');
  const n = estado.noche; n.pocimas[p] = (n.pocimas[p] ?? 0) + NC.DOSIS_POCIMA; A.sonar('construir');
  avisar(`${d.icono} Preparas ${NC.DOSIS_POCIMA} dosis de ${d.nombre} (tienes ${n.pocimas[p]}). Tus guardias la beben las noches en que venga ${NC.NOCTURNOS[d.contra].nombre.toLowerCase()}.`, 'bien'); guardar();
}
function prepararElixir() {
  if (!E.pagar(estado.eco, NC.COSTE_ELIXIR)) return avisar('No tienes comida y oro suficientes para el elixir.', 'mal');
  estado.noche.elixir += NC.DOSIS_ELIXIR; A.sonar('construir');
  avisar(`🧪 Preparas ${NC.DOSIS_ELIXIR} dosis de Elixir de la verdad (tienes ${estado.noche.elixir}). Cada noche con impostores, tus guardias beben una.`, 'bien'); guardar();
}
/** v0.99.14: una ciudad de los Reinos del Confín saqueada o un grupo de su fauna vencido: botín y aviso. */
function reinoVencido(tipo: string, clave: string, desde?: { x: number; y: number }) {
  const c = estado.ciudad, eco = estado.eco;
  let botin: Partial<Record<E.Recurso, number>>, texto: string;
  if (tipo === 'reino-saqueado' && clave.startsWith('hielo:')) { // v0.99.150: ciudad de un reino del hielo
    const q = RH.ciudadHieloDe(clave);
    if (!q) return;
    const r = RH.saquearHielo(estado.hielo, q, Date.now());
    texto = r.texto + ' Botín:';
    botin = RH.botinHielo(q);
    { const mt = RH.materialesHielo(q); IG.dar(eco, mt); texto = texto.replace(' Botín:', ` Materiales: ${IG.textoMat(mt)}. Botín:`); } // v0.99.151
    A.sonar('victoria'); JG.confeti(q.x, q.y - 2, q.rango === 'capital' ? 120 : 50); JG.flotar(q.x, q.y - 3, q.rango === 'capital' ? '¡CAPITAL SAQUEADA!' : '¡SAQUEADA!', '#bfe8ff', true);
    if (desde) soltarCofre(desde.x, desde.y, DR.rarezaCofre('campamento', q.rango === 'capital' ? 3 : q.rango === 'ciudad' ? 2 : 1, Math.random()), 'campamento');
    estado.logros.campamentos++; hazana('campamento');
    if (r.vuelo) { // las cuatro capitales: la tecnología de vuelo polar
      estado.z4.vuelo = true; A.sonar('victoria', 1, 0); JG.confeti(estado.rey.x, estado.rey.y - 2, 160);
      setTimeout(() => avisar('🌬 ¡Se te han rendido los cuatro reinos del hielo! Sus ingenieros te enseñan la TECNOLOGÍA DE VUELO POLAR: ahora puedes poner estabilizadores a tus voladores (en la Forja del Ascenso o en el panel ❄ del Puerto/Biblioteca) y entrenar tropas polares (Jinete de búho nival en el Cuartel, Rompevientos en el Hangar). Lo que no tenga estabilizadores sigue sin poder cruzar las turbulencias.', 'bien'), 1500);
    }
  } else if (tipo === 'reino-saqueado') {
    const q = RN.ciudadDe(clave);
    if (!q) return;
    texto = RN.saquear(estado.reinos, q, Date.now()) + ' Botín:';
    botin = RN.botinCiudad(q);
    const mt = IG.botinCiudad(q.reino, q.rango, q.tier); IG.dar(eco, mt); texto = texto.replace(' Botín:', ` Materiales: ${IG.textoMat(mt)}. Botín:`);
    A.sonar('victoria'); JG.confeti(q.x, q.y - 2, q.rango === 'capital' ? 120 : 50); JG.flotar(q.x, q.y - 3, q.rango === 'capital' ? '¡CAPITAL SAQUEADA!' : '¡SAQUEADA!', '#ffe680', true);
    if (desde) soltarCofre(desde.x, desde.y, DR.rarezaCofre('campamento', q.rango === 'capital' ? 3 : q.rango === 'ciudad' ? 2 : 1, Math.random()), 'campamento');
    estado.logros.campamentos++; hazana('campamento');
  } else {
    if (clave.startsWith('polar:') || clave.startsWith('leyhielo:')) { botinNorte(clave); return; } // v0.99.151
    texto = '🦎 Criaturas de las Tierras Reinadas vencidas. Botín:';
    const f = RN.faunaDe(clave), mt = f ? IG.botinFauna(f.tipo, f.tier) : {};
    if (Object.keys(mt).length) { IG.dar(eco, mt); texto = texto.replace(' Botín:', ` Materiales: ${IG.textoMat(mt)}. Botín:`); }
    botin = RN.botinFauna(clave);
    A.sonar('botin');
  }
  if (!c) { avisar(texto.replace(' Botín:', ''), 'bien'); guardar(); return; }
  const cap = E.capacidad(eco, c);
  for (const r of E.RECURSOS) if (botin[r]) eco.rec[r] = r === 'oro' ? eco.rec[r] + botin[r]! : Math.min(Math.max(cap, eco.rec[r]), eco.rec[r] + botin[r]!);
  avisar(`${texto} ${E.RECURSOS.filter((r) => botin[r]).map((r) => `+${botin[r]} ${E.NOMBRE_RECURSO[r].toLowerCase()}`).join(', ')}`, 'bien');
  guardar();
}
function grandesHtml() {
  const eco = estado.eco, ren = renombreRey(), libres = ren - GA.gastados(eco), a = arbolGrande;
  let h = `<div class="dato">🏅 <b>Renombre</b>: ${ren} (te quedan <b>${libres}</b>). Sube con el nivel del Rey (2 por nivel), cada isla del Poniente conquistada (3), cada capital del Confín saqueada (5), los saqueos y las tecnologías.</div>`;
  h += `<div class="req-cast">${IS.ORDEN_SABER.map((s) => `<span class="${IS.saberes(eco, s) ? 'ok' : 'no'}" title="${esc(IS.SABERES[s].desc)} (${IS.SABERES[s].de})">${IS.SABERES[s].icono} ${IS.saberes(eco, s)}</span>`).join('')}${IG.ORDEN_MAT.map((m) => `<span class="${IG.cuantos(eco, m) ? 'ok' : 'no'}" title="${IG.MATERIALES[m].nombre}">${IG.MATERIALES[m].icono} ${IG.cuantos(eco, m)}</span>`).join('')}</div>`;
  h += `<div class="arb-ramas">${GA.ARBOLES.map((t) => { const n = GA.NODOS.filter((x) => x.arbol === t.id); return `<button data-arb="grande" data-v="${t.id}" class="${a === t.id ? 'activo' : ''}">${t.icono} ${t.nombre}<small>${n.filter((x) => GA.tiene(eco, x.id)).length}/${n.length}</small></button>`; }).join('')}</div>`;
  h += `<p class="nota">${GA.ARBOLES.find((t) => t.id === a)!.pista}</p>`;
  h += `<div class="arb-hab">${GA.ramasDe(a).map((rama) => `<div class="arb-hrama"><div class="rama-t">${GA.iconoRama(a, rama)} ${rama}</div>${GA.NODOS.filter((n) => n.arbol === a && n.rama === rama).sort((x, y) => x.fila - y.fila).map((n) => {
    const tiene = GA.tiene(eco, n.id), no = GA.motivoNo(eco, n.id, ren);
    const coste = [`${n.puntos} 🏅`, n.saberes ? IS.textoSaberes(n.saberes) : '', n.mat ? IG.textoMat(n.mat) : ''].filter(Boolean).join(' · ');
    return `<div class="arb-hfila"><button class="arb-nodo hab ${tiene ? 'hecha' : no ? 'bloq' : 'lista'}${n.llave ? ' llave' : ''}" data-arb="nodo" data-v="${n.id}" data-test="nodo-${n.id}" title="${esc(no ?? '')}" ${tiene || no ? 'disabled' : ''}><b>${n.llave ? '🗝 ' : ''}${n.icono} ${n.nombre}</b><small>${esc(GA.textoNodo(n))}</small><small>${tiene ? '✓ Aprendido' : esc(coste)}</small></button></div>`;
  }).join('')}</div>`).join('')}</div>`;
  if (a === 'poniente') h += `<p class="nota">🗝 = llave de las Tierras Reinadas. Sin la Máscara de éter, el miasma del Confín mata a tu Rey; sin el Escudo del Confín, sus guarniciones te pegan un 60 % más; sin Rompesellos, las capitales son el triple de fuertes.</p>`;
  return h;
}
function ingeniosHtml() {
  const eco = estado.eco;
  let h = `<div class="dato">Materiales que solo hay en las <b>Tierras Reinadas</b> (al este del Estrecho del Confín): saquea las ciudades de sus reinos y vence a sus criaturas.</div>`;
  h += `<div class="req-cast">${IG.ORDEN_MAT.map((m) => `<span class="${IG.cuantos(eco, m) ? 'ok' : 'no'}" title="${esc(IG.MATERIALES[m].desc)} · ${IG.MATERIALES[m].de}">${IG.MATERIALES[m].icono} ${IG.MATERIALES[m].nombre}: <b>${IG.cuantos(eco, m)}</b></span>`).join('')}</div>`;
  h += `<div class="arb-hab">${IG.RAMAS_ING.map((r) => `<div class="arb-hrama"><div class="rama-t">${r.icono} ${r.nombre}</div>${[0, 1, 2].map((f) => `<div class="arb-hfila">${IG.ORDEN_ING.filter((k) => IG.ING[k].rama === r.id && IG.ING[k].fila === f).map((k) => {
    const d = IG.ING[k], tiene = IG.tiene(eco, k), no = IG.motivoNo(eco, k);
    return `<button class="arb-nodo hab ${tiene ? 'hecha' : no ? 'bloq' : 'lista'}" data-arb="ingenio" data-v="${k}" data-test="ing-${k}" title="${esc(no ?? '')}" ${tiene || no ? 'disabled' : ''}><b>${d.icono} ${d.nombre}</b><small>${esc(d.desc)}</small><small>${tiene ? '✓ Construido' : esc(IG.textoMat(d.coste))}</small></button>`;
  }).join('')}</div>`).join('')}</div>`).join('')}</div>`;
  return h + `<p class="nota">Los niveles 13, 14 y 15 del castillo también piden estos materiales.</p>`;
}
/** v0.99.18: el miasma de las Tierras Reinadas (vida por segundo); avisa de vez en cuando. */
let avisoMiasmaT = 0;
function miasmaRey() {
  const r = estado.rey;
  if (!M.enReinadas(r.x) || r.y < 0 || estado.mil.rey.muerto > 0) return 0; // v0.99.152: en el norte helado (Z4) no hay miasma del Confín
  const f = GA.miasma(estado.eco, RN.tierEn(r.x), RN.reinoEn(r.x, r.y) === 'corona');
  if (f > 0 && performance.now() - avisoMiasmaT > 15000) { avisoMiasmaT = performance.now(); avisar(`☣ El MIASMA del Confín te quema los pulmones (${Math.round(f * 100)} % de vida por segundo). Hace falta la «${RN.reinoEn(r.x, r.y) === 'corona' && GA.ef(estado.eco, 'mascara') ? 'Máscara del archimago' : 'Máscara de éter'}» del Árbol del Poniente (saberes de las islas del oeste).`, 'mal'); }
  return f * C.vidaRey(estado.mil);
}
/** Puntos de renombre de los grandes árboles. */
function renombreRey() {
  return GA.renombre({ nivelRey: H.nivelDe(estado.reino.xp), islas: estado.islas.conquistadas.length, capitales: estado.reinos.capitales.length, saqueos: Object.values(estado.reinos.victorias).reduce((a, b) => a + (b ?? 0), 0), tecnologias: TC.inv(estado.eco).hechas.length });
}
/** v0.99.17: un grupo de defensores de una isla ha caído (y, si era el último, la isla da su saber). */
function islaVencida(clave: string, desde?: { x: number; y: number }) {
  const r = IS.vencer(estado.islas, clave, Date.now());
  if (!r) return;
  if (r.completa) {
    if (r.saber) IS.darSaber(estado.eco, r.saber, r.n);
    A.sonar('victoria'); JG.confeti(r.isla.x, r.isla.y - 2, r.primera ? 120 : 50); JG.flotar(r.isla.x, r.isla.y - 3, r.primera ? '¡ISLA CONQUISTADA!' : '¡ISLA LIMPIA!', '#ffe680', true);
    if (desde) soltarCofre(desde.x, desde.y, DR.rarezaCofre('jefe', r.primera ? 3 : 2, Math.random()), 'jefe');
    estado.logros.campamentos++; hazana('campamento');
    avisar(r.texto + (r.saber ? ' Los saberes abren las ramas del Poniente en los Árboles (⇧Y).' : ''), 'bien');
  } else { A.sonar('botin'); avisar(r.texto, ''); }
  firmaArbol = ''; guardar();
}
function corsariosHundidos(desde?: { x: number; y: number }) {
  const x = desde?.x ?? estado.rey.x, b = IS.botinCorsarios(x);
  estado.eco.rec.oro += b.oro;
  const carta = Math.random() < 0.5;
  if (carta) IS.darSaber(estado.eco, 'mar', 1);
  A.sonar('victoria');
  avisar(`☠ ¡Flota corsaria hundida! +${b.oro} de oro${carta ? ' · cartas de corsario recuperadas (+1 🧭 saber del mar)' : ''}.`, 'bien');
  guardar();
}
function islasHtml() {
  const e = estado.islas, eco = estado.eco, todas = M.islas();
  const por = (t: M.TipoIsla) => todas.filter((l) => l.tipo === t);
  const tipos: [M.TipoIsla, string][] = [['fortaleza', '🏰 Bastiones'], ['mazmorra', '💀 Criptas'], ['pirata', '☠ Guaridas piratas'], ['santuario', '🗿 Santuarios'], ['salvaje', '🦀 Islas salvajes'], ['virgen', '🌴 Islas vírgenes']];
  return `<h3 style="margin:12px 0 4px">🏝 Mar del Poniente</h3><div class="dato">Al oeste del mundo, más allá del mar bravo (hace falta «Casco de vapor»). Islas vistas: <b>${e.vistas.length}/${todas.length}</b> · conquistadas: <b>${e.conquistadas.length}</b></div>
  <div class="req-cast">${IS.ORDEN_SABER.map((s) => `<span class="${IS.saberes(eco, s) ? 'ok' : 'no'}" title="${esc(IS.SABERES[s].desc)}">${IS.SABERES[s].icono} ${IS.SABERES[s].nombre}: <b>${IS.saberes(eco, s)}</b> <small>(${IS.SABERES[s].de})</small></span>`).join('')}</div>
  <div class="req-cast">${tipos.map(([t, n]) => `<span>${n}: ${por(t).filter((l) => e.conquistadas.includes(l.clave)).length}/${por(t).length}</span>`).join('')}</div>${armadasHtml()}`;
}
/** v0.99.62: las armadas enemigas por zonas (Z1 continente, Z2 islas, Z3 Tierras Reinadas). */
function armadasHtml() {
  const img = (t: TipoU) => { const sp = spriteU[t]?.[0]; return sp ? `<img src="${sp.toDataURL()}" alt="" title="${esc(`${C.DEFU[t].nombre}: ${C.DEFU[t].desc} Vida ${C.DEFU[t].vida} · ataque ${C.DEFU[t].ataque} · alcance ${C.DEFU[t].alcance}`)}" style="image-rendering:pixelated;height:28px;margin:1px">` : ''; };
  const z2 = BE.ORDEN_HERM.map((h) => `<div class="dato"><b style="color:${BE.HERMANDADES[h].vela === '#2a2a30' ? '#aaa' : BE.HERMANDADES[h].vela}">${BE.HERMANDADES[h].nombre}</b> <small>(peligro ${BE.HERMANDADES[h].tier}+ · ${BE.HERMANDADES[h].desc})</small><br>${BE.ORDEN_CLASES_Z2.map((c) => img(`z2_${c}_${h}`)).join('')}</div>`).join('');
  const z3 = BE.ORDEN_REINOS_Z3.map((r) => `<div class="dato"><b>${RN.DEF_REINO[r].icono} ${RN.DEF_REINO[r].nombre}</b> <small>${BE.ARMADAS_Z3[r].desc}</small><br>${img(`z3_${r}_escolta`)}${img(`z3_${r}_insignia`)}</div>`).join('');
  return `<h3 style="margin:12px 0 4px">⚓ Armadas enemigas</h3><p class="sub">Z1, tu continente: piratas saurios. Z2, el Mar del Poniente (solo islas): 50 barcos piratas en 10 clases (${BE.ORDEN_CLASES_Z2.map((c) => BE.CLASES_Z2[c].nombre.toLowerCase()).join(', ')}) y 5 hermandades, más peligrosos cuanto más al oeste. Z3, las Tierras Reinadas: las armadas de los 5 reinos, con escoltas y buques insignia. Pasa el ratón por encima de cada barco.</p>
    <h4 style="margin:6px 0 2px">💀 Jefes de mar</h4>${BE.TIPOS_JEFE_MAR.map((t) => { const j = BE.JEFES_MAR[t], hundido = (estado.mil.arrasados['jefemar:' + t] ?? 0) > 0, u = AR2.unicaDe(j.clave); return `<div class="dato">${img(t)} <b>${j.nombre}</b> · «${j.barco}» (Z${j.zona}, peligro ${j.tier}+) <small>${j.desc} Pieza única: ${u ? `<b style="color:${AR2.COLOR_RAREZA_ARS[5]}">${u.nombre}</b>` : '—'}${hundido ? ' · ✓ hundido alguna vez' : ''}</small></div>`; }).join('')}
    <h4 style="margin:6px 0 2px">Z2 · Piratas del Poniente</h4>${z2}<h4 style="margin:6px 0 2px">Z3 · Armadas de las Tierras Reinadas</h4>${z3}`;
}
function bestiarioReinosHtml() {
  const vistos = new Set(estado.reinos.conocidos);
  return `<h3 style="margin:12px 0 4px">⚙✦ Tierras Reinadas</h3><div class="dato">Reinos descubiertos: <b>${vistos.size}/${RN.REINOS.length}</b> · capitales saqueadas: <b>${estado.reinos.capitales.length}</b></div><div class="arb-hab">${RN.REINOS.map((r) => vistos.has(r.id)
    ? `<div class="arb-hrama"><div class="rama-t" style="color:${r.color}">${r.icono} ${r.nombre}</div><small>«${r.lema}» · ciudades saqueadas: ${estado.reinos.victorias[r.id] ?? 0}</small><p>${r.desc}</p></div>`
    : `<div class="arb-hrama"><div class="rama-t">❓ Reino desconocido</div><p>Cruza el Estrecho del Confín, al este del mundo, para descubrirlo.</p></div>`).join('')}</div>
  <div class="arb-hab">${RN.BESTIARIO_REINOS.map((b) => vistos.size ? `<div class="arb-hrama"><div class="rama-t">${b.icono} ${C.DEFU[b.tipo].nombre}</div><small>${b.donde} · ❤ ${C.DEFU[b.tipo].vida} · ⚔ ${C.DEFU[b.tipo].ataque}</small><p>${b.texto}</p></div>` : '').join('')}</div>`;
}
function bestiarioHtml() {
  const n = estado.noche, dia = diaReino();
  return `<div class="dato">🌙 Día <b>${dia}</b> de tu reino · 🧪 elixir: <b>${n.elixir}</b> dosis · ${NC.ORDEN_POCIMAS.map((p) => `${NC.POCIMAS[p].icono} ${n.pocimas[p] ?? 0}`).join(' · ')} · 🎭 cambiapieles cazados: ${n.cazados} · vecinos perdidos: ${n.victimas}</div><div class="arb-hab">${NC.ORDEN_NOC.map((t) => {
    const d = NC.NOCTURNOS[t], visto = n.vistos.includes(t);
    return `<div class="arb-hrama"><div class="rama-t">${visto ? d.icono + ' ' + d.nombre : '❓ ???'}</div><small>Aparece desde el día ${d.dia}${dia >= d.dia ? ' · <b>ya ronda</b>' : ''}</small>${visto ? `<p>${d.desc}</p><p class="arb-abre">Contra: ${d.contra}</p>` : '<p>Aún no lo has visto. Sobrevive a más noches.</p>'}</div>`;
  }).join('')}</div>${bestiarioReinosHtml()}${islasHtml()}`;
}
// ---------------- v0.99.10: ÁRBOLES (tecnologías + habilidades del Rey) ----------------
let arbolGrande: GA.IdArbol = 'poniente';
let arbolPest: 'tec' | 'hab' | 'bes' | 'ing' | 'gra' = 'tec', arbolRama: TC.Rama = 'militar', arbolSel = '', firmaArbol = '';
function abrirArbol(p?: 'tec' | 'hab' | 'bes' | 'ing' | 'gra') { if (p) arbolPest = p; firmaArbol = ''; pintarArbol(); $('dlg-arbol').hidden = false; A.sonar('menu-abrir'); }
function cerrarArbol() { $('dlg-arbol').hidden = true; }
/** Qué abre un avance: edificios y tropas que lo piden. */
function abreTec(id: IdTec) {
  const eds = (Object.keys(E.REQUISITO) as TipoEd[]).filter((t) => E.REQUISITO[t]!.tec === id).map((t) => '🏠 ' + E.DEF[t].nombre);
  const tr = (Object.keys(C.DEFU) as TipoU[]).filter((t) => C.DEFU[t].tec === id).map((t) => '⚔ ' + C.DEFU[t].nombre);
  return [...eds, ...tr];
}
function investigarTec(id: IdTec) {
  const eco = estado.eco, hay = eco.edificios.some((x) => x.tipo === 'biblioteca' && x.obra <= 0);
  const no = TC.motivoNoInvestigar(eco, id, E.eraDe(eco), hay);
  if (no) { avisar(no, 'mal'); return; }
  if (!TC.empezar(eco, id, E.eraDe(eco), hay, (c) => E.pagar(eco, c))) { avisar('No tienes recursos suficientes.', 'mal'); return; }
  A.sonar('entrenar');
  avisar(`🔬 Empiezas a investigar ${TC.TEC[id].nombre} (${TC.TEC[id].tiempo} s).`, '');
  firmaMenu = ''; firmaArbol = '';
  guardar();
}
const NODO_W = 168, NODO_H = 64, HUECO_X = 34, HUECO_Y = 14;
function nodosTec(r: TC.Rama) {
  const ids = TC.ORDEN_TEC.filter((id) => TC.TEC[id].rama === r);
  const hondo = (id: IdTec): number => { const q = TC.TEC[id].requiere; return q && TC.TEC[q].rama === r ? 1 + hondo(q) : 0; };
  const filas: number[] = [];
  return ids.map((id) => { const col = hondo(id), fila = (filas[col] = (filas[col] ?? -1) + 1); return { id, col, fila }; });
}
function pintarArbol() {
  const eco = estado.eco, s = TC.inv(eco), era = E.eraDe(eco), nivel = H.nivelDe(estado.reino.xp);
  const hayBib = eco.edificios.some((x) => x.tipo === 'biblioteca' && x.obra <= 0);
  const firma = [JSON.stringify(eco.confin ?? {}), JSON.stringify(eco.saberes ?? {}), (eco.arboles ?? []).length, arbolGrande, renombreRey(), estado.reinos.conocidos.length, estado.noche.vistos.length, estado.noche.elixir, arbolPest, arbolRama, arbolSel, s.hechas.length, s.actual?.id ?? '', Math.ceil(s.actual?.t ?? 0), (eco.habil ?? []).length, nivel, era, hayBib].join('|');
  if (firma === firmaArbol) return;
  firmaArbol = firma;
  const libres = HL.puntosLibres(eco, nivel);
  let h = `<div class="arb-pest"><button data-arb="pest" data-v="tec" class="${arbolPest === 'tec' ? 'activo' : ''}">🔬 Tecnologías <small>${s.hechas.length}/${TC.ORDEN_TEC.length}</small></button><button data-arb="pest" data-v="hab" class="${arbolPest === 'hab' ? 'activo' : ''}">⭐ Habilidades del Rey ${libres > 0 ? `<i class="arb-pts">${libres}</i>` : ''}</button><button data-arb="pest" data-v="gra" data-test="grandes" class="${arbolPest === 'gra' ? 'activo' : ''}">🌳 Grandes árboles <small>${eco.arboles?.length ?? 0}/${GA.NODOS.length}</small>${renombreRey() - GA.gastados(eco) > 0 ? ` <i class="arb-pts">${renombreRey() - GA.gastados(eco)}</i>` : ''}</button><button data-arb="pest" data-v="ing" data-test="ingenios" class="${arbolPest === 'ing' ? 'activo' : ''}">⚙ Ingenios del Confín <small>${eco.confin?.ingenios.length ?? 0}/${IG.ORDEN_ING.length}</small></button><button data-arb="pest" data-v="bes" data-test="bestiario" class="${arbolPest === 'bes' ? 'activo' : ''}">📖 Bestiario</button></div>`;
  if (arbolPest === 'bes') h += bestiarioHtml();
  else if (arbolPest === 'ing') h += ingeniosHtml();
  else if (arbolPest === 'gra') h += grandesHtml();
  else if (arbolPest === 'tec') {
    h += `<div class="arb-ramas">${TC.RAMAS.map((r) => { const t = TC.ORDEN_TEC.filter((id) => TC.TEC[id].rama === r.id); return `<button data-arb="rama" data-v="${r.id}" class="${arbolRama === r.id ? 'activo' : ''}">${r.icono} ${r.nombre}<small>${t.filter((id) => s.hechas.includes(id)).length}/${t.length}</small></button>`; }).join('')}</div>`;
    h += s.actual ? `<div class="dato">Investigando <b>${TC.TEC[s.actual.id].nombre}</b> · faltan ${Math.ceil(s.actual.t)} s</div><div class="progreso"><div style="width:${Math.round((1 - s.actual.t / TC.TEC[s.actual.id].tiempo) * 100)}%"></div></div>` : hayBib ? '<div class="dato">Elige un avance y pulsa «Investigar» (uno cada vez).</div>' : '<div class="dato">🔒 Para investigar necesitas una <b>Biblioteca</b> terminada.</div>';
    const ns = nodosTec(arbolRama), pos = new Map(ns.map((n) => [n.id, n]));
    const W = (Math.max(...ns.map((n) => n.col)) + 1) * (NODO_W + HUECO_X), Hh = (Math.max(...ns.map((n) => n.fila)) + 1) * (NODO_H + HUECO_Y);
    const lineas = ns.map((n) => { const q = TC.TEC[n.id].requiere, p = q && pos.get(q); if (!p) return ''; const x1 = p.col * (NODO_W + HUECO_X) + NODO_W, y1 = p.fila * (NODO_H + HUECO_Y) + NODO_H / 2, x2 = n.col * (NODO_W + HUECO_X), y2 = n.fila * (NODO_H + HUECO_Y) + NODO_H / 2, mx = (x1 + x2) / 2; return `<path d="M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}" class="${s.hechas.includes(q!) ? 'hecha' : ''}"/>`; }).join('');
    const nodos = ns.map((n) => {
      const d = TC.TEC[n.id], hecho = s.hechas.includes(n.id), act = s.actual?.id === n.id, no = TC.motivoNoInvestigar(eco, n.id, era, true);
      const cls = hecho ? 'hecha' : act ? 'actual' : no && !/Ya estás/.test(no) ? 'bloq' : E.puedePagar(eco, d.coste) ? 'lista' : '';
      return `<button class="arb-nodo ${cls} ${arbolSel === n.id ? 'sel' : ''}" data-arb="sel" data-v="${n.id}" data-test="arb-${n.id}" style="left:${n.col * (NODO_W + HUECO_X)}px;top:${n.fila * (NODO_H + HUECO_Y)}px"><b>${hecho ? '✓ ' : act ? '⏳ ' : cls === 'bloq' ? '🔒 ' : ''}${d.nombre}</b><small>Era ${d.era}${abreTec(n.id).length ? ' · abre ' + abreTec(n.id).length : ''}</small></button>`;
    }).join('');
    h += `<div class="arb-lienzo"><div class="arb-mapa" style="width:${W}px;height:${Hh}px"><svg width="${W}" height="${Hh}">${lineas}</svg>${nodos}</div></div>`;
    const id = (TC.TEC as Record<string, TC.DefTec>)[arbolSel] ? arbolSel as IdTec : null;
    if (id) {
      const d = TC.TEC[id], hecho = s.hechas.includes(id), no = TC.motivoNoInvestigar(eco, id, era, hayBib), ab = abreTec(id);
      h += `<div class="arb-det"><b>${d.nombre}</b><p>${esc(d.desc)}</p>${ab.length ? `<p class="arb-abre">Desbloquea: ${ab.join(' · ')}</p>` : ''}${hecho ? '<p>✓ Investigado.</p>' : `<p>${costeHtml(d.coste)} · ${d.tiempo} s · era ${d.era}${d.requiere ? ` · pide «${TC.TEC[d.requiere].nombre}»` : ''}</p><button class="primario" data-arb="investigar" data-v="${id}" ${no || !E.puedePagar(eco, d.coste) ? 'disabled' : ''}>🔬 Investigar</button>${no ? ` <small>🔒 ${esc(no)}</small>` : !E.puedePagar(eco, d.coste) ? ' <small>Te faltan recursos.</small>' : ''}`}</div>`;
    }
  } else {
    h += `<div class="dato">Tu Rey gana <b>1 punto por nivel</b> (nivel ${nivel}: ${HL.puntosGanados(nivel)} puntos, te quedan <b>${libres}</b>). Las habilidades de abajo piden las de arriba.</div>`;
    h += `<div class="arb-hab">${HL.RAMAS_HAB.map((r) => `<div class="arb-hrama"><div class="rama-t">${r.icono} ${r.nombre}</div><small>${r.pista}</small>${[0, 1, 2].map((f) => `<div class="arb-hfila">${HL.ORDEN_HAB.filter((k) => HL.HAB[k].rama === r.id && HL.HAB[k].fila === f).map((k) => {
      const d = HL.HAB[k], tiene = HL.tiene(eco, k), no = HL.motivoNoAprender(eco, k, nivel);
      return `<button class="arb-nodo hab ${tiene ? 'hecha' : no ? 'bloq' : 'lista'}" data-arb="aprender" data-v="${k}" data-test="hab-${k}" title="${esc(no ?? '')}" ${tiene || no ? 'disabled' : ''}><b>${d.icono} ${d.nombre}</b><small>${esc(d.desc)}</small><small>${tiene ? '✓ Aprendida' : no ? '🔒 ' + esc(no) : `Aprender · ${HL.costeDe(k)} ${HL.costeDe(k) > 1 ? 'puntos' : 'punto'}`}</small></button>`;
    }).join('')}</div>`).join('')}</div>`).join('')}</div>`;
    if ((eco.habil ?? []).length) h += `<div class="fila"><button data-arb="olvidar">↺ Olvidar todas (${COSTE_OLVIDAR} de oro)</button></div>`;
  }
  $('arbol-cuerpo').innerHTML = h;
}
const COSTE_OLVIDAR = 500;
$('dlg-arbol').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-arb]');
  if (!b || b.disabled) return;
  const que = b.dataset.arb!, v = b.dataset.v ?? '', eco = estado.eco;
  if (que === 'pest') arbolPest = v as 'tec' | 'hab' | 'bes' | 'ing' | 'gra';
  else if (que === 'grande') arbolGrande = v as GA.IdArbol;
  else if (que === 'nodo') {
    if (!GA.aprender(eco, v, renombreRey())) return;
    const n = GA.NODO[v]; A.tintineo('subir'); avisar(`${n.icono} ${n.nombre}: ${GA.textoNodo(n)}`, 'bien'); guardar();
  }
  else if (que === 'ingenio') {
    if (!IG.construir(eco, v as IG.IdIng)) return;
    const d = IG.ING[v as IG.IdIng]; A.tintineo('subir'); avisar(`${d.icono} Ingenio del Confín: «${d.nombre}». ${d.desc}`, 'bien'); guardar();
  }
  else if (que === 'rama') { arbolRama = v as TC.Rama; arbolSel = ''; }
  else if (que === 'sel') arbolSel = arbolSel === v ? '' : v;
  else if (que === 'investigar') investigarTec(v as IdTec);
  else if (que === 'aprender') {
    if (!HL.aprender(eco, v as HL.IdHab, H.nivelDe(estado.reino.xp))) return;
    A.tintineo('subir'); avisar(`⭐ Tu Rey aprende «${HL.HAB[v as HL.IdHab].nombre}»: ${HL.HAB[v as HL.IdHab].desc}`, 'bien'); guardar();
  } else if (que === 'olvidar') {
    if (!E.pagar(eco, { oro: COSTE_OLVIDAR })) return avisar(`Necesitas ${COSTE_OLVIDAR} de oro.`, 'mal');
    HL.olvidar(eco); avisar('↺ Tu Rey olvida sus habilidades: reparte de nuevo los puntos.', ''); guardar();
  }
  A.sonar('clic'); firmaArbol = ''; pintarArbol();
});
$('b-cerrar-arbol').addEventListener('click', cerrarArbol);
$('b-arbol').addEventListener('click', () => abrirArbol());
const COLORES_REY = ['#b8322e', '#2f6fb0', '#2a8a4a', '#7a2a8a', '#c8901c', '#2a2a2a'];
function pintarRey() {
  const r = estado.reino, nv = H.nivelDe(r.xp), eco = estado.eco;
  const firma = JSON.stringify([estado.anales.hechos.length, estado.logros.hechos?.length, estado.logros.abatidos, r.xp, r.equipo, r.aspecto, r.linaje, r.heroes.map((h) => h.tipo + (h.caido > Date.now())), E.RECURSOS.map((k) => Math.floor(eco.rec[k] / 50))]);
  if (firma === firmaRey) return;
  firmaRey = firma;
  const sig = nv < H.NIVEL_MAX ? H.xpPara(nv + 1) : r.xp, ant = H.xpPara(nv);
  $('rey-titulo').textContent = `${rangoRey().titulo} ${H.nombreRey(r.linaje)}`;
  const colores = (campo: 'capa' | 'estandarte') => COLORES_REY.map((c) => `<button class="color ${r.aspecto[campo] === c ? 'activa' : ''}" data-rey="${campo}" data-v="${c}" style="background:${c}" title="${c}"></button>`).join('');
  const forj = new Set(r.forjadas ?? []);
  // v0.92: de la armería de trofeos se ven las forjadas y las 3 siguientes de cada hueco
  const visibles = (hu: string) => { let sig = 0; return H.ORDEN_EQUIPO.filter((id) => H.EQUIPO[id].hueco === hu && !AR2.esPiezaRey(id) && (!ARM.PIEZA[id] || forj.has(id) || r.equipo[hu as 'arma'] === id || sig++ < 3)); };
  const huecos = (['arma', 'armadura', 'amuleto'] as const).map((hu) => `<div class="rama"><div class="rama-t">${hu === 'arma' ? '⚔ Arma' : hu === 'armadura' ? '🛡 Armadura' : '✦ Amuleto'}</div>${visibles(hu).map((id) => {
    const d = H.EQUIPO[id], puesto = r.equipo[hu] === id, hecha = forj.has(id), no = hecha ? '' : nv < d.nivel ? `Nivel ${d.nivel}` : !E.puedePagar(eco, d.coste) ? 'Faltan recursos' : !tieneTrofeos(id) ? 'Faltan trofeos' : '';
    return `<button class="tec ${puesto ? 'hecha' : no ? 'bloq' : ''}" data-rey="equipo" data-v="${id}" data-test="eq-${id}" ${puesto || no ? 'disabled' : ''}><b>${puesto ? '✓ ' : ''}${ARM.PIEZA[id] ? '🗡 ' : ''}${d.nombre}</b><small>${d.desc}</small><small>${puesto ? 'Puesto' : hecha ? 'Forjada: póntela gratis' : no || costeHtml(d.coste)}</small>${!puesto && !hecha && (d.trofeos || ARM.PIEZA[id]) ? `<small>${textoTrofeos(id)}</small>` : ''}</button>`;
  }).join('')}</div>`).join('');
  const heroes = H.ORDEN_HEROES.map((id) => {
    const d = H.HEROE[id], tiene = r.heroes.find((h) => h.tipo === id), no = nv < d.nivel ? `Nivel ${d.nivel}` : !E.puedePagar(eco, d.coste) ? 'Faltan recursos' : '';
    return `<button class="tropa ${tiene ? '' : no ? 'bloq' : ''}" data-rey="heroe" data-v="${id}" data-test="heroe-${id}" ${tiene || no ? 'disabled' : ''}><img src="${spriteU[('heroe_' + id) as TipoU][0].toDataURL()}" alt=""><span><b>${d.nombre}</b><small>${d.desc}</small><small>${tiene ? (tiene.caido > Date.now() ? `Herido: vuelve en ${Math.ceil((tiene.caido - Date.now()) / 1000)} s` : 'Te acompaña') : no || costeHtml(d.coste)}</small></span></button>`;
  }).join('');
  $('rey-cuerpo').innerHTML = `
    <div class="dato">Nivel <b>${nv}</b> · ${r.xp} XP${nv < H.NIVEL_MAX ? ` (siguiente: ${sig})` : ''} · +${H.bonoNivel(nv).vida} vida, +${H.bonoNivel(nv).ataque} ataque</div>
    <div class="progreso"><div style="width:${nv < H.NIVEL_MAX ? Math.round(((r.xp - ant) / Math.max(1, sig - ant)) * 100) : 100}%"></div></div>
    <div class="fila"><button data-rey="arbol" class="${HL.puntosLibres(eco, nv) > 0 ? 'primario' : ''}">⭐ Habilidades del Rey${HL.puntosLibres(eco, nv) > 0 ? ` · ${HL.puntosLibres(eco, nv)} punto(s) por gastar` : ''}</button></div>
    ${plegar(finalHtml() + analesHtml() + corteHtml() + edictosHtml() + legendariosHtml() + campanasHtml() + retosHtml() + fortalezasHtml())}
    <p class="sub">Ganas experiencia venciendo enemigos. ${nv >= H.GRITO.nivel ? 'Pulsa <kbd>T</kbd> para el grito de guerra (+30 % de ataque 12 s).' : `A nivel ${H.GRITO.nivel} aprendes el grito de guerra (T).`} Si el Rey cae, reina su heredero con el 80 % de la experiencia.</p>
    <h3 class="tec-titulo">Linaje</h3>
    <div class="regalo"><input type="text" maxlength="16" id="rey-nombre" value="${esc(r.linaje.nombre)}" placeholder="Nombre" data-test="rey-nombre" /><input type="text" maxlength="16" id="rey-dinastia" value="${esc(r.linaje.dinastia)}" placeholder="Dinastía" /><button class="mini" data-rey="linaje" data-test="rey-linaje">Cambiar</button></div>
    <h3 class="tec-titulo">Aspecto</h3>
    <div class="dato">Capa: ${colores('capa')}</div>
    <div class="dato">Estandarte: ${colores('estandarte')}</div>
    <div class="dato">Corona: ${(['oro', 'hierro', 'laton', 'eter'] as const).map((c) => `<button class="mini ${r.aspecto.corona === c ? 'primario' : ''}" data-rey="corona" data-v="${c}">${{ oro: 'Oro', hierro: 'Hierro', laton: 'Latón', eter: 'Éter' }[c]}</button>`).join('')}</div>
    ${blasonHtml()}
    <h3 class="tec-titulo">Equipo</h3><div class="arbol-tec">${huecos}</div>${arsenalReyHtml(nv)}
    <h3 class="tec-titulo">Héroes</h3><div class="tropas">${heroes}</div>${panelLogros()}`;
}
// v0.99.25: edictos del Rey (leyes con ventaja y desventaja)
function edictosHtml() {
  const ed = estado.edictos, era = E.eraDe(estado.eco), ahora = Date.now(), max = ED.maxEdictos(era);
  const cartas = ED.ORDEN_EDICTOS.map((id) => {
    const d = ED.def(id), vigor = ed.activos.includes(id), no = vigor ? null : ED.motivoNo(ed, id, era, estado.eco.rec.oro, ahora);
    return `<button class="tec ${vigor ? 'hecha' : no ? 'bloq' : ''}" data-rey="${vigor ? 'derogar' : 'edicto'}" data-v="${id}" data-test="edicto-${id}" ${!vigor && no ? 'disabled' : ''}><b>${vigor ? '✓ ' : ''}${d.icono} ${d.nombre}</b><small>${d.desc}</small><small>${ED.textoEf(d.ef)}</small><small>${vigor ? 'En vigor · pulsa para derogar' : no ?? `Proclamar · ${ED.costeProclamar(era).oro} oro`}</small></button>`;
  }).join('');
  return `<h3 class="tec-titulo">📜 Edictos del Rey · ${ed.activos.length}/${max}</h3><p class="sub">Leyes con ventaja y desventaja. Puedes tener ${max} a la vez (más en eras siguientes). Derogar es gratis; proclamar cuesta oro y hay que esperar entre una ley y otra.</p><div class="arbol-tec">${cartas}</div>`;
}
// v0.99.20: editor del blasón (bandera pintada a mano, colores del Rey y pintura del ejército)
let pincel = 4, cubo = false;
function blasonHtml() {
  const a = estado.reino.aspecto, b = miBandera();
  const fila = (campo: 'ropa' | 'piel' | 'pelo' | 'metal' | 'tela', lista: string[], nombre: string) => `<div class="dato">${nombre}: <button class="mini ${a[campo] ? '' : 'primario'}" data-rey="bl-${campo}" data-v="">Normal</button>${lista.map((c) => `<button class="color ${a[campo] === c ? 'activa' : ''}" data-rey="bl-${campo}" data-v="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>`;
  let celdas = '';
  for (let y = 0; y < BS.BANDERA_H; y++) for (let x = 0; x < BS.BANDERA_W; x++) celdas += `<button data-rey="pix" data-v="${x},${y}" style="background:${BS.colorEn(b, x, y)}" aria-label="casilla ${x + 1},${y + 1}"></button>`;
  return `<h3 class="tec-titulo">🏳 Bandera del reino</h3>
    <p class="sub">Píntala a tu gusto: ondea en tu castillo y representa a tu reino. Elige un color y toca las casillas.</p>
    <div class="bandera-ed" data-test="bandera">${celdas}</div>
    <div class="dato">${BS.PALETA.map((c, i) => `<button class="color ${pincel === i ? 'activa' : ''}" data-rey="pincel" data-v="${i}" style="background:${c}" title="${c}"></button>`).join('')}
      <button class="mini ${cubo ? 'primario' : ''}" data-rey="cubo">🪣 Rellenar</button></div>
    <div class="dato">Plantillas (con el color elegido): ${BS.PLANTILLAS.map((t) => `<button class="mini" data-rey="plantilla" data-v="${t.id}">${t.nombre}</button>`).join('')}</div>
    <h3 class="tec-titulo">👑 Colores del Rey</h3>
    ${fila('ropa', BS.ROPAS, 'Ropa')}${fila('piel', BS.PIELES, 'Piel')}${fila('pelo', BS.PELOS, 'Pelo')}
    <h3 class="tec-titulo">🛡 Pintura del ejército</h3>
    <p class="sub">Todas tus tropas llevan estos colores (las bestias y los héroes no).</p>
    ${fila('metal', BS.METALES, 'Armadura')}${fila('tela', BS.TELAS, 'Uniforme')}`;
}
/** v0.52: ¿tiene en la mochila los trofeos que pide esta pieza de equipo? */
const ctxArmeria = (): ARM.Contexto => ({ trofeos: estado.registro.fauna, avistados: (id) => DS.sabe(estado.descubierto, DS.claveFauna(id)), granjas: especiesGranja(), minerales: (id) => MI.tiene(estado.equipo, id) });
const almacenFusion = (): FU.Almacen => ({ mineral: (m) => MI.tiene(estado.equipo, m), madera: (e) => MI.madera(estado.equipo, e), trofeos: (f) => estado.registro.fauna[f] ?? 0 });
const tieneTrofeos = (id: string) => { const d = H.EQUIPO[id], p = ARM.PIEZA[id], rc = AR2.PIEZA_REY[id]?.receta; if (rc && FU.faltaReceta(rc, almacenFusion()).length) return false; return (Object.entries(d.trofeos ?? {}) as [FL.IdItem, number][]).every(([t, n]) => FL.cuantos(estado.mochila, t) >= n) && (!p || ARM.completa(ARM.falta(p, ctxArmeria()))); };
/** v0.92: lo que pide la pieza, con lo que tienes (los animales que aún no conoces salen como ❓ con su rareza y dónde viven). */
function textoTrofeos(id: string) {
  const d = H.EQUIPO[id], p = ARM.PIEZA[id], c = ctxArmeria(), sabe = (f: FA.IdFauna) => DS.sabe(estado.descubierto, DS.claveFauna(f)) || (c.trofeos[f] ?? 0) > 0;
  const nom = (f: FA.IdFauna) => (sabe(f) ? FA.FAUNA[f].nombre : `❓ ${DS.rarezaDe(FA.FAUNA[f].peso).toLowerCase()} de ${donde(FA.FAUNA[f].terreno)}`);
  const ok = (b: boolean) => `<span style="color:${b ? '#8fe08a' : '#ffb48a'}">`;
  const partes = (Object.entries(d.trofeos ?? {}) as [FL.IdItem, number][]).map(([t, n]) => `${FL.ITEMS[t].icono} ${Math.min(n, FL.cuantos(estado.mochila, t))}/${n}`);
  if (p) {
    for (const [f, n] of Object.entries(p.especies) as [FA.IdFauna, number][]) partes.push(`${ok((c.trofeos[f] ?? 0) >= n)}${nom(f)} ${Math.min(n, c.trofeos[f] ?? 0)}/${n}</span>`);
    for (const f of p.avistar) partes.push(`${ok(c.avistados(f))}👁 ${nom(f)}</span>`);
    for (const f of p.granja) partes.push(`${ok(c.granjas.has(f))}🐄 ${FA.FAUNA[f].nombre} en tus granjas</span>`);
    for (const [m, n] of p.minerales) partes.push(`${ok(MI.tiene(estado.equipo, m) >= n)}${imgMineral(m)} ${MI.MINERALES[m].nombre} ${Math.min(n, MI.tiene(estado.equipo, m))}/${n}</span>`);
  }
  return partes.join(' · ');
}
$('b-corona').addEventListener('click', abrirRey);
$('b-cerrar-rey').addEventListener('click', cerrarRey);
$('dlg-rey').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-rey]');
  if (!b || b.disabled) return;
  const r = estado.reino, que = b.dataset.rey!, v = b.dataset.v ?? '';
  if (que === 'arbol') { cerrarRey(); abrirArbol('hab'); return; }
  if (que === 'coronar') { // v0.99.41
    if (!FN.coronar(estado.final, fotoFinal(), Date.now())) return avisar('Aún no cumples todo para coronarte.', 'mal');
    const quien = `${estado.reino.linaje.nombre || 'El soberano'} de ${estado.ciudad?.nombre ?? 'tu reino'}`;
    anotarCronica('coronacion', quien); A.sonar('victoria'); JG.sacudir(6);
    avisar(`👑 ¡${quien} es coronado Emperador! A lo lejos se oye un rugido: el Rey Saurio reúne a todas sus tribus. Desafíale desde el panel del Rey cuando estés listo.`, 'bien');
    guardar(); abrirRey(); return;
  }
  if (que === 'asedio-final') {
    const no = FN.motivoNoAsedio(estado.final); if (no) return avisar(no, 'mal');
    if (!confirm('¿Desafiar al Rey Saurio? Llegará en 3 oleadas (vanguardia, colosos y él mismo con su guardia). Prepara murallas, torres y tropas. Si el Rey Saurio llega a tu ciudad, el asedio fracasa y podrás volver a intentarlo.')) return;
    FN.empezar(estado.final); estado.final.asedio!.espera = 8;
    avisar('🏰 ¡Has desafiado al Rey Saurio! Sus tribus llegan en unos segundos. Las hordas normales se detienen mientras dure el asedio.', 'mal'); A.sonar('horda');
    cerrarRey(); guardar(); return;
  }
  if (que === 'ver-victoria') { cerrarRey(); mostrarVictoria(); return; }
  if (que === 'reto' || que === 'reto-abandonar') {
    const rt = estado.retos;
    if (que === 'reto-abandonar') { if (!confirm('¿Abandonar el modo reto? Se quitan todas las reglas y no podrás volver a activarlas en este reino.')) return; RT.abandonar(rt); avisar('Abandonas el modo reto.', ''); }
    else { const no = RT.motivoNoElegir(rt, diaReino(), estado.ciudad?.nivel ?? 1); if (no) return avisar(no, 'mal'); RT.alternar(rt, v as RT.IdRegla); const d = RT.REGLAS[v as RT.IdRegla]; avisar(RT.activa(rt, v as RT.IdRegla) ? `${d.icono} Reto activado: ${d.nombre}. ${d.desc}` : `Quitas la regla ${d.nombre}.`, RT.activa(rt, v as RT.IdRegla) ? 'mal' : ''); }
    lucesC = null; guardar(); abrirRey(); return;
  }
  if (que === 'campana') {
    const no = CP.disponible(estado.campanas, v, E.eraDe(estado.eco));
    if (no) return avisar(no, 'mal');
    const cp = CP.porId(v)!, desde = estado.ciudad ?? estado.rey;
    CP.empezar(estado.campanas, v, CP.lugarDe(cp, desde, (x, y) => M.VELOCIDAD[M.tipoEn(x, y)] > 0 && !M.esAgua(M.tipoEn(x, y))), valorCampana);
    A.sonar('objetivo'); avisar(`📜 Empieza la campaña «${cp.nombre}»: ${cp.desc} Primer paso: ${CP.pasoActual(estado.campanas)!.texto}.`, 'bien');
    guardar(); abrirRey(); return;
  }
  if (que === 'guardian') {
    const t = v as LE.TipoGuardian, n = estado.noche, no = LE.motivoNoReclutar(n.guardianes ?? [], t, n.esquirlas ?? 0);
    if (no) return avisar(no, 'mal');
    n.esquirlas = (n.esquirlas ?? 0) - LE.GUARDIANES[t].esquirlas; (n.guardianes ??= []).push(t); A.sonar('victoria');
    avisar(`✨ ${LE.GUARDIANES[t].nombre} jura defender tu ciudad. Saldrá cada noche desde la ciudadela.`, 'bien');
    if (esNocheAhora()) sacarGuardianes();
    guardar(); abrirRey(); return;
  }
  if (que === 'edicto' || que === 'derogar') {
    const id = v as ED.IdEdicto, d = ED.def(id), era = E.eraDe(estado.eco);
    if (que === 'derogar') { ED.derogar(estado.edictos, id); avisar(`📜 Derogas el edicto «${d.nombre}».`, ''); }
    else {
      const no = ED.motivoNo(estado.edictos, id, era, estado.eco.rec.oro, Date.now());
      if (no) return avisar(no, 'mal');
      estado.eco.rec.oro -= ED.costeProclamar(era).oro; ED.proclamar(estado.edictos, id, Date.now()); A.sonar('objetivo'); anotarCronica('edicto', ED.EDICTOS[id as keyof typeof ED.EDICTOS]?.nombre ?? id);
      avisar(`📜 El Rey proclama «${d.nombre}»: ${d.desc}`, 'bien');
    }
    guardar(); abrirRey(); return;
  }
  if (que === 'pincel') pincel = +v;
  else if (que === 'cubo') cubo = !cubo;
  else if (que === 'pix') { const [x, y] = v.split(',').map(Number); r.aspecto.bandera = (cubo ? BS.rellenar : BS.pintar)(miBandera(), x, y, pincel); r.aspecto.estandarte = BS.dominante(r.aspecto.bandera); }
  else if (que === 'plantilla') { const b = miBandera(), fondo = BS.PALETA.indexOf(BS.dominante(b)); r.aspecto.bandera = BS.plantilla(v as BS.Plantilla, fondo === pincel ? (pincel + 1) % 16 : Math.max(0, fondo), pincel); }
  else if (que.startsWith('bl-')) { const campo = que.slice(3) as 'ropa' | 'piel' | 'pelo' | 'metal' | 'tela'; if (v) r.aspecto[campo] = v; else delete r.aspecto[campo]; }
  else if (que === 'capa' || que === 'estandarte') r.aspecto[que] = v;
  else if (que === 'corona') r.aspecto.corona = v as H.Aspecto['corona'];
  else if (que === 'linaje') {
    const n = $<HTMLInputElement>('rey-nombre').value.trim(), d = $<HTMLInputElement>('rey-dinastia').value.trim();
    if (n.length < 2 || d.length < 2) return avisar('Nombre y dinastía: al menos 2 letras.', 'mal');
    if (nombreOfensivo(n) || nombreOfensivo(d)) return avisar('Ese nombre no está permitido.', 'mal');
    r.linaje.nombre = n; r.linaje.dinastia = d;
    avisar(`👑 Larga vida a ${H.nombreRey(r.linaje)}.`, 'bien');
  } else if (que === 'equipo') {
    const d = H.EQUIPO[v], p = ARM.PIEZA[v];
    if ((r.forjadas ?? []).includes(v)) { r.equipo[d.hueco] = v; A.sonar('entrenar'); avisar(`Tu Rey se pone: ${d.nombre}.`, 'bien'); firmaRey = ''; return; }
    if (AR2.PIEZA_REY[v]?.soloBotin) return avisar(`${d.nombre} no se forja: sale en cofres${AR2.PIEZA_REY[v].unica ? ' (es la pieza única de un jefe de mar)' : ''}.`, 'mal');
    { const er = AR2.PIEZA_REY[v]?.era; if (er && E.eraDe(estado.eco) < er) return avisar(`${d.nombre} solo se puede forjar desde la ${E.ERAS[er - 1].nombre}.`, 'mal'); } // v0.99.72
    if (H.nivelDe(r.xp) < d.nivel) return avisar(`Tu Rey necesita nivel ${d.nivel}.`, 'mal');
    { const rc = AR2.PIEZA_REY[v]?.receta, f = rc ? FU.faltaReceta(rc, almacenFusion()) : []; if (f.length) return avisar(`Para fundirla faltan: ${f.join(', ')}. Pica minerales, tala árboles de esa especie y caza ese animal.`, 'mal'); }
    if (!tieneTrofeos(v)) return avisar(`Faltan trofeos: ${textoTrofeos(v).replace(/<[^>]+>/g, '')}. Caza, avista y mira tus granjas.`, 'mal');
    { const mt = AR2.PIEZA_REY[v]?.mat; if (mt && !IG.tienePara(estado.eco, mt)) return avisar(`Faltan materiales del Confín (Tierras Reinadas): ${IG.textoMat(mt)}.`, 'mal'); }
    if (!E.pagar(estado.eco, d.coste)) return avisar('No tienes recursos suficientes.', 'mal');
    { const mt = AR2.PIEZA_REY[v]?.mat; if (mt) IG.gastar(estado.eco, mt); } // v0.99.65
    { const rc = AR2.PIEZA_REY[v]?.receta; if (rc) { for (const [m, n] of rc.minerales) estado.equipo.minerales[m] -= n; estado.equipo.maderas![rc.madera[0]] -= rc.madera[1]; RG.gastar(estado.registro, 'fauna', rc.fauna[0], rc.fauna[1]); JG.confeti(estado.rey.x, estado.rey.y - 1, 24); } } // v0.99.67: fusión
    for (const [id, n] of Object.entries(d.trofeos ?? {}) as [FL.IdItem, number][]) FL.quitar(estado.mochila, id, n);
    if (p) { for (const [f, n] of Object.entries(p.especies) as [string, number][]) RG.gastar(estado.registro, 'fauna', f, n); for (const [m, n] of p.minerales) estado.equipo.minerales[m] -= n; }
    (r.forjadas ??= []).push(v);
    firmaMochila = '';
    r.equipo[d.hueco] = v as H.IdEquipo;
    A.sonar('entrenar');
    avisar(`Tu Rey se equipa: ${d.nombre} (${d.desc}).`, 'bien');
  } else if (que === 'heroe') {
    const d = H.HEROE[v as H.IdHeroe];
    if (r.heroes.some((h) => h.tipo === v)) return;
    if (!E.pagar(estado.eco, d.coste)) return avisar('No tienes recursos suficientes.', 'mal');
    r.heroes.push({ tipo: v as H.IdHeroe, caido: 0 });
    A.sonar('victoria');
    avisar(`🦸 ${d.nombre} se une a tu Rey.`, 'bien');
  }
  firmaRey = '';
  pintarRey();
  guardar();
});
/** v0.99.49 (rendimiento): lo que hay a la vista (nidos, campamentos, santuarios…) se busca por todo el mapa visible;
 *  con la cámara alejada son miles de casillas. Se recuerda 0,4 s mientras la cámara no se mueva mucho. */
const memoVistas = new Map<string, { k: string; t: number; v: unknown[] }>();
function memoVista<T>(id: string, f: () => T[]): T[] {
  const paso = Math.max(1, 8 / cam.s), k = `${Math.round(cam.x / paso)},${Math.round(cam.y / paso)},${Math.round(cam.s * 20)},${cam.W},${cam.H}`, t = performance.now(), m = memoVistas.get(id);
  if (m && m.k === k && t - m.t < 400) return m.v as T[];
  const v = f(); memoVistas.set(id, { k, t, v }); return v;
}
function santuariosVisibles() { return memoVista('sant', santuariosVisibles0); }
function santuariosVisibles0() {
  if (cam.s < 1.5) return [];
  const w = cam.W / 2 / cam.s + 4, h = cam.H / 2 / cam.s + 4;
  return ET.santuariosEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, M.tipoEn).filter((z) => (estado.mil.arrasados[z.clave] ?? 0) <= Date.now());
}
function voladoresCerca() { const r = estado.rey; return estado.mil.unidades.filter((u) => u.bando === 'rey' && C.DEFU[u.tipo].vuela && Math.hypot(u.x - r.x, u.y - r.y) < 16).length; }
const volador = (e: Especie) => e === 'pterodactilo' || !!B.DEFE[e].montura.vuela;
const monturaVuela = () => { const m = B.montura(estado.establo); return !!m && volador(m.especie); };
function recogerSantuario() {
  const r = estado.rey;
  const z = santuariosCerca(ET.RADIO_SANTUARIO + 1).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0];
  if (!z) return false;
  const d = Math.hypot(z.x - r.x, z.y - r.y);
  if (!ET.puedeRecoger(d, monturaVuela(), voladoresCerca())) { avisar('✨ A ese santuario solo se llega volando: monta un pterodáctilo o lleva tropas voladoras contigo.', 'mal'); return true; }
  estado.mil.arrasados[z.clave] = Date.now() + ET.REPONER_SANTUARIO;
  const c = estado.ciudad, eco = estado.eco, cap = c ? E.capacidad(eco, c) : 1e9;
  for (const k of E.RECURSOS) if (z.botin[k]) eco.rec[k] = k === 'oro' ? eco.rec[k] + z.botin[k]! : Math.min(Math.max(cap, eco.rec[k]), eco.rec[k] + z.botin[k]!);
  A.sonar('victoria');
  avisar(`✨ ¡Tus voladores traen los cristales del santuario! ${E.RECURSOS.filter((k) => z.botin[k]).map((k) => `+${z.botin[k]} ${E.NOMBRE_RECURSO[k].toLowerCase()}`).join(', ')}`, 'bien');
  guardar();
  return true;
}
function dibujarSantuario(z: ET.Santuario) {
  const s = cam.s, [x, y] = aPantalla(cam, z.x, z.y), k = Math.max(1, s / 16), t = performance.now() / 500;
  const px = (ax: number, ay: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(y + ay * k), Math.ceil(w * k), Math.ceil(h * k)); };
  ctx.save();
  ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t);
  ctx.fillStyle = '#7fe0ff'; ctx.beginPath(); ctx.ellipse(x, y, 14 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  for (const [ax, h] of [[-8, 14], [-2, 22], [5, 16]] as [number, number][]) { px(ax - 1, -h - 1, 6, h + 2, '#1a2a4a'); px(ax, -h, 4, h, '#3a8ad8'); px(ax, -h, 2, h - 2, '#7fe0ff'); px(ax, -h, 1, 3, '#ffffff'); }
  if (Math.floor(t * 2) % 3 === 0) px(8, -24, 2, 2, '#ffffff');
  if (s >= 3) rotulo('Santuario de éter · solo volando', x, y - 30 * k, 11, '#7fe0ff');
}
function alternarCaminos(si?: boolean) {
  if (si !== false && bloqueada('caminos')) return;
  if (!estado.ciudad) return avisar('Primero funda tu ciudad.', 'mal');
  pintandoCamino = si ?? !pintandoCamino;
  colocando = null;
  if (!pintandoCamino) cancelarPlan(true);
  if (pintandoCamino) { cerrarMenu(); avisar('Caminos y muros: elige abajo qué hacer y arrastra para trazar una línea. Luego pulsa ✔ para construir (o Enter). Empezar sobre uno lo quita. Esc para salir.', ''); if (zoomObjetivo < 12) zoomObjetivo = 24; }
  barraTrazo();
  actualizarBotones();
}
/** Recalcula conexiones y tráfico (cada 2 s o al cambiar algo) y lo aplica a la producción. */
/** v0.74/v0.77: viajeros que no usan los caminos: los del transporte público y los de las calles peatonales. */
function sinCocheTotal(sl: LN.Servicio) {
  const m = new Map<number, number>(sl.activa ? sl.viajeros : []);
  if (estado.eco.distritos?.length) for (const b of estado.eco.edificios) { const v = K.viajeros(b), n = DI.aPie(estado.eco, b, v); if (n) m.set(b.id, Math.min(v, (m.get(b.id) ?? 0) + n)); }
  return m;
}
function actualizarVial(dt: number) {
  const c = estado.ciudad;
  vialT += dt;
  if (!c) return;
  const firma = (estado.eco.caminos ?? []).length + '/' + (estado.eco.puentes ?? []).length + '/' + (estado.eco.calzadas ?? []).length + '/' + LN.lineasDe(estado.eco).map((l) => l.join(',')).join(';') + '/' + (estado.eco.distritos ?? []).map((d) => d.casillas.length + d.normas.join('')).join(';') + '|' + estado.eco.edificios.map((b) => b.id + ':' + b.nivel + ':' + (b.obra > 0)).join(',') + '|' + E.eraDe(estado.eco);
  if (firma === firmaVial && vialT < 2) return;
  vialT = 0;
  firmaVial = firma;
  const cs = new Set([...(estado.eco.caminos ?? []), ...(estado.eco.puentes ?? [])]); // v0.99.7: los puentes también unen
  servicioLinea = LN.servicio(estado.eco, cs, { x: c.x, y: c.y }); // v0.74: transporte público
  analisisVial = K.analizar(cs, rectCastillo(c), estado.eco.edificios, E.eraDe(estado.eco), new Set(estado.eco.calzadas ?? []), sinCocheTotal(servicioLinea));
  for (const b of estado.eco.edificios) { b.vial = analisisVial.vial.get(b.id) ?? 1; const n = servicioLinea.viajeros.get(b.id); if (servicioLinea.activa && n) b.vial = LN.vialConLinea(b.vial, b, n); }
  for (const b of estado.eco.edificios) if (b.colonia !== undefined) b.vial = 1; // v0.78: en la colonia se trabaja a pie de mina
  rutaConvoy.clear();
  for (const [id, col] of Object.entries(estado.eco.colonias ?? {})) { const r = analisisVial.rutas.get(+id); col.camino = !!r?.length; if (r?.length) rutaConvoy.set(+id, r); } // v0.78: con camino, el convoy va más rápido
  barraTrazo();
  repartirCiudadanos();
}
// ciudadanos que van y vienen por las rutas (solo se dibujan; el efecto está en vial)
interface Ciudadano { ruta: [number, number][]; t: number; vel: number; ropa: number; vuelta: boolean; trab?: [number, number][]; fiesta?: [number, number][] }
let ciudadanos: Ciudadano[] = [];
/** v0.47: vecinos con oficio (habitantes.ts): uno por trabajador, con casa y puesto. */
let habitantes: HB.Habitante[] = [];
let recados: RC.Recado[] = [], sigRecado = 1, recadoT = 0, trabajoT = 0;
// v0.99.2: vecinos con nombre y pensamientos (bocadillos)
const bocadillos = new Map<string, { p: VC.Pensamiento; hasta: number }>();
let bocadilloT = 0;
function casaDe(p: { x: number; y: number }) {
  let mejor: Edificio | null = null, md = 3;
  for (const b of estado.eco.edificios) if (b.tipo === 'casa' && b.obra <= 0) { const d = Math.hypot(b.x + 1 - p.x, b.y + 2 - p.y); if (d < md) { md = d; mejor = b; } }
  return mejor;
}
const NOMBRE_OFICIO: Partial<Record<HB.Oficio, string>> = { campo: 'campesino', lena: 'leñador', pico: 'cantero', pesca: 'pescador', forja: 'herrero', tienda: 'tendero', sabio: 'sabio', guardia: 'guardia', cura: 'sanador', ingeniero: 'ingeniero', domador: 'domador', noble: 'noble' };
function contextoVecino(casa: { x: number; y: number }, parado: boolean, oficio?: HB.Oficio): VC.Contexto {
  const b = casaDe(casa), eco = estado.eco, cu = b ? CF.cubiertas(eco, b) : null;
  return {
    faltan: cu ? CF.NECESIDADES.filter((n) => !cu[n.id]).map((n) => n.id) : [], categoria: b ? CF.CATEGORIAS[CF.categoria(b)] : 'Choza',
    felicidad: E.felicidad(eco), hambre: eco.rec.comida < 1, frio: E.sinLena(eco), humo: E.contaminacion(eco), horda: hordaActiva,
    parado, fiesta: faseVida === 'fiesta', oficio: oficio ? NOMBRE_OFICIO[oficio] : undefined, trabajoBueno: !!oficio,
  };
}
/** Cada poco, alguien de los que se ven dice lo que piensa (lo malo sale más a menudo: así se ve qué falla). */
function repartirBocadillos(dt: number) {
  bocadilloT -= dt;
  const ahora = performance.now();
  for (const [k, v] of bocadillos) if (v.hasta < ahora) bocadillos.delete(k);
  if (bocadilloT > 0 || cam.s < 10 || !JG.ajustes.textos) return;
  bocadilloT = 1.8 + Math.random() * 1.5;
  const vis = (x: number, y: number) => { const [px, py] = aPantalla(cam, x, y); return px > 0 && py > 0 && px < cam.W && py < cam.H; };
  const cand: [string, { x: number; y: number }, boolean, HB.Oficio | undefined][] = [];
  for (const h of habitantes) if (h.estado !== 'casa' && vis(h.x, h.y)) cand.push(['h' + h.id, h.casa, false, h.oficio]);
  for (const r of recados) if (r.nec !== 'ronda' && vis(r.x, r.y)) cand.push(['r' + r.id, r.casa, !r.nino && E.libres(estado.eco) > 0 && Math.random() < 0.3, undefined]);
  if (!cand.length) return;
  const [k, casa, parado, of] = cand[Math.floor(Math.random() * cand.length)];
  bocadillos.set(k, { p: VC.pensar(contextoVecino(casa, parado, of), Math.random()), hasta: ahora + 4000 });
}
function dibujarBocadillo(k: string, sx: number, sy: number, kk: number) {
  const b = bocadillos.get(k);
  if (!b) return;
  const t = (b.hasta - performance.now()) / 4000, a = Math.min(1, t * 6, (1 - t) * 8), w = 14 * kk, y = sy - 26 * kk - (1 - t) * 4 * kk;
  ctx.save(); ctx.globalAlpha = Math.max(0, a);
  ctx.fillStyle = b.p.malo ? '#ffe4dc' : '#ffffff'; ctx.strokeStyle = b.p.malo ? '#c0482a' : '#2a1c14'; ctx.lineWidth = Math.max(1, kk * 0.6);
  ctx.beginPath(); ctx.roundRect(sx - w / 2, y - w / 2, w, w, 3 * kk); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - 2 * kk, y + w / 2 - 0.5); ctx.lineTo(sx, y + w / 2 + 3 * kk); ctx.lineTo(sx + 2 * kk, y + w / 2 - 0.5); ctx.fill();
  ctx.fillStyle = '#2a1c14'; IC.pintarEmoji(ctx, b.p.icono, sx, y + 0.5 * kk, 10 * kk);
  ctx.restore();
}
/** v0.99: un vecino de recados; a la vuelta lleva lo que fue a buscar (cubo de agua, cesta, jarra…). */
function dibujarRecado(r: RC.Recado) {
  const t = performance.now(), anda = r.fase !== 'alli';
  const dir = anda ? AN.direccion(r) ?? 0 : 0;
  const p = dibujarPersona(r.x, r.y, dir, anda ? Math.floor(t / (r.nino ? 130 : 170) + r.id) % 2 : 0, r.ropa);
  if (!p) return;
  const { sx, sy, k } = p, R2 = (c: string, x: number, y: number, w: number, hh: number) => { ctx.fillStyle = c; ctx.fillRect(Math.round(sx + x * k), Math.round(sy + y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(hh * k))); };
  dibujarBocadillo('r' + r.id, sx, sy, k);
  if (r.nec === 'ronda') { // sereno: farol que se balancea y su luz
    const g = Math.sin(t / 250 + r.id) * 1.2;
    R2('#3a2a1a', 3, -12, 1, 5); R2('#f2c230', 2.5 + g * 0.3, -8, 2, 3); R2('#fff3c4', 3 + g * 0.3, -7.5, 1, 1.5);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(sx + 3 * k, sy - 7 * k, 0, sx + 3 * k, sy - 7 * k, 22 * k); gr.addColorStop(0, 'rgba(255,200,100,0.35)'); gr.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = gr; ctx.fillRect(sx - 20 * k, sy - 30 * k, 46 * k, 46 * k); ctx.restore();
    return;
  }
  if (r.fase === 'alli') {
    const g = Math.floor(t / 400 + r.id) % 2;
    if (r.nec === 'fe') R2('#ffe9a0', -1, -20 - g, 2, 2); // reza
    else if (r.nec === 'ocio') { R2('#c8a060', 3, -10 + g, 3, 4); R2('#fff3c4', 3, -11 + g, 3, 1); } // jarra en alto
    else if (r.nec === 'agua') { R2('#6a4a2a', 3, -6 + g, 4, 4); R2('#5ab4e8', 3.5, -6 + g, 3, 1.5); } // llenando el cubo
    else { R2('#b8864a', -4, -8, 8, 4); } // eligiendo en el puesto
    return;
  }
  if (r.fase !== 'vuelta') return;
  if (r.nec === 'agua') { R2('#6a4a2a', 3, -7, 4, 5); R2('#5ab4e8', 3.5, -7, 3, 1.5); R2('#8a92a0', 3, -9, 4, 1); }
  else if (r.nec === 'comida') { R2('#7a5228', -4, -9, 8, 4); R2('#e0b060', -3, -10, 3, 2); R2('#c03028', 0, -10, 2, 2); R2('#6fae3c', 2, -10, 2, 1); }
  else if (r.nec === 'fe') R2('#e8dcc0', 3, -10, 2, 4);
}
function repartirCiudadanos() {
  const c = estado.ciudad;
  if (!c) { ciudadanos = []; habitantes = []; recados = []; return; }
  const fiestas: { x: number; y: number }[] = [];
  for (let i = 0; i < 12; i++) { const f = sitioFiesta(c, i); if (f) fiestas.push({ x: f[1][0], y: f[1][1] }); }
  habitantes = HB.repartir(estado.eco, c, habitantes, 80, fiestas, M.nivelEn);
  ciudadanos = []; // los antiguos paseantes sin rumbo ya no existen
}
/** Donde se hace la fiesta: la plaza (o taberna / templo), con un hueco distinto para cada vecino. */
function sitioFiesta(c: E.Ciudad, n: number): [number, number][] | undefined {
  const lugar = ['teatro', 'plaza', 'taberna', 'templo'].map((t) => estado.eco.edificios.find((b) => b.tipo === t && b.obra <= 0)).find((b) => b);
  if (!lugar) return undefined;
  const a = n * 2.4, r = 0.8 + (n % 4) * 0.45;
  return [[c.x, c.y + 1.6], [lugar.x + 1 + Math.cos(a) * r, lugar.y + 1.5 + Math.sin(a) * r * 0.7]];
}
let faseVida: VD.Fase = 'trabajo';
function moverCiudadanos(dt: number) {
  const fase = VD.faseDe(CL.horaDe(Date.now()), estado.sociedad.horario);
  if (fase !== faseVida) {
    if (faseVida === 'fiesta' && !enInicio) {
      const n = (t: string) => estado.eco.edificios.filter((b) => b.tipo === t && b.obra <= 0).length;
      const hor = estado.sociedad.horario, partes = Math.max(1, VD.bloques(hor, 'fiesta')); // v0.67: el oro de un día se reparte entre sus ratos de ocio
      const oro = Math.round((Math.min(1.5, VD.cuenta(hor, 'fiesta') / 3) / partes) * (1 + SO.suma(estado.sociedad, 'fiesta')) * VD.oroFiesta(estado.eco.poblacion, n('plaza'), n('taberna'), n('templo'), n('teatro') ? ME.bonoTeatro(E.eraDe(estado.eco)) : 0));
      if (oro > 0) { estado.eco.rec.oro += oro; avisar(`🎉 Los vecinos celebraron una fiesta en la plaza: +${oro} oro.`, 'bien'); }
    }
    faseVida = fase;
    if (fase === 'fiesta') repartirCiudadanos();
  }
  HB.actualizar(habitantes, fase, dt, transitable);
  // v0.99: los parados buscan trabajo solos y las familias salen a hacer recados (agua, compra, templo, taberna)
  trabajoT += dt;
  if (trabajoT > 0.8 && estado.ciudad) {
    trabajoT = 0;
    const b = E.buscarTrabajo(estado.eco, E.tasas(estado.eco, estado.ciudad));
    if (b && visto(b.x, b.y)) JG.flotar(b.x + 1, b.y - 0.5, '👷 +1', '#d8ffc0');
  }
  recadoT += dt;
  if (fase === 'trabajo' || fase === 'comida') {
    const max = RC.maxRecados(estado.eco, E.asignados(estado.eco));
    if (recadoT > 0.6 && recados.length < max) { recadoT = 0; const r = RC.nuevo(estado.eco, sigRecado++, Math.random); if (r) recados.push(r); }
  } else if (fase === 'sueno' && estado.ciudad && recadoT > 2 && recados.filter((r) => r.nec === 'ronda').length < RC.maxRondas(estado.eco)) {
    recadoT = 0; const r = RC.ronda(estado.eco, { x: estado.ciudad.x, y: estado.ciudad.y + 1.6 }, sigRecado++, Math.random); if (r) recados.push(r);
  }
  recados = RC.actualizar(recados, dt, transitable);
  repartirBocadillos(dt);
  for (const p of ciudadanos) {
    const quiere = fase === 'fiesta' && p.fiesta ? p.fiesta : p.trab ?? p.ruta;
    if (p.ruta !== quiere) { if (p.t <= 0.02) { p.ruta = quiere; p.t = 0; p.vuelta = false; } else p.vuelta = true; }
    const L0 = p.ruta.length - 1;
    if (L0 > 0 && (fase === 'sueno' || (fase === 'fiesta' && p.ruta === p.fiesta))) {
      p.t = Math.max(0, Math.min(1, p.t + ((fase === 'sueno' ? -1 : 1) * dt * 1.6 * p.vel) / Math.max(4, L0)));
      p.vuelta = fase === 'sueno';
      continue;
    }
    const L = p.ruta.length - 1;
    if (L <= 0) continue;
    // en un tramo atascado andan mucho más despacio
    const i = Math.min(L - 1, Math.floor(p.t * L));
    const [x, y] = p.ruta[i];
    const atasco = analisisVial.atascos.has(K.clave(Math.floor(x), Math.floor(y))) ? 0.25 : 1;
    p.t += ((p.vuelta ? -1 : 1) * dt * 1.6 * p.vel * atasco) / Math.max(4, L);
    if (p.t >= 1) { p.t = 1; p.vuelta = true; }
    if (p.t <= 0) { p.t = 0; p.vuelta = false; }
  }
}
/** v0.47: una persona del pueblo (mismo dibujo que los vecinos de siempre), mirando a `dir`. */
function dibujarPersona(x: number, y: number, dir: number, paso: number, ropa: number) {
  const [sx, sy] = aPantalla(cam, x, y);
  if (sx < -20 || sy < -30 || sx > cam.W + 20 || sy > cam.H + 20) return null;
  const k = Math.max(1, cam.s / TS) * 0.85;
  if (cam.s < 8) { ctx.fillStyle = ROPA[ropa % ROPA.length]; ctx.fillRect(sx - 1 * dpr, sy - 1 * dpr, 2 * dpr, 2 * dpr); return null; }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(sx, sy, 4 * k, 1.6 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(habitante[ropa % NUM_HABITANTES][dir][paso], Math.round(sx - 8 * k), Math.round(sy - 15 * k), Math.round(16 * k), Math.round(16 * k));
  const asp = SO.aspecto(estado.sociedad);
  if (asp && (ropa % 10) / 10 < asp.cuota) { // ropa del color de su religión
    if (asp.ropa) { ctx.fillStyle = asp.ropa; ctx.fillRect(Math.round(sx - 3 * k), Math.round(sy - 7 * k), Math.round(6 * k), Math.max(1, Math.round(3 * k))); }
    if (asp.adorno) { ctx.fillStyle = asp.adorno; ctx.fillRect(Math.round(sx - 1 * k), Math.round(sy - 11 * k), Math.max(1, Math.round(2 * k)), Math.max(1, Math.round(1.5 * k))); }
  }
  return { sx, sy, k };
}
/** v0.47: un vecino con oficio: anda por los caminos de tierra o trabaja EN SU PUESTO, y se ve qué hace. */
function dibujarHabitante(h: HB.Habitante) {
  if (h.estado === 'casa') return; // dentro de casa
  const t = performance.now(), anda = h.estado === 'anda';
  if (h.estado === 'trabaja' && h.sobre === null) return; // v0.99.23: trabaja dentro del edificio
  const so = h.estado === 'trabaja' ? h.sobre : undefined; // v0.99.23: se le ve ENCIMA de su puesto (surcos, cantera, torre…)
  const dir = anda ? AN.direccion(h) ?? 0 : h.oficio === 'lena' ? 3 : h.oficio === 'pico' ? 3 : 0;
  const p = dibujarPersona(so ? so.x : h.x, so ? so.y - (so.alto ?? 0) : h.y, dir, anda ? Math.floor(t / 170 + h.id) % 2 : 0, h.ropa);
  if (!p) return;
  const { sx, sy, k } = p, R2 = (c: string, x: number, y: number, w: number, hh: number) => { ctx.fillStyle = c; ctx.fillRect(Math.round(sx + x * k), Math.round(sy + y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(hh * k))); };
  dibujarBocadillo('h' + h.id, sx, sy, k); // v0.99.2
  // v0.54: las clases se distinguen también andando: gafas de ingeniero, sombrero de domador, corona y capa de noble
  if (h.oficio === 'ingeniero') { R2('#20180f', -3, -13, 6, 2); R2('#7fd0e0', -2.5, -12.6, 2, 1.2); R2('#7fd0e0', 0.5, -12.6, 2, 1.2); }
  else if (h.oficio === 'domador') { R2('#5a3a1e', -4.5, -16, 9, 1.5); R2('#7a5228', -2.5, -18, 5, 2); }
  else if (h.oficio === 'noble') { R2('#7a2a8a', -4, -10, 1.5, 9); R2('#7a2a8a', 2.5, -10, 1.5, 9); R2('#f2c230', -2.5, -17.5, 5, 1.5); R2('#f2c230', -2.5, -19, 1, 1.5); R2('#f2c230', -0.5, -19.5, 1, 2); R2('#f2c230', 1.5, -19, 1, 1.5); }
  if (h.estado === 'fiesta') { const b = Math.floor(t / 260 + h.id) % 2; R2('#f2c230', -1, -21 - b * 2, 2, 2); R2('#d8432e', 3, -20 + b, 2, 2); return; } // confeti y saltos
  if (h.estado !== 'trabaja') return;
  const g = Math.floor(t / 300 + h.id) % 2; // golpe arriba / abajo
  switch (h.oficio) {
    case 'campo': R2('#7d5230', 3, -12 + g * 4, 1, 9); R2('#8a92a0', 1, -3 + g * 4 - 4 * (1 - g), 4, 1); if (g) R2('#6a8a3a', 2, -1, 3, 1); break; // azada en los surcos
    case 'lena': R2('#7d5230', -5, -13 + g * 5, 1, 8); R2('#aab2bd', -8, -13 + g * 5, 3, 3); if (g) R2('#e0b47a', -9, -2, 2, 1); break; // hacha y astillas
    case 'pico': R2('#7d5230', -5, -13 + g * 5, 1, 8); R2('#8a92a0', -8, -13 + g * 5, 6, 1); if (g) { R2('#d6ccbc', -9, -4, 1, 1); R2('#d6ccbc', -7, -6, 1, 1); } break; // pico y chispas de roca
    case 'pesca': R2('#7d5230', 3, -16, 1, 10); R2('#e8e8e8', 4, -16, 1, 14 + g); break; // caña con sedal
    case 'forja': R2('#7d5230', 4, -11 + g * 3, 1, 6); R2('#5a5e6a', 3, -12 + g * 3, 3, 2); if (g) R2('#ff9a3a', 5, -4, 2, 1); break; // martillo y chispas
    case 'tienda': R2('#20180f', -4, -9, 8, 5); R2('#b8864a', -3, -8, 6, 3); break; // caja en brazos
    case 'sabio': R2('#20180f', -3, -10, 7, 5); R2('#e8dcc0', -2, -9, 5, 3); R2('#7a2a2a', 0, -9, 1, 3); break; // libro abierto
    case 'guardia': R2('#7d5230', 4, -22, 1, 18); R2('#aab2bd', 3, -24, 3, 3); break; // lanza en guardia
    case 'cura': R2('#ffffff', -1, -21 - g, 2, 2); break; // destello
    case 'ingeniero': R2('#8a92a0', 3, -11 + g * 2, 1, 6); R2('#8a92a0', 2, -12 + g * 2, 3, 1); if (g) { R2('#ffe08a', 5, -5, 1, 1); R2('#ffe08a', 6, -7, 1, 1); } break; // llave inglesa y chispas
    case 'domador': R2('#5a3a1e', 4, -11, 1, 5); R2('#5a3a1e', 5, -12 + g, 4, 1); R2('#4a8a3a', -8 + g, -2, 4, 2); R2('#4a8a3a', -9 + g, -3, 2, 1); break; // látigo y una cría de lagarto
    case 'noble': R2('#e8dcc0', 3, -12, 4, 5); R2('#7a2a2a', 4, -8 + g, 1, 2); break; // pergamino con sello
    default: R2('#7d5230', 4, -11 + g * 3, 1, 6); R2('#5a5e6a', 3, -12 + g * 3, 3, 2);
  }
}
/** v0.47: un transportista: con fardo del color del recurso si va cargado; con cochera, en el vehículo de su era. */
const COLOR_CARGA: Record<Recurso, string> = { acero: '#8a9aac', comida: '#d9c04a', madera: '#9a6b3c', piedra: '#b3a796', hierro: '#6a7280', carbon: '#2a2622', cobre: '#d8783a', laton: '#d8b040', eter: '#7fe0ff', oro: '#f2c230' };
function dibujarTransportista(t: E.Transportista) {
  if (t.estado === 'libre') return;
  const dir = AN.direccion(t) ?? 0, tiempo = performance.now();
  const p = dibujarPersona(t.x, t.y, dir, Math.floor(tiempo / 160 + t.id) % 2, t.id * 5 + 2);
  if (!p) return;
  const { sx, sy, k } = p, R2 = (c: string, x: number, y: number, w: number, hh: number) => { ctx.fillStyle = c; ctx.fillRect(Math.round(sx + x * k), Math.round(sy + y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(hh * k))); };
  R2('#3a2a1a', -4, -15.5, 8, 1.5); // cinta de porteador
  if (t.carga) { R2('#20180f', -5, -23, 10, 7); R2(COLOR_CARGA[t.carga.r], -4, -22, 8, 5); R2('rgba(255,255,255,0.35)', -4, -22, 8, 1); } // fardo a la espalda
  else R2('#7d5230', -4, -9, 1, 6); // vuelve con el saco vacío
}
/** v0.45: obreros (casco amarillo; caja al hombro si llevan material, martillo si construyen). */
const ultimaPos = new Map<number, { x: number; y: number; dir: number }>();
function dibujarObrero(o: E.Obrero) {
  if (o.estado === 'libre') return; // descansan en el castillo o el almacén
  const [sx, sy] = aPantalla(cam, o.x, o.y);
  if (sx < -20 || sy < -20 || sx > cam.W + 20 || sy > cam.H + 20) return;
  const u = ultimaPos.get(o.id) ?? { x: o.x, y: o.y, dir: 0 };
  const dx = o.x - u.x, dy = o.y - u.y, anda = Math.abs(dx) + Math.abs(dy) > 0.001;
  if (anda) u.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1;
  u.x = o.x; u.y = o.y; ultimaPos.set(o.id, u);
  const k = Math.max(1, cam.s / TS) * 0.85, t = performance.now();
  const paso = anda ? Math.floor(t / 170 + o.id) % 2 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(sx, sy, 4 * k, 1.6 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(habitante[(o.id * 3) % NUM_HABITANTES][u.dir][paso], Math.round(sx - 8 * k), Math.round(sy - 15 * k), Math.round(16 * k), Math.round(16 * k));
  const px = (v: number) => Math.round(v);
  ctx.fillStyle = '#20180f'; ctx.fillRect(px(sx - 3.5 * k), px(sy - 16 * k), px(7 * k), px(2.6 * k));
  ctx.fillStyle = '#f2c230'; ctx.fillRect(px(sx - 3 * k), px(sy - 15.6 * k), px(6 * k), px(1.8 * k)); // casco
  if (o.estado === 'lleva') { // caja de materiales al hombro
    ctx.fillStyle = '#20180f'; ctx.fillRect(px(sx - 4 * k), px(sy - 22 * k), px(8 * k), px(6 * k));
    ctx.fillStyle = '#b8864a'; ctx.fillRect(px(sx - 3.3 * k), px(sy - 21.3 * k), px(6.6 * k), px(4.6 * k));
    ctx.fillStyle = '#7d5230'; ctx.fillRect(px(sx - 3.3 * k), px(sy - 19.4 * k), px(6.6 * k), Math.max(1, px(0.8 * k)));
  } else if (o.estado === 'obra' && estado.eco.edificios.find((b) => b.id === o.obj)?.despejar?.length) { // v0.55: hacha para despejar
    const g = Math.floor(t / 260 + o.id) % 2;
    ctx.fillStyle = '#7d5230'; ctx.fillRect(px(sx - 5 * k), px(sy - (12 - g * 4) * k), Math.max(1, px(1.2 * k)), px(7 * k));
    ctx.fillStyle = '#aab2bd'; ctx.fillRect(px(sx - 8 * k), px(sy - (12 - g * 4) * k), px(3 * k), px(3 * k));
    if (g) { ctx.fillStyle = '#6a8a3a'; ctx.fillRect(px(sx - 9 * k), px(sy - 2 * k), px(2 * k), px(1 * k)); ctx.fillRect(px(sx - 6 * k), px(sy - 4 * k), px(1 * k), px(1 * k)); }
  } else if (o.estado === 'obra') { // martillo que sube y baja
    const g = Math.floor(t / 220 + o.id) % 2;
    ctx.fillStyle = '#7d5230'; ctx.fillRect(px(sx + 4 * k), px(sy - (10 + g * 3) * k), Math.max(1, px(1.2 * k)), px(6 * k));
    ctx.fillStyle = '#8a92a0'; ctx.fillRect(px(sx + 2.5 * k), px(sy - (11 + g * 3) * k), px(4 * k), px(2 * k));
  }
}
const ROPA = ['#b8322e', '#2f6fb0', '#3f7a4a', '#c8901c', '#7a4a8a', '#e09a4c'];
function dibujarCiudadano(p: Ciudadano) {
  if (p.t < 0.03 && faseVida === 'sueno') return; // duermen en casa
  const L = p.ruta.length - 1, f = p.t * L, i = Math.min(L - 1, Math.floor(f)), u = f - i;
  const [ax, ay] = p.ruta[i], [bx, by] = p.ruta[i + 1];
  const x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
  const s = cam.s;
  const [sx, sy] = aPantalla(cam, x, y);
  if (sx < -20 || sy < -20 || sx > cam.W + 20 || sy > cam.H + 20) return;
  const protesta = estado.sociedad.disturbios > 0 || E.felicidad(estado.eco) < 25;
  const asp = SO.aspecto(estado.sociedad), fiel = !!asp && (p.ropa % 10) / 10 < asp.cuota;
  if (s < 8) { ctx.fillStyle = fiel && asp!.ropa ? asp!.ropa : ROPA[p.ropa % ROPA.length]; ctx.fillRect(sx - 1 * dpr, sy - 1 * dpr, 2 * dpr, 2 * dpr); return; }
  // v1.4: con una cochera, parte de los porteadores van en vehículo (según la era)
  if (p.ropa % 3 === 0 && s >= 8 && estado.eco.edificios.some((b) => b.tipo === 'cochera' && b.obra <= 0)) {
    const era = E.eraDe(estado.eco), k2 = Math.max(1, s / TS) * 0.85;
    const col = ['#c8955a', '#9a6b3c', '#8e96a4', '#d8b040', '#7fe0ff'][Math.min(4, era - 1)];
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(sx - 7 * k2, sy - 1 * k2, 14 * k2, 2.4 * k2);
    ctx.fillStyle = '#20180f'; ctx.fillRect(sx - 8 * k2, sy - 8 * k2, 16 * k2, 7 * k2);
    ctx.fillStyle = col; ctx.fillRect(sx - 7 * k2, sy - 7 * k2, 14 * k2, 5 * k2);
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(sx - 6 * k2, sy - 2 * k2, 3 * k2, 3 * k2); ctx.fillRect(sx + 3 * k2, sy - 2 * k2, 3 * k2, 3 * k2);
    if (era === 2) { ctx.fillStyle = '#e8dcc0'; ctx.fillRect(sx + 7 * k2, sy - 9 * k2, 5 * k2, 5 * k2); } // buey
    if (era === 3) { ctx.fillStyle = 'rgba(240,240,240,0.7)'; ctx.fillRect(sx - 6 * k2, sy - 12 * k2, 3 * k2, 3 * k2); } // humo
    return;
  }
  // como el Rey: 16×16, mira hacia donde anda (de ida o de vuelta) y alterna los pies
  let dx = bx - ax, dy = by - ay;
  if (p.vuelta) { dx = -dx; dy = -dy; }
  const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1;
  const k = Math.max(1, s / TS) * 0.85, paso = Math.floor(performance.now() / 170 + p.ropa) % 2;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(sx, sy, 4 * k, 1.6 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(habitante[p.ropa % NUM_HABITANTES][dir][paso], Math.round(sx - 8 * k), Math.round(sy - 15 * k), Math.round(16 * k), Math.round(16 * k));
  if (s >= 8 && estado.emerg.crimen >= 20 && p.ropa % 7 === 0) { // delincuente con antifaz y saco
    ctx.fillStyle = '#16161c'; ctx.fillRect(Math.round(sx - 3 * k), Math.round(sy - 14 * k), Math.round(6 * k), Math.max(1, Math.round(1.6 * k)));
    ctx.fillStyle = '#8a6a3a'; ctx.fillRect(Math.round(sx + 3 * k), Math.round(sy - 6 * k), Math.round(3 * k), Math.round(3 * k));
  } else if (s >= 8 && p.ropa % 9 === 1 && estado.eco.edificios.some((b) => b.tipo === 'comisaria' && b.obra <= 0)) { // policía con gorra azul
    ctx.fillStyle = '#2a4a9a'; ctx.fillRect(Math.round(sx - 3 * k), Math.round(sy - 15.5 * k), Math.round(6 * k), Math.max(1, Math.round(2 * k)));
    ctx.fillStyle = '#f2c230'; ctx.fillRect(Math.round(sx - 0.5 * k), Math.round(sy - 14.8 * k), Math.max(1, Math.round(k)), Math.max(1, Math.round(k)));
  }
  if (protesta && p.ropa % 2 === 0 && s >= 8) { // manifestantes con pancarta
    const t = Math.floor(performance.now() / 300 + p.ropa) % 2;
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(Math.round(sx + 4 * k), Math.round(sy - 20 * k - t * k), Math.max(1, Math.round(1 * k)), Math.round(10 * k));
    ctx.fillStyle = '#f4efe0'; ctx.fillRect(Math.round(sx + 1 * k), Math.round(sy - 22 * k - t * k), Math.round(7 * k), Math.round(5 * k));
    ctx.fillStyle = '#c8322e'; ctx.fillRect(Math.round(sx + 2 * k), Math.round(sy - 20.5 * k - t * k), Math.round(5 * k), Math.max(1, Math.round(1.2 * k)));
  }
  if (fiel) { // ropa del color de su religión (faja) y adorno (collar)
    if (asp!.ropa) { ctx.fillStyle = asp!.ropa; ctx.fillRect(Math.round(sx - 3 * k), Math.round(sy - 7 * k), Math.round(6 * k), Math.max(1, Math.round(3 * k))); }
    if (asp!.adorno) { ctx.fillStyle = asp!.adorno; ctx.fillRect(Math.round(sx - 1 * k), Math.round(sy - 11 * k), Math.max(1, Math.round(2 * k)), Math.max(1, Math.round(1.5 * k))); }
  }
}
/** Los caminos se dibujan encima del mapa (cambian a menudo): tierra o empedrado; rojo si hay atasco. */
/** v0.99.66: los campos de las granjas y los corrales de las granjas ganaderas (su parcela, en el suelo). */
function dibujarParcelas() {
  const s = cam.s;
  if (s < 1.5) return;
  const era = E.eraDe(estado.eco), t = performance.now() / 1000;
  const cult = era === 5 ? ['#3a8a6a', '#8af0c8', '#4ab48a'] : era >= 3 ? ['#8a6a1a', '#f0d060', '#c8a030'] : ['#3e6a28', '#a8d860', '#6a9a3a'];
  const cerca = era === 1 ? '#7a5a34' : era === 2 ? '#8a6a40' : era === 5 ? '#c8902c' : '#4a4c54';
  for (const b of estado.eco.edificios) {
    if (!PA.tieneParcela(b.tipo)) continue;
    const pr = PA.parcelaDe(b), [px0, py0] = aPantalla(cam, pr.x, pr.y);
    if (px0 > cam.W || py0 > cam.H || px0 + pr.w * s < 0 || py0 + pr.h * s < 0) continue;
    const obra = b.obra > 0, gan = b.tipo === 'ganaderia';
    PA.bloquesDe(b).forEach((bl, n) => {
      const [x, y] = aPantalla(cam, bl.x, bl.y), w = bl.w * s, h = bl.h * s;
      // si hay algo encima (un edificio viejo, un camino) no se pinta esa casilla
      const libre = (i: number, j: number) => !hayCamino(bl.x + i, bl.y + j) && !solido(bl.x + i + 0.5, bl.y + j + 0.5);
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        if (!libre(i, j)) continue;
        const cx = x + i * s, cy = y + j * s;
        if (obra) { ctx.fillStyle = 'rgba(120,90,50,0.35)'; ctx.fillRect(cx, cy, s, s); continue; } // terreno marcado
        if (gan) {
          ctx.fillStyle = '#6a9a3a'; ctx.fillRect(cx, cy, s, s);
          if (s >= 6) { ctx.fillStyle = '#88b84a'; for (let k = 0; k < 4; k++) ctx.fillRect(cx + ((k * 37 + i * 11 + n * 5) % 13) / 14 * s, cy + ((k * 23 + j * 7 + n * 3) % 11) / 12 * s, s / 14, s / 14); }
        } else {
          ctx.fillStyle = '#6a4a2a'; ctx.fillRect(cx, cy, s, s);
          if (s >= 4) for (let r = 0; r < 4; r++) {
            const ry = cy + (r + 0.25) * s / 4;
            ctx.fillStyle = '#4a3018'; ctx.fillRect(cx, ry + s / 8, s, Math.max(1, s / 24));
            ctx.fillStyle = cult[2]; ctx.fillRect(cx, ry, s, s / 9);
            if (s >= 8) { ctx.fillStyle = cult[1]; const vb = Math.sin(t * 1.5 + bl.x + r) * s / 40; for (let k = 0; k < 6; k++) ctx.fillRect(cx + (k + 0.3) * s / 6 + vb, ry - s / 24, s / 16, s / 14); }
          }
        }
      }
      if (obra || s < 4) return;
      // cerca alrededor de cada corral o campo, con postes
      ctx.strokeStyle = cerca; ctx.lineWidth = Math.max(1, s / 14);
      ctx.strokeRect(x + s * 0.05, y + s * 0.05, w - s * 0.1, h - s * 0.1);
      if (s >= 8) { ctx.fillStyle = cerca; for (let k = 0; k <= 4; k++) { ctx.fillRect(x + (k / 4) * (w - s * 0.1), y, s / 12, s / 6); ctx.fillRect(x + (k / 4) * (w - s * 0.1), y + h - s / 6, s / 12, s / 6); } }
      if (gan && s >= 6) { // abrevadero y paja
        ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x + w - s * 0.75, y + h - s * 0.5, s * 0.55, s * 0.22);
        ctx.fillStyle = '#4a8ab8'; ctx.fillRect(x + w - s * 0.7, y + h - s * 0.47, s * 0.45, s * 0.1);
        ctx.fillStyle = '#d8b860'; ctx.fillRect(x + s * 0.25, y + s * 0.3, s * 0.4, s * 0.2);
      }
      if (!gan && s >= 6 && n === 0 && era >= 3) { // espantapájaros o aspersor
        ctx.fillStyle = '#5a3a20'; ctx.fillRect(x + w / 2, y + h * 0.3, s / 14, s * 0.6);
        ctx.fillStyle = era === 5 ? '#9ae8ff' : '#c8a46a'; ctx.fillRect(x + w / 2 - s * 0.2, y + h * 0.35, s * 0.45, s / 12);
      }
    });
  }
}
/** v0.99.78: dibujo de una casilla de camino (16×16), recortado con la máscara del suelo: no pisa la roca, y en
 *  una rampa es un tramo empedrado con peldaños y bordillos. `con`: bits de vecinos unidos (1 N, 2 E, 4 S, 8 O). */
function spriteCamino(x: number, y: number, con: number, ca: boolean, piedra: boolean): HTMLCanvasElement {
  const clave = `${x},${y}|${con}|${ca ? 1 : 0}${piedra ? 1 : 0}`;
  let c = cacheCamino.get(clave);
  if (c) return c;
  const mk = MP.mascaraSuelo(x, y), { c: cv, ctx: g } = lienzo(16, 16);
  const col = ca ? (piedra ? [196, 186, 168] : [160, 122, 72]) : piedra ? [168, 158, 142] : [184, 145, 92];
  const borde = ca ? (piedra ? [122, 112, 98] : [106, 74, 40]) : null, pieza = piedra ? [138, 128, 114] : [154, 116, 72];
  const im = g.createImageData(16, 16), d = im.data;
  const m = ca ? 0 : 2; // margen del camino de tierra (la calzada llena la casilla)
  const dentro = (px: number, py: number) => {
    const n = py < m, sx = px >= 16 - m, so = py >= 16 - m, o = px < m;
    if ((n && !(con & 1)) || (so && !(con & 4)) || (o && !(con & 8)) || (sx && !(con & 2))) return false;
    if ((n || so) && (o || sx)) return false; // esquinas
    return true;
  };
  for (let py = 0; py < 16; py++) for (let px = 0; px < 16; px++) {
    const v = mk[(py >> 1) * 8 + (px >> 1)];
    if (!v || !dentro(px, py)) continue;
    let r = col[0], gg = col[1], b = col[2];
    if (v >= 2) { // rampa: peldaños perpendiculares a la bajada y bordillos a los lados
      const dir = v - 1, vert = dir === 1 || dir === 3, u = vert ? py : px, w = vert ? px : py;
      const lado = (vert ? [mk[(py >> 1) * 8 + Math.max(0, (px >> 1) - 1)], mk[(py >> 1) * 8 + Math.min(7, (px >> 1) + 1)]] : [mk[Math.max(0, (py >> 1) - 1) * 8 + (px >> 1)], mk[Math.min(7, (py >> 1) + 1) * 8 + (px >> 1)]]);
      if (!lado[0] && w % 2 === 0 || !lado[1] && w % 2 === 1) { r = col[0] * 0.62; gg = col[1] * 0.62; b = col[2] * 0.62; }
      else { const f = u % 4 === 0 ? 0.74 : u % 4 === 1 ? 1.12 : 1 - (u % 4) * 0.03; r *= f; gg *= f; b *= f; }
      const baja = dir === 3 ? py / 15 : dir === 1 ? 1 - py / 15 : dir === 2 ? px / 15 : 1 - px / 15; r *= 1.05 - baja * 0.15; gg *= 1.05 - baja * 0.15; b *= 1.05 - baja * 0.15;
    } else {
      // fuera de la casilla: si está unido por ese lado el camino sigue (antes se leía otra fila de la máscara y salía
      // una raya de orilla en mitad de las uniones)
      const fin = (px: number, py: number) => {
        if (px < 0) return !(con & 8); if (px > 15) return !(con & 2); if (py < 0) return !(con & 1); if (py > 15) return !(con & 4);
        return !dentro(px, py) || !mk[(py >> 1) * 8 + (px >> 1)];
      };
      const orilla = fin(px - 1, py) || fin(px + 1, py) || fin(px, py - 1) || fin(px, py + 1);
      if (borde && orilla) { r = borde[0]; gg = borde[1]; b = borde[2]; }
      else if (!ca && orilla) { r *= 0.86; gg *= 0.86; b *= 0.86; }
      else if (!ca && M.azar(x * 16 + px, y * 16 + py, 41) < 0.07) { r = pieza[0]; gg = pieza[1]; b = pieza[2]; }
      if (ca && !orilla) { const hor = (con & 10) && !(con & 5); if (hor ? (py === 7 && px % 6 < 3) : (px === 7 && py % 6 < 3)) { r = piedra ? 221 : 200; gg = piedra ? 212 : 160; b = piedra ? 194 : 112; } }
    }
    const o = (py * 16 + px) * 4; d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  if (cacheCamino.size > 3000) cacheCamino.clear();
  cacheCamino.set(clave, cv);
  return cv;
}
function dibujarCaminos() {
  const l = estado.eco.caminos;
  if (!l?.length || cam.s < 1.5) return;
  const s = cam.s, piedra = E.eraDe(estado.eco) >= 2, set = new Set(l), calz = new Set(estado.eco.calzadas ?? []), verTrafico = pintandoCamino && (trazo === 'camino' || trazo === 'calzada');
  ctx.imageSmoothingEnabled = false;
  for (const k of l) {
    const [x, y] = K.deClave(k);
    const [px, py] = aPantalla(cam, x, y);
    if (px < -s || py < -s || px > cam.W + s || py > cam.H + s) continue;
    const ca = calz.has(k), m = ca ? 0 : Math.max(1, s * 0.14);
    // unido a un vecino solo si es de la misma altura o uno de los dos es una rampa (por un acantilado no se pasa)
    const nv = M.nivelEn(x, y), ram = M.tipoEn(x, y) === T.ESCALERA;
    const une = (dx: number, dy: number) => set.has(K.clave(x + dx, y + dy)) && (ram || M.tipoEn(x + dx, y + dy) === T.ESCALERA || M.nivelEn(x + dx, y + dy) === nv);
    const con = (une(0, -1) ? 1 : 0) | (une(1, 0) ? 2 : 0) | (une(0, 1) ? 4 : 0) | (une(-1, 0) ? 8 : 0);
    if (s >= 3) ctx.drawImage(spriteCamino(x, y, con, ca, piedra), Math.round(px), Math.round(py), Math.round(px + s) - Math.round(px), Math.round(py + s) - Math.round(py));
    else { ctx.fillStyle = ca ? (piedra ? '#c4baa8' : '#a07a48') : piedra ? '#a89e8e' : '#b8915c'; ctx.fillRect(px + m, py + m, s - 2 * m, s - 2 * m); }
    const carga = analisisVial.carga.get(k) ?? 0, cap = K.capacidadCamino(E.eraDe(estado.eco)) * (ca ? K.CAP_CALZADA : 1);
    if (verTrafico) { // v0.73: vista de tráfico: verde = fluido, amarillo = cargado, rojo = atasco
      const f = carga / cap;
      ctx.fillStyle = f > 1 ? 'rgba(220,50,30,0.6)' : f > 0.75 ? 'rgba(240,180,40,0.55)' : carga > 0 ? 'rgba(80,200,80,0.45)' : 'rgba(80,200,80,0.15)';
      ctx.fillRect(px + m, py + m, s - 2 * m, s - 2 * m);
    } else if (carga > cap * 0.75) {
      ctx.fillStyle = carga > cap ? `rgba(220,50,30,${Math.min(0.55, 0.25 + (carga / cap - 1) * 0.3)})` : 'rgba(240,180,40,0.28)';
      ctx.fillRect(px + m, py + m, s - 2 * m, s - 2 * m);
    }
  }
}

/** v0.75: a escala: caballos y lagartos del tamaño de los del mapa; una diligencia ≈ una casa de ancho; un tranvía, algo más. */
const ESCALA_VEHICULO = 1.75;
/** v0.74: paradas y vehículos de las líneas de transporte público (el vehículo cambia con la era: VEHICULOS).
 *  v0.76: varias líneas: letrero y banderín del color de la línea; con la herramienta abierta se ve su recorrido. */
function dibujarLinea() {
  const ls = LN.lineasDe(estado.eco);
  if (!ls.some((l) => l.length) || cam.s < 4) return;
  const s = cam.s, q0 = s / 16, ie = Math.max(0, Math.min(4, E.eraDe(estado.eco) - 1)), sv = servicioLinea;
  const R = (x: number, y: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  if (pintandoCamino && trazo === 'parada' && sv) ls.forEach((_, i) => { // recorrido de cada línea
    const ruta = sv.lineas[i]?.ruta;
    if (!ruta?.length) return;
    ctx.strokeStyle = LN.COLORES_LINEA[i]; ctx.lineWidth = Math.max(2, s * (i === lineaSel ? 0.22 : 0.12)); ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ruta.forEach((k, j) => { const [x, y] = K.deClave(k), [px, py] = aPantalla(cam, x + 0.5 + (i - 1) * 0.08, y + 0.5 + (i - 1) * 0.08); if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
    ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1;
  });
  const hechas = new Set<number>();
  ls.forEach((ps, li) => { for (const k of ps) {
    if (hechas.has(k)) continue;
    hechas.add(k);
    const q = q0 * 1.25; // v0.75: poste a escala de las personas // poste con letrero (madera) o farola (hierro; en la Era del Éter, farol de éter)
    const [x, y] = K.deClave(k), [px, py] = aPantalla(cam, x, y);
    if (px < -s || py < -2 * s || px > cam.W + s || py > cam.H + s) continue;
    R(px + 2 * q, py + 10 * q, 6 * q, 2 * q, '#6a4a2a'); R(px + 2 * q, py + 12 * q, q, 2 * q, '#3a2a1a'); R(px + 7 * q, py + 12 * q, q, 2 * q, '#3a2a1a'); // banco
    R(px + 11 * q, py - 6 * q, q * 1.5, 20 * q, ie >= 2 ? '#2a2c32' : '#4a321a');
    if (ie < 2) { R(px + 8 * q, py - 8 * q, 8 * q, 5 * q, '#b07a44'); R(px + 9 * q, py - 7 * q, 6 * q, q, '#3a2414'); R(px + 9 * q, py - 5 * q, 4 * q, q, '#3a2414'); }
    else { R(px + 9.5 * q, py - 9 * q, 4.5 * q, 4 * q, '#2a2c32'); R(px + 10.5 * q, py - 8 * q, 2.5 * q, 2 * q, ie === 4 ? '#5fc8f0' : '#f2d250'); R(px + 13 * q, py - 3 * q, 4 * q, 3 * q, '#c8902c'); }
    // franjas de color: una por cada línea que para aquí
    const de = ls.map((l, i) => (l.includes(k) ? i : -1)).filter((i) => i >= 0);
    de.forEach((i, n) => R(px + (8 + n * 2.7) * q, py - 12 * q, 2.5 * q, 3 * q, LN.COLORES_LINEA[i]));
  } void li; });
  const q = q0, md = MO.elegido('linea', E.eraDe(estado.eco), estado.eco.modelos), vel = md.vel, t = (performance.now() / 1000) * vel;
  ls.forEach((ps, li) => {
    const ruta = sv?.lineas[li]?.ruta, n = LN.numVehiculos(ps.length);
    if (!ruta?.length || !n) return;
    const L = ruta.length;
    for (let i = 0; i < n; i++) {
      const d = (t + (i * L) / n + li * 3.7) % L, j = Math.floor(d), f = d - j;
      const [ax, ay] = K.deClave(ruta[j]), [bx, by] = K.deClave(ruta[(j + 1) % L]);
      const wx = ax + (bx - ax) * f + 0.5, wy = ay + (by - ay) * f + 0.5, [cx, cy] = aPantalla(cam, wx, wy);
      if (cx < -2 * s || cy < -2 * s || cx > cam.W + 2 * s || cy > cam.H + 2 * s) continue;
      let dir = bx - ax;
      if (!dir) for (let m = 1; m < L && !dir; m++) { const [x1] = K.deClave(ruta[(j + m) % L]), [x0] = K.deClave(ruta[(j + m - 1 + L) % L]); dir = x1 - x0; }
      dibujarVehiculo(cx, cy + 6 * q, q * ESCALA_VEHICULO, md.dib, dir < 0, i + 1 + li * 10, LN.COLORES_LINEA[li]); // v0.75: a escala de las personas y los edificios
    }
  });
}
// ---------------- v0.84: diplomacia en persona ----------------
/** ¿Está el Rey (vivo) en la capital de este imperio? */
const enPersona = (d: IM.ImperioDef) => { const cp = IM.capital(d); return estado.mil.rey.muerto <= 0 && Math.hypot(estado.rey.x - cp.x, estado.rey.y - cp.y) <= IM.DIST_PERSONA; };
let visitaT = 0, enCapital = '';
/** Al llegar el Rey a la capital de un imperio conocido: visita de Estado (sube la relación) y aviso para negociar. */
function visitasDiplomaticas(dt: number) {
  visitaT += dt;
  if (visitaT < 1) return;
  visitaT = 0;
  const d = imperiosConocidos().find((x) => enPersona(x));
  if (!d) { enCapital = ''; return; }
  if (enCapital === d.id) return;
  enCapital = d.id;
  const t = IM.visita(d, estado.imperios[d.id], Date.now());
  avisar(t ?? (d.actitud === 'hostil' ? `⚠ Estás en ${d.capital}, capital de ${d.nombre}: aquí no eres bienvenido.` : `👑 Estás en ${d.capital}: abre Imperios para negociar en persona con ${d.nombre}.`), t ? 'bien' : '');
  firmaImperios = '';
}
// ---------------- v0.80: expediciones mineras con tropas ----------------
let expSold = 3, expMin = 5;
/** Soldados a pie que pueden ir de escolta (los más fuertes primero). */
const escoltasLibres = () => estado.mil.unidades.filter((u) => u.bando === 'rey' && !u.bestia && !u.horda && !C.DEFU[u.tipo].vuela && u.tipo !== 'submarino')
  .sort((a, b) => EX.fuerzaUnidad(C.DEFU[b.tipo].vida, C.DEFU[b.tipo].ataque) - EX.fuerzaUnidad(C.DEFU[a.tipo].vida, C.DEFU[a.tipo].ataque));
/** Yacimientos descubiertos, sin mina ni expedición, más cercanos primero. */
function destinosExpedicion() {
  const eco = estado.eco, c = estado.ciudad;
  if (!c) return [];
  return yacimientosConocidos().filter((y) => MN.quedan(estado.minas, y) > 0 && !eco.edificios.some((b) => b.yac?.clave === y.clave) && !(eco.expediciones ?? []).some((x) => x.yac.clave === y.clave))
    .sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, 6);
}
const firmaExp = () => `${expSold}:${expMin}:${escoltasLibres().length}:${Math.floor(estado.eco.poblacion)}:${yacConocidosN}:${(estado.eco.expediciones ?? []).map((x) => x.fase + Math.floor(x.t / 3) + ':' + x.tropas.length + ':' + Math.floor(x.carga)).join()}`;
function panelExpediciones() {
  const eco = estado.eco, c = estado.ciudad!, act = eco.expediciones ?? [], esc = escoltasLibres(), elegidos = esc.slice(0, expSold);
  const fuerza = elegidos.reduce((a, u) => a + EX.fuerzaUnidad(C.DEFU[u.tipo].vida, C.DEFU[u.tipo].ataque), 0);
  const filas = destinosExpedicion().map((y) => {
    const d = Math.hypot(y.x - c.x, y.y - c.y), pel = EX.peligro(MN.INFO[y.kind].tier, d), no = EX.motivoNo(act.length, elegidos.length, expMin, eco.poblacion, MN.quedan(estado.minas, y));
    return `<div class="dato">${imgMineral(y.kind)} ${MN.INFO[y.kind].nombre} (${MN.RIQUEZA[y.riq]}) · ${Math.round(d)} casillas · peligro <b style="color:${fuerza >= pel ? '#9fdc7a' : '#ffb48a'}">${pel}</b>
      <button class="mini" data-acc="expedicion" data-clave="${y.clave}" ${no ? `disabled title="${no}"` : ''}>Enviar</button></div>`;
  }).join('') || '<div class="dato">No conoces yacimientos libres: explóralos con el Rey.</div>';
  const enMarcha = act.map((x) => `<div class="dato">${x.yac.kind in MN.INFO ? imgMineral(x.yac.kind) : "⛏"} ${x.fase === 'ida' ? `En camino (${Math.ceil(x.marcha - x.t)} s)` : x.fase === 'mina' ? `Picando (${Math.ceil(EX.T_MINA - x.t)} s)` : `Volviendo (${Math.ceil(x.marcha - x.t)} s)`} · ${x.tropas.length} soldados, ${x.mineros} mineros · ${Math.floor(x.carga)} de mineral</div>`).join('');
  return `<h4>⛏ Expediciones mineras</h4>
    <div class="dato">Escolta: <button class="mini" data-acc="exp-s" data-d="-1">－</button> <b>${elegidos.length}</b>/${expSold} soldados <button class="mini" data-acc="exp-s" data-d="1">＋</button> (fuerza ${fuerza}) · Mineros: <button class="mini" data-acc="exp-m" data-d="-1">－</button> <b>${expMin}</b> <button class="mini" data-acc="exp-m" data-d="1">＋</button></div>
    ${filas}${enMarcha ? `<h4>En marcha</h4>${enMarcha}` : ''}
    <p class="nota">Sin fundar colonia: los mineros (de tu población) pican ${EX.T_MINA} s y vuelven con hasta ${EX.CARGA_MINERO} cada uno. Si el peligro supera la fuerza de la escolta, las emboscadas causan bajas y se pierde carga.</p>`;
}
function lanzarExpedicion(clave: string) {
  const eco = estado.eco, c = estado.ciudad, y = MN.yacimientoPorClave(clave, M.tipoEn);
  if (!c || !y) return;
  eco.expediciones ??= [];
  const esc = escoltasLibres().slice(0, expSold), no = EX.motivoNo(eco.expediciones.length, esc.length, expMin, eco.poblacion, MN.quedan(estado.minas, y));
  if (no) { avisar(no, 'mal'); return; }
  estado.mil.unidades = estado.mil.unidades.filter((u) => !esc.includes(u));
  eco.poblacion -= expMin; E.ajustarAsignacion(eco);
  const x = EX.nueva(eco.sigExp = (eco.sigExp ?? 0) + 1, { clave: y.clave, kind: y.kind, riq: y.riq, x: y.x, y: y.y }, MN.recursoDe(y.kind), { x: c.x, y: c.y },
    esc.map((u) => ({ tipo: u.tipo, fuerza: EX.fuerzaUnidad(C.DEFU[u.tipo].vida, C.DEFU[u.tipo].ataque) })), expMin);
  eco.expediciones.push(x);
  A.sonar('menu-abrir');
  avisar(`⛏ Sale la expedición: ${esc.length} soldados y ${expMin} mineros hacia ${MN.INFO[y.kind].nombre.toLowerCase()} (${Math.ceil(x.marcha)} s de marcha).`, 'bien');
}
function actualizarExpediciones(dt: number) {
  const eco = estado.eco, c = estado.ciudad;
  if (!c || !eco.expediciones?.length) return;
  for (const x of [...eco.expediciones]) {
    const inf = MN.INFO[x.yac.kind];
    const r = EX.avanzar(x, dt, inf?.base ?? 5, inf?.tier ?? 0, MN.quedan(estado.minas, x.yac), (q) => { estado.minas.extraido[x.yac.clave] = (estado.minas.extraido[x.yac.clave] ?? 0) + q; }, Math.random, (inf?.nombre ?? 'la veta').toLowerCase());
    for (const a of r.avisos) avisar(a, a.startsWith('💀') ? 'mal' : '');
    if (!r.terminada) continue;
    const q = Math.floor(x.carga * MN.multDe(x.yac.kind)), cabe = Math.max(0, Math.min(q, E.capacidad(eco, c) - eco.rec[x.rec]));
    eco.rec[x.rec] += cabe; eco.poblacion += x.mineros;
    x.tropas.forEach((t0, i) => { const t = (C.DEFU[t0 as TipoU] ? t0 : 'lancero') as TipoU; estado.mil.unidades.push({ id: estado.mil.sigId++, tipo: t, bando: 'rey', x: c.x + (i % 4) - 1.5, y: c.y + 3 + Math.floor(i / 4), vida: C.DEFU[t].vida, cd: 0, flip: false, paso: 0, golpe: 0 }); });
    eco.expediciones = eco.expediciones.filter((o) => o !== x);
    avisar(`🎒 Vuelve la expedición: +${cabe} de ${E.NOMBRE_RECURSO[x.rec].toLowerCase()}${q > cabe ? ` (no cabían ${q - cabe})` : ''}${x.bajas ? ` · ${x.bajas} soldados caídos` : ''}${x.mineros0 > x.mineros ? ` · ${x.mineros0 - x.mineros} mineros perdidos` : ''}.`, 'bien');
  }
}
/** v0.80: la columna en marcha (soldados y mineros con sacos) o el campamento junto a la veta mientras pican. */
function dibujarExpediciones() {
  const l = estado.eco.expediciones;
  if (!l?.length || cam.s < 3) return;
  const s = cam.s, q = (s / 16) * 1.25, ahora = performance.now();
  for (const x of l) {
    const p = EX.posicion(x), [px, py] = aPantalla(cam, p.x + 0.5, p.y + 0.5);
    if (px < -3 * s || py < -3 * s || px > cam.W + 3 * s || py > cam.H + 3 * s) continue;
    const R = (dx: number, dy: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(px + dx * q, py + dy * q, w * q, h * q); };
    if (x.fase === 'mina') { // campamento: tienda, fuego y mineros picando
      R(-22, -10, 12, 8, '#c8b896'); R(-20, -13, 8, 3, '#d8ccb0'); R(-18, -15, 4, 2, '#e8dcc0'); R(-17, -6, 2, 4, '#3a2a1a');
      const fl = Math.floor(ahora / 150) % 2; R(-6, -3, 4, 1, '#5a3a1e'); R(-5, -6 - fl, 2, 3 + fl, '#f28a20'); R(-5, -5, 1, 1, '#ffe08a');
      for (let i = 0; i < Math.min(3, x.mineros); i++) { const g = Math.floor(ahora / 250 + i) % 2, ox = 4 + i * 6;
        R(ox, -7, 3, 4, '#7a5a3a'); R(ox, -10, 3, 3, '#e0b080'); R(ox, -11, 3, 1, '#c8902c'); R(ox + 1, -3, 1, 3, '#3a2a1a');
        R(ox + 3, g ? -12 : -9, 1, 4, '#6a4424'); R(ox + 2, g ? -12 : -6, 3, 1, '#8a8a92'); }
      for (let i = 0; i < Math.min(4, x.tropas.length); i++) { const ox = 22 + i * 5; R(ox, -8, 3, 5, '#8a2a22'); R(ox, -11, 3, 3, '#e0b080'); R(ox, -12, 3, 1, '#6a6e78'); R(ox + 3, -15, 1, 12, '#6a4424'); R(ox + 3, -16, 1, 1, '#c0c4cc'); }
      continue;
    }
    // columna en marcha: escolta delante y mineros con sacos detrás (mirando hacia donde van)
    const destino = x.fase === 'ida' ? x.yac : x.desde, izq = destino.x < p.x, n = Math.min(6, x.tropas.length + Math.min(3, x.mineros));
    for (let i = 0; i < n; i++) {
      const sold = i < Math.min(3, x.tropas.length), paso = Math.floor(ahora / 200 + i) % 2, ox = (izq ? 1 : -1) * i * 6 - 1.5;
      R(ox, -8, 3, 5, sold ? '#8a2a22' : '#7a5a3a'); R(ox, -11, 3, 3, '#e0b080'); R(ox, -12, 3, 1, sold ? '#6a6e78' : '#c8902c');
      R(ox + paso, -3, 1, 3, '#3a2a1a'); R(ox + 2 - paso, -3, 1, 3, '#3a2a1a');
      if (sold) { R(ox + (izq ? -1 : 3), -15, 1, 12, '#6a4424'); R(ox + (izq ? -1 : 3), -16, 1, 1, '#c0c4cc'); }
      else R(ox + (izq ? 3 : -2), -9, 2, 4, x.fase === 'vuelta' ? '#6a6460' : '#c8b07a'); // saco (vacío a la ida, con mineral a la vuelta)
    }
  }
}
/** v0.78: soldados que van a la guarnición de una colonia (dejan el ejército) o vuelven al castillo. */
function moverTropas(id: number, n: number) {
  const col = estado.eco.colonias?.[id], c = estado.ciudad;
  if (!col || !c) return;
  if (n > 0) {
    const libres = estado.mil.unidades.filter((u) => u.bando === 'rey' && !u.bestia && !C.DEFU[u.tipo].vuela && u.tipo !== 'submarino');
    if (!libres.length) { avisar('No tienes soldados a pie para mandar (entrénalos en el cuartel).'); return; }
    for (const u of libres.slice(0, n)) { estado.mil.unidades = estado.mil.unidades.filter((x) => x !== u); col.tropas++; (col.tipos ??= []).push(u.tipo); }
    A.sonar('menu-abrir');
  } else {
    for (let i = 0; i < -n && col.tropas > 0; i++) {
      col.tropas--;
      const t0 = col.tipos?.pop() as TipoU | undefined, t: TipoU = t0 && C.DEFU[t0] ? t0 : 'lancero';
      estado.mil.unidades.push({ id: estado.mil.sigId++, tipo: t, bando: 'rey', x: c.x + (i % 4) - 1.5, y: c.y + 3, vida: C.DEFU[t].vida, cd: 0, flip: false, paso: 0, golpe: 0 });
    }
  }
}
const firmaColonia = (id: number) => { const col = estado.eco.colonias?.[id]; return col ? `${col.colonos}:${col.tropas}:${Math.floor(col.viaje)}:${Object.values(col.alm).map((v) => Math.floor(v ?? 0)).join()}:${col.camino}:${E.plazasColonia(estado.eco, id)}` : ''; };
/** v0.78: panel de la colonia: colonos, guarnición, almacén y convoy. */
function panelColonia(b: E.Edificio) {
  const eco = estado.eco, col = eco.colonias?.[b.id], c = estado.ciudad!;
  if (!col) return '';
  const era = E.eraDe(eco), aereo = E.convoyAereo(eco), pl = E.plazasColonia(eco, b.id), pu = E.puestosColonia(eco, b.id);
  const pc = E.produccionColonias(eco, c).get(b.id) ?? { prod: {}, puntales: 0 };
  const dur = COL.duracion(Math.hypot(b.x + 1 - c.x, b.y + 1 - c.y), era, col.camino, aereo), res = COL.reserva(col, pc.puntales, dur), k = COL.consumo(col, pc.puntales);
  const ic = (r: string) => E.NOMBRE_RECURSO[r as Recurso] ?? r, lista = (a: COL.Almacen) => (Object.keys(a) as Recurso[]).filter((r) => (a[r] ?? 0) >= 1).map((r) => `${ic(r)} ${Math.floor(a[r]!)}`).join(' · ') || '—';
  const ida = col.viaje < dur / 2, falta = Math.ceil(ida ? dur / 2 - col.viaje : dur - col.viaje);
  return `<h4>🏕 Miniciudad minera</h4>
    <div class="dato">👷 Colonos: <b>${col.colonos}</b> de ${pl} plazas · ${pu} puestos de trabajo · rinden al <b>${Math.round((col.ef ?? 0) * 100)} %</b></div>
    <div class="dato"><button class="mini" data-acc="colonos" data-n="1">＋1</button> <button class="mini" data-acc="colonos" data-n="5">＋5</button> <button class="mini primario" data-acc="colonos" data-n="justos" title="Manda los colonos justos para cubrir los puestos">Los justos</button> <button class="mini" data-acc="colonos" data-n="-1">－1</button></div>
    <div class="dato">🛡 Guarnición: <b>${col.tropas}</b> soldados${aereo ? ' · el convoy vuela: los bandidos no lo alcanzan' : col.tropas < COL.ESCOLTA ? ` <span style="color:#ffb48a">(con menos de ${COL.ESCOLTA}, los bandidos pueden asaltar el convoy)</span>` : ' · el convoy va escoltado'}</div>
    <div class="dato"><button class="mini" data-acc="guarnicion" data-n="1">Mandar 1</button> <button class="mini" data-acc="guarnicion" data-n="3">Mandar 3</button> <button class="mini" data-acc="guarnicion" data-n="-1">Traer 1</button></div>
    ${(() => { const v = Math.round(col.fortaleza ?? COL.VIDA_FORTALEZA); return `<div class="dato">🏰 Fortaleza colonial: <b style="color:${v >= 60 ? '#8fe08a' : v >= 30 ? '#ffd27a' : '#ff8a7a'}">${v} %</b> · se repara ${COL.REPARA_MIN} %/min · si cae, <b>se pierde toda la colonia</b>. Defiende +${COL.DEF_FORTALEZA}.</div>`; })()}
    ${(() => { const tor = eco.edificios.filter((x) => x.colonia === b.id && (x.tipo === 'torre' || x.tipo === 'ballesta') && E.activo(x)).length, f = COL.fuerzaBandidos(col), d = COL.defensaColonia(col, tor), cerca = (col.bandidos ?? 1e9) <= COL.AVISO_BANDIDOS; // v0.89
      return `<div class="dato">🗡 Bandidos: vendrían unos <b>${f}</b> · defensa <b style="color:${d >= f ? '#8fe08a' : '#ff8a7a'}">${d}</b> (soldados + ${COL.DEF_TORRE} por torre: ${tor}) · ${cerca ? '<b style="color:#ff8a7a">¡ya vienen!</b>' : `próximo ataque en ~${Math.max(1, Math.round((col.bandidos ?? COL.BANDIDOS_T) / 60))} min`}</div>${col.ultAtaque ? `<div class="dato">Último ataque: ${col.ultAtaque.rechazado ? '<span style="color:#8fe08a">rechazado</span>' : `<span style="color:#ff8a7a">saqueo</span> (se llevaron ${lista(col.ultAtaque.robado)})`}${col.ultAtaque.caidos ? ' · cayó un soldado' : ''}</div>` : ''}`; })()}
    ${(() => { const nucs = E.nucleosColonia(eco), h = COL.hermanaDe(nucs, b.id); if (!h) return `<div class="dato">🤝 Sin colonia hermana (otra colonia a menos de ${COL.DIST_HERMANA} casillas compartiría comida y madera con esta).</div>`; // v0.90
      const n = nucs.findIndex((x) => x.id === h.id) + 1, lleva = h.id > b.id ? col : eco.colonias?.[h.id], u = lleva?.ultRuta;
      return `<div class="dato">🤝 Hermana de la colonia ${n} (a ${Math.round(h.dist)} casillas): con un carro se prestan comida y madera cuando a una le falta.${u ? ` Último reparto: ${lista(u.a === h.id ? u.ida : u.vuelta)} → allí · ${lista(u.a === h.id ? u.vuelta : u.ida)} → aquí` : ''}</div>`; })()}
    <div class="dato">📦 Almacén: ${lista(col.alm)}</div>
    <div class="dato">⛏ Produce por minuto: ${lista(pc.prod)}</div>
    <div class="dato">🍞 Gasta por minuto: ${lista(k)} · reserva justa: ${lista(res)}</div>
    <div class="dato">${aereo ? '🎈' : '🚂'} ${COL.nombreConvoy(era, aereo)} (carga ${COL.cargaConvoy(era, aereo)})${aereo ? ` · en línea recta, quema ${COL.DIRIGIBLE.carbon} de carbón por viaje` : col.camino ? ' · por camino, más rápido' : ' · campo a través (un camino hasta el castillo lo acelera)'}${!aereo && TC.tiene(eco, 'dirigibles') ? ' <span style="color:#ffb48a">(sin carbón, el dirigible no sale)</span>' : ''} · ${ida ? 'va a la colonia' : 'vuelve a la capital'}, llega en ${falta} s</div>
    ${col.ult ? `<div class="dato">Último viaje → capital: ${lista(col.ult.aCiudad)}${col.ult.asalto ? ' <span style="color:#ff8a7a">(¡asaltado!)</span>' : ''} · → colonia: ${lista(col.ult.aColonia)}</div>` : ''}
    <p class="nota">Los edificios dentro del círculo de la colonia trabajan con sus colonos y guardan en su almacén. El convoy le deja la comida y la madera justas hasta el siguiente viaje y trae todo lo demás a la capital.</p>`;
}
/** v0.78: ruta por camino del convoy de cada colonia (si la hay); si no, va campo a través en línea recta. */
const rutaConvoy = new Map<number, number[]>();
/** v0.78: el convoy de cada colonia va y viene a la capital. A la ida lleva sacos de comida y madera; a la vuelta, mineral. */
function dibujarConvoyes(cielo = false) {
  const c = estado.ciudad, cols = estado.eco.colonias;
  if (!c || !cols || cam.s < 0.5) return;
  const s = cam.s, era = E.eraDe(estado.eco), ie = Math.max(0, Math.min(4, era - 1));
  for (const b of E.nucleosColonia(estado.eco)) {
    const col = cols[b.id];
    if (!col) continue;
    const aereo = E.convoyAereo(estado.eco), ruta = aereo ? undefined : rutaConvoy.get(b.id);
    if (cielo !== aereo) continue; // por tierra: con el suelo; en dirigible: encima de los edificios
    const pts: [number, number][] = ruta?.length ? [[c.x, c.y], ...ruta.map((k) => { const [x, y] = K.deClave(k); return [x + 0.5, y + 0.5] as [number, number]; }), [b.x + 1, b.y + 1]] : [[c.x, c.y], [b.x + 1, b.y + 1]];
    // camino del convoy: línea de puntos suave
    if (!cielo) { ctx.save(); ctx.strokeStyle = col.camino ? 'rgba(240,210,140,0.45)' : 'rgba(240,210,140,0.3)'; ctx.lineWidth = Math.max(1, s / 8); ctx.setLineDash([s * 0.3 + 2, s * 0.5 + 3]);
    ctx.beginPath(); pts.forEach(([x, y], i) => { const [px, py] = aPantalla(cam, x, y); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.stroke(); ctx.restore(); }
    if (s < 3) continue;
    const dur = COL.duracion(Math.hypot(b.x + 1 - c.x, b.y + 1 - c.y), era, col.camino, aereo), f = Math.min(1, col.viaje / dur);
    const ida = f < 0.5, g = ida ? f * 2 : 2 - f * 2; // 0 = capital, 1 = colonia
    // largo del recorrido y punto a esa fracción
    const L: number[] = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const d = g * L[L.length - 1];
    let i = 1;
    while (i < pts.length - 1 && L[i] < d) i++;
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], t = L[i] > L[i - 1] ? (d - L[i - 1]) / (L[i] - L[i - 1]) : 0;
    const [px, py] = aPantalla(cam, ax + (bx - ax) * t, ay + (by - ay) * t);
    if (px < -2 * s || py < -2 * s || px > cam.W + 2 * s || py > cam.H + 2 * s) continue;
    const dx = (bx - ax) * (ida ? 1 : -1);
    if (aereo) dibujarDirigible(px, py, (s / 16) * ESCALA_VEHICULO, dx < 0, b.id, era >= 5);
    else dibujarCarga(px, py + 6 * s / 16, (s / 16) * ESCALA_VEHICULO, ie, dx < 0, b.id, !ida);
  }
}
/** v0.90: el carro que va y viene entre dos colonias hermanas. */
function dibujarCarrosHermanas() {
  const cols = estado.eco.colonias, s = cam.s;
  if (!cols || s < 0.5) return;
  const nucs = E.nucleosColonia(estado.eco), era = E.eraDe(estado.eco);
  for (const n of nucs) {
    const col = cols[n.id], h = COL.hermanaDe(nucs, n.id);
    if (!col || !h || h.id < n.id || col.ruta === undefined) continue;
    const m = nucs.find((x) => x.id === h.id)!, [ax, ay] = aPantalla(cam, n.x + 1, n.y + 1), [bx, by] = aPantalla(cam, m.x + 1, m.y + 1);
    ctx.save(); ctx.strokeStyle = 'rgba(160,220,140,0.35)'; ctx.lineWidth = Math.max(1, s / 8); ctx.setLineDash([s * 0.3 + 2, s * 0.5 + 3]);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.restore();
    if (s < 3) continue;
    const f = Math.min(1, col.ruta / COL.duracion(h.dist, era)), ida = f < 0.5, g = ida ? f * 2 : 2 - f * 2;
    const px = ax + (bx - ax) * g, py = ay + (by - ay) * g;
    if (px < -2 * s || py < -2 * s || px > cam.W + 2 * s || py > cam.H + 2 * s) continue;
    dibujarCarga(px, py + 6 * s / 16, (s / 16) * ESCALA_VEHICULO, 0, (bx - ax) * (ida ? 1 : -1) < 0, n.id + 7, false);
  }
}
/** v0.89: la banda de bandidos se acerca a la colonia durante el aviso (de lejos a la puerta). */
function dibujarBandidosColonias() {
  const cols = estado.eco.colonias, s = cam.s;
  if (!cols || s < 3) return;
  const q = s / 16, ahora = performance.now();
  for (const b of E.nucleosColonia(estado.eco)) {
    const col = cols[b.id], t = col?.bandidos;
    if (!col || t === undefined || t > COL.AVISO_BANDIDOS || t <= 0) continue;
    const ang = (b.id * 2.399) % (Math.PI * 2), lejos = 4 + 26 * (t / COL.AVISO_BANDIDOS);
    const n = Math.min(8, COL.fuerzaBandidos(col)), izq = Math.cos(ang) > 0;
    for (let i = 0; i < n; i++) {
      const fx = b.x + 1 + Math.cos(ang) * lejos + ((i % 3) - 1) * 1.1, fy = b.y + 1 + Math.sin(ang) * lejos + Math.floor(i / 3) * 0.9;
      const [px, py] = aPantalla(cam, fx, fy);
      if (px < -20 || py < -20 || px > cam.W + 20 || py > cam.H + 20) continue;
      const pas = Math.floor(ahora / 160 + i) % 2, R = (dx: number, dy: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(px + (izq ? -dx - w : dx) * q, py + dy * q, w * q, h * q); };
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(px - 3 * q, py - 0.5 * q, 6 * q, 1.5 * q);
      R(-2, -3 + pas, 1, 3 - pas, '#3a2a1a'); R(1, -2 - pas, 1, 2 + pas, '#3a2a1a'); // piernas
      R(-2, -8, 4, 5, '#6a3a2a'); R(-2, -5, 4, 1, '#2a1a10'); // jubón y cinturón
      R(-2, -11, 4, 3, '#d8a878'); R(-2, -12, 4, 2, '#7a1a1a'); R(-2, -10, 4, 1, '#7a1a1a'); // cara con pañuelo y capucha roja
      R(2, -10, 1, 6, '#c8ccd0'); R(1, -5, 3, 1, '#6a4a2a'); // espada en alto
    }
    const [lx, ly] = aPantalla(cam, b.x + 1 + Math.cos(ang) * lejos, b.y + 1 + Math.sin(ang) * lejos);
    rotulo(`🗡 Bandidos (${COL.fuerzaBandidos(col)})`, lx, ly - 16 * q, 11, '#ff8a7a');
  }
}
/** v0.79: dirigible de carga (globo de lona con costillas de latón, barquilla de madera con cajas, hélice y caldera).
 *  (cx, cy) = punto del suelo bajo él: ahí va su sombra; el dirigible flota encima. `eter` = Era del Éter (latón y farol azul). */
/** v0.99.57: pinta un sprite de vehículo (mira a la derecha; `izq` lo voltea) con la base en (cx, by) y k px de pantalla por píxel. */
function pintarVeh(img: HTMLCanvasElement, cx: number, by: number, k: number, izq: boolean) {
  const w = img.width * k, h = img.height * k;
  if (!izq) { ctx.drawImage(img, Math.round(cx - w / 2), Math.round(by - h), Math.round(w), Math.round(h)); return; }
  ctx.save(); ctx.translate(Math.round(cx), 0); ctx.scale(-1, 1); ctx.drawImage(img, Math.round(-w / 2), Math.round(by - h), Math.round(w), Math.round(h)); ctx.restore();
}
/** Humo desde un punto del sprite (en sus píxeles). */
function humoVeh(img: HTMLCanvasElement, p: [number, number] | null | undefined, cx: number, by: number, k: number, izq: boolean, semilla: number, color = '#f4f1ea') {
  if (!p) return;
  const dx = (p[0] - img.width / 2) * k;
  humo(cx + (izq ? -dx : dx), by - (img.height - p[1]) * k, k, semilla, color);
}
const fotograma = (id: number, ms = 180) => Math.floor(performance.now() / ms + id) % 2;
function dibujarDirigible(cx: number, cy: number, q: number, izq: boolean, id: number, eter: boolean) {
  const k = (q * 32) / 44, sube = Math.sin(performance.now() / 600 + id) * 1.2 * k;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(cx, cy, 12 * q, 3 * q, 0, 0, Math.PI * 2); ctx.fill(); // sombra en el suelo
  const img = VH.spriteDirigible[eter ? 1 : 0][fotograma(id, 80)], by = cy - 14 * q + sube;
  pintarVeh(img, cx, by, k, izq);
  humoVeh(img, [12, 18], cx, by, k, izq, id * 3 + 4);
}
/** v0.78: vehículo de carga del convoy (base en (cx, by)). `mineral` = vuelve cargado a la capital. v0.99.57: sprites nuevos. */
function dibujarCarga(cx: number, by: number, q: number, ie: number, izq: boolean, id: number, mineral: boolean) {
  const k = q / ESCALA_VEHICULO, img = VH.spriteCarga[Math.max(0, Math.min(4, ie))][mineral ? 1 : 0][fotograma(id)];
  pintarVeh(img, cx, by, k, izq);
  humoVeh(img, VH.HUMO_CARGA[ie], cx, by, k, izq, id * 5 + 2);
}
/** Un vehículo de línea (dib 0-9 de modelos.ts) con la base en (cx, by) y el banderín del color de su línea. v0.99.57: sprites nuevos. */
function dibujarVehiculo(cx: number, by: number, q: number, ie: number, izq: boolean, id: number, color = '#d8432e') {
  const k = q / ESCALA_VEHICULO, img = VH.spriteLinea[Math.max(0, Math.min(9, ie))][fotograma(id)];
  pintarVeh(img, cx, by, k, izq);
  const bx = cx + (izq ? 21 : -21) * k, top = by - img.height * k; // banderín en la trasera
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(Math.round(bx), Math.round(top - 3 * k), Math.max(1, Math.round(k)), Math.round(8 * k));
  ctx.fillStyle = color; ctx.fillRect(Math.round(izq ? bx - 4 * k + k : bx + k), Math.round(top - 3 * k), Math.round(4 * k), Math.round(3 * k));
  humoVeh(img, VH.HUMO_LINEA[ie], cx, by, k, izq, id * 7 + 1);
}

/** v0.68: muros a tramos. Cada era su aspecto (empalizada, piedra, contrafuertes, ladrillo y hierro, latón de vapor), que
 *  corresponde a lo que aguantan (MU.VIDA_MURO). Se dibujan de norte a sur para que la cara de delante tape bien. */
const PAL_MURO = [ // cara, cara en sombra, tapa, detalle, juntas
  ['#8a5a30', '#5a3a1e', '#b07a44', '#d8a868', '#3e2812'],
  ['#8c8984', '#5e5b56', '#b4b0a8', '#d0ccc4', '#3e3b37'],
  ['#a09684', '#6a6052', '#c8bca6', '#e0d6c0', '#463e34'],
  ['#a8523a', '#6e3424', '#c86a4a', '#5a5e6a', '#3a2018'],
  ['#b8862c', '#7a5418', '#d8b040', '#c87a3a', '#3a2a10'],
];
function dibujarMuros() {
  const l = estado.eco.muros;
  if (!l?.length || cam.s < 1.5) return;
  const s = cam.s, era = E.eraDe(estado.eco), ie = Math.max(0, Math.min(4, era - 1)), [cara, sombra, tapa, det, junta] = PAL_MURO[ie];
  const hay = (x: number, y: number) => !!MU.muroEn(estado.eco, x, y), h = s * 0.7, q = s / 16;
  const R = (x: number, y: number, w: number, hh: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, hh); };
  for (const m of [...l].sort((a, b) => a.k - b.k)) {
    const [x, y] = K.deClave(m.k), [px, py] = aPantalla(cam, x, y);
    if (px < -s || py < -2 * s || px > cam.W + s || py > cam.H + s) continue;
    const sur = hay(x, y + 1), alto = m.torreon ? h * 1.9 : h, top = py - alto;
    if (m.torreon) { // v0.69: el torreón sobresale del muro: su cara de delante se ve aunque haya muro al sur
      const baja = sur ? h : 0;
      R(px, py + s - alto, s, alto - baja, sombra);
      R(px + q, py + s - alto, s - 2 * q, alto - baja - q, cara);
      if (s >= 6) { R(px + 6 * q, py + s - alto + 3 * q, 4 * q, 5 * q, junta); R(px + 7 * q, py + s - alto + 4 * q, 2 * q, 3 * q, '#e8b050'); } // saetera con luz
    } else if (!sur) { // cara de delante
      R(px, py + s - h, s, h, cara);
      if (s >= 6) {
        if (ie === 0) for (let k = 0; k < 4; k++) R(px + k * 4 * q, py + s - h, q, h, junta); // estacas
        else if (ie === 4) { R(px, py + s - h * 0.55, s, 2 * q, det); for (let k = 0; k < 3; k++) R(px + (2 + k * 5) * q, py + s - h * 0.85, q, q, junta); } // tubo de cobre y remaches
        else for (let f = 0; f < 3; f++) { R(px, py + s - h + (f * h) / 3, s, Math.max(1, q * 0.7), junta); R(px + ((f % 2) * 8 + 3) * q, py + s - h + (f * h) / 3, q * 0.7, h / 3, junta); } // sillares / ladrillos
        if (ie === 2) R(px + 6 * q, py + s - h, 4 * q, h, sombra); // contrafuerte
        if (ie === 3) { R(px, py + s - h * 0.5, s, 1.5 * q, det); R(px + 3 * q, py + s - h * 0.5 - q * 0.5, q, 2.5 * q, '#2a2c32'); R(px + 12 * q, py + s - h * 0.5 - q * 0.5, q, 2.5 * q, '#2a2c32'); } // banda de hierro
      }
      R(px, py + s - Math.max(1, q), s, Math.max(1, q), sombra);
    }
    // tapa
    R(px, top, s, s, tapa);
    if (s >= 6) {
      if (!hay(x - 1, y)) R(px, top, q, s, sombra);
      if (!hay(x + 1, y)) R(px + s - q, top, q, s, sombra);
      // v0.99.82: almenas y estacas siguen la dirección del muro (en un tramo vertical van por los lados, no en filas
      // cruzadas en cada casilla, que lo partían en trocitos), y solo en los bordes que no tocan otro tramo
      const nN = hay(x, y - 1), nS = sur, nO = hay(x - 1, y), nE = hay(x + 1, y), vertical = (nN || nS) && !nO && !nE;
      if (ie === 0) { // puntas de las estacas
        for (let k = 0; k < 4; k++) {
          if (vertical) R(px + 7 * q, top + (k * 4 + 1) * q, 2 * q, 2 * q, det);
          else { R(px + (k * 4 + 1) * q, top + q, 2 * q, 2 * q, det); R(px + (k * 4 + 1) * q, top + 9 * q, 2 * q, 2 * q, det); }
        }
      } else if (!m.torreon) { // almenas
        for (let k = 0; k < 4; k += 2) {
          if (!nN) R(px + k * 4 * q, top - 2 * q, 4 * q, 3 * q, det);
          if (!nS) { R(px + k * 4 * q, top + s - 3 * q, 4 * q, 3 * q, det); R(px + k * 4 * q, top + s, 4 * q, q, junta); }
          if (!nO && (nN || nS)) R(px, top + k * 4 * q, 3 * q, 4 * q, det);
          if (!nE && (nN || nS)) R(px + s - 3 * q, top + k * 4 * q, 3 * q, 4 * q, det);
        }
        if (ie === 4) { R(px + 6 * q, top + 6 * q, 4 * q, 4 * q, det); R(px + 7 * q, top + 7 * q, 2 * q, 2 * q, '#5fc8f0'); } // farol de éter
      }
    }
    if (m.torreon && s >= 6) { // almenas alrededor y banderín
      for (let k = 0; k < 4; k++) { R(px + k * 4 * q, top - 2 * q, 3 * q, 3 * q, det); R(px + k * 4 * q, top + s - 3 * q, 3 * q, 3 * q, det); }
      for (let k = 1; k < 3; k++) { R(px, top + k * 4 * q, 3 * q, 3 * q, det); R(px + s - 3 * q, top + k * 4 * q, 3 * q, 3 * q, det); }
      R(px + 7 * q, top - 10 * q, q, 10 * q, '#3a2a1a');
      R(px + 8 * q, top - 10 * q, 5 * q, 3 * q, ie === 4 ? '#c87a3a' : '#c8322e');
    }
    if (m.puerta) { // puerta: hueco con hoja de madera y herrajes
      const dw = s * 0.62, dx = px + (s - dw) / 2, dy = sur ? top + s * 0.25 : py + s - h * 0.92, dh = sur ? s * 0.5 : h * 0.92;
      R(dx - q, dy - q, dw + 2 * q, dh + q, junta);
      R(dx, dy, dw, dh, '#6a4426');
      if (s >= 6) { R(dx + dw / 2 - q / 2, dy, q, dh, '#3a2414'); R(dx, dy + dh * 0.3, dw, q, '#2a2c32'); R(dx, dy + dh * 0.7, dw, q, '#2a2c32'); }
    }
    const max = MU.vidaMax(era, MU.claseDe(m)), f = m.vida / max;
    if (f < 0.6 && s >= 6) { // grietas
      ctx.strokeStyle = '#1a120c'; ctx.lineWidth = Math.max(1, q); ctx.beginPath();
      ctx.moveTo(px + 4 * q, top + 2 * q); ctx.lineTo(px + 7 * q, top + 7 * q); ctx.lineTo(px + 5 * q, top + 12 * q);
      if (f < 0.3) { ctx.moveTo(px + 12 * q, top + 3 * q); ctx.lineTo(px + 10 * q, top + 9 * q); ctx.lineTo(px + 13 * q, top + 14 * q); }
      ctx.stroke();
    }
    if (f < 0.999 && s >= 8) { R(px + 2 * q, top - 5 * q, 12 * q, 2 * q, '#000a'); R(px + 2 * q, top - 5 * q, 12 * q * f, 2 * q, f > 0.5 ? '#6fc04a' : f > 0.25 ? '#e0b030' : '#d8432e'); }
  }
}

// ---------------- Espada del Rey y talar ----------------
const golpesArbol = new Map<string, number>();
const GOLPES_ARBOL = 3, MADERA_ARBOL = 12;
let avisoTala = false;
/** Arma que lleva el Rey en la mano (la última que ha usado): espada para pelear, hacha para talar. */
let armaRey: 'espada' | 'hacha' = 'espada';
/** v0.99.65: forma del último golpe (para dibujar la estocada, el círculo de la maza, el giro…) */
let golpeVisto: import('./juego/armasGuerra').Golpe | null = null, colorGolpe = '';
/** Dirección hacia el ratón (o el dedo) desde el Rey; null si no hay ratón sobre el mapa. */
function haciaRaton(p = raton): [number, number] | null {
  if (!p) return null;
  const r = estado.rey, dx = p.x - r.x, dy = p.y - (r.y - 0.4);
  return Math.hypot(dx, dy) > 0.05 ? [dx, dy] : null;
}
/** El Rey se gira hacia un vector (para que el sprite mire hacia donde golpea). */
function mirarHacia(v: [number, number]) {
  const r = estado.rey, [dx, dy] = v;
  if (Math.abs(dx) > Math.abs(dy)) r.dir = dx > 0 ? 2 : 3; else r.dir = dy > 0 ? 0 : 1;
  if (Math.abs(dx) > 0.2) reyMiraIzq = dx < 0;
}
/** ESPADA: golpea a los enemigos y bestias del arco de delante (hacia el ratón si se usa el ratón). */
/** v0.99.65: lo que para la armadura puesta del Rey (por tipo de daño) y las púas. */
function resistArmadura(): { resistRey?: Partial<Record<import('./juego/armasGuerra').TipoDano, number>>; espinasRey?: number } {
  const id = estado.reino.equipo.armadura, p = id ? AR2.PIEZA_REY[id] : undefined;
  return p ? { resistRey: p.resist, espinasRey: p.espinas } : {};
}
function atacarRey(hacia?: [number, number] | null) {
  if (enInicio || estado.mil.rey.muerto > 0) return;
  const r = estado.rey;
  if (hacia) mirarHacia(hacia);
  const antesJ = new Map<number, Unidad>(); for (const u of estado.mil.unidades) antesJ.set(u.id, { ...u });
  const pz = estado.reino.equipo.arma ? AR2.PIEZA_REY[estado.reino.equipo.arma] : undefined, g = pz?.golpe; // v0.99.65: cada arma golpea a su manera
  const n0 = C.espadazo(estado.mil, r, r.dir, hacia?.[0], hacia?.[1], (x, y) => M.VELOCIDAD[M.tipoEn(x, y)] > 0, g, pz?.efectos);
  if (n0 < 0) return; // recargando
  const ang = estado.mil.rey.angulo ?? 0, n = n0 + (!g || g.forma !== 'disparo' ? espadazoFauna(Math.cos(ang), Math.sin(ang)) : 0); // v0.97: también caza
  armaRey = 'espada'; golpeVisto = g ?? null; colorGolpe = pz ? AR2.colorMat(pz.material).luz : '';
  if (pz) { A.armaFamilia(SA.familia(pz.tipo), SA.timbre(pz.material), n > 0, C.criticos > 0); if (C.criticos) JG.flotar(r.x, r.y - 2, '¡CRÍTICO!', '#ffd040'); } // v0.99.77: cada arma y material suena a lo suyo
  else A.sonar(n ? 'golpe' : 'clic', n ? 0.9 : 0.5);
  if (n) jugoCombate(antesJ, estado.mil.rey.vida, true);
}
/** v0.94 «Jugo»: compara las tropas antes y después de un paso de combate y lo hace SENTIR:
 *  números de daño, destello, sacudida, parón en los golpes del Rey, estallido al morir y racha de bajas. */
const destelloU = new Map<number, number>(); // id -> segundos de destello blanco
/** v0.99.4: un enemigo de clan vencido: bestiario de hordas y, si es el caudillo, su cofre. */
function vencidoDeClan(a: Unidad) {
  const c = estado.ciudad, v = HO.variante(a.var);
  if (!v || (c && Math.hypot(a.x - c.x, a.y - c.y - 1) < 2.6)) return; // los que llegan a saquear no cuentan
  if (HO.anotar(estado.cronica, v.i)) {
    const n = HO.conocidos(estado.cronica);
    avisar(`📖 Nuevo en tu bestiario de hordas: ${v.nombre} (${n}/100).${n % 10 === 0 ? ' ¡Sigue así!' : ''}`, 'bien');
    if (HO.clanesCompletos(estado.cronica) && PAPELES_DE_CLAN_COMPLETO(v)) { avisar(`🏆 Has vencido a los 10 guerreros del clan ${v.clan.nombre}. Te llevas un cofre épico.`, 'bien'); abrirCofreAnim(DR.premioCofre(2, tierAhora(), Math.random), `Clan ${v.clan.nombre} vencido`); }
  }
  if (v.papel.id === 'caudillo') {
    soltarCofre(a.x, a.y, HO.rarezaCaudillo(estado.mil.horda.oleada, estado.cronica.racha) as DR.Rareza, 'caudillo');
    avisar(`👑 ¡Has derrotado al caudillo del clan ${v.clan.nombre}! Ha soltado un cofre: recógelo.`, 'bien');
    JG.flotar(a.x, a.y - 2.2, '¡CAUDILLO DERROTADO!', '#ffe680', true); JG.sacudir(0.35);
  }
}
/** v0.99.76: arma a los caudillos de clan y a los jefes saurios que aún no la tengan (cada segundo). */
const armasMiradas = new WeakSet<Unidad>();
function armarJefes() {
  const era = E.eraDe(estado.eco), ol = estado.mil.horda.oleada;
  for (const u of estado.mil.unidades) {
    if (u.bando === 'rey' || u.arma !== undefined || armasMiradas.has(u)) continue;
    armasMiradas.add(u);
    const v = HO.variante(u.var);
    if (v?.papel.id === 'caudillo') u.arma = AE.armaDeClan(v.clan.id, u.campamento?.startsWith('fortaleza:') ? 5 : AE.nivelPorOleada(ol), era, Math.random)?.id ?? '';
    else if (u.tipo === 'jefe' && !v) u.arma = AE.armaDe(AE.ARMAS_JEFE, AE.nivelPorOleada(ol), era, Math.random)?.id ?? '';
  }
}
/** v0.99.76: al vencer a un enemigo armado, a veces suelta su arma (en la fortaleza de un clan, siempre). */
function soltarArmaEnemiga(a: Unidad) {
  const pz = AR2.PIEZA_REY[a.arma!];
  if (!pz) return;
  const quien = a.campamento?.startsWith('fortaleza:') ? 'fortaleza' : HO.variante(a.var)?.papel.id === 'caudillo' ? 'caudillo' : 'jefe';
  if (!AE.suelta(quien, Math.random())) return;
  if ((estado.reino.forjadas ?? []).includes(pz.id)) { const oro = 60 * (pz.tier ?? 1); estado.eco.rec.oro += oro; JG.flotar(a.x, a.y - 2.6, `+${oro} oro (${pz.nombre.toLowerCase()} repetida)`, '#f2c230'); return; }
  avisar(`⚔ ¡Ha soltado su arma! ${darPiezaRey(pz.id)}`, 'bien');
  JG.flotar(a.x, a.y - 2.6, `⚔ ${pz.nombre}`, AR2.COLOR_RAREZA_ARS[pz.rareza], true); A.tintineo('subir', 1.2);
}
const PAPELES_DE_CLAN_COMPLETO = (v: HO.Variante) => HO.PAPELES.every((_, pi) => estado.cronica.vencidos[HO.CLANES.indexOf(v.clan) * HO.PAPELES.length + pi]) && estado.cronica.vencidos[v.i] === 1;
function jugoCombate(antes: Map<number, Unidad>, reyAntes: number, delRey = false) {
  const vivos = new Set<number>();
  let golpeado = 0;
  for (const u of estado.mil.unidades) {
    vivos.add(u.id);
    const a = antes.get(u.id);
    if (!a) continue;
    const d = a.vida - u.vida;
    if (d < 0.5) continue;
    if (!visto(u.x, u.y)) continue;
    if (JG.ajustes.destellos) destelloU.set(u.id, 0.12);
    const enemigo = u.bando !== 'rey', grande = delRey && enemigo;
    JG.flotar(u.x, u.y - 1.2, `-${Math.round(d)}`, enemigo ? (grande ? '#ffe680' : '#ffffff') : '#ff8a7a', false);
    JG.estallido(u.x, u.y - 0.5, grande ? 7 : 3, (u.nido || u.bestia !== undefined || u.tipo in B.DEFE) ? JG.COLOR.sangre : JG.COLOR.chispas, grande ? 5 : 3, { vida: 0.35, t: 0.14 });
    if (grande) golpeado++;
  }
  let bajas = 0;
  for (const [id, a] of antes) {
    if (vivos.has(id)) continue;
    if (a.fuera || C.salieron.has(id)) continue; // v0.99.8: no murió: saqueó y huyó, o aterrizó su transporte (v0.99.57: no cuenta para la racha)
    if (a.var !== undefined && a.bando === 'horda') vencidoDeClan(a);
    if (a.arma && a.bando !== 'rey') soltarArmaEnemiga(a); // v0.99.76
    if (a.nocturno && a.bando === 'horda' && (NC.ORDEN_NOC as string[]).includes(a.tipo)) { const ab = (estado.noche.abatidos ??= []); if (!ab.includes(a.tipo)) { ab.push(a.tipo); bestiarioCache = null; avisar(`📖 Primera vez que abates ${NC.NOCTURNOS[a.tipo as NC.TipoNoc].nombre.toLowerCase()} (${ab.length}/${NC.ORDEN_NOC.length} criaturas de la noche).`, 'bien'); } }
    if (!visto(a.x, a.y)) continue;
    const enemigo = a.bando !== 'rey';
    JG.estallido(a.x, a.y - 0.4, 16, enemigo ? [...JG.COLOR.polvo, ...JG.COLOR.sangre] : JG.COLOR.polvo, 4.5, { g: 4, vida: 0.7, t: 0.2 });
    JG.anillo(a.x, a.y, enemigo ? '#ffe680' : '#c8b48a', 1.6, 0.35);
    if (enemigo && Math.hypot(a.x - estado.rey.x, a.y - estado.rey.y) < 25) {
      bajas++;
      const n = JG.sumarBaja(), m = JG.multRacha(n);
      if (n >= 2) { JG.flotar(a.x, a.y - 2, `${n}× RACHA${m > 1 ? ` · XP ×${m}` : ''}`, n >= 10 ? '#ff9a3c' : n >= 6 ? '#f2c230' : '#fff3c4', n === 3 || n === 6 || n === 10 || n === 20); A.tintineo('racha', Math.min(2.5, 1 + n * 0.06), 30); }
      if (n === 3 || n === 6 || n === 10 || n === 20) { A.tintineo('subir', 0.8 + n * 0.02); JG.sacudir(0.25); avisar(`🔥 ¡Racha de ${n} bajas! La experiencia se multiplica ×${m} mientras sigas encadenando.`, 'bien'); }
    }
  }
  C.salieron.clear();
  if (golpeado) { JG.paron(bajas ? 0.09 : 0.05); JG.sacudir(bajas ? 0.32 : 0.16); }
  else if (bajas) JG.sacudir(0.12);
  const dr = reyAntes - estado.mil.rey.vida;
  if (dr >= 1 && estado.mil.rey.muerto <= 0) {
    JG.sacudir(Math.min(0.5, 0.12 + dr / 40));
    JG.flotar(estado.rey.x, estado.rey.y - 1.6, `-${Math.round(dr)}`, '#ff5a48');
    JG.estallido(estado.rey.x, estado.rey.y - 0.6, 5, JG.COLOR.sangre, 3, { vida: 0.4, t: 0.15 });
    if (JG.ajustes.destellos) reyHerido = 0.35;
  }
}
let reyHerido = 0;
/** v0.94: contador de racha a la derecha de la pantalla (solo mientras dura). */
let rachaVista = 0;
function hudRacha() {
  let el = document.getElementById('racha');
  const n = JG.racha.n;
  if (n < 2) { if (el) el.hidden = true; rachaVista = n; return; }
  if (!el) { el = document.createElement('div'); el.id = 'racha'; document.body.appendChild(el); }
  el.hidden = false;
  if (n !== rachaVista) {
    const m = JG.multRacha(n);
    el.innerHTML = `<b>${n}×</b>RACHA<small>${m > 1 ? `XP ×${m}` : `${n >= 3 ? '' : 'a 3: XP ×1,25'}`}</small><div class="barra"><i></i></div>`;
    el.classList.remove('sube'); void el.offsetWidth; el.classList.add('sube');
    el.classList.toggle('fuego', n >= 6);
    rachaVista = n;
  }
  const i = el.querySelector('.barra i') as HTMLElement | null;
  if (i) i.style.width = `${Math.max(0, (JG.racha.t / JG.RACHA_T) * 100)}%`;
}
/** HACHA: tala el árbol de delante (3 hachazos = +12 madera). Con la espada no se tala. */
function hachazo(hacia?: [number, number] | null) {
  if (enInicio || estado.mil.rey.muerto > 0) return;
  const r = estado.rey, m = estado.mil.rey;
  if (m.cd > 0) return;
  if (hacia) mirarHacia(hacia);
  m.cd = 0.4; m.tajo = 0.22;
  armaRey = 'hacha';
  let [vx, vy] = C.vectorDir(r.dir);
  if (hacia) { const l = Math.hypot(hacia[0], hacia[1]); vx = hacia[0] / l; vy = hacia[1] / l; }
  m.angulo = Math.atan2(vy, vx);
  // el árbol: donde apunta el ratón si está al alcance, si no el que tenga delante
  const objetivos: [number, number][] = [];
  if (hacia && raton && Math.hypot(hacia[0], hacia[1]) < 2.6) objetivos.push([Math.floor(raton.x), Math.floor(raton.y)]);
  for (const d of [0.9, 1.5, 2.1]) objetivos.push([Math.floor(r.x + vx * d), Math.floor(r.y - 0.2 + vy * d)]);
  for (const [ox, oy] of objetivos) {
    const ar = arbolCerca(ox, oy);
    if (!ar) continue;
    const [x, y] = ar;
    const k = x + ',' + y, g = (golpesArbol.get(k) ?? 0) + 1;
    golpesArbol.set(k, g);
    A.sonar('golpe', 0.7);
    JG.estallido(x + 0.5, y + 0.3, 6, JG.COLOR.madera, 3.5, { vida: 0.45, t: 0.16 }); JG.estallido(x + 0.5, y - 0.6, 4, JG.COLOR.hojas, 1.5, { g: 1.5, vida: 1, t: 0.16, giro: true }); JG.sacudir(0.08);
    if (g >= GOLPES_ARBOL) {
      golpesArbol.delete(k);
      maderaEspecie(x, y, 2); // v0.99.67: madera de la especie (armas de fusión)
      M.talar(x, y);
      { const m = hechoSoc({ t: 'talar' }); if (m && Math.random() < 0.25) avisar(m, 'mal'); }
      invalidar(x, y);
      avisarTala(x, y);
      sumarMadera(MADERA_ARBOL);
      encargo('talar');
      JG.estallido(x + 0.5, y, 22, [...JG.COLOR.hojas, ...JG.COLOR.madera], 4, { g: 3, vida: 1, t: 0.2, giro: true }); JG.polvo(x + 0.5, y + 0.6, 10); JG.flotar(x + 0.5, y - 1, `+${MADERA_ARBOL} 🪵`, '#e0b070'); JG.sacudir(0.18); A.tintineo('recoger');
      if (!avisoTala) { avisoTala = true; avisar(`¡Árbol talado! +${MADERA_ARBOL} madera. Los bosques vuelven a crecer con el tiempo.`, 'bien'); }
      guardar();
    }
    return;
  }
  A.sonar('clic', 0.4);
}
/** v0.99.67: guarda madera de la especie del árbol de (x, y), para las armas de fusión. */
function maderaEspecie(x: number, y: number, n: number) {
  const e = AR.especieEn(M.tipoEn(x, y), x, y);
  if (e < 0) return;
  if (MI.darMadera(estado.equipo, e, n)) { JG.flotar(x + 0.5, y - 1.6, `+${n} madera de ${AR.ESPECIES[e].nombre.toLowerCase()}`, '#f0c890'); if (!avisoFusion) { avisoFusion = true; avisar(`🪵 Madera de ${AR.ESPECIES[e].nombre.toLowerCase()}: cada especie de árbol da su propia madera. Sirve para los mangos y astas de las ARMAS DE FUSIÓN del Arsenal del Rey.`, 'bien'); } }
}
let avisoFusion = false;
function sumarMadera(v: number) {
  const cap = estado.ciudad ? E.capacidad(estado.eco, estado.ciudad) : 500;
  estado.eco.rec.madera = Math.min(Math.max(cap, estado.eco.rec.madera), estado.eco.rec.madera + v);
}
/** Los aserraderos talan los árboles de alrededor (sus leñadores) y su rendimiento sigue al bosque que queda. */
let talaT = 0;
function talarAserraderos(dt: number) {
  for (const [x, y] of M.porRedibujar.splice(0)) invalidar(x, y); // v0.55: solares despejados
  talaT += dt;
  if (talaT < 5) return;
  talaT = 0;
  for (const [x, y] of M.rebrotar()) invalidar(x, y);
  for (const b of estado.eco.edificios) {
    if (b.tipo !== 'aserradero' || !E.activo(b)) continue;
    // un árbol cada ~25 s por nivel (5 s × probabilidad)
    if (Math.random() < 0.2 * b.nivel) {
      for (let i = 0; i < 12; i++) {
        const x = b.x + Math.floor((Math.random() - 0.4) * 10), y = b.y + Math.floor((Math.random() - 0.4) * 10);
        { const t = M.tipoEn(x, y), e = AR.especieEn(t, x, y); if (M.talar(x, y)) { if (e >= 0) MI.darMadera(estado.equipo, e, 1); invalidar(x, y); avisarTala(x, y); break; } }
      }
    }
    b.factor = E.factorTerreno('aserradero', b.x, b.y, M.tipoEn);
  }
}

function cambiarModo(m?: 'rey' | 'aerea') {
  if (!estado.ciudad) { estado.modo = 'aerea'; return; }
  if ((m ?? (estado.modo === 'rey' ? 'aerea' : 'rey')) === 'aerea' && bloqueada('vista')) return;
  estado.modo = m ?? (estado.modo === 'rey' ? 'aerea' : 'rey');
  if (estado.modo === 'rey') { irAlRey(); zoomObjetivo = Math.max(18, Math.min(40, zoomObjetivo)); } else if (zoomObjetivo > 14) zoomObjetivo = 12; // la vista libre empieza más abierta
  actualizarBotones();
}
/** C / Inicio: lleva la cámara al Rey. La vista solo cambia con la V (v0.18). */
function irAlRey() {
  cam.x = estado.rey.x; cam.y = estado.rey.y;
  if (zoomObjetivo < 16) zoomObjetivo = 32;
}
/** En el modo Rey la cámara va pegada a él: para moverla hay que pasar a la vista aérea con la V. */
function camaraLibre() {
  if (estado.modo === 'aerea') return true;
  avisar('Estás en modo Rey: pulsa V para la vista aérea y mover la cámara.');
  return false;
}
/** Botón del ratón pulsado en modo Rey (mantenerlo = seguir golpeando). */
let botonRey = -1;

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  zoomAlrededor(Math.exp(-e.deltaY * 0.0016), e.clientX * dpr, e.clientY * dpr);
}, { passive: false });

function zoomAlrededor(f: number, px: number, py: number) {
  const nuevo = Math.max(S_MIN, Math.min(S_MAX, zoomObjetivo * f));
  if (estado.modo === 'aerea') {
    const wx = cam.x + (px - cam.W / 2) / cam.s, wy = cam.y + (py - cam.H / 2) / cam.s;
    cam.s = nuevo;
    cam.x = wx - (px - cam.W / 2) / cam.s;
    cam.y = wy - (py - cam.H / 2) / cam.s;
  }
  zoomObjetivo = nuevo;
}

const punteros = new Map<number, { x: number; y: number }>();
let arrastre: { x: number; y: number; cx: number; cy: number; movido: boolean } | null = null;
let pellizco: { d: number } | null = null;
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  raton = aMundo(e.clientX, e.clientY);
  if (punteros.size === 1 && pintandoCamino && e.button === 0) {
    const tx = Math.floor(raton.x), ty = Math.floor(raton.y);
    if (trazo === 'rampa') { // v0.99.53: rampas en los acantilados (una por clic)
      const r = M.rampaPosible(tx, ty);
      if (typeof r === 'string') avisar(r, 'mal');
      else if (!E.pagar(estado.eco, M.COSTE_RAMPA)) avisar('Te falta material para la rampa.', 'mal');
      else { M.hacerRampa(tx, ty); MP.olvidarMascaras(); cacheCamino.clear(); A.sonar('construir'); avisar('⛰ Rampa tallada: ya se puede subir y bajar por aquí (y la verán todos los reyes).'); if (N.cuentaActual()) void N.ponerRampa(M.SEMILLA, r.celdas, r.d).catch(() => {}); guardar(); }
      arrastre = null; return;
    }
    if (trazo !== 'parada') { empezarTramo(tx, ty); arrastre = null; return; } // v0.99.7: se traza en línea y luego se confirma
    if (trazo === 'parada') { // v0.74: paradas del transporte público (una por clic)
      const ls = LN.lineasDe(estado.eco), k = K.clave(tx, ty);
      if (!ls.length) ls.push([]);
      const l = ls[Math.min(lineaSel, ls.length - 1)];
      if (l.includes(k)) { l.splice(l.indexOf(k), 1); if (!hayParada(tx, ty)) { estado.eco.rec.madera += LN.COSTE_PARADA.madera / 2; estado.eco.rec.piedra += Math.floor(LN.COSTE_PARADA.piedra / 2); } }
      else if (!hayCamino(tx, ty)) avisar('Las paradas van sobre un camino.', 'mal');
      else if (hayParada(tx, ty)) { l.push(k); A.sonar('construir'); } // parada compartida con otra línea: transbordo, sin pagar otra vez
      else if (!E.pagar(estado.eco, LN.COSTE_PARADA)) avisar('Te falta material para la parada.', 'mal');
      else { l.push(k); A.sonar('construir'); }
      firmaVial = ''; arrastre = null;
      return;
    }
    arrastre = null;
    return;
  }
  // v0.99.5: eligiendo a dónde va una compañía (clic = ir ahí en formación; derecho = cancelar)
  if (moviendoCompania !== null && punteros.size === 1 && !colocando && !enInicio) {
    if (e.button === 2) { moviendoCompania = null; avisar('Orden cancelada.'); }
    else if (raton) destinoCompania(raton);
    arrastre = null;
    return;
  }
  // v0.40 MODO TÁCTICO: clic/recuadro selecciona tropas; clic en el suelo o en un enemigo da la orden (derecho = orden directa)
  if (tactico && punteros.size === 1 && !colocando && !enInicio && !pintandoCamino) {
    if (e.button === 2) { ordenTactica(raton, false); arrastre = null; return; }
    if (e.button === 0) { cajaSel = { x0: e.clientX, y0: e.clientY, x1: e.clientX, y1: e.clientY }; arrastre = null; return; }
  }
  // MODO REY = controles de JRPG: clic izquierdo espada, clic derecho hacha (en táctil, tocar un árbol = hacha)
  if (estado.modo === 'rey' && punteros.size === 1 && !colocando && !enInicio) {
    const v = haciaRaton(raton);
    const arbol = !!raton && !!arbolCerca(raton.x, raton.y) && !!v && Math.hypot(v[0], v[1]) < 2.6;
    if (e.button === 2 || (e.pointerType !== 'mouse' && arbol)) { botonRey = 2; hachazo(v); } else if (e.button === 0) { botonRey = 0; atacarRey(v); }
    arrastre = null;
    return;
  }
  if (punteros.size === 1) arrastre = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, movido: false };
  if (punteros.size === 2) {
    tramo = null; // v0.99.7: con dos dedos se mueve el mapa, no se traza
    const [a, b] = [...punteros.values()];
    pellizco = { d: Math.hypot(a.x - b.x, a.y - b.y) };
    arrastre = null;
  }
});
canvas.addEventListener('pointermove', (e) => {
  raton = aMundo(e.clientX, e.clientY);
  if (eligiendoSitio && sitio && !sitio.fijo && e.pointerType === 'mouse') { sitio.tx = Math.floor(raton.x); sitio.ty = Math.floor(raton.y); }
  pintarCartel(e.clientX, e.clientY);
  if (!punteros.has(e.pointerId)) return;
  punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (cajaSel && punteros.size === 1) { cajaSel.x1 = e.clientX; cajaSel.y1 = e.clientY; return; }
  if (punteros.size > 1) cajaSel = null;
  if (pintandoCamino && punteros.size === 1 && !arrastre) {
    const tx = Math.floor(raton.x), ty = Math.floor(raton.y);
    if (tramo && (tramo.x1 !== tx || tramo.y1 !== ty)) { tramo.x1 = tx; tramo.y1 = ty; tramo.quitar = casillasTramo(tramo).every(([x, y]) => hayAlgoParaQuitar(x, y)); pintarPlan(); } // quitar solo si TODA la línea ya existe (si no, se alarga)
    return;
  }
  if (pellizco && punteros.size === 2) {
    const [a, b] = [...punteros.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    zoomAlrededor(d / pellizco.d, ((a.x + b.x) / 2) * dpr, ((a.y + b.y) / 2) * dpr);
    pellizco.d = d;
    return;
  }
  if (!arrastre) return;
  const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
  if (!arrastre.movido && Math.hypot(dx, dy) > 6) {
    arrastre.movido = true;
    canvas.classList.add('arrastrando');
    arrastre.cx = cam.x; arrastre.cy = cam.y; arrastre.x = e.clientX; arrastre.y = e.clientY;
  }
  if (arrastre.movido) {
    cam.x = arrastre.cx - ((e.clientX - arrastre.x) * dpr) / cam.s;
    cam.y = arrastre.cy - ((e.clientY - arrastre.y) * dpr) / cam.s;
  }
});
const soltar = (e: PointerEvent) => {
  botonRey = -1;
  if (tramo) { punteros.delete(e.pointerId); if (e.type === 'pointerup') cerrarTramo(); else tramo = null; return; } // v0.99.7
  if (cajaSel) {
    const k = cajaSel; cajaSel = null;
    punteros.delete(e.pointerId);
    if (e.type !== 'pointerup') return;
    if (Math.hypot(k.x1 - k.x0, k.y1 - k.y0) < 8) ordenTactica(aMundo(e.clientX, e.clientY), true, e.shiftKey);
    else {
      const a = aMundo(k.x0, k.y0), b = aMundo(k.x1, k.y1);
      const ids = C.tropasEnCaja(estado.mil, a.x, a.y, b.x, b.y);
      if (!e.shiftKey) selTropas.clear();
      for (const id of ids) selTropas.add(id);
      avisar(selTropas.size ? `⚔ ${selTropas.size} tropa${selTropas.size > 1 ? 's' : ''} seleccionada${selTropas.size > 1 ? 's' : ''}: clic en el suelo para ir, o en un enemigo para atacarlo` : 'No hay tropas tuyas en el recuadro.');
    }
    return;
  }
  const eraClic = arrastre && !arrastre.movido && punteros.size === 1;
  punteros.delete(e.pointerId);
  if (punteros.size < 2) pellizco = null;
  if (punteros.size === 0) { arrastre = null; canvas.classList.remove('arrastrando'); }
  if (eraClic && e.type === 'pointerup') clicEnMundo(aMundo(e.clientX, e.clientY));
};
canvas.addEventListener('pointerup', soltar);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointercancel', soltar);
canvas.addEventListener('pointerleave', () => { if (!punteros.size) raton = null; });

// joystick táctil
const joy = { x: 0, y: 0 };
{
  const base = $('joystick'), palanca = $('palanca');
  const mover = (e: PointerEvent) => {
    const r = base.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const m = Math.hypot(dx, dy), max = r.width / 2 - 10;
    if (m > max) { dx = (dx / m) * max; dy = (dy / m) * max; }
    joy.x = dx / max; joy.y = dy / max;
    palanca.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  base.addEventListener('pointerdown', (e) => { base.setPointerCapture(e.pointerId); mover(e); });
  base.addEventListener('pointermove', (e) => { if (base.hasPointerCapture(e.pointerId)) mover(e); });
  const fin = () => { joy.x = joy.y = 0; palanca.style.transform = ''; };
  base.addEventListener('pointerup', fin);
  base.addEventListener('pointercancel', fin);
}

// ---------------- v0.43: niebla de guerra ----------------
let nieblaT = 0;
/** Cada medio segundo: lo que ven el Rey, tus tropas y tu ciudad se descubre. Solo con ciudad (antes miras el mundo libre). */
/** v0.51: ¿esa casilla ya la has explorado? (sin ciudad aún, todo se ve). Lo que no, la niebla lo esconde: vecinos e imperios incluidos. */
/** v0.99.49: ¿está (x, y) dentro de lo que enseña la cámara (con un margen)? */
const enCamara = (x: number, y: number) => Math.abs(x - cam.x) < cam.W / 2 / cam.s + 6 && Math.abs(y - cam.y) < cam.H / 2 / cam.s + 6 && cam.s >= 1.5;
const visto = (x: number, y: number) => !estado.ciudad || NB.descubierta(niebla, x, y);
function actualizarNiebla(dt: number) {
  if (!estado.ciudad || (nieblaT -= dt) > 0) return;
  nieblaT = 0.5;
  const nuevas: number[] = [];
  const c = estado.ciudad;
  nuevas.push(...NB.descubrir(niebla, c.x, c.y, c.radio + NB.VISTA.ciudad));
  if (estado.mil.rey.muerto <= 0) nuevas.push(...NB.descubrir(niebla, estado.rey.x, estado.rey.y, NB.VISTA.rey * (estado.mil.navegando ? 1.4 : 1) * (M.esMeseta(estado.rey.x, estado.rey.y) ? M.VISTA_MESETA : 1)));
  for (const b of estado.eco.edificios) if (b.tipo === 'puesto' && E.activo(b)) nuevas.push(...NB.descubrir(niebla, b.x + 1, b.y + 1, valorEra('puesto', E.eraDe(estado.eco)))); // v0.50
  for (const u of estado.mil.unidades) if (u.bando === 'rey') nuevas.push(...NB.descubrir(niebla, u.x, u.y, u.tipo === 'lagarto_explorador' || C.DEFU[u.tipo].vuela ? NB.VISTA.explorador : NB.VISTA.tropa));
  for (const k of nuevas) mkctx.clearRect(k % NB.CW, Math.floor(k / NB.CW), 1, 1);
}
/** Pinta la niebla sobre el rectángulo de mundo (x0, y0, ancho, alto) en casillas, en el lienzo dado. */
/** Caja (en celdas) de las zonas SIN descubrir dentro del rectángulo, o null si todo está descubierto. Se recuerda
 *  mientras no cambien el rectángulo ni la niebla. */
let cajaNieblaMemo = { k: '', n: -1, v: null as number[] | null };
function cajaNiebla(cx0: number, cy0: number, cx1: number, cy1: number): number[] | null {
  if ((cx1 - cx0) * (cy1 - cy0) > 40000) return [cx0, cy0, cx1, cy1];
  const k = `${cx0},${cy0},${cx1},${cy1}`;
  if (cajaNieblaMemo.k === k && cajaNieblaMemo.n === niebla.size) return cajaNieblaMemo.v;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let cy = Math.max(0, cy0); cy < Math.min(NB.CH, cy1); cy++) for (let cx = Math.max(0, cx0); cx < Math.min(NB.CW, cx1); cx++)
    if (!niebla.has(NB.clave(cx - NB.OFF, cy - NB.OFFN))) { if (cx < x0) x0 = cx; if (cx > x1) x1 = cx; if (cy < y0) y0 = cy; if (cy > y1) y1 = cy; }
  const v = x1 < x0 ? null : [x0, y0, x1, y1];
  cajaNieblaMemo = { k, n: niebla.size, v };
  return v;
}
function pintarNiebla(g: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, W: number, H: number, alfa: number) {
  if (!estado.ciudad) return;
  g.save();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.globalAlpha = alfa;
  // un borde de una zona más, para que el suavizado no deje costuras al llegar al filo de la máscara
  const sx = (x0 - M.X_MIN) / NB.CELDA, sy = (y0 - M.Y_MIN) / NB.CELDA, sw = w / NB.CELDA, sh = h / NB.CELDA;
  const ax = Math.max(0, sx), ay = Math.max(0, sy), bx = Math.min(NB.CW, sx + sw), by = Math.min(NB.CH, sy + sh);
  // v0.99.49 (rendimiento): si todo lo que se ve ya está descubierto, no hay niebla que pintar (pintarla a pantalla completa
  // era lo que más costaba con la cámara cerca). Y en la vista grande, suavizado normal en vez de «alta calidad».
  let [qx0, qy0, qx1, qy1] = [ax, ay, bx, by];
  if (g === ctx) {
    const caja = cajaNiebla(Math.floor(ax) - 1, Math.floor(ay) - 1, Math.ceil(bx) + 1, Math.ceil(by) + 1);
    if (!caja) { g.restore(); return; }
    // solo el trozo con niebla (más una celda de borde para el suavizado)
    qx0 = Math.max(ax, caja[0] - 1); qy0 = Math.max(ay, caja[1] - 1); qx1 = Math.min(bx, caja[2] + 2); qy1 = Math.min(by, caja[3] + 2);
    g.imageSmoothingQuality = 'low';
  }
  if (qx1 > qx0 && qy1 > qy0) g.drawImage(mascara, qx0, qy0, qx1 - qx0, qy1 - qy0, ((qx0 - sx) / sw) * W, ((qy0 - sy) / sh) * H, ((qx1 - qx0) / sw) * W, ((qy1 - qy0) / sh) * H);
  g.restore();
}

// ---------------- Minimapa ----------------
const mini = $<HTMLCanvasElement>('minimapa');
const mctx = mini.getContext('2d')!;
/** El minimapa enseña los alrededores de la cámara (el mundo entero no cabe: es enorme). */
const MINI_LADO = 2400; // casillas que abarca
function ventanaMini() {
  const L = Math.min(MINI_LADO, M.ANCHO_TOTAL);
  const x0 = Math.max(M.X_MIN, Math.min(M.ANCHO - L, cam.x - L / 2)), y0 = Math.max(M.Y_MIN, Math.min(M.ALTO - L, cam.y - L / 2));
  return { x0, y0, L };
}
mini.addEventListener('pointerdown', (e) => {
  const r = mini.getBoundingClientRect(), v = ventanaMini();
  e.stopPropagation();
  const mx = v.x0 + ((e.clientX - r.left) / r.width) * v.L, my = v.y0 + ((e.clientY - r.top) / r.height) * v.L;
  if (eligiendoSitio && !estado.ciudad) { ponerSitio(mx, my); cam.x = mx; cam.y = my; return; }
  if (!camaraLibre()) return;
  cam.x = mx;
  cam.y = my;
  e.stopPropagation();
});
function dibujarMinimapa() {
  const v = ventanaMini(), P = M.ANCHO_TOTAL / vista.width;
  mctx.imageSmoothingEnabled = false;
  mctx.drawImage(vista, (v.x0 - M.X_MIN) / P, (v.y0 - M.Y_MIN) / P, v.L / P, v.L / P, 0, 0, mini.width, mini.height);
  pintarNiebla(mctx, v.x0, v.y0, v.L, v.L, mini.width, mini.height, 0.82);
  const kx = mini.width / v.L, ky = mini.height / v.L;
  mctx.save();
  mctx.translate(-v.x0 * kx, -v.y0 * ky);
  const w = (cam.W / cam.s) * kx, h = (cam.H / cam.s) * ky;
  mctx.strokeStyle = '#fff3c4';
  mctx.lineWidth = 1.5;
  mctx.strokeRect(cam.x * kx - w / 2, cam.y * ky - h / 2, Math.max(3, w), Math.max(3, h));
  mctx.fillStyle = '#6fb4f0';
  for (const v of todasVecinas()) mctx.fillRect(v.x * kx - 2, v.y * ky - 2, 4, 4);
  for (const k of Object.keys(estado.minas.alertas)) { const b = estado.eco.edificios.find((x) => x.id === +k); if (b) { mctx.fillStyle = Math.floor(performance.now() / 400) % 2 ? '#ff2a2a' : '#ffd0d0'; mctx.beginPath(); mctx.arc(b.x * kx, b.y * ky, 5, 0, 7); mctx.fill(); } }
  { const lg = lugarCampana(); if (lg && lg.x > v.x0 && lg.x < v.x0 + v.L && lg.y > v.y0 && lg.y < v.y0 + v.L) { mctx.fillStyle = '#000'; mctx.fillRect(lg.x * kx - 4, lg.y * ky - 4, 8, 8); mctx.fillStyle = Math.floor(performance.now() / 500) % 2 ? '#ffd84a' : '#fff6c0'; mctx.fillRect(lg.x * kx - 3, lg.y * ky - 3, 6, 6); } }
  for (const f of fortalezas()) if (DS.sabe(estado.descubierto, f.clave) && f.x > v.x0 && f.x < v.x0 + v.L && f.y > v.y0 && f.y < v.y0 + v.L) { const caida = estado.clanesCaidos.includes(f.clan); mctx.fillStyle = '#000'; mctx.fillRect(f.x * kx - 3.5, f.y * ky - 3.5, 7, 7); mctx.fillStyle = caida ? '#777' : HO.CLANES[f.ci].color; mctx.fillRect(f.x * kx - 2.5, f.y * ky - 2.5, 5, 5); }
  for (const z of mazmorrasConocidasLista()) if (z.x > v.x0 && z.x < v.x0 + v.L && z.y > v.y0 && z.y < v.y0 + v.L && v.L < 6000) { mctx.fillStyle = '#111'; mctx.fillRect(z.x * kx - 2.5, z.y * ky - 2.5, 5, 5); mctx.fillStyle = '#e8a04a'; mctx.fillRect(z.x * kx - 1.5, z.y * ky - 1.5, 3, 3); }
  if (v.x0 + v.L > M.ANCHO_VIEJO) for (const y of Z4.yacimientosEn(v.x0, v.y0, v.x0 + v.L, v.y0 + v.L, M.tipoEn)) if (visto(y.x, y.y)) { mctx.fillStyle = '#111'; mctx.fillRect(y.x * kx - 3, y.y * ky - 3, 6, 6); mctx.fillStyle = Z4.estadoYac(estado.z4, y) === 'hecho' ? '#7a7a7a' : '#7fe0ff'; mctx.fillRect(y.x * kx - 2, y.y * ky - 2, 4, 4); } // v0.99.149: yacimientos de los Antiguos
  for (const c of cuevasConocidasLista()) if (c.x > v.x0 && c.x < v.x0 + v.L && c.y > v.y0 && c.y < v.y0 + v.L && v.L < 6000) { mctx.fillStyle = '#111'; mctx.fillRect(c.x * kx - 2, c.y * ky - 2, 4, 4); mctx.fillStyle = '#c8b8f0'; mctx.fillRect(c.x * kx - 1, c.y * ky - 1, 2, 2); }
  for (const y of yacimientosConocidos()) if (y.x > v.x0 && y.x < v.x0 + v.L && y.y > v.y0 && y.y < v.y0 + v.L && v.L < 6000) { mctx.fillStyle = MN.INFO[y.kind].color; mctx.fillRect(y.x * kx - 1.5, y.y * ky - 1.5, 3, 3); }
  for (const d of imperiosConocidos()) { const cp = IM.capital(d); if (visto(cp.x, cp.y) && cp.x > v.x0 && cp.x < v.x0 + v.L && cp.y > v.y0 && cp.y < v.y0 + v.L) { mctx.fillStyle = '#10141a'; mctx.fillRect(cp.x * kx - 4, cp.y * ky - 4, 8, 8); mctx.fillStyle = d.color; mctx.fillRect(cp.x * kx - 3, cp.y * ky - 3, 6, 6); } }
  { const l = lugarFlecha(); if (l) { if (l.x > v.x0 && l.x < v.x0 + v.L && l.y > v.y0 && l.y < v.y0 + v.L) { mctx.fillStyle = '#1c1c22'; mctx.fillRect(l.x * kx - 4, l.y * ky - 4, 9, 9); mctx.fillStyle = '#ffd24a'; mctx.fillRect(l.x * kx - 3, l.y * ky - 3, 7, 7); } } } // v0.99.117
  mctx.fillStyle = '#9cd8ff';
  for (const o of red.lista()) if (visto(o.vx, o.vy)) mctx.fillRect(o.vx * kx - 2, o.vy * ky - 2, 5, 5);
  mctx.fillStyle = '#c87a3a'; for (const x of estado.eco.expediciones ?? []) { const p = EX.posicion(x); mctx.fillRect(p.x * kx - 2, p.y * ky - 2, 4, 4); } // v0.80: expediciones mineras
  mctx.fillStyle = '#f2c230'; // v0.45: caravanas que vienen a tu ciudad
  for (const v of estado.transporte.envios) { const p = TR.posicion(v); mctx.fillRect(p.x * kx - 1.5, p.y * ky - 1.5, 3, 3); }
  if (E.eraDe(estado.eco) >= 5 || E.tiene(estado.eco, 'faro') || E.tiene(estado.eco, 'observatorio')) for (const z of ET.santuariosEn(v.x0, v.y0, v.x0 + v.L, v.y0 + v.L, M.tipoEn)) if ((estado.mil.arrasados[z.clave] ?? 0) <= Date.now()) { mctx.fillStyle = '#1a2a4a'; mctx.fillRect(z.x * kx - 3, z.y * ky - 3, 6, 6); mctx.fillStyle = '#7fe0ff'; mctx.fillRect(z.x * kx - 2, z.y * ky - 2, 4, 4); }
  if (TC.tiene(estado.eco, 'brujula') || E.tiene(estado.eco, 'faro') || E.tiene(estado.eco, 'observatorio')) for (const t of MAR.tesorosEn(v.x0, v.y0, v.x0 + v.L, v.y0 + v.L, M.tipoEn)) if ((estado.mil.arrasados[t.clave] ?? 0) <= Date.now()) { mctx.fillStyle = '#1c1c22'; mctx.fillRect(t.x * kx - 2, t.y * ky - 2, 5, 5); mctx.fillStyle = '#f2c230'; mctx.fillRect(t.x * kx - 1, t.y * ky - 1, 3, 3); }
  if (TC.tiene(estado.eco, 'brujula') || E.tiene(estado.eco, 'faro')) for (const z of zonasCtrl.values()) { // v0.87: comarcas controladas o en disputa
    if (!z.bando && !z.disputa) continue;
    const [a, b] = z.zona.split(',').map(Number), L = ZN.LADO;
    mctx.fillStyle = z.disputa ? 'rgba(240,200,60,0.18)' : z.bando === 'mio' ? 'rgba(95,211,90,0.16)' : 'rgba(224,80,58,0.16)';
    mctx.fillRect(a * L * kx, b * L * ky, L * kx, L * ky);
  }
  for (const m of MV.sitiosEn(v.x0, v.y0, v.x0 + v.L, v.y0 + v.L, transitable, M.escaleraEn)) if (visto(m.x, m.y)) { const em = estadoMaravilla(m.clave); mctx.fillStyle = '#10141a'; mctx.fillRect(m.x * kx - 4, m.y * ky - 4, 8, 8); mctx.fillStyle = em.dueno ? (em.dueno === miBando() ? '#5fd35a' : '#e0503a') : MV.TIPOS[m.tipo].color; mctx.fillRect(m.x * kx - 3, m.y * ky - 3, 6, 6); } // v0.88
  if (TC.tiene(estado.eco, 'brujula') || E.tiene(estado.eco, 'faro')) for (const p of pasosEnMundo(v.x0, v.y0, v.x0 + v.L, v.y0 + v.L, M.escaleraEn, transitable)) { mctx.fillStyle = '#1c1c22'; mctx.fillRect(p.x * kx - 3, p.y * ky - 3, 6, 6); mctx.fillStyle = colorPaso(duenosPasos.get(p.clave)?.dueno); mctx.fillRect(p.x * kx - 2, p.y * ky - 2, 4, 4); }
  if (estado.ciudad) {
    mctx.fillStyle = '#b8322e';
    mctx.fillRect(estado.ciudad.x * kx - 3, estado.ciudad.y * ky - 3, 6, 6);
  }
  for (const u of estado.mil.unidades) {
    mctx.fillStyle = u.bando === 'rey' ? '#ffffff' : u.bando === 'salvaje' ? '#ffb347' : '#ff4a2a';
    mctx.fillRect(u.x * kx - 1, u.y * ky - 1, 2, 2);
  }
  mctx.fillStyle = '#f2c230';
  mctx.strokeStyle = '#2a1c14';
  mctx.beginPath();
  mctx.arc(estado.rey.x * kx, estado.rey.y * ky, 4, 0, Math.PI * 2);
  mctx.fill();
  mctx.stroke();
  mctx.restore();
}

// ---------------- v1.8: rango del soberano y mejoras del castillo ----------------
function controlActual() {
  return KS.controlTerritorio({ poblados: Object.keys(estado.influencia).length, alianzas: IM.IMPERIOS.filter((d) => estado.imperios[d.id]?.pacto === 'alianza').length, colonias: estado.eco.edificios.filter((b) => b.tipo === 'colonia' && b.obra <= 0).length });
}
let skinT = 0, skinV = 5;
/** Aspecto del soberano (se recalcula una vez por segundo). */
function skinRey() { const t = performance.now(); if (t - skinT > 1000) { skinT = t; skinV = estado.ciudad ? rangoRey().skin : 0; } return skinV; }
function rangoRey() { const c = estado.ciudad; return KS.rangoDe(c?.nivel ?? 1, E.eraDe(estado.eco), controlActual()); }
/** Lista de lo que pide la siguiente mejora del castillo, con ✔ / ✘. */
function requisitosCastilloHtml(c: Ciudad) {
  const sig = E.CASTILLO[c.nivel], eco = estado.eco;
  if (!sig) return '';
  const items: [boolean, string][] = [];
  if (sig.era > 1) items.push([sig.era <= E.eraDe(eco), `Estar en la ${E.ERAS[sig.era - 1].nombre}`]);
  const casas = eco.edificios.filter((b) => b.tipo === 'casa' && b.obra <= 0).length;
  if (sig.req?.casas) items.push([casas >= sig.req.casas, `${sig.req.casas} casas (tienes ${casas})`]);
  for (const t of sig.req?.ed ?? []) items.push([eco.edificios.some((b) => b.tipo === t && b.obra <= 0), E.DEF[t].nombre]);
  return `<div class="req-cast">${items.map(([ok, t]) => `<span class="${ok ? 'ok' : 'no'}">${ok ? '✔' : '✘'} ${t}</span>`).join('')}</div>`;
}
// ---------------- v0.92: OFRENDAS DEL CASTILLO ----------------
/** Especies que hay ahora en tus granjas terminadas. */
function especiesGranja(): Set<string> {
  const era = E.eraDe(estado.eco), s = new Set<string>();
  for (const b of estado.eco.edificios) if (b.tipo === 'granja' && E.activo(b) && b.colonia === undefined) for (const id of FA.animalesDe(b.id, b.nivel, era)) s.add(id);
  return s;
}
const faltaOfrenda = (c: Ciudad) => OFR.falta(c.nivel + 1, estado.equipo);
/** Al cazar o recoger: suma piezas de esa especie al registro del reino (para la armería y el recetario). */
function registrar(tipo: 'fauna' | 'plantas', id: string, nombre: string, n = 1) {
  const primera = RG.sumar(estado.registro, tipo, id, n);
  if (tipo === 'fauna') { const p = ARM.piezasQuePiden(id as FA.IdFauna).find((x) => !(estado.reino.forjadas ?? []).includes(x.id)); if (p && primera) avisar(`🗡 Trofeo de ${nombre.toLowerCase()}: lo pide «${p.nombre}» de la armería del Rey (Y).`, 'bien'); }
  else { const r = RR.recetasQuePiden(id).find((x) => !(estado.eco.recetario ?? []).includes(x.id)); if (primera && r) avisar(`📖 Muestra de ${nombre.toLowerCase()}: la pide «${r.nombre}» del recetario (mochila).`, 'bien'); }
  firmaMochila = '';
  firmaPanel = ''; firmaRey = '';
}
const donde = (ts: number[]) => [...new Set(ts.map((t) => M.NOMBRE_TIPO[t]).filter(Boolean))].slice(0, 3).join(', ').toLowerCase();
/** Los minerales que pide la ofrenda del siguiente nivel, con lo que ya tienes. */
function ofrendaHtml(c: Ciudad) {
  const nivel = c.nivel + 1, o = OFR.OFRENDAS[nivel];
  if (!o) return '';
  const eq = estado.equipo, n = OFR.cuentaFalta(faltaOfrenda(c));
  const mins = o.minerales.map(([id, q]) => { const t = MI.tiene(eq, id), ok = t >= q, m = MI.MINERALES[id]; return `<span class="${ok ? 'ok' : 'no'}" title="${MI.NOMBRE_TIER[m.tier]} · se pica con ${MI.PICOS[m.tier].nombre.toLowerCase()}${m.tier >= 7 ? ' · solo en cuevas' : ''}">${ok ? '✔' : '✘'} ${imgMineral(id)} ${m.nombre} ${Math.min(t, q)}/${q}</span>`; }).join('');
  return `<div class="dato" style="margin-top:6px">📜 <b>Ofrenda de minerales para el nivel ${nivel}</b> ${n ? `<span style="color:#ffb48a">(faltan ${n})</span>` : '<span style="color:#8fe08a">(¡completa!)</span>'}</div>
    <p class="nota">Pícalos con el Rey (E junto a una veta) o sácalos con minas y expediciones. Se entregan al mejorar el castillo.</p>
    <div class="req-cast">${mins}</div>${confinCastilloHtml(nivel)}`;
}
/** v0.99.15: los niveles 13-15 del castillo piden materiales de las Tierras Reinadas. */
function confinCastilloHtml(nivel: number) {
  const pc = IG.pideCastillo(nivel), eco = estado.eco;
  if (!Object.keys(pc).length) return '';
  return `<div class="dato" style="margin-top:6px">⚙ <b>Materiales del Confín</b> <span class="nota">(saqueando los Reinos del Confín, al este)</span></div><div class="req-cast">${(Object.entries(pc) as [IG.IdMat, number][]).map(([m, n]) => { const t = IG.cuantos(eco, m), ok = t >= n; return `<span class="${ok ? 'ok' : 'no'}" title="${IG.MATERIALES[m].de}">${ok ? '✔' : '✘'} ${IG.MATERIALES[m].icono} ${IG.MATERIALES[m].nombre} ${Math.min(t, n)}/${n}</span>`; }).join('')}</div>`;
}

// ---------------- Fundar ciudad ----------------
/** Modo «Elegir sitio»: sin ciudad no hay Rey. Se mira el mapa libremente y se coloca el castillo con una vista previa
 *  (✔ verde = vale, ✖ rojo = no vale). Hasta confirmar, el Rey no existe en el mundo. */
let eligiendoSitio = false;
/** Casilla de abajo en el centro del castillo (como siempre) y si el jugador ya la fijó con un clic/toque. */
let sitio: { tx: number; ty: number; fijo: boolean } | null = null;
function elegirSitio(on?: boolean) {
  if (estado.ciudad) { eligiendoSitio = false; sitio = null; actualizarBotones(); return; }
  eligiendoSitio = on ?? !eligiendoSitio;
  if (eligiendoSitio) {
    estado.modo = 'aerea';
    zoomObjetivo = 20;
    sitio = { tx: Math.floor(cam.x), ty: Math.floor(cam.y), fijo: false };
    avisar(TACTIL ? 'Toca el mapa donde quieras tu castillo. Verás una vista previa: ✔ verde vale, ✖ rojo no.' : 'Mueve el ratón y haz clic donde quieras tu castillo: ✔ verde vale, ✖ rojo no. Rueda para el zoom.');
  } else sitio = null;
  actualizarBotones();
}
/** Fija el castillo en el punto tocado (sin saltar a otro sitio: la vista previa dice si vale). */
function ponerSitio(x: number, y: number) {
  sitio = { tx: Math.floor(x), ty: Math.floor(y), fijo: true };
  A.sonar('clic');
  pintarColocarCastillo();
}
/** Busca el sitio válido más cercano a la cámara (en espiral) y lo deja fijado para confirmar. */
function buscarSitioLibre() {
  if (estado.ciudad) return;
  const cx = Math.floor(cam.x), cy = Math.floor(cam.y), vec = todasVecinas();
  for (let r = 0; r <= 1400; r += 12) {
    const n = Math.max(1, Math.round((2 * Math.PI * r) / 12));
    for (let a = 0; a < n; a++) {
      const tx = Math.floor(cx + Math.cos((a / n) * Math.PI * 2) * r), ty = Math.floor(cy + Math.sin((a / n) * Math.PI * 2) * r);
      if (tx < 40 || ty < 40 || tx > M.ANCHO - 40 || ty > M.ALTO - 40) continue;
      if (V.ciudadDemasiadoCerca(tx + 0.5, ty - 0.5, vec, miUid())) continue;
      if (motivoSitio(tx, ty)) continue;
      sitio = { tx, ty, fijo: true }; cam.x = tx + 0.5; cam.y = ty; zoomObjetivo = Math.max(zoomObjetivo, 18); A.sonar('clic');
      avisar(r > 40 ? `Sitio libre a unas ${Math.round(r)} casillas de donde mirabas. Puedes moverlo tocando otro punto.` : 'Sitio válido aquí mismo.');
      pintarColocarCastillo();
      return;
    }
  }
  avisar('No encuentro un sitio libre cerca: prueba a mover la cámara a otro continente.', 'mal');
}
/** v0.99.131: ciudad NPC (de un imperio o de un reino) cuya zona protegida (muralla, arrabales y campos) está a menos de
 *  `margen` casillas de (x, y). Ahí no se funda ciudad ni colonia ni se construye nada. */
function ciudadNpcEn(x: number, y: number, margen = 0): { nombre: string; dist: number; zona: number } | null {
  for (const d of IM.IMPERIOS) for (const p of IM.poblados(d)) {
    const z = CN.zona(p.capital ? 'capital' : 'aldea') + margen; if (Math.abs(p.x - x) > z || Math.abs(p.y - y) > z) continue;
    const dist = Math.hypot(p.x - x, p.y - y); if (dist < z) return { nombre: p.nombre, dist, zona: z };
  }
  if (x > M.ANCHO_VIEJO - 80) { const m = 40 + margen; for (const q of RN.ciudadesEn(x - m, y - m, x + m, y + m)) { const z = CN.zona(q.rango) + margen, dist = Math.hypot(q.x - x, q.y - y); if (dist < z) return { nombre: q.nombre, dist, zona: z }; } }
  return null;
}
const FUNDABLE = new Set<number>([T.PRADERA, T.SABANA, T.BOSQUE, T.COLINA, T.DESIERTO, T.TUNDRA, T.SELVA, T.ARENA, T.VOLCAN, T.TAIGA, T.ESTEPA, T.TIERRAS_ROJAS]);
/** ¿Se puede fundar con la casilla (tx, ty) como centro-abajo del castillo? */
function motivoSitio(tx: number, ty: number): string | null {
  if (estado.ciudad) return 'Ya eres rey de ' + estado.ciudad.nombre + '.';
  if (M.enPoniente(tx)) return 'Este es el Mar del Poniente: islas sin ley. Tu ciudad principal tiene que estar en el continente (puedes poner colonias en las islas vírgenes).'; // v0.99.16
  if (M.enNorte(ty)) return 'Este es el continente helado del norte: aquí no se puede vivir. Tu ciudad principal tiene que estar en el continente.'; // v0.99.149
  if (M.enReinadas(tx)) return 'Estas son las Tierras Reinadas: ya tienen dueño. Tu ciudad principal tiene que estar al oeste del Estrecho del Confín.'; // v0.99.13
  for (let j = -2; j <= 1; j++)
    for (let i = -1; i <= 1; i++)
      if (!FUNDABLE.has(M.tipoEn(tx + i, ty + j))) return 'Terreno no apto: busca suelo firme y llano, lejos del agua y las cumbres.';
  { const n = ciudadNpcEn(tx + 0.5, ty - 0.5, 30); if (n) return `Demasiado cerca de ${n.nombre}: sus murallas y sus campos tienen dueño (faltan ${Math.ceil(n.zona - n.dist)} casillas).`; } // v0.99.131
  const otra = V.ciudadDemasiadoCerca(tx + 0.5, ty - 0.5, todasVecinas(), miUid());
  if (otra) {
    const falta = Math.ceil(V.DIST_MIN - Math.hypot(otra.x - (tx + 0.5), otra.y - (ty - 0.5)));
    return `Demasiado cerca de ${otra.nombre} (Rey ${otra.jugador}): faltan ${falta} casillas.`;
  }
  return null;
}
const motivoNoFundable = (): string | null => (sitio ? motivoSitio(sitio.tx, sitio.ty) : 'Elige primero dónde colocar el castillo.');
function pintarColocarCastillo() {
  const el = $('colocar-castillo');
  const on = eligiendoSitio && !estado.ciudad && !enInicio;
  el.hidden = !on;
  document.body.classList.toggle('colocando-castillo', on);
  if (!on || !sitio) return;
  const no = motivoSitio(sitio.tx, sitio.ty);
  $('cc-texto').innerHTML = !sitio.fijo ? (TACTIL ? 'Toca el mapa para colocar el castillo' : 'Haz clic donde quieras tu castillo') : no ? `<b class="mal">✖ ${no}</b>` : '<b class="bien">✔ Sitio válido</b>. Pulsa ✔ para confirmar.';
  $<HTMLButtonElement>('cc-ok').disabled = !sitio.fijo || !!no;
}
/** El bioma principal (el terreno de tierra firme más abundante) alrededor del sitio. */
function biomaSitio(cx: number, cy: number): string {
  const cuenta = new Map<number, number>(), R = E.CASTILLO[0].radio;
  for (let j = -R; j <= R; j += 2) for (let i = -R; i <= R; i += 2) {
    if (Math.hypot(i, j) > R) continue;
    const t = M.tipoEn(cx + i, cy + j);
    if (M.esAgua(t) || t === T.ACANTILADO || t === T.ESCALERA) continue;
    cuenta.set(t, (cuenta.get(t) ?? 0) + 1);
  }
  const t = [...cuenta.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? M.tipoEn(cx, cy);
  return M.NOMBRE_TIPO[t] ?? '—';
}
async function abrirFundar() {
  if (N.nubeConfigurada && performance.now() - vecinasT > 3000) await refrescarVecinas();
  const no = motivoNoFundable();
  if (no) return avisar(no);
  // v0.99.4: al elegir dónde vivir solo se ve el bioma: descubrir lo que hay alrededor es parte del juego
  $('dlg-lugar').innerHTML = `<span class="valoracion"><span>Bioma</span><b>${biomaSitio(sitio!.tx, sitio!.ty)}</b></span>`;
  $('dlg-fundar').hidden = false;
  const inp = $<HTMLInputElement>('nombre-ciudad');
  inp.focus();
  inp.select();
}
function cerrarFundar() {
  $('dlg-fundar').hidden = true;
  (document.activeElement as HTMLElement | null)?.blur();
}
let fundando = false;
async function confirmarFundar(): Promise<boolean> {
  if (fundando) return false;
  if (motivoNoFundable()) { cerrarFundar(); return false; }
  const nombre = $<HTMLInputElement>('nombre-ciudad').value.trim() || 'Nueva Corona';
  if (nombreOfensivo(nombre)) { avisar('Ese nombre de ciudad no está permitido: elige otro.', 'mal'); return false; }
  const antes = { ciudad: estado.ciudad, eco: estado.eco, mil: estado.mil };
  const fs = sitio!;
  estado.ciudad = { nombre, x: fs.tx + 0.5, y: fs.ty - 0.5, radio: E.CASTILLO[0].radio, nivel: 1 };
  if (N.cuentaActual()) {
    // el servidor tiene la última palabra: otro jugador puede haber fundado aquí hace un momento
    fundando = true;
    $<HTMLButtonElement>('b-confirmar').disabled = true;
    const r = await publicarMiCiudad();
    fundando = false;
    $<HTMLButtonElement>('b-confirmar').disabled = false;
    if (!r.ok) {
      Object.assign(estado, { ciudad: antes.ciudad, eco: antes.eco, mil: antes.mil });
      firmaCiudadPub = '';
      cerrarFundar();
      void refrescarVecinas();
      avisar(r.cerca ? `Demasiado cerca de ${r.cerca}: busca otro sitio.` : `No se pudo fundar: ${r.error}`);
      return false;
    }
  }
  estado.eco = E.nuevaEconomia();
  estado.mil = C.nuevoCombate();
  sincronizarEstablo();
  // el Rey aparece por fin: a la puerta del castillo
  estado.rey.x = fs.tx + 0.5; estado.rey.y = fs.ty + (M.VELOCIDAD[M.tipoEn(fs.tx, fs.ty + 2)] > 0 ? 2.5 : 1.5); estado.rey.dir = 0; estado.rey.moviendo = false;
  sitio = null;
  cam.x = estado.ciudad.x; cam.y = estado.ciudad.y + 1; zoomObjetivo = Math.max(zoomObjetivo, 7);
  pintarColocarCastillo();
  cerrarFundar();
  guardar();
  guardarNubePronto();
  actualizarBotones();
  A.sonar('victoria');
  eligiendoSitio = false;
  estado.dip.fundada = Date.now();
  anotarCronica('fundacion', nombre);
  avisar(`¡Larga vida al Rey de ${nombre}! Pulsa B para construir.`);
  return true;
}
$('b-cancelar').onclick = cerrarFundar;
$('b-confirmar').onclick = confirmarFundar;
$('b-fundar').onclick = () => abrirFundar();
$('cc-ok').onclick = () => { void abrirFundar(); };
$('cc-no').onclick = () => elegirSitio(false);
$('cc-buscar').onclick = () => buscarSitioLibre();
$('b-elegir').onclick = () => elegirSitio();
$('b-rey').onclick = irAlRey;
$('b-vista').onclick = () => cambiarModo();
$('b-construir').onclick = alternarMenu;

/** Aviso flotante. tipo: 'bien' (logro), 'mal' (problema) o normal; se deduce del texto si no se dice. */
const TACTIL = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
/** En móvil no hay teclado: cambia «pulsa E» por «toca el botón de acción», etc. */
const paraTactil = (t: string) => !TACTIL ? t : t
  .replace(/¿Perdido\? Pulsa H o el botón \?/, '¿Perdido? Toca el botón ?')
  .replace(/\s*\((?:E|Espacio|[A-Z])\)(?=\W|$)/g, '')
  .replace(/[Pp]ulsa(?:r)? (?:la tecla )?E\b/g, 'toca el botón de acción')
  .replace(/[Pp]ulsa(?:r)? (?:la tecla )?([A-Z])\b(?! de)/g, 'usa su botón en pantalla');
function avisar(t: string, tipo?: 'bien' | 'mal' | '') {
  t = paraTactil(t);
  const caja = $('aviso');
  if (tipo === undefined) {
    if (/^[✓✔]/.test(t)) { tipo = 'bien'; t = t.replace(/^[✓✔]\s*/, ''); }
    else if (/rechazad|arrasad|victori|capturad/i.test(t)) tipo = 'bien';
    else if (/^¡/.test(t) && !/horda|ataca|caído|derrot/i.test(t)) tipo = 'bien';
    else if (/^(No |Necesitas|Demasiado|Aquí no|Primero|Nada que)|horda|caído|cayó|saque/i.test(t)) tipo = 'mal';
    else tipo = '';
  }
  // no repetir el mismo aviso si ya está en pantalla
  for (const v of caja.children) if (v.textContent === t && !v.classList.contains('fuera')) return;
  const el = document.createElement('div');
  el.className = 'toast ' + tipo;
  el.textContent = t;
  caja.appendChild(el);
  while (caja.children.length > 3) caja.firstElementChild!.remove();
  const dura = Math.min(7000, 2600 + t.length * 45);
  setTimeout(() => el.classList.add('fuera'), dura);
  setTimeout(() => el.remove(), dura + 450);
}
/** Progreso del jugador (lo que leen los desbloqueos de interfaz). */
function progresoUI(): DB.Progreso {
  const eco = estado.eco, c = estado.ciudad;
  return { ciudad: !!c, nivelCiudad: c ? E.tierCastillo(c.nivel) : 1, edificios: eco.edificios.filter((b) => b.obra <= 0).length, casas: eco.edificios.filter((b) => b.tipo === 'casa').length, poblacion: eco.poblacion, era: E.eraDe(eco), nivelRey: H.nivelDe(estado.reino.xp), soldados: estado.mil.unidades.filter((u) => u.bando === 'rey').length, imperiosVistos: Object.keys(estado.descubierto).filter((k) => k.startsWith('i:')).length, items: Object.values(estado.mochila).reduce((a, n) => a + (n ?? 0), 0), enLinea: red.enLinea, minerales: Object.keys(estado.equipo.vistos ?? {}).length };
}
const nuevoHasta: Record<string, number> = {};
document.getElementById('acciones')?.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button.nuevo'); if (!b) return;
  b.classList.remove('nuevo'); for (const k of Object.keys(nuevoHasta)) delete nuevoHasta[k];
});
const ahoraNuevo = (p: string) => (nuevoHasta[p] ?? 0) > Date.now();
function bloqueada(p: DB.IdPieza): boolean {
  if (estado.desbloqueado[p]) return false;
  avisar(`🔒 ${DB.PIEZAS[p].nombre}: ${DB.PIEZAS[p].falta}.`, '');
  return true;
}
let desbT = 0, migrarDesb = false;
function revisarPiezasUI(dt: number) {
  desbT -= dt; if (desbT > 0) return; desbT = 1;
  const nv = DB.nuevas(estado.desbloqueado, progresoUI());
  if (migrarDesb) { migrarDesb = false; for (const i of nv) estado.desbloqueado[i] = 1; actualizarBotones(); return; }
  const ya = Date.now(), cad = Object.keys(nuevoHasta).filter((k) => nuevoHasta[k] <= ya);
  if (cad.length) { for (const k of cad) delete nuevoHasta[k]; actualizarBotones(); }
  if (!nv.length) return;
  for (const i of nv) { estado.desbloqueado[i] = 1; nuevoHasta[i] = Date.now() + 45000; if (i !== 'minimapa' && i !== 'guia_mina') avisar(`🔓 Nuevo: ${DB.PIEZAS[i].icono} ${DB.PIEZAS[i].nombre} — ${DB.PIEZAS[i].pista}`, 'bien'); }
  if (nv.length) A.sonar('terminado', 0.6);
  actualizarBotones(); guardar();
}
function actualizarBotones() {
  const c = estado.ciudad;
  barraTrazo();
  document.body.classList.toggle('sin-castillo', !c);
  document.body.classList.toggle('m-rey', estado.modo === 'rey');
  document.body.classList.toggle('m-aerea', estado.modo === 'aerea');
  $('b-vista').querySelector('span')!.textContent = estado.modo === 'rey' ? 'Ciudad y defensa' : 'Modo Rey (RPG)';
  $('b-vista').classList.toggle('activo', estado.modo === 'aerea');
  $('b-fundar').hidden = true;
  pintarColocarCastillo();
  $('b-elegir').hidden = !!c;
  $('b-elegir').classList.toggle('activo', eligiendoSitio);
  const ab = (id: string, p: DB.IdPieza) => { const b = $(id); b.hidden = !estado.desbloqueado[p]; b.classList.toggle('nuevo', !!estado.desbloqueado[p] && ahoraNuevo(p)); };
  $('b-ciudad').hidden = !c;
  ab('b-construir', 'construir'); ab('b-caminos', 'caminos'); ab('b-orden', 'orden'); ab('b-mochila', 'mochila'); ab('b-ciudadania', 'ciudadanos'); ab('b-corona', 'rey'); ab('b-arbol', 'rey'); ab('b-imperios', 'imperios'); ab('b-reinos', 'reinos'); ab('b-vista', 'vista');
  $('mapa-caja').classList.toggle('oculto-prog', !estado.desbloqueado.minimapa);
  $('b-construir').classList.toggle('activo', !$('menu-construir').hidden);
  $('b-caminos').classList.toggle('activo', pintandoCamino);
  $('b-orden').querySelector('span')!.textContent = estado.mil.unidades.some((u) => u.orden) ? 'Tropas: con órdenes' : estado.mil.orden === 'seguir' ? 'Tropas: te siguen' : 'Tropas: defienden';
  $('b-tactico').hidden = $('b-orden').hidden;
  $('b-mando').hidden = $('b-orden').hidden;
  $('b-mando').classList.toggle('activo', moviendoCompania !== null);
  $('b-tactico').classList.toggle('activo', tactico);
  $('recursos').hidden = !c;
  $('horda').hidden = !c;
  $('nombre-reino').innerHTML = c ? `${esc(c.nombre)}<small>nivel ${c.nivel} · ${E.ERAS[E.eraDe(estado.eco) - 1].nombre}</small>` : 'Sin reino';
}
/** Iconos pixel art de la barra de acciones (se hacen una vez, tras crear los sprites). */
function iconosAcciones() {
  const pon = (id: string, src: string) => { $(id).querySelector('img')!.src = src; };
  pon('b-fundar', spriteCastillo[4].toDataURL());
  pon('b-elegir', spriteCastillo[0].toDataURL());
  pon('b-ciudad', spriteCastillo[4].toDataURL());
  pon('b-construir', spriteEd.casa.toDataURL());
  pon('b-orden', spriteU.lancero[0].toDataURL());
  pon('b-tactico', spriteU.espadachin[0].toDataURL());
  pon('b-mando', IN.insignia('capitan', 2).toDataURL());
  pon('b-rey', spritesRey[0][0].toDataURL());
  pon('b-corona', iconoCorona);
  pon('b-arbol', spriteEd.biblioteca.toDataURL());
  pon('b-imperios', spriteCastillo[7].toDataURL());
  pon('b-mochila', iconoCorona);
  pon('b-ciudadania', iconoCorona);
  pon('b-vista', ojo());
  pon('b-reinos', iconoCorona);
  pon('b-caminos', iconoCamino());
  $<HTMLImageElement>('ico-reino').src = iconoCorona;
}
function iconoCamino() {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 16;
  const g = c.getContext('2d')!;
  g.fillStyle = '#5a9a3a'; g.fillRect(0, 0, 16, 16);
  g.fillStyle = '#b8915c'; g.fillRect(5, 0, 6, 16); g.fillRect(0, 9, 16, 5);
  g.fillStyle = '#9a7448'; g.fillRect(7, 3, 1, 1); g.fillRect(9, 11, 1, 1); g.fillRect(3, 11, 1, 1);
  return c.toDataURL();
}
function ojo() {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 16;
  const g = c.getContext('2d')!;
  const f = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  f('#2a1a08', 2, 5, 12, 6); f('#2a1a08', 4, 4, 8, 8); f('#f8efdc', 3, 6, 10, 4); f('#f8efdc', 5, 5, 6, 6);
  f('#3a86c4', 6, 6, 4, 4); f('#10203a', 7, 7, 2, 2); f('#ffffff', 6, 6, 1, 1);
  return c.toDataURL();
}
$('b-ciudad').onclick = () => verCiudad();
$('b-caminos').onclick = () => alternarCaminos();
$('barra-trazo').addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('[data-trazo]');
  if (t) { trazo = t.dataset.trazo as typeof trazo; cancelarPlan(true); barraTrazo(); A.sonar('menu-abrir'); return; }
  if ((e.target as HTMLElement).closest('#bt-ok')) { confirmarPlan(); return; } // v0.99.7
  if ((e.target as HTMLElement).closest('#bt-no')) { cancelarPlan(); return; }
  const di = (e.target as HTMLElement).closest<HTMLElement>('[data-distrito]'); // v0.77: elegir o crear distrito
  if (di) { if (di.dataset.distrito === 'nuevo') { const i = DI.nuevo(estado.eco); if (i >= 0) distritoSel = i; } else distritoSel = +di.dataset.distrito!; barraTrazo(); A.sonar('menu-abrir'); return; }
  const no = (e.target as HTMLElement).closest<HTMLElement>('[data-norma]');
  if (no) { const m = DI.alternarNorma(estado.eco, distritoSel, no.dataset.norma as DI.Norma); if (m) avisar(m, 'mal'); else { A.sonar('menu-abrir'); firmaVial = ''; guardar(); } barraTrazo(); return; }
  const li = (e.target as HTMLElement).closest<HTMLElement>('[data-linea]'); // v0.76: elegir o crear línea
  if (li) { const ls = LN.lineasDe(estado.eco); if (li.dataset.linea === 'nueva') { ls.push([]); lineaSel = ls.length - 1; } else lineaSel = +li.dataset.linea!; firmaVial = ''; barraTrazo(); A.sonar('menu-abrir'); return; }
  if ((e.target as HTMLElement).closest('#bt-salir')) alternarCaminos(false);
});
$('b-espada').addEventListener('pointerdown', (e) => { e.preventDefault(); atacarRey(); });
$('b-hacha').addEventListener('pointerdown', (e) => { e.preventDefault(); hachazo(); });
$('b-orden').onclick = () => cambiarOrden();
$('b-tactico').onclick = () => alternarTactico();
$('b-mando').onclick = () => abrirMando();
$('b-cerrar-mando').onclick = () => { $('dlg-mando').hidden = true; A.sonar('menu-cerrar'); };
$('b-ayuda').onclick = () => abrirAyuda();
const ctxLibro = { descubierto: () => estado.descubierto, sonar: (n: string) => A.sonar(n as never) };
iniciarLibro(ctxLibro);
$('b-libro').onclick = () => abrirLibro(ctxLibro);
$('b-cerrar-ayuda').onclick = () => cerrarAyuda();
$('b-zoom-mas').onclick = () => { zoomObjetivo = Math.min(S_MAX, zoomObjetivo * 1.6); };
$('b-zoom-menos').onclick = () => { zoomObjetivo = Math.max(S_MIN, zoomObjetivo / 1.6); };
function verCiudad() {
  const c = estado.ciudad;
  if (!c) return;
  // en modo Rey solo abre el panel del castillo (la cámara sigue al Rey)
  if (estado.modo === 'aerea') {
    cam.x = c.x; cam.y = c.y;
    if (zoomObjetivo < 12) zoomObjetivo = 24;
  }
  seleccionar('castillo');
}
function abrirAyuda() { $('dlg-ayuda').hidden = false; A.sonar('menu-abrir'); }
function cerrarAyuda() { $('dlg-ayuda').hidden = true; }

// ---------------- Construcción ----------------
interface Rect { x: number; y: number; w: number; h: number }
const rectCastillo = (c: Ciudad): Rect => rectDeCastillo(c.x, c.y, c.tam ?? c.nivel); // v0.99.22: crece con cada nivel
/** v0.99.22: lo que estorba para que el castillo crezca al tamaño `tam` (edificios y muros dentro de su nueva huella). */
function estorbanCastillo(c: Ciudad, tam: number) {
  const r = rectDeCastillo(c.x, c.y, tam), puerta = { x: r.x, y: r.y + r.h, w: r.w, h: 1 };
  const eds = estado.eco.edificios.filter((b) => (solapan(rectEd(b), r) || solapan(rectEd(b), puerta)) && b.tipo !== 'muralla');
  const muros = (estado.eco.muros ?? []).filter((m) => { const [x, y] = K.deClave(m.k); return solapan({ x, y, w: 1, h: 1 }, r); }).length;
  return { eds, muros };
}
/** Tamaño más grande (≤ nivel) que cabe sin pisar nada: para partidas de antes de v0.99.22. */
function tamQueCabe(c: Ciudad) { for (let t = c.nivel; t > 1; t--) { const e = estorbanCastillo(c, t); if (!e.eds.length && !e.muros) return t; } return 1; }
const rectEd = (b: { tipo: string; x: number; y: number; rot?: number }): Rect => HU.rectDe(b);
const solapan = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const PROHIBIDO = new Set<number>([T.RIO, T.CUMBRE, T.ESCALERA]);

const EN_COLONIA = new Set<string>(['casa', 'almacen', 'granja', 'aserradero', 'cantera', 'pesqueria', 'plaza', 'fuente', 'parque', 'taberna', 'templo', 'despensa', 'torre', 'mina_yac', 'cochera', 'hospital', 'comisaria', 'bomberos', 'cuartel', 'trampa', 'teatro', 'banos']);
const radioColonia = () => valorEra('colonia', E.eraDe(estado.eco));
/** ¿Está el punto dentro del castillo o (para edificios permitidos) de una colonia? */
/** v0.99.7: ¿en la ciudad principal (donde llegan las calles)? Las colonias y puestos lejanos no necesitan calle. */
const dentroCiudad = (px: number, py: number) => { const c = estado.ciudad; return !!c && Math.hypot(px - c.x, py - c.y) <= c.radio + 2; };
function dentroTerritorio(px: number, py: number, tipo: string): boolean {
  const c = estado.ciudad;
  if (c && Math.hypot(px - c.x, py - c.y) <= c.radio - 0.5) return true;
  if (!EN_COLONIA.has(tipo)) return false;
  const rc = radioColonia();
  return estado.eco.edificios.some((b) => b.tipo === 'colonia' && b.obra <= 0 && Math.hypot(px - (b.x + 1), py - (b.y + 1)) <= rc);
}
function motivoNoColocar(tipo: TipoEd, x: number, y: number, rot = rotNuevo, ignorar = -999): string | null {
  const [fw, fh] = HU.tam({ tipo }, rot);
  for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) if (hayCamino(x + i, y + j)) return 'Ahí hay un camino (quítalo con la herramienta de caminos).';
  for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) if (MU.muroEn(estado.eco, x + i, y + j)) return 'Ahí hay un muro (quítalo con la herramienta de caminos y muros).';
  const c = estado.ciudad;
  if (!c) return 'Primero funda tu ciudad.';
  { const pr = SO.prohibido(estado.sociedad, tipo); if (pr) return pr; }
  if (tipo === 'colonia' || tipo === 'puesto') { const n = ciudadNpcEn(x + fw / 2, y + fh / 2, tipo === 'colonia' ? 14 : 4); if (n) return `Estas tierras son de ${n.nombre}: no puedes fundar ${tipo === 'colonia' ? 'una colonia' : 'un puesto'} en su ciudad ni en sus campos.`; } // v0.99.131 (lo ya construido en tu territorio no se toca)
  const r = rectEd({ tipo, x, y, rot });
  for (let j = 0; j < fh; j++)
    for (let i = 0; i < fw; i++) {
      if (tipo !== 'colonia' && tipo !== 'puesto' && !dentroTerritorio(x + i + 0.5, y + j + 0.5, tipo)) return 'Fuera de tu territorio (el círculo amarillo del castillo o el de una colonia).';
      const t = M.tipoEn(x + i, y + j);
      if (M.VELOCIDAD[t] <= 0 || PROHIBIDO.has(t)) return 'No se puede construir sobre ' + M.NOMBRE_TIPO[t].toLowerCase() + '.';
    }
  if ((tipo === 'puerto' || tipo === 'pesqueria' || tipo === 'astillero') && !MAR.orillaPuerto(x, y, M.tipoEn)) return `${tipo === 'puerto' ? 'El puerto' : tipo === 'astillero' ? 'El astillero' : 'La pesquería'} tiene que tocar el agua (mar, lago o río).`;
  if (tipo === 'colonia') {
    if (Math.hypot(x + 1 - c.x, y + 1 - c.y) < c.radio + 25) return 'Una colonia se funda lejos de tu ciudad (a más de 25 casillas de tu territorio).';
    const isla = M.enPoniente(x) ? M.islaCerca(x, y) : null; // v0.99.16: en el Poniente, solo en islas vírgenes (sin límite de distancia)
    if (isla && isla.isla.tipo !== 'virgen') return `${isla.isla.nombre} no es tierra libre: solo se fundan colonias en las islas vírgenes del Poniente.`;
    if (!isla && Math.hypot(x - c.x, y - c.y) > 400) return 'Demasiado lejos de tu ciudad (máx. 400 casillas).';
    if (estado.eco.edificios.some((b) => b.tipo === 'colonia' && Math.hypot(b.x - x, b.y - y) < 16)) return 'Ya hay una colonia muy cerca.';
    const maxC = E.maxColonias(estado.eco), nC = estado.eco.edificios.filter((b) => b.tipo === 'colonia').length; // v0.99.59
    if (!maxC) return 'Primero construye la Casa de Ultramar en tu ciudad: sin ella no se fundan colonias.';
    if (nC >= maxC) return `Ya tienes ${nC} colonia${nC === 1 ? '' : 's'}: tu Casa de Ultramar no da para más (mejora de era para tener más).`;
    if (Math.hypot(estado.rey.x - (x + 1), estado.rey.y - (y + 1)) > 8 || estado.mil.navegando) return 'El Rey tiene que ir EN PERSONA a fundar la colonia: llévalo hasta aquí (a menos de 8 casillas, en tierra).';
  }
  if (tipo === 'puesto') { // v0.50
    if (Math.hypot(x + 1 - c.x, y + 1 - c.y) < c.radio + 10) return 'El puesto avanzado va fuera de tu territorio (a más de 10 casillas del círculo).';
    if (Math.hypot(x - c.x, y - c.y) > 300) return 'Demasiado lejos de tu ciudad (máx. 300 casillas).';
    const n = estado.eco.edificios.filter((b) => b.tipo === 'puesto').length;
    if (n >= 2 + E.eraDe(estado.eco)) return `Ya tienes ${n} puestos avanzados: el máximo en tu era es ${2 + E.eraDe(estado.eco)}.`;
    if (estado.eco.edificios.some((b) => b.tipo === 'puesto' && Math.hypot(b.x - x, b.y - y) < 20)) return 'Ya hay un puesto avanzado muy cerca.';
  }
  if (tipo === 'mina_yac') { const q = vetaPara(x, y); if (typeof q === 'string') return q; }
  if (solapan(r, rectCastillo(c))) return 'Ocupado por el castillo.';
  if (estado.eco.edificios.some((b) => b.id !== ignorar && solapan(r, rectEd(b)))) return 'Ya hay un edificio ahí.';
  // v0.99.66: la granja y la ganadera traen su parcela (6×4): ni encima de otra parcela, ni de caminos, ni de agua
  { const pn = PA.parcelaDe({ tipo, x, y });
    const o = estado.eco.edificios.find((b) => solapan(pn, PA.parcelaDe(b)) && (PA.tieneParcela(tipo) || PA.tieneParcela(b.tipo)));
    if (o) return PA.tieneParcela(tipo) ? `No cabe: ${tipo === 'granja' ? 'los campos' : 'los corrales'} (2 casillas a cada lado y detrás) pisarían ${E.DEF[o.tipo].nombre.toLowerCase()}.` : `Ahí están los ${o.tipo === 'granja' ? 'campos de la granja' : 'corrales de la granja ganadera'}.`;
    if (PA.tieneParcela(tipo)) for (let j = 0; j < pn.h; j++) for (let i = 0; i < pn.w; i++) {
      const tx = pn.x + i, ty = pn.y + j;
      if (tx >= x && tx < x + 2 && ty >= y && ty < y + 2) continue;
      if (hayCamino(tx, ty) || MU.muroEn(estado.eco, tx, ty)) return `No cabe: ${tipo === 'granja' ? 'los campos' : 'los corrales'} (2 casillas a cada lado y detrás) pisarían un camino o un muro.`;
      const t = M.tipoEn(tx, ty); if (M.VELOCIDAD[t] <= 0 || PROHIBIDO.has(t)) return `No cabe: ${tipo === 'granja' ? 'los campos' : 'los corrales'} necesitan 2 casillas de tierra a cada lado y detrás.`;
    }
    if (solapan(pn, rectCastillo(c))) return 'No cabe: la parcela pisaría el castillo.'; }
  { const rc = rectCastillo(c); if (solapan(r, { x: rc.x, y: rc.y + rc.h, w: rc.w, h: 2 })) return 'Delante de la puerta del castillo hay que dejar paso.'; } // v0.99.7
  if (!CA.PISABLES.has(tipo)) { // v0.99.7: los edificios son sólidos: ninguna puerta puede quedar tapada
    const puerta = HU.puertaRect({ tipo, x, y }, rot);
    if (estado.eco.edificios.some((b) => b.id !== ignorar && !CA.PISABLES.has(b.tipo) && solapan(puerta, rectEd(b)))) return 'La puerta quedaría tapada por otro edificio (deja una casilla libre delante).';
    const tapa = estado.eco.edificios.find((b) => b.id !== ignorar && !CA.PISABLES.has(b.tipo) && solapan(r, HU.puertaRect(b)));
    if (tapa) return `Taparías la puerta de ${E.DEF[tapa.tipo].nombre.toLowerCase()} (deja una casilla libre delante).`;
  }
  if (dentroCiudad(x + 1, y + 1)) { const no = CA.motivoSinCalle(tipo, r, callesUnidas(), rectCastillo(c), todasCalles); if (no) return no; } // v0.99.7: todo edificio, con calle al castillo
  if (!E.puedePagar(estado.eco, E.DEF[tipo].coste)) return 'No tienes recursos suficientes.';
  return null;
}
const anclaDe = (px: number, py: number) => { const [w, h] = colocando ? HU.tam({ tipo: colocando }, rotNuevo) : [2, 2]; return { x: Math.round(px - w / 2), y: Math.round(py - h / 2) }; };
const casillaRaton = () => (raton ? anclaDe(raton.x, raton.y) : null);

/** v0.45: caravanas. Llegan al almacén (o castillo) más cercano a su origen. */
const destinoCaravana = (desde: TR.Punto) => TR.masCercano(OB.bases(estado.eco, estado.ciudad!), desde);
function caravanaHacia(de: string, desde: TR.Punto, carga: TR.Carga) {
  if (!estado.ciudad || TR.vacia(carga)) return null;
  return TR.enviar(estado.transporte, de, desde, destinoCaravana(desde), carga, velCaravanas());
}
const velCaravanas = () => TR.velCaravana(E.eraDe(estado.eco)) * E.velGremio(estado.eco) * E.multCaravanaAerea(estado.eco); // v0.79: dirigibles de carga
const tiempoTexto = (s: number) => (s < 90 ? `${Math.ceil(s)} s` : `${Math.round(s / 60)} min`);
/** El pueblo comercial más cercano (de un imperio que no esté en guerra contigo): de ahí sale el mercader. */
function puebloMercader(): { nombre: string; x: number; y: number } | null {
  const c = estado.ciudad;
  if (!c) return null;
  let m: { nombre: string; x: number; y: number } | null = null, dm = Infinity;
  for (const d of IM.IMPERIOS) {
    if (d.vocacion !== 'comercial' || IM.actitud(d, estado.imperios[d.id]) === 'hostil') continue;
    for (const p of IM.poblados(d)) { const dd = Math.hypot(p.x - c.x, p.y - c.y); if (dd < dm) { dm = dd; m = p; } }
  }
  return m;
}
/** v0.45: el mercado ya no crea nada: lo que compras (o el oro de lo que vendes) lo trae una caravana del pueblo mercader más cercano. */
function comerciarConCaravana(r: Recurso, cantidad: number, comprar: boolean) {
  const eco = estado.eco, c = estado.ciudad!;
  if (r === 'oro') return false;
  const precio = E.precioMercado(eco, r, cantidad, comprar, MG.factorGlobal(r, Date.now()));
  const pueblo = puebloMercader();
  if (!pueblo) return E.comerciar(eco, c, r, cantidad, comprar, MG.factorGlobal(r, Date.now()));
  const viene = TR.enCamino(estado.transporte)[r] ?? 0;
  if (comprar) {
    if (eco.rec.oro < precio || eco.rec[r] + viene + cantidad > E.capacidad(eco, c)) return false;
    eco.rec.oro -= precio;
  } else {
    if (eco.rec[r] < cantidad) return false;
    eco.rec[r] -= cantidad;
  }
  const v = caravanaHacia(`Mercader de ${pueblo.nombre}`, pueblo, comprar ? { [r]: cantidad } : { oro: precio });
  if (v) avisar(`🐪 Trato hecho con ${pueblo.nombre}: la caravana con ${comprar ? `${cantidad} ${E.NOMBRE_RECURSO[r].toLowerCase()}` : `${precio} de oro`} llega en ${tiempoTexto(v.dur)}.`);
  return true;
}
/** Mueve las caravanas, manda las de las fuentes que pagan poco a poco y descarga las que llegan. */
function actualizarCaravanas(dt: number) {
  if (!estado.ciudad) return;
  TR.despachar(estado.transporte, dt, destinoCaravana, TR.CADA_CARAVANA, velCaravanas());
  // v0.51: barcos mercantes al puerto y trenes de mercancías a la estación
  for (const l of MC.actualizarMercantes(estado.eco.edificios, dt, M.tipoEn, (id) => estado.transporte.envios.some((v) => v.ed === id), E.eraDe(estado.eco), estado.eco.modelos, estado.eco.tren)) {
    const v = TR.enviar(estado.transporte, l.medio === 'barco' ? 'un barco mercante' : 'un tren de mercancías', l.desde, l.hasta, l.carga ?? { oro: l.oro }, l.medio === 'barco' ? 4 : 9 * Math.max(0.25, l.vel ?? 1));
    v.medio = l.medio; v.ed = l.ed.id; v.dib = l.dib; v.vagones = l.vagones; v.familias = l.familias;
    if (l.medio === 'tren') { const t = FC.normalizar(estado.eco.tren), r = FC.asalto(t, Math.random(), Math.random()); if (r !== 'nada') v.asalto = r; } // v0.99.58: bandidos
  }
  const cap = E.capacidad(estado.eco, estado.ciudad);
  for (const v of TR.avanzar(estado.transporte, dt)) {
    if (v.asalto === 'robado') { const q: string[] = []; for (const r of E.RECURSOS) { const n = v.carga[r]; if (!n) continue; const p = Math.floor(n * FC.PERDIDA_ASALTO); v.carga[r] = n - p; q.push(`${p} ${E.NOMBRE_RECURSO[r].toLowerCase()}`); } avisar(`🏴 ¡Los bandidos asaltaron el tren y se llevaron ${q.join(', ') || 'parte de la carga'}! Engancha vagones blindados para escoltarlo.`, 'mal'); v.familias = 0; }
    else if (v.asalto === 'rechazado') avisar('🛡 Los bandidos asaltaron el tren, pero la escolta blindada los rechazó.', 'bien');
    let perdido = 0;
    for (const r of E.RECURSOS) {
      const q = v.carga[r] ?? 0;
      if (!q) continue;
      const cabe = r === 'oro' ? q : Math.max(0, Math.min(q, cap - estado.eco.rec[r]));
      estado.eco.rec[r] += cabe; perdido += q - cabe;
    }
    if (v.familias && estado.ciudad && estado.eco.poblacion + 4 * v.familias <= E.vivienda(estado.eco, estado.ciudad)) { estado.eco.poblacion += 4 * v.familias; avisar(`🚂 Bajan del tren ${v.familias} familia(s) que se quedan a vivir.`, 'bien'); } // v0.99.57
    if (v.medio) { if (cam.s >= 2 && Math.hypot(v.hasta.x - cam.x, v.hasta.y - cam.y) < 40) avisar(`${v.medio === 'barco' ? '⛵ Atraca' : '🚂 Llega'} ${v.de}: ${textoRec(v.carga)}.`, 'bien'); continue; }
    avisar(`🐪 Llega la caravana de ${v.de}: ${textoRec(v.carga)}${perdido > 0 ? ` (no cabían ${Math.round(perdido)} en el almacén)` : ''}.`, 'bien');
  }
}
/** v0.45: dibujo de una caravana (animal de carga con fardos). */
/** v0.99.57: vía de tren (traviesas y dos raíles) desde lejos hasta la estación. */
function dibujarVia(b: Edificio) {
  const d = MC.salidaTren(b), [ax, ay] = aPantalla(cam, d.x, d.y), [bx, by] = aPantalla(cam, b.x + 1, b.y + 1.5);
  const L = Math.hypot(bx - ax, by - ay); if (L < 1) return;
  const ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux, k = Math.max(1, cam.s / TS) * 0.5, sep = 7 * k;
  const tc = (cam.W / 2 - ax) * ux + (cam.H / 2 - ay) * uy, ini = Math.max(0, tc - cam.W), fin = Math.min(L, tc + cam.W); if (fin <= ini) return;
  ctx.strokeStyle = '#5a3c22'; ctx.lineWidth = Math.max(1, 2 * k);
  ctx.beginPath();
  for (let t = Math.ceil(ini / sep) * sep; t <= fin; t += sep) { const x = ax + ux * t, y = ay + uy * t; ctx.moveTo(x - nx * 6 * k, y - ny * 6 * k); ctx.lineTo(x + nx * 6 * k, y + ny * 6 * k); }
  ctx.stroke();
  const nA = FC.normalizar(estado.eco.tren).apeaderos ?? 0; // v0.99.58: apeaderos (andén con tejadillo) a lo largo de la vía
  for (let i = 1; i <= nA; i++) { const t = (L * i) / (nA + 1); if (t < ini || t > fin) continue; const x = ax + ux * t + nx * 12 * k, y = ay + uy * t + ny * 12 * k;
    ctx.fillStyle = '#8a8478'; ctx.fillRect(x - 10 * k, y - 2 * k, 20 * k, 5 * k); ctx.fillStyle = '#6a4424'; ctx.fillRect(x - 8 * k, y - 14 * k, 2 * k, 12 * k); ctx.fillRect(x + 6 * k, y - 14 * k, 2 * k, 12 * k);
    ctx.fillStyle = '#b8402e'; ctx.fillRect(x - 11 * k, y - 17 * k, 22 * k, 4 * k); ctx.fillStyle = '#f2c230'; ctx.fillRect(x - 3 * k, y - 10 * k, 6 * k, 3 * k); }
  ctx.strokeStyle = '#8a8f98'; ctx.lineWidth = Math.max(1, 1.2 * k);
  ctx.beginPath();
  for (const o of [-4, 4]) { ctx.moveTo(ax + ux * ini + nx * o * k, ay + uy * ini + ny * o * k); ctx.lineTo(ax + ux * fin + nx * o * k, ay + uy * fin + ny * o * k); }
  ctx.stroke();
}
function dibujarEnvio(v: TR.Envio) {
  const p = TR.posicion(v), [sx, sy] = aPantalla(cam, p.x, p.y);
  if (sx < -200 || sy < -60 || sx > cam.W + 200 || sy > cam.H + 60) return;
  const base = Math.max(1, cam.s / TS), kk = base * 0.5, izq = v.hasta.x < v.desde.x;
  if (!v.medio && TC.tiene(estado.eco, 'dirigibles')) { dibujarDirigible(sx, sy, Math.max(1, cam.s / TS) * 0.75, izq, v.id, E.eraDe(estado.eco) >= 5); return; } // v0.79
  const sombra = (w: number) => { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(sx, sy, w * kk, 3 * kk, 0, 0, Math.PI * 2); ctx.fill(); };
  if (v.medio === 'barco') { // v0.99.57: sprites nuevos (la línea de flotación, en la y 38 del dibujo)
    const d = Math.max(0, Math.min(5, v.dib ?? 0)), img = VH.spriteBarco[d][fotograma(v.id, 400)], by = sy + 6 * kk + (d === 5 ? -3 * kk : 0);
    pintarVeh(img, sx, by, kk, izq); humoVeh(img, VH.HUMO_BARCO[d], sx, by, kk, izq, v.id * 7 + 1); return;
  }
  if (v.medio === 'tren') { // v0.99.57: locomotora + los vagones enganchados, en fila detrás
    const [ax, ay] = aPantalla(cam, v.desde.x, v.desde.y), [bx, by2] = aPantalla(cam, v.hasta.x, v.hasta.y), L = Math.hypot(bx - ax, by2 - ay) || 1, ux = (bx - ax) / L, uy = (by2 - ay) / L;
    const fr = fotograma(v.id, 140), vag = v.vagones ?? ['carga', 'carga'], loco = VH.spriteLoco[Math.max(0, Math.min(3, v.dib ?? 0))][fr];
    const recorrido = Math.hypot(sx - ax, sy - ay); // los vagones aún no salidos de la vía no se pintan
    for (let n = vag.length - 1; n >= 0; n--) {
      const dd = (40 / 2 + 28 * n + 14) * kk; if (dd > recorrido + 4 * kk) continue;
      const cx = sx - ux * dd, cy = sy - uy * dd;
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(cx - 13 * kk, cy - 1 * kk, 26 * kk, 2 * kk);
      pintarVeh(VH.spriteVagon[vag[n]][fr], cx, cy + 1 * kk, kk, izq);
    }
    sombra(18); pintarVeh(loco, sx, sy + 1 * kk, kk, izq); humoVeh(loco, VH.HUMO_LOCO[v.dib ?? 0], sx, sy + 1 * kk, kk, izq, v.id * 5 + 3);
    const fz = v.t / v.dur; // v0.99.58: bandidos a caballo junto al tren en mitad del viaje
    if (v.asalto && fz > 0.3 && fz < 0.75) { const sp = spriteU.saqueador[fotograma(v.id, 120)], k2 = cam.s / TS; for (let i = 0; i < 3; i++) { const dd = (10 + i * 18) * kk, bx = sx - ux * dd - uy * 14 * kk * (i % 2 ? 1 : -1), byy = sy - uy * dd + ux * 14 * kk * (i % 2 ? 1 : -1); pintarVeh(sp, bx, byy, k2, izq); }
      if (v.asalto === 'rechazado' && fotograma(v.id, 90)) { ctx.fillStyle = '#ffe680'; ctx.fillRect(sx - ux * 30 * kk - 2, sy - uy * 30 * kk - 14 * kk, 4, 4); } }
    return;
  }
  sombra(14); pintarVeh(VH.spriteCaravana[fotograma(v.id, 200)], sx, sy + 1 * kk, kk, izq); // caravana: saurio de carga con fardos
}
/** v0.99.55: al llegar a ciertos vecinos la ciudad sube de rango: fiesta, regalo del pueblo y un título nuevo. */
function hitosCiudad() {
  const c = estado.ciudad, eco = estado.eco;
  if (!c) return;
  if (eco.hitosPob === undefined) { eco.hitosPob = HC.nuevos(eco.poblacion, 0).length; return; } // partidas de antes: sin fiesta por lo ya conseguido
  const nv = HC.nuevos(eco.poblacion, eco.hitosPob);
  if (!nv.length) return;
  eco.hitosPob += nv.length;
  const h = nv[nv.length - 1], rec: Partial<Record<E.Recurso, number>> = {};
  for (const x of nv) for (const r of E.RECURSOS) if (x.premio[r]) rec[r] = (rec[r] ?? 0) + x.premio[r]!;
  const dado = darPremio({ rec, items: [], xp: 40 * eco.hitosPob, rareza: 2 });
  A.sonar('victoria'); A.tintineo('cofre');
  for (let i = 0; i < 5; i++) setTimeout(() => JG.confeti(c.x + (Math.random() - 0.5) * 6, c.y - 1.5, 50), i * 200);
  JG.anillo(c.x, c.y, '#9bff7a', c.radio, 1.2); JG.flotar(c.x, c.y - 4, `¡${c.nombre.toUpperCase()} ES ${h.rango.toUpperCase()}!`, '#c8ff9a', true); JG.destello(0.4);
  avisar(`🎉 ¡${c.nombre} ya es ${h.rango} (${eco.poblacion} vecinos)! ${h.frase} El pueblo te regala: ${dado.map((t) => t.replace(/<img[^>]*>\s*/, '')).join(', ')}.`, 'bien');
  const sg = HC.siguiente(eco.hitosPob);
  if (sg) setTimeout(() => avisar(`Siguiente rango: ${sg.rango} a los ${sg.pob} vecinos.`), 2500);
  anotarCronica('hito', h.rango); guardar();
}
/** v0.45: avanza la mejora del castillo (solo con los materiales llevados y obreros trabajando en ella). */
function avanzarCastillo(dt: number) {
  const c = estado.ciudad, m = c?.mejora;
  if (!c || !m) return;
  m.obra -= dt * TC.ritmoObras(estado.eco) * E.ritmoObra(estado.eco, OB.ID_CASTILLO, m.falta);
  if (m.obra > 0) return;
  c.mejora = undefined;
  const sig = E.CASTILLO[c.nivel];
  if (!sig) return;
  const antes = rangoRey().titulo;
  c.nivel++; anotarCronica('castillo', KS.nombreCastillo(c.nivel)); c.tam = c.nivel; c.radio = sig.radio; A.sonar('victoria'); A.tintineo('cofre'); // v0.99.22: el castillo crece (las firmas de calles y sólidos incluyen el tamaño)
  { for (let i = 0; i < 4; i++) setTimeout(() => JG.confeti(c.x + (Math.random() - 0.5) * 4, c.y - 1.5, 45), i * 180); JG.anillo(c.x, c.y, '#f2c230', c.radio, 1.1); JG.anillo(c.x, c.y, '#fff3c4', 6, 0.6); JG.flotar(c.x, c.y - 3.5, `¡${KS.nombreCastillo(c.nivel).toUpperCase()}!`, '#ffe680', true); JG.sacudir(0.45); JG.destello(0.6); } avisar(`¡${c.nombre} ahora es ${KS.nombreCastillo(c.nivel)} (nivel ${c.nivel})! Tu territorio crece.`);
  const ahora = rangoRey().titulo;
  if (ahora !== antes) setTimeout(() => avisar(`👑 ¡Te nombran ${ahora}!`, 'bien'), 1200);
  firmaPanel = '';
}
/** v0.53: estado de mantenimiento de un edificio. */
function textoDesgaste(b: E.Edificio) {
  const d = Math.round(b.desgaste ?? 0), f = Math.round((1 - MT.factorDesgaste(b)) * 100);
  if (b.repara) { const falta = b.repara.falta && OB.limpiar(b.repara.falta); return `🔧 En reparación: ${falta ? `los obreros traen ${textoRec(falta)}` : OB.trabajando(estado.eco, b.id) ? 'los obreros lo están arreglando' : 'esperando a los obreros'}`; }
  return `🔧 Desgaste: ${d} %${f > 0 ? ` · produce un ${f} % menos` : ''}${d >= MT.UMBRAL_REPARAR ? ' · ⚠ faltan materiales para repararlo' : d >= 40 ? ' · pronto habrá que repararlo' : ''}`;
}
/** v0.47: lo que espera en la puerta del edificio a que se lo lleve un transportista. */
function textoStock(b: E.Edificio) {
  const r = TP.recursoEd(b)!, n = Math.floor(b.stock ?? 0), va = (estado.eco.transportistas ?? []).some((t) => t.obj === b.id && t.estado === 'va');
  return `📦 En la puerta: ${n} / ${E.stockMax(b)} de ${E.NOMBRE_RECURSO[r].toLowerCase()}${va ? ' · 🚶 un transportista viene a por ello' : n >= E.stockMax(b) ? ' · ⚠ lleno: no produce hasta que lo recojan' : ''}`;
}
/** v0.45: texto del estado de una obra (materiales por llevar y obreros trabajando). */
/** v0.70: botones de prioridad de una obra (Going Medieval): pausa, baja, normal, alta. */
function botonesPrioridad(p = OB.PRIO_NORMAL) {
  return `<div class="dato prio-obra">Prioridad ${OB.PRIORIDADES.map((n, i) => `<button class="mini${i === p ? ' primario' : ''}" data-acc="prio" data-p="${i}" title="${n}">${['⏸', '▽', '●', '▲'][i]} ${n}</button>`).join('')}</div>`;
}
function textoObra(id: number, falta?: Coste) {
  if ((id === OB.ID_CASTILLO ? estado.ciudad?.mejora?.prioridad : estado.eco.edificios.find((b) => b.id === id)?.prioridad) === 0) return '⏸ Obra en pausa: los obreros no vendrán hasta que le quites la pausa.';
  const n = OB.trabajando(estado.eco, id), lleva = (estado.eco.obreros ?? []).filter((o) => o.obj === id && o.estado === 'lleva').length;
  if (falta && !OB.vacia(falta)) return `🧱 Faltan por llevar: ${E.RECURSOS.filter((r) => falta[r]).map((r) => `${Math.ceil(falta[r]!)} ${E.NOMBRE_RECURSO[r].toLowerCase()}`).join(', ')}${lleva ? ` · ${lleva} obrero${lleva > 1 ? 's' : ''} de camino` : ' · esperando obreros libres'}`;
  const b = estado.eco.edificios.find((e) => e.id === id), mz = b?.despejar?.length ?? 0;
  if (mz) return n ? `🪓 ${n} obrero${n > 1 ? 's' : ''} despejando el terreno: quedan ${mz} matas y árboles` : `🌳 Hay que despejar ${mz} matas y árboles: esperando obreros libres`;
  return n ? `🔨 ${n} obrero${n > 1 ? 's' : ''} construyendo` : '⏳ Materiales listos: esperando obreros libres';
}
// ---------------- v0.95 «Enganche»: cofre diario, encargos del día y cofres de botín ----------------
const tierAhora = () => (estado.ciudad ? E.tierCastillo(estado.ciudad.nivel) : 1);
/** Da un premio (recursos, objetos y experiencia) y devuelve la lista para enseñarla. */
/** v0.99.64: el Rey consigue una pieza de su arsenal (de un cofre o de un jefe). */
function darPiezaRey(id: string) {
  const pz = AR2.PIEZA_REY[id], f = (estado.reino.forjadas ??= []);
  if (!f.includes(id)) f.push(id);
  firmaRey = '';
  return `<b style="color:${AR2.COLOR_RAREZA_ARS[pz.rareza]}">${pz.hueco === 'arma' ? '⚔' : '🛡'} ${pz.nombre}</b> (${AR2.RAREZAS_ARS[pz.rareza].toLowerCase()}) · ${pz.desc} — póntela en el panel del Rey (Y)`;
}
/** v0.99.64: el arsenal del Rey: más de 100 armas y armaduras por rareza y material. */
function arsenalReyHtml(nv: number) {
  const r = estado.reino, tiene = new Set(r.forjadas ?? []), eco = estado.eco;
  const total = AR2.PIEZAS_REY.length, mias = AR2.PIEZAS_REY.filter((p) => tiene.has(p.id)).length, alm = almacenFusion();
  const boton = (p: AR2.PiezaRey) => {
    const hu = p.hueco, puesto = r.equipo[hu] === p.id, mia = tiene.has(p.id);
    const no = mia ? '' : p.soloBotin ? 'sale en cofres' : p.era && E.eraDe(eco) < p.era ? `desde la ${E.ERAS[p.era - 1].nombre}` : nv < p.nivel ? `nivel ${p.nivel}` : !E.puedePagar(eco, p.coste) || (p.mat && !IG.tienePara(eco, p.mat)) || (p.receta && FU.faltaReceta(p.receta, alm).length) ? 'faltan materiales' : '';
    const coste = [Object.entries(p.coste).map(([k, v]) => `${v} ${k}`).join(', '), p.mat ? IG.textoMat(p.mat) : '', p.receta ? FU.textoReceta(p.receta) : ''].filter(Boolean).join(', ') + (p.receta && !mia ? ((f) => f.length ? ` · FALTA: ${f.join(', ')}` : ' · ¡lo tienes todo para fundirla!')(FU.faltaReceta(p.receta, alm)) : '');
    const t = `${p.nombre} (${AR2.RAREZAS_ARS[p.rareza]}) · ${p.desc}${puesto ? ' · PUESTA' : mia ? ' · tuya: pulsa para ponértela' : p.soloBotin ? ' · sale en cofres o de los jefes' : ` · forjar: ${coste}${no ? ` (${no})` : ''}`}`;
    return `<button class="pieza-rey${puesto ? ' puesta' : ''}${mia ? '' : ' nomia'}" data-rey="equipo" data-v="${p.id}" title="${esc(t)}" style="border-color:${AR2.COLOR_RAREZA_ARS[p.rareza]}" ${puesto || (!mia && no) ? 'disabled' : ''}><img src="${iconoPieza(p.id)}" alt=""></button>`;
  };
  // v0.99.65: 508 piezas: agrupadas por tipo (cada grupo se despliega), con la mecánica del tipo en el título
  const grupos = (hu: 'arma' | 'armadura', fusion = false) => {
    const por = new Map<string, AR2.PiezaRey[]>();
    for (const p of AR2.PIEZAS_REY) if (p.hueco === hu && !!p.receta === fusion && (!p.unica || tiene.has(p.id))) { const l = por.get(p.tipo) ?? []; l.push(p); por.set(p.tipo, l); }
    return [...por].map(([t, l]) => {
      const n = l.filter((p) => tiene.has(p.id)).length, abierto = l.some((p) => r.equipo[hu] === p.id);
      return `<details class="grupo-rey"${abierto ? ' open' : ''}><summary><img src="${iconoPieza(l[l.length - 1].id)}" alt=""> <b>${AR2.nombreTipo(t)}</b> ${n}/${l.length} <span class="tenue">· ${esc(AR2.descTipo(t))}</span></summary><div class="piezas-rey">${l.sort((a, b) => a.rareza - b.rareza || a.nivel - b.nivel).map(boton).join('')}</div></details>`;
    }).join('');
  };
  return `<h3 class="tec-titulo">⚔ Arsenal del Rey · ${mias}/${total}</h3><p class="sub">Cada TIPO de arma golpea a su manera (estocada, abanico, guadaña, aplastar, disparo…) y cada armadura para un tipo de daño. Se forjan con recursos de la ciudad y materiales del Confín; las míticas, solo de los jefes de mar. Colores: ${AR2.RAREZAS_ARS.map((n, i) => `<b style="color:${AR2.COLOR_RAREZA_ARS[i]}">${n}</b>`).join(' · ')}.</p>
    <div class="rama-t">Armas</div>${grupos('arma')}<div class="rama-t">Armas de fusión</div><p class="sub">Se funden con una ALEACIÓN de dos minerales, MADERA de una especie de árbol concreta (tala ese árbol: cada especie da la suya) y una pieza de un ANIMAL cazado (colmillo, pluma, escama o ala). Cada ingrediente cambia el arma: la madera ligera golpea más rápido, la pesada pega más, la flexible llega más lejos; los minerales y el animal le dan efectos. Tienes madera de ${Object.values(estado.equipo.maderas ?? {}).filter((n) => n > 0).length}/${AR.ESPECIES.length} especies.</p>${grupos('arma', true)}<div class="rama-t">Armaduras</div>${grupos('armadura')}`;
}
function darPremio(p: DR.Premio): string[] {
  const eco = estado.eco, c = estado.ciudad, cap = c ? E.capacidad(eco, c) : 1e9, out: string[] = [];
  for (const k of E.RECURSOS) { const v = p.rec[k]; if (!v) continue; eco.rec[k] = k === 'oro' ? eco.rec[k] + v : Math.min(Math.max(cap, eco.rec[k]), eco.rec[k] + v); out.push(`<img src="${iconoRecurso[k]}" alt=""> +${v} ${E.NOMBRE_RECURSO[k].toLowerCase()}`); }
  for (const [id, n] of p.items) if (id in FL.ITEMS) { FL.dar(estado.mochila, id as FL.IdItem, n); out.push(`${FL.ITEMS[id as FL.IdItem].icono} +${n} ${FL.ITEMS[id as FL.IdItem].nombre.toLowerCase()}`); }
  if (p.xp) { ganarXp(p.xp); out.push(`⭐ +${p.xp} de experiencia`); }
  const pz = AR2.piezaDeCofre(p.rareza, estado.reino.forjadas ?? []); // v0.99.64: armas y armaduras del Rey en los cofres
  if (pz) out.push(darPiezaRey(pz.id));
  firmaMochila = '';
  return out;
}
/** Suma progreso a los encargos del día y celebra los que se completan. */
function encargo(tipo: DR.TipoEncargo, n = 1) {
  const d = estado.diario;
  if (!estado.ciudad) return;
  DR.alDia(d, Date.now(), tierAhora());
  const antes = d.encargos.filter((e) => e.tipo === tipo && e.hecho < e.meta);
  if (!antes.length) return;
  const hechos = DR.progreso(d, tipo, n);
  for (const e of antes) if (!hechos.includes(e)) JG.flotar(estado.rey.x, estado.rey.y - 2, `${DR.ENCARGOS[e.tipo].icono} ${e.hecho}/${e.meta}`, '#d8ffc0');
  for (const e of hechos) {
    e.cobrado = true;
    const pr = darPremio(DR.premioEncargo(tierAhora()));
    A.tintineo('mision');
    JG.flotar(estado.rey.x, estado.rey.y - 2.4, '¡ENCARGO CUMPLIDO!', '#9bd25a', true); JG.confeti(estado.rey.x, estado.rey.y - 1, 30);
    avisar(`📋 Encargo cumplido: ${DR.ENCARGOS[e.tipo].texto(e.meta)}. ${pr.map((t) => t.replace(/<img[^>]*>/, '')).join(', ')}`, 'bien');
  }
  if (hechos.length && DR.todosHechos(d) && !d.bono) {
    d.bono = true;
    setTimeout(() => { avisar('🏆 ¡Has cumplido los 3 encargos de hoy! Te llevas un cofre épico.', 'bien'); abrirCofreAnim(DR.premioCofre(2, tierAhora(), Math.random), 'Cofre de los encargos'); }, 1400);
  }
  firmaDiario = ''; marcarBotonDiario();
  guardar();
}
let cofresMapa: DR.CofreMapa[] = [], sigCofre = 1;
function soltarCofre(x: number, y: number, rareza: DR.Rareza, origen: string) {
  cofresMapa.push({ id: sigCofre++, x, y, rareza, hasta: Date.now() + DR.DURA_COFRE, origen });
  JG.anillo(x, y, DR.COLOR_RAREZA[rareza], 2.5, 0.6); JG.estallido(x, y - 0.5, 18, [DR.COLOR_RAREZA[rareza], '#fff3c4'], 5, { g: 6, vida: 0.8, t: 0.18, arriba: 2 });
  JG.flotar(x, y - 1.8, `¡Cofre ${DR.NOMBRE_RAREZA[rareza]}!`, DR.COLOR_RAREZA[rareza]);
  A.tintineo('moneda', 0.8);
}
function recogerCofres() {
  const r = estado.rey, ahora = Date.now();
  cofresMapa = cofresMapa.filter((c) => c.hasta > ahora);
  if (estado.mil.rey.muerto > 0 || abriendoCofre) return;
  const c = cofresMapa.find((q) => Math.hypot(q.x - r.x, q.y - r.y) < 1.4);
  if (!c) return;
  cofresMapa = cofresMapa.filter((q) => q !== c);
  abrirCofreAnim(DR.premioCofre(c.rareza, tierAhora(), Math.random), `Cofre ${DR.NOMBRE_RAREZA[c.rareza]}`);
}
/** Dibujo de un cofre de píxeles (16×13) del color de su rareza. */
const spritesCofre = new Map<string, HTMLCanvasElement>();
function spriteCofre(rareza: DR.Rareza, abierto = false) {
  const k = rareza + (abierto ? 'a' : 'c');
  let cv = spritesCofre.get(k);
  if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = 16; cv.height = 14;
  const g = cv.getContext('2d')!, f = (c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const madera = ['#7a4a22', '#8a5a2e', '#5a6a8a', '#6a3a8a'][rareza], metal = DR.COLOR_RAREZA[rareza];
  f('#2a1608', 1, 5, 14, 9); f(madera, 2, 6, 12, 7); f('#00000033', 2, 11, 12, 2);
  if (abierto) { f('#2a1608', 1, 1, 14, 4); f(madera, 2, 2, 12, 2); f('#fff3c4', 3, 5, 10, 2); f('#ffe680', 4, 4, 8, 1); }
  else { f('#2a1608', 1, 2, 14, 4); f(madera, 2, 3, 12, 3); f('#ffffff33', 2, 3, 12, 1); }
  f(metal, 1, abierto ? 5 : 5, 14, 1); f(metal, 3, 6, 2, 7); f(metal, 11, 6, 2, 7); f('#2a1608', 7, 6, 2, 3); f(metal, 7, 7, 2, 1);
  spritesCofre.set(k, cv);
  return cv;
}
function dibujarCofres() {
  if (!cofresMapa.length) return;
  const s = cam.s, t = performance.now() / 1000;
  for (const c of cofresMapa) {
    const [x, y] = aPantalla(cam, c.x, c.y);
    if (x < -60 || y < -80 || x > cam.W + 60 || y > cam.H + 60) continue;
    const k = Math.max(1.5, s / TS) * 1.2, spr = spriteCofre(c.rareza), bote = Math.abs(Math.sin(t * 3 + c.id)) * 3 * k;
    const col = DR.COLOR_RAREZA[c.rareza];
    ctx.save();
    const gr = ctx.createRadialGradient(x, y - 6 * k, 1, x, y - 6 * k, 18 * k);
    gr.addColorStop(0, col + 'aa'); gr.addColorStop(1, col + '00');
    ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 4 + c.id); ctx.fillStyle = gr; ctx.fillRect(x - 18 * k, y - 24 * k, 36 * k, 36 * k);
    if (c.rareza >= 2) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2); ctx.fillStyle = col; ctx.fillRect(x - 2 * k, y - 60 * k, 4 * k, 54 * k); } // haz de luz
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, y, 8 * k, 2 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(spr, Math.round(x - 8 * k), Math.round(y - 13 * k - bote), Math.round(16 * k), Math.round(14 * k));
    ctx.restore();
    if (Math.random() < 0.08) JG.estallido(c.x + (Math.random() - 0.5) * 0.6, c.y - 0.6, 1, [col, '#fff3c4'], 0.6, { g: -1.5, vida: 0.8, t: 0.1 });
    if ((c.hasta - Date.now()) < 60_000 && Math.floor(t * 4) % 2) continue;
    if (s >= 10) rotulo(`Cofre ${DR.NOMBRE_RAREZA[c.rareza]}`, x, y - 20 * k - bote, 11, col);
  }
}
/** La gran apertura: el cofre tiembla, revienta en luz y salen los premios uno a uno. */
let abriendoCofre = false;
function abrirCofreAnim(p: DR.Premio, titulo: string, alCerrar?: () => void) {
  if (abriendoCofre) { setTimeout(() => abrirCofreAnim(p, titulo, alCerrar), 800); return; } // uno detrás de otro
  abriendoCofre = true;
  const lista = darPremio(p);
  guardar();
  let el = document.getElementById('cofre-abrir');
  if (!el) { el = document.createElement('div'); el.id = 'cofre-abrir'; document.body.appendChild(el); }
  const cerrado = spriteCofre(p.rareza).toDataURL(), abierto = spriteCofre(p.rareza, true).toDataURL();
  el.className = 'r' + p.rareza;
  el.innerHTML = `<div class="caja-cofre"><h3>${p.texto ?? titulo}</h3><div class="cofre-zona"><div class="rayos"></div><img class="cofre" src="${cerrado}" alt=""></div><ul>${lista.map((t, i) => `<li style="animation-delay:${1.05 + i * 0.18}s">${t}</li>`).join('')}</ul><small>${DR.NOMBRE_RAREZA[p.rareza].toUpperCase()}</small><button class="primario">¡Genial!</button></div>`;
  el.hidden = false;
  A.sonar('menu-abrir');
  const img = el.querySelector('img.cofre') as HTMLImageElement;
  setTimeout(() => { img.src = abierto; el!.classList.add('abierto'); A.tintineo('cofre', 1 + p.rareza * 0.06); JG.sacudir(0.2 + p.rareza * 0.08); }, 900);
  lista.forEach((_, i) => setTimeout(() => A.tintineo('recoger', 1 + i * 0.12), 1050 + i * 180));
  const cerrar = () => { el!.hidden = true; abriendoCofre = false; alCerrar?.(); };
  (el.querySelector('button') as HTMLButtonElement).onclick = cerrar;
}
// v0.99.49: encargos del día (el cofre diario se ha quitado)
let firmaDiario = '';
function marcarBotonDiario() {
  const b = document.getElementById('b-diario'); if (!b) return;
  const d = estado.diario;
  b.hidden = !estado.ciudad;
  const pend = d.encargos.filter((e) => e.hecho < e.meta).length;
  b.classList.toggle('aviso-cofre', false);
  b.title = `Encargos del día (${pend ? `${pend} pendientes` : 'todo hecho hoy'})`;
}
function pintarDiario() {
  const d = estado.diario, ahora = Date.now(), tier = tierAhora();
  DR.alDia(d, ahora, tier);
  const f = `${d.dia}|${d.encargos.map((e) => e.hecho).join(',')}|${d.bono}`;
  if (f === firmaDiario) return;
  firmaDiario = f;
  $('diario-cuerpo').innerHTML = `${d.encargos.map((e) => `<div class="encargo ${e.hecho >= e.meta ? 'hecho' : ''}"><span>${DR.ENCARGOS[e.tipo].icono} ${DR.ENCARGOS[e.tipo].texto(e.meta)}</span><b>${e.hecho}/${e.meta}</b><div class="barra"><i style="width:${(e.hecho / e.meta) * 100}%"></i></div></div>`).join('')}
    <p class="dato">${d.bono ? '🏆 ¡Los 3 hechos! Ya tienes el cofre épico de hoy.' : `Cada encargo da +${DR.premioEncargo(tier).rec.oro} oro y experiencia. Si haces los 3: <b>cofre épico</b>. Mañana habrá otros.`}</p>`;
}
function abrirDiario() { if (!estado.ciudad) return avisar('Funda tu ciudad para recibir encargos.'); firmaDiario = ''; pintarDiario(); $('dlg-diario').hidden = false; A.sonar('menu-abrir'); }
const monitor = RD.nuevoMonitor();
let simAcum = 0;
let ciudadAhorro = false;
// v0.99.89: dibujos de los árboles que se precalculan en los ratos libres (así no tiran fotogramas al aparecer)
for (let i = 0; i < AR.ESPECIES.length; i++) for (const est of ['verano', 'otono', 'invierno', 'primavera'] as const) RD.encolar(monitor, () => { spriteArbol(i, est); });
const stockPrev = new Map<number, number>(), popPrev = new Map<number, number>();
const ICONO_REC: Record<E.Recurso, string> = { comida: '🌾', madera: '🪵', piedra: '🪨', hierro: '⛓', carbon: '⚫', cobre: '🟠', laton: '🟡', acero: '🔩', eter: '💠', oro: '🪙' };
/** v0.94: fiesta al acabar una obra: confeti, anillo dorado, rebote y una campanita. */
function obraTerminada(b: Edificio) {
  if (JG.ajustes.destellos) rebotesEd.set(b.id, performance.now());
  encargo('construir');
  if (!visto(b.x, b.y)) return;
  const cx = b.x + 1, cy = b.y + 1;
  JG.confeti(cx, cy - 1, b.nivel > 1 ? 50 : 35); JG.anillo(cx, cy + 0.6, '#f2c230', 3.2, 0.55); JG.polvo(cx, cy + 1, 12);
  JG.flotar(cx, cy - 2.2, b.nivel > 1 ? `¡${E.DEF[b.tipo].nombre} nivel ${b.nivel}!` : `¡${E.DEF[b.tipo].nombre}!`, '#ffe680');
  A.tintineo('mision', 1, 250);
}
/** v0.99.103: orientación con la que se coloca el siguiente edificio (0 frente · 1 derecha · 2 trasera · 3 izquierda). */
let rotNuevo = 0;
let eduEnt: EDU.Ent = { poblacion: 0, escuelas: 0, academias: 0, universidades: 0, puestos: {} }, eduT = 0;
let festT = 0, ruidoT = 0, ruidoRes = { frac: 0, animo: 0 };
const NOMBRES_LADO = ['de frente', 'mirando a la derecha', 'de espaldas', 'mirando a la izquierda'];
function girarNuevo() { rotNuevo = (rotNuevo + 1) % 4; A.sonar('menu-abrir', 0.3, 500); avisar(`↻ Edificio ${NOMBRES_LADO[rotNuevo]} (R para girar)`, 'bien'); }
$('ce-rot').onclick = girarNuevo;
function construir(tipo: TipoEd, x: number, y: number) {
  const no = motivoNoColocar(tipo, x, y);
  if (no) { avisar(no); return false; }
  const d = E.DEF[tipo];
  E.pagar(estado.eco, d.coste);
  { const rec = ESC.despejar(estado.emerg.esc, HU.rectDe({ tipo, x, y, rot: rotNuevo })); const txt = Object.entries(rec).map(([r, v]) => `${v} ${r}`).join(', '); if (txt) { for (const [r, v] of Object.entries(rec)) estado.eco.rec[r as Recurso] += v; avisar(`♻ Construyes sobre escombros y recuperas ${txt}.`, 'bien'); } }
  estado.eco.edificios.push({ id: estado.eco.sigId++, asig: 0, tipo, x, y, nivel: 1, obra: d.obra, obraTotal: d.obra, factor: E.factorTerreno(tipo, x, y, M.tipoEn), falta: E.materiales(d.coste), despejar: M.malezaDe(x, y), ...(rotNuevo ? { rot: rotNuevo } : {}) });
  if (tipo === 'mina_yac') { const q = vetaPara(x, y); const nb = estado.eco.edificios[estado.eco.edificios.length - 1]; if (typeof q !== 'string') { nb.yac = { clave: q.clave, kind: q.kind, riq: q.riq, x: q.x, y: q.y }; avisar(`⛏ Mina sobre ${MN.INFO[q.kind].nombre.toLowerCase()} (${MN.RIQUEZA[q.riq].toLowerCase()}). Asígnale mineros y ten madera para los puntales.`, 'bien'); } }
  { const m = hechoSoc({ t: 'construir', tipo }); if (m) avisar(m, 'mal'); }
  A.sonar('construir');
  { const nb = estado.eco.edificios[estado.eco.edificios.length - 1]; if (JG.ajustes.destellos) rebotesEd.set(nb.id, performance.now()); JG.polvo(x + 1, y + 2, 18); JG.estallido(x + 1, y + 2, 10, JG.COLOR.polvo, 4, { g: 6, vida: 0.5, t: 0.2 }); JG.sacudir(0.1); }
  guardar();
  return true;
}

/** v0.55: la barra de colocar en móvil (✖ cancelar · ☰ menú · ✔ construir). Se llama en cada fotograma. */
let firmaBarraEd = '';
function barraEd() {
  const on = !!colocando && colocaMovil() && $('menu-construir').hidden;
  const bar = $('colocar-ed');
  if (bar.hidden === on) { bar.hidden = !on; document.body.classList.toggle('colocando-ed', on); firmaBarraEd = ''; }
  if (!on || !colocando) return;
  const no = fijoEd ? motivoNoColocar(colocando, fijoEd.x, fijoEd.y) : null;
  const firma = colocando + (fijoEd ? fijoEd.x + ',' + fijoEd.y : '') + (no ?? '');
  if (firma === firmaBarraEd) return;
  firmaBarraEd = firma;
  const nom = E.DEF[colocando].nombre;
  $('ce-texto').innerHTML = !fijoEd ? `Toca el mapa donde quieras <b>${nom.toLowerCase()}</b>` : no ? `<b class="mal">✖ ${no}</b>` : `<b class="bien">✔ ${nom}</b>: pulsa ✔ para construir`;
  $<HTMLButtonElement>('ce-ok').disabled = !fijoEd || !!no;
}
$('ce-no').onclick = () => { colocando = null; fijoEd = null; A.sonar('menu-cerrar'); };
$('ce-menu').onclick = () => { fijoEd = null; abrirMenu(); };
$('ce-ok').onclick = () => {
  if (!colocando || !fijoEd) return;
  if (construir(colocando, fijoEd.x, fijoEd.y)) { fijoEd = null; firmaBarraEd = ''; if (!E.puedePagar(estado.eco, E.DEF[colocando].coste)) colocando = null; }
};
function clicEnMundo(p: { x: number; y: number }) {
  if (eligiendoSitio && !estado.ciudad) { ponerSitio(p.x, p.y); return; }
  if (colocando && colocaMovil()) { fijoEd = anclaDe(p.x, p.y); firmaBarraEd = ''; return; } // v0.55: el dedo elige, ✔ construye
  if (colocando) {
    const c = casillaRaton();
    if (c && construir(colocando, c.x, c.y) && !teclas.has('ShiftLeft') && !E.puedePagar(estado.eco, E.DEF[colocando].coste)) colocando = null;
    return;
  }
  const tx = Math.floor(p.x), ty = Math.floor(p.y);
  const b = estado.eco.edificios.find((e) => HU.contiene(e, tx, ty));
  if (b) return seleccionar(b.id);
  const c = estado.ciudad;
  if (c) { const r = rectCastillo(c); if (tx >= r.x && tx < r.x + r.w && ty >= r.y - 1 && ty < r.y + r.h) return seleccionar('castillo'); }
  seleccionar(null);
}

// ---------------- Paneles ----------------
const costeHtml = (c: Coste) =>
  E.RECURSOS.filter((r) => c[r]).map((r) => `<span class="coste ${estado.eco.rec[r] >= c[r]! ? '' : 'falta'}"><img src="${iconoRecurso[r]}" alt="">${c[r]}</span>`).join('') || '<span class="coste">gratis</span>';

function alternarMenu() { if ($('menu-construir').hidden) abrirMenu(); else cerrarMenu(); }
function abrirMenu() {
  if (!estado.ciudad) return avisar('Primero funda tu ciudad (F).');
  seleccionar(null);
  $('menu-construir').hidden = false;
  edDetalle = null;
  actualizarBotones();
  A.sonar('menu-abrir');
  firmaMenu = '';
  pintarMenu();
}
function cerrarMenu() {
  if (!$('menu-construir').hidden) A.sonar('menu-cerrar');
  $('menu-construir').hidden = true;
  colocando = null;
  actualizarBotones();
}
function elegirEdificio(t: TipoEd) {
  const noEd = trucos.libre && !E.DEF[t].unico ? null : E.motivoNoEdificio(estado.eco, t, estado.ciudad?.nivel ?? 1);
  if (noEd) return avisar(noEd, 'mal');
  if (!E.puedePagar(estado.eco, E.DEF[t].coste)) return avisar(`No tienes recursos para ${E.DEF[t].nombre.toLowerCase()}: te falta ${falta(E.DEF[t].coste)}.`, 'mal');
  if (pintandoCamino) alternarCaminos(false); // v0.99.7: o se traza o se coloca
  colocando = t; fijoEd = null; firmaBarraEd = '';
  { const w = MCO.dondeEsta(t); if (w && !menuBusca) { menuAp = w.ap.id; menuSub = w.sub.id; firmaMenu = ''; } } // v0.99.9
  if (estado.modo === 'rey' && zoomObjetivo < 12) zoomObjetivo = 24;
  if (colocaMovil()) { $('menu-construir').hidden = true; actualizarBotones(); return; } // v0.55: deja el mapa libre para colocar
  avisar(`Coloca ${E.DEF[t].nombre.toLowerCase()} dentro de tu territorio · Esc para cancelar`);
}
let firmaMenu = '';
let edDetalle: TipoEd | null = null;
/** Lo que falta para poder pagar algo, en texto. */
function falta(c: Coste) {
  return E.RECURSOS.filter((r) => (c[r] ?? 0) > estado.eco.rec[r]).map((r) => `${Math.ceil(c[r]! - estado.eco.rec[r])} de ${E.NOMBRE_RECURSO[r].toLowerCase()}`).join(', ');
}
// v0.99.9: menú por apartados → subapartados → edificios (src/juego/menuConstruir.ts), con migas de pan y buscador
let menuAp: string | null = null, menuSub: string | null = null, menuBusca = '';
function botonEd(t: TipoEd) {
  const tecla = (x: TipoEd) => { const i = E.ORDEN_ED.indexOf(x); return i < 0 ? '' : i < 10 ? String((i + 1) % 10) : '⇧' + (i - 9); };
  const dd = E.DEF[t], bloq = trucos.libre && !dd.unico ? null : E.motivoNoEdificio(estado.eco, t, estado.ciudad?.nivel ?? 1), pronto = (dd.era ?? 1) > E.eraDe(estado.eco), puede = E.puedePagar(estado.eco, dd.coste);
  return `<button class="ed ${colocando === t ? 'activo' : ''} ${puede ? '' : 'caro'}" data-ed="${t}" data-test="ed-${t}" ${bloq ? 'disabled' : ''} title="${bloq ?? ''}">
    ${tecla(t) ? `<kbd>${tecla(t)}</kbd>` : ''}<img src="${spriteEd[t].toDataURL()}" alt=""><b>${dd.nombre}</b><small>${pronto ? `🔒 Era ${dd.era}` : bloq?.startsWith('🔒') ? '🔒 Bloqueado' : bloq ? 'Ya construido' : costeHtml(dd.coste)}</small></button>`;
}
/** Edificios que se pueden levantar ya (sin candado, de tu era): para el contador de cada apartado. */
const disponible = (t: TipoEd) => !E.motivoNoEdificio(estado.eco, t, estado.ciudad?.nivel ?? 1) && (E.DEF[t].era ?? 1) <= E.eraDe(estado.eco);
const visibleEd = (t: TipoEd) => trucos.libre || (E.DEF[t].era ?? 1) <= E.eraDe(estado.eco) + 1;
function pintarMenu() {
  const m = $('menu-construir');
  if (m.hidden) return;
  if (m.dataset.v !== '2') { // esqueleto fijo (el buscador no se repinta para no perder lo escrito)
    m.dataset.v = '2';
    m.innerHTML = `<div class="titulo">Construir <span id="mc-migas"></span><input id="mc-busca" type="search" placeholder="🔍 Buscar edificio…" autocomplete="off"><button data-cerrar>Cerrar · Esc</button></div><div id="mc-cuerpo"></div><div class="detalle" id="mc-detalle"></div>`;
    ($('mc-busca') as HTMLInputElement).addEventListener('input', (e) => { menuBusca = (e.target as HTMLInputElement).value; firmaMenu = ''; pintarMenu(); });
  }
  const firma = E.ORDEN_ED.map((t) => +E.puedePagar(estado.eco, E.DEF[t].coste) + (E.motivoNoEdificio(estado.eco, t, estado.ciudad?.nivel ?? 1) ?? '')).join('') + colocando + edDetalle + menuAp + menuSub + menuBusca;
  if (firma === firmaMenu) return;
  firmaMenu = firma;
  const ap = MCO.apartado(menuAp), sb = MCO.sub(ap, menuSub);
  $('mc-migas').innerHTML = `<button class="miga" data-ir="raiz">Apartados</button>${ap ? ` › <button class="miga" data-ir="ap">${ap.icono} ${ap.nombre}</button>` : ''}${sb ? ` › <b>${sb.nombre}</b>` : ''}`;
  let html = '';
  const q = MCO.normal(menuBusca.trim());
  if (q) {
    const l = MCO.APARTADOS.flatMap((a) => a.subs.flatMap((x) => x.eds)).filter((t) => visibleEd(t) && MCO.normal(E.DEF[t].nombre).includes(q));
    html = l.length ? `<div class="lista">${l.map(botonEd).join('')}</div>` : '<div class="mc-vacio">Ningún edificio se llama así.</div>';
  } else if (!ap) {
    html = `<div class="mc-tarjetas">${MCO.APARTADOS.map((a) => {
      const eds = MCO.edificiosDe(a), n = eds.filter(disponible).length, puede = eds.some((t) => disponible(t) && E.puedePagar(estado.eco, E.DEF[t].coste));
      return `<button class="mc-tarjeta ${puede ? 'puede' : ''}" data-ap="${a.id}" data-test="ap-${a.id}"><span class="mc-ico">${a.icono}</span><b>${a.nombre}</b><small>${a.desc}</small><i>${n ? `${n} disponible${n > 1 ? 's' : ''}` : `🔒 ${eds.length} por desbloquear`}</i></button>`;
    }).join('')}</div>`;
  } else if (!sb) {
    html = `<div class="mc-tarjetas">${ap.subs.map((x) => {
      const eds = x.eds.filter(visibleEd), n = x.eds.filter(disponible).length;
      const img = x.herramienta ? `<span class="mc-ico">${x.herramienta === 'muros' ? '🧱' : x.herramienta === 'rampas' ? '⛰' : '🛤'}</span>` : eds[0] ? `<img src="${spriteEd[eds[0]].toDataURL()}" alt="">` : '<span class="mc-ico">🔒</span>';
      return `<button class="mc-tarjeta sub ${n || x.herramienta ? 'puede' : ''}" data-sub="${x.id}" data-test="sub-${x.id}">${img}<b>${x.nombre}</b><small>${x.desc}</small><i>${x.herramienta ? 'Abrir herramienta' : n ? `${n} de ${x.eds.length}` : `🔒 ${x.eds.length} por desbloquear`}</i></button>`;
    }).join('')}</div>`;
  } else {
    const l = sb.eds.filter(visibleEd);
    html = l.length ? `<div class="lista">${l.map(botonEd).join('')}</div>` : '<div class="mc-vacio">Aún no hay nada aquí: llega en eras futuras.</div>';
  }
  $('mc-cuerpo').innerHTML = html;
  const det = edDetalle ?? colocando, d = det ? E.DEF[det] : null, f = d ? falta(d.coste) : '';
  $('mc-detalle').innerHTML = d && det ? `<b>${d.nombre}.</b> ${d.desc}${E.motivoNoEdificio(estado.eco, det, estado.ciudad?.nivel ?? 1) ? ` <span class="falta">${E.motivoNoEdificio(estado.eco, det, estado.ciudad?.nivel ?? 1)}</span>` : f ? ` <span class="falta">Te falta: ${f}.</span>` : ''}` : ap ? `<b>${ap.nombre}.</b> ${sb ? sb.desc : ap.desc}` : 'Elige un apartado. Recuerda: todo edificio tiene que tocar una calle que llegue al castillo.';
}
/** v0.99.9: el tutorial señala un edificio del menú; si está dentro de otro apartado, señala el camino hasta él. */
function focoMenu(sel: string | null): string | null {
  const m = sel?.match(/^\[data-ed="(\w+)"\]$/);
  if (!m || document.querySelector(sel!)) return sel;
  const w = MCO.dondeEsta(m[1] as TipoEd);
  if (!w) return sel;
  return menuAp !== w.ap.id ? (menuAp ? '[data-ir="raiz"]' : `[data-ap="${w.ap.id}"]`) : `[data-sub="${w.sub.id}"]`;
}
/** Sube un nivel en el menú (Esc). true si había adónde subir. */
function menuArriba() {
  if (menuBusca) { menuBusca = ''; ($('mc-busca') as HTMLInputElement).value = ''; }
  else if (menuSub) menuSub = null;
  else if (menuAp) menuAp = null;
  else return false;
  firmaMenu = ''; pintarMenu(); A.sonar('menu-cerrar');
  return true;
}
$('menu-construir').addEventListener('pointerover', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-ed]');
  const t = (b?.dataset.ed as TipoEd) ?? null;
  if (t && t !== edDetalle) { edDetalle = t; pintarMenu(); }
});
$('menu-construir').addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('[data-cerrar]')) return cerrarMenu();
  const ir = (e.target as HTMLElement).closest<HTMLElement>('[data-ir]');
  if (ir) { if (ir.dataset.ir === 'raiz') menuAp = null; menuSub = null; menuBusca = ''; ($('mc-busca') as HTMLInputElement).value = ''; firmaMenu = ''; A.sonar('menu-abrir'); return pintarMenu(); }
  const ap = (e.target as HTMLElement).closest<HTMLElement>('[data-ap]');
  if (ap) { menuAp = ap.dataset.ap!; menuSub = null; edDetalle = null; firmaMenu = ''; A.sonar('menu-abrir'); return pintarMenu(); }
  const sb = (e.target as HTMLElement).closest<HTMLElement>('[data-sub]');
  if (sb) {
    const x = MCO.sub(MCO.apartado(menuAp), sb.dataset.sub!);
    if (x?.herramienta) { cerrarMenu(); alternarCaminos(true); trazo = x.herramienta === 'muros' ? 'muro' : x.herramienta === 'rampas' ? 'rampa' : 'camino'; barraTrazo(); return; } // murallas y calles se trazan
    menuSub = sb.dataset.sub!; edDetalle = null; firmaMenu = ''; A.sonar('menu-abrir'); return pintarMenu();
  }
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-ed]');
  if (b) elegirEdificio(b.dataset.ed as TipoEd);
});

function seleccionar(s: typeof seleccion) {
  if (s !== null && s !== seleccion) A.sonar('menu-abrir');
  seleccion = s;
  firmaPanel = '';
  if (s !== null) $('menu-construir').hidden = true, (colocando = null);
  pintarPanel();
}
let firmaPanel = '';
function pintarPanel() {
  const p = $('panel-ed');
  const c = estado.ciudad, eco = estado.eco;
  if (seleccion === null || !c) { p.hidden = true; return; }
  const b = seleccion === 'castillo' ? null : eco.edificios.find((x) => x.id === seleccion);
  if (seleccion !== 'castillo' && !b) { p.hidden = true; seleccion = null; return; }
  p.hidden = false;
  // progreso de obra (sin repintar todo)
  if (estado.ciudad?.mejora) { const m = estado.ciudad.mejora, bar = document.getElementById('obra-barra-c'), oe = document.getElementById('obra-estado-c'); if (bar) bar.style.width = `${Math.round((1 - m.obra / m.obraTotal) * 100)}%`; if (oe) oe.textContent = textoObra(OB.ID_CASTILLO, m.falta); }
  if (b && b.obra <= 0) { const st = document.getElementById('ed-stock'); if (st) st.textContent = textoStock(b); const dg = document.getElementById('ed-desgaste'); if (dg) dg.textContent = textoDesgaste(b); }
  if (b && b.obra > 0) { const bar = document.getElementById('obra-barra'); if (bar) bar.style.width = `${Math.round((1 - b.obra / b.obraTotal) * 100)}%`; const oe = document.getElementById('obra-estado'); if (oe) oe.textContent = textoObra(b.id, b.falta); }
  const ef = E.eficiencia(eco);
  let firma: string;
  let html: string;
  if (!b) {
    const sig = E.CASTILLO[c.nivel];
    firma = `c${c.nivel}o${OFR.cuentaFalta(faltaOfrenda(c))}m${JSON.stringify(eco.confin?.mat ?? {})}${c.mejora ? 'm' : ''}${sig ? +E.puedePagar(eco, sig.coste) : ''}${Math.floor(eco.poblacion)}${E.vivienda(eco, c)}${E.trabajadoresNecesarios(eco)}-${E.libres(eco)}${B.tieneCriadero(eco) ? '' : firmaEstablo()}`;
    html = `<h3>${KS.nombreCastillo(c.nivel)} de ${c.nombre}</h3><p class="sub">Nivel ${c.nivel} de ${E.NIVELES_CASTILLO} · territorio de ${c.radio} casillas</p>
      <div class="dato">Soberano <b>${rangoRey().titulo}</b></div>${KS.proximoRango(c.nivel, controlActual()) ? `<p class="nota">${KS.proximoRango(c.nivel, controlActual())}</p>` : ''}
      <div class="dato">Población <b>${eco.poblacion} / ${E.vivienda(eco, c)}</b></div>
      <div class="dato">Ciudadanos <b>${Math.floor(eco.poblacion)}</b> · colocados <b>${E.asignados(eco)}</b> · <b style="color:${E.libres(eco) ? '#ffcf9a' : '#9fdc7a'}">${E.libres(eco)} sin trabajo</b> <button data-acc="repartir">Repartir solos</button></div>
      <div class="dato">Impuestos <b>+${(eco.poblacion * 0.6 + c.nivel * 5).toFixed(0)} oro/min</b></div>
      <div class="dato">Almacenaje <b>${E.capacidad(eco, c)}</b> de cada recurso</div>
      <div class="dato">👷 Obreros <b>${(eco.obreros ?? []).length}</b> · ${(eco.obreros ?? []).filter((o) => o.estado !== 'libre').length} ocupados</div>
      ${rumbosHtml()}
      ${preparativosHtml()}
      ${medallasHtml()}
      ${sig ? `<div class="dato">🏰 Tamaño: <b>${tamCastillo(c.tam ?? c.nivel).w}×${tamCastillo(c.tam ?? c.nivel).h}</b> casillas → al mejorar crece a <b>${tamCastillo(c.nivel + 1).w}×${tamCastillo(c.nivel + 1).h}</b>${(() => { const e = estorbanCastillo(c, c.nivel + 1); return e.eds.length || e.muros ? ' · <span style="color:#ffb48a">hay edificios en medio: déjale sitio</span>' : ''; })()}</div>` : ''}
      ${c.mejora ? `<div class="dato">🏗 <b>Ampliando el castillo…</b></div><div class="progreso"><div id="obra-barra-c" style="width:${Math.round((1 - c.mejora.obra / c.mejora.obraTotal) * 100)}%"></div></div><div class="dato" id="obra-estado-c">${textoObra(OB.ID_CASTILLO, c.mejora.falta)}</div>${botonesPrioridad(c.mejora.prioridad)}` : sig ? `<div class="dato">Siguiente: <b>${KS.nombreCastillo(c.nivel + 1)}</b></div>${requisitosCastilloHtml(c)}${ofrendaHtml(c)}<div class="acciones"><button data-acc="mejorar-castillo" data-test="mejorar-castillo" ${E.puedePagar(eco, sig.coste) && !E.motivoNoCastillo(eco, c) && OFR.completa(faltaOfrenda(c)) && IG.tienePara(eco, IG.pideCastillo(c.nivel + 1)) ? '' : 'disabled'}>Mejorar a nivel ${c.nivel + 1} (territorio ${sig.radio})</button><div class="costes">${costeHtml(sig.coste)}</div></div>` : '<p class="sub">Nivel máximo</p>'}${B.tieneCriadero(eco) ? '' : `<h3 style="margin-top:10px;font-size:17px">Corral del castillo</h3>${panelBestias()}`}`;
  } else {
    const d = E.DEF[b.tipo];
    const prod = E.produccionEd(b, E.eraDe(eco)) * ef;
    const sigCoste = b.nivel < E.nivelMax(b.tipo, E.eraDe(eco)) ? E.costeMejora(b.tipo, b.nivel) : null;
    firma = `${b.id}-${b.nivel}-${b.asig}-${eco.picosMin?.[b.id] ?? ''}-${b.yac ? Math.floor(MN.quedan(estado.minas, b.yac) / 40) + '-' + (estado.minas.cerradas[b.id] ? 1 : 0) : ''}-${E.libres(eco)}-${b.obra > 0}-${b.vial?.toFixed(2)}-${E.eraDe(eco)}-${b.tipo === 'forja_ascenso' ? firmaForja() : ''}-${b.tipo === 'biblioteca' ? E.motivoNoEra(eco, c) + (eco.tec?.hechas.join() ?? '') + Math.ceil(eco.tec?.actual?.t ?? 0) + E.RECURSOS.map((r) => Math.floor(eco.rec[r] / 50)).join() : ''}-${b.tipo === 'cuartel' || b.tipo === 'hangar' || b.tipo === 'taller' || b.tipo === 'garaje' || b.tipo === 'puerto' || b.tipo === 'astillero' ? C.ENTRENABLES.map((t) => +E.puedePagar(eco, C.DEFU[t].coste!)).join('') + estado.mil.cola.length + (b.tipo === 'astillero' ? `|${estado.mil.flota?.length}|${eco.muelles?.length}` : '') : ''}-${sigCoste ? +E.puedePagar(eco, sigCoste) : ''}-${prod.toFixed(1)}-${b.tipo === 'mercado' ? E.RECURSOS.map((r) => Math.floor(eco.rec[r] / 50)).join() + MG.minutosParaCambio(Date.now()) : ''}-${b.tipo === 'criadero' || b.tipo === 'incubadora' ? firmaEstablo() : ''}-${b.tipo === 'casa' ? CF.categoria(b) + ':' + CF.objetivo(eco, b) : ''}-${b.tipo === 'colonia' ? firmaColonia(b.id) : ''}-${b.tipo === 'cuartel' ? firmaExp() : ''}-${JSON.stringify(eco.modelos ?? {})}`;
    let cuerpo = '';
    if (b.obra > 0) cuerpo = `<div class="dato">${b.nivel > 1 ? 'Mejorando…' : 'En obras…'}</div><div class="progreso"><div id="obra-barra" style="width:${Math.round((1 - b.obra / b.obraTotal) * 100)}%"></div></div><div class="dato" id="obra-estado">${textoObra(b.id, b.falta)}</div>${botonesPrioridad(b.prioridad)}`;
    else {
      if (b.yac) { const v = b.yac as unknown as MN.VetaMina, rest = MN.quedan(estado.minas, v), cer = estado.minas.cerradas[b.id]; cuerpo += `<div class="dato">${imgMineral(v.kind)} <b>${MN.INFO[v.kind].nombre}</b> · ${MN.RIQUEZA[v.riq]} · profundidad ${MN.PROFUNDIDAD(b.nivel)} m</div><div class="dato" style="color:${(eco.picosMin?.[b.id] ?? 0) >= (b.asig ?? 0) ? '#9fdc7a' : '#ffcf9a'}">⛏ Picos de minero <b>${eco.picosMin?.[b.id] ?? 0} / ${b.asig ?? 0}</b> · cada minero necesita un ${MI.PICOS[MI.MINERALES[v.kind].tier].nombre.toLowerCase()} o mejor (se fabrican en la Mochila, U)</div><div class="dato">Reserva <b>${Math.floor(rest)} / ${MN.reservaDe(v.riq)}</b> · extrae <b>${(MN.produccionMina(b.nivel, v, E.eraDe(eco)) * E.efEd(eco, b) * E.logistica(eco, c, b)).toFixed(1)}/min</b> · puntales <b>${MN.puntales(b.nivel).toFixed(1)} madera/min</b></div>${cer ? `<div class="dato" style="color:#ff8a70">💥 Galería cerrada ${Math.ceil(cer)} s</div>` : rest <= 0 ? '<div class="dato" style="color:#ff8a70">⛏ Yacimiento agotado: puedes demolerla.</div>' : ''}`; }
      if (TP.recursoEd(b)) cuerpo += `<div class="dato" id="ed-stock">${textoStock(b)}</div>`;
      if (MT.seGasta(b)) cuerpo += `<div class="dato" id="ed-desgaste">${textoDesgaste(b)}</div>`;
      if (d.produce) cuerpo += `<div class="dato">Produce <b>${prod.toFixed(1)} ${E.NOMBRE_RECURSO[d.produce.r].toLowerCase()}/min</b></div><div class="dato">Terreno <b>${Math.round(b.factor * 100)}%</b> · eficiencia <b>${Math.round(ef * 100)}%</b></div>`;
      if (d.vivienda) cuerpo += `<div class="dato">Aloja <b>${d.vivienda * b.nivel}</b> ciudadanos${b.tipo === 'casa' ? ` · <b>${b.nivel}</b> ${b.nivel > 1 ? 'familias (una por planta)' : 'familia'}${b.nivel >= E.nivelMax('casa', E.eraDe(eco)) && E.eraDe(eco) < 3 ? ' · la 4.ª planta llega con la Era del Vapor' : ''}` : ''}</div>`;
      if (E.lenaCasa(b) > 0) cuerpo += `<div class="dato" style="color:${E.sinLena(eco) ? '#ff9a80' : '#9cd8ff'}">❄ Invierno: gasta <b>${E.lenaCasa(b).toFixed(2)} madera/min</b> en leña${E.sinLena(eco) ? ' — ¡sin madera pasan frío!' : ''}</div>`;
      if (d.almacen) cuerpo += `<div class="dato">Almacena <b>+${d.almacen * b.nivel}</b> de cada recurso</div>`;
      if (b.vial !== undefined) cuerpo += `<div class="dato">Caminos <b style="color:${b.vial >= K.BONO_CONECTADO ? '#9fdc7a' : b.vial >= 1 ? '#ffcf9a' : '#ff8a70'}">${b.vial === K.CASTIGO_AISLADO ? 'sin calle al castillo (−50 %)' : b.vial >= K.BONO_CONECTADO ? 'conectado (+25 %)' : `atascado (${Math.round((b.vial - 1) * 100)} %)`}</b></div>`;
      { const me = ME.textoMejoraEra(b.tipo, E.eraDe(eco)); if (me) cuerpo += `<div class="dato">⚙ <b>${esc(me)}</b> <small>(mejora al subir de era)</small></div>`; }
      if (b.tipo === 'cuerpo_guardia') cuerpo += `<div class="dato">💂 ${estado.mil.unidades.filter((u) => u.guardiaDe === b.id && u.vida > 0).length}/${guardiasDe(b)} guardias · 🧪 elixir: <b>${estado.noche.elixir}</b> dosis · día ${diaReino()}</div><div class="fila"><button class="primario" data-acc="elixir">🧪 Preparar Elixir de la verdad (${costeHtml(NC.COSTE_ELIXIR)}) → ${NC.DOSIS_ELIXIR} dosis</button></div><p class="sub">Con elixir, tus guardias desenmascaran a los cambiapieles (${Math.round(NC.probCaza(estado.mil.unidades.filter((u) => u.tipo === 'guardia' && u.vida > 0).length) * 100)} % cada noche). Bestiario: ⇧Y.</p><div class="fila">${NC.ORDEN_POCIMAS.map((p) => { const d = NC.POCIMAS[p]; return `<button data-acc="pocima" data-v="${p}" title="${esc(d.desc)}">${d.icono} ${d.nombre} (${costeHtml(d.coste)}) · tienes ${estado.noche.pocimas[p] ?? 0}</button>`; }).join('')}</div><div class="fila">${IF.ORDEN_INF.map((t) => { const d = IF.INFILTRADOS[t]; return `<button data-acc="remedio" data-v="${t}" title="${esc(`Contra el ${d.nombre}: ${d.remedio.desc}`)}">${d.remedio.icono} ${d.remedio.nombre} (${costeHtml(d.remedio.coste)}) · tienes ${estado.noche.rem?.[t] ?? 0}</button>`; }).join('')}</div><p class="sub">Remedios contra los INFILTRADOS (${IF.DOSIS_REMEDIO} noches): 🧂 mimocofre · 🗝 sosias · 🔥 carcoma · ⛲ ahogapozos · 🪩 usurpador. Pócimas (${NC.DOSIS_POCIMA} dosis): la beben solas las noches en que viene su monstruo. 🦉 contra la Bruma ciega · 🐂 contra el Acechador · 🐕 contra los cambiapieles.</p>`;
      if (b.tipo === 'farola' || b.tipo === 'casa') cuerpo += `<div class="dato">${LU.textoLuces(eco)}${b.tipo === 'casa' ? (LU.iluminado(lucesCiudad().l, b.x + 1, b.y + 1) ? ' · <b>esta casa tiene luz</b>' : ' · <b>esta casa está a oscuras</b>: pon una farola cerca') : ''}</div>`; // v0.99.11
      if (d.trabajadores && b.asig !== undefined) cuerpo += `<div class="dato">Trabajadores <button data-acc="trab-" ${b.asig ? '' : 'disabled'}>−</button> <b style="color:${b.asig >= E.puestos(b) ? '#9fdc7a' : '#ffcf9a'}">${b.asig} / ${E.puestos(b)}</b> <button data-acc="trab+" ${b.asig < E.puestos(b) && E.libres(eco) ? '' : 'disabled'}>+</button> <small>(${E.libres(eco)} libres)</small></div>${d.produce && E.logistica(eco, c, b) < 1 ? `<div class="dato" style="color:#ff8a70">📦 Lejos del almacén: los porteadores rinden ${Math.round(E.logistica(eco, c, b) * 100)}%. Construye un almacén cerca o une con caminos.</div>` : ''}`;
      else if (d.trabajadores) cuerpo += `<div class="dato">Trabajadores <b>${E.puestos(b)}</b></div>`;
      if (b.tipo === 'mercado')
        cuerpo += (() => {
          const ahora = Date.now();
          return `<div class="mercado"><div class="dato">🌍 Mercado global · nueva cotización en <b>${MG.minutosParaCambio(ahora)} min</b></div>${E.RECURSOS.filter((r) => r !== 'oro').map((r) => {
            const f = MG.factorGlobal(r, ahora), tend = MG.tendencia(r, ahora), et = MG.etiqueta(f);
            const col = et === 'barato' ? '#9fdc7a' : et === 'caro' ? '#ff8a70' : '#e8dfc8';
            return `<div class="fila-m"><img src="${iconoRecurso[r]}" alt=""><span>${E.NOMBRE_RECURSO[r]} <b class="cot" style="color:${col}" title="${et}">${tend} ×${f.toFixed(2)}</b></span>
          <button data-acc="comprar" data-r="${r}" title="Pagas ${E.precioMercado(eco, r, 50, true, f)} oro">+50</button><button data-acc="vender" data-r="${r}" title="Te dan ${E.precioMercado(eco, r, 50, false, f)} oro">−50</button></div>`;
          }).join('')}<p class="sub">Los precios cambian cada 10 min y son los mismos para todos los reinos: compra cuando esté verde (barato) y vende cuando esté rojo (caro). Vender da la mitad.</p>${(() => { const pm = puebloMercader(); if (!pm || !estado.ciudad) return ''; const d = Math.hypot(pm.x - estado.ciudad.x, pm.y - estado.ciudad.y); return `<p class="nota">🐪 Nada llega por arte de magia: lo que compras (o el oro de lo que vendes) lo trae una caravana desde <b>${pm.nombre}</b>, a unos <b>${tiempoTexto(Math.max(TR.DUR_MIN, d / velCaravanas()))}</b> de viaje.</p>`; })()}</div>`;
        })();
      cuerpo += `<div class="acciones"><button data-acc="rotar" title="Girar el edificio">↻ Girar (${NOMBRES_LADO[b.rot ?? 0]})</button></div>`;
      if (b.tipo === 'granja' || b.tipo === 'herreria') { const ax = ANX.ANEXOS[b.tipo]; cuerpo += b.anexo ? `<p class="sub">${ax.icono} <b>${ax.nombre}</b> ✓ — ${ax.desc}</p>` : `<div class="acciones"><button data-acc="anexo" ${E.puedePagar(eco, ax.coste) ? '' : 'disabled'}>${ax.icono} Ampliar: ${ax.nombre}</button><div class="costes">${costeHtml(ax.coste)}</div></div><p class="sub">${ax.desc}</p>`; }
      if (b.tipo === 'casa') cuerpo += b.patio ? `<p class="sub">🌻 Patio: <b>${PAT.ETAPAS[b.patio]}</b>${b.patio < 4 ? ' (crece solo)' : ''}</p>` : `<div class="acciones"><button data-acc="patio" ${E.puedePagar(eco, PAT.COSTE_PATIO) ? '' : 'disabled'}>🌻 Añadir patio</button><div class="costes">${costeHtml(PAT.COSTE_PATIO)}</div></div><p class="sub">El patio crece solo: huerto → gallinero → taller → colmena. Da comida, oro y ánimo.</p>`;
      if (sigCoste) cuerpo += `<div class="acciones"><button data-acc="mejorar" data-test="mejorar" ${E.puedePagar(eco, sigCoste) ? '' : 'disabled'}>Mejorar a nivel ${b.nivel + 1}</button><div class="costes">${costeHtml(sigCoste)}</div></div>`;
    }
    if (b.obra <= 0 && b.tipo === 'cuartel') cuerpo += panelCuartel('cuartel') + panelArsenal() + panelExpediciones(); // v0.80 / v0.99.21
    if (b.obra <= 0 && b.tipo === 'hangar') cuerpo += panelCuartel('hangar');
    if (b.obra <= 0 && b.tipo === 'taller') cuerpo += panelCuartel('taller');
    if (b.obra <= 0 && b.tipo === 'garaje') cuerpo += panelCuartel('garaje');
    if (b.obra <= 0 && b.tipo === 'ganaderia') cuerpo += panelGanaderia(b); // v0.99.64
    if (b.obra <= 0 && b.tipo === 'astillero') cuerpo += panelAstillero() + panelCuartel('astillero'); // v0.99.60
    if (b.obra <= 0 && b.tipo === 'puerto' && E.eraDe(estado.eco) >= 2) cuerpo += panelCuartel('puerto'); // v0.99.21: tropas de mar desde la era 2
    if (b.obra <= 0 && b.tipo === 'puerto') { const m = MO.elegido('barco', E.eraDe(eco), eco.modelos), oro = Math.round(MC.oroLlegada('barco', b.nivel) * ME.valorEra(b.tipo, E.eraDe(eco)) * m.carga); cuerpo += `<p class="sub">⛵ Barco mercante: <b>${m.nombre}</b> — ${m.desc} Trae ${oro} oro cada ${m.cada} s.</p><div class="dato">${botonesModelo('barco')}</div>`; } // v0.99.54: modelos
    if (b.obra <= 0 && b.tipo === 'estacion') cuerpo += panelTren(b); // v0.99.57: locomotora y vagones
    if (b.obra <= 0 && b.tipo === 'estacion') cuerpo += panelEstacion(b);
    if (b.obra <= 0 && b.tipo === 'biblioteca') cuerpo += panelBiblioteca() + panelTecnologia() + panelReliquias() + panelZ4();
    if (b.obra <= 0 && b.tipo === 'puerto') cuerpo += panelZ4(); // v0.99.149
    if (b.obra <= 0 && b.tipo === 'forja_ascenso') cuerpo += panelForja(); // v0.99.150
    if (b.obra <= 0 && b.tipo === 'casa') { // v0.71: categoría y necesidades (Kingdoms Reborn)
      const cat = CF.categoria(b), cub = CF.cubiertas(eco, b), obj = CF.objetivo(eco, b);
      cuerpo += `<div class="dato">🏡 <b>${CF.CATEGORIAS[cat]}</b>${obj > cat ? ` · mejorando a ${CF.CATEGORIAS[obj]}…` : obj < cat ? ` · empeorando a ${CF.CATEGORIAS[obj]}…` : ''}${CF.EXTRA_VECINOS[cat] ? ` · +${CF.EXTRA_VECINOS[cat] * b.nivel} vecinos` : ''}${CF.EXTRA_IMPUESTOS[cat] ? ` · +${Math.round(CF.EXTRA_IMPUESTOS[cat] * 100)} % impuestos` : ''}</div>
        ${CF.NECESIDADES.map((n) => `<div class="dato" style="color:${cub[n.id] ? '#9fdc7a' : '#ffb48a'}">${cub[n.id] ? '✔' : '✖'} ${n.nombre} a ${CF.radioDe(n, E.eraDe(eco))} casillas</div>`).join('')}
        <p class="nota">Con más necesidades cubiertas cerca, la casa mejora sola poco a poco (hasta Mansión).</p>`;
    }
    if (b.obra <= 0 && b.tipo === 'colonia') cuerpo += panelColonia(b); // v0.78: miniciudad
    if (b.obra <= 0 && b.tipo === 'herreria') cuerpo += `<div class="dato">Tus tropas y torres pegan <b>+${Math.round((E.bonoAtaque(eco) - 1) * 100)} %</b></div>`;
    if (b.obra <= 0 && b.tipo === 'forja') cuerpo += `<div class="dato">Producción de la ciudad <b>+${Math.round((E.bonoProduccion(eco) - 1) * 100)} %</b></div>`;
    if (b.obra <= 0 && b.tipo === 'torre') cuerpo += `<div class="dato">Alcance <b>${9 + b.nivel} casillas</b> · daño <b>${(8 * (1 + 0.5 * (b.nivel - 1)) * E.bonoAtaque(eco)).toFixed(0)}</b> cada 1,2 s</div>`;
    if (b.obra <= 0 && b.tipo === 'canon') cuerpo += `<div class="dato">Alcance <b>${13 + b.nivel} casillas</b> · daño <b>${(26 * (1 + 0.5 * (b.nivel - 1)) * E.bonoAtaque(eco)).toFixed(0)}</b> cada 2,6 s</div>`;
    if (b.obra <= 0 && b.tipo === 'criadero') cuerpo += panelBestias();
    if (b.obra <= 0 && b.tipo === 'incubadora') cuerpo += panelIncubadora();
    cuerpo += `<div class="acciones"><button data-acc="derribar" class="peligro">Derribar (devuelve la mitad)</button></div>`;
    html = `<h3>${d.nombre}</h3><p class="sub">Nivel ${b.nivel} · ${d.desc}</p>${cuerpo}`;
  }
  if (firma === firmaPanel) return;
  firmaPanel = firma;
  p.innerHTML = `<button class="cerrar" data-acc="cerrar">✕</button>${html}`;
}
document.addEventListener('click', (e) => { // v0.99.54: elegir modelo de transporte
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-modelo]');
  if (!b) return;
  const [cl, id] = b.dataset.modelo!.split(':') as [MO.Clase, string];
  (estado.eco.modelos ??= {})[cl] = id;
  const m = MO.elegido(cl, E.eraDe(estado.eco), estado.eco.modelos);
  avisar(`Ahora usarás: ${m.nombre}. ${m.desc}`, 'bien'); A.sonar('menu-abrir');
  firmaPanel = ''; firmaVial = ''; const bt = $('barra-trazo'); bt.dataset.f = ''; barraTrazo(); guardar();
});
$('panel-ed').addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-acc]');
  if (!el) return;
  const c = estado.ciudad!, eco = estado.eco;
  const b = typeof seleccion === 'number' ? eco.edificios.find((x) => x.id === seleccion) : undefined;
  switch (el.dataset.acc) {
    case 'cerrar': seleccionar(null); return;
    case 'z4escarcha': { // v0.99.151
      const c = FP.COSTE_ARMADURA_ESCARCHA;
      if (estado.z4.escarcha || !estado.z4.hecho.climatizada) break;
      if (!IG.tienePara(eco, c.mat)) { avisar(`Te falta ${IG.textoMat(c.mat)}.`, 'mal'); break; }
      if (!E.pagar(eco, c.rec as never)) { avisar('Te faltan recursos.', 'mal'); break; }
      IG.gastar(eco, c.mat); estado.z4.escarcha = true; A.sonar('victoria', 0.7);
      avisar('🌨 Armadura de escarcha forjada: las ventiscas del norte ya no frenan al Rey.', 'bien'); firmaPanel = ''; guardar();
      break;
    }
    case 'z4desmontar': { const ps = estado.z4.puestos ?? [], i = +el.dataset.v!; if (ps[i]) { ps.splice(i, 1); avisar('Puesto avanzado desmontado.'); firmaPanel = ''; guardar(); } break; }
    case 'ascender': { // v0.99.150: Forja del Ascenso
      const t = el.dataset.u as TipoU, u = (tropasPorTipo().get(t) ?? [])[0];
      if (!u) break;
      const s = ASC.ASCENSO[t], no = ASC.motivoAscenso(t, tropaAbierta); if (no || !s) { avisar(no ?? '', 'mal'); break; }
      if (!E.pagar(eco, ASC.costeAscenso(C.DEFU[s.a]) as never)) { avisar('Te faltan recursos.', 'mal'); break; }
      const antes = C.DEFU[t].nombre; ASC.ascender(u, (x) => C.vidaMax(x)); A.sonar('golpe', 0.8); A.sonar('entrenar'); JG.confeti(u.x, u.y - 1, 24);
      avisar(`⚒ Tu ${antes.toLowerCase()} sale de la forja convertido en ${C.DEFU[s.a].nombre.toLowerCase()}.`, 'bien'); firmaPanel = ''; guardar();
      break;
    }
    case 'acondicionar': { // v0.99.150: estabilizadores polares para los voladores que ya tenías
      if (!estado.z4.vuelo) break;
      let n = 0;
      for (const u of voladoresSinEstabilizar()) { if (!E.pagar(eco, ASC.COSTE_ACONDICIONAR as never)) break; u.polar = true; n++; }
      if (!n) { avisar('Te faltan recursos.', 'mal'); break; }
      A.sonar('maquina', 0.8); avisar(`🌬 ${n} volador${n === 1 ? '' : 'es'} con estabilizadores polares: ya cruzan las turbulencias del norte.`, 'bien'); firmaPanel = ''; guardar();
      break;
    }
    case 'z4': { const sb = el.dataset.v as Z4.Saber, no = Z4.motivoConstruir(estado.z4, sb, hayPuerto()); if (no) { avisar(no, 'mal'); break; } // v0.99.149
      if (!E.pagar(eco, Z4.COSTE_CONSTRUIR[sb] as never)) { avisar('Te faltan recursos.', 'mal'); break; }
      estado.z4.hecho[sb] = true; A.sonar('victoria'); avisar(sb === 'rompehielos' ? '🧊 ¡Tu Puerto bota el ROMPEHIELOS! Ya puedes navegar por la banquisa del norte hacia el continente helado.' : '🧥 ¡Armaduras climatizadas para todo tu ejército! El frío de la Z4 ya no os hace daño.', 'bien'); firmaPanel = ''; guardar(); break; }
    case 'trab+': case 'trab-': { if (b) { E.asignar(eco, b.id, el.dataset.acc === 'trab+' ? 1 : -1); b.tope = el.dataset.acc === 'trab+' && (b.asig ?? 0) >= E.puestos(b) ? undefined : b.asig; } break; } // v0.99: lo puesto a mano es el tope del reparto automático
    case 'prio': { const p = +el.dataset.p!; if (b) b.prioridad = p === OB.PRIO_NORMAL ? undefined : p; else if (c.mejora) c.mejora.prioridad = p === OB.PRIO_NORMAL ? undefined : p; break; } // v0.70
    case 'loco': { const t = (eco.tren = FC.normalizar(eco.tren)), l = FC.LOCOS.find((x) => x.id === el.dataset.v); if (!l) break; // v0.99.57
      if (!t.locos!.includes(l.id)) { if (!E.pagar(eco, l.coste)) { avisar('Te faltan recursos para esa locomotora.', 'mal'); break; } t.locos!.push(l.id); avisar(`🚂 Has comprado la locomotora ${l.nombre}.`, 'bien'); }
      t.loco = l.id; A.sonar('menu-abrir'); firmaPanel = ''; break; }
    case 'vagon+': { const t = (eco.tren = FC.normalizar(eco.tren)), v = el.dataset.v as FC.TipoVagon, dv = FC.VAGONES[v]; if (!dv || !b) break;
      if (t.vagones.length >= FC.maxVagones(b.nivel)) { avisar('No caben más vagones en el andén: sube de nivel la estación.', 'mal'); break; }
      if (!E.pagar(eco, dv.coste)) { avisar('Te faltan recursos para ese vagón.', 'mal'); break; }
      t.vagones.push(v); if (!FC.arranca(t)) avisar('⚠ Con ese vagón el tren ya no arranca: quita alguno o cambia de locomotora.', 'mal'); A.sonar('construir'); firmaPanel = ''; break; }
    case 'apeadero': { const t = (eco.tren = FC.normalizar(eco.tren)), n = t.apeaderos ?? 0; if (n >= FC.MAX_APEADEROS) break; // v0.99.58
      if (!E.pagar(eco, FC.costeApeadero(n))) { avisar('Te faltan recursos para el apeadero.', 'mal'); break; }
      t.apeaderos = n + 1; avisar(`🚉 Apeadero construido en la vía: el tren comercia por el camino (+${Math.round(FC.BONO_APEADERO * 100)} % de carga).`, 'bien'); A.sonar('construir'); firmaPanel = ''; break; }
    case 'vagon-': { const t = (eco.tren = FC.normalizar(eco.tren)), i = +el.dataset.v!, v = t.vagones[i]; if (!v) break;
      t.vagones.splice(i, 1); for (const [r, q] of Object.entries(FC.devolucion(v)) as [Recurso, number][]) eco.rec[r] += q; firmaPanel = ''; break; }
    case 'repartir': { E.repartirAuto(eco); break; }
    case 'colonos': { if (b) { const n = el.dataset.n === 'justos' ? COL.colonosJustos(eco.colonias![b.id], E.puestosColonia(eco, b.id), E.plazasColonia(eco, b.id)) : +el.dataset.n!; const q = E.moverColonos(eco, b.id, n); if (!q && n > 0) avisar('No caben más colonos (construye casas en la colonia) o no te quedan ciudadanos.'); } break; } // v0.78
    case 'exp-s': { expSold = Math.max(EX.MIN_TROPAS, Math.min(30, expSold + +el.dataset.d!)); firmaPanel = ''; break; } // v0.80
    case 'exp-m': { expMin = Math.max(EX.MIN_MINEROS, Math.min(EX.MAX_MINEROS, expMin + +el.dataset.d!)); firmaPanel = ''; break; }
    case 'expedicion': { lanzarExpedicion(el.dataset.clave!); break; }
    case 'elixir': { prepararElixir(); firmaPanel = ''; break; }
    case 'pocima': { prepararPocima(el.dataset.v as NC.IdPocima); firmaPanel = ''; break; }
    case 'remedio': { const t = el.dataset.v as IF.TipoInf, d = IF.INFILTRADOS[t]; if (!d) break; if (!E.pagar(estado.eco, d.remedio.coste)) { avisar(`No tienes recursos para ${d.remedio.nombre}.`, 'mal'); break; } IF.prepararRemedio(estado.noche, t); A.sonar('construir'); avisar(`${d.remedio.icono} ${d.remedio.nombre}: ${IF.DOSIS_REMEDIO} noches de protección contra el ${d.nombre.toLowerCase()}.`, 'bien'); guardar(); firmaPanel = ''; break; }
    case 'arsenal': { forjarArsenal(el.dataset.v ?? ''); firmaPanel = ''; break; } // v0.99.21
    case 'guarnicion': { if (b) moverTropas(b.id, +el.dataset.n!); break; }
    case 'tren': { if (b) viajarEnTren(b, +el.dataset.x!, +el.dataset.y!, el.dataset.n ?? '?'); break; }
    case 'arbol': { abrirArbol('tec'); break; }
    case 'investigar': { investigarTec(el.dataset.tec as IdTec); break;
    }
    case 'prep': { // v0.99.39
      const id = el.dataset.v as PRP.IdPrep, era = E.eraDe(eco), coste = PRP.PREPS[id].coste(era);
      const no = PRP.motivoNo(estado.preparativos, id, era, hordaActiva, !!eco.muros?.length);
      if (no) { avisar(no, 'mal'); break; }
      if (!E.puedePagar(eco, coste)) { avisar('No te llega.', 'mal'); break; }
      E.pagar(eco, coste); PRP.comprar(estado.preparativos, id); A.sonar('construir'); avisar(`${PRP.PREPS[id].icono} ${PRP.PREPS[id].nombre}: listo para la próxima horda.`, 'bien'); firmaPanel = ''; guardar();
      break;
    }
    case 'rumbo': { // v0.99.32
      const regalo = RB.elegir(estado.rumbos, E.eraDe(eco), Number(el.dataset.era), el.dataset.c as RB.Camino);
      if (regalo) { for (const [k, v] of Object.entries(regalo) as [Recurso, number][]) eco.rec[k] += v; const d = RB.camino(Number(el.dataset.era), el.dataset.c as RB.Camino); avisar(`🧭 Camino elegido: ${d.icono} ${d.nombre}. ${RB.textoEf(d.ef)}.`, 'bien'); anotarCronica('camino', d.nombre, E.ERAS[Number(el.dataset.era) - 1].nombre); A.sonar('objetivo'); firmaPanel = ''; guardar(); }
      break;
    }
    case 'avanzar-era':
      if (E.avanzarEra(eco, c)) {
        actualizarBotones();
        A.sonar('victoria');
        avisar(`¡Tu pueblo entra en la ${E.ERAS[E.eraDe(eco) - 1].nombre}! ${E.ERAS[E.eraDe(eco) - 1].lema}`, 'bien');
        anotarCronica('era', E.ERAS[E.eraDe(eco) - 1].nombre);
        avisar('🧭 Nueva era, nuevo camino: elige en el castillo si tu reino crece como ciudad, ejército o comercio.', 'bien');
        firmaMenu = ''; firmaPanel = '';
      }
      break;
    case 'mejorar-castillo': {
      const sig = E.CASTILLO[c.nivel];
      const faltaC = E.motivoNoCastillo(eco, c);
      if (faltaC) { avisar(`Para mejorar el castillo necesitas: ${faltaC}.`, 'mal'); break; }
      if (c.mejora) { avisar('El castillo ya está en obras: espera a que los obreros terminen.', 'mal'); break; }
      { const es = estorbanCastillo(c, c.nivel + 1); if (es.eds.length || es.muros) { avisar(`🏰 El castillo CRECE en este nivel (${tamCastillo(c.nivel + 1).w}×${tamCastillo(c.nivel + 1).h} casillas): deja libre su nueva huella. Estorban: ${[...new Set(es.eds.map((b) => E.DEF[b.tipo].nombre.toLowerCase()))].join(', ')}${es.muros ? `${es.eds.length ? ', ' : ''}${es.muros} tramo(s) de muro` : ''}. Se marca en rojo en el mapa.`, 'mal'); huellaAviso = performance.now() + 8000; break; } }
      { const fo = OFR.cuentaFalta(faltaOfrenda(c)); if (fo) { avisar(`📜 Falta la ofrenda de minerales: ${fo} (mira la lista en el panel del castillo).`, 'mal'); break; } }
      { const pc = IG.pideCastillo(c.nivel + 1); if (!IG.tienePara(eco, pc)) { avisar(`⚙ Este nivel pide materiales de las Tierras Reinadas: ${IG.textoMat(pc)}. Saquea las ciudades de los Reinos del Confín (al este del Estrecho).`, 'mal'); break; } }
      if (sig && E.pagar(eco, sig.coste)) {
        OFR.entregar(c.nivel + 1, estado.equipo); // v0.92: los minerales de la ofrenda se gastan
        IG.gastar(eco, IG.pideCastillo(c.nivel + 1)); // v0.99.15: y los materiales del Confín
        // v0.45: la mejora la hacen los obreros (llevan los materiales y construyen); al terminar sube de nivel
        const t = 20 + 8 * c.nivel;
        c.mejora = { falta: E.materiales(sig.coste), obra: t, obraTotal: t };
        A.sonar('construir'); avisar('🏗 Obras en el castillo: los obreros llevarán los materiales y lo ampliarán.');
        firmaPanel = '';
      }
      break;
    }
    case 'rotar':
      if (b) {
        const nr = ((b.rot ?? 0) + 1) % 4, a0 = HU.tam(b), a1 = HU.tam(b, nr);
        if (a0[0] !== a1[0] || a0[1] !== a1[1]) { // v0.99.108: al girar cambia la huella (4×3 → 3×4): tiene que caber
          const no = motivoNoColocar(b.tipo, b.x, b.y, nr, b.id);
          if (no && no !== 'No tienes recursos suficientes.') { avisar(`No se puede girar: ${no}`, 'mal'); break; }
        }
        b.rot = nr; A.sonar('menu-abrir', 0.3, 500); firmaPanel = ''; guardar();
      }
      break;
    case 'anexo':
      if (b && (b.tipo === 'granja' || b.tipo === 'herreria') && !b.anexo && E.pagar(eco, ANX.ANEXOS[b.tipo].coste)) { b.anexo = true; A.sonar('terminado', 0.6, 300); avisar(`${ANX.ANEXOS[b.tipo].icono} ${ANX.ANEXOS[b.tipo].nombre}: ${ANX.ANEXOS[b.tipo].desc}`, 'bien'); firmaPanel = ''; guardar(); }
      break;
    case 'patio':
      if (b && b.tipo === 'casa' && !b.patio && E.pagar(eco, PAT.COSTE_PATIO)) { PAT.hacerPatio(b); A.sonar('terminado', 0.6, 300); avisar('🌻 Empieza a crecer un patio: huerto, gallinero, taller y colmena.', 'bien'); firmaPanel = ''; guardar(); }
      break;
    case 'mejorar':
      if (b && b.nivel < E.nivelMax(b.tipo, E.eraDe(eco)) && E.pagar(eco, E.costeMejora(b.tipo, b.nivel))) { b.falta = E.materiales(E.costeMejora(b.tipo, b.nivel)); b.nivel++; b.obraTotal = b.obra = E.obraMejora(b.tipo, b.nivel); A.sonar('construir'); }
      break;
    case 'entrenar': {
      const t = el.dataset.u as TipoU;
      if ((C.DEFU[t].era ?? 1) > E.eraDe(eco)) break;
      if (ASC.esPolar(t) && !estado.z4.vuelo) { avisar('Es una tropa polar: antes tienen que rendírsete los cuatro reinos del hielo (Z4).', 'mal'); break; } // v0.99.150
      if (C.DEFU[t].tec && !TC.tiene(eco, C.DEFU[t].tec!)) { avisar(`Antes hay que investigar «${TC.TEC[C.DEFU[t].tec!].nombre}» en la Biblioteca.`, 'mal'); break; }
      if (C.NECESITA_CRIADERO.has(t) && !eco.edificios.some((x) => x.tipo === 'criadero' && x.obra <= 0)) { avisar(`${C.DEFU[t].nombre}: necesitas un Criadero de reptiles.`, 'mal'); break; }
      if (ARD.esBarco(t)) { const no = motivoBarco(t); if (no) { avisar(no, 'mal'); break; } }
      if (!MAQUINAS.has(t) && eco.poblacion <= 2) { avisar('Necesitas más ciudadanos: cada soldado sale de tu población.'); break; }
      if (!E.pagar(eco, C.DEFU[t].coste!)) { avisar('No tienes recursos suficientes.'); break; }
      if (!MAQUINAS.has(t)) eco.poblacion--;
      if (ARD.esBarco(t) && ARD.BARCOS[t].mat) { const d = IG.datos(eco); for (const [k, q] of Object.entries(ARD.BARCOS[t].mat!)) d.mat[k as IG.IdMat] = (d.mat[k as IG.IdMat] ?? 0) - (q as number); }
      C.entrenar(estado.mil, t);
      A.sonar('entrenar');
      break;
    }
    case 'barda': { // v0.99.45
      const b = estado.establo.lista.find((x) => x.id === +el.dataset.b!), id = el.dataset.v as BD.IdBarda;
      if (!b || !BD.esBarda(id)) break;
      const d = BD.BARDAS[id], no = BD.motivoNo(id, E.eraDe(eco), b.crece <= 0, E.puedePagar(eco, d.coste));
      if (no) { avisar(no, 'mal'); break; }
      E.pagar(eco, d.coste); b.barda = id; A.sonar('construir');
      avisar(`🛡 ${b.nombre} ya lleva la ${d.nombre.toLowerCase()}.${b.lugar === 'ejercito' ? ' Se notará la próxima vez que salga del criadero.' : ''}`, 'bien');
      break;
    }
    case 'montar': montar(+el.dataset.b!); break;
    case 'desmontar': montar(null); break;
    case 'alistar': alistar(+el.dataset.b!); break;
    case 'retirar': retirar(+el.dataset.b!); break;
    case 'soltar': liberarBestia(+el.dataset.b!); break;
    case 'incubar': {
      const no = B.incubar(estado.establo, eco, el.dataset.esp as Especie);
      if (no) avisar(no);
      else { A.sonar('construir'); avisar('Huevo en la incubadora: eclosionará en 90 s'); }
      break;
    }
    case 'derribar':
      A.sonar('obra');
      if (b) {
        for (const r of E.RECURSOS) eco.rec[r] += Math.floor((E.DEF[b.tipo].coste[r] ?? 0) / 2);
        eco.edificios = eco.edificios.filter((x) => x !== b);
        seleccionar(null);
      }
      break;
    case 'comprar':
    case 'vender':
      if (comerciarConCaravana(el.dataset.r as Recurso, 50, el.dataset.acc === 'comprar')) A.sonar('monedas');
      else avisar(el.dataset.acc === 'comprar' ? 'No te llega el oro (o el almacén está lleno).' : 'No tienes 50 para vender.');
      break;
  }
  firmaPanel = '';
  guardar();
  pintarPanel();
});

// ---------------- Barra de recursos ----------------
{
  $('recursos').innerHTML = E.RECURSOS.map((r) => `<div class="rec" title="${E.NOMBRE_RECURSO[r]}: lo que tienes / lo que cabe en tus almacenes, y lo que ganas por minuto"><img id="ico-${r}" alt=""><b id="r-${r}">0</b><small id="t-${r}"></small></div>`).join('') +
    `<div class="rec" title="Población: ciudadanos / plazas de vivienda. Construye casas para que crezca"><img id="ico-pob" alt=""><b id="r-pob">0</b><small id="t-pob">habitantes</small></div>` +
    `<div class="rec" id="rec-casa" title="Casas: vecinos con casa / plazas de vivienda. Los que no tienen casa duermen a la puerta del castillo; si en 2 días no les das casa, se manifiestan."><span class="ico-emo">🏠</span><b id="r-casa">0</b><small id="t-casa"></small></div>` +
    `<div class="rec" id="rec-pac" hidden title="Paciencia del pueblo: baja si la ciudad se vacía, si están muy descontentos, si se manifiestan o si el Rey muere una y otra vez. Si llega a 0, te destronan y se acaba la partida."><span class="ico-emo">⚖️</span><b id="r-pac">100 %</b><small id="t-pac" class="neg">paciencia</small></div>`;
}
/** v0.94: cuando un recurso da un salto (caravana, botín, cosecha), su casilla late y suelta un «+N». */
const recPrevio = new Map<string, number>();
function pulsoRecurso(r: string, v: number) {
  const antes = recPrevio.get(r);
  recPrevio.set(r, v);
  if (antes === undefined) return;
  const d = v - antes;
  if (Math.abs(d) < Math.max(5, antes * 0.03)) return;
  const caja = $('r-' + r).parentElement as HTMLElement;
  caja.classList.remove('pulso', 'pulso-mal'); void caja.offsetWidth; caja.classList.add(d > 0 ? 'pulso' : 'pulso-mal');
  const f = document.createElement('span');
  f.className = 'rec-flota' + (d < 0 ? ' neg' : ''); f.textContent = `${d > 0 ? '+' : ''}${d}`;
  caja.appendChild(f); setTimeout(() => f.remove(), 1100);
  if (d > 0 && r === 'oro') A.tintineo('moneda', 1, 120);
}
function pintarRecursos() {
  const c = estado.ciudad;
  if (!c) return;
  const eco = estado.eco, t = E.tasas(eco, c), cap = E.capacidad(eco, c);
  const conVapor = E.eraDe(eco) >= 3 || E.RECURSOS_VAPOR.some((r) => eco.rec[r] >= 1);
  for (const r of E.RECURSOS) {
    (($('r-' + r).parentElement) as HTMLElement).hidden = (E.RECURSOS_VAPOR.includes(r) && !conVapor) || (E.RECURSOS_ETER.includes(r) && E.eraDe(eco) < 5 && eco.rec[r] < 1) || (E.RECURSOS_INDUSTRIA.includes(r) && E.eraDe(eco) < 4 && eco.rec[r] < 1);
    const ico = $<HTMLImageElement>('ico-' + r);
    if (!ico.src) ico.src = iconoRecurso[r];
    const v = Math.floor(eco.rec[r]);
    pulsoRecurso(r, v);
    $('r-' + r).innerHTML = r === 'oro' ? `${v}` : `${v}<span class="cap">/${cap}</span>`;
    $('r-' + r).className = r !== 'oro' && v >= cap ? 'lleno' : '';
    const tt = $('t-' + r);
    tt.textContent = `${t[r] >= 0 ? '+' : ''}${t[r].toFixed(0)}/min`;
    tt.className = t[r] < 0 ? 'neg' : '';
  }
  const ip = $<HTMLImageElement>('ico-pob');
  if (!ip.src) ip.src = iconoCorona;
  const viv = E.vivienda(eco, c), pobN = Math.floor(eco.poblacion), sinCasa = PB.sinTecho(pobN, viv);
  $('r-pob').textContent = `${pobN}`;
  $('r-casa').textContent = `${Math.min(pobN, viv)}/${viv}`;
  { const tc = $('t-casa'); tc.textContent = sinCasa ? `🛏 ${sinCasa} sin casa${estado.pueblo.manif ? ' ✊' : ''}` : `${viv - pobN} libres`; tc.className = sinCasa ? 'neg' : ''; }
  { const pc = Math.round(estado.pueblo.paciencia), rp = $('rec-pac'); rp.hidden = pc >= 100; $('r-pac').textContent = `${pc} %`; rp.classList.toggle('peligro', pc <= 25); }
  const fel = E.felicidad(eco), cont = E.contaminacion(eco);
  const tp = $('r-pob').parentElement as HTMLElement;
  const cl = E.efectosClases(eco);
  tp.title = `Habitantes / viviendas. Felicidad ${fel} %${cont ? ` (contaminación ${cont})` : ''}: por debajo del 60 % se pagan menos impuestos y por debajo del 30 % no llega gente nueva.` +
    `\nClases: 🔧 ${cl.n.ingeniero} ingenieros (desgaste −${Math.round((1 - cl.desgaste) * 100)} %) · 🦎 ${cl.n.domador} domadores (crías +${Math.round(cl.crias * 100)} %) · 👑 ${cl.n.noble} nobles (impuestos +${Math.round(cl.oro * 100)} %)`;
  const tpob = $('t-pob');
  if (tpob) { tpob.textContent = `${fel >= 70 ? '😊' : fel >= 45 ? '😐' : fel >= 25 ? '😠' : '🔥'} ${fel} %`; tpob.className = fel < 45 ? 'neg' : ''; }
}

// ---------------- Simulación ----------------
const VEL_REY = 6;
function actualizar(dt: number) {
  A.pasoAudio(dt);
  red.paso(dt);
  if (finPartida) return; // v0.99.4: el reino ha caído
  actualizarSolidos();
  if (!enInicio) cicloNoche(dt); // v0.99.12
  if (!enInicio && estado.modo === 'rey') zoomObjetivo = Math.max(14, Math.min(S_MAX, zoomObjetivo)); // RPG: cámara cercana (hasta primer plano del Rey)
  if (!enInicio) {
    IM.deriva(estado.imperios, dt);
    actualizarMochila(dt);
    revisarPiezasUI(dt);
    E.ajustarAsignacion(estado.eco);
    descubrirCerca(dt);
    moverFauna(dt); // v0.97
    vigilarAtasco(dt); moverCompanera(dt); // v0.99.140
    tickZ4(dt); // v0.99.149
    vigilarVillano(); // v0.99.141
    recogerCofres(); // v0.95
    vidaSocial(dt);
    if (!$('dlg-mochila').hidden) pintarMochila();
    if (estado.ciudad) {
      hitosCiudad(); // v0.99.55
      if (servicioLinea?.activa) estado.eco.rec.oro = Math.max(0, estado.eco.rec.oro - (LN.mantenimiento(estado.eco) * dt) / 60); // v0.99.54: lo que cuestan los vehículos
      // v0.45: el comercio y los tributos se juntan en su origen y llegan en caravana (ver actualizarCaravanas)
      const nv = E.tierCastillo(estado.ciudad.nivel);
      for (const d of IM.IMPERIOS) { const o = IM.ingresoDe(d, estado.imperios[d.id], nv); if (o > 0) TR.acumular(estado.transporte, 'comercio:' + d.id, d.nombre, IM.capital(d), { oro: (o * dt) / 60 }); }
      for (const clave of Object.keys(estado.influencia)) {
        const q = IM.plazaDe(clave);
        if (!q) continue;
        const x = IM.tributoPlaza(q.d, q.p.capital);
        TR.acumular(estado.transporte, 'tributo:' + clave, q.p.nombre, q.p, { oro: (x.oro * dt) / 60, hierro: ((x.hierro ?? 0) * dt) / 60, comida: ((x.comida ?? 0) * dt) / 60 });
      }
    }
    if (!$('dlg-imperios').hidden) pintarImperios();
  }
  if (!enInicio) { talarAserraderos(dt); actualizarVial(dt); moverCiudadanos(dt); aplicarTrucos(); actualizarPasos(dt); actualizarMaravillas(); }
  if (enInicio) {
    // la pantalla de inicio sobrevuela el mundo despacio
    cam.x += dt * 6;
    cam.y += Math.sin(performance.now() / 9000) * dt * 2;
    return;
  }
  let dx = 0, dy = 0;
  const k = teclas;
  // modo Rey: con el botón del ratón pulsado se sigue golpeando (la recarga marca el ritmo)
  if (estado.modo === 'rey' && botonRey >= 0 && estado.mil.rey.cd <= 0) { const v = haciaRaton(); if (botonRey === 2) hachazo(v); else atacarRey(v); }
  if (k.has('KeyW') || k.has('ArrowUp')) dy -= 1;
  if (k.has('KeyS') || k.has('ArrowDown')) dy += 1;
  if (k.has('KeyA') || k.has('ArrowLeft')) dx -= 1;
  if (k.has('KeyD') || k.has('ArrowRight')) dx += 1;
  const correr = k.has('ShiftLeft') || k.has('ShiftRight');
  // sin castillo no hay Rey: solo se mira el mundo con la cámara libre
  if (!estado.ciudad && estado.modo !== 'aerea') { estado.modo = 'aerea'; actualizarBotones(); }

  if (estado.modo === 'aerea') {
    const v = ((600 * dpr) / cam.s) * (correr ? 2.5 : 1);
    cam.x += dx * v * dt;
    cam.y += dy * v * dt;
    if (!estado.ciudad) { cam.x += joy.x * v * dt; cam.y += joy.y * v * dt; dx = 0; dy = 0; } else { dx = joy.x; dy = joy.y; }
  } else {
    dx += joy.x; dy += joy.y;
  }

  const r = estado.rey;
  const m = Math.hypot(dx, dy);
  r.moviendo = m > 0.1 && estado.mil.rey.muerto <= 0;
  if (r.moviendo) {
    dx /= Math.max(1, m); dy /= Math.max(1, m);
    const ex = B.extrasRey(estado.establo, estado.eco), t = M.tipoEn(r.x, r.y), nav = !!estado.mil.navegando;
    const terreno = nav ? MAR.velBarco(TC.tiene(estado.eco, 'brujula'), TC.tiene(estado.eco, 'casco_vapor'), TC.tiene(estado.eco, 'helice')) * (1 + GA.ef(estado.eco, 'barco')) * (E.eraDe(estado.eco) >= 3 ? 1.2 : 1) * (E.tiene(estado.eco, 'faro') ? 1.25 : 1) * (r.y < 0 && Z4.puedeRomperHielo(estado.z4) ? Z4.VEL_HIELO : 1) : hayPuente(r.x, r.y) ? 1 : ex.sinFreno.includes(t) ? Math.max(1, M.velEn(r.x, r.y)) : M.velEn(r.x, r.y);
    const vel = (VEL_REY * (correr ? 1.8 : 1) * ex.vel * terreno || VEL_REY * 0.3) * (trucos.rapido ? 4 : 1) * TC.velocidadRey(estado.eco) * (nav ? 1 : CL.EFECTO[tiempoRey].vel * EV.efectosDe(evActual?.ev ?? null).vel) * (E.reliq(estado.eco, 'brujula_antigua') ? 1.1 : 1) * (1 + H.bonoEquipo(estado.reino).vel) * (FL.activo(estado.efectos, 'celeridad', Date.now()) ? FL.MULT.celeridad : 1) * frenoVentisca();
    const vn = nieveRey(), nx = r.x + dx * vel * vn * dt, ny = r.y + dy * vel * vn * dt; // v0.99.152: la nieve del norte
    const pisa = (x: number, y: number) => (nav ? navegaRey(M.tipoEn(x, y)) && Z4.barcoPuedeEstar(y, Z4.puedeRomperHielo(estado.z4), M.DESHIELO) : (M.VELOCIDAD[M.tipoEn(x, y)] > 0 || hayPuente(x, y) || NV.hieloPisable(y, M.tipoEn(x, y))) && !MU.bloquea(estado.eco, x, y, false));
    // v0.99.7: los edificios tienen paredes (si el Rey ha quedado dentro de uno, puede salir)
    const toca = (x: number, y: number) => solido(x + 0.22, y) || solido(x - 0.22, y) || solido(x, y + 0.12) || solido(x, y - 0.25);
    const atascado = nav || toca(r.x, r.y), choca = (x: number, y: number) => !atascado && toca(x, y);
    if (hieloMalRey(nx, r.y)) { /* v0.99.152: la montura pesada no pisa el hielo */ } else if (pisa(nx, r.y) && !choca(nx, r.y)) r.x = nx; else if (!pisa(nx, r.y)) cambiarAguaTierra(nx, r.y);
    if (hieloMalRey(r.x, ny)) { /* idem */ } else if (pisa(r.x, ny) && !choca(r.x, ny)) r.y = ny; else if (!pisa(r.x, ny)) cambiarAguaTierra(r.x, ny);
    r.paso += vel * dt;
    if (Math.abs(dx) > Math.abs(dy)) r.dir = dx > 0 ? 2 : 3;
    else r.dir = dy > 0 ? 0 : 1;
    if (Math.abs(dx) > 0.2) reyMiraIzq = dx < 0;
  }

  actualizarClima();
  if (estado.ciudad && !enInicio) { recogerPistas(dt); actualizarEventosMapa(dt); }
  if (estado.ciudad) {
    // v0.47: obreros, transportistas y vecinos andan por tierra con las reglas del Rey (A* con presupuesto por fotograma)
    AN.reponer(8);
    { // v0.99.89: modo ahorro: con el Rey lejos los vecinos se congelan y la producción llega directa al almacén
      const ah = !enInicio && RD.modoAhorro(Math.hypot(estado.rey.x - estado.ciudad.x, estado.rey.y - estado.ciudad.y), estado.ciudad.radio, ciudadAhorro);
      if (ah !== ciudadAhorro) { ciudadAhorro = ah; if (!enInicio) avisar(ah ? '🏙 Ciudad en modo ahorro: mientras exploras, los vecinos descansan y los recursos se generan solos.' : '🏙 De vuelta en casa: los vecinos retoman su trabajo.', 'bien'); }
    }
    estado.eco.porteo = !ciudadAhorro;
    OB.actualizarObreros(estado.eco, estado.ciudad, dt, OB.VEL_OBRERO, transitable);
    const co = estado.eco.edificios.filter((b) => b.tipo === 'cochera' && E.activo(b)).reduce((m, b) => Math.max(m, b.nivel), 0);
    const veh = co ? ME.valorEra('cochera', E.eraDe(estado.eco)) * (1 + 0.25 * (co - 1)) : 1;
    if (!ciudadAhorro) TP.actualizarTransportistas(estado.eco, estado.ciudad, dt, transitable, Math.round(TP.CARGA_T * veh), TP.VEL_T * Math.min(2.5, Math.sqrt(veh)));
    avanzarCastillo(dt); actualizarCaravanas(dt); actualizarExpediciones(dt); visitasDiplomaticas(dt);
    for (const m of MT.mantener(estado.eco, dt)) avisar(m, 'bien'); // v0.53: desgaste y reparaciones
  }
  const enObraJ = new Set(estado.eco.edificios.filter((b) => b.obra > 0).map((b) => b.id));
  // v0.99.48 (rendimiento): la economía se simula a pasos de 0,2 s en vez de en cada fotograma (en ciudades grandes pesaba mucho)
  simAcum += dt;
  const pasoSim = estado.ciudad && simAcum >= RD.pasoSim(monitor) ? simAcum : 0;
  if (pasoSim) simAcum = 0;
  if (pasoSim)
    for (const a of E.simular(estado.eco, estado.ciudad!, pasoSim)) {
      if (/terminad|mejorad/.test(a)) A.sonar('terminado', 0.8, 400);
      avisar(a);
    }
  for (const u of CF.subidas.splice(0).slice(0, 8)) if (cam.s >= 4) { JG.flotar(u.x, u.y - 1, `⬆ ${CF.CATEGORIAS[u.cat]}`, u.cat >= 3 ? '#ffe680' : '#c8ff9a'); if (u.cat >= 3) JG.confeti(u.x, u.y - 1, 18); } // v0.99.55
  for (const b of estado.eco.edificios) if (b.obra <= 0 && enObraJ.has(b.id)) obraTerminada(b); // v0.94
  { // v0.99: cada edificio suelta lo que produce («+1 🌾») cuando se le acumula una unidad en la puerta
    const ahoraP = performance.now();
    for (const b of estado.eco.edificios) {
      if (b.stock === undefined) continue;
      const f = Math.floor(b.stock), a = stockPrev.get(b.id);
      stockPrev.set(b.id, f);
      if (a === undefined || f <= a || cam.s < 10 || ahoraP - (popPrev.get(b.id) ?? 0) < 2500 || !visto(b.x, b.y)) continue;
      popPrev.set(b.id, ahoraP);
      const r = E.DEF[b.tipo].produce?.r ?? (b.yac ? MN.recursoDe((b.yac as unknown as MN.VetaMina).kind) : null);
      if (r) JG.flotar(b.x + 1, b.y + 0.2, `+${f - a} ${ICONO_REC[r]}`, '#fff3c4');
    }
  }
  // establo: incubación, crías que crecen, parejas que ponen huevos
  for (const a of B.simularEstablo(estado.establo, estado.eco, dt)) {
    if (a.tipo === 'eclosion') { estado.logros.crias++; A.sonar('victoria', 0.8); }
    else A.sonar('objetivo', 0.7, 400);
    avisar(a.texto);
    firmaPanel = '';
  }
  estado.eco.fieras = estado.establo.lista.length;
  const ex = B.extrasRey(estado.establo, estado.eco);
  { const nv = H.bonoNivel(H.nivelDe(estado.reino.xp)), eq = H.bonoEquipo(estado.reino); const hb = HL.reyExtra(estado.eco); estado.mil.reyExtra = { vida: ex.vida + nv.vida + eq.vida + E.vidaTrono(estado.eco) + RR.bono(estado.eco.recetario, 'vida') + hb.vida + IG.reyExtra(estado.eco).vida + GA.ef(estado.eco, 'rey_vida'), ataque: ex.ataque + nv.ataque + eq.ataque + RR.bono(estado.eco.recetario, 'ataque') + hb.ataque + IG.reyExtra(estado.eco).ataque + GA.ef(estado.eco, 'rey_ataque') };  }
  actualizarHeroes(dt);
  estado.mil.rey.vida = Math.min(estado.mil.rey.vida, C.vidaRey(estado.mil));
  actualizarCombate(dt);
  revisarGuia();

  const zs = Math.log(cam.s), zo = Math.log(zoomObjetivo);
  cam.s = Math.exp(zs + (zo - zs) * (1 - Math.exp(-dt * 12)));
  if (estado.modo === 'rey') {
    const f = 1 - Math.exp(-dt * 8);
    cam.x += (r.x - cam.x) * f;
    cam.y += (r.y - 0.5 - desfaseTercera() - cam.y) * f; // v0.83: en tercera persona la cámara mira por delante del Rey
  }
  cam.x = Math.max(M.X_MIN, Math.min(M.ANCHO, cam.x));
  cam.y = Math.max(M.Y_MIN, Math.min(M.ALTO, cam.y));
}

// ---------------- Dibujo ----------------
const COLOR_ED: Record<TipoEd, string> = { ...(Object.fromEntries(FE50.FE_IDS.map((id) => [id, FE50.FE[id].color])) as Record<FE50.IdFe, string>), forja_ascenso: '#5a8ab0', hipodromo: '#d8a860', censo: '#c8b888', aduana: '#8a6a4a', refugio: '#6a7a5a', puerta_ciudad: '#8a8a94', caldera: '#a8582a', tuberias: '#b8782a', hospicio: '#c8a878', vertedero: '#6a5a44', dique: '#4a7a9a', cementerio: '#7a8a7a', monumento: '#a8a296', bodega: '#7a2a4a', telar: '#c88ab8', joyeria: '#d8b84a', central_bomberos: '#c8322e', jefatura: '#3a5a9a', hospital_general: '#e8e8f0', ganaderia: '#8ab04a', astillero: '#5a6a7a', oficina_colonial: '#7a5a8a', posada: '#a8643a', lavadero: '#6ab0d8', molino: '#d8c090', escuela: '#b8503a', farola: '#e8c060', estatua: '#c8c0b0', cuerpo_guardia: '#2f4a7a', aceria: '#5a5e6a', puesto: '#8a6a48', domador: '#a8824e', establo: '#9a6b3c', corral: '#7d5230', nido_dragones: '#8e4a36', trono: '#c8322e', foso: '#5a4430', gremio: '#c8901c', gabinete: '#8e4a36', laboratorio: '#6a9a4a', ayuntamiento: '#c8a050', campo_tiro: '#a8824e', arsenal: '#6a6e78', ballesta: '#7d5230', colonia: '#c8a050', mina_yac: '#8f8579', bomberos: '#c8322e', comisaria: '#3a5a9a', hospital: '#f0f4f8', teatro: '#c8452e', cochera: '#8a6a3a', fuente: '#5d8fc8', parque: '#4a9a3a', despensa: '#c8452e', casa: '#e2614f', granja: '#d9c04a', aserradero: '#9a6b3c', cantera: '#b3a796', mina: '#5a5048', almacen: '#e09a4c', mercado: '#2f6fb0', cuartel: '#9a8f80', torre: '#bfb4a3', criadero: '#c9a84a', incubadora: '#c8901c', biblioteca: '#e8dfc8', embajada: '#3f6fa8', fundicion: '#8e4a36', academia: '#7a2a2a', muralla: '#8c8984', puerto: '#3f6fa8', mina_carbon: '#2a2622', mina_cobre: '#d8783a', latoneria: '#d8b040', taller: '#5a5048', tesla: '#7fe0ff', estacion: '#a86a4a', pozo_eter: '#3a8ad8', garaje: '#4a5058', fosil: '#f4efe0', coloso: '#d8b040', faro: '#7fe0ff', pesqueria: '#5d8fc8', universidad: '#7a2a2a', observatorio: '#d8b040', plaza: '#c9b89a', templo: '#2a8a4a', banos: '#d8b040', herreria: '#4a4040', forja: '#c8901c', canon: '#9a8f80', fabrica: '#8e4a36', banco: '#4f9a84', hangar: '#8a8f98', trampa: '#6b5a44', taberna: '#c9a06a', reloj: '#f2c230' };

/** v0.23: los edificios de la era Tribal se modernizan al subir de era (tuberías y engranajes de latón; chimenea industrial). */
const ANTIGUOS = new Set<TipoEd>(['casa', 'granja', 'aserradero', 'cantera', 'mina', 'almacen', 'mercado', 'cuartel', 'torre', 'criadero', 'incubadora']);
function decoEra(x: number, y: number, k: number, era: number) {
  if (era < 3) return;
  const px = (ax: number, ay: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(y + ay * k), Math.ceil(w * k), Math.ceil(h * k)); };
  // tubería de latón por la fachada y un engranaje
  px(28, 14, 3, 22, '#2f2418'); px(29, 15, 1, 21, '#d8b040'); px(24, 14, 6, 2, '#2f2418'); px(25, 14, 4, 1, '#d8b040');
  px(1, 31, 5, 5, '#2f2418'); px(2, 32, 3, 3, '#c8901c'); px(3, 33, 1, 1, '#2f2418');
  if (era >= 4) { px(1, 4, 5, 14, '#2f2418'); px(2, 5, 3, 13, '#8e4a36'); px(2, 7, 3, 1, '#6e3626'); px(2, 11, 3, 1, '#6e3626'); }
  if (era >= 5) { px(26, 12, 6, 3, '#2f2418'); px(27, 13, 4, 1, '#8a5a28'); px(13, 0, 6, 5, '#2f2418'); px(14, 1, 4, 3, '#b8862a'); px(15, 2, 2, 2, '#5fc8f0'); px(15, 2, 1, 1, '#a8ecff'); } // boca de vapor y farol de éter
}
/** Llamas animadas sobre un edificio incendiado. */
/** Un punto andable al azar dentro de la ciudad (para las pistas de los detectives). */
function puntoDeCiudad(c: Ciudad): [number, number] {
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * Math.PI * 2, d = 2 + Math.random() * (c.radio * 0.75), x = Math.floor(c.x + Math.cos(a) * d) + 0.5, y = Math.floor(c.y + Math.sin(a) * d) + 0.5;
    if (M.VELOCIDAD[M.tipoEn(x, y)] > 0 && !estado.eco.edificios.some((b) => Math.abs(b.x + 1 - x) < 1.6 && Math.abs(b.y + 1 - y) < 2)) return [x, y];
  }
  return [c.x + 3.5, c.y + 3.5];
}
let pistaDetT = 0;
/** El Rey recoge las pistas que pisa. */
function recogerPistas(dt: number) {
  pistaDetT -= dt;
  if (pistaDetT > 0) return;
  pistaDetT = 0.25;
  const r = estado.rey, ha = DT.pistaCerca(estado.emerg.det, r.x, r.y);
  if (!ha) return;
  const n = DT.hallarPista(ha.caso, ha.i);
  A.sonar('botin', 0.6, 200);
  avisar(`🔍 Pista (${n}/3) de «${ha.caso.titulo}»: ${ha.caso.pistas[ha.i].texto}.${ha.caso.estado === 'abierto' ? ` Caso al ${Math.round(ha.caso.progreso)} %.` : ''}`, 'bien');
  firmaCiu = ''; guardar();
}
function dibujarPistas() {
  const s = cam.s;
  if (s < 3 || enInicio) return;
  const t = performance.now() / 1000;
  for (const c of estado.emerg.det.casos) {
    if (c.estado !== 'abierto') continue;
    for (const p of c.pistas) {
      if (p.hallada) continue;
      const [x, y] = aPantalla(cam, p.x, p.y);
      if (x < -40 || y < -40 || x > cam.W + 40 || y > cam.H + 40) continue;
      const pulso = 0.5 + 0.5 * Math.sin(t * 3 + p.x), rad = s * (0.35 + pulso * 0.12);
      ctx.save();
      ctx.globalAlpha = 0.5 + pulso * 0.3; ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = Math.max(1, s / 14); ctx.stroke();
      ctx.font = `${Math.round(Math.max(10, s * 0.55))}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🔍', x, y + 1);
      ctx.restore();
    }
  }
}
// v0.99.87: eventos del mapa (caravanas, ferias, meteoritos, dragones migrantes)
const eventosMapa = EVM.nuevoEstado();
let eventosT = 0;
function puntoLejano(d: number): [number, number] | null {
  const r = estado.rey;
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * Math.PI * 2, x = Math.floor(r.x + Math.cos(a) * d) + 0.5, y = Math.floor(r.y + Math.sin(a) * d) + 0.5, t = M.tipoEn(x, y);
    if (M.VELOCIDAD[t] > 0 && !MAR.navegable(t) && t !== T.ACANTILADO) return [x, y];
  }
  return null;
}
function actualizarEventosMapa(dt: number) {
  eventosT -= dt;
  if (eventosT > 0) return;
  eventosT = 0.25;
  const r = estado.rey, ahora = Date.now();
  const pos = (d: number): [number, number] | null => {
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * Math.PI * 2, x = Math.floor(r.x + Math.cos(a) * d) + 0.5, y = Math.floor(r.y + Math.sin(a) * d) + 0.5, t = M.tipoEn(x, y);
      if (M.VELOCIDAD[t] > 0 && !MAR.navegable(t) && t !== T.ACANTILADO) return [x, y];
    }
    return null;
  };
  for (const m of EVM.tick(eventosMapa, ahora, Math.random, pos)) avisar(m, 'bien');
  const ev = EVM.cerca(eventosMapa, r.x, r.y);
  if (!ev) return;
  const eco = estado.eco, c = EVM.cobrar(ev, E.eraDe(eco), eco.rec.oro ?? 0, Math.random);
  if (!c.ok) { if (!ev.avisado) { ev.avisado = true; avisar(c.aviso, 'mal'); } return; }
  for (const [k, v] of Object.entries(c.cuesta ?? {})) eco.rec[k as E.Recurso] = Math.max(0, (eco.rec[k as E.Recurso] ?? 0) - v);
  for (const [k, v] of Object.entries(c.da)) eco.rec[k as E.Recurso] = (eco.rec[k as E.Recurso] ?? 0) + v;
  eventosMapa.lista = eventosMapa.lista.filter((q) => q.id !== ev.id);
  A.sonar('botin', 0.7, 200); avisar(c.aviso, 'bien'); guardar();
}
function dibujarEventosMapa() {
  const s = cam.s;
  if (s < 3 || enInicio) return;
  const t = performance.now() / 1000;
  for (const e of eventosMapa.lista) {
    const [x, y] = aPantalla(cam, e.x, e.y);
    if (x < -40 || y < -40 || x > cam.W + 40 || y > cam.H + 40) continue;
    const info = EVM.INFO[e.tipo], pulso = 0.5 + 0.5 * Math.sin(t * 2.5 + e.id), rad = s * (0.55 + pulso * 0.12);
    ctx.save();
    ctx.globalAlpha = 0.45 + pulso * 0.25; ctx.fillStyle = info.color; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = Math.max(1, s / 14); ctx.stroke();
    ctx.font = `${Math.round(Math.max(12, s * 0.8))}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(info.icono, x, y + 1);
    if (s >= 10) { ctx.font = `${Math.round(Math.max(10, s * 0.38))}px sans-serif`; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(info.nombre, x, y - rad - 6); ctx.fillText(info.nombre, x, y - rad - 6); }
    ctx.restore();
  }
}
function dibujarAnexo(b: Edificio) {
  if (!b.anexo || b.obra > 0 || cam.s < 8) return;
  const [px0, py0] = aPantalla(cam, b.x + HU.tam(b)[0] + 0.2, b.y + HU.tam(b)[1] - 1.4), u = cam.s / 8;
  ctx.save();
  if (b.tipo === 'granja') { // establo pegado al lado
    ctx.fillStyle = '#6a3e22'; ctx.fillRect(px0, py0 + u * 3, u * 9, u * 7); ctx.fillStyle = '#8a5a30'; ctx.fillRect(px0, py0 + u * 3, u * 9, u * 1);
    ctx.fillStyle = '#a03a2a'; ctx.fillRect(px0 - u, py0 + u, u * 11, u * 2.2); ctx.fillStyle = '#2a1a10'; ctx.fillRect(px0 + u * 3, py0 + u * 6, u * 3, u * 4);
    ctx.fillStyle = '#e8d8b0'; ctx.fillRect(px0 + u * 6.5, py0 + u * 8, u * 1.6, u * 1.2);
  } else { // fragua pegada al lado
    ctx.fillStyle = '#4a4a52'; ctx.fillRect(px0, py0 + u * 3, u * 8, u * 7); ctx.fillStyle = '#6a6a74'; ctx.fillRect(px0, py0 + u * 3, u * 8, u * 1);
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(px0 + u * 5.5, py0 - u * 2, u * 1.8, u * 5);
    ctx.fillStyle = '#e0562a'; ctx.fillRect(px0 + u * 1.5, py0 + u * 6, u * 3, u * 3); ctx.fillStyle = '#ffd060'; ctx.fillRect(px0 + u * 2.2, py0 + u * 7, u * 1.5, u * 1.6);
    const h = 1 + Math.sin(performance.now() / 150); ctx.fillStyle = 'rgba(180,180,190,.5)'; ctx.fillRect(px0 + u * 5.7, py0 - u * (3 + h), u * 1.4, u * 1.4);
  }
  ctx.restore();
}
function dibujarEscombro(q: ESC.Escombro) {
  if (cam.s < 6) return;
  const [x, y] = aPantalla(cam, q.x, q.y), s = cam.s, n = q.w * q.h * 3;
  ctx.save();
  for (let i = 0; i < n; i++) { // montones de piedras, tablones quemados y cenizas, siempre iguales para el mismo escombro
    const a = M.azar(q.id * 13 + i, q.x, 77), b2 = M.azar(q.id * 7 + i, q.y, 91), c2 = M.azar(i, q.id, 5);
    const px = x + a * (q.w * s - s * 0.5), py = y + b2 * (q.h * s - s * 0.4) + s * 0.1, w = s * (0.25 + c2 * 0.3), h = s * (0.15 + c2 * 0.2);
    ctx.fillStyle = c2 < 0.4 ? '#4a4540' : c2 < 0.7 ? '#6a5a48' : '#2a2420'; ctx.fillRect(Math.round(px), Math.round(py), Math.max(2, Math.round(w)), Math.max(2, Math.round(h)));
    if (c2 > 0.8) { ctx.fillStyle = '#8a8478'; ctx.fillRect(Math.round(px), Math.round(py), Math.max(1, Math.round(w * 0.4)), 1); }
  }
  ctx.restore();
}
function dibujarPatio(b: Edificio) {
  const p = b.patio ?? 0;
  if (!p || b.obra > 0 || cam.s < 8) return;
  const [px0, py0] = aPantalla(cam, b.x + 1.1, b.y + 1.5), s = cam.s * 0.5, u = s / 8;
  ctx.save();
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(px0 - u, py0 - u, 9 * u, 6 * u); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(px0, py0, 7 * u, 4 * u);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#4aa03a'; ctx.fillRect(px0 + u * (0.5 + i * 2.2), py0 + u * 0.5, u * 1.4, u * 3); ctx.fillStyle = '#e8402a'; ctx.fillRect(px0 + u * (0.7 + i * 2.2), py0 + u, u * 0.8, u * 0.8); } // huerto
  if (p >= 2) { ctx.fillStyle = '#7a5a3a'; ctx.fillRect(px0 + u * 8, py0 + u * 1.5, u * 3, u * 2.5); ctx.fillStyle = '#d8a040'; ctx.fillRect(px0 + u * 8, py0 + u, u * 3, u * 0.8); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(px0 + u * 11.5, py0 + u * 3, u, u); ctx.fillRect(px0 + u * 13, py0 + u * 3.5, u, u); } // gallinero
  if (p >= 3) { ctx.fillStyle = '#5a3a1e'; ctx.fillRect(px0 - u * 4, py0 + u, u * 3, u * 3); ctx.fillStyle = '#9a7a4a'; ctx.fillRect(px0 - u * 4, py0 + u, u * 3, u * 0.8); ctx.fillStyle = '#8a8a90'; ctx.fillRect(px0 - u * 3.4, py0 + u * 0.2, u, u * 0.8); } // taller
  if (p >= 4) { ctx.fillStyle = '#e8c030'; ctx.fillRect(px0 + u * 2, py0 - u * 3, u * 2.5, u * 2); ctx.fillStyle = '#3a2a10'; ctx.fillRect(px0 + u * 2, py0 - u * 2, u * 2.5, u * 0.4); for (const [dx, c] of [[6, '#e060a0'], [7.5, '#a060e0'], [-1.5, '#f0a030']] as const) { ctx.fillStyle = c; ctx.fillRect(px0 + u * dx, py0 - u * 2, u * 1.2, u * 1.2); } } // colmena y flores
  ctx.restore();
}
function dibujarLlamas(b: Edificio) {
  const inc = estado.emerg.incendios.find((i) => i.ed === b.id);
  if (!inc) return;
  const [px, py] = aPantalla(cam, b.x, b.y), s = cam.s, t = performance.now() / 120;
  const n = 3 + Math.floor(inc.f / 25);
  for (let i = 0; i < n; i++) {
    const fx = px + (0.3 + ((i * 0.37) % 1.4)) * s, h = (0.5 + 0.3 * Math.sin(t + i * 2.1) + inc.f / 200) * s, fy = py + 1.6 * s;
    ctx.fillStyle = '#e0562a'; ctx.fillRect(fx, fy - h, s * 0.28, h);
    ctx.fillStyle = '#ffb347'; ctx.fillRect(fx + s * 0.06, fy - h * 0.65, s * 0.16, h * 0.65);
    ctx.fillStyle = '#fff2a0'; ctx.fillRect(fx + s * 0.1, fy - h * 0.3, s * 0.08, h * 0.3);
  }
}
/** v0.71: lo que le falta a cada casa (se mira una vez por segundo). */
const faltaCasa = new Map<number, { t: number; n: CF.Necesidad | null }>();
const COLOR_NEC: Record<CF.Necesidad, [string, string]> = { comida: ['#c8902c', '#7a4a1a'], agua: ['#5d9fe0', '#1f4f8a'], fe: ['#f2d250', '#8a6a10'], ocio: ['#d070d0', '#6a2a6a'], educacion: ['#4ab07a', '#1f5a3a'] };
/** v0.71 (Kingdoms Reborn): adornos de las casas acomodadas y mansiones, y burbuja con lo que le falta a una casa. */
function dibujarConfort(b: Edificio, x: number, oy: number, k: number) {
  const cat = CF.categoria(b), R2 = (dx: number, dy: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(x + dx * k, oy + dy * k, w * k, h * k); };
  if (cat >= 3) { // jardincito con valla y flores
    for (let i = 0; i < 8; i++) R2(1 + i * 4, ED_H - 3, 1, 3, '#e8dcc0');
    R2(1, ED_H - 2, 30, 1, '#e8dcc0');
    for (let i = 0; i < 6; i++) R2(3 + i * 5, ED_H - 4, 2, 2, i % 2 ? '#d8432e' : '#f2c230');
  }
  if (cat >= 4) { R2(24, 0, 1, 9, '#3a2a1a'); R2(25, 0, 5, 3, '#f2c230'); R2(25, 1, 5, 1, '#c8901c'); } // banderín de mansión
  if (cam.s < 10) return;
  const ahora = performance.now();
  let f = faltaCasa.get(b.id);
  if (!f || ahora - f.t > 1000) { const c = CF.cubiertas(estado.eco, b); f = { t: ahora, n: CF.NECESIDADES.find((n) => !c[n.id])?.id ?? null }; faltaCasa.set(b.id, f); }
  if (!f.n) return;
  const [cl, os] = COLOR_NEC[f.n], bote = Math.sin(ahora / 400 + b.id) > 0 ? 1 : 0;
  R2(22, -9 - bote, 9, 8, '#2f2418'); R2(23, -8 - bote, 7, 6, '#f4efe0'); R2(25, -2 - bote, 2, 2, '#2f2418');
  if (f.n === 'comida') { R2(24, -7 - bote, 5, 3, cl); R2(24, -5 - bote, 5, 1, os); } // pan
  else if (f.n === 'agua') { R2(26, -8 - bote, 1, 1, cl); R2(25, -7 - bote, 3, 2, cl); R2(25, -5 - bote, 3, 1, os); } // gota
  else if (f.n === 'fe') { R2(26, -8 - bote, 1, 5, os); R2(25, -7 - bote, 3, 1, os); } // símbolo del templo
  else { R2(25, -8 - bote, 1, 4, os); R2(26, -8 - bote, 2, 1, os); R2(24, -5 - bote, 2, 2, cl); } // nota musical
}
const rebotesEd = new Map<number, number>(), obraFx = new Map<number, number>();
function dibujarEdificio(b: Edificio, alfa = 1, era = E.eraDe(estado.eco)) {
  const s = cam.s, [tw, th] = HU.tam(b); // v0.99.108: huella w×h (el dibujo se escala a lo ancho)
  const [x, y] = aPantalla(cam, b.x, b.y);
  if (s < 5) {
    ctx.globalAlpha = alfa;
    ctx.fillStyle = COLOR_ED[b.tipo];
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(2, tw * s), Math.max(2, th * s));
    ctx.globalAlpha = 1;
    return;
  }
  const k = (s / TS) * (tw / 2);
  const rehecho = esRehecho(b.tipo);
  const iEra = Math.min(4, Math.max(0, era - 1)), pisos = b.tipo === 'casa' ? Math.min(4, Math.max(1, b.nivel)) : 1; // v0.99.53: casas de varias plantas
  const final = pisos > 1 && casaPisos[iEra] ? casaPisos[iEra][pisos - 1] : rehecho ? spriteEdEra[b.tipo]![iEra] : b.tipo === 'casa' ? casaEra[Math.min(4, Math.max(0, era - 1))] : spriteEra[b.tipo as 'granja']?.[Math.min(4, Math.max(0, era - 1))] ?? spriteEd[b.tipo];
  const bo0 = pisos > 1 && bocaCasaPisos[iEra] ? bocaCasaPisos[iEra][pisos - 1] : rehecho ? bocaEra[b.tipo]![iEra] : null;
  const vr = b.rot && !(b.obra > 0 && b.nivel === 1) ? vistaRot(final, b.rot, bo0) : null; // v0.99.103: edificio rotado
  const spr = b.obra > 0 && b.nivel === 1 ? andamio : vr ? vr.c : final;
  if (spr === andamio && b.id >= 0 && alfa === 1) { // v0.99.1: el edificio se levanta desde el suelo por tramos, con el andamio delante
    const prog = b.despejar?.length ? 0 : Math.max(0, Math.min(1, 1 - b.obra / b.obraTotal)), tramos = Math.floor(prog * 8) / 8;
    const top = y + th * s - ED_H * k, hVis = ED_H * k * tramos;
    if (hVis > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - k, top + ED_H * k - hVis, 34 * k, hVis + k); ctx.clip(); ctx.drawImage(final, Math.round(x), Math.round(top), Math.round(32 * k), Math.round(ED_H * k)); ctx.restore(); }
    ctx.globalAlpha = tramos >= 0.75 ? 0.55 : 0.9;
    ctx.drawImage(andamio, Math.round(x), Math.round(top), Math.round(32 * k), Math.round(ED_H * k));
    ctx.globalAlpha = 1;
    if (OB.trabajando(estado.eco, b.id) > 0) { // polvo y martillazos mientras trabajan
      const ahora = performance.now(), u = obraFx.get(b.id) ?? 0;
      if (ahora - u > 450) {
        obraFx.set(b.id, ahora + Math.random() * 300);
        JG.estallido(b.x + 0.3 + Math.random() * 1.4, b.y + th - tramos * 1.6 - Math.random() * 0.4, 3, b.despejar?.length ? JG.COLOR.hojas : [...JG.COLOR.polvo, ...JG.COLOR.madera], 1.8, { g: 2, vida: 0.5, t: 0.13 });
        const [cx, cy] = [cam.W / 2, cam.H / 2], dd = Math.hypot(x + s - cx, y + s - cy) / Math.max(cam.W, cam.H);
        if (s >= 10 && dd < 0.45) A.sonar(b.despejar?.length ? 'golpe' : 'obra', 0.25 * (1 - dd * 2), 700);
      }
    }
    if (b.obra > 0) { const w = tw * s - 8 * k; ctx.fillStyle = 'rgba(20,12,4,0.8)'; ctx.fillRect(x + 4 * k, y - 10 * k, w, 4 * k); ctx.fillStyle = '#f2c230'; ctx.fillRect(x + 4 * k, y - 10 * k, w * prog, 4 * k); }
    if (seleccion === b.id) marco(b.x, b.y, tw, th, '#fff3c4');
    return;
  }
  ctx.globalAlpha = alfa;
  const rb = rebotesEd.get(b.id); // v0.94: al colocarse o terminarse, el edificio «bota» como gelatina
  if (rb !== undefined && alfa === 1) {
    const t = (performance.now() - rb) / 1000;
    if (t > 0.7) rebotesEd.delete(b.id);
    const q = Math.sin(t * 22) * Math.exp(-t * 6) * 0.22, bx = x + (tw * s) / 2, by = y + th * s;
    ctx.save(); ctx.translate(bx, by); ctx.scale(1 - q * 0.6, 1 + q); ctx.translate(-bx, -by);
    ctx.drawImage(spr, Math.round(x), Math.round(y + th * s - ED_H * k), Math.round(32 * k), Math.round(ED_H * k));
    ctx.restore();
  } else
  ctx.drawImage(spr, Math.round(x), Math.round(y + th * s - ED_H * k), Math.round(32 * k), Math.round(ED_H * k));
  if (!rehecho && spr !== andamio && b.tipo !== 'casa' && !(ME.tieneMejoraEra(b.tipo)) && ANTIGUOS.has(b.tipo)) decoEra(x, y + th * s - ED_H * k, k, era);
  ctx.globalAlpha = 1;
  const bo = vr ? vr.boca : bo0;
  const ch = rehecho ? (bo ? [bo[0], bo[1], era >= 4 ? '#8a8680' : '#d9d3c9'] as const : null) : CHIMENEA[b.tipo];
  if (ch && alfa === 1 && b.obra <= 0) humo(x + ch[0] * k, y + th * s - ED_H * k + ch[1] * k, k, b.id, ch[2]);
  if (!rehecho && era >= 5 && alfa === 1 && b.obra <= 0 && spr !== andamio) { // v0.58: en la Era del Éter todo suelta vapor por su tubería de cobre
    const conTubo = b.tipo === 'casa' || ME.tieneMejoraEra(b.tipo), [vx, vy] = conTubo ? BOCA_VAPOR : [29, 13];
    if (conTubo || ANTIGUOS.has(b.tipo)) humo(x + vx * k, y + th * s - ED_H * k + vy * k, k, b.id + 3, '#f4f1ea');
  }
  if (b.obra > 0 && alfa === 1) {
    const w = tw * s - 8 * k;
    ctx.fillStyle = 'rgba(20,12,4,0.8)';
    ctx.fillRect(x + 4 * k, y - 10 * k, w, 4 * k);
    ctx.fillStyle = '#f2c230';
    ctx.fillRect(x + 4 * k, y - 10 * k, w * (1 - b.obra / b.obraTotal), 4 * k);
  }
  if (alfa === 1 && b.obra <= 0 && (b.desgaste ?? 0) >= 50) { // v0.53: grietas y tablones sueltos en edificios gastados
    const t = Math.min(1, ((b.desgaste ?? 0) - 50) / 50), oy = y + th * s - ED_H * k;
    ctx.fillStyle = `rgba(30,20,10,${0.35 + 0.4 * t})`;
    ctx.fillRect(x + 8 * k, oy + 20 * k, k, 5 * k); ctx.fillRect(x + 9 * k, oy + 24 * k, 2 * k, k); ctx.fillRect(x + 22 * k, oy + 16 * k, k, 4 * k); ctx.fillRect(x + 21 * k, oy + 19 * k, k, 3 * k);
  }
  if (alfa === 1 && b.obra <= 0 && b.repara) { // llave inglesa encima mientras se repara
    const oy = y + th * s - ED_H * k - 6 * k, bote = Math.sin(performance.now() / 250) > 0 ? k : 0;
    ctx.fillStyle = '#2f2418'; ctx.fillRect(x + 13 * k, oy - bote, 7 * k, 7 * k);
    ctx.fillStyle = '#aab2bd'; ctx.fillRect(x + 14 * k, oy + k - bote, 5 * k, 5 * k); ctx.fillStyle = '#2f2418'; ctx.fillRect(x + 15 * k, oy + 2 * k - bote, 3 * k, 3 * k);
  }
  if (alfa === 1 && b.obra <= 0 && b.tipo === 'casa' && b.id > 0) dibujarConfort(b, x, y + th * s - ED_H * k, k);
  if (alfa === 1 && b.id > 0 && sinCalle(b) && Math.floor(performance.now() / 600) % 3 !== 0) { // v0.99.7: cartel «sin calle»
    const oy = y + th * s - ED_H * k - 9 * k, ox = x + 10 * k;
    ctx.fillStyle = '#2a1c14'; ctx.fillRect(ox, oy, 12 * k, 9 * k); ctx.fillRect(ox + 5.5 * k, oy + 9 * k, k, 4 * k);
    ctx.fillStyle = '#e8d8b0'; ctx.fillRect(ox + k, oy + k, 10 * k, 7 * k);
    ctx.fillStyle = '#8a8478'; ctx.fillRect(ox + 4 * k, oy + k, 4 * k, 7 * k); ctx.fillStyle = '#e8d8b0'; ctx.fillRect(ox + 5.5 * k, oy + 2 * k, k, 2 * k); ctx.fillRect(ox + 5.5 * k, oy + 5 * k, k, 2 * k);
    ctx.fillStyle = '#c0302a'; for (let i = 0; i < 7; i++) { ctx.fillRect(ox + (2.5 + i) * k, oy + (1 + i) * k, 1.4 * k, k); ctx.fillRect(ox + (8.5 - i) * k, oy + (1 + i) * k, 1.4 * k, k); }
  }
  if (b.nivel > 1 && b.obra <= 0) {
    for (let i = 0; i < b.nivel - 1; i++) {
      ctx.fillStyle = '#2f2418';
      ctx.fillRect(x + (2 + i * 6) * k, y + (th * s) - 7 * k, 5 * k, 5 * k);
      ctx.fillStyle = '#f2c230';
      ctx.fillRect(x + (3 + i * 6) * k, y + (th * s) - 6 * k, 3 * k, 3 * k);
    }
  }
  if (seleccion === b.id) marco(b.x, b.y, tw, th, '#fff3c4');
}
function marco(x: number, y: number, w: number, h: number, color: string) {
  const [sx, sy] = aPantalla(cam, x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, cam.s / 12);
  ctx.setLineDash([cam.s / 3, cam.s / 5]);
  ctx.strokeRect(sx, sy, w * cam.s, h * cam.s);
  ctx.setLineDash([]);
}

/** Destellos que se mueven sobre el agua (solo de cerca). Se pinta encima de los trozos ya generados. */
function dibujarAgua() {
  const s = cam.s;
  if (s < 10) return;
  const t = performance.now() / 1000, k = s / TS;
  const x0 = Math.floor(cam.x - cam.W / 2 / s), x1 = Math.ceil(cam.x + cam.W / 2 / s);
  const y0 = Math.floor(cam.y - cam.H / 2 / s), y1 = Math.ceil(cam.y + cam.H / 2 / s);
  if (M.HIELO) { // v0.99.109: río helado
    ctx.fillStyle = 'rgba(214,236,250,0.72)';
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (M.tipoEn(x, y) !== T.RIO) continue; const [sx, sy] = aPantalla(cam, x, y); ctx.fillRect(Math.floor(sx), Math.floor(sy), Math.ceil(s), Math.ceil(s)); if (M.azar(x, y, 63) > 0.7) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(Math.floor(sx + s * 0.2), Math.floor(sy + s * 0.4), Math.ceil(s * 0.5), Math.max(1, Math.round(k))); ctx.fillStyle = 'rgba(214,236,250,0.72)'; } }
  }
  ctx.fillStyle = '#eef8ff';
  const alto = Math.max(1, Math.round(k));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const h = M.azar(x, y, 41);
      if (h > 0.35) continue;
      if (!M.esAgua(M.tipoEn(x, y))) continue;
      const fase = h / 0.35;
      const a = Math.sin(t * 1.4 + fase * 25);
      if (a < 0.25) continue;
      ctx.globalAlpha = (a - 0.25) * 0.6;
      const [sx, sy] = aPantalla(cam, x, y);
      const deriva = Math.sin(t * 0.7 + fase * 9) * 2;
      const largo = 3 + Math.floor(fase * 7) % 3;
      ctx.fillRect(Math.round(sx + ((fase * 37) % 1 * 10 + deriva) * k), Math.round(sy + ((fase * 53) % 1 * 12 + 2) * k), Math.round(largo * k), alto);
    }
  ctx.globalAlpha = 1;
}

/** Bocanadas de humo (o vapor) que suben de una chimenea. (x, y) = boca de la chimenea en pantalla. */
function humo(x: number, y: number, k: number, semilla: number, color = '#d9d3c9') {
  const t = performance.now() / 1000;
  ctx.fillStyle = color;
  for (let i = 0; i < 4; i++) {
    const f = (t / 2.6 + i / 4 + semilla * 0.137) % 1;
    const tam = (2 + f * 3) * k;
    const px = x + (Math.sin(f * 4 + semilla) * 1.5 + f * 5) * k, py = y - (1 + f * 16) * k;
    ctx.globalAlpha = (1 - f) * 0.8 * Math.min(1, f * 6);
    ctx.fillRect(Math.round(px - tam / 2), Math.round(py - tam / 2), Math.round(tam), Math.round(tam));
  }
  ctx.globalAlpha = 1;
}
/** Boca de la chimenea en el sprite de cada edificio (píxeles del sprite de 32x40). */
const CHIMENEA: Partial<Record<TipoEd, [number, number, string]>> = { casa: [24.5, 6, '#d9d3c9'], aserradero: [26, 12, '#eef2f4'], incubadora: [27.5, 2, '#eef2f4'], aceria: [24.5, 0, '#8a8680'] };

function dibujar() {
  dibujarMapa(ctx, cam);
  dibujarAgua();
  const s = cam.s;
  const c = estado.ciudad;
  if (c && c.radio * s > 6) {
    const [cx, cy] = aPantalla(cam, c.x, c.y);
    ctx.save();
    ctx.strokeStyle = colocando ? 'rgba(255,243,196,0.95)' : 'rgba(242,194,48,0.85)';
    ctx.lineWidth = Math.max(1.5, s / 10);
    ctx.setLineDash([s * 0.8 + 4, s * 0.5 + 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, c.radio * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = colocando ? 'rgba(242,194,48,0.12)' : 'rgba(242,194,48,0.06)';
    ctx.fill();
    ctx.restore();
    if (E.defensaMuralla(estado.eco) > 0) dibujarMuralla(cx, cy, c.radio * s);
  }
  if (c && s > 1) for (const b of estado.eco.edificios) if (b.tipo === 'colonia' && b.obra <= 0) {
    const rc = radioColonia(), [kx, ky] = aPantalla(cam, b.x + 1, b.y + 1);
    if (kx < -rc * s || ky < -rc * s || kx > cam.W + rc * s || ky > cam.H + rc * s) continue;
    const asent = MN.coloniaAsentada(estado.eco.edificios, b, rc);
    ctx.save(); ctx.strokeStyle = asent ? 'rgba(160,230,120,0.85)' : 'rgba(255,200,120,0.85)'; ctx.lineWidth = Math.max(1.5, s / 10); ctx.setLineDash([s * 0.6 + 3, s * 0.4 + 3]);
    ctx.beginPath(); ctx.arc(kx, ky, rc * s, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = asent ? 'rgba(160,230,120,0.06)' : 'rgba(255,200,120,0.05)'; ctx.fill(); ctx.restore();
  }
  if (!c && !enInicio && eligiendoSitio && sitio) dibujarSitioCastillo();
  dibujarDistritos();
  dibujarParcelas(); // v0.99.66
  dibujarCaminos();
  dibujarLinea();
  dibujarConvoyes();
  dibujarBandidosColonias(); // v0.89
  dibujarCarrosHermanas(); // v0.90
  dibujarExpediciones();
  dibujarCofres(); // v0.95
  dibujarMuros();
  dibujarPuentes();
  dibujarMuelles();
  dibujarBaterias();
  dibujarPlan(); // v0.99.7
  dibujarCallesColocar();
  dibujarVias();
  const ajenas = vecinasEnVista().filter((v) => visto(v.x, v.y)); // v0.51: la niebla esconde a los vecinos
  for (const v of ajenas) territorioAjeno(v);
  for (const d of imperiosConocidos()) if (visto(IM.capital(d).x, IM.capital(d).y)) territorioImperio(d);
  influenciaVista();
  if (s >= 2) for (const b of estado.eco.edificios) if (b.tipo === 'estacion' && b.obra <= 0) dibujarVia(b); // v0.99.57: la vía del tren
  // objetos ordenados por su base (los de abajo tapan a los de arriba)
  const objs: { y: number; f: () => void }[] = [];
  for (const v of ajenas) {
    if (s >= 2) v.edificios.forEach((e, i) => { if (e.t in E.DEF) objs.push({ y: e.y + 2, f: () => dibujarEdificio({ id: -100 - i, tipo: e.t as TipoEd, x: e.x, y: e.y, nivel: e.n, obra: 0, obraTotal: 1, factor: 1 }, 1, v.era ?? 1) }); });
    objs.push({ y: v.y + 1.5, f: () => dibujarCastilloAjeno(v) });
  }
  objs.push({ y: 1e9, f: dibujarPistas });
  objs.push({ y: 1e9, f: dibujarEventosMapa });
  for (const q of estado.emerg.esc) objs.push({ y: q.y + q.h, f: () => dibujarEscombro(q) });
  for (const b of estado.eco.edificios) objs.push({ y: b.y + HU.tam(b)[1], f: () => { dibujarEdificio(b); if (b.patio) dibujarPatio(b); if (b.anexo) dibujarAnexo(b); if (estado.emerg.incendios.some((i) => i.ed === b.id)) dibujarLlamas(b); } });
  if (cam.s >= 4 && estado.ciudad) for (const o of estado.eco.obreros ?? []) objs.push({ y: o.y, f: () => dibujarObrero(o) });
  if (cam.s >= 2) { const aire = TC.tiene(estado.eco, 'dirigibles'); for (const v of estado.transporte.envios) objs.push({ y: TR.posicion(v).y + (aire && !v.medio ? 4 : 0), f: () => dibujarEnvio(v) }); } // v0.79: el dirigible va por encima
  if (cam.s >= 4 && estado.ciudad) {
    for (const h of habitantes) if (h.estado !== 'casa') objs.push({ y: h.estado === 'trabaja' && h.sobre ? h.sobre.orden : h.y, f: () => dibujarHabitante(h) }); // v0.99.23: delante de su edificio
    for (const r of recados) objs.push({ y: r.y, f: () => dibujarRecado(r) });
    for (const t of estado.eco.transportistas ?? []) if (t.estado !== 'libre') objs.push({ y: t.y, f: () => dibujarTransportista(t) });
  }
  if (cam.s >= 4) for (const p of ciudadanos) { const L = p.ruta.length - 1; if (L > 0) { const i = Math.min(L - 1, Math.floor(p.t * L)); objs.push({ y: p.ruta[i][1], f: () => dibujarCiudadano(p) }); } }
  for (const u of estado.mil.unidades) objs.push({ y: u.y, f: () => dibujarUnidad(u) });
  for (const { d, p } of poblacionesVisibles()) { objs.push({ y: p.y + 1.5 + (cam.s >= 5 ? CN.RADIO[p.capital ? 'capital' : 'aldea'] : 0), f: () => dibujarImperio(d, p) }); if (cam.s >= 5) piezasCiudad(objs, d.id, p.x, p.y, p.capital ? 'capital' : 'aldea'); }
  for (const k of campamentosVisibles()) objs.push({ y: k.y + 1, f: () => dibujarCampamento(k) });
  { const tH = tiendaActiva(); if (tH) objs.push({ y: tH.t.y + 0.5, f: dibujarTiendaHis }); } // v0.99.135
  for (const q of hieloVisibles()) { objs.push({ y: q.y + 1.5 + (cam.s >= 5 ? CN.RADIO[q.rango] : 0), f: () => dibujarCiudadHielo(q) }); if (cam.s >= 5) piezasCiudad(objs, 'hielo:' + q.reino, q.x, q.y, q.rango, RH.arrasadaHielo(estado.hielo, q.clave, Date.now())); } // v0.99.150
  for (const q of reinosVisibles()) { objs.push({ y: q.y + 1.5 + (cam.s >= 5 ? CN.RADIO[q.rango] : 0), f: () => dibujarCiudadReino(q) }); if (cam.s >= 5) piezasCiudad(objs, 'reino:' + q.reino, q.x, q.y, q.rango, RN.arrasada(estado.reinos, q.clave, Date.now())); }
  for (const g of gruposIslaVisibles()) objs.push({ y: g.g.y + 1.5, f: () => dibujarGrupoIsla(g.g, g.tipo) });
  for (const p of pasosVisibles()) objs.push({ y: p.y + 1, f: () => dibujarPaso(p) });
  for (const m of maravillasVisibles()) objs.push({ y: m.y + 3, f: () => dibujarMaravilla(m) });
  for (const t of tesorosVisibles()) objs.push({ y: t.y + 0.5, f: () => dibujarTesoro(t) });
  for (const z of santuariosVisibles()) objs.push({ y: z.y + 0.5, f: () => dibujarSantuario(z) });
  for (const l of leyendasVisibles()) objs.push({ y: l.y + 0.5, f: () => dibujarLeyenda(l) });
  for (const p of estado.z4.puestos ?? []) if (Math.abs(p.x - cam.x) < cam.W / cam.s && Math.abs(p.y - cam.y) < cam.H / cam.s) objs.push({ y: p.y + 0.5, f: () => dibujarPuesto(p) }); // v0.99.151
  for (const g of jefesVisibles()) objs.push({ y: g.y + 1, f: () => dibujarGuarida(g) });
  if (estelaHielo.size) objs.push({ y: -1e9, f: dibujarEstelaHielo }); // v0.99.149: el canal del rompehielos, bajo todo lo demás
  if (sendas.size) objs.push({ y: -1e9 + 1, f: dibujarSendas }); // v0.99.152: sendas de las trompapalas
  for (const c of estado.hielo.colonias) if (Math.abs(c.x - cam.x) < cam.W / cam.s && Math.abs(c.y - cam.y) < cam.H / cam.s) objs.push({ y: c.y + 0.5, f: () => dibujarColoniaHielo(c) });
  for (const p of trompapalasVisibles()) objs.push({ y: p.y, f: () => dibujarTrompapalaSalvaje(p) });
  for (const yc of antiguosVisibles()) objs.push({ y: yc.y + 0.5, f: () => dibujarAntiguo(yc) }); // v0.99.149
  for (const n of nidosVisibles()) objs.push({ y: n.y + 0.6, f: () => dibujarNido(n) });
  if (cam.s >= 5) for (const p of floraViva()) objs.push({ y: p.y, f: () => dibujarPlanta(p) });
  if (cam.s >= 3) for (const c of cuevasVisibles()) objs.push({ y: c.y + 0.5, f: () => dibujarCueva(c) });
  if (cam.s >= 3) for (const z of mazmorrasVisibles()) objs.push({ y: z.y + 0.6, f: () => dibujarMazmorra(z) });
  { const lg = lugarCampana(); if (lg && cam.s >= 2) objs.push({ y: lg.y + 1, f: () => dibujarLugarCampana(lg) }); }
  if (cam.s >= 2) for (const f of fortalezas()) if (Math.abs(f.x - cam.x) < cam.W / cam.s && Math.abs(f.y - cam.y) < cam.H / cam.s) objs.push({ y: f.y + 1, f: () => dibujarFortaleza(f) });
  if (cam.s >= 3) for (const y of yacimientosVisibles()) objs.push({ y: y.y + 0.5, f: () => dibujarYacimiento(y) });
  if (cam.s >= 5) for (const a of faunaViva()) objs.push({ y: a.y, f: () => dibujarAnimal(a) });
  for (const k of caravanas) { const p = CO.posicionCaravana(k, Date.now()); if (!p.llegada) objs.push({ y: p.y, f: () => dibujarCaravana(k) }); }
  if (c) objs.push({ y: c.y + 1.5, f: () => dibujarCastillo(c) });
  if (c && cam.s >= 4) { // v0.99.4: los sin techo, a la puerta del castillo
    const n = Math.min(14, PB.sinTecho(estado.eco.poblacion, E.vivienda(estado.eco, c)));
    for (let i = 0; i < n; i++) { const [x, y] = sitioSinTecho(c, i); objs.push({ y, f: () => dibujarSinTecho(i, x, y) }); }
  }
  if (c && estado.mil.rey.muerto <= 0) objs.push({ y: estado.rey.y, f: dibujarRey });
  if (comp && compId) objs.push({ y: comp.y, f: dibujarCompanera });
  for (const o of red.lista()) if (o.ciudad && visto(o.vx, o.vy)) objs.push({ y: o.vy, f: () => dibujarOtroRey(o) });
  objs.sort((a, b) => a.y - b.y);
  for (const o of objs) o.f();
  dibujarConvoyes(true); // v0.79: los dirigibles de carga vuelan por encima de todo
  dibujarDistritos(true); // v0.77: los nombres de los barrios, por encima de los edificios
  pintarNiebla(ctx, cam.x - cam.W / 2 / cam.s, cam.y - cam.H / 2 / cam.s, cam.W / cam.s, cam.H / cam.s, cam.W, cam.H, 0.86);
  dibujarVentisca(); // v0.99.151
  dibujarProyectiles();
  dibujarTactica();
  dibujarMira();
  flechasHorda();
  flechaHistoria();
  dibujarClima();
  // fantasma del edificio a colocar
  const cr = colocando && (colocaMovil() ? fijoEd : casillaRaton());
  barraEd();
  if (colocando && cr) {
    const no = motivoNoColocar(colocando, cr.x, cr.y);
    const [x, y] = aPantalla(cam, cr.x, cr.y);
    ctx.fillStyle = no ? 'rgba(220,60,40,0.35)' : 'rgba(120,220,90,0.35)';
    { const [gw, gh] = HU.tam({ tipo: colocando }, rotNuevo); ctx.fillRect(x, y, gw * s, gh * s); }
    dibujarEdificio({ id: -1, tipo: colocando, x: cr.x, y: cr.y, nivel: 1, obra: 0, obraTotal: 1, factor: 1, rot: rotNuevo }, 0.7);
    if (colocando === 'farola') { // v0.99.11: el círculo que alumbrará y las casas que quedan dentro
      const r = ME.valorEra('farola', E.eraDe(estado.eco)) * s;
      ctx.save(); ctx.strokeStyle = 'rgba(255,220,120,0.9)'; ctx.fillStyle = 'rgba(255,220,120,0.12)'; ctx.lineWidth = Math.max(1, s / 10); ctx.setLineDash([s / 2, s / 3]);
      ctx.beginPath(); ctx.arc(x + s, y + s, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    { const sv = ({ bomberos: 'bomberos', central_bomberos: 'bomberos', comisaria: 'comisaria', jefatura: 'comisaria', hospital: 'hospital', hospital_general: 'hospital' } as Partial<Record<TipoEd, EM.Servicio>>)[colocando];
      if (sv) { // v0.99.79: radio de eficacia: lleno hasta la mitad (verde), cada vez menos hasta el borde (amarillo)
        const fake = { id: -1, tipo: colocando, x: cr.x, y: cr.y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as Edificio, r = EM.radio(fake, estado.eco) * s;
        ctx.save(); ctx.lineWidth = Math.max(1, s / 10); ctx.setLineDash([s / 2, s / 3]);
        ctx.fillStyle = 'rgba(120,220,90,0.10)'; ctx.strokeStyle = 'rgba(120,220,90,0.9)'; ctx.beginPath(); ctx.arc(x + s, y + s, r * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(240,200,60,0.07)'; ctx.strokeStyle = 'rgba(240,200,60,0.85)'; ctx.beginPath(); ctx.arc(x + s, y + s, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        rotulo(`Llegan a tiempo: ${Math.round(r / s)} casillas · ${EM.agentes(fake)} agentes · más lejos, tarde`, x + s, y + 2 * s + 12 * dpr, 12, '#fff3c4');
      } }
    const d = E.DEF[colocando];
    const txt = no ?? (d.produce ? `Rendimiento ${Math.round(E.factorTerreno(colocando, cr.x, cr.y, M.tipoEn) * 100)}%${d.produce.r === 'comida' && M.esDelta(cr.x + 1, cr.y + 1) ? ' · delta fértil' : (d.produce.r === 'piedra' || d.produce.r === 'hierro') && M.esCanon(cr.x + 1, cr.y + 1) ? ' · cañón: roca a la vista' : ''}` : ['torre', 'canon', 'tesla', 'ballesta'].includes(colocando) && M.esMeseta(cr.x + 1, cr.y + 1) ? `${d.nombre} · meseta: +${M.ALCANCE_MESETA} de alcance` : d.nombre);
    rotulo(txt, x + s, y - 14 * dpr, 13, no ? '#ffb4a0' : '#d8ffc0');
    if (!no && estado.ciudad) dibujarEfectoColocar(colocando, cr.x, cr.y, x + s, y - 14 * dpr); // v0.98
  }
  if (s < 3) {
    for (const n of M.nombres()) {
      if (n.tipo === 'lugar' && s < 0.11) continue;
      const [x, y] = aPantalla(cam, n.x, n.y);
      if (x < -200 || y < -50 || x > cam.W + 200 || y > cam.H + 50) continue;
      rotulo(n.texto, x, y, n.tipo === 'mar' ? 14 : 13, n.tipo === 'mar' ? '#cfe6ff' : '#f6ead2', n.tipo === 'mar');
    }
  }
}

/** v0.98: al colocar, se ve QUÉ va a cambiar: lo bueno en verde, lo malo en rojo; los servicios marcan su alcance y las casas que ganan. */
let efectoCache: { k: string; r: ReturnType<typeof BL.efectoColocar> } | null = null;
function dibujarEfectoColocar(tipo: TipoEd, tx: number, ty: number, px: number, py: number) {
  const k = `${tipo}|${tx}|${ty}|${estado.eco.edificios.length}|${estado.eco.poblacion}`;
  if (efectoCache?.k !== k) efectoCache = { k, r: BL.efectoColocar(estado.eco, estado.ciudad!, tipo, tx, ty, E.factorTerreno(tipo, tx, ty, M.tipoEn)) };
  const r = efectoCache.r, s = cam.s;
  const nec = CF.NECESIDADES.find((n) => n.tipos.includes(tipo));
  if (nec || tipo === 'molino') { // v0.99.55: el molino marca las granjas que mejora // alcance del servicio y casas que lo ganarían
    const [cx, cy] = aPantalla(cam, tx + 1, ty + 1);
    ctx.save(); ctx.strokeStyle = 'rgba(120,220,255,0.8)'; ctx.fillStyle = 'rgba(120,220,255,0.08)'; ctx.lineWidth = Math.max(1.5, 2 * dpr); ctx.setLineDash([8 * dpr, 6 * dpr]);
    ctx.beginPath(); ctx.arc(cx, cy, (tipo === 'molino' ? E.RADIO_MOLINO : CF.radioDe(nec!, E.eraDe(estado.eco))) * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    const t = performance.now() / 300;
    for (const id of r.servidas) { const b = estado.eco.edificios.find((q) => q.id === id); if (!b) continue; const [bx, by] = aPantalla(cam, b.x, b.y); ctx.strokeStyle = '#9bff7a'; ctx.lineWidth = Math.max(2, 3 * dpr); ctx.strokeRect(bx, by, 2 * s, 2 * s); rotulo('⬆', bx + s, by - 4 * dpr + Math.sin(t + id) * 3 * dpr, 14, '#9bff7a'); }
  } else if (tipo === 'casa') {
    for (const n of CF.NECESIDADES) for (const b of estado.eco.edificios) if (b.obra <= 0 && n.tipos.includes(b.tipo) && Math.hypot(b.x - tx, b.y - ty) <= CF.radioDe(n, E.eraDe(estado.eco))) { const [bx, by] = aPantalla(cam, b.x + 1, b.y + 1), [hx, hy] = aPantalla(cam, tx + 1, ty + 1); ctx.save(); ctx.strokeStyle = 'rgba(155,255,122,0.6)'; ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(bx, by); ctx.stroke(); ctx.restore(); }
  }
  const lineas = [...r.bien.map((t) => ['✔ ' + t, '#d8ffc0'] as const), ...r.mal.map((t) => ['✖ ' + t, '#ffb4a0'] as const)];
  lineas.forEach(([t, c], i) => rotulo(t, px, py - (lineas.length - i) * 17 * dpr, 12, c));
}
/** Vista previa del castillo al elegir sitio: sprite translúcido, huella verde/roja, territorio y ✔ / ✖. */
function dibujarSitioCastillo() {
  const st = sitio!, s = cam.s, no = motivoSitio(st.tx, st.ty), ok = !no;
  // zonas prohibidas alrededor de las ciudades de otros reyes (480 casillas)
  for (const v of todasVecinas()) {
    const [vx, vy] = aPantalla(cam, v.x, v.y), R = V.DIST_MIN * s;
    if (vx + R < 0 || vy + R < 0 || vx - R > cam.W || vy - R > cam.H) continue;
    ctx.save(); ctx.fillStyle = 'rgba(220,60,40,0.10)'; ctx.strokeStyle = 'rgba(255,120,90,0.7)'; ctx.lineWidth = Math.max(1.5, 2 * dpr); ctx.setLineDash([10 * dpr, 8 * dpr]);
    ctx.beginPath(); ctx.arc(vx, vy, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  const cx = st.tx + 0.5, cy = st.ty - 0.5, [px, py] = aPantalla(cam, cx, cy);
  const col = ok ? '120,220,90' : '230,70,50';
  // territorio que tendrías
  ctx.save(); ctx.strokeStyle = `rgba(${col},0.9)`; ctx.fillStyle = `rgba(${col},0.10)`; ctx.lineWidth = Math.max(1.5, s / 12); ctx.setLineDash([s * 0.5 + 3, s * 0.4 + 3]);
  ctx.beginPath(); ctx.arc(px, py, E.CASTILLO[0].radio * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  // huella + puerta
  const [fx, fy] = aPantalla(cam, st.tx - 2, st.ty - 3);
  ctx.fillStyle = `rgba(${col},0.35)`; ctx.fillRect(fx, fy, CASTILLO_W * s, CASTILLO_H * s);
  ctx.strokeStyle = `rgba(${col},1)`; ctx.lineWidth = Math.max(1, s / 10); ctx.setLineDash([]); ctx.strokeRect(fx, fy, CASTILLO_W * s, CASTILLO_H * s);
  if (s >= 3) {
    const k = (s / TS) * CASTILLO_K;
    ctx.save(); ctx.globalAlpha = 0.72; ctx.drawImage(spriteCastillo[0], Math.round(px - 32 * k), Math.round(py + 1.5 * s - 62 * k), Math.round(64 * k), Math.round(64 * k)); ctx.restore();
  }
  // ✔ / ✖ sobre el castillo
  const r = Math.max(14 * dpr, s * 0.9), bx = px, by = Math.max(r + 4, py - 1.8 * s - r * 0.2);
  ctx.save(); ctx.fillStyle = ok ? '#3fae3a' : '#c8372a'; ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 3 * dpr;
  ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(3, r * 0.22); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  if (ok) { ctx.moveTo(bx - r * 0.45, by + r * 0.02); ctx.lineTo(bx - r * 0.1, by + r * 0.38); ctx.lineTo(bx + r * 0.5, by - r * 0.35); }
  else { ctx.moveTo(bx - r * 0.38, by - r * 0.38); ctx.lineTo(bx + r * 0.38, by + r * 0.38); ctx.moveTo(bx + r * 0.38, by - r * 0.38); ctx.lineTo(bx - r * 0.38, by + r * 0.38); }
  ctx.stroke(); ctx.restore();
}
/** Dónde se sienta el i-ésimo vecino sin casa: a los lados del camino de la puerta, en filas. */
function sitioSinTecho(c: Ciudad, i: number): [number, number] {
  const lado = i % 2 ? 1 : -1, j = Math.floor(i / 2);
  return [c.x + lado * (1.7 + (j % 4) * 0.75), c.y + 2.1 + Math.floor(j / 4) * 0.7];
}
const MANTAS = ['#8a4a3a', '#5a6a8a', '#7a6a3a', '#6a3a5a', '#3a6a5a'];
function dibujarSinTecho(i: number, x: number, y: number) {
  const t = performance.now(), manif = estado.pueblo.manif;
  if (manif) { // de pie, con pancarta, dando saltitos
    const brinco = Math.abs(Math.sin(t / 260 + i * 1.7)) * 0.12;
    const p = dibujarPersona(x, y - brinco, 0, Math.floor(t / 300 + i) % 2, 1000 + i * 7);
    if (!p) return;
    const { sx, sy, k } = p, R2 = (col: string, a: number, b: number, w: number, h: number) => { ctx.fillStyle = col; ctx.fillRect(Math.round(sx + a * k), Math.round(sy + b * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); };
    const g = Math.sin(t / 200 + i) * 0.6;
    R2('#6a4a2a', 4 + g * 0.2, -22, 1, 12); // palo
    R2('#f2ead8', -1 + g * 0.2, -27, 11, 6); R2('#2a1c14', -1 + g * 0.2, -27, 11, 0.6);
    R2('#c0302a', 0.5 + g * 0.2, -25.5, 8, 1); R2('#c0302a', 0.5 + g * 0.2, -23.5, 5, 1); // «¡CASAS YA!» en garabatos
    if (i % 3 === 0 && Math.floor(t / 1600 + i) % 3 === 0) IC.pintarEmoji(ctx, '✊', sx - 5 * k, sy - 20 * k, 9 * k);
    return;
  }
  // sentado en el suelo, tapado con una manta; de vez en cuando tirita
  const [sx, sy] = aPantalla(cam, x, y);
  if (sx < -20 || sy < -30 || sx > cam.W + 20 || sy > cam.H + 20) return;
  const k = Math.max(1, cam.s / TS) * 0.85, tirita = Math.floor(t / 90 + i * 3) % 23 === 0 ? 1 : 0;
  const R = (col: string, a: number, b: number, w: number, h: number) => { ctx.fillStyle = col; ctx.fillRect(Math.round(sx + (a + tirita * 0.5) * k), Math.round(sy + b * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); };
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(sx, sy, 5 * k, 1.8 * k, 0, 0, Math.PI * 2); ctx.fill();
  const m = MANTAS[i % MANTAS.length];
  R(m, -5, -6, 10, 6); R('rgba(255,255,255,0.18)', -5, -6, 10, 1); R('rgba(0,0,0,0.25)', -5, -1, 10, 1); // manta
  R('#2a1c14', -1, -6, 1, 5); R('#2a1c14', 2, -6, 1, 5); // cuadros de la manta
  R('#e0b088', -2, -10, 4, 4); R(['#3a2a1a', '#8a5a2a', '#c8b070', '#1a1a1a'][i % 4], -2, -10.5, 4, 1.5); // cabeza
  R('#2a1c14', -1, -8, 1, 0.8); R('#2a1c14', 1, -8, 1, 0.8);
  if (i % 4 === 1) { R('#6a5a4a', 5, -3, 3, 3); R('#9a8a7a', 5, -3, 3, 0.8); } // hatillo
  if (i % 5 === 2 && Math.floor(t / 2000 + i) % 4 === 0) IC.pintarEmoji(ctx, '💤', sx + 4 * k, sy - 13 * k, 8 * k);
}
// ---------------- v0.99.20: bandera del reino (pintada por el jugador) ----------------
const cacheBandera = new Map<string, HTMLCanvasElement>();
function lienzoBandera(b: BS.Bandera) {
  let c = cacheBandera.get(b);
  if (!c) {
    const l = lienzo(BS.BANDERA_W, BS.BANDERA_H);
    for (let y = 0; y < BS.BANDERA_H; y++) for (let x = 0; x < BS.BANDERA_W; x++) { l.ctx.fillStyle = BS.colorEn(b, x, y); l.ctx.fillRect(x, y, 1, 1); }
    c = l.c; if (cacheBandera.size > 60) cacheBandera.clear(); cacheBandera.set(b, c);
  }
  return c;
}
const miBandera = () => { const a = estado.reino.aspecto; return BS.valida(a.bandera) ? a.bandera : BS.porDefecto(a.estandarte); };
/** Mástil con la bandera ondeando; (x, y) = pie del mástil (en el suelo), k = escala de un píxel, mastil = alto en píxeles. */
function dibujarBandera(b: BS.Bandera, x: number, y: number, k: number, mastil = 24) {
  const alto = mastil * k, ond = Math.sin(performance.now() / 260) * 0.6;
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(Math.round(x), Math.round(y - alto), Math.max(1, Math.round(k)), Math.round(alto));
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(Math.round(x - 2 * k), Math.round(y - 2 * k), Math.round(5 * k), Math.round(2 * k)); // base de piedra
  ctx.fillStyle = '#f2c230'; ctx.fillRect(Math.round(x - k * 0.5), Math.round(y - alto - k), Math.max(1, Math.round(2 * k)), Math.max(1, Math.round(k)));
  const c = lienzoBandera(b), fx = Math.round(x + k), fy = Math.round(y - alto);
  ctx.imageSmoothingEnabled = false;
  for (let col = 0; col < BS.BANDERA_W; col++) { // cada columna sube y baja un poco: ondea
    const dy = Math.round(Math.sin(performance.now() / 260 + col * 0.6) * ond * k * 1.5);
    ctx.drawImage(c, col, 0, 1, BS.BANDERA_H, fx + Math.round(col * k), fy + dy, Math.ceil(k), Math.round(BS.BANDERA_H * k));
  }
}
/** v0.99.20: la tropa con la pintura del ejército (metal de la armadura y tela del uniforme). */
const cachePintada = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();
function tropaPintada(spr: HTMLCanvasElement) {
  const a = estado.reino.aspecto;
  if (!a.metal && !a.tela) return spr;
  const clave = `${a.metal}|${a.tela}`;
  let m = cachePintada.get(spr);
  if (!m) { m = new Map(); cachePintada.set(spr, m); }
  let c = m.get(clave);
  if (!c) {
    const l = lienzo(spr.width, spr.height); l.ctx.drawImage(spr, 0, 0);
    const img = l.ctx.getImageData(0, 0, spr.width, spr.height), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 10) continue;
      const t = BS.clasificar(d[i], d[i + 1], d[i + 2]), dest = t === 'metal' ? a.metal : t === 'tela' ? a.tela : undefined;
      if (!t || !dest) continue;
      const [r, g, b] = BS.tintar(d[i], d[i + 1], d[i + 2], dest, t); d[i] = r; d[i + 1] = g; d[i + 2] = b;
    }
    l.ctx.putImageData(img, 0, 0); c = l.c; m.clear(); m.set(clave, c);
  }
  return c;
}
function dibujarCastillo(c: Ciudad) {
  if (tamPendiente) { tamPendiente = false; c.tam = tamQueCabe(c); }
  if (huellaAviso > performance.now() && cam.s >= 3) { // la huella que tendrá al crecer, con lo que estorba en rojo
    const r = rectDeCastillo(c.x, c.y, c.nivel + 1), [fx, fy] = aPantalla(cam, r.x, r.y), s0 = cam.s;
    ctx.save(); ctx.strokeStyle = 'rgba(255,90,60,0.95)'; ctx.lineWidth = Math.max(2, s0 / 8); ctx.setLineDash([s0 * 0.4, s0 * 0.25]); ctx.strokeRect(fx, fy, r.w * s0, r.h * s0);
    ctx.fillStyle = 'rgba(255,60,40,0.35)'; for (const b of estorbanCastillo(c, c.nivel + 1).eds) { const [bx, by] = aPantalla(cam, b.x, b.y); ctx.fillRect(bx, by, 2 * s0, 2 * s0); } ctx.restore();
  }
  const s = cam.s;
  const [cx, cy] = aPantalla(cam, c.x, c.y);
  const tam = c.tam ?? c.nivel, spr = castilloDe(c.nivel, tam), rc = rectCastillo(c);
  if (s >= 5) {
    const k = (s / TS) * CASTILLO_K, [mx] = aPantalla(cam, rc.x + rc.w / 2, c.y); // v0.99.22: centrado en su huella
    ctx.drawImage(spr, Math.round(mx - (spr.width / 2) * k), Math.round(cy + 1.5 * s - (spr.height - 2) * k), Math.round(spr.width * k), Math.round(spr.height * k));
    dibujarBandera(miBandera(), mx + (spr.width / 2 + 3) * k, cy + 1.5 * s - 4 * k, k, 44 + tam * 2);
    { // v0.99.148: un estandarte del color del pelo de cada esposa de historia sobre tu castillo
      const es = estado.emerg.his.esposas.filter((id) => RTR.DAMAS[id]), top = cy + 1.5 * s - (spr.height - 2) * k, w = spr.width * k;
      es.forEach((id, i) => {
        const px0 = mx - w / 2 + w * (i + 1) / (es.length + 1), alto = 9 * k, ondea = Math.sin(performance.now() / 380 + i) * 0.8 * k;
        ctx.fillStyle = '#5a4a3a'; ctx.fillRect(px0, top - alto, Math.max(1, k * 0.8), alto + k);
        ctx.fillStyle = RTR.DAMAS[id].pelo; ctx.beginPath(); ctx.moveTo(px0 + k * 0.8, top - alto); ctx.lineTo(px0 + k * 5.5 + ondea, top - alto + 1.6 * k); ctx.lineTo(px0 + k * 0.8, top - alto + 3.2 * k); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f2c230'; ctx.fillRect(px0 - k * 0.3, top - alto - k, k * 1.4, k);
      });
    }
    rotulo(`${c.nombre} · ${KS.nombreCastillo(c.nivel)}`, cx, cy + 1.5 * s + 6 * dpr, 15, '#fff3c4');
    if (seleccion === 'castillo') marco(rectCastillo(c).x, rectCastillo(c).y, CASTILLO_W, CASTILLO_H, '#fff3c4');
  } else {
    const k = 0.5 * dpr;
    const sp1 = spriteCastillo[Math.max(0, Math.min(14, c.nivel - 1))];
    ctx.drawImage(sp1, Math.round(cx - 32 * k), Math.round(cy - 32 * k), Math.round(64 * k), Math.round(64 * k));
    rotulo(c.nombre, cx, cy + 18 * dpr, 13, '#fff3c4');
  }
}

// ---------------- Ciudades de otros jugadores ----------------
function vecinasEnVista(): CiudadPublica[] {
  const m = 60 / cam.s + 30, w = cam.W / cam.s / 2 + m, h = cam.H / cam.s / 2 + m;
  return todasVecinas().filter((v) => Math.abs(v.x - cam.x) < w && Math.abs(v.y - cam.y) < h);
}
function territorioAjeno(v: CiudadPublica) {
  const s = cam.s;
  if (v.radio * s <= 6) return;
  const [cx, cy] = aPantalla(cam, v.x, v.y);
  ctx.save();
  ctx.strokeStyle = 'rgba(120,190,255,0.8)';
  ctx.lineWidth = Math.max(1.5, s / 10);
  ctx.setLineDash([s * 0.8 + 4, s * 0.5 + 3]);
  ctx.beginPath();
  ctx.arc(cx, cy, v.radio * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(120,190,255,0.07)';
  ctx.fill();
  ctx.restore();
  const capA = capitalDeAlianza(v.uid); // v0.86: capital de alianza
  if (capA && s >= 1) { const t = `🏰 Capital de [${capA.etiqueta}]`, fs = Math.max(11 * dpr, Math.min(22 * dpr, s * 0.9)); ctx.save(); ctx.font = `bold ${fs}px sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.strokeText(t, cx, cy - v.radio * s - 6 * dpr); ctx.fillStyle = '#f2d250'; ctx.fillText(t, cx, cy - v.radio * s - 6 * dpr); ctx.restore(); }
}
function dibujarCastilloAjeno(v: CiudadPublica) {
  const s = cam.s;
  const [cx, cy] = aPantalla(cam, v.x, v.y);
  if (s >= 5) {
    const k = (s / TS) * CASTILLO_K, sp = castilloDe(v.nivel), rv = rectDeCastillo(v.x, v.y, v.nivel), [mx] = aPantalla(cam, rv.x + rv.w / 2, v.y);
    ctx.drawImage(sp, Math.round(mx - (sp.width / 2) * k), Math.round(cy + 1.5 * s - (sp.height - 2) * k), Math.round(sp.width * k), Math.round(sp.height * k));
    if (v.bandera && BS.valida(v.bandera)) dibujarBandera(v.bandera, mx + (sp.width / 2 + 3) * k, cy + 1.5 * s - 4 * k, k, 44 + v.nivel * 2); // v0.99.20
    rotulo(`${v.nombre} · nv ${v.nivel}`, cx, cy + 1.5 * s + 6 * dpr, 15, '#cfe6ff');
    rotulo(`Rey ${v.jugador}`, cx, cy + 1.5 * s + 22 * dpr, 12, '#9cc8f0');
  } else if (s >= 0.6) {
    const k = 0.4 * dpr;
    ctx.drawImage(spriteCastillo[Math.max(0, Math.min(14, v.nivel - 1))], Math.round(cx - 32 * k), Math.round(cy - 32 * k), Math.round(64 * k), Math.round(64 * k));
    rotulo(`${v.nombre} · nv ${v.nivel}`, cx, cy + 16 * dpr, 12, '#cfe6ff');
    rotulo(v.jugador, cx, cy + 29 * dpr, 11, '#9cc8f0');
  } else {
    ctx.fillStyle = '#6fb4f0';
    ctx.strokeStyle = '#10243a';
    ctx.lineWidth = 1.5 * dpr;
    ctx.fillRect(cx - 3 * dpr, cy - 3 * dpr, 6 * dpr, 6 * dpr);
    ctx.strokeRect(cx - 3 * dpr, cy - 3 * dpr, 6 * dpr, 6 * dpr);
    if (s >= 0.3) rotulo(v.nombre, cx, cy + 15 * dpr, 11, '#cfe6ff');
  }
}

/** Altura del lomo (fracción del sprite) donde se sienta el Rey. */
const ASIENTO: Partial<Record<Especie, number>> = { raptor: 0.5, basilisco: 0.55, iguana: 0.6, triceratops: 0.5, pterodactilo: 0.45, trex: 0.62, estegosaurio: 0.5, braquiosaurio: 0.4, espinosaurio: 0.55, camaleon: 0.55, varano_gigante: 0.5, wyvern_cresta: 0.55, dragon_fuego: 0.55, dragon_hielo: 0.55, dragon_marino: 0.55, dragon_tormenta: 0.55, grifo: 0.5, hidra: 0.5, fenix: 0.5, manticora: 0.55, quimera: 0.55, llama_llamas: 0.5 };
/** Otro rey conectado ahora mismo: su sprite con una capa azul y su nombre. */
function dibujarOtroRey(o: ReturnType<typeof red.lista>[number]) {
  const s = cam.s;
  const [rx, ry] = aPantalla(cam, o.vx, o.vy);
  if (rx < -60 || ry < -60 || rx > cam.W + 60 || ry > cam.H + 60) return;
  if (s >= 5) {
    const k = Math.max(1, s / TS);
    const fr = o.mov ? Math.floor(performance.now() / 180) % 2 : 0;
    let alto = 0;
    if (o.montura && spriteB[o.montura]) {
      const bs = spriteB[o.montura][0][fr], km = k * escalaMontura(o.montura);
      ctx.drawImage(bs, Math.round(rx - (bs.width / 2) * km), Math.round(ry - bs.height * km + k), Math.round(bs.width * km), Math.round(bs.height * km));
      alto = Math.round(bs.height * (ASIENTO[o.montura as Especie] ?? 0.5) * km);
    }
    ctx.save();
    const rel = relacionCon(o.uid);
    ctx.filter = rel === 'alianza' ? 'hue-rotate(110deg) saturate(1.2)' : rel === 'guerra' ? 'saturate(1.6) brightness(0.8)' : 'hue-rotate(200deg) saturate(1.3)';
    ctx.drawImage(spritesRey[o.dir & 3][fr], Math.round(rx - 8 * k), Math.round(ry - 15 * k - alto), Math.round(16 * k), Math.round(16 * k));
    ctx.restore();
    rotulo(o.nombre + (rel === 'guerra' ? ' ⚔' : rel === 'alianza' ? ' ♥' : ''), rx, ry - 19 * k - alto, 13, rel === 'alianza' ? '#a8f0a0' : rel === 'guerra' ? '#ff9a80' : '#9cd8ff');
  } else {
    ctx.fillStyle = '#6fb4f0';
    ctx.strokeStyle = '#10203a';
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    ctx.arc(rx, ry, 5 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    rotulo(o.nombre, rx, ry - 16 * dpr, 13, '#9cd8ff');
  }
}
/** El arma del Rey (espada o hacha) en la mano y, al golpear, un tajo en arco hacia donde apunta (el ratón en modo Rey). */
/** v0.99.75: la pieza del arsenal que lleva puesta el Rey (tipo y colores del material y de la madera). */
function equipoVisto(hu: 'arma' | 'armadura'): { tipo: string; col: import('./render/iconosArmas').ColArma } | null {
  const id = estado.reino.equipo[hu], p = id ? AR2.PIEZA_REY[id] : undefined;
  if (!p) return null;
  const M = AR2.colorMat(p.material);
  return { tipo: p.tipo, col: { M: M.color, L: M.luz, W: p.madera != null ? AR.ESPECIES[p.madera].tronco : '#6a4424' } };
}
function dibujarEspada(rx: number, ry: number, k: number) {
  let angArma = 0;
  const r = estado.rey, tajo = estado.mil.rey.tajo ?? 0;
  const [dvx, dvy] = C.vectorDir(r.dir);
  const base = tajo > 0 && estado.mil.rey.angulo !== undefined ? estado.mil.rey.angulo : Math.atan2(dvy, dvx);
  const vx = Math.cos(base), vy = Math.sin(base);
  ctx.save();
  ctx.translate(rx + vx * 4 * k, ry - 7 * k + vy * 2 * k);
  if (tajo > 0) {
    // arco del golpe: blanco con la espada, pardo (astillas) con el hacha
    const p = 1 - tajo / 0.22, g = armaRey === 'espada' ? golpeVisto : null;
    if (g && g.forma !== 'arco') { // v0.99.65: la forma del golpe de cada arma
      const T = 16 * k, a = 0.85 * (1 - p * 0.7), col = colorGolpe || '#fffae6';
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col;
      if (g.forma === 'estocada' || g.forma === 'lanza' || g.forma === 'latigo') {
        ctx.rotate(base); const largo = g.alcance * T * (0.4 + p * 0.6);
        if (g.forma === 'latigo') { ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 1; i <= 12; i++) ctx.lineTo((largo * i) / 12, Math.sin(i * 1.3 + p * 8) * 3 * k * (i / 12)); ctx.stroke(); }
        else { ctx.fillRect(g.min * T * 0.5, -g.ancho * T * 0.35, largo, g.ancho * T * 0.7); ctx.globalAlpha = a * 0.9; ctx.fillStyle = '#ffffff'; ctx.fillRect(largo - 4 * k, -1 * k, 4 * k, 2 * k); }
      } else if (g.forma === 'aplastar') {
        ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.ellipse(Math.cos(base) * g.alcance * T, Math.sin(base) * g.alcance * T * 0.75 + 7 * k, g.ancho * T * (0.5 + p * 0.5), g.ancho * T * 0.6 * (0.5 + p * 0.5), 0, 0, Math.PI * 2); ctx.stroke();
      } else if (g.forma === 'giro') {
        ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.arc(0, 0, g.alcance * T * 0.8, base + p * 6.28 - 2, base + p * 6.28 + 1); ctx.stroke();
      } else if (g.forma === 'disparo') {
        ctx.rotate(base); ctx.fillStyle = g.sonido === 'disparo' ? '#ffe080' : col; ctx.beginPath(); ctx.arc(8 * k, 0, (g.sonido === 'disparo' ? 5 : 2) * k * (1 - p), 0, Math.PI * 2); ctx.fill();
      } else { // guadaña, barrido, abanico corto y cono: una cuña entre su alcance mínimo y máximo
        const ab = Math.acos(Math.max(-1, Math.min(1, g.ancho))), r1 = g.alcance * T * 0.85, r0 = g.min * T * 0.85;
        ctx.fillStyle = g.forma === 'cono' && g.sonido === 'fuego' ? '#ff8a2a' : col; ctx.globalAlpha = a * 0.45;
        ctx.beginPath(); ctx.arc(0, 0, r1, base - ab, base + ab); ctx.arc(0, 0, r0, base + ab, base - ab, true); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = a; ctx.lineWidth = 2.5 * k; ctx.beginPath(); ctx.arc(0, 0, r1, base - ab + p * ab, base + ab); ctx.stroke();
      }
      ctx.restore();
    } else {
    ctx.strokeStyle = armaRey === 'espada' ? `rgba(255,250,230,${0.9 * (1 - p * 0.6)})` : `rgba(214,170,110,${0.8 * (1 - p * 0.6)})`;
    ctx.lineWidth = (armaRey === 'espada' ? 4 : 3) * k;
    ctx.beginPath();
    ctx.arc(0, 0, (armaRey === 'espada' ? 16 : 11) * k, base - 1.2 + p * 0.3, base + 1.2 - (1 - p) * 0.3);
    ctx.stroke();
    }
    angArma = base - 1.2 + p * 2.4; ctx.rotate(angArma);
  } else { angArma = r.dir === 1 ? -Math.PI / 2 - 0.4 : r.dir === 0 ? Math.PI / 2 + 0.6 : r.dir === 3 ? Math.PI + 0.5 : -0.5; ctx.rotate(angArma); }
  const eqW = armaRey === 'espada' ? equipoVisto('arma') : null, armaVista = eqW ? RQ.armaEnMano(eqW.tipo, eqW.col) : null;
  if (armaRey === 'hacha') {
    // mango de madera y cabeza de hierro
    ctx.fillStyle = '#2a1c14'; ctx.fillRect(-1 * k, -1.2 * k, 11 * k, 2.4 * k);
    ctx.fillStyle = '#9a6b3c'; ctx.fillRect(-0.5 * k, -0.5 * k, 10 * k, 1 * k);
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(7 * k, -4.5 * k, 4 * k, 6 * k);
    ctx.fillStyle = '#c9d0d8'; ctx.fillRect(7.5 * k, -4 * k, 3 * k, 5 * k);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(7.5 * k, -4 * k, 1 * k, 5 * k);
  } else if (armaVista) { // v0.99.75: el arma equipada, con su dibujo del arsenal
    const sc = 0.55 * k; if (Math.cos(angArma) < 0) ctx.scale(1, -1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(armaVista, Math.round(-RQ.PUNO_X * sc), Math.round(-RQ.PUNO_Y * sc), Math.round(32 * sc), Math.round(32 * sc));
  } else {
    // hoja, guarda y pomo
    ctx.fillStyle = '#2a1c14'; ctx.fillRect(1 * k, -1.5 * k, 11 * k, 3 * k);
    ctx.fillStyle = '#e4e8ee'; ctx.fillRect(2 * k, -0.5 * k, 9.5 * k, 1 * k);
    ctx.fillStyle = '#c8901c'; ctx.fillRect(0, -2.5 * k, 1.5 * k, 5 * k);
    ctx.fillStyle = '#7d5230'; ctx.fillRect(-2.5 * k, -0.8 * k, 2.5 * k, 1.6 * k);
  }
  ctx.restore();
}
/** Modo Rey: una mira en el ratón para saber hacia dónde irá el golpe (roja con enemigos cerca, parda sobre un árbol). */
function dibujarMira() {
  if (estado.modo !== 'rey' || !raton || enInicio || colocando || pintandoCamino || cam.s < 5) return;
  const v = haciaRaton();
  if (!v) return;
  const r = estado.rey, [rx, ry] = aPantalla(cam, r.x, r.y - 0.4);
  const l = Math.hypot(v[0], v[1]), alc = C.ESPADA.alcance * cam.s;
  const arbol = !!arbolCerca(raton.x, raton.y) && l < 2.6;
  ctx.save();
  ctx.strokeStyle = arbol ? 'rgba(214,170,110,0.75)' : 'rgba(255,240,200,0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  const a = Math.atan2(v[1], v[0]);
  ctx.beginPath();
  ctx.arc(rx, ry, alc, a - 0.6, a + 0.6);
  ctx.stroke();
  ctx.restore();
}
// ---------------- v0.99.140: la protagonista te acompaña ----------------
let comp: AC.Companera | null = null, compId: HIS.IdHist | null = null;
const compVisto = { cap: -1, ola: 0, llego: '', noche: false };
/** v0.99.148: en pleno asalto no se cambia de historia (el resultado contaría en la otra). */
const noCambiarHistoria = (): string | null => asaltoHis && estado.emerg.his.activa ? 'Hay un asalto en marcha: no puedes cambiar de historia hasta que acabe.' : null;
const atascoHis = PAS.nuevoAtasco();
/** v0.99.148: si llevas mucho en el mismo capítulo, la protagonista te da una pista (aviso + bocadillo). */
function vigilarAtasco(dt: number) {
  const k = estado.emerg.his, id = k.activa, p = id ? k.prog[id] : null;
  if (!id || !p || p.fin || enInicio || enCueva || document.hidden) return;
  if (!PAS.tickAtasco(atascoHis, `${id}:${p.cap}:${HIS.reinicios(p)}`, dt)) return;
  const t = PAS.pistaAtasco(id, p.cap); if (!t) return;
  avisar(`💡 ${HIS.HISTORIAS[id].dama.nombre}: «${t}»`, '');
  if (comp && compId === id) AC.pista(comp, t, performance.now() / 1000);
}
function moverCompanera(dt: number) {
  const k = estado.emerg.his, id = k.activa, p = id ? k.prog[id] : null, r = estado.rey;
  if (!id || !p || p.fin || !opcionAcompana() || !estado.ciudad || estado.mil.rey.muerto > 0 || enCueva || estado.mil.navegando) { if (!id || !opcionAcompana()) { comp = null; compId = null; } return; }
  if (!comp || compId !== id) { comp = AC.nueva(r.x - 0.8, r.y - 1); compId = id; compVisto.cap = p.cap; compVisto.ola = p.ola; compVisto.llego = ''; }
  const ahora = performance.now() / 1000;
  AC.seguir(comp, r.x, r.y, r.dir, VEL_REY * (r.moviendo ? 1.05 : 0.8), dt, (x, y) => transitable(x, y) && !MAR.navegable(M.tipoEn(x, y)));
  AC.tick(comp, dt, ahora);
  // qué comenta: capítulo nuevo, oleada vencida, Rey herido, horda cerca, llegada al sitio, la noche, o algo suyo
  if (p.cap !== compVisto.cap) { compVisto.cap = p.cap; compVisto.ola = p.ola; AC.decir(comp, id, 'capitulo', ahora); return; }
  if (p.ola > compVisto.ola) { compVisto.ola = p.ola; AC.decir(comp, id, 'ola', ahora); return; }
  compVisto.ola = p.ola;
  if (estado.mil.rey.vida < C.vidaRey(estado.mil) * 0.3 && AC.decir(comp, id, 'herido', ahora)) return;
  if (estado.mil.unidades.some((u) => u.horda && Math.abs(u.x - r.x) < 16 && Math.abs(u.y - r.y) < 16) && AC.decir(comp, id, 'horda', ahora)) return;
  const lu = lugarFlecha(), clave = `${p.cap}`;
  if (lu && compVisto.llego !== clave && Math.hypot(lu.x - r.x, lu.y - r.y) < 7) { if (AC.decir(comp, id, 'llegar', ahora)) compVisto.llego = clave; return; }
  const noche = esNocheAhora();
  if (noche && !compVisto.noche) { if (AC.decir(comp, id, 'noche', ahora)) compVisto.noche = true; return; }
  if (!noche) compVisto.noche = false;
  if (!r.moviendo || Math.random() < 0.002) AC.decir(comp, id, 'charla', ahora);
}
/** v0.99.143: la boda, en el templo de tu ciudad, al terminar una historia con final de boda. */
function abrirBoda(id: HIS.IdHist, conEpilogo = false) {
  const h = HIS.HISTORIAS[id], ci = estado.ciudad; if (!ci || enCueva) { abrirHarem(); return; }
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena('corte.mp3'); A.sonar('campana', 0.6);
  iniciarCastillo({
    escena: EL.bodaDe(id, ci.nombre, h.dama.nombre), faccion: 'jugador', reino: ci.nombre, dama: h.dama,
    opciones: { a: { texto: '', efecto: '' }, b: { texto: '', efecto: '' } },
    rey: spriteReyActual, guardia: () => null, sonar: (n, v) => A.sonar(n as never, v), elegir: () => null,
    cumplir: () => { A.sonar('aplauso', 0.7); },
    salir: (res) => {
      enCueva = false; teclas.clear(); A.musicaEscena(null);
      if (res.cumplio) { JG.confeti(ci.x, ci.y - 2, 80); JG.flotar(ci.x, ci.y - 3, `💍 ¡Viva ${h.dama.nombre}!`, '#ffe08a', true); avisar(`💍 ${ci.nombre} celebra la boda del Rey con ${h.dama.nombre}. Mírala en Tu harem.`, 'bien'); }
      guardar(); if (res.cumplio && conEpilogo) abrirEpilogo(id, true); else abrirHarem();
    },
  });
}
/** v0.99.147: epílogo de una historia: escena corta en tu salón del trono (boda → primera mañana; legado → despedida; trágico → lo que queda). */
function abrirEpilogo(id: HIS.IdHist, aHarem = false) {
  const h = HIS.HISTORIAS[id], ci = estado.ciudad, fin = estado.emerg.his.prog[id]?.final;
  if (!ci || enCueva || !fin) { if (aHarem) abrirHarem(); return; }
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena(MH.pistaDe(id));
  iniciarCastillo({
    escena: EEP.epilogoDe(id, fin, ci.nombre), faccion: 'jugador', reino: ci.nombre, dama: h.dama,
    opciones: { a: { texto: '', efecto: '' }, b: { texto: '', efecto: '' } },
    rey: spriteReyActual, guardia: () => null, sonar: (n, v) => A.sonar(n as never, v), elegir: () => null,
    cumplir: () => { A.sonar(fin === 'tragico' ? 'campana' : 'aplauso', 0.5); },
    salir: () => { enCueva = false; teclas.clear(); A.musicaEscena(null); guardar(); if (aHarem) abrirHarem(); },
  });
}
/** v0.99.141: el villano de la historia entra en el campo (y cae): avisos, sonido y comentario de la protagonista. */
let villanoVisto: { nombre: string; u: Unidad; id: HIS.IdHist } | null = null;
/** v0.99.147: carta de presentación del villano (con su retrato): sale arriba unos segundos, sin parar la batalla. */
function cartaVillano(id: HIS.IdHist, v: VIL.Villano) {
  if (!opcionCartas()) return;
  const f = RTR.VILLANOS_FICHA[v.nombre]; if (!f) return;
  document.getElementById('carta-vil')?.remove();
  const d = document.createElement('div'); d.id = 'carta-vil';
  d.innerHTML = `<img src="${RTR.retrato(f, 'vil:' + v.nombre).toDataURL()}" alt=""><div><div class="sub">☠ ${esc(HIS.HISTORIAS[id].titulo)}</div><b>${esc(v.nombre)}</b><p>«${esc(v.entra)}»</p></div>`;
  document.body.appendChild(d); setTimeout(() => d.classList.add('fuera'), 6500); setTimeout(() => d.remove(), 7200);
}
function vigilarVillano() {
  const u = estado.mil.unidades.find((x) => x.nombre && x.bando === 'horda');
  const k = estado.emerg.his, id = k.activa;
  if (u && id && (!villanoVisto || villanoVisto.nombre !== u.nombre)) {
    const v = VIL.villanoPorNombre(id, u.nombre!); villanoVisto = { nombre: u.nombre!, u, id };
    if (v) { cartaVillano(id, v); avisar(`☠ ${v.nombre}: «${v.entra}»`, 'mal'); A.sonar('horda', 0.6); JG.sacudir(6); }
    return;
  }
  if (!u && villanoVisto) {
    const cayo = villanoVisto.u.vida <= 0; // si sólo se ha ido (el Rey se alejó, saqueo), no ha caído
    const v = VIL.villanoPorNombre(villanoVisto.id, villanoVisto.nombre);
    if (cayo && v) { avisar(`⚔ Cae ${v.nombre}: «${v.cae}»`, 'bien'); A.sonar('victoria', 0.7); if (comp && compId) AC.decir(comp, compId, 'ola', performance.now() / 1000); }
    villanoVisto = null;
  }
}
function dibujarCompanera() {
  if (!comp || !compId || cam.s < 5) return;
  const spr = spriteDama(compId); if (!spr) return;
  const [sx, sy] = aPantalla(cam, comp.x, comp.y); if (sx < -60 || sy < -60 || sx > cam.W + 60 || sy > cam.H + 60) return;
  const k = Math.max(1, cam.s / TS), fr = comp.moviendo ? Math.floor(comp.paso * 1.6) % 2 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(sx, sy, 5 * k, 2 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(spr[comp.dir][fr], Math.round(sx - 8 * k), Math.round(sy - 15 * k), Math.round(16 * k), Math.round(16 * k));
  if (!comp.texto || !JG.ajustes.textos) return;
  // bocadillo con su frase
  const ahora = performance.now() / 1000, a = Math.min(1, (comp.hasta - ahora) * 2, (AC.DURA - (comp.hasta - ahora)) * 4);
  const fs = Math.round(12 * dpr), maxW = 220 * dpr;
  ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.font = `${fs}px ${getComputedStyle(document.body).fontFamily}`;
  const pal = comp.texto.split(' '), lin: string[] = []; let l = '';
  for (const w of pal) { const t = l ? l + ' ' + w : w; if (ctx.measureText(t).width > maxW && l) { lin.push(l); l = w; } else l = t; }
  if (l) lin.push(l);
  const w = Math.max(...lin.map((x) => ctx.measureText(x).width)) + 14 * dpr, h = lin.length * fs * 1.25 + 10 * dpr, bx = sx - w / 2, by = sy - 20 * k - h - 6 * dpr;
  ctx.fillStyle = '#fff8e8'; ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 1.5 * dpr;
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 6 * dpr); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - 5 * dpr, by + h - 1); ctx.lineTo(sx, by + h + 6 * dpr); ctx.lineTo(sx + 5 * dpr, by + h - 1); ctx.fill();
  ctx.fillStyle = '#3a2614'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  lin.forEach((x, i) => ctx.fillText(x, sx, by + 5 * dpr + i * fs * 1.25));
  ctx.restore();
}
function dibujarRey() {
  const r = estado.rey, s = cam.s;
  const [rx, ry] = aPantalla(cam, r.x, r.y);
  if (s >= 5) {
    const fr = r.moviendo ? Math.floor(r.paso * 1.6) % 2 : 0;
    const sk = skinRey(), asp = estado.reino.aspecto, eqA = equipoVisto('armadura'), ropaA = eqA ? RQ.colorRopaArmadura(eqA.tipo, eqA.col.M) ?? asp.ropa : asp.ropa; // v0.99.75: la armadura puesta tiñe la ropa
    const spr = (ropaA || asp.piel || asp.pelo ? reyPersonal(sk, ropaA, asp.piel, asp.pelo) : reyPiel[sk])[r.dir][fr]; // v0.99.20: colores propios
    const k = Math.max(1, s / TS);
    const mont = B.montura(estado.establo);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(rx, ry, (mont ? 9 : 5) * k, 2 * k, 0, 0, Math.PI * 2);
    ctx.fill();
    let alto = 0;
    const nav = !!estado.mil.navegando;
    if (nav) { dibujarBarco(rx, ry, k, false); alto = Math.round(3 * k); }
    if (mont && !nav) {
      // la bestia debajo, el Rey sentado encima
      const vuela = volador(mont.especie);
      const fb = vuela ? Math.floor(performance.now() / 160) % 2 : r.moviendo ? Math.floor(r.paso * 1.6) % 2 : 0;
      const bs0 = spriteB[mont.especie][mont.rareza][fb], bs = mont.barda ? conBarda(bs0, mont.barda, ASIENTO[mont.especie] ?? 0.5) : bs0; // v0.99.45: barda
      const sube = vuela ? 6 + Math.sin(performance.now() / 300) * 1.5 : 0;
      ctx.save();
      const km = k * escalaMontura(mont.especie);
      ctx.translate(Math.round(rx), Math.round(ry - (bs.height + sube) * km + k));
      if (reyMiraIzq) ctx.scale(-1, 1);
      ctx.drawImage(bs, Math.round((-bs.width / 2) * km), 0, Math.round(bs.width * km), Math.round(bs.height * km));
      ctx.restore();
      alto = Math.round((bs.height * (ASIENTO[mont.especie] ?? 0.5) + sube) * km);
    }
    { const a = estado.reino.aspecto, capaA = eqA ? RQ.colorCapaArmadura(eqA.tipo, eqA.col.M) : null; ctx.fillStyle = capaA ?? (sk >= 5 ? a.capa : PIELES_REY[sk].r); ctx.fillRect(Math.round(rx - 5 * k), Math.round(ry - 9 * k - alto), Math.round(10 * k), Math.round((capaA ? 10 : 8) * k)); }
    ctx.drawImage(spr, Math.round(rx - 8 * k), Math.round(ry - 15 * k - alto), Math.round(16 * k), Math.round(16 * k));
    if (eqA) RQ.adornoArmadura(ctx, eqA.tipo, eqA.col, rx - 8 * k, ry - 15 * k - alto, k, r.dir, performance.now());
    if (sk >= 5) { const col = { oro: '#f2c230', hierro: '#a9b0bb', laton: '#d8b040', eter: '#7fe0ff' }[estado.reino.aspecto.corona]; ctx.fillStyle = col; ctx.fillRect(Math.round(rx - 3 * k), Math.round(ry - 16 * k - alto), Math.round(6 * k), Math.round(2 * k)); ctx.fillRect(Math.round(rx - 3 * k), Math.round(ry - 17 * k - alto), Math.round(1 * k), Math.round(1 * k)); ctx.fillRect(Math.round(rx), Math.round(ry - 17 * k - alto), Math.round(1 * k), Math.round(1 * k)); ctx.fillRect(Math.round(rx + 2 * k), Math.round(ry - 17 * k - alto), Math.round(1 * k), Math.round(1 * k)); }
    if (gritoHasta > Date.now()) { ctx.save(); ctx.strokeStyle = 'rgba(255,90,50,0.7)'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.arc(rx, ry - 6 * k, (12 + Math.sin(performance.now() / 120) * 2) * k, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    if (nav) dibujarBarco(rx, ry, k, true);
    dibujarEspada(rx, ry - alto, k);
    const vmax = C.vidaRey(estado.mil);
    if (estado.mil.rey.vida < vmax - 0.5) barraVida(rx, ry - 19 * k - alto, 14 * k, estado.mil.rey.vida / vmax, true);
  } else {
    ctx.fillStyle = '#f2c230';
    ctx.strokeStyle = '#2a1c14';
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    ctx.arc(rx, ry, 5 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    rotulo('Tú', rx, ry - 16 * dpr, 13, '#f2c230');
  }
}

function rotulo(t: string, x: number, y: number, tam: number, color: string, cursiva = false) {
  ctx.font = `${cursiva ? 'italic ' : ''}700 ${Math.round((tam + 1) * dpr)}px 'Atkinson Hyperlegible', 'Segoe UI', system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3 * dpr;
  ctx.strokeStyle = 'rgba(20,12,4,0.85)';
  ctx.strokeText(t, x, y);
  ctx.fillStyle = color;
  ctx.fillText(t, x, y);
}

// ---------------- Ejército y hordas ----------------
const transitable = (x: number, y: number) => (M.VELOCIDAD[M.tipoEn(x, y)] > 0 || hayPuente(x, y) || (y < NV.Y_HIELO_FIRME && NV.hieloPisable(y, M.tipoEn(x, y)))) && !MU.bloquea(estado.eco, x, y, false) && !solido(x, y); // v0.68: los muros no se cruzan (las puertas sí); v0.99.7: los edificios tampoco
let hordaVista: { x: number; y: number; hasta: number } | null = null;
let hordaActiva = false;

// ---------------- v0.20c: pasos estratégicos (fortalezas en los desfiladeros) ----------------
let duenosPasos = new Map<string, N.DuenoPaso>();
let pasosT = -1e9, peajeT = 0, rampasT = -1e9;
const peajesPagados = new Map<string, number>(); // clave -> último intento (ms)
async function refrescarPasos() {
  pasosT = performance.now();
  const l = await N.listarPasos();
  if (l) duenosPasos = new Map(l.map((p) => [p.clave, p]));
}
const yoUid = () => N.cuentaActual()?.uid ?? 'local';
const exentoPeaje = (uid: string) => mismaAlianza(uid) || noAgresionCon(uid) || relacionCon(uid) === 'alianza';
const pasosCerca = (r = 60) => P.pasosEn(estado.rey.x - r, estado.rey.y - r, estado.rey.x + r, estado.rey.y + r, M.escaleraEn, transitable);
/** Pasos cuya guarnición me ataca: los que no tienen dueño y los ajenos que estoy ASEDIANDO (E junto a la fortaleza). */
const asedios = new Set<string>();
const pasosHostiles = () => pasosCerca().filter((p) => { const d = duenosPasos.get(p.clave)?.dueno; return !d || (asedios.has(p.clave) && d !== yoUid() && !mismaAlianza(d)); });
/** E junto a una fortaleza ajena: empieza (o abandona) el asedio. Devuelve true si había una. */
function asediarPaso(): boolean {
  const p = pasosCerca(12).find((x) => Math.hypot(x.x - estado.rey.x, x.y - estado.rey.y) < 6);
  const d = p && duenosPasos.get(p.clave);
  if (!p || !d?.dueno || d.dueno === yoUid()) return false;
  if (mismaAlianza(d.dueno)) { avisar('🛡 Ese paso es de tu alianza.', ''); return true; }
  if (asedios.delete(p.clave)) { avisar(`Levantas el asedio del ${p.nombre}.`, ''); return true; }
  asedios.add(p.clave);
  A.sonar('horda', 0.6);
  avisar(`⚔ ¡Asedias el ${p.nombre} de ${d.duenoNombre}! Vence a su guarnición para quedártelo.`, 'mal');
  return true;
}
// v0.87: zonas en disputa (comarcas): se recalculan cada 2 s con los dueños de los pasos
let zonasCtrl = new Map<string, ZN.EstadoZona>(), zonasT = -1e9, zonasMias: Set<string> | null = null;
const bandoDe = (uid: string) => (uid === yoUid() || mismaAlianza(uid) ? 'mio' : uid);
function recalcZonas() {
  zonasT = performance.now();
  zonasCtrl = ZN.control(duenosPasos.values(), bandoDe);
  const mias = new Set([...zonasCtrl.values()].filter((z) => z.bando === 'mio').map((z) => z.zona));
  if (zonasMias) {
    for (const z of mias) if (!zonasMias.has(z)) avisar(`🗺 ¡Tu bando controla la ${ZN.nombreZona(z)}! Vuestros pasos de allí rinden ×${ZN.MULT_RENTA} de oro.`, 'bien');
    for (const z of zonasMias) if (!mias.has(z)) avisar(`🗺 Habéis perdido el control de la ${ZN.nombreZona(z)}.`, 'mal');
  }
  zonasMias = mias;
}
function misPasos() { let n = 0; for (const p of duenosPasos.values()) if (p.dueno === yoUid()) n++; return n; }
function pasoTomado(clave: string) {
  const p = pasosCerca(80).find((x) => x.clave === clave);
  if (!p) return;
  duenosPasos.set(clave, { clave, dueno: yoUid(), duenoNombre: N.cuentaActual()?.nombre ?? 'Tú', tomado: Date.now() });
  asedios.delete(clave);
  estado.logros.pasos++; hazana('paso');
  A.sonar('victoria');
  avisar(`🏰 ¡Has conquistado el ${p.nombre}! Quien lo cruce te paga ${P.PEAJE_ORO} de oro de peaje, y ganas ${P.RENTA_ORO_MIN} de oro por minuto.`, 'bien');
  if (N.nubeConfigurada && N.cuentaActual()) void N.tomarPaso(clave, p.nombre).then((r) => { if (!r.ok) { avisar(D.textoErrorAsalto(r.error), 'mal'); void refrescarPasos(); } });
}
function actualizarPasos(dt: number) {
  if (performance.now() - zonasT > 2000) recalcZonas();
  const n = misPasos();
  // v0.45: la renta de cada paso viaja en caravana desde el paso
  if (n) for (const p of duenosPasos.values()) if (p.dueno === yoUid()) { const [i, j] = p.clave.slice(5).split(',').map(Number); TR.acumular(estado.transporte, 'paso:' + p.clave, 'tu paso', { x: (i + 0.5) * P.CELDA_PASO, y: (j + 0.5) * P.CELDA_PASO }, { oro: (P.rentaDe(p.clave) * ZN.multRenta(p.clave, p.dueno, zonasCtrl, bandoDe) * dt) / 60 }); }
  const t = performance.now();
  if (N.nubeConfigurada && N.cuentaActual() && t - pasosT > 60000) void refrescarPasos();
  if (N.nubeConfigurada && t - rampasT > 60000) { rampasT = t; void N.listarRampas(M.SEMILLA).then((r) => { if (r && M.unirRampas(r)) { MP.olvidarMascaras(); cacheCamino.clear(); } }).catch(() => {}); } // v0.99.56: las rampas de todos
  if (t - peajeT < 1500 || !N.cuentaActual()) return;
  peajeT = t;
  for (const p of pasosCerca(12)) {
    const d = duenosPasos.get(p.clave)?.dueno ?? null;
    if (!P.debePeaje(p, estado.rey, d, yoUid(), exentoPeaje)) continue;
    if (Date.now() - (peajesPagados.get(p.clave) ?? 0) < 30 * 60 * 1000) continue;
    peajesPagados.set(p.clave, Date.now());
    void N.pagarPeaje(p.clave).then((r) => {
      if (r.ok && (r.data ?? 0) > 0) {
        estado.eco.rec.oro = Math.max(0, estado.eco.rec.oro - r.data);
        avisar(`🏰 Cruzas el ${p.nombre} de ${duenosPasos.get(p.clave)?.duenoNombre ?? '?'}: pagas ${r.data} de oro de peaje.`, '');
      }
    });
  }
}
/** v0.21: muralla de piedra con almenas y cuatro puertas siguiendo el borde del territorio. */
function dibujarMuralla(cx: number, cy: number, r: number) {
  const s = cam.s, w = Math.max(3, s * 0.55);
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#3e3b37'; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8c8984'; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#b4b0a8'; ctx.lineWidth = Math.max(1, w * 0.35); ctx.setLineDash([Math.max(2, s * 0.35), Math.max(2, s * 0.3)]);
  ctx.beginPath(); ctx.arc(cx, cy, r - w * 0.3, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, gx = cx + Math.cos(a) * r, gy = cy + Math.sin(a) * r, g = Math.max(5, s * 1.1);
    ctx.fillStyle = '#3e3b37'; ctx.fillRect(gx - g, gy - g, g * 2, g * 2);
    ctx.fillStyle = '#9a968f'; ctx.fillRect(gx - g + 1, gy - g + 1, g * 2 - 2, g * 2 - 2);
    ctx.fillStyle = '#2b2118'; ctx.fillRect(gx - g * 0.45, gy - g * 0.1, g * 0.9, g * 1.05);
  }
  ctx.restore();
}
const pasosEnMundo = P.pasosEn;
// ---------------- v0.99.149: la Z4 (continente helado), arqueología y frío ----------------
function antiguosVisibles(): Z4.Yacimiento[] { return memoVista('yac', () => { if (cam.s < 1.2 || (cam.x + cam.W / cam.s < M.ANCHO_VIEJO && cam.y > 0)) return []; const w = cam.W / 2 / cam.s + 6, h = cam.H / 2 / cam.s + 6; return Z4.yacimientosEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, M.tipoEn).filter((y) => visto(y.x, y.y)); }); }
function antiguoCercaRey(): Z4.Yacimiento | null {
  const r = estado.rey; if ((!M.enReinadas(r.x) && r.y >= 0) || estado.mil.rey.muerto > 0 || estado.mil.navegando) return null;
  return Z4.yacimientosEn(r.x - Z4.PULSA_EXCAVAR, r.y - Z4.PULSA_EXCAVAR, r.x + Z4.PULSA_EXCAVAR, r.y + Z4.PULSA_EXCAVAR, M.tipoEn).find((y) => Z4.estadoYac(estado.z4, y) === 'virgen') ?? null;
}
/** Yacimiento con la excavación en marcha (se busca por su clave «yac:i,j»). */
function antiguoEnMarcha(): Z4.Yacimiento | null {
  const k = Z4.enMarcha(estado.z4); if (!k) return null;
  const [i, j] = k.slice(4).split(',').map(Number), C0 = Z4.CELDA_YAC;
  return Z4.yacimientosEn(i * C0, j * C0, (i + 1) * C0 - 1, (j + 1) * C0 - 1, M.tipoEn).find((y) => y.clave === k) ?? null;
}
function excavar() {
  const y = antiguoCercaRey(); if (!y) return;
  const no = Z4.enMarcha(estado.z4) ? 'Tus arqueólogos ya excavan en otro yacimiento: espera a que acaben.' : null; if (no) return avisar(no, 'mal');
  if (!E.pagar(estado.eco, Z4.COSTE_EXCAVAR as never)) return avisar(`Hace falta ${Z4.COSTE_EXCAVAR.oro} de oro y ${Z4.COSTE_EXCAVAR.comida} de comida para pagar a los arqueólogos.`, 'mal');
  Z4.empezar(estado.z4, y); A.sonar('obra', 0.6);
  avisar(`⛏ Los arqueólogos empiezan a excavar «${y.nombre}». Quédate cerca (a menos de ${Z4.CERCA_EXCAVAR} casillas) para protegerlos: tardan ${Math.round(Z4.DURA_EXCAVAR / 60)} min.`, 'bien'); guardar();
}
let frioT = 0, turbT = 0, yacMarcha: Z4.Yacimiento | null = null;
/** v0.99.149: el canal de hielo roto que abre el rompehielos (casilla → segundos que le quedan antes de volver a helarse). */
const estelaHielo = new Map<number, number>();
function tickZ4(dt: number) {
  const z = estado.z4, r = estado.rey, m = estado.mil;
  // excavación en marcha
  if (Z4.enMarcha(z)) {
    if (!yacMarcha || yacMarcha.clave !== Z4.enMarcha(z)) yacMarcha = antiguoEnMarcha();
    const y = yacMarcha, cerca = !!y && m.rey.muerto <= 0 && Math.hypot(r.x - y.x, r.y - y.y) <= Z4.CERCA_EXCAVAR;
    const res = Z4.avanzar(z, y, cerca, dt);
    if (res.termina && res.saber === 'forja') { // v0.99.150: la Forja del Ascenso
      A.sonar('victoria', 0.8); JG.confeti(y!.x, y!.y - 1, 60);
      const eco = estado.eco; eco.hallazgos = [...new Set([...(eco.hallazgos ?? []), 'forja'])];
      avisar(`⚒ ¡«${y!.nombre}»: has descubierto la FORJA DEL ASCENSO de los Antiguos! Ya puedes construir una copia en tu ciudad (Cuarteles · necesita la ${E.ERAS[4].nombre}): reconvierte tus tropas en otras de tier más alto de su misma naturaleza.`, 'bien');
      yacMarcha = null; firmaPanel = ''; guardar();
    } else if (res.termina && res.saber) {
      const s = res.saber as Z4.Saber, n = z.frag[s]; A.sonar('victoria', 0.7); JG.confeti(y!.x, y!.y - 1, 40);
      avisar(n >= Z4.FRAG_NEC ? `📜 ¡Plano completo: ${Z4.NOMBRE_SABER[s]}! ${Z4.DESC_SABER[s]} Constrúyelo desde tu ${s === 'rompehielos' ? 'Puerto' : 'Puerto o tu Biblioteca'}.` : `📜 «${y!.nombre}»: un fragmento del plano del ${Z4.NOMBRE_SABER[s].toLowerCase()} (${n}/${Z4.FRAG_NEC}).`, 'bien');
      yacMarcha = null; firmaPanel = ''; guardar();
    }
  }
  // el rompehielos abre un canal que se vuelve a helar al cabo de un minuto (siempre hace falta rompehielos)
  for (const [k, t] of estelaHielo) { if (t - dt <= 0) estelaHielo.delete(k); else estelaHielo.set(k, t - dt); }
  if (m.navegando && r.y < 0 && Z4.puedeRomperHielo(z)) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const tx = Math.floor(r.x) + dx, ty = Math.floor(r.y) + dy;
      if (M.tipoEn(tx, ty) === M.T.MAR_HELADO) estelaHielo.set(M.claveXY(tx, ty), Z4.REHIELO + Math.random() * 8);
    }
  }
  // turbulencias: nada que vuele entra en la Z4 hasta vencer a sus reinos
  for (const u of m.unidades) if (u.bando === 'rey' && u.y < 1 && !ARD.esBarco(u.tipo) && !ASC.cruzaTurbulencias(C.DEFU[u.tipo], u)) { // v0.99.150: sólo pasan los voladores con estabilizadores polares
    u.y = 1.5; if ((turbT -= dt) <= 0) { turbT = 20; avisar(Z4.vueloPermitido(z) ? '🌪 Turbulencias del norte: este volador no tiene estabilizadores polares. Pónselos en la Forja del Ascenso o en el panel ❄ del Puerto/Biblioteca.' : '🌪 Turbulencias del norte: nada que vuele puede cruzar hacia el continente helado. Vence a los cuatro reinos del hielo para aprender el vuelo polar.', 'mal'); }
  }
  // el frío de la Z4
  tickVentisca(dt);
  tickNorte(dt); // v0.99.152
  if (Z4.hielaAqui(r.y) && !Z4.protegidoFrio(z) && m.rey.muerto <= 0 && !trucos.dios && !abrigo(r.x, r.y)) { // v0.99.151: junto a la hoguera de un puesto no hace frío
    const k = estado.mil.navegando ? Z4.FRIO_BARCO : 1;
    m.rey.vida -= C.vidaRey(m) * Z4.FRIO_POR_SEG * k * dt; // si llega a 0, el combate lo da por caído (vuelve a su castillo)
    for (const u of m.unidades) if (u.bando === 'rey' && u.y < 0 && !C.DEFU[u.tipo].vuela && !abrigo(u.x, u.y)) u.vida -= C.vidaMax(u) * Z4.FRIO_POR_SEG * dt;
    if ((frioT -= dt) <= 0) { frioT = 25; avisar(Z4.tienePlano(z, 'climatizada') ? '🥶 ¡Frío mortal! Construye las armaduras climatizadas (panel del Puerto o de la Biblioteca) o vuelve al sur.' : `🥶 ¡Frío mortal! Sin ARMADURAS CLIMATIZADAS, el Rey y sus tropas se congelan. Es una tecnología perdida: excava yacimientos en las Tierras Reinadas (${z.frag.climatizada}/${Z4.FRAG_NEC}).`, 'mal'); }
  }
}
function dibujarEstelaHielo() {
  const s = cam.s;
  for (const [k, t] of estelaHielo) {
    const [x, y] = M.deClaveXY(k), [sx, sy] = aPantalla(cam, x, y);
    if (sx < -s || sy < -s || sx > canvas.width + s || sy > canvas.height + s) continue;
    const f = Math.min(1, t / 15); // los últimos 15 s se va cerrando (vuelve el blanco)
    const h = (Math.imul(k, 2654435761) >>> 24) / 256, ins = s * 0.18 * h; // bordes desiguales de hielo partido
    ctx.fillStyle = `rgba(40,92,150,${0.85 * f})`; ctx.fillRect(Math.round(sx + ins * (h > 0.5 ? 1 : 0)), Math.round(sy + ins * (h < 0.5 ? 1 : 0)), Math.ceil(s - ins), Math.ceil(s - ins));
    // placas de hielo flotando en el canal
    if ((k & 3) === 0) { ctx.fillStyle = `rgba(226,240,248,${0.9 * f})`; ctx.fillRect(Math.round(sx + s * 0.2), Math.round(sy + s * 0.3), Math.ceil(s * 0.35), Math.ceil(s * 0.25)); }
  }
}
function dibujarAntiguo(y: Z4.Yacimiento) {
  const s = cam.s, [x, yy] = aPantalla(cam, y.x, y.y), k = Math.max(1, s / 16), est = Z4.estadoYac(estado.z4, y);
  const px = (ax: number, ay: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(yy + ay * k), Math.ceil(w * k), Math.ceil(h * k)); };
  // un arco de piedra medio enterrado, con un engranaje antiguo
  px(-16, -2, 32, 5, '#5a4a3a'); px(-15, -1, 30, 3, '#8a7a5e');
  px(-12, -18, 5, 17, '#6a6a72'); px(7, -18, 5, 17, '#6a6a72'); px(-12, -21, 24, 4, '#7a7a84'); px(-11, -20, 22, 2, '#9a9aa6');
  px(-3, -13, 6, 6, '#b8863a'); px(-1, -11, 2, 2, '#5a4020');
  if (est === 'excavando') { px(13, -10, 1, 9, '#5a3a1a'); px(12, -11, 4, 2, '#8a8a8a'); const f = Math.min(1, (estado.z4.exc[y.clave] ?? 0) / Z4.DURA_EXCAVAR); px(-14, -28, 28, 3, '#1a1410'); px(-13, -27, 26 * f, 1, '#f2c230'); }
  if (s >= 2) rotulo(`${y.nombre}${est === 'hecho' ? ' · excavado' : est === 'excavando' ? ' · excavando…' : ' · yacimiento de los Antiguos'}`, x, yy - 32 * k, 12, est === 'hecho' ? '#9a9a9a' : '#9fe0ff');
}
function panelZ4() {
  const z = estado.z4, fila = (s: Z4.Saber) => {
    const no = Z4.motivoConstruir(z, s, hayPuerto()), coste = Object.entries(Z4.COSTE_CONSTRUIR[s]).map(([r, v]) => `${v} ${E.NOMBRE_RECURSO[r as E.Recurso]?.toLowerCase() ?? r}`).join(', ');
    return `<div class="dato">${s === 'rompehielos' ? '🧊' : '🧥'} <b>${Z4.NOMBRE_SABER[s]}</b> · plano ${Math.min(z.frag[s], Z4.FRAG_NEC)}/${Z4.FRAG_NEC}${z.hecho[s] ? ' · <b>✔ construido</b>' : ''}<br><small>${Z4.DESC_SABER[s]}</small>
      ${z.hecho[s] ? '' : `<br><button class="mini ${no ? '' : 'primario'}" data-acc="z4" data-v="${s}" ${no ? `disabled title="${esc(no)}"` : ''}>Construir (${coste})</button>${no ? ` <small>${esc(no)}</small>` : ''}`}</div>`;
  };
  const hi = estado.hielo, nR = RH.ORDEN_HIELO.length;
  const premios = RH.RECOMPENSAS.map((p, i) => `<br>${RH.recompensa(hi, i + 1) ? '✔' : '🔒'} <b>${i + 1}.º reino</b>: ${p.icono} ${p.nombre}${hi.capitales[i] ? ` <small>(${RH.DEF_HIELO[hi.capitales[i]].nombre})</small>` : ''} <small>· ${p.desc}</small>`).join('');
  const reinosH = `<div class="dato">👑 <b>Reinos del hielo</b>: rendidos ${hi.capitales.length}/${nR} ${RH.ORDEN_HIELO.map((id) => `<span title="${esc(RH.DEF_HIELO[id].nombre)}" style="opacity:${hi.capitales.includes(id) ? 1 : 0.35}">${RH.DEF_HIELO[id].icono}</span>`).join(' ')}<br><small>Saquea la capital de un reino y se RINDE: es una muestra de fuerza, no una conquista. Deja de atacarte, te concede una colonia en sus tierras y te da un premio según el orden:</small>${premios}</div>${estado.z4.forja ? ' · ⚒ Forja del Ascenso descubierta' : ' · ⚒ busca la Forja de los Antiguos en las ruinas del continente helado'}</div>`;
  return reinosH + filaAcondicionar() + filasNorte() + `<h3 class="tec-titulo">❄ Tecnologías perdidas · el continente helado (Z4)</h3><p class="sub">Al norte del mundo, tras una banquisa que sólo cruza un rompehielos, está el continente helado. Sus planos se recuperan excavando los yacimientos de los Antiguos en las Tierras Reinadas (E junto a uno; ${Z4.COSTE_EXCAVAR.oro} de oro y ${Z4.COSTE_EXCAVAR.comida} de comida).</p>${Z4.SABERES.map(fila).join('')}`;
}
// ---------------- v0.99.150: vuelo polar y Forja del Ascenso ----------------
/** Tropas del Rey vivas (no barcos) agrupadas por tipo. */
function tropasPorTipo() {
  const g = new Map<TipoU, Unidad[]>();
  for (const u of estado.mil.unidades) if (u.bando === 'rey' && u.vida > 0 && !ARD.esBarco(u.tipo)) { const l = g.get(u.tipo) ?? []; l.push(u); g.set(u.tipo, l); }
  return g;
}
/** ¿Tu reino sabe ya hacer esta tropa? (para ascender a ella) */
function tropaAbierta(t: TipoU): string | null {
  const d = C.DEFU[t], eco = estado.eco;
  if ((d.era ?? 1) > E.eraDe(eco)) return `${d.nombre} llega en la ${E.ERAS[(d.era ?? 1) - 1].nombre}.`;
  if (d.tec && !TC.tiene(eco, d.tec)) return `Para ${d.nombre} hay que investigar «${TC.TEC[d.tec].nombre}».`;
  if (ASC.esPolar(t) && !estado.z4.vuelo) return `${d.nombre} es una tropa polar: antes tienen que rendírsete los cuatro reinos del hielo.`;
  if (C.NECESITA_CRIADERO.has(t) && !eco.edificios.some((x) => x.tipo === 'criadero' && x.obra <= 0)) return `${d.nombre} necesita un Criadero de reptiles.`;
  return null;
}
const voladoresSinEstabilizar = () => estado.mil.unidades.filter((u) => u.bando === 'rey' && u.vida > 0 && !ARD.esBarco(u.tipo) && !ASC.cruzaTurbulencias(C.DEFU[u.tipo], u));
const textoCoste = (c: Partial<Record<string, number>>) => Object.entries(c).map(([r, v]) => `${v} ${E.NOMBRE_RECURSO[r as E.Recurso]?.toLowerCase() ?? r}`).join(', ');
function filaAcondicionar() {
  const n = voladoresSinEstabilizar().length, vuelo = !!estado.z4.vuelo;
  return `<div class="dato">🌬 <b>Vuelo polar</b>: ${vuelo ? '✔ conocido' : `🔒 que se te rindan los cuatro reinos del hielo (${estado.hielo.capitales.length}/${RH.ORDEN_HIELO.length})`}<br><small>Sin estabilizadores, lo que vuela no cruza las turbulencias del norte. ${vuelo ? `Tienes <b>${n}</b> volador${n === 1 ? '' : 'es'} sin estabilizar.` : ''}</small>
    ${vuelo && n ? `<br><button class="mini primario" data-acc="acondicionar" ${E.puedePagar(estado.eco, ASC.COSTE_ACONDICIONAR as never) ? '' : 'disabled'}>Poner estabilizadores (${textoCoste(ASC.COSTE_ACONDICIONAR)} cada uno)</button>` : ''}</div>`;
}
function firmaForja() { return [...tropasPorTipo()].map(([t, l]) => t + l.length).join() + E.RECURSOS.map((r) => Math.floor(estado.eco.rec[r] / 100)).join() + (estado.z4.vuelo ? 1 : 0); }
function panelForja() {
  const filas = [...tropasPorTipo()].sort((a, b) => (C.DEFU[a[0]].era ?? 1) - (C.DEFU[b[0]].era ?? 1)).map(([t, l]) => {
    const s = ASC.ASCENSO[t], d = C.DEFU[t];
    if (!s) return `<div class="dato"><img src="${spriteU[t][0].toDataURL()}" alt="" style="height:20px;vertical-align:middle"> <b>${d.nombre}</b> ×${l.length} <small>· ya es lo más alto de su línea</small></div>`;
    const a = C.DEFU[s.a], no = ASC.motivoAscenso(t, tropaAbierta), coste = ASC.costeAscenso(a);
    return `<div class="dato"><img src="${spriteU[t][0].toDataURL()}" alt="" style="height:20px;vertical-align:middle"> <b>${d.nombre}</b> ×${l.length} → <img src="${spriteU[s.a][0].toDataURL()}" alt="" style="height:20px;vertical-align:middle"> <b>${a.nombre}</b> <small>(${ASC.NOMBRE_NAT[s.nat]} · vida ${d.vida}→${a.vida} · ataque ${d.ataque}→${a.ataque}${a.vuela ? ' · vuela' : ''}${a.polar ? ' · cruza las turbulencias' : ''})</small>
      <br><button class="mini ${no ? '' : 'primario'}" data-acc="ascender" data-u="${t}" ${no || !E.puedePagar(estado.eco, coste as never) ? `disabled title="${esc(no ?? 'Te faltan recursos')}"` : ''}>⚒ Ascender uno (${textoCoste(coste)})</button>${no ? ` <small>🔒 ${esc(no)}</small>` : ''}</div>`;
  });
  return `<h3 class="tec-titulo">⚒ Forja del Ascenso</h3><p class="sub">Reconvierte una tropa que ya tienes en otra de tier más alto <b>de su misma naturaleza</b>: un humano sigue siendo humano, un jinete sigue montado, una bestia sigue siendo bestia y una máquina sigue siendo máquina. Conserva su nombre y su veteranía y sale con la vida llena. Cuesta el 60 % de la tropa nueva.</p>
    ${filaAcondicionar()}${filas.length ? filas.join('') : '<div class="dato">No tienes tropas: entrena algunas en el Cuartel.</div>'}`;
}
// ---------------- v0.99.151: la vida del norte (fauna, jefes, ventiscas, puestos) ----------------
/** Grupos de fauna polar y guaridas de los jefes cerca del Rey (como campamentos para el combate). */
function faunaNorteCerca(transitable: (x: number, y: number) => boolean) {
  const r = estado.rey, R = 60;
  if (r.y - R > -M.DESHIELO) return [];
  const f = FP.faunaPolarEn(r.x - R, r.y - R, r.x + R, r.y + R, M.tipoEn, transitable).filter((g) => Math.hypot(g.x - r.x, g.y - r.y) <= R);
  const j = FP.jefesEn(r.x - R, r.y - R, r.x + R, r.y + R, transitable).filter((g) => Math.hypot(g.x - r.x, g.y - r.y) <= R)
    .map((g) => ({ clave: g.clave, x: g.x, y: g.y, nivel: 5, guardia: [g.tipo] as TipoU[], mult: 1 }));
  return [...f, ...j];
}
function botinNorte(clave: string) {
  const eco = estado.eco, jefe = clave.startsWith('leyhielo:') ? FP.jefeDeClave(clave, (x, y) => M.VELOCIDAD[M.tipoEn(x, y)] > 0) : null;
  const tipo = jefe ? jefe.tipo : FP.grupoDe(clave, M.tipoEn);
  if (!tipo) return;
  const b = FP.BOTIN_FAUNA[tipo], n = jefe ? 1 : clave.startsWith('polar:') ? 2 : 1, mat: IG.Materiales = {};
  for (const [k, v] of Object.entries(b.mat)) mat[k as IG.IdMat] = (v as number) * n;
  IG.dar(eco, mat); eco.rec.oro += b.oro * n; eco.rec.comida += b.comida * n;
  if (jefe) { A.sonar('victoria', 1); JG.confeti(estado.rey.x, estado.rey.y - 2, 120); JG.flotar(estado.rey.x, estado.rey.y - 3, '¡JEFE LEGENDARIO!', '#bfe8ff', true); }
  else A.sonar('botin');
  avisar(`${jefe ? `🏆 ¡Has vencido al ${C.DEFU[tipo].nombre}!` : `❄ ${C.DEFU[tipo].nombre}: manada vencida.`} Materiales: ${IG.textoMat(mat)} · +${b.oro * n} oro, +${b.comida * n} comida.`, 'bien');
  guardar();
}
function jefesVisibles() {
  const w = cam.W / 2 / cam.s + 10, h = cam.H / 2 / cam.s + 10;
  if (cam.s < 1.5 || cam.y - h > -M.BANQUISA) return [];
  return FP.jefesEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, (x, y) => M.VELOCIDAD[M.tipoEn(x, y)] > 0).filter((g) => visto(g.x, g.y));
}
function dibujarGuarida(g: FP.GuaridaJefe) {
  const [x, y] = aPantalla(cam, g.x, g.y), k = Math.max(1, cam.s / 16);
  const px = (ax: number, ay: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(y + ay * k), Math.ceil(w * k), Math.ceil(h * k)); };
  // huesos y témpanos alrededor de la guarida
  px(-22, 4, 44, 4, '#bfe8ff'); px(-20, 3, 6, 2, '#f0e8d0'); px(12, 2, 8, 2, '#f0e8d0'); px(-26, -6, 4, 10, '#9ad8ff'); px(22, -10, 4, 14, '#9ad8ff'); px(23, -10, 1, 12, '#ffffff');
  if (cam.s >= 2) rotulo(`💀 ${g.nombre} · jefe legendario`, x, y - 40 * k, 12, '#bfe8ff');
}
function dibujarPuesto(p: FP.Puesto) {
  const [x, y] = aPantalla(cam, p.x, p.y), k = Math.max(1, cam.s / 8), t = performance.now() / 120;
  const px = (ax: number, ay: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(y + ay * k), Math.ceil(w * k), Math.ceil(h * k)); };
  // círculo de calor
  ctx.fillStyle = 'rgba(255,170,80,0.08)'; ctx.beginPath(); ctx.ellipse(x, y, FP.RADIO_PUESTO * cam.s, FP.RADIO_PUESTO * cam.s * 0.7, 0, 0, Math.PI * 2); ctx.fill();
  // tienda de pieles
  for (let i = 0; i < 10; i++) px(-20 + i, -2 - i, 20 - i * 2 + 2, 1, i % 3 ? '#8a6a4a' : '#6a4a2a'); px(-11, -12, 2, 4, '#3a2a1a'); px(-12, -6, 4, 4, '#1a1410');
  // hoguera
  px(4, -1, 10, 3, '#3a2a1a'); const f = Math.sin(t) > 0 ? 1 : 0; px(6, -6 - f, 6, 5 + f, '#ff8a2a'); px(8, -8 - f, 2, 4, '#ffe040');
  // estandarte del reino
  px(18, -20, 1, 20, '#3a2a1a'); px(19, -20, 8, 5, '#b8322e'); px(19, -16, 8, 1, '#f2c230');
  if (cam.s >= 2) { const min = p.fin ? Math.max(0, Math.ceil((p.fin - Date.now()) / 60000)) : FP.DURA_PUESTO / 60; rotulo(`🔥 Puesto avanzado · ${min} min de hoguera`, x, y - 26 * k, 11, min <= 3 ? '#ff9a80' : '#ffd8a0'); }
}
let ventAviso = '', ventFuerza = 0;
/** Estado de la ventisca donde está el Rey. */
function ventiscaAqui() { return FP.zonaVentisca(estado.rey.y) ? FP.ventisca(Date.now() / 1000) : { fase: 'calma' as const, fuerza: 0, falta: 0 }; }
function tickVentisca(dt: number) {
  const v = ventiscaAqui();
  ventFuerza += ((v.fase === 'ventisca' ? v.fuerza : 0) - ventFuerza) * Math.min(1, dt * 2);
  if (v.fase !== ventAviso) {
    ventAviso = v.fase;
    if (v.fase === 'aviso') avisar(`🌨 ¡Se acerca una ventisca! Llega en ${v.falta} s: frena al Rey y apenas se ve. ${estado.z4.escarcha ? 'Tu armadura de escarcha te protege.' : 'Refúgiate en un puesto avanzado o mejora la armadura con cristal de escarcha.'}`, 'mal');
    else if (v.fase === 'ventisca') { A.sonar('trueno', 0.5); }
    else if (v.fase === 'calma' && FP.zonaVentisca(estado.rey.y)) avisar('🌤 La ventisca ha pasado.', 'bien');
  }
}
function frenoVentisca() {
  const r = estado.rey;
  if (ventFuerza < 0.05 || estado.z4.escarcha || estado.mil.navegando || abrigo(r.x, r.y)) return 1;
  return 1 - (1 - FP.FRENO_VENTISCA) * ventFuerza;
}
function dibujarVentisca() {
  if (ventFuerza < 0.02) return;
  const W = canvas.width, H = canvas.height, t = performance.now() / 1000;
  ctx.fillStyle = `rgba(230,240,250,${0.45 * ventFuerza})`; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = `rgba(255,255,255,${0.85 * ventFuerza})`;
  for (let i = 0; i < 260; i++) { const sx = ((i * 97.3 + t * (420 + (i % 7) * 60)) % (W + 40)) - 20, sy = ((i * 53.7 + t * (140 + (i % 5) * 30)) % (H + 20)) - 10; ctx.fillRect(sx, sy, 2 * dpr, 2 * dpr); }
}
function puestoPosible() {
  const r = estado.rey, z = estado.z4;
  if (r.y > -M.DESHIELO || estado.mil.navegando || estado.mil.rey.muerto > 0) return false;
  if (FP.motivoPuesto(z.puestos, r.x, r.y, !M.esAgua(M.tipoEn(r.x, r.y)))) return false;
  return !estado.mil.unidades.some((u) => u.bando !== 'rey' && u.vida > 0 && Math.hypot(u.x - r.x, u.y - r.y) < 14);
}
function montarPuesto() {
  const r = estado.rey, z = estado.z4, eco = estado.eco;
  if (!IG.tienePara(eco, FP.COSTE_PUESTO.mat)) return avisar(`Hace falta ${IG.textoMat(FP.COSTE_PUESTO.mat)} (caza mamuts y morsas).`, 'mal');
  if (!E.pagar(eco, FP.COSTE_PUESTO.rec as never)) return avisar(`Faltan recursos: ${textoCoste(FP.COSTE_PUESTO.rec)}.`, 'mal');
  IG.gastar(eco, FP.COSTE_PUESTO.mat);
  (z.puestos ??= []).push({ x: Math.floor(r.x) + 0.5, y: Math.floor(r.y) + 0.5, fin: Date.now() + FP.DURA_PUESTO * 1000 });
  A.sonar('construir'); JG.confeti(r.x, r.y - 1, 30);
  avisar(`🔥 Puesto avanzado montado (${z.puestos.length}/${FP.MAX_PUESTOS}): junto a su hoguera no hace frío ni frena la ventisca. Es temporal: la hoguera dura ${FP.DURA_PUESTO / 60} min.`, 'bien'); firmaPanel = ''; guardar();
}
// ---------------- v0.99.152: colonias del norte, puestos temporales, nieve, hielo y trompapalas ----------------
/** ¿Hay calor aquí? (junto a la hoguera de un puesto o dentro de una colonia del norte) */
const abrigo = (x: number, y: number) => FP.enPuesto(estado.z4.puestos, x, y) || !!RH.coloniaEn(estado.hielo, x, y);
/** Sendas abiertas por las trompapalas (se pierden al recargar: la nieve vuelve igual). */
const sendas: NV.Sendas = new Map();
let sendasT = 0, coloniasT = 0;
const despejado = (x: number, y: number) => hayCamino(Math.floor(x), Math.floor(y)) || hayPuente(Math.floor(x), Math.floor(y)) || NV.enSenda(sendas, x, y);
/** El peso en la nieve de una tropa tuya. */
function pesoU(u: Unidad): NV.Peso {
  const d = C.DEFU[u.tipo];
  return NV.pesoTropa(d, NV.LOCALES.has(u.tipo) || u.tipo in FP.DEF_FAUNA_POLAR || !!d.polar || ASC.esPolar(u.tipo));
}
/** El peso de la montura del Rey (a pie: no se hunde). */
function pesoRey(): NV.Peso {
  const mt = B.montura(estado.establo);
  if (!mt) return 'local';
  const d = B.DEFE[mt.especie].montura;
  return NV.pesoMontura(d, d.sinFreno.length >= 20);
}
/** Multiplicador de velocidad del Rey por la nieve y el hielo del norte. */
function nieveRey() {
  const r = estado.rey;
  if (r.y > NV.Y_NIEVE || estado.mil.navegando) return 1;
  return NV.velEn(pesoRey(), r.y, M.tipoEn(r.x, r.y), despejado(r.x, r.y));
}
let avisoHieloT = 0;
/** ¿Es hielo que la montura del Rey rompería? (entonces no lo pisa y avisa) */
function hieloMalRey(x: number, y: number) {
  if (estado.mil.navegando || y > NV.Y_HIELO_FIRME) return false;
  if (!NV.rompeHielo(pesoRey(), y, M.tipoEn(x, y), hayPuente(Math.floor(x), Math.floor(y)))) return false;
  if (performance.now() - avisoHieloT > 6000) { avisoHieloT = performance.now(); avisar('🧊 El hielo cruje: tu montura pesa demasiado y se hundiría. Bájate de ella, pon un puente (modo construir → camino sobre el hielo) o rodea el fiordo.', 'mal'); }
  return true;
}
const crujeT = new WeakMap<Unidad, number>();
let avisoCrujeT = 0;
function tickNorte(dt: number) {
  const z = estado.z4, ahora = Date.now(), m = estado.mil;
  // los puestos avanzados son temporales: la hoguera se apaga y el puesto desaparece
  if (z.puestos?.length) {
    const { siguen, apagados } = FP.caducarPuestos(z.puestos, ahora);
    if (apagados.length) { z.puestos = siguen; avisar(`🔥 La hoguera de ${apagados.length === 1 ? 'un puesto avanzado se ha apagado: el puesto' : `${apagados.length} puestos avanzados se ha apagado: los puestos`} desaparece${apagados.length === 1 ? '' : 'n'}. Puedes montar otro (E).`, 'mal'); firmaPanel = ''; guardar(); }
  }
  // las colonias del norte producen sus materiales
  if ((coloniasT -= dt) <= 0) { coloniasT = 2; for (const c of estado.hielo.colonias) RH.producirColonia(c, ahora); }
  // la nieve vuelve a tapar las sendas viejas; las trompapalas abren otras
  if ((sendasT -= dt) <= 0) {
    NV.taparSendas(sendas, 0.5 - sendasT); sendasT = 0.5;
    for (const u of m.unidades) if (u.bando === 'rey' && u.vida > 0 && u.tipo === 'trompapala' && u.y < NV.Y_NIEVE) NV.abrirSenda(sendas, u.x, u.y);
  }
  // el hielo de los fiordos se rompe bajo lo pesado (cruje antes: da tiempo a salir)
  if (estado.rey.y < 0) for (const u of m.unidades) {
    if (u.bando !== 'rey' || u.vida <= 0 || u.y > NV.Y_HIELO_FIRME) continue;
    const t = M.tipoEn(u.x, u.y);
    if (!NV.rompeHielo(pesoU(u), u.y, t, hayPuente(Math.floor(u.x), Math.floor(u.y)))) { crujeT.delete(u); continue; }
    const c = (crujeT.get(u) ?? 0) + dt; crujeT.set(u, c);
    if (c === dt && performance.now() - avisoCrujeT > 5000) { avisoCrujeT = performance.now(); avisar(`🧊 ¡El hielo cruje bajo ${C.DEFU[u.tipo].nombre.toLowerCase()}! Lo pesado se hunde: usa puentes sobre el hielo.`, 'mal'); }
    if (c >= NV.AGUANTA_HIELO) {
      u.vida = 0; crujeT.delete(u); A.sonar('golpe', 0.6); JG.flotar(u.x, u.y - 1, '¡se hunde en el hielo!', '#9ad8ff');
      avisar(`💀 ${C.DEFU[u.tipo].nombre} ha roto el hielo y ha muerto congelado en el agua. Los vehículos, máquinas y monturas pesadas de antes no aguantan el hielo: pon puentes o déjalos en tierra.`, 'mal');
    }
  }
}
/** Multiplicador de velocidad en la nieve para el combate (sólo tus tropas). */
function nieveTropa(u: Unidad) {
  if (u.y > NV.Y_NIEVE || u.bando !== 'rey') return 1;
  return NV.velEn(pesoU(u), u.y, M.tipoEn(u.x, u.y), despejado(u.x, u.y));
}
// ---- colonias ----
const tierraRey = () => !M.esAgua(M.tipoEn(estado.rey.x, estado.rey.y));
function coloniaCercaRey() { const r = estado.rey; return r.y < -M.BANQUISA && !estado.mil.navegando ? RH.coloniaEn(estado.hielo, r.x, r.y, 6) : null; }
function coloniaPosible() {
  const r = estado.rey;
  if (r.y > -M.BANQUISA || estado.mil.navegando || estado.mil.rey.muerto > 0) return false;
  return !RH.motivoColonia(estado.hielo, r.x, r.y, tierraRey());
}
function fundarColoniaHielo() {
  const r = estado.rey, eco = estado.eco, c = RH.COSTE_COLONIA;
  if (!IG.tienePara(eco, c.mat)) return avisar(`Hace falta ${IG.textoMat(c.mat)} para levantar la colonia.`, 'mal');
  if (!E.pagar(eco, c.rec as never)) return avisar(`Faltan recursos: ${textoCoste(c.rec)}.`, 'mal');
  IG.gastar(eco, c.mat);
  const col = RH.fundarColonia(estado.hielo, r.x, r.y, Date.now()), d = RH.DEF_HIELO[col.reino];
  A.sonar('construir'); A.sonar('victoria', 0.6); JG.confeti(r.x, r.y - 1, 80);
  avisar(`🏘 ¡Colonia fundada en tierras del ${d.nombre}! Cada ${RH.PERIODO_COLONIA / 60} min saca 1 de cada uno de sus materiales (${RH.MAT_HIELO[col.reino].map((m) => IG.MATERIALES[m].icono + ' ' + IG.MATERIALES[m].nombre.toLowerCase()).join(', ')}) y los guarda (hasta ${RH.TOPE_COLONIA}). Ven a por ellos (E). Dentro de la colonia no hace frío.`, 'bien');
  firmaPanel = ''; guardar();
}
function recogerColoniaHielo(col: RH.ColoniaHielo) {
  RH.producirColonia(col, Date.now());
  const mat = RH.recogerColonia(col);
  if (!IG.textoMat(mat)) return avisar(`🏘 La colonia aún no ha sacado nada nuevo (1 de cada material cada ${RH.PERIODO_COLONIA / 60} min).`);
  IG.dar(estado.eco, mat); A.sonar('botin');
  avisar(`🏘 Cargas lo que ha sacado la colonia: ${IG.textoMat(mat)}.`, 'bien'); firmaPanel = ''; guardar();
}
function dibujarColoniaHielo(col: RH.ColoniaHielo) {
  const [x, y] = aPantalla(cam, col.x, col.y), k = Math.max(1, cam.s / 8), d = RH.DEF_HIELO[col.reino], t = performance.now() / 140;
  const px = (ax: number, ay: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(y + ay * k), Math.ceil(w * k), Math.ceil(h * k)); };
  ctx.fillStyle = 'rgba(255,190,110,0.07)'; ctx.beginPath(); ctx.ellipse(x, y, RH.RADIO_COLONIA * cam.s, RH.RADIO_COLONIA * cam.s * 0.7, 0, 0, Math.PI * 2); ctx.fill();
  // empalizada
  for (let i = -34; i <= 34; i += 4) { px(i, -6, 3, 10, '#5a3e26'); px(i, -7, 3, 1, '#e8f4ff'); }
  // casas de troncos con nieve en el tejado
  for (const [hx, hw] of [[-28, 16], [-6, 14], [12, 18]] as const) {
    px(hx, -18, hw, 12, '#6a4a2a'); px(hx + 1, -14, hw - 2, 1, '#4a3420'); px(hx + 1, -10, hw - 2, 1, '#4a3420');
    for (let i = 0; i < 5; i++) px(hx - 1 + i, -19 - i, hw + 2 - i * 2, 1, i < 2 ? '#e8f4ff' : '#8a5a3a');
    px(hx + hw / 2 - 2, -12, 4, 6, '#2a1a10'); px(hx + 2, -15, 3, 3, Math.sin(t / 3 + hx) > -0.6 ? '#ffd27a' : '#c89a4a');
  }
  // lo que saca: la pieza típica de su reino
  const icon: Record<RH.IdHielo, () => void> = {
    escarcha: () => { px(30, -24, 4, 18, '#9ad8ff'); px(31, -24, 1, 16, '#ffffff'); },
    mamut: () => { px(28, -14, 10, 2, '#f0e8d0'); px(28, -18, 2, 4, '#f0e8d0'); px(36, -18, 2, 4, '#f0e8d0'); },
    aurora: () => { ctx.fillStyle = `rgba(122,255,200,${0.35 + 0.2 * Math.sin(t / 4)})`; ctx.fillRect(x - 30 * k, y - 34 * k, 60 * k, 3 * k); },
    colmillo: () => { px(30, -22, 2, 16, '#3a2a1a'); px(26, -24, 10, 6, '#d8dce0'); },
  };
  icon[col.reino]();
  // estandarte tuyo y el del reino que te la concedió
  px(-40, -30, 1, 26, '#3a2a1a'); px(-39, -30, 8, 5, '#b8322e'); px(-39, -26, 8, 1, '#f2c230');
  px(40, -30, 1, 26, '#3a2a1a'); px(41, -30, 8, 5, d.color);
  if (cam.s >= 2) {
    RH.producirColonia(col, Date.now());
    const n = Object.values(col.alm).reduce((a, b) => a + (b ?? 0), 0);
    rotulo(`🏘 Colonia del ${d.nombre}`, x, y - 40 * k, 12, '#ffe0a0');
    rotulo(n ? `${n} materiales esperando (E)` : 'produciendo…', x, y + 12 * k, 10, n ? '#9fdc7a' : '#c8d0d8');
  }
}
// ---- trompapalas ----
function trompapalasVisibles() {
  const w = cam.W / 2 / cam.s + 10, h = cam.H / 2 / cam.s + 10;
  if (cam.s < 1.5 || cam.y - h > -M.BANQUISA) return [];
  const dom = new Set(estado.z4.domadas ?? []);
  return FP.trompapalasEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, M.tipoEn).filter((p) => !dom.has(p.clave) && visto(p.x, p.y));
}
function trompapalaCercaRey() {
  const r = estado.rey;
  if (r.y > -M.BANQUISA || estado.mil.navegando || estado.mil.rey.muerto > 0) return null;
  const dom = new Set(estado.z4.domadas ?? []);
  return FP.trompapalasEn(r.x - 8, r.y - 8, r.x + 8, r.y + 8, M.tipoEn).find((p) => !dom.has(p.clave) && Math.hypot(p.x - r.x, p.y - r.y) < 5) ?? null;
}
function domarTrompapala(p: FP.Trompapala) {
  if (!E.pagar(estado.eco, FP.COSTE_DOMAR_TP as never)) return avisar(`Para domarla hace falta comida y paciencia: ${textoCoste(FP.COSTE_DOMAR_TP)}.`, 'mal');
  (estado.z4.domadas ??= []).push(p.clave);
  C.crearUnidad(estado.mil, 'trompapala', 'rey', p.x, p.y);
  A.sonar('entrenar'); JG.confeti(p.x, p.y - 1, 40);
  avisar('🐘 ¡Has domado una TROMPAPALA! Va con tus tropas y, por donde pasa en la nieve, aparta la nieve con su trompa-pala: deja una senda por la que tus tropas normales y monturas pesadas van a buena velocidad. A los 20 min la nieve la vuelve a tapar.', 'bien');
  firmaPanel = ''; guardar();
}
function dibujarTrompapalaSalvaje(p: FP.Trompapala) {
  const im = spriteU.trompapala?.[Math.floor(performance.now() / 600) % 2];
  if (!im) return;
  const [x, y] = aPantalla(cam, p.x, p.y), k = Math.max(1, cam.s / 10);
  ctx.drawImage(im, Math.round(x - (im.width * k) / 2), Math.round(y - im.height * k), Math.round(im.width * k), Math.round(im.height * k));
  if (cam.s >= 3) rotulo('🐘 Trompapala salvaje (mansa)', x, y - im.height * k - 6, 10, '#e8f4ff');
}
/** Las sendas abiertas en la nieve: más oscuras (y se van borrando al taparse). */
function dibujarSendas() {
  if (!sendas.size || cam.s < 1) return;
  const s = cam.s, w = Math.ceil(cam.W / 2 / s) + 1, h = Math.ceil(cam.H / 2 / s) + 1, x0 = Math.floor(cam.x - w), y0 = Math.floor(cam.y - h);
  if (w * h * 4 > 80000) { for (const [k, t] of sendas) { const y = Math.floor(k / 131072), x = k - y * 131072; if (Math.abs(x - cam.x) > w || Math.abs(y - cam.y) > h) continue; pintar(x, y, t); } return; }
  for (let y = y0; y <= y0 + h * 2; y++) for (let x = x0; x <= x0 + w * 2; x++) { const t = sendas.get(NV.claveSenda(x, y)); if (t !== undefined) pintar(x, y, t); }
  function pintar(x: number, y: number, t: number) {
    const [px, py] = aPantalla(cam, x, y), a = Math.min(1, t / 120);
    ctx.fillStyle = `rgba(120,135,150,${0.45 * a})`; ctx.fillRect(px, py, s + 0.5, s + 0.5);
    if (s >= 6) { ctx.fillStyle = `rgba(255,255,255,${0.5 * a})`; ctx.fillRect(px, py, s, Math.max(1, s * 0.12)); }
  }
}
function filasNorte() {
  const z = estado.z4, eco = estado.eco, c = FP.COSTE_ARMADURA_ESCARCHA;
  const puede = z.hecho.climatizada && IG.tienePara(eco, c.mat) && E.puedePagar(eco, c.rec as never);
  const mats = RH.ORDEN_HIELO.map((id) => `<br>${RH.DEF_HIELO[id].icono} ${RH.MAT_HIELO[id].map((m) => `<span title="${esc(IG.MATERIALES[m].nombre + ': ' + IG.MATERIALES[m].desc)}" style="opacity:${IG.cuantos(eco, m) ? 1 : 0.4}">${IG.MATERIALES[m].icono} ${IG.cuantos(eco, m)}</span>`).join(' · ')}`).join('');
  const cols = estado.hielo.colonias.map((c) => { RH.producirColonia(c, Date.now()); const n = Object.values(c.alm).reduce((a, b) => a + (b ?? 0), 0); return `<br>· ${RH.DEF_HIELO[c.reino].icono} Colonia del ${RH.DEF_HIELO[c.reino].nombre} (${Math.round(c.x)}, ${Math.round(c.y)}): ${n ? `<b>${IG.textoMat(c.alm)}</b> esperando` : 'produciendo…'}`; }).join('');
  const minP = (p: FP.Puesto) => (p.fin ? Math.max(0, Math.ceil((p.fin - Date.now()) / 60000)) : FP.DURA_PUESTO / 60);
  return `<div class="dato">🧊 <b>Los 20 materiales del norte</b> (5 por reino; esenciales para la Z5)${mats}<br><small>Los primeros se cazan (mamuts, morsas, osos, lobos y los jefes legendarios) o se saquean; todos salen de las colonias.</small></div>
    <div class="dato">🏘 <b>Colonias del norte</b>: ${estado.hielo.colonias.length}/${RH.ORDEN_HIELO.length}${cols}<br><small>Una por reino rendido: pulsa E en tierra firme de ese reino, lejos de sus ciudades (${IG.textoMat(RH.COSTE_COLONIA.mat)}, ${textoCoste(RH.COSTE_COLONIA.rec)}). Saca 1 de cada uno de sus 5 materiales cada ${RH.PERIODO_COLONIA / 60} min (guarda hasta ${RH.TOPE_COLONIA}); ve a por ellos (E). Dentro no hace frío.</small></div>
    <div class="dato">❄ <b>Nieve y hielo</b><br><small>En el continente helado, los vehículos, máquinas y monturas pesadas de antes se hunden en la nieve (muy lentos) y, si pisan el hielo de los fiordos, lo rompen y mueren congelados. Remedios: carreteras y puentes (el camino se puede hacer cerca del Rey; sobre el hielo, puente), infantería ligera, monturas ligeras, animales del norte y la 🐘 trompapala (animal raro y manso: dómala con E y abrirá sendas en la nieve que duran 20 min). Domadas: ${(z.domadas ?? []).length}.</small></div>
    <div class="dato">🌨 <b>Armadura de escarcha</b>${z.escarcha ? ' · <b>✔ hecha</b>: la ventisca ya no te frena' : `<br><small>Mejora la armadura climatizada con cristal de escarcha: las ventiscas del norte (cada ${Math.round(FP.CICLO_VENTISCA / 60)} min, con aviso) ya no frenan al Rey.</small><br><button class="mini ${puede ? 'primario' : ''}" data-acc="z4escarcha" ${puede ? '' : 'disabled'}>Forjarla (${IG.textoMat(c.mat)}, ${textoCoste(c.rec)})</button>${z.hecho.climatizada ? '' : ' <small>🔒 antes, la armadura climatizada</small>'}`}</div>
    <div class="dato">🔥 <b>Puestos avanzados</b>: ${(z.puestos ?? []).length}/${FP.MAX_PUESTOS} <small>(con el Rey en el norte, pulsa E en tierra firme · ${IG.textoMat(FP.COSTE_PUESTO.mat)}, ${textoCoste(FP.COSTE_PUESTO.rec)} · son temporales: la hoguera dura ${FP.DURA_PUESTO / 60} min)</small>${(z.puestos ?? []).map((p, i) => `<br>· (${Math.round(p.x)}, ${Math.round(p.y)}) · quedan ${minP(p)} min <button class="mini" data-acc="z4desmontar" data-v="${i}">Desmontar</button>`).join('')}</div>`;
}
// ---------------- v0.22: el mar ----------------
let avisoPuertoT = 0, piratasT = 0;
const hayPuerto = () => estado.eco.edificios.some((b) => b.tipo === 'puerto' && b.obra <= 0);
/** El Rey choca con agua (a pie) o con tierra (en barco): embarca o desembarca si se puede. */
function cambiarAguaTierra(x: number, y: number) {
  const r = estado.rey, t = M.tipoEn(x, y);
  if (!estado.mil.navegando) {
    if (!MAR.navegable(t) || estado.mil.rey.muerto > 0) return;
    if (!hayPuerto()) {
      if (performance.now() - avisoPuertoT > 8000) { avisoPuertoT = performance.now(); avisar(TC.tiene(estado.eco, 'astilleros') ? '⛵ Construye un Puerto en la orilla para poder navegar.' : '⛵ Para navegar hace falta un Puerto (investiga «Astilleros» en la Biblioteca).'); }
      return;
    }
    const m = estado.mil;
    // v0.99.60: la flota de guerra limita cuántos suben (y las máquinas solo con un transporte)
    const fl = (m.flota ?? []).map((u) => u.tipo);
    const cerca = m.unidades.filter((u) => u.bando === 'rey' && !ARD.esBarco(u.tipo) && Math.hypot(u.x - r.x, u.y - r.y) < MAR.RADIO_EMBARQUE);
    const { suben: sube, quedan } = ARD.quienSube(cerca, fl, (t) => MAQUINAS.has(t as TipoU) && t !== 'submarino' && !C.DEFU[t as TipoU].vuela);
    m.abordo = [...(m.abordo ?? []), ...sube];
    m.unidades = m.unidades.filter((u) => !sube.includes(u));
    m.navegando = true;
    estado.logros.navegado = true;
    r.x = x; r.y = y;
    // la flota atracada zarpa con el Rey, y los portazepelines despegan sus cazas
    const flota = m.flota ?? [];
    m.flota = [];
    flota.forEach((u, i) => { const p = aguaCerca(x, y, i); u.x = p[0]; u.y = p[1]; m.unidades.push(u); posBarco.set(u.id, p); });
    for (let i = 0; i < ARD.zepelines(fl); i++) {
      const z: Unidad = { id: m.sigId++, tipo: 'zepelin_cazador', bando: 'rey', x: x + Math.cos(i * 2) * 2, y: y - 1.5, vida: C.DEFU.zepelin_cazador.vida, cd: 0, flip: false, paso: 0, golpe: 0 };
      m.unidades.push(z); zepTemp.add(z.id);
    }
    A.sonar('menu-abrir');
    avisar(`⛵ ¡Zarpas!${sube.length ? ` ${sube.length} tropa${sube.length === 1 ? '' : 's'} a bordo.` : ''}${flota.length ? ` ⚓ ${flota.length} barco${flota.length === 1 ? '' : 's'} de guerra te escolta${flota.length === 1 ? '' : 'n'}.` : ''}${quedan.length ? ` ${quedan.length} se quedan en tierra (no caben: ${ARD.llevaVehiculos(fl) ? 'más barcos' : 'las máquinas necesitan un transporte'}).` : ''} Camina hacia tierra para desembarcar.`, '');
    firmaEj = '';
  } else if (t === T.MAR_HELADO && !Z4.puedeRomperHielo(estado.z4)) { // v0.99.149: la banquisa de la Z4
    if (performance.now() - avisoPuertoT > 6000) { avisoPuertoT = performance.now(); avisar(Z4.tienePlano(estado.z4, 'rompehielos') ? '🧊 La banquisa del norte: tienes el plano del ROMPEHIELOS. Constrúyelo en tu Puerto (panel del Puerto).' : `🧊 Hielo hasta donde alcanza la vista: sólo un ROMPEHIELOS lo cruza. Es una tecnología perdida: excava yacimientos de los Antiguos en las Tierras Reinadas (${estado.z4.frag.rompehielos}/${Z4.FRAG_NEC} fragmentos del plano).`, 'mal'); }
  } else if (t === T.MAR_BRAVO && !TC.tiene(estado.eco, 'casco_vapor')) { // v0.99.16
    if (performance.now() - avisoPuertoT > 6000) { avisoPuertoT = performance.now(); avisar('🌊 Olas como casas: el MAR BRAVO del Poniente hunde los barcos de vela. Investiga «Casco de vapor» (navegación, era del Vapor) para cruzarlo.', 'mal'); }
  } else if (M.VELOCIDAD[t] > 0 && !MAR.navegable(t)) {
    r.x = x; r.y = y;
    desembarcar(x, y);
  }
}
function desembarcar(x: number, y: number, silencio = false) {
  const m = estado.mil, l = m.abordo ?? [];
  m.navegando = false;
  m.abordo = [];
  l.forEach((u, i) => {
    let px = x, py = y;
    for (let k = 0; k < 12; k++) {
      const a = (i + k) * 2.4, rr = 1.2 + (k % 3);
      const cx = x + Math.cos(a) * rr, cy = y + Math.sin(a) * rr;
      if (transitable(cx, cy)) { px = cx; py = cy; break; }
    }
    u.x = px; u.y = py;
    m.unidades.push(u);
  });
  // los piratas no persiguen por tierra
  m.unidades = m.unidades.filter((u) => u.tipo !== 'pirata');
  atracarFlota();
  if (!silencio) avisar(`⚓ Desembarcas${l.length ? ` con ${l.length} tropa${l.length === 1 ? '' : 's'}` : ''}.`, '');
  firmaEj = '';
}
/** v0.99.60: barcos de guerra: última casilla de agua buena de cada uno, y los zepelines que despegaron del portazepelines. */
const posBarco = new Map<number, [number, number]>(), zepTemp = new Set<number>();
function aguaCerca(x: number, y: number, i: number): [number, number] {
  for (let k = 0; k < 24; k++) {
    const a = (i + k) * 2.4, rr = 2 + (k % 4) * 0.8, cx = x + Math.cos(a) * rr, cy = y + Math.sin(a) * rr;
    if (navegaRey(M.tipoEn(cx, cy))) return [cx, cy];
  }
  return [x, y];
}
/** Los barcos de guerra vuelven a puerto y los zepelines del portazepelines se recogen. */
function atracarFlota() {
  const m = estado.mil, vuelven = m.unidades.filter((u) => u.bando === 'rey' && ARD.esBarco(u.tipo));
  m.flota = [...(m.flota ?? []), ...vuelven];
  m.unidades = m.unidades.filter((u) => !vuelven.includes(u) && !zepTemp.has(u.id));
  zepTemp.clear(); posBarco.clear();
}
/** v0.99.61: salvas de los barcos (cuenta atrás por barco), isla que hace de puerto avanzado y asalto pirata a los muelles. */
const salvaT = new Map<number, number>();
let puertoIsla = '', asaltoT = 0, asaltoActivo = false;
/** Enemigos a los que se bombardea: la guarnición de las ciudades de las Tierras Reinadas y los piratas del asalto. */
const cacheReino = new Map<string, boolean>();
function bombardeable(u: Unidad) {
  if (u.bando === 'rey' || u.vida <= 0 || !u.campamento) return false;
  if (u.campamento === ARD.CLAVE_ASALTO || BE.esBarcoEnemigo(u.tipo)) return true; // v0.99.62: también los barcos enemigos
  let v = cacheReino.get(u.campamento);
  if (v === undefined) { v = !!RN.ciudadDe(u.campamento) || !!RH.ciudadHieloDe(u.campamento); cacheReino.set(u.campamento, v); }
  return v;
}
function salva(desde: { x: number; y: number }, t: ARD.TipoBarco, mult: number, enemigos: Unidad[]) {
  const o = ARD.objetivoSalva(desde, enemigos);
  if (!o) return false;
  o.vida -= ARD.danoSalva(t, C.DEFU[t].ataque, mult);
  JG.estallido(o.x, o.y - 0.3, 8, ['#ffd060', '#ff8a30', '#5a5048'], 3, { vida: 0.6 });
  JG.estallido(desde.x, desde.y - 0.6, 3, ['#e8e8e8', '#b0b0b0'], 1.5, { g: -0.4, vida: 0.5 });
  return true;
}
/** v0.99.64: JEFES DE MAR. Cuándo se hundió cada uno (no vuelve hasta pasado un rato). */
const vencidosJefe = () => Object.fromEntries(BE.TIPOS_JEFE_MAR.map((t) => [t, estado.mil.arrasados['jefemar:' + t] ?? 0]));
function avisoJefe(t: BE.TipoJefeMar) {
  const j = BE.JEFES_MAR[t];
  A.sonar('horda'); JG.sacudir(0.15);
  avisar(`💀 ¡JEFE DE MAR! ${j.nombre} a bordo de «${j.barco}»: ${j.desc} Si lo hundes: gran botín${AR2.unicaDe(j.clave) && !(estado.reino.forjadas ?? []).includes(AR2.unicaDe(j.clave)!.id) ? ` y su pieza única, ${AR2.unicaDe(j.clave)!.nombre}` : ''}.`, 'mal');
}
const jefesVivos = new Map<number, { tipo: BE.TipoJefeMar; vida: number; max: number; x: number; y: number }>();
function vigilarJefes() {
  const m = estado.mil;
  for (const u of m.unidades) if (BE.esJefeMar(u.tipo) && u.vida > 0) jefesVivos.set(u.id, { tipo: u.tipo, vida: u.vida, max: C.vidaMax(u), x: u.x, y: u.y });
  for (const [id, j] of [...jefesVivos]) {
    if (m.unidades.some((u) => u.id === id)) continue;
    jefesVivos.delete(id);
    if (j.vida > j.max * 0.25 || !m.navegando) continue; // se fue (o desembarcaste): no cuenta como hundido
    jefeHundido(j.tipo, j.x, j.y);
  }
}
function jefeHundido(t: BE.TipoJefeMar, x: number, y: number) {
  const j = BE.JEFES_MAR[t], f = estado.reino.forjadas ?? [], u = AR2.unicaDe(j.clave), primera = !!u && !f.includes(u.id);
  estado.mil.arrasados['jefemar:' + t] = Date.now() + BE.VUELVE_JEFE;
  JG.confeti(x, y - 2, 140); JG.flotar(x, y - 3, `¡${j.nombre.toUpperCase()} HUNDIDO!`, '#ffe680', true); A.sonar('victoria');
  if (j.zona === 2) IS.darSaber(estado.eco, IS.SABER_DE.pirata ?? 'mar', 3); else IG.dar(estado.eco, { [j.clave.slice(3) === 'corona' ? 'sello' : j.clave.slice(3) === 'ceniza' ? 'ascua' : j.clave.slice(3)]: 4 * j.tier } as IG.Materiales);
  const pieza = primera ? darPiezaRey(u!.id) : '';
  abrirCofreAnim({ rec: BE.botinJefe(t) as DR.Premio['rec'], items: [], xp: 400 * j.tier, rareza: 3, texto: `💀 ${j.nombre} hundido${pieza ? ' · ¡pieza única!' : ''}` }, j.barco);
  if (pieza) avisar(`🏆 Consigues la pieza mítica de ${j.nombre}: ${pieza}`, 'bien');
  estado.logros.campamentos++; hazana('campamento'); guardar();
}
/** v0.99.64: CAÑONES DE COSTA. Las islas con bastión o guarida (Z2) y las ciudades de las Tierras Reinadas (Z3) que siguen en pie
 *  disparan a tu flota (o a tu barco) si te acercas a menos de ALCANCE_COSTA. */
const ALCANCE_COSTA = 13, CADENCIA_COSTA = 3;
let costaT = 0;
function bateriasCerca(x: number, y: number): { x: number; y: number; dano: number; nombre: string }[] {
  const out: { x: number; y: number; dano: number; nombre: string }[] = [], ahora = Date.now();
  if (M.enPoniente(x)) for (const l of IS.islasCerca(x - 60, y - 60, x + 60, y + 60)) {
    if ((l.tipo !== 'fortaleza' && l.tipo !== 'pirata') || estado.islas.conquistadas.includes(l.clave)) continue;
    const t = IS.tierIsla(l);
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2 + 0.4; out.push({ x: l.x + Math.cos(a) * l.rx * 0.9, y: l.y + Math.sin(a) * l.ry * 0.9, dano: 26 * IS.multIsla(t), nombre: l.nombre }); }
  }
  if (M.enReinadas(x)) for (const q of RN.ciudadesEn(x - 40, y - 40, x + 40, y + 40)) {
    if (RN.arrasada(estado.reinos, q.clave, ahora)) continue;
    const n = q.rango === 'capital' ? 4 : q.rango === 'ciudad' ? 3 : 2, d = 40 * RN.multTier(q.tier) * (q.rango === 'capital' ? 1.5 : 1);
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + 0.3; out.push({ x: q.x + Math.cos(a) * 4, y: q.y + Math.sin(a) * 3, dano: d, nombre: q.nombre }); }
  }
  return out;
}
function canonesCosta(dt: number) {
  const m = estado.mil, r = estado.rey;
  if (!m.navegando || (costaT -= dt) > 0) return;
  costaT = CADENCIA_COSTA;
  const bats = bateriasCerca(r.x, r.y);
  if (!bats.length) return;
  const barcos = m.unidades.filter((u) => u.bando === 'rey' && ARD.esBarco(u.tipo) && u.vida > 0);
  let avisado = false;
  for (const b of bats) {
    const blancos = [...barcos.map((u) => ({ u, d: Math.hypot(u.x - b.x, u.y - b.y) })), { u: null as Unidad | null, d: Math.hypot(r.x - b.x, r.y - b.y) }].filter((o) => o.d <= ALCANCE_COSTA).sort((a1, b1) => a1.d - b1.d);
    const o = blancos[0];
    if (!o) continue;
    const tx = o.u ? o.u.x : r.x, ty = o.u ? o.u.y : r.y;
    if (o.u) o.u.vida -= b.dano; else if (m.rey.muerto <= 0) m.rey.vida -= b.dano * 0.35; // al barco del Rey le dan menos
    JG.estallido(b.x, b.y - 0.5, 4, ['#e8e8e8', '#b0b0b0'], 1.5, { g: -0.4, vida: 0.5 });
    JG.estallido(tx, ty - 0.3, 9, ['#ffd060', '#ff8a30', '#5a5048'], 3, { vida: 0.6 });
    if (!avisado && performance.now() - avisoCostaT > 15000) { avisoCostaT = performance.now(); avisado = true; avisar(`💥 ¡Los cañones de costa de ${b.nombre} te disparan! Aléjate o hunde su defensa con barcos de más tier.`, 'mal'); }
  }
}
let avisoCostaT = 0;
/** Dibujo de las baterías de costa cercanas (un baluarte de piedra con su cañón). */
function dibujarBaterias() {
  const s = cam.s;
  if (s < 2 || !(M.enPoniente(cam.x) || M.enReinadas(cam.x))) return;
  for (const b of bateriasCerca(cam.x, cam.y)) {
    const [px, py] = aPantalla(cam, b.x, b.y), k = s / 16;
    if (px < -40 || py < -40 || px > cam.W + 40 || py > cam.H + 40) continue;
    ctx.fillStyle = '#1a120c'; ctx.fillRect(px - 7 * k, py - 6 * k, 14 * k, 10 * k);
    ctx.fillStyle = '#8a8478'; ctx.fillRect(px - 6 * k, py - 5 * k, 12 * k, 8 * k);
    ctx.fillStyle = '#a8a296'; ctx.fillRect(px - 6 * k, py - 5 * k, 12 * k, 2 * k);
    for (let i = -6; i < 6; i += 4) { ctx.fillStyle = '#6a645a'; ctx.fillRect(px + i * k, py - 7 * k, 2 * k, 2 * k); } // almenas
    ctx.fillStyle = '#2c3038'; ctx.fillRect(px - 2 * k, py - 4 * k, 9 * k, 3 * k); ctx.fillStyle = '#c8902c'; ctx.fillRect(px + 6 * k, py - 4 * k, 2 * k, 3 * k); // cañón
  }
}
function actualizarArmada(dt: number) {
  vigilarJefes(); canonesCosta(dt);
  const m = estado.mil, eco = estado.eco, era = E.eraDe(eco);
  // --- asalto pirata a los muelles ---
  const muelles = eco.muelles ?? [];
  if (estado.ciudad && era >= 2 && muelles.length >= ARD.MIN_MUELLES_ASALTO && !asaltoActivo) {
    asaltoT += dt;
    if (asaltoT >= ARD.ESPERA_ASALTO) {
      asaltoT = 0;
      const [mx, my] = K.deClave(muelles[Math.floor(Math.random() * muelles.length)]);
      for (let k = 0; k < 30; k++) {
        const a = Math.random() * Math.PI * 2, x = mx + Math.cos(a) * 14, y = my + Math.sin(a) * 14;
        if (!navegaRey(M.tipoEn(x, y))) continue;
        C.crearFlota(m, x, y, ARD.flotaAsalto(era, ARD.amarres(muelles.length)), ARD.CLAVE_ASALTO, 1 + 0.25 * (era - 1));
        asaltoActivo = true;
        avisar('☠ ¡Corsarios a la vista! Vienen a QUEMAR TUS MUELLES. Tus barcos atracados y tus torres disparan; si llegan, los muelles arden.', 'mal');
        A.sonar('horda'); break;
      }
    }
  }
  const asaltantes = m.unidades.filter((u) => u.campamento === ARD.CLAVE_ASALTO && u.vida > 0);
  if (asaltoActivo && !asaltantes.length) asaltoActivo = false;
  const dano = (eco.muelleDano ??= {});
  if (asaltantes.length) {
    const vida = ARD.vidaMuelle(era);
    for (const u of asaltantes) {
      if (navegaRey(M.tipoEn(u.x, u.y))) posBarco.set(u.id, [u.x, u.y]);
      else { const p = posBarco.get(u.id); if (p) { u.x = p[0]; u.y = p[1]; } }
      const cerca = muelles.filter((k) => { const [x, y] = K.deClave(k); return Math.hypot(x + 0.5 - u.x, y + 0.5 - u.y) < ARD.RADIO_QUEMA; });
      for (const k of ARD.quemarMuelles(dano, cerca, ARD.DANO_PIRATA_MUELLE * (u.tipo === 'fragata_pirata' ? 2 : 1), dt, vida)) {
        quitarMuelle(...K.deClave(k)); const [x, y] = K.deClave(k);
        JG.estallido(x + 0.5, y + 0.5, 14, ['#ff8a30', '#ffd060', '#3a2a1a'], 3);
        avisar('🔥 ¡Los corsarios han quemado un muelle! Vuelve a trazarlo cuando pase el asalto.', 'mal');
      }
    }
  } else for (const k of Object.keys(dano)) { const v = dano[+k] - ARD.vidaMuelle(era) * ARD.REPARA_MUELLE * dt; if (v <= 0) delete dano[+k]; else dano[+k] = v; }
  if (!m.navegando) {
    // los barcos atracados defienden el puerto desde su amarre
    if (asaltantes.length && muelles.length) (m.flota ?? []).slice(0, ARD.amarres(muelles.length)).forEach((u, i) => {
      const t = (salvaT.get(u.id) ?? 0) - dt;
      if (t > 0) { salvaT.set(u.id, t); return; }
      const [x, y] = K.deClave(muelles[Math.min(muelles.length - 1, i * ARD.CASILLAS_AMARRE + 1)]);
      if (ARD.esBarco(u.tipo) && salva({ x: x + 0.5, y: y + 0.5 }, u.tipo, u.mult ?? 1, asaltantes)) salvaT.set(u.id, ARD.CADENCIA_SALVA);
    });
    if (m.unidades.some((u) => u.bando === 'rey' && ARD.esBarco(u.tipo))) atracarFlota();
    const v = ME.valorEra('astillero', E.eraDe(estado.eco));
    for (const u of m.flota ?? []) {
      if ((u.mult ?? 1) !== v) { u.vida *= v / (u.mult ?? 1); u.mult = v; } // mejor astillero: más vida y fuego
      u.vida = Math.min(C.vidaMax(u), u.vida + C.vidaMax(u) * ARD.REPARA_PUERTO * dt);
    }
    return;
  }
  // puerto avanzado: cerca de una isla conquistada, la flota se repara sin volver a casa
  const r = estado.rey, isla = ARD.puertoAvanzado(r.x, r.y, IS.islasCerca(r.x - 400, r.y - 400, r.x + 400, r.y + 400), estado.islas.conquistadas);
  if ((isla?.clave ?? '') !== puertoIsla) { puertoIsla = isla?.clave ?? ''; if (isla && m.unidades.some((u) => u.bando === 'rey' && ARD.esBarco(u.tipo))) avisar(`⚓ Puerto avanzado de ${isla.nombre}: tu flota se repara aquí sin volver a casa.`, 'bien'); }
  const enemigos = m.unidades.filter(bombardeable);
  for (const u of m.unidades) {
    if (u.bando !== 'rey' || !ARD.esBarco(u.tipo)) continue;
    if (navegaRey(M.tipoEn(u.x, u.y))) posBarco.set(u.id, [u.x, u.y]);
    else { const p = posBarco.get(u.id) ?? aguaCerca(estado.rey.x, estado.rey.y, u.id); u.x = p[0]; u.y = p[1]; }
    if (isla) u.vida = Math.min(C.vidaMax(u), u.vida + C.vidaMax(u) * ARD.REPARA_AVANZADO * dt);
    // bombardeo naval: salvas de largo alcance contra la costa enemiga
    const t = (salvaT.get(u.id) ?? Math.random() * ARD.CADENCIA_SALVA) - dt;
    if (t > 0) { salvaT.set(u.id, t); continue; }
    if (enemigos.length && salva(u, u.tipo, u.mult ?? 1, enemigos)) salvaT.set(u.id, ARD.CADENCIA_SALVA); else salvaT.set(u.id, 0.5);
  }
}
function actualizarMar(dt: number) {
  actualizarArmada(dt);
  const m = estado.mil, r = estado.rey;
  // piratas: solo en el agua
  const marino = (u: Unidad) => (u.tipo === 'pirata' || u.tipo === 'fragata_pirata' || u.tipo === 'kraken' || u.tipo === 'leviatan' || BE.esBarcoEnemigo(u.tipo)) && u.campamento !== ARD.CLAVE_ASALTO;
  if (m.unidades.some(marino)) m.unidades = m.unidades.filter((u) => !marino(u) || navegaRey(M.tipoEn(u.x, u.y)) || !m.navegando);
  if (!m.navegando) { m.unidades = m.unidades.filter((u) => !marino(u)); piratasT = 0; }
  else if (M.enReinadas(r.x) && r.y >= 0 && !m.unidades.some((u) => u.bando !== 'rey' && BE.esBarcoEnemigo(u.tipo))) { // v0.99.62: Z3, armadas de los reinos
    piratasT += dt;
    if (piratasT >= BE.ESPERA_Z3) {
      piratasT = 0;
      const reino = RN.reinoEn(r.x, r.y), tier = RN.tierEn(r.x), jefe = BE.jefeParaZ3(reino, tier, vencidosJefe(), Date.now());
      const flota: TipoU[] = jefe ? [jefe, ...BE.flotaZ3(reino, tier).slice(1)] : BE.flotaZ3(reino, tier);
      for (let k = 0; k < 16; k++) {
        const a = Math.random() * Math.PI * 2, x = r.x + Math.cos(a) * 11, y = r.y + Math.sin(a) * 11;
        if (!navegaRey(M.tipoEn(x, y))) continue;
        C.crearFlota(m, x, y, flota, 'pirata:z3:' + Date.now(), RN.multTier(tier));
        A.sonar('horda', 0.9);
        if (jefe) avisoJefe(jefe);
        else avisar(`⚔ ¡Armada de la ${RN.DEF_REINO[reino].nombre}! ${flota.map((t) => BE.nombreBarco(t as BE.TipoBarcoEnemigo)).filter((v, i, l) => l.indexOf(v) === i).map((n) => `${flota.filter((t) => BE.nombreBarco(t as BE.TipoBarcoEnemigo) === n).length}× ${n}`).join(', ')}. Sin barcos de tier 2 o 3 no tienes nada que hacer.`, 'mal');
        break;
      }
    }
  } else if (!m.unidades.some((u) => u.tipo === 'pirata' || u.tipo === 'fragata_pirata' || (u.bando !== 'rey' && BE.esBarcoEnemigo(u.tipo))) && MAR.altaMar(r.x, r.y, M.tipoEn)) {
    piratasT += dt;
    if (M.enPoniente(r.x) && piratasT >= IS.ESPERA_CORSARIOS) { // v0.99.17: corsarios del Poniente, más a menudo y con fragatas
      piratasT = 0;
      for (let k = 0; k < 16; k++) {
        const a = Math.random() * Math.PI * 2, x = r.x + Math.cos(a) * 10, y = r.y + Math.sin(a) * 10;
        if (!navegaRey(M.tipoEn(x, y))) continue;
        const tier = BE.tierPoniente(r.x), jefe = BE.jefeParaZ2(tier, vencidosJefe(), Date.now()), z2 = BE.flotaZ2(tier); // v0.99.62: 50 barcos piratas de la Z2
        const flota: TipoU[] = jefe ? [jefe, ...z2.slice(1)] : z2;
        C.crearFlota(m, x, y, flota, 'pirata:z2:' + Date.now(), 1);
        A.sonar('horda', 0.8);
        const herm = BE.HERMANDADES[BE.partesZ2(z2[0]).h];
        if (jefe) avisoJefe(jefe); else avisar(`☠ ¡${herm.nombre}! Al frente, ${BE.nombreBarco(z2[0])} y ${flota.length - 1} barco${flota.length === 2 ? '' : 's'} más (${herm.desc}). Peligro ${tier} de 4.`, 'mal');
        break;
      }
    } else if (piratasT >= MAR.ESPERA_PIRATAS) {
      piratasT = 0;
      for (let k = 0; k < 16; k++) {
        const a = Math.random() * Math.PI * 2, x = r.x + Math.cos(a) * 9, y = r.y + Math.sin(a) * 9;
        if (!MAR.navegable(M.tipoEn(x, y))) continue;
        C.crearPiratas(m, x, y, MAR.numPiratas(E.eraDe(estado.eco)), 'pirata:' + Date.now());
        A.sonar('horda', 0.7);
        avisar('☠ ¡Barcos piratas saurios a la vista! Tu barco dispara solo; acércate para que tus cañones los hundan.', 'mal');
        break;
      }
    }
  }
  // tesoros de isla: se cogen al pasar
  for (const t of MAR.tesorosEn(r.x - 3, r.y - 3, r.x + 3, r.y + 3, M.tipoEn)) {
    if ((m.arrasados[t.clave] ?? 0) > Date.now() || Math.hypot(t.x - r.x, t.y - r.y) > 2.2) continue;
    m.arrasados[t.clave] = Date.now() + 30 * 60 * 1000;
    const c = estado.ciudad, eco = estado.eco, cap = c ? E.capacidad(eco, c) : 1e9;
    for (const k of E.RECURSOS) if (t.botin[k]) eco.rec[k] = k === 'oro' ? eco.rec[k] + t.botin[k]! : Math.min(Math.max(cap, eco.rec[k]), eco.rec[k] + t.botin[k]!);
    A.sonar('botin');
    estado.logros.tesoros++; hazana('tesoro');
    avisar(`${t.raro ? '¡Tesoro LEGENDARIO de la isla!' : '¡Tesoro de la isla!'} ${E.RECURSOS.filter((k) => t.botin[k]).map((k) => `+${t.botin[k]} ${E.NOMBRE_RECURSO[k].toLowerCase()}`).join(', ')}`, 'bien');
    guardar();
  }
}
function tesorosVisibles() {
  if (cam.s < 2) return [];
  const w = cam.W / 2 / cam.s + 4, h = cam.H / 2 / cam.s + 4;
  return MAR.tesorosEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, M.tipoEn).filter((t) => (estado.mil.arrasados[t.clave] ?? 0) <= Date.now());
}
function dibujarTesoro(t: MAR.Tesoro) {
  const s = cam.s, [x, y] = aPantalla(cam, t.x, t.y), k = Math.max(1, s / 16);
  const px = (ax: number, ay: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(y + ay * k), Math.ceil(w * k), Math.ceil(h * k)); };
  const brillo = Math.floor(performance.now() / 400) % 2;
  px(-7, -4, 14, 9, '#2a1c14'); px(-6, -3, 12, 7, '#8a5a30'); px(-6, -3, 12, 2, '#a8743c'); px(-6, 0, 12, 1, '#c8901c'); px(-1, -1, 2, 3, t.raro ? '#7fe0ff' : '#f2c230');
  if (brillo) px(4, -7, 2, 2, '#fff6c4');
  if (s >= 6) rotulo(t.raro ? 'Tesoro legendario' : 'Tesoro', x, y - 12 * k, 11, t.raro ? '#7fe0ff' : '#f2c230');
}
/** Barco del Rey: la vela va detrás de él y el casco delante (parece que va dentro). */
function dibujarBarco(x: number, y: number, k: number, delante: boolean) {
  const bob = Math.round(Math.sin(performance.now() / 380) * k);
  const px = (ax: number, ay: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(y + ay * k + bob), Math.ceil(w * k), Math.ceil(h * k)); };
  const vapor = E.eraDe(estado.eco) >= 3;
  if (!delante) {
    if (vapor) { px(4, -20, 4, 14, '#2a1c14'); px(5, -19, 2, 13, '#5a5048'); px(4, -24, 4, 3, 'rgba(220,220,220,0.6)'); }
    else { px(-1, -30, 2, 27, '#2a1c14'); px(1, -28, 11, 15, '#2a1c14'); px(2, -27, 9, 13, '#f2ead2'); px(2, -22, 9, 2, '#b8322e'); px(1, -32, 6, 3, '#f2c230'); }
    return;
  }
  const acero = E.eraDe(estado.eco) >= 4; // acorazado
  px(-15, -7, 30, 8, '#2a1c14'); px(-14, -6, 28, 6, acero ? '#5a6270' : '#7d5230'); px(-14, -6, 28, 1, acero ? '#8a92a0' : '#a8743c'); px(-14, -3, 28, 1, acero ? '#3a4048' : '#5a3a22');
  px(-18, -9, 4, 6, '#2a1c14'); px(-17, -8, 3, 4, acero ? '#5a6270' : '#7d5230'); // proa
  if (acero) { px(-12, -11, 8, 5, '#2a1c14'); px(-11, -10, 6, 3, '#4a5058'); px(-4, -10, 9, 1, '#2a1c14'); } // torreta y cañón
  for (const ax of [-9, -2, 5]) px(ax, -5, 2, 2, '#1a1410'); // portillas de cañón
  px(-16, 1, 34, 1, 'rgba(232,244,255,0.8)');
}

function pasosVisibles() {
  if (cam.s < 1.2) return [];
  const w = cam.W / 2 / cam.s + 6, h = cam.H / 2 / cam.s + 6;
  return P.pasosEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, M.escaleraEn, transitable);
}
function colorPaso(d: string | null | undefined) {
  if (!d) return '#9a9a9a';
  if (d === yoUid()) return '#5fd35a';
  if (mismaAlianza(d) || exentoPeaje(d)) return '#5ab4f0';
  return '#e0503a';
}
function dibujarPaso(p: P.Paso) {
  const s = cam.s, [x, y] = aPantalla(cam, p.x, p.y);
  const dp = duenosPasos.get(p.clave), col = colorPaso(dp?.dueno);
  if (s < 5) {
    ctx.fillStyle = '#1c1c22'; ctx.fillRect(x - 5 * dpr, y - 5 * dpr, 10 * dpr, 10 * dpr);
    ctx.fillStyle = col; ctx.fillRect(x - 4 * dpr, y - 4 * dpr, 8 * dpr, 8 * dpr);
    ctx.fillStyle = '#1c1c22'; ctx.fillRect(x - 1 * dpr, y - 4 * dpr, 2 * dpr, 4 * dpr);
    if (s >= 2.5) rotulo(p.nombre, x, y - 9 * dpr, 11, '#e8dcc0');
    return;
  }
  const k = s / 16; // 16 «píxeles» por casilla
  const px = (ax: number, ay: number, w: number, hh: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(y + ay * k), Math.ceil(w * k), Math.ceil(hh * k)); };
  // muralla con almenas, dos torres y puerta
  px(-22, -6, 44, 20, '#6d6a66'); px(-22, -6, 44, 3, '#8c8984');
  for (let i = -22; i < 22; i += 6) px(i, -10, 4, 4, '#8c8984');
  px(-28, -20, 12, 34, '#5e5b57'); px(16, -20, 12, 34, '#5e5b57');
  px(-28, -20, 12, 3, '#9a968f'); px(16, -20, 12, 3, '#9a968f');
  for (const tx of [-28, -22, 16, 22]) px(tx, -24, 4, 4, '#9a968f');
  px(-6, 2, 12, 12, '#2b2118'); px(-5, 3, 10, 2, '#4a3524');
  px(-25, -12, 3, 5, '#1d1712'); px(19, -12, 3, 5, '#1d1712');
  // estandarte del dueño (ondea)
  const ond = Math.floor(performance.now() / 300) % 2;
  px(-1, -34, 2, 24, '#3a2a1c'); px(1, -34, 12, 7, col); px(1 + 12, -34 + ond, 3, 5, col);
  rotulo(`🏰 ${p.nombre}`, x, y - 2.6 * s, 12, '#e8dcc0');
  { const z = zonasCtrl.get(ZN.zonaDe(p.clave)); if (z && (z.bando || z.disputa)) rotulo(`${ZN.nombreZona(z.zona)}: ${z.disputa ? '⚔ en disputa' : z.bando === 'mio' ? 'tu bando manda' : 'manda otro bando'}`, x, y - 2.6 * s + 29 * dpr, 10, z.disputa ? '#f0c83c' : z.bando === 'mio' ? '#8fe08a' : '#f08a70'); }
  rotulo(dp?.dueno ? (dp.dueno === yoUid() ? 'Tuyo · cobras peaje' : `de ${dp.duenoNombre}${exentoPeaje(dp.dueno) ? ' · paso libre' : asedios.has(p.clave) ? ' · ⚔ ASEDIADO' : ` · peaje ${P.PEAJE_ORO} oro · E asediar`}`) : 'Sin dueño · vence a su guarnición', x, y - 2.6 * s + 15 * dpr, 11, col);
}

// ---------------- v0.88: MARAVILLAS DEL MUNDO ----------------
let maravillasNube = new Map<string, N.EstadoMaravilla>(), maravillasT = -1e9, aporteEnVuelo = false;
const miBando = () => { const yo = miMiembro(); return yo ? 'a:' + yo.alianza : 'u:' + yoUid(); };
async function refrescarMaravillas() {
  maravillasT = performance.now();
  const l = await N.listarMaravillas();
  if (l) maravillasNube = new Map(l.map((m) => [m.clave, m]));
  aplicarMaravillas();
}
/** Progreso de una maravilla: mis puntos, los del bando que va primero y su dueño (si está terminada). */
function estadoMaravilla(clave: string) {
  const n = maravillasNube.get(clave), yo = miBando();
  if (n) {
    const pr = Object.entries(n.progreso), mio = Number(n.progreso[yo] ?? 0);
    const lider = pr.reduce((a, [, v]) => Math.max(a, Number(v) || 0), 0);
    return { mio, lider, dueno: n.duenoBando, duenoNombre: n.duenoNombre, rivales: pr.filter(([b]) => b !== yo).length };
  }
  const local = estado.dip.maravillas?.[clave] ?? 0;
  return { mio: local, lider: local, dueno: local >= MV.META ? yo : null, duenoNombre: 'tu reino', rivales: 0 };
}
function aplicarMaravillas() {
  const yo = miBando(), tipos: string[] = [];
  for (const m of maravillasNube.values()) if (m.duenoBando === yo) tipos.push(MV.tipoDe(m.clave));
  for (const [k, v] of Object.entries(estado.dip.maravillas ?? {})) if (v >= MV.META && !maravillasNube.has(k)) tipos.push(MV.tipoDe(k));
  estado.eco.maravillas = tipos;
}
function actualizarMaravillas() {
  if (N.nubeConfigurada && performance.now() - maravillasT > 60000) void refrescarMaravillas();
  else if (!N.nubeConfigurada && performance.now() - maravillasT > 5000) { maravillasT = performance.now(); aplicarMaravillas(); }
}
const maravillaCerca = () => MV.sitiosEn(estado.rey.x - 10, estado.rey.y - 10, estado.rey.x + 10, estado.rey.y + 10, transitable, M.escaleraEn).find((m) => Math.hypot(m.x - estado.rey.x, m.y - estado.rey.y) <= MV.RADIO);
function maravillasVisibles() {
  if (cam.s < 1.2) return [];
  const w = cam.W / 2 / cam.s + 8, h = cam.H / 2 / cam.s + 8;
  return MV.sitiosEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, transitable, M.escaleraEn);
}
/** E junto a un solar de maravilla: aporta oro, piedra y hierro a tu bando. */
function aportarMaravilla(): boolean {
  const m = maravillaCerca();
  if (!m) return false;
  const em = estadoMaravilla(m.clave), ti = MV.TIPOS[m.tipo];
  if (em.dueno) { avisar(`${ti.icono} La ${m.nombre} ya está terminada: es de ${em.dueno === miBando() ? 'tu bando' : em.duenoNombre}.`, ''); return true; }
  if (aporteEnVuelo) return true;
  const no = MV.motivoNoAportar(estado.eco.rec);
  const coste = MV.costeAporte();
  if (no) { avisar(`${ti.icono} ${no}: cada aporte cuesta ${Object.entries(coste).map(([r, v]) => `${v} de ${r}`).join(', ')}.`, 'mal'); return true; }
  const pagar = (signo: number) => { for (const [r, v] of Object.entries(coste)) estado.eco.rec[r as E.Recurso] -= signo * v!; };
  pagar(1);
  const fin = () => { A.sonar('victoria'); avisar(`${ti.icono} ¡Tu bando ha terminado la ${m.nombre}! ${ti.desc} (para todos sus miembros)`, 'bien'); hazana('logro'); };
  if (N.nubeConfigurada && N.cuentaActual()) {
    aporteEnVuelo = true;
    void N.aportarMaravilla(m.clave, m.nombre, MV.APORTE).then(async (r) => {
      aporteEnVuelo = false;
      if (!r.ok) { pagar(-1); avisar(/ESPERA/.test(String(r.error)) ? 'Espera unos segundos entre aportes.' : /TERMINADA/.test(String(r.error)) ? 'Esa maravilla ya la ha terminado otro bando.' : D.textoErrorAsalto(r.error), 'mal'); }
      await refrescarMaravillas();
      if (r.ok && r.data === miBando()) fin();
      else if (r.ok) { const e2 = estadoMaravilla(m.clave); avisar(`${ti.icono} Aportas a la ${m.nombre}: ${e2.mio}/${MV.META} puntos para tu bando${e2.lider > e2.mio ? ` (otro bando va por ${e2.lider})` : ''}.`, ''); }
    });
  } else {
    const d = (estado.dip.maravillas ??= {});
    d[m.clave] = Math.min(MV.META, (d[m.clave] ?? 0) + MV.APORTE);
    aplicarMaravillas();
    if (d[m.clave] >= MV.META) fin(); else avisar(`${ti.icono} Aportas a la ${m.nombre}: ${d[m.clave]}/${MV.META} puntos.`, '');
  }
  A.sonar('obra', 0.5); guardar();
  return true;
}
function dibujarMaravilla(m: MV.Sitio) {
  const s = cam.s, [x, y] = aPantalla(cam, m.x, m.y), ti = MV.TIPOS[m.tipo], em = estadoMaravilla(m.clave);
  const hecho = em.dueno ? 1 : Math.min(1, em.lider / MV.META);
  if (s < 5) {
    ctx.fillStyle = '#10141a'; ctx.fillRect(x - 6 * dpr, y - 6 * dpr, 12 * dpr, 12 * dpr);
    ctx.fillStyle = ti.color; ctx.fillRect(x - 5 * dpr, y - 5 * dpr, 10 * dpr, 10 * dpr);
    if (s >= 2.5) rotulo(`${ti.icono} ${m.nombre}`, x, y - 10 * dpr, 11, '#e8dcc0');
    return;
  }
  const k = s / 16;
  const px = (ax: number, ay: number, w: number, hh: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + ax * k), Math.round(y + ay * k), Math.ceil(w * k), Math.ceil(hh * k)); };
  // basamento de piedra (siempre)
  px(-44, 10, 88, 12, '#6f6a62'); px(-44, 10, 88, 3, '#958f85'); px(-40, 22, 80, 4, '#57534c');
  // la obra sube de abajo arriba con el progreso: se recorta lo que aún no está hecho y se dibuja andamio encima
  const alto = 140, corte = 10 - alto * hecho;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 60 * k, y + corte * k, 120 * k, (alto + 20) * k); ctx.clip();
  const t = performance.now() / 1000;
  if (m.tipo === 'biblioteca') {
    px(-36, -64, 72, 10, '#d8cfbf'); for (let i = -32; i <= 28; i += 12) { px(i, -54, 6, 64, '#e6ddcc'); px(i + 4, -54, 2, 64, '#b9b0a0'); }
    px(-40, -70, 80, 6, '#c2b8a6'); for (let i = 0; i < 18; i++) px(-36 + i * 2, -72 - i, 72 - i * 4, 2, i % 2 ? '#d8cfbf' : '#cbc1af');
    px(-6, -10, 12, 20, '#4a3a5a'); px(-3, -6, 6, 2, '#c8a2e8');
  } else if (m.tipo === 'jardines') {
    for (let n = 0; n < 4; n++) { const w = 80 - n * 18, yy = -n * 20; px(-w / 2, yy - 10, w, 20, '#a8946c'); px(-w / 2, yy - 12, w, 4, '#5aa84a'); for (let i = -w / 2 + 3; i < w / 2 - 3; i += 7) px(i, yy - 2, 3, 8 + ((i + n) % 3) * 2, '#3f8a3a'); }
    px(-4, -92, 8, 12, '#7fd06a'); px(-1, -100, 2, 8, '#3f8a3a');
  } else if (m.tipo === 'forja') {
    px(-38, -40, 76, 50, '#4e4640'); px(-38, -40, 76, 4, '#6a615a'); px(18, -86, 12, 46, '#3a3430'); px(16, -90, 16, 5, '#5a514a');
    const fl = Math.floor(t * 6) % 3; px(-14, -16, 28, 26, '#1d1712'); px(-11, -10 + fl, 22, 20 - fl, '#f08a3c'); px(-7, -4, 14, 12, '#ffd24a');
    px(20, -96 - fl * 3, 8, 6, 'rgba(90,90,90,0.6)');
  } else if (m.tipo === 'puerta') {
    px(-40, -70, 22, 80, '#7a2e26'); px(18, -70, 22, 80, '#7a2e26'); px(-40, -78, 80, 12, '#9a3a2e'); px(-18, -66, 36, 8, '#9a3a2e');
    px(-14, -58, 28, 68, '#1a1210'); px(-44, -84, 10, 8, '#d8a23a'); px(34, -84, 10, 8, '#d8a23a');
    px(-8, -94, 16, 14, '#b04030'); px(-12, -90, 4, 4, '#ffd24a'); px(8, -90, 4, 4, '#ffd24a'); px(-4, -84, 8, 3, '#2a1210');
  } else {
    px(-14, -80, 28, 90, '#8f8a80'); px(-14, -80, 28, 4, '#aaa59a'); for (let yy = -70; yy < 0; yy += 18) px(-4, yy, 8, 10, '#2a2620');
    px(-18, -86, 36, 8, '#6a5a48');
    const a = t * 1.5; for (let b = 0; b < 4; b++) { const ang = a + (b * Math.PI) / 2; for (let r = 4; r < 34; r += 3) px(Math.cos(ang) * r - 2, -96 + Math.sin(ang) * r - 2, 4, 4, '#d8d0c0'); }
    px(-3, -99, 6, 6, '#4a3a2a');
  }
  ctx.restore();
  if (!em.dueno && hecho < 1) { // andamio de madera en la parte que falta
    const yA = corte;
    for (let i = -40; i <= 40; i += 16) px(i, yA - 8, 2, 18, '#8a6a3c');
    px(-42, yA - 8, 84, 2, '#a07a44'); px(-42, yA + 4, 84, 2, '#a07a44');
  }
  const col = em.dueno ? (em.dueno === miBando() ? '#5fd35a' : '#e0503a') : ti.color;
  rotulo(`${ti.icono} ${m.nombre}`, x, y - (em.dueno ? 9.5 : 2 + 7.5 * hecho) * s, 12, '#e8dcc0');
  rotulo(em.dueno ? (em.dueno === miBando() ? `Tuya · ${ti.desc}` : `de ${em.duenoNombre}`) : `En obras · tu bando ${em.mio}/${MV.META}${em.lider > em.mio ? ` · el que va primero ${em.lider}` : ''} · E aportar`, x, y - (em.dueno ? 9.5 : 2 + 7.5 * hecho) * s + 15 * dpr, 11, col);
}

function actualizarCombate(dt: number) {
  const eco = estado.eco, c = estado.ciudad;
  // las tropas salen del cuartel (o del hangar las que vuelan)
  const sig = estado.mil.cola[0];
  const dondeSale = sig ? C.DEFU[sig.tipo].en ?? 'cuartel' : 'cuartel';
  const cuartel = eco.edificios.find((b) => b.tipo === dondeSale && E.activo(b)) ?? eco.edificios.find((b) => (b.tipo === 'cuartel' || b.tipo === 'hangar' || b.tipo === 'taller' || b.tipo === 'garaje') && E.activo(b));
  suministrar(dt);
  MU.reparar(estado.eco, dt); // v0.68: los albañiles arreglan los muros que nadie golpea
  aplicarMando(dt);
  const antesJ = new Map<number, Unidad>(); for (const u of estado.mil.unidades) antesJ.set(u.id, { ...u }); // v0.94: para ver golpes y bajas
  const reyAntesJ = estado.mil.rey.vida;
  const sucesos = C.actualizarCombate(estado.mil, {
    rey: estado.rey,
    nivelEn: M.nivelEn,
    ciudad: c,
    torres: eco.edificios.filter((b) => (b.tipo === 'torre' || b.tipo === 'canon' || b.tipo === 'tesla' || b.tipo === 'trampa' || b.tipo === 'ballesta' || b.tipo === 'foso' || (b.tipo === 'estacion' && b.nivel >= 2)) && E.activo(b)).map((b): C.Entorno['torres'][number] => ({ x: b.x + 1, y: b.y + 1.5, nivel: b.nivel, canon: b.tipo === 'canon' || b.tipo === 'estacion', tesla: b.tipo === 'tesla', trampa: b.tipo === 'trampa', ballesta: b.tipo === 'ballesta', foso: b.tipo === 'foso', alto: M.esMeseta(b.x + 1, b.y + 1), era: b.tipo === 'torre' || b.tipo === 'ballesta' || b.tipo === 'foso' || b.tipo === 'trampa' || b.tipo === 'canon' || b.tipo === 'tesla' ? E.eraDe(eco) : undefined }))
      .concat(MU.torreones(eco).map((m) => { const [x, y] = K.deClave(m.k); return { x: x + 0.5, y: y + 0.5, nivel: 1, alto: true, era: E.eraDe(eco) }; })) // v0.69: torreones de la muralla
      .concat(estado.mil.navegando ? [{ x: estado.rey.x, y: estado.rey.y - 0.5, nivel: E.eraDe(eco) >= 4 ? 5 : Math.min(3, E.eraDe(eco)), canon: E.eraDe(eco) >= 3, id: 'barco' }] : [])
      .concat(estado.mil.navegando ? (estado.mil.abordo ?? []).filter((u) => u.tipo === 'submarino').map((u, i) => ({ x: estado.rey.x + (i % 2 ? 2 : -2), y: estado.rey.y + 1.5, nivel: 4, canon: true, id: 'sub' + u.id })) : [])
      .concat(estado.mil.navegando ? (estado.mil.abordo ?? []).filter((u) => AX.esDeMar(u.tipo)).slice(0, 8).map((u, i) => ({ x: estado.rey.x + ((i % 4) - 1.5) * 0.7, y: estado.rey.y - 0.3, nivel: Math.min(5, Math.round(AX.nivelABordo(u.tipo) * AX.multMar(eco))), canon: C.DEFU[u.tipo].distancia ?? false, id: 'mar' + u.id })) : []), // v0.99.21: tropas de mar a bordo
    era: E.eraDe(eco),
    velEntreno: ME.velEntreno(E.eraDe(eco)),
    ...resistArmadura(),
    reduccionRey: RT.multDanoRey(estado.retos) * (FL.activo(estado.efectos, 'piedra', Date.now()) ? FL.MULT.piedra : 1) * (M.enReinadas(estado.rey.x) && estado.rey.y >= 0 ? GA.multDanoConfin(estado.eco) : 1),
    miasma: miasmaRey(),
    bonoDistancia: E.bonoDistancia(eco), armadura: E.armaduraTropas(eco), aire: TC.aire(eco), // v0.82: rama Aviación
    bonoCaptura: B.bonoDomador(eco) + HL.captura(eco) + GA.ef(eco, 'captura'), antiaereo: TC.antiaereo(eco), trepaExtra: TC.trepaExtra(eco), // v0.99.10
    noche: luzAhora() < 0.35, visto: enCamara, retoHorda: RT.multHorda(estado.retos), iluminado: (x: number, y: number) => lucesCiudad().ilum(x, y) || faroleroCerca(x, y), farolas: farolasEncendidas(), // v0.99.11 / v0.99.19
    arsenal: { ataque: (o, b) => AX.multAtaque(eco, o, b), recibe: (t) => AX.multRecibido(eco, t), vel: AX.multVel(eco) }, // v0.99.21
    bonoAtaque: E.bonoAtaque(eco) * (FL.activo(estado.efectos, 'fuerza', Date.now()) ? FL.MULT.fuerza : 1) * (H.heroeActivo(estado.reino, 'general', Date.now()) ? 1.15 : 1) * (gritoHasta > Date.now() ? 1 + H.GRITO.bono : 1),
    cuartel: cuartel ? { x: cuartel.x + 1, y: cuartel.y + 2.5 } : null, // v0.99.7: salen por la puerta (el cuartel es sólido)
    transitable,
    tipoEn: M.tipoEn,
    planOleada: (o) => IM.planOleada(estado.imperios, estado.ciudad!, Date.now(), o, Math.random(), estado.influencia),
    pasos: filtrarIncognito([...campHistoria(), ...jefeCampana(), ...fortalezasCerca(), ...pasosHostiles(), ...leyendasCerca(), ...IM.plazasHostiles(estado.imperios, estado.influencia, estado.rey, 60).map((k) => ({ ...k, mult: EJS.escalaEra(E.eraDe(estado.eco)) })), ...RH.hostilesHielo(estado.hielo, estado.rey, 60, Date.now()), ...faunaNorteCerca(transitable), ...RN.hostilesCerca(estado.reinos, estado.rey, 60, Date.now(), GA.sellosRotos(estado.eco)), ...IS.hostilesCerca(estado.islas, estado.rey, 60, Date.now()), ...RN.faunaEn(estado.rey.x - 60, estado.rey.y - 60, estado.rey.x + 60, estado.rey.y + 60, transitable)]),
    migracion: ['primavera', 'otono'].includes(CL.estacionDe(Date.now())),
    global: EG.efectosGlobal(gActual?.ev),
    puente: hayPuente,
    nieve: nieveTropa, // v0.99.152
    cerrado: (x, y) => MU.bloquea(eco, x, y, true),
    hielo: M.HIELO,
    golpearMuro: (x, y, d) => { if (MU.golpear(eco, x, y, d)) { avisar('💥 ¡El enemigo ha derribado un tramo de tu muralla!', 'mal'); A.sonar('menu-abrir'); } },
    muroCerca: (x, y) => MU.muroCerca(eco, x, y),
    refugios: eco.edificios.filter((b) => b.tipo === 'puesto' && E.activo(b)).map((b) => ({ x: b.x + 1, y: b.y + 1.5 })),
    ahora: Date.now(),
  }, dt);
  jugoCombate(antesJ, reyAntesJ);
  actualizarMar(dt);
  { const subs = estado.mil.unidades.filter((u) => u.bando === 'rey' && u.tipo === 'submarino'); if (subs.length) { estado.mil.abordo = [...(estado.mil.abordo ?? []), ...subs]; estado.mil.unidades = estado.mil.unidades.filter((u) => !subs.includes(u)); avisar('🌊 El submarino espera a bordo: acompañará a tu barco cuando navegues.', ''); } }
  eco.soldados = estado.mil.unidades.filter((u) => u.bando === 'rey' && !u.bestia).length + estado.mil.cola.length + (estado.mil.abordo?.filter((u) => !u.bestia).length ?? 0);
  if (hordaActiva && estado.preparativos.activos.length) aplicarPreparativos(dt); // v0.99.39
  if (estado.final.asedio || reySaurio) tickAsedioFinal(dt); // v0.99.41
  // fin de la horda (rechazada o tras saquear): vuelve la música tranquila y cuenta para la guía
  if (hordaActiva && !estado.mil.unidades.some((u) => u.horda)) {
    hordaActiva = false;
    PRP.acabar(estado.preparativos); firmaPanel = '';
    const saqueoJ = hordaSaqueada;
    if (hordaImperio) {
      const msg = hordaSaqueada ? (IM.oleadaTriunfa(estado.imperios, hordaImperio), `${IM.imperio(hordaImperio).nombre} se crece tras saquearte.`) : IM.oleadaRepelida(estado.imperios, hordaImperio, Date.now());
      if (msg) avisar(msg, hordaSaqueada ? 'mal' : 'bien');
      hordaImperio = null; hordaSaqueada = false;
      firmaImperios = '';
    }
    estado.logros.hordas++;
    if (saqueoJ) aplicarPasoHistoria(HIS.golpe(estado.emerg.his, 'Han saqueado tu ciudad', ctxHistoria())); // v0.99.117
    if (asaltoHis) { asaltoHis = false; aplicarPasoHistoria(HIS.asaltoAcabado(estado.emerg.his, saqueoJ, ctxHistoria())); } // v0.99.119
    TRC.cambiar(estado.traiciones, 'ceniza', saqueoJ ? -15 : 6); if (!saqueoJ) TRC.cambiar(estado.traiciones, 'escama', 2); // v0.99.40
    hazana('horda');
    { const cl = HO.CLANES.find((x) => x.id === estado.mil.horda.clan), quien = cl ? `el clan ${cl.nombre}` : 'una horda de saurios'; anotarCronica(saqueoJ ? 'saqueo' : 'horda', quien); } // v0.99.36
    { // v0.99.4: premio por defender y racha de defensas perfectas
      const oro = Math.round(HO.finHorda(estado.cronica, saqueoJ, estado.mil.horda.oleada, E.eraDe(estado.eco)) * (1 + ED.efectos(estado.edictos).premioHorda));
      if (oro) { estado.eco.rec.oro += oro; avisar(`🛡 ¡Defensa perfecta! El pueblo te paga ${oro} de oro${estado.cronica.racha > 1 ? ` (racha de ${estado.cronica.racha} defensas: ×${(1 + 0.25 * Math.min(8, estado.cronica.racha - 1)).toFixed(2)})` : ''}.`, 'bien'); }
      else if (saqueoJ) avisar('💔 Te han saqueado: se pierde tu racha de defensas perfectas.', 'mal');
    }
    if (!saqueoJ && estado.ciudad) { const c = estado.ciudad; JG.confeti(c.x, c.y - 2, 70); JG.flotar(c.x, c.y - 3, '¡HORDA REPELIDA!', '#ffe680', true); JG.sacudir(0.3); A.tintineo('subir'); }
    A.musicaBatalla(false);
  }
  compartirJefes(dt);
  for (const s of sucesos) {
    if (s.tipo === 'aviso' && s.bajas) estado.emerg.sit.caidos += s.bajas; // v0.99.102: bajas propias (monumento)
    if (s.tipo === 'farola-quemada') { apagadasHoy.add(Number(s.clave)); lucesC = null; verNoc('polilla'); if (s.desde) JG.flotar(s.desde.x, s.desde.y - 1, '🔥 ¡farola quemada!', '#ff9a3a'); if (!avisoPolilla) { avisoPolilla = true; avisar('🦋 ¡Las Polillas de brasa queman tus farolas! Se quedan apagadas hasta el amanecer: pon guardias y torres cerca de las luces.', 'mal'); } continue; }
    if (s.tipo === 'espantado') { if (s.desde) JG.flotar(s.desde.x, s.desde.y - 1, '💡 ¡huye de la luz!', '#ffe680'); continue; }
    if (s.tipo === 'ascenso') { avisar(s.texto, 'bien'); A.sonar('objetivo', 0.5); firmaEj = ''; continue; }
    if (s.tipo === 'moral') { avisar(s.texto, estado.mil.moral! < 0.5 ? 'mal' : 'bien'); firmaEj = ''; continue; }
    if (s.tipo === 'informe') { const i = estado.mil.informes?.[0]; if (i) avisar(`📜 ${resumenInforme(i)} · P = informes`, i.resultado === 'victoria' ? 'bien' : i.resultado === 'derrota' ? 'mal' : ''); continue; }
    if (s.tipo === 'paso-tomado') { pasoTomado(s.clave!); continue; }
    if (s.tipo === 'reino-saqueado' || s.tipo === 'fauna-vencida') { reinoVencido(s.tipo, s.clave!, s.desde); continue; }
    if (s.tipo === 'isla-vencida') { islaVencida(s.clave!, s.desde); continue; }
    if (s.tipo === 'fortaleza') { fortalezaArrasada(s.clave!, s.desde); continue; }
    if (s.tipo === 'campana') { comprobarCampana(true, s.desde); continue; }
    if (s.tipo === 'historia') { aplicarPasoHistoria(HIS.campamentoVencido(estado.emerg.his, s.clave!, ctxHistoria())); continue; }
    if (s.tipo === 'corsarios') { corsariosHundidos(s.desde); continue; }
    if (s.tipo === 'plaza-tomada') {
      { const q = IM.plazaDe(s.clave!); if (q) { const m = hechoSoc({ t: 'guerra', imperio: q.d.id }); if (m) avisar(m, 'mal'); } }
      const msg = IM.tomarPlaza(estado.imperios, estado.influencia, s.clave!, Date.now());
      if (msg) { A.sonar('victoria'); avisar(msg, 'bien'); firmaImperios = ''; guardar(); }
      continue;
    }
    if (s.tipo === 'trofeo' && s.especie) { // v0.52
      const t = TF.trofeosDe(s.especie, s.rareza ?? 0, Math.random);
      for (const [id, n] of Object.entries(t) as [FL.IdItem, number][]) FL.dar(estado.mochila, id, n);
      if (Object.keys(t).length) { avisar(`🦴 Trofeos de ${C.DEFU[s.especie].nombre.toLowerCase()}: ${(Object.entries(t) as [FL.IdItem, number][]).map(([id, n]) => `${n} ${FL.ITEMS[id].icono} ${FL.ITEMS[id].nombre.toLowerCase()}`).join(', ')}.`); firmaMochila = ''; }
      continue;
    }
    if (s.tipo === 'xp') { if ((s.bajas ?? 0) > 0) { hechoSoc({ t: 'matar' }); DIO.abatir(estado.panteon, s.bajas ?? 0); encargo('abatir', s.bajas ?? 0); } ganarXp(Math.round((s.xp ?? 0) * JG.multRacha(JG.racha.n))); estado.logros.abatidos += s.bajas ?? 0; hazana('abatido', s.bajas ?? 0); continue; }
    if (s.tipo === 'jefe' || s.tipo === 'ruina') {
      if (s.desde) soltarCofre(s.desde.x, s.desde.y, DR.rarezaCofre(s.tipo, 1, Math.random()), s.tipo);
      if (s.tipo === 'jefe' && red.enLinea) { red.enviar({ tipo: 'jefe-muerto', texto: '', datos: [s.clave] }); vidaJefeAvisada.delete(s.clave!); jefeCompartido.delete(s.clave!); }
      premioLeyenda(s.tipo, s.clave!);
      continue;
    }
    if (s.tipo === 'golpe') {
      if (!s.desde) continue;
      const [x, y] = aPantalla(cam, s.desde.x, s.desde.y);
      if (x < -50 || y < -50 || x > cam.W + 50 || y > cam.H + 50) continue;
      const pzE = s.arma ? AR2.PIEZA_REY[s.arma] : undefined; // v0.99.77: el arma del caudillo o del jefe suena a la suya
      if (pzE) A.armaFamilia(SA.familia(pzE.tipo), SA.timbre(pzE.material), true, false, Math.max(0, 0.7 - Math.hypot(s.desde.x - estado.rey.x, s.desde.y - estado.rey.y) / 40));
      else A.sonar('golpe', cam.s >= 5 ? 0.9 : 0.35, 110);
      continue;
    }
    if (s.tipo === 'captura') {
      const b = B.nuevaBestia(estado.establo, s.especie!, s.rareza ?? 0);
      estado.logros.capturas++;
      hazana('captura');
      A.sonar('victoria');
      avisar(`¡Has capturado ${s.rareza === 2 ? 'un ejemplar LEGENDARIO' : s.rareza === 1 ? 'un ejemplar raro' : 'un ejemplar'} de ${B.DEFE[b.especie].nombre.toLowerCase()}: ${b.nombre}! Pulsa M para montarlo.`);
      firmaPanel = '';
      guardar();
      continue;
    }
    if (s.tipo === 'bestia-muere') {
      const b = estado.establo.lista.find((x) => x.id === s.bestia);
      estado.establo.lista = estado.establo.lista.filter((x) => x.id !== s.bestia);
      if (b) { avisar(`Tu ${B.DEFE[b.especie].nombre.toLowerCase()} ${b.nombre} ha caído en combate`); A.sonar('derrota', 0.6, 1500); }
      firmaPanel = '';
      continue;
    }
    if (s.tipo === 'agotada') { A.sonar('objetivo', 0.6, 800); if (estado.logros.capturas < 2) avisar(s.texto); continue; }
    if (s.tipo === 'escapa') A.sonar('derrota', 0.5, 800);
    if (s.tipo === 'botin') { estado.logros.campamentos++; hazana('campamento'); A.sonar('botin'); encargo('campamento'); if (s.desde) soltarCofre(s.desde.x, s.desde.y, DR.rarezaCofre('campamento', s.rareza ?? 1, Math.random()), 'campamento'); }
    else if (s.tipo === 'saqueo') { A.sonar('derrota', 0.7, 2500); hordaSaqueada = true; }
    else if (s.tipo === 'explosion' && s.desde) { A.sonar('golpe', 1.2); if (visto(s.desde.x, s.desde.y)) { JG.estallido(s.desde.x, s.desde.y - 0.4, 24, JG.COLOR.chispas, 6, { g: 3, vida: 0.6, t: 0.2 }); JG.anillo(s.desde.x, s.desde.y, '#ff9a3c', 2, 0.4); JG.sacudir(0.3); } continue; }
    else if (s.tipo === 'rey-muere') A.sonar('derrota');
    else if (s.tipo === 'rechazada') A.sonar('victoria');
    else if (s.tipo === 'horda') { const pr = PRP.empezar(estado.preparativos); if (pr.length) avisar(`🛡 Preparativos en marcha: ${pr.map((p) => PRP.PREPS[p].icono + ' ' + PRP.PREPS[p].nombre).join(', ')}.`, 'bien'); estacasHechas.clear(); canonT = 0; hordaActiva = true; hordaImperio = s.imperio ?? null; hordaSaqueada = false; A.sonar('horda'); A.musicaBatalla(true); }
    if (s.tipo === 'botin' && s.botin && c) {
      const cap = E.capacidad(eco, c);
      for (const r of E.RECURSOS) if (s.botin[r]) eco.rec[r] = r === 'oro' ? eco.rec[r] + s.botin[r]! : Math.min(Math.max(cap, eco.rec[r]), eco.rec[r] + s.botin[r]!);
      avisar(`${s.texto} ${E.RECURSOS.filter((r) => s.botin![r]).map((r) => `+${s.botin![r]} ${E.NOMBRE_RECURSO[r].toLowerCase()}`).join(', ')}`);
    } else if (s.tipo === 'botin') avisar('¡Campamento saurio arrasado!');
    else if (s.tipo === 'saqueo') {
      const frac = (s.fraccion ?? 0.05) * (E.defensaMuralla(eco) > 0 ? 0.5 : 1);
      if (eco.poblacion > 1) { eco.poblacion--; avisar(`💀 Los saqueadores se han llevado a un vecino. ${estadoDefensa().cerrada ? 'Pon fosos junto a la muralla (frenan a los escaladores) y torres (derriban los globos).' : '¡Cierra la ciudad con murallas y fosos!'}`, 'mal'); } // v0.99.8: sin defensas, la ciudad se vacía
      for (const r of E.RECURSOS) eco.rec[r] = Math.floor(eco.rec[r] * (1 - frac));
      avisar(s.texto);
      if (s.fuego && c && E.desbloqueado(eco, 'bomberos', c.nivel)) { // v0.99.4: clan de la Ceniza
        const cand = eco.edificios.filter((b) => E.activo(b) && !estado.emerg.incendios.some((i) => i.ed === b.id) && Math.hypot(b.x - c.x, b.y - c.y) < 12);
        const b = cand[Math.floor(Math.random() * cand.length)];
        if (b) { estado.emerg.incendios.push({ ed: b.id, f: 30 }); avisar(`🔥 ¡Han prendido fuego a ${E.DEF[b.tipo].nombre.toLowerCase()}!`, 'mal'); }
      }
    } else if (s.tipo === 'rey-muere') {
      avisar(s.texto);
      if (c) { estado.rey.x = c.x; estado.rey.y = c.y + 2.6; }
      avisar(`👑 El Rey ha caído en combate. Reina su heredero: ${H.heredar(estado.reino)}.`, 'mal');
      aplicarPasoHistoria(HIS.golpe(estado.emerg.his, 'El Rey ha caído', ctxHistoria())); // v0.99.117
      { // v0.99.136: la Reina guarda luto; el heredero reina con la siguiente esposa
        const hr = HR.alMorirRey(estado.emerg.his, estado.emerg.cor, Date.now() / 1000);
        if (hr.luto) avisar(`🖤 ${hr.luto.nombre} guarda luto por el Rey caído (${HR.LUTO_REINA / 60} min sin bono ni corona). ${hr.nueva ? `El nuevo Rey reina con ${hr.nueva.nombre}.` : 'No hay otra esposa libre: el nuevo Rey reina sin Reina por ahora.'}`, 'mal');
        firmaImperios = ''; firmaHarem = '';
      }
      { const g = PB.reyMuere(estado.pueblo); if (g >= 20) avisar(`⚖️ El pueblo duda de la corona: el Rey ha caído ${PB.muertesRecientes(estado.pueblo)} veces en poco tiempo (paciencia −${g}). ¡Cuidado o te destronarán!`, 'mal'); }
      firmaRey = '';
      if (estado.mil.navegando) desembarcar(estado.rey.x, estado.rey.y, true);
    } else if (s.tipo === 'horda') {
      avisar(s.texto, s.clan ? 'mal' : '');
      if (s.clan) { const cl = HO.CLANES.find((x) => x.id === s.clan)!; JG.flotar(estado.rey.x, estado.rey.y - 2.6, `⚔ CLAN ${cl.nombre.toUpperCase()}`, cl.adorno, true); JG.sacudir(0.25); }
      if (s.desde) hordaVista = { ...s.desde, hasta: performance.now() + 8000 };
    } else avisar(s.texto);
  }
  pintarEjercito();
}

// ---------------- v0.99.5: cadena de mando (oficiales, compañías y formaciones) ----------------
let moviendoCompania: number | null = null, escoltaT = 0, firmaMando = '';
const tropaPropia = (u: Unidad) => u.bando === 'rey' && u.vida > 0 && !u.capturada;
const miembrosDe = (c: MD.Compania) => c.miembros.map((id) => estado.mil.unidades.find((u) => u.id === id)).filter((u): u is Unidad => !!u && tropaPropia(u));
const centroDe = (us: Unidad[]) => ({ x: us.reduce((a, u) => a + u.x, 0) / Math.max(1, us.length), y: us.reduce((a, u) => a + u.y, 0) / Math.max(1, us.length) });
/** Cada fotograma: quita los caídos, pone a cada soldado el efecto de su oficial y mueve las escoltas con el Rey. */
function aplicarMando(dt: number) {
  const md = estado.mando, vivos = new Set(estado.mil.unidades.filter(tropaPropia).map((u) => u.id));
  MD.limpiar(md, (id) => vivos.has(id));
  for (const u of estado.mil.unidades) if (u.bando === 'rey') { delete u.fa; delete u.fd; delete u.fv; }
  for (const c of md.companias) {
    const ef = MD.efecto(c);
    for (const u of miembrosDe(c)) { u.fa = ef.ataque; u.fd = ef.defensa; u.fv = ef.vel; }
  }
  escoltaT -= dt;
  if (escoltaT <= 0) {
    escoltaT = 0.8;
    const r = estado.rey;
    for (const c of md.companias) if (c.escolta && c.miembros.length) {
      // la escolta forma detrás del Rey, mirando hacia donde va
      const us = miembrosDe(c), ce = centroDe(us), ang = MD.rumbo(ce, r, c.ang), d = 2 + Math.sqrt(us.length) * 0.6;
      if (!c.destino || Math.hypot(c.destino.x - (r.x - Math.cos(ang) * d), c.destino.y - (r.y - Math.sin(ang) * d)) > 1.5) formar(c, r.x - Math.cos(ang) * d, r.y - Math.sin(ang) * d, ang);
    }
  }
}
/** Pone a la compañía en formación con el centro en (x, y): a cada puesto va el soldado libre más cercano. */
function formar(c: MD.Compania, x: number, y: number, ang?: number) {
  const us = miembrosDe(c);
  if (!us.length) return 0;
  const ce = centroDe(us);
  c.ang = ang ?? MD.rumbo(ce, { x, y }, c.ang);
  c.destino = { x, y };
  // los de cuerpo a cuerpo delante y los tiradores detrás: en la lista, primero los que no disparan
  const orden = [...us].sort((a, b) => +!!C.DEFU[a.tipo].distancia - +!!C.DEFU[b.tipo].distancia);
  const puestos = MD.posiciones(c.formacion, orden.length, x, y, c.ang, c.formacion === 'dispersa' ? 1.2 : 1.15);
  const libres = new Set(orden);
  for (let i = 0; i < puestos.length; i++) {
    const [px, py] = puestos[i];
    // primero se respeta «delante los de cuerpo a cuerpo»; entre los del mismo tipo, el más cercano
    const quiere = !!C.DEFU[orden[i].tipo].distancia;
    let mejor: Unidad | null = null, md = Infinity;
    for (const u of libres) { if (!!C.DEFU[u.tipo].distancia !== quiere) continue; const d = Math.hypot(u.x - px, u.y - py); if (d < md) { md = d; mejor = u; } }
    if (!mejor) mejor = [...libres][0];
    libres.delete(mejor);
    mejor.orden = transitable(px, py) ? { x: px, y: py } : { x, y };
    delete mejor.foco; delete mejor.ruta;
  }
  return us.length;
}
function destinoCompania(p: { x: number; y: number }) {
  const c = estado.mando.companias.find((x) => x.id === moviendoCompania);
  moviendoCompania = null;
  if (!c) return;
  const malo = C.enemigoEn(estado.mil, p.x, p.y);
  c.escolta = false;
  if (malo) { C.ordenarAtacar(estado.mil, c.miembros, malo.id); avisar(`⚔ ${c.nombre}: ¡a por él!`, 'bien'); }
  else { const n = formar(c, p.x, p.y); avisar(`🚩 ${MD.rango(c.rango).nombre} ${c.oficial}: «¡${c.nombre}, en ${MD.FORMACIONES[c.formacion].nombre.toLowerCase()}, adelante!» (${n} soldados)`, 'bien'); }
  marcaOrden = { x: p.x, y: p.y, hasta: performance.now() + 1200, ataque: !!malo };
  A.sonar('objetivo', 0.5); firmaMando = ''; guardar();
}
/** Banderín de cada compañía sobre su oficial, destino marcado y, al elegir destino, la formación fantasma bajo el ratón. */
function dibujarMando() {
  const s = cam.s;
  if (s < 5) return;
  estado.mando.companias.forEach((c, ci) => {
    const us = miembrosDe(c);
    if (!us.length) return;
    const of = us[0], [x, y] = aPantalla(cam, of.x, of.y), col = IN.COLOR_COMPANIA[ci % IN.COLOR_COMPANIA.length];
    const k = s / TS, ondea = Math.sin(performance.now() / 250 + ci) * k;
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(Math.round(x + 5 * k), Math.round(y - 24 * k), Math.max(1, Math.round(k)), Math.round(20 * k));
    ctx.fillStyle = col; ctx.fillRect(Math.round(x + 6 * k), Math.round(y - 24 * k + ondea * 0.3), Math.round(8 * k), Math.round(5 * k));
    const ins = IN.insignia(c.rango, 1);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(ins, Math.round(x + 6 * k), Math.round(y - 32 * k), Math.round(8 * k), Math.round(8 * k));
    if (c.destino && !c.escolta && us.some((u) => u.orden && Math.hypot(u.x - u.orden.x, u.y - u.orden.y) > 1)) {
      const [dx, dy] = aPantalla(cam, c.destino.x, c.destino.y);
      ctx.strokeStyle = col; ctx.globalAlpha = 0.5; ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.lineWidth = Math.max(1, dpr);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(dx, dy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      ctx.fillStyle = col; ctx.fillRect(Math.round(dx), Math.round(dy - 12 * k), Math.round(6 * k), Math.round(4 * k));
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(Math.round(dx), Math.round(dy - 12 * k), Math.max(1, Math.round(k)), Math.round(12 * k));
    }
  });
  const c = estado.mando.companias.find((x) => x.id === moviendoCompania), r = casillaRaton();
  if (c && r) {
    const us = miembrosDe(c), ce = centroDe(us), p = { x: r.x + 0.5, y: r.y + 0.5 };
    const pts = MD.posiciones(c.formacion, us.length, p.x, p.y, MD.rumbo(ce, p, c.ang), 1.15);
    ctx.fillStyle = 'rgba(255,230,120,0.55)';
    for (const [px, py] of pts) { const [sx, sy] = aPantalla(cam, px, py); ctx.beginPath(); ctx.ellipse(sx, sy, s * 0.28, s * 0.14, 0, 0, Math.PI * 2); ctx.fill(); }
  }
}
function abrirMando() { if (!estado.ciudad) return avisar('Funda tu ciudad para tener un ejército con oficiales.'); firmaMando = ''; pintarMando(); $('dlg-mando').hidden = false; A.sonar('menu-abrir'); }
const tieneEd = (t: 'cuartel' | 'academia' | 'puerto') => estado.eco.edificios.some((b) => b.tipo === t && E.activo(b));
function pintarMando() {
  const md = estado.mando, c = estado.ciudad, oro = estado.eco.rec.oro;
  const libres = estado.mil.unidades.filter((u) => tropaPropia(u) && !MD.companiaDe(md, u.id)).length;
  const firma = JSON.stringify([md, libres, Math.floor(oro / 20), selTropas.size, c?.nivel]);
  if (firma === firmaMando) return;
  firmaMando = firma;
  const img = (cv: HTMLCanvasElement, cls = '') => `<img class="${cls}" src="${cv.toDataURL()}" alt="">`;
  const comps = md.companias.map((cp, ci) => {
    const r = MD.rango(cp.rango), ef = MD.efecto(cp), n = miembrosDe(cp).length, sig = MD.siguiente(cp.rango);
    const forms = MD.ORDEN_FORMACIONES.map((f) => {
      const ok = r.formaciones.includes(f), fm = MD.FORMACIONES[f];
      return `<button class="form${cp.formacion === f ? ' activa' : ''}" ${ok ? '' : 'disabled'} data-form="${f}" data-comp="${cp.id}" title="${fm.nombre}: ${fm.desc}${ok ? '' : ' (un oficial de más rango la conoce)'}">${img(IN.diagrama(f, 2))}<small>${fm.nombre}</small></button>`;
    }).join('');
    return `<div class="compania" style="--col:${IN.COLOR_COMPANIA[ci % IN.COLOR_COMPANIA.length]}">
      <div class="cp-cab">${img(IN.insignia(cp.rango, 3), 'ins')}<div><b>${cp.nombre}</b><br><small>${r.nombre} ${cp.oficial} · ${n}/${r.mando} soldados · ataque ×${ef.ataque.toFixed(2)} · defensa ×${ef.defensa.toFixed(2)}${ef.vel !== 1 ? ` · marcha ×${ef.vel.toFixed(2)}` : ''}${cp.escolta ? ' · <i>escolta al Rey</i>' : ''}</small></div></div>
      <div class="formas">${forms}</div>
      <div class="fila cp-acc">
        <button class="mini primario" data-mover="${cp.id}" ${n ? '' : 'disabled'}>Mover a…</button>
        <button class="mini" data-escolta="${cp.id}" ${n ? '' : 'disabled'}>${cp.escolta ? 'Dejar de escoltar' : 'Escoltar al Rey'}</button>
        <button class="mini" data-libre="${cp.id}">Romper filas</button>
        <button class="mini" data-reclutar="${cp.id}" ${libres && n < r.mando ? '' : 'disabled'} title="Suma tropas sin compañía hasta llenarla">Reclutar (+${Math.min(libres, r.mando - n)})</button>
        ${sig ? `<button class="mini" data-ascender="${cp.id}" ${MD.motivoNoNombrar({ ...sig, coste: { oro: sig.coste.oro - r.coste.oro } }, c?.nivel ?? 1, tieneEd, oro) ? 'disabled' : ''} title="${sig.nombre}: manda ${sig.mando}, +${Math.round(sig.bono * 100)} %, ${sig.formaciones.length} formaciones">Ascender a ${sig.nombre} (${sig.coste.oro - r.coste.oro} oro)</button>` : ''}
        <button class="mini" data-disolver="${cp.id}">Disolver</button>
      </div></div>`;
  }).join('');
  const rangos = MD.RANGOS.map((r) => {
    const no = MD.motivoNoNombrar(r, c?.nivel ?? 1, tieneEd, oro);
    const coste = `${r.coste.oro} oro${r.coste.comida ? ` · ${r.coste.comida} comida` : ''}${r.coste.hierro ? ` · ${r.coste.hierro} hierro` : ''}`;
    return `<button class="rango" data-nombrar="${r.id}" ${no ? 'disabled' : ''} title="${r.desc}${no ? `\n🔒 ${no}` : ''}">${img(IN.insignia(r.id, 3), 'ins')}<b>${r.nombre}</b><small>manda ${r.mando} · +${Math.round(r.bono * 100)} %<br>${coste}</small>${no ? `<small class="mal">${no}</small>` : ''}</button>`;
  }).join('');
  $('mando-cuerpo').innerHTML = `<p class="dato">Tropas sin compañía: <b>${libres}</b>${selTropas.size ? ` · seleccionadas en modo táctico: <b>${selTropas.size}</b> (el nuevo oficial manda a esas)` : ''}. Elige un oficial: se queda con las tropas más cercanas al Rey que no tengan compañía.</p>
    <h3>Nombrar oficial</h3><div class="rangos">${rangos}</div>
    <h3>Compañías</h3>${comps || '<p class="nota">Aún no tienes compañías. Nombra un sargento para empezar.</p>'}`;
}
$('dlg-mando').addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('button');
  if (!t || (t as HTMLButtonElement).disabled) return;
  const md = estado.mando, cp = (k: string) => md.companias.find((x) => x.id === +t.dataset[k]!)!;
  if (t.dataset.nombrar) {
    const r = MD.rango(t.dataset.nombrar as MD.IdRango), no = MD.motivoNoNombrar(r, estado.ciudad?.nivel ?? 1, tieneEd, estado.eco.rec.oro);
    if (no) return avisar(no, 'mal');
    if ((r.coste.comida ?? 0) > estado.eco.rec.comida || (r.coste.hierro ?? 0) > estado.eco.rec.hierro) return avisar(`Te falta ${(r.coste.comida ?? 0) > estado.eco.rec.comida ? 'comida' : 'hierro'}.`, 'mal');
    const rey = estado.rey;
    const ids = selTropas.size ? [...selTropas] : estado.mil.unidades.filter((u) => tropaPropia(u) && !MD.companiaDe(md, u.id)).sort((a, b) => Math.hypot(a.x - rey.x, a.y - rey.y) - Math.hypot(b.x - rey.x, b.y - rey.y)).map((u) => u.id);
    if (!ids.length) return avisar('No hay tropas libres: entrena soldados en el cuartel o rompe filas de otra compañía.', 'mal');
    estado.eco.rec.oro -= r.coste.oro; estado.eco.rec.comida -= r.coste.comida ?? 0; estado.eco.rec.hierro -= r.coste.hierro ?? 0;
    const nueva = MD.crear(md, r.id, ids);
    const ce = centroDe(miembrosDe(nueva)); formar(nueva, ce.x, ce.y, -Math.PI / 2);
    avisar(`⚜ ${r.nombre} ${nueva.oficial} toma el mando de ${nueva.nombre} (${nueva.miembros.length} soldados).`, 'bien');
    A.tintineo('subir'); JG.confeti(ce.x, ce.y - 1, 20);
  } else if (t.dataset.form) {
    const c = cp('comp'); c.formacion = t.dataset.form as MD.IdFormacion;
    if (c.destino) formar(c, c.destino.x, c.destino.y, c.ang);
    A.sonar('clic', 0.6);
  } else if (t.dataset.mover) {
    moviendoCompania = +t.dataset.mover; $('dlg-mando').hidden = true;
    avisar('🚩 Haz clic en el mapa donde quieras a la compañía (sobre un enemigo = atacarlo). Clic derecho o Esc = cancelar.');
  } else if (t.dataset.escolta) {
    const c = cp('escolta'); c.escolta = !c.escolta; if (!c.escolta) { C.quitarOrdenes(estado.mil, c.miembros); delete c.destino; } escoltaT = 0;
  } else if (t.dataset.libre) {
    const c = cp('libre'); c.escolta = false; delete c.destino; C.quitarOrdenes(estado.mil, c.miembros); avisar(`${c.nombre} rompe filas: vuelven a seguir al Rey.`);
  } else if (t.dataset.reclutar) {
    const c = cp('reclutar'), r = MD.rango(c.rango), rey = estado.rey;
    const nuevos = estado.mil.unidades.filter((u) => tropaPropia(u) && !MD.companiaDe(md, u.id)).sort((a, b) => Math.hypot(a.x - rey.x, a.y - rey.y) - Math.hypot(b.x - rey.x, b.y - rey.y)).slice(0, r.mando - c.miembros.length);
    c.miembros.push(...nuevos.map((u) => u.id));
    if (c.destino) formar(c, c.destino.x, c.destino.y, c.ang);
  } else if (t.dataset.ascender) {
    const c = cp('ascender'), sig = MD.siguiente(c.rango)!, r = MD.rango(c.rango), precio = sig.coste.oro - r.coste.oro;
    const no = MD.motivoNoNombrar({ ...sig, coste: { oro: precio } }, estado.ciudad?.nivel ?? 1, tieneEd, estado.eco.rec.oro);
    if (no) return avisar(no, 'mal');
    estado.eco.rec.oro -= precio; MD.ascender(c, sig.id);
    avisar(`⭐ ${c.oficial} asciende a ${sig.nombre}: ya manda ${sig.mando} soldados y conoce ${sig.formaciones.length} formaciones.`, 'bien'); A.tintineo('subir');
  } else if (t.dataset.disolver) {
    const c = cp('disolver'); C.quitarOrdenes(estado.mil, c.miembros); md.companias = md.companias.filter((x) => x !== c);
    avisar(`${c.nombre} se disuelve. ${c.oficial} vuelve a casa.`);
  } else return;
  firmaMando = ''; pintarMando(); guardar();
});

// ---------------- v0.40: modo táctico ----------------
let tactico = false;
const selTropas = new Set<number>();
let cajaSel: { x0: number; y0: number; x1: number; y1: number } | null = null;
let marcaOrden: { x: number; y: number; hasta: number; ataque: boolean } | null = null;
function alternarTactico(si = !tactico) {
  if (si && !estado.mil.unidades.some((u) => u.bando === 'rey' && u.vida > 0)) { avisar('No tienes tropas a las que dar órdenes.'); return; }
  tactico = si;
  if (!si) { selTropas.clear(); cajaSel = null; }
  avisar(si ? '⚔ Modo táctico: clic en tus tropas o arrastra un recuadro para elegirlas; luego clic donde ir o en un enemigo. G = que vuelvan contigo. Z/Esc = salir.' : 'Modo táctico desactivado');
  pintarEjercito(true);
}
/** Clic del modo táctico: elige tropas (con Mayús. añade) o, si ya hay elegidas, les manda ir o atacar. */
function ordenTactica(p: { x: number; y: number } | null, puedeElegir: boolean, anadir = false) {
  if (!p) return;
  const m = estado.mil;
  for (const id of [...selTropas]) if (!m.unidades.some((u) => u.id === id && u.vida > 0)) selTropas.delete(id);
  const propia = puedeElegir ? C.tropaEn(m, p.x, p.y) : null;
  if (propia) {
    if (!anadir && !selTropas.has(propia.id)) selTropas.clear();
    if (anadir && selTropas.has(propia.id)) selTropas.delete(propia.id); else selTropas.add(propia.id);
    A.sonar('clic', 0.5);
    return;
  }
  if (!selTropas.size) { avisar('Primero elige tropas: clic sobre ellas o arrastra un recuadro.'); return; }
  const ids = [...selTropas], malo = C.enemigoEn(m, p.x, p.y);
  if (malo) { C.ordenarAtacar(m, ids, malo.id); avisar(`⚔ ¡A por él! ${ids.length} tropa${ids.length > 1 ? 's' : ''} atacan`); }
  else { C.ordenarMover(m, ids, p.x, p.y); avisar(`🚩 ${ids.length} tropa${ids.length > 1 ? 's' : ''} van a esa posición y la defienden`); }
  marcaOrden = { x: malo ? malo.x : p.x, y: malo ? malo.y : p.y, hasta: performance.now() + 1200, ataque: !!malo };
  A.sonar('objetivo', 0.4);
  pintarEjercito(true);
}
/** Recuadro de selección, marca de la última orden y banderines de las posiciones ordenadas. */
function dibujarTactica() {
  dibujarMando();
  if (!tactico && !marcaOrden) return;
  const s = cam.s;
  if (tactico) for (const u of estado.mil.unidades) {
    if (!u.orden || !selTropas.has(u.id)) continue;
    const [x, y] = aPantalla(cam, u.orden.x, u.orden.y);
    ctx.strokeStyle = 'rgba(255,230,120,0.55)'; ctx.lineWidth = Math.max(1, dpr);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.6); ctx.stroke();
    ctx.fillStyle = 'rgba(255,214,90,0.8)'; ctx.fillRect(x, y - s * 0.6, s * 0.3, s * 0.18);
  }
  if (marcaOrden) {
    const t = (marcaOrden.hasta - performance.now()) / 1200;
    if (t <= 0) marcaOrden = null;
    else {
      const [x, y] = aPantalla(cam, marcaOrden.x, marcaOrden.y);
      ctx.strokeStyle = marcaOrden.ataque ? `rgba(255,70,50,${t})` : `rgba(120,230,110,${t})`;
      ctx.lineWidth = 2 * dpr;
      ctx.beginPath(); ctx.ellipse(x, y, s * (0.4 + (1 - t) * 0.6), s * (0.2 + (1 - t) * 0.3), 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (cajaSel) {
    const x = Math.min(cajaSel.x0, cajaSel.x1) * dpr, y = Math.min(cajaSel.y0, cajaSel.y1) * dpr;
    const w = Math.abs(cajaSel.x1 - cajaSel.x0) * dpr, h = Math.abs(cajaSel.y1 - cajaSel.y0) * dpr;
    ctx.fillStyle = 'rgba(255,230,120,0.12)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255,230,120,0.9)'; ctx.lineWidth = dpr; ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  }
}

function cambiarOrden() {
  if (!estado.ciudad && estado.mil.unidades.every((u) => u.bando !== 'rey')) return;
  if (estado.mil.unidades.some((u) => u.orden)) {
    C.quitarOrdenes(estado.mil);
    avisar(estado.mil.orden === 'seguir' ? 'Órdenes anuladas: el ejército vuelve a seguir al Rey' : 'Órdenes anuladas: el ejército vuelve a defender la ciudad');
    pintarEjercito(true);
    return;
  }
  estado.mil.orden = estado.mil.orden === 'seguir' ? 'defender' : 'seguir';
  avisar(estado.mil.orden === 'seguir' ? 'El ejército sigue al Rey' : 'El ejército defiende la ciudad');
  pintarEjercito(true);
}

/** Biblioteca: la era actual y cómo pasar a la siguiente. */
const MAQUINAS = new Set<TipoU>(['automata', 'tanque', 'dirigible', 'dragon', 'ariete', 'catapulta', 'artilleria', 'mecha', 'ornitoptero', 'coche_blindado', 'submarino', 'fortaleza', 'obus', 'lanzallamas_vapor', 'tanque_ligero', 'tanque_pesado', 'globo_bombas', 'zepelin_cazador', 'zepelin_bombardero', 'acorazado_celeste', 'patrulla', 'corbeta', 'transporte', 'fragata_guerra', 'crucero', 'portazepelines', 'acorazado', 'leviatan_eter']);
function panelTecnologia() {
  const eco = estado.eco, s = TC.inv(eco), era = E.eraDe(eco);
  const act = s.actual ? `<div class="dato">Investigando <b>${TC.TEC[s.actual.id].nombre}</b> · faltan ${Math.ceil(s.actual.t)} s</div><div class="progreso"><div style="width:${Math.round((1 - s.actual.t / TC.TEC[s.actual.id].tiempo) * 100)}%"></div></div>` : '<div class="dato">Elige un avance para investigar (uno cada vez; con la Biblioteca a más nivel, más rápido).</div>';
  const col = (r: TC.Rama) => TC.ORDEN_TEC.filter((id) => TC.TEC[id].rama === r).map((id) => {
    const d = TC.TEC[id], hecho = s.hechas.includes(id), no = TC.motivoNoInvestigar(eco, id, era, true), puede = !no && E.puedePagar(eco, d.coste);
    return `<button class="tec ${hecho ? 'hecha' : s.actual?.id === id ? 'actual' : no ? 'bloq' : ''}" data-acc="investigar" data-tec="${id}" data-test="tec-${id}" title="${esc(d.desc)}" ${puede ? '' : 'disabled'}>
      <b>${hecho ? '✓ ' : ''}${d.nombre}</b><small>${esc(d.desc)}</small><small>${hecho ? 'Investigado' : s.actual?.id === id ? 'Investigando…' : no && !/Ya estás/.test(no) ? '🔒 ' + esc(no) : costeHtml(d.coste) + ` · ${d.tiempo} s`}</small></button>`;
  }).join('');
  return `<h3 class="tec-titulo">🔬 Árbol tecnológico</h3><div class="fila"><button class="primario" data-acc="arbol">🌳 Abrir el árbol completo</button></div>${act}<div class="arbol-tec">${TC.RAMAS.map((r) => `<div class="rama"><div class="rama-t">${r.icono} ${r.nombre}</div>${col(r.id)}</div>`).join('')}</div>`;
}
function panelBiblioteca() {
  const eco = estado.eco, c = estado.ciudad!, n = E.eraDe(eco), sig = E.ERAS[n];
  const eras = E.ERAS.map((e, i) => `<div class="era-paso ${i + 1 < n ? 'hecha' : i + 1 === n ? 'actual' : ''}"><b>${i + 1}</b><span>${e.nombre}</span></div>`).join('');
  if (!sig) return `<div class="eras">${eras}</div><p class="sub">Has llegado a la última era. ¡Construye el Gran Reloj!</p>`;
  const no = E.motivoNoEra(eco, c);
  const nuevos = E.ORDEN_ED.filter((t) => E.DEF[t].era === n + 1).map((t) => E.DEF[t].nombre).concat(C.ENTRENABLES.filter((t) => C.DEFU[t].era === n + 1).map((t) => C.DEFU[t].nombre));
  return `<div class="eras">${eras}</div>
    <div class="dato">Siguiente: <b>${sig.nombre}</b> — ${sig.lema}</div>
    <div class="dato">Desbloquea: <b>${nuevos.join(', ')}</b></div>
    <div class="dato">Requisitos: castillo nivel ${sig.castillo}${sig.requiere ? ` y ${E.DEF[sig.requiere].nombre.toLowerCase()}` : ''}</div>
    <p class="sub">Ojo: las hordas de cada era son más grandes y traen enemigos nuevos.</p>
    <div class="acciones"><button data-acc="avanzar-era" data-test="avanzar-era" class="primario" ${no ? `disabled title="${esc(no)}"` : ''}>Avanzar a la ${sig.nombre}</button><div class="costes">${costeHtml(sig.coste)}</div>${no ? `<div class="dato" style="color:#ffcf9a">${no}</div>` : ''}</div>`;
}
/** v0.99.21: armas y armaduras para TODO el ejército (se forjan una vez y se equipan). */
function panelArsenal() {
  const eco = estado.eco, a = AX.arsenal(eco), era = E.eraDe(eco);
  const boton = (id: string) => {
    const d = AX.defPieza(id)!, hecha = a.forjadas.includes(id), puesta = a.arma === id || a.armadura === id, no = hecha ? null : AX.motivoNoForjar(eco, id, era, (c) => E.puedePagar(eco, c as E.Coste));
    if (!hecha && d.era > era + 1) return '';
    return `<button class="tec ${puesta ? 'hecha' : no ? 'bloq' : ''}" data-acc="arsenal" data-v="${id}" data-test="ars-${id}" ${puesta || (no && !hecha) ? 'disabled' : ''} title="${esc(no ?? '')}"><b>${puesta ? '✓ ' : ''}${d.icono} ${d.nombre}</b><small>${esc(d.desc)}</small><small>${puesta ? 'Equipada' : hecha ? 'Forjada · pulsa para equipar' : no === 'Faltan recursos' || !no ? costeHtml(d.coste as E.Coste) : no}</small></button>`;
  };
  return `<h3 class="tec-titulo">⚒ Arsenal del ejército</h3><p class="sub">Forja una vez y equipa a todas tus tropas. Arma: ${a.arma ? AX.ARMAS[a.arma].nombre : 'la de siempre'} · Armadura: ${a.armadura ? AX.ARMADURAS[a.armadura].nombre : 'la de siempre'}.</p>
    <div class="arbol-tec"><div class="rama"><div class="rama-t">⚔ Armas</div>${AX.ORDEN_ARMAS.map(boton).join('')}</div><div class="rama"><div class="rama-t">🛡 Armaduras</div>${AX.ORDEN_ARMADURAS.map(boton).join('')}</div></div>`;
}
function forjarArsenal(id: string) {
  const eco = estado.eco, a = AX.arsenal(eco), d = AX.defPieza(id);
  if (!d) return;
  if (!a.forjadas.includes(id)) {
    const no = AX.motivoNoForjar(eco, id, E.eraDe(eco), (c) => E.puedePagar(eco, c as E.Coste));
    if (no) return avisar(no, 'mal');
    E.pagar(eco, d.coste as E.Coste); a.forjadas.push(id); A.sonar('construir');
    avisar(`⚒ Forjas ${d.nombre} para todo el ejército.`, 'bien');
  }
  AX.equipar(eco, id); guardar();
}
/** v0.99.60: barcos de guerra que ya tienes (atracados, navegando o en la cola). */
const barcosGuerra = () => { const m = estado.mil; return (m.flota?.length ?? 0) + m.unidades.filter((u) => u.bando === 'rey' && ARD.esBarco(u.tipo)).length + m.cola.filter((q) => ARD.esBarco(q.tipo)).length; };
/** v0.99.60: por qué no se puede botar ese barco (null = se puede). */
function motivoBarco(t: ARD.TipoBarco) {
  const eco = estado.eco;
  return ARD.motivoNo(t, { astillero: eco.edificios.some((b) => b.tipo === 'astillero' && b.obra <= 0), amarresLibres: ARD.amarres(eco.muelles?.length ?? 0) - barcosGuerra(), saberes: eco.saberes ?? {}, mat: eco.confin?.mat ?? {}, era: E.eraDe(eco), eraBarco: C.DEFU[t].era ?? 1 });
}
/** v0.99.60: el panel del astillero: la flota y los muelles. */
function panelAstillero() {
  const m = estado.mil, am = ARD.amarres(estado.eco.muelles?.length ?? 0), fl = (m.flota ?? []).map((u) => u.tipo);
  const lista = fl.length ? fl.map((t) => C.DEFU[t].nombre).join(', ') : 'ninguno';
  return `<div class="dato">⚓ Amarres: <b>${barcosGuerra()}</b> de ${am} (traza <b>Muelles</b> sobre el agua: ${ARD.CASILLAS_AMARRE} casillas por barco)</div>
    <div class="dato">Flota atracada: ${lista}${fl.length ? ` · llevan ${ARD.plazasTropas(fl)} tropas${ARD.llevaVehiculos(fl) ? ' y máquinas' : ' (sin máquinas: hace falta un transporte)'}${ARD.zepelines(fl) ? ` · ${ARD.zepelines(fl)} zepelines` : ''}` : ''}</div>
    <div class="dato"><small>Tier 1 → toma islas del Poniente · Tier 2 (pide ${ARD.SABERES_TIER2} saberes de islas) → brecha en las Tierras Reinadas · Tier 3 (pide materiales de las Reinadas) → hegemonía en el mar. La flota zarpa con el Rey y vuelve a puerto a repararse.</small></div>
    <div class="dato"><small>💥 <b>Bombardeo</b>: desde el agua tus barcos disparan salvas (alcance ${ARD.ALCANCE_BOMBARDEO}) a la guarnición de las ciudades costeras de las Tierras Reinadas; el tier 3 pega casi 5 veces más que el tier 1. 🏝 <b>Puerto avanzado</b>: junto a una isla conquistada la flota se repara sin volver. ☠ <b>Corsarios</b>: con ${ARD.MIN_MUELLES_ASALTO}+ muelles vendrán a quemarlos; los barcos atracados los rechazan (cada muelle aguanta ${ARD.vidaMuelle(E.eraDe(estado.eco))} en esta era).</small></div>`;
}
function panelCuartel(edificio: 'cuartel' | 'hangar' | 'taller' | 'garaje' | 'puerto' | 'astillero' = 'cuartel') {
  const m = estado.mil, era = E.eraDe(estado.eco);
  const cola = m.cola.length ? `<div class="dato">En cola: <b>${m.cola.map((q) => C.DEFU[q.tipo].nombre).join(', ')}</b></div><div class="progreso"><div style="width:${Math.round((1 - m.cola[0].t / (C.DEFU[m.cola[0].tipo].entreno ?? 8)) * 100)}%"></div></div>` : '';
  const lista = C.ENTRENABLES.filter((t) => (C.DEFU[t].en ?? 'cuartel') === edificio && (C.DEFU[t].era ?? 1) <= era + 1 && (!ASC.esPolar(t) || estado.z4.vuelo)); // v0.99.150: las polares, con el vuelo polar
  return `<div class="tropas">${lista.map((t) => {
    const d = C.DEFU[t], sinCriadero = C.NECESITA_CRIADERO.has(t) && !estado.eco.edificios.some((b) => b.tipo === 'criadero' && b.obra <= 0), sinTec = !!d.tec && !TC.tiene(estado.eco, d.tec), noBarco = ARD.esBarco(t) && (d.era ?? 1) <= era ? motivoBarco(t) : null, bloq = (d.era ?? 1) > era || sinCriadero || sinTec || !!noBarco;
    return `<button class="tropa ${bloq ? 'bloq' : ''}" data-acc="entrenar" data-u="${t}" data-test="entrenar-${t}" title="${d.desc}" ${!bloq && E.puedePagar(estado.eco, d.coste!) ? '' : 'disabled'}>
      <img src="${spriteU[t][0].toDataURL()}" alt=""><span><b>${d.nombre}</b><small>${t in AX.TROPAS_NUEVAS ? `${AX.ESPECIALIDADES[AX.especialidadDe(t)].icono} ${AX.ESPECIALIDADES[AX.especialidadDe(t)].nombre} · ` : ''}Vida ${d.vida} · Ataque ${d.ataque}${d.distancia ? ' · a distancia' : ''}${d.vuela && !ARD.esBarco(t) ? ' · vuela' : ARD.esBarco(t) ? ` · ${ARD.BARCOS[t].clase} · tier ${ARD.BARCOS[t].tier}` : ''}${d.pvp ? ` · asalto ×${d.pvp}` : ''}</small><small>${noBarco ? `🔒 ${noBarco}` : sinCriadero ? '🔒 Necesitas un criadero' : sinTec && (d.era ?? 1) <= era ? `🔒 Investiga «${TC.TEC[d.tec!].nombre}»` : bloq ? `Llega en la ${E.ERAS[(d.era ?? 1) - 1].nombre}` : costeHtml(d.coste!)}</small></span></button>`;
  }).join('')}</div>${cola}`;
}

let firmaEj = '';
function pintarEjercito(forzar = false) {
  const m = estado.mil;
  const n = m.unidades.filter((u) => u.bando === 'rey').length;
  const vis = !!estado.ciudad || n > 0;
  const box = $('ejercito');
  box.hidden = !vis;
  if (!vis) return;
  const t = Math.max(0, Math.ceil(m.horda.proxima));
  const atacando = m.unidades.some((u) => u.horda);
  const mont = B.montura(estado.establo);
  const fieras = m.unidades.filter((u) => u.bando === 'rey' && u.bestia).length;
  const vets = m.unidades.filter((u) => u.bando === 'rey' && C.rangoDe(u) > 0).length;
  const firma = `${n}${m.orden}${t}${atacando}${Math.ceil(m.rey.vida)}${m.rey.muerto > 0}${m.cola.length}${mont?.id}${fieras}${vets}${Math.round((m.moral ?? 0.6) * 20)}${Math.round((m.suministro ?? 1) * 20)}${m.informes?.length}${m.informes?.[0]?.fin}${m.unidades.some((u) => u.orden)}`;
  if (firma === firmaEj && !forzar) return;
  firmaEj = firma;
  const vida = m.rey.muerto > 0 ? `<span class="caido">Rey caído (${Math.ceil(m.rey.muerto)} s)</span>` : `<span class="barra-vida"><span style="width:${(m.rey.vida / C.vidaRey(m)) * 100}%"></span></span>`;
  const sold = n - fieras;
  box.innerHTML = `<div class="fila-e"><b>Rey</b>${vida}</div>
    ${mont ? `<div class="fila-e"><b>Montura</b><span class="rareza-${mont.rareza}">${mont.nombre} (${B.DEFE[mont.especie].nombre.toLowerCase()}) · M</span></div>` : ''}
    <div class="fila-e"><b>Ejército</b><span>${sold} soldado${sold === 1 ? '' : 's'}${m.cola.length ? ` (+${m.cola.length})` : ''}${fieras ? ` · ${fieras} bestia${fieras === 1 ? '' : 's'}` : ''}</span></div>
    <div class="fila-e"><b>Órdenes</b><span>${m.unidades.some((u) => u.orden) ? 'tácticas' : m.orden === 'seguir' ? 'siguen al Rey' : 'defienden la ciudad'} · G</span></div>
    ${sold ? `<div class="fila-e" title="La moral sube al vencer y baja cuando caen soldados. Alta: pegan más fuerte. Muy baja: los heridos se retiran. Cerca del Rey luchan mejor."><b>Moral</b><span class="barra-vida moral"><span style="width:${Math.round((m.moral ?? C.MORAL_INICIAL) * 100)}%;background:${(m.moral ?? C.MORAL_INICIAL) < 0.3 ? '#d8502a' : (m.moral ?? C.MORAL_INICIAL) > 0.8 ? '#f0c030' : '#7ac850'}"></span></span></div>` : ''}
    ${sold ? `<div class="fila-e" title="Provisiones: se gastan lejos de tu territorio y de tus puestos avanzados (duran ${SU.DURA / 60} min). Sin ellas las tropas pegan menos. En casa se reponen con comida del almacén."><b>Provisiones</b><span class="barra-vida moral"><span style="width:${Math.round((m.suministro ?? 1) * 100)}%;background:${(m.suministro ?? 1) < SU.ESCASEZ ? '#d8502a' : '#c8a050'}"></span></span></div>` : ''}
    ${vets ? `<div class="fila-e" title="Las tropas suben de rango al vencer enemigos: +12 % de ataque y +10 % de vida por rango"><b>Veteranos</b><span>${C.RANGOS.slice(1).map((r, i) => { const k = m.unidades.filter((u) => u.bando === 'rey' && C.rangoDe(u) === i + 1).length; return k ? `${'⭐'.repeat(i + 1)} ${k}` : ''; }).filter(Boolean).join(' · ')}</span></div>` : ''}
    ${m.informes?.length ? `<div class="fila-e"><b>Informes</b><span><a href="#" id="ver-informes">📜 ${m.informes.length} · P</a></span></div>` : ''}`;
  $('ver-informes')?.addEventListener('click', (e) => { e.preventDefault(); abrirInformes(); });
  pintarHorda(t, atacando);
  actualizarBotones();
}

// ---------------- v0.41: informes de batalla ----------------
const listaBajas = (r: Record<string, number>) => Object.entries(r).map(([t, k]) => `${k} ${(C.DEFU[t as TipoU]?.nombre ?? t).toLowerCase()}`).join(', ');
function resumenInforme(i: C.Informe) {
  const nv = Object.values(i.vencidos).reduce((a, k) => a + k, 0), nc = Object.values(i.caidos).reduce((a, k) => a + k, 0);
  const t = i.resultado === 'victoria' ? '¡Victoria!' : i.resultado === 'derrota' ? 'Derrota' : 'Escaramuza';
  return `${t} ${nv} enemigo${nv === 1 ? '' : 's'} vencido${nv === 1 ? '' : 's'}, ${nc} baja${nc === 1 ? '' : 's'} propia${nc === 1 ? '' : 's'}${i.ascensos ? `, ${i.ascensos} ascenso${i.ascensos === 1 ? '' : 's'}` : ''}`;
}
function abrirInformes() {
  const l = estado.mil.informes ?? [];
  const hace = (ms: number) => { const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? 'ahora mismo' : m < 60 ? `hace ${m} min` : `hace ${Math.round(m / 60)} h`; };
  $('informes-cuerpo').innerHTML = l.length ? l.map((i) => `<div class="dato"><b>${i.resultado === 'victoria' ? '🏆' : i.resultado === 'derrota' ? '💀' : '⚔'} ${resumenInforme(i)}</b><br>
    <small>${hace(i.fin)} · duró ${Math.max(1, Math.round((i.fin - i.inicio) / 1000))} s · cerca de (${Math.round(i.x)}, ${Math.round(i.y)}) · moral más baja: ${Math.round(i.moralMin * 100)} %</small>
    ${Object.keys(i.vencidos).length ? `<br>⚔ Vencidos: ${esc(listaBajas(i.vencidos))}` : ''}${Object.keys(i.caidos).length ? `<br>✝ Caídos: ${esc(listaBajas(i.caidos))}` : ''}</div>`).join('')
    : '<p class="sub">Todavía no has librado ninguna batalla. Cuando tus tropas peleen, aquí quedará lo que pasó.</p>';
  $('dlg-informes').hidden = false;
  A.sonar('menu-abrir');
}
$('b-cerrar-informes').onclick = () => { $('dlg-informes').hidden = true; };

/** v0.99.8: ¿llega un enemigo a pie desde fuera hasta el castillo sin cruzar murallas? Se mira cada pocos segundos. */
let defensaT = 0, defensaCache = { cerrada: false, fosos: 0, torres: 0, nivel: 0 };
function estadoDefensa() {
  const c = estado.ciudad;
  if (!c || performance.now() - defensaT < 6000) return defensaCache;
  defensaT = performance.now();
  const eco = estado.eco, pisa = (x: number, y: number) => transitable(x, y) && !MU.bloquea(eco, x, y, true);
  let cerrada = !!eco.muros?.length;
  if (cerrada) for (let i = 0; i < 8 && cerrada; i++) {
    const a = (i / 8) * Math.PI * 2, x = c.x + Math.cos(a) * (c.radio + 8), y = c.y + Math.sin(a) * (c.radio + 8);
    if (pisa(x, y) && buscarRuta(x, y, c.x, c.y + 1, pisa, 9000, false)) cerrada = false;
  }
  const fosos = eco.edificios.filter((b) => b.tipo === 'foso' && E.activo(b)).length;
  const torres = eco.edificios.filter((b) => ['torre', 'canon', 'tesla', 'ballesta'].includes(b.tipo) && E.activo(b)).length + (eco.muros ?? []).filter((m) => m.torreon).length;
  defensaCache = { cerrada, fosos, torres, nivel: AS.nivelDefensa(cerrada, fosos, torres) };
  return defensaCache;
}
/** v0.99.19: farolas quemadas por las Polillas de brasa (hasta el amanecer) y apagadas por la Bruma ciega. */
const apagadasHoy = new Set<number>();
const brumasVivas = () => estado.mil.unidades.filter((u) => u.tipo === 'bruma' && u.vida > 0);
function farolaApagada(b: Edificio) {
  if (b.tipo !== 'farola') return false;
  if (apagadasHoy.has(b.id)) return true;
  const r2 = NC.RADIO_BRUMA ** 2;
  return brumasVivas().some((u) => (u.x - b.x - 1) ** 2 + (u.y - b.y - 1) ** 2 <= r2);
}
function farolasEncendidas() {
  if (!esNocheAhora()) return [];
  return estado.eco.edificios.filter((b) => b.tipo === 'farola' && b.obra <= 0 && !farolaApagada(b)).map((b) => ({ id: b.id, x: b.x + 1, y: b.y + 1 }));
}
/** v0.99.11: luces de la ciudad (se recalculan cada 2 s). */
let lucesC: { t: number; l: LU.Luz[]; ilum: (x: number, y: number) => boolean } | null = null;
function lucesCiudad() {
  const ahora = performance.now();
  if (lucesC && ahora - lucesC.t < 2000) return lucesC;
  const eco = estado.eco, l = LU.lucesDe(apagadasHoy.size || brumasVivas().length ? { ...eco, edificios: eco.edificios.filter((b) => !farolaApagada(b)) } : eco, estado.ciudad);
  lucesC = { t: ahora, l, ilum: (x, y) => LU.iluminado(l, x, y) };
  return lucesC;
}
/** Cuenta atrás de la próxima horda, arriba junto a los recursos. */
function pintarHorda(t: number, atacando: boolean) {
  hordaT = atacando ? 0 : t;
  const h = $('horda');
  if (!$('dlg-arbol').hidden) pintarArbol(); // v0.99.10: la investigación avanza con la ventana abierta
  if (!estado.ciudad) return;
  h.className = atacando ? 'ataque' : t < 60 ? 'cerca' : '';
  // v0.99.4: se sabe qué clan viene: así se puede preparar el ejército adecuado
  const era = E.eraDe(estado.eco);
  if (!estado.mil.horda.clan || HO.clanCaido(estado.mil.horda.clan) || !HO.CLANES.some((x) => x.id === estado.mil.horda.clan && x.era <= era)) estado.mil.horda.clan = HO.siguienteClan(era, Math.random);
  const cl = HO.CLANES.find((x) => x.id === estado.mil.horda.clan)!;
  h.title = `Cada pocos minutos llega una horda de saurios a saquear tu ciudad.\nPróxima: clan ${cl.nombre}. ${cl.texto.charAt(0).toUpperCase() + cl.texto.slice(1)}.\n💡 Contra ellos: ${cl.contra}.\n📖 Bestiario de hordas: ${HO.conocidos(estado.cronica)}/100 · racha de defensas perfectas: ${estado.cronica.racha}`;
  const df = estadoDefensa(), colDef = ['#ff8a70', '#ffcf9a', '#d8f0a0', '#9fdc7a'][df.nivel];
  h.title += `\n\n🧱 Defensa: ${AS.TEXTO_DEFENSA[df.nivel]}.\nMuralla ${df.cerrada ? 'cerrada' : 'ABIERTA (entran por el hueco)'} · ${df.fosos} fosos · ${df.torres} torres.\nLos escaladores saltan las murallas (un foso al lado los frena mucho); los globos las cruzan por el aire: derríbalos con torres.`;
  h.innerHTML = (atacando ? '⚔ <b>¡Horda atacando!</b>' : `⚔ Horda en <b>${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</b> <span class="clan-sig">· clan ${cl.nombre}</span>`)
    + ` <span class="def-sig" style="color:${colDef}">🧱 ${AS.CORTO_DEFENSA[df.nivel]}</span>`;
}

function campamentosVisibles() { return memoVista('camp', campamentosVisibles0); }
function campamentosVisibles0() {
  if (cam.s < 1.5) return [];
  const w = cam.W / 2 / cam.s + 4, h = cam.H / 2 / cam.s + 4;
  return C.campamentosEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, transitable)
    .filter((k) => !estado.ciudad || Math.hypot(k.x - estado.ciudad.x, k.y - estado.ciudad.y) > estado.ciudad.radio + 14)
    .filter((k) => (estado.mil.arrasados[k.clave] ?? 0) <= Date.now())
    .concat(campHistoria().filter((k) => Math.abs(k.x - cam.x) < w && Math.abs(k.y - cam.y) < h)); // v0.99.117: campamento de la historia
}
function dibujarCampamento(k: C.Campamento) {
  const s = cam.s;
  const [x, y] = aPantalla(cam, k.x, k.y);
  if (s < 5) {
    ctx.fillStyle = '#2a1c14';
    ctx.fillRect(x - 4 * dpr, y - 4 * dpr, 8 * dpr, 8 * dpr);
    ctx.fillStyle = k.nivel === 3 ? '#ff4a2a' : k.nivel === 2 ? '#ff9a3a' : '#f2c230';
    ctx.fillRect(x - 3 * dpr, y - 3 * dpr, 6 * dpr, 6 * dpr);
    return;
  }
  const kk = s / TS;
  ctx.drawImage(tienda, Math.round(x - 20 * kk), Math.round(y + 0.6 * s - 28 * kk), Math.round(40 * kk), Math.round(28 * kk));
  const llama = Math.floor(performance.now() / 150) % 2;
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - 3 * kk, y + 1.4 * s - 2 * kk, 6 * kk, 2 * kk);
  ctx.fillStyle = llama ? '#ffb347' : '#e0562a';
  ctx.fillRect(x - 2 * kk, y + 1.4 * s - 6 * kk, 4 * kk, 4 * kk);
  ctx.fillStyle = '#f2e45c';
  ctx.fillRect(x - 1 * kk, y + 1.4 * s - (llama ? 7 : 5) * kk, 2 * kk, 2 * kk);
  if (!k.clave.startsWith('hist:')) rotulo(`Campamento saurio · ${'I'.repeat(k.nivel)}`, x, y - 1.6 * s, 12, '#ffb4a0');
}

/** v0.99.4: dibujo de un enemigo de clan = el saurio base teñido con el color del clan y su pintura de guerra. */
const cacheClan = new Map<string, HTMLCanvasElement>();
function spriteClan(tipo: C.TipoU, v: HO.Variante, fr: number): HTMLCanvasElement {
  const key = `${tipo}:${v.clan.id}:${fr}`;
  let c = cacheClan.get(key);
  if (c) return c;
  const base = spriteU[tipo][fr];
  c = document.createElement('canvas'); c.width = base.width; c.height = base.height;
  const g = c.getContext('2d')!;
  g.drawImage(base, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = 0.5; g.fillStyle = v.clan.color; g.fillRect(0, 0, c.width, c.height);
  // pintura de guerra: una franja del color de adorno a la altura de la cabeza
  g.globalAlpha = 0.85; g.fillStyle = v.clan.adorno; g.fillRect(0, Math.round(c.height * 0.3), c.width, Math.max(1, Math.round(c.height * 0.06)));
  cacheClan.set(key, c);
  return c;
}
function dibujarUnidad(u: Unidad) {
  const s = cam.s;
  const [x, y] = aPantalla(cam, u.x, u.y);
  if (x < -60 || y < -60 || x > cam.W + 60 || y > cam.H + 60) return;
  const d = C.DEFU[u.tipo];
  if (s < 5) {
    ctx.fillStyle = u.bando === 'rey' ? '#ffffff' : u.bando === 'salvaje' ? '#ffb347' : '#ff4a2a';
    ctx.fillRect(x - 2 * dpr, y - 2 * dpr, 4 * dpr, 4 * dpr);
    return;
  }
  if (u.legendario) { const g = ctx.createRadialGradient(x, y - s * 0.4, 0, x, y - s * 0.4, s * 1.1), al = 0.35 + Math.sin(performance.now() / 300 + u.id) * 0.1; g.addColorStop(0, `rgba(190,220,255,${al.toFixed(2)})`); g.addColorStop(1, 'rgba(190,220,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - s * 1.1, y - s * 1.5, s * 2.2, s * 2.2); } // v0.99.27: halo de guardián legendario
  const vh = HO.variante(u.var); // v0.99.4: enemigo de un clan de la horda
  const esc = (u.tipo === 'jefe' ? 1.5 : (ESCALA_BESTIA[u.tipo] ?? 1)) * (vh?.papel.escala ?? 1) * (u.reySaurio ? 2.6 : 1) * (u.nombre ? 1.35 : 1); // v0.99.141: el villano, más grande // v0.99.41: el Rey Saurio, enorme
  const k = (s / TS) * esc;
  const agotada = u.agotada! > 0;
  const vuela = d.vuela && !agotada;
  const fr = vuela ? Math.floor(performance.now() / 160 + u.id) % 2 : agotada ? 0 : Math.floor(u.paso * 2) % 2;
  const bdU = u.bestia !== undefined && u.bando === 'rey' ? estado.establo.lista.find((b) => b.id === u.bestia)?.barda : undefined; // v0.99.45
  const spr0 = vh ? spriteClan(u.tipo, vh, fr) : u.rareza !== undefined && spriteB[u.tipo] ? spriteB[u.tipo][u.rareza][fr] : u.bando === 'rey' ? tropaPintada(spriteU[u.tipo][fr]) : spriteU[u.tipo][fr];
  const spr = bdU ? conBarda(spr0, bdU, ASIENTO[u.tipo as Especie] ?? 0.5) : spr0;
  const trepando = (u.trepa ?? 0) > 0; // v0.99.8: escalador subiendo por su escala
  const sube = vuela ? ((u.pasaje ? 16 : 5) + Math.sin(performance.now() / 300 + u.id) * 1.5) * k : trepando ? (6 + Math.sin(performance.now() / 120) * 1.5) * k : 0;
  if (trepando) { // la escala apoyada en el muro
    ctx.fillStyle = '#4a2e18'; ctx.fillRect(Math.round(x - 4 * k), Math.round(y - 22 * k), Math.max(1, Math.round(k)), Math.round(22 * k)); ctx.fillRect(Math.round(x + 3 * k), Math.round(y - 22 * k), Math.max(1, Math.round(k)), Math.round(22 * k));
    ctx.fillStyle = '#b08850'; for (let i = 0; i < 7; i++) ctx.fillRect(Math.round(x - 3 * k), Math.round(y - (2 + i * 3) * k), Math.round(6 * k), Math.max(1, Math.round(k)));
  }
  const ancho = Math.max(5, spr.width / 3);
  if (tactico && selTropas.has(u.id)) {
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = Math.max(1.5, k * 0.9);
    ctx.beginPath(); ctx.ellipse(x, y, (ancho + 2) * k, 3 * k, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y, ancho * k, 2 * k, 0, 0, Math.PI * 2);
  ctx.fill();
  if (u.rebelde) { // v0.99.40: antorcha roja de los traidores
    const ax = Math.round(x + 4 * k), ay = Math.round(y - spr.height * k - 2 * k - sube), fl = Math.sin(performance.now() / 90 + u.id) > 0 ? 1 : 0;
    ctx.fillStyle = '#5a3418'; ctx.fillRect(ax, ay, Math.max(1, Math.round(k)), Math.round(6 * k));
    ctx.fillStyle = '#e03020'; ctx.fillRect(Math.round(ax - k), Math.round(ay - (3 + fl) * k), Math.round(3 * k), Math.round((3 + fl) * k));
    ctx.fillStyle = '#ffd040'; ctx.fillRect(ax, Math.round(ay - 2 * k), Math.max(1, Math.round(k)), Math.round(2 * k));
  }
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - spr.height * k + 1 * k - sube));
  if (u.flip) ctx.scale(-1, 1);
  if (agotada) ctx.globalAlpha = 0.75 + Math.sin(performance.now() / 200) * 0.2;
  const em = u.golpe > 0 ? 2 * k : 0;
  const fl = destelloU.get(u.id) ?? 0; // v0.94: al recibir un golpe se aplasta y destella en blanco
  if (fl > 0) { ctx.translate(0, spr.height * k); ctx.scale(1.18, 0.84); ctx.translate(0, -spr.height * k); }
  ctx.drawImage(spr, Math.round((-spr.width / 2) * k + em), 0, Math.round(spr.width * k), Math.round(spr.height * k));
  if (fl > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; for (let i = 0; i < 2; i++) ctx.drawImage(spr, Math.round((-spr.width / 2) * k + em), 0, Math.round(spr.width * k), Math.round(spr.height * k)); }
  ctx.restore();
  if (u.arma && s >= 6) { // v0.99.76: el arma que empuña (la misma pieza del arsenal que puede soltar)
    const pz = AR2.PIEZA_REY[u.arma];
    if (pz) { const M = AR2.colorMat(pz.material), cv = RQ.armaEnMano(pz.tipo, { M: M.color, L: M.luz, W: '#4a2e1a' });
      if (cv) { const sc = 0.5 * k / esc * Math.min(1.4, esc), g = u.golpe > 0 ? 1 - u.golpe / 0.15 : 0, ang = -1.1 + g * 1.8;
        ctx.save(); ctx.translate(Math.round(x + (u.flip ? -4 : 4) * k), Math.round(y - spr.height * k * 0.45 - sube)); if (u.flip) ctx.scale(-1, 1); ctx.rotate(ang); ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, Math.round(-RQ.PUNO_X * sc), Math.round(-RQ.PUNO_Y * sc), Math.round(32 * sc), Math.round(32 * sc)); ctx.restore(); } }
  }
  const arriba = y - spr.height * k - sube;
  if (u.bando === 'rey' && s >= 10) { // v0.41: estrellas de rango de las tropas veteranas
    const r = C.rangoDe(u);
    if (r) { ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#5a3a10'; ctx.lineWidth = Math.max(1, dpr); const t = Math.max(3, k * 2.2); for (let i = 0; i < r; i++) { const sx = x + (i - (r - 1) / 2) * t * 1.6, sy = arriba - t * 2.2; ctx.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? t * 0.45 : t; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  }
  if (u.bando === 'rey' && s >= 24 && !u.bestia && VET.esVeterano(u)) rotulo(VET.etiqueta(u), x, arriba - 16 * k, 10, '#ffe9a8'); // v0.99.102: nombre propio y cicatrices
  if (u.bando === 'salvaje') {
    if (u.rareza) rotulo(u.rareza === 2 ? '★ Legendario' : '◆ Raro', x, arriba - 10 * k, 11, B.COLOR_RAREZA[u.rareza]);
    if (agotada) {
      // estrellitas girando sobre la cabeza
      const t = performance.now() / 400;
      ctx.fillStyle = '#f2e45c';
      for (let i = 0; i < 3; i++) {
        const a = t + (i * Math.PI * 2) / 3;
        ctx.fillRect(Math.round(x + Math.cos(a) * 5 * k - k), Math.round(arriba - 3 * k + Math.sin(a) * 1.5 * k), Math.round(2 * k), Math.round(2 * k));
      }
      const cerca = Math.hypot(u.x - estado.rey.x, u.y - estado.rey.y) <= C.DIST_CAPTURA;
      rotulo(cerca ? 'E: capturar' : 'Agotado', x, arriba - (u.rareza ? 20 : 10) * k, 12, cerca ? '#d8ffc0' : '#f2e45c');
    }
    return;
  }
  ctx.fillStyle = u.bando === 'rey' ? '#f2c230' : vh ? vh.clan.adorno : '#ff4a2a';
  ctx.fillRect(x - 1.5 * k, y + 1 * k, 3 * k, 1.5 * k);
  if (u.frio && s >= 8) IC.pintarEmoji(ctx, '❄', x + 5 * k, arriba, 7 * k);
  if (vh?.papel.id === 'caudillo' && s >= 8) { // estandarte del clan y su nombre
    const ondea = Math.sin(performance.now() / 220 + u.id) * 1.2 * k, bx = x + (u.flip ? 6 : -6) * k;
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(Math.round(bx), Math.round(arriba - 10 * k), Math.max(1, Math.round(k)), Math.round(16 * k));
    ctx.fillStyle = vh.clan.color; ctx.fillRect(Math.round(bx + k), Math.round(arriba - 10 * k + ondea * 0.3), Math.round(6 * k), Math.round(5 * k));
    ctx.fillStyle = vh.clan.adorno; ctx.fillRect(Math.round(bx + 2.5 * k), Math.round(arriba - 8.8 * k + ondea * 0.3), Math.round(3 * k), Math.round(2 * k));
    rotulo(`👑 ${vh.nombre}`, x, arriba - 13 * k, 11, '#ffb4a0');
  }
  if (u.nombre && s >= 6) { // v0.99.141: villano de la historia: aura roja, nombre y su barra de vida siempre visible
    const t = performance.now() / 1000; ctx.save(); ctx.strokeStyle = `rgba(255,60,40,${0.45 + 0.2 * Math.sin(t * 4)})`; ctx.lineWidth = 2 * dpr;
    ctx.beginPath(); ctx.ellipse(x, y, 10 * k, 3.5 * k, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    rotulo(`☠ ${u.nombre}`, x, arriba - 12 * k, 12, '#ff9a80');
    barraVida(x, arriba - 4 * k, 18 * k, u.vida / C.vidaMax(u), false); return;
  }
  const vmax = C.vidaMax(u);
  if (u.vida < vmax) barraVida(x, arriba - 2 * k, 12 * k, u.vida / vmax, u.bando === 'rey');
}

// ---------------- Nidos y bestias ----------------
/** v0.99.129: nidos de bestias, nunca dentro de las ciudades NPC. */
const nidosFuera = (x0: number, y0: number, x1: number, y1: number) => C.nidosEn(x0, y0, x1, y1, M.tipoEn, transitable).filter((n) => !M.esUrbano(n.x, n.y));
function nidosVisibles() { return memoVista('nidos', nidosVisibles0); }
function nidosVisibles0() {
  if (cam.s < 1.5) return [];
  const w = cam.W / 2 / cam.s + 4, h = cam.H / 2 / cam.s + 4;
  return nidosFuera(cam.x - w, cam.y - h, cam.x + w, cam.y + h)
    .filter((n) => !estado.ciudad || Math.hypot(n.x - estado.ciudad.x, n.y - estado.ciudad.y) > estado.ciudad.radio + 10);
}
// ---------------- v1.2: imperios NPC (diplomacia, oleadas, mapa) ----------------
let hordaImperio: string | null = null, hordaSaqueada = false, firmaImperios = '';
const EMOJI_ACTITUD: Record<IM.Actitud, string> = { hostil: '⚔ Hostil', neutral: '😐 Neutral', amistoso: '🤝 Amistoso' };
function abrirImperios() { if (bloqueada('imperios')) return; firmaImperios = ''; pintarImperios(); $('dlg-imperios').hidden = false; A.sonar('menu-abrir'); }
function cerrarImperios() { $('dlg-imperios').hidden = true; }
const NOMBRE_ACCION: Record<IM.AccionImp, string> = { guerra: '⚔ Declarar guerra', regalo: '🎁 Regalo', paz: '🕊 Pedir paz', comercio: '🪙 Ruta comercial', alianza: '🛡 Alianza', tributo: '💰 Pagar tributo', romper: '✖ Romper tratado' };
/** v0.99.116: lo que las historias necesitan saber de la partida. */
/** v0.99.131: ¿hay orilla para un puerto dentro de tu territorio? (cacheado por posición y radio) */
let costaCache = '', costaVal = true;
function costaPropia() {
  const c = estado.ciudad; if (!c) return true;
  const k = `${c.x},${c.y},${c.radio}`; if (k === costaCache) return costaVal;
  costaCache = k; costaVal = false;
  for (let y = Math.floor(c.y - c.radio); y <= c.y + c.radio && !costaVal; y++) for (let x = Math.floor(c.x - c.radio); x <= c.x + c.radio; x++) if (Math.hypot(x - c.x, y - c.y) <= c.radio - 1 && MAR.orillaPuerto(x, y, M.tipoEn)) { costaVal = true; break; }
  return costaVal;
}
function ctxHistoria(): HIS.Ctx {
  const eco = estado.eco;
  return {
    pob: eco.poblacion, soldados: eco.soldados ?? 0, eds: (t) => eco.edificios.filter((b) => b.tipo === t && b.obra <= 0).length,
    rel: (i) => estado.imperios[i]?.rel ?? 0, pacto: (i) => estado.imperios[i]?.pacto ?? 'ninguno', hordas: estado.logros.hordas, abatidos: estado.logros.abatidos,
    era: E.eraDe(eco), rec: eco.rec, enPersona: (i) => !esReinoH(i) && enPersona(IM.imperio(i)), hostil: (i) => esReinoH(i) || IM.actitud(IM.imperio(i), estado.imperios[i]) === 'hostil',
    reyCerca: (i) => estado.mil.rey.muerto <= 0 && (esReinoH(i) ? M.enReinadas(estado.rey.x) && RN.reinoEn(estado.rey.x, estado.rey.y) === i.slice(6) && RN.ciudadesEn(estado.rey.x - HIS_CERCA, estado.rey.y - HIS_CERCA, estado.rey.x + HIS_CERCA, estado.rey.y + HIS_CERCA).some((c) => c.reino === i.slice(6))
      : IM.poblados(IM.imperio(i)).some((p) => Math.hypot(p.x - estado.rey.x, p.y - estado.rey.y) < HIS_CERCA)),
    tropasEn: (i, d) => { const l = lugarHistoria(i, d); return estado.mil.unidades.filter((u) => u.bando === 'rey' && !u.bestia && Math.hypot(u.x - l.x, u.y - l.y) < HIS_RADIO).length; },
    reySoloEn: (i, d) => { const l = lugarHistoria(i, d); return estado.mil.rey.muerto <= 0 && Math.hypot(estado.rey.x - l.pueblo.x, estado.rey.y - l.pueblo.y) < HIS_RADIO + 8 && reySinEscolta(); },
    victorias: (i) => (esReinoH(i) ? estado.reinos.victorias[i.slice(6) as RN.IdReino] ?? 0 : 0), capitalReino: (i) => esReinoH(i) && estado.reinos.capitales.includes(i.slice(6) as RN.IdReino),
    sinCosta: !costaPropia(),
    plazas: (i) => (esReinoH(i) ? 0 : IM.poblados_en_influencia(estado.influencia, i)), sometido: (i) => !esReinoH(i) && IM.sometido(estado.influencia, i), capitales: estado.reinos.capitales.length,
  };
}
/** v0.99.122: lo que el cortejo de las esposas de la corte necesita saber. */
function ctxCorte(): CRT.Ctx {
  const eco = estado.eco, r = estado.rey;
  return { pob: eco.poblacion, felicidad: E.felicidad(eco), eds: (t) => eco.edificios.filter((b) => b.tipo === t && b.obra <= 0).length, nivel: estado.ciudad?.nivel ?? 1, abatidos: estado.logros.abatidos, oro: eco.rec.oro,
    extranjera: estado.mil.rey.muerto > 0 ? null : todasVecinas().find((v) => Math.hypot(v.x - r.x, v.y - r.y) < 40)?.nombre ?? null };
}
function panelCorte(): string {
  const co = estado.emerg.cor, c = ctxCorte();
  const cj = co.cortejo ? `<div class="carta"><div class="quien">${CRT.DEF[co.cortejo.origen].icono} Cortejas a <b>${esc(co.cortejo.nombre)}</b>, ${CRT.DEF[co.cortejo.origen].titulo}</div><div class="dato">💐 Boda en ${Math.max(0, Math.ceil((CRT.CORTEJO_T - co.cortejo.t) / 60))} min${co.cortejo.origen === 'extranjera' || CRT.DEF[co.cortejo.origen].cond(c) ? '' : ` <span style="color:#ff8a70">(en pausa: vuelve a tener ${CRT.DEF[co.cortejo.origen].req})</span>`} <button class="mini" data-cor="dejar">Abandonar</button></div></div>` : '';
  const lista = CRT.ORIGENES.filter((o) => !CRT.casada(co, o) && co.cortejo?.origen !== o).map((o) => {
    const d = CRT.DEF[o], no = CRT.motivoNo(co, o, c);
    return `<div class="dato">${d.icono} <b>Una ${d.titulo}</b> · ${HIS.textoBono(d.bono)}${d.coste ? ` · cortejo: ${d.coste} oro` : ''}${d.dote ? ` · dote: +${d.dote} oro` : ''} <small>${esc(d.texto)} Pide: ${esc(d.req)}.</small> <button class="mini ${no ? '' : 'primario'}" data-cor="cortejar:${o}" ${no ? `disabled title="${esc(no)}"` : ''}>💐 Cortejar</button></div>`;
  }).join('');
  return `<div class="rama-t">💐 Esposas de la corte</div><p class="nota">Otra forma de casar al Rey: con damas de tu propio reino o de la corte de otro jugador. Cada una pide algo de tu ciudad y su cortejo tarda ${CRT.CORTEJO_T / 60} min. Dan bonos más pequeños que las esposas de los modos historia (esas son siempre las mejores).</p>${cj}${lista}`;
}
/** v0.99.118: las historias de las Tierras Reinadas llevan «reino:<id>» en vez de un imperio. */
const esReinoH = (i: string) => i.startsWith('reino:');
const nombreImpH = (i: string) => (esReinoH(i) ? RN.DEF_REINO[i.slice(6) as RN.IdReino].nombre : IM.imperio(i).nombre);
const conocidoImpH = (i: string) => (esReinoH(i) ? estado.reinos.conocidos.includes(i.slice(6) as RN.IdReino) : imperiosConocidos().some((d) => d.id === i));
/** ¿Va el Rey sin soldados cerca? (de incógnito) */
const reySinEscolta = () => !estado.mil.unidades.some((u) => u.bando === 'rey' && !u.bestia && Math.hypot(u.x - estado.rey.x, u.y - estado.rey.y) < 30);
/** Ciudades de un reino de las Tierras Reinadas para su historia: la capital y la ciudad más occidental cerca de ella. */
function ciudadReinoH(id: RN.IdReino, donde: HIS.Donde): { x: number; y: number; nombre: string } {
  const sem = RN.DEF_REINO[id].semilla, cap = RN.ciudadDeCelda(Math.floor(sem[0] / RN.CELDA_REINO), Math.floor(sem[1] / RN.CELDA_REINO)) ?? { x: sem[0], y: sem[1], nombre: RN.DEF_REINO[id].nombre };
  if (donde === 'capital') return cap;
  const R = RN.CELDA_REINO * 4, cs = RN.ciudadesEn(cap.x - R, cap.y - R, cap.x + R, cap.y + R).filter((c) => c.reino === id && c.rango !== 'capital');
  return cs.sort((a, b) => a.x - b.x)[0] ?? cap;
}
/** v0.99.117: distancia a la que el Rey «llega» a un reino (descubre su historia) y radio de una guarnición o batalla. */
const HIS_CERCA = 70, HIS_RADIO = 20;
const lugaresHis = new Map<string, { x: number; y: number; pueblo: { x: number; y: number }; nombre: string }>();
/** Sitio de una batalla o guarnición de historia: a unas casillas de su capital o de su primera aldea, en tierra firme. */
function lugarHistoria(imp: string, donde: HIS.Donde) {
  const k = imp + ':' + donde, ya = lugaresHis.get(k); if (ya) return ya;
  const ps = esReinoH(imp) ? [] : IM.poblados(IM.imperio(imp)), p = esReinoH(imp) ? ciudadReinoH(imp.slice(6) as RN.IdReino, donde) : donde === 'capital' ? ps[0] : ps[1] ?? ps[0];
  let x = p.x, y = p.y + 14;
  for (let n = 0; n < 96; n++) {
    const a = (n / 24) * Math.PI * 2 + 0.7, r = 22 + Math.floor(n / 24) * 3, qx = p.x + Math.cos(a) * r, qy = p.y + Math.sin(a) * r;
    if (transitable(qx, qy) && !MAR.navegable(M.tipoEn(qx, qy))) { x = Math.floor(qx) + 0.5; y = Math.floor(qy) + 0.5; break; }
  }
  const l = { x, y, pueblo: { x: p.x, y: p.y }, nombre: p.nombre }; lugaresHis.set(k, l); return l;
}
/** v0.99.125: escena de castillo del capítulo actual (la gran decisión de la historia se puede tomar dentro de su castillo). */
function escenaCastilloActiva(): { e: EC.Escena; h: HIS.Historia; l: { x: number; y: number; nombre: string }; /** «el castillo de X» o «tu salón del trono» */ sitio: string } | null {
  const k = estado.emerg.his, id = k.activa, p = id ? k.prog[id] : null; if (!id || !p) return null;
  const h = HIS.HISTORIAS[id], au = EAU.audienciaDe(id, p.cap);
  if (au) { const c = estado.ciudad; if (!c) return null; return { e: au, h, l: { x: c.x, y: c.y, nombre: c.nombre }, sitio: 'tu salón del trono' }; } // v0.99.138: audiencia en casa
  const e = EC.escenaDe(id, p.cap); if (!e) return null;
  const l = lugarHistoria(h.imperio, 'capital');
  return { e, h, l: { x: l.pueblo.x, y: l.pueblo.y, nombre: l.nombre }, sitio: `el castillo de ${l.nombre}` };
}
function castilloCercaRey() {
  const c = escenaCastilloActiva(); if (!c || estado.mil.rey.muerto > 0 || enCueva) return null;
  return Math.hypot(estado.rey.x - c.l.x, estado.rey.y - c.l.y) <= (c.e.enCasa ? EAU.DIST_AUDIENCIA : EC.DIST_CASTILLO) ? c : null;
}
/** Adónde apunta la flecha dorada de la historia: la batalla/guarnición o el castillo donde se decide. */
/** v0.99.131: la taberna de la ciudad de una historia (punto de encuentro de los capítulos de incógnito). */
/** v0.99.135: pieza (taberna, puerto, mercado, templo…) de la ciudad de una historia: la primera de la lista que exista. */
const piezasHis = new Map<string, { x: number; y: number; t: CN.TipoPieza } | null>();
function piezaHistoria(imp: string, donde: HIS.Donde, tipos: CN.TipoPieza[]) {
  const k = imp + ':' + donde + ':' + tipos.join(','); if (piezasHis.has(k)) return piezasHis.get(k)!;
  const p = esReinoH(imp) ? ciudadReinoH(imp.slice(6) as RN.IdReino, donde) : IM.poblados(IM.imperio(imp))[donde === 'capital' ? 0 : 1] ?? IM.poblados(IM.imperio(imp))[0];
  const rango: CN.Rango = esReinoH(imp) ? ((p as Partial<RN.CiudadReino>).rango ?? 'capital') : (p as IM.Poblado).capital ? 'capital' : 'aldea';
  const c = CN.ciudad(rango, CN.semillaDe(p.x, p.y), imp, (dx, dy) => { const qx = Math.floor(p.x) + dx + 0.5, qy = Math.floor(p.y) + dy + 0.5; return MAR.navegable(M.tipoEn(qx, qy)) ? 'agua' : transitable(qx, qy) ? 'tierra' : 'roca'; });
  let r: { x: number; y: number; t: CN.TipoPieza } | null = null;
  for (const tp of tipos) { const t = c.piezas.find((q) => q.t === tp); if (t) { r = { x: Math.floor(p.x) + t.x, y: Math.floor(p.y) + t.y + 0.5, t: tp }; break; } }
  piezasHis.set(k, r); return r;
}
const tabernaHistoria = (imp: string, donde: HIS.Donde) => piezaHistoria(imp, donde, ['taberna']);
function lugarFlecha(): { x: number; y: number; nombre: string } | null {
  const lu = HIS.lugarActivo(estado.emerg.his);
  if (lu) {
    const l = lugarHistoria(lu.imperio, lu.donde), k = estado.emerg.his, cap = k.activa ? HIS.capituloDe(k, k.activa) : null;
    if (cap?.obj.t === 'estancia') { const t = tabernaHistoria(lu.imperio, lu.donde); if (t) return { x: t.x, y: t.y, nombre: `🍺 ${lu.nombre} · taberna de ${l.nombre}` }; } // v0.99.131: de incógnito, a la taberna
    return { x: l.x, y: l.y, nombre: lu.nombre };
  }
  const c = escenaCastilloActiva(); if (c) return { x: c.l.x, y: c.l.y, nombre: c.e.enCasa ? `👑 Tu salón del trono (${c.h.dama.nombre} te espera)` : `🏰 Castillo de ${c.l.nombre}` };
  // v0.99.138: la flecha también guía en el resto de capítulos (almacén, templo, tu castillo, la capital del reino…)
  const k = estado.emerg.his, id = k.activa, p = id ? k.prog[id] : null, cap = id ? HIS.capituloDe(k, id) : null, ci = estado.ciudad;
  if (!id || !p || !cap) return null;
  const h = HIS.HISTORIAS[id], o = cap.obj;
  const capital = (imp: string) => { const l = lugarHistoria(imp, 'capital'); return { x: l.pueblo.x, y: l.pueblo.y, nombre: l.nombre }; };
  switch (o.t) {
    case 'entregar': { const al = almacenActivo(); return al ? { x: al.q.x, y: al.q.y, nombre: `📦 Almacén de ${al.nombre} (o manda el convoy desde Imperios)` } : null; }
    case 'rel': { const te = temploActivo(); return te ? { x: te.q.x, y: te.q.y, nombre: `🛕 Templo de ${te.nombre}: haz una ofrenda` } : null; }
    case 'operacion': return ci && p.op === undefined ? { x: ci.x, y: ci.y, nombre: '🕵 Sala del consejo de tu castillo' } : null;
    case 'asalto': return ci ? { x: ci.x, y: ci.y, nombre: `🛡 Defiende ${ci.nombre}` } : null;
    case 'visita': case 'capitalReino': case 'sometido': { const l = capital(h.imperio); return { ...l, nombre: `${o.t === 'visita' ? '👑' : '⚔'} ${l.nombre}` }; }
    case 'victorias': case 'plazas': { const l = capital(h.imperio); return { ...l, nombre: `⚔ Tierras de ${nombreImpH(h.imperio)}` }; }
    case 'pacto': { const l = capital(o.con ?? h.imperio); return { ...l, nombre: `🤝 ${l.nombre}: en persona, los tratados salen más baratos` }; }
    default: return null;
  }
}
function spriteReyActual(dir: number, fr: number) {
  const sk = skinRey(), asp = estado.reino.aspecto, eqA = equipoVisto('armadura'), ropaA = eqA ? RQ.colorRopaArmadura(eqA.tipo, eqA.col.M) ?? asp.ropa : asp.ropa;
  return (ropaA || asp.piel || asp.pelo ? reyPersonal(sk, ropaA, asp.piel, asp.pelo) : reyPiel[sk])[dir][fr];
}
function entrarCastillo() {
  const c = castilloCercaRey(); if (!c) return;
  const ob = HIS.capituloDe(estado.emerg.his, c.h.id)!.obj as Extract<HIS.Obj, { t: 'decidir' }>;
  const ej = EJS.ejercitoDe(c.h.imperio), elite = ej ? [...ej.elite, ...ej.inf].find((t) => !['dirigible_guerra', 'cieno_brea'].includes(t) && (spriteU[t]?.[0]?.width ?? 99) <= 22) : undefined;
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena(MH.pistaDe(c.h.id));
  iniciarCastillo({
    escena: c.e, faccion: c.e.enCasa ? 'jugador' : c.h.imperio, reino: c.e.enCasa ? c.l.nombre : nombreImpH(c.h.imperio), dama: c.h.dama,
    opciones: { a: { texto: ob.a.texto, efecto: ob.a.efecto }, b: { texto: ob.b.texto, efecto: ob.b.efecto } },
    rey: spriteReyActual, guardia: () => (c.e.enCasa ? null : elite ? spriteU[elite]?.[0] ?? null : null),
    sonar: (n, v) => A.sonar(n as never, v),
    elegir: (cual, pistas) => {
      const r = HIS.decidir(estado.emerg.his, ctxHistoria(), cual);
      if (r.no) return r.no;
      r.paso!.rel += EC.relExtra(pistas);
      if (r.efecto) avisar(r.efecto, 'bien');
      aplicarPasoHistoria(r.paso!, r.coste ?? {});
      avisar(`${c.e.enCasa ? '👑 Decidiste en audiencia, en persona' : '🏰 Decidiste en persona en el castillo'}: relación +${EC.relExtra(pistas)}${pistas ? ` (${pistas} pista${pistas > 1 ? 's' : ''})` : ''}.`, 'bien');
      return null;
    },
    salir: (res) => { enCueva = false; teclas.clear(); A.musicaEscena(null); if (!res.eligio) avisar('🏰 Sales del castillo sin decidir. Puedes volver a entrar cuando quieras.'); guardar(); },
  });
}
/** v0.99.133: taberna de la ciudad en los capítulos de incógnito: se puede entrar (escena interior con el contacto). */
function tabernaActiva(): { e: EC.Escena; h: HIS.Historia; l: { x: number; y: number; nombre: string } } | null {
  const k = estado.emerg.his, id = k.activa, p = id ? k.prog[id] : null, cap = id ? HIS.capituloDe(k, id) : null;
  if (!id || !p || !cap || cap.obj.t !== 'estancia') return null;
  const e = ETB.tabernaDe(id, p.cap); if (!e) return null;
  const h = HIS.HISTORIAS[id], t = tabernaHistoria(h.imperio, cap.obj.donde); if (!t) return null;
  return { e, h, l: { x: t.x, y: t.y, nombre: lugarHistoria(h.imperio, cap.obj.donde).nombre } };
}
function tabernaCercaRey() {
  const t = tabernaActiva(); if (!t || estado.mil.rey.muerto > 0 || enCueva) return null;
  return Math.hypot(estado.rey.x - t.l.x, estado.rey.y - t.l.y) <= 3.5 ? t : null;
}
function entrarTaberna() {
  const t = tabernaCercaRey(); if (!t) return;
  if (!reySinEscolta()) { avisar('🍺 Con soldados de tu reino cerca te reconocerían: aléjalos (a más de 30 casillas) y entra solo, de incógnito.', 'mal'); return; }
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena('old-tower-inn.mp3'); A.sonar('gente', 0.5);
  iniciarCastillo({
    escena: t.e, faccion: t.h.imperio, reino: nombreImpH(t.h.imperio), dama: t.h.dama,
    opciones: { a: { texto: '', efecto: '' }, b: { texto: '', efecto: '' } },
    rey: spriteReyActual, guardia: () => null, sonar: (n, v) => A.sonar(n as never, v), elegir: () => null,
    cumplir: (pistas) => {
      if (!HIS.completarEstancia(estado.emerg.his)) return;
      aplicarPasoHistoria({ avisos: [{ texto: `🍺 Encuentro en la taberna cumplido${pistas ? `: ${pistas} pista${pistas > 1 ? 's' : ''} (relación +${pistas})` : ''}. El capítulo avanza.`, tipo: 'bien' }], premio: {}, rel: pistas });
    },
    salir: (res) => { enCueva = false; teclas.clear(); A.musicaEscena(null); if (!res.cumplio) avisar('🍺 Sales de la taberna sin terminar el encuentro. Puedes volver a entrar, o quedarte en la ciudad el tiempo que pide el capítulo.'); guardar(); },
  });
}
/** v0.99.134: sala del consejo de tu castillo para lanzar en persona la operación secreta del capítulo. */
function consejoActivo() {
  const k = estado.emerg.his, id = k.activa, p = id ? k.prog[id] : null, cap = id ? HIS.capituloDe(k, id) : null;
  if (!id || !p || !cap || cap.obj.t !== 'operacion' || p.op !== undefined || !estado.ciudad) return null;
  return { id, p, cap, o: cap.obj };
}
/** v0.99.148: tu esposa de historia (la Reina, si lo es) está en tu salón del trono: E junto a tu ciudad para visitarla. */
function esposaCercaRey(): { id: HIS.IdHist; reina: boolean } | null {
  const c = estado.ciudad; if (!c || enCueva || estado.mil.rey.muerto > 0 || Math.hypot(estado.rey.x - c.x, estado.rey.y - c.y) > 5) return null;
  const k = estado.emerg.his, ahora = Date.now() / 1000, lista = HR.consortes(k, estado.emerg.cor, ahora).filter((x) => x.tipo === 'historia' && x.luto <= 0);
  const e = lista.find((x) => x.reina) ?? lista[0]; return e ? { id: e.id as HIS.IdHist, reina: e.reina } : null;
}
function entrarVisita() {
  const e = esposaCercaRey(), ci = estado.ciudad; if (!e || !ci) return;
  const h = HIS.HISTORIAS[e.id], ch = AC.FRASES[e.id].charla;
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena(MH.pistaDe(e.id));
  iniciarCastillo({
    escena: EEP.visitaDe(e.id, e.reina, ch[Math.floor(Math.random() * ch.length)]), faccion: 'jugador', reino: ci.nombre, dama: h.dama,
    opciones: { a: { texto: '', efecto: '' }, b: { texto: '', efecto: '' } },
    rey: spriteReyActual, guardia: () => null, sonar: (n, v) => A.sonar(n as never, v), elegir: () => null,
    cumplir: () => { avisar(`💍 Pasas un rato con ${h.dama.nombre}.`, 'bien'); },
    salir: () => { enCueva = false; teclas.clear(); A.musicaEscena(null); guardar(); },
  });
}
function consejoCercaRey() {
  const c = estado.ciudad, a = consejoActivo(); if (!c || !a || enCueva || estado.mil.rey.muerto > 0) return null;
  return Math.hypot(estado.rey.x - c.x, estado.rey.y - c.y) <= 5 ? a : null;
}
function entrarConsejo() {
  const a = consejoCercaRey(); if (!a) return;
  const h = HIS.HISTORIAS[a.id], c = ctxHistoria(), faltan = a.o.ayuda.filter((x) => c.eds(x.tipo) < 1).map((x) => x.nombre);
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena(MH.pistaDe(a.id));
  iniciarCastillo({
    escena: ECO.consejoDe(a.id, a.p.cap, a.o, a.cap.texto, nombreImpH(h.imperio), HIS.probOperacion(a.o, c), faltan), faccion: 'jugador', reino: estado.ciudad!.nombre,
    dama: h.dama, opciones: { a: { texto: '', efecto: '' }, b: { texto: '', efecto: '' } },
    rey: spriteReyActual, guardia: () => null, sonar: (n, v) => A.sonar(n as never, v), elegir: () => null,
    cumplir: (pistas) => {
      const ex = Math.min(3, pistas) * ECO.EXTRA_INFORME, o = HIS.lanzarOperacion(estado.emerg.his, ctxHistoria(), ex);
      if (o.no) { avisar(`🕵 ${o.no}`, 'mal'); return; }
      aplicarPasoHistoria({ avisos: [{ texto: `🕵 Operación en marcha desde la sala del consejo: tus agentes ya han salido${ex ? ` (informes leídos: +${Math.round(ex * 100)} % de éxito)` : ''}.`, tipo: 'bien' }], premio: {}, rel: 0 }, o.coste);
    },
    salir: () => { enCueva = false; teclas.clear(); A.musicaEscena(null); guardar(); },
  });
}
/** v0.99.133: taberna de cualquier ciudad NPC conocida junto al Rey (visita libre, con rumores). */
function tabernaLibreCerca() { return piezaLibreCerca('taberna'); }
/** v0.99.135: pieza (taberna, templo…) de una ciudad NPC conocida junto al Rey. */
function piezaLibreCerca(tipo: CN.TipoPieza): { f: string; nombre: string; x: number; y: number; hostil: boolean } | null {
  const r = estado.rey; if (enCueva || estado.mil.rey.muerto > 0) return null;
  const cand: { f: string; nombre: string; x: number; y: number; rango: CN.Rango }[] = [];
  for (const d of imperiosConocidos()) for (const p of IM.poblados(d)) if (Math.abs(p.x - r.x) < 40 && Math.abs(p.y - r.y) < 40) cand.push({ f: d.id, nombre: p.nombre, x: p.x, y: p.y, rango: p.capital ? 'capital' : 'aldea' });
  if (M.enReinadas(r.x)) for (const q of RN.ciudadesEn(r.x - 40, r.y - 40, r.x + 40, r.y + 40)) if (q.rango !== 'puesto' && visto(q.x, q.y) && !RN.arrasada(estado.reinos, q.clave, Date.now())) cand.push({ f: 'reino:' + q.reino, nombre: q.nombre, x: q.x, y: q.y, rango: q.rango });
  for (const c of cand) {
    const t = ciudadNpc(c.x, c.y, c.rango, c.f).c.piezas.find((pz) => pz.t === tipo); if (!t) continue;
    const tx = Math.floor(c.x) + t.x, ty = Math.floor(c.y) + t.y + 0.5;
    if (Math.hypot(r.x - tx, r.y - ty) <= 3.5) return { f: c.f, nombre: c.nombre, x: tx, y: ty, hostil: esReinoH(c.f) || IM.actitud(IM.imperio(c.f), estado.imperios[c.f]) === 'hostil' };
  }
  return null;
}
/** Rumores de la taberna: la historia de ese reino, cómo te ven, su emblema… */
function rumoresTaberna(f: string, nombre: string): string[] {
  const k = estado.emerg.his, out: string[] = [];
  for (const id of HIS.IDS) {
    const h = HIS.HISTORIAS[id]; if (h.imperio !== f) continue;
    const p = k.prog[id], cap = HIS.capituloDe(k, id);
    if (!k.ofrecidas.includes(id)) out.push(`Dicen que en estas tierras pasa algo… ${h.resumen} Si un rey extranjero viniera en persona, quizá lo descubriría.`);
    else if (p?.fin && p.final) out.push(`Aún se habla de cómo acabó lo de ${h.dama.nombre}: «${h.finales[p.final].titulo}». ${p.final === 'tragico' ? 'Aquí nadie lo ha olvidado.' : 'Se brinda por ello cada noche.'}`);
    else if (cap) out.push(`${h.dama.nombre} anda metida en algo serio. Lo último que se sabe: «${cap.titulo}».${k.activa === id ? '' : ' Y dicen que espera a alguien que no acaba de volver.'}`);
    else out.push(`${h.dama.nombre}, ${h.dama.titulo}, busca a alguien de fuera que la ayude. Si eres tú, búscala en Imperios: «${h.titulo}».`);
  }
  if (!esReinoH(f)) { const rel = estado.imperios[f]?.rel ?? 0; out.push(`Al rey de ${estado.ciudad?.nombre ?? 'tu reino'} aquí lo ven ${rel > 40 ? 'como a un amigo: hasta brindan por él' : rel > 10 ? 'con buenos ojos' : rel < -20 ? 'con muy malos ojos. Yo que tú no diría de dónde vengo' : 'con desconfianza. Ni bien ni mal: con desconfianza'}.`); }
  else out.push('Aquí no se habla bien de los reyes del oeste. Bebe y calla, forastero.');
  out.push(`¿Has visto ${CN.estiloDe(f).nombreFirma}? Es el orgullo de ${nombre}. Quien no la ha visto, no ha estado aquí.`);
  const ej = EJS.ejercitoDe(f); if (ej?.elite[0]) out.push(`Lo mejor de su ejército son los ${C.DEFU[ej.elite[0]].nombre.toLowerCase()}. Si un día te toca pelear contra ellos, que no sea en campo abierto.`);
  const sem = CN.semillaDe(estado.rey.x, estado.rey.y) >>> 0;
  for (let i = 0; i < 2; i++) out.push(ETB.RUMORES_SUELTOS[(sem + i * 3) % ETB.RUMORES_SUELTOS.length]);
  return out;
}
const rondasPagadas = new Map<string, number>();
function entrarTabernaLibre() {
  const t = tabernaLibreCerca(); if (!t) return;
  if (t.hostil && !reySinEscolta()) { avisar('🍺 Es una ciudad hostil: con soldados cerca te reconocerían. Aléjalos y entra solo, de incógnito.', 'mal'); return; }
  const idH = HIS.IDS.find((id) => HIS.HISTORIAS[id].imperio === t.f) ?? 'marfil', clave = `${Math.round(t.x)},${Math.round(t.y)}`;
  const intro = t.hostil ? 'Entras con la capucha calada. Si alguien te reconoce aquí, no sales vivo.' : 'Risas, humo y olor a guiso. Por un rato, nadie es rey de nada.';
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena('old-tower-inn.mp3'); A.sonar('gente', 0.5);
  iniciarCastillo({
    escena: ETB.tabernaLibre(idH, ETB.nombreTaberna(CN.semillaDe(t.x, t.y)), intro, rumoresTaberna(t.f, t.nombre)), faccion: t.f, reino: t.nombre,
    dama: HIS.HISTORIAS[idH].dama, opciones: { a: { texto: '', efecto: '' }, b: { texto: '', efecto: '' } },
    rey: spriteReyActual, guardia: () => null, sonar: (n, v) => A.sonar(n as never, v), elegir: () => null,
    cumplir: () => { // la ronda para todos: 10 de oro; si no es enemiga, +2 de relación (una vez cada 10 min por ciudad)
      const rec = estado.eco.rec as Record<string, number>, ya = rondasPagadas.get(clave) ?? 0;
      if ((rec.oro ?? 0) < 10 || Date.now() - ya < 600000) return;
      rec.oro -= 10; rondasPagadas.set(clave, Date.now());
      if (!esReinoH(t.f) && !t.hostil) { const q = estado.imperios[t.f]; if (q) q.rel = Math.min(100, q.rel + 2); avisar(`🍺 Has pagado una ronda en ${t.nombre} (−10 oro): relación +2.`, 'bien'); firmaImperios = ''; }
      else avisar(`🍺 Has pagado una ronda en ${t.nombre} (−10 oro). Aquí no te quieren, pero los rumores corren igual.`);
    },
    salir: () => { enCueva = false; teclas.clear(); A.musicaEscena(null); guardar(); },
  });
}
// ---------------- v0.99.135: tienda de campaña, almacén y templo ----------------
const tiendasHis = new Map<string, { x: number; y: number }>();
/** Tienda de campaña del Rey frente a la batalla de historia activa (un poco más allá del campamento enemigo, del lado de fuera). */
function tiendaActiva() {
  const k = estado.emerg.his, id = k.activa, p = id ? k.prog[id] : null, b = HIS.batallaActiva(k), cap = id ? HIS.capituloDe(k, id) : null;
  if (!id || !p || !b || !cap || cap.obj.t !== 'batalla') return null;
  const l = lugarHistoria(b.imperio, b.donde), kk = b.imperio + ':' + b.donde;
  let t = tiendasHis.get(kk);
  if (!t) {
    const a0 = Math.atan2(l.y - l.pueblo.y, l.x - l.pueblo.x); t = { x: l.x, y: l.y + 14 };
    for (let n = 0; n < 60; n++) {
      const a = a0 + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.12, r = 14 + Math.floor(n / 20) * 3, qx = l.x + Math.cos(a) * r, qy = l.y + Math.sin(a) * r;
      if (transitable(qx, qy) && !MAR.navegable(M.tipoEn(qx, qy)) && transitable(qx, qy + 1)) { t = { x: Math.floor(qx) + 0.5, y: Math.floor(qy) + 0.5 }; break; }
    }
    tiendasHis.set(kk, t);
  }
  return { id, p, b, t, oleadas: cap.obj.oleadas, nombre: l.nombre };
}
function tiendaCercaRey() {
  const t = tiendaActiva(); if (!t || enCueva || estado.mil.rey.muerto > 0) return null;
  return Math.hypot(estado.rey.x - t.t.x, estado.rey.y - t.t.y) <= 3 ? t : null;
}
let spriteTiendaC: HTMLCanvasElement | null = null;
/** Tienda de campaña (pixel art): lona a rayas, banderín y hoguera. */
function spriteTienda() {
  if (spriteTiendaC) return spriteTiendaC;
  const { c, ctx: g } = lienzo(34, 30), R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  R('#00000040', 3, 26, 28, 4);
  for (let i = 0; i < 18; i++) { const ins = Math.round(i * 13 / 18); R(i % 2 ? '#d8c49a' : '#c8b48a', 4 + ins, 27 - i, 26 - 2 * ins, 1); R('#a8946a', 4 + ins, 27 - i, 1, 1); R('#a8946a', 29 - ins, 27 - i, 1, 1); }
  for (const x of [9, 16, 23]) R('#b8a47a', x, 12, 1, 15);
  R('#2a1a10', 14, 17, 6, 10); R('#4a3a22', 15, 18, 4, 9); R('#c8b48a', 13, 17, 2, 10); // entrada abierta
  R('#3a2a1a', 16, 0, 1, 10); R(estado.reino.aspecto.ropa || '#c83a3a', 17, 0, 7, 4); R('#00000033', 17, 3, 7, 1);
  R('#6a4022', 0, 26, 3, 2); R('#ff8a2a', 1, 23, 2, 3); R('#ffe070', 1, 24, 1, 1);
  spriteTiendaC = c; return c;
}
function dibujarTiendaHis() {
  const t = tiendaActiva(); if (!t || cam.s < 3) return;
  const spr = spriteTienda(), k = cam.s / TS, [px, py] = aPantalla(cam, t.t.x, t.t.y);
  ctx.drawImage(spr, Math.round(px - spr.width * k / 2), Math.round(py - spr.height * k + 4 * k), Math.round(spr.width * k), Math.round(spr.height * k));
  if (cam.s >= 8 && Math.hypot(estado.rey.x - t.t.x, estado.rey.y - t.t.y) < 18) rotulo(`⛺ Tu tienda${HIS.planBatalla(estado.emerg.his) ? ' ✓' : ''}`, px, py - spr.height * k - 4 * dpr, 11, '#ffe08a');
}
function entrarTienda() {
  const t = tiendaCercaRey(); if (!t) return;
  const h = HIS.HISTORIAS[t.id], tropas = t.b.guardia.map((u) => C.DEFU[u as C.TipoU]?.nombre?.toLowerCase()).filter((x): x is string => !!x);
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena('batalla.mp3');
  iniciarCastillo({
    escena: EL.tiendaDe(t.id, t.p.cap, { nombre: t.b.nombre, reino: nombreImpH(t.b.imperio), oleadas: t.oleadas, tropas, solo: t.b.solo }, HIS.planBatalla(estado.emerg.his)), faccion: 'jugador', reino: estado.ciudad?.nombre ?? 'tu reino',
    dama: h.dama, opciones: { a: { texto: '', efecto: '' }, b: { texto: '', efecto: '' } },
    rey: spriteReyActual, guardia: () => null, sonar: (n, v) => A.sonar(n as never, v), elegir: () => null,
    cumplir: (pistas) => {
      const k = estado.emerg.his, antes = HIS.planBatalla(k), b = HIS.batallaActiva(k); if (!HIS.planear(k, pistas) || !b) return;
      const ahora = HIS.planBatalla(k);
      if (ahora > antes) for (const u of estado.mil.unidades) if (u.campamento === b.clave && u.vida > 0) u.vida *= (1 - ahora) / (1 - antes); // también a los que ya están plantados
      avisar(ahora > 0 ? `⛺ Plan de batalla listo: el enemigo pelea con un ${Math.round(ahora * 100)} % menos de fuerza en todo el capítulo.` : '⛺ Sin información no hay plan: busca las pistas en la tienda (mapa, prisionero, víveres) y vuelve a la mesa.', ahora > 0 ? 'bien' : undefined);
    },
    salir: () => { enCueva = false; teclas.clear(); A.musicaEscena(null); guardar(); },
  });
}
/** Almacén del puerto (o lonja del mercado) de la capital de la historia en los capítulos de «entregar». */
function almacenActivo() {
  const k = estado.emerg.his, id = k.activa, p = id ? k.prog[id] : null, cap = id ? HIS.capituloDe(k, id) : null;
  if (!id || !p || !cap || cap.obj.t !== 'entregar') return null;
  const h = HIS.HISTORIAS[id], q = piezaHistoria(h.imperio, 'capital', ['puerto', 'mercado']); if (!q) return null;
  return { id, p, h, rec: cap.obj.rec, q, nombre: lugarHistoria(h.imperio, 'capital').nombre };
}
function almacenCercaRey() {
  const a = almacenActivo(); if (!a || enCueva || estado.mil.rey.muerto > 0) return null;
  return Math.hypot(estado.rey.x - a.q.x, estado.rey.y - a.q.y) <= 3.5 ? a : null;
}
function entrarAlmacen() {
  const a = almacenCercaRey(); if (!a) return;
  if (ctxHistoria().hostil(a.h.imperio) && !reySinEscolta()) { avisar('📦 Es un reino hostil: con soldados cerca no te dejan entrar. Ve solo.', 'mal'); return; }
  const c = ctxHistoria(), falta = Object.entries(a.rec).filter(([r, v]) => (c.rec[r] ?? 0) < (v ?? 0)).map(([r, v]) => `${(v ?? 0) - Math.floor(c.rec[r] ?? 0)} de ${r}`);
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena('mercado.mp3'); A.sonar('gente', 0.4);
  iniciarCastillo({
    escena: EL.almacenDe(a.id, a.p.cap, nombreImpH(a.h.imperio), HIS.textoRec(a.rec), falta.length ? falta.join(', ') : null, a.q.t === 'puerto'), faccion: a.h.imperio, reino: a.nombre,
    dama: a.h.dama, opciones: { a: { texto: '', efecto: '' }, b: { texto: '', efecto: '' } },
    rey: spriteReyActual, guardia: () => null, sonar: (n, v) => A.sonar(n as never, v), elegir: () => null,
    cumplir: (pistas) => {
      const r = HIS.entregar(estado.emerg.his, ctxHistoria()); if (r.no) { avisar(`📦 ${r.no}`, 'mal'); return; }
      const extra = EL.REL_ENTREGA + Math.min(3, pistas) * EL.REL_ALMACEN; r.paso!.rel += extra;
      r.paso!.avisos.unshift({ texto: `📦 Entregado en persona en el ${a.q.t === 'puerto' ? 'almacén del puerto' : 'mercado'} de ${a.nombre}: relación +${extra}.`, tipo: 'bien' });
      aplicarPasoHistoria(r.paso!, r.coste ?? {});
    },
    salir: (res) => { enCueva = false; teclas.clear(); A.musicaEscena(null); if (!res.cumplio) avisar('📦 Sales sin cerrar la entrega. Puedes volver, o entregar desde el panel de la historia.'); guardar(); },
  });
}
/** Templo mayor de la capital de la historia en los capítulos de «relación» (una ofrenda por capítulo). */
function temploActivo() {
  const k = estado.emerg.his, id = k.activa, p = id ? k.prog[id] : null, cap = id ? HIS.capituloDe(k, id) : null;
  if (!id || !p || !cap || cap.obj.t !== 'rel' || !HIS.puedeOfrenda(k)) return null;
  const h = HIS.HISTORIAS[id], q = piezaHistoria(h.imperio, 'capital', ['templo']); if (!q) return null;
  return { id, p, h, n: cap.obj.n, q, nombre: lugarHistoria(h.imperio, 'capital').nombre };
}
function temploCercaRey() {
  const a = temploActivo(); if (!a || enCueva || estado.mil.rey.muerto > 0) return null;
  return Math.hypot(estado.rey.x - a.q.x, estado.rey.y - a.q.y) <= 3.5 ? a : null;
}
function entrarTemplo() {
  const a = temploCercaRey(); if (!a) return;
  const sube = HIS.OFRENDA_REL;
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena('lamento.mp3');
  iniciarCastillo({
    escena: EL.temploDe(a.id, a.p.cap, nombreImpH(a.h.imperio), ctxHistoria().rel(a.h.imperio), a.n, sube), faccion: a.h.imperio, reino: a.nombre,
    dama: a.h.dama, opciones: { a: { texto: '', efecto: '' }, b: { texto: '', efecto: '' } },
    rey: spriteReyActual, guardia: () => null, sonar: (n, v) => A.sonar(n as never, v), elegir: () => null,
    cumplir: (pistas) => {
      if (!HIS.hacerOfrenda(estado.emerg.his)) return;
      const extra = sube + Math.min(3, pistas) * EL.REL_OFRENDA_PISTA;
      aplicarPasoHistoria({ avisos: [{ texto: `🕯 Ofrenda en el templo de ${a.nombre}: relación +${extra}.`, tipo: 'bien' }], premio: {}, rel: extra });
    },
    salir: (res) => { enCueva = false; teclas.clear(); A.musicaEscena(null); if (!res.cumplio) avisar('🕯 Sales del templo sin hacer la ofrenda. Puedes volver a entrar.'); guardar(); },
  });
}
/** Templo de cualquier ciudad conocida (visita libre: ofrenda de 20 de oro, +1 de relación cada 10 min). */
function temploLibreCerca() { return piezaLibreCerca('templo'); }
const ofrendasPagadas = new Map<string, number>();
function entrarTemploLibre() {
  const t = temploLibreCerca(); if (!t) return;
  if (t.hostil && !reySinEscolta()) { avisar('🕯 Es una ciudad hostil: con soldados cerca te reconocerían. Aléjalos y entra solo.', 'mal'); return; }
  const idH = HIS.IDS.find((id) => HIS.HISTORIAS[id].imperio === t.f) ?? 'marfil', clave = `${Math.round(t.x)},${Math.round(t.y)}`;
  const puede = Date.now() - (ofrendasPagadas.get(clave) ?? 0) >= 600000;
  const lore = HIS.IDS.filter((id) => HIS.HISTORIAS[id].imperio === t.f).map((id) => `Rezamos por ${HIS.HISTORIAS[id].dama.nombre}. ${HIS.HISTORIAS[id].resumen}`);
  enCueva = true; minando = null; teclas.clear(); A.musicaEscena('lamento.mp3');
  iniciarCastillo({
    escena: EL.temploLibre(idH, `Templo de ${t.nombre}`, nombreImpH(t.f), puede, lore), faccion: t.f, reino: t.nombre,
    dama: HIS.HISTORIAS[idH].dama, opciones: { a: { texto: '', efecto: '' }, b: { texto: '', efecto: '' } },
    rey: spriteReyActual, guardia: () => null, sonar: (n, v) => A.sonar(n as never, v), elegir: () => null,
    cumplir: () => {
      const rec = estado.eco.rec as Record<string, number>;
      if (!puede) return;
      if ((rec.oro ?? 0) < EL.ORO_OFRENDA) { avisar(`🕯 No llevas ${EL.ORO_OFRENDA} de oro para la ofrenda.`, 'mal'); return; }
      rec.oro -= EL.ORO_OFRENDA; ofrendasPagadas.set(clave, Date.now());
      if (!esReinoH(t.f) && !t.hostil) { const q = estado.imperios[t.f]; if (q) q.rel = Math.min(100, q.rel + 1); avisar(`🕯 Ofrenda en el templo de ${t.nombre} (−${EL.ORO_OFRENDA} oro): relación +1.`, 'bien'); firmaImperios = ''; }
      else avisar(`🕯 Ofrenda en el templo de ${t.nombre} (−${EL.ORO_OFRENDA} oro). Los sacerdotes la aceptan, aunque su rey no te quiera.`);
    },
    salir: () => { enCueva = false; teclas.clear(); A.musicaEscena(null); guardar(); },
  });
}
/** Campamento enemigo de la batalla de historia activa (lo defienden como un campamento; cada oleada, uno nuevo). */
function campHistoria(): C.Campamento[] {
  const b = HIS.batallaActiva(estado.emerg.his); if (!b) return [];
  const l = lugarHistoria(b.imperio, b.donde), era = E.eraDe(estado.eco);
  if (b.solo && !(Math.hypot(estado.rey.x - l.x, estado.rey.y - l.y) < HIS_RADIO + 25 && reySinEscolta())) return []; // pelea en solitario: sólo si el Rey va solo
  const k = estado.emerg.his, p = k.activa ? k.prog[k.activa] : null, vi = p ? VIL.villanoAhora(k.activa, p.cap, p.ola) : null, mult = b.mult * (1 + (b.solo ? 0.15 : 0.3) * (era - 1));
  return [{ clave: b.clave, x: l.x, y: l.y, nivel: 4, guardia: b.guardia as C.TipoU[], mult, ...(vi ? { jefe: { tipo: vi.tipo, nombre: vi.nombre, mult: mult * vi.fuerza } } : {}) }];
}
/** v0.99.119: enemistad desde casa: el enemigo de la historia asalta tu ciudad (llega por el lado de su reino). */
let asaltoHis = false;
function tickAsaltoHistoria() {
  const k = estado.emerg.his;
  if (!asaltoHis) HIS.asaltoPerdido(k); // se recargó la partida a mitad del asalto: vuelve a venir
  const a = HIS.asaltoPendiente(k), ci = estado.ciudad;
  if (!a || !ci || hordaActiva || estado.final.asedio) return;
  const era = E.eraDe(estado.eco), m = a.mult * (1 + 0.3 * (era - 1)), l = lugarHistoria(a.imperio, 'capital'), ang = Math.atan2(l.y - ci.y, l.x - ci.x);
  let sx = ci.x, sy = ci.y + ci.radio + 16;
  for (let i = 0; i < 60; i++) {
    const an = ang + (Math.random() - 0.5) * (i > 30 ? 6 : 1.4), r = ci.radio + (a.asesinos ? 4 : 16), x = ci.x + Math.cos(an) * r, y = ci.y + Math.sin(an) * r;
    if (transitable(x, y)) { sx = x; sy = y; break; }
  }
  for (const t of a.tropas) C.crearUnidad(estado.mil, t as C.TipoU, 'horda', sx + (Math.random() - 0.5) * 3, sy + (Math.random() - 0.5) * 3, { horda: true, mult: m });
  { const p = k.activa ? k.prog[k.activa] : null, vi = p ? VIL.villanoAhora(k.activa, p.cap, p.ola) : null; if (vi) C.crearUnidad(estado.mil, vi.tipo, 'horda', sx, sy, { horda: true, mult: m * vi.fuerza, nombre: vi.nombre }); } // v0.99.142: villano en el asalto
  HIS.asaltoLanzado(k); asaltoHis = true; hordaActiva = true; A.musicaBatalla(true); A.sonar('horda');
  avisar(`🔥 ${a.nombre}: ¡${nombreImpH(a.imperio)} ataca tu ciudad${a.asesinos ? ' por sorpresa, ya están dentro de las murallas' : ''}! Que no lleguen a saquearla.`, 'mal');
  JG.flotar(sx, sy - 2, '🔥 ¡ASALTO!', '#ff8a70', true);
}
/** v0.99.118: de incógnito (historia del Rey aventurero, el Rey sin escolta), las guarniciones de esa ciudad no le atacan. */
function filtrarIncognito(l: C.Campamento[]): C.Campamento[] {
  const id = estado.emerg.his.activa; if (!id) return l;
  const h = HIS.HISTORIAS[id]; if ((h.dinamica !== 'rpg' && h.dinamica !== 'mixta') || !reySinEscolta()) return l; // v0.99.120: también en las mixtas
  const ps = (['aldea', 'capital'] as const).map((d) => lugarHistoria(h.imperio, d).pueblo), lejos = (q: { x: number; y: number }) => ps.every((p) => Math.hypot(q.x - p.x, q.y - p.y) > 40);
  // los guardias que ya estaban fuera vuelven a la ciudad (salvo los que ya pelean, heridos)
  const m = estado.mil; m.unidades = m.unidades.filter((u) => u.bando === 'rey' || !u.campamento || u.campamento.startsWith('hist:') || lejos(u) || u.vida < C.vidaMax(u));
  return l.filter((k) => k.clave.startsWith('hist:') || lejos(k));
}
function aplicarPasoHistoria(r: HIS.Paso, coste?: HIS.Rec) {
  const rec = estado.eco.rec as Record<string, number>;
  for (const [k, v] of Object.entries(coste ?? {})) rec[k] = Math.max(0, (rec[k] ?? 0) - (v ?? 0));
  for (const [k, v] of Object.entries(r.premio)) rec[k] = (rec[k] ?? 0) + (v ?? 0);
  const id = estado.emerg.his.activa ?? r.final?.id;
  if (r.rel && id) { const q = estado.imperios[HIS.HISTORIAS[id].imperio]; if (q) q.rel = Math.max(-100, Math.min(100, q.rel + r.rel)); }
  for (const m of r.avisos) if (!(r.nueva && opcionCartas() && m.texto.includes(`Nueva historia: «${HIS.HISTORIAS[r.nueva].titulo}»`))) avisar(m.texto, m.tipo); // la historia nueva sale en su carta
  if (r.nueva) nuevasPendientes.push(r.nueva);
  if (r.final) {
    finalPendiente = r.final; // v0.99.130: carta del final
    A.sonar(r.final.fin === 'tragico' ? 'derrota' : 'victoria');
    if (r.final.fin === 'tragico') { A.musicaEscena('lamento.mp3'); setTimeout(() => A.musicaEscena(null), 75000); } // v0.99.128: un lamento por la historia perdida
    else if (HIS.HISTORIAS[r.final.id].finales[r.final.fin].esposa) { A.sonar('campana', 0.8); setTimeout(() => A.sonar('aplauso', 0.5), 600); } // boda
  }
  else if (r.avisos.length) A.sonar('objetivo', 0.6);
  if (r.nueva) A.sonar('objetivo', 0.6);
  if (r.avisos.length || coste) { firmaImperios = ''; guardar(); if (!$('dlg-imperios').hidden) pintarImperios(); }
}
// ---- v0.99.130: momentos narrativos del modo historia ----
/** Final pendiente de mostrar (si llegó dentro del castillo o con otra carta abierta). */
let finalPendiente: { id: HIS.IdHist; fin: HIS.IdFinal } | null = null;
/** Historias recién descubiertas cuya carta aún no se ha enseñado. */
const nuevasPendientes: HIS.IdHist[] = [];
function urlDama(id: HIS.IdHist) { const f = RTR.DAMAS[id]; return f ? RTR.retrato(f, 'dama:' + id).toDataURL() : ''; }
/** Carta grande: la protagonista cuenta el capítulo nuevo (o el final) con su retrato. */
function mostrarCartaHistoria(id: HIS.IdHist, sub: string, titulo: string, texto: string, obj: string, triste = false, extras?: { texto: string; f: () => void } | { texto: string; f: () => void }[]) {
  const lista = extras ? (Array.isArray(extras) ? extras : [extras]) : [], extra = lista[0];
  const h = HIS.HISTORIAS[id], div = document.createElement('div');
  div.id = 'carta-his';
  div.innerHTML = `<div class="hoja"><img class="retr" src="${urlDama(id)}" alt="" ${triste ? 'style="filter:grayscale(1) brightness(0.8)"' : ''}><div><div class="sub">${esc(sub)}</div><h2>${esc(titulo)}</h2>
    <div class="sub" style="text-transform:none;letter-spacing:0">${esc(h.dama.nombre)}, ${esc(h.dama.titulo)}</div><p></p><div class="obj">${esc(obj)}</div></div>
    <div class="bot">${lista.map((x, i) => `<button data-test="carta-his-extra${i ? i + 1 : ''}" style="margin-right:8px">${esc(x.texto)}</button>`).join('')}<button class="primario" data-test="carta-his-ok">${extra ? 'Más tarde' : 'Continuar ▶'}</button></div></div>`;
  document.body.appendChild(div);
  const pEl = div.querySelector('p')!, btn = div.querySelector<HTMLButtonElement>('[data-test="carta-his-ok"]')!;
  lista.forEach((x, i) => { div.querySelector<HTMLButtonElement>(`[data-test="carta-his-extra${i ? i + 1 : ''}"]`)!.onclick = () => { n = texto.length; cerrar(); x.f(); }; });
  let n = 0; const tipo = setInterval(() => { n = Math.min(texto.length, n + 2); pEl.textContent = texto.slice(0, n); if (n >= texto.length) clearInterval(tipo); }, 22);
  A.sonar('pagina', 0.6);
  const cerrar = () => {
    if (n < texto.length) { n = texto.length; pEl.textContent = texto; clearInterval(tipo); return; }
    clearInterval(tipo); div.remove(); document.removeEventListener('keydown', tecla, true); A.sonar('clic', 0.4);
  };
  const tecla = (e: KeyboardEvent) => { if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); } };
  btn.onclick = cerrar; div.onclick = (e) => { if (e.target === div) cerrar(); };
  document.addEventListener('keydown', tecla, true);
}
/** Se llama a menudo: enseña la carta del capítulo nuevo si el jugador aún no la ha visto. */
function revisarCartaHistoria() {
  if (enInicio || enCueva || document.getElementById('carta-his')) return;
  const k = estado.emerg.his;
  if (!opcionCartas()) { finalPendiente = null; nuevasPendientes.length = 0; const a = k.activa, pa = a ? k.prog[a] : undefined; if (pa) pa.visto = pa.cap; return; }
  if (finalPendiente) {
    const { id, fin } = finalPendiente, h = HIS.HISTORIAS[id], f = h.finales[fin]; finalPendiente = null;
    const tb = HIS.textoBono(HIS.bonoFinal(id, fin));
    // v0.99.138: qué hacer después (ver a la nueva esposa, empezar otra historia o descubrir más)
    const c = ctxHistoria(), sig = HIS.IDS.find((i) => i !== id && !k.prog[i]?.fin && k.ofrecidas.includes(i) && !HIS.motivoNoEmpezar(k, i, c));
    const quedan = HIS.IDS.filter((i) => !k.ofrecidas.includes(i)).length;
    const mas = sig ? ` Te espera «${HIS.HISTORIAS[sig].titulo}» (${nombreImpH(HIS.HISTORIAS[sig].imperio)}).` : quedan ? ` Quedan ${quedan} historias por descubrir: viaja con el Rey a otros reinos.` : ' Has descubierto todas las historias.';
    const siguiente = sig && !k.activa ? { texto: `📖 Empezar «${HIS.HISTORIAS[sig].titulo}»`, f: () => { const e = noCambiarHistoria() ?? HIS.empezar(k, sig, ctxHistoria()); if (e) return avisar(e, 'mal'); avisar(`📖 Empieza «${HIS.HISTORIAS[sig!].titulo}».`, 'bien'); A.sonar('objetivo', 0.5); firmaImperios = ''; guardar(); } } : undefined;
    const boton = [f.esposa ? { texto: '💍 Ir a la boda', f: () => abrirBoda(id, true) } : { texto: '📖 Epílogo', f: () => abrirEpilogo(id) }, ...(siguiente ? [siguiente] : [])];
    mostrarCartaHistoria(id, `${h.titulo} · ${fin === 'tragico' ? 'Final trágico' : 'Final'}`, f.titulo, f.texto, (f.esposa ? '💍 Se casa con el Rey. ' : '') + (tb ? 'Bono: ' + tb + '.' : '') + mas, fin === 'tragico', boton);
    return;
  }
  const nv = nuevasPendientes.shift();
  if (nv) { // v0.99.131: la protagonista de una historia nueva se presenta
    const h = HIS.HISTORIAS[nv], c = ctxHistoria(), no = HIS.motivoNoEmpezar(k, nv, c);
    mostrarCartaHistoria(nv, `Nueva historia · ${nombreImpH(h.imperio)}`, h.titulo, h.encuentro, no ? `Cuando puedas, empiézala desde Imperios (tecla I). Ahora: ${no}` : `${h.resumen} · ${HIS.NOMBRE_DINAMICA[h.dinamica]}`, false,
      no ? undefined : { texto: k.activa ? '📖 Empezarla (pausa la actual)' : '📖 Empezarla ahora', f: () => { const e = noCambiarHistoria() ?? HIS.empezar(k, nv, ctxHistoria()); if (e) return avisar(e, 'mal'); avisar(`📖 Empieza «${h.titulo}».`, 'bien'); A.sonar('objetivo', 0.5); firmaImperios = ''; guardar(); } });
    return;
  }
  const id = k.activa; if (!id) return;
  const p = k.prog[id], cap = HIS.capituloDe(k, id); if (!p || !cap || p.visto === p.cap) return;
  p.visto = p.cap;
  const h = HIS.HISTORIAS[id];
  const cas = escenaCastilloActiva();
  const obj = cap.obj.t === 'decidir' ? `⚖ Tendrás que decidir: «${cap.obj.a.texto}» o «${cap.obj.b.texto}».${cas ? ` Se decide en persona en ${cas.e.enCasa ? `${cas.sitio}, en ${cas.l.nombre}` : `${cas.e.sala} de ${cas.l.nombre}`} (sigue la flecha dorada); también puedes hacerlo por carta desde Imperios.` : ''}` : '🎯 ' + HIS.progreso(cap.obj, p, h.imperio, ctxHistoria()).texto;
  mostrarCartaHistoria(id, `${h.titulo} · Capítulo ${p.cap + 1} de ${h.caps.length}`, cap.titulo, cap.texto, obj);
}
/** Diario: capítulos ya jugados y decisiones tomadas. */
function diarioHistoria(id: HIS.IdHist, p: HIS.Prog) {
  const h = HIS.HISTORIAS[id], hasta = p.fin ? h.caps.length : p.cap; let d = 0;
  const filas = h.caps.slice(0, hasta).map((c, i) => {
    let dec = '';
    if (c.obj.t === 'decidir') { const m = p.marcas[d++]; if (m) dec = `<br><b style="color:var(--latón)">⚖ Elegiste: ${esc(c.obj[m].texto)}</b>`; }
    return `<li><b>${i + 1}. ${esc(c.titulo)}</b> <small>${esc(c.texto)}</small>${dec}</li>`;
  }).join('');
  return filas ? `<details class="nota"><summary>📜 Diario: ${hasta} capítulo${hasta === 1 ? '' : 's'} vivido${hasta === 1 ? '' : 's'}</summary><ol style="padding-left:18px;margin:6px 0">${filas}</ol></details>` : '';
}
let firmaHisHud = '', hisHudPlegado = (() => { try { return localStorage.getItem('his-hud-plegado') === '1'; } catch { return false; } })();
/** Recuadro fijo con el capítulo y el objetivo de la historia en curso. */
function pintarHisHud() {
  const box = $('his-hud'), k = estado.emerg.his, id = k.activa, cap = id ? HIS.capituloDe(k, id) : null;
  const vis = !enInicio && !!id && !!cap; box.hidden = !vis; if (!vis) { firmaHisHud = ''; return; }
  const h = HIS.HISTORIAS[id!], p = k.prog[id!]!, pr = cap!.obj.t === 'decidir' ? { texto: 'Toma la decisión' + (escenaCastilloActiva() ? (escenaCastilloActiva()!.e.enCasa ? ' en tu salón del trono (flecha dorada)' : ' en el castillo (flecha dorada)') : ''), frac: 0 } : HIS.progreso(cap!.obj, p, h.imperio, ctxHistoria());
  if ($('guia').hidden) { const mo = $('mini-obj'), t = `📖 ${p.cap + 1}/${h.caps.length} · ${cap!.titulo}`; mo.hidden = false; if (mo.textContent !== t) mo.textContent = t; } // v0.99.131: en el móvil, la línea de objetivo muestra la historia
  const firma = `${id}${p.cap}${pr.texto}${Math.round(pr.frac * 50)}${hisHudPlegado}`;
  if (firma === firmaHisHud) return; firmaHisHud = firma;
  box.classList.toggle('plegada', hisHudPlegado);
  box.innerHTML = `<div class="cab"><img class="retr" src="${urlDama(id!)}" width="32" height="32" alt=""><div style="flex:1;min-width:0"><b>📖 ${esc(cap!.titulo)}</b><br><small>${esc(h.titulo)} · cap. ${p.cap + 1}/${h.caps.length}</small></div><button class="mini" data-hh="plegar" title="Plegar">${hisHudPlegado ? '+' : '–'}</button></div>
    <div class="det"><div class="pasos"><div style="width:${Math.round(pr.frac * 100)}%"></div></div>🎯 ${esc(pr.texto)}</div>`;
}
$('his-hud').addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('[data-hh]')) { hisHudPlegado = !hisHudPlegado; try { localStorage.setItem('his-hud-plegado', hisHudPlegado ? '1' : '0'); } catch { /* sin almacenamiento */ } pintarHisHud(); return; }
  abrirImperios();
});
/** v0.99.126: retrato pixel art de la protagonista de una historia (como <img>). */
const retratosHTML = new Map<string, string>();
function retratoDama(id: HIS.IdHist, px = 40) {
  let u = retratosHTML.get(id); if (!u) { const f = RTR.DAMAS[id]; u = f ? RTR.retrato(f, 'dama:' + id).toDataURL() : ''; retratosHTML.set(id, u); }
  return u ? `<img src="${u}" alt="" width="${px}" height="${px}" style="image-rendering:pixelated;vertical-align:middle;border-radius:4px;margin-right:4px">` : HIS.HISTORIAS[id].dama.retrato;
}
function retratoCorte(origen: string, nombre: string, px = 40) {
  const k = 'corte:' + origen + ':' + nombre; let u = retratosHTML.get(k);
  if (!u) { u = RTR.retrato(RTR.fichaCorte(origen, nombre), k).toDataURL(); retratosHTML.set(k, u); }
  return `<img src="${u}" alt="" width="${px}" height="${px}" style="image-rendering:pixelated;vertical-align:middle;border-radius:4px;margin-right:4px">`;
}
/** v0.99.148: «a unas N casillas al Noreste» desde el Rey. */
function rumboA(x: number, y: number): string {
  const dx = x - estado.rey.x, dy = y - estado.rey.y, d = Math.round(Math.hypot(dx, dy) / 10) * 10;
  const pts = ['Este', 'Sureste', 'Sur', 'Suroeste', 'Oeste', 'Noroeste', 'Norte', 'Noreste'], i = Math.round(Math.atan2(dy, dx) / (Math.PI / 4) + 8) % 8;
  return d < 20 ? 'está muy cerca de ti' : `a unas ${d} casillas al ${pts[i]}`;
}
function panelHistorias() {
  const k = estado.emerg.his, c = ctxHistoria();
  const act = k.activa ? HIS.HISTORIAS[k.activa] : null, cap = k.activa ? HIS.capituloDe(k, k.activa) : null;
  let cuerpo = '';
  if (act && cap) {
    const p = k.prog[act.id]!, pr = HIS.progreso(cap.obj, p, act.imperio, c);
    const accion = cap.obj.t === 'decidir'
      ? (['a', 'b'] as const).map((w) => { const o = (cap.obj as Extract<HIS.Obj, { t: 'decidir' }>)[w]; return `<button class="mini primario" data-his="decidir:${w}" title="${esc(o.efecto)}">${esc(o.texto)}</button>`; }).join(' ')
      : cap.obj.t === 'operacion' && p.op === undefined ? `<button class="mini ${Object.entries(cap.obj.coste).every(([r, v]) => (c.rec[r] ?? 0) >= (v ?? 0)) ? 'primario' : ''}" data-his="operar">${esc(pr.texto)} · ▶ Lanzar</button>`
      : cap.obj.t === 'entregar' ? `<button class="mini ${pr.frac >= 1 ? 'primario' : ''}" data-his="entregar" ${pr.frac >= 1 ? '' : 'disabled'}>📦 ${esc(pr.texto)}</button>`
      : `<div class="dato">🎯 ${esc(pr.texto)} <b>${Math.round(pr.frac * 100)} %</b></div>`;
    const solo = (cap.obj.t === 'batalla' && cap.obj.solo) || cap.obj.t === 'estancia', cas = escenaCastilloActiva();
    const lejos = cas ? (castilloCercaRey() ? `<div class="nota"><button class="mini primario" data-his="castillo">${cas.e.enCasa ? '👑' : '🏰'} Entrar en ${esc(cas.sitio)}</button> Decide en persona: relación +${EC.REL_PRESENCIA} y hasta +3 más por las pistas que encuentres dentro.</div>`
      : `<div class="nota">${cas.e.enCasa ? `👑 Esta decisión se toma en audiencia, en ${esc(cas.sitio)}: lleva al Rey a ${esc(cas.l.nombre)} (sigue la flecha dorada)` : `🏰 Esta decisión se toma en ${esc(cas.e.sala)}: ve con el Rey al castillo de ${esc(cas.l.nombre)} (sigue la flecha dorada)`} y pulsa E al llegar. Decidir en persona da más relación. Si no puedes ir, decide por carta con los botones de arriba.</div>`)
      : solo ? `<div class="nota">🗡 Ve SOLO con el Rey (sigue la flecha dorada): de incógnito, la guardia de la ciudad no te ataca. Si llevas soldados cerca, te descubren. Tu ciudad sigue funcionando sola mientras tanto.${tabernaActiva() ? (tabernaCercaRey() ? ` <button class="mini primario" data-his="taberna">🍺 Entrar en la taberna</button>` : ' 🍺 La flecha lleva a la taberna: entra (E) y encuéntrate con tu contacto para cumplir el capítulo al momento (o quédate en la ciudad el tiempo que pide).') : ''}</div>`
      : cap.obj.t === 'operacion' || cap.obj.t === 'asalto' ? `<div class="nota">🏰 Se juega desde tu ciudad: ${cap.obj.t === 'operacion' ? `paga la operación y espera el resultado; si falla, lo pierdes y puedes volver a intentarlo. Construir los edificios que ayudan sube la probabilidad. ${p.op === undefined ? (consejoCercaRey() ? '<button class="mini" data-his="consejo">🕵 Entrar en la sala del consejo</button>' : '🕵 O lleva al Rey a tu castillo y entra en la sala del consejo (E): leer los informes sube la probabilidad hasta un +15 %.') : ''}` : 'ten soldados, murallas, fosos y torres listos. Si llegan a saquearte, cuenta como golpe y lo vuelven a intentar.'}</div>`
      : cap.obj.t === 'batalla' || cap.obj.t === 'guarnicion'
      ? `<div class="nota">⚔ Ocurre en su reino (sigue la flecha dorada o la marca del minimapa). Lleva tu ejército: con el Rey a pie, en tren o a bordo del barco. Lo que dejes allí no defiende tu ciudad.${cap.obj.t === 'batalla' ? (tiendaCercaRey() ? ' <button class="mini primario" data-his="tienda">⛺ Entrar en tu tienda</button>' : ` ⛺ Junto al campamento enemigo está tu tienda de campaña: entra (E) y planea el ataque con tus capitanes (cada pista, −5 % de fuerza enemiga, hasta −15 %).${HIS.planBatalla(k) ? ` Plan hecho: <b>−${Math.round(HIS.planBatalla(k) * 100)} %</b>.` : ''}`) : ''}</div>`
      : cap.obj.t === 'entregar' ? (almacenActivo() ? `<div class="nota">📦 También puedes llevarlo en persona: ve con el Rey ${almacenActivo()!.q.t === 'puerto' ? 'al puerto' : 'al mercado'} de ${esc(almacenActivo()!.nombre)} y entra en el almacén (E): relación +${EL.REL_ENTREGA} y hasta +3 más.${almacenCercaRey() ? ' <button class="mini" data-his="almacen">📦 Entrar en el almacén</button>' : ''}</div>` : '')
      : cap.obj.t === 'rel' ? (temploActivo() ? `<div class="nota">🕯 Una ofrenda en el templo de ${esc(temploActivo()!.nombre)} ayuda: relación +${HIS.OFRENDA_REL} y hasta +3 más (una vez por capítulo). Ve con el Rey y entra (E).${temploCercaRey() ? ' <button class="mini" data-his="templo">🕯 Entrar en el templo</button>' : ''}</div>` : HIS.puedeOfrenda(k) ? '' : '<div class="nota">🕯 Ya hiciste la ofrenda de este capítulo.</div>') : '';
    const aviso = (cap.obj.t === 'batalla' || cap.obj.t === 'asalto') ? `<div class="nota" style="color:#ff8a70">💀 Si te saquean la ciudad o cae el Rey en este capítulo, la historia empieza de nuevo desde el capítulo 1${HIS.reinicios(p) ? ` (derrotas: ${HIS.reinicios(p)})` : ''}.</div>`
      : c.rel(act.imperio) < -20 ? '<div class="nota" style="color:#ff8a70">⚠ Tu relación con este reino es muy mala: si se vuelve hostil, la historia acabará en tragedia.</div>' : '';
    cuerpo = `<div class="carta"><div class="quien">${retratoDama(act.id, 64)} <b>${esc(act.titulo)}</b> · ${HIS.NOMBRE_DINAMICA[act.dinamica]} · capítulo ${p.cap + 1}/${act.caps.length}: <b>${esc(cap.titulo)}</b></div><p class="nota" style="font-style:italic">${esc(cap.texto)}</p>${accion}${lejos}${aviso}${diarioHistoria(act.id, p)}</div>`;
  }
  const lista = HIS.IDS.map((id) => {
    const h = HIS.HISTORIAS[id], p = k.prog[id], imp = { nombre: nombreImpH(h.imperio) };
    if (!conocidoImpH(h.imperio)) return '';
    if (p?.fin && p.final) { const f = h.finales[p.final], tb = HIS.textoBono(HIS.bonoFinal(id, p.final)); return `<details class="dato"><summary>${f.esposa ? '💍' : p.final === 'tragico' ? '🥀' : '📜'} <b>${esc(h.titulo)}</b> (${esc(imp.nombre)}) · final: <b>${esc(f.titulo)}</b>${tb ? ` · ${tb}` : ''}</summary><p class="nota">${esc(f.texto)}</p><button class="mini" data-his="epilogo:${id}">📖 Ver el epílogo</button>${diarioHistoria(id, p)}</details>`; }
    if (k.activa === id) return '';
    if (!k.ofrecidas.includes(id)) { const l = lugarHistoria(h.imperio, 'capital'); return `<div class="dato">❔ <i>Algo pasa en ${esc(imp.nombre)}: ve con el Rey a su reino para descubrirlo.</i> <small>🧭 ${rumboA(l.pueblo.x, l.pueblo.y)}</small></div>`; }
    const no = HIS.motivoNoEmpezar(k, id, c);
    return `<div class="dato">${retratoDama(id)} <b>${esc(h.titulo)}</b> (${esc(imp.nombre)}, ${HIS.NOMBRE_TAM[h.tam]}) · ${HIS.NOMBRE_DINAMICA[h.dinamica]}${p ? ` · en pausa, capítulo ${p.cap + 1}` : ''} <small>${esc(h.resumen)}</small> <button class="mini" data-his="empezar:${id}" ${no ? `disabled title="${esc(no)}"` : ''}>${p ? '▶ Retomar' : '▶ Empezar'}</button></div>`;
  }).join('');
  const co = estado.emerg.cor, esposasCorte = co.esposas.map((e) => {
    const d = CRT.DEF[e.origen], reina = co.reina === e.origen;
    return `<div class="dato">${retratoCorte(e.origen, e.nombre)} <b>${esc(e.nombre)}</b>, ${d.titulo} · ${reina ? '👑 <b>Reina</b>' : 'consorte (⅓ del bono)'} · ${HIS.textoBono(d.bono)} ${reina ? '' : `<button class="mini" data-cor="reina:${e.origen}">👑 Hacerla Reina</button>`}</div>`;
  }).join('');
  const esposas = (k.esposas.length || co.esposas.length ? `<div class="rama-t">Esposas del Rey</div>` : '') + esposasCorte + k.esposas.map((id) => {
    const h = HIS.HISTORIAS[id], reina = k.reina === id, b = HIS.bonoFinal(id, k.prog[id]!.final!);
    return `<div class="dato">${retratoDama(id)} <b>${esc(h.dama.nombre)}</b>, ${esc(h.dama.titulo)} · ${reina ? '👑 <b>Reina</b>' : 'consorte (⅓ del bono)'} · ${HIS.textoBono(b)} ${reina ? '' : `<button class="mini" data-his="reina:${id}">👑 Hacerla Reina</button>`}</div>`;
  }).join('');
  const resumenMapa = `<p class="nota">🗺 Historias: <b>${k.ofrecidas.length}/${HIS.IDS.length}</b> descubiertas · <b>${HIS.IDS.filter((i) => k.prog[i]?.fin).length}</b> terminadas${k.activa ? ' · 1 en curso' : ''}.${k.ofrecidas.length < HIS.IDS.length ? ' Las que faltan salen abajo con su rumbo.' : ' ¡Las has descubierto todas!'}</p>`;
  return `<h3>📖 Historias de los reinos</h3>${resumenMapa}<p class="nota">Cada reino guarda una historia: se descubre yendo con el Rey a sus tierras. Dos grandes decisiones y 5 finales; sólo 3 acaban en boda. La Reina da su bono entero a tu mandato (mejor cuanto mayor es su reino); las demás esposas, un tercio. Sigues una historia cada vez.</p>${cuerpo}${lista}${esposas}${panelCorte()}`;
}
// ---------------- v0.99.136: TU HAREM ----------------
let firmaHarem = '', relojHarem = 0;
function pintarHarem() {
  const k = estado.emerg.his, co = estado.emerg.cor, ahora = Date.now() / 1000, l = HR.consortes(k, co, ahora);
  const firma = JSON.stringify([l, Math.ceil(Math.max(0, k.cambioReina - ahora) / 60), estado.reino.linaje.generacion, recuerdoHarem]);
  if (firma === firmaHarem) return; firmaHarem = firma;
  const rey = `${H.nombreRey(estado.reino.linaje)}`, espera = k.cambioReina - ahora, re = l.find((c) => c.reina);
  const carta = (c: HR.Consorte) => {
    const bono = c.tipo === 'historia' ? HIS.bonoFinal(c.id as HIS.IdHist, k.prog[c.id as HIS.IdHist]!.final!) : CRT.DEF[c.id as CRT.Origen].bono;
    const ret = c.tipo === 'historia' ? retratoDama(c.id as HIS.IdHist, 84) : retratoCorte(c.id, c.nombre, 84);
    const estadoTxt = c.luto > 0 ? `🖤 De luto · ${Math.ceil(c.luto / 60)} min` : c.reina ? '<b>Reina</b> · bono entero' : 'Consorte · ⅓ del bono';
    const boton = c.reina || c.luto > 0 ? '' : `<button class="mini" data-harem="${c.clave}" ${espera > 0 && re ? `title="Espera ${Math.ceil(espera / 60)} min"` : ''}>👑 Hacerla Reina</button>`;
    return `<div class="consorte${c.reina ? ' reina' : ''}${c.luto > 0 ? ' luto' : ''}">
      <div class="corona">${c.reina ? `<img src="${RHR.coronaPlata()}" alt="Corona de plata" width="48" height="28">` : ''}</div>
      <div class="ret">${ret}</div><div class="cojin"></div>
      <div class="placa"><div class="nom">${esc(c.nombre)}</div><div class="tit">${esc(c.titulo)}</div>
      <div class="est">${estadoTxt}</div><div class="bono">${HIS.textoBono(bono) || '—'}</div>${boton}${c.tipo === 'historia' ? ` <button class="mini" data-recuerdo="${c.id}">📖 Recuerdos</button>` : ''}</div></div>`;
  };
  // v0.99.145: recuerdos de una esposa con historia (lo que vivisteis, las decisiones y el final) y revivir la boda
  const rid = recuerdoHarem && k.prog[recuerdoHarem]?.final ? recuerdoHarem : null;
  const recuerdo = rid ? (() => { const h = HIS.HISTORIAS[rid], p = k.prog[rid]!, f = h.finales[p.final!];
    return `<div class="harem-recuerdo">${retratoDama(rid, 96)}<div><h3>📖 ${esc(h.titulo)} · ${esc(h.dama.nombre)}</h3><p class="nota"><i>${esc(h.encuentro)}</i></p><p class="nota">${esc(h.resumen)}</p>
      <p class="nota">💍 <b>${esc(f.titulo)}</b>: ${esc(f.texto)}</p><p class="nota">«${esc(EL.VOTOS[rid])}»</p><p class="nota">🚩 Su estandarte ondea sobre tu castillo.</p>${diarioHistoria(rid, p)}
      <button class="mini primario" data-boda="${rid}">💍 Revivir la boda</button> <button class="mini" data-epilogo="${rid}">🏰 Revivir el epílogo</button> <button class="mini" data-recuerdo="">Cerrar</button></div></div>`; })() : '';
  $('harem-cuerpo').innerHTML = `<p class="nota">👑 ${esc(rey)} · generación ${estado.reino.linaje.generacion}${re ? ` · reina con <b>${esc(re.nombre)}</b>` : l.length ? ' · <b>sin Reina</b> (todas de luto)' : ''}.
    La Reina da su bono entero; las demás, un tercio. Puedes turnarlas${espera > 0 && re ? ` (próximo cambio en ${Math.ceil(espera / 60)} min)` : ''}.
    Si el Rey muere, su Reina guarda <b>luto ${HR.LUTO_REINA / 60} min</b> (sin bono ni corona) y el heredero reina con la siguiente de la fila.</p>
    <div class="harem-sala" style="background-image:url(${RHR.fondoSala()})"><div class="harem-fila">${l.length ? l.map(carta).join('') : '<div class="harem-vacio">La sala está vacía… Cásate en los finales de boda de las historias de los reinos (📖 Imperios) o corteja a una dama de tu corte.</div>'}</div></div>${recuerdo}`;
}
let recuerdoHarem: HIS.IdHist | null = null;
function abrirHarem() { firmaHarem = ''; pintarHarem(); $('dlg-harem').hidden = false; A.sonar('menu-abrir'); clearInterval(relojHarem); relojHarem = window.setInterval(() => { if ($('dlg-harem').hidden) clearInterval(relojHarem); else pintarHarem(); }, 1000); }
$('b-harem').onclick = abrirHarem;
$('b-cerrar-harem').onclick = () => { $('dlg-harem').hidden = true; clearInterval(relojHarem); };
$('dlg-harem').addEventListener('click', (e) => {
  const rc = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-recuerdo]');
  if (rc) { recuerdoHarem = (rc.dataset.recuerdo || null) as HIS.IdHist | null; A.sonar('pagina', 0.5); pintarHarem(); return; }
  const ep = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-epilogo]');
  if (ep) { $('dlg-harem').hidden = true; clearInterval(relojHarem); abrirEpilogo(ep.dataset.epilogo as HIS.IdHist, true); return; }
  const bo = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-boda]');
  if (bo) { $('dlg-harem').hidden = true; clearInterval(relojHarem); abrirBoda(bo.dataset.boda as HIS.IdHist); return; }
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-harem]'); if (!b) { if (e.target === $('dlg-harem')) $('b-cerrar-harem').click(); return; }
  const no = HR.coronar(estado.emerg.his, estado.emerg.cor, b.dataset.harem!, Date.now() / 1000); if (no) return avisar(no, 'mal');
  const r = HR.reina(estado.emerg.his, estado.emerg.cor, Date.now() / 1000); avisar(`👑 ${r?.nombre} es ahora la Reina.`, 'bien'); A.sonar('objetivo', 0.5);
  firmaImperios = ''; firmaHarem = ''; guardar(); pintarHarem();
});
// ---------------- v0.99.137: TU PANTEÓN ----------------
let firmaPanteon = '', relojPanteon = 0;
const retratosDios = new Map<string, string>();
const imgDios = (id: string) => { let u = retratosDios.get(id); if (!u) { u = RDI.retratoDios(id).toDataURL(); retratosDios.set(id, u); } return u; };
function reyEnTemplo() {
  return estado.eco.edificios.some((b) => b.tipo === 'templo' && E.activo(b) && Math.hypot(estado.rey.x - (b.x + HU.tam(b)[0] / 2), estado.rey.y - (b.y + HU.tam(b)[1] / 2)) < 7);
}
const ctxRitual = (): DIO.CtxRitual => ({ rec: estado.eco.rec as Record<string, number>, items: estado.mochila as Record<string, number>, enTemplo: reyEnTemplo(), bestias: estado.establo.lista.filter((b) => b.crece <= 0).map((b) => ({ id: b.id, nombre: b.nombre })) });
const horasTxt = (seg: number) => { const m = Math.max(0, Math.ceil(seg / 60)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
function pintarPanteon() {
  const pa = estado.panteon, so = estado.sociedad, fe = SO.fe(so, 'r_propia'), c = ctxRitual();
  const ids = Object.keys(pa.dioses) as DIO.IdDios[];
  const firma = JSON.stringify([ids.map((i) => [Math.round(pa.dioses[i]!.favor), Math.ceil(DIO.faltaRitual(pa, i) / 60), DIO.motivoNoRitual(pa, i, c), pa.dioses[i]!.cebada]), Math.round(fe * 100), c.bestias.length]);
  if (firma === firmaPanteon) return; firmaPanteon = firma;
  const carta = (id: DIO.IdDios) => {
    const d = DIO.def(id), cu = pa.dioses[id]!, est = DIO.estadoDe(cu.favor), falta = DIO.faltaRitual(pa, id), no = DIO.motivoNoRitual(pa, id, c);
    const efecto = est === 'bendice' ? `✨ Bendice: ${DIO.textoBendicion(d.bendicion)}` : est === 'castiga' ? `🔥 Castiga: ${DIO.textoBendicion(d.castigo)}` : '😐 Ni bendice ni castiga (favor bajo)';
    const r = d.ritual;
    const prog = r.t === 'caza' ? ` · presas ${Math.min(r.n, pa.cazas - cu.caza0)}/${r.n}` : r.t === 'batalla' ? ` · abatidos ${Math.min(r.n, pa.abatidos - cu.abat0)}/${r.n}` : '';
    const sacr = r.t === 'sacrificio' ? (c.bestias.length ? `<select class="mini" data-bes="${id}">${c.bestias.map((b) => `<option value="${b.id}" ${cu.cebada === b.id ? 'selected' : ''}>${esc(b.nombre)}${cu.cebada === b.id ? ' (cebada)' : ''}</option>`).join('')}</select>${r.comida > 0 ? ` <button class="mini" data-dios="cebar:${id}">🍖 Cebar (${r.comida} comida)</button>` : ''}` : '<div class="nota">Necesitas una bestia adulta en tu establo.</div>') : '';
    return `<div class="dios ${est}${d.invoca ? ' mayor' : ''}">
      <div class="ret"><img src="${imgDios(id)}" alt="" width="150" height="150"></div>
      <div class="placa"><div class="nom">${esc(d.nombre)}</div><div class="tit">${esc(d.titulo)}</div>
      <div class="tipo">${d.invoca ? `🌟 Dios mayor · ${d.invoca.map((x) => SO.DOGMAS[x].nombre).join(' + ')}` : `Patrón · ${d.dogmas!.filter((x) => so.propia?.dogmas.includes(x)).map((x) => SO.DOGMAS[x].nombre).join(', ') || 'Cientifismo'}`}</div>
      <div class="favor"><i style="width:${Math.round(cu.favor)}%"></i><span>Favor ${Math.round(cu.favor)}</span></div>
      <div class="ef">${efecto}</div>
      <div class="rit">🕯 Cada ${d.cada} h de juego: ${esc(d.textoRitual)}${prog}<br>${falta > 0 ? `⏳ Toca en ${horasTxt(falta)}` : `<b class="neg">¡Toca ya! (−${DIO.CAIDA_HORA} de favor por hora)</b>`}</div>
      ${d.ira && Object.keys(d.ira).length ? `<div class="ira">⚡ Le enfurece: ${Object.keys(d.ira).map((k) => IRA_TXT[k] ?? k).join(', ')}</div>` : ''}
      ${sacr}
      <button class="mini ${no ? '' : 'primario'}" data-dios="celebrar:${id}" ${no ? `title="${esc(no)}"` : ''}>🔱 Celebrar el ritual</button>${no ? `<div class="por">${esc(no)}</div>` : ''}
      <details class="lore"><summary>Leyenda</summary>${esc(d.lore)}</details></div></div>`;
  };
  $('panteon-cuerpo').innerHTML = !so.propia
    ? `<div class="harem-vacio">Aún no tienes religión propia. Construye un Templo y funda la tuya en 👥 Ciudadanía: según los dogmas que elijas (de 0 a ${SO.MAX_DOGMAS}) vendrán unos dioses u otros. Sin dogmas también hay dios: Áxion, el del Cientifismo.</div>`
    : `<p class="nota">✨ <b>${esc(so.propia.nombre)}</b> · ${Math.round(fe * 100)} % de tus vecinos convertidos. ${c.enTemplo ? '🔱 <b>El Rey está en tu Templo</b>: puede celebrar rituales.' : '🔱 Los rituales se celebran con el Rey en tu Templo.'}
      Favor 40 o más: el dios bendice; por debajo de 20, castiga. Al principio el pueblo se queja de los dioses estrictos; cuando se convierte, lo que les ofende cuenta de verdad.</p>
      <div class="panteon-sala" style="background-image:url(${fondoPanteon()})"><div class="harem-fila">${ids.map(carta).join('')}</div></div>`;
}
const IRA_TXT: Record<string, string> = { carne: 'que entre carne en la ciudad', cazar: 'cazar', dulce: 'comer dulce', comer: 'comer manjares', cazar_raro: 'cazar animales raros', cazar_cerdo: 'cazar jabalíes', cerdo: 'comer cerdo', comerciar: 'comerciar', talar: 'talar', paz: 'firmar paces', guerra: 'declarar guerras', matar: 'matar', cazar_ave: 'cazar aves', cazar_reptil: 'cazar reptiles', construir_industria: 'construir industria' };
let fondoPanteonU = '';
/** Sala del templo de los dioses: columnas, braseros y un cielo estrellado. */
function fondoPanteon() {
  if (fondoPanteonU) return fondoPanteonU;
  const W = 320, H = 150, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!;
  const R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  for (let y = 0; y < 100; y++) R(`rgb(${20 + y / 4},${10 + y / 6},${40 + y / 3})`, 0, y, W, 1);
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) R(r() < 0.2 ? '#ffe8a0' : '#ffffff', Math.floor(r() * W), Math.floor(r() * 90), 1, 1);
  g.fillStyle = '#e8e0ff22'; g.beginPath(); g.arc(250, 30, 16, 0, Math.PI * 2); g.fill(); R('#f4f0ff', 244, 24, 12, 12); R('#d8d0f0', 248, 28, 4, 3);
  for (let y = 100; y < H; y += 8) for (let x = 0; x < W; x += 16) { R(((x / 16 + y / 8) % 2) ? '#3a3448' : '#2e2a3a', x + ((y / 8) % 2) * 8, y, 16, 8); }
  R('#00000055', 0, 100, W, 3);
  for (const cx of [10, 70, 130, 190, 250, 300]) { R('#c8c0d8', cx, 14, 12, 88); R('#a8a0b8', cx + 9, 14, 3, 88); R('#e8e0f0', cx - 3, 10, 18, 5); R('#e8e0f0', cx - 3, 98, 18, 4); }
  R('#8a7aa8', 0, 0, W, 10); R('#e8c84a', 0, 9, W, 1);
  for (const bx of [40, 160, 280]) { R('#3a2a1a', bx - 4, 88, 8, 12); R('#5a4a3a', bx - 7, 84, 14, 4); R('#ff8a2a', bx - 4, 78, 8, 6); R('#ffe070', bx - 2, 76, 4, 4); g.fillStyle = '#ffa04022'; g.beginPath(); g.arc(bx, 80, 22, 0, Math.PI * 2); g.fill(); }
  fondoPanteonU = cv.toDataURL(); return fondoPanteonU;
}
function abrirPanteon() { firmaPanteon = ''; pintarPanteon(); $('dlg-panteon').hidden = false; A.sonar('menu-abrir'); clearInterval(relojPanteon); relojPanteon = window.setInterval(() => { if ($('dlg-panteon').hidden) clearInterval(relojPanteon); else pintarPanteon(); }, 1000); }
$('b-panteon').onclick = abrirPanteon;
/** Vista previa de los dioses al elegir dogmas para fundar la religión. */
document.addEventListener('change', (e) => {
  if (!(e.target as HTMLElement).matches?.('[data-dogma]')) return;
  const dog = [...document.querySelectorAll<HTMLInputElement>('[data-dogma]:checked')].map((x) => x.dataset.dogma as SO.Dogma), pv = document.getElementById('prev-dioses'); if (!pv) return;
  pv.innerHTML = dog.length > SO.MAX_DOGMAS ? `⚠ Como mucho ${SO.MAX_DOGMAS} dogmas.` : `🔱 Tus dioses serán: ${DIO.panteonDe(dog).map((x) => `<img src="${imgDios(x.id)}" width="28" height="28" style="image-rendering:pixelated;vertical-align:middle;border-radius:4px"> <b>${esc(DIO.def(x.id).nombre)}</b> (${esc(DIO.def(x.id).titulo)})`).join(' · ')}`;
});
$('b-cerrar-panteon').onclick = () => { $('dlg-panteon').hidden = true; clearInterval(relojPanteon); };
$('dlg-panteon').addEventListener('click', (e) => {
  if (e.target === $('dlg-panteon')) { $('b-cerrar-panteon').click(); return; }
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-dios]'); if (!b) return;
  const [acc, idS] = b.dataset.dios!.split(':'), id = idS as DIO.IdDios, pa = estado.panteon, d = DIO.def(id);
  const sel = document.querySelector<HTMLSelectElement>(`[data-bes="${id}"]`), bes = sel ? +sel.value : undefined;
  if (acc === 'cebar') {
    if (bes === undefined) return avisar('Elige una bestia.', 'mal');
    const r = DIO.cebar(pa, id, bes, estado.eco.rec as Record<string, number>); if (r.no) return avisar(r.no, 'mal');
    for (const [k, v] of Object.entries(r.coste ?? {})) (estado.eco.rec as Record<string, number>)[k] -= v;
    avisar(`🍖 Ceban a ${estado.establo.lista.find((x) => x.id === bes)?.nombre} para ${d.nombre}. Cuando quieras, celebra el sacrificio.`, 'bien');
  } else if (acc === 'celebrar') {
    const r = DIO.celebrar(pa, id, ctxRitual(), bes); if (r.no) return avisar(r.no, 'mal');
    for (const [k, v] of Object.entries(r.rec ?? {})) (estado.eco.rec as Record<string, number>)[k] -= v;
    for (const [k, v] of Object.entries(r.items ?? {})) FL.quitar(estado.mochila, k as FL.IdItem, v);
    if (r.bestia !== undefined) { const nb = estado.establo.lista.find((x) => x.id === r.bestia)?.nombre; retirar(r.bestia); estado.establo.lista = estado.establo.lista.filter((x) => x.id !== r.bestia); avisar(`🩸 ${nb} es sacrificada en el altar de ${d.nombre}.`); }
    avisar(`🔱 Ritual de ${d.nombre} celebrado: favor +${DIO.FAVOR_RITUAL}. ${d.ritual.t === 'fiesta' ? '¡Qué fiesta!' : ''}`, 'bien');
    A.sonar('victoria', 0.6); JG.confeti(estado.rey.x, estado.rey.y - 2, 40); firmaMochila = '';
  }
  firmaPanteon = ''; guardar(); pintarPanteon();
});
function pintarImperios() {
  const nv = E.tierCastillo(estado.ciudad?.nivel ?? 1), ahora = Date.now();
  const firma = JSON.stringify([IM.IMPERIOS.map((d) => { const r = estado.imperios[d.id]; return [Math.round(r.rel), r.pacto, Math.round(r.poder), r.treguaHasta > ahora, Object.keys(r.ult).length]; }), Math.floor(estado.eco.rec.oro / 25), Math.floor(ahora / 5000)]);
  if (firma === firmaImperios) return;
  firmaImperios = firma;
  const r0 = estado.rey;
  const porDescubrir = OF.imperiosPorDescubrir((id) => DS.sabe(estado.descubierto, DS.claveImperio(id))).length > 0;
  const contactos = (d: IM.ImperioDef, r: IM.RelImperio) => {
    if (!OF.hayContacto(d, r)) return d.actitud === 'hostil' ? '' : '<div class="nota">🕵 Gánate su confianza (relación 25+ o un pacto) para que te ofrezcan tratos en secreto.</div>';
    return '<div class="nota"><b>🕵 Contactos encubiertos</b></div>' + OF.ofertasDe(d).map((o) => {
      const no = OF.motivoNo(o, estado.ofertas, ahora, estado.mochila, estado.eco.rec.oro, porDescubrir);
      return `<div class="regalo"><span class="nota">${esc(o.texto)} ${o.tipo === 'encargo' ? `→ +${o.oro} oro, +${o.rel} rel.` : `(${o.oro} oro)`}</span> <button class="mini ${no ? '' : 'primario'}" data-of="${o.id}" ${no ? 'disabled' : ''} title="${no ?? ''}">${o.tipo === 'encargo' ? 'Entregar' : 'Comprar'}</button></div>`;
    }).join('');
  };
  const tarjeta = (d: IM.ImperioDef) => {
    const r = estado.imperios[d.id], cap = IM.capital(d), dist = Math.round(Math.hypot(cap.x - r0.x, cap.y - r0.y)), pers = enPersona(d);
    const act = IM.actitud(d, r), tregua = r.treguaHasta > ahora ? ` · 🕊 tregua ${Math.ceil((r.treguaHasta - ahora) / 60000)} min` : '';
    const acciones = (['regalo', 'paz', 'comercio', 'alianza', 'tributo', 'romper', 'guerra'] as IM.AccionImp[]).map((a) => {
      const no = IM.motivoNo(a, d, r, ahora, pers);
      if (d.actitud === 'hostil' && a !== 'tributo') return '';
      if (no && (a === 'guerra' || a === 'romper' || a === 'tributo' || (a === 'alianza' && r.pacto === 'ninguno') || (a === 'comercio' && r.pacto === 'ninguno'))) return '';
      const coste = IM.costeAccion(a, d, nv, r, pers), falta = !no && estado.eco.rec.oro < coste ? 'Te falta oro.' : '';
      return `<button class="mini ${no || falta ? '' : 'primario'}" data-imp="${d.id}" data-acc="${a}" ${no || falta ? 'disabled' : ''} title="${no || falta || ''}">${NOMBRE_ACCION[a]}${coste ? ` (${coste} oro)` : ''}</button>`;
    }).join(' ');
    const boda = MAT.casada(estado.emerg.mat, d.id); // v0.99.121: ya no hay botón de boda (las esposas salen de los modos historia); las bodas de partidas antiguas se siguen viendo
    const bodaTxt = boda ? `<span class="nota">💍 Boda real${boda.heredero ? ' · 👶 heredero' : ` · heredero en ${Math.max(1, Math.ceil((MAT.NACE_T - boda.desde) / 60))} min`}</span>` : '';
    const resp = d.oleadas ? `<div class="nota" style="color:#ff8a70">☠ Responsable de las oleadas que atacan tu ciudad · poder ${Math.round(r.poder)} %. Recházalas para debilitarlo; o págale tributo / pide la paz.</div>` : '';
    return `<div class="carta" style="border-left:4px solid ${d.color}"><div class="quien"><b style="color:${d.color}">${d.nombre}</b> · ${d.vocacion === 'militar' ? '⚔ Militar' : '🪙 Comercial'} · ${EMOJI_ACTITUD[act]}</div>
      <div class="nota">${d.lema} Capital: ${d.capital} (a ${dist} casillas).</div>
      <div class="nota" style="color:${pers ? '#9fdc7a' : '#c8b896'}">${pers ? '👑 Tu Rey está en su capital: negocias en persona (−40 % de coste, menos espera, piden menos confianza y los regalos cuentan el doble).' : `👑 Ve con el Rey a ${d.capital} (a menos de ${IM.DIST_PERSONA} casillas) para negociar en persona: sale más barato y piden menos confianza.`}</div>
      <div class="nota">${d.actitud === 'hostil' ? 'Siempre hostil' : `Relación <b>${Math.round(r.rel)}</b>`} · ${IM.NOMBRE_PACTO[r.pacto]}${tregua} · Poblados en tu influencia: <b>${IM.poblados_en_influencia(estado.influencia, d.id)}/${IM.poblados(d).length}</b></div>${resp}
      <div class="regalo" style="flex-wrap:wrap;gap:4px">${acciones} ${bodaTxt}<button class="mini" data-imp="${d.id}" data-acc="ver">📍 Ver en el mapa</button></div>${contactos(d, r)}</div>`;
  };
  const tt = IM.tributoTotal(estado.influencia), ing = IM.ingresoComercio(estado.imperios, nv), def = IM.defensaAliados(estado.imperios, nv);
  $('imperios-cuerpo').innerHTML = (estado.ciudad ? panelHistorias() : '') + `<p class="nota">${estado.ciudad ? '' : 'Funda tu ciudad primero para poder hacer tratos. '}Ingresos por comercio: <b>+${ing.toFixed(1)} oro/min</b> · Defensa de aliados: <b>+${def}</b> · Tributo de poblados: <b>+${tt.oro} oro, +${tt.hierro} hierro, +${tt.comida} comida /min</b> · Oro: <b>${Math.floor(estado.eco.rec.oro)}</b></p>` + (imperiosConocidos().map(tarjeta).join('') || '<p class="nota">Aún no conoces ningún imperio. Explora lejos de tu ciudad (o compra mapas a mercaderes) para descubrirlos.</p>');
}
$('b-imperios').onclick = abrirImperios;
$('b-cerrar-imperios').onclick = cerrarImperios;
$('dlg-imperios').addEventListener('click', (e) => {
  const cb = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-cor]'); // v0.99.122: esposas de la corte
  if (cb) {
    const [acc, arg] = cb.dataset.cor!.split(':'), co = estado.emerg.cor, k = estado.emerg.his, ahora = Date.now() / 1000;
    if (acc === 'cortejar') { const r = CRT.cortejar(co, arg as CRT.Origen, ctxCorte()); if (r.no) return avisar(r.no, 'mal'); estado.eco.rec.oro -= r.coste ?? 0; avisar(`💐 El Rey empieza a cortejar a ${r.nombre}. Si todo va bien, boda en ${CRT.CORTEJO_T / 60} min.`, 'bien'); A.sonar('objetivo', 0.5); }
    else if (acc === 'dejar') { CRT.abandonar(co); avisar('💔 El cortejo se ha roto.', 'mal'); }
    else if (acc === 'reina') {
      const no = HR.coronar(k, co, HR.claveCorte(arg as CRT.Origen), ahora); if (no) return avisar(no, 'mal');
      avisar(`👑 ${co.esposas.find((x) => x.origen === arg)?.nombre} es ahora la Reina.`, 'bien'); firmaHarem = '';
    }
    firmaImperios = ''; guardar(); pintarImperios(); return;
  }
  const hb = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-his]');
  if (hb) {
    const [acc, arg] = hb.dataset.his!.split(':'), k = estado.emerg.his, c = ctxHistoria();
    if (acc === 'epilogo') { $('dlg-imperios').hidden = true; abrirEpilogo(arg as HIS.IdHist); return; }
    if (acc === 'empezar') { const no = noCambiarHistoria() ?? HIS.empezar(k, arg as HIS.IdHist, c); if (no) return avisar(no, 'mal'); avisar(`📖 Empieza «${HIS.HISTORIAS[arg as HIS.IdHist].titulo}».`, 'bien'); A.sonar('objetivo', 0.5); firmaImperios = ''; guardar(); pintarImperios(); return; }
    if (acc === 'reina') { const no = HR.coronar(k, estado.emerg.cor, HR.claveHis(arg as HIS.IdHist), Date.now() / 1000); firmaHarem = ''; if (no) return avisar(no, 'mal'); avisar(`👑 ${HIS.HISTORIAS[arg as HIS.IdHist].dama.nombre} es ahora la Reina.`, 'bien'); firmaImperios = ''; guardar(); pintarImperios(); return; }
    if (acc === 'consejo') { $('dlg-imperios').hidden = true; entrarConsejo(); return; }
    if (acc === 'tienda' || acc === 'almacen' || acc === 'templo') { (document.querySelector('dialog[open]') as HTMLDialogElement | null)?.close(); $('dlg-imperios').hidden = true; (acc === 'tienda' ? entrarTienda : acc === 'almacen' ? entrarAlmacen : entrarTemplo)(); return; }
    if (acc === 'taberna') { (document.querySelector('dialog[open]') as HTMLDialogElement | null)?.close(); $('dlg-imperios').hidden = true; entrarTaberna(); return; }
    if (acc === 'castillo') { (document.querySelector('dialog[open]') as HTMLDialogElement | null)?.close(); entrarCastillo(); return; }
    if (acc === 'operar') { const o = HIS.lanzarOperacion(k, c); if (o.no) return avisar(o.no, 'mal'); A.sonar('objetivo', 0.5); aplicarPasoHistoria({ avisos: [{ texto: '🕵 Operación en marcha: tus agentes ya han salido.', tipo: 'bien' }], premio: {}, rel: 0 }, o.coste); return; }
    const r = acc === 'entregar' ? HIS.entregar(k, c) : HIS.decidir(k, c, arg as 'a' | 'b');
    if (r.no) return avisar(r.no, 'mal');
    const ef = (r as { efecto?: string }).efecto; if (ef) avisar(ef, 'bien');
    aplicarPasoHistoria(r.paso!, r.coste ?? {}); return;
  }
  const ob = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-of]');
  if (ob) {
    const [iid] = ob.dataset.of!.split(':'), d = IM.imperio(iid), r = estado.imperios[iid];
    const o = OF.ofertasDe(d).find((x) => x.id === ob.dataset.of);
    const por = OF.imperiosPorDescubrir((id) => DS.sabe(estado.descubierto, DS.claveImperio(id)));
    if (!o || !OF.hayContacto(d, r)) return;
    const no = OF.motivoNo(o, estado.ofertas, Date.now(), estado.mochila, estado.eco.rec.oro, por.length > 0);
    if (no) return avisar(no, 'mal');
    A.sonar('monedas');
    avisar(OF.aceptar(o, estado.ofertas, Date.now(), estado.mochila, estado.eco.rec, r, () => {
      const n = por.find((x) => x.id !== iid) ?? por[0];
      if (!n) return null;
      DS.descubrir(estado.descubierto, DS.claveImperio(n.id));
      return `Descubres un imperio lejano: ${n.nombre}.`;
    }), 'bien');
    firmaImperios = ''; firmaMochila = ''; pintarImperios(); guardar();
    return;
  }
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-imp]');
  if (!b) return;
  const d = IM.imperio(b.dataset.imp!), a = b.dataset.acc as IM.AccionImp | 'ver';
  if (a === 'ver') { const cp = IM.capital(d); cerrarImperios(); estado.modo = 'aerea'; cam.x = cp.x; cam.y = cp.y; zoomObjetivo = 1.2; actualizarBotones(); return; }
  if (!estado.ciudad) return avisar('Funda tu ciudad primero.');

  const pers = enPersona(d), r = estado.imperios[d.id], no = IM.motivoNo(a, d, r, Date.now(), pers);
  if (no) return avisar(no, 'mal');
  const coste = IM.costeAccion(a, d, E.tierCastillo(estado.ciudad.nivel), r, pers);
  if (estado.eco.rec.oro < coste) return avisar('Te falta oro.', 'mal');
  estado.eco.rec.oro -= coste;
  A.sonar('botin');
  avisar(IM.hacer(a, d, r, Date.now(), pers), a === 'romper' ? 'mal' : 'bien');
  if (a === 'comercio' || a === 'alianza') { const m = hechoSoc({ t: 'comerciar' }); if (m) avisar(m, 'mal'); }
  if (a === 'paz') { const m = hechoSoc({ t: 'paz' }); if (m) avisar(m, 'mal'); }
  if (a === 'regalo' || a === 'comercio') SO.tratar(estado.sociedad, d.id, a === 'comercio' ? 0.04 : 0.02);
  if (a === 'alianza' || a === 'paz') SO.tratar(estado.sociedad, d.id, 0.06);
  if (a === 'guerra') { const m = hechoSoc({ t: 'guerra', imperio: d.id }); if (m) avisar(m, 'mal'); }
  firmaImperios = '';
  pintarImperios();
  guardar();
});
/** v0.99.17: construcciones de las islas del Poniente (torres, criptas, campamentos corsarios, altares). */
function gruposIslaVisibles() {
  if (cam.x - cam.W / 2 / cam.s > 0 || cam.s < 1.5) return [];
  const w = cam.W / 2 / cam.s + 30, h = cam.H / 2 / cam.s + 30, out: { g: IS.GrupoIsla; tipo: M.TipoIsla }[] = [];
  for (const l of IS.islasCerca(cam.x - w, cam.y - h, cam.x + w, cam.y + h)) for (const g of IS.gruposDe(l)) if (Math.abs(g.x - cam.x) < w && Math.abs(g.y - cam.y) < h && visto(g.x, g.y)) out.push({ g, tipo: l.tipo });
  return out;
}
function dibujarGrupoIsla(g: IS.GrupoIsla, tipo: M.TipoIsla) {
  const s = cam.s, [cx, cy] = aPantalla(cam, g.x, g.y), libre = IS.vencido(estado.islas, g.clave, Date.now());
  if (s < 5) { const t = 4 * dpr; ctx.fillStyle = '#10141a'; ctx.fillRect(cx - t - dpr, cy - t - dpr, t * 2 + 2 * dpr, t * 2 + 2 * dpr); ctx.fillStyle = libre ? '#555' : tipo === 'pirata' ? '#1a1a1a' : tipo === 'mazmorra' ? '#5a3a8a' : tipo === 'santuario' ? '#8a6aff' : '#c8963a'; ctx.fillRect(cx - t, cy - t, t * 2, t * 2); return; }
  const k = s / TS, base = cy + 1.5 * s;
  const R = (x: number, y: number, w: number, hh: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(Math.round(cx + x * k), Math.round(base + y * k), Math.ceil(w * k), Math.ceil(hh * k)); };
  if (tipo === 'fortaleza') {
    const big = g.nombre === 'Ciudadela';
    if (big) ctx.drawImage(spriteCastillo[3], Math.round(cx - 24 * k), Math.round(base - 52 * k), Math.round(48 * k), Math.round(52 * k));
    else { R(-7, -36, 14, 36, '#2a1c14'); R(-6, -35, 12, 34, '#8a8a92'); R(-8, -38, 16, 4, '#2a1c14'); for (const x of [-8, -3, 2, 6]) R(x, -41, 3, 3, '#2a1c14'); R(-2, -26, 4, 6, '#1a1410'); R(1, -50, 1, 12, '#2a1c14'); R(2, -50, 7, 4, libre ? '#555' : '#1e2a4a'); }
  } else if (tipo === 'mazmorra') {
    R(-14, -22, 28, 22, '#1a1414'); R(-13, -21, 26, 20, '#4a4a52'); R(-7, -16, 14, 16, '#0a0a0e'); R(-6, -17, 12, 2, '#2a2a32');
    for (const x of [-12, 9]) R(x, -26, 4, 6, '#3a3a42'); if (!libre) { const t = performance.now() / 300; ctx.fillStyle = `rgba(106,224,255,${0.3 + 0.2 * Math.sin(t)})`; ctx.fillRect(Math.round(cx - 5 * k), Math.round(base - 12 * k), Math.round(10 * k), Math.round(12 * k)); }
  } else if (tipo === 'pirata') {
    ctx.drawImage(tienda, Math.round(cx - 20 * k), Math.round(base - 28 * k), Math.round(40 * k), Math.round(28 * k));
    R(14, -40, 1, 40, '#2a1c14'); R(15, -40, 10, 7, '#1a1a1a'); R(18, -38, 3, 3, '#e8e4d8');
  } else if (tipo === 'santuario') {
    R(-4, -34, 8, 34, '#2a1e3a'); R(-3, -33, 6, 32, '#6a5a8a'); R(-5, -2, 10, 2, '#2a1e3a');
    if (!libre) { const t = performance.now() / 400; ctx.fillStyle = `rgba(191,168,255,${0.4 + 0.3 * Math.sin(t)})`; ctx.beginPath(); ctx.arc(cx, base - 38 * k, 4 * k, 0, Math.PI * 2); ctx.fill(); }
  } else if (tipo === 'salvaje') {
    for (const [x, y] of [[-8, -3], [4, -2], [-2, -6]]) { R(x, y, 6, 3, '#e8e0d0'); R(x + 1, y + 1, 4, 1, '#c8b89a'); }
  }
  rotulo(g.nombre, cx, base + 6 * dpr, 12, libre ? '#aaa' : '#ffcf9a');
  if (libre) rotulo('Vencido · se rearma', cx, base + 20 * dpr, 11, '#aaa');
}
/** v0.99.14: ciudades de los Reinos del Confín en la vista (las ya vistas en la niebla). */
function reinosVisibles() {
  if (cam.x + cam.W / 2 / cam.s < M.ANCHO_VIEJO) return [];
  const w = cam.W / 2 / cam.s + 20, h = cam.H / 2 / cam.s + 20;
  if (w > 6000) return [];
  return RN.ciudadesEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h).filter((q) => visto(q.x, q.y));
}
/** v0.99.150: ciudades de los reinos del hielo (Z4) a la vista. */
function hieloVisibles() {
  const w = cam.W / 2 / cam.s + 20, h = cam.H / 2 / cam.s + 20;
  if (w > 6000 || cam.y - h > -M.BANQUISA) return [];
  return RH.ciudadesHieloEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h).filter((q) => visto(q.x, q.y));
}
function dibujarCiudadHielo(q: RH.CiudadHielo) {
  const s = cam.s, [cx, cy] = aPantalla(cam, q.x, q.y), d = RH.DEF_HIELO[q.reino];
  const rendido = RH.rendido(estado.hielo, q.reino), saqueada = !rendido && RH.arrasadaHielo(estado.hielo, q.clave, Date.now()); // v0.99.152: los rendidos siguen en pie
  if (s >= 5) {
    const k = s / TS, R = CN.RADIO[q.rango], [, by] = aPantalla(cam, q.x, q.y + R + 1.5), base = by;
    const top = cy - (q.rango === 'capital' ? 5 : 3) * s;
    if (!saqueada) {
      humo(cx - 10 * k, top + 6 * k, k, 9, q.reino === 'aurora' ? '#bfffe8' : '#c8d4dc');
      if (q.reino === 'aurora') { const t = performance.now() / 500; ctx.fillStyle = `rgba(122,255,200,${0.3 + 0.2 * Math.sin(t)})`; ctx.fillRect(cx - 14 * k, top - 22 * k, 28 * k, 3 * k); }
    } else humo(cx + 6 * k, base - 10 * k, k, 9, '#3a3a3a');
    rotulo(`${d.icono} ${q.nombre}`, cx, base + 6 * dpr, q.rango === 'capital' ? 15 : 12, d.color);
    if (rendido) { const fx = cx + 14 * k, fy = top - 4 * k; ctx.fillStyle = '#3a2a1a'; ctx.fillRect(fx, fy - 18 * k, 1.5 * k, 22 * k); ctx.fillStyle = '#f4f4f0'; ctx.fillRect(fx + 1.5 * k, fy - 18 * k, 10 * k, 6 * k); }
    rotulo(rendido ? `🏳 ${q.rango === 'capital' ? 'Capital' : 'Ciudad'} del ${d.nombre} · se ha rendido: te respeta` : saqueada ? 'Saqueada · se rearma' : `${q.rango === 'capital' ? 'Capital' : q.rango === 'ciudad' ? 'Ciudad' : 'Puesto'} del ${d.nombre} · ${'☠'.repeat(q.tier)}`, cx, base + (q.rango === 'capital' ? 22 : 20) * dpr, 11, rendido ? '#9fdc7a' : saqueada ? '#aaa' : '#ff9a80');
  } else {
    const t = (q.rango === 'capital' ? 7 : q.rango === 'ciudad' ? 5 : 3) * dpr;
    ctx.fillStyle = '#10141a'; ctx.fillRect(cx - t - dpr, cy - t - dpr, t * 2 + 2 * dpr, t * 2 + 2 * dpr);
    ctx.fillStyle = saqueada ? '#555' : d.color; ctx.fillRect(cx - t, cy - t, t * 2, t * 2);
    if (q.rango === 'capital') { ctx.strokeStyle = '#ff6a4a'; ctx.lineWidth = 2 * dpr; ctx.strokeRect(cx - t, cy - t, t * 2, t * 2); if (s < 1) rotulo(`${d.icono} ${q.nombre}`, cx, cy + t + 12 * dpr, 12, d.color); }
  }
}
/** v0.99.124: las ciudades de los reinos NPC, pieza a pieza (castillo, muralla, casas, plaza, taberna, mercado, emblema y puerto). */
interface Paseante { x: number; y: number; tx: number; ty: number; dx: number; dy: number; ropa: number; dir: number; paso: number }
const ciudadesNpcCache = new Map<string, { c: CN.Ciudad; suelo: ReturnType<typeof RCN.sueloCiudad> | null; calles: Set<string>; gente: Paseante[]; ult: number }>();
/** v0.99.127: ciudad NPC completa (calles, muralla que sigue el terreno, puerto si toca el agua). */
function ciudadNpc(x: number, y: number, rango: CN.Rango, f: string) {
  const k = `${Math.floor(x)},${Math.floor(y)},${rango}`, ya = ciudadesNpcCache.get(k); if (ya) return ya;
  const fx = Math.floor(x), fy = Math.floor(y);
  const terreno: CN.Terreno = (dx, dy) => { const qx = fx + dx + 0.5, qy = fy + dy + 0.5; return MAR.navegable(M.tipoEn(qx, qy)) ? 'agua' : transitable(qx, qy) ? 'tierra' : 'roca'; };
  const c = CN.ciudad(rango, CN.semillaDe(x, y), f, terreno);
  const calles = new Set(c.suelo.filter((b) => b.s === 'calle' || b.s === 'plaza' || b.s === 'puente' || b.s === 'camino').map((b) => `${b.x},${b.y}`));
  const lista = [...calles].map((k) => k.split(',').map(Number)), n = rango === 'capital' ? 16 : rango === 'ciudad' ? 10 : rango === 'aldea' ? 5 : 0;
  const gente: Paseante[] = [];
  for (let i = 0; i < n && lista.length; i++) { const [px, py] = lista[((i * 7919 + CN.semillaDe(x, y)) >>> 0) % lista.length]; gente.push({ x: px + 0.5, y: py + 0.5, tx: px, ty: py, dx: 0, dy: 1, ropa: (i * 5 + Math.abs(px * 3 + py)) % NUM_HABITANTES, dir: 0, paso: 0 }); }
  const e = { c, suelo: c.suelo.length ? RCN.sueloCiudad(f, c) : null, calles, gente, ult: performance.now() };
  ciudadesNpcCache.set(k, e);
  const r = (c.R || 3) + 2; M.marcarUrbano(fx - r, fy - r, fx + r + 1, fy + r + 2); // sin árboles dentro
  return e;
}
/** v0.99.131: ¿está esta ciudad NPC en alerta (batalla de historia a sus puertas) o de fiesta (boda real con su princesa)? */
function estadoCiudadNpc(f: string, fx: number, fy: number): 'alerta' | 'fiesta' | null {
  const k = estado.emerg.his, id = k.activa, cap = id ? HIS.capituloDe(k, id) : null;
  if (id && cap && cap.obj.t === 'batalla' && HIS.HISTORIAS[id].imperio === f) { const l = lugarHistoria(f, cap.obj.donde); if (Math.floor(l.pueblo.x) === fx && Math.floor(l.pueblo.y) === fy) return 'alerta'; }
  for (const h of HIS.IDS) { const hi = HIS.HISTORIAS[h]; if (hi.imperio !== f || !k.esposas.includes(h)) continue; const l = lugarHistoria(f, 'capital'); if (Math.floor(l.pueblo.x) === fx && Math.floor(l.pueblo.y) === fy) return 'fiesta'; }
  return null;
}
const campanasAlerta = new Set<string>();
function piezasCiudad(objs: { y: number; f: () => void }[], f: string, x: number, y: number, rango: CN.Rango, saqueada = false) {
  const e = ciudadNpc(x, y, rango, f), { c, suelo } = e, fx = Math.floor(x), fy = Math.floor(y);
  const modo = saqueada ? null : estadoCiudadNpc(f, fx, fy), alerta = modo === 'alerta';
  if (alerta) { const kc = `${fx},${fy}:${estado.emerg.his.activa}:${estado.emerg.his.activa ? estado.emerg.his.prog[estado.emerg.his.activa]?.cap : ''}`; if (!campanasAlerta.has(kc) && Math.hypot(estado.rey.x - fx, estado.rey.y - fy) < c.R + 20) { campanasAlerta.add(kc); A.sonar('campana', 0.7); avisar(`🔔 Tocan a rebato en la ciudad: las puertas se cierran y la gente se esconde. ¡Defiéndela!`); } }
  // v0.99.129: gente paseando por las calles y guardias en las puertas
  const ahora = performance.now(), dt = Math.min(0.1, (ahora - e.ult) / 1000); e.ult = ahora;
  if (!saqueada) {
    if (!alerta) for (const g of e.gente) {
      const ox = g.tx + 0.5 - g.x, oy = g.ty + 0.5 - g.y, d = Math.hypot(ox, oy), v = 1.1 * dt;
      if (d <= v) {
        g.x = g.tx + 0.5; g.y = g.ty + 0.5;
        const op = [[g.dx, g.dy], [g.dx, g.dy], [g.dy, -g.dx], [-g.dy, g.dx], [-g.dx, -g.dy]].filter(([a, b]) => e.calles.has(`${g.tx + a},${g.ty + b}`));
        const [a, b] = op.length ? op[Math.floor(Math.random() * op.length)] : [-g.dx, -g.dy];
        g.dx = a; g.dy = b; g.tx += a; g.ty += b;
      } else { g.x += ox / d * v; g.y += oy / d * v; g.paso += dt; }
      g.dir = Math.abs(g.dx) > Math.abs(g.dy) ? (g.dx > 0 ? 2 : 3) : (g.dy > 0 ? 0 : 1);
      const wx = fx + g.x, wy = fy + g.y;
      if (Math.abs(wx - cam.x) > cam.W / 2 / cam.s + 2 || Math.abs(wy - cam.y) > cam.H / 2 / cam.s + 2) continue;
      objs.push({ y: wy, f: () => { const k = cam.s / TS, [sx, sy] = aPantalla(cam, wx, wy); ctx.drawImage(habitante[g.ropa][g.dir][Math.floor(g.paso * 5) % 2], Math.round(sx - 8 * k), Math.round(sy - 15 * k), Math.round(16 * k), Math.round(16 * k)); } });
    }
    const tg = EJS.ejercitoDe(f)?.inf[0], sg = tg ? spriteU[tg]?.[0] : null;
    if (sg) for (const q of alerta ? [...c.guardias, ...c.guardias.map((g) => ({ x: g.x + 0.6, y: g.y + 0.5 }))] : c.guardias) { // v0.99.131: en alerta, guardia doble
      const wx = fx + q.x, wy = fy + q.y;
      if (Math.abs(wx - cam.x) > cam.W / 2 / cam.s + 2 || Math.abs(wy - cam.y) > cam.H / 2 / cam.s + 2) continue;
      objs.push({ y: wy, f: () => { const k = cam.s / TS, [sx, sy] = aPantalla(cam, wx, wy); ctx.drawImage(sg, Math.round(sx - (sg.width * k) / 2), Math.round(sy - sg.height * k), Math.round(sg.width * k), Math.round(sg.height * k)); } });
    }
  }
  if (suelo) objs.push({ y: fy - c.R - 40, f: () => {
    const k = cam.s / TS, [px, py] = aPantalla(cam, fx + suelo.x0, fy + suelo.y0);
    ctx.imageSmoothingEnabled = false; if (saqueada) ctx.globalAlpha = 0.6;
    ctx.drawImage(suelo.img, Math.round(px), Math.round(py), Math.round(suelo.img.width * k), Math.round(suelo.img.height * k)); ctx.globalAlpha = 1;
  } });
  for (const pz of c.piezas) {
    const wx = fx + pz.x, wy = fy + pz.y;
    if (Math.abs(wx - cam.x) > cam.W / 2 / cam.s + 6 || Math.abs(wy - cam.y) > cam.H / 2 / cam.s + 8) continue;
    objs.push({ y: pz.t === 'plaza' || pz.t === 'puerto' ? wy - 30 : pz.t === 'barco' ? wy - 0.5 : wy, f: () => {
      const spr = RCN.spritePieza(f, pz.t, (pz.t === 'puerta' && alerta) || (pz.t === 'plaza' && modo === 'fiesta') ? 1 : pz.v), k = cam.s / TS, [px, py] = aPantalla(cam, wx, wy);
      const bob = pz.t === 'barco' ? Math.round(Math.sin(performance.now() / 700 + pz.x) * k) : 0;
      if (saqueada) ctx.globalAlpha = 0.55;
      ctx.drawImage(spr, Math.round(px - (spr.width * k) / 2), Math.round(py - spr.height * k + bob), Math.round(spr.width * k), Math.round(spr.height * k));
      ctx.globalAlpha = 1;
      if ((pz.t === 'taberna' || pz.t === 'templo') && !saqueada && cam.s >= 10 && Math.hypot(estado.rey.x - wx, estado.rey.y - wy) < 16) rotulo(pz.t === 'templo' ? '🕯 Templo' : '🍺 Taberna', px, py - spr.height * k - 6 * dpr, 11, '#ffe08a');
      if ((pz.t === 'puerto' || pz.t === 'mercado') && !saqueada && cam.s >= 8) { const al = almacenActivo(); if (al && Math.abs(al.q.x - wx) < 0.6 && Math.abs(al.q.y - wy - 0.5) < 0.6) rotulo('📦 Entrega aquí', px, py - spr.height * k - 6 * dpr, 11, '#ffe08a'); } // v0.99.135 // v0.99.133: se puede entrar
    } });
  }
}
function dibujarCiudadReino(q: RN.CiudadReino) {
  const s = cam.s, [cx, cy] = aPantalla(cam, q.x, q.y), d = RN.DEF_REINO[q.reino];
  const saqueada = RN.arrasada(estado.reinos, q.clave, Date.now());
  if (s >= 5) {
    const k = s / TS, R = CN.RADIO[q.rango], [, by] = aPantalla(cam, q.x, q.y + R + 1.5), base = by; // v0.99.124: la ciudad se dibuja pieza a pieza (piezasCiudad); aquí sólo humo y rótulos
    const top = cy - (q.rango === 'capital' ? 5 : 3) * s;
    if (!saqueada) {
      humo(cx - 10 * k, top + 6 * k, k, 9, q.reino === 'eter' ? '#bfa8ff' : q.reino === 'brea' ? '#3a3a30' : '#8a8a8a');
      if (q.reino === 'eter') { const t = performance.now() / 400; ctx.fillStyle = `rgba(191,168,255,${0.35 + 0.25 * Math.sin(t)})`; ctx.beginPath(); ctx.arc(cx, top - 16 * k, 4 * k, 0, Math.PI * 2); ctx.fill(); }
    } else humo(cx + 6 * k, base - 10 * k, k, 9, '#3a3a3a');
    rotulo(`${d.icono} ${q.nombre}`, cx, base + 6 * dpr, q.rango === 'capital' ? 15 : 12, d.color);
    rotulo(saqueada ? 'Saqueada · se rearma' : `${q.rango === 'capital' ? 'Capital' : q.rango === 'ciudad' ? 'Ciudad' : 'Puesto'} de la ${d.nombre} · ${'☠'.repeat(q.tier)}`, cx, base + (q.rango === 'capital' ? 22 : 20) * dpr, 11, saqueada ? '#aaa' : '#ff9a80');
  } else {
    const t = (q.rango === 'capital' ? 7 : q.rango === 'ciudad' ? 5 : 3) * dpr;
    ctx.fillStyle = '#10141a'; ctx.fillRect(cx - t - dpr, cy - t - dpr, t * 2 + 2 * dpr, t * 2 + 2 * dpr);
    ctx.fillStyle = saqueada ? '#555' : d.color; ctx.fillRect(cx - t, cy - t, t * 2, t * 2);
    if (q.rango === 'capital') { ctx.strokeStyle = '#ff6a4a'; ctx.lineWidth = 2 * dpr; ctx.strokeRect(cx - t, cy - t, t * 2, t * 2); if (s < 1) rotulo(`${d.icono} ${q.nombre}`, cx, cy + t + 12 * dpr, 12, d.color); }
  }
}
/** Imperios cuyos poblados caen en la vista. */
function poblacionesVisibles() {
  const w = cam.W / 2 / cam.s + 12, h = cam.H / 2 / cam.s + 12, out: { d: IM.ImperioDef; p: IM.Poblado }[] = [];
  for (const d of imperiosConocidos()) for (const p of IM.poblados(d)) if (visto(p.x, p.y) && Math.abs(p.x - cam.x) < w + (p.capital ? 20 : 0) && Math.abs(p.y - cam.y) < h + (p.capital ? 20 : 0)) out.push({ d, p });
  return out;
}
function dibujarImperio(d: IM.ImperioDef, p: IM.Poblado) {
  const s = cam.s, [cx, cy] = aPantalla(cam, p.x, p.y);
  const r = estado.imperios[d.id], act = IM.actitud(d, r);
  const col = act === 'hostil' ? '#ff6a4a' : act === 'amistoso' ? '#8affb0' : '#ffe08a';
  if (s >= 5) {
    // v0.99.124: la ciudad se dibuja pieza a pieza (piezasCiudad); aquí sólo humo y rótulos, bajo la muralla
    const k = s / TS, [, by] = aPantalla(cam, p.x, p.y + CN.RADIO[p.capital ? 'capital' : 'aldea'] + 0.5);
    if (p.capital) humo(cx - 8 * k, cy - 4 * s, k, 11, '#8a8a8a');
    const yb = by - 1.5 * s;
    rotulo(p.nombre, cx, yb + 1.5 * s + 6 * dpr, p.capital ? 15 : 12, d.color === '#6a625c' ? '#d8d0c8' : d.color);
    if (p.capital) rotulo(`${d.nombre} · ${EMOJI_ACTITUD[act]}`, cx, yb + 1.5 * s + 22 * dpr, 12, col);
    if (estado.influencia[IM.claveP(d, IM.poblados(d).indexOf(p))]) rotulo('⚑ En tu influencia', cx, yb + 1.5 * s + (p.capital ? 38 : 22) * dpr, 12, '#8affb0');
  } else {
    const t = (p.capital ? 7 : 4) * dpr;
    ctx.fillStyle = '#10141a'; ctx.fillRect(cx - t - dpr, cy - t - dpr, t * 2 + 2 * dpr, t * 2 + 2 * dpr);
    ctx.fillStyle = d.color; ctx.fillRect(cx - t, cy - t, t * 2, t * 2);
    if (p.capital && s >= 0.05) { ctx.strokeStyle = col; ctx.lineWidth = 2 * dpr; ctx.strokeRect(cx - t, cy - t, t * 2, t * 2); }
    if (p.capital && s >= 0.03) rotulo(d.nombre, cx, cy + t + 14 * dpr, 12, col);
  }
}
function influenciaVista() {
  if (cam.s > 1.5) return;
  for (const [clave] of Object.entries(estado.influencia)) {
    const q = IM.plazaDe(clave);
    if (!q) continue;
    const [cx, cy] = aPantalla(cam, q.p.x, q.p.y), r = (q.p.capital ? IM.RADIO_INFLUENCIA.capital : IM.RADIO_INFLUENCIA.aldea) * cam.s;
    if (cx < -r || cy < -r || cx > cam.W + r || cy > cam.H + r) continue;
    ctx.save(); ctx.strokeStyle = '#8affb0'; ctx.fillStyle = '#8affb0'; ctx.lineWidth = Math.max(1, 2 * dpr);
    ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.08; ctx.fill(); ctx.restore();
  }
}
function territorioImperio(d: IM.ImperioDef) {
  const s = cam.s, cp = IM.capital(d);
  if (s > 1.5) return; // solo en la vista estratégica (a más zoom serían arcos enormes)
  if (Math.abs(cp.x - cam.x) > cam.W / s + IM.RADIO_TERRITORIO * 2 || Math.abs(cp.y - cam.y) > cam.H / s + IM.RADIO_TERRITORIO * 2) return;
  const [cx, cy] = aPantalla(cam, cp.x, cp.y);
  ctx.save();
  ctx.strokeStyle = d.color; ctx.fillStyle = d.color; ctx.lineWidth = Math.max(1, 2 * dpr); ctx.setLineDash([10 * dpr, 8 * dpr]);
  ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(cx, cy, IM.RADIO_TERRITORIO * s, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 0.07; ctx.fill();
  ctx.restore();
}
// ---------------- v1.3: plantas, mochila, pociones ----------------
interface PlantaViva extends FL.PlantaMapa { }
let floraCache: PlantaViva[] = [], floraT = 0, firmaMochila = '';
const cogidasMapa = { get: (k: string) => estado.mil.arrasados[k] };
/** Plantas a la vista (cámara) y cerca del Rey (para recogerlas). */
/** v1.9.6: el árbol (grande: la copa asoma por encima del tronco) más cercano a esa posición: el tronco está en la casilla o 1–2 más abajo. */
function arbolCerca(px: number, py: number): [number, number] | null {
  const x0 = Math.floor(px), y0 = Math.floor(py);
  for (const [dx, dy] of [[0, 0], [0, 1], [-1, 0], [1, 0], [0, 2], [-1, 1], [1, 1]]) {
    const x = x0 + dx, y = y0 + dy;
    if (M.hayArbol(M.tipoEn(x, y), x, y)) return [x, y];
  }
  return null;
}
function floraViva(): PlantaViva[] {
  const ahora = performance.now();
  if (ahora - floraT < 250) return floraCache;
  floraT = ahora;
  const ms = Date.now(), r = estado.rey, out: PlantaViva[] = [], vistos = new Set<string>();
  const w = cam.s >= 5 ? cam.W / 2 / cam.s + 3 : 0, h = cam.s >= 5 ? cam.H / 2 / cam.s + 3 : 0;
  const zonas = w ? [[cam.x - w, cam.y - h, cam.x + w, cam.y + h], [r.x - 6, r.y - 6, r.x + 6, r.y + 6]] : [[r.x - 6, r.y - 6, r.x + 6, r.y + 6]];
  for (const [a, b, c, d] of zonas) for (const p of FL.plantasEn(a, b, c, d, M.tipoEn, cogidasMapa, ms, CL.estacionDe(ms))) {
    if (vistos.has(p.clave)) continue;
    vistos.add(p.clave);
    // sin plantas dentro de edificios/ciudad ni sobre caminos
    if (estado.ciudad && Math.hypot(p.x - estado.ciudad.x, p.y - estado.ciudad.y) < estado.ciudad.radio * 0.55) continue;
    out.push(p);
  }
  floraCache = out;
  return out;
}
function dibujarPlanta(p: PlantaViva) {
  const s = cam.s;
  if (s < 5) return;
  const [x, y] = aPantalla(cam, p.x, p.y);
  if (x < -60 || y < -80 || x > cam.W + 60 || y > cam.H + 60) return;
  const spr = spriteP[p.id], k = (s / TS) * (ESCALA_FLORA[FL.PLANTAS[p.id].forma] ?? 1);
  const mece = Math.sin(performance.now() / 700 + p.x * 3) * 0.6 * k;
  ctx.drawImage(spr, Math.round(x - (spr.width * k) / 2 + mece), Math.round(y - spr.height * k + k), Math.round(spr.width * k), Math.round(spr.height * k));
}
function plantaCerca(): PlantaViva | null {
  const r = estado.rey;
  let mejor: PlantaViva | null = null, md = FL.DIST_RECOGER;
  for (const p of floraViva()) { const d = Math.hypot(p.x - r.x, p.y - r.y); if (d < md) { md = d; mejor = p; } }
  return mejor;
}
function recogerPlanta(p: PlantaViva): boolean {
  const botin = FL.recoger(p.id), efv = EV.efectosDe(evActual?.ev ?? null), dbl = (efv.setasX2 && FL.PLANTAS[p.id].forma === 'seta') || (efv.floresX2 && FL.PLANTAS[p.id].forma === 'flor');
  if (dbl) for (const b of botin) b[1] *= 2;
  for (const [it, n] of botin) FL.dar(estado.mochila, it, n);
  registrar('plantas', p.id, FL.PLANTAS[p.id].nombre, dbl ? 2 : 1);
  encargo('recoger');
  estado.mil.arrasados[p.clave] = Date.now() + FL.PLANTAS[p.id].regrow * 60_000;
  floraT = 0; firmaMochila = '';
  A.sonar('botin', 0.5, 150); A.tintineo('recoger', dbl ? 1.25 : 1);
  JG.estallido(p.x + 0.5, p.y + 0.3, 12, JG.COLOR.hojas, 3, { g: 2, vida: 0.8, t: 0.16, arriba: 1.5, giro: true });
  JG.flotar(p.x + 0.5, p.y - 0.6, botin.map(([it, n]) => `+${n} ${FL.ITEMS[it].icono}`).join(' '), '#c8ff9a');
  avisar(`${FL.PLANTAS[p.id].nombre}: ${botin.map(([it, n]) => `+${n} ${FL.ITEMS[it].nombre.toLowerCase()}`).join(', ')}`, 'bien');
  guardar();
  return true;
}
/** Efectos de pociones y comida en el Rey (regeneración) y producción de objetos de las granjas. */
const acumGranja: Partial<Record<FL.IdItem, number>> = {};
let granjaT = 0, granjaRate: Partial<Record<FL.IdItem, number>> = {};
function actualizarMochila(dt: number) {
  actualizarMinado(dt);
  const ahora = Date.now(), m = estado.mil;
  if (FL.activo(estado.efectos, 'regeneracion', ahora) && m.rey.muerto <= 0) m.rey.vida = Math.min(C.vidaRey(m), m.rey.vida + C.vidaRey(m) * FL.MULT.regeneracionPorSeg * dt);
  if (!estado.ciudad) return;
  granjaT -= dt;
  if (granjaT <= 0) {
    granjaT = 5;
    const era = E.eraDe(estado.eco), todos = estado.eco.edificios.filter((b) => b.tipo === 'granja' && b.obra <= 0).flatMap((b) => FA.animalesDe(b.id, b.nivel, era));
    granjaRate = FL.produccionGranja(todos);
  }
  for (const [it, r] of Object.entries(granjaRate) as [FL.IdItem, number][]) {
    const a = (acumGranja[it] ?? 0) + (r * dt) / 60;
    if (a >= 1) { FL.dar(estado.mochila, it, Math.floor(a)); acumGranja[it] = a - Math.floor(a); firmaMochila = ''; } else acumGranja[it] = a;
  }
}
function usarObjeto(id: FL.IdItem) {
  if (estado.mil.rey.muerto > 0) return;
  const u = FL.USO[id];
  const vmax = C.vidaRey(estado.mil);
  if (u?.cura && !u.efectos && estado.mil.rey.vida >= vmax) return avisar('El Rey ya tiene toda la vida.');
  const r = FL.usar(estado.mochila, estado.efectos, id, Date.now(), E.duracionPociones(estado.eco));
  if (!r) return;
  if (r.cura) estado.mil.rey.vida = Math.min(vmax, estado.mil.rey.vida + vmax * r.cura);
  { const carne = ['estofado', 'brocheta', 'banquete'].includes(id), dulce = ['pastel', 'banquete', 'miel'].includes(id); if (carne || dulce) { const m = hechoSoc({ t: 'comer', carne, dulce }); if (m) avisar(m, 'mal'); } } // v0.99.137: lo dulce también cuenta (Totehl)
  A.sonar('botin', 0.7, 100);
  avisar(`Usas ${FL.ITEMS[id].nombre.toLowerCase()}: ${FL.ITEMS[id].desc}`, 'bien');
  firmaMochila = '';
  pintarMochila();
  guardar();
}
/** Consumibles que lleva el Rey, en orden fijo (las teclas 1-9 los usan en modo Rey). */
const consumibles = () => FL.IDS_ITEMS.filter((id) => FL.USO[id] && FL.ITEMS[id].tipo !== 'mejora' && FL.cuantos(estado.mochila, id) > 0);
function abrirMochila() { if (bloqueada('mochila')) return; firmaMochila = ''; pintarMochila(); $('dlg-mochila').hidden = false; A.sonar('menu-abrir'); }
function cerrarMochila() { $('dlg-mochila').hidden = true; }
function pintarMochila() {
  const ahora = Date.now();
  const ef = (Object.keys(FL.NOMBRE_EFECTO) as FL.IdEfecto[]).filter((k) => FL.activo(estado.efectos, k, ahora)).map((k) => `${FL.NOMBRE_EFECTO[k]} ${Math.ceil(((estado.efectos[k] ?? 0) - ahora) / 1000)} s`);
  const firma = JSON.stringify([estado.mochila, estado.equipo, estado.registro.plantas, estado.eco.recetario, Math.floor(estado.eco.rec.madera / 5), ef.length, Math.floor(estado.eco.rec.oro / 10), Math.floor(ahora / 1000)]);
  if (firma === firmaMochila) return;
  firmaMochila = firma;
  const inv = (t: FL.TipoItem[]) => FL.IDS_ITEMS.filter((id) => t.includes(FL.ITEMS[id].tipo) && FL.cuantos(estado.mochila, id) > 0);
  const fila = (id: FL.IdItem) => { const d = FL.ITEMS[id], u = FL.USO[id]; return `<div class="carta"><div class="quien">${d.icono} <b>${d.nombre}</b> ×${FL.cuantos(estado.mochila, id)} ${u ? `<button class="mini primario" data-uso="${id}">Usar</button>` : ''}</div><div class="nota">${d.desc}</div></div>`; };
  const rec = FL.RECETAS.map((r) => {
    const d = FL.ITEMS[r.id], no = FL.puedeHacer(estado.mochila, estado.eco.rec.oro, r);
    const ing = Object.entries(r.ingredientes).map(([k, n]) => `${FL.ITEMS[k as FL.IdItem].icono}${FL.cuantos(estado.mochila, k as FL.IdItem)}/${n}`).join(' ');
    return `<div class="carta"><div class="quien">${d.icono} <b>${d.nombre}</b> <span class="nota">${FL.NOMBRE_LUGAR[r.lugar]}</span> <button class="mini ${no ? '' : 'primario'}" data-hacer="${r.id}" ${no ? 'disabled' : ''} title="${no ?? ''}">Preparar${r.oro ? ` (${r.oro} oro)` : ''}</button></div><div class="nota">${ing} · ${d.desc}</div></div>`;
  }).join('');
  const eq = estado.equipo, pico = MI.mejorPico(eq), madera = estado.eco.rec.madera;
  const picosHtml = MI.PICOS.map((p) => { const dur = eq.picos[p.nivel] ?? 0, no = MI.motivoNoCraftear(eq, madera, p); const rec = p.receta.map((r) => `${MI.MINERALES[r.mineral!].nombre} ${MI.tiene(eq, r.mineral!)}/${r.n}`).join(', '); return `<div class="carta"><div class="quien"><span style="color:${p.color}">⛏</span> <b>${p.nombre}</b> (mina hasta nivel ${p.nivel}: ${MI.NOMBRE_TIER[p.nivel]}) ${dur > 0 ? `<span class="nota">durabilidad ${dur}/${p.durabilidad}</span>` : p.nivel === 0 ? '' : `<button class="mini ${no ? '' : 'primario'}" data-pico="${p.nivel}" ${no ? 'disabled' : ''} title="${no ?? ''}">Fabricar</button>`}</div>${dur > 0 || p.nivel === 0 ? '' : `<div class="nota">${p.madera ? p.madera + ' madera, ' : ''}${rec || 'sin minerales'}</div>`}${true ? `<div class="nota">Picos de minero (uno por minero de tus edificios de mina): <b>${eq.reserva?.[p.nivel] ?? 0}</b> <button class="mini" data-minero="${p.nivel}" data-n="1" ${MI.motivoNoCrearMineros(eq, madera, p, 1) ? 'disabled' : ''}>+1</button> <button class="mini" data-minero="${p.nivel}" data-n="5" ${MI.motivoNoCrearMineros(eq, madera, p, 5) ? 'disabled' : ''}>+5</button></div>` : ''}</div>`; }).join('');
  const mins = Object.keys(eq.minerales).filter((k) => eq.minerales[k] > 0).map((k) => { const n = OFR.nivelQuePideMineral(k, estado.ciudad?.nivel ?? 1); return `${imgMineral(k)} ${MI.MINERALES[k].nombre} ×${eq.minerales[k]}${n ? ` <small title="Lo pide la ofrenda del castillo de nivel ${n}">📜${n}</small>` : ''}`; }).join(' · ');
  const ing = inv(['ingrediente']), usables = inv(['comida', 'pocion', 'mejora']);
  $('mochila-cuerpo').innerHTML = `<p class="nota">${ef.length ? 'Efectos activos: ' + ef.join(' · ') : 'Sin efectos activos.'} · Oro ${Math.floor(estado.eco.rec.oro)}. Recoge plantas con E y caza animales; después cocina y prepara pociones.</p>
    <h3>Platos, pociones y mejoras</h3>${usables.length ? usables.map(fila).join('') : '<p class="vacio">Nada todavía: prepara algo abajo.</p>'}
    <h3>Ingredientes</h3>${ing.length ? `<p class="nota">${ing.map((id) => `${FL.ITEMS[id].icono} ${FL.ITEMS[id].nombre} ×${FL.cuantos(estado.mochila, id)}`).join(' · ')}</p>` : '<p class="vacio">Vacía: recoge plantas (E) y caza animales.</p>'}
    ${recetarioHtml()}
    <h3>Minería</h3><p class="nota">Pico en uso: <b>${pico.nombre}</b>. Pulsa E junto a un yacimiento descubierto para picar (necesitas un pico de nivel igual o mayor que el mineral). ${Object.keys(eq.vistos ?? {}).length}/${MI.IDS_MINERALES.length} minerales conocidos.</p>${mins ? `<p class="nota">${mins}</p>` : '<p class="vacio">Sin minerales: busca yacimientos y cuevas.</p>'}${picosHtml}
    <h3>Recetas</h3>${rec}`;
}
/** v0.93: recetario del reino: las hechas y las 4 siguientes, con lo que piden. */
function recetarioHtml() {
  const hechas = new Set(estado.eco.recetario ?? []), reg = estado.registro.plantas;
  const ok = (b: boolean) => `<span style="color:${b ? '#8fe08a' : '#ffb48a'}">`;
  const nom = (p: string) => (DS.sabe(estado.descubierto, DS.clavePlanta(p)) || (reg[p] ?? 0) > 0 ? FL.PLANTAS[p].nombre : `❓ ${FL.rarezaPlanta(p).toLowerCase()} de ${donde(FL.PLANTAS[p].terreno)}`);
  let sig = 0;
  const filas = RR.RECETAS_REINO.filter((r) => hechas.has(r.id) || sig++ < 4).map((r) => {
    if (hechas.has(r.id)) return `<span class="ok">✔ ${RR.ICONO[r.mejora]} ${r.nombre}: ${r.desc}</span>`;
    const f = RR.falta(r, reg, estado.mochila, estado.eco.rec.oro), puede = RR.completa(f), it = FL.ITEMS[r.extra[0]];
    const pide = [...Object.entries(r.plantas).map(([p, n]) => `${ok((reg[p] ?? 0) >= n)}${nom(p)}${FL.PLANTAS[p].est ? ' (' + FL.PLANTAS[p].est!.map((e) => CL.NOMBRE_ESTACION[e].toLowerCase()).join('/') + ')' : ''} ${Math.min(n, reg[p] ?? 0)}/${n}</span>`), `${ok(!f.extra)}${it.icono} ${it.nombre} ${Math.min(r.extra[1], FL.cuantos(estado.mochila, r.extra[0]))}/${r.extra[1]}</span>`];
    return `<div class="carta"><div class="quien">${RR.ICONO[r.mejora]} <b>${r.nombre}</b> <span class="nota">${r.desc} para siempre</span> <button class="mini ${puede ? 'primario' : ''}" data-rr="${r.id}" ${puede ? '' : 'disabled'}>Preparar (${r.oro} oro)</button></div><div class="nota">${pide.join(' · ')}</div></div>`;
  }).join('');
  return `<h3>📖 Recetario del reino <small>(${hechas.size}/${RR.NUM_RECETAS})</small></h3><p class="nota">Cada receta se prepara una vez y su mejora dura para siempre. Las plantas salen del registro: cada planta que recoges con E deja una muestra.</p><div class="req-cast">${filas}</div>`;
}
$('b-cerrar-mochila').onclick = cerrarMochila;
$('b-mochila').onclick = abrirMochila;
$('b-diario').addEventListener('click', () => abrirDiario());
$('b-cerrar-diario').addEventListener('click', () => { $('dlg-diario').hidden = true; A.sonar('menu-cerrar'); });
$('dlg-mochila').addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const mn = t.closest<HTMLElement>('[data-minero]');
  if (mn) { const p = MI.PICOS[+mn.dataset.minero!], n = +mn.dataset.n!; if (!MI.motivoNoCrearMineros(estado.equipo, estado.eco.rec.madera, p, n)) { estado.eco.rec.madera -= p.madera * n; MI.craftearMineros(estado.equipo, p, n); A.sonar('entrenar', 0.6); avisar(`⛏ ${n} × ${p.nombre} para mineros.`, 'bien'); firmaMochila = ''; pintarMochila(); guardar(); } return; }
  const pk = t.closest<HTMLElement>('[data-pico]');
  if (pk) { const p = MI.PICOS[+pk.dataset.pico!]; if (!MI.motivoNoCraftear(estado.equipo, estado.eco.rec.madera, p)) { estado.eco.rec.madera -= p.madera; MI.craftear(estado.equipo, p); A.sonar('entrenar', 0.7); avisar(`⛏ Has fabricado: ${p.nombre}.`, 'bien'); firmaMochila = ''; pintarMochila(); guardar(); } return; }
  const rr = t.closest<HTMLElement>('[data-rr]');
  if (rr) { // v0.93: recetario del reino
    const r = RR.RECETA[rr.dataset.rr!];
    if (!r || (estado.eco.recetario ?? []).includes(r.id) || !RR.completa(RR.falta(r, estado.registro.plantas, estado.mochila, estado.eco.rec.oro))) return;
    for (const [p, n] of Object.entries(r.plantas)) RG.gastar(estado.registro, 'plantas', p, n);
    FL.quitar(estado.mochila, r.extra[0], r.extra[1]); estado.eco.rec.oro -= r.oro;
    (estado.eco.recetario ??= []).push(r.id);
    A.sonar('victoria', 0.7);
    avisar(`📖 ${r.nombre}: ${r.desc}, para siempre.`, 'bien');
    firmaMochila = ''; pintarMochila(); guardar();
    return;
  }
  const u = t.closest<HTMLElement>('[data-uso]'), h = t.closest<HTMLElement>('[data-hacer]');
  if (u) usarObjeto(u.dataset.uso as FL.IdItem);
  if (h) {
    const r = FL.RECETAS.find((x) => x.id === h.dataset.hacer)!;
    if (FL.puedeHacer(estado.mochila, estado.eco.rec.oro, r)) return;
    estado.eco.rec.oro -= r.oro ?? 0;
    FL.hacer(estado.mochila, 1e9, r);
    A.sonar('entrenar', 0.6);
    avisar(`Preparado: ${FL.ITEMS[r.id].nombre}.`, 'bien');
    firmaMochila = ''; pintarMochila(); guardar();
  }
});
// ---------------- v1.1: fauna (animales de granja y salvajes) ----------------
interface AnimalVivo {
  clave: string; id: FA.IdFauna; x: number; y: number; flip: boolean; mueve: boolean; semilla: number; dom: boolean;
  /** v0.97: casa (donde nació), vida, segundos de pánico, de carga (fieras) y de destello al recibir un golpe */
  hx: number; hy: number; vida: number; vmax: number; susto: number; carga: number; golpe: number; cd: number;
  /** v0.99.64: radio del corral (ganado de una granja ganadera: no sale de su cercado) */ corral?: number;
}
const TIPOS_AGUA = new Set<number>([T.PROFUNDO, T.COSTA, T.LAGO, T.RIO, T.ARRECIFE]);
let faunaCache: AnimalVivo[] = [], faunaT = 0;
const faunaPorClave = new Map<string, AnimalVivo>();
/** Animales visibles (o cerca del Rey): salvajes y los de tus granjas. La LISTA se recalcula unas 8 veces por segundo;
 *  el movimiento va fotograma a fotograma en moverFauna (v0.97: ya no «saltan» al acercarte). */
function faunaViva(): AnimalVivo[] {
  const ahora = performance.now();
  if (ahora - faunaT < 120) return faunaCache;
  faunaT = ahora;
  const ms = Date.now(), r = estado.rey, out: AnimalVivo[] = [];
  const w = cam.s >= 5 ? cam.W / 2 / cam.s + 4 : 0, h = cam.s >= 5 ? cam.H / 2 / cam.s + 4 : 0;
  const x0 = cam.x - w, x1 = cam.x + w, y0 = cam.y - h, y1 = cam.y + h;
  const cazados = { get: (k: string) => estado.mil.arrasados[k] };
  const vistos = new Set<string>();
  const zonas = w ? [[x0, y0, x1, y1], [r.x - 14, r.y - 14, r.x + 14, r.y + 14]] : [[r.x - 14, r.y - 14, r.x + 14, r.y + 14]];
  for (const [ax, ay, bx, by] of zonas) for (const a of FA.salvajesEn(ax, ay, bx, by, M.tipoEn, cazados, ms)) {
    if (vistos.has(a.clave)) continue;
    if (FA.FAUNA[a.id].hab !== 'aire' && M.esUrbano(a.x, a.y)) continue; // v0.99.131: sin fieras sueltas dentro de las ciudades NPC
    vistos.add(a.clave);
    let v = faunaPorClave.get(a.clave);
    if (!v) {
      const p = FA.paseo(a.x, a.y, a.semilla, ms, FA.radioPaseo(a.id), FA.FAUNA[a.id].hab === 'aire' ? 1.6 : 1), vm = FA.vidaFauna(a.id);
      const ok = pisableAnimal(a.id, p.x, p.y);
      v = { clave: a.clave, id: a.id, x: ok ? p.x : a.x, y: ok ? p.y : a.y, flip: p.flip, mueve: false, semilla: a.semilla, dom: false, hx: a.x, hy: a.y, vida: vm, vmax: vm, susto: 0, carga: 0, golpe: 0, cd: 0 };
    }
    out.push(v);
  }
  // los que siguen huyendo fuera de la zona no desaparecen de golpe
  for (const v of faunaCache) if (!v.dom && !vistos.has(v.clave) && v.susto > 0 && !estado.mil.arrasados[v.clave]) { vistos.add(v.clave); out.push(v); }
  const era = E.eraDe(estado.eco);
  for (const b of estado.eco.edificios) {
    if (b.tipo !== 'granja' || b.obra > 0 || b.x < x0 - 4 || b.x > x1 + 4 || b.y < y0 - 4 || b.y > y1 + 4) continue;
    FA.animalesDe(b.id, b.nivel, era).forEach((id, i) => {
      const k = `g${b.id}.${i}`;
      const v = faunaPorClave.get(k) ?? { clave: k, id, x: b.x + 1, y: b.y + 1.5, flip: false, mueve: false, semilla: b.id * 31 + i, dom: true, hx: b.x + 1, hy: b.y + 1.5, vida: 1, vmax: 1, susto: 0, carga: 0, golpe: 0, cd: 0 };
      out.push(v);
    });
  }
  // v0.99.64: el ganado domesticado de las granjas ganaderas, cada especie en su corral
  const dome = estado.eco.domesticados ?? [];
  if (dome.length) for (const b of estado.eco.edificios) {
    if (b.tipo !== 'ganaderia' || b.obra > 0 || b.x < x0 - 4 || b.x > x1 + 4 || b.y < y0 - 4 || b.y > y1 + 4) continue;
    GN.corralesDe(b.id, b.nivel, dome).forEach((id, c) => {
      const pc = Math.min(FA.FAUNA[id].tam >= 1.2 ? 3 : 5, GN.porCorral(b.nivel, era)); // los que caben a la vista
      const bl = PA.bloquesDe(b)[c], cx = bl.x + 1, cy = bl.y + 1.25, rad = 0.55; // v0.99.66: cada especie en su corral de la parcela
      for (let i = 0; i < pc; i++) {
        const k = `p${b.id}.${c}.${i}`;
        out.push(faunaPorClave.get(k) ?? { clave: k, id, x: cx, y: cy, flip: false, mueve: false, semilla: b.id * 53 + c * 7 + i, dom: true, hx: cx, hy: cy, vida: 1, vmax: 1, susto: 0, carga: 0, golpe: 0, cd: 0, corral: rad });
      }
    });
  }
  faunaPorClave.clear();
  for (const v of out) faunaPorClave.set(v.clave, v);
  faunaCache = out;
  return out;
}
function pisableAnimal(id: FA.IdFauna, x: number, y: number) {
  const d = FA.FAUNA[id];
  if (d.hab === 'aire') return true;
  const t = M.tipoEn(Math.floor(x), Math.floor(y)), agua = TIPOS_AGUA.has(t);
  if (agua !== (d.hab === 'agua')) return false;
  return d.hab === 'agua' || (M.VELOCIDAD[t] > 0 && !solido(x, y));
}
/** v0.97: cada animal anda de verdad: pasea por su casa, se aparta si el Rey se acerca, huye a la carrera si le hieres
 *  (más despacio que el Rey: se le puede alcanzar) y las fieras se revuelven y cargan. */
function moverFauna(dt: number) {
  const r = estado.rey, ms = Date.now(), reyVivo = estado.mil.rey.muerto <= 0;
  for (const a of faunaViva()) {
    const d = FA.FAUNA[a.id];
    a.golpe = Math.max(0, a.golpe - dt); a.cd = Math.max(0, a.cd - dt);
    let tx: number, ty: number, vel: number;
    if (a.dom) {
      const p = FA.paseo(a.hx, a.hy, a.semilla, ms, a.corral ?? 2.4 + (a.semilla % 3) * 0.3, a.corral ? 0.5 : 0.8);
      a.flip = p.flip; a.mueve = p.mueve; a.x = p.x; a.y = p.y;
      continue;
    }
    const dr = Math.hypot(a.x - r.x, a.y - r.y);
    if (a.carga > 0 && reyVivo) { // fiera herida: va a por el Rey
      a.carga -= dt;
      tx = r.x; ty = r.y; vel = FA.velHuida(a.id) * 1.15;
      if (dr < 1.1 && a.cd <= 0) {
        a.cd = 1.3;
        const dano = FA.danoFiera(a.id) * (FL.activo(estado.efectos, 'piedra', ms) ? FL.MULT.piedra : 1);
        estado.mil.rey.vida -= dano;
        A.voz(d.voz, 0.9, 300); A.sonar('golpe', 0.9);
        JG.flotar(r.x, r.y - 1.6, `-${Math.round(dano)}`, '#ff5a48'); JG.estallido(r.x, r.y - 0.6, 6, JG.COLOR.sangre, 3, { vida: 0.4, t: 0.15 }); JG.sacudir(0.3);
        if (JG.ajustes.destellos) reyHerido = 0.35;
        if (estado.mil.rey.vida <= 0) { estado.mil.rey.vida = 1; avisar(`¡${d.nombre} te ha dejado malherido! Retírate y cúrate.`, 'mal'); a.carga = 0; a.susto = 3; }
      }
    } else if (d.huye && (a.susto > 0 || dr < FA.DIST_SUSTO) && reyVivo) {
      a.susto = Math.max(0, a.susto - dt);
      const ux = dr > 0.01 ? (a.x - r.x) / dr : 1, uy = dr > 0.01 ? (a.y - r.y) / dr : 0;
      tx = a.x + ux * 3; ty = a.y + uy * 3;
      vel = a.susto > 0 ? FA.velHuida(a.id) : FA.velHuida(a.id) * 0.45 * (1 - dr / FA.DIST_SUSTO) + 0.6; // de paseo se aparta sin prisa
      if (Math.hypot(a.x - a.hx, a.y - a.hy) > 16 && a.susto <= 0) { tx = a.hx; ty = a.hy; vel = 1.5; } // no se aleja demasiado de su casa
    } else {
      const p = FA.paseo(a.hx, a.hy, a.semilla, ms, FA.radioPaseo(a.id), d.hab === 'aire' ? 1.6 : 1);
      tx = p.x; ty = p.y; vel = Math.hypot(a.x - p.x, a.y - p.y) > 1.5 ? 1.8 : 3; // vuelve andando a su paseo
    }
    let [nx, ny] = FA.acercar(a.x, a.y, tx, ty, vel * dt);
    if (!pisableAnimal(a.id, nx, ny)) { // rodea: prueba a deslizarse por un lado
      const dx = nx - a.x, dy = ny - a.y;
      if (pisableAnimal(a.id, a.x + dx, a.y)) ny = a.y; else if (pisableAnimal(a.id, a.x, a.y + dy)) nx = a.x;
      else if (pisableAnimal(a.id, a.x - dy, a.y + dx)) { nx = a.x - dy; ny = a.y + dx; } else { nx = a.x; ny = a.y; }
    }
    const mov = Math.hypot(nx - a.x, ny - a.y);
    a.mueve = mov > 0.2 * dt;
    if (Math.abs(nx - a.x) > 0.002) a.flip = nx < a.x;
    a.x = nx; a.y = ny;
    if (a.susto > 0 && mov > 0 && Math.random() < dt * 8 && d.hab === 'tierra') JG.estallido(a.x, a.y, 1, JG.COLOR.polvo, 0.8, { g: -0.5, vida: 0.4, t: 0.12 });
  }
}
/** v0.97: el espadazo también alcanza a los animales del arco de delante. Devuelve cuántos tocó. */
function espadazoFauna(vx: number, vy: number): number {
  const r = estado.rey, ataque = (C.REY.ataque + (estado.mil.reyExtra?.ataque ?? 0)) * (FL.activo(estado.efectos, 'fuerza', Date.now()) ? FL.MULT.fuerza : 1);
  const alcance = C.ESPADA.alcance * (FL.activo(estado.efectos, 'cazador', Date.now()) ? 1.25 : 1);
  let n = 0;
  for (const a of faunaViva()) {
    if (a.dom || !FA.FAUNA[a.id].caza) continue;
    const dx = a.x - r.x, dy = a.y - 0.3 - r.y, d = Math.hypot(dx, dy);
    if (d > alcance + FA.FAUNA[a.id].tam * 0.3 || (d > 0.45 && (dx * vx + dy * vy) / d < C.ESPADA.angulo)) continue;
    n++;
    a.vida -= ataque; a.golpe = 0.14;
    const k = d > 0.01 ? 0.5 / d : 0, ex = a.x + dx * k, ey = a.y + dy * k;
    if (pisableAnimal(a.id, ex, ey)) { a.x = ex; a.y = ey; }
    JG.flotar(a.x, a.y - 1.2, `-${Math.round(ataque)}`, '#ffe680');
    JG.estallido(a.x, a.y - 0.4, 7, JG.COLOR.sangre, 4, { vida: 0.4, t: 0.15 });
    if (a.vida <= 0) { cazar(a); continue; }
    A.voz(FA.FAUNA[a.id].voz, 0.8, 200);
    if (FA.FIERAS.has(a.id)) { a.carga = 6; a.susto = 0; if (a.vida > a.vmax * 0.7) avisar(`¡Cuidado! ${FA.FAUNA[a.id].nombre} se revuelve y te ataca.`, 'mal'); }
    else a.susto = FA.SUSTO_GOLPE;
  }
  if (n) { JG.paron(0.06); JG.sacudir(0.15); }
  return n;
}
/** v1.9.4: escala real de cada animal respecto al Rey (se calcula una vez con el tamaño visible de su dibujo). */
const escalaFaunaC = new Map<string, number>();
function escalaFauna(id: string, spr: HTMLCanvasElement) {
  let e = escalaFaunaC.get(id);
  if (e === undefined) {
    const d = spr.getContext('2d')!.getImageData(0, 0, spr.width, spr.height).data;
    let x0 = spr.width, x1 = -1, y0 = spr.height, y1 = -1;
    for (let y = 0; y < spr.height; y++) for (let x = 0; x < spr.width; x++) if (d[(y * spr.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    e = escalaPara(LARGO_M[id] ?? 1, Math.max(x1 - x0 + 1, y1 - y0 + 1));
    escalaFaunaC.set(id, e);
  }
  return e;
}
function dibujarAnimal(a: AnimalVivo) {
  const s = cam.s;
  if (s < 5) return;
  const [x, y] = aPantalla(cam, a.x, a.y);
  if (x < -60 || y < -60 || x > cam.W + 60 || y > cam.H + 60) return;
  const d = FA.FAUNA[a.id];
  const t = performance.now() / 1000;
  const fr = a.mueve ? Math.floor(t * 5 + a.semilla) % 2 : 0;
  const spr = (a.id === 'caballo' || a.id === 'caballo_salvaje') && spriteCaballo.length ? spriteCaballo[Math.abs(Math.floor(a.semilla * 7.3)) % spriteCaballo.length][fr] : spriteF[a.id]?.[fr]; // v0.99.45: 5 pelajes
  if (!spr) return;
  const k = (s / TS) * escalaFauna(a.id, spr) * (a.corral ? 0.8 : 1); // v0.99.64: el ganado del corral, a escala del cercado
  const vuela = d.hab === 'aire';
  const sube = vuela ? (7 + Math.sin(t * 2 + a.semilla) * 1.5) * k : 0;
  ctx.fillStyle = d.hab === 'agua' ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(3, spr.width / 3) * k, 1.6 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - spr.height * k + 1 * k - sube));
  if (a.flip) ctx.scale(-1, 1);
  if (a.golpe > 0 && JG.ajustes.destellos) { ctx.translate(0, spr.height * k); ctx.scale(1.15, 0.86); ctx.translate(0, -spr.height * k); }
  ctx.drawImage(spr, Math.round(-spr.width * k / 2), 0, Math.round(spr.width * k), Math.round(spr.height * k));
  if (a.golpe > 0 && JG.ajustes.destellos) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; ctx.drawImage(spr, Math.round(-spr.width * k / 2), 0, Math.round(spr.width * k), Math.round(spr.height * k)); }
  ctx.restore();
  if (!a.dom && a.vida < a.vmax) barraVida(x, y - spr.height * k - sube - 3 * k, Math.max(10, spr.width * 0.6) * k, Math.max(0, a.vida / a.vmax), false);
  if (a.carga > 0) rotulo('❗', x, y - spr.height * k - sube - 10 * k, 13, '#ff5a48');
}
let faunaVozT = 0;
/** Sonidos ambientales: de vez en cuando algún animal cercano hace su ruido (más flojo cuanto más lejos). */
function sonarFauna(dt: number) {
  faunaVozT -= dt;
  if (faunaVozT > 0 || cam.s < 3) return;
  faunaVozT = 0.9 + Math.random() * 1.6;
  const r = estado.rey;
  const cerca = faunaViva().filter((a) => Math.hypot(a.x - r.x, a.y - r.y) < 13);
  if (!cerca.length) return;
  const a = cerca[Math.floor(Math.random() * cerca.length)];
  const d = Math.hypot(a.x - r.x, a.y - r.y);
  A.voz(FA.FAUNA[a.id].voz, Math.max(0.12, 0.8 * (1 - d / 13)) * (a.dom ? 0.8 : 1), 1500);
}
/** Animal que se puede cazar ahora mismo con E (el más cercano al Rey). */
function presaCerca(): AnimalVivo | null {
  const r = estado.rey;
  let mejor: AnimalVivo | null = null, md = C.ESPADA.alcance * (FL.activo(estado.efectos, 'cazador', Date.now()) ? 1.25 : 1) + 0.4;
  for (const a of faunaViva()) {
    if (a.dom || !FA.FAUNA[a.id].caza) continue;
    const d = Math.hypot(a.x - r.x, a.y - r.y);
    if (d < md) { md = d; mejor = a; }
  }
  return mejor;
}
/** v0.99.64: panel de la granja ganadera: qué hay en cada corral y qué animales salvajes faltan por domesticar. */
function panelGanaderia(b: Edificio) {
  const eco = estado.eco, dome = eco.domesticados ?? [], era = E.eraDe(eco);
  const cor = GN.corralesDe(b.id, b.nivel, dome), g = GN.produceGanaderia(b.id, b.nivel, era, dome, ME.valorEra('ganaderia', era));
  const falta = GN.DOMESTICABLES.filter((s) => GN.domesticar(s, dome).length);
  return `<h3>Corrales</h3>${cor.length ? `<p>${cor.map((id, i) => `Corral ${i + 1}: ${GN.porCorral(b.nivel, era)} ${FA.FAUNA[id].plural}`).join(' · ')}</p><p>Dan ${g.comida.toFixed(1)} de comida${g.oro ? ` y ${g.oro.toFixed(1)} de oro` : ''} por minuto.</p>`
    : '<p class="mal">Los corrales están vacíos: el Rey tiene que DOMESTICAR antes algún animal salvaje (acércate con comida y pulsa E).</p>'}
    <p class="tenue">Domesticado: ${dome.length ? dome.map((g2) => FA.FAUNA[g2 as FA.IdFauna].nombre).join(', ') : 'nada todavía'}.</p>
    ${falta.length ? `<p class="tenue">Por domesticar: ${falta.map((s) => `${FA.FAUNA[s].nombre} → ${GN.domesticar(s, dome).map((g2) => FA.FAUNA[g2].plural).join(' y ')}`).join(' · ')}. Cada intento cuesta ${GN.COMIDA_DOMAR} de comida.</p>` : ''}`;
}
/** v0.99.64: con una granja ganadera, E junto a un uro, un muflón, un jabalí… intenta domesticarlo (cuesta comida). */
function intentarDomar(a: AnimalVivo): boolean {
  if (!GN.esDomesticable(a.id) || !estado.ciudad) return false;
  const eco = estado.eco, nuevos = GN.domesticar(a.id, eco.domesticados ?? []);
  if (!nuevos.length) return false; // ya domesticado: ahora se caza como siempre
  if (!eco.edificios.some((b) => b.tipo === 'ganaderia' && b.obra <= 0)) {
    if (performance.now() - avisoDomarT > 6000) { avisoDomarT = performance.now(); avisar(`🐄 Este ${FA.FAUNA[a.id].nombre.toLowerCase()} se podría DOMESTICAR si tuvieras una Granja ganadera terminada. Sin ella, lo cazas.`, ''); }
    return false;
  }
  if (eco.rec.comida < GN.COMIDA_DOMAR) { avisar(`Necesitas ${GN.COMIDA_DOMAR} de comida para ganarte su confianza.`, 'mal'); return true; }
  eco.rec.comida -= GN.COMIDA_DOMAR;
  if (Math.random() < GN.probDomar(a.id)) {
    (eco.domesticados ??= []).push(...nuevos);
    estado.mil.arrasados[a.clave] = Date.now() + FA.REAPARECE_MS; // se lo llevan a la granja
    A.sonar('objetivo'); A.voz(FA.FAUNA[a.id].voz, 0.9, 0);
    JG.flotar(a.x, a.y - 1.4, '❤ ¡Domesticado!', '#ffe0b0');
    avisar(`🐄 ¡Has domesticado ${FA.FAUNA[a.id].nombre.toLowerCase()}! Desde ahora tus granjas ganaderas crían ${nuevos.map((g) => FA.FAUNA[g].plural).join(' y ')}.`, 'bien');
    faunaT = 0; guardar();
  } else {
    a.susto = FA.SUSTO_GOLPE; A.voz(FA.FAUNA[a.id].voz, 0.7, 0);
    JG.flotar(a.x, a.y - 1.4, 'Se asusta…', '#e8d8c0');
    avisar(`Se ha comido la comida y se ha asustado. Prueba otra vez (${Math.round(GN.probDomar(a.id) * 100)} % cada intento).`, '');
  }
  return true;
}
let avisoDomarT = 0;
function cazar(a: AnimalVivo): boolean {
  const c = FA.FAUNA[a.id].caza;
  if (!c) return false;
  const doble = FL.activo(estado.efectos, 'cazador', Date.now());
  const k = doble ? 2 : 1;
  if (estado.ciudad) {
    const cap = E.capacidad(estado.eco, estado.ciudad);
    estado.eco.rec.comida = Math.min(cap, estado.eco.rec.comida + c.comida * k);
    estado.eco.rec.oro = Math.min(cap, estado.eco.rec.oro + (c.oro ?? 0) * k);
  }
  { const m = hechoSoc({ t: 'cazar', peso: FA.FAUNA[a.id].peso, cat: FA.FAUNA[a.id].cat, id: a.id }); if (m) avisar(m, 'mal'); }
  const botin = FL.botinFauna(a.id, doble);
  registrar('fauna', a.id, FA.FAUNA[a.id].nombre, k);
  encargo('cazar');
  for (const [it, n] of botin) FL.dar(estado.mochila, it, n);
  estado.mil.arrasados[a.clave] = Date.now() + FA.REAPARECE_MS;
  faunaT = 0;
  A.voz(FA.FAUNA[a.id].voz, 0.9, 0);
  A.sonar('botin'); A.tintineo('recoger', 0.9);
  JG.estallido(a.x, a.y - 0.4, 14, [...JG.COLOR.polvo, ...JG.COLOR.sangre], 4, { g: 5, vida: 0.6, t: 0.18 }); JG.sacudir(0.12);
  JG.flotar(a.x, a.y - 1.4, botin.map(([it, n]) => `+${n} ${FL.ITEMS[it].icono}`).join(' ') || '¡Cazado!', '#ffe0b0');
  avisar(`Has cazado ${FA.FAUNA[a.id].nombre.toLowerCase()}: ${estado.ciudad ? `+${FA.textoCaza(a.id)} · ` : ''}${botin.map(([it, n]) => `+${n} ${FL.ITEMS[it].nombre.toLowerCase()}`).join(', ')}. Volverá en unos minutos.`, 'bien');
  firmaMochila = '';
  guardar();
  return true;
}
function dibujarNido(n: Nido) {
  const s = cam.s;
  const [x, y] = aPantalla(cam, n.x, n.y);
  if (s < 5) {
    ctx.fillStyle = '#2a1c14';
    ctx.beginPath(); ctx.arc(x, y, 4 * dpr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8d4b0';
    ctx.beginPath(); ctx.arc(x, y, 3 * dpr, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const kk = s / TS;
  ctx.drawImage(spriteNido, Math.round(x - 20 * kk), Math.round(y - 13 * kk), Math.round(40 * kk), Math.round(22 * kk));
  const hv = C.huevosEn(estado.mil, n, Date.now());
  const sh = spriteHuevo[n.especie];
  for (let i = 0; i < hv; i++) ctx.drawImage(sh, Math.round(x + (i - (hv - 1) / 2) * 7 * kk - 3 * kk), Math.round(y - 9 * kk + (i % 2) * kk), Math.round(6 * kk), Math.round(8 * kk));
  const d = B.DEFE[n.especie];
  rotulo(`Nido de ${d.plural} · ${'I'.repeat(n.nivel)}`, x, y - 1.7 * s, 12, '#d8ffc0');
  if (hv && Math.hypot(n.x - estado.rey.x, n.y - estado.rey.y) <= C.DIST_HUEVO) rotulo('E: coger huevo', x, y + 1.2 * s, 12, '#fff3c4');
}

/** Bestias del establo con unidad en el ejército, sin unidad perdida (p. ej. tras cargar o refundar). */
function sincronizarEstablo() {
  const est = estado.establo;
  for (const b of est.lista)
    if (b.lugar === 'ejercito' && !estado.mil.unidades.some((u) => u.bestia === b.id)) b.lugar = 'criadero';
  if (est.montura !== null && !est.lista.some((b) => b.id === est.montura)) est.montura = null;
  for (const b of est.lista) if (b.lugar === 'montura' && b.id !== est.montura) b.lugar = 'criadero';
}
function nidosCercaDelRey() {
  const r = estado.rey;
  return nidosFuera(r.x - 4, r.y - 4, r.x + 4, r.y + 4);
}
/** Tecla E: capturar la bestia agotada más cercana o coger un huevo del nido. */
// ---------------- v1.5: cuevas ----------------
let enCueva = false, cuevaCache: CU.Cueva[] = [], cuevaT = 0, cuevasConocidasN = -1, cuevasConocidas: CU.Cueva[] = [];
function cuevasVisibles(rey = false): CU.Cueva[] {
  const ahora = performance.now();
  if (rey) { const r = estado.rey; return CU.cuevasEn(r.x - 14, r.y - 14, r.x + 14, r.y + 14, M.tipoEn, M.BASE / 2); }
  if (ahora - cuevaT < 300) return cuevaCache;
  cuevaT = ahora;
  const w = cam.W / 2 / cam.s + 2, h = cam.H / 2 / cam.s + 2;
  cuevaCache = cam.s >= 3 && w < 400 ? CU.cuevasEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, M.tipoEn, M.BASE / 2) : [];
  return cuevaCache;
}
function cuevasConocidasLista(): CU.Cueva[] {
  const n = Object.keys(estado.descubierto).filter((k) => k.startsWith('c:')).length;
  if (n !== cuevasConocidasN) { cuevasConocidasN = n; cuevasConocidas = Object.keys(estado.descubierto).filter((k) => k.startsWith('c:')).map((k) => CU.cuevaPorClave(k, M.tipoEn, M.BASE / 2)).filter((c): c is CU.Cueva => !!c); }
  return cuevasConocidas;
}
function cuevaCercaRey(): CU.Cueva | null {
  const r = estado.rey;
  return cuevasVisibles(true).filter((c) => DS.sabe(estado.descubierto, c.clave) && Math.hypot(c.x + 0.5 - r.x, c.y + 0.5 - r.y) <= 2.6)[0] ?? null;
}
function dibujarCueva(c: CU.Cueva) {
  if (!DS.sabe(estado.descubierto, c.clave)) return;
  const [sx, sy] = aPantalla(cam, c.x + 0.5, c.y + 1), s = cam.s;
  if (sx < -s * 2 || sy < -s * 2 || sx > cam.W + s * 2 || sy > cam.H + s * 2) return;
  const x0 = Math.round(sx - s * 0.9), y0 = Math.round(sy - s * 1.3), w = Math.round(s * 1.8), h = Math.round(s * 1.4);
  ctx.fillStyle = '#4a4540'; ctx.fillRect(x0, y0 + h * 0.2, w, h * 0.8); ctx.fillStyle = '#6a645c'; ctx.fillRect(x0 + w * 0.05, y0 + h * 0.1, w * 0.9, h * 0.25); ctx.fillStyle = '#8a8478'; ctx.fillRect(x0 + w * 0.2, y0, w * 0.6, h * 0.2);
  ctx.fillStyle = '#050407'; ctx.beginPath(); ctx.ellipse(sx, y0 + h * 0.95, w * 0.28, h * 0.55, 0, Math.PI, 0); ctx.lineTo(sx + w * 0.28, y0 + h); ctx.lineTo(sx - w * 0.28, y0 + h); ctx.fill();
  if (s >= 12) { ctx.fillStyle = '#fff'; ctx.font = `${Math.round(s * 0.35)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(`🕳 ${'★'.repeat(c.prof)}`, sx, y0 - 4); ctx.textAlign = 'left'; }
}
function entrarCueva(c: CU.Cueva) {
  const m = estado.mil;
  if (m.rey.muerto > 0 || m.captura) return;
  enCueva = true; minando = null; teclas.clear();
  A.sonar('menu-abrir');
  const info = C.REY;
  iniciarCueva({
    visto: (t) => { if (DS.descubrir(estado.descubierto, IX.claveCriatura(t))) avisar(`📖 Anotado en el Libro: ${CU.CRIATURAS[t].nombre}`, 'bien'); },
    cueva: c, equipo: estado.equipo, soldados: estado.mil.unidades.filter((u) => u.bando === 'rey' && Math.hypot(u.x - estado.rey.x, u.y - estado.rey.y) < 8).length,
    vida: () => m.rey.vida, vidaMax: () => C.vidaRey(m), danar: (n) => { m.rey.vida -= n; }, curar: (n) => { m.rey.vida = Math.min(C.vidaRey(m), m.rey.vida + n); },
    danoRey: () => (info.ataque + (m.reyExtra?.ataque ?? 0)) * 1.8 + MI.mejorPico(estado.equipo).nivel * 2,
    avisar, sonar: (n, v) => A.sonar(n as never, v),
    salir: (res) => {
      enCueva = false; teclas.clear(); firmaMochila = '';
      if (res.muerto) {
        m.rey.vida = C.vidaRey(m) * 0.3;
        for (const [k, n] of Object.entries(res.botin)) { const q = Math.ceil(n / 2); estado.equipo.minerales[k] = Math.max(0, (estado.equipo.minerales[k] ?? 0) - q); }
        avisar('☠ Caes en la cueva… te sacan a rastras y pierdes la mitad del botín.', 'mal');
      } else {
        const tot = Object.values(res.botin).reduce((a, b) => a + b, 0);
        avisar(tot ? `🕳 Sales de la cueva con ${tot} minerales (${Object.keys(res.botin).length} tipos) y ${res.bajas} criaturas abatidas.` : '🕳 Sales de la cueva.', tot ? 'bien' : '');
      }
      if (res.bajas) DS.descubrir(estado.descubierto, 'cuevaCriaturas');
      guardar();
    },
  });
}
/** Secciones plegables del panel del Rey (recuerda cuáles dejaste abiertas). */
const seccionesAbiertas = new Set<string>();
function plegar(html: string) {
  return html.split('<h3 class="tec-titulo">').filter((x) => x.trim()).map((parte) => {
    const i = parte.indexOf('</h3>'), titulo = parte.slice(0, i), resto = parte.slice(i + 5), k = titulo.replace(/<[^>]+>/g, '').replace(/[^A-Za-zÁÉÍÓÚáéíóúñÑ ]/g, '').trim().split(/\s+/).slice(0, 2).join(' ');
    return `<details class="plegable" data-k="${esc(k)}" ${seccionesAbiertas.has(k) ? 'open' : ''}><summary class="tec-titulo">${titulo}</summary>${resto}</details>`;
  }).join('');
}
$('dlg-rey').addEventListener('toggle', (e) => { const d = e.target as HTMLDetailsElement; if (!d.dataset?.k) return; if (d.open) seccionesAbiertas.add(d.dataset.k); else seccionesAbiertas.delete(d.dataset.k); }, true);
// ---------------- v0.99.39: preparativos de defensa entre hordas ----------------
const estacasHechas = new Set<number>();
let canonT = 0;
function aplicarPreparativos(dt: number) {
  const c = estado.ciudad, eco = estado.eco, era = E.eraDe(eco), pr = estado.preparativos;
  if (!c) return;
  const horda = estado.mil.unidades.filter((u) => u.horda && u.vida > 0);
  const dentro = (u: Unidad) => Math.hypot(u.x - c.x, u.y - c.y) <= c.radio;
  if (PRP.activo(pr, 'estacas')) for (const u of horda) if (!estacasHechas.has(u.id) && dentro(u) && !C.DEFU[u.tipo].vuela) {
    estacasHechas.add(u.id); u.vida -= PRP.ESTACAS_DANO(era); JG.flotar(u.x, u.y - 1, `🪵 -${PRP.ESTACAS_DANO(era)}`, '#ffcf9a');
  }
  if (PRP.activo(pr, 'aceite') && eco.muros?.length) for (const u of horda) {
    let cerca = false;
    for (let dy = -2; dy <= 2 && !cerca; dy++) for (let dx = -2; dx <= 2 && !cerca; dx++) if (Math.hypot(dx, dy) <= PRP.ACEITE_R && MU.muroEn(eco, u.x + dx, u.y + dy)) cerca = true;
    if (cerca) { u.vida -= PRP.ACEITE_DPS(era) * dt; if (Math.random() < dt * 1.5) JG.flotar(u.x, u.y - 1, '🔥', '#ff9a3a'); }
  }
  if (PRP.activo(pr, 'canon_vapor')) {
    canonT += dt;
    if (canonT >= PRP.CANON_CADA) {
      const obj = horda.filter(dentro).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
      if (obj) { canonT = 0; obj.vida -= PRP.CANON_DANO(era); JG.flotar(obj.x, obj.y - 1.2, `💥 -${PRP.CANON_DANO(era)}`, '#ffe680'); JG.sacudir(0.08); A.sonar('golpe', 0.4); }
    }
  }
  if (PRP.activo(pr, 'curanderos')) for (const u of estado.mil.unidades) if (u.bando === 'rey' && u.vida > 0 && !u.bestia) u.vida = Math.min(C.vidaMax(u), u.vida + PRP.CURA_PS(era) * dt);
  const curaTren = FC.curaHospital(estado.eco.tren), cH = estado.ciudad; // v0.99.58: vagones hospital
  if (curaTren > 0 && cH && estado.eco.edificios.some((b) => b.tipo === 'estacion' && b.obra <= 0)) for (const u of estado.mil.unidades) if (u.bando === 'rey' && u.vida > 0 && Math.hypot(u.x - cH.x, u.y - cH.y) < cH.radio + 2) u.vida = Math.min(C.vidaMax(u), u.vida + curaTren * dt);
}
function preparativosHtml() {
  const pr = estado.preparativos, era = E.eraDe(estado.eco), tieneMuro = !!estado.eco.muros?.length;
  const cartas = PRP.ORDEN_PREPS.map((id) => {
    const d = PRP.PREPS[id], no = PRP.motivoNo(pr, id, era, hordaActiva, tieneMuro), coste = d.coste(era), listo = pr.listos.includes(id), act = PRP.activo(pr, id);
    return `<button class="tec ${listo || act ? 'hecha' : no ? 'bloq' : ''}" data-acc="prep" data-v="${id}" data-test="prep-${id}" ${no || !E.puedePagar(estado.eco, coste) ? 'disabled' : ''} style="width:100%;text-align:left"><b>${listo ? '✓ ' : act ? '⚔ ' : ''}${d.icono} ${d.nombre}</b><small>${d.desc}</small><small>${act ? 'En acción en esta horda' : listo ? 'Listo para la próxima horda' : no ?? costeHtml(coste)}</small></button>`;
  }).join('');
  return `<details class="plegable"${pr.listos.length || pr.activos.length ? ' open' : ''}><summary class="tec-titulo">🛡 Preparativos de defensa · ${pr.listos.length} listos</summary><p class="sub">Entre hordas, prepara la siguiente. Cada preparativo se gasta en UNA horda.</p>${cartas}</details>`;
}
// ---------------- v0.99.32: elegir camino en cada era ----------------
function rumbosHtml() {
  const r = estado.rumbos, era = E.eraDe(estado.eco), pend = RB.pendientes(r, era), tit = RB.titulo(r);
  const hechas = Object.entries(r).map(([e, cm]) => { const d = RB.camino(+e, cm); return `<div class="dato">Era ${e}: ${d.icono} <b>${d.nombre}</b> · <small>${RB.textoEf(d.ef)}</small></div>`; }).join('');
  const elegir = pend.length ? (() => { const e = pend[0]; return `<p class="sub">🧭 <b>Elige el camino de la ${E.ERAS[e - 1].nombre}</b> (es para siempre):</p>${RB.ORDEN_CAMINOS.map((cm) => { const d = RB.camino(e, cm); return `<button class="tec" data-acc="rumbo" data-era="${e}" data-c="${cm}" data-test="rumbo-${cm}" style="width:100%;text-align:left"><b>${d.icono} ${d.nombre}</b><small>${d.desc}</small><small>${RB.textoEf(d.ef)}</small><small>Regalo: ${costeHtml(d.regalo)}</small></button>`; }).join('')}`; })() : '';
  const html = `<details class="plegable"${pend.length ? ' open' : ''}><summary class="tec-titulo">🧭 Camino del reino${tit ? ` · ${tit}` : ''}${pend.length ? ' · ¡por elegir!' : ''}</summary>${elegir}${hechas || (pend.length ? '' : '<p class="sub">Al llegar a cada era podrás elegir su camino.</p>')}</details>`;
  return html;
}
// ---------------- v0.99.31: medallas de ciudad ----------------
function medallasHtml() {
  const m = estado.medallas, b = MDL.bonos(m);
  const lista = MDL.ORDEN_MEDALLAS.map((id) => { const d = MDL.MEDALLAS[id], si = m.tiene.includes(id), pd = MDL.progresoDia(m, id);
    return `<div class="dato" style="opacity:${si ? 1 : 0.6}">${si ? d.icono : m.ganadas.includes(id) ? '❌' : '⬜'} <b>${d.nombre}</b> · ${d.desc}${!si && pd > 0 ? ` (${Math.round(pd * 100)} %)` : ''} · <small>${MDL.textoBono(d.bono)}</small></div>`; }).join('');
  return `<details class="plegable"><summary class="tec-titulo">🏅 Medallas de ciudad · ${m.tiene.length}/${MDL.ORDEN_MEDALLAS.length}</summary><p class="sub">Metas de buen gobierno: cada una da su mejora <b>mientras se cumpla</b> (❌ = la tuviste y la perdiste). Ahora: ${MDL.textoBono(b) || 'ninguna'}.</p>${lista}</details>`;
}
// ---------------- v0.99.30: modo reto ----------------
function retosHtml() {
  const rt = estado.retos, no = RT.motivoNoElegir(rt, diaReino(), estado.ciudad?.nivel ?? 1);
  const cartas = RT.ORDEN_REGLAS.map((r) => { const d = RT.REGLAS[r], si = RT.activa(rt, r);
    return `<button class="tec ${si ? 'hecha' : no ? 'bloq' : ''}" data-rey="reto" data-v="${r}" data-test="reto-${r}" ${no ? 'disabled' : ''}><b>${si ? '✓ ' : ''}${d.icono} ${d.nombre}</b><small>${d.desc}</small><small>${no ? (si ? 'Activa' : no) : si ? 'Activa · pulsa para quitarla' : 'Activar'}</small></button>`; }).join('');
  const med = rt.medallas.length ? ` · 🏅 medallas: era ${rt.medallas.join(', ')}` : '';
  return `<h3 class="tec-titulo">🏅 Modo reto · ${rt.reglas.length} regla${rt.reglas.length === 1 ? '' : 's'}${med}</h3><p class="sub">Reglas raras para este reino. Solo se eligen en los 3 primeros días. <b>🎯 Con alguna regla activa tu reino queda fuera del PvP</b>: nadie te asalta y tú no asaltas a nadie (abandonar el reto te devuelve a la guerra). Cada era que alcances con reglas activas te da ${300} oro × era y una esquirla de luna por regla.</p><div class="arbol-tec">${cartas}</div>${rt.reglas.length ? '<div class="fila"><button data-rey="reto-abandonar">Abandonar el reto</button></div>' : ''}`;
}
// ---------------- v0.99.29: campañas ----------------
function valorCampana(c: CP.Contador): number {
  switch (c) {
    case 'abatidos': return estado.logros.abatidos;
    case 'hordas': return estado.logros.hordas;
    case 'campamentos': return estado.logros.campamentos;
    case 'mazmorras': return estado.mazmorras.jefes;
    case 'lunas': return estado.noche.lunas ?? 0;
    case 'fortalezas': return estado.clanesCaidos.length;
  }
}
/** Lugar de la campaña en el mapa (solo cuando toca ir allí o pelear con el jefe). */
function lugarCampana(): { x: number; y: number } | null {
  const a = estado.campanas.activa, p = CP.pasoActual(estado.campanas);
  return a && p && p.t !== 'contar' ? a.lugar : null;
}
function jefeCampana(): C.Campamento[] {
  const a = estado.campanas.activa, p = CP.pasoActual(estado.campanas);
  if (!a || !p || p.t !== 'jefe' || Math.hypot(a.lugar.x - estado.rey.x, a.lugar.y - estado.rey.y) > 60) return [];
  return [{ clave: CP.claveJefe(a.id), x: a.lugar.x, y: a.lugar.y, nivel: 4, guardia: p.guardia, mult: p.mult * (1 + 0.15 * (E.eraDe(estado.eco) - 1)) }];
}
function comprobarCampana(jefeVencido = false, desde?: { x: number; y: number }) {
  const a = estado.campanas.activa;
  if (!a) return;
  const cerca = Math.hypot(a.lugar.x - estado.rey.x, a.lugar.y - estado.rey.y) < 7;
  const cp = CP.porId(a.id)!, r = CP.comprobar(estado.campanas, valorCampana, cerca, jefeVencido);
  if (!r) return;
  if (r.tipo === 'paso') {
    const oro = CP.oroPaso(cp); estado.eco.rec.oro += oro;
    const sig = CP.pasoActual(estado.campanas)!;
    avisar(`📜 «${cp.nombre}»: ¡${r.texto}! +${oro} oro. Siguiente: ${sig.texto}${sig.t !== 'contar' ? ' (marcado en el mapa con una bandera dorada)' : ''}.`, 'bien'); A.sonar('objetivo');
    if (sig.t === 'jefe') avisar(`⚔ ${sig.jefe} te espera. Lleva un ejército: es mucho más fuerte que una horda.`, 'mal');
  } else {
    const c = r.campana; estado.eco.rec.oro += c.premio.oro; estado.noche.esquirlas = (estado.noche.esquirlas ?? 0) + c.premio.esquirlas;
    if (desde) soltarCofre(desde.x, desde.y, 3 as DR.Rareza, 'caudillo');
    anotarCronica('campana', c.nombre);
    avisar(`🏆 ¡CAMPAÑA COMPLETADA: «${c.nombre}»! +${c.premio.oro} oro, ${c.premio.esquirlas} esquirla${c.premio.esquirlas > 1 ? 's' : ''} de luna y un cofre legendario. ${CP.CAMPANAS.find((x) => !estado.campanas.hechas.includes(x.id)) ? 'Hay una campaña nueva en el panel del Rey.' : '¡Has completado todas las campañas!'}`, 'bien');
    A.sonar('victoria'); JG.sacudir(0.4);
  }
  firmaRey = ''; guardar();
}
/** Bandera dorada que marca el lugar de la campaña. */
function dibujarLugarCampana(lg: { x: number; y: number }) {
  const [sx, sy] = aPantalla(cam, lg.x + 0.5, lg.y + 1), s = cam.s, u = s / 8, t = performance.now() / 1000;
  if (sx < -40 || sy < -60 || sx > cam.W + 40 || sy > cam.H + 40) return;
  const ond = Math.sin(t * 4) * u;
  ctx.fillStyle = '#00000044'; ctx.fillRect(sx - 3 * u, sy - u, 8 * u, 2 * u);
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(sx - u / 2, sy - 18 * u, u, 18 * u);
  ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.moveTo(sx + u / 2, sy - 18 * u); ctx.lineTo(sx + 10 * u, sy - 15 * u + ond); ctx.lineTo(sx + u / 2, sy - 12 * u); ctx.fill();
  ctx.fillStyle = '#b8322e'; ctx.fillRect(sx + 3 * u, sy - 16 * u + ond / 2, 2 * u, 2 * u);
  ctx.globalAlpha = 0.25 + Math.sin(t * 3) * 0.15; ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(sx, sy, 6 * s / 8 * 1.6, 3 * s / 8 * 1.6, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
  const p = CP.pasoActual(estado.campanas);
  if (p && s >= 6) { ctx.fillStyle = '#fff'; ctx.font = `${Math.round(Math.max(11, s * 0.38))}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(`📜 ${p.texto}`, sx, sy - 20 * u); ctx.textAlign = 'left'; }
}
function campanasHtml() {
  const e = estado.campanas, era = E.eraDe(estado.eco), a = e.activa;
  let act = '';
  if (a) {
    const cp = CP.porId(a.id)!, cerca = Math.hypot(a.lugar.x - estado.rey.x, a.lugar.y - estado.rey.y) < 7, [h, t] = CP.progreso(e, valorCampana, cerca);
    act = `<div class="carta"><b>📜 ${cp.nombre}</b> · paso ${a.paso + 1}/${cp.pasos.length}<p class="nota">${cp.pasos.map((p, i) => `${i < a.paso ? '✅' : i === a.paso ? '▶' : '⬜'} ${p.texto}${i === a.paso && p.t === 'contar' ? ` (${h}/${t})` : ''}`).join('<br>')}</p>${CP.pasoActual(e)!.t !== 'contar' ? `<p class="sub">El lugar está ${FO.rumbo(estado.rey, a.lugar)} del Rey (bandera dorada en el mapa).</p>` : ''}</div>`;
  }
  const lista = CP.CAMPANAS.map((c) => { const no = CP.disponible(e, c.id, era), hecha = e.hechas.includes(c.id);
    return `<button class="tec ${hecha ? 'hecha' : no ? 'bloq' : ''}" data-rey="campana" data-v="${c.id}" data-test="campana-${c.id}" ${no ? 'disabled' : ''}><b>${hecha ? '✓ ' : ''}${c.nombre}</b><small>${c.desc}</small><small>${c.pasos.length} pasos · premio ${c.premio.oro} oro y ${c.premio.esquirlas} esquirla${c.premio.esquirlas > 1 ? 's' : ''}</small><small>${no ?? 'Empezar campaña'}</small></button>`; }).join('');
  return `<h3 class="tec-titulo">📜 Campañas · ${e.hechas.length}/${CP.CAMPANAS.length}</h3><p class="sub">Cadenas de misiones por región con un jefe al final. Una a la vez; cada paso cumplido paga oro.</p>${act}<div class="arbol-tec">${lista}</div>`;
}
// ---------------- v0.99.28: fortalezas de clanes ----------------
let fortCache: FO.Fortaleza[] | null = null;
function fortalezas(): FO.Fortaleza[] { return (fortCache ??= FO.todas((x, y) => M.VELOCIDAD[M.tipoEn(x, y)] > 0, M.BASE / 2)); }
function fortalezasCerca(): C.Campamento[] {
  const r = estado.rey;
  return fortalezas().filter((f) => !estado.clanesCaidos.includes(f.clan) && Math.hypot(f.x - r.x, f.y - r.y) < 60).map(FO.comoCampamento);
}
function fortalezaArrasada(clave: string, desde?: { x: number; y: number }) {
  const f = fortalezas().find((x) => x.clave === clave);
  if (!f || estado.clanesCaidos.includes(f.clan)) return;
  estado.clanesCaidos.push(f.clan); HO.ponerCaidos(estado.clanesCaidos);
  anotarCronica('fortaleza', HO.CLANES.find((x) => x.id === f.clan)?.nombre ?? f.clan);
  if (estado.mil.horda.clan === f.clan) estado.mil.horda.clan = HO.siguienteClan(E.eraDe(estado.eco), Math.random);
  const pr = FO.premio(f);
  for (const [k, n] of Object.entries(pr)) estado.eco.rec[k as Recurso] += n;
  if (desde) soltarCofre(desde.x, desde.y, 3 as DR.Rareza, 'caudillo');
  const cl = HO.CLANES[f.ci], quedan = HO.CLANES.length - estado.clanesCaidos.length;
  avisar(`🏯🔥 ¡Arrasas la fortaleza del clan ${cl.nombre}! El clan desaparece para siempre: ya no te mandará hordas. Botín: ${pr.oro} oro, ${pr.hierro} hierro, ${pr.piedra} piedra y un cofre legendario. ${quedan ? `Quedan ${quedan} clanes.` : '¡No queda ningún clan en pie!'}`, 'bien');
  A.sonar('victoria'); JG.sacudir(0.5); estado.logros.campamentos++; hazana('campamento');
  guardar();
}
/** Fortaleza en el mapa: murallas oscuras, torres con los colores del clan, puerta con calavera; si cayó, ruinas humeantes. */
function dibujarFortaleza(f: FO.Fortaleza) {
  if (!DS.sabe(estado.descubierto, f.clave)) return;
  const [sx, sy] = aPantalla(cam, f.x + 0.5, f.y + 1.5), s = cam.s, cl = HO.CLANES[f.ci], caida = estado.clanesCaidos.includes(f.clan);
  const u = s / 6, x0 = Math.round(sx - 24 * u), y0 = Math.round(sy - 26 * u);
  if (sx < -60 * u || sy < -40 * u || sx > cam.W + 60 * u || sy > cam.H + 40 * u) return;
  const R = (c: string, x: number, y: number, w: number, h: number) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x0 + x * u), Math.round(y0 + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
  R('#00000044', 0, 25, 48, 3);
  if (caida) {
    R('#3a3632', 2, 18, 44, 7); R('#4a4642', 4, 12, 6, 13); R('#4a4642', 38, 14, 6, 11); R('#2a2622', 18, 16, 12, 9); R('#5a564e', 10, 20, 8, 2); R('#5a564e', 30, 21, 6, 2);
    const t = performance.now() / 600; for (let k = 0; k < 3; k++) { ctx.globalAlpha = 0.25; R('#8a8a8a', 12 + k * 10, 8 - ((t + k) % 3) * 3, 4, 4); } ctx.globalAlpha = 1;
    return;
  }
  // muralla con almenas
  R('#2e2a28', 2, 12, 44, 13); R('#3e3834', 2, 12, 44, 2); for (let k = 2; k < 46; k += 4) R('#2e2a28', k, 10, 2, 2);
  R('#1e1a18', 2, 22, 44, 1); for (let k = 0; k < 4; k++) R('#24201e', 4 + k * 11, 15, 6, 1);
  // torres
  for (const tx of [0, 38]) { R('#26221f', tx, 4, 10, 21); R('#3a3430', tx, 4, 10, 2); for (let k = 0; k < 10; k += 3) R('#26221f', tx + k, 2, 2, 2); R('#ffb04a', tx + 4, 10, 2, 3); }
  // torre del caudillo
  R('#2a2623', 18, 0, 12, 14); R('#3e3834', 18, 0, 12, 2); R('#ffb04a', 23, 5, 2, 3);
  // estandartes del clan
  for (const bx of [3, 41, 23]) { R('#5a4a3a', bx + 1, -8, 1, 10); R(cl.color, bx + 2, -8, 5, 4); R(cl.adorno, bx + 3, -7, 2, 2); }
  // puerta con calavera
  R('#140f0c', 20, 16, 8, 9); R('#3a2a1a', 20, 16, 8, 1); R('#e8e0cc', 22, 18, 4, 3); R('#140f0c', 22.8, 19, 1, 1); R('#140f0c', 24.4, 19, 1, 1);
  // pinchos delante
  for (let k = 4; k < 44; k += 5) { if (k > 17 && k < 30) continue; R('#6a5a4a', k, 24, 1, 3); R('#c8c0b0', k, 23, 1, 1); }
  if (s >= 8) { ctx.fillStyle = '#fff'; ctx.font = `${Math.round(Math.max(11, s * 0.4))}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(`🏯 Clan ${cl.nombre}`, sx, y0 - 10 * u); ctx.textAlign = 'left'; }
}
function fortalezasHtml() {
  const c = estado.ciudad ?? estado.rey;
  const filas = fortalezas().map((f) => { const cl = HO.CLANES[f.ci], caida = estado.clanesCaidos.includes(f.clan), sabe = DS.sabe(estado.descubierto, f.clave);
    return `<div class="dato">${caida ? '💀' : '🏯'} <b style="color:${cl.color}">Clan ${cl.nombre}</b> (era ${cl.era}) · ${caida ? 'arrasada: ya no ataca' : `${sabe ? 'descubierta' : 'los exploradores dicen que está'} ${FO.rumbo(c, f)}`}</div>`; }).join('');
  return `<h3 class="tec-titulo">🏯 Fortalezas de los clanes · ${estado.clanesCaidos.length}/${HO.CLANES.length} arrasadas</h3><p class="sub">Cada clan de la horda tiene una fortaleza. Lleva un ejército grande (sus 19 guerreros y el caudillo son mucho más duros que en una horda): si la arrasas, ese clan no vuelve a atacarte nunca.</p>${filas}`;
}
// ---------------- v0.99.24: mazmorras ----------------
let mazCache: MZ.Mazmorra[] = [], mazT = 0, mazConocidasN = -1, mazConocidas: MZ.Mazmorra[] = [];
function mazmorrasVisibles(rey = false): MZ.Mazmorra[] {
  if (rey) { const r = estado.rey; return MZ.mazmorrasEn(r.x - 16, r.y - 16, r.x + 16, r.y + 16, M.tipoEn, M.BASE / 2); }
  const ahora = performance.now();
  if (ahora - mazT < 300) return mazCache;
  mazT = ahora;
  const w = cam.W / 2 / cam.s + 3, h = cam.H / 2 / cam.s + 3;
  mazCache = cam.s >= 3 && w < 400 ? MZ.mazmorrasEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, M.tipoEn, M.BASE / 2) : [];
  return mazCache;
}
function mazmorrasConocidasLista(): MZ.Mazmorra[] {
  const ks = Object.keys(estado.descubierto).filter((k) => k.startsWith('z:'));
  if (ks.length !== mazConocidasN) { mazConocidasN = ks.length; mazConocidas = ks.map((k) => MZ.mazmorraPorClave(k, M.tipoEn, M.BASE / 2)).filter((z): z is MZ.Mazmorra => !!z); }
  return mazConocidas;
}
function mazmorraCercaRey(): MZ.Mazmorra | null {
  const r = estado.rey;
  return mazmorrasVisibles(true).filter((z) => DS.sabe(estado.descubierto, z.clave) && Math.hypot(z.x + 0.5 - r.x, z.y + 0.8 - r.y) <= 2.8)[0] ?? null;
}
/** Entrada de mazmorra en el mapa: ruina de piedra con columnas, arco y escalera que baja; del color de su tema. */
function dibujarMazmorra(z: MZ.Mazmorra) {
  if (!DS.sabe(estado.descubierto, z.clave)) return;
  const [sx, sy] = aPantalla(cam, z.x + 0.5, z.y + 1), s = cam.s;
  if (sx < -s * 3 || sy < -s * 3 || sx > cam.W + s * 3 || sy > cam.H + s * 3) return;
  const tm = MZ.TEMAS[z.tema], u = s / 8, W = Math.round(s * 2.6), H = Math.round(s * 2), x0 = Math.round(sx - W / 2), y0 = Math.round(sy - H);
  const R = (c: string, x: number, y: number, w: number, h: number) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x0 + x * u), Math.round(y0 + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
  // escalinata y losa
  R('#00000044', 1, 15, 19, 2); R(tm.pared[1], 1, 13, 19, 3); R(tm.pared[0], 2, 12, 17, 2);
  // columnas
  for (const cx of [2, 15]) { R(tm.pared[0], cx, 3, 4, 10); R(tm.junta, cx + 3, 3, 1, 10); R(tm.pared[1], cx - 0.5, 2, 5, 1.5); R(tm.pared[1], cx - 0.5, 11, 5, 1.5); }
  // arco y hueco oscuro con escalones
  R(tm.pared[1], 2, 0.5, 17, 2.5); R(tm.junta, 2, 2.5, 17, 0.6); R('#070508', 6, 3, 9, 9.5); R('#070508', 7, 2.5, 7, 1);
  for (let k = 0; k < 4; k++) R(k % 2 ? '#2a2420' : '#3a322a', 6.5 + k * 0.5, 9 + k * 0.9, 8 - k, 0.8);
  // detalle del tema
  if (z.tema === 'cripta') { R('#d8d0c0', 9.5, 0.6, 2, 2); R('#000', 10, 1.1, 0.6, 0.6); R('#000', 10.9, 1.1, 0.6, 0.6); }
  else if (z.tema === 'templo') { R('#4a9a3a', 7, 0.8, 7, 1); R('#ffd84a', 13, 0.8, 1, 1); }
  else if (z.tema === 'forja') { R('#c8963a', 4, 1, 13, 0.8); R('#8a8a92', 17, -2, 2, 3); R('#cfcfcf55', 17.5, -4, 1.5, 2); }
  else if (z.tema === 'nido') { ctx.strokeStyle = '#e8e8e8aa'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + 6 * u, y0 + 3 * u); ctx.lineTo(x0 + 9 * u, y0 + 6 * u); ctx.moveTo(x0 + 15 * u, y0 + 3 * u); ctx.lineTo(x0 + 12 * u, y0 + 6 * u); ctx.moveTo(x0 + 10.5 * u, y0 + 3 * u); ctx.lineTo(x0 + 10.5 * u, y0 + 7 * u); ctx.stroke(); }
  else { R('#ffd84a', 7, 11.5, 2, 1); R('#ffd84a', 12, 11.2, 1.5, 1.2); R('#a8281e', 9.5, 0.7, 2, 1.6); }
  // antorchas a los lados
  const f = Math.sin(performance.now() / 90 + z.x) * 0.4;
  for (const tx of [0.5, 19.5]) { R('#5a3a1a', tx, 6, 1, 3); R('#ff8a1a', tx - 0.3, 4.6 + f, 1.6, 1.6); R('#ffe05a', tx, 5 + f, 1, 1); }
  if (s >= 12) { const nv = MZ.nivelDe(estado.mazmorras, z), vz = MZ.veces(estado.mazmorras, z.clave); ctx.fillStyle = '#fff'; ctx.font = `${Math.round(s * 0.34)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(`🏚 nv ${nv}${vz ? ' · ☠×' + vz : ''}`, sx, y0 - 4); ctx.textAlign = 'left'; }
}
function entrarMazmorra(z: MZ.Mazmorra) {
  const m = estado.mil;
  if (m.rey.muerto > 0 || m.captura) return;
  const nivel = MZ.nivelDe(estado.mazmorras, z), tm = MZ.TEMAS[z.tema];
  enCueva = true; minando = null; teclas.clear();
  A.sonar('menu-abrir');
  const info = C.REY;
  iniciarCueva({
    visto: (t) => { if (CU.IDS_CRIATURAS.includes(t) && DS.descubrir(estado.descubierto, IX.claveCriatura(t))) avisar(`📖 Anotado en el Libro: ${CU.CRIATURAS[t].nombre}`, 'bien'); },
    cueva: { clave: z.clave, x: z.x, y: z.y, prof: Math.min(5, nivel), semilla: z.semilla }, mazmorra: { m: z, nivel },
    equipo: estado.equipo, soldados: estado.mil.unidades.filter((u) => u.bando === 'rey' && Math.hypot(u.x - estado.rey.x, u.y - estado.rey.y) < 8).length,
    vida: () => m.rey.vida, vidaMax: () => C.vidaRey(m), danar: (n) => { m.rey.vida -= n; }, curar: (n) => { m.rey.vida = Math.min(C.vidaRey(m), m.rey.vida + n); },
    danoRey: () => (info.ataque + (m.reyExtra?.ataque ?? 0)) * 1.8 + MI.mejorPico(estado.equipo).nivel * 2 + (AX.arsenal(estado.eco).arma ? 6 : 0),
    avisar, sonar: (n, v) => A.sonar(n as never, v),
    salir: (res) => {
      enCueva = false; teclas.clear(); firmaMochila = '';
      const mz = estado.mazmorras;
      let oro = res.oro ?? 0;
      if (res.muerto) {
        m.rey.vida = C.vidaRey(m) * 0.3; oro = Math.floor(oro / 2);
        avisar(`☠ Caes en ${tm.nombre.toLowerCase()}… te sacan a rastras con la mitad del oro (${oro}).`, 'mal');
      }
      if (oro) estado.eco.rec.oro += oro;
      mz.cofres += res.cofres ?? 0;
      if (res.jefe && !res.muerto) {
        const extra = MZ.oroJefe(nivel); estado.eco.rec.oro += extra;
        const a = AX.arsenal(estado.eco), pieza = MZ.piezaJefe([...Object.keys(AX.ARMAS), ...Object.keys(AX.ARMADURAS)], a.forjadas, z.semilla + MZ.veces(mz, z.clave));
        if (pieza) a.forjadas.push(pieza);
        MZ.vencerJefe(mz, z.clave);
        { const ar = AE.armaDeMazmorra(z.tema, nivel, E.eraDe(estado.eco), Math.random); if (ar && AE.suelta('mazmorra', Math.random()) && !(estado.reino.forjadas ?? []).includes(ar.id)) avisar(`⚔ El guardián blandía un arma y ahora es tuya: ${darPiezaRey(ar.id)}`, 'bien'); } // v0.99.76
        anotarCronica('mazmorra', tm.nombre, CU.CRIATURAS[tm.jefe]?.nombre ?? 'guardián');
        avisar(`🏆 ¡Jefe de ${tm.nombre.toLowerCase()} vencido! +${extra + oro} oro${pieza ? ` y una pieza legendaria para tu arsenal: ${AX.defPieza(pieza)!.nombre} (ya forjada: equípala en el Cuartel)` : ''}. La mazmorra se rearma más dura (nivel ${MZ.nivelDe(mz, z)}).`, 'bien');
        A.sonar('victoria');
      } else if (!res.muerto) avisar(oro || res.cofres ? `🏚 Sales de la mazmorra con ${oro} oro de ${res.cofres} cofres y ${res.bajas} criaturas abatidas.` : '🏚 Sales de la mazmorra.', oro ? 'bien' : '');
      guardar();
    },
  });
}
// choques mina-cueva, alertas y defensa
let mineralAcum = 0, desgasteT = 0;
function soldadosCerca(b: E.Edificio, radio = 12) { return estado.mil.unidades.filter((u) => u.bando === 'rey' && Math.hypot(u.x - b.x, u.y - b.y) < radio); }
function minasYCuevas(paso: number, era: number) {
  const eco = estado.eco, seg = TC.seguridadMinera(eco), ms = estado.minas;
  // las minas automáticas también aportan algo de mineral al equipo del Rey (para fabricar picos)
  mineralAcum += paso;
  armarJefes(); // v0.99.76: caudillos y jefes con su arma (solo mira a los nuevos)
  if (mineralAcum >= 60) {
    mineralAcum = 0;
    for (const b of eco.edificios) if (b.yac && b.obra <= 0 && b.asig && !(eco.fuegos ?? []).includes(b.id) && MN.quedan(ms, b.yac) > 0 && Math.random() < 0.5) MI.dar(estado.equipo, b.yac.kind, 1 + Math.floor(b.nivel / 2));
  }
  // picos de minero: uno por minero y de nivel suficiente
  {
    const minas = eco.edificios.filter((b) => b.yac && b.obra <= 0).map((b) => ({ id: b.id, tier: MI.MINERALES[b.yac!.kind].tier, asig: b.asig ?? 0 }));
    eco.picosMin = MN.repartirPicos(estado.equipo.reserva ?? {}, minas);
    desgasteT += paso;
    if (desgasteT >= 300) {
      desgasteT = 0; let rotos = 0;
      for (const m of minas) for (let k = 0; k < (eco.picosMin[m.id] ?? 0); k++) if (Math.random() < 0.12) { for (let n = m.tier; n <= 9; n++) if (MI.romperMinero(estado.equipo, n)) { rotos++; break; } }
      if (rotos) { avisar(`⛏ Se han roto ${rotos} picos de tus mineros. Fabrica más en la Mochila (U).`, 'mal'); firmaMochila = ''; guardar(); }
    }
  }
  for (const id of MN.tirarChoques(ms, eco.edificios as unknown as MN.EdMina[], paso, seg)) {
    const b = eco.edificios.find((x) => x.id === id)!, prof = MN.profChoque(b.yac!.kind), am = CU.amenazaDe(prof, Math.random, seg);
    const guard = soldadosCerca(b), nombre = MN.INFO[b.yac!.kind].nombre.toLowerCase();
    ms.choques++;
    if (guard.length) {
      const res = CU.resolverAuto(guard.length, TC.tiene(eco, 'guardia_minera') ? 4 : 1, am, Math.random);
      for (const u of guard.slice(0, res.bajasGuardias)) { const k = estado.mil.unidades.indexOf(u); if (k >= 0) estado.mil.unidades.splice(k, 1); }
      if (res.gana) avisar(`⛏🛡 Tus soldados repelen lo que salió de una cueva junto a la mina de ${nombre}${res.bajasGuardias ? ` (${res.bajasGuardias} bajas)` : ''}.`, 'bien');
      else { ms.cerradas[b.id] = 180; b.asig = Math.max(0, (b.asig ?? 0) - res.bajasMineros); avisar(`⛏☠ Las criaturas de una cueva arrasan la mina de ${nombre}: ${res.bajasMineros} mineros perdidos y ${res.bajasGuardias} soldados caídos.`, 'mal'); }
    } else {
      ms.alertas[id] = { prof, amenaza: am, t: 240 };
      avisar(`🚨 ¡Una mina de ${nombre} ha chocado con una cueva! No hay soldados cerca: ve con el Rey y pulsa E junto a la mina para defender a los mineros (te quedan 4 min).`, 'mal'); A.sonar('horda', 0.7);
    }
    firmaPanel = ''; guardar();
  }
  for (const id of MN.tickAlertas(ms, paso)) {
    const b = eco.edificios.find((x) => x.id === id); if (!b) continue;
    const perdidos = 2 + Math.floor(Math.random() * 3); b.asig = Math.max(0, (b.asig ?? 0) - perdidos); ms.cerradas[id] = 300;
    avisar(`⛏☠ Nadie defendió la mina: han muerto ${perdidos} mineros y la galería queda cerrada.`, 'mal'); firmaPanel = ''; guardar();
  }
}
function alertaCercaRey(): { b: E.Edificio; a: MN.AlertaMina } | null {
  const r = estado.rey;
  for (const k of Object.keys(estado.minas.alertas)) { const b = estado.eco.edificios.find((x) => x.id === +k); if (b && Math.hypot(b.x + 1 - r.x, b.y + 1 - r.y) < 6) return { b, a: estado.minas.alertas[+k] }; }
  return null;
}
function defenderMina(q: { b: E.Edificio; a: MN.AlertaMina }) {
  const m = estado.mil; if (m.rey.muerto > 0 || m.captura) return;
  enCueva = true; minando = null; teclas.clear(); A.sonar('horda', 0.5);
  iniciarCueva({
    visto: (t) => { DS.descubrir(estado.descubierto, IX.claveCriatura(t)); },
    cueva: { clave: 'defensa', x: 0, y: 0, prof: q.a.prof, semilla: q.b.id * 977 + 13 }, defensa: q.a.amenaza, equipo: estado.equipo,
    soldados: soldadosCerca(q.b, 14).length, vida: () => m.rey.vida, vidaMax: () => C.vidaRey(m), danar: (n) => { m.rey.vida -= n; }, curar: (n) => { m.rey.vida = Math.min(C.vidaRey(m), m.rey.vida + n); },
    danoRey: () => (C.REY.ataque + (m.reyExtra?.ataque ?? 0)) * 1.8 + MI.mejorPico(estado.equipo).nivel * 2 + (TC.tiene(estado.eco, 'guardia_minera') ? 6 : 0),
    avisar, sonar: (n, v) => A.sonar(n as never, v),
    salir: (res) => {
      enCueva = false; teclas.clear();
      if (res.muerto) { m.rey.vida = C.vidaRey(m) * 0.3; avisar('☠ Caes defendiendo la mina. La alerta sigue en pie.', 'mal'); }
      else if (res.victoria) { delete estado.minas.alertas[q.b.id]; avisar('🛡 ¡Has salvado a los mineros! La mina vuelve a trabajar.', 'bien'); }
      firmaPanel = ''; firmaMochila = ''; guardar();
    },
  });
}
/** Minería manual del Rey: E junto a un yacimiento descubierto. */
let minando: { clave: string; kind: string; t: number; total: number } | null = null;
function yacimientoCercaRey(): MN.Yacimiento | null {
  const r = estado.rey;
  return yacimientosVisibles(true).filter((y) => DS.sabe(estado.descubierto, y.clave) && Math.hypot(y.x + 0.5 - r.x, y.y + 0.5 - r.y) <= 2.2)[0] ?? null;
}
function empezarMinado(y: MN.Yacimiento) {
  const eq = estado.equipo, mi = MI.MINERALES[y.kind];
  if (MN.quedan(estado.minas, y) <= 0) return avisar('Este yacimiento está agotado.');
  if (!MI.puedeMinar(eq, y.kind)) return avisar(`⛏ Necesitas un pico de nivel ${mi.tier} (${MI.PICOS[mi.tier].nombre}) para minar ${mi.nombre.toLowerCase()}. Fabrícalo en la Mochila (U).`);
  minando = { clave: y.clave, kind: y.kind, t: 0, total: MI.tiempoMinado(y.kind, MI.mejorPico(eq)) };
  A.sonar('golpe', 0.4);
}
function actualizarMinado(dt: number) {
  if (!minando) return;
  const y = yacimientoCercaRey();
  if (!y || y.clave !== minando.clave || estado.mil.rey.muerto > 0) { minando = null; return; }
  { const a = minando.t; minando.t += dt; // v0.94: cada picazo salta esquirla
    if (Math.floor(a / 0.4) !== Math.floor(minando.t / 0.4)) { JG.estallido(y.x + 0.5, y.y + 0.3, 5, [...JG.COLOR.piedra, MI.MINERALES[y.kind].color], 3, { vida: 0.4, t: 0.14 }); JG.chispas(y.x + 0.5, y.y + 0.2, 2); JG.sacudir(0.05); } }
  if (minando.t < minando.total) return;
  const eq = estado.equipo, mi = MI.MINERALES[y.kind], pico = MI.mejorPico(eq);
  // soldados cerca del Rey ayudan a picar (expedición minera)
  const r = estado.rey, ayuda = estado.mil.unidades.filter((u) => u.bando === 'rey' && Math.hypot(u.x - r.x, u.y - r.y) < 6).length;
  const n = 1 + Math.min(4, Math.floor(ayuda / 3));
  const nuevo = MI.dar(eq, y.kind, n);
  estado.minas.extraido[y.clave] = (estado.minas.extraido[y.clave] ?? 0) + n * 3;
  estado.eco.rec[mi.rec] += n * mi.mult * 2;
  const rota = MI.gastar(eq, pico);
  encargo('picar');
  A.sonar('botin', 0.5, 120); A.tintineo(nuevo ? 'cofre' : 'recoger', nuevo ? 1 : 1.1);
  JG.estallido(y.x + 0.5, y.y + 0.2, 16, [...JG.COLOR.piedra, ...JG.COLOR.chispas], 4.5, { vida: 0.6, t: 0.18 }); JG.flotar(y.x + 0.5, y.y - 0.8, `+${n} ${mi.icono}`, nuevo ? '#ffe680' : '#e8e8ff', nuevo);
  if (nuevo) { JG.anillo(y.x + 0.5, y.y + 0.5, '#ffe680', 3, 0.6); JG.confeti(y.x + 0.5, y.y, 25); }
  avisar(`${mi.icono} +${n} ${mi.nombre.toLowerCase()}${ayuda >= 3 ? ` (con ${ayuda} soldados)` : ''}${nuevo ? ' — ¡mineral nuevo! Ya puedes automatizarlo con una mina.' : ''}${rota ? ` · ¡Se ha roto tu ${pico.nombre.toLowerCase()}!` : ''}`, 'bien');
  firmaMochila = ''; guardar();
  minando = null;
  if (!rota && MN.quedan(estado.minas, y) > 0 && MI.puedeMinar(eq, y.kind)) empezarMinado(y);
}
function accion() {
  const m = estado.mil, r = estado.rey, est = estado.establo;
  if (m.captura || m.rey.muerto > 0) return;
  if (asediarPaso()) return;
  if (aportarMaravilla()) return;
  if (volverEnTren()) return;
  if (recogerSantuario()) return;
  if (C.capturable(m, r)) {
    if (!B.hayPlaza(est, estado.eco)) return avisar(`No queda sitio para más bestias (${B.capacidadEstablo(estado.eco)}). Construye o mejora un Criadero de reptiles.`);
    const u = C.empezarCaptura(m, r);
    if (u) { A.sonar('entrenar'); if (u.tipo in B.DEFE) A.voz(B.DEFE[u.tipo as Especie].voz, 0.9, 0); avisar(`Capturando ${C.DEFU[u.tipo].nombre.toLowerCase()}… no te alejes`); }
    return;
  }
  const n = C.nidoCercano(nidosCercaDelRey(), r);
  if (n) {
    if (est.huevos.length >= B.MAX_HUEVOS * 2) return avisar('No puedes cargar con más huevos. Llévalos a una Incubadora.');
    const no = C.cogerHuevo(m, n, r, Date.now());
    if (no) return avisar(no);
    est.huevos.push(n.especie);
    A.sonar('botin');
    A.voz(B.DEFE[n.especie].voz, 0.6, 0);
    avisar(`¡Huevo de ${B.DEFE[n.especie].nombre.toLowerCase()}! ${B.plazasIncubadora(estado.eco) ? 'Llévalo a tu Incubadora.' : 'Construye una Incubadora de vapor para empollarlo.'}`);
    firmaPanel = '';
    guardar();
    return;
  }
  const kc = caravanaAsaltable();
  if (kc) { void asaltarCaravanaUI(kc); return; }
  const al = alertaCercaRey();
  if (al) return defenderMina(al);
  if (castilloCercaRey()) return entrarCastillo();
  if (tabernaCercaRey()) return entrarTaberna();
  if (consejoCercaRey()) return entrarConsejo();
  if (tiendaCercaRey()) return entrarTienda();
  if (almacenCercaRey()) return entrarAlmacen();
  if (esposaCercaRey()) return entrarVisita();
  if (antiguoCercaRey()) return excavar(); // v0.99.149
  { const col = coloniaCercaRey(); if (col) return recogerColoniaHielo(col); } // v0.99.152
  { const tp = trompapalaCercaRey(); if (tp) return domarTrompapala(tp); }
  if (coloniaPosible()) return fundarColoniaHielo();
  if (puestoPosible()) return montarPuesto(); // v0.99.151
  if (temploCercaRey()) return entrarTemplo();
  if (tabernaLibreCerca()) return entrarTabernaLibre();
  if (temploLibreCerca()) return entrarTemploLibre();
  const cu = cuevaCercaRey();
  if (cu) return entrarCueva(cu);
  const mz = mazmorraCercaRey();
  if (mz) return entrarMazmorra(mz);
  const ya = yacimientoCercaRey();
  if (ya) return empezarMinado(ya);
  const pl = plantaCerca();
  if (pl && recogerPlanta(pl)) return;
  const presa = presaCerca();
  if (presa && intentarDomar(presa)) return; // v0.99.64: domesticar al antepasado salvaje del ganado
  if (presa) { atacarRey([presa.x - r.x, presa.y - 0.3 - r.y]); return; } // v0.97: se caza a espadazos
  avisar('Nada que capturar aquí. Debilita una bestia salvaje hasta dejarla agotada, o acércate a un nido.');
}
function montar(id: number | null) {
  const est = estado.establo;
  const prev = est.lista.find((b) => b.id === est.montura);
  if (prev) prev.lugar = 'criadero';
  est.montura = null;
  const b = id === null ? null : est.lista.find((x) => x.id === id);
  if (b) {
    if (b.crece > 0) return avisar('Es una cría: espera a que crezca para montarla.');
    if (b.lugar === 'ejercito') C.retirarBestia(estado.mil, b.id);
    b.lugar = 'montura';
    est.montura = b.id;
    A.sonar('victoria', 0.6);
    avisar(`El Rey monta a ${b.nombre} (${B.DEFE[b.especie].nombre.toLowerCase()}). ${B.DEFE[b.especie].montura.desc}`);
  } else if (prev) avisar('El Rey desmonta');
  firmaPanel = ''; firmaEj = '';
  guardar();
}
/** Tecla M: desmontar o montar la mejor bestia adulta disponible. */
function alternarMontura() {
  const est = estado.establo;
  if (est.montura !== null) return montar(null);
  const libres = est.lista.filter((b) => b.crece <= 0).sort((a, b) => b.rareza - a.rareza || (a.lugar === 'criadero' ? -1 : 1));
  if (!libres.length) return avisar(est.lista.length ? 'Tus bestias aún son crías.' : 'No tienes bestias. Debilita una salvaje y captúrala con E.');
  montar(libres[0].id);
}
function alistar(id: number) {
  const b = estado.establo.lista.find((x) => x.id === id);
  if (!b || b.crece > 0) return;
  if (estado.establo.montura === id) { estado.establo.montura = null; }
  const cr = estado.eco.edificios.find((e) => e.tipo === 'criadero' && E.activo(e));
  const p = cr ? { x: cr.x + 1, y: cr.y + 2.5 } : { x: estado.rey.x, y: estado.rey.y + 1.5 };
  C.alistarBestia(estado.mil, b, p.x, p.y, B.multBestia(estado.eco, b) * TC.vidaBestias(estado.eco) * (H.heroeActivo(estado.reino, 'domadora', Date.now()) ? 1.25 : 1) * BD.multUnidad(b.barda)); // v0.99.45: barda
  b.lugar = 'ejercito';
  A.sonar('entrenar');
  avisar(`${b.nombre} se une al ejército`);
}
function retirar(id: number) {
  const b = estado.establo.lista.find((x) => x.id === id);
  if (!b) return;
  C.retirarBestia(estado.mil, id);
  if (estado.establo.montura === id) estado.establo.montura = null;
  b.lugar = 'criadero';
}
function liberarBestia(id: number) {
  retirar(id);
  const b = estado.establo.lista.find((x) => x.id === id);
  estado.establo.lista = estado.establo.lista.filter((x) => x.id !== id);
  if (b) avisar(`${b.nombre} vuelve a la naturaleza`);
}

const imgBestia = (esp: Especie, rareza: number) => spriteB[esp][rareza][0].toDataURL();
/** v0.56b: provisiones del ejército: se gastan lejos de casa y se reponen (con comida) en el territorio o en un puesto. */
function suministrar(dt: number) {
  const c = estado.ciudad, m = estado.mil;
  if (!c) return;
  const tropas = m.unidades.filter((u) => u.bando === 'rey').length;
  const puestos = estado.eco.edificios.filter((b) => b.tipo === 'puesto' && E.activo(b)).map((b) => ({ x: b.x + 1, y: b.y + 1.5 }));
  const antes = m.suministro ?? 1;
  const enCasa = m.orden === 'defender' || SU.abastecido(estado.rey, c, puestos); // si defienden la ciudad, comen en casa
  const r = SU.actualizar(antes, dt, enCasa, tropas, estado.eco.rec.comida);
  m.suministro = r.s; estado.eco.rec.comida -= r.gasto;
  if (antes >= SU.ESCASEZ && r.s < SU.ESCASEZ) avisar('🍖 A tus tropas les quedan pocas provisiones: pegan más flojo. Vuelve a tu territorio o a un puesto avanzado para reabastecerte.', 'mal');
  else if (antes < 1 && r.s >= 1 && tropas) avisar('🍖 Ejército reabastecido.');
}
function firmaEstablo() {
  const e = estado.establo;
  return `${e.lista.map((b) => `${b.id}${b.lugar}${b.barda ?? ""}${b.crece > 0 ? Math.ceil(b.crece / 10) : ''}:${Math.floor((b.entreno ?? 0) / 15)}`).join()}|${e.huevos.join()}|${e.incubando.map((h) => Math.ceil(h.t / 3)).join()}|${e.montura}|${Math.floor(e.cria / 20)}|${B.capacidadEstablo(estado.eco)}`;
}
/** v0.99.45: elegir la barda (armadura) de una bestia. */
function bardasHtml(b: B.Bestia): string {
  const era = E.eraDe(estado.eco), act = b.barda ? BD.BARDAS[b.barda] : null;
  const bts = BD.ORDEN_BARDAS.map((id) => { const d = BD.BARDAS[id], si = b.barda === id, no = si ? null : BD.motivoNo(id, era, b.crece <= 0, E.puedePagar(estado.eco, d.coste));
    if (era < d.era) return '';
    return `<button class="mini ${si ? 'primario' : ''}" data-acc="barda" data-b="${b.id}" data-v="${id}" data-test="barda-${id}-${b.id}" ${si || no ? 'disabled' : ''} title="${d.desc} +${Math.round(d.vida * 100)} % vida${d.ataque ? `, +${Math.round(d.ataque * 100)} % ataque` : ''}${d.vel !== 1 ? `, velocidad ×${d.vel}` : ''}${no ? ' · ' + no : ''}">${d.icono} ${d.nombre.replace('Barda de ', '')}${si ? ' ✓' : ` (${costeHtml(d.coste)})`}</button>`; }).join('');
  return `<small>🛡 Barda: <b>${act ? act.nombre : 'ninguna'}</b>${act ? ` · ${act.desc}` : ''}</small><div class="botones-b" style="flex-wrap:wrap">${bts}</div>`;
}
function panelBestias() {
  const est = estado.establo;
  const cap = B.capacidadEstablo(estado.eco);
  const filas = est.lista.map((b) => {
    const d = B.DEFE[b.especie], u = C.DEFU[b.especie], k = B.MULT_RAREZA[b.rareza] * B.multBestia(estado.eco, b), rg = B.rangoBestia(b);
    const estado_ = b.crece > 0 ? `Cría · crece en ${Math.ceil(b.crece)} s` : b.lugar === 'montura' ? 'Montura del Rey' : b.lugar === 'ejercito' ? 'En el ejército' : 'En el criadero';
    const botones = b.crece > 0 ? '' : [
      b.lugar === 'montura' ? `<button data-acc="desmontar">Desmontar</button>` : `<button data-acc="montar" data-b="${b.id}" data-test="montar-${b.id}">Montar</button>`,
      b.lugar === 'ejercito' ? `<button data-acc="retirar" data-b="${b.id}">Al criadero</button>` : `<button data-acc="alistar" data-b="${b.id}" data-test="alistar-${b.id}">Al ejército</button>`,
      `<button data-acc="soltar" data-b="${b.id}" class="peligro">Soltar</button>`,
    ].join('');
    return `<div class="bestia ${b.lugar === 'montura' ? 'montada' : ''}"><img src="${imgBestia(b.especie, b.rareza)}" alt=""><div>
      <b>${b.nombre}</b> <span class="rareza-${b.rareza}">${d.nombre}${b.rareza ? ' · ' + B.RAREZAS[b.rareza] : ''}</span>
      <small>${estado_} · Vida ${Math.round(u.vida * k)} · Ataque ${Math.round(u.ataque * k)}</small>
      ${b.crece > 0 ? '' : `<small>🎖 ${B.RANGOS_BESTIA[rg]}${rg < 3 ? ` · adiestramiento ${Math.floor(((b.entreno ?? 0) % B.ENTRENO_NIVEL) / B.ENTRENO_NIVEL * 100)} %${B.entrenable(estado.eco, b) ? '' : B.tieneEdDomador(estado.eco) ? ' (se adiestra descansando en el criadero)' : ' (necesita la Casa del domador)'}` : ''}</small>`}
      <small>Montura: ${d.montura.desc}</small>${botones ? `<div class="botones-b">${botones}</div>` : ''}${b.crece > 0 ? '' : bardasHtml(b)}</div></div>`;
  }).join('');
  const pa = B.parejas(est);
  const cria = B.tieneCriadero(estado.eco) && pa.length && est.huevos.length < B.MAX_HUEVOS
    ? `<div class="dato">Parejas: <b>${pa.map((e) => B.DEFE[e].plural).join(', ')}</b> · próximo huevo en <b>${Math.ceil((B.CRIAR - est.cria) / 60)} min</b></div>` : '';
  return `<div class="dato">Bestias <b>${B.ocupadas(est)} / ${cap}</b> plazas · comen <b>${(est.lista.length * B.COMEN).toFixed(1)} comida/min</b></div>${cria}
    ${est.lista.length ? `<div class="bestias">${filas}</div>` : '<p class="sub">Aún no tienes bestias. Busca nidos por el mapa (raptores en pradera, basiliscos en desierto, iguanas en selva, triceratops en sabana, pterodáctilos en montaña), debilita una bestia y pulsa E junto a ella.</p>'}`;
}
function panelIncubadora() {
  const est = estado.establo, eco = estado.eco;
  const plazas = B.plazasIncubadora(eco), [, pr, pl] = B.probRareza(B.nivelIncubadora(eco));
  const cuenta = new Map<Especie, number>();
  for (const h of est.huevos) cuenta.set(h, (cuenta.get(h) ?? 0) + 1);
  const huevos = [...cuenta].map(([e, n]) => `<button data-acc="incubar" data-esp="${e}" data-test="incubar-${e}" ${est.incubando.length >= plazas ? 'disabled' : ''}><img src="${iconoHuevo[e]}" alt="">${B.DEFE[e].nombre} ×${n}</button>`).join('');
  const inc = est.incubando.map((h) => `<div class="incub"><img src="${iconoHuevo[h.especie]}" alt=""><div class="progreso"><div style="width:${Math.round((1 - h.t / h.total) * 100)}%"></div></div><span>${Math.ceil(h.t)} s</span></div>`).join('');
  return `<div class="dato">Huecos <b>${est.incubando.length} / ${plazas}</b> · crías raras <b>${Math.round(pr * 100)}%</b> · legendarias <b>${Math.round(pl * 100)}%</b></div>${inc}
    ${est.huevos.length ? `<div class="dato">Tus huevos (pulsa para incubar):</div><div class="huevos">${huevos}</div>` : '<p class="sub">No tienes huevos. Cógelos de los nidos salvajes (E) o deja que una pareja críe en el Criadero.</p>'}`;
}
function barraVida(x: number, y: number, w: number, f: number, propia: boolean) {
  const h = Math.max(3, cam.s / 8);
  ctx.fillStyle = 'rgba(20,12,4,0.85)';
  ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = propia ? '#7dd05a' : '#e0462a';
  ctx.fillRect(x - w / 2, y, w * Math.max(0, f), h);
}
function dibujarProyectiles() {
  for (const p of estado.mil.proyectiles) {
    const f = Math.min(1, p.t / p.dur);
    const wx = p.x + (p.tx - p.x) * f, wy = p.y + (p.ty - p.y) * f - Math.sin(f * Math.PI) * 0.8;
    const [x, y] = aPantalla(cam, wx, wy);
    const k = Math.max(1, cam.s / TS);
    if (p.rayo) {
      const [ax, ay] = aPantalla(cam, p.x, p.y), [bx, by] = aPantalla(cam, p.tx, p.ty);
      ctx.save();
      ctx.strokeStyle = '#bff4ff'; ctx.lineWidth = Math.max(1.5, cam.s / 8); ctx.shadowColor = '#7fe0ff'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(ax, ay);
      for (let i = 1; i < 5; i++) ctx.lineTo(ax + ((bx - ax) * i) / 5 + (Math.random() - 0.5) * cam.s, ay + ((by - ay) * i) / 5 + (Math.random() - 0.5) * cam.s);
      ctx.lineTo(bx, by); ctx.stroke();
      ctx.restore();
      continue;
    }
    ctx.fillStyle = p.veneno ? '#7dff6a' : p.lanza ? '#5a3a22' : '#8a7f72';
    if (p.lanza) {
      const ang = Math.atan2(p.ty - p.y, p.tx - p.x);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillRect(-4 * k, -0.5 * k, 8 * k, 1 * k);
      ctx.fillStyle = '#c4c9d0'; ctx.fillRect(4 * k, -1 * k, 2 * k, 2 * k);
      ctx.restore();
    } else ctx.fillRect(x - 1 * k, y - 1 * k, 2 * k, 2 * k);
  }
}
/** Flecha en el borde de la pantalla hacia la horda cuando no se ve. */
/** v0.99.117: flecha dorada hacia la batalla o guarnición de la historia activa. */
function flechaHistoria() {
  const lu = lugarFlecha(); if (!lu || !estado.ciudad) return;
  const l = lu, [x, y] = aPantalla(cam, l.x, l.y), m = 40 * dpr;
  if (x > m && y > m && x < cam.W - m && y < cam.H - m) {
    // v0.99.131: la zona de la guarnición (o el punto de encuentro) se ve en el suelo, con el progreso
    const k = estado.emerg.his, id = k.activa, cap = id ? HIS.capituloDe(k, id) : null;
    if (id && cap && (cap.obj.t === 'guarnicion' || cap.obj.t === 'estancia')) {
      const rr = (cap.obj.t === 'guarnicion' ? HIS_RADIO : 2.5) * cam.s, t = performance.now() / 1000;
      ctx.save(); ctx.setLineDash([8 * dpr, 6 * dpr]); ctx.lineDashOffset = -t * 20; ctx.lineWidth = 2 * dpr; ctx.strokeStyle = `rgba(255,210,74,${0.55 + 0.25 * Math.sin(t * 3)})`;
      ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      const pr = HIS.progreso(cap.obj, k.prog[id]!, HIS.HISTORIAS[id].imperio, ctxHistoria());
      rotulo(`⏳ ${Math.round(pr.frac * 100)} %`, x, y - 24 * dpr, 12, '#ffe08a');
    }
    rotulo(`📖 ${lu.nombre}`, x, y - 40 * dpr, 13, '#ffe08a'); return;
  }
  const cx = cam.W / 2, cy = cam.H / 2, ang = Math.atan2(y - cy, x - cx);
  const t = Math.min((cam.W / 2 - m) / Math.abs(Math.cos(ang) || 1e-6), (cam.H / 2 - m) / Math.abs(Math.sin(ang) || 1e-6));
  const ax = cx + Math.cos(ang) * t, ay = cy + Math.sin(ang) * t;
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang);
  ctx.fillStyle = '#ffd24a'; ctx.strokeStyle = '#2a1c14'; ctx.lineWidth = 2 * dpr;
  ctx.beginPath(); ctx.moveTo(14 * dpr, 0); ctx.lineTo(-8 * dpr, -10 * dpr); ctx.lineTo(-8 * dpr, 10 * dpr); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  const d = Math.round(Math.hypot(l.x - estado.rey.x, l.y - estado.rey.y));
  rotulo(`📖 ${lu.nombre} (${d})`, ax - Math.cos(ang) * 30 * dpr, ay - Math.sin(ang) * 24 * dpr, 12, '#ffe08a');
}
function flechasHorda() {
  const hordas = estado.mil.unidades.filter((u) => u.horda);
  const objetivos = hordas.length ? [hordas[0]] : hordaVista && performance.now() < hordaVista.hasta ? [hordaVista] : [];
  for (const o of objetivos) {
    const [x, y] = aPantalla(cam, o.x, o.y);
    const m = 40 * dpr;
    if (x > m && y > m && x < cam.W - m && y < cam.H - m) continue;
    const cx = cam.W / 2, cy = cam.H / 2, ang = Math.atan2(y - cy, x - cx);
    const t = Math.min((cam.W / 2 - m) / Math.abs(Math.cos(ang) || 1e-6), (cam.H / 2 - m) / Math.abs(Math.sin(ang) || 1e-6));
    const ax = cx + Math.cos(ang) * t, ay = cy + Math.sin(ang) * t;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(ang);
    ctx.fillStyle = Math.floor(performance.now() / 300) % 2 ? '#ff4a2a' : '#ffb347';
    ctx.strokeStyle = '#2a1c14';
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    ctx.moveTo(14 * dpr, 0); ctx.lineTo(-8 * dpr, -10 * dpr); ctx.lineTo(-8 * dpr, 10 * dpr); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
    rotulo('Horda', ax - Math.cos(ang) * 26 * dpr, ay - Math.sin(ang) * 22 * dpr, 13, '#ffb4a0');
  }
}

// ---------------- Guía de primeros pasos ----------------
function contextoGuia(): G.Contexto {
  return { ciudad: estado.ciudad, eco: estado.eco, soldados: estado.mil.unidades.filter((u) => u.bando === 'rey' && !u.bestia).length, hordasSuperadas: estado.logros.hordas, campamentos: estado.logros.campamentos, capturas: estado.logros.capturas, crias: estado.logros.crias, nivelRey: H.nivelDe(estado.reino.xp), navegado: !!estado.logros.navegado || !!estado.mil.navegando, reliquias: estado.eco.reliquias?.length ?? 0 };
}
function revisarGuia() {
  const hechos = G.comprobar(estado.guia, contextoGuia());
  if (!hechos.length) return;
  const ultimo = hechos[hechos.length - 1];
  A.sonar('objetivo');
  avisar(G.terminada(estado.guia) ? '¡Guía completada! El reino es tuyo.' : `✔ ${ultimo.titulo}`);
  firmaGuia = '';
  guardar();
}
let firmaGuia = '';
// ---------------- v0.98 «Tu ciudad pide»: el equilibrio de la ciudad, a la vista ----------------
let firmaBalance = '', balanceT = 0, balanceAbierto: string | null = null;
const nivelPrevio = new Map<string, BL.Nivel>();
/** El primer edificio sugerido que ya se puede construir (desbloqueado). */
function sugerenciaPosible(d: BL.Diagnostico): TipoEd | null {
  for (const t of d.sugiere) if (t in E.DEF && !E.motivoNoEdificio(estado.eco, t, estado.ciudad?.nivel ?? 1)) return t;
  return null;
}
// v0.99.4 «El pueblo»: sin techo a la puerta del castillo, manifestaciones y fin de la partida
function tickPueblo(dt: number) {
  const c = estado.ciudad, eco = estado.eco, pb = estado.pueblo;
  if (!c || enInicio || finPartida) return;
  const viv = E.vivienda(eco, c), animo = SO.animoTotal(estado.sociedad, eco) + PB.animo(pb, PB.sinTecho(eco.poblacion, viv));
  // en el tutorial no se puede perder
  const tutorial = !(TU.nucleoTerminado(estado.tutorial) || estado.tutorial.saltado);
  for (const ev of PB.tick(pb, { pop: eco.poblacion, viv, animo, dt, diaS: CL.DIA_MS / 1000 })) {
    if (ev === 'manif-empieza') { avisar('✊ ¡MANIFESTACIÓN! Los vecinos sin casa llevan 2 días durmiendo a la puerta del castillo. Hasta que no les des casa, trabajan menos y están enfadados.', 'mal'); A.sonar('horda', 0.5); JG.sacudir(0.3); }
    else if (ev === 'manif-acaba') { avisar('🏠 Todos tienen casa: la manifestación se disuelve. ¡Vivan el Rey!', 'bien'); A.tintineo('mision'); }
    else if (ev === 'aviso') avisar(`⚖️ La paciencia del pueblo baja al ${Math.round(pb.paciencia)} %: ${PB.motivoFin(pb, { pop: eco.poblacion, animo })}. Si llega a 0, te destronan.`, 'mal');
    else if (ev === 'fin') { if (tutorial) pb.paciencia = 30; else gameOver(PB.motivoFin(pb, { pop: eco.poblacion, animo })); }
  }
}
let finPartida = false;
function gameOver(motivo: string) {
  if (finPartida) return;
  finPartida = true;
  A.sonar('derrota'); A.musicaBatalla(false);
  const c = estado.ciudad, pb = estado.pueblo, min = Math.round(pb.reloj / 60);
  $('fin-cuerpo').innerHTML = `<p class="fin-motivo">${motivo}</p>
    <p>El pueblo de <b>${c?.nombre ?? 'tu ciudad'}</b> se ha levantado y ha destronado a su Rey.</p>
    <p class="dato">👥 Récord de vecinos: <b>${pb.popMax}</b> · 🏰 Castillo nivel <b>${c?.nivel ?? 1}</b> · ⏳ Reinado: <b>${min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`}</b></p>
    <p class="nota">Para que no vuelva a pasar: da casa a todos, que no pasen hambre, que estén contentos y no dejes que el Rey muera una y otra vez.</p>`;
  $('dlg-fin').hidden = false;
}
async function empezarDeCero() {
  listoParaGuardar = false;
  if (N.cuentaActual() && N.nubeConfigurada) {
    await N.borrarCiudad().catch(() => {});
    if (!(await N.borrarPartida().catch(() => false))) { avisar('No se pudo borrar la partida de la nube. Inténtalo otra vez.', 'mal'); listoParaGuardar = true; return false; }
  }
  try { for (const k of [claveLocal(), CLAVE, CLAVE + '.subir']) localStorage.removeItem(k); } catch { /* nada */ }
  location.reload();
  return true;
}
$('b-fin-nueva').addEventListener('click', () => { ($('b-fin-nueva') as HTMLButtonElement).disabled = true; void empezarDeCero().then((ok) => { if (!ok) ($('b-fin-nueva') as HTMLButtonElement).disabled = false; }); });
// v0.99.3 «Peticiones del pueblo»: un vecino viene a pedir algo concreto que la ciudad necesita, con plazo y premio
function tickPeticiones(dt: number) {
  const st = estado.peticiones, c = estado.ciudad;
  if (!c || enInicio || !estado.desbloqueado['construir' as DB.IdPieza]) return;
  const r = PT.tick(st, estado.eco, dt);
  if (r === 'cumplida') {
    const p = st.previa!;
    const pr = darPremio({ rec: { oro: p.oro }, items: [], xp: p.xp, rareza: 0 });
    A.tintineo('mision'); JG.flotar(estado.rey.x, estado.rey.y - 2.4, '¡PETICIÓN CUMPLIDA!', '#9bd25a', true); JG.confeti(estado.rey.x, estado.rey.y - 1, 40);
    avisar(`📜 ${p.quien}: «¡Gracias, Majestad!» El pueblo está contento (+${PT.ANIMO_BIEN} ánimo un rato). ${pr.map((t) => t.replace(/<img[^>]*>/, '')).join(', ')}`, 'bien');
    firmaBalance = ''; guardar();
  } else if (r === 'fallada') {
    avisar(`📜 Se acabó el plazo de la petición de ${st.previa!.quien}. El pueblo está decepcionado (${PT.ANIMO_MAL} ánimo un rato).`, 'mal');
    firmaBalance = ''; guardar();
  }
  if (PT.toca(st) && (TU.nucleoTerminado(estado.tutorial) || estado.tutorial.saltado)) {
    const ds = BL.diagnostico(estado.eco, c), idq = 1 + Math.floor(Math.random() * 9999);
    const posible = (t: TipoEd) => t in E.DEF && !E.motivoNoEdificio(estado.eco, t, c.nivel);
    const p = PT.crear(st, ds, estado.eco, posible, VC.nombre(idq), tierAhora(), Math.random());
    if (!p) { st.espera = 120; return; } // la ciudad va bien: nadie se queja… de momento
    st.actual = p;
    A.sonar('menu-abrir', 0.7); JG.flotar(estado.rey.x, estado.rey.y - 2.4, '📜 ¡Una petición del pueblo!', '#ffd479', true);
    avisar(`📜 ${p.quien} se acerca: «${p.texto}» Tienes ${Math.round(p.plazo / 60)} min.`, 'bien');
    firmaBalance = ''; balanceT = 0; guardar();
  }
}
/** v0.99.41: el final de la partida (coronación, asedio final y victoria). */
let reySaurio: Unidad | null = null;
const fotoFinal = (): FN.FotoFinal => ({ era: E.eraDe(estado.eco), nivelCastillo: estado.ciudad?.nivel ?? 1, maravillas: estado.eco.edificios.filter((b) => (FN.MARAVILLAS as readonly string[]).includes(b.tipo) && E.activo(b)).length, clanesCaidos: estado.clanesCaidos.length });
function puntoAsedio(): { x: number; y: number } {
  const ci = estado.ciudad!; let mejor = { x: ci.x, y: ci.y + 18 };
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * Math.PI * 2, r = ci.radio + 18, x = ci.x + Math.cos(a) * r, y = ci.y + Math.sin(a) * r;
    if (transitable(x, y)) { mejor = { x, y }; break; }
  }
  return mejor;
}
function lanzarFaseFinal(f: number) {
  const fase = FN.FASES[f], c = estado.mil, p = puntoAsedio(), clanes = HO.CLANES.length;
  let k = 0;
  for (const t of fase.tropas) for (let i = 0; i < t.n; i++, k++) {
    const x = p.x + (Math.random() - 0.5) * 5, y = p.y + (Math.random() - 0.5) * 5;
    const vi = t.papel !== undefined ? (k % clanes) * HO.PAPELES.length + t.papel : undefined;
    const u = C.crearUnidad(c, t.tipo, 'horda', x, y, { horda: true, asedioFinal: true, mult: t.mult, ...(vi !== undefined ? { var: vi } : {}), ...(t.rey ? { reySaurio: true } : {}) });
    if (t.rey) reySaurio = u;
  }
  FN.lanzar(estado.final); hordaActiva = true; A.musicaBatalla(true); A.sonar('horda');
  avisar(`🏰 Asedio final · fase ${f + 1} de 3: ${fase.nombre}. ${fase.texto}`, 'mal');
}
function tickAsedioFinal(dt: number) {
  const fi = estado.final;
  if (fi.asedio) estado.mil.horda.proxima = Math.max(estado.mil.horda.proxima, 120); // sin hordas normales durante el asedio
  if (!reySaurio) reySaurio = estado.mil.unidades.find((u) => u.reySaurio) ?? null; // tras cargar la partida
  if (reySaurio && !estado.mil.unidades.includes(reySaurio)) {
    const llego = !!reySaurio.fuera; reySaurio = null;
    if (llego && fi.asedio) {
      FN.fracasar(fi); A.sonar('derrota');
      for (const u of estado.mil.unidades) if (u.asedioFinal) { u.vida = 0; u.fuera = true; }
      avisar('💀 El Rey Saurio ha llegado a tu ciudad, la ha saqueado y se retira con sus tribus. El asedio ha fracasado: refuerza tus defensas y desafíale otra vez desde el panel del Rey.', 'mal');
      anotarCronica('asedio', `Fue el intento número ${fi.intentos}.`); guardar(); return;
    }
  }
  const vivos = estado.mil.unidades.filter((u) => u.asedioFinal).length;
  const r = FN.tick(fi, vivos, dt, Date.now());
  if (r?.t === 'fase') lanzarFaseFinal(r.fase);
  else if (r?.t === 'victoria') {
    estado.eco.rec.oro += FN.PREMIO_VICTORIA.oro; estado.noche.esquirlas = (estado.noche.esquirlas ?? 0) + FN.PREMIO_VICTORIA.esquirlas;
    anotarCronica('victoria', estado.ciudad?.nombre ?? 'tu reino'); A.sonar('victoria'); A.musicaBatalla(false);
    guardar(); setTimeout(mostrarVictoria, 1500);
  }
}
function barraJefeFinal(u: Unidad) {
  const w = Math.min(520 * dpr, cam.W * 0.5), h = 12 * dpr, x = (cam.W - w) / 2, y = cam.H - 120 * dpr, f = Math.max(0, u.vida / C.vidaMax(u));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x - 3 * dpr, y - 18 * dpr, w + 6 * dpr, h + 22 * dpr);
  ctx.fillStyle = '#3a0c0c'; ctx.fillRect(x, y, w, h); ctx.fillStyle = f > 0.5 ? '#c83a2a' : '#e8682a'; ctx.fillRect(x, y, w * f, h);
  ctx.strokeStyle = '#e8c050'; ctx.lineWidth = dpr; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#ffd860'; ctx.font = `bold ${12 * dpr}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(`👑 EL REY SAURIO · ${Math.ceil(u.vida)} / ${Math.round(C.vidaMax(u))}`, cam.W / 2, y - 5 * dpr);
  ctx.restore();
}
function mostrarVictoria() {
  document.getElementById('dlg-victoria')?.remove();
  const fi = estado.final, eco = estado.eco, lg = estado.logros;
  const datos: [string, string][] = [
    ['⏱ Tiempo de partida', estado.dip.fundada ? FN.duracion((fi.victoria ?? Date.now()) - estado.dip.fundada) : '—'], ['📅 Días del reino', String(diaReino())],
    ['🏘 Habitantes', String(Math.floor(eco.poblacion))], ['🏗 Edificios', String(eco.edificios.length)], ['🏰 Castillo', KS.nombreCastillo(estado.ciudad?.nivel ?? 1)],
    ['⚔ Hordas rechazadas', String(lg.hordas)], ['💀 Enemigos abatidos', String(lg.abatidos)], ['👹 Jefes vencidos', String(lg.jefes)],
    ['🏴 Clanes caídos', String(estado.clanesCaidos.length)], ['🏅 Medallas ganadas', String(estado.medallas.ganadas.length)], ['📖 Hechos en la crónica', String(estado.anales.hechos.length)], ['🔁 Intentos del asedio', String(fi.intentos)],
  ];
  const d = document.createElement('div'); d.id = 'dlg-victoria'; d.dataset.test = 'victoria';
  d.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,rgba(80,60,10,.85),rgba(0,0,0,.92))';
  d.innerHTML = `<div style="max-width:560px;width:92%;background:#2a1e10;border:3px solid #e8c050;border-radius:12px;padding:22px 26px;color:#f4e6c0;text-align:center;box-shadow:0 0 60px rgba(232,192,80,.45)">
    <div style="font-size:44px">🏆👑🏆</div><h2 style="margin:6px 0;color:#ffd860;font-size:26px">¡VICTORIA!</h2>
    <p>El Rey Saurio ha caído ante los muros de <b>${esc(estado.ciudad?.nombre ?? 'tu reino')}</b>. Las tribus se dispersan y la Era de las Guerras termina. Tu nombre quedará en las crónicas.</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 14px;text-align:left;margin:14px 0;font-size:14px">${datos.map(([k, v]) => `<div>${k}: <b style="color:#ffd860">${v}</b></div>`).join('')}</div>
    <p class="sub">Premio: ${FN.PREMIO_VICTORIA.oro} de oro y ${FN.PREMIO_VICTORIA.esquirlas} esquirlas de luna. Puedes seguir jugando: tu reino sigue vivo.</p>
    <button class="primario" data-test="victoria-seguir" style="margin-top:8px;font-size:16px;padding:8px 18px">Seguir jugando</button></div>`;
  d.querySelector('button')!.addEventListener('click', () => d.remove());
  document.body.appendChild(d);
}
function finalHtml(): string {
  const fi = estado.final, req = FN.requisitos(fotoFinal());
  let cuerpo: string;
  if (fi.victoria) cuerpo = `<p>🏆 <b>Venciste al Rey Saurio</b> el ${new Date(fi.victoria).toLocaleDateString()}. La guerra ha terminado.</p><div class="fila"><button data-rey="ver-victoria">🏆 Ver la victoria</button></div>`;
  else if (fi.asedio) cuerpo = `<p>🏰 <b>Asedio en marcha</b> · fase ${fi.asedio.fase + 1} de 3: ${FN.FASES[fi.asedio.fase].nombre}.${fi.asedio.lanzada ? '' : ` Llegan en ${Math.ceil(fi.asedio.espera)} s.`}</p>`;
  else if (fi.coronado) cuerpo = `<p>👑 Eres Emperador. El Rey Saurio te espera con todas sus tribus: 3 fases (${FN.FASES.map((f) => f.nombre).join(' → ')}).${fi.intentos ? ` Intentos: ${fi.intentos}.` : ''}</p><div class="fila"><button class="primario" data-rey="asedio-final" data-test="asedio-final">⚔ Desafiar al Rey Saurio</button></div>`;
  else cuerpo = req.map((r) => `<div class="dato">${r.hecho ? '✅' : '⬜'} ${r.texto} <small>(${r.prog})</small></div>`).join('') +
    `<div class="fila"><button class="primario" data-rey="coronar" data-test="coronar" ${FN.puedeCoronarse(fotoFinal()) ? '' : 'disabled'}>👑 Coronarte Emperador</button></div>`;
  return `<h3 class="tec-titulo">👑 El final: coronación y asedio final</h3><p class="sub">La meta de la partida: coronarte y vencer al Rey Saurio en el asedio final.</p>${cuerpo}`;
}
/** v0.99.40: tropas que un noble traidor puede llevarse (en tierra, en el campo). */
const tropasLeales = () => estado.mil.unidades.filter((u) => u.bando === 'rey' && !u.bestia && !u.guardiaDe && !u.legendario && u.tipo !== 'submarino');
const reyEnCiudad = () => !!estado.ciudad && Math.hypot(estado.rey.x - estado.ciudad.x, estado.rey.y - estado.ciudad.y) < 14;
function tickTraiciones(paso: number) {
  const tr = estado.traiciones, eco = estado.eco;
  const r = TRC.tick(tr, { animo: E.felicidad(eco), dia: diaReino(), tropas: tropasLeales().length }, paso);
  if (r?.suceso === 'conjura') { const d = TRC.NOBLES[r.quien]; avisar(`🗡 Rumores en la corte: ${d.nombre} conspira contra ti. Míralo en «Tu ciudad pide» antes de que se alce.`, 'mal'); A.sonar('horda', 0.5); firmaBalance = ''; }
  else if (r?.suceso === 'alzamiento') {
    const d = TRC.NOBLES[r.quien], ts = tropasLeales().sort((a, b) => (a.xp ?? 0) - (b.xp ?? 0)).slice(0, TRC.rebeldes(tropasLeales().length));
    for (const u of ts) { u.bando = 'horda'; u.horda = true; u.rebelde = true; delete u.orden; u.atasco = 0; }
    avisar(`⚔ ¡${d.nombre} se ha alzado en armas! ${ts.length} de tus tropas le siguen y marchan contra la ciudad.`, 'mal'); A.sonar('horda'); A.musicaBatalla(true);
    anotarCronica('rebelion', `${d.nombre}`, `${ts.length} soldados le siguieron.`); firmaBalance = '';
  }
  if (tr.rebelion && !estado.mil.unidades.some((u) => u.rebelde)) {
    const q = TRC.sofocar(tr)!, oro = TRC.premioSofocar(E.eraDe(eco)); eco.rec.oro += oro;
    if (!hordaActiva) A.musicaBatalla(false);
    avisar(`👑 Rebelión sofocada: ${TRC.NOBLES[q].nombre} ha caído. La corte vuelve a obedecer (+15 lealtad) y confiscas ${oro} de oro.`, 'bien'); A.sonar('victoria');
    anotarCronica('traicion', TRC.NOBLES[q].nombre, 'el Rey aplastó la rebelión'); guardar();
  }
}
function resolverConjura(s: TRC.Salida) {
  const tr = estado.traiciones, c = tr.conjura; if (!c) return;
  const d = TRC.NOBLES[c.quien], coste = TRC.coste(E.eraDe(estado.eco));
  if (s === 'comprar') { if (!E.puedePagar(estado.eco, coste)) return; E.pagar(estado.eco, coste); }
  if (s === 'encarcelar' && !reyEnCiudad()) { avisar('👑 Para encarcelarle, el Rey tiene que estar en la ciudad.', 'mal'); return; }
  TRC.resolver(tr, s);
  const txt = s === 'comprar' ? `${d.nombre} acepta tu oro y jura lealtad… de momento.` : s === 'desterrar' ? `${d.nombre} sale desterrado del reino. Al pueblo no le gustan las purgas (−${TRC.ANIMO_DESTIERRO} ánimo un rato). Llega un noble nuevo.` : `El Rey en persona arresta a ${d.nombre}. Los demás nobles toman nota (+6 lealtad). Llega un noble nuevo.`;
  avisar(`🗡 ${txt}`, s === 'desterrar' ? '' : 'bien'); A.sonar(s === 'comprar' ? 'monedas' : 'objetivo');
  anotarCronica('traicion', d.nombre, s === 'comprar' ? 'el Rey compró su silencio con oro' : s === 'desterrar' ? 'acabó desterrado' : 'el Rey le encerró en la torre');
  firmaBalance = ''; balanceT = 0; pintarBalance(); firmaRey = ''; guardar();
}
function htmlTraicion(): string {
  const tr = estado.traiciones;
  if (tr.rebelion) { const n = estado.mil.unidades.filter((u) => u.rebelde).length; return `<div class="peticion"><div class="pt-cab"><b>⚔ Rebelión de ${TRC.NOBLES[tr.rebelion].nombre}</b><span>${n} rebelde${n === 1 ? '' : 's'}</span></div><p class="sub">Tropas traidoras marchan contra la ciudad (llevan una antorcha roja). Vénce${n === 1 ? 'le' : 'les'} para recuperar la calma.</p></div>`; }
  const c = tr.conjura; if (!c) return '';
  const d = TRC.NOBLES[c.quien], coste = TRC.coste(E.eraDe(estado.eco)), puede = E.puedePagar(estado.eco, coste), rey = reyEnCiudad();
  return `<div class="peticion"><div class="pt-cab"><b>🗡 ${d.icono} ${d.nombre} conspira</b><span>⏳ ${PT.reloj(c.queda)}</span></div><p class="sub">Quiere ${d.quiere}. Si no haces nada se alzará con ${TRC.rebeldes(tropasLeales().length)} de tus tropas. Comprarle cuesta ${costeHtml(coste)}; encarcelarle exige al Rey en la ciudad; desterrarle baja el ánimo.</p>` +
    `<div class="pt-pie" style="flex-wrap:wrap;gap:4px"><button class="mini" data-traicion="desterrar" title="−${TRC.ANIMO_DESTIERRO} ánimo durante 5 min">Desterrar</button><button class="mini" data-traicion="encarcelar" ${rey ? '' : 'disabled'} title="${rey ? 'El Rey le arresta en persona' : 'El Rey tiene que estar en la ciudad'}">Encarcelar</button><button class="mini primario" data-traicion="comprar" ${puede ? '' : 'disabled'}>Comprar</button></div>` +
    `<i class="barra"><i style="width:${Math.round((c.queda / TRC.PLAZO_S) * 100)}%"></i></i></div>`;
}
function corteHtml(): string {
  const tr = estado.traiciones;
  const filas = TRC.ORDEN_NOBLES.map((k) => { const d = TRC.NOBLES[k], v = Math.round(tr.leal[k]), col = v < TRC.UMBRAL ? '#e05040' : v < 50 ? '#e0b040' : '#60c060';
    return `<div class="dato">${d.icono} <b>${d.nombre}</b> · quiere ${d.quiere}<i class="barra" style="display:block;margin-top:3px"><i style="width:${v}%;background:${col}"></i></i><small>Lealtad ${v}/100${tr.conjura?.quien === k ? ' · 🗡 ¡CONSPIRA!' : tr.rebelion === k ? ' · ⚔ en rebelión' : ''}</small></div>`; }).join('');
  return `<h3 class="tec-titulo">🗡 La corte · lealtad de los nobles</h3><p class="sub">Si un noble baja de ${TRC.UMBRAL} empieza a conspirar y, si no actúas, se alza con parte del ejército. Bajan con el pueblo triste, ignorando consejos o perdiendo contra las hordas; suben con victorias.</p>${filas}` +
    `<p class="sub">Conjuras compradas: ${tr.compradas} · nobles desterrados: ${tr.desterrados} · rebeliones sofocadas: ${tr.sofocadas}</p>`;
}
/** v0.99.34: tarjeta del plan de un consejero. */
function htmlConsejo(): string {
  const p = estado.consejeros.actual;
  if (!p) return '';
  const d = CJ.CONSEJEROS[p.quien], pl = CJ.plan(p), h = estado.consejeros.hist[p.quien], f = CJ.fiabilidad(h), puede = E.puedePagar(estado.eco, pl.coste);
  const castigo = Object.keys(pl.castigo).length ? ` · si sale mal pierdes además ${costeHtml(pl.castigo).replace(/ falta/g, '')}` : '';
  return `<div class="peticion"><div class="pt-cab"><b>${d.icono} ${d.nombre} (${d.cargo})</b><span>⏳ ${PT.reloj(p.queda)}</span></div><p>«${pl.texto} Yo diría que sale bien ${Math.round(d.dice * 100)} de cada 100 veces.»</p>` +
    `<p class="sub">Cuesta ${costeHtml(pl.coste)} → gana ${costeHtml(pl.premio).replace(/ falta/g, '')}${castigo}. Su historial: ${f === null ? 'aún no le conoces' : `${h.aciertos} aciertos y ${h.fallos} fallos (${Math.round(f * 100)} %)`}.</p>` +
    `<div class="pt-pie"><button class="mini" data-consejo="no">Ignorar</button><button class="mini primario" data-consejo="si" ${puede ? '' : 'disabled'}>✔ Adelante</button></div>` +
    `<i class="barra"><i style="width:${Math.round((p.queda / CJ.VALIDA_S) * 100)}%"></i></i></div>`;
}
/** v0.99.33: tarjeta de la crisis activa, con su remedio. */
function htmlCrisis(): string {
  const a = estado.crisis.activa;
  if (!a) return '';
  const d = CR.CRISIS[a.id], coste = d.coste(E.eraDe(estado.eco)), puede = E.puedePagar(estado.eco, coste);
  return `<div class="peticion prisa"><div class="pt-cab"><b>${d.icono} Crisis: ${d.nombre}</b><span>⏳ ${PT.reloj(a.queda)}</span></div><p>${d.texto}${a.suave ? ' <b>Suavizada a la mitad</b>.' : ` Se suaviza con: ${d.textoSuaviza}.`}</p>` +
    `<div class="pt-pie"><span>Aguantar: +${CR.premioAguantar(E.eraDe(estado.eco))} oro</span><button class="mini primario" data-crisis="1" ${puede ? '' : 'disabled'} title="${d.remedio}">💊 ${d.remedio} (${costeHtml(coste)})</button></div>` +
    `<i class="barra"><i style="width:${Math.round((a.queda / d.dura) * 100)}%"></i></i></div>`;
}
function htmlPeticion(): string {
  const p = estado.peticiones.actual;
  if (!p) return '';
  const ed = p.tipos.find((t) => !E.motivoNoEdificio(estado.eco, t, estado.ciudad?.nivel ?? 1)) ?? p.tipos[0], prisa = p.t < 120;
  return `<div class="peticion${prisa ? ' prisa' : ''}${p.t >= p.plazo - 0.5 ? ' nueva' : ''}"><div class="pt-cab"><b>📜 ${p.quien} pide</b><span>⏳ ${PT.reloj(p.t)}</span></div><p>«${p.texto}»</p>` +
    `<div class="pt-pie"><span>💰 +${p.oro} · ⭐ +${p.xp} · 😊 +${PT.ANIMO_BIEN}</span><button class="mini primario" data-bal-ed="${ed}">🏗 ${E.DEF[ed].nombre}</button></div>` +
    `<i class="barra"><i style="width:${Math.round((p.t / p.plazo) * 100)}%"></i></i></div>`;
}
function pintarBalance() {
  const box = $('balance'), c = estado.ciudad;
  if (!c || enInicio || !estado.desbloqueado['construir' as DB.IdPieza]) { box.hidden = true; return; }
  const ahora = performance.now();
  if (ahora - balanceT < 900 && firmaBalance) return;
  balanceT = ahora;
  const ds = BL.diagnostico(estado.eco, c);
  // cuando un problema se arregla, se celebra: así se entiende qué ha hecho cada edificio
  for (const d of ds) {
    const antes = nivelPrevio.get(d.id);
    if (antes && antes !== 'bien' && d.nivel === 'bien') { avisar(`✔ ${d.icono} ${d.texto}: ¡arreglado!`, 'bien'); A.tintineo('mision', 1.1, 800); }
    else if (antes === 'bien' && d.nivel === 'mal') A.sonar('menu-abrir', 0.5, 2000);
    nivelPrevio.set(d.id, d.nivel);
  }
  const malos = ds.filter((d) => d.nivel !== 'bien'), buenos = ds.filter((d) => d.nivel === 'bien');
  const pet = htmlTraicion() + htmlCrisis() + htmlConsejo() + htmlPeticion();
  const f = ds.map((d) => d.id + d.nivel + d.texto).join('|') + balanceAbierto + pet;
  if (f === firmaBalance) return;
  firmaBalance = f;
  box.hidden = false;
  const linea = (d: BL.Diagnostico, i: number) => {
    const sug = sugerenciaPosible(d), abierta = balanceAbierto ? balanceAbierto === d.id : i === 0 && d.nivel !== 'bien';
    return `<div class="bal ${d.nivel}${abierta ? ' abierta' : ''}" data-bal="${d.id}"><span class="ico">${d.icono}</span><span class="txt">${d.texto}</span><i class="barra"><i style="width:${Math.round(d.barra * 100)}%"></i></i>` +
      (abierta ? `<p>${d.consejo}</p>${sug ? `<button class="mini primario" data-bal-ed="${sug}">🏗 ${E.DEF[sug].nombre}</button>` : ''}` : '') + '</div>';
  };
  box.innerHTML = `<div class="cab"><b>Tu ciudad pide</b><span>${malos.length ? `${malos.length} ${malos.length > 1 ? 'cosas' : 'cosa'}` : '✔ en equilibrio'}</span></div>` + pet +
    malos.map(linea).join('') + `<div class="bal-bien">${buenos.map((d) => `<span title="${d.texto}: ${d.consejo}" data-bal="${d.id}">${d.icono}</span>`).join('')}</div>`;
}
$('balance').addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const tz = t.closest<HTMLElement>('[data-traicion]'); // v0.99.40: conjura de un noble
  if (tz && estado.traiciones.conjura) { resolverConjura(tz.dataset.traicion as TRC.Salida); return; }
  const cj = t.closest<HTMLElement>('[data-consejo]'); // v0.99.34: plan de un consejero
  if (cj && estado.consejeros.actual) {
    const p = estado.consejeros.actual, d = CJ.CONSEJEROS[p.quien], pl = CJ.plan(p);
    if (cj.dataset.consejo === 'no') { CJ.ignorar(estado.consejeros); TRC.cambiar(estado.traiciones, 'colmillo', -12); avisar(`${d.icono} ${d.nombre} se retira, algo ofendido.`); }
    else if (E.puedePagar(estado.eco, pl.coste)) {
      E.pagar(estado.eco, pl.coste); TRC.cambiar(estado.traiciones, 'colmillo', 4);
      const r = CJ.resolver(estado.consejeros)!;
      anotarCronica(r.bien ? 'consejo_bien' : 'consejo_mal', `${d.nombre}, el ${d.cargo},`);
      if (r.bien) { for (const [k, v] of Object.entries(r.premio) as [Recurso, number][]) estado.eco.rec[k] += v; avisar(`${d.icono} ¡El plan de ${d.nombre} salió bien! Ganas ${textoRec(r.premio)}.`, 'bien'); A.sonar('monedas'); }
      else { for (const [k, v] of Object.entries(r.castigo) as [Recurso, number][]) estado.eco.rec[k] = Math.max(0, estado.eco.rec[k] - v); avisar(`${d.icono} El plan de ${d.nombre} salió mal: has perdido lo invertido${Object.keys(r.castigo).length ? ` y ${textoRec(r.castigo)}` : ''}. Apunta quién se equivoca…`, 'mal'); A.sonar('derrota'); }
      guardar();
    }
    firmaBalance = ''; balanceT = 0; pintarBalance();
    return;
  }
  if (t.closest('[data-crisis]') && estado.crisis.activa) { // v0.99.33: remedio de la crisis
    const d = CR.CRISIS[estado.crisis.activa.id], coste = d.coste(E.eraDe(estado.eco));
    if (E.puedePagar(estado.eco, coste)) { E.pagar(estado.eco, coste); CR.remediar(estado.crisis); avisar(`💊 ${d.remedio}: la crisis «${d.nombre}» ha terminado.`, 'bien'); anotarCronica('crisis_fin', `la ${d.nombre.toLowerCase()}`, `el Rey mandó ${d.remedio.toLowerCase()}`); A.sonar('objetivo'); firmaBalance = ''; balanceT = 0; pintarBalance(); guardar(); }
    return;
  }
  const b = t.closest<HTMLElement>('[data-bal-ed]');
  if (b) { abrirMenu(); elegirEdificio(b.dataset.balEd as TipoEd); return; }
  const l = t.closest<HTMLElement>('[data-bal]');
  if (l) { balanceAbierto = balanceAbierto === l.dataset.bal ? null : l.dataset.bal!; firmaBalance = ''; balanceT = 0; pintarBalance(); }
});
function pintarGuia() {
  const box = $('guia'), g = estado.guia;
  const vis = !enInicio && !G.terminada(g);
  box.hidden = !vis;
  $('mini-obj').hidden = !vis;
  if (!vis) return;
  const firma = `${g.paso}${g.oculta}`;
  if (firma === firmaGuia) return;
  firmaGuia = firma;
  const p = G.PASOS[g.paso];
  box.classList.toggle('plegada', g.oculta);
  { const mo = $('mini-obj'); mo.textContent = `🎯 ${g.paso + 1}/${G.PASOS.length} · ${p.titulo}`; }
  box.innerHTML = g.oculta
    ? `<button data-guia="mostrar" data-test="guia-mostrar">Guía ${g.paso + 1}/${G.PASOS.length}: ${p.titulo}</button>`
    : `<div class="cab"><b>Objetivo ${g.paso + 1} de ${G.PASOS.length}</b><button data-guia="ocultar" title="Plegar">–</button></div>
       <div class="pasos"><div style="width:${(g.paso / G.PASOS.length) * 100}%"></div></div>
       <div class="obj">${p.titulo}</div><p>${p.texto}</p>`;
}
$('guia').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-guia]');
  if (!b) return;
  estado.guia.oculta = b.dataset.guia === 'ocultar';
  firmaGuia = '';
  pintarGuia();
  guardar();
});

// ---------------- Cuenta (Supabase) ----------------
/** true si al arrancar no se pudo leer la nube: esta sesión no sube nada para no pisar una partida más nueva. */
let nubeCaida = false;
let modoCuenta: 'entrar' | 'crear' = 'entrar';
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Partida con la que arrancar: la de la cuenta (nube o su copia local, la más reciente) o la del invitado. */
async function elegirPartida(): Promise<Datos | null> {
  const cu = await N.iniciarCuenta();
  if (!cu) return leerLocal(CLAVE);
  const local = leerLocal(claveLocal());
  const nube = await N.cargarPartida();
  if (nube === undefined) { nubeCaida = true; return local; }
  if (nube) return local && (local.t ?? 0) > (nube.datos.t ?? 0) ? local : nube.datos;
  if (local) return local;
  // cuenta nueva: se lleva la partida que había en este navegador sin cuenta
  const invitado = leerLocal(CLAVE);
  if (invitado) { try { localStorage.setItem(CLAVE + '.subir', cu.uid); } catch { /* nada */ } }
  return invitado;
}

function pintarCuentaInicio() {
  const el = $('cuenta-inicio');
  if (!el) return;
  if (!N.nubeConfigurada) { el.hidden = true; return; }
  const cu = N.cuentaActual();
  const reinos = vecinas.length + (cu && estado.ciudad ? 1 : 0);
  const mundo = vecinasCargadas ? `<p class="mundo-info">Reinos en el mundo: <b>${reinos}</b></p>` : '';
  el.innerHTML = cu
    ? `<p>Rey <b>${esc(cu.nombre)}</b> · ${nubeCaida ? '<span class="alerta">sin conexión con la nube: esta sesión se guarda solo aquí</span>' : 'partida guardada en la nube'}</p>
       <button data-cuenta="salir" class="mini" data-test="cerrar-sesion">Cerrar sesión</button>${mundo}`
    : `<p>Para jugar necesitas una cuenta (gratis): tu reino se guarda en la nube y tu ciudad aparece en el mundo de todos.</p>
       <div class="fila-cuenta"><button data-cuenta="entrar" data-test="entrar">Entrar</button><button data-cuenta="crear" data-test="crear-cuenta">Crear cuenta</button></div>${mundo}`;
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-cuenta]');
  if (!b) return;
  const a = b.dataset.cuenta;
  if (a === 'salir') void cerrarSesion();
  else if (a === 'entrar' || a === 'crear') abrirCuenta(a);
});

function abrirCuenta(modo: 'entrar' | 'crear') {
  $('dlg-opciones').hidden = true;
  modoCuenta = modo;
  const crear = modo === 'crear';
  $('cuenta-titulo').textContent = crear ? 'Crear cuenta' : 'Entrar';
  $('cuenta-texto').textContent = crear
    ? 'Gratis y obligatoria para jugar. Tu partida se guardará en la nube y tu ciudad aparecerá en el mapa de los demás jugadores.'
    : 'Con el correo y la contraseña de tu cuenta de Era de las Guerras.';
  $('cu-nombre-l').hidden = !crear;
  $<HTMLInputElement>('cu-clave').autocomplete = crear ? 'new-password' : 'current-password';
  $('b-cu-ok').textContent = crear ? 'Crear cuenta' : 'Entrar';
  $('b-cu-cambiar').textContent = crear ? 'Ya tengo cuenta' : 'Crear una cuenta nueva';
  $('cu-error').hidden = true;
  $('dlg-cuenta').hidden = false;
  $<HTMLInputElement>('cu-email').focus();
  A.sonar('menu-abrir');
}
function pintarCuentaOpciones() {
  const el = $('op-cuenta');
  if (!N.nubeConfigurada) { el.hidden = true; return; }
  const cu = N.cuentaActual();
  el.innerHTML = cu
    ? `<span>Cuenta: Rey <b>${esc(cu.nombre)}</b> <small>${esc(cu.email)}</small></span><button data-cuenta="salir" class="mini">Cerrar sesión</button>`
    : `<span>Sin cuenta: crea una o entra para poder jugar.</span><button data-cuenta="entrar" class="mini">Entrar</button><button data-cuenta="crear" class="mini">Crear cuenta</button>`;
}
function cerrarCuenta() {
  $('dlg-cuenta').hidden = true;
  (document.activeElement as HTMLElement | null)?.blur();
}
async function enviarCuenta() {
  const ok = $<HTMLButtonElement>('b-cu-ok');
  if (ok.disabled) return;
  const email = $<HTMLInputElement>('cu-email').value, clave = $<HTMLInputElement>('cu-clave').value;
  const err = (t: string) => { $('cu-error').textContent = t; $('cu-error').hidden = false; };
  if (!email.includes('@')) return err('Escribe tu correo.');
  if (clave.length < 6) return err('La contraseña debe tener al menos 6 caracteres.');
  ok.disabled = true;
  // la partida sin cuenta queda guardada; al recargar, la cuenta la adopta si aún no tiene ninguna.
  // Desde aquí no se guarda nada: el estado en memoria es el del invitado, no el de la cuenta.
  guardarLocal();
  listoParaGuardar = false;
  const r = modoCuenta === 'crear' ? await N.crearCuenta(email, clave, $<HTMLInputElement>('cu-nombre').value) : await N.entrar(email, clave);
  ok.disabled = false;
  if (!r.ok) { listoParaGuardar = true; return err(r.error); }
  if (r.aviso) { listoParaGuardar = true; abrirCuenta('entrar'); err(r.aviso); return; }
  location.reload();
}
async function cerrarSesion() {
  listoParaGuardar = true;
  if (!nubeCaida) await guardarNube(true);
  guardarLocal();
  listoParaGuardar = false; // que nada escriba la partida de la cuenta en la ranura del invitado
  await N.salir();
  location.reload();
}
$('b-cu-ok').onclick = () => void enviarCuenta();
$('b-cu-cancelar').onclick = cerrarCuenta;
$('b-cu-cambiar').onclick = () => abrirCuenta(modoCuenta === 'crear' ? 'entrar' : 'crear');

// ---------------- Pantalla de inicio y opciones ----------------
/** v0.99.43: pantalla de título animada: dragones, wyverns y una aeronave de vapor cruzan el cielo y suben brasas. */
function animarPortada() {
  const ini = $('inicio'), cv = document.createElement('canvas');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;z-index:-1';
  ini.style.zIndex = '10'; ini.prepend(cv);
  const g = cv.getContext('2d')!;
  type Vol = { t: TipoU; x: number; y: number; v: number; k: number; fase: number };
  const vol: Vol[] = [], brasas: { x: number; y: number; v: number; vida: number }[] = [];
  const nuevo = (dentro = false): Vol => { const t = (['dragon', 'wyvern', 'wyvern', 'dirigible', 'jinete_wyvern', 'pterodactilo'] as TipoU[])[Math.floor(Math.random() * 6)], d = Math.random() < 0.5 ? 1 : -1;
    return { t, x: dentro ? Math.random() * cv.width : d > 0 ? -120 : cv.width + 120, y: cv.height * (0.08 + Math.random() * 0.4), v: d * (25 + Math.random() * 45) * (t === 'dirigible' ? 0.4 : 1), k: 3 + Math.floor(Math.random() * 3), fase: Math.random() * 6 }; };
  let ult = performance.now();
  const paso = (ahora: number) => {
    if (ini.classList.contains('fuera')) { cv.remove(); return; }
    const dt = Math.min(0.05, (ahora - ult) / 1000); ult = ahora;
    if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; while (vol.length < 4) vol.push(nuevo(true)); }
    g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
    for (let i = 0; i < vol.length; i++) {
      const a = vol[i]; a.x += a.v * dt; a.fase += dt;
      const fr = spriteU[a.t]; if (!fr) continue;
      const sp = fr[Math.floor(a.fase * 5) % 2], y = a.y + Math.sin(a.fase * 1.5) * 8;
      g.save(); g.globalAlpha = 0.85; g.translate(Math.round(a.x), Math.round(y)); if (a.v < 0) g.scale(-1, 1);
      g.drawImage(sp, -sp.width * a.k / 2, -sp.height * a.k / 2, sp.width * a.k, sp.height * a.k); g.restore();
      if (a.x < -200 || a.x > cv.width + 200) vol[i] = nuevo();
    }
    if (brasas.length < 60 && Math.random() < 0.6) brasas.push({ x: Math.random() * cv.width, y: cv.height + 4, v: 20 + Math.random() * 40, vida: 0 });
    for (const b of brasas) { b.y -= b.v * dt; b.x += Math.sin((b.y + b.v) / 30) * 0.4; b.vida += dt; g.fillStyle = b.vida % 0.6 < 0.3 ? '#ffb040' : '#ff6a20'; g.globalAlpha = Math.max(0, 1 - b.vida / 8); g.fillRect(Math.round(b.x), Math.round(b.y), 3, 3); }
    g.globalAlpha = 1;
    for (let i = brasas.length - 1; i >= 0; i--) if (brasas[i].y < -10 || brasas[i].vida > 8) brasas.splice(i, 1);
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
function jugar() {
  if (!enInicio || $('inicio-menu').hidden) return;
  const pruebas = new URLSearchParams(location.search);
  // ?sinred y ?sala= solo saltan la cuenta en el ordenador de desarrollo (pruebas); en la web publicada, cuenta sí o sí
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (N.nubeConfigurada && !N.cuentaActual() && !(local && (pruebas.has('sinred') || pruebas.has('sala')))) {
    abrirCuenta('crear');
    $('cuenta-texto').textContent = 'Para jugar necesitas una cuenta: así tu reino se guarda en la nube y los demás reyes te reconocen.';
    return;
  }
  A.desbloquear();
  A.sonar('clic');
  enInicio = false;
  document.body.classList.remove("en-inicio");
  cam.x = camGuardada.x; cam.y = camGuardada.y; cam.s = zoomObjetivo = camGuardada.s;
  if (estado.modo === 'rey') { cam.x = estado.rey.x; cam.y = estado.rey.y; }
  $('inicio').classList.add('fuera');
  const qs = new URLSearchParams(location.search);
  if (qs.get('sala')) red.usarSala('eradelasguerras-' + qs.get('sala'));
  else if (M.SEMILLA !== M.SEMILLA_ORIGINAL) red.usarSala('eradelasguerras-mundo-s' + M.SEMILLA);
  if (!qs.has('sinred')) red.conectar();
  setTimeout(() => $('inicio').remove(), 600);
  actualizarBotones();
  if (resumenAusencia) avisar(resumenAusencia);
  else if (!estado.ciudad) avisar('Aún no hay Rey: mira el mundo y elige dónde colocar tu castillo («Elegir sitio» o tecla X).');
  try { if (!localStorage.getItem(CLAVE + '.ayuda')) { localStorage.setItem(CLAVE + '.ayuda', '1'); setTimeout(() => avisar('¿Perdido? Pulsa H o el botón ? para ver los controles.', ''), 2500); } } catch { /* nada */ }
}
function abrirOpciones() {
  pintarOpcionesAdmin();
  A.desbloquear();
  const d = $('dlg-opciones');
  $<HTMLInputElement>('op-musica').value = String(Math.round(A.opciones.musica * 100));
  $<HTMLInputElement>('op-efectos').value = String(Math.round(A.opciones.efectos * 100));
  $<HTMLInputElement>('op-guia').checked = !estado.guia.oculta;
  $<HTMLInputElement>('op-guia').disabled = G.terminada(estado.guia);
  pintarCuentaOpciones();
  d.hidden = false;
  A.sonar('menu-abrir');
}
function cerrarOpciones() {
  $('dlg-opciones').hidden = true;
  (document.activeElement as HTMLElement | null)?.blur();
  A.sonar('menu-cerrar');
}
$('b-jugar').onclick = jugar;
$('b-opciones-inicio').onclick = abrirOpciones;
// v1.0: créditos (autores del sonido y la música CC0)
$('b-creditos').onclick = async () => {
  $('dlg-creditos').hidden = false;
  try { $('creditos-texto').textContent = await (await fetch(`${import.meta.env.BASE_URL}CREDITOS.txt`)).text(); } catch { $('creditos-texto').textContent = 'Sonido: Kenney (CC0). Música: RandomMind (CC0). Programación y arte: Era de las Guerras.'; }
};
$('b-cerrar-creditos').onclick = () => { $('dlg-creditos').hidden = true; };
$('b-opciones').onclick = abrirOpciones;
$('b-cerrar-opciones').onclick = cerrarOpciones;
$('op-musica').addEventListener('input', (e) => A.volumenMusica(+(e.target as HTMLInputElement).value / 100));
$('op-efectos').addEventListener('input', (e) => A.volumenEfectos(+(e.target as HTMLInputElement).value / 100));
$('op-efectos').addEventListener('change', () => A.sonar('golpe', 1, 0));
$('op-guia').addEventListener('change', (e) => { estado.guia.oculta = !(e.target as HTMLInputElement).checked; firmaGuia = ''; guardar(); });
// clic suave en cualquier botón
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (b && !b.disabled && b.id !== 'b-jugar') A.sonar('clic', 0.8, 40);
}, true);

// ---------------- HUD ----------------
/** Avisa cuando algo se desbloquea. */
let desbloqueadosAntes: Set<string> | null = null;
function revisarDesbloqueos() {
  const c = estado.ciudad;
  if (!c) return;
  const ahora = new Set(E.ORDEN_ED.filter((t) => E.desbloqueado(estado.eco, t, c.nivel)));
  if (desbloqueadosAntes) for (const t of ahora) if (!desbloqueadosAntes.has(t)) { avisar(`🔓 ¡Nuevo edificio desbloqueado: ${E.DEF[t].nombre}!`, 'bien'); A.sonar('objetivo', 0.7); firmaMenu = ''; }
  desbloqueadosAntes = ahora;
}
function pintarRPG() {
  const m = estado.mil, r = estado.reino, vmax = C.vidaRey(m), nv = H.nivelDe(r.xp), ahora = Date.now();
  if (estado.modo === 'rey') {
    $('rpg-niv').textContent = `Nv ${nv}`;
    $('rpg-titulo').textContent = `${rangoRey().titulo} ${H.nombreRey(r.linaje)}`;
    $<HTMLElement>('rpg-vida').style.width = `${Math.max(0, Math.min(100, (m.rey.vida / vmax) * 100))}%`;
    $('rpg-vida-t').textContent = m.rey.muerto > 0 ? 'Caído…' : `${Math.ceil(m.rey.vida)} / ${vmax}`;
    const sig = nv < H.NIVEL_MAX ? H.xpPara(nv + 1) : r.xp, ant = H.xpPara(nv);
    $<HTMLElement>('rpg-xp').style.width = `${nv >= H.NIVEL_MAX ? 100 : Math.max(0, Math.min(100, ((r.xp - ant) / Math.max(1, sig - ant)) * 100))}%`;
    $('rpg-efectos').textContent = (Object.keys(FL.NOMBRE_EFECTO) as FL.IdEfecto[]).filter((k) => FL.activo(estado.efectos, k, ahora)).map((k) => FL.NOMBRE_EFECTO[k].split(' ')[0]).join(' ');
    const cs = consumibles().slice(0, 9), firma = cs.map((id) => id + FL.cuantos(estado.mochila, id)).join();
    if (firma !== firmaRapido) {
      firmaRapido = firma;
      $('rpg-rapido').innerHTML = cs.map((id, i) => `<button data-rapido="${id}" title="${FL.ITEMS[id].nombre}: ${FL.ITEMS[id].desc}"><kbd>${i + 1}</kbd>${FL.ITEMS[id].icono}<small>${FL.cuantos(estado.mochila, id)}</small></button>`).join('');
    }
  } else {
    const c = estado.ciudad;
    if (!c) { $('defensa-hud').textContent = 'Funda tu ciudad para organizar su defensa.'; return; }
    const s = Math.max(0, Math.ceil(m.horda.proxima)), mm = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const torres = estado.eco.edificios.filter((b) => b.tipo === 'torre' && b.obra <= 0).length, tropas = m.unidades.filter((u) => u.bando === 'rey' && !u.bestia).length;
    const activa = m.unidades.some((u) => u.horda);
    const quien = IM.IMPERIOS.filter((d) => d.oleadas || IM.actitud(d, estado.imperios[d.id]) === 'hostil').filter((d) => { const q = estado.imperios[d.id]; return q.pacto === 'ninguno' && q.treguaHasta <= ahora && !IM.sometido(estado.influencia, d.id); }).map((d) => (DS.sabe(estado.descubierto, DS.claveImperio(d.id)) ? d.nombre : 'un enemigo desconocido'));
    $('defensa-hud').innerHTML = `${activa ? '<span class="peligro">⚔ ¡Oleada en curso!</span>' : `Próxima oleada en <b>${mm}</b>${quien.length ? '' : ' (todos apaciguados: pospuesta)'}`} · Defensa <b>${miDefensa()}</b> · 🗼 ${torres} torres · 🛡 ${tropas} tropas${quien.length ? `<br><small>Amenaza: ${quien.join(', ')}</small>` : ''}`;
  }
}
let firmaRapido = '';
$('rpg-rapido').addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-rapido]'); if (b) usarObjeto(b.dataset.rapido as FL.IdItem); });
// ---------------- v1.5.2: tutorial guiado ----------------
let tutInicio: { x: number; y: number } | null = null, tutPasoMostrado = '';
function contextoTut(): TU.CtxTut {
  const eco = estado.eco, tipos: Record<string, boolean> = {};
  for (const b of eco.edificios) tipos[b.tipo] = true;
  const dlg = (id: string) => !$(id).hidden;
  tutInicio ??= { x: cam.x, y: cam.y };
  return {
    movido: Math.hypot(cam.x - tutInicio.x, cam.y - tutInicio.y), eligiendo: eligiendoSitio, ciudad: !!estado.ciudad, menuConstruir: !$('menu-construir').hidden, dlgFundar: dlg('dlg-fundar'),
    colocando, tiene: tipos, panelAbierto: !$('panel-ed').hidden && seleccion !== null, asignados: eco.edificios.some((b) => b.asig !== undefined && b.asig > 0 && E.DEF[b.tipo].trabajadores > 0),
    dialogos: { mochila: dlg('dlg-mochila'), ciudadanos: dlg('dlg-ciudadania'), rey: dlg('dlg-rey'), imperios: dlg('dlg-imperios') }, caminos: pintandoCamino, modoAerea: estado.modo === 'aerea', calle: callesUnidas().size > 0,
    piezas: estado.desbloqueado, movil: TACTIL,
  };
}
// v0.99.46: consejos contextuales (pistas.ts); se guardan en los «vistos» del tutorial con la clave «p:id»
let hordaT = Infinity, pistaT = performance.now() / 1000, pistaMira = 0, pistaTexto = '', pistaActual: PI.Pista | null = null;
const pistasE = PI.nuevo();
function contextoPista(): PI.CtxPista {
  const eco = estado.eco, c = estado.ciudad!, era = E.eraDe(eco), noEra = era < E.ERAS.length ? E.motivoNoEra(eco, c) : 'fin';
  const cuero = BD.BARDAS[BD.ORDEN_BARDAS[0]];
  return {
    comida: eco.rec.comida, comidaMin: E.tasas(eco, c).comida, poblacion: Math.floor(eco.poblacion), vivienda: E.vivienda(eco, c), parados: E.libres(eco),
    hordaEn: hordaT, soldados: estado.mil.unidades.filter((u) => u.bando === 'rey').length, fuegos: estado.emerg.incendios.length,
    animo: SO.animoTotal(estado.sociedad, eco), era, eraLista: !noEra, faltaLlama: era === 4 && !!noEra && noEra.includes('Llama'),
    sinBarda: E.puedePagar(eco, cuero.coste) ? estado.establo.lista.filter((b) => b.crece <= 0 && !b.barda).length : 0,
    lealtadMin: Math.min(...TRC.ORDEN_NOBLES.map((k) => estado.traiciones.leal[k])), puedeCoronar: !estado.final.coronado && FN.puedeCoronarse(fotoFinal()),
    castilloListo: c.nivel < E.NIVELES_CASTILLO && !c.mejora && !E.motivoNoCastillo(eco, c) && OFR.cuentaFalta(faltaOfrenda(c)) === 0,
    murallas: eco.muros?.length ?? 0, reliquias: eco.reliquias?.length ?? 0, madera: eco.rec.madera,
  };
}
function actualizarTutorial() {
  const caja = $('tut');
  if (enInicio || !$('dlg-cuenta').hidden || !$('dlg-opciones').hidden || !$('dlg-ayuda').hidden) { caja.hidden = true; return; }
  const tu = estado.tutorial, c = contextoTut();
  if (TU.avanzar(tu, c)) { guardar(); tutPasoMostrado = ''; }
  let p = TU.actual(tu, c);
  // v0.99.46: consejos según lo que pasa en la partida (cuando ya no queda tutorial que enseñar)
  const ahoraP = performance.now() / 1000, dtP = Math.min(5, ahoraP - pistaT); pistaT = ahoraP;
  if (!p && !tu.saltado && TU.nucleoTerminado(tu) && estado.ciudad) {
    pistasE.vistas = tu.vistos;
    if (!pistaActual) {
      pistasE.espera = Math.max(0, pistasE.espera - dtP);
      if (pistasE.espera <= 0 && ahoraP - pistaMira > 2) { pistaMira = ahoraP; const cx = contextoPista(); pistaActual = PI.elegir(pistasE, cx, 0); pistaTexto = pistaActual?.texto(cx) ?? ''; }
    }
    if (pistaActual) { const pa = pistaActual, tx = pistaTexto; p = { id: 'p:' + pa.id, titulo: '💡 ' + pa.titulo, texto: () => tx, manual: true, hecho: () => false }; }
  }
  document.body.classList.toggle('tut-nucleo', !tu.saltado && !TU.nucleoTerminado(tu));
  if (!p || enCueva) { caja.hidden = true; return; }
  caja.hidden = false;
  if (p.id !== tutPasoMostrado) {
    tutPasoMostrado = p.id; A.sonar('clic', 0.4);
    const n = TU.nucleoTerminado(tu) ? '' : `Paso ${tu.paso + 1} de ${TU.NUCLEO.length}`;
    $('tut-titulo').textContent = p.titulo; $('tut-n').textContent = n; $('tut-ok').hidden = !p.manual;
    $('tut-ok').textContent = p.id === 'fin' ? '¡A jugar!' : 'Entendido';
    $('tut-saltar').textContent = TU.nucleoTerminado(tu) ? 'Ocultar consejos' : 'Saltar tutorial';
  }
  $('tut-texto').textContent = p.texto(TACTIL);
  // señalar el elemento
  const sel = focoMenu(p.foco?.(c) ?? null), el = sel ? document.querySelector<HTMLElement>(sel) : null, r = el && !el.hidden ? el.getBoundingClientRect() : null;
  const foco = $('tut-foco'), cj = $('tut-caja');
  if (r && r.width > 0 && r.height > 0) {
    foco.hidden = false;
    Object.assign(foco.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
    const w = cj.offsetWidth, h = cj.offsetHeight, abajo = r.top + r.height / 2 < innerHeight / 2;
    cj.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    cj.style.top = Math.max(8, Math.min(innerHeight - h - 8, abajo ? r.bottom + 16 : r.top - h - 16)) + 'px';
    cj.style.bottom = 'auto';
  } else {
    foco.hidden = true;
    cj.style.left = Math.max(8, innerWidth / 2 - cj.offsetWidth / 2) + 'px'; cj.style.top = 'auto'; cj.style.bottom = (TACTIL || innerWidth < 720 ? 170 : 110) + 'px';
  }
}
$('tut-ok').onclick = () => { if (pistaActual && tutPasoMostrado === 'p:' + pistaActual.id) { PI.vista(pistasE, pistaActual.id); pistaActual = null; tutPasoMostrado = ''; guardar(); A.sonar('clic', 0.5); return; } TU.siguiente(estado.tutorial, TU.actual(estado.tutorial, contextoTut())); tutPasoMostrado = ''; guardar(); A.sonar('clic', 0.5); };
$('tut-saltar').onclick = () => { TU.saltar(estado.tutorial); $('tut').hidden = true; document.body.classList.remove('tut-nucleo'); guardar(); avisar('Tutorial oculto. Puedes repetirlo en Opciones.'); };
$('b-repetir-tut').onclick = () => { TU.repetir(estado.tutorial); tutPasoMostrado = ''; tutInicio = null; $('dlg-opciones').hidden = true; guardar(); };
function hud() {
  actualizarTutorial();
  revisarDesbloqueos();
  pintarRPG();
  pintarGuia();
  pintarHisHud(); revisarCartaHistoria();
  pintarBalance();
  const r = estado.rey;
  const tRey = M.tipoEn(r.x, r.y), arbolRey = AR.especieEn(tRey, Math.floor(r.x), Math.floor(r.y));
  $('i-terreno').textContent = M.NOMBRE_TIPO[tRey] + (arbolRey >= 0 ? ' · 🌳 ' + AR.ESPECIES[arbolRey].nombre : '');
  $('i-altura').textContent = `· alt. ${M.nivelEn(r.x, r.y)}${M.esMeseta(r.x, r.y) ? ' · meseta' : M.esCanon(r.x, r.y) ? ' · cañón' : ''} · ${CL.NOMBRE_ESTACION[CL.estacionDe(Date.now())]} ${Math.floor(CL.horaDe(Date.now()))} h · ${CL.NOMBRE_TIEMPO[tiempoRey]}${gActual ? ` · ${gActual.ev.icono} ${gActual.ev.nombre} (${Math.ceil((gActual.hasta - Date.now()) / 60000)} min)` : ''}`;
  $('i-altura').title = 'Altura, estación, hora del día y tiempo que hace donde está tu Rey (las estaciones cambian las cosechas; la lluvia y la nieve frenan al andar)';
  pintarRecursos();
  marcarBotonDiario(); if (!$('dlg-diario').hidden) pintarDiario(); if (!$('dlg-mando').hidden) pintarMando();
  pintarRed();
  pintarReinos();
  pintarMenu();
  pintarPanel();
  pintarAccion();
}

/** Botón contextual (E) y barra de captura. */
let textoAccion = '';
function pintarAccion() {
  const m = estado.mil, r = estado.rey, btn = $('b-accion'), cap = $('captura');
  if (m.captura) {
    const u = m.unidades.find((x) => x.id === m.captura!.id);
    cap.hidden = false;
    $('captura-txt').textContent = `Capturando ${u ? C.DEFU[u.tipo].nombre.toLowerCase() : ''}…`;
    $('captura-barra').style.width = `${Math.round((1 - m.captura.t / C.CAPTURA_S) * 100)}%`;
    btn.hidden = true;
    return;
  }
  cap.hidden = true;
  let t = '';
  if (m.rey.muerto <= 0) {
    const u = C.capturable(m, r);
    const al = alertaCercaRey(), cuv = cuevaCercaRey(), yac = yacimientoCercaRey(), mzc = cuv ? null : mazmorraCercaRey();
    const cas = castilloCercaRey();
    if (al) t = '🚨 Defender la mina (E)';
    else if (cas) t = cas.e.enCasa ? `👑 Entrar en tu salón del trono: audiencia con ${cas.h.dama.nombre} (E)` : `🏰 Entrar en el castillo de ${cas.l.nombre} (E)`;
    else if (tabernaCercaRey()) t = '🍺 Entrar en la taberna, de incógnito (E)';
    else if (consejoCercaRey()) t = '🕵 Entrar en la sala del consejo de tu castillo (E)';
    else if (tiendaCercaRey()) t = '⛺ Entrar en tu tienda de campaña y planear el ataque (E)';
    else if (almacenCercaRey()) t = '📦 Entrar en el almacén y hacer la entrega en persona (E)';
    else if (antiguoCercaRey()) t = `⛏ Excavar «${antiguoCercaRey()!.nombre}» con arqueólogos (E · ${Z4.COSTE_EXCAVAR.oro} oro, ${Z4.COSTE_EXCAVAR.comida} comida)`;
    else if (coloniaCercaRey()) t = `🏘 Recoger lo que ha sacado la colonia (E)`;
    else if (trompapalaCercaRey()) t = `🐘 Domar la trompapala (E · ${textoCoste(FP.COSTE_DOMAR_TP)}): abre sendas en la nieve para tus tropas`;
    else if (coloniaPosible()) t = `🏘 Fundar aquí la colonia que te concede el ${RH.DEF_HIELO[RH.reinoHieloEn(estado.rey.x)].nombre} (E · ${IG.textoMat(RH.COSTE_COLONIA.mat)}, ${textoCoste(RH.COSTE_COLONIA.rec)})`;
    else if (puestoPosible()) t = `🔥 Montar un puesto avanzado con hoguera aquí (E · ${IG.textoMat(FP.COSTE_PUESTO.mat)}, ${textoCoste(FP.COSTE_PUESTO.rec)}): dentro no hace frío ni frena la ventisca`;
    else if (esposaCercaRey()) t = `💍 Visitar a ${HIS.HISTORIAS[esposaCercaRey()!.id].dama.nombre} en tu salón del trono (E)`;
    else if (temploCercaRey()) t = '🕯 Entrar en el templo y hacer una ofrenda (E)';
    else if (tabernaLibreCerca()) t = `🍺 Entrar en la taberna (E)`;
    else if (temploLibreCerca()) t = `🕯 Entrar en el templo (E)`;
    else if (cuv) t = `🕳 Entrar en la cueva (E)`;
    else if (mzc) t = `🏚 Entrar en ${MZ.TEMAS[mzc.tema].nombre.toLowerCase()} · nivel ${MZ.nivelDe(estado.mazmorras, mzc)} (E)`;
    else if (yac) t = `⛏ Picar ${MI.MINERALES[yac.kind].nombre.toLowerCase()} (E)`;
    else if (u) t = `Capturar ${C.DEFU[u.tipo].nombre.toLowerCase()} (E)`;
    else {
      const n = C.nidoCercano(nidosCercaDelRey(), r);
      if (n && C.huevosEn(m, n, Date.now()) > 0) t = `Coger huevo de ${B.DEFE[n.especie].nombre.toLowerCase()} (E)`;
      else { const pl = plantaCerca(), pr = presaCerca(); if (pl) t = `Recoger ${FL.PLANTAS[pl.id].nombre.toLowerCase()} (E)`; else if (pr) t = `🗡 Cazar ${FA.FAUNA[pr.id].nombre.toLowerCase()} (Espacio)`; }
    }
    if (!t) {
      // v1.0: también las acciones nuevas, para poder jugar sin teclado
      const p = pasosCerca(12).find((x) => Math.hypot(x.x - r.x, x.y - r.y) < 6);
      const d = p && duenosPasos.get(p.clave);
      if (p && d?.dueno && d.dueno !== yoUid() && !mismaAlianza(d.dueno)) t = asedios.has(p.clave) ? 'Levantar el asedio (E)' : `Asediar ${p.nombre} (E)`;
      else if (maravillaCerca()) { const mc = maravillaCerca()!; t = estadoMaravilla(mc.clave).dueno ? '' : `Aportar a la ${MV.TIPOS[mc.tipo].nombre} (E)`; }
      else if (miEstacion() && (estado.eco.vias ?? []).some((q) => Math.hypot(q.x - r.x, q.y - r.y) <= 3)) t = 'Volver en tren (E)';
      else if (santuariosCerca(ET.RADIO_SANTUARIO).length) t = 'Recoger cristales de éter (E)';
    }
  }
  $('b-grito').hidden = H.nivelDe(estado.reino.xp) < H.GRITO.nivel;
  $('b-grito').classList.toggle('espera', estado.reino.gritoCd > 0);
  if (t !== textoAccion) { textoAccion = t; btn.textContent = paraTactil(t); btn.hidden = !t; }
  // primera vez cerca de un nido: explicar la domesticación
  if (!estado.logros.nidoVisto && !enInicio) {
    const n = nidosFuera(r.x - 14, r.y - 14, r.x + 14, r.y + 14)[0];
    if (n) {
      estado.logros.nidoVisto = true;
      avisar(`¡Un nido de ${B.DEFE[n.especie].plural}! Debilita a una bestia hasta dejarla agotada y pulsa E junto a ella para capturarla.`);
    }
  }
}
$('b-accion').onclick = () => accion();
$('b-info').onclick = $('mini-obj').onclick = () => document.body.classList.toggle('ver-info');
$('col-izq').addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-cerrar-info]')) document.body.classList.remove('ver-info'); });
{
  const bp = $('b-pantalla'), doc = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  if (!(el.requestFullscreen || el.webkitRequestFullscreen)) bp.hidden = true;
  bp.onclick = () => { try { if (doc.fullscreenElement || doc.webkitFullscreenElement) (doc.exitFullscreen ?? doc.webkitExitFullscreen)?.call(doc); else (el.requestFullscreen ?? el.webkitRequestFullscreen)?.call(el); } catch { /* no disponible */ } };
}
$('b-grito').onclick = () => gritoDeGuerra();

// ---------------- Bucle ----------------
let ultimo = performance.now(), hudT = 0;
function bucle(ahora: number) {
  RD.registrar(monitor, ahora - ultimo);
  const dt = Math.min(0.05, (ahora - ultimo) / 1000);
  ultimo = ahora;
  if (enCueva) { requestAnimationFrame(bucle); return; }
  const dtJ = dt * JG.escalaTiempo(); // v0.94: parón de impacto (el mundo casi se detiene un instante)
  JG.actualizar(dt); JG.actualizarRacha(dtJ);
  for (const [id, t] of destelloU) { if (t - dt <= 0) destelloU.delete(id); else destelloU.set(id, t - dt); }
  if (reyHerido > 0) reyHerido = Math.max(0, reyHerido - dt);
  actualizar(dtJ);
  actualizarNiebla(dtJ);
  sonarFauna(dtJ);
  const [shx, shy] = JG.desplazamiento();
  cam.x += shx / cam.s; cam.y += shy / cam.s;
  dibujar();
  if (reySaurio && estado.mil.unidades.includes(reySaurio)) barraJefeFinal(reySaurio); // v0.99.41
  JG.dibujar(ctx, cam, aPantalla, dpr);
  if (reyHerido > 0) { // v0.94: bordes rojos al recibir un golpe
    const g = ctx.createRadialGradient(cam.W / 2, cam.H / 2, Math.min(cam.W, cam.H) * 0.35, cam.W / 2, cam.H / 2, Math.max(cam.W, cam.H) * 0.7);
    g.addColorStop(0, 'rgba(200,20,10,0)'); g.addColorStop(1, `rgba(200,20,10,${(reyHerido / 0.35) * 0.45})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cam.W, cam.H);
  }
  cam.x -= shx / cam.s; cam.y -= shy / cam.s;
  hudRacha();
  if (usaTercera()) proyectarTercera(); // v0.83
  dibujarMinimapa();
  cicloNube();
  hudT += dt;
  if (hudT > 0.15) { hudT = 0; hud(); }
  RD.correr(monitor, 3); // v0.99.89: tareas de fondo solo si el equipo va sobrado
  requestAnimationFrame(bucle);
}

// ---------------- Arranque ----------------
async function iniciar() {
  $('version').textContent = VERSION;
  $('version-inicio').textContent = VERSION;
  redimensionar();
  crearTodo();
  crearCastillos();
  crearEdificios();
  crearUnidades(); VH.crearVehiculos(); // v0.99.57
  crearFauna();
  crearFlora();
  iconosAcciones();
  IC.vigilar(); // v0.99.6: los emojis de la interfaz se cambian por iconos pixel art propios
  // la cuenta y la partida de la nube se piden mientras se dibuja el mundo
  const partida = elegirPartida().catch(() => leerLocal(CLAVE));
  await generarVista((f) => { $('carga-barra').style.width = `${Math.round(f * 100)}%`; });
  $('carga-texto').textContent = 'Abriendo tu reino…';
  cargar(await partida);
  listoParaGuardar = true;
  if (N.nubeConfigurada) await Promise.race([refrescarVecinas(), new Promise((r) => setTimeout(r, 4000))]);
  void sincronizarSemilla();
  pintarCuentaInicio();
  asegurarSuelo();
  if (estado.mil.navegando && !navegaRey(M.tipoEn(estado.rey.x, estado.rey.y))) desembarcar(estado.rey.x, estado.rey.y, true);
  if (estado.modo === 'rey') { cam.x = estado.rey.x; cam.y = estado.rey.y; }
  camGuardada = { x: cam.x, y: cam.y, s: zoomObjetivo };
  // la pantalla de inicio sobrevuela la zona del jugador a vista de comarca
  cam.s = zoomObjetivo = 6;
  actualizarBotones();
  document.body.classList.add('cargado');
  animarPortada(); // v0.99.43
  $('inicio-carga').hidden = true;
  $('inicio-menu').hidden = false;
  $('b-jugar').textContent = estado.ciudad ? `Continuar · ${estado.ciudad.nombre}` : 'Jugar';
  $('b-jugar').focus();
  setInterval(guardarLocal, 2000);
  try { if (N.cuentaActual() && localStorage.getItem(CLAVE + '.subir') === N.cuentaActual()!.uid) void guardarNube(true); } catch { /* nada */ }
  addEventListener('pagehide', () => { guardarAlCerrar(); red.parar(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardarAlCerrar(); });
  requestAnimationFrame(bucle);
}

// API de pruebas
(window as unknown as Record<string, unknown>).era = {
  vecinos: (det = false) => habitantes.map((h) => (det ? [h.estado, h.oficio, +h.x.toFixed(1), +h.y.toFixed(1), h.puesto, h.ruta?.length, h.ri] : h.estado)), // pruebas: estado de cada vecino (casa, anda, trabaja, fiesta)
  recetario: () => RR.RECETAS_REINO, // pruebas
  estado, cam, M, E, stats, red, D,
  abrirFundar: () => abrirFundar(), atacar: () => atacarRey(), hachazo: () => hachazo(),
  pvp: {
    buzon: () => refrescarBuzon().then(() => buzon), vecinas: () => refrescarVecinas().then(() => vecinas),
    pestana: (p: Pestana) => cambiarPestana(p), puntos: () => misPuntos(),
    caravanas: () => refrescarCaravanas().then(() => caravanas), tratados: () => refrescarTratados().then(() => tratados),
    enviar: (uid: string, r: Recurso, v: number) => enviarCaravanaUI(uid, r, v),
    proponer: (uid: string, clase: string, cant: number, r: Recurso) => proponerTratadoUI(uid, clase, cant, r),
    responder: (id: number, si: boolean) => N.responderTratado(id, si), asaltable: () => caravanaAsaltable()?.id ?? null,
    motivo: (uid: string) => { const c = vecinas.find((v) => v.uid === uid); return c ? motivoNoAsaltarLejano(c) : 'no está'; },
    clima: (tiempo?: CL.Tiempo, luz?: number) => { climaForzado.tiempo = tiempo; climaForzado.luz = luz; climaT = 0; },
    temporada: () => { hazana('jefe'); subidaT = -1e9; comprobarLogros(); return estado.logros.temporada; },
    leyendas: (r: number) => ({ jefes: LY.guaridasEn(estado.rey.x - r, estado.rey.y - r, estado.rey.x + r, estado.rey.y + r, M.tipoEn), ruinas: LY.ruinasEn(estado.rey.x - r, estado.rey.y - r, estado.rey.x + r, estado.rey.y + r, M.tipoEn) }),
    santuarios: (r: number) => ET.santuariosEn(estado.rey.x - r, estado.rey.y - r, estado.rey.x + r, estado.rey.y + r, M.tipoEn),
    mar: { piratasYa: () => { piratasT = MAR.ESPERA_PIRATAS; }, tesoros: (r: number) => MAR.tesorosEn(estado.rey.x - r, estado.rey.y - r, estado.rey.x + r, estado.rey.y + r, M.tipoEn) },
    pasosCerca: (r = 60) => pasosCerca(r), maravillas: (x0: number, y0: number, x1: number, y1: number) => MV.sitiosEn(x0, y0, x1, y1, transitable, M.escaleraEn), accion: () => accion(), duenosPasos: () => refrescarPasos().then(() => [...duenosPasos.values()]),
    alianza: () => refrescarAlianzas().then(refrescarChatAlianza).then(() => ({ alianzas, miembros, invitaciones, chat: chatAl })),
  }, enPantalla: (x: number, y: number) => aPantalla(cam, x, y).map((v) => v / dpr), ponerCamino: (x: number, y: number) => ponerCamino(x, y), vial: () => { firmaVial = ''; actualizarVial(0); return analisisVial; }, ciudadanos: () => ciudadanos.length, talado: (x: number, y: number) => M.esTocon(x, y),
  truco: (a: string) => truco(a), taberna: () => tabernaActiva()?.l ?? null, tabernaDe: (i: string, d: HIS.Donde) => tabernaHistoria(i, d), consejo: () => [!!consejoActivo(), !!consejoCercaRey()], tienda: () => tiendaActiva()?.t ?? null, almacen: () => almacenActivo()?.q ?? null, templo: () => temploActivo()?.q ?? null, temploLibre: () => temploLibreCerca(), esAdmin, probarCodigoAdmin, abrirTrucos,
  sel: (id: number | null) => seleccionar(id), avanzarEra: () => E.avanzarEra(estado.eco, estado.ciudad!), abrirReinos, asaltar: (i = 0) => asaltar(red.lista()[i]), miFuerza, miDefensa,
  estacion: (e: CL.Estacion | null) => { climaForzado.estacion = e ?? undefined; climaT = 0; },
  ver: (x: number, y: number, s: number, modo: 'rey' | 'aerea' = 'aerea') => { cambiarModo(modo); cam.x = x; cam.y = y; cam.s = zoomObjetivo = s; },
  fundar: async (nombre: string) => { await abrirFundar(); $<HTMLInputElement>('nombre-ciudad').value = nombre; await confirmarFundar(); return !!estado.ciudad; },
  N, V,
  vecinas: () => vecinas,
  refrescarVecinas: () => refrescarVecinas(),
  motivoFundar: () => motivoNoFundable(),
  ponerSitio: (x: number, y: number) => ponerSitio(x, y),
  buscarSitio: () => { cam.x = estado.rey.x; cam.y = estado.rey.y; buscarSitioLibre(); return sitio; },
  guardarNube: () => guardarNube(true),
  cuenta: () => N.cuentaActual(),
  construir: (t: TipoEd, x: number, y: number) => construir(t, x, y),
  cofre: (x: number, y: number, r: number) => soltarCofre(x, y, r as DR.Rareza, 'prueba'),
  encargo: (t: DR.TipoEncargo, n = 1) => encargo(t, n),
  fauna: () => faunaViva(),
  balance: () => estado.ciudad ? BL.diagnostico(estado.eco, estado.ciudad) : [],
  vida: () => ({ fase: faseVida, hora: CL.horaDe(Date.now()), recados: recados.map((r) => r.fase), hab: habitantes.map((h) => h.estado) }),
  peticion: () => { const st = estado.peticiones; st.actual = null; st.espera = 0; tickPeticiones(0.1); return st.actual; },
  tickPeticion: (s: number) => { tickPeticiones(s); return estado.peticiones; },
  personas: () => [...recados, ...habitantes.filter((h) => h.estado !== 'casa')].map((q) => aPantalla(cam, q.x, q.y - 0.5)).filter(([x, y]) => x > 300 && y > 300 && x < cam.W - 300 && y < cam.H - 200).map(([x, y]) => [x / dpr, y / dpr]),
  terminarObra: (id: number) => { const b = estado.eco.edificios.find((e) => e.id === id); if (b) { b.obra = 0; b.falta = {}; obraTerminada(b); } },
  comerciar: (r: Recurso, n: number, comprar: boolean) => comerciarConCaravana(r, n, comprar),
  motivo: (t: TipoEd, x: number, y: number) => motivoNoColocar(t, x, y),
  /** v0.99.7: traza una línea con la herramienta de caminos (camino, calzada, muro…) y la confirma. */
  trazar: (x0: number, y0: number, x1: number, y1: number, tz: TrazoPlan = 'camino') => { if (!pintandoCamino) alternarCaminos(true); trazo = tz; empezarTramo(x0, y0); tramo!.x1 = x1; tramo!.y1 = y1; tramo!.quitar = casillasTramo(tramo!).every(([x, y]) => hayAlgoParaQuitar(x, y)); cerrarTramo(); const n = casillasPlan().length; confirmarPlan(); return n; },
  plan: () => ({ plan, coste: costePlan() }),
  sinCalle: () => estado.eco.edificios.filter(sinCalle).map((b) => b.id),
  solido: (x: number, y: number) => solido(x, y),
  colocar: (t: TipoEd | null) => { if (t) { abrirMenu(); elegirEdificio(t); } else colocando = null; },
  raton: (x: number, y: number) => { raton = { x, y }; },
  seleccionar: (s: number | 'castillo' | null) => seleccionar(s),
  simular: (seg: number) => { for (let t = 0; t < seg; t += 1) { OB.actualizarObreros(estado.eco, estado.ciudad!, 1); avanzarCastillo(1); E.simular(estado.eco, estado.ciudad!, 1); } },
  mil: () => estado.mil,
  C,
  combatir: (seg: number) => { for (let t = 0; t < seg; t += 0.1) { actualizarCombate(0.1); if (estado.ciudad) E.simular(estado.eco, estado.ciudad, 0.1); } },
  horda: () => { estado.mil.horda.proxima = 0; },
  entrenarYa: (t: TipoU, n: number) => { const cu = estado.eco.edificios.find((b) => b.tipo === 'cuartel'); for (let i = 0; i < n; i++) estado.mil.unidades.push({ id: estado.mil.sigId++, tipo: t, bando: 'rey', x: (cu?.x ?? estado.rey.x) + i % 4, y: (cu?.y ?? estado.rey.y) + 3, vida: C.DEFU[t].vida, cd: 0, flip: false, paso: 0, golpe: 0 }); },
  listo: () => !$('inicio-menu').hidden || !enInicio,
  jugar: () => { jugar(); return !enInicio; },
  guia: () => ({ ...estado.guia, titulo: G.PASOS[estado.guia.paso]?.titulo ?? null, logros: estado.logros }),
  audio: () => ({ activo: A.audioActivo(), ...A.opciones }),
  B,
  establo: () => estado.establo,
  accion: () => accion(),
  montura: () => alternarMontura(),
  alistar: (id: number) => alistar(id),
  nidos: (radio = 300) => nidosFuera(estado.rey.x - radio, estado.rey.y - radio, estado.rey.x + radio, estado.rey.y + radio),
  hojaBestias: () => { const k = 5, filas = Object.keys(spriteB); const cv = document.createElement('canvas'); cv.width = 6 * 30 * k; cv.height = filas.length * 20 * k; const g = cv.getContext('2d')!; g.imageSmoothingEnabled = false; g.fillStyle = '#67a845'; g.fillRect(0, 0, cv.width, cv.height); filas.forEach((esp, j) => spriteB[esp].forEach((fr, r) => fr.forEach((s, f) => g.drawImage(s, (r * 2 + f) * 30 * k, j * 20 * k, s.width * k, s.height * k)))); return cv.toDataURL(); },
};

iniciar();

// ---------------- v1.4: descubrimiento y carteles al pasar el cursor ----------------
let descT = 0;
/** El Rey descubre animales y plantas que tiene cerca (y se avisa la primera vez). */
function descubrirCerca(dt: number) {
  if (!estado.ciudad) return;
  descT += dt;
  if (descT < 0.4) return;
  descT = 0;
  const r = estado.rey;
  for (const a of faunaViva()) {
    if (Math.hypot(a.x - r.x, a.y - r.y) > DS.DIST_VISTA) continue;
    if (DS.descubrir(estado.descubierto, DS.claveFauna(a.id))) avisar(`🔍 Descubierto: ${FA.FAUNA[a.id].nombre} (${DS.rarezaDe(FA.FAUNA[a.id].peso)})`, 'bien');
  }
  for (const u of estado.mil.unidades) if (u.imperio && DS.descubrir(estado.descubierto, DS.claveImperio(u.imperio))) avisar('🏰 ¡Descubres quién te ataca!', 'mal');
  for (const f of fortalezas()) {
    if (Math.hypot(f.x - r.x, f.y - r.y) > 26 || DS.sabe(estado.descubierto, f.clave)) continue;
    DS.descubrir(estado.descubierto, f.clave);
    avisar(estado.clanesCaidos.includes(f.clan) ? `🏚 Las ruinas de la fortaleza del clan ${HO.CLANES[f.ci].nombre}.` : `🏯 ¡Descubres la FORTALEZA del clan ${HO.CLANES[f.ci].nombre}! Arrásala con un buen ejército y ese clan no volverá a atacarte nunca.`, 'mal');
  }
  for (const z of mazmorrasVisibles(true)) {
    if (Math.hypot(z.x - r.x, z.y - r.y) > 14 || DS.sabe(estado.descubierto, z.clave)) continue;
    DS.descubrir(estado.descubierto, z.clave); mazConocidasN = -1;
    avisar(`🏚 Descubres una mazmorra: ${MZ.TEMAS[z.tema].nombre} (nivel ${MZ.nivelDe(estado.mazmorras, z)}). Pulsa E en la escalera para bajar.`, 'bien');
  }
  for (const c of cuevasVisibles(true)) {
    if (Math.hypot(c.x - r.x, c.y - r.y) > 12 || DS.sabe(estado.descubierto, c.clave)) continue;
    DS.descubrir(estado.descubierto, c.clave); cuevasConocidasN = -1;
    avisar(`🕳 Descubres la entrada de una cueva (profundidad ${c.prof}). Pulsa E junto a ella para entrar. Lleva un buen pico y soldados.`, 'bien');
  }
  for (const y of yacimientosVisibles(true)) {
    if (Math.hypot(y.x - r.x, y.y - r.y) > 12 || DS.sabe(estado.descubierto, y.clave)) continue;
    DS.descubrir(estado.descubierto, y.clave); yacConocidosN = -1;
    avisar(`⛏ Descubres ${MN.INFO[y.kind].nombre.toLowerCase()} (${MN.RIQUEZA[y.riq].toLowerCase()}). Construye una Mina de extracción junto a ella.`, 'bien');
  }
  for (const d of IM.IMPERIOS) {
    if (DS.sabe(estado.descubierto, DS.claveImperio(d.id))) continue;
    if (IM.poblados(d).some((p) => Math.hypot(p.x - r.x, p.y - r.y) < 70)) { DS.descubrir(estado.descubierto, DS.claveImperio(d.id)); avisar(`🏰 Has descubierto un imperio: ${d.nombre}`, 'bien'); }
  }
  { const m = RN.pisar(estado.reinos, r.x, r.y); if (m) { avisar(m, 'mal'); A.sonar('horda', 0.6); guardar(); } }
  if (r.y < -M.BANQUISA && !estado.mil.navegando) { const m = RH.pisarHielo(estado.hielo, r.x, r.y, !M.esAgua(M.tipoEn(r.x, r.y))); if (m) { avisar(m, 'mal'); A.sonar('horda', 0.6); guardar(); } } // v0.99.150
  { const m = IS.pisar(estado.islas, r.x, r.y); if (m) { avisar(m, m.startsWith('🌴') ? 'bien' : 'mal'); guardar(); } }
  descubrirLibro();
  for (const p of floraViva()) {
    if (Math.hypot(p.x - r.x, p.y - r.y) > DS.DIST_VISTA) continue;
    if (DS.descubrir(estado.descubierto, DS.clavePlanta(p.id))) avisar(`🌿 Descubierta: ${FL.PLANTAS[p.id].nombre} (${FL.rarezaPlanta(p.id)})`, 'bien');
  }
}
/** v1.7: anota en el Libro del mundo lo que el Rey ve, entrena, construye, forja o extrae. */
function descubrirLibro() {
  const d = estado.descubierto, r = estado.rey;
  let nuevo = 0;
  const marca = (k: string) => { if (DS.descubrir(d, k)) nuevo++; };
  for (const u of estado.mil.unidades) {
    if (u.bando === 'rey') { if (IX.esTropa(u.tipo)) marca(IX.claveTropa(u.tipo)); continue; }
    if (Math.hypot(u.x - r.x, u.y - r.y) > DS.DIST_VISTA + 3) continue;
    marca(IX.claveEnemigo(u.tipo)); marca(DS.claveBestia(u.tipo));
  }
  for (const b of estado.eco.edificios) if (b.obra <= 0) marca(IX.claveEdificio(b.tipo));
  const nv = H.nivelDe(estado.reino.xp), eq = estado.reino.equipo;
  for (const [id, q] of Object.entries(H.EQUIPO)) if (!AR2.esPiezaRey(id) && nv >= q.nivel || eq.arma === id || eq.armadura === id || eq.amuleto === id) marca(IX.claveEquipo(id));
  for (const p of MI.PICOS) if ((estado.equipo.picos[p.nivel] ?? 0) > 0) marca(IX.clavePico(p.id));
  for (const k of Object.keys(estado.equipo.vistos ?? {})) marca(IX.claveMineral(k));
  if (nuevo) { $('b-libro').classList.add('pulso'); setTimeout(() => $('b-libro').classList.remove('pulso'), 2500); }
}
function pintarCartel(cx: number, cy: number) {
  const el = $('cartel');
  if (!raton || enInicio || cam.s < 5) { el.hidden = true; return; }
  let c: ReturnType<typeof DS.cartel> | null = null, md = 1.1;
  for (const a of faunaViva()) {
    const d = Math.hypot(a.x - raton.x, a.y - raton.y);
    if (d < md) { md = d; const f = FA.FAUNA[a.id]; c = DS.cartel(f.nombre, DS.rarezaDe(f.peso), DS.sabe(estado.descubierto, DS.claveFauna(a.id)), f.desc); }
  }
  for (const p of floraViva()) {
    const d = Math.hypot(p.x - raton.x, p.y - raton.y);
    if (d < Math.min(md, 0.9)) { md = d; const f = FL.PLANTAS[p.id]; c = DS.cartel(f.nombre, FL.rarezaPlanta(p.id), DS.sabe(estado.descubierto, DS.clavePlanta(p.id)), f.desc); }
  }
  for (const f of fortalezas()) if (Math.hypot(f.x - raton.x, f.y - raton.y) < 4 && DS.sabe(estado.descubierto, f.clave)) { const cl = HO.CLANES[f.ci], caida = estado.clanesCaidos.includes(f.clan); c = { titulo: `🏯 Fortaleza del clan ${cl.nombre}${caida ? ' (arrasada)' : ''}`, sub: caida ? 'Este clan ya no existe: no volverá a mandarte hordas.' : `19 guerreros del clan y su caudillo, mucho más fuertes que en una horda (${cl.texto}). Les viene mal: ${cl.contra}. Arrásala y el clan desaparece para siempre.`, color: cl.color }; }
  for (const z of mazmorrasVisibles()) if (Math.hypot(z.x - raton.x, z.y - raton.y) < 2 && DS.sabe(estado.descubierto, z.clave)) { const nv = MZ.nivelDe(estado.mazmorras, z), vz = MZ.veces(estado.mazmorras, z.clave); c = { titulo: `🏚 ${MZ.TEMAS[z.tema].nombre} (nivel ${nv})`, sub: `${MZ.TEMAS[z.tema].desc} Llave, puerta de hierro, cofres y un jefe. ${vz ? `Jefe vencido ${vz} ${vz === 1 ? 'vez' : 'veces'}: ahora es más dura y paga más.` : 'Pulsa E en la escalera para bajar.'}`, color: '#e8a04a' }; }
  for (const cu of cuevasVisibles()) if (Math.hypot(cu.x - raton.x, cu.y - raton.y) < 1.6 && DS.sabe(estado.descubierto, cu.clave)) c = { titulo: `🕳 Cueva (profundidad ${cu.prof})`, sub: `Criaturas de cueva y minerales raros. Pulsa E a su lado para entrar. ${cu.prof >= 4 ? 'Muy peligrosa.' : ''}`, color: '#c8b8f0' };
  for (const y of yacimientosVisibles()) {
    if (Math.hypot(y.x - raton.x, y.y - raton.y) < 1.3 && DS.sabe(estado.descubierto, y.clave)) {
      c = { titulo: `${imgMineral(y.kind)} ${MN.INFO[y.kind].nombre}`, sub: `${MN.RIQUEZA[y.riq]} — quedan ${Math.floor(MN.quedan(estado.minas, y))} de ${MN.reservaDe(y.riq)}.`, color: MN.INFO[y.kind].color };
    }
  }
  { // v0.99.2: ficha del vecino (nombre, qué hace, dónde vive y qué piensa)
    let mh = 0.7, quien: { k: string; id: number; casa: { x: number; y: number }; que: string; of?: HB.Oficio; nino?: boolean } | null = null;
    for (const h of habitantes) { if (h.estado === 'casa') continue; const d = Math.hypot(h.x - raton.x, h.y - 0.5 - raton.y); if (d < mh) { mh = d; const ed = estado.eco.edificios.find((b) => b.id === h.ed); quien = { k: 'h' + h.id, id: h.id * 7 + 1, casa: h.casa, of: h.oficio, que: `${NOMBRE_OFICIO[h.oficio] ?? 'trabajador'}${ed ? ` en ${E.DEF[ed.tipo].nombre.toLowerCase()}` : ''} · ${h.estado === 'trabaja' ? 'trabajando' : h.estado === 'fiesta' ? 'de fiesta' : 'de camino'}` }; } }
    const QUE: Record<string, string> = { agua: 'va a por agua', comida: 'va a comprar', fe: 'va a rezar', ocio: 'sale a tomar algo', ronda: 'sereno: hace la ronda' };
    for (const r of recados) { const d = Math.hypot(r.x - raton.x, r.y - 0.5 - raton.y); if (d < mh) { mh = d; quien = { k: 'r' + r.id, id: r.id * 7 + 2, casa: r.casa, nino: r.nino, que: r.fase === 'vuelta' ? 'vuelve a casa' : QUE[r.nec] }; } }
    if (quien) {
      const cx2 = contextoVecino(quien.casa, false, quien.of), b = bocadillos.get(quien.k)?.p ?? VC.pensar(cx2, (quien.id * 0.6180339) % 1);
      c = { titulo: `👤 ${VC.nombre(quien.id)}`, sub: `${VC.edadDe(quien.id, quien.nino)} · ${quien.que}<br>🏠 vive en una ${cx2.categoria.toLowerCase()}${cx2.faltan.length ? ` (sin ${cx2.faltan.join(', ')})` : ''}<br>💭 «${b.texto}»`, color: b.malo ? '#ffb4a0' : '#d8ffc0' };
    }
  }
  if (!c && arbolCerca(raton.x, raton.y)) {
    const t = M.tipoEn(...arbolCerca(raton.x, raton.y)!);
    c = { titulo: t === T.SELVA ? 'Árbol de selva' : 'Árbol', sub: 'Común — Da madera (clic derecho con el Rey para talar).', color: DS.COLOR_RAREZA['Común'] };
  }
  if (!c) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<b style="color:${c.color}">${c.titulo}</b><br>${c.sub}`;
  el.style.left = Math.min(cx + 14, innerWidth - 240) + 'px';
  el.style.top = (cy + 14) + 'px';
}

/** Imperios que el jugador ya conoce (descubiertos explorando, o con los que ya trató). */
function imperiosConocidos() { return IM.IMPERIOS.filter((d) => DS.sabe(estado.descubierto, DS.claveImperio(d.id)) || estado.imperios[d.id]?.pacto !== 'ninguno'); }

// ---------------- v1.4: ánimo, horarios, revueltas y religiones ----------------
let socT = 0;
/** v0.99.137: hechos que pueden enfadar a los credos… y a los dioses de tu panteón. */
function hechoSoc(h: SO.Hecho): string | null {
  const m = SO.hecho(estado.sociedad, h);
  const q = DIO.hecho(estado.panteon, DG.clavesHecho(h as never), SO.fe(estado.sociedad, 'r_propia'));
  if (q.length) { avisar(`⚡ ${q.map((id) => DIO.def(id).nombre).join(' y ')} ${q.length > 1 ? 'se enfadan' : 'se enfada'} por lo que has hecho (pierde favor).`, 'mal'); firmaPanteon = ''; }
  return m;
}
let ultimaInput = Date.now();
for (const ev of ['keydown', 'pointerdown', 'wheel', 'touchstart']) addEventListener(ev, () => { ultimaInput = Date.now(); }, { passive: true, capture: true });
/** ¿Está jugando de verdad? (pestaña visible y ha tocado algo en los últimos 2 min) */
const juegoActivo = () => document.visibilityState === 'visible' && Date.now() - ultimaInput < 120000;
const avisosDios = new Map<string, string>();
function vidaSocial(dt: number) {
  if (estado.ciudad && !enInicio && juegoActivo()) DIO.tick(estado.panteon, dt); // v0.99.137: los rituales cuentan horas de juego activo
  estado.eco.llamaLlamas = estado.establo.lista.some((b) => b.especie === 'llama_llamas'); // v0.99.44: requisito de la Era del Éter
  const c = estado.ciudad;
  if (!c) return;
  const so = estado.sociedad, eco = estado.eco;
  SO.evolucionar(so, eco, dt);
  socT += dt;
  if (socT < 1) return;
  const paso = socT; socT = 0;
  eco.ajusteAnimo = SO.causas(so, eco).reduce((a, x) => a + x.valor, 0) + PT.animoExtra(estado.peticiones) + PB.animo(estado.pueblo, PB.sinTecho(eco.poblacion, E.vivienda(eco, c)));
  tickPeticiones(paso);
  comprobarCampana();
  eco.prodMult = SO.factorTrabajo(so) * (so.disturbios > 0 ? 0.5 : 1) * PB.factorTrabajo(estado.pueblo);
  eco.carneMult = SO.factorCarne(so);
  eco.oroMult = SO.suma(so, 'oro') + H.bonoEquipo(estado.reino).oro; // v0.45: el amuleto del mercader sube los impuestos (no crea oro)
  eco.comidaMult = SO.suma(so, 'comida');
  eco.consumoMult = SO.suma(so, 'consumo');
  eco.ataqueMult = SO.suma(so, 'ataque') + (PRP.activo(estado.preparativos, 'tambores') ? PRP.TAMBORES : 0); // v0.99.39: tambores de guerra
  eco.prodMult = (eco.prodMult ?? 1) * (1 + SO.suma(so, 'prod'));
  { const bb = bonosBestiario(); eco.oroMult += bb.oro; eco.ataqueMult += bb.ataque; eco.prodMult *= 1 + bb.prod; eco.ajusteAnimo += bb.animo; } // v0.99.27: bestiario completo
  { // v0.99.137: el panteón de tu religión
    const pa = estado.panteon; DIO.sincronizar(pa, so.propia ? so.propia.dogmas : null);
    const d = DIO.efectos(pa, SO.fe(so, 'r_propia')); eco.oroMult += d.oro; eco.comidaMult += d.comida; eco.consumoMult += d.consumo; eco.ataqueMult += d.ataque; eco.prodMult *= 1 + d.prod; eco.ajusteAnimo += d.animo;
    for (const id of Object.keys(pa.dioses) as DIO.IdDios[]) {
      const est = DIO.estadoDe(pa.dioses[id]!.favor), toca = DIO.faltaRitual(pa, id) <= 0 ? 'toca' : 'no', k = est + toca, ant = avisosDios.get(id);
      if (ant !== undefined && ant !== k) {
        const n = DIO.def(id).nombre;
        if (est === 'castiga' && !ant.startsWith('castiga')) avisar(`🔥 ${n} está ENFURECIDO: su castigo cae sobre tu reino (${DIO.textoBendicion(DIO.def(id).castigo)}). Haz su ritual en el templo para calmarlo.`, 'mal');
        else if (toca === 'toca' && !ant.endsWith('toca')) avisar(`🔱 ${n} reclama su ritual: ${DIO.def(id).textoRitual} (🔱 Tu panteón).`, 'mal');
        firmaPanteon = '';
      }
      avisosDios.set(id, k);
    }
  }
  eco.oroMult += RT.multOro(estado.retos); // v0.99.30: reto «Reino pobre»
  { // v0.99.31: medallas de ciudad
    const torres = eco.edificios.filter((b) => (b.tipo === 'torre' || b.tipo === 'ballesta' || b.tipo === 'canon' || b.tipo === 'tesla') && b.obra <= 0).length, casas = eco.edificios.filter((b) => b.tipo === 'casa' && b.obra <= 0);
    const cm = MDL.tick(estado.medallas, { pob: Math.floor(eco.poblacion), mansiones: casas.filter((b) => CF.categoria(b) === 4).length, sinTecho: PB.sinTecho(eco.poblacion, E.vivienda(eco, c)), animo: SO.animoTotal(so, eco), sinComida: eco.rec.comida <= 0, luz: LU.cobertura(eco), casas: casas.length, distritos: eco.distritos?.length ?? 0, lineas: eco.lineas?.length ?? 0, edificios: eco.edificios.filter((b) => b.obra <= 0).length, torres, tiene: (t) => E.tiene(eco, t) }, paso);
    for (const id of cm.nuevas) { const d = MDL.MEDALLAS[id]; anotarCronica('medalla', d.nombre); avisar(`🏅 ¡Medalla de ciudad: ${d.icono} ${d.nombre}! (${d.desc}) Mientras lo mantengas: ${MDL.textoBono(d.bono)}.`, 'bien'); A.sonar('objetivo'); }
    for (const id of cm.recuperadas) { const d = MDL.MEDALLAS[id]; avisar(`🏅 Recuperas la medalla ${d.icono} ${d.nombre}: vuelve ${MDL.textoBono(d.bono)}.`, 'bien'); }
    for (const id of cm.perdidas) { const d = MDL.MEDALLAS[id]; avisar(`🏅 Pierdes la medalla ${d.icono} ${d.nombre} (ya no se cumple: ${d.desc.toLowerCase()}). Se va ${MDL.textoBono(d.bono)}.`, 'mal'); }
    if (cm.nuevas.length + cm.recuperadas.length + cm.perdidas.length) { firmaPanel = ''; guardar(); }
    { // v0.99.33: crisis de temporada
      const almacen = Math.max(0, ...eco.edificios.filter((b) => b.tipo === 'almacen' && b.obra <= 0).map((b) => b.nivel));
      const r = CR.tick(estado.crisis, { pob: Math.floor(eco.poblacion), dia: diaReino(), estacion: estAhora(), tiene: (t) => E.tiene(eco, t), nivelAlmacen: almacen }, paso);
      if (r?.suceso === 'empieza') {
        const d = CR.CRISIS[r.id], a = estado.crisis.activa!, perd = CR.perdidaInicial(r.id, eco.rec.comida, a.suave);
        if (perd) eco.rec.comida -= perd;
        avisar(`${d.icono} ¡Crisis: ${d.nombre}! ${d.texto}${perd ? ` Se han perdido ${perd} de comida.` : ''}${a.suave ? ` (Suavizada a la mitad gracias a: ${d.textoSuaviza}.)` : ` Se suaviza con: ${d.textoSuaviza}.`}`, 'mal');
        A.sonar('derrota'); firmaBalance = ''; anotarCronica('crisis', d.nombre.toLowerCase());
      } else if (r?.suceso === 'acaba') {
        const oro = CR.premioAguantar(E.eraDe(eco)); eco.rec.oro += oro; anotarCronica('crisis_fin', `la ${CR.CRISIS[r.id].nombre.toLowerCase()}`, 'el pueblo lo aguantó sin ayuda');
        avisar(`✔ ${CR.CRISIS[r.id].icono} El reino ha superado la crisis «${CR.CRISIS[r.id].nombre}». El pueblo, orgulloso: +${oro} oro.`, 'bien'); firmaBalance = '';
      }
      const ce = CR.efectos(estado.crisis); eco.comidaMult += ce.comida; eco.ajusteAnimo += ce.animo; eco.sinCrecer = ce.sinCrecer;
    }
    { // v0.99.34: consejeros
      const pr = CJ.tick(estado.consejeros, Math.floor(eco.poblacion), diaReino(), E.eraDe(eco), paso);
      if (pr) { const d = CJ.CONSEJEROS[pr.quien]; avisar(`${d.icono} ${d.nombre}, tu ${d.cargo}, tiene un plan. Míralo en «Tu ciudad pide».`); A.sonar('menu-abrir'); firmaBalance = ''; }
    }
    tickTraiciones(paso); eco.ajusteAnimo += TRC.animo(estado.traiciones); // v0.99.40
    const rb = RB.efectos(estado.rumbos); eco.oroMult += rb.oro; eco.comidaMult += rb.comida; eco.ataqueMult += rb.ataque; eco.prodMult *= 1 + rb.prod; eco.ajusteAnimo += rb.animo; // v0.99.32: caminos de era
    const mb = MDL.bonos(estado.medallas); eco.oroMult += mb.oro; eco.comidaMult += mb.comida; eco.ataqueMult += mb.ataque; eco.prodMult *= 1 + mb.prod; eco.ajusteAnimo += mb.animo;
  }
  { const pr = RT.premioEra(estado.retos, E.eraDe(eco)); if (pr) { eco.rec.oro += pr.oro; estado.noche.esquirlas = (estado.noche.esquirlas ?? 0) + pr.esquirlas; avisar(`🏅 ¡Medalla de reto! Llegas a la era ${E.eraDe(eco)} con ${estado.retos.reglas.length} regla${estado.retos.reglas.length > 1 ? 's' : ''} de reto: +${pr.oro} oro y ${pr.esquirlas} esquirla${pr.esquirlas > 1 ? 's' : ''} de luna.`, 'bien'); A.sonar('victoria'); guardar(); } }
  { const fe = ED.efectos(estado.edictos); eco.oroMult += fe.oro; eco.comidaMult += fe.comida; eco.consumoMult += fe.consumo; eco.ataqueMult += fe.ataque; eco.prodMult *= 1 + fe.prod; eco.ajusteAnimo += fe.animo; } // v0.99.25: edictos del Rey
  { const m = SO.tickMisioneros(so, estado.imperios, paso, Math.random); if (m) avisar(m, ''); }
  tickPueblo(paso);
  {
    const av = EM.tick(estado.emerg, eco, SO.animoTotal(so, eco), SO.capacidadAgua(eco) >= Math.floor(eco.poblacion), paso, Math.random, E.desbloqueado(eco, 'bomberos', estado.ciudad!.nivel));
    for (const m of av) avisar(m, /apaga|detiene|Un hospital/.test(m) ? 'bien' : 'mal');
    if (av.length) { firmaPanel = ''; guardar(); }
    { // v1.9.7: detectives
      const c = estado.ciudad;
      if (c && !enInicio) {
        const rd = DT.tick(estado.emerg.det, { detectives: EM.detectives(eco), crimen: estado.emerg.crimen, edificios: eco.edificios.length, poblacion: eco.poblacion }, paso, Date.now(), Math.random, () => puntoDeCiudad(c));
        for (const e of rd.efectos) {
          if (e.t === 'oro') eco.rec.oro = Math.max(0, (eco.rec.oro ?? 0) + (e.v < 0 && e.v > -1 ? e.v * (eco.rec.oro ?? 0) : e.v));
          else if (e.t === 'pob') eco.poblacion = Math.max(1, eco.poblacion + e.v);
          else if (e.t === 'crimen') estado.emerg.crimen = Math.max(0, Math.min(100, estado.emerg.crimen + e.v));
          else if (e.t === 'detenido') estado.emerg.detenidos += e.v;
          else if (e.t === 'incendio') { const b = eco.edificios.filter((q) => E.activo(q) && !estado.emerg.incendios.some((i) => i.ed === q.id)); if (b.length) estado.emerg.incendios.push({ ed: b[Math.floor(Math.random() * b.length)].id, f: 30 }); }
        }
        for (const m of rd.avisos) avisar(m, /resuelto/.test(m) ? 'bien' : 'mal');
        if (rd.avisos.length) { firmaCiu = ''; guardar(); }
      }
    }
    { // v0.99.85: calamidades prevenibles
      const ci = ciudadCal(eco), k = estado.emerg.cal;
      if (estado.ciudad && !enInicio) {
        const rc = CAL.tick(k, ci, paso, Date.now());
        if (rc.perdida) { eco.rec.comida = Math.max(0, eco.rec.comida * (1 - rc.perdida.comida)); eco.rec.madera = Math.max(0, eco.rec.madera * (1 - rc.perdida.madera)); eco.poblacion = Math.max(1, eco.poblacion - rc.perdida.pob); }
        if (rc.crimen) estado.emerg.crimen = Math.min(100, estado.emerg.crimen + rc.crimen);
        for (const m of rc.avisos) avisar(m, 'mal');
        if (rc.avisos.length) { firmaCiu = ''; guardar(); }
      }
      const ce = CAL.efectos(k, ci, Date.now());
      eco.prodMult = (eco.prodMult ?? 1) * ce.prod; eco.comidaMult = (eco.comidaMult ?? 0) + (ce.comida - 1); eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + ce.animo;
    }
    { // v0.99.86: valor del suelo, turismo y educación
      const dv = datosVida(eco);
      eco.oroMult = (eco.oroMult ?? 0) + VC2.bonoSuelo(dv.edificios) + VC2.turismo(dv.edificios).bonoOro;
      eco.prodMult = (eco.prodMult ?? 1) * (1 + VC2.censo(dv).bonoProd);
      const nv = nivEra(eco);
      eco.oroMult += 0.03 * (nv.censo ?? 0); // v0.99.95: oficina del censo
      if (E.eraDe(eco) >= 3 && nv.fabrica) eco.prodMult *= 0.92 + Math.min(0.2, 0.05 * (nv.tuberias ?? 0)); // v0.99.95: red de vapor
    }
    { // v0.99.88: justicia y espionaje
      const en = entJus(eco), j = estado.emerg.jus;
      if (estado.ciudad && !enInicio) {
        const rj = JUS.tick(j, en, paso);
        eco.rec.oro = Math.max(0, (eco.rec.oro ?? 0) + rj.oro);
        if (rj.mapa) { const pt = puntoLejano(34 + Math.random() * 12); if (pt) EVM.crearTesoro(eventosMapa, pt, Date.now()); }
        if (rj.crimen) estado.emerg.crimen = Math.max(0, Math.min(100, estado.emerg.crimen + rj.crimen));
        for (const m of rj.avisos) avisar(m, /Fuga|Espía|infiltrado|Contrabandistas operan|sin juzgar/.test(m) ? 'mal' : 'bien');
        if (rj.avisos.length) { firmaCiu = ''; guardar(); }
      }
      const fj = JUS.efectos(j, en);
      eco.oroMult = (eco.oroMult ?? 0) + fj.oro; eco.prodMult = (eco.prodMult ?? 1) * fj.prod; eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + fj.animo; eco.ataqueMult = (eco.ataqueMult ?? 0) + fj.ataque;
    }
    { // v0.99.88: familias y dinastía
      if (estado.ciudad && !enInicio) {
        const rf = FAM.tick(estado.emerg.fam, paso, eco.poblacion, E.felicidad(eco), !!estado.ciudad);
        
        for (const m of rf.avisos) avisar(m, /muere|luto/.test(m) ? 'mal' : 'bien');
        if (rf.avisos.length) { firmaCiu = ''; guardar(); }
      }
      eco.oroMult = (eco.oroMult ?? 0) + FAM.bonoFamosos(estado.emerg.fam);
    }
    { // v0.99.90: acogida, refugiados, marca y ceremonias
      const en = entAco(eco), a = estado.emerg.aco;
      if (estado.ciudad && !enInicio) {
        const ra = ACO.tick(a, en, paso);
        if (ra.pob) eco.poblacion += ra.pob;
        for (const m of ra.avisos) avisar(m, /rechaza|no hay casas|solo caben|Peleas/.test(m) ? 'mal' : 'bien');
        if (ra.avisos.length) { firmaCiu = ''; guardar(); }
      }
      const fa = ACO.efectos(a, en, Date.now());
      eco.oroMult = (eco.oroMult ?? 0) + fa.oro; eco.prodMult = (eco.prodMult ?? 1) * fa.prod; eco.ataqueMult = (eco.ataqueMult ?? 0) + fa.ataque; eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + fa.animo;
    }
    { // v0.99.91: esperanza y descontento, bestias de trabajo, mascotas y profesiones raras
      const en = entEsp(eco), e = estado.emerg.esp;
      if (estado.ciudad && !enInicio) {
        for (const m of ESP.tick(e, en, paso)) { eco.poblacion = Math.max(1, eco.poblacion - 1); avisar(m, 'mal'); firmaCiu = ''; }
        const ta = ESP.trabajoAnimal(en);
        if (ta.n) eco.rec.comida = Math.max(0, eco.rec.comida - (ta.comidaPorMin * paso) / 60);
        estado.emerg.crimen = Math.max(0, estado.emerg.crimen - (ESP.bajaCrimen(en) * paso) / 60);
      }
      const fe = ESP.efectos(e), ta = ESP.trabajoAnimal(en), bo = FAM.bonoOficios(estado.emerg.fam);
      eco.prodMult = (eco.prodMult ?? 1) * fe.prod * ta.prod * (1 + bo.prod); eco.oroMult = (eco.oroMult ?? 0) + fe.oro + bo.oro; eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + fe.animo;
    }
    { // v0.99.93: mano dura
      const en = entCoa(eco), k = estado.emerg.coa;
      if (estado.ciudad && !enInicio) {
        const rc = COA.tick(k, en, paso, Date.now());
        if (rc.crimen) estado.emerg.crimen = Math.min(100, estado.emerg.crimen + rc.crimen);
        if (rc.pob) eco.poblacion = Math.max(1, eco.poblacion + rc.pob);
        for (const m of rc.avisos) avisar(m, /Rebelión/.test(m) ? 'mal' : 'bien');
        if (rc.avisos.length) { firmaCiu = ''; guardar(); }
        const fc = COA.efectos(k, en, Date.now());
        estado.emerg.esp.descontento = Math.max(0, Math.min(100, estado.emerg.esp.descontento + (fc.descontento * paso) / 60));
        if (fc.descontento > 0) estado.emerg.esp.esperanza = Math.max(0, estado.emerg.esp.esperanza - (fc.descontento * 0.4 * paso) / 60);
      }
      const fc2 = COA.efectos(k, en, Date.now());
      eco.prodMult = (eco.prodMult ?? 1) * fc2.prod; eco.oroMult = (eco.oroMult ?? 0) + fc2.oro; eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + fc2.animo;
    }
    eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + ESC.animo(estado.emerg.esc.length); // v0.99.109: los escombros afean la ciudad
    { // v0.99.116: modos historia y esposas del Rey
      if (estado.ciudad && !enInicio) {
        const k = estado.emerg.his;
        aplicarPasoHistoria(HIS.tick(k, ctxHistoria(), paso));
        tickAsaltoHistoria(); // v0.99.119
        { // v0.99.122: esposas de la corte
          const co = estado.emerg.cor, rc = CRT.tick(co, ctxCorte(), paso);
          if (rc.boda) {
            const d = CRT.DEF[rc.boda.origen];
            if (!k.reina && !co.reina) co.reina = rc.boda.origen;
            estado.eco.rec.oro += rc.dote;
            avisar(`💍 El Rey se casa con ${rc.boda.nombre}, ${d.titulo}${rc.dote ? `. Dote: +${rc.dote} oro` : ''}. ${co.reina === rc.boda.origen ? 'Es tu Reina.' : 'Es consorte (un tercio de su bono).'}`, 'bien');
            A.sonar('victoria'); JG.confeti(estado.rey.x, estado.rey.y - 2, 60); firmaImperios = ''; guardar();
          }
          { const habiaLuto = Object.keys(k.luto ?? {}).length > 0, nr = HR.revisar(k, co, Date.now() / 1000); if (nr && habiaLuto) { avisar(`👑 ${nr.nombre} vuelve a ser la Reina.`, 'bien'); firmaImperios = ''; firmaHarem = ''; } } // v0.99.136 (y sólo hay una Reina)
          if (co.esposas.length) {
            const b = CRT.efectos(co, (o) => HR.deLuto(k, HR.claveCorte(o), Date.now() / 1000));
            eco.prodMult = (eco.prodMult ?? 1) * (1 + b.prod); eco.oroMult = (eco.oroMult ?? 0) + b.oro; eco.ataqueMult = (eco.ataqueMult ?? 1) * (1 + b.ataque); eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + b.animo;
          }
        }
        if (k.esposas.length || Object.values(k.prog).some((p) => p?.fin)) {
          const b = HIS.efectos(k);
          eco.prodMult = (eco.prodMult ?? 1) * (1 + b.prod); eco.oroMult = (eco.oroMult ?? 0) + b.oro; eco.comidaMult = (eco.comidaMult ?? 1) * (1 + b.comida);
          eco.ataqueMult = (eco.ataqueMult ?? 1) * (1 + b.ataque); eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + b.animo; eco.consumoMult = (eco.consumoMult ?? 1) * (1 + b.consumo);
        }
      }
    }
    { // v0.99.115: bodas y herederos
      if (estado.ciudad && !enInicio && estado.emerg.mat.bodas.length) {
        const r = MAT.tick(estado.emerg.mat, paso, (id) => estado.imperios[id], (id) => IM.imperio(id).nombre);
        for (const id of r.rompe) estado.imperios[id].rel = Math.max(-100, estado.imperios[id].rel - 20);
        for (const m of r.avisos) { avisar(m.texto, m.tipo); firmaCiu = ''; }
        for (const b of estado.emerg.mat.bodas) { const q = estado.imperios[b.imperio]; if (q.rel < MAT.REL_BLINDADA) q.rel = MAT.REL_BLINDADA; }
        const fm = MAT.efectos(estado.emerg.mat); eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + fm.animo; eco.oroMult = (eco.oroMult ?? 0) + fm.oro;
      }
    }
    { // v0.99.114: pueblos neutrales
      if (estado.ciudad && !enInicio) {
        const nv = NEU.visibles(eco.poblacion), antes = estado.emerg.neu.visibles;
        const r = NEU.tick(estado.emerg.neu, eco.poblacion, paso);
        if (nv > antes) { avisar('🏘 Tus exploradores hallan una aldea libre en la comarca: ábrela en Ciudadanos.', 'bien'); firmaCiu = ''; }
        eco.rec.oro = Math.max(0, eco.rec.oro + r.oro); eco.rec.comida += r.comida;
        for (const m of r.avisos) { avisar(m.texto, m.tipo); firmaCiu = ''; }
      }
    }
    { // v0.99.113: educación por niveles
      if (estado.ciudad && !enInicio) {
        eduT -= paso;
        if (eduT <= 0) {
          eduT = 2;
          const niv = (t: string) => eco.edificios.filter((b) => b.tipo === t && E.activo(b)).reduce((a, b) => a + b.nivel, 0);
          const puestos: Record<string, number> = {};
          for (const b of eco.edificios) if (EDU.PIDEN[b.tipo] && E.activo(b)) puestos[b.tipo] = (puestos[b.tipo] ?? 0) + (b.asig !== undefined ? b.asig : Math.round(E.DEF[b.tipo].trabajadores * (1 + 0.5 * (b.nivel - 1))));
          eduEnt = { poblacion: eco.poblacion, escuelas: niv('escuela'), academias: niv('academia'), universidades: niv('universidad'), puestos };
        }
        EDU.tick(estado.emerg.edu, eduEnt, paso);
        const fe = EDU.efectos(estado.emerg.edu, eduEnt);
        eco.prodMult = (eco.prodMult ?? 1) * (1 + fe.prod); eco.oroMult = (eco.oroMult ?? 0) + fe.oro;
      }
    }
    { // v0.99.112: higiene y ruido
      if (estado.ciudad && !enInicio) {
        const n = (t: string) => eco.edificios.filter((b) => b.tipo === t && E.activo(b)).reduce((a, b) => a + b.nivel, 0);
        const r = AMB.tickHigiene(estado.emerg.hig, { poblacion: eco.poblacion, lavaderos: n('lavadero'), banos: n('banos'), fuentes: n('fuente'), vertederos: n('vertedero'), hospicios: n('hospicio') }, paso);
        eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + r.animo; estado.emerg.enfermos = Math.min(1, estado.emerg.enfermos + r.enfermos);
        ruidoT -= paso;
        if (ruidoT <= 0) {
          ruidoT = 3;
          const casas = eco.edificios.filter((b) => b.tipo === 'casa' && E.activo(b)).map((b) => HU.centro(b));
          const fuentes = eco.edificios.filter((b) => (AMB.RUIDO[b.tipo] ?? 0) > 0 && E.activo(b)).map((b) => ({ ...HU.centro(b), ruido: AMB.RUIDO[b.tipo] }));
          ruidoRes = AMB.molestas({ casas, fuentes, amortiguan: AMB.amortiguacion(n('parque'), n('fuente'), eco.muros?.length ?? 0) });
        }
        eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + ruidoRes.animo;
      }
    }
    { // v0.99.111: facciones y audiencias
      const k = estado.emerg.fac;
      if (estado.ciudad && !enInicio) {
        const r = FAC.tick(k, eco.poblacion, E.eraDe(eco), paso);
        if (r.nueva) { avisar(`📜 Audiencia pedida por ${FAC.DEF[r.nueva.fac].nombre.toLowerCase()}: ábrela en Ciudadanos.`, ''); A.sonar('objetivo', 0.4); firmaCiu = ''; }
        if (r.caduca) { avisar(`📜 Dejaste esperar a los ${FAC.DEF[r.caduca.fac].nombre.toLowerCase()}: se enfadan.`, 'mal'); firmaCiu = ''; }
        const fx = FAC.efectos(k); eco.prodMult = (eco.prodMult ?? 1) * (1 + fx.prod); eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + fx.animo; eco.ataqueMult = (eco.ataqueMult ?? 0) + fx.ataque; eco.comidaMult = (eco.comidaMult ?? 0) + fx.comida;
      }
    }
    { // v0.99.110: festival de la estación
      const f = estado.emerg.fes, ahora = Date.now();
      if (estado.ciudad && !enInicio && FES.enCurso(f, ahora)) {
        const fx = FES.efectos(f, ahora); eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + fx.animo; eco.oroMult = (eco.oroMult ?? 0) + fx.oro;
        festT -= paso;
        if (festT <= 0 && cam.s >= 8) { festT = 0.7; const c1 = estado.ciudad, a = Math.random() * Math.PI * 2, r = Math.random() * c1.radio * 0.6, cols = FES.FESTIVALES[f.tipo!].colores; JG.confeti(c1.x + Math.cos(a) * r, c1.y + Math.sin(a) * r, 14); JG.estallido(c1.x + Math.cos(a) * r, c1.y + Math.sin(a) * r - 1.5, 8, cols, 3, { g: 3, vida: 0.9, arriba: 2 }); }
      } else if (f.tipo && !FES.enCurso(f, ahora)) { f.tipo = null; avisar('🎉 Termina el festival. ¡Qué ciudad más animada!', 'bien'); }
    }
    { // v0.99.106: lujos de la nobleza
      const k = estado.emerg.luj;
      if (estado.ciudad && !enInicio) {
        const niv = nivEra(eco), casasR = eco.edificios.filter((b) => b.tipo === 'casa' && E.activo(b));
        const acom = casasR.filter((b) => CF.categoria(b) === 3).reduce((a, b) => a + b.nivel, 0), mans = casasR.filter((b) => CF.categoria(b) >= 4).reduce((a, b) => a + b.nivel, 0);
        const r = LUJ.tick(k, { acomodadas: acom, mansiones: mans, niv: { vino: niv.bodega ?? 0, seda: niv.telar ?? 0, joyas: niv.joyeria ?? 0 }, recursos: { comida: eco.rec.comida, madera: eco.rec.madera, piedra: eco.rec.piedra, oro: eco.rec.oro }, era: E.eraDe(eco) }, paso);
        for (const [rr, v] of Object.entries(r.gasto)) eco.rec[rr as Recurso] = Math.max(0, eco.rec[rr as Recurso] - v);
        if (r.aviso) { avisar(r.aviso, 'mal'); firmaCiu = ''; }
        eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + r.animo; eco.oroMult = (eco.oroMult ?? 0) + r.oroMult;
        estado.emerg.esp.descontento = Math.max(0, Math.min(100, estado.emerg.esp.descontento + (r.descontento * paso) / 60));
      }
    }
    { // v0.99.101: ciudad sitiada
      const k = estado.emerg.sit, c0 = estado.ciudad;
      if (c0 && !enInicio) {
        const df = estadoDefensa();
        const cerca = estado.mil.unidades.filter((u) => u.horda && u.vida > 0 && !u.fuera && Math.hypot(u.x - c0.x, u.y - c0.y) < c0.radio + 12).length;
        const ed = (t: string) => eco.edificios.filter((b) => b.tipo === t && E.activo(b)).length;
        const r = SIT.tick(k, { enemigosCerca: cerca, cerrada: df.cerrada, torres: df.torres, guardia: ed('cuerpo_guardia'), despensas: ed('despensa'), comida: eco.rec.comida, poblacion: eco.poblacion }, paso);
        if (r.aviso) { avisar(r.aviso, 'mal'); firmaCiu = ''; guardar(); }
        eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + r.animo + VET.animoMonumento(nivEra(eco).monumento ?? 0, k.caidos); eco.consumoMult = (eco.consumoMult ?? 0) + r.consumoMult;
      }
    }
    { // v0.99.97: la fe ampliada (50 edificios) y los presagios
      const nv = nivEra(eco), nf: Partial<Record<FE50.IdFe, number>> = {};
      for (const id of FE50.FE_IDS) if (nv[id]) nf[id] = nv[id];
      const fe = FE50.sumar(nf), pr = estado.emerg.pres, ahora = Date.now();
      if (estado.ciudad && !enInicio) {
        const expl = FE50.hayExplicacion(nf, !!nv.observatorio, !!nv.templo);
        for (const m of FE50.tick(pr, ahora, expl)) { avisar(m, pr.explicado ? 'bien' : 'mal'); firmaCiu = ''; }
        if (fe.crimen) estado.emerg.crimen = Math.max(0, estado.emerg.crimen - (fe.crimen * paso) / 60);
        if (fe.salud) estado.emerg.enfermos = Math.max(0, estado.emerg.enfermos - (fe.salud * paso) / 600);
      }
      eco.oroMult = (eco.oroMult ?? 0) + fe.oro; eco.prodMult = (eco.prodMult ?? 1) * (1 + fe.prod); eco.ataqueMult = (eco.ataqueMult ?? 0) + fe.ataque;
      eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + FE50.animoPresagio(pr, ahora, nf);
    }
    { // v0.99.98: patios de las casas
      const casas = eco.edificios.filter((b) => b.tipo === 'casa' && E.activo(b));
      if (estado.ciudad && !enInicio) {
        for (const b of casas) if (PAT.crecer(b, paso)) { avisar(`🌻 El patio de una casa ya es: ${PAT.ETAPAS[b.patio!]}.`, 'bien'); guardar(); }
        const pp = PAT.produccion(casas);
        eco.rec.comida += (pp.comida * paso) / 60; eco.rec.oro += (pp.oro * paso) / 60;
      }
      eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + PAT.produccion(casas).animo;
    }
    const ef = EM.efectos(estado.emerg);
    eco.fuegos = ef.fuegos; eco.prodMult = (eco.prodMult ?? 1) * ef.prod; eco.ajusteAnimo = (eco.ajusteAnimo ?? 0) + ef.animo;
  }
  {
    const era = E.eraDe(eco);
    const av = MN.tick(estado.minas, eco.edificios as unknown as MN.EdMina[], eco.rec.madera, paso, (b) => { const e2 = eco.edificios.find((x) => x.id === b.id)!; return (MN.produccionMina(b.nivel, b.yac!, era) * E.efEd(eco, e2) * E.logistica(eco, c, e2)) / 60; }, Math.random);
    for (const m of av) avisar(m, /agotado|Derrumbe/.test(m) ? 'mal' : 'bien');
    if (av.length) { firmaPanel = ''; guardar(); }
    eco.fuegos = [...(eco.fuegos ?? []), ...MN.inactivas(estado.minas, eco.edificios as unknown as MN.EdMina[]), ...Object.keys(estado.minas.alertas).map(Number)];
    minasYCuevas(paso, era);
  }
  const msg = SO.tickRevuelta(so, eco, E.felicidad(eco), paso, Math.random());
  if (msg) { avisar(msg, 'mal'); A.sonar('golpe', 0.6, 100); guardar(); }
  if (!$('dlg-ciudadania').hidden) pintarCiudadania();
}
let firmaCiu = '';
/** v0.67: horario por horas (estilo Prison Architect): actividad con la que se pinta y si se está arrastrando. */
let pincelHora: VD.Fase = 'trabajo', pintandoHoras = false;
function pintarCasillaHora(el: HTMLElement | null) {
  const b = el?.closest<HTMLElement>('[data-hora]');
  if (!b) return;
  const h = estado.sociedad.horario, i = +b.dataset.hora!;
  if (VD.horasDe(h)[i] === pincelHora) return;
  const prueba = { ...h, horas: [...VD.horasDe(h)] }; prueba.horas[i] = pincelHora;
  if (VD.horasTrabajo(prueba) < 4) { avisar('Necesitan al menos 4 horas de trabajo al día.', 'mal'); pintandoHoras = false; return; }
  VD.pintarHora(h, i, pincelHora);
  b.style.background = VD.COLOR_FASE[pincelHora];
  firmaCiu = '';
}
function abrirCiudadania() { if (bloqueada('ciudadanos')) return; firmaCiu = ''; pintarCiudadania(); $('dlg-ciudadania').hidden = false; A.sonar('menu-abrir'); }
function cerrarCiudadania() { $('dlg-ciudadania').hidden = true; }
/** v0.99.86: datos para suelo, turismo, censo y rumores. */
function datosVida(eco: Economia): VC2.Datos {
  return { edificios: eco.edificios.filter((b) => E.activo(b)).map((b) => ({ tipo: b.tipo, x: b.x, y: b.y, nivel: b.nivel })), poblacion: eco.poblacion, felicidad: E.felicidad(eco), crimen: estado.emerg.crimen, oro: eco.rec.oro ?? 0 };
}
let cacheVida: { t: number; html: string } = { t: 0, html: '' };
function panelVida(eco: Economia) {
  if (Date.now() - cacheVida.t < 5000) return cacheVida.html;
  const d = datosVida(eco), c = VC2.censo(d), t = VC2.turismo(d.edificios), s = VC2.sueloMedio(d.edificios), bs = VC2.bonoSuelo(d.edificios);
  const pc = (v: number) => (v >= 0 ? '+' : '') + Math.round(v * 100) + ' %';
  const ex = eco.edificios.some((b) => b.tipo === 'censo' && E.activo(b)), ap = (v: number) => (ex ? String(v) : '≈' + Math.round(v / 10) * 10); // sin Oficina del censo, datos aproximados
  const html = `<h3>Barrios, censo y rumores</h3>
    <div class="dato">🏘 Valor del suelo <b>×${s.toFixed(2)}</b> (impuestos ${pc(bs)}) <small>· parques, fuentes, plazas y estatuas lo suben; fábricas y minas lo bajan</small></div>
    <div class="dato">🧳 Turismo: atractivo <b>${Math.round(t.atractivo)}</b> · visitantes <b>${t.visitantes}</b> · oro ${pc(t.bonoOro)} <small>· necesitan posada, taberna o mercado donde gastar</small></div>
    <div class="dato">👨‍👩‍👧 Censo${ex ? '' : ' (aproximado: construye la Oficina del censo)'}: <b>${ap(c.ninos)}</b> niños · <b>${ap(c.adultos)}</b> adultos · <b>${ap(c.ancianos)}</b> ancianos · educación <b>${c.nivel}</b> (producción ${pc(c.bonoProd)}) <small>· escuelas y universidades</small></div>
    <div class="dato">⚙ Rendimiento: <b>${RD.fps(monitor)} fps</b> · equipo <b>${monitor.nivel}</b> · ${ciudadAhorro ? 'ciudad en <b>modo ahorro</b> (el Rey está lejos)' : 'ciudad en marcha'} · tareas de fondo hechas ${monitor.hechas} <small>· con el equipo sobrado precalcula dibujos; si va justo, simula más despacio</small></div>
    ${VC2.rumores(d).map((r) => `<div class="dato"><i>${r}</i></div>`).join('')}`;
  cacheVida = { t: Date.now(), html };
  return html;
}
function panelFamilias() {
  const f = estado.emerg.fam, arb = FAM.arbol(f), fm = FAM.famosos(f), hr = FAM.herederos(f);
  if (!f.gente.length) return `<h3>Familias</h3><p class="nota">Cuando la ciudad tenga 8 vecinos, aparecerán familias con nombre.</p>`;
  return `<h3>Familias y dinastía</h3>
    <div class="dato">👪 Vecinos con nombre <b>${FAM.vivos(f).length}</b> · famosos ⭐ <b>${fm.length}</b> (oro +${Math.round(FAM.bonoFamosos(f) * 100)} %) · herederos 👑 <b>${hr.length}</b>${hr.length ? ': ' + hr.map((h) => esc(h.nombre) + ' (' + h.edad + ')').join(', ') : ''}</div>
    <details><summary class="nota"><b>Árbol genealógico</b> (${arb.length} ramas)</summary>${arb.slice(0, 40).map((x) => `<div class="dato" style="margin-left:${x.nivel * 14}px">${esc(x.texto)}</div>`).join('')}</details>
    ${f.hist.slice(0, 4).map((t) => `<div class="dato"><small>${esc(t)}</small></div>`).join('')}`;
}
function entAco(eco: Economia): ACO.Ent {
  const niv = nivEra(eco);
  return { niv, poblacion: eco.poblacion, vivienda: estado.ciudad ? E.vivienda(eco, estado.ciudad) : 0, felicidad: E.felicidad(eco), policia: EM.coberturaMedia(eco, 'comisaria'), era: E.eraDe(eco), nivelCastillo: estado.ciudad?.nivel ?? 1, soldados: eco.soldados ?? 0 };
}
function panelAcogida(eco: Economia) {
  const a = estado.emerg.aco, en = entAco(eco), m = ACO.marca(en), ahora = Date.now(), cer = a.ceremoniaFin > ahora;
  const pc = (v: number) => (v >= 0 ? '+' : '') + Math.round(v * 100) + ' %';
  return `<h3>Acogida, marca y ceremonias</h3>
    <div class="dato">${m.icono} Marca: <b>${m.nombre}</b>${m.id === 'ninguna' ? ' <small>· construye más de un tipo de edificio para ganar fama</small>' : ` <small>· oro ${pc(m.oro)} · producción ×${m.prod} · ataque ${pc(m.ataque)} · ánimo +${m.animo}</small>`}</div>
    <div class="dato">🧳 Ley: ${(Object.keys(ACO.NOMBRE_LEY) as ACO.Ley[]).map((l) => `<button class="mini${a.ley === l ? ' primario' : ''}" data-ley="${l}">${ACO.NOMBRE_LEY[l]}</button>`).join(' ')}</div>
    <div class="dato">🌍 Orígenes: ${Object.entries(a.origenes).map(([o, v]) => `${o} ${v}`).join(' · ') || 'nadie aún'} · diversidad ${pc(ACO.bonoDiversidad(a))} producción · refugiados acogidos <b>${a.refugiados}</b> (rechazados ${a.rechazados}) · el castillo acoge hasta <b>${ACO.refugioCastillo(en)}</b> sin casas</div>
    <div class="dato">😠 Tensión entre vecinos <b>${Math.round(a.tension)} %</b> <small>· policía, plazas, templos y tabernas la calman</small></div>
    <div class="dato">👑 Ceremonia real: ${cer ? `<b>en curso</b> (${Math.ceil((a.ceremoniaFin - ahora) / 60000)} min): ánimo +12, oro +5 %` : `<button class="mini primario" data-ceremonia="1">Celebrar (${ACO.COSTE_CEREMONIA(en.era)} oro)</button>`} · celebradas ${a.ceremonias}</div>`;
}
function entEsp(eco: Economia): ESP.Ent {
  const niv = nivEra(eco);
  const viv = estado.ciudad ? E.vivienda(eco, estado.ciudad) : 0;
  return { felicidad: E.felicidad(eco), comida: eco.rec.comida, crimen: estado.emerg.crimen, enfermos: estado.emerg.enfermos, investigando: !!eco.tec?.actual, casas: eco.edificios.filter((b) => b.tipo === 'casa' && E.activo(b)).length, poblacion: eco.poblacion, domesticados: (eco.domesticados ?? []).length, establos: (niv.establo ?? 0) + (niv.corral ?? 0) + (niv.ganaderia ?? 0), niv, sinHogar: PB.sinTecho(Math.floor(eco.poblacion), viv), era: E.eraDe(eco) };
}
function panelEsperanza(eco: Economia) {
  const e = estado.emerg.esp, en = entEsp(eco), ta = ESP.trabajoAnimal(en), ms = ESP.mascotas(en), bo = FAM.bonoOficios(estado.emerg.fam);
  const barra = (v: number, c: string) => `<span style="display:inline-block;width:110px;height:8px;background:#2a2218;border:1px solid #6a5a3a;vertical-align:middle"><i style="display:block;height:100%;width:${Math.round(v)}%;background:${c}"></i></span>`;
  return `<h3>Esperanza, animales y oficios raros</h3>
    <div class="dato">🕯 Esperanza ${barra(e.esperanza, '#9fdc7a')} <b>${Math.round(e.esperanza)}</b> · 🔥 Descontento ${barra(e.descontento, '#e0562a')} <b>${Math.round(e.descontento)}</b> <small>· esperanza ≥80: +3 % producción y oro; descontento ≥85 con poca esperanza: abandonos</small></div>
    <div class="dato">🦎 Bestias de trabajo <b>${ta.n}</b> (producción +${Math.round((ta.prod - 1) * 100)} %, comen ${ta.comidaPorMin.toFixed(1)}/min) <small>· domestica animales y construye establos o corrales</small></div>
    <div class="dato">🐾 Mascotas: <b>${ms.gatos}</b> gatos-lagarto (menos plagas) · <b>${ms.perros}</b> perros guardianes (menos robos)</div>
    <div class="dato">🧙 Profesiones raras (alquimistas, cartógrafos, domadores, relojeros): oro +${Math.round(bo.oro * 1000) / 10} % · producción +${Math.round(bo.prod * 1000) / 10} %</div>`;
}
function entCoa(eco: Economia): COA.Ent {
  const g = estado.emerg.fam.gente;
  return { poblacion: eco.poblacion, policia: EM.coberturaMedia(eco, 'comisaria'), era: E.eraDe(eco), oro: eco.rec.oro ?? 0, famososEsclavos: g.filter((p) => p.vivo && p.trato === 'esclavo').length, famososAmenazados: g.filter((p) => p.vivo && p.trato === 'amenazado').length };
}
function panelNeutrales() {
  const k = estado.emerg.neu; if (!k.visibles) return '';
  const filas = k.aldeas.slice(0, k.visibles).map((a) => {
    if (a.abandonada > 0) return `<div class="dato">🏚 <b>${a.nombre}</b> abandonada · vuelven colonos en ${Math.ceil(a.abandonada / 60)} min</div>`;
    const t = NEU.tributo(a);
    return `<div class="dato">${a.anexada ? '🏘' : '🛖'} <b>${a.nombre}</b> · ${a.pob} vecinos · lealtad <b>${Math.round(a.lealtad)}</b>/100${a.guardia > 0 ? ` · 🛡 guardia ${Math.ceil(a.guardia / 60)} min` : ''}${a.anexada ? ` · tributo +${t.oro.toFixed(1)} oro/min` : ''}
      <button class="mini" data-neu="ayudar:${a.id}">🎁 Ayudar</button> <button class="mini" data-neu="proteger:${a.id}">🛡 Proteger</button>${a.anexada ? '' : ` <button class="mini" data-neu="anexar:${a.id}">🏴 Anexionar</button>`}</div>`;
  }).join('');
  return `<h3>Pueblos libres</h3>${filas}<p class="nota">Ayudar: ${NEU.AYUDA.comida} comida + ${NEU.AYUDA.madera} madera. Proteger: ${NEU.GUARDIA.oro} oro (${NEU.GUARDIA.seg / 60} min sin que los bandidos les hagan daño). Anexionar: lealtad ${NEU.ANEXION.lealtad}+ y ${NEU.ANEXION.oro} oro, ${NEU.ANEXION.piedra} piedra, ${NEU.ANEXION.comida} comida; luego pagan tributo.</p>`;
}
function panelEducacion() {
  const k = estado.emerg.edu, e = eduEnt, d = EDU.demanda(e), cob = EDU.cobertura(k, e);
  const filas = EDU.NIVELES.map((n) => `<div class="dato">${EDU.NOMBRE[n]}: <b>${Math.floor(k.titulados[n])}</b> titulados${d[n] ? ` · piden <b>${d[n]}</b>` : ''}</div>`).join('');
  const falta = d.basico + d.medio + d.superior > 0 && cob < 1;
  return `<h3>Estudios</h3>${filas}<div class="dato">Oficios cubiertos: <b>${Math.round(cob * 100)} %</b>${falta ? ' · <b class="mal">faltan vecinos con estudios (rinden menos)</b>' : ''}</div>
    <p class="nota">La escuela forma estudios básicos, la academia medios y la universidad superiores (cada nivel necesita titulados del anterior). Bancos, fábricas, hospitales, laboratorios y otros oficios piden estudios: forma a tu gente antes de abrirlos.</p>`;
}
function panelAmbiente() {
  const h = estado.emerg.hig.valor, r = ruidoRes;
  return `<h3>Higiene y ruido</h3><div class="dato">🧼 Higiene <b>${Math.round(h)}</b>/100 (${AMB.etiquetaHigiene(h)})${h < 35 ? ' · <b class="mal">más enfermos</b>' : ''} · 🔊 Casas con ruido <b>${Math.round(r.frac * 100)} %</b>${r.animo < 0 ? ` (ánimo ${r.animo})` : ''}</div>
    <p class="nota">La higiene baja con la gente y sube con lavaderos, baños, fuentes, vertederos y hospicios. El ruido de fábricas, herrerías y tabernas molesta a las casas a menos de ${AMB.RADIO_RUIDO} casillas: sepáralas y pon parques y fuentes entre ellas.</p>`;
}
function panelFacciones() {
  const k = estado.emerg.fac, a = k.actual, rec = estado.eco.rec as unknown as Record<string, number>;
  const barra = (f: FAC.IdFac) => { const v = Math.round(k.favor[f]), d = FAC.DEF[f], b = FAC.bonoDe(k.favor[f]); return `<div class="dato">${d.icono} ${d.nombre} <b>${v}</b>/100 <small>${b > 0 ? '✔ ' + d.bueno : b < 0 ? '⚠ ' + d.malo : 'neutral'}</small></div>`; };
  const aud = a ? (() => { const d = FAC.DEF[a.fac], c = FAC.coste(a), txt = Object.entries(c).map(([r, v]) => `${v} ${r}`).join(', '), puede = Object.entries(c).every(([r, v]) => (rec[r] ?? 0) >= v);
    return `<div class="dato">📜 <b>Audiencia: ${d.nombre}</b> (${Math.ceil(a.queda)} s) — ${d.peticiones[a.i].texto}<br><button class="mini" data-aud="si" ${puede ? '' : 'disabled'}>✔ Conceder (${txt})</button> <button class="mini" data-aud="no">✖ Rechazar</button></div>`; })() : '<div class="dato">📜 Sin audiencias pendientes: cada pocos minutos una facción pedirá ser recibida.</div>';
  return `<h3>Salón del trono: facciones</h3>${aud}${FAC.FACS.map(barra).join('')}<p class="nota">Atender a una facción sube su favor (y baja un poco el de su rival). Con mucho favor dan bonos; con poco, problemas. Si no atiendes una audiencia a tiempo, se enfadan. Audiencias atendidas ${k.atendidas} · ignoradas ${k.ignoradas}.</p>`;
}
function panelFestival() {
  const f = estado.emerg.fes, est = estAhora() as FES.EstFes, info = FES.FESTIVALES[est], c = FES.coste(estado.eco.poblacion), ahora = Date.now(), ya = f.ultimaIdx === CL.indiceEstacion(ahora);
  const enc = FES.enCurso(f, ahora);
  return `<h3>Festivales</h3><div class="dato">${enc ? `${FES.FESTIVALES[f.tipo!].icono} <b>${FES.FESTIVALES[f.tipo!].nombre}</b> en marcha (${Math.ceil((f.fin - ahora) / 1000)} s): ánimo +${FES.FESTIVALES[f.tipo!].animo}, oro +${Math.round(FES.FESTIVALES[f.tipo!].oro * 100)} %` : `${info.icono} <b>${info.nombre}</b> · cuesta ${c.comida} comida y ${c.oro} oro`} · celebrados ${f.celebrados} <button class="mini" data-fes="1" ${enc || ya ? 'disabled' : ''}>🎉 ${ya && !enc ? 'Ya celebrado esta estación' : 'Celebrar'}</button></div>
    <p class="nota">${info.desc} Uno por estación; por la noche la ciudad se llena de confeti y luces de colores.</p>`;
}
function panelEscombros() {
  const l = estado.emerg.esc;
  if (!l.length) return '';
  const r = ESC.resumen(l), txt = Object.entries(r).map(([k, v]) => `${v} ${k}`).join(', ');
  return `<h3>Escombros</h3><div class="dato">🧱 ${l.length} montón${l.length > 1 ? 'es' : ''} de escombros (ánimo ${ESC.animo(l.length)}) · reciclables: <b>${txt || 'nada'}</b> <button class="mini" data-esc="todo">♻ Reciclar todos</button></div>
    <p class="nota">Tras un incendio quedan escombros. Reciclarlos devuelve parte de la piedra, madera y hierro del edificio; construir encima también los limpia.</p>`;
}
function panelLujos() {
  const k = estado.emerg.luj, eco = estado.eco, casasR = eco.edificios.filter((b) => b.tipo === 'casa' && E.activo(b)), ricas = casasR.filter((b) => CF.categoria(b) >= 3).length;
  const niv = nivEra(eco), nv: Record<LUJ.Lujo, number> = { vino: niv.bodega ?? 0, seda: niv.telar ?? 0, joyas: niv.joyeria ?? 0 };
  return `<h3>Lujos de la nobleza</h3>
    <div class="dato">${LUJ.LUJOS.map((l) => `${LUJ.INFO[l].icono} ${LUJ.INFO[l].nombre} <b>${Math.floor(k.stock[l])}</b>${k.falta[l] > 30 ? ' <b class="mal">¡faltan!</b>' : ''} <small>(${nv[l] > 0 ? 'taller ✓' : 'sin taller'})</small>`).join(' · ')}</div>
    <p class="nota">${ricas ? `Tienes ${ricas} casa${ricas > 1 ? 's' : ''} acomodada${ricas > 1 ? 's' : ''} o mansion${ricas > 1 ? 'es' : ''}: piden vino, seda y joyas (Bodega, Telar y Joyería, en Ocio). Contentos: más ánimo y oro; sin ellos, descontento.` : 'Aún no tienes casas acomodadas ni mansiones: los lujos no hacen falta. Cuando mejores tus casas, la nobleza pedirá vino, seda y joyas.'}</p>`;
}
function panelSitio() {
  const k = estado.emerg.sit;
  return `<h3>Defensa de la ciudad</h3>
    <div class="dato">${SIT.sitiada(k) ? '🏰 <b>¡Ciudad sitiada!</b>' : '🛡 Sin asedio'} · asedios sufridos ${k.sitios} · <button class="mini" data-sitio="racion">🍞 Racionamiento: <b>${k.racion ? 'ACTIVADO' : 'apagado'}</b></button></div>
    <p class="nota">Si una horda te rodea mucho rato, la gente pasa miedo y hambre. Se previene con muralla cerrada, 3 torres, cuerpo de guardia y despensas. El racionamiento gasta un 25 % menos de comida a cambio de ${SIT.costeRacion} de ánimo: actívalo antes de que lleguen.</p>`;
}
function panelCoaccion(eco: Economia) {
  const k = estado.emerg.coa, en = entCoa(eco), ahora = Date.now(), f = COA.efectos(k, en, ahora), fm = FAM.famosos(estado.emerg.fam);
  const tr = (p: typeof fm[number]) => `${esc(p.nombre)} ${esc(p.familia)} (${esc(p.oficio)}) ${p.trato ? `<b>[${p.trato}]</b>` : ''} <button class="mini" data-trato="${p.id}:esclavo">⛓ Esclavizar</button> <button class="mini" data-trato="${p.id}:amenazado">🗡 Amenazar</button> <button class="mini" data-trato="${p.id}:sobornado">💰 Sobornar</button> <button class="mini" data-trato="${p.id}:libre">🕊 Libre</button>`;
  return `<h3>Mano dura</h3>
    <div class="dato">⛓ Esclavos <b>${k.esclavos}</b>/${COA.maxEsclavos(en)} · rebeliones ${k.rebeliones} · liberados ${k.liberados} · efecto: producción +${Math.round((f.prod - 1) * 100)} %, oro +${Math.round(f.oro * 100)} %, descontento ${f.descontento >= 0 ? '+' : ''}${f.descontento.toFixed(1)}/min, ánimo ${f.animo}</div>
    <div class="dato"><button class="mini" data-coa="esclavizar">⛓ Esclavizar a 5 vecinos</button> <button class="mini" data-coa="liberar">🕊 Liberar a 5</button> <button class="mini" data-coa="amenazar">🗡 Amenazar a la plantilla (5 min)</button> <button class="mini" data-coa="sobornar">💰 Dádivas (${COA.costeSoborno(en)} oro)</button></div>
    <p class="nota">Esclavizar y amenazar dan producción pero crean descontento y rabia; sin policía los esclavos se rebelan. Las dádivas calman. ${k.amenazaFin > ahora ? 'Amenaza en curso.' : ''}</p>
    ${fm.length ? fm.slice(0, 8).map((p) => `<div class="dato"><small>${tr(p)}</small></div>`).join('') : '<p class="nota">Aún no hay vecinos famosos a quienes tratar.</p>'}`;
}
/** v0.99.88: datos de la ciudad para la justicia. */
function entJus(eco: Economia): JUS.Ent {
  const niv = nivEra(eco);
  return { niv, detenidos: estado.emerg.detenidos, crimen: estado.emerg.crimen, felicidad: E.felicidad(eco), policia: EM.coberturaMedia(eco, 'comisaria'), oro: eco.rec.oro ?? 0, era: E.eraDe(eco), poblacion: eco.poblacion };
}
function panelJusticia(eco: Economia) {
  return `<h3>Justicia, espías y el pueblo</h3>${JUS.filas(estado.emerg.jus, entJus(eco)).map((x) => `<div class="dato">${x}</div>`).join('')}`;
}
/** v0.99.95: niveles de edificios por tipo; los que mejoran con la era cuentan nivel × su valor de la era. */
const ESCALADOS = new Set<string>(['hospicio', 'vertedero', 'dique', 'cementerio', 'monumento', 'bodega', 'telar', 'joyeria', 'censo', 'aduana', 'refugio', 'puerta_ciudad', 'caldera', 'tuberias']);
function nivEra(eco: Economia): Record<string, number> {
  const niv: Record<string, number> = {}, era = E.eraDe(eco);
  for (const b of eco.edificios) if (E.activo(b)) niv[b.tipo] = (niv[b.tipo] ?? 0) + b.nivel * (ESCALADOS.has(b.tipo) ? ME.valorEra(b.tipo as Parameters<typeof ME.valorEra>[0], era) : 1);
  return niv;
}
/** v0.99.85: lo que las calamidades necesitan saber de la ciudad. */
function ciudadCal(eco: Economia): CAL.Ciudad {
  const niv = nivEra(eco);
  return { niv, poblacion: eco.poblacion, felicidad: E.felicidad(eco), crimen: estado.emerg.crimen, policia: EM.coberturaMedia(eco, 'comisaria'), oro: eco.rec.oro ?? 0, era: E.eraDe(eco), invierno: CL.estacionDe(Date.now()) === 'invierno', casas: eco.edificios.filter((b) => b.tipo === 'casa' && E.activo(b)).length, extraPlaga: ESP.protPlagaMascotas(entEsp(eco)) };
}
/** v0.99.85: panel de calamidades (Ciudadanos). */
function panelCalamidades(eco: Economia) {
  const f = CAL.filas(estado.emerg.cal, ciudadCal(eco), Date.now()), k = estado.emerg.cal;
  return `<h3>Calamidades (se pueden prevenir)</h3>${f.map((x) => `<div class="dato">${x.i} <b>${x.nombre}</b>: ${x.estado} <small>· ${x.prot}</small></div>`).join('')}<p class="nota">Evitadas gracias a tu previsión: <b>${k.evitadas}</b> · sufridas: <b>${k.sufridas}</b></p>`;
}
/** v1.9.7: casos de los detectives (panel de Ciudadanos). */
function paneldetectives(eco: Economia) {
  const det = estado.emerg.det, nd = EM.detectives(eco), ab = DT.abiertos(det), ahora = Date.now();
  const filas = ab.map((c) => `<div class="dato">${c.tipo === 'robo' ? '💰' : c.tipo === 'sabotaje' ? '🔧' : '🗡'} <b>${c.titulo}</b> · caso al <b>${Math.round(c.progreso)} %</b> · 🔍 ${c.pistas.filter((p) => p.hallada).length}/3 pistas · quedan ${Math.max(0, Math.ceil((c.limite - ahora) / 60000))} min · sospechoso: ${c.sospechoso}</div>`).join('');
  return `<h3>Detectives</h3><div class="dato">🕵 Detectives <b>${nd}</b> (de la Comisaría) · casos resueltos <b>${det.resueltos}</b> · sin resolver ${det.fallidos}</div>${filas || '<p class="nota">Sin casos abiertos. Si sube el crimen se abrirán: busca las 🔍 pistas con el Rey para resolverlos antes.</p>'}`;
}
function pintarCiudadania() {
  const so = estado.sociedad, eco = estado.eco, h = so.horario;
  const fel = E.felicidad(eco), cs = SO.causas(so, eco);
  { const pa = PT.animoExtra(estado.peticiones); if (pa) cs.push({ texto: pa > 0 ? 'Les cumpliste su petición' : 'No atendiste su petición', valor: pa }); }
  const firma = JSON.stringify([h, Math.round(estado.emerg.cal.basura / 5), Math.round(estado.emerg.cal.mendigos), estado.emerg.cal.evitadas, estado.emerg.jus.presos, estado.emerg.jus.espias, estado.emerg.jus.contrabando, estado.emerg.jus.peaje, estado.emerg.fam.hist[0] ?? '', estado.emerg.aco.ley, estado.emerg.coa.esclavos, estado.emerg.coa.amenazaFin > Date.now(), estado.emerg.fam.gente.filter((p) => p.trato).length, Math.round(estado.emerg.aco.tension / 5), Math.round(estado.emerg.esp.esperanza / 5), Math.round(estado.emerg.esp.descontento / 5), Math.floor(estado.emerg.aco.ceremoniaFin / 60000), Math.floor(Date.now() / 30000), PT.animoExtra(estado.peticiones), fel, so.fieles, so.ira, so.propia, so.disturbios > 0, Math.floor(eco.poblacion), estado.emerg.incendios.length, Math.round(estado.emerg.crimen), Math.round(estado.emerg.enfermos * 100), estado.emerg.detenidos]);
  if (firma === firmaCiu) return;
  if (firmaCiu && document.activeElement?.tagName === 'INPUT') return; // no borres lo que escribe
  firmaCiu = firma;
  const aviso = (document.getElementById('rel-nombre') as HTMLInputElement | null)?.value ?? '';
  const prob = SO.probRevuelta(fel, eco.edificios.filter((b) => (b.tipo === 'cuartel' || b.tipo === 'torre') && b.obra <= 0).length);
  const hs = VD.horasDe(h), ahora = Math.floor(CL.horaDe(Date.now()));
  const rejilla = `<div class="horario">${hs.map((f, i) => `<button class="hora${i === ahora ? ' ahora' : ''}" data-hora="${i}" style="background:${VD.COLOR_FASE[f]}" title="${i} h · ${VD.NOMBRE_FASE[f]}">${i}</button>`).join('')}</div>
    <div class="pinceles">${VD.FASES.map((f) => `<button class="mini${f === pincelHora ? ' primario' : ''}" data-pincel="${f}"><i style="background:${VD.COLOR_FASE[f]}"></i>${VD.NOMBRE_FASE[f]} <b>${VD.cuenta(h, f)} h</b></button>`).join('')}</div>
    <div class="pinceles">Plantillas: ${Object.entries(VD.PLANTILLAS).map(([k, p]) => `<button class="mini" data-plantilla="${k}">${p.nombre}</button>`).join('')}</div>`;
  const rels = SO.religiones(so).filter((r) => SO.fe(so, r.id) > 0.005).map((r) => `<div class="carta"><div class="quien"><b>${esc(r.nombre)}</b> ${r.propia ? '(tuya)' : ''} · <b>${Math.round(SO.fe(so, r.id) * 100)} %</b> de los vecinos${so.ira[r.id] ? ` · <span class="neg">enfado ${Math.round(so.ira[r.id])}</span>` : ''}</div><p class="nota">${r.dogmas.map((d) => `<span title="${esc(SO.DOGMAS[d].desc)}">${SO.DOGMAS[d].nombre}</span>`).join(' · ')}</p></div>`).join('');
  const fundar = so.propia ? '' : `<h3>Fundar tu religión</h3><p class="nota">Necesitas un Templo. Elige de 0 a ${SO.MAX_DOGMAS} dogmas: según la combinación vendrán unos dioses u otros (sin dogmas, Áxion, el dios del Cientifismo). Tus vecinos la irán siguiendo con tus templos y puede enfrentarse a otros credos.</p>
    <input id="rel-nombre" maxlength="28" placeholder="Nombre de tu religión" value="${esc(aviso)}">
    <div>${(Object.keys(NOMBRE_CAT) as DG.Cat[]).map((cat) => `<details><summary class="nota"><b>${NOMBRE_CAT[cat]}</b></summary>${SO.IDS_DOGMAS.filter((d) => SO.DOGMAS[d].cat === cat).map((d) => `<label class="nota" style="display:block"><input type="checkbox" data-dogma="${d}"> <b>${SO.DOGMAS[d].nombre}</b> — ${esc(SO.DOGMAS[d].desc)}</label>`).join('')}</details>`).join('')}</div>
    <div id="prev-dioses" class="nota"></div><button class="mini primario" data-fundar="1">Fundar religión</button>`;
  $('ciudadania-cuerpo').innerHTML = `<h3>Ánimo de la ciudad: ${fel >= 70 ? '😊' : fel >= 45 ? '😐' : fel >= 25 ? '😠' : '🔥'} ${fel} %</h3>
    <div class="barra-animo"><i style="width:${fel}%"></i></div>
    <p class="nota">${so.disturbios > 0 ? '🔥 ¡Disturbios en curso! ' : ''}Riesgo de revuelta: <b>${Math.round(prob * 100)} % por minuto</b>${prob ? ' (suben con el descontento; cuarteles y torres lo reducen)' : ' — están tranquilos'}. Revueltas sufridas: ${so.revueltas}. Agua para <b>${SO.capacidadAgua(eco)}</b> vecinos.</p>
    ${cs.map((x) => `<div class="dato" style="color:${x.valor < 0 ? '#ff8a70' : '#9fdc7a'}">${x.valor > 0 ? '+' : ''}${x.valor} · ${esc(x.texto)}</div>`).join('') || '<p class="nota">Nada que destacar.</p>'}
    <p class="nota">Edificios que alegran: plaza, fuente, parque, templo, taberna, baños, reloj. Y que no pasen hambre.</p>
    <h3>Seguridad y salud</h3>
    <div class="dato">🔥 Incendios activos <b>${estado.emerg.incendios.length}</b> · edificios quemados ${estado.emerg.quemados} · 🚒 potencia de bomberos <b>${EM.potencia(eco, 'bomberos').toFixed(1)}</b></div>
    <div class="dato">🦹 Delincuencia <b>${Math.round(estado.emerg.crimen)} %</b> (${EM.delincuentes(estado.emerg, eco.poblacion)} delincuentes) · robado ${Math.round(estado.emerg.robado)} oro · 👮 policía <b>${EM.potencia(eco, 'comisaria').toFixed(1)}</b> · detenidos ${estado.emerg.detenidos}</div>
    <div class="dato">🤒 Enfermos <b>${Math.round(estado.emerg.enfermos * 100)} %</b> · 🏥 hospitales <b>${EM.potencia(eco, 'hospital').toFixed(1)}</b></div>
    ${paneldetectives(eco)}
    ${panelJusticia(eco)}
    ${panelFamilias()}
    ${panelAcogida(eco)}
    ${panelEsperanza(eco)}
    ${panelNeutrales()}
    ${panelEducacion()}
    ${panelAmbiente()}
    ${panelFacciones()}
    ${panelFestival()}
    ${panelEscombros()}
    ${panelLujos()}
    ${panelSitio()}
    ${panelCoaccion(eco)}
    ${panelCalamidades(eco)}
    ${panelVida(eco)}
    <div class="dato">📍 Casas bien atendidas: 🚒 <b>${Math.round(EM.atendidas(eco, 'bomberos') * 100)} %</b> · 👮 <b>${Math.round(EM.atendidas(eco, 'comisaria') * 100)} %</b> · 🏥 <b>${Math.round(EM.atendidas(eco, 'hospital') * 100)} %</b></div>
    <div class="dato">⏱ Llegada media a las casas: 🚒 <b>${(t => (isFinite(t) ? Math.round(t) + ' s' : '—'))(EM.tiempoMedio(eco, 'bomberos'))}</b> · 👮 <b>${(t => (isFinite(t) ? Math.round(t) + ' s' : '—'))(EM.tiempoMedio(eco, 'comisaria'))}</b> · 🏥 <b>${(t => (isFinite(t) ? Math.round(t) + ' s' : '—'))(EM.tiempoMedio(eco, 'hospital'))}</b></div>
    <p class="nota">Construye Parque de bomberos, Comisaría y Hospital (menú «Emergencias»): cada uno mejora con la era. Cada servicio tiene un RADIO DE EFICACIA: con toda su fuerza hasta la mitad, cada vez menos hasta el borde y casi nada más allá; las casas lejanas necesitan otro servicio cerca. Las CENTRALES (Central de bomberos, Jefatura de policía, Hospital general) llegan el doble de lejos y tienen muchos más agentes.</p>
    <h3>Horarios</h3>
    ${rejilla}
    <div class="dato">⚒ Trabajo <b>${VD.horasTrabajo(h)} h</b> → producción <b>×${SO.factorTrabajo(so).toFixed(2)}</b></div>
    <p class="nota">Elige una actividad y toca (o arrastra por) las horas para pintarlas. <b>Dormir</b>: en casa, mejor de un tirón y al menos 7 h. <b>Comida</b>: comen en casa; sin ninguna hora de comida se enfadan. <b>Ocio</b>: fiesta en la plaza, taberna o templo (da oro; al menos 2 h). <b>Trabajo</b>: más horas = más producción, pero más de 14 h los agota.</p>
    <h3>Religiones</h3>${rels || '<p class="nota">Tus vecinos aún no siguen ninguna religión. Trata con otros imperios (regalos, comercio, alianzas) o funda la tuya.</p>'}
    <p class="nota">Sin religión: ${Math.round(SO.sinReligion(so) * 100)} %</p>${fundar}`;
}
$('b-cerrar-ciudadania').onclick = cerrarCiudadania;
$('b-ciudadania').onclick = abrirCiudadania;
$('dlg-ciudadania').addEventListener('pointerdown', (e) => { const t = e.target as HTMLElement; if (!t.closest('[data-hora]')) return; e.preventDefault(); pintandoHoras = true; pintarCasillaHora(t); });
$('dlg-ciudadania').addEventListener('pointermove', (e) => { if (pintandoHoras) pintarCasillaHora(document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null); });
window.addEventListener('pointerup', () => { if (!pintandoHoras) return; pintandoHoras = false; pintarCiudadania(); guardar(); });
$('dlg-ciudadania').addEventListener('click', (e) => {
  const t = e.target as HTMLElement, so = estado.sociedad;
  { const ab = t.closest<HTMLElement>('[data-aud]');
    if (ab) { const r = FAC.resolver(estado.emerg.fac, ab.dataset.aud === 'si', estado.eco.rec as unknown as Record<string, number>); if (r.ok && r.gasto) for (const [rr, v] of Object.entries(r.gasto)) estado.eco.rec[rr as Recurso] -= v; avisar(r.aviso, r.ok ? 'bien' : 'mal'); guardar(); firmaCiu = ''; pintarCiudadania(); return; } }
  if (t.closest('[data-neu]')) { const [acc, id] = (t.closest('[data-neu]') as HTMLElement).dataset.neu!.split(':'), a = estado.emerg.neu.aldeas[+id], rec = estado.eco.rec; const r = acc === 'ayudar' ? NEU.ayudar(a, rec) : acc === 'proteger' ? NEU.proteger(a, rec) : NEU.anexionar(a, rec); if (r.ok && r.coste) { for (const kk of Object.keys(r.coste) as (keyof NEU.Rec)[]) rec[kk] -= r.coste[kk] ?? 0; A.sonar('objetivo', 0.6); } avisar(r.aviso, r.ok ? 'bien' : 'mal'); guardar(); firmaCiu = ''; pintarCiudadania(); return; }
  if (t.closest('[data-fes]')) { const est = estAhora() as FES.EstFes, r = FES.celebrar(estado.emerg.fes, est, CL.indiceEstacion(Date.now()), Date.now(), { comida: estado.eco.rec.comida, oro: estado.eco.rec.oro }, estado.eco.poblacion); if (r.ok && r.coste) { estado.eco.rec.comida -= r.coste.comida; estado.eco.rec.oro -= r.coste.oro; A.sonar('objetivo', 0.6); } avisar(r.aviso, r.ok ? 'bien' : 'mal'); guardar(); firmaCiu = ''; pintarCiudadania(); return; }
  if (t.closest('[data-esc]')) { const rec = ESC.reciclarTodo(estado.emerg.esc); for (const [r, v] of Object.entries(rec)) estado.eco.rec[r as Recurso] += v; avisar(`♻ Reciclas los escombros: ${Object.entries(rec).map(([r, v]) => `${v} ${r}`).join(', ') || 'nada'}.`, 'bien'); A.sonar('obra'); guardar(); firmaCiu = ''; pintarCiudadania(); return; }
  if (t.closest('[data-sitio]')) { const k = estado.emerg.sit; k.racion = !k.racion; avisar(k.racion ? '🍞 Racionamiento activado.' : 'Racionamiento terminado.', 'bien'); guardar(); firmaCiu = ''; pintarCiudadania(); return; }
  const cb = t.closest<HTMLElement>('[data-coa]');
  if (cb) {
    const k = estado.emerg.coa, en = entCoa(estado.eco), a = cb.dataset.coa, ahora = Date.now();
    const r = a === 'esclavizar' ? COA.esclavizar(k, en) : a === 'liberar' ? COA.liberar(k) : a === 'amenazar' ? COA.amenazar(k, en, ahora) : COA.sobornar(k, en, ahora);
    if (a === 'sobornar' && r.ok) estado.eco.rec.oro = Math.max(0, estado.eco.rec.oro - COA.costeSoborno(en));
    avisar(r.aviso, r.ok && a !== 'esclavizar' && a !== 'amenazar' ? 'bien' : 'mal'); guardar(); firmaCiu = ''; pintarCiudadania(); return;
  }
  const tb = t.closest<HTMLElement>('[data-trato]');
  if (tb) {
    const [id, tp] = tb.dataset.trato!.split(':'), p = estado.emerg.fam.gente.find((q) => q.id === Number(id));
    if (p) { p.trato = tp === 'libre' ? undefined : (tp as COA.Trato); avisar(tp === 'esclavo' ? `⛓ Esclavizas a ${p.nombre} ${p.familia}: trabaja el doble, pero sus vecinos no lo olvidan.` : tp === 'amenazado' ? `🗡 Amenazas a ${p.nombre} ${p.familia}: trabaja por miedo.` : tp === 'sobornado' ? `💰 ${p.nombre} ${p.familia} recibe regalos: te lo agradece.` : `🕊 ${p.nombre} ${p.familia} vuelve a ser libre.`, tp === 'libre' || tp === 'sobornado' ? 'bien' : 'mal'); guardar(); firmaCiu = ''; pintarCiudadania(); }
    return;
  }
  const pj = t.closest<HTMLElement>('[data-peaje]');
  if (pj) { estado.emerg.jus.peaje = Number(pj.dataset.peaje) || 0; firmaCiu = ''; guardar(); pintarCiudadania(); return; }
  const ly = t.closest<HTMLElement>('[data-ley]');
  if (ly) { estado.emerg.aco.ley = ly.dataset.ley as ACO.Ley; firmaCiu = ''; guardar(); pintarCiudadania(); return; }
  if (t.closest('[data-ceremonia]')) {
    const c = ACO.celebrar(estado.emerg.aco, estado.eco.rec.oro ?? 0, E.eraDe(estado.eco), Date.now());
    if (c.ok) { estado.eco.rec.oro -= c.coste; A.sonar('terminado', 0.8, 400); guardar(); }
    avisar(c.aviso, c.ok ? 'bien' : 'mal'); firmaCiu = ''; pintarCiudadania(); return;
  }
  const pc = t.closest<HTMLElement>('[data-pincel]');
  if (pc) { pincelHora = pc.dataset.pincel as VD.Fase; firmaCiu = ''; pintarCiudadania(); return; }
  const pl = t.closest<HTMLElement>('[data-plantilla]');
  if (pl) { const hs = VD.PLANTILLAS[pl.dataset.plantilla!].horas; hs.forEach((f, i) => VD.pintarHora(so.horario, i, f)); firmaCiu = ''; pintarCiudadania(); guardar(); A.sonar('menu-abrir'); return; }
  if (t.closest('[data-fundar]')) {
    const nombre = (document.getElementById('rel-nombre') as HTMLInputElement).value;
    const dog = [...document.querySelectorAll<HTMLInputElement>('[data-dogma]:checked')].map((x) => x.dataset.dogma as SO.Dogma);
    const no = SO.fundar(so, nombre, dog, estado.eco);
    if (no) return avisar(no, 'mal');
    A.sonar('victoria'); avisar(`✨ Has fundado ${so.propia!.nombre}.`, 'bien'); firmaCiu = ''; pintarCiudadania(); guardar();
  }
});

// ---------------- v1.4: yacimientos y minería ----------------
let yacCache: MN.Yacimiento[] = [], yacT = 0, yacConocidosN = -1, yacConocidos: MN.Yacimiento[] = [];
/** Yacimientos a la vista (o, con `rey`, cerca del Rey). */
function yacimientosVisibles(rey = false): MN.Yacimiento[] {
  const ahora = performance.now();
  if (!rey && ahora - yacT < 300) return yacCache;
  if (rey) { const r = estado.rey; return MN.yacimientosEn(r.x - 14, r.y - 14, r.x + 14, r.y + 14, M.tipoEn); }
  yacT = ahora;
  const w = cam.W / 2 / cam.s + 2, h = cam.H / 2 / cam.s + 2;
  yacCache = cam.s >= 3 && w < 400 ? MN.yacimientosEn(cam.x - w, cam.y - h, cam.x + w, cam.y + h, M.tipoEn) : [];
  return yacCache;
}
function yacimientosConocidos(): MN.Yacimiento[] {
  const n = Object.keys(estado.descubierto).filter((k) => k.startsWith('y:')).length;
  if (n !== yacConocidosN) {
    yacConocidosN = n;
    yacConocidos = Object.keys(estado.descubierto).filter((k) => k.startsWith('y:')).map((k) => MN.yacimientoPorClave(k, M.tipoEn)).filter((y): y is MN.Yacimiento => !!y);
  }
  return yacConocidos;
}
function yacSprite(kind: MN.KindMina) { return spriteMineral(kind); } // v0.99.23: dibujo propio de cada mineral
function dibujarYacimiento(y: MN.Yacimiento) {
  const sab = DS.sabe(estado.descubierto, y.clave);
  const [sx, sy] = aPantalla(cam, y.x + 0.5, y.y + 1), s = cam.s;
  if (sx < -s || sy < -s || sx > cam.W + s || sy > cam.H + s) return;
  const agot = MN.quedan(estado.minas, y) <= 0;
  if (!sab) return; // sin descubrir no se ve
  ctx.globalAlpha = agot ? 0.45 : 1;
  ctx.drawImage(yacSprite(y.kind), Math.round(sx - s * 0.6), Math.round(sy - s * 1.1), Math.round(s * 1.2), Math.round(s * 1.2));
  ctx.globalAlpha = 1;
}
/** Yacimiento descubierto y libre junto a la casilla (x, y); o un motivo de error. */
function vetaPara(x: number, y: number): MN.Yacimiento | string {
  const ys = MN.yacimientosEn(x - 5, y - 5, x + 6, y + 6, M.tipoEn).filter((q) => Math.hypot(q.x - (x + 1), q.y - (y + 1)) <= 3.8);
  if (!ys.length) return 'Una mina de extracción se construye junto a un yacimiento (a menos de 3 casillas).';
  const c = estado.ciudad;
  if (c && Math.hypot(x - c.x, y - c.y) > 400) return 'Demasiado lejos de tu ciudad (máx. 400 casillas).';
  const q = ys.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (!DS.sabe(estado.descubierto, q.clave)) return 'Aún no has descubierto ese yacimiento: acércate con el Rey.';
  if (MN.quedan(estado.minas, q) <= 0) return 'Ese yacimiento está agotado.';
  if (c && Math.hypot(x + 1 - c.x, y + 1 - c.y) > c.radio - 0.5) {
    const rc = radioColonia(), col = estado.eco.edificios.find((b) => b.tipo === 'colonia' && b.obra <= 0 && Math.hypot(x + 1 - (b.x + 1), y + 1 - (b.y + 1)) <= rc);
    if (!col) return 'Fuera de tu territorio hace falta una Colonia (un mini pueblo) cuyo territorio cubra la mina. Funda una junto al yacimiento.';
    if (!MN.coloniaAsentada(estado.eco.edificios, col, rc)) return `Esa colonia aún no es un pueblo: necesita al menos ${MN.MIN_CASAS_COLONIA} casas dentro de su territorio.`;
  }
  if (!estado.equipo.vistos?.[q.kind]) return `Antes de automatizarla, extrae tú mismo ${MI.MINERALES[q.kind].nombre.toLowerCase()} con tu pico (tecla E junto al yacimiento).`;
  if (estado.eco.edificios.some((b) => b.yac?.clave === q.clave)) return 'Ya hay una mina en ese yacimiento.';
  return q;
}
