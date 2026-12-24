// v1.7: EL LIBRO DEL MUNDO (índice/bestiario). Lógica pura: arma las entradas de cada capítulo a partir de los datos del juego.
// Cada entrada tiene una clave de descubrimiento: si el jugador la conoce se ve entera; si no, solo la silueta y «???».
import { coma } from './numeros';
import * as DS from './descubrimiento';
import * as RZ from './rarezas';
import * as PS from './pesca';
import * as FA from './fauna';
import * as FL from './flora';
import * as B from './bestias';
import * as C from './combate';
import * as H from './heroes';
import * as MI from './minerales';
import * as CU from './cuevas';
import * as E from './economia';
import * as IM from './imperios';
import * as Z5 from './z5';

export type Capitulo = 'fauna' | 'flora' | 'peces' | 'bestias' | 'enemigos' | 'cuevas' | 'tropas' | 'armas' | 'minerales' | 'edificios' | 'imperios' | 'rarezas';
export interface Entrada {
  id: string; cap: Capitulo; nombre: string; desc: string; clave: string; rareza: DS.Rareza;
  /** Líneas de datos (se muestran solo si está descubierta). */
  datos: string[]; subtitulo?: string; color?: string;
}
export const CAPITULOS: { id: Capitulo; nombre: string; icono: string; vacio: string }[] = [
  { id: 'fauna', nombre: 'Fauna', icono: '🦴', vacio: 'Acércate a los animales con el Rey para anotarlos.' },
  { id: 'flora', nombre: 'Plantas', icono: '🌿', vacio: 'Pasea por los biomas: cada planta nueva se anota sola.' },
  { id: 'peces', nombre: 'Peces', icono: '🐟', vacio: 'Pesca con el Rey junto al agua (E): cada zona y cada agua tiene sus peces.' },
  { id: 'bestias', nombre: 'Bestias', icono: '🐲', vacio: 'Busca nidos: las bestias se pueden debilitar y capturar.' },
  { id: 'enemigos', nombre: 'Enemigos', icono: '☠', vacio: 'Los enemigos se anotan al verlos o al defenderte de ellos.' },
  { id: 'cuevas', nombre: 'Cuevas', icono: '🕳', vacio: 'Baja a las cuevas para ver sus criaturas.' },
  { id: 'tropas', nombre: 'Tropas', icono: '⚔', vacio: 'Entrena soldados y se anotarán aquí.' },
  { id: 'armas', nombre: 'Armas y picos', icono: '🗡', vacio: 'Sube de nivel y forja equipo; fabrica picos.' },
  { id: 'minerales', nombre: 'Minerales', icono: '💎', vacio: 'Pica yacimientos y cuevas para conocer cada mineral.' },
  { id: 'edificios', nombre: 'Edificios', icono: '🏘', vacio: 'Construye para anotar cada edificio.' },
  { id: 'rarezas', nombre: 'Rarezas', icono: '🌙', vacio: 'Hay criaturas y flores que solo salen de noche, con tormenta, con niebla, con nieve o en una estación. Vuelve a los mismos sitios a otra hora.' },
  { id: 'imperios', nombre: 'Imperios', icono: '🏰', vacio: 'Explora otros continentes para encontrarlos.' },
];
export const claveEnemigo = (t: string) => 'e:' + t;
export const claveTropa = (t: string) => 'u:' + t;
export const claveEquipo = (t: string) => 'q:' + t;
export const clavePico = (t: string) => 'pc:' + t;
export const claveMineral = (t: string) => 'm:' + t;
/** v0.99.325: minerales exclusivos de las cuevas de la Z5 (se anotan al picar su filón). */
export const claveMineralZ5 = (t: string) => 'z5m:' + t;
export const claveCriatura = (t: string) => 'cc:' + t;
export const claveEdificio = (t: string) => 'ed:' + t;

/** Tropas del jugador / enemigos: se separan por tener coste de entrenamiento. */
export const esTropa = (t: string) => !!C.DEFU[t as C.TipoU]?.coste;
const rarezaPorTier = (tier: number): DS.Rareza => (['Común', 'Común', 'Poco común', 'Poco común', 'Raro', 'Raro', 'Muy raro', 'Muy raro', 'Legendario', 'Legendario'] as DS.Rareza[])[Math.max(0, Math.min(9, tier))];
const rarezaPorNivel = (n: number): DS.Rareza => (n <= 1 ? 'Común' : n <= 4 ? 'Poco común' : n <= 8 ? 'Raro' : n <= 12 ? 'Muy raro' : 'Legendario');
const rarezaPorPoder = (v: number): DS.Rareza => (v < 40 ? 'Común' : v < 90 ? 'Poco común' : v < 200 ? 'Raro' : v < 500 ? 'Muy raro' : 'Legendario');
const num = (n: number) => coma(n, 1);
const recurso = (k: string) => (E.NOMBRE_RECURSO[k as E.Recurso] ?? k).toLowerCase();

function datosU(d: C.DefU): string[] {
  const o = [`❤ Vida ${d.vida}`, `⚔ Ataque ${d.ataque}`, `📏 Alcance ${num(d.alcance)}`, `👟 Velocidad ${num(d.vel)}`];
  if (d.distancia) o.push('🏹 Ataca a distancia');
  if (d.vuela) o.push('🪽 Vuela');
  if (d.fuerte?.length) o.push('💪 Fuerte contra: ' + d.fuerte.map((t) => C.DEFU[t]?.nombre ?? t).join(', '));
  return o;
}

let cache: Entrada[] | null = null;
export function todas(): Entrada[] {
  if (cache) return cache;
  const L: Entrada[] = [];
  for (const [id, f] of Object.entries(FA.FAUNA)) L.push({ id, cap: 'fauna', nombre: f.nombre, desc: f.desc, clave: DS.claveFauna(id), rareza: FA.rarezaFauna(id as FA.IdFauna), subtitulo: f.cat, datos: [`🏞 Hábitat: ${f.hab}`, f.huye ? '💨 Huye al verte' : '🛡 No huye', f.caza ? '🥩 Se puede cazar' : '🚫 No se caza'] });
  for (const [id, p] of Object.entries(FL.PLANTAS)) L.push({ id, cap: 'flora', nombre: p.nombre, desc: p.desc, clave: DS.clavePlanta(id), rareza: FL.rarezaPlanta(id), subtitulo: p.fantasia ? `${p.forma} · de fantasía` : p.forma, color: p.c1, datos: [`🎁 Da: ${p.da[1]} × ${FL.ITEMS[p.da[0]]?.nombre ?? p.da[0]}`, `🌱 Rebrota en ${p.regrow} min`, ...(p.est ? [`🗓 Solo en ${p.est.map((e) => ({ primavera: 'primavera', verano: 'verano', otono: 'otoño', invierno: 'invierno' }[e])).join(' y ')}`] : [])] });
  for (const id of PS.IDS_PECES) { const p: PS.DefPez = PS.PECES[id]; L.push({ id, cap: 'peces', nombre: p.nombre, desc: p.desc, clave: PS.clavePez(id), rareza: DS.RAREZAS[p.rareza], color: p.c1, subtitulo: `${p.agua.map((a) => (a === 'rio' ? 'ríos y lagos' : a === 'costa' ? 'costa' : 'mar hondo')).join(', ')}${p.zona ? ` · ${['', 'el Continente', 'el Poniente', 'las Reinadas', 'el Norte'][p.zona]}` : ' · en todas partes'}`, datos: [`Caña: ${PS.cana(p.cana).nombre}`, p.comida ? `Da ${p.comida} de comida` : '', p.oro ? `Vale ${p.oro} de oro` : ''].filter(Boolean) }); } // v0.99.358
  for (const [id, e] of Object.entries(B.DEFE)) {
    const u = C.DEFU[id as C.TipoU];
    L.push({ id, cap: 'bestias', nombre: e.nombre, desc: e.montura?.desc ?? u?.desc ?? '', clave: DS.claveBestia(id), rareza: DS.rarezaDe(e.peso), subtitulo: `Familia ${e.familia} · ${e.bioma}`, datos: [...(u ? datosU(u) : []), `🪢 Captura: ${Math.round(e.captura * 100)} %`, `👥 Manada de ${e.manada}`] });
  }
  for (const [id, u] of Object.entries(C.DEFU)) {
    if (u.coste || B.DEFE[id as keyof typeof B.DEFE] || id.startsWith('heroe')) continue;
    const vida = u.vida;
    L.push({ id, cap: 'enemigos', nombre: u.nombre, desc: u.desc || 'Un enemigo de las hordas y los imperios. Apréndete sus puntos débiles.', clave: claveEnemigo(id), rareza: rarezaPorPoder(vida), datos: datosU(u) });
  }
  for (const [id, c] of Object.entries(CU.CRIATURAS)) L.push({ id, cap: 'cuevas', nombre: c.nombre, desc: c.desc, clave: claveCriatura(id), rareza: rarezaPorTier(c.minProf - 1), subtitulo: `${c.clase} · desde profundidad ${c.minProf}`, color: c.color, datos: [`❤ Vida ${c.vida}`, `⚔ Daño ${c.dano}`, `👟 Velocidad ${num(c.vel)}`, `🧠 Conducta: ${c.conducta}`] });
  for (const [id, u] of Object.entries(C.DEFU)) {
    if (!u.coste || id.startsWith('heroe')) continue;
    const coste = Object.entries(u.coste).map(([k, v]) => `${v} ${recurso(k)}`).join(', ');
    L.push({ id, cap: 'tropas', nombre: u.nombre, desc: u.desc, clave: claveTropa(id), rareza: rarezaPorNivel((u.era ?? 0) * 3 + 1), subtitulo: u.en ? `Se entrena en: ${u.en}` : 'Se entrena en: cuartel', datos: [...datosU(u), `💰 Coste: ${coste}`] });
  }
  for (const [id, q] of Object.entries(H.EQUIPO)) {
    const b = [q.ataque ? `⚔ +${q.ataque} ataque` : '', q.vida ? `❤ +${q.vida} vida` : '', q.vel ? `👟 +${coma(q.vel * 100, 1)} % de velocidad` : '', q.oro ? `🪙 +${coma(q.oro * 100, 1)} % de impuestos` : ''].filter(Boolean);
    L.push({ id, cap: 'armas', nombre: q.nombre, desc: q.desc, clave: claveEquipo(id), rareza: rarezaPorNivel(q.nivel), subtitulo: `${q.hueco} · nivel ${q.nivel}`, datos: [...b, `🔨 Se forja con: ${Object.entries(q.coste).map(([k, v]) => `${v} ${recurso(k)}`).join(', ')}`] });
  }
  for (const p of MI.PICOS) L.push({ id: p.id, cap: 'armas', nombre: p.nombre, desc: `Abre los minerales de dureza ${p.nivel}.`, clave: clavePico(p.id), rareza: rarezaPorTier(p.nivel), subtitulo: `pico · nivel ${p.nivel}`, color: p.color, datos: [`⛏ Dureza que rompe: ${p.nivel}`, `🛠 Aguanta ${p.durabilidad} golpes`, `⚡ Velocidad ×${coma(p.velocidad)}`] });
  for (const m of Z5.MINERALES) { const b = Z5.biomaZ5(m.bioma)!; L.push({ id: 'z5_' + m.id, cap: 'minerales', nombre: m.nombre, desc: `Mineral exclusivo del bioma «${b.nombre}» (cuevas del sur, Z5). Con él se talla un amuleto o se levanta una estatua.`, clave: claveMineralZ5(m.id), rareza: rarezaPorTier(m.rareza * 2), subtitulo: `cueva · rareza ${m.rareza}`, color: b.color, datos: [`Bioma: ${b.nombre}`, `Amuleto: sube ${m.stat} un ${Z5.BONO_AMULETO[m.rareza]} %`, 'Se pica en los filones de las cuevas (E)'] }); }
  for (const m of Object.values(MI.MINERALES)) L.push({ id: m.id, cap: 'minerales', nombre: m.nombre, desc: `Mineral de dureza ${m.tier}. Da ${recurso(m.rec)}.`, clave: claveMineral(m.id), rareza: rarezaPorTier(m.tier), subtitulo: `nivel ${m.tier}`, color: m.color, datos: [`⛏ Pico mínimo: nivel ${m.tier}`, `📦 Se convierte en: ${recurso(m.rec)} (×${coma(m.mult)})`, `🌍 Aparece en: ${m.amb.map((a) => MI.NOMBRE_AMB[a]).join(', ')}`] });
  for (const [id, d] of Object.entries(E.DEF)) L.push({ id, cap: 'edificios', nombre: d.nombre, desc: d.desc, clave: claveEdificio(id), rareza: rarezaPorPoder(Object.values(d.coste).reduce((a, n) => a + (n ?? 0), 0) / 4), datos: [`🔨 Coste: ${Object.entries(d.coste).map(([k, v]) => `${v} ${recurso(k)}`).join(', ') || 'gratis'}`, `👷 Trabajadores: ${d.trabajadores}`, `⏱ Obra: ${d.obra} s`] });
  for (const i of IM.IMPERIOS) L.push({ id: i.id, cap: 'imperios', nombre: i.nombre, desc: i.lema, clave: DS.claveImperio(i.id), rareza: i.actitud === 'hostil' ? 'Raro' : i.actitud === 'neutral' ? 'Poco común' : 'Común', subtitulo: `${i.vocacion} · ${i.actitud}`, color: i.color, datos: [`🏛 Capital: ${i.capital}`, `🏘 Aldeas: ${i.aldeas.join(', ')}`] });
  for (const id of RZ.IDS_RAREZA) { const r = RZ.def(id); L.push({ id, cap: 'rarezas', nombre: r.nombre, desc: r.desc, clave: RZ.claveRareza(id), rareza: DS.RAREZAS[Math.min(4, r.rareza)], color: r.c1, subtitulo: `${r.forma === 'flor' ? 'flor' : 'criatura'} · sale ${RZ.NOMBRE_COND[r.cond]}`, datos: [`Solo sale ${RZ.NOMBRE_COND[r.cond]}`] }); } // v0.99.363
  cache = L;
  return L;
}
export const deCapitulo = (c: Capitulo) => todas().filter((e) => e.cap === c);
export function progreso(d: DS.Descubierto, c?: Capitulo): { conocidas: number; total: number } {
  const l = c ? deCapitulo(c) : todas();
  return { conocidas: l.filter((e) => DS.sabe(d, e.clave)).length, total: l.length };
}
/** Texto que se ve de una entrada: entera si se conoce, «???» si no. */
export function vista(e: Entrada, conocida: boolean) {
  return conocida ? { titulo: e.nombre, sub: e.subtitulo ?? '', desc: e.desc, datos: e.datos, rareza: e.rareza } : { titulo: '???', sub: '', desc: 'Aún no has descubierto esto.', datos: [], rareza: e.rareza };
}
