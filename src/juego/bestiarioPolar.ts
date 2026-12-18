// v0.99.190 — BESTIARIO DEL CONTINENTE HELADO (pedido del usuario): 100 enemigos nuevos que viven en grupos por la Z4, cada
// familia en su bioma: yetis de las cumbres, bestias de la ventisca, espíritus de las agujas de hielo, criaturas del bosque
// de escarcha, monstruos de las fumarolas, horrores de la turbera, autómatas helados de los Antiguos y sierpes e insectos
// gigantes. Cada familia tiene tropa, tiradores y una ÉLITE (que va escoltada). Dan materiales del norte al vencerlos.
// Lógica pura: los dibujos van en render/bestiarioPolar.ts (mismas claves). Los grupos los pone faunaPolar.ts.
import { T } from '../mundo/mundo';
import type { DefU } from './combate';
import type { IdMat } from './confin';

type Fila = [nombre: string, desc: string, vida: number, ataque: number, alcance: number, vel: number, cd: number, extra?: Partial<DefU>];
const D = 1, V = { vuela: true, polar: true } as const; // D: alcance cuerpo a cuerpo; V: vuela (y cruza las turbulencias: es de aquí)
const dist = (a: number) => a; // tiradores: alcance largo

const FILAS = {
  // ---- 1 · yetis y trasgos de las cumbres (cumbre, agujas, montaña, colinas) ----
  trasgo_nieve: ['Trasgo de las nieves', 'Pequeño, blanco y con dientes de sierra. Ataca en grupo y huye riendo.', 90, 11, D, 5.6, 0.8],
  trasgo_hondero: ['Trasgo hondero', 'Lanza bolas de hielo con piedra dentro.', 70, 10, dist(5), 5, 1.3, { distancia: true }],
  yeti_guerrero: ['Yeti guerrero', 'Dos metros y medio de pelo y músculo con una porra de hueso de mamut.', 520, 30, 1.3, 4, 1.3],
  yeti_lanzador: ['Yeti lanzapeñas', 'Arranca bloques de hielo y los tira desde lo alto.', 420, 34, dist(6), 3.6, 2, { distancia: true }],
  yeti_chaman: ['Chamán yeti', 'Pinta runas de escarcha en la nieve: congela a quien las pisa.', 380, 22, dist(5), 3.8, 1.6, { distancia: true }],
  yeti_jinete: ['Yeti jinete de carnero', 'Monta un carnero de las nieves y carga cuesta abajo.', 600, 32, 1.3, 6, 1.2],
  yeti_anciano: ['Yeti anciano', 'ÉLITE. Barba hasta el suelo y un garrote de hielo que no se funde. Manda la tribu.', 1600, 52, 1.5, 3.6, 1.5],
  ogro_glaciar: ['Ogro del glaciar', 'Piel azul y un solo ojo. Arrastra un ancla de barco como arma.', 900, 40, 1.5, 3.2, 1.6],
  troll_escarcha: ['Troll de escarcha', 'Si no lo quemas, sus heridas se cierran con hielo.', 760, 34, 1.3, 3.6, 1.4],
  gigante_escarcha: ['Gigante de escarcha', 'ÉLITE. Tan alto como una torre. El suelo tiembla y se agrieta bajo sus pies.', 2600, 64, 2, 2.8, 2],
  arpia_cumbre: ['Arpía de las cumbres', 'Mitad mujer, mitad águila del glaciar: chilla antes de lanzarse en picado.', 200, 18, D, 7, 1, V],
  trasgo_chaman: ['Trasgo chamán', 'Agita un cráneo de pájaro con cascabeles: los trasgos a su alrededor pegan más fuerte.', 140, 12, dist(5), 5, 1.4, { distancia: true }],
  cabrero_trasgo: ['Trasgo cabrero', 'Monta una cabra del glaciar y salta de roca en roca.', 160, 14, D, 7, 0.9],
  // ---- 2 · bestias de la ventisca (tundra y estepa del mamut) ----
  lobo_ventisca: ['Lobo de ventisca', 'Aparece con la nieve y desaparece con ella.', 150, 16, D, 6.8, 0.8],
  huargo_alfa: ['Huargo alfa', 'ÉLITE. Guía de la manada: cicatrices de mil cacerías.', 1400, 44, 1.3, 6.4, 0.9],
  oso_ventisca: ['Oso de la ventisca', 'Le cuelgan carámbanos del pelo. Gruñe como el viento.', 520, 30, 1.3, 4.6, 1.2],
  tigre_escarcha: ['Tigre de escarcha', 'Rayas azules y colmillos de hielo. Caza desde la nieve.', 380, 28, 1.2, 6, 1],
  mamut_furioso: ['Mamut furioso', 'Un macho viejo y enfadado: carga contra todo lo que se mueve.', 1100, 38, 1.6, 3.6, 1.6],
  rinoceronte_guerra: ['Rinoceronte de guerra', 'Lanudo y con el cuerno roto de tanto embestir murallas.', 850, 36, 1.4, 4.6, 1.5, { asedio: 2 }],
  dientes_sable: ['Dientes de sable albino', 'Blanco y con ojos rojos: el terror de la estepa.', 460, 34, 1.2, 6.2, 1.1],
  hiena_hielo: ['Hiena del hielo', 'Ríe en manada mientras rodea a su presa.', 140, 14, D, 6.4, 0.8],
  lince_espectral: ['Lince espectral', 'Medio invisible en la ventisca: solo se le ven los ojos.', 220, 20, D, 7, 0.9],
  gloton_gigante: ['Glotón gigante', 'Pequeño de patas, enorme de rabia. No retrocede nunca.', 300, 26, D, 5.6, 0.9],
  uro_bravo: ['Uro bravo', 'Toro lanudo de cuernos enormes; la manada lo sigue a la carga.', 640, 30, 1.3, 5, 1.4],
  aguila_ventisca: ['Águila de la ventisca', 'Cae del cielo blanco sin que la veas llegar.', 180, 20, D, 7.6, 1, V],
  varano_lanudo: ['Varano lanudo', 'Lagarto grande y peludo de mordisco venenoso.', 420, 24, 1.2, 4.2, 1.2],
  madre_manada: ['Madre de la manada', 'ÉLITE. Una mamut anciana que protege a las crías: nadie se le acerca.', 3000, 56, 1.8, 3.2, 1.7],
  // ---- 3 · espíritus y elementales de las agujas de hielo ----
  fuego_fatuo_azul: ['Fuego fatuo azul', 'Una llamita fría que te lleva hacia las grietas.', 80, 12, dist(4), 6, 1.2, { distancia: true, vuela: true, polar: true }],
  espiritu_ventisca: ['Espíritu de la ventisca', 'Un remolino con cara: corta como cuchillas de hielo.', 260, 20, 1.4, 6.4, 1, V],
  elemental_hielo: ['Elemental de hielo', 'Un montón de bloques de hielo que anda y golpea.', 700, 32, 1.4, 3.4, 1.5],
  golem_glaciar: ['Gólem del glaciar', 'ÉLITE. Un pedazo de glaciar con corazón de zafiro.', 2400, 58, 1.6, 2.8, 1.8],
  dama_blanca: ['Dama blanca', 'Fantasma de una exploradora perdida. Su beso hiela la sangre.', 320, 26, dist(4), 4.6, 1.4, { distancia: true, vuela: true, polar: true }],
  aparecido_helado: ['Aparecido helado', 'Un explorador de los Antiguos que nunca volvió a casa.', 300, 20, 1.2, 3.8, 1.2],
  carambano_vivo: ['Carámbano vivo', 'Cae del techo de las agujas cuando pasas debajo.', 160, 28, D, 4, 1.8],
  serafin_aurora: ['Serafín de la aurora', 'Alas de luz verde y morada. Dispara rayos de aurora.', 420, 30, dist(6), 5.6, 1.4, { distancia: true, vuela: true, polar: true }],
  sombra_polar: ['Sombra de la noche polar', 'Solo existe en la oscuridad de los seis meses de noche.', 380, 28, 1.2, 6, 1],
  guardian_cristal: ['Guardián de cristal', 'Estatua de hielo de un rey olvidado. Se mueve si tocas su tumba.', 900, 36, 1.4, 3, 1.6],
  reina_hielo_espectral: ['Reina de hielo espectral', 'ÉLITE. El fantasma de una reina de los Antiguos. Su corona aún brilla.', 2200, 54, dist(5), 4, 1.5, { distancia: true }],
  fenix_escarcha: ['Fénix de escarcha', 'Arde con llamas azules que congelan. Si cae, renace de su escarcha.', 640, 34, dist(4), 6.4, 1.3, { distancia: true, vuela: true, polar: true }],
  eco_cristal: ['Eco de cristal', 'Repite tus pasos y tus golpes: es tu reflejo en el hielo.', 240, 22, D, 5.4, 1],
  // ---- 4 · criaturas del bosque de escarcha y la taiga ----
  arana_hielo: ['Araña de hielo gigante', 'Teje redes entre los árboles blancos para cazar alces.', 340, 24, 1.2, 5.2, 1],
  arana_reina: ['Araña reina de escarcha', 'ÉLITE. Tan grande como una casa; sus crías la siguen a todas partes.', 2000, 48, 1.5, 4, 1.4],
  ent_escarcha: ['Ent de escarcha', 'Un árbol helado que despierta furioso cuando talan su bosque.', 1200, 38, 1.6, 2.6, 1.8],
  driade_helada: ['Dríade helada', 'Espíritu del bosque blanco: lanza astillas de hielo.', 260, 22, dist(5), 5, 1.3, { distancia: true }],
  lobo_espino: ['Lobo de espino', 'Ramas heladas en vez de pelo.', 200, 18, D, 6.4, 0.9],
  ciervo_maldito: ['Ciervo maldito', 'Astas negras y ojos que brillan en la niebla.', 480, 28, 1.3, 6, 1.2],
  buho_tormenta: ['Búho de la tormenta', 'Vuela sin hacer ruido y ataca a los ojos.', 160, 18, D, 7.4, 0.9, V],
  oso_corteza: ['Oso de corteza helada', 'Se frota contra los árboles hasta tener una coraza de hielo y resina.', 640, 32, 1.3, 4.2, 1.3],
  jabali_escarcha: ['Jabalí de escarcha', 'Colmillos de hielo y muy mal carácter.', 300, 22, D, 5.8, 1],
  cazador_perdido: ['Cazador perdido', 'Un colono que se volvió salvaje en el bosque blanco. Arco y pieles.', 220, 20, dist(6), 5, 1.4, { distancia: true }],
  lince_rama: ['Lince de las ramas', 'Salta desde los árboles helados.', 260, 22, D, 7, 0.9],
  senor_bosque_blanco: ['Señor del bosque blanco', 'ÉLITE. Un ciervo gigante con un bosque helado sobre las astas.', 2400, 52, 1.6, 4.6, 1.5],
  // ---- 5 · monstruos de los campos de géiseres ----
  salamandra_vapor: ['Salamandra de vapor', 'Escupe chorros de agua hirviendo.', 260, 22, dist(4), 4.8, 1.3, { distancia: true }],
  sapo_geiser: ['Sapo de géiser', 'Se hincha de vapor y explota en una nube que quema.', 200, 30, 1.2, 3.6, 2],
  cangrejo_azufre: ['Cangrejo de azufre', 'Caparazón amarillo y pinzas que queman.', 420, 24, 1.1, 3.6, 1.2],
  gusano_termal: ['Gusano termal', 'Sale de las charcas hirviendo con la boca abierta.', 560, 30, 1.4, 3.4, 1.4],
  draco_vapor: ['Draco de vapor', 'Dragón pequeño que vive en las fumarolas: echa vapor ardiente.', 680, 34, dist(4), 5.4, 1.4, { distancia: true, vuela: true, polar: true }],
  elemental_vapor: ['Elemental de vapor', 'Una columna de vapor con forma de guerrero.', 480, 28, 1.4, 5, 1.2],
  macaco_rabioso: ['Macaco rabioso', 'Defiende su charca caliente a pedradas.', 120, 12, dist(4), 6, 1.1, { distancia: true }],
  oso_fumarola: ['Oso de la fumarola', 'Nunca hiberna y siempre tiene hambre.', 600, 32, 1.3, 4.4, 1.3],
  escorpion_geiser: ['Escorpión de géiser', 'Rojo como una brasa. Su aguijón hierve.', 360, 26, 1.2, 4.6, 1.1],
  centinela_vapor: ['Centinela de vapor', 'Autómata de los Antiguos que vigila las calderas naturales.', 800, 34, dist(5), 3, 1.6, { distancia: true }],
  tortuga_caldera: ['Tortuga caldera', 'Su caparazón es una olla a presión: cuidado cuando silba.', 1100, 30, 1.3, 2.4, 1.8],
  rey_fumarola: ['Rey de las fumarolas', 'ÉLITE. Un dragón de vapor viejo y enorme que duerme en el géiser mayor.', 2800, 62, dist(5), 4, 1.6, { distancia: true, vuela: true, polar: true }],
  // ---- 6 · horrores de la turbera helada ----
  ahogado_turbera: ['Ahogado de la turbera', 'Un cuerpo conservado en el hielo de la turbera. Y se levanta.', 300, 20, 1.1, 3.2, 1.3],
  sanguijuela_gigante: ['Sanguijuela gigante', 'Se pega y no se suelta. Ni con fuego.', 240, 16, D, 3.4, 0.8],
  rana_cornuda: ['Rana cornuda', 'Lengua de dos metros que te arrastra al barro helado.', 280, 22, dist(3), 4.4, 1.2],
  bruja_turbera: ['Bruja de la turbera', 'Vive en una choza sobre patas de grulla. Maldice desde lejos.', 360, 28, dist(6), 3.6, 1.6, { distancia: true }],
  nube_mosquitos: ['Nube de mosquitos gigantes', 'Tantos que oscurecen el cielo.', 180, 14, D, 6, 0.6, V],
  serpiente_cieno: ['Serpiente del cieno helado', 'Larga como un tren y fría como el barro.', 620, 28, 1.4, 4.6, 1.2],
  fuego_turba: ['Fuego de turba', 'Una llama que arde bajo el hielo sin apagarse nunca.', 220, 24, dist(4), 5, 1.4, { distancia: true }],
  cocodrilo_hielo: ['Cocodrilo de hielo', 'Espera inmóvil bajo la capa de hielo.', 720, 34, 1.2, 4, 1.5],
  garza_hueso: ['Garza de hueso', 'Una garza esquelética que pesca colonos.', 200, 20, 1.6, 6, 1.1, V],
  musgoso: ['Musgoso', 'Un montón de musgo de turbera con brazos.', 460, 22, 1.2, 2.8, 1.4],
  coloso_cieno: ['Coloso de cieno', 'ÉLITE. La turbera entera se levanta y anda.', 2600, 50, 1.6, 2.4, 1.8],
  hechicera_pantano: ['Gran hechicera de la turbera', 'ÉLITE. Manda a los ahogados. Su caldero huele desde una legua.', 1800, 46, dist(6), 3.6, 1.6, { distancia: true }],
  // ---- 7 · autómatas helados de los Antiguos (latón, vapor y escarcha) ----
  automata_explorador: ['Autómata explorador', 'Una araña de latón que sigue cartografiando el hielo mil años después.', 260, 16, 1.1, 6, 1],
  automata_soldado: ['Soldado de latón helado', 'Marcha con el uniforme de un ejército que ya no existe.', 420, 24, 1.2, 4, 1.2],
  automata_fusilero: ['Fusilero autómata', 'Dispara clavos de hielo con un fusil de vapor.', 340, 26, dist(6), 3.8, 1.5, { distancia: true }],
  automata_perro: ['Sabueso de engranajes', 'Olfatea el calor de tu cuerpo a una legua.', 280, 20, D, 6.8, 0.9],
  automata_minero: ['Minero autómata', 'Taladra el hielo... y lo que se ponga delante.', 560, 30, 1.2, 3.4, 1.4],
  automata_centinela: ['Centinela de bronce', 'Gira la cabeza siguiéndote. Luego dispara.', 700, 32, dist(7), 2.6, 1.8, { distancia: true }],
  automata_caballero: ['Caballero autómata', 'Armadura con un motor dentro. Espada de latón templado.', 900, 38, 1.3, 4, 1.3],
  zancudo_laton: ['Zancudo de latón', 'Una máquina de patas larguísimas que cruza los ventisqueros.', 640, 30, 1.6, 5, 1.4],
  dron_reloj: ['Libélula de relojería', 'Un insecto de engranajes que zumba y pica.', 140, 14, D, 7.4, 0.8, V],
  tanque_antiguo: ['Tanque de los Antiguos', 'Un tanque de vapor que se quedó helado en marcha. Y ha arrancado.', 1500, 44, dist(6), 2.6, 2, { distancia: true, asedio: 2 }],
  coloso_engranajes: ['Coloso de engranajes', 'ÉLITE. Un gigante de latón y escarcha con una caldera por corazón.', 3200, 62, 1.8, 2.6, 1.8, { asedio: 2 }],
  archivista_antiguo: ['Archivista de los Antiguos', 'ÉLITE. Un autómata sabio que protege los planos. Lanza rayos de éter frío.', 1800, 48, dist(6), 3.4, 1.5, { distancia: true }],
  // ---- 8 · sierpes, wyrms e insectos gigantes del hielo (en todo el norte) ----
  wyrm_escarcha: ['Wyrm de escarcha', 'Dragón sin alas que repta bajo la nieve.', 900, 36, 1.4, 4.2, 1.4],
  wyvern_hielo: ['Wyvern de hielo', 'Dos patas, dos alas y un aliento que congela.', 760, 34, dist(4), 6, 1.3, { distancia: true, vuela: true, polar: true }],
  sierpe_banquisa: ['Sierpe de la banquisa', 'Sale del mar helado rompiendo el hielo.', 840, 32, 1.4, 4.4, 1.3],
  gusano_tundra: ['Gusano de la tundra', 'Un gusano gigante que se traga renos enteros.', 1300, 40, 1.6, 3, 1.8],
  escarabajo_glaciar: ['Escarabajo del glaciar', 'Caparazón de hielo azul duro como el acero.', 560, 26, 1.1, 3.6, 1.2],
  mantis_nieve: ['Mantis de las nieves', 'Blanca y paciente: espera días sin moverse.', 380, 30, 1.3, 6, 1],
  escolopendra_hielo: ['Escolopendra de hielo', 'Cien patas, cien veces más rápida que tú.', 460, 26, 1.2, 6.4, 0.9],
  polilla_ventisca: ['Polilla de la ventisca', 'Sus alas sueltan un polvo que adormece.', 200, 16, dist(3), 6, 1.2, V],
  abeja_hielo: ['Avispón de hielo', 'Un aguijón como una daga.', 120, 14, D, 7.6, 0.7, V],
  hormiga_glaciar: ['Hormiga del glaciar', 'Del tamaño de un perro. Siempre van muchas.', 160, 14, D, 5, 0.9],
  draco_aurora: ['Draco de la aurora', 'Dragón de luz verde: sus escamas cambian de color.', 980, 40, dist(5), 6, 1.4, { distancia: true, vuela: true, polar: true }],
  wyrm_ancestral: ['Wyrm ancestral', 'ÉLITE. Más viejo que los Antiguos. Tiene un glaciar encima de la espalda.', 3400, 66, 1.8, 3.4, 1.8],
} satisfies Record<string, Fila>;
export type TipoBP = keyof typeof FILAS;
export const IDS_BP = Object.keys(FILAS) as TipoBP[];

export const DEF_BESTIARIO_POLAR = Object.fromEntries(IDS_BP.map((id) => {
  const [nombre, desc, vida, ataque, alcance, vel, cd, extra] = FILAS[id] as Fila;
  return [id, { nombre, desc, vida, ataque, alcance, vel, cd, ...(extra ?? {}) } as DefU];
})) as Record<TipoBP, DefU>;
export const esElite = (t: TipoBP) => DEF_BESTIARIO_POLAR[t].desc.startsWith('ÉLITE');

// ---------------- dónde vive cada familia ----------------
type Fam = TipoBP[];
const YETIS: Fam = ['trasgo_nieve', 'trasgo_hondero', 'yeti_guerrero', 'yeti_lanzador', 'yeti_chaman', 'yeti_jinete', 'yeti_anciano', 'ogro_glaciar', 'troll_escarcha', 'gigante_escarcha', 'arpia_cumbre', 'trasgo_chaman', 'cabrero_trasgo'];
const VENTISCA: Fam = ['lobo_ventisca', 'huargo_alfa', 'oso_ventisca', 'tigre_escarcha', 'mamut_furioso', 'rinoceronte_guerra', 'dientes_sable', 'hiena_hielo', 'lince_espectral', 'gloton_gigante', 'uro_bravo', 'aguila_ventisca', 'varano_lanudo', 'madre_manada'];
const ESPIRITUS: Fam = ['fuego_fatuo_azul', 'espiritu_ventisca', 'elemental_hielo', 'golem_glaciar', 'dama_blanca', 'aparecido_helado', 'carambano_vivo', 'serafin_aurora', 'sombra_polar', 'guardian_cristal', 'reina_hielo_espectral', 'fenix_escarcha', 'eco_cristal'];
const BOSQUE: Fam = ['arana_hielo', 'arana_reina', 'ent_escarcha', 'driade_helada', 'lobo_espino', 'ciervo_maldito', 'buho_tormenta', 'oso_corteza', 'jabali_escarcha', 'cazador_perdido', 'lince_rama', 'senor_bosque_blanco'];
const GEISER: Fam = ['salamandra_vapor', 'sapo_geiser', 'cangrejo_azufre', 'gusano_termal', 'draco_vapor', 'elemental_vapor', 'macaco_rabioso', 'oso_fumarola', 'escorpion_geiser', 'centinela_vapor', 'tortuga_caldera', 'rey_fumarola'];
const TURBERA: Fam = ['ahogado_turbera', 'sanguijuela_gigante', 'rana_cornuda', 'bruja_turbera', 'nube_mosquitos', 'serpiente_cieno', 'fuego_turba', 'cocodrilo_hielo', 'garza_hueso', 'musgoso', 'coloso_cieno', 'hechicera_pantano'];
const AUTOMATAS: Fam = ['automata_explorador', 'automata_soldado', 'automata_fusilero', 'automata_perro', 'automata_minero', 'automata_centinela', 'automata_caballero', 'zancudo_laton', 'dron_reloj', 'tanque_antiguo', 'coloso_engranajes', 'archivista_antiguo'];
const SIERPES: Fam = ['wyrm_escarcha', 'wyvern_hielo', 'sierpe_banquisa', 'gusano_tundra', 'escarabajo_glaciar', 'mantis_nieve', 'escolopendra_hielo', 'polilla_ventisca', 'abeja_hielo', 'hormiga_glaciar', 'draco_aurora', 'wyrm_ancestral'];
export const FAMILIAS = { YETIS, VENTISCA, ESPIRITUS, BOSQUE, GEISER, TURBERA, AUTOMATAS, SIERPES };

/** Tamaño del grupo según lo fuerte que es cada uno (las élites van solas, con escolta de su familia). */
function grupo(t: TipoBP, fam: Fam): { tipo: TipoBP; n: number; con?: { tipo: TipoBP; n: number } } {
  const v = DEF_BESTIARIO_POLAR[t].vida;
  if (esElite(t)) { const esc = fam.find((x) => !esElite(x) && DEF_BESTIARIO_POLAR[x].vida < 600) ?? fam[0]; return { tipo: t, n: 1, con: { tipo: esc, n: 3 } }; }
  return { tipo: t, n: v < 200 ? 5 : v < 400 ? 4 : v < 800 ? 3 : 2 };
}
const de = (...fams: Fam[]) => fams.flatMap((f) => f.map((t) => grupo(t, f)));
/** Grupos posibles por bioma del norte (se suman a la fauna polar de siempre). */
export const GRUPOS_BP: Partial<Record<number, { tipo: TipoBP; n: number; con?: { tipo: TipoBP; n: number } }[]>> = {
  [T.CUMBRE]: de(YETIS),
  [T.MONTANA]: de(YETIS),
  [T.ALTA_MONTANA]: de(YETIS),
  [T.COLINA]: de(YETIS, AUTOMATAS),
  [T.AGUJAS_HIELO]: de(ESPIRITUS, YETIS),
  [T.TUNDRA]: de(VENTISCA, SIERPES, AUTOMATAS),
  [T.ESTEPA_MAMUT]: de(VENTISCA),
  [T.TAIGA]: de(BOSQUE, VENTISCA),
  [T.BOSQUE_ESCARCHA]: de(BOSQUE, ESPIRITUS),
  [T.GEISERES]: de(GEISER, AUTOMATAS),
  [T.TURBERA_HELADA]: de(TURBERA),
};

// ---------------- botín ----------------
const MAT_FAM: [Fam, IdMat[]][] = [
  [YETIS, ['piel_lobo', 'lana_mamut']], [VENTISCA, ['piel_lobo', 'marfil']], [ESPIRITUS, ['escarcha', 'polvo_aurora']], [BOSQUE, ['escarcha', 'ambar_fosil']],
  [GEISER, ['gas_grieta', 'sal_nieve']], [TURBERA, ['antracita', 'hueso_fosil']], [AUTOMATAS, ['cobre_glacial', 'hierro_meteorico']], [SIERPES, ['zafiro_hielo', 'cuarzo_boreal']],
];
export const BOTIN_BP = Object.fromEntries(IDS_BP.map((t) => {
  const [, mats] = MAT_FAM.find(([f]) => f.includes(t))!, v = DEF_BESTIARIO_POLAR[t].vida, k = esElite(t) ? 6 : 1;
  const mat: Partial<Record<IdMat, number>> = { [mats[0]]: Math.max(1, Math.round(v / 300)) * k, ...(v >= 500 || esElite(t) ? { [mats[1]]: Math.max(1, Math.round(v / 600)) * k } : {}) };
  return [t, { mat, oro: Math.round(v / 6) * (esElite(t) ? 3 : 1), comida: Math.round(v / 8) }];
})) as Record<TipoBP, { mat: Partial<Record<IdMat, number>>; oro: number; comida: number }>;
