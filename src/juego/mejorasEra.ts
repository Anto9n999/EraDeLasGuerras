
import { coma } from './numeros';
import { FE_IDS, FE, NOMBRES_ERA as NOMB_FE, type IdFe } from './fe50';// v1.0.0-rc.9/10 — Los edificios antiguos cambian de aspecto con la era Y mejoran de verdad.
// REGLA (CLAUDE.md): todo edificio que siga siendo útil al cambiar de era se apunta AQUÍ con sus 5 nombres y
// sus 5 valores, y su dibujo de cada era va en render/edificios.ts (ERA_DIB está tipado con este registro:
// si falta el dibujo, `tsc` avisa). El índice es la era - 1 (0 = Tribal ... 4 = Éter).
interface Mejora {
  nombres: string[]; // nombre de la mejora en cada era (lo que se ve en el dibujo)
  valores: number[]; // el número que cambia la jugabilidad (multiplicador, plazas…)
  texto: (v: number, i: number) => string; // frase para el panel del edificio
}
const x = (v: number) => String(v).replace('.', ',');

export const TORRE_ALCANCE = [0, 1, 2, 3, 4];
export const CUARTEL_TIEMPO = [1, 0.9, 0.8, 0.7, 0.6];

const VALORES_FE = [1, 1.3, 1.7, 2.2, 3];
/** v0.99.97: las 50 mejoras de la fe, generadas (cada edificio: «Nombre rústico … Nombre del éter»). */
const MEJORAS_FE = Object.fromEntries(FE_IDS.map((id) => [id, { nombres: NOMB_FE.map((n) => (n === 'del éter' && / éter$/.test(FE[id].nombre) ? FE[id].nombre : `${FE[id].nombre} ${n}`)), valores: VALORES_FE,
  texto: (v: number) => Object.entries(FE[id].ef).map(([k, e]) => `${k === 'animo' ? 'ánimo' : k === 'oro' ? 'oro' : k === 'prod' ? 'producción' : k === 'ataque' ? 'ataque' : k === 'crimen' ? 'crimen' : 'salud'} ${k === 'crimen' ? `−${coma(e! * v, 1)}` : k === 'animo' ? `${e! >= 0 ? '+' : '−'}${coma(Math.abs(e! * v), 1)}` : `+${coma(e! * v * 100, 1)} %`}`).join(' · ') + ' por nivel' }])) as unknown as Record<IdFe, Mejora>;

export const MEJORAS = {
  ...MEJORAS_FE,
  granja: { nombres: ['Azada de hueso', 'Arado de hierro', 'Segadora de vapor', 'Tractor de carbón', 'Cultivo de éter'],
    valores: [1, 1.1, 1.25, 1.4, 1.6], texto: (v) => `comida ×${x(v)}` },
  aserradero: { nombres: ['Sierra de mano', 'Sierra hidráulica', 'Aserradero de vapor', 'Sierra mecánica', 'Sierra de éter'],
    valores: [1, 1.1, 1.25, 1.4, 1.6], texto: (v) => `madera ×${x(v)}` },
  cantera: { nombres: ['Pico de piedra', 'Pico de hierro', 'Perforadora de vapor', 'Dinamita', 'Taladro de éter'],
    valores: [1, 1.1, 1.25, 1.4, 1.6], texto: (v) => `piedra ×${x(v)}` },
  mina: { nombres: ['Pozo de mano', 'Mina entibada', 'Vagonetas de vapor', 'Minería industrial', 'Taladro de éter'],
    valores: [1, 1.1, 1.3, 1.5, 1.8], texto: (v) => `hierro ×${x(v)}` },
  almejero: { nombres: ['Rastrillos de hueso', 'Rastrillos de hierro', 'Draga de vapor', 'Draga de carbón', 'Criba de éter'], valores: [1, 1.1, 1.25, 1.4, 1.6], texto: (v) => `almejas ×${x(v)}` },
  mejillonera: { nombres: ['Cuerdas de liana', 'Bateas de troncos', 'Bateas con cabrestante', 'Bateas de acero', 'Bateas de éter'], valores: [1, 1.1, 1.25, 1.4, 1.6], texto: (v) => `mejillones ×${x(v)}` },
  ahumadero: { nombres: ['Hoguera de ramas', 'Horno de humo', 'Ahumadero de vapor', 'Cámaras de humo frío', 'Ahumado de éter'], valores: [1, 1, 1.25, 1.5, 2], texto: (v) => `comida del mar +${x(Math.round(12 * v))} % por nivel` },
  langostera: { nombres: ['Nasas de mimbre', 'Nasas de hierro', 'Grúa de vapor', 'Jaulas de acero', 'Nasas de éter'], valores: [1, 1.1, 1.25, 1.4, 1.6], texto: (v) => `langostas ×${x(v)}` },
  ostreria: { nombres: ['Mesas de piedra', 'Mesas de madera', 'Mesas con bomba', 'Balsas de acero', 'Balsas de éter'], valores: [1, 1.1, 1.25, 1.4, 1.6], texto: (v) => `ostras y perlas ×${x(v)}` },
  algario: { nombres: ['Charca de algas', 'Balsa de algas', 'Tanques de cobre', 'Tanques de acero', 'Tubos de éter'], valores: [1, 1.1, 1.25, 1.4, 1.6], texto: (v) => `algas ×${x(v)}` },
  pesqueria: { nombres: ['Redes de lianas', 'Barcas de remos', 'Pesquero de vapor', 'Arrastrero de carbón', 'Redes de éter'],
    valores: [1, 1.1, 1.25, 1.4, 1.6], texto: (v) => `pesca ×${x(v)}` },
  almacen: { nombres: ['Cobertizo', 'Granero de piedra', 'Silos de vapor', 'Silos industriales', 'Almacén de éter'],
    valores: [1, 1.25, 1.5, 2, 3], texto: (v) => `capacidad ×${x(v)}` },
  mercado: { nombres: ['Trueque', 'Puesto con balanza', 'Lonja de vapor', 'Bolsa', 'Mercado de éter'],
    valores: [0, 0.03, 0.06, 0.1, 0.15], texto: (v) => `vendes a +${Math.round(v * 100)} % del precio base` },
  criadero: { nombres: ['Corral de paja', 'Corral de piedra', 'Establo de vapor', 'Establo industrial', 'Invernadero de éter'],
    valores: [0, 1, 1, 2, 3], texto: (v) => `+${v} ${v === 1 ? 'plaza' : 'plazas'} por nivel` },
  incubadora: { nombres: ['Nido de brasas', 'Horno de arcilla', 'Incubadora de vapor', 'Incubadora eléctrica', 'Nido de éter'],
    valores: [1, 1.1, 1.2, 1.35, 1.5], texto: (v) => `los huevos eclosionan ×${x(v)} más rápido` },
  torre: { nombres: ['Arqueros de madera', 'Ballesta de torre', 'Mosquetes', 'Fusiles de repetición', 'Rayo de éter'],
    valores: [1, 1.4, 2, 2.8, 4], texto: (v, i) => `daño ×${x(v)}, alcance +${TORRE_ALCANCE[i]}` },
  cuartel: { nombres: ['Empalizada', 'Cuartel de piedra', 'Cuartel de vapor', 'Cuartel industrial', 'Cuartel de éter'],
    valores: CUARTEL_TIEMPO.map((t) => 1 / t), texto: (v) => `entrena ${Math.round((v - 1) * 100)} % más rápido` },
  cochera: { nombres: ['Porteadores a pie', 'Carretas de bueyes', 'Carros de vapor', 'Camiones', 'Globos de carga de éter'],
    valores: [1.2, 1.8, 2.6, 3.6, 5], texto: (v) => `los almacenes llegan ×${x(v)} más lejos` },
  teatro: { nombres: ['Anfiteatro de piedra', 'Teatro de ópera', 'Teatro de vapor', 'Cine', 'Gran ópera de éter'],
    valores: [1, 1.4, 1.9, 2.6, 3.5], texto: (v) => `fiestas ×${x(v)} más generosas y +${Math.round(v * 6)} de ánimo` },
  ganaderia: { nombres: ['Majada de piedra', 'Cortijo con establos', 'Vaquería de vapor', 'Granja modelo con ordeño mecánico', 'Granja de éter'],
    valores: [1, 1.2, 1.45, 1.75, 2.1], texto: (v) => `el ganado da ×${x(v)}` },
  molino: { nombres: ['Molino de viento', 'Aceña de río', 'Molino de vapor', 'Harinera de rodillos', 'Molino de éter'],
    valores: [1.15, 1.2, 1.3, 1.4, 1.55], texto: (v) => `las granjas cercanas producen +${Math.round((v - 1) * 100)} %` },
  escuela: { nombres: ['Escuela de la aldea', 'Escuela de gramática', 'Escuela de vapor', 'Instituto', 'Academia del éter'],
    valores: [10, 12, 14, 16, 18], texto: (v) => `da Educación a las casas a ${v} casillas` },
  fuente: { nombres: ['Pozo de piedra', 'Fuente de mármol', 'Fuente de vapor', 'Depósito de agua', 'Fuente de éter'],
    valores: [1, 1.4, 2, 2.8, 4], texto: (v) => `abastece a ${Math.round(25 * v)} vecinos por nivel` },
  cuerpo_guardia: { nombres: ['Hoguera de vigías', 'Cuerpo de guardia', 'Guardia de faroles de gas', 'Gendarmería de vapor', 'Vigilancia del éter'],
    valores: [2, 2, 3, 3, 4], texto: (v) => `${v} guardias por nivel` },
  farola: { nombres: ['Antorcha de brea', 'Farol de aceite', 'Farola de gas', 'Farola de arco de carbón', 'Farol de éter'],
    valores: [4, 5, 6, 7, 8], texto: (v) => `ilumina ${v} casillas a la redonda (+0,5 por nivel)` },
  estatua: { nombres: ['Tótem de piedra', 'Estatua de mármol', 'Estatua de bronce con caldera', 'Monumento de hierro', 'Coloso de latón y éter'],
    valores: [4, 5, 6, 7, 9], texto: (v) => `+${v} de ánimo por nivel` },
  parque: { nombres: ['Arboleda', 'Jardín con senderos', 'Parque de farolas de gas', 'Parque urbano', 'Jardín de éter'],
    valores: [1, 1.2, 1.5, 1.8, 2.2], texto: (v) => `+${x(Math.round(7 * v * 10) / 10)} de ánimo por nivel` },
  despensa: { nombres: ['Puesto de comida', 'Tienda de ultramarinos', 'Almacén de vapor', 'Supermercado', 'Mercado de éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `compra hasta ${Math.round(30 * v)} comida/min por nivel` },
  plaza: { nombres: ['Plaza de tierra', 'Plaza con estandartes', 'Plaza de farolas de gas', 'Plaza con quioscos', 'Plaza de cristal flotante'],
    valores: [1, 1.15, 1.3, 1.5, 1.8], texto: (v) => `ánimo ×${x(v)}` },
  templo: { nombres: ['Altar de escamas', 'Templo de la Escama', 'Templo de vapor', 'Catedral industrial', 'Santuario de éter'],
    valores: [1, 1.15, 1.3, 1.5, 1.8], texto: (v) => `ánimo ×${x(v)}` },
  ayuntamiento: { nombres: ['Consejo de ancianos', 'Casa del concejo', 'Ayuntamiento de vapor', 'Ayuntamiento con reloj eléctrico', 'Ayuntamiento de éter'],
    valores: [0.1, 0.15, 0.2, 0.27, 0.35], texto: (v) => `impuestos +${Math.round(v * 100)} %` },
  plaza_armas: { nombres: ['Corro de los guerreros', 'Plaza de armas', 'Patio de revista', 'Explanada militar', 'Explanada del éter'],
    valores: [24, 30, 36, 42, 48], texto: (v) => `caben ${v} soldados formados` },
  campo_tiro: { nombres: ['Dianas de paja', 'Campo de ballesteros', 'Galería de tiro de vapor', 'Campo de fusileros', 'Campo de tiro de éter'],
    valores: [0.1, 0.15, 0.2, 0.27, 0.35], texto: (v) => `tus tropas a distancia pegan +${Math.round(v * 100)} %` },
  arsenal: { nombres: ['Arsenal de pieles', 'Armería de hierro', 'Arsenal de vapor', 'Arsenal industrial', 'Arsenal de éter'],
    valores: [0.08, 0.1, 0.13, 0.16, 0.2], texto: (v) => `tus tropas reciben −${Math.round(v * 100)} % de daño` },
  ballesta: { nombres: ['Ballesta de madera', 'Ballesta de hierro', 'Ballesta de vapor', 'Lanzavirotes de repetición', 'Ballesta de éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `daño ×${x(v)}` },
  foso: { nombres: ['Zanja con estacas', 'Foso con agua', 'Foso con compuertas de vapor', 'Foso con alambre de espino', 'Foso de éter'],
    valores: [0.45, 0.5, 0.55, 0.62, 0.7], texto: (v) => `frena a los enemigos un ${Math.round(v * 100)} %` },
  gremio: { nombres: ['Gremio de porteadores', 'Gremio de carreteros', 'Compañía del vapor', 'Compañía de transportes', 'Gremio del éter'],
    valores: [1.2, 1.3, 1.4, 1.55, 1.75], texto: (v) => `caravanas ×${x(v)} más rápidas` },
  gabinete: { nombres: ['Choza del sabio', 'Taller de relojeros', 'Gabinete de vapor', 'Laboratorio eléctrico', 'Gabinete de éter'],
    valores: [0.3, 0.4, 0.5, 0.65, 0.85], texto: (v) => `investigación +${Math.round(v * 100)} %` },
  laboratorio: { nombres: ['Cabaña del chamán', 'Laboratorio de alquimia', 'Destilería de vapor', 'Laboratorio químico', 'Laboratorio de éter'],
    valores: [1.2, 1.3, 1.45, 1.6, 1.85], texto: (v) => `pociones y platos duran ×${x(v)}` },
  domador: { nombres: ['Choza del domador', 'Casa del domador', 'Escuela de doma de vapor', 'Instituto de doma', 'Santuario del éter'],
    valores: [0.1, 0.13, 0.17, 0.22, 0.3], texto: (v) => `capturas +${Math.round(v * 100)} % y crías que crecen un ${Math.round(v * 100)} % antes` },
  establo: { nombres: ['Cercado de raptores', 'Establo de piedra', 'Establo de vapor', 'Establo eléctrico', 'Establo de éter'],
    valores: [1.1, 1.18, 1.27, 1.38, 1.5], texto: (v) => `lagartos ×${x(v)} de vida y ataque` },
  corral: { nombres: ['Empalizada de troncos', 'Corral de piedra', 'Corral con grúa de vapor', 'Corral electrificado', 'Corral de éter'],
    valores: [1.1, 1.18, 1.27, 1.38, 1.5], texto: (v) => `dinosaurios ×${x(v)} de vida y ataque` },
  nido_dragones: { nombres: ['Peñasco de nidos', 'Nido de dragones', 'Nido con calderas', 'Nido de acero', 'Nido de éter'],
    valores: [1.1, 1.18, 1.27, 1.38, 1.5], texto: (v) => `dragones y míticos ×${x(v)} de vida y ataque` },
  trono: { nombres: ['Trono de pieles', 'Salón del Trono', 'Salón del Trono de vapor', 'Salón de audiencias', 'Trono de éter'],
    valores: [20, 35, 55, 80, 120], texto: (v) => `el Rey +${v} de vida · +2 tratados` },
  puesto: { nombres: ['Atalaya de troncos', 'Torre vigía de piedra', 'Puesto con catalejo de vapor', 'Puesto con reflector', 'Faro de éter'],
    valores: [20, 24, 29, 35, 44], texto: (v) => `ve ${v} casillas a la redonda` },
  posada: { nombres: ['Posada de caminantes', 'Venta de piedra', 'Fonda de vapor', 'Hotel de la estación', 'Gran hotel del éter'],
    valores: [1, 1.3, 1.7, 2.2, 2.8], texto: (v) => `oro de los viajeros ×${x(v)}` },
  hospicio: { nombres: ['Casa de caridad', 'Hospicio de piedra', 'Comedor social de vapor', 'Asilo de ladrillo', 'Casa de acogida del éter'],
    valores: [1, 1.4, 1.9, 2.5, 3.2], texto: (v) => `da de comer a ${Math.round(10 * v)} mendigos por nivel` },
  vertedero: { nombres: ['Foso de basura', 'Vertedero vallado', 'Incinerador de vapor', 'Compactadora', 'Reciclador del éter'],
    valores: [1, 1.5, 2.2, 3, 4], texto: (v) => `recoge la basura de ${Math.round(40 * v)} vecinos por nivel` },
  dique: { nombres: ['Dique de estacas', 'Dique de piedra', 'Compuerta de hierro', 'Esclusa de hormigón', 'Barrera de éter'],
    valores: [1, 1.3, 1.7, 2.1, 2.6], texto: (v) => `frena las inundaciones un ${Math.round(Math.min(90, 25 * v))} % por nivel` },
  cementerio: { nombres: ['Túmulos y cruces', 'Camposanto con capilla', 'Cementerio de verja', 'Panteón de piedra', 'Jardín de las almas'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `${Math.round(40 * v)} tumbas por nivel y ánimo +${Math.round(2 * v)}` },
  crematorio: { nombres: ['Pira funeraria', 'Horno de piedra', 'Crematorio de vapor', 'Crematorio de gas', 'Crematorio del éter'],
    valores: [1, 1.3, 1.8, 2.5, 3.5], texto: (v) => `incinera ×${x(v)} más deprisa` },
  puesto_socorro: { nombres: ['Curandero de guerra', 'Tienda de curas', 'Puesto de socorro de vapor', 'Puesto de primeros auxilios', 'Puesto de sanación del éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `cura a los soldados ×${x(v)} más deprisa` },
  hospital_militar: { nombres: ['Gran tienda de curanderos', 'Hospital de campaña', 'Hospital militar de vapor', 'Hospital militar moderno', 'Hospital militar del éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `cura ×${x(v)} y tiene ${Math.round(3 * v)} camas por nivel` },
  monumento: { nombres: ['Túmulo de piedras', 'Obelisco de piedra', 'Estatua de bronce', 'Monumento de mármol', 'Llama eterna de éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `ánimo +${Math.round(v)} o más según los caídos recordados` },
  bodega: { nombres: ['Cuba de pieles', 'Bodega de barricas', 'Bodega de vapor', 'Bodega de acero', 'Bodega de éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `fabrica vino ×${x(v)}` },
  telar: { nombres: ['Telar de mano', 'Telar de madera', 'Telar de vapor', 'Telar mecánico', 'Telar de hilo de éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `teje seda ×${x(v)}` },
  joyeria: { nombres: ['Banco de orfebre', 'Joyería de gremio', 'Joyería de vapor', 'Joyería de cristal', 'Joyería del éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `talla joyas ×${x(v)}` },
  hipodromo: { nombres: ['Pista de cuerdas', 'Hipódromo de gradas', 'Hipódromo de hierro', 'Estadio de carreras', 'Circuito de luz del éter'],
    valores: [1, 1.4, 1.9, 2.6, 3.5], texto: (v) => `oro de las apuestas ×${x(v)}` },
  casa_fieras: { nombres: ['Corral de crías', 'Perrera de piedra', 'Pajarera de latón', 'Casa de fieras de acero', 'Santuario de fieras del éter'],
    valores: [1, 1.2, 1.45, 1.75, 2.1], texto: (v) => `los compañeros crecen ×${x(v)} más rápido` },
  sala_armas: { nombres: ['Patio de armas', 'Sala de armas de piedra', 'Arsenal de latón', 'Galería de acero', 'Salón de las clases del éter'],
    valores: [1, 1.15, 1.3, 1.5, 1.75], texto: (v) => `los bonos de la clase del Rey ×${x(v)}` },
  camara_comercio: { nombres: ['Lonja de los oficios', 'Casa de contratación', 'Cámara de latón', 'Bolsa de acero y cristal', 'Consejo de vocaciones del éter'],
    valores: [1, 1.15, 1.3, 1.5, 1.75], texto: (v) => `la ventaja de la vocación ×${x(v)}` },
  cartografo: { nombres: ['Torre de vigía', 'Torre de mapas de piedra', 'Cúpula del catalejo', 'Observatorio con globo', 'Esfera del éter'],
    valores: [1, 1.25, 1.5, 1.8, 2.2], texto: (v) => `paga ×${x(v)} por tus mapas y sus pistas alcanzan ${Math.round(400 * v)} casillas` },
  censo: { nombres: ['Escribanía', 'Registro de piedra', 'Oficina de vapor', 'Fichas perforadas', 'Registro del éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `+${Math.round(3 * v)} % de oro por mejor recaudación` },
  aduana: { nombres: ['Garita con barrera', 'Casa de peaje', 'Aduana de hierro', 'Puesto fronterizo', 'Portal de aduanas del éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `vigilancia +${Math.round(12 * v)} % y +${Math.round(3 * v)} % de oro` },
  refugio: { nombres: ['Cueva', 'Sótano de piedra', 'Búnker de hierro', 'Búnker de hormigón', 'Cúpula del éter'],
    valores: [1, 1.5, 2.2, 3, 4], texto: (v) => `acoge a ${Math.round(8 * v)} personas por nivel` },
  puerta_ciudad: { nombres: ['Portón de troncos', 'Arco con rastrillo', 'Puerta blindada', 'Puerta de acero', 'Portal del éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `vigilancia +${Math.round(8 * v)} %` },
  caldera: { nombres: ['Brasero común', 'Gran hogar', 'Caldera de vapor', 'Caldera de acero', 'Núcleo de éter'],
    valores: [1, 1.2, 1.6, 2.2, 3], texto: (v) => `da calor a ${Math.round(12 * v)} casas en invierno` },
  escuela_naval: { nombres: ['Escuela de pilotos', 'Escuela de capitanes', 'Academia naval de vapor', 'Academia naval de acero', 'Almirantazgo del éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `tus barcos +${Math.round(5 * v)} % de velocidad · capitanes que cruzan el Estrecho de las Olas` },
  calabozo: { nombres: ['Cepo y empalizada', 'Mazmorra de piedra', 'Prisión de hierro', 'Penal de acero', 'Celdas de éter'],
    valores: [1, 1.4, 1.9, 2.5, 3.2], texto: (v) => `${Math.round(1.5 + v)} celdas para presos` },
  faro_costa: { nombres: ['Hoguera en la torre', 'Faro de piedra', 'Faro de lámpara de aceite', 'Faro de vapor con lente', 'Faro de éter'],
    valores: [1, 1.4, 2, 2.7, 3.5], texto: (v) => `mercantes: +${Math.round(15 * v)} oro cada minuto · avisa de tormentas a ${Math.round(150 + 60 * v)} casillas` },
  molino_coral: { nombres: ['Molino de rueda', 'Molino de piedra', 'Trituradora de vapor', 'Trituradora de acero', 'Molino de éter'],
    valores: [1, 1.4, 1.9, 2.5, 3.2], texto: (v) => `muele ${Math.round(v)} de pasta cada vez` },
  tuberias: { nombres: ['Acueducto de madera', 'Cañería de plomo', 'Válvulas de latón', 'Colector de acero', 'Red de éter'],
    valores: [1, 1.2, 1.5, 2, 3], texto: (v) => `fábricas +${Math.round(5 * v)} % de producción por nivel` },
  lavadero: { nombres: ['Lavadero del arroyo', 'Lavadero de piedra', 'Lavandería de vapor', 'Lavandería de rodillos', 'Lavandería del éter'],
    valores: [1, 1.4, 2, 2.6, 3.4], texto: (v) => `abastece de agua a ${Math.round(20 * v)} vecinos por nivel` },
  taberna: { nombres: ['Cabaña de hidromiel', 'Taberna de piedra', 'Taberna de vapor', 'Bar eléctrico', 'Taberna de éter'],
    valores: [1, 1.15, 1.3, 1.5, 1.8], texto: (v) => `ánimo ×${x(v)}` },
  banos: { nombres: ['Pozas calientes', 'Termas', 'Baños de vapor', 'Balneario', 'Spa de éter'],
    valores: [1, 1.15, 1.3, 1.5, 1.8], texto: (v) => `ánimo ×${x(v)}` },
  bomberos: { nombres: ['Cubos y pozo', 'Bomba de mano', 'Bomba de vapor', 'Camión de bomberos', 'Globo cisterna de éter'],
    valores: [1, 1.4, 2, 2.8, 4], texto: (v) => `apaga fuegos ×${x(v)} más rápido, alcance ${14 + Math.round(3 * v)}` },
  comisaria: { nombres: ['Vigilantes', 'Guardia municipal', 'Policía de vapor', 'Policía motorizada', 'Vigilancia de éter'],
    valores: [1, 1.3, 1.8, 2.5, 3.5], texto: (v) => `frena el crimen ×${x(v)} y aporta ${x(v)} detective${v >= 2 ? 's' : ''} por nivel` },
  hospital: { nombres: ['Curandero', 'Casa de sanación', 'Hospital de vapor', 'Hospital moderno', 'Clínica de éter'],
    valores: [1, 1.4, 2, 3, 4.5], texto: (v) => `cura ×${x(v)} más enfermos` },
  // v0.99.79: centrales de emergencias (más agentes y el doble de radio que el servicio normal)
  central_bomberos: { nombres: ['Gran pozo comunal', 'Cuartel de bombas', 'Central de vapor', 'Central motorizada', 'Central de globos cisterna'],
    valores: [1, 1.4, 2, 2.8, 4], texto: (v) => `apaga fuegos ×${x(v)} y llega el doble de lejos` },
  jefatura: { nombres: ['Casa de la guardia', 'Cuartel de alguaciles', 'Jefatura de vapor', 'Jefatura motorizada', 'Jefatura de éter'],
    valores: [1, 1.3, 1.8, 2.5, 3.5], texto: (v) => `frena el crimen ×${x(v)} y patrulla el doble de lejos` },
  hospital_general: { nombres: ['Gran casa de curación', 'Hospital de la villa', 'Hospital general de vapor', 'Hospital general moderno', 'Gran clínica de éter'],
    valores: [1, 1.4, 2, 3, 4.5], texto: (v) => `cura ×${x(v)} y atiende el doble de lejos` },
  mina_yac: { nombres: ['Pozo de mano', 'Galería entibada', 'Mina de vapor', 'Mina con dinamita', 'Taladro de éter'],
    valores: [1, 1.25, 1.6, 2.2, 3.2], texto: (v) => `extrae ×${x(v)}` },
  astillero: { nombres: ['Varadero de troncos', 'Atarazana', 'Astillero de vapor', 'Astillero de acero', 'Astillero del éter'],
    valores: [1, 1.1, 1.2, 1.35, 1.5], texto: (v) => `barcos de guerra con ×${x(v)} de vida y fuego` },
  oficina_colonial: { nombres: ['Consejo de exploradores', 'Casa de Ultramar', 'Compañía colonial de vapor', 'Ministerio de colonias', 'Almirantazgo colonial del éter'],
    valores: [1, 2, 3, 4, 6], texto: (v) => `hasta ${v} colonia${v === 1 ? '' : 's'} a la vez` },
  colonia: { nombres: ['Empalizada colonial', 'Fuerte de piedra', 'Bastión de vapor', 'Fortaleza de hierro', 'Ciudadela colonial de éter'],
    valores: [9, 11, 13, 16, 20], texto: (v) => `territorio de ${v} casillas` },
  // v0.99.51: defensas y academia (existen desde su era y siguen sirviendo después)
  trampa: { nombres: ['Estacas afiladas', 'Cepos de hierro', 'Pinchos de pistón', 'Minas y alambre de espino', 'Púas de éter'],
    valores: [1, 1.3, 1.7, 2.2, 3], texto: (v) => `daño de los pinchos ×${x(v)}` },
  canon: { nombres: ['Bombarda', 'Bombarda', 'Cañón de bronce', 'Obús de acero', 'Cañón de éter'],
    valores: [1, 1, 1, 1.4, 1.9], texto: (v) => `daño ×${x(v)}` },
  tesla: { nombres: ['Bobina de cobre', 'Bobina de cobre', 'Bobina de Tesla', 'Torre de alto voltaje', 'Pararrayos de éter'],
    valores: [1, 1, 1, 1.4, 1.9], texto: (v) => `daño del rayo ×${x(v)}` },
  academia: { nombres: ['Escuela de caudillos', 'Academia de oficiales', 'Academia de estado mayor', 'Escuela de guerra', 'Academia del éter'],
    valores: [0.08, 0.08, 0.1, 0.12, 0.15], texto: (v) => `+${Math.round(v * 100)} % de ataque por nivel` },
  // v0.99.52: saber, diplomacia y dinero
  biblioteca: { nombres: ['Tablillas de arcilla', 'Biblioteca de pergaminos', 'Biblioteca con imprenta de vapor', 'Biblioteca pública', 'Archivo de éter'],
    valores: [1, 1.1, 1.2, 1.35, 1.5], texto: (v) => `investigación ×${x(v)}` },
  universidad: { nombres: ['Escuela', 'Escuela', 'Universidad', 'Universidad técnica', 'Universidad del éter'],
    valores: [0.5, 0.5, 0.5, 0.65, 0.85], texto: (v) => `+${x(v)} sabios por nivel` },
  observatorio: { nombres: ['Observatorio', 'Observatorio', 'Observatorio', 'Observatorio con telescopio de acero', 'Observatorio de éter'],
    valores: [0.25, 0.25, 0.25, 0.25, 0.4], texto: (v) => `+${x(v)} sabios por nivel` },
  embajada: { nombres: ['Tienda de los emisarios', 'Embajada de piedra', 'Embajada con telégrafo', 'Embajada con teléfono', 'Embajada de éter'],
    valores: [2, 2, 3, 3, 4], texto: (v) => `${v} tratados más por nivel` },
  banco: { nombres: ['Banco', 'Banco', 'Banco', 'Banco con caja fuerte', 'Banco de éter'],
    valores: [0.3, 0.3, 0.3, 0.3, 0.4], texto: (v) => `+${Math.round(v * 100)} % de impuestos por nivel` },
  // v0.99.53: industria (cada una mejora su trabajo con la era)
  herreria: { nombres: ['Fragua de piedra', 'Herrería', 'Herrería con fuelle de vapor', 'Martillo pilón', 'Forja de éter'],
    valores: [0.12, 0.12, 0.14, 0.16, 0.2], texto: (v) => `+${Math.round(v * 100)} % de ataque por nivel` },
  fundicion: { nombres: ['Horno de barro', 'Fundición', 'Alto horno de vapor', 'Alto horno de coque', 'Fundición de éter'],
    valores: [0.25, 0.25, 0.3, 0.35, 0.45], texto: (v) => `+${Math.round(v * 100)} % de hierro por nivel` },
  forja: { nombres: ['Forja', 'Forja', 'Forja de vapor', 'Forja hidráulica', 'Forja de éter'],
    valores: [0.1, 0.1, 0.1, 0.13, 0.17], texto: (v) => `+${Math.round(v * 100)} % de producción por nivel` },
  mina_carbon: { nombres: ['Pozo de carbón', 'Pozo de carbón', 'Mina de carbón', 'Mina con elevador', 'Mina de éter'],
    valores: [1, 1, 1, 1.3, 1.7], texto: (v) => `extrae ×${x(v)}` },
  mina_cobre: { nombres: ['Pozo de cobre', 'Pozo de cobre', 'Mina de cobre', 'Mina con elevador', 'Mina de éter'],
    valores: [1, 1, 1, 1.3, 1.7], texto: (v) => `extrae ×${x(v)}` },
  fabrica: { nombres: ['Fábrica', 'Fábrica', 'Fábrica', 'Fábrica en cadena', 'Fábrica de éter'],
    valores: [1, 1, 1, 1, 1.4], texto: (v) => `produce ×${x(v)}` },
  latoneria: { nombres: ['Latonería', 'Latonería', 'Latonería', 'Latonería eléctrica', 'Latonería de éter'],
    valores: [8, 8, 8, 10, 13], texto: (v) => `${v} de latón por minuto y nivel` },
  aceria: { nombres: ['Acería', 'Acería', 'Acería', 'Acería Bessemer', 'Acería de éter'],
    valores: [6, 6, 6, 6, 8], texto: (v) => `${v} de acero por minuto y nivel` },
  taller: { nombres: ['Taller', 'Taller', 'Taller mecánico', 'Taller con filtros', 'Taller de éter'],
    valores: [0.2, 0.2, 0.2, 0.25, 0.3], texto: (v) => `quita un ${Math.round(v * 100)} % del humo por nivel` },
  puerto: { nombres: ['Embarcadero', 'Puerto de veleros', 'Puerto de vapores', 'Puerto de mercantes', 'Puerto de éter'],
    valores: [1, 1, 1.3, 1.6, 2], texto: (v) => `cada barco trae ×${x(v)} de oro` },
  estacion: { nombres: ['Estación', 'Estación', 'Estación', 'Estación de mercancías', 'Estación de éter'],
    valores: [1, 1, 1, 1, 1.4], texto: (v) => `cada tren trae ×${x(v)} de oro` },
  // v0.99.343: viviendas grandes (se pueden hacer desde la Era del Hierro; la de la era 1 no se ve nunca)
  bloque_pisos: { nombres: ['Corrala de troncos', 'Casa de vecinos', 'Bloque de ladrillo', 'Bloque de hierro', 'Torre de éter'],
    valores: [1, 1, 1.2, 1.4, 1.7], texto: (v) => `aloja ×${x(v)} vecinos` },
  mansion: { nombres: ['Gran choza', 'Casa solariega', 'Palacete', 'Mansión con invernadero', 'Mansión de éter'],
    valores: [6, 6, 9, 13, 18], texto: (v) => `paga ${v} de oro por minuto y nivel` },
  muralla: { nombres: ['Portón de troncos', 'Puerta fortificada', 'Puerta con rastrillo de vapor', 'Puerta blindada', 'Puerta de éter'],
    valores: [60, 60, 80, 110, 150], texto: (v) => `+${v} de defensa por nivel` },
} satisfies Record<string, Mejora>;
export type TipoMejorable = keyof typeof MEJORAS;
export const TIPOS_MEJORABLES = Object.keys(MEJORAS) as TipoMejorable[];
export const NOMBRES_ERA: Record<TipoMejorable, string[]> = Object.fromEntries(TIPOS_MEJORABLES.map((t) => [t, MEJORAS[t].nombres])) as Record<TipoMejorable, string[]>;

const idx = (era: number) => Math.min(4, Math.max(0, Math.floor(era) - 1));
export const tieneMejoraEra = (tipo: string): tipo is TipoMejorable => tipo in MEJORAS;
export const valorEra = (tipo: TipoMejorable, era: number) => MEJORAS[tipo].valores[idx(era)];

/** Producción (comida, madera, piedra, hierro; v0.99.50: también la pesca): multiplicador de los edificios que producen. */
export const multProduccion = (tipo: string, era: number) => (tipo === 'posada' || tipo === 'granja' || tipo === 'aserradero' || tipo === 'cantera' || tipo === 'mina' || tipo === 'pesqueria' || tipo === 'almejero' || tipo === 'mejillonera' || tipo === 'langostera' || tipo === 'ostreria' || tipo === 'algario' || tipo === 'mina_carbon' || tipo === 'mina_cobre' || tipo === 'fabrica' ? valorEra(tipo, era) : 1);
export const multGranja = (era: number) => valorEra('granja', era);
export const multAlmacen = (era: number) => valorEra('almacen', era);
export const bonoVentaMercado = (era: number) => valorEra('mercado', era);
export const plazasExtraCriaderoEra = (era: number) => valorEra('criadero', era);
export const ritmoIncubadoraEra = (era: number) => valorEra('incubadora', era);
export const danoTorre = (era: number) => valorEra('torre', era);
export const alcanceTorre = (era: number) => TORRE_ALCANCE[idx(era)];
export const bonoTeatro = (era: number) => valorEra('teatro', era);
export const velEntreno = (era: number) => valorEra('cuartel', era);
/** Defensa extra que aporta cada torre contra asaltos de otros reyes. */
export const defensaTorreEra = (era: number) => 10 * idx(era);

/** Texto para el panel del edificio (null si no se mejora con la era). */
export function textoMejoraEra(tipo: string, era: number): string | null {
  if (!tieneMejoraEra(tipo)) return null;
  const i = idx(era), t = MEJORAS[tipo].texto(MEJORAS[tipo].valores[i], i); // H009: en la primera era no hay mejora: «0 % más rápido» sobra
  return /(^|[^\d,])0 %/.test(t) ? MEJORAS[tipo].nombres[i] : `${MEJORAS[tipo].nombres[i]}: ${t}`;
}
