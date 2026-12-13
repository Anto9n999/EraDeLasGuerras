/** v1.5.2: tutorial guiado. Un paso cada vez, señalando el botón o menú concreto; se avanza solo al hacer lo pedido.
 *  Primero el núcleo (mover, fundar, construir, trabajadores…) y luego una mini-introducción a cada menú cuando se desbloquea. Sin DOM. */
import type { IdPieza } from './desbloqueos';

export interface CtxTut {
  movido: number; eligiendo: boolean; ciudad: boolean; menuConstruir: boolean; dlgFundar: boolean; colocando: string | null;
  tiene: Record<string, boolean>; panelAbierto: boolean; asignados: boolean; dialogos: Record<string, boolean>; caminos: boolean; modoAerea: boolean;
  piezas: Record<string, 1>; movil: boolean;
}
export interface PasoTut { id: string; titulo: string; texto: (movil: boolean) => string; foco?: (c: CtxTut) => string | null; manual?: boolean; hecho: (c: CtxTut) => boolean }
export interface EstadoTut { paso: number; saltado: boolean; vistos: Record<string, 1> }
export const nuevoTut = (): EstadoTut => ({ paso: 0, saltado: false, vistos: {} });

const t = (movil: boolean, tactil: string, pc: string) => (movil ? tactil : pc);
const edif = (tipo: string) => (c: CtxTut) => (c.menuConstruir ? `[data-ed="${tipo}"]` : '#b-construir');

export const NUCLEO: PasoTut[] = [
  { id: 'mover', titulo: 'Mueve a tu Rey', texto: (m) => t(m, 'Arrastra el círculo de la izquierda (joystick) para caminar. Tu Rey eres tú.', 'Usa W A S D o las flechas para caminar. Tu Rey eres tú.'), hecho: (c) => c.movido >= 5 || c.ciudad },
  { id: 'elegir', titulo: 'Elige dónde vivir', texto: () => 'Toca «Elegir sitio»: el juego te marca los mejores terrenos de alrededor. Busca llanos con bosque y agua cerca.', foco: () => '#b-elegir', hecho: (c) => c.eligiendo || c.ciudad },
  { id: 'fundar', titulo: 'Funda tu ciudad', texto: (m) => t(m, 'Colócate en un buen sitio y toca «Fundar ciudad». Después pon un nombre y confirma.', 'Colócate en un buen sitio y pulsa «Fundar ciudad» (o F). Después pon un nombre y confirma.'), foco: (c) => (c.dlgFundar ? '#b-confirmar' : '#b-fundar'), hecho: (c) => c.ciudad },
  { id: 'recursos', titulo: 'Tus recursos', texto: () => 'Aquí arriba ves lo que tienes: madera, piedra, comida, oro… y cuánto ganas por minuto. ¡Verde es bueno, rojo es que pierdes!', foco: () => '#recursos', manual: true, hecho: () => false },
  { id: 'construir', titulo: 'Abre el menú de construir', texto: () => 'Toca «Construir»: ahí están todos los edificios que puedes levantar.', foco: () => '#b-construir', hecho: (c) => c.menuConstruir || c.tiene.casa },
  { id: 'casa', titulo: 'Elige la Casa', texto: () => 'Las casas dan hogar a tus ciudadanos y pagan impuestos. Toca la Casa.', foco: edif('casa'), hecho: (c) => c.colocando === 'casa' || c.tiene.casa },
  { id: 'colocar', titulo: 'Colócala', texto: (m) => t(m, 'Toca un sitio libre dentro del círculo dorado (tu territorio) para construirla.', 'Haz clic en un sitio libre dentro del círculo dorado (tu territorio) para construirla.'), hecho: (c) => c.tiene.casa },
  { id: 'panel', titulo: 'Mira un edificio', texto: (m) => t(m, 'Toca tu castillo o tu casa: se abre su panel con datos, mejoras y trabajadores.', 'Haz clic en tu castillo o tu casa: se abre su panel con datos, mejoras y trabajadores.'), hecho: (c) => c.panelAbierto },
  { id: 'granja', titulo: 'Da de comer a tu gente', texto: () => 'Construye una Granja en pradera o sabana (el % verde del edificio es su rendimiento). Menú Construir → Granja.', foco: edif('granja'), hecho: (c) => c.tiene.granja },
  { id: 'trabajadores', titulo: 'Asigna trabajadores', texto: (m) => t(m, 'Los edificios no producen sin trabajadores. Toca la granja y usa «+», o en el castillo «Repartir solos».', 'Los edificios no producen sin trabajadores. Haz clic en la granja y usa «+», o en el castillo «Repartir solos».'), foco: (c) => (c.panelAbierto ? '#panel-ed' : null), hecho: (c) => c.asignados },
  { id: 'aserradero', titulo: 'Consigue madera', texto: () => 'La madera se gasta rápido. Construye un Aserradero junto a un bosque.', foco: edif('aserradero'), hecho: (c) => c.tiene.aserradero },
  { id: 'fin', titulo: '¡Ya sabes lo básico!', texto: () => 'Irán apareciendo más menús (con la etiqueta NUEVO) y te los explicaré uno a uno. Sigue el objetivo 🎯 para saber qué hacer después.', manual: true, hecho: () => false },
];

/** Introducciones a cada menú, cuando se desbloquea (después del núcleo). */
export const INTROS: Partial<Record<IdPieza, PasoTut>> = {
  vista: { id: 'vista', titulo: 'Cámara libre', texto: () => 'Mira tu ciudad desde arriba para construir y organizar la defensa. Tócalo para probar (vuelve a tocarlo para regresar al Rey).', foco: () => '#b-vista', hecho: (c) => c.modoAerea },
  caminos: { id: 'caminos', titulo: 'Caminos', texto: () => 'Los edificios unidos por caminos al castillo rinden más. Tócalo y arrastra para pintar uno.', foco: () => '#b-caminos', hecho: (c) => c.caminos },
  mochila: { id: 'mochila', titulo: 'Tu Mochila', texto: () => 'Aquí guardas plantas, pociones, minerales y picos. Ábrela para echar un vistazo.', foco: () => '#b-mochila', hecho: (c) => !!c.dialogos.mochila },
  ciudadanos: { id: 'ciudadanos', titulo: 'Tus ciudadanos', texto: () => 'Su ánimo, horarios y religión. Si están descontentos habrá revueltas: ábrelo y míralo.', foco: () => '#b-ciudadania', hecho: (c) => !!c.dialogos.ciudadanos },
  rey: { id: 'rey', titulo: 'Tu Rey', texto: () => 'Nivel, equipo, héroes y linaje de tu Rey. Ábrelo para equiparle.', foco: () => '#b-corona', hecho: (c) => !!c.dialogos.rey },
  imperios: { id: 'imperios', titulo: 'Imperios', texto: () => 'Los imperios que has descubierto: sus ofertas, su religión y cómo tratarlos. Ábrelo.', foco: () => '#b-imperios', hecho: (c) => !!c.dialogos.imperios },
};
export const ORDEN_INTROS: IdPieza[] = ['vista', 'caminos', 'mochila', 'ciudadanos', 'rey', 'imperios'];

/** Paso que toca enseñar ahora (o null si no hay ninguno). */
export function actual(e: EstadoTut, c: CtxTut): PasoTut | null {
  if (e.saltado) return null;
  if (e.paso < NUCLEO.length) return NUCLEO[e.paso];
  for (const i of ORDEN_INTROS) if (c.piezas[i] && !e.vistos[i] && INTROS[i]) return INTROS[i]!;
  return null;
}
/** Avanza todos los pasos ya cumplidos. Devuelve true si algo cambió. */
export function avanzar(e: EstadoTut, c: CtxTut): boolean {
  let cambio = false;
  for (let n = 0; n < 20; n++) {
    const p = actual(e, c);
    if (!p || p.manual || !p.hecho(c)) break;
    siguiente(e, p); cambio = true;
  }
  return cambio;
}
export function siguiente(e: EstadoTut, p: PasoTut | null = null) {
  if (e.paso < NUCLEO.length) { e.paso++; return; }
  if (p) e.vistos[p.id] = 1;
}
export const saltar = (e: EstadoTut) => { e.saltado = true; };
export const repetir = (e: EstadoTut) => { e.saltado = false; e.paso = 0; e.vistos = {}; };
export const nucleoTerminado = (e: EstadoTut) => e.paso >= NUCLEO.length;
