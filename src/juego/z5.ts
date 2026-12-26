/** v0.99.305: Z5, EL DESIERTO NEVADO DEL SUR Y SUS CUEVAS (lógica pura, etapa 1: datos y reglas de acceso).
 *  · Al SUR de la Z1, muy lejos (más que la Z4): un desierto nevado, más helado aún que la Z4, protegido por un hielo grueso
 *    que el rompehielos normal NO rompe: hace falta el rompehielos pesado. También hay turbulencias aéreas (como en la Z4).
 *  · En la superficie se puede construir, pero cada poco sale una ventisca que lo destruye todo.
 *  · Las bocas de cueva están selladas: solo se abren con BOMBAS, hechas con los materiales nuevos de la Z4.
 *  · Bajo tierra: 20 biomas, galerías que se enlazan y grandes cavernas donde sí se puede construir.
 *  · 100 minerales exclusivos (5 por bioma): amuletos (estadísticas) y grandes estatuas (producción y bonos). */

import { ORDEN_BIOMAS } from '../mundo/subterraneo';
// ---------------- Acceso ----------------
/** Rompehielos de nivel 1 (el de la Z4) o nivel 2 (pesado: hace falta para el hielo grueso de la Z5). */
export const NIVEL_ROMPEHIELOS_Z5 = 2;
export const puedeCruzarHieloGrueso = (nivelRompehielos: number) => nivelRompehielos >= NIVEL_ROMPEHIELOS_Z5;
/** v0.99.307: una BOMBA se hace en la Fábrica de bombas con materiales de las colonias del norte (Z4: petróleo de dinosaurio,
 *  antracita azul, gas de las grietas, hierro meteórico) y recursos de la ciudad. Cada boca de cueva sellada gasta una. */
export type MatBomba = 'petroleo' | 'antracita' | 'gas_grieta' | 'hierro_meteorico';
export const COSTE_BOMBA_MAT: Record<MatBomba, number> = { petroleo: 2, antracita: 2, gas_grieta: 1, hierro_meteorico: 1 };
export const COSTE_BOMBA_REC = { acero: 40, carbon: 80 } as const;
/** Segundos por bomba y nivel de fábrica (con la plantilla completa). */
export const SEG_BOMBA = 90;
export const MAX_BOMBAS = 20;
/** Avanza la fábrica: devuelve cuántas bombas se pueden empezar ya (cada una pide sus materiales aparte). */
export function avanzarFabrica(z: EstadoZ5, dt: number, nivelTotal: number, eficiencia: number): number {
  if (nivelTotal <= 0 || z.bombas >= MAX_BOMBAS) { z.acumBomba = 0; return 0; }
  z.acumBomba += dt * nivelTotal * Math.max(0, Math.min(1, eficiencia));
  const n = Math.floor(z.acumBomba / SEG_BOMBA);
  z.acumBomba -= n * SEG_BOMBA;
  return Math.min(n, MAX_BOMBAS - z.bombas);
}
export const COSTE_ROMPEHIELOS_PESADO = { oro: 6000, acero: 1500, carbon: 800, eter: 300 } as const;
/** v0.99.440: LA LLAVE DE LA Z5 SE CONSIGUE EN LA Z4 (petición del usuario): un reino del hielo rendido enseña a cruzar el hielo grueso, y la quilla
 *  se forja con materiales de sus colonias. Quien ya tenía el rompehielos pesado lo conserva. */
export const REINOS_PESADO = 1;
export const MAT_ROMPEHIELOS_PESADO = { hierro_meteorico: 12, petroleo: 10 } as const;
/** Ventisca de la superficie: cada cuántos segundos y cuánto avisa antes. */
export const PERIODO_VENTISCA = 480, AVISO_VENTISCA = 45, DURA_VENTISCA = 30;
export const FRIO_Z5_POR_SEG = 0.02; // más frío que la Z4 (0.012)

export interface EstadoZ5 { /** v0.99.308: por dónde se bajó (para volver por la escalera de salida) */ regreso?: { x: number; y: number }; bombas: number; acumBomba: number; abiertas: Record<string, boolean>; minerales: Record<string, number>; amuletos: string[]; estatuas: Record<string, number>; rompehielosPesado: boolean; /** v0.99.311: casillas de cueva ya recorridas (comprimido): lo demás se ve negro */ explorado?: string; /** v0.99.312: filones picados (clave → ms en que se picó) */ picados?: Record<string, number>;
  /** v0.99.327: pueblos y capital del Imperio Topo ya conquistados (clave → ms) */ topo?: Record<string, number>;
  /** v0.99.328: tregua con el Imperio Topo pagada hasta (ms) */ treguaTopo?: number;
  /** v0.99.330: versión del mapa de cuevas con la que se guardó `explorado` (si cambia el generador, se olvida) */ mapa?: number }
/** v0.99.330: versión del generador de cuevas (subirla al cambiar `subterraneo.generar`). */
export const MAPA_SUBT = 327;
export const nuevoZ5 = (): EstadoZ5 => ({ mapa: MAPA_SUBT, bombas: 0, acumBomba: 0, abiertas: {}, minerales: {}, amuletos: [], estatuas: {}, rompehielosPesado: false });
export function normalizarZ5(x?: Partial<EstadoZ5> | null): EstadoZ5 {
  const n = nuevoZ5();
  if (!x) return n;
  n.bombas = Math.max(0, Math.floor(x.bombas ?? 0));
  n.acumBomba = Math.max(0, Number(x.acumBomba) || 0);
  if (x.regreso && Number.isFinite(x.regreso.x) && Number.isFinite(x.regreso.y)) n.regreso = { x: x.regreso.x, y: x.regreso.y };
  n.abiertas = { ...(x.abiertas ?? {}) }; n.minerales = { ...(x.minerales ?? {}) };
  n.amuletos = Array.isArray(x.amuletos) ? x.amuletos.filter((a) => MINERALES.some((m) => m.id === a)) : [];
  if (typeof x.explorado === 'string' && x.mapa === MAPA_SUBT) n.explorado = x.explorado; // v0.99.330: lo explorado con otro mapa de cuevas no vale
  n.mapa = MAPA_SUBT;
  if (x.picados) n.picados = { ...x.picados };
  n.estatuas = { ...(x.estatuas ?? {}) }; n.rompehielosPesado = !!x.rompehielosPesado;
  if (x.topo) n.topo = { ...x.topo };
  if (Number.isFinite(x.treguaTopo)) n.treguaTopo = x.treguaTopo;
  return n;
}
/** ¿Se puede construir el rompehielos pesado? Hace falta el rompehielos normal y un Puerto. */
export function motivoPesado(z: EstadoZ5, tieneRompehielos: boolean, puerto: boolean, reinos: number, mat: (m: keyof typeof MAT_ROMPEHIELOS_PESADO) => number): string | null {
  if (z.rompehielosPesado) return 'Ya lo tienes.';
  if (!tieneRompehielos) return 'Primero construye el rompehielos normal: abre el camino al norte (Z4).';
  if (reinos < REINOS_PESADO) return 'Haz que se rinda un reino del hielo (Z4): ellos saben cruzar el hielo grueso.';
  if (mat('hierro_meteorico') < MAT_ROMPEHIELOS_PESADO.hierro_meteorico || mat('petroleo') < MAT_ROMPEHIELOS_PESADO.petroleo) return `Trae de las colonias del norte (Z4) ${MAT_ROMPEHIELOS_PESADO.hierro_meteorico} de hierro meteórico (tienes ${mat('hierro_meteorico')}) y ${MAT_ROMPEHIELOS_PESADO.petroleo} de petróleo de dinosaurio (tienes ${mat('petroleo')}).`;
  if (!puerto) return 'Hace falta un Puerto.';
  return null;
}
export function abrirCueva(z: EstadoZ5, clave: string): string | null {
  if (z.abiertas[clave]) return null;
  if (z.bombas < 1) return 'Hace falta una bomba (se hacen en la Fábrica de bombas con materiales de las colonias del norte).';
  z.bombas--; z.abiertas[clave] = true; return null;
}
/** Ventisca: ¿en qué fase está la superficie en el segundo t del mundo? 'aviso' | 'ventisca' | 'calma'. */
export function faseVentisca(t: number): 'calma' | 'aviso' | 'ventisca' {
  const p = ((t % PERIODO_VENTISCA) + PERIODO_VENTISCA) % PERIODO_VENTISCA;
  if (p >= PERIODO_VENTISCA - DURA_VENTISCA) return 'ventisca';
  return p >= PERIODO_VENTISCA - DURA_VENTISCA - AVISO_VENTISCA ? 'aviso' : 'calma';
}
/** ¿Se destruyen los edificios de superficie justo ahora? (solo una vez por ventisca, al empezar) */
export const empiezaVentisca = (tAntes: number, tAhora: number) => faseVentisca(tAntes) !== 'ventisca' && faseVentisca(tAhora) === 'ventisca';

// ---------------- Biomas subterráneos ----------------
export type Luz = 'oscuro' | 'tenue' | 'media' | 'brillante';
export interface BiomaZ5 {
  id: string; nombre: string; color: string; suelo: string; luz: Luz; calor: number; // calor: -1 gélido .. 1 abrasador
  vegetacion: string[]; animales: string[]; monstruos: string[]; minerales: string[]; // 5 nombres de mineral exclusivo
}
const B = (id: string, nombre: string, color: string, suelo: string, luz: Luz, calor: number, vegetacion: string[], animales: string[], monstruos: string[], minerales: string[]): BiomaZ5 =>
  ({ id, nombre, color, suelo, luz, calor, vegetacion, animales, monstruos, minerales });
const BIOMAS_DESORDEN: BiomaZ5[] = [
  B('galerias', 'Galerías de piedra', '#6b6460', '#4a4540', 'tenue', 0, ['liquen gris', 'raíz colgante', 'musgo seco'], ['murciélago de roca', 'ciempiés ciego', 'rata minera'], ['gusano de roca', 'golem de pizarra'], ['Cuarzo grisáceo', 'Pizarra sonora', 'Mica plateada', 'Basalto cantor', 'Granito de eco']),
  B('hongos', 'Bosque de hongos gigantes', '#3b5fa8', '#26304f', 'media', 0.1, ['seta gigante azul', 'esporas luminosas', 'helecho de cueva'], ['escarabajo de seta', 'caracol lumínico', 'polilla pálida'], ['hongo andante', 'señor de las esporas'], ['Micelita', 'Esporita azul', 'Pileo de ópalo', 'Hifa de oro', 'Cuajo de luz']),
  B('lago', 'Lago subterráneo', '#2b6f8c', '#1d3b4a', 'tenue', -0.1, ['junco ciego', 'alga lunar', 'nenúfar pálido'], ['pez ciego', 'salamandra blanca', 'cangrejo de cueva'], ['anguila abisal', 'kraken ciego'], ['Perla negra', 'Coral mudo', 'Nácar profundo', 'Azurita líquida', 'Lágrima de roca']),
  B('cristales', 'Cristales vivos', '#9b6bd6', '#43305f', 'brillante', 0, ['cristal brote', 'flor de geoda', 'racimo de amatista'], ['lagarto de cristal', 'mariposa de vidrio', 'araña prisma'], ['golem de cristal', 'centinela facetado'], ['Amatista viva', 'Berilo canto', 'Topacio hondo', 'Selenita', 'Diamante en bruto']),
  B('fundicion', 'Fundición profunda', '#c8481f', '#3a1f17', 'brillante', 1, ['liquen de ascua', 'cañas de cenizas', 'flor de magma'], ['salamandra de fuego', 'lagarto de lava', 'murciélago de humo'], ['elemental de magma', 'coloso de escoria'], ['Hierro estelar', 'Cobre rojo', 'Obsidiana ardiente', 'Rubí de forja', 'Azufre vivo']),
  B('catacumbas', 'Catacumbas', '#a8a08a', '#3c382d', 'oscuro', -0.2, ['hiedra de hueso', 'musgo funerario', 'flor de ceniza'], ['cuervo de cripta', 'rata de osario', 'escarabajo tumbal'], ['esqueleto guardián', 'rey exánime'], ['Hueso fósil', 'Ónix real', 'Plata funeraria', 'Jade de sepulcro', 'Ámbar de tumba']),
  B('nido', 'Nido de insectos', '#a8892b', '#4a3b17', 'tenue', 0.3, ['panal seco', 'raíz de resina', 'flor melosa'], ['abeja de cueva', 'oruga gigante', 'hormiga obrera'], ['reina de la colmena', 'avispón acorazado'], ['Ámbar vivo', 'Cera mineral', 'Quitina dorada', 'Seda de roca', 'Miel petrificada']),
  B('abismo', 'Abismo', '#1a1530', '#0c0a18', 'oscuro', -0.3, ['sombra rastrera', 'tentáculo de raíz'], ['ojo flotante', 'pez de fosa', 'larva de vacío'], ['devorador del abismo', 'sombra sin rostro'], ['Vacío sólido', 'Estrella negra', 'Hematita nocturna', 'Cristal de abismo', 'Polvo de sombra']),
  B('hielo', 'Cavernas de hielo eterno', '#8fd0e6', '#2f4d5a', 'media', -1, ['musgo helado', 'flor de escarcha', 'cañas de cristal'], ['oso de hielo ciego', 'zorro blanco', 'pingüino de cueva'], ['yeti de gruta', 'dragón de escarcha'], ['Hielo eterno', 'Zafiro polar', 'Aguamarina', 'Cuarzo de escarcha', 'Perla de nieve']),
  B('geiseres', 'Géiseres y aguas termales', '#6bb89f', '#36493f', 'media', 0.6, ['alga termal', 'helecho de vapor', 'junco tibio'], ['rana de vapor', 'garza de cueva', 'tortuga termal'], ['elemental de vapor', 'hidra hirviente'], ['Geiserita', 'Travertino', 'Turquesa termal', 'Sal rosa', 'Cobre verde']),
  B('salinas', 'Salinas blancas', '#e6e0d0', '#7a7466', 'media', 0.2, ['sosa blanca', 'cardo de sal', 'coral seco'], ['lagarto de sal', 'escorpión pálido', 'mosca salina'], ['coloso de sal', 'escorpión rey'], ['Halita pura', 'Cristal de sal', 'Yeso fino', 'Nitro blanco', 'Sal estrella']),
  B('selva', 'Selva bajo la roca', '#2f8a3c', '#2b4a26', 'media', 0.5, ['liana luminosa', 'helecho gigante', 'orquídea de cueva'], ['mono ciego', 'rana venenosa', 'serpiente de raíz'], ['planta carnívora gigante', 'jaguar de las sombras'], ['Esmeralda viva', 'Jade verde', 'Malaquita', 'Savia fósil', 'Peridoto']),
  B('forja_enana', 'Ciudades-mina enanas', '#b48a4a', '#4d3b24', 'media', 0.3, ['hongo de farol', 'barba de mina'], ['topo cavador', 'cabra de mina', 'murciélago minero'], ['autómata de mina', 'trol de cantera'], ['Mithril', 'Adamantita', 'Oro negro', 'Electro', 'Platino hondo']),
  B('ruinas', 'Ruinas hundidas', '#9a8f6e', '#4a4433', 'tenue', 0, ['hiedra antigua', 'flor de ruina', 'musgo dorado'], ['gato de ruina', 'lechuza ciega', 'lagartija de piedra'], ['guardián antiguo', 'espectro de arquitecto'], ['Bronce antiguo', 'Lapislázuli', 'Cornalina', 'Marfil fósil', 'Piedra rúnica']),
  B('tormenta', 'Cavernas de tormenta', '#5a6fb0', '#2a3050', 'media', 0, ['arbusto estático', 'flor eléctrica', 'liquen de chispas'], ['murciélago eléctrico', 'rata chispa', 'luciérnaga rayo'], ['elemental del rayo', 'ave del trueno de cueva'], ['Fulgurita', 'Magnetita', 'Cuarzo de rayo', 'Cobre eléctrico', 'Ceniza de tormenta']),
  B('luz_fria', 'Jardín de luz fría', '#6fe0d0', '#254d4a', 'brillante', -0.2, ['flor lunar', 'helecho de luz', 'enredadera aurora'], ['luciérnaga gigante', 'ciervo pálido', 'colibrí de cueva'], ['hada oscura', 'guardián del jardín'], ['Piedra lunar', 'Opalo boreal', 'Cuarzo aurora', 'Estaño lunar', 'Rocío sólido']),
  B('gusanos', 'Túneles de gusanos', '#8a5a3a', '#3b281a', 'oscuro', 0.2, ['raíz hambrienta', 'moho pardo'], ['lombriz pálida', 'escarabajo enterrador', 'topo ciego'], ['gusano devorador', 'madre de las larvas'], ['Arcilla roja', 'Hierro pardo', 'Jaspe de tierra', 'Cuerno fósil', 'Barro de oro']),
  B('humo', 'Pozos de gas y humo', '#6d7a5a', '#2b3025', 'oscuro', 0.4, ['cañas ponzoñosas', 'liquen de gas', 'moho verde'], ['pájaro de mina', 'rata inmune', 'salamandra de gas'], ['espectro de gas', 'quimera tóxica'], ['Azufre amarillo', 'Antimonio', 'Cinabrio', 'Arsénico gris', 'Piedra de humo']),
  B('osario_dragon', 'Cementerio de dragones', '#c0b090', '#3f382a', 'tenue', 0.1, ['hiedra de escama', 'flor de colmillo', 'musgo de ceniza'], ['carroñero alado', 'lagarto huesudo', 'cuervo de ceniza'], ['dragón no-muerto', 'sombra de wyrm'], ['Escama fósil', 'Colmillo de dragón', 'Corazón de ascua', 'Hueso de wyrm', 'Ónice dracónico']),
  B('corazon', 'Corazón de la Tierra', '#e0a030', '#5a3a14', 'brillante', 0.9, ['árbol de fuego', 'flor de núcleo', 'raíz incandescente'], ['fénix menor', 'serpiente de oro', 'lagarto solar'], ['guardián del núcleo', 'titán ígneo'], ['Oricalco', 'Estrella fundida', 'Sol sólido', 'Corazón de tierra', 'Gema primigenia']),
];
/** En el orden de la rejilla subterránea (mundo/subterraneo.ts). */
export const BIOMAS_Z5: BiomaZ5[] = [...BIOMAS_DESORDEN].sort((a, b) => (ORDEN_BIOMAS as readonly string[]).indexOf(a.id) - (ORDEN_BIOMAS as readonly string[]).indexOf(b.id));
export const biomaZ5 = (id: string) => BIOMAS_Z5.find((b) => b.id === id);

// ---------------- Minerales exclusivos (100) ----------------
export type Estadistica = 'ataque' | 'defensa' | 'vida' | 'velocidad' | 'produccion' | 'oro' | 'comida' | 'suerte';
export const ESTADISTICAS: Estadistica[] = ['ataque', 'defensa', 'vida', 'velocidad', 'produccion', 'oro', 'comida', 'suerte'];
export interface MineralZ5 { id: string; nombre: string; bioma: string; rareza: 1 | 2 | 3 | 4 | 5; stat: Estadistica; }
const idDe = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
export const MINERALES: MineralZ5[] = BIOMAS_Z5.flatMap((b, i) => b.minerales.map((n, j) => ({
  id: idDe(n), nombre: n, bioma: b.id, rareza: (j + 1) as MineralZ5['rareza'], stat: ESTADISTICAS[(i * 3 + j * 5) % ESTADISTICAS.length],
})));
export const mineral = (id: string) => MINERALES.find((m) => m.id === id);
/** Valor de un amuleto según la rareza del mineral (porcentaje que sube la estadística). */
export const BONO_AMULETO = [0, 2, 4, 7, 11, 16];
/** nombre de cada estadística tal como se escribe en pantalla */
export const NOMBRE_STAT: Record<Estadistica, string> = { ataque: 'ataque', defensa: 'defensa', vida: 'vida', velocidad: 'velocidad', produccion: 'producción', oro: 'oro', comida: 'comida', suerte: 'suerte' };
export const MAX_AMULETOS = 6;
export const COSTE_AMULETO = (m: MineralZ5) => ({ mineral: 3 + m.rareza, oro: 200 * m.rareza });
export function fabricarAmuleto(z: EstadoZ5, id: string, oro: number): string | null {
  const m = mineral(id);
  if (!m) return 'Mineral desconocido.';
  if (z.amuletos.includes(id)) return 'Ya tienes ese amuleto.';
  if (z.amuletos.length >= MAX_AMULETOS) return 'No caben más amuletos.';
  const c = COSTE_AMULETO(m);
  if ((z.minerales[id] ?? 0) < c.mineral) return 'Faltan minerales.';
  if (oro < c.oro) return 'Falta oro.';
  z.minerales[id] -= c.mineral; z.amuletos.push(id); return null;
}
/** E096: quitarse un amuleto para poner otro mejor (se rompe: el mineral no vuelve) */
export function quitarAmuleto(z: EstadoZ5, id: string): boolean { const i = z.amuletos.indexOf(id); if (i < 0) return false; z.amuletos.splice(i, 1); return true; }
/** Suma de bonos de los amuletos puestos, por estadística (fracción: 0.04 = +4%). */
export function bonoAmuletos(z: EstadoZ5): Record<Estadistica, number> {
  const o = Object.fromEntries(ESTADISTICAS.map((s) => [s, 0])) as Record<Estadistica, number>;
  for (const id of z.amuletos) { const m = mineral(id); if (m) o[m.stat] += BONO_AMULETO[m.rareza] / 100; }
  return o;
}

// ---------------- Estatuas ----------------
export interface EstatuaZ5 { id: string; nombre: string; mineral: string; cantidad: number; efecto: Estadistica; bono: number }
/** Una gran estatua por cada mineral de rareza 5 y 4 (40 en total): bonos permanentes mientras se mantenga en pie. */
export const ESTATUAS: EstatuaZ5[] = MINERALES.filter((m) => m.rareza >= 4).map((m) => ({
  id: 'estatua_' + m.id, nombre: 'Estatua de ' + m.nombre, mineral: m.id, cantidad: 40 * m.rareza, efecto: m.stat, bono: m.rareza === 5 ? 0.08 : 0.04,
}));
export function levantarEstatua(z: EstadoZ5, id: string): string | null {
  const e = ESTATUAS.find((s) => s.id === id);
  if (!e) return 'Estatua desconocida.';
  if (z.estatuas[id]) return 'Ya está levantada.';
  if ((z.minerales[e.mineral] ?? 0) < e.cantidad) return 'Faltan minerales.';
  z.minerales[e.mineral] -= e.cantidad; z.estatuas[id] = 1; return null;
}
export function bonoEstatuas(z: EstadoZ5): Record<Estadistica, number> {
  const o = Object.fromEntries(ESTADISTICAS.map((s) => [s, 0])) as Record<Estadistica, number>;
  for (const e of ESTATUAS) if (z.estatuas[e.id]) o[e.efecto] += e.bono;
  return o;
}
/** Minerales de las otras zonas que también se encuentran bajo la Z5 (sin petróleo). */
export const RECURSOS_COMUNES_Z5 = ['hierro', 'cobre', 'carbon', 'piedra', 'oro', 'eter'] as const;

// ---------------- Bocas de cueva de la superficie ----------------
export interface BocaCueva { clave: string; x: number; y: number; bioma: string }
export const CELDA_BOCA = 90;
import { ALTO, Y_SUP, ANCHO, T, azar, SUELO_SUBT, esSueloSubt } from '../mundo/mundo';
/** Bocas de cueva selladas del desierto nevado (deterministas, una por celda con cierta probabilidad). Sin nada en el mundo de arriba. */
export function bocasEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number): BocaCueva[] {
  const out: BocaCueva[] = [];
  y0 = Math.max(y0, ALTO); y1 = Math.min(y1, Y_SUP - 1); if (y0 > y1) return out;
  for (let j = Math.floor(y0 / CELDA_BOCA); j <= Math.floor(y1 / CELDA_BOCA); j++)
    for (let i = Math.floor(x0 / CELDA_BOCA); i <= Math.floor(x1 / CELDA_BOCA); i++) {
      if (azar(i, j, 5501) > 0.45) continue;
      const x = i * CELDA_BOCA + 10 + Math.floor(azar(i, j, 5502) * (CELDA_BOCA - 20)), y = j * CELDA_BOCA + 10 + Math.floor(azar(i, j, 5503) * (CELDA_BOCA - 20));
      if (x < 0 || x >= ANCHO || y < ALTO || y >= Y_SUP) continue;
      let ok = true;
      for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1 && ok; dx++) { const t = tipoEn(x + dx, y + dy); ok = t === T.DESIERTO_NEVADO || t === T.GLACIAR || t === T.MONTANA_HIELO; }
      if (!ok) continue;
      out.push({ clave: `boca:${i},${j}`, x: x + 0.5, y: y + 0.5, bioma: BIOMAS_Z5[Math.floor(azar(i, j, 5504) * BIOMAS_Z5.length)].id });
    }
  return out;
}
/** ¿Hay una boca (da igual su estado)? */
export const hayBomba = (_z: EstadoZ5, clave: string) => clave.startsWith('boca:');
export const bocaCercana = (bocas: BocaCueva[], x: number, y: number, r = 3) => bocas.find((b) => Math.hypot(b.x - x, b.y - y) <= r) ?? null;

// v0.99.311: memoria de las cuevas recorridas. 1 byte por casilla (0 = sin pisar, 1 = vista); se guarda por tramos alternos.
/** Casillas a la redonda que ve el Rey en la oscuridad según la luz del bioma. */
export const RADIO_VISTA_SUBT = { brillante: 32, media: 26, tenue: 21, oscuro: 15 } as const;
export function codificarExplorado(m: Uint8Array): string {
  const out: string[] = []; let cur = 0, n = 0;
  for (let i = 0; i < m.length; i++) { const v = m[i] ? 1 : 0; if (v === cur) n++; else { out.push(n.toString(36)); cur = v; n = 1; } }
  out.push(n.toString(36));
  return out.join(',');
}
export function decodificarExplorado(t: string | undefined, largo: number): Uint8Array {
  const m = new Uint8Array(largo);
  if (!t) return m;
  let i = 0, v = 0;
  for (const p of t.split(',')) { const n = parseInt(p, 36) || 0; if (v) m.fill(1, i, Math.min(largo, i + n)); i += n; v ^= 1; if (i >= largo) break; }
  return m;
}

// ---------------- v0.99.312: filones de las cuevas ----------------
export interface Filon { clave: string; x: number; y: number; bioma: number; mineral: string; rareza: number }
export const CELDA_FILON = 14, MS_REBROTE = 15 * 60 * 1000;
/** Filones (deterministas): como mucho uno por celda de 14 casillas, sobre suelo de cueva. El mineral sale del bioma; lo raro es más escaso. */
export function filonesEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number): Filon[] {
  const out: Filon[] = [];
  y0 = Math.max(y0, Y_SUP); if (y0 > y1) return out;
  for (let j = Math.floor(y0 / CELDA_FILON); j <= Math.floor(y1 / CELDA_FILON); j++)
    for (let i = Math.floor(x0 / CELDA_FILON); i <= Math.floor(x1 / CELDA_FILON); i++) {
      if (azar(i, j, 6601) > 0.42) continue;
      const x = i * CELDA_FILON + 2 + Math.floor(azar(i, j, 6602) * (CELDA_FILON - 4)), y = j * CELDA_FILON + 2 + Math.floor(azar(i, j, 6603) * (CELDA_FILON - 4));
      const t = tipoEn(x, y), b = t - SUELO_SUBT;
      if (!esSueloSubt(t)) continue;
      const u = azar(i, j, 6604), k = u < 0.4 ? 0 : u < 0.68 ? 1 : u < 0.86 ? 2 : u < 0.96 ? 3 : 4;
      const m = MINERALES.find((q) => q.bioma === BIOMAS_Z5[b].id && q.rareza === k + 1);
      if (m) out.push({ clave: `fil:${i},${j}`, x: x + 0.5, y: y + 0.5, bioma: b, mineral: m.id, rareza: m.rareza });
    }
  return out;
}
export const filonCercano = (fs: Filon[], x: number, y: number, r = 1.8) => fs.find((f) => Math.hypot(f.x - x, f.y - y) <= r) ?? null;
export const filonAgotado = (z: EstadoZ5, clave: string, ahora: number) => (z.picados?.[clave] ?? 0) + MS_REBROTE > ahora;
/** Pica un filón: da 1-3 unidades de su mineral y, a veces, un recurso común (hierro, cobre, carbón, piedra, oro o éter). */
export function picarFilon(z: EstadoZ5, f: Filon, ahora: number, suerte = 0): { texto: string; comun?: { rec: string; n: number } } | { error: string } {
  if (filonAgotado(z, f.clave, ahora)) return { error: 'Este filón está agotado: tardará unos minutos en rebrotar.' };
  (z.picados ??= {})[f.clave] = ahora;
  const n = 1 + Math.floor(azar(Math.floor(ahora / 1000), f.rareza, 6605) * 3) + (azar(Math.floor(ahora / 1000), f.rareza, 6608) < suerte * 4 ? 1 : 0); // la suerte de los amuletos: unidad extra
  z.minerales[f.mineral] = (z.minerales[f.mineral] ?? 0) + n;
  const comun = azar(Math.floor(ahora / 1000), f.rareza, 6606) < 0.35 ? { rec: RECURSOS_COMUNES_Z5[Math.floor(azar(Math.floor(ahora / 777), f.rareza, 6607) * RECURSOS_COMUNES_Z5.length)], n: 8 + 4 * f.rareza } : undefined;
  return { texto: `${n} × ${mineral(f.mineral)!.nombre}`, comun };
}

/** v0.99.313: suma de amuletos y estatuas por estadística (fracción: 0.1 = +10 %). */
export function bonosZ5(z: EstadoZ5): Record<Estadistica, number> {
  const a = bonoAmuletos(z), e = bonoEstatuas(z);
  return Object.fromEntries(ESTADISTICAS.map((k) => [k, a[k] + e[k]])) as Record<Estadistica, number>;
}

// ---------------- v0.99.496 (H039): la tropa baja y sube con el Rey ----------------
/** Los que están a esto del Rey pasan con él por la boca o la escalera; los que le siguen y están más atrás se cuentan, para decirlo antes. */
export const GRUPO_BOCA = 14, GRUPO_ATRAS = 90;
interface Tropa { x: number; y: number; bando: string; vida: number; orden?: unknown }
export function grupoBoca<U extends Tropa>(us: readonly U[], rey: { x: number; y: number }, pasa: (u: U) => boolean = () => true) {
  const siguen = us.filter((u) => u.bando === 'rey' && u.vida > 0 && !u.orden && pasa(u) && Math.hypot(u.x - rey.x, u.y - rey.y) < GRUPO_ATRAS);
  return { van: siguen.filter((u) => Math.hypot(u.x - rey.x, u.y - rey.y) < GRUPO_BOCA), total: siguen.length };
}
/** Hasta `n` casillas unidas a pie con (x, y), de la más cercana a la más lejana. */
export function sitiosGrupo(x: number, y: number, n: number, pisa: (x: number, y: number) => boolean, nivel: (x: number, y: number) => number): { x: number; y: number }[] {
  const x0 = Math.floor(x), y0 = Math.floor(y), out: { x: number; y: number }[] = [], vistas = new Set([x0 + ',' + y0]), cola: [number, number][] = [[x0, y0]];
  for (let i = 0; i < cola.length && i < 1500 && out.length < n; i++) {
    const [cx, cy] = cola[i]; if (i) out.push({ x: cx + 0.5, y: cy + 0.5 });
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      const a = cx + dx, b = cy + dy, k = a + ',' + b;
      if (!vistas.has(k) && pisa(a, b) && nivel(a, b) === nivel(cx, cy)) { vistas.add(k); cola.push([a, b]); }
    }
  }
  return out;
}
export const textoGrupo = (van: number, total: number, verbo: 'Baja' | 'Sube') => (!total ? '' : `${verbo}${van === 1 ? '' : 'n'} ${van === total ? (van === 1 ? 'contigo tu soldado' : `contigo tus ${van} soldados`) : `${van} de ${total}: ${total - van === 1 ? 'el otro está' : 'los demás están'} lejos`}`);
