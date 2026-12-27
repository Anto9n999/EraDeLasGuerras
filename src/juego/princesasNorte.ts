// v0.99.169 — LAS PRINCESAS DEL NORTE (pedido del usuario). Una princesa por cada reino del hielo para la familia: las MEJORES
// reinas del juego. Rendir su reino es una muestra de fuerza, no un sometimiento: ella decide. Solo acepta que le pidas la mano
// si tu linaje tiene sangre real de las historias (una princesa de un modo historia ha sido tu Reina) y hay al menos DOS
// princesas de los modos historia en tu familia. Entonces te pone tres ENCARGOS DIFICILÍSIMOS:
//  · EL RAMO: flores rarísimas que solo nacen en un JARDÍN ESCONDIDO de su reino (guardado por criaturas nuevas), más una flor
//    rara de tu propio continente.
//  · LA CABEZA: la de un MONSTRUO LEGENDARIO nuevo que vive en su reino (más fuerte que los jefes del norte).
//  · EL VESTIDO: confeccionado con piezas de los cuatro extremos del mundo, UNA DE CADA ZONA: tejido del norte (lo suelta el
//    monstruo), joyas con perlas del Mar del Poniente (Z2) y piedras de las colonias del norte (Z4), y zapatos con materiales de
//    las Tierras Reinadas (Z3) y cuero, plumas o escamas del continente (Z1).
// Regla «cada mecánica, su edificio»: la mano se pide y los encargos se entregan en el PABELLÓN DE LAS PRINCESAS (edificio polar).
// Lógica pura (sin DOM). Las princesas se guardan como esposas de la corte (cortejo.ts) con origen «norte_<reino>».
import type { IdHielo } from './reinosHielo';
import type { IdItem } from './flora';
import type { IdMat } from './confin';
import type { DefU } from './combate';

/** Bono como el de historias.ts (se repite aquí para no crear un ciclo de importaciones). */
export interface BonoN { prod?: number; oro?: number; comida?: number; ataque?: number; animo?: number; consumo?: number }

// ---------------- objetos nuevos del norte (solo para estos encargos) ----------------
export type IdObjN =
  | 'rosa_glaciar' | 'campanilla_ventisca' | 'flor_hoguera' | 'cardo_lanudo' | 'lirio_aurora' | 'estrella_nieves' | 'rosa_luna_roja' | 'flor_aullido'
  | 'cabeza_coloso' | 'cabeza_behemot' | 'cabeza_sierpe_aurora' | 'cabeza_lobo_lunas'
  | 'hilo_escarcha' | 'lana_behemot' | 'seda_aurora' | 'piel_lunar';
export const OBJETOS_N: Record<IdObjN, { nombre: string; icono: string; desc: string }> = {
  rosa_glaciar: { nombre: 'Rosa de glaciar', icono: '🌹', desc: 'Pétalos de hielo azul que no se derriten. Solo crece en el Jardín de los Carámbanos.' },
  campanilla_ventisca: { nombre: 'Campanilla de ventisca', icono: '🔔', desc: 'Suena cuando se acerca una tormenta. Solo crece en el Jardín de los Carámbanos.' },
  flor_hoguera: { nombre: 'Flor de hoguera', icono: '🔥', desc: 'Nace en la ceniza de las hogueras de hueso y da calor en la mano. Solo en el Valle de las Brasas.' },
  cardo_lanudo: { nombre: 'Cardo lanudo', icono: '🌾', desc: 'Un cardo con lana de mamut en vez de espinas. Solo en el Valle de las Brasas.' },
  lirio_aurora: { nombre: 'Lirio de aurora', icono: '🪻', desc: 'Cambia de color con la aurora: verde, violeta, azul. Solo en el Prado del Coro.' },
  estrella_nieves: { nombre: 'Estrella de las nieves', icono: '✴', desc: 'Una flor de cinco puntas que brilla de noche. Solo en el Prado del Coro.' },
  rosa_luna_roja: { nombre: 'Rosa de luna roja', icono: '🥀', desc: 'Solo se abre las noches de luna roja. Solo en el Bosque del Aullido.' },
  flor_aullido: { nombre: 'Flor del aullido', icono: '🌸', desc: 'Cuando el viento pasa por ella, aúlla como un lobo. Solo en el Bosque del Aullido.' },
  cabeza_coloso: { nombre: 'Cabeza del Coloso de escarcha', icono: '🗿', desc: 'Una cabeza de hielo tan grande como un carro. Sus ojos aún brillan.' },
  cabeza_behemot: { nombre: 'Cabeza del Behemot de la tundra', icono: '🐗', desc: 'Cuernos negros como el carbón y colmillos de tres varas.' },
  cabeza_sierpe_aurora: { nombre: 'Cabeza de la Sierpe de la aurora', icono: '🐍', desc: 'Todavía brilla en verde y violeta, como si siguiera viva.' },
  cabeza_lobo_lunas: { nombre: 'Cabeza del Lobo de las siete lunas', icono: '🐺', desc: 'Siete manchas plateadas en la frente: una por cada luna que devoró.' },
  hilo_escarcha: { nombre: 'Hilo de escarcha', icono: '🧵', desc: 'Fibras de hielo vivo del Coloso: se tejen como la seda y no se funden.' },
  lana_behemot: { nombre: 'Lana negra de behemot', icono: '🧶', desc: 'La lana más caliente del mundo, negra y brillante.' },
  seda_aurora: { nombre: 'Seda de aurora', icono: '🎀', desc: 'La muda de la Sierpe: una tela hecha de luz.' },
  piel_lunar: { nombre: 'Piel lunar', icono: '🤍', desc: 'Piel plateada del Lobo de las siete lunas: brilla bajo la luna.' },
};
export const IDS_OBJN = Object.keys(OBJETOS_N) as IdObjN[];

// ---------------- enemigos nuevos ----------------
export type TipoPrincesa = 'centinela_carambano' | 'jabali_brasa' | 'polilla_aurora' | 'lobo_sombra'
  | 'coloso_escarcha' | 'behemot_tundra' | 'sierpe_aurora' | 'lobo_siete_lunas';
export const DEF_PRINCESA_ENEMIGOS: Record<TipoPrincesa, DefU> = {
  centinela_carambano: { nombre: 'Centinela de carámbano', desc: 'Guardián del Jardín de los Carámbanos: un caballero de hielo hueco con una lanza que congela.', vida: 650, ataque: 34, alcance: 1.4, vel: 3.4, cd: 1.2 },
  jabali_brasa: { nombre: 'Jabalí de brasa', desc: 'Guarda el Valle de las Brasas: un jabalí enorme con brasas vivas en el lomo. Embiste y quema.', vida: 720, ataque: 38, alcance: 1.1, vel: 5, cd: 1.1 },
  polilla_aurora: { nombre: 'Polilla de aurora', desc: 'Vuela sobre el Prado del Coro: sus alas sueltan un polvo de luz que ciega y quema.', vida: 380, ataque: 30, alcance: 4, vel: 5.4, cd: 1.3, vuela: true, distancia: true },
  lobo_sombra: { nombre: 'Lobo de sombra', desc: 'Caza en el Bosque del Aullido: solo se ven sus ojos rojos hasta que muerde.', vida: 420, ataque: 32, alcance: 1, vel: 7, cd: 0.8 },
  coloso_escarcha: { nombre: 'Coloso de escarcha', desc: 'MONSTRUO LEGENDARIO. Un gigante de hielo tan alto como una torre: cada pisotón congela el suelo. La Princesa de la Escarcha quiere su cabeza.', vida: 11000, ataque: 120, alcance: 2.4, vel: 2.6, cd: 1.8 },
  behemot_tundra: { nombre: 'Behemot de la tundra', desc: 'MONSTRUO LEGENDARIO. Una bestia de lana negra con cuernos de carbón que arrasa poblados enteros. La Princesa de los Clanes quiere su cabeza.', vida: 12500, ataque: 110, alcance: 2, vel: 3.4, cd: 1.6 },
  sierpe_aurora: { nombre: 'Sierpe de la aurora', desc: 'MONSTRUO LEGENDARIO. Una serpiente de luz que nada por el cielo y escupe rayos verdes. La Princesa del Coro quiere su cabeza.', vida: 9500, ataque: 105, alcance: 5, vel: 4.6, cd: 1.5, vuela: true, distancia: true },
  lobo_siete_lunas: { nombre: 'Lobo de las siete lunas', desc: 'MONSTRUO LEGENDARIO. El lobo más grande que ha existido: devoró siete lunas y su aullido para la sangre. La Princesa de la Horda quiere su cabeza.', vida: 10500, ataque: 125, alcance: 1.6, vel: 6.2, cd: 1 },
};

// ---------------- las princesas ----------------
export type Pieza = 'ramo' | 'cabeza' | 'vestido';
export const PIEZAS: Pieza[] = ['ramo', 'cabeza', 'vestido'];
/** Lo que pide un encargo: objetos nuevos del norte, objetos de la mochila (flora.ts) y materiales (confin.ts). */
export interface Pedido { obj?: Partial<Record<IdObjN, number>>; item?: Partial<Record<IdItem, number>>; mat?: Partial<Record<IdMat, number>> }
export interface Lugar { nombre: string; desc: string; guardia: TipoPrincesa[]; da: Partial<Record<IdObjN, number>>; dx: number; dy: number }
export interface DefPrincesa {
  reino: IdHielo; nombre: string; titulo: string; desc: string; bono: BonoN; textoBono: string;
  /** colores para su retrato */ piel: string; pelo: string; ojos: string; vestido: string; adorno: string;
  jardin: Lugar; monstruo: Lugar & { jefe: TipoPrincesa };
  pedidos: Record<Pieza, Pedido>; textos: Record<Pieza, string>;
}
export const PRINCESAS: Record<IdHielo, DefPrincesa> = {
  escarcha: {
    reino: 'escarcha', nombre: 'Ilsevi', titulo: 'Princesa de la Escarcha', piel: '#e4f0fa', pelo: '#ffffff', ojos: '#5ac8ff', vestido: '#9ad8ff', adorno: '#e8f4ff',
    desc: 'La hija de la reina que nunca vio el verano. Habla poco, nunca miente y congela el té de quien la aburre.',
    bono: { consumo: -0.25, prod: 0.25, animo: 5 }, textoBono: 'tu pueblo come un 25 % menos y produce un 25 % más',
    jardin: { nombre: 'Jardín de los Carámbanos', desc: 'Un jardín de flores de hielo escondido entre glaciares.', guardia: ['centinela_carambano', 'centinela_carambano', 'centinela_carambano', 'centinela_carambano', 'centinela_carambano'], da: { rosa_glaciar: 3, campanilla_ventisca: 3 }, dx: -320, dy: 180 },
    monstruo: { nombre: 'Trono del Coloso', desc: 'El Coloso de escarcha duerme sentado en un trono de hielo.', jefe: 'coloso_escarcha', guardia: ['coloso_escarcha', 'centinela_carambano', 'centinela_carambano'], da: { cabeza_coloso: 1, hilo_escarcha: 2 }, dx: 360, dy: -220 },
    pedidos: {
      ramo: { obj: { rosa_glaciar: 3, campanilla_ventisca: 3 }, item: { flor_luna: 2 } },
      cabeza: { obj: { cabeza_coloso: 1 } },
      vestido: { obj: { hilo_escarcha: 2 }, item: { perla: 4, cuero: 4 }, mat: { zafiro_hielo: 3, cristal: 4 } },
    },
    textos: {
      ramo: 'Rosas de glaciar y campanillas de ventisca de mi jardín, y dos flores de luna de tu tierra: quiero oler tu reino.',
      cabeza: 'El Coloso de escarcha pisó la tumba de mi madre. Tráeme su cabeza.',
      vestido: 'Un vestido de hilo de escarcha, perlas del Poniente y zafiros de hielo, y zapatos de cristal arcano de las Reinadas forrados de cuero de tu continente.',
    },
  },
  mamut: {
    reino: 'mamut', nombre: 'Brunna', titulo: 'Princesa de los Clanes', piel: '#d8a882', pelo: '#8a4a24', ojos: '#5a3a1a', vestido: '#c8a878', adorno: '#f2c230',
    desc: 'Caza mamuts desde los ocho años y ríe más fuerte que cualquier guerrero. Su clan la quiere como a una madre.',
    bono: { comida: 0.35, prod: 0.2, animo: 6 }, textoBono: 'un 35 % más de comida, un 20 % más de producción y el pueblo mucho más contento',
    jardin: { nombre: 'Valle de las Brasas', desc: 'Un valle caliente donde las hogueras de hueso nunca se apagan.', guardia: ['jabali_brasa', 'jabali_brasa', 'jabali_brasa', 'jabali_brasa', 'jabali_brasa'], da: { flor_hoguera: 3, cardo_lanudo: 3 }, dx: 300, dy: 200 },
    monstruo: { nombre: 'Pisadas del Behemot', desc: 'Un campo de nieve hundida por las huellas del Behemot.', jefe: 'behemot_tundra', guardia: ['behemot_tundra', 'jabali_brasa', 'jabali_brasa'], da: { cabeza_behemot: 1, lana_behemot: 2 }, dx: -340, dy: -200 },
    pedidos: {
      ramo: { obj: { flor_hoguera: 3, cardo_lanudo: 3 }, item: { orquidea: 2 } },
      cabeza: { obj: { cabeza_behemot: 1 } },
      vestido: { obj: { lana_behemot: 2 }, item: { perla: 3, plumas: 6 }, mat: { ambar_fosil: 3, ascua: 4 } },
    },
    textos: {
      ramo: 'Flores de hoguera y cardos lanudos del Valle de las Brasas, y dos orquídeas de tus selvas.',
      cabeza: 'El Behemot de la tundra se comió el rebaño de mi clan. Quiero su cabeza en mi tienda.',
      vestido: 'Un abrigo de lana de behemot con perlas del Poniente y ámbar fósil, y unas botas de ascua eterna de las Reinadas con plumas de tu continente.',
    },
  },
  aurora: {
    reino: 'aurora', nombre: 'Lumiria', titulo: 'Princesa del Coro', piel: '#eef6f0', pelo: '#3affa8', ojos: '#c8a0ff', vestido: '#5ad8a8', adorno: '#e8fff4',
    desc: 'Canta con el Coro desde niña: cuando ella canta, la aurora baja. Lee el futuro en las estrellas, y dice que el tuyo le interesa.',
    bono: { prod: 0.35, oro: 0.25, animo: 3 }, textoBono: 'un 35 % más de producción y un 25 % más de oro',
    jardin: { nombre: 'Prado del Coro', desc: 'Un prado donde la aurora toca el suelo y crecen flores de luz.', guardia: ['polilla_aurora', 'polilla_aurora', 'polilla_aurora', 'polilla_aurora', 'polilla_aurora', 'polilla_aurora'], da: { lirio_aurora: 3, estrella_nieves: 3 }, dx: -300, dy: -180 },
    monstruo: { nombre: 'Nido de la Sierpe', desc: 'Un círculo de piedras quemadas por los rayos verdes de la Sierpe.', jefe: 'sierpe_aurora', guardia: ['sierpe_aurora', 'polilla_aurora', 'polilla_aurora'], da: { cabeza_sierpe_aurora: 1, seda_aurora: 2 }, dx: 330, dy: 210 },
    pedidos: {
      ramo: { obj: { lirio_aurora: 3, estrella_nieves: 3 }, item: { seta_luminosa: 2 } },
      cabeza: { obj: { cabeza_sierpe_aurora: 1 } },
      vestido: { obj: { seda_aurora: 2 }, item: { perla: 4, escama: 3 }, mat: { opalo_verde: 3, eter: 4 } },
    },
    textos: {
      ramo: 'Lirios de aurora y estrellas de las nieves del Prado del Coro, y dos setas luminosas de tus ciénagas.',
      cabeza: 'La Sierpe de la aurora devora el canto del Coro. Sin su cabeza no habrá paz en el cielo.',
      vestido: 'Un vestido de seda de aurora con perlas del Poniente y ópalos verdes, y zapatos de éter de las Reinadas con escamas de tu continente.',
    },
  },
  colmillo: {
    reino: 'colmillo', nombre: 'Vargha', titulo: 'Princesa de la Horda', piel: '#eef0f4', pelo: '#1a1a2a', ojos: '#9ad8ff', vestido: '#5a6a8a', adorno: '#c8d0d8',
    desc: 'Monta un lobo gigante y dispara la ballesta mejor que su padre. Solo se casará con alguien que la haya vencido en una cacería.',
    bono: { ataque: 0.4, oro: 0.1, animo: 3 }, textoBono: 'tu ejército pega un 40 % más fuerte y ganas un 10 % más de oro',
    jardin: { nombre: 'Bosque del Aullido', desc: 'Un bosque de pinos negros donde las flores aúllan con el viento.', guardia: ['lobo_sombra', 'lobo_sombra', 'lobo_sombra', 'lobo_sombra', 'lobo_sombra', 'lobo_sombra'], da: { rosa_luna_roja: 3, flor_aullido: 3 }, dx: 320, dy: -190 },
    monstruo: { nombre: 'Cubil de las siete lunas', desc: 'Una cueva con siete lunas pintadas en la entrada.', jefe: 'lobo_siete_lunas', guardia: ['lobo_siete_lunas', 'lobo_sombra', 'lobo_sombra'], da: { cabeza_lobo_lunas: 1, piel_lunar: 2 }, dx: -350, dy: 210 },
    pedidos: {
      ramo: { obj: { rosa_luna_roja: 3, flor_aullido: 3 }, item: { flor_fuego: 2 } },
      cabeza: { obj: { cabeza_lobo_lunas: 1 } },
      vestido: { obj: { piel_lunar: 2 }, item: { perla: 3, colmillo: 4 }, mat: { hierro_meteorico: 3, laton: 4 } },
    },
    textos: {
      ramo: 'Rosas de luna roja y flores del aullido del Bosque del Aullido, y dos flores de fuego de tus volcanes.',
      cabeza: 'El Lobo de las siete lunas es el único que mi lobo teme. Tráeme su cabeza y te creeré.',
      vestido: 'Una capa de piel lunar con perlas del Poniente y hierro meteórico, y botas de latón templado de las Reinadas con colmillos de tu continente.',
    },
  },
};
export const ORDEN_PRINCESAS: IdHielo[] = ['escarcha', 'mamut', 'aurora', 'colmillo'];
export type OrigenNorte = `norte_${IdHielo}`;
export const origenDe = (id: IdHielo) => `norte_${id}` as OrigenNorte;
export const reinoDeOrigen = (o: string): IdHielo | null => { const id = o.startsWith('norte_') ? o.slice(6) : ''; return (ORDEN_PRINCESAS as string[]).includes(id) ? (id as IdHielo) : null; };

// ---------------- estado ----------------
export interface Encargo { ramo: boolean; cabeza: boolean; vestido: boolean }
export interface EstadoPN {
  /** una princesa de un modo historia ha sido Reina de tu linaje (sangre real) */
  sangre: boolean;
  /** objetos nuevos del norte que llevas */
  obj: Partial<Record<IdObjN, number>>;
  /** encargos de las princesas a las que has pedido la mano */
  enc: Partial<Record<IdHielo, Encargo>>;
}
export const nuevoPN = (): EstadoPN => ({ sangre: false, obj: {}, enc: {} });
export function normalizarPN(x?: Partial<EstadoPN> | null): EstadoPN {
  const obj: EstadoPN['obj'] = {}, enc: EstadoPN['enc'] = {};
  for (const id of IDS_OBJN) { const n = Math.floor(Number(x?.obj?.[id]) || 0); if (n > 0) obj[id] = n; }
  for (const id of ORDEN_PRINCESAS) { const e = x?.enc?.[id]; if (e) enc[id] = { ramo: !!e.ramo, cabeza: !!e.cabeza, vestido: !!e.vestido }; }
  return { sangre: !!x?.sangre, obj, enc };
}
export const cuantosObj = (e: EstadoPN, id: IdObjN) => e.obj[id] ?? 0;
export function darObj(e: EstadoPN, da: Partial<Record<IdObjN, number>>) { for (const [k, n] of Object.entries(da)) e.obj[k as IdObjN] = cuantosObj(e, k as IdObjN) + (n ?? 0); }

/** Lo que el Pabellón necesita saber de la partida. */
export interface CtxPN {
  rendido: (id: IdHielo) => boolean;
  /** princesas de los modos historia en Tu familia */
  esposasHistoria: number;
  casada: (id: IdHielo) => boolean;
  pabellon: boolean;
  item: (id: IdItem) => number;
  mat: (id: IdMat) => number;
}
export const ESPOSAS_HISTORIA_MIN = 2;
/** ¿Por qué no te deja pedirle la mano todavía? (null = puedes). */
export function motivoPedir(e: EstadoPN, id: IdHielo, c: CtxPN): string | null {
  const p = PRINCESAS[id];
  if (c.casada(id)) return `${p.nombre} ya es tu esposa.`;
  if (e.enc[id]) return 'Ya le has pedido la mano: cumple sus encargos.';
  if (!c.pabellon) return 'Construye el Pabellón de las Princesas para recibir a su embajada.';
  if (!c.rendido(id)) return 'Su reino aún no se te ha rendido: demuéstrale tu fuerza.';
  if (!e.sangre) return 'Tu linaje no tiene sangre real: una princesa de un modo historia tiene que haber sido tu Reina.';
  if (c.esposasHistoria < ESPOSAS_HISTORIA_MIN) return `Necesitas al menos ${ESPOSAS_HISTORIA_MIN} princesas de los modos historia en tu familia (tienes ${c.esposasHistoria}).`;
  return null;
}
export function pedirMano(e: EstadoPN, id: IdHielo, c: CtxPN): string | null {
  const no = motivoPedir(e, id, c); if (no) return no;
  e.enc[id] = { ramo: false, cabeza: false, vestido: false }; return null;
}
/** Renglones de un encargo: [texto, tienes, hacen falta]. */
export function renglones(e: EstadoPN, ped: Pedido, c: Pick<CtxPN, 'item' | 'mat'>, nombreItem: (id: IdItem) => string, nombreMat: (id: IdMat) => string): [string, number, number][] {
  const r: [string, number, number][] = [];
  for (const [k, n] of Object.entries(ped.obj ?? {})) r.push([`${OBJETOS_N[k as IdObjN].icono} ${OBJETOS_N[k as IdObjN].nombre}`, cuantosObj(e, k as IdObjN), n!]);
  for (const [k, n] of Object.entries(ped.item ?? {})) r.push([nombreItem(k as IdItem), c.item(k as IdItem), n!]);
  for (const [k, n] of Object.entries(ped.mat ?? {})) r.push([nombreMat(k as IdMat), c.mat(k as IdMat), n!]);
  return r;
}
export function puedeEntregar(e: EstadoPN, id: IdHielo, pz: Pieza, c: Pick<CtxPN, 'item' | 'mat'>): string | null {
  const en = e.enc[id]; if (!en) return 'Primero pídele la mano.';
  if (en[pz]) return 'Ya se lo entregaste.';
  const ped = PRINCESAS[id].pedidos[pz];
  const falta = renglones(e, ped, c, (x) => x, (x) => x).some(([, t, n]) => t < n);
  return falta ? 'Aún te falta algo del encargo.' : null;
}
/** Entrega una pieza: gasta los objetos del norte aquí y avisa a quien llama para gastar los de la mochila y los materiales. */
export function entregar(e: EstadoPN, id: IdHielo, pz: Pieza, c: Pick<CtxPN, 'item' | 'mat'>, gastar: (ped: Pedido) => void): string | null {
  const no = puedeEntregar(e, id, pz, c); if (no) return no;
  const ped = PRINCESAS[id].pedidos[pz];
  for (const [k, n] of Object.entries(ped.obj ?? {})) e.obj[k as IdObjN] = cuantosObj(e, k as IdObjN) - n!;
  gastar(ped); e.enc[id]![pz] = true; return null;
}
export const encargosHechos = (e: EstadoPN, id: IdHielo) => { const en = e.enc[id]; return !!en && PIEZAS.every((p) => en[p]); };

// ---------------- jardines y guaridas (sólo existen mientras dura el encargo) ----------------
export interface LugarPN { clave: string; reino: IdHielo; que: 'jardin' | 'monstruo'; x: number; y: number; nombre: string; guardia: TipoPrincesa[] }
/** Posición fija cerca de la capital de su reino; `transitable` busca un sitio pisable alrededor. */
export function posLugar(id: IdHielo, que: 'jardin' | 'monstruo', capital: { x: number; y: number }, transitable: (x: number, y: number) => boolean): { x: number; y: number } | null {
  const l = PRINCESAS[id][que];
  for (let r = 0; r <= 60; r += 4) for (let a = 0; a < 8; a++) {
    const x = Math.round(capital.x + l.dx + Math.cos(a * Math.PI / 4) * r), y = Math.round(capital.y + l.dy + Math.sin(a * Math.PI / 4) * r);
    if (transitable(x, y)) return { x: x + 0.5, y: y + 0.5 };
    if (r === 0) break;
  }
  // E114: si allí todo es mar o acantilado, el lugar se busca en tierra firme, dando la vuelta a la capital. Antes no existía y el encargo no se podía acabar.
  const lejos = Math.hypot(l.dx, l.dy), rumbo = Math.atan2(l.dy, l.dx);
  const ancho = (x: number, y: number) => [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]].every(([a, b]) => transitable(x + a, y + b));
  const jardin = que === 'monstruo' ? posLugar(id, 'jardin', capital, transitable) : null;
  for (const junto of [false, true]) for (let i = 0; i < 24; i++) for (let r = lejos; r >= 120; r -= 12) {
    const a = rumbo + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 12, x = Math.round(capital.x + Math.cos(a) * r), y = Math.round(capital.y + Math.sin(a) * r);
    if (ancho(x, y) && (junto || !jardin || Math.hypot(jardin.x - x, jardin.y - y) > 90)) return { x: x + 0.5, y: y + 0.5 };
  }
  return null;
}
/** ¿Hace falta todavía ir a ese lugar? (si ya tienes lo que da, desaparece). */
export function lugarActivo(e: EstadoPN, id: IdHielo, que: 'jardin' | 'monstruo', casada: boolean): boolean {
  const en = e.enc[id]; if (!en || casada) return false;
  const ped = PRINCESAS[id].pedidos;
  if (que === 'jardin') return !en.ramo && Object.entries(ped.ramo.obj ?? {}).some(([k, n]) => cuantosObj(e, k as IdObjN) < n!);
  return (!en.cabeza && Object.entries(ped.cabeza.obj ?? {}).some(([k, n]) => cuantosObj(e, k as IdObjN) < n!))
    || (!en.vestido && Object.entries(ped.vestido.obj ?? {}).some(([k, n]) => cuantosObj(e, k as IdObjN) < n!));
}
export const claveLugar = (id: IdHielo, que: 'jardin' | 'monstruo') => `princesa:${que}:${id}`;
export function lugarDeClave(clave: string): { id: IdHielo; que: 'jardin' | 'monstruo' } | null {
  const m = /^princesa:(jardin|monstruo):(\w+)$/.exec(clave); if (!m) return null;
  const id = m[2] as IdHielo; return ORDEN_PRINCESAS.includes(id) ? { id, que: m[1] as 'jardin' | 'monstruo' } : null;
}
/** Botín al vencer a los guardianes del lugar. */
export function vencerLugar(e: EstadoPN, clave: string): Partial<Record<IdObjN, number>> {
  const l = lugarDeClave(clave); if (!l) return {};
  const da = PRINCESAS[l.id][l.que].da; darObj(e, da); return da;
}
