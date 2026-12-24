/** v1.5.2: tutorial guiado. Un paso cada vez, señalando el botón o menú concreto; se avanza solo al hacer lo pedido.
 *  Primero el núcleo (mover, fundar, construir, trabajadores…) y luego una mini-introducción a cada menú cuando se desbloquea. Sin DOM. */
import type { IdPieza } from './desbloqueos';

export interface CtxTut {
  movido: number; eligiendo: boolean; ciudad: boolean; menuConstruir: boolean; dlgFundar: boolean; colocando: string | null;
  tiene: Record<string, boolean>; panelAbierto: boolean; /** paso en el que ya se ha abierto el panel que pide y se ha vuelto a cerrar */ panelVisto: string | null; dialogos: Record<string, boolean>; caminos: boolean; modoAerea: boolean;
  /** v0.99.7: hay al menos una calle unida al castillo */ calle: boolean; /** v0.99.436: hay calles, pero ninguna llega */ suelta?: boolean; /** v0.99.435: la granja aún está en obras */ granjaEnObras?: boolean;
  /** v0.99.442: hay aserradero, pero sin un solo árbol: 'elegir' (con su barra abierta), 'plantar' (casillas vacías) o 'cerrada' */ sinArboles?: 'elegir' | 'plantar' | 'cerrada' | null;
  piezas: Record<string, 1>; movil: boolean;
}
export interface PasoTut { id: string; titulo: string; texto: (movil: boolean, c?: CtxTut) => string; /** se trabaja sobre el mapa: ni se oscurece ni se tapa */ mapa?: (c: CtxTut) => boolean; foco?: (c: CtxTut) => string | null; manual?: boolean; /** avanza solo, pero también se puede pasar con «Entendido» */ entendido?: (c: CtxTut) => boolean; hecho: (c: CtxTut) => boolean }
export interface EstadoTut { paso: number; saltado: boolean; vistos: Record<string, 1> }
export const nuevoTut = (): EstadoTut => ({ paso: 0, saltado: false, vistos: {} });

const t = (movil: boolean, tactil: string, pc: string) => (movil ? tactil : pc);
const edif = (tipo: string) => () => `[data-ed="${tipo}"]`; // si la tira está cerrada, se señala su categoría en la barra

/** v0.99.436: ya elegido el edificio, toca pulsar en el mapa: ni velo ni volver a señalar su botón (pulsarlo otra vez lo cancela) */
const elegido = (tipo: string) => (c: CtxTut) => c.colocando === tipo;
const ponlo = (m: boolean) => t(m, 'Toca un sitio libre pegado a tu calle y confirma con ✔.', 'Haz clic en un sitio libre pegado a tu calle.');
const darArboles = (m: boolean, q: 'elegir' | 'plantar' | 'cerrada') => q === 'elegir' ? `Ahora dale árboles, que sin ellos no hay madera. Pulsa «Llenar solo», o ${m ? 'toca' : 'haz clic en'} las casillas verdes de su lado.` : q === 'plantar' ? 'Esas casillas están vacías: pulsa «Plantar». Los brotes crecen, los leñadores los cortan y los vuelven a plantar.' : `A tu aserradero le faltan árboles: ${m ? 'tócalo' : 'haz clic en él'} y pulsa «Elegir parcelas de árboles».`;
export const NUCLEO: PasoTut[] = [
  { id: 'mover', titulo: 'Mira el mundo', texto: (m) => t(m, 'Aún no tienes Rey: primero eliges dónde vivirá. Arrastra el mapa con el dedo (o el joystick) y pellizca para el zoom.', 'Aún no tienes Rey: primero eliges dónde vivirá. Mueve la cámara con W A S D (o arrastrando) y usa la rueda para el zoom.'), hecho: (c) => c.movido >= 5 || c.ciudad },
  { id: 'elegir', titulo: 'Elige dónde vivir', texto: () => 'Toca «Elegir sitio». Busca un llano con bosque, piedra y agua cerca: tu castillo no se podrá mover después.', foco: () => '#b-elegir', hecho: (c) => c.eligiendo || c.ciudad },
  { id: 'fundar', titulo: 'Coloca tu castillo', texto: (m, c) => c?.dlgFundar ? 'Escribe el nombre de tu ciudad y pulsa «Fundar aquí». Con «Cancelar» vuelves a elegir el sitio.' : t(m, 'Toca dentro del marco verde: lo rojo no vale. Toca otro sitio para moverlo y ↻ para girarlo: la flecha es la puerta. Pulsa el ✔ verde para confirmar. Después pon un nombre.', 'Haz clic dentro del marco verde: lo rojo no vale. Haz clic en otro sitio para moverlo y pulsa R o ↻ para girarlo: la flecha es la puerta. Pulsa el ✔ (o Enter) para confirmar. Después pon un nombre.'), mapa: (c) => !c.dlgFundar, foco: (c) => (c.dlgFundar ? '#dlg-fundar .caja' : '#colocar-castillo'), hecho: (c) => c.ciudad },
  { id: 'recursos', titulo: 'Tus recursos', texto: () => 'Arriba ves lo que tienes: comida, madera, piedra y oro, y cuánto ganas por minuto. La rayita se llena cuando el almacén está a tope. ¡Verde es bueno, rojo es que pierdes!', foco: () => '#recursos', manual: true, hecho: () => false },
  { id: 'calle', titulo: 'Haz una calle', texto: (m, c) => c?.suelta && !c.calle ? 'Esa calle no llega al castillo: arrastra desde la calle hasta tocar la pared del castillo y pulsa ✔ Construir.' : t(m, 'Todo edificio tiene que tocar una calle que llegue al castillo. Toca «Calles» y arrastra el dedo desde la puerta del castillo (la flecha te dice dónde está): verás la línea en verde. Luego toca ✔ Construir.', 'Todo edificio tiene que tocar una calle que llegue al castillo. Pulsa «Calles» y arrastra desde la puerta del castillo (la flecha te dice dónde está): verás la línea en verde. Luego pulsa ✔ Construir (o Enter).'), mapa: (c) => c.caminos, foco: (c) => (c.caminos ? '#bt-plan' : '#b-caminos'), hecho: (c) => c.calle || c.tiene.casa },
  { id: 'construir', titulo: 'Las categorías de construir', texto: () => 'En la barra de abajo está todo lo que se construye, por categorías. Toca «Ciudad»: se abre una tira con sus edificios.', foco: () => '#b-construir', hecho: (c) => c.menuConstruir || c.tiene.casa },
  { id: 'casa', titulo: 'Elige la Casa', texto: () => 'En cada casa vive una familia: 2 adultos y 2 niños. Cuando los hijos se hacen mayores, piden casa propia. Toca la Casa.', foco: edif('casa'), hecho: (c) => c.colocando === 'casa' || c.tiene.casa },
  { id: 'colocar', titulo: 'Colócala', texto: (m) => t(m, 'Toca un sitio libre pegado a tu calle, dentro del círculo dorado (tu territorio).', 'Haz clic en un sitio libre pegado a tu calle, dentro del círculo dorado (tu territorio).'), hecho: (c) => c.tiene.casa },
  { id: 'panel', titulo: 'Mira un edificio', texto: (m, c) => c?.panelAbierto ? 'Aquí ves sus datos, sus mejoras y quién trabaja en él. Míralo con calma: cuando acabes, cierra el panel o pulsa «Entendido».' : t(m, 'Toca tu castillo o tu casa: se abre su panel con datos, mejoras y trabajadores.', 'Haz clic en tu castillo o tu casa: se abre su panel con datos, mejoras y trabajadores.'), foco: (c) => (c.panelAbierto && !c.movil ? '#panel-ed' : null), entendido: (c) => c.panelAbierto, hecho: (c) => c.panelVisto === 'panel' },
  { id: 'granja', titulo: 'Da de comer a tu gente', texto: (m, c) => c?.colocando === 'granja' ? ponlo(m) : 'Construye una Granja en pradera o sabana (el % verde del edificio es su rendimiento). Está en «Recursos», en la barra de abajo.', mapa: elegido('granja'), foco: (c) => (elegido('granja')(c) ? null : edif('granja')()), hecho: (c) => c.tiene.granja },
  { id: 'trabajadores', titulo: 'Tus trabajadores', texto: (m, c) => c?.granjaEnObras ? 'Tus vecinos llevan la madera y levantan la granja ellos solos. Espera un momento a que acaben: luego elegirás cuántos trabajan en ella.' : t(m, 'Los vecinos parados buscan trabajo solos (👷 +1), primero donde más falta. Toca la granja: con «+» y «−» decides tú cuántos trabajan ahí.', 'Los vecinos parados buscan trabajo solos (👷 +1), primero donde más falta. Haz clic en la granja: con «+» y «−» decides tú cuántos trabajan ahí.'), foco: (c) => (c.panelAbierto ? '#panel-ed' : null), entendido: (c) => !c.granjaEnObras, hecho: (c) => c.panelVisto === 'trabajadores' },
  { id: 'aserradero', titulo: 'Consigue madera', texto: (m, c) => c?.tiene.aserradero && c.sinArboles ? darArboles(m, c.sinArboles) : c?.colocando === 'aserradero' ? ponlo(m) : 'La madera se gasta rápido. Construye un Aserradero junto a un bosque y márcale parcelas de árboles a su lado: los que ya están en pie cuentan. Sin árboles no da madera.', mapa: (c) => c.tiene.aserradero || elegido('aserradero')(c), foco: (c) => (c.tiene.aserradero ? (c.sinArboles === 'elegir' ? '#bca-llenar' : c.sinArboles === 'plantar' ? '#bca-plantar' : null) : elegido('aserradero')(c) ? null : edif('aserradero')()), hecho: (c) => c.tiene.aserradero && !c.sinArboles },
  { id: 'fin', titulo: '¡Ya sabes lo básico!', texto: () => 'Irán apareciendo más menús (con la etiqueta NUEVO) y te los explicaré uno a uno. Sigue el objetivo 🎯 para saber qué hacer después.', manual: true, hecho: () => false },
];

/** Introducciones a cada menú, cuando se desbloquea (después del núcleo). */
export const INTROS: Partial<Record<IdPieza, PasoTut>> = {
  vista: { id: 'vista', titulo: 'Cámara libre', texto: () => 'Mira tu ciudad desde arriba para construir y organizar la defensa. Tócalo para probar (vuelve a tocarlo para regresar al Rey).', foco: () => '#b-vista', hecho: (c) => c.modoAerea },
  caminos: { id: 'caminos', titulo: 'Calles', texto: () => 'Todo edificio tiene que tocar una calle que llegue al castillo. Tócalo, arrastra para trazar una línea y confirma con ✔.', foco: () => '#b-caminos', hecho: (c) => c.caminos },
  mochila: { id: 'mochila', titulo: 'Tu Mochila', texto: () => 'Aquí guardas plantas, pociones, minerales y picos. Ábrela para echar un vistazo.', foco: () => '#b-mochila', hecho: (c) => !!c.dialogos.mochila },
  ciudadanos: { id: 'ciudadanos', titulo: 'Tus ciudadanos', texto: () => 'Su ánimo, horarios y religión. Si están descontentos habrá revueltas: ábrelo y míralo.', foco: () => '#b-ciudadania', hecho: (c) => !!c.dialogos.ciudadanos },
  rey: { id: 'rey', titulo: 'Palacio: Mi Rey', texto: () => 'Aquí están el nivel, el equipo, los héroes y el linaje de tu Rey. Ábrelo para equiparle.', foco: () => '#b-corona', hecho: (c) => !!c.dialogos.rey },
  imperios: { id: 'imperios', titulo: 'Imperios', texto: () => 'Los imperios que has descubierto: sus ofertas, su religión y cómo tratarlos. Ábrelo.', foco: () => '#b-imperios', hecho: (c) => !!c.dialogos.imperios },
};
/** sin «caminos»: las calles ya se enseñan en el paso 5 del tutorial y salía dos veces */
export const ORDEN_INTROS: IdPieza[] = ['vista', 'mochila', 'ciudadanos', 'rey', 'imperios'];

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

/** Dónde va la tarjeta: pegada a lo que señala sin taparlo (encima o debajo; si no cabe, a un lado). Sin nada que señalar,
 *  arriba a la derecha: abajo están las herramientas, en el centro el mapa y a la izquierda lo que pide la ciudad. */
export function sitioCaja(caja: { w: number; h: number }, vista: { w: number; h: number }, r: { left: number; top: number; width: number; height: number } | null, alto = 50): [number, number] {
  const M = 8, S = 16, enX = (x: number) => Math.round(Math.max(M, Math.min(vista.w - caja.w - M, x))), enY = (y: number) => Math.round(Math.max(M, Math.min(vista.h - caja.h - M, y)));
  if (!r) return [enX(vista.w), enY(alto + 8)];
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2, arriba = Math.max(M, r.top - caja.h - S), abajo = Math.min(vista.h - caja.h - M, r.top + r.height + S), cabeA = arriba + caja.h + 4 <= r.top, cabeB = abajo - 4 >= r.top + r.height;
  if (cabeA || cabeB) return [enX(cx - caja.w / 2), Math.round(cabeB && (cy < vista.h / 2 || !cabeA) ? abajo : arriba)];
  return [enX(r.left + r.width + S + caja.w <= vista.w - M ? r.left + r.width + S : r.left - caja.w - S), enY(cy - caja.h / 2)];
}
