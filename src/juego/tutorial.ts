/** v1.5.2: tutorial guiado. Un paso cada vez, señalando el botón o menú concreto; se avanza solo al hacer lo pedido.
 *  Primero el núcleo (sitio, calle, cerrar la barra de calles, casa, granja, madera y cuartel) y luego una mini-introducción a cada menú cuando se desbloquea. Sin DOM. */
import type { IdPieza } from './desbloqueos';

export interface CtxTut {
  movido: number; eligiendo: boolean; ciudad: boolean; menuConstruir: boolean; dlgFundar: boolean; colocando: string | null;
  tiene: Record<string, boolean>; panelAbierto: boolean; /** paso en el que ya se ha abierto el panel que pide y se ha vuelto a cerrar */ panelVisto: string | null; dialogos: Record<string, boolean>; caminos: boolean; modoAerea: boolean;
  /** v0.99.7: hay al menos una calle unida al castillo */ calle: boolean; /** v0.99.436: hay calles, pero ninguna llega */ suelta?: boolean; /** v0.99.435: la granja aún está en obras */ granjaEnObras?: boolean;
  /** v0.99.442: hay aserradero, pero sin un solo árbol: 'elegir' (con su barra abierta), 'plantar' (casillas vacías) o 'cerrada' */ sinArboles?: 'elegir' | 'plantar' | 'cerrada' | null;
  /** v0.99.494 (H003): lo que aún está en obras y hace falta para que salga «Cuarteles» */ esperaCuartel?: string | null;
  /** I061: lo que falta para pagar el cuartel («40 de madera»); nada si ya se puede */ faltaCuartel?: string;
  /** E118: tiene abierta la barra de los campos de la granja (y está eligiéndolos en el mapa) */ eligeCampos?: boolean;
  /** v0.99.499 (H050): la calle está llena y el cuartel no cabe en ningún lado */ sinHueco?: boolean;
  piezas: Record<string, 1>; movil: boolean;
}
export interface PasoTut { id: string; titulo: string; texto: (movil: boolean, c?: CtxTut) => string; /** se trabaja sobre el mapa: ni se oscurece ni se tapa */ mapa?: (c: CtxTut) => boolean; foco?: (c: CtxTut) => string | null; manual?: boolean; /** avanza solo, pero también se puede pasar con «Entendido» */ entendido?: (c: CtxTut) => boolean; hecho: (c: CtxTut) => boolean }
export interface EstadoTut { paso: number; saltado: boolean; vistos: Record<string, 1>; /** 2 = el de seis pasos; 3 = con el de cerrar la barra de calles (25-12-2026) */ v?: number }
export const nuevoTut = (): EstadoTut => ({ paso: 0, saltado: false, vistos: {}, v: 3 });
/** Las partidas guardadas con el tutorial de trece pasos siguen por el paso que les toca del corto; lo que ya se les explicó no se repite. */
const DEL_LARGO = [0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 6];
export function ponerAlDia(e: Partial<EstadoTut>): EstadoTut {
  const r = { ...nuevoTut(), ...e, vistos: { ...e.vistos }, v: 3 }; if (e.v === 3) return r;
  const largo = e.paso ?? 0, corto = e.v === 2 ? largo : DEL_LARGO[largo] ?? 6; r.paso = corto >= 2 ? corto + 1 : corto; // el paso nuevo va tras el de la calle
  if (e.v === 2) return r;
  if (largo > 3) r.vistos['p:recursos'] = 1; if (largo > 10) r.vistos['p:trabajadores'] = 1;
  return r;
}

const t = (movil: boolean, tactil: string, pc: string) => (movil ? tactil : pc);
const edif = (tipo: string) => () => `[data-ed="${tipo}"]`; // si la tira está cerrada, se señala su categoría en la barra

/** v0.99.494 (H003): «la Granja (40 %) y el Aserradero (en cola)»: lo pedido que aún no está acabado; null si ya está todo. */
export function obrasAntes(eds: { tipo: string; obra: number; obraTotal: number }[], pide: string[], nombre: (t: string) => string): string | null {
  const l = pide.filter((t) => eds.some((b) => b.tipo === t) && !eds.some((b) => b.tipo === t && b.obra <= 0)).map((t) => {
    const hecho = Math.max(...eds.filter((b) => b.tipo === t).map((b) => 1 - b.obra / Math.max(1, b.obraTotal)));
    return `${nombre(t)} (${hecho > 0 ? `${Math.floor(hecho * 20) * 5} %` : 'en cola'})`;
  });
  return l.length ? l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0] : null;
}
/** v0.99.436: ya elegido el edificio, toca pulsar en el mapa: ni velo ni volver a señalar su botón (pulsarlo otra vez lo cancela) */
const elegido = (tipo: string) => (c: CtxTut) => c.colocando === tipo;
const ponlo = (m: boolean) => t(m, 'Toca un sitio libre pegado a tu calle y confirma con ✔.', 'Haz clic en un sitio libre pegado a tu calle.');
const sinHueco = (m: boolean, trazando: boolean) => trazando ? `Arrastra desde el final de la calle y pulsa ✔ Construir.` : `El cuartel no cabe: tu calle está llena. Alárgala: ${m ? 'toca' : 'pulsa'} «Calles» y arrastra desde el final.`;
const darArboles = (m: boolean, q: 'elegir' | 'plantar' | 'cerrada') => q === 'elegir' ? `Ahora dale árboles, que sin ellos no hay madera. Pulsa «Llenar solo», o ${m ? 'toca' : 'haz clic en'} las casillas verdes de su lado.` : q === 'plantar' ? 'Esas casillas están vacías: pulsa «Plantar». Los brotes crecen, los leñadores los cortan y los vuelven a plantar.' : `A tu aserradero le faltan árboles: ${m ? 'tócalo' : 'haz clic en él'} y pulsa «Elegir parcelas de árboles».`;
/** I061: siete pasos cortos, y ya se está jugando. Los recursos, los trabajadores y los menús se explican cuando toca (pistas.ts e INTROS) */
export const NUCLEO: PasoTut[] = [
  { id: 'fundar', titulo: 'Elige dónde vivir', texto: (m, c) => c?.dlgFundar ? 'Tu ciudad ya tiene nombre (puedes cambiarlo): pulsa «Fundar aquí». Con «Cancelar» vuelves a elegir el sitio.' : c?.eligiendo ? t(m, 'Toca donde quieras vivir: en lo rojo no se puede. Toca otro sitio para moverlo y ↻ para girarlo: la flecha es la puerta. Pulsa el ✔ verde para confirmar. Después pon un nombre.', 'Haz clic donde quieras vivir: en lo rojo no se puede. Haz clic en otro sitio para moverlo y pulsa R o ↻ para girarlo: la flecha es la puerta. Pulsa el ✔ (o Enter) para confirmar. Después pon un nombre.') : t(m, 'Busca un llano con bosque, piedra y agua cerca (arrastra el mapa y pellizca para el zoom) y toca «Elegir sitio».', 'Busca un llano con bosque, piedra y agua cerca (W A S D o arrastrar, y la rueda para el zoom) y pulsa «Elegir sitio».'), mapa: (c) => !c.dlgFundar, foco: (c) => (c.dlgFundar ? '#dlg-fundar .caja' : c.eligiendo ? '#colocar-castillo' : '#b-elegir'), hecho: (c) => c.ciudad },
  { id: 'calle', titulo: 'Haz una calle', texto: (m, c) => c?.suelta && !c.calle ? 'Esa calle no llega al castillo: arrastra desde la calle hasta tocar la pared del castillo y pulsa ✔ Construir.' : t(m, 'Todo edificio tiene que tocar una calle que llegue al castillo. Toca «Calles» y arrastra el dedo desde la puerta del castillo (la flecha te dice dónde está): verás la línea en verde. Luego toca ✔ Construir.', 'Todo edificio tiene que tocar una calle que llegue al castillo. Pulsa «Calles» y arrastra desde la puerta del castillo (la flecha te dice dónde está): verás la línea en verde. Luego pulsa ✔ Construir (o Enter).'), mapa: (c) => c.caminos, foco: (c) => (c.caminos ? '#bt-plan' : '#b-caminos'), hecho: (c) => c.calle || c.tiene.casa },
  // 25-12-2026: los testers se atascaban aquí, porque la barra de calles seguía abierta. Se da por hecho en cuanto se cierra, sea como sea (también al volver a cargar)
  { id: 'cerrar', titulo: 'Cierra la barra de calles', texto: (m) => t(m, 'Tu calle ya está hecha. Antes de seguir, cierra las calles: toca el botón «✖ Cerrar» que está iluminado.', 'Tu calle ya está hecha. Antes de seguir, cierra las calles: pulsa el botón «✖ Cerrar» que está iluminado (o la tecla Esc).'), foco: () => '#bt-salir', hecho: (c) => !c.caminos || c.tiene.casa },
  { id: 'casa', titulo: 'Pon una casa', texto: (m, c) => c?.colocando === 'casa' ? ponlo(m) : 'En cada casa vive una familia: 2 adultos y 2 niños. Está en «Ciudad», en la barra de abajo.', mapa: elegido('casa'), foco: (c) => (elegido('casa')(c) ? null : edif('casa')()), hecho: (c) => c.tiene.casa },
  { id: 'granja', titulo: 'Da de comer a tu gente', texto: (m, c) => c?.eligeCampos ? `Ahora márcale sus campos: pulsa «Llenar solo», o ${m ? 'toca' : 'haz clic en'} las casillas de al lado. Cuantos más campos, más comida. Al acabar, «Listo».` : c?.colocando === 'granja' ? ponlo(m) : 'Construye una Granja en pradera o sabana (el % verde del edificio es su rendimiento). Está en «Recursos», en la barra de abajo.', mapa: (c) => !!c.eligeCampos || elegido('granja')(c), foco: (c) => (c.eligeCampos ? '#barra-campos .ok' : elegido('granja')(c) ? null : edif('granja')()), hecho: (c) => c.tiene.granja && !c.eligeCampos },
  { id: 'aserradero', titulo: 'Consigue madera', texto: (m, c) => c?.tiene.aserradero && c.sinArboles ? darArboles(m, c.sinArboles) : c?.colocando === 'aserradero' ? ponlo(m) : 'La madera se gasta rápido. Construye un Aserradero junto a un bosque y márcale parcelas de árboles a su lado: los que ya están en pie cuentan. Sin árboles no da madera.', mapa: (c) => c.tiene.aserradero || elegido('aserradero')(c), foco: (c) => (c.tiene.aserradero ? (c.sinArboles === 'elegir' ? '#bca-llenar' : c.sinArboles === 'plantar' ? '#bca-plantar' : null) : elegido('aserradero')(c) ? null : edif('aserradero')()), hecho: (c) => c.tiene.aserradero && !c.sinArboles },
  { id: 'cuartel', titulo: 'Levanta un cuartel', texto: (m, c) => c?.sinHueco ? sinHueco(m, c.caminos) : c?.colocando === 'cuartel' ? ponlo(m) : c?.caminos && !c.esperaCuartel && !c.faltaCuartel ? 'Ya cabe el cuartel: cierra las calles con «✖ Cerrar» y búscalo en «Cuarteles».' : c?.esperaCuartel ? `Los saurios atacarán y harán falta soldados. Tus obreros están con estas obras: ${c.esperaCuartel}. Cuando terminen, saldrá «Cuarteles» en la barra de abajo: ahí está el cuartel.` : c?.faltaCuartel ? `Los saurios atacarán y harán falta soldados. Aún no te llega para el cuartel: te falta ${c.faltaCuartel}. Mientras se junta, pon más casas o mira tu ciudad.` : 'Los saurios atacarán. El cuartel entrena a tus soldados: está en «Cuarteles», en la barra de abajo. Después, sigue lo que pide tu ciudad.', mapa: (c) => c.caminos || !!c.esperaCuartel || !!c.faltaCuartel || elegido('cuartel')(c), foco: (c) => (c.caminos ? c.sinHueco || c.esperaCuartel || c.faltaCuartel ? '#bt-plan' : '#bt-salir' : c.sinHueco ? '#b-caminos' : c.esperaCuartel || c.faltaCuartel || elegido('cuartel')(c) ? null : edif('cuartel')()), hecho: (c) => c.tiene.cuartel },
];

/** Introducciones a cada menú, cuando se desbloquea (después del núcleo). */
export const INTROS: Partial<Record<IdPieza, PasoTut>> = {
  vista: { id: 'vista', titulo: 'Cámara libre', texto: () => 'Mira tu ciudad desde arriba para construir y organizar la defensa. Tócalo para probar (vuelve a tocarlo para regresar al Rey).', foco: () => '#b-vista', entendido: () => true, hecho: (c) => c.modoAerea },
  caminos: { id: 'caminos', titulo: 'Calles', texto: () => 'Todo edificio tiene que tocar una calle que llegue al castillo. Tócalo, arrastra para trazar una línea y confirma con ✔.', foco: () => '#b-caminos', hecho: (c) => c.caminos },
  mochila: { id: 'mochila', titulo: 'Tu Mochila', texto: () => 'Aquí guardas plantas, pociones, minerales y picos. Ábrela para echar un vistazo.', foco: () => '#b-mochila', entendido: () => true, hecho: (c) => !!c.dialogos.mochila },
  ciudadanos: { id: 'ciudadanos', titulo: 'Tus ciudadanos', texto: () => 'Su ánimo, horarios y religión. Si están descontentos habrá revueltas: ábrelo y míralo.', foco: () => '#b-ciudadania', entendido: () => true, hecho: (c) => !!c.dialogos.ciudadanos },
  rey: { id: 'rey', titulo: 'Palacio: Mi Rey', texto: () => 'Aquí están el nivel, el equipo, los héroes y el linaje de tu Rey. Ábrelo para equiparle.', foco: () => '#b-corona', entendido: () => true, hecho: (c) => !!c.dialogos.rey },
  imperios: { id: 'imperios', titulo: 'Imperios', texto: () => 'Los imperios que has descubierto: sus ofertas, su religión y cómo tratarlos. Ábrelo.', foco: () => '#b-imperios', entendido: () => true, hecho: (c) => !!c.dialogos.imperios },
};
/** sin «caminos»: las calles ya se enseñan en el paso 2 del tutorial y salía dos veces */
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
export const repetir = (e: EstadoTut) => { e.saltado = false; e.paso = 0; e.vistos = {}; e.v = 3; };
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
