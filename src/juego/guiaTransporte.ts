// «Transporte» de la Guía del Jugador: calles, carros, líneas, barcos, trenes, dirigibles y víveres del ejército; cuándo llega cada uno, qué
// mueve y para qué conviene. Sale de caminos.ts, modelos.ts, ferrocarril.ts, colonias.ts, bagajes.ts…: un modelo nuevo entra solo.
import { DEF, type TipoEd } from './economia';
import { DEFU } from './combate';
import { CAP_CALZADA, ERA_TRAZO, capacidadCamino } from './caminos';
import { BARCO, LINEA } from './modelos';
import { LOCOS, MAX_APEADEROS, ORDEN_VAGONES, VAGONES } from './ferrocarril';
import { LOCO_POLAR, ORDEN_VAGONES_POLARES, VAGONES_POLARES } from './trenPolar';
import { BAGAJES, ORDEN_BAGAJES } from './bagajes';
import { CONVOYES, DIRIGIBLE } from './colonias';
import { BARCOS, CASILLAS_AMARRE, ORDEN_BARCOS, PLAZAS_REY } from './armada';
import { MULT_ERA_CARAVANA } from './transporte';
import { CARGA_T } from './transportistas';
import { CARGA_CAMION } from './camiones';
import { PLANTAS } from './industria';
import { MAX_RUTAS } from './rutasComerciales';
import { NOMBRES_ERA, valorEra } from './mejorasEra';
import { nombreEra } from './arbolSaber';
import { TEC, type IdTec } from './tecnologia';
import { AL_EMPEZAR, EXPLORANDO, breve, juntas, llegaEd, llegaEra, ordenar, type Cosa, type Fila, type Llega } from './guiaDatos';

export const CLASES_TR = [{ id: 'vecinos', nombre: 'Mueve vecinos' }, { id: 'carga', nombre: 'Mueve mercancía' }, { id: 'soldados', nombre: 'Mueve al Rey y sus tropas' }, { id: 'via', nombre: 'Vías y edificios' }];

const FILAS: Fila[] = [], x1 = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
type Datos = Pick<Cosa, 'id' | 'clase' | 'nombre' | 'foto' | 'llega' | 'texto'> & Partial<Pick<Cosa, 'pide' | 'sabe'>>;
/** Apunta una cosa en la fila de su medio y su era. */
function pon(medio: string, nombre: string, d: Datos) {
  const id = `${medio}-${d.llega.era}`; let f = FILAS.find((q) => q.id === id); if (!f) FILAS.push(f = { id, era: d.llega.era, nombre, llega: AL_EMPEZAR, grupos: [{ cosas: [] }] });
  f.grupos[0].cosas.push({ pide: [], sabe: [], ...d });
}
const edificio = (medio: string, nombre: string, t: TipoEd, texto = breve(DEF[t].desc, 190), pide: string[] = []) => { const l = llegaEd(t); pon(medio, nombre, { id: 'ed:' + t, clase: 'via', nombre: DEF[t].nombre, foto: `ed:${t}:${Math.min(5, l.era)}`, llega: l, texto, pide, sabe: ['ed:' + t] }); };
const tecnologia = (medio: string, nombre: string, t: IdTec, clase: string, foto: string, con: TipoEd) => pon(medio, nombre, { id: 'te:' + t, clase, nombre: TEC[t].nombre, foto, llega: juntas(llegaEra(TEC[t].era), llegaEd('biblioteca'), llegaEd(con)), pide: ['investigarlo en la Biblioteca', DEF[con].nombre], texto: breve(TEC[t].desc, 190), sabe: null });

const POLO = ['polo', 'Por la nieve y el hielo'] as const;
// ---------------- calles ----------------
const CALLES = 'Calles y pasos';
export const TRAZOS: Record<keyof typeof ERA_TRAZO, { nombre: string; ico: string; medio: [string, string]; texto: string }> = {
  camino: { nombre: 'Camino', ico: 'camino', medio: ['calles', CALLES], texto: `Todo edificio necesita uno que llegue al castillo: sin él rinde la mitad. Desde la ${nombreEra(2)} aguanta el doble de paso (${capacidadCamino(1)} y luego ${capacidadCamino(2)}).` },
  rampa: { nombre: 'Rampa', ico: 'rampa', medio: ['calles', CALLES], texto: 'Se talla en un acantilado para subir y bajar sin rodear. Ya cuenta como camino.' },
  calzada: { nombre: 'Calzada', ico: 'camino', medio: ['calles', CALLES], texto: `Calle ancha: cabe ${x1(CAP_CALZADA)} veces más gente que en un camino. Ponla donde veas atascos.` },
  puente: { nombre: 'Puente', ico: 'camino', medio: ['calles', CALLES], texto: 'Traza un camino sobre el agua y sale solo. Encima se pueden levantar casas y tiendas.' },
  tunel: { nombre: 'Túnel', ico: 'pico', medio: ['calles', CALLES], texto: 'Traza un camino contra un acantilado y lo atraviesa. Para llegar a minas y valles sin rodear.' },
  parada: { nombre: 'Parada', ico: 'bandera', medio: ['lineas', 'Transporte público'], texto: 'Se pone sobre un camino. Con dos o más, los vecinos van en vehículo y quitan gente de las calles: conviene si hay atascos o barrios lejos.' },
  muelle: { nombre: 'Muelle', ico: 'tridente', medio: ['mar', 'Puerto y barcos'], texto: `Se traza sobre el agua, desde la orilla. Cada ${CASILLAS_AMARRE} casillas cabe un barco de guerra.` },
};
for (const k of Object.keys(TRAZOS) as (keyof typeof ERA_TRAZO)[]) { const t = TRAZOS[k]; pon(...t.medio, { id: 'vi:' + k, clase: 'via', nombre: t.nombre, foto: 'ico:' + t.ico, llega: llegaEra(ERA_TRAZO[k]), texto: t.texto }); }

// ---------------- carros, caravanas y camiones ----------------
const CARROS = ['carros', 'Carros y caravanas'] as const;
pon(...CARROS, { id: 'ca:transportistas', clase: 'carga', nombre: 'Transportistas', foto: 'bg:porteador', llega: AL_EMPEZAR, texto: `Llevan a pie lo que producen tus edificios al almacén más cercano, ${CARGA_T} cada viaje. Van solos: pon almacenes cerca para que tarden menos.` });
pon(...CARROS, { id: 'ca:caravana', clase: 'carga', nombre: 'Caravana', foto: 've:caravana', llega: llegaEd('mercado'), sabe: ['ed:mercado'], texto: `Trae lo que compras en el mercado y lo que te pagan otros pueblos. En la última era va ${MULT_ERA_CARAVANA[4]} veces más rápido que al principio.` });
const ce = llegaEd('cochera');
for (let e = ce.era; e <= NOMBRES_ERA.cochera.length; e++) pon(...CARROS, { id: 'co:' + e, clase: 'carga', nombre: e === ce.era ? DEF.cochera.nombre : `Cochera: ${NOMBRES_ERA.cochera[e - 1].toLowerCase()}`, foto: `ed:cochera:${e}`, llega: juntas(ce, llegaEra(e)), sabe: ['ed:cochera'], texto: `${NOMBRES_ERA.cochera[e - 1]}: tus almacenes alcanzan ${x1(valorEra('cochera', e))} veces más lejos. Conviene si tienes minas o granjas lejos.` });
pon(...CARROS, { id: 'ca:camion', clase: 'carga', nombre: 'Camiones de la industria', foto: 'cg:3', llega: (Object.keys(PLANTAS) as TipoEd[]).map(llegaEd).sort((a, b) => a.pob - b.pob)[0], sabe: null, pide: ['una fábrica de las cadenas industriales', 'calle hasta su puerta'], texto: `Recogen lo que hacen las fábricas, ${CARGA_CAMION} cada viaje, y lo llevan a la terminal o al almacén.` });
edificio(...CARROS, 'terminal_carga'); edificio(...CARROS, 'gremio');
pon(...CARROS, { id: 'ca:ruta', clase: 'carga', nombre: 'Rutas entre reyes', foto: 've:caravana', llega: AL_EMPEZAR, sabe: null, pide: ['jugar en línea', 'otro rey con quien comerciar'], texto: `Mandas recursos a otro rey, una vez o cada cierto tiempo (hasta ${MAX_RUTAS} rutas fijas). Se hace desde el Mundo.` });

// ---------------- transporte público, barcos mercantes y tren ----------------
for (const m of LINEA) pon('lineas', 'Transporte público', { id: 'li:' + m.id, clase: 'vecinos', nombre: m.nombre, foto: 've:linea:' + m.dib, llega: llegaEra(Math.max(m.era, ERA_TRAZO.parada)), pide: ['dos paradas'], texto: `${m.desc}\n${m.plazas} plazas, velocidad ${x1(m.vel)}, ${m.mant ? `${x1(m.mant)} de oro por minuto` : 'no gasta oro'}.` });
const MAR = ['mar', 'Puerto y barcos'] as const, puerto = llegaEd('puerto');
edificio(...MAR, 'puerto', undefined, ['investigar ' + TEC.astilleros.nombre]);
pon(...MAR, { id: 'ba:rey', clase: 'soldados', nombre: 'Barco del Rey', foto: 'ed:puerto:2', llega: puerto, sabe: ['ed:puerto'], pide: [DEF.puerto.nombre], texto: `El Rey se embarca al caminar hacia el mar, con ${PLAZAS_REY} soldados. Los barcos de guerra que lleves suman más plazas.` });
for (const m of BARCO) pon(...MAR, { id: 'bm:' + m.id, clase: 'carga', nombre: m.nombre, foto: 've:barco:' + m.dib, llega: juntas(puerto, llegaEra(m.era)), sabe: ['ed:puerto'], pide: [DEF.puerto.nombre], texto: `${m.desc}\nMercante: llega cada ${m.cada} segundos con ×${x1(m.carga)} de oro. Se elige en el Puerto.` });
for (const t of ORDEN_BARCOS) if (BARCOS[t].vehiculos) { const l = BARCOS[t].tier === 4 ? EXPLORANDO : juntas(llegaEd('astillero'), llegaEra(DEFU[t].era ?? 1)); const [k, n] = BARCOS[t].tier === 4 ? POLO : MAR; pon(k, n, { id: 'tr:' + t, clase: 'soldados', nombre: DEFU[t].nombre, foto: 'tr:' + t, llega: l, pide: [DEF.astillero.nombre], sabe: ['tr:' + t], texto: `${breve(DEFU[t].desc)}` }); }
edificio(...MAR, 'faro_costa'); edificio(...MAR, 'escuela_naval');
for (const t of ['brujula', 'casco_vapor', 'helice'] as IdTec[]) tecnologia(...MAR, t, 'soldados', 'ico:' + (t === 'brujula' ? 'mapa' : t === 'helice' ? 'engranajes' : 'vigor'), 'puerto');

const TREN = ['tren', 'Ferrocarril'] as const, est = llegaEd('estacion');
edificio(...TREN, 'estacion', `El tren va y viene solo con lo que lleven sus vagones. El Rey y su ejército también viajan en él, gastando carbón. Hasta ${MAX_APEADEROS} apeaderos en la vía para traer más.`);
for (const m of LOCOS) pon(...TREN, { id: 'lo:' + m.id, clase: 'via', nombre: m.nombre, foto: 've:loco:' + m.dib, llega: juntas(est, llegaEra(m.era)), sabe: ['ed:estacion'], pide: [DEF.estacion.nombre], texto: `Locomotora. ${m.desc.replace(/^Locomotora (de|pesada)/, (_, q) => (q === 'de' ? 'De' : 'Pesada'))}\nArrastra ${x1(m.potencia)} de peso; ${m.t0} segundos por viaje sin vagones.` });
for (const v of ORDEN_VAGONES) { const d = VAGONES[v]; pon(...TREN, { id: 'va:' + v, clase: d.familias ? 'vecinos' : d.tropas || d.cura || d.defensa ? 'soldados' : 'carga', nombre: d.nombre, foto: 've:vagon:' + v, llega: juntas(est, llegaEra(d.era)), sabe: ['ed:estacion'], pide: [DEF.estacion.nombre], texto: `${d.desc}\nPesa ${x1(d.peso)}.` }); }

// ---------------- colonias y dirigibles de carga ----------------
const COL = ['colonias', 'Convoyes de las colonias'] as const, ult = juntas(llegaEd('oficina_colonial'), llegaEd('colonia'));
edificio(...COL, 'oficina_colonial', 'Sin ella no se pueden fundar colonias. Un convoy les lleva comida y madera y trae lo demás.');
CONVOYES.forEach((c, i) => { const e = i + 1; if (e >= ult.era) pon(...COL, { id: 'cv:' + e, clase: 'carga', nombre: c.nombre, foto: `cg:${i}`, llega: juntas(ult, llegaEra(e)), sabe: ['ed:colonia'], pide: ['tener una colonia'], texto: `Va y viene entre la capital y la colonia con ${c.carga} de carga. Cambia solo al subir de era; con un camino hasta la colonia corre más.` }); });
{
  const l: Llega = juntas(llegaEra(TEC.dirigibles.era), llegaEd('biblioteca'));
  for (const eter of [false, true]) pon('aire', 'Dirigibles de carga', { id: 'di:' + (eter ? 'eter' : 'vapor'), clase: 'carga', nombre: eter ? DIRIGIBLE.nombreEter : DIRIGIBLE.nombre, foto: `ve:dirigible:${+eter}`, llega: eter ? juntas(l, llegaEra(5)) : l, sabe: null, pide: [`investigar ${TEC.dirigibles.nombre}`],
    texto: `Las caravanas y los convoyes vuelan en línea recta: ×${DIRIGIBLE.vel} de rápido, ×${x1(DIRIGIBLE.carga)} de carga y sin bandidos. Cada convoy quema ${DIRIGIBLE.carbon} de carbón.` });
}

// ---------------- víveres del ejército ----------------
for (const b of ORDEN_BAGAJES) { const d = BAGAJES[b], l = juntas(llegaEd(d.ed), llegaEra(d.era)); pon('viveres', 'Víveres del ejército', { id: 'bg:' + b, clase: 'soldados', nombre: d.nombre, foto: 'bg:' + b, llega: l, sabe: ['ed:' + d.ed], pide: [DEF[d.ed].nombre, 'una compañía destacada'], texto: `${breve(d.desc)}\nCarga comida para ${d.carga} soldados durante una hora${d.nieve ? ', también en la nieve' : ''}.` }); }

// ---------------- el norte helado ----------------
const dos = ['rendir 2 reinos del hielo'];
pon(...POLO, { id: 'lp:loco', clase: 'via', nombre: LOCO_POLAR.nombre, foto: 've:polar:loco', llega: EXPLORANDO, sabe: null, pide: dos, texto: breve(LOCO_POLAR.desc, 190) });
for (const v of ORDEN_VAGONES_POLARES) { const d = VAGONES_POLARES[v]; pon(...POLO, { id: 'vp:' + v, clase: v === 'colonos' ? 'vecinos' : v === 'mercancias' || v === 'cisterna' ? 'carga' : 'soldados', nombre: d.nombre, foto: 've:polar:' + v, llega: EXPLORANDO, sabe: null, pide: [...dos, LOCO_POLAR.nombre], texto: `${d.desc}\nPesa ${x1(d.peso)}.` }); }
for (const [t, n] of [['oruga_vapor', 1], ['crucero_carga', 4]] as const) pon(...POLO, { id: 'tr:' + t, clase: t === 'oruga_vapor' ? 'soldados' : 'carga', nombre: DEFU[t].nombre, foto: 'tr:' + t, llega: EXPLORANDO, sabe: ['tr:' + t], pide: [`rendir ${n === 1 ? 'un reino' : n + ' reinos'} del hielo`, DEF[DEFU[t].en as TipoEd].nombre], texto: breve(DEFU[t].desc) });
edificio(...POLO, 'aeropuerto');

export const TRANSPORTE: Fila[] = ordenar(FILAS);
