// I039: la frase que se ve de un vistazo cuando una explicación no cabe; el texto entero sigue en «Más». Escritas a mano (menos de 90
// letras) para que no se corte justo el dato que importa. La clave es el principio del texto largo.
import { resumir } from '../juego/colaAvisos';
export const TOPE_FRASE = 110;
export const CORTAS: Record<string, string> = {
  'Los heridos con cama se curan en la mitad': 'Con cama, curan en la mitad de tiempo; sin cama, se amputa. +0,3 % de descontento/min.',
  'Nada llega por arte de magia': 'Lo que compras y lo que cobras llega en caravana.',
  'Aún no tienes bestias': 'Aún no tienes bestias: debilita una en su nido y pulsa E a su lado.',
  'Diplomáticos y espías': 'Dos tratados más por nivel y ves la defensa exacta de los demás reinos.',
  'Cuadras para lagartos': 'Tres plazas de bestia por nivel y lagartos más fuertes. Uno por ciudad.',
  'Cercado enorme de troncos': 'Tres plazas de bestia por nivel y dinosaurios más fuertes. Uno por ciudad.',
  'Atalaya fuera de tu territorio': 'Despeja la niebla lejos de casa y cura muy deprisa al Rey.',
  'Fábrica de vehículos blindados': 'Fabrica tanques, coches blindados y vehículos para la nieve.',
  'Ahúma y sala': 'Un 12 % más de comida por nivel en todos tus edificios de mar.',
  'Cada facultad convierte': 'Cada facultad forma especialistas con tus titulados superiores.',
  'El castillo de una colonia': 'Funda una colonia lejos de tu ciudad: el Rey tiene que ir en persona.',
  'Gradas, grúas y carpinteros': 'Construye barcos de guerra. Cada uno necesita tres casillas de muelle.',
  'Categoría 1 → toma islas': 'Cuanta más categoría tiene un barco, más lejos puede conquistar.',
  'Bombardeo: desde el agua': 'Tus barcos bombardean ciudades de la costa y guardan los muelles.',
  'El cuartel general de los bomberos': 'Muchas más dotaciones y el doble de alcance que un parque de bomberos.',
  'El cuartel general de la policía': 'Muchos más agentes y el doble de alcance que una comisaría.',
  'Un gran hospital con muchos médicos': 'Muchos más médicos y camas, y el doble de alcance que un hospital.',
  'Camas y guiso para los viajeros': 'Da ocio a las casas cercanas y oro por cada viajero.',
  'El Rey se especializa en una clase': 'Elige la clase del Rey: le da ventajas y un golpe especial.',
  'Aquí el Rey elige su clase': 'Aquí el Rey elige su clase, con ventajas y un golpe especial.',
  'Aquí el Rey declara la vocación': 'Elige a qué se dedica la ciudad: una ventaja grande y una pega pequeña.',
  'Compra los mapas que dibuja el Rey': 'Paga oro por lo que explora el Rey y vende pistas de tesoros.',
  'Forma capitanes que saben cruzar': 'Forma capitanes para pasar el Estrecho del Confín.',
  'Encierra a los capitanes piratas': 'Encierra a capitanes piratas y sácales mapas y secretos.',
  'Muele el coral vivo': 'Hace pasta de coral, la que une los materiales del Confín.',
  'FERROCARRIL: tu tren': 'Tu tren trae lo que lleven sus vagones y mueve al Rey y su ejército.',
  'Engancha vagones para que traiga': 'Más vagones traen más, pero pesan: si te pasas, el tren no arranca.',
  'Muelles junto al agua': 'El Rey se embarca aquí, y cada poco llega un barco mercante con oro.',
  'Ilumina las calles de alrededor': 'Con luz hay menos delincuencia y más ánimo, y tus torres ven de noche.',
  'Remedios contra los INFILTRADOS': 'Remedios y pócimas contra los monstruos que entran de noche.',
  'El convoy trae a la capital': 'Trae lo de tus colonias del norte. Protégelo con cruceros artillados.',
  'Andén con grúa': 'Vende fuera las mercancías que sobran, empezando por las más caras.',
  'Cinco plantas de pisos': 'Una familia en cada planta: diez adultos y diez niños, y muy barato.',
  'Casa grande de una familia noble': 'Una familia noble que paga mucho oro. Quiere buen sitio.',
  'Castillete de hierro': 'Une tu ciudad con las colonias de las cuevas, que producen un 30 % más.',
  'Nave de telares': 'Convierte tela y latón en ropa.',
  'Nave larguísima de muchas ventanas': 'Teje telas y las vende fuera: da oro y gasta carbón.',
  'Gran esfera de cobre': 'Saca éter del carbón en cualquier tierra.',
  'Una isla de tierra y árboles que flota': 'La gente viene a verla desde lejos: +16 de felicidad por nivel.',
  'MARAVILLA del mundo': 'La obra más cara: +25 % de producción y +100 de defensa.',
  'FÁBRICA ÚNICA (solo una por ciudad): palacete': 'Gasta muebles, tela y ropa, y da +10 de ánimo y +8 % de oro.',
  'FÁBRICA ÚNICA (solo una por ciudad): enorme nave': 'Gasta conservas y harina, y da +20 % de comida.',
  'FÁBRICA ÚNICA (solo una por ciudad): inmensa nave': 'Gasta maquinaria, chapas y tablones: tus extractores rinden un 15 % más.',
  'Edificio de la ERA POLAR (era 6) (lo abre': 'Fabrica cruceros boreales y recibe el convoy de tus colonias del norte.',
  'Edificio de la ERA POLAR (era 6): círculo': 'Honra a los dioses de un reino del hielo y te da su bendición.',
  'Edificio de la ERA POLAR (era 6): un JARDÍN': 'Aquí recibes a las princesas del norte y les entregas sus encargos.',
  'Edificio de la ERA POLAR: pozas': '+20 de felicidad por nivel, limpian la ciudad y curan enfermos.',
  'Edificio de la ERA POLAR (era 6): copia': 'Convierte una tropa ya hecha en otra de más categoría.',
};
const CLAVES = Object.keys(CORTAS);
/** La frase corta de un texto largo: la escrita a mano o, si no hay, sus primeras frases enteras (con «…» si ni así cabe). */
export function fraseCorta(t: string): string {
  const k = CLAVES.find((q) => t.startsWith(q)); if (k) return CORTAS[k];
  const c = resumir(t, TOPE_FRASE).replace(/\s…$/, ''); return /[.!?»]$/.test(c) ? c : c + '…';
}
