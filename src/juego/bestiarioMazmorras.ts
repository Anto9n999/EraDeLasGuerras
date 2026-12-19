/** v0.99.271: MAZMORRAS ERRANTES por las 4 zonas: 10 tipos nuevos (con su decoración) y su bestiario propio:
 *  100 enemigos (10 por tipo) y 10 jefes. Solo datos; se registran en el bestiario de cuevas para dibujarlos y moverlos. */
import * as CU from './cuevas';

export type Zona = 1 | 2 | 3 | 4;
/** Zona del mundo: Z1 continente, Z2 Mar del Poniente (oeste), Z3 Tierras Reinadas (este), Z4 norte helado. */
export const zonaDe = (x: number, y: number): Zona => (y < 0 ? 4 : x < 0 ? 2 : x >= 32768 ? 3 : 1);
export const NOMBRE_ZONA: Record<Zona, string> = { 1: 'el Continente', 2: 'el Mar del Poniente', 3: 'las Tierras Reinadas', 4: 'el Norte helado' };

/** Decoración propia de cada tipo (se dibuja en las salas). */
export type Decor = 'vagoneta' | 'esporas' | 'sarcofago' | 'barril' | 'coral' | 'farol' | 'estandarte' | 'engranaje' | 'hielo' | 'aurora';
export type TemaZona = 'mina_perdida' | 'jardin_esporas' | 'catacumba_real' | 'pecio_hundido' | 'gruta_coral' | 'faro_maldito' | 'ciudadela_caida' | 'laboratorio_vapor' | 'palacio_hielo' | 'abismo_aurora';
export interface DefTemaZona { nombre: string; zona: Zona; suelo: [string, string]; pared: [string, string]; junta: string; decor: Decor; desc: string; bichos: string[]; jefe: string }

// id|nombre|forma|conducta|vida|daño|velocidad|color  (10 por tipo, de más flojo a más fuerte)
const B: Record<TemaZona, string[]> = {
  mina_perdida: [
    'minero_hueco|Minero hueco|humanoide|acecha|40|6|2.2|#b8a888', 'rata_de_veta|Rata de veta|bestia|enjambre|22|4|3.4|#8a7a6a',
    'topo_ferreo|Topo férreo|bestia|embosca|55|8|2|#6a6a72', 'capataz_maldito|Capataz maldito|humanoide|acecha|70|10|2.2|#a08060',
    'vagoneta_viva|Vagoneta viva|golem|acecha|90|12|2.8|#7a5a3a', 'gas_grisu|Grisú errante|blob|explota|30|22|2.4|#c8d870',
    'polilla_de_carburo|Polilla de carburo|murcielago|vuela|34|7|3.6|#e8d8a0', 'golem_de_escoria|Gólem de escoria|golem|guardian|130|14|1.6|#4a4448',
    'gusano_barrenador|Gusano barrenador|gusano|embosca|85|13|2.4|#a87a5a', 'espectro_del_derrumbe|Espectro del derrumbe|fantasma|acecha|95|15|2.6|#c8c0b0'],
  jardin_esporas: [
    'setilla_saltarina|Setilla saltarina|seta|enjambre|20|4|3.2|#c85a8a', 'hongo_escupidor|Hongo escupidor|seta|escupe|45|8|1.4|#8aa83a',
    'cieno_verde|Cieno verde|blob|acecha|55|7|1.8|#5a9a3a', 'polilla_de_moho|Polilla de moho|murcielago|vuela|30|6|3.6|#a8c88a',
    'jardinero_podrido|Jardinero podrido|humanoide|acecha|75|10|2|#6a7a4a', 'enredadera_viva|Enredadera viva|serpiente|embosca|80|12|2.2|#3a7a2a',
    'escarabajo_de_espora|Escarabajo de espora|bicho|acecha|65|11|2.6|#7a5a8a', 'ojo_de_liquen|Ojo de liquen|ojo|escupe|60|13|1.6|#9ac85a',
    'madre_seta|Madre seta|seta|guardian|140|15|1.2|#e86a4a', 'tumulo_de_raices|Túmulo de raíces|golem|acecha|150|16|1.6|#5a4a2a'],
  catacumba_real: [
    'calavera_rodante|Calavera rodante|blob|enjambre|24|5|3.2|#e8e0c8', 'guardia_osario|Guardia del osario|humanoide|guardian|70|9|2|#d8d0b8',
    'plañidera|Plañidera|fantasma|acecha|50|10|2.6|#a8b0c8', 'momia_noble|Momia noble|humanoide|acecha|90|11|1.8|#c8b890',
    'escarabajo_tumba|Escarabajo de tumba|bicho|enjambre|30|6|3|#3a3a5a', 'heraldo_muerto|Heraldo muerto|humanoide|acecha|100|13|2.2|#8a7a9a',
    'sombra_coronada|Sombra coronada|fantasma|vuela|80|14|3|#4a3a6a', 'estatua_vigia|Estatua vigía|golem|guardian|160|15|1.4|#8a8a90',
    'murcielago_real|Murciélago real|murcielago|vuela|45|9|3.8|#6a2a3a', 'caballero_osario|Caballero del osario|humanoide|acecha|140|18|2.2|#b8b0a0'],
  pecio_hundido: [
    'cangrejo_ladron|Cangrejo ladrón|bicho|enjambre|28|5|3|#c84a2a', 'marinero_ahogado|Marinero ahogado|humanoide|acecha|60|9|2|#5a7a8a',
    'anguila_de_sentina|Anguila de sentina|serpiente|embosca|55|10|3|#3a5a4a', 'pulpo_de_bodega|Pulpo de bodega|blob|acecha|80|11|2|#8a3a5a',
    'rata_de_barco|Rata de barco|bestia|enjambre|20|4|3.6|#6a5a4a', 'contramaestre_espectral|Contramaestre espectral|fantasma|acecha|90|13|2.4|#8ac8c8',
    'percebe_gigante|Percebe gigante|cristal|guardian|120|12|1|#a8a090', 'medusa_flotante|Medusa flotante|fantasma|vuela|40|12|2.4|#c8a8e8',
    'tiburon_de_casco|Tiburón de casco|bestia|acecha|130|17|2.8|#5a6a7a', 'capitan_sin_rostro|Capitán sin rostro|humanoide|acecha|150|18|2.2|#2a3a4a'],
  gruta_coral: [
    'pez_linterna|Pez linterna|murcielago|vuela|26|5|3.4|#e8c84a', 'erizo_rodante|Erizo rodante|blob|explota|30|18|2.6|#4a2a5a',
    'coral_mordedor|Coral mordedor|cristal|embosca|70|10|1|#e86a6a', 'caballito_arpon|Caballito arpón|serpiente|escupe|45|11|2.2|#e8a84a',
    'estrella_del_abismo|Estrella del abismo|bicho|acecha|60|9|2|#e85a3a', 'sirena_palida|Sirena pálida|humanoide|escupe|85|14|2.4|#a8d8d8',
    'morena_de_coral|Morena de coral|serpiente|embosca|95|15|2.8|#6a8a3a', 'ostra_perla_negra|Ostra de perla negra|ojo|guardian|110|12|1|#3a3a3a',
    'tortuga_espinosa|Tortuga espinosa|bestia|guardian|170|14|1.2|#5a7a4a', 'guardian_de_nacar|Guardián de nácar|golem|acecha|160|18|1.8|#e8e0f0'],
  faro_maldito: [
    'gaviota_negra|Gaviota negra|murcielago|vuela|24|5|3.8|#2a2a2a', 'farero_loco|Farero loco|humanoide|acecha|65|10|2.2|#c8a86a',
    'llama_fatua|Llama fatua|fantasma|vuela|40|11|3|#4ae8e8', 'naufrago_hambriento|Náufrago hambriento|humanoide|enjambre|50|8|2.4|#8a7a6a',
    'lente_viva|Lente viva|ojo|escupe|60|14|1.4|#e8e8a8', 'cuervo_de_tormenta|Cuervo de tormenta|murcielago|vuela|45|10|4|#3a3a5a',
    'golem_de_sal|Gólem de sal|golem|guardian|140|13|1.4|#e8e8e0', 'serpiente_de_niebla|Serpiente de niebla|serpiente|acecha|90|14|2.6|#a8b0b8',
    'campanero_ahorcado|Campanero ahorcado|fantasma|acecha|100|15|2.4|#6a6a8a', 'vigia_de_las_rocas|Vigía de las rocas|humanoide|acecha|150|19|2|#4a4a52'],
  ciudadela_caida: [
    'soldado_cenizo|Soldado cenizo|humanoide|acecha|80|12|2.2|#7a7070', 'perro_de_guerra|Perro de guerra|bestia|enjambre|50|10|3.6|#5a4a3a',
    'arquero_hueco|Arquero hueco|humanoide|escupe|65|14|2|#a89a7a', 'gargola_del_muro|Gárgola del muro|golem|vuela|110|15|2.6|#6a6a72',
    'estandarte_vivo|Estandarte vivo|fantasma|acecha|90|13|2.6|#a82a2a', 'ariete_poseido|Ariete poseído|golem|acecha|170|20|2|#6a4a2a',
    'inquisidor_caido|Inquisidor caído|humanoide|acecha|130|17|2.2|#3a2a2a', 'quimera_de_torre|Quimera de torre|dragon|escupe|160|19|2.4|#8a5a3a',
    'heraldo_de_bronce|Heraldo de bronce|golem|guardian|200|18|1.6|#c8963a', 'general_eterno|General eterno|humanoide|acecha|190|23|2.4|#2a2a3a'],
  laboratorio_vapor: [
    'automata_roto|Autómata roto|golem|acecha|90|12|2|#a8885a', 'rata_mecanica|Rata mecánica|bestia|enjambre|40|9|3.8|#8a8a90',
    'caldera_errante|Caldera errante|golem|explota|60|26|2|#c85a2a', 'homunculo|Homúnculo|humanoide|acecha|75|13|2.8|#c8a8a8',
    'tentaculo_de_cubeta|Tentáculo de cubeta|serpiente|embosca|100|15|2.2|#6a9a8a', 'ojo_de_vidrio|Ojo de vidrio|ojo|escupe|80|16|1.6|#8ac8e8',
    'aracnido_de_laton|Arácnido de latón|arana|acecha|110|16|3|#c8963a', 'mezcla_fallida|Mezcla fallida|blob|acecha|130|15|1.8|#8a3ac8',
    'centinela_tesla|Centinela tesla|cristal|guardian|170|20|1|#4ae8ff', 'doctor_mecanico|Doctor mecánico|humanoide|acecha|180|22|2.2|#4a4a52'],
  palacio_hielo: [
    'duende_escarcha|Duende de escarcha|humanoide|enjambre|50|10|3.2|#a8d8f0', 'lobo_glaciar|Lobo glaciar|bestia|acecha|90|14|3.4|#d8e8f0',
    'estatua_helada|Estatua helada|golem|guardian|180|17|1.4|#a8c8e8', 'murcielago_cristal|Murciélago de cristal|murcielago|vuela|55|12|4|#c8e8ff',
    'cortesano_congelado|Cortesano congelado|humanoide|acecha|110|15|2|#8ab0d0', 'carambano_vivo|Carámbano vivo|cristal|embosca|100|19|1.2|#e8f8ff',
    'yeti_menor|Yeti menor|bestia|acecha|160|20|2.4|#f0f0f0', 'espectro_de_ventisca|Espectro de ventisca|fantasma|vuela|120|18|3.2|#d0e0f0',
    'guardia_de_hielo|Guardia de hielo|humanoide|guardian|190|21|2|#6a9ac8', 'dama_de_nieve|Dama de nieve|fantasma|escupe|170|23|2.4|#ffffff'],
  abismo_aurora: [
    'chispa_de_aurora|Chispa de aurora|blob|explota|50|24|3|#6aff9a', 'medusa_celeste|Medusa celeste|fantasma|vuela|80|15|2.6|#a86aff',
    'ojo_del_abismo|Ojo del abismo|ojo|escupe|110|18|1.6|#2a1a4a', 'gusano_estelar|Gusano estelar|gusano|embosca|130|19|2.6|#4a6aff',
    'cristal_cantor|Cristal cantor|cristal|guardian|170|18|1|#9affd8', 'sombra_boreal|Sombra boreal|fantasma|acecha|140|20|3|#1a3a3a',
    'aranha_de_luz|Araña de luz|arana|acecha|130|19|3.2|#c8ff6a', 'devorador_polar|Devorador polar|bestia|acecha|190|23|2.6|#2a4a6a',
    'vigilante_aurora|Vigilante de la aurora|humanoide|acecha|200|24|2.4|#4affc8', 'dragon_menor_boreal|Dragón menor boreal|dragon|escupe|230|26|2.4|#6a8aff'],
};

// id|nombre|forma|conducta|vida|daño|velocidad|color|descripción
const J: Record<TemaZona, string> = {
  mina_perdida: 'rey_de_la_veta|Rey de la veta|golem|acecha|900|34|1.8|#c8a84a|Un minero hecho de oro y roca que no quiere soltar su filón.',
  jardin_esporas: 'reina_del_moho|Reina del moho|seta|escupe|880|33|1.4|#e83a8a|Una seta gigante que escupe nubes de esporas.',
  catacumba_real: 'rey_sin_corona|Rey sin corona|humanoide|acecha|1000|36|2|#e8d8a8|Un rey enterrado vivo que busca su corona robada.',
  pecio_hundido: 'kraken_de_bodega|Kraken de bodega|blob|acecha|1100|36|2|#6a2a4a|Un pulpo enorme que vive en la bodega del pecio.',
  gruta_coral: 'emperatriz_coral|Emperatriz de coral|humanoide|escupe|1150|38|2.2|#ff6a8a|La señora de la gruta: lanza esquirlas de coral.',
  faro_maldito: 'ojo_del_faro|El Ojo del faro|ojo|escupe|1200|40|1.4|#ffe86a|La lente del faro cobró vida y quema con su luz.',
  ciudadela_caida: 'senor_de_la_ciudadela|Señor de la ciudadela|humanoide|acecha|1500|46|2.2|#5a2a2a|El último señor de la ciudadela, con armadura de ceniza.',
  laboratorio_vapor: 'gran_automata|Gran autómata|golem|acecha|1600|48|1.8|#c8963a|La obra maestra del laboratorio: vapor, latón y rabia.',
  palacio_hielo: 'rey_del_invierno|Rey del invierno|humanoide|escupe|1900|52|2|#c8e8ff|Señor del palacio helado: su aliento congela.',
  abismo_aurora: 'devoradora_de_estrellas|Devoradora de estrellas|dragon|escupe|2200|58|2.4|#8a6aff|Una dragona de luz que vive bajo la aurora.',
};

export const TEMAS_ZONA: Record<TemaZona, DefTemaZona> = {
  mina_perdida: { nombre: 'Mina perdida', zona: 1, suelo: ['#4a3e30', '#42372a'], pared: ['#6a5640', '#5a4836'], junta: '#2e241a', decor: 'vagoneta', desc: 'Galerías con vías y vagonetas abandonadas.', bichos: [], jefe: '' },
  jardin_esporas: { nombre: 'Jardín de esporas', zona: 1, suelo: ['#2e3a2a', '#283424'], pared: ['#4a5a3a', '#3e4e30'], junta: '#1e2818', decor: 'esporas', desc: 'Una cueva cubierta de hongos que brillan.', bichos: [], jefe: '' },
  catacumba_real: { nombre: 'Catacumbas reales', zona: 1, suelo: ['#3a3634', '#33302e'], pared: ['#6a6058', '#5a524a'], junta: '#26221e', decor: 'sarcofago', desc: 'Tumbas de reyes antiguos, llenas de sarcófagos.', bichos: [], jefe: '' },
  pecio_hundido: { nombre: 'Pecio hundido', zona: 2, suelo: ['#3a3020', '#33291a'], pared: ['#5a4428', '#4c3a22'], junta: '#221a10', decor: 'barril', desc: 'El casco de un galeón varado, con barriles por todas partes.', bichos: [], jefe: '' },
  gruta_coral: { nombre: 'Gruta de coral', zona: 2, suelo: ['#2a3a44', '#24343e'], pared: ['#4a6a7a', '#3e5a6a'], junta: '#1a2a32', decor: 'coral', desc: 'Una gruta marina con arrecifes de coral de colores.', bichos: [], jefe: '' },
  faro_maldito: { nombre: 'Faro maldito', zona: 2, suelo: ['#3a3a3e', '#333338'], pared: ['#6a6a70', '#5a5a62'], junta: '#242428', decor: 'farol', desc: 'Los sótanos de un faro abandonado, con faroles que aún se encienden.', bichos: [], jefe: '' },
  ciudadela_caida: { nombre: 'Ciudadela caída', zona: 3, suelo: ['#3a3030', '#332a2a'], pared: ['#5a4a48', '#4c3e3c'], junta: '#221a1a', decor: 'estandarte', desc: 'Salones de guerra en ruinas, con estandartes rasgados.', bichos: [], jefe: '' },
  laboratorio_vapor: { nombre: 'Laboratorio de vapor', zona: 3, suelo: ['#36322a', '#302c24'], pared: ['#5a5040', '#4c4436'], junta: '#221e16', decor: 'engranaje', desc: 'Un laboratorio secreto de máquinas, calderas y engranajes.', bichos: [], jefe: '' },
  palacio_hielo: { nombre: 'Palacio de hielo', zona: 4, suelo: ['#a8c0d0', '#98b0c4'], pared: ['#c8e0f0', '#b0cce0'], junta: '#6a8aa0', decor: 'hielo', desc: 'Un palacio tallado en el hielo, con columnas heladas.', bichos: [], jefe: '' },
  abismo_aurora: { nombre: 'Abismo de la aurora', zona: 4, suelo: ['#1a2a30', '#16242a'], pared: ['#2a4a50', '#244046'], junta: '#0e1a1e', decor: 'aurora', desc: 'Una grieta profunda iluminada por la aurora.', bichos: [], jefe: '' },
};
export const ORDEN_TEMAS_ZONA = Object.keys(TEMAS_ZONA) as TemaZona[];
export const temasDeZona = (z: Zona) => ORDEN_TEMAS_ZONA.filter((t) => TEMAS_ZONA[t].zona === z);

/** Los 100 enemigos (y los 10 jefes aparte), ya registrados en el bestiario de cuevas. */
export const ENEMIGOS: CU.Criatura[] = [];
export const JEFES_ZONA: CU.Criatura[] = [];
const ZONA_PROF: Record<Zona, number> = { 1: 1, 2: 2, 3: 3, 4: 4 };
for (const tm of ORDEN_TEMAS_ZONA) {
  const def = TEMAS_ZONA[tm];
  B[tm].forEach((s, i) => {
    const [id, nombre, forma, conducta, vida, dano, vel, color] = s.split('|');
    const c: CU.Criatura = { id, nombre, clase: forma === 'bestia' || forma === 'bicho' || forma === 'murcielago' ? 'monstruo' : 'fantasia', forma: forma as CU.Forma, conducta: conducta as CU.Conducta, vida: +vida, dano: +dano, vel: +vel, minProf: Math.min(5, ZONA_PROF[def.zona] + Math.floor(i / 4)), color, peso: Math.max(0.5, 3 - i * 0.2), desc: `Vive en ${def.nombre.toLowerCase()} (${NOMBRE_ZONA[def.zona]}).` };
    ENEMIGOS.push(c); def.bichos.push(id); CU.CRIATURAS[id] = c;
  });
  const [id, nombre, forma, conducta, vida, dano, vel, color, desc] = J[tm].split('|');
  const j: CU.Criatura = { id, nombre, clase: 'fantasia', forma: forma as CU.Forma, conducta: conducta as CU.Conducta, vida: +vida, dano: +dano, vel: +vel, minProf: 9, color, peso: 0, desc };
  JEFES_ZONA.push(j); def.jefe = id; CU.CRIATURAS[id] = j;
}
