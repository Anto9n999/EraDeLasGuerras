// v0.99.9 «Menú por apartados». El menú de construir ya no es una lista larguísima: primero se elige un apartado
// (Ciudad, Recursos, Industria…), dentro un subapartado (Viviendas, Ocio, Minas…) y de ahí salen los edificios.
// Este árbol es lógica pura (los iconos y el dibujo, en main.ts); el test comprueba que no falta ni sobra ninguno.
import { FE_IDS, FE } from './fe50';
import type { TipoEd } from './economia';

export interface Sub { id: string; nombre: string; desc: string; eds: TipoEd[]; /** acción especial en vez de edificios */ herramienta?: 'muros' | 'caminos' | 'rampas' }
export interface Apartado { id: string; nombre: string; icono: string; desc: string; subs: Sub[] }

export const APARTADOS: Apartado[] = [
  { id: 'ciudad', nombre: 'Ciudad', icono: '🏠', desc: 'Casas, gobierno, ocio y fe: lo que hace feliz a tu gente.', subs: [
    { id: 'vivienda', nombre: 'Viviendas', desc: 'Donde viven tus vecinos.', eds: ['casa', 'bloque_pisos', 'mansion', 'plataforma_secuoya'] },
    { id: 'gobierno', nombre: 'Gobierno', desc: 'Leyes, trono y relaciones con otros reinos.', eds: ['ayuntamiento', 'trono', 'embajada', 'gremio', 'aduana', 'puerta_ciudad'] },
    { id: 'ocio', nombre: 'Ocio', desc: 'Plazas, teatros y tabernas: ánimo y menos revueltas.', eds: ['plaza', 'parque', 'fuente', 'lavadero', 'taberna', 'posada', 'teatro', 'banos', 'banos_termales', 'jardin_flotante', 'galeria_comercial', 'hipodromo', 'bodega', 'telar', 'joyeria'] },
    { id: 'fe', nombre: 'Fe, comida y escuela', desc: 'Templos, despensas y escuelas.', eds: ['templo', 'santuario_norte', 'pabellon_princesas', 'despensa', 'escuela'] },
    { id: 'higiene', nombre: 'Higiene y obras', desc: 'Hospicio, vertedero y dique: previenen calamidades.', eds: ['hospicio', 'vertedero', 'dique', 'monumento', 'censo', 'refugio', 'caldera', 'tuberias'] },
    ...(['culto', 'saber', 'salud', 'guerra', 'misterio'] as const).map((d) => ({ id: 'fe_' + d, nombre: { culto: 'Fe: culto', saber: 'Fe: saber y rito', salud: 'Fe: salud y caridad', guerra: 'Fe: guerra y protección', misterio: 'Fe: misterio y dragones' }[d], desc: 'Edificios religiosos nuevos: cada uno con su efecto y su dibujo en cada era.', eds: FE_IDS.filter((i) => FE[i].dom === d) as TipoEd[] })),
    { id: 'luces', nombre: 'Luces y adornos', desc: 'Farolas y estatuas: calles seguras de noche y vecinos orgullosos.', eds: ['farola', 'estatua'] },
  ] },
  { id: 'recursos', nombre: 'Recursos', icono: '🌾', desc: 'Comida, madera, piedra y minerales.', subs: [
    { id: 'comida', nombre: 'Comida', desc: 'Granjas y molinos.', eds: ['granja', 'ganaderia', 'molino', 'invernadero_termal'] },
    { id: 'mar', nombre: 'Comida del mar', desc: 'Pesca, almejas, mejillones y más: tienen que tocar el agua.', eds: ['almejero', 'pesqueria', 'mejillonera', 'ahumadero', 'langostera', 'ostreria', 'algario'] },
    { id: 'madera', nombre: 'Madera y piedra', desc: 'Aserraderos y canteras.', eds: ['aserradero', 'cantera'] },
    { id: 'minas', nombre: 'Minas', desc: 'Hierro, carbón, cobre y vetas.', eds: ['mina', 'mina_carbon', 'mina_cobre', 'mina_yac', 'pozo_mina'] },
    { id: 'almacen', nombre: 'Almacenes', desc: 'Guardan más y acercan los materiales a las obras.', eds: ['almacen'] },
  ] },
  { id: 'industria', nombre: 'Industria', icono: '⚙', desc: 'Talleres, fábricas y éter.', subs: [
    { id: 'talleres', nombre: 'Talleres', desc: 'Herrerías y fundiciones: armas y metales.', eds: ['herreria', 'forja', 'fundicion', 'latoneria', 'taller', 'sala_armas'] },
    { id: 'fabricas', nombre: 'Fábricas', desc: 'Producción a gran escala.', eds: ['fabrica', 'aceria', 'fabrica_bombas', 'taller_amuletos'] },
    { id: 'cadenas', nombre: 'Cadenas industriales', desc: 'Forestal, agrícola y del metal: fábricas que transforman la materia prima en mercancías, solas, y una terminal que las vende.', eds: ['tablonera', 'ebanisteria', 'molino_vapor', 'conservera', 'laminadora', 'fabrica_maquinaria', 'hilanderia', 'sastreria', 'terminal_carga'] },
    { id: 'unicas', nombre: 'Fábricas únicas', desc: 'Una por ciudad: piden mercancías de varias cadenas y dan un gran bono mientras las tengan.', eds: ['taller_real', 'conserveria_imperial', 'fabrica_locomotoras'] },
    { id: 'eter', nombre: 'Éter', desc: 'La energía de la última era.', eds: ['pozo_eter', 'destileria_eter', 'garaje'] },
  ] },
  { id: 'comercio', nombre: 'Comercio y transporte', icono: '💰', desc: 'Mercados, bancos, puertos, trenes y colonias.', subs: [
    { id: 'comercio', nombre: 'Comercio', desc: 'Compra, venta y oro.', eds: ['mercado', 'banco', 'camara_comercio', 'puerto', 'molino_coral', 'faro_costa'] },
    { id: 'transporte', nombre: 'Transporte', desc: 'Carros, trenes y estaciones.', eds: ['cochera', 'estacion'] },
    { id: 'caminos', nombre: 'Calles y caminos', desc: 'Todo edificio necesita una calle que llegue al castillo.', eds: [], herramienta: 'caminos' },
    { id: 'rampas', nombre: 'Rampas', desc: 'Talla una rampa en un acantilado para subir y bajar sin rodear.', eds: [], herramienta: 'rampas' },
    { id: 'colonias', nombre: 'Colonias', desc: 'Ciudades hijas y puestos lejos de tu territorio.', eds: ['oficina_colonial', 'colonia', 'puesto'] },
  ] },
  { id: 'servicios', nombre: 'Servicios', icono: '🚒', desc: 'Bomberos, guardia, hospitales y funeraria.', subs: [
    { id: 'emergencias', nombre: 'Emergencias', desc: 'Incendios, crímenes y enfermedades.', eds: ['bomberos', 'comisaria', 'hospital', 'central_bomberos', 'jefatura', 'hospital_general'] },
    { id: 'militar', nombre: 'Sanidad militar', desc: 'Curan a tus soldados y salvan a los que caen.', eds: ['puesto_socorro', 'hospital_militar'] },
    { id: 'funeraria', nombre: 'Funeraria', desc: 'Carros fúnebres que recogen a los fallecidos: cementerios y crematorios.', eds: ['cementerio', 'crematorio'] },
  ] },
  { id: 'ciencia', nombre: 'Ciencia', icono: '📜', desc: 'Investigar tecnologías y entender el mundo.', subs: [
    { id: 'saber', nombre: 'Saber', desc: 'Bibliotecas y universidades: investigan tecnologías.', eds: ['biblioteca', 'universidad'] },
    { id: 'investigacion', nombre: 'Investigación', desc: 'Observatorios, gabinetes y laboratorios.', eds: ['cartografo', 'observatorio', 'gabinete', 'laboratorio'] },
  ] },
  { id: 'ejercito', nombre: 'Cuarteles', icono: '⚔', desc: 'Donde se entrenan y arman tus tropas.', subs: [
    { id: 'cuarteles', nombre: 'Cuarteles', desc: 'Entrenan soldados.', eds: ['cuartel', 'plaza_armas', 'fuerte_ladrillo', 'colegio_eter', 'bastion_nieve', 'academia', 'campo_tiro', 'hangar', 'astillero', 'escuela_naval', 'calabozo', 'forja_ascenso', 'aeropuerto', 'fabrica_automatas', 'taller_zepelines'] },
    { id: 'armeria', nombre: 'Armería', desc: 'Guarda armas y trofeos.', eds: ['arsenal'] },
  ] },
  { id: 'defensa', nombre: 'Defensa', icono: '🧱', desc: 'Murallas, fosos y torres: sin ellas, las hordas entran sin freno.', subs: [
    { id: 'murallas', nombre: 'Murallas por tramos', desc: 'Traza muros en línea y pon puertas y torreones donde quieras, dentro de tu reino.', eds: [], herramienta: 'muros' },
    { id: 'fosos', nombre: 'Fosos y trampas', desc: 'Frenan a los enemigos a pie y a los escaladores.', eds: ['foso', 'trampa', 'muralla'] },
    { id: 'torres', nombre: 'Torres', desc: 'Disparan a lo que se acerca y derriban globos.', eds: ['torre', 'ballesta', 'canon', 'tesla'] },
    { id: 'noche', nombre: 'Guardia de noche', desc: 'Guardias que vigilan las calles y cazan a los monstruos nocturnos y a los impostores.', eds: ['cuerpo_guardia'] },
  ] },
  { id: 'bestias', nombre: 'Bestias', icono: '🐉', desc: 'Criar, domar y montar bestias.', subs: [
    { id: 'cria', nombre: 'Cría', desc: 'Criaderos, incubadoras y nidos.', eds: ['criadero', 'incubadora', 'nido_dragones'] },
    { id: 'doma', nombre: 'Doma', desc: 'Domadores, establos y corrales.', eds: ['domador', 'establo', 'corral', 'casa_fieras'] },
  ] },
  { id: 'maravillas', nombre: 'Maravillas', icono: '⭐', desc: 'Obras únicas que dan fama a tu reino.', subs: [
    { id: 'maravillas', nombre: 'Maravillas', desc: 'Fósil gigante, coloso, gran reloj y faro.', eds: ['fosil', 'coloso', 'reloj', 'faro'] },
  ] },
];

/** Apartado y subapartado donde está un edificio. */
export function dondeEsta(t: TipoEd): { ap: Apartado; sub: Sub } | null {
  for (const ap of APARTADOS) for (const sub of ap.subs) if (sub.eds.includes(t)) return { ap, sub };
  return null;
}
export const apartado = (id: string | null) => APARTADOS.find((a) => a.id === id) ?? null;
export const sub = (ap: Apartado | null, id: string | null) => ap?.subs.find((s) => s.id === id) ?? null;
/** Todos los edificios de un apartado. */
export const edificiosDe = (ap: Apartado) => ap.subs.flatMap((s) => s.eds);
/** Para el buscador: ¿el nombre (sin tildes ni mayúsculas) contiene el texto? */
export const normal = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
