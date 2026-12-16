/** v0.99.102: VETERANÍA (lógica pura). Los supervivientes con muchas bajas hechas reciben NOMBRE PROPIO y CICATRICES
 *  (sin cambiar el sistema de rangos que ya existe). Y el MONUMENTO A LOS CAÍDOS convierte las bajas propias en ánimo. */
const NOMBRES = ['Garra', 'Colmillo', 'Brasa', 'Sombra', 'Roca', 'Ceniza', 'Hierro', 'Trueno', 'Espina', 'Niebla', 'Cobre', 'Musgo', 'Chispa', 'Cuervo', 'Bronce', 'Ámbar', 'Escarcha', 'Zarpa', 'Ónix', 'Lanza'];
const APODOS = ['el Cojo', 'la Tuerta', 'el Viejo', 'sin Miedo', 'el Terco', 'la Callada', 'de Hierro', 'el Afortunado', 'la Rabiosa', 'el Fiel'];
/** Bajas enemigas que hacen falta para tener nombre propio. */
export const BAJAS_NOMBRE = 6;
export const nombreVeterano = (id: number) => `${NOMBRES[id % NOMBRES.length]} ${APODOS[(id * 7 + 3) % APODOS.length]}`;
export const cicatrices = (bajas: number) => Math.min(5, Math.floor(bajas / 4));
export const esVeterano = (u: { xp?: number }) => (u.xp ?? 0) >= BAJAS_NOMBRE;
export const etiqueta = (u: { id: number; xp?: number }) => esVeterano(u) ? `${nombreVeterano(u.id)}${'✦'.repeat(Math.min(3, cicatrices(u.xp ?? 0)))}` : '';
/** Ánimo del monumento: más cuantos más caídos recuerda, con tope. `nivel` ya viene escalado por era. */
export const animoMonumento = (nivel: number, caidos: number) => nivel <= 0 ? 0 : Math.min(8, Math.round(nivel * (1 + Math.min(4, caidos / 15))));
