// v0.99.345 — 150 ARMADURAS DE ZONA (30 por zona): cada zona tiene 5 juegos de 6 piezas (gambesón, cota, escamas, brigantina, coraza
// y placas) hechos con SUS minerales exclusivos (minerales.ts) y, en la Z5, con los minerales de las cuevas (z5.ts).
// Cada juego para mejor un tipo de daño (resistencias reales: main.ts resistArmadura) y algunos llevan púas o son más ligeros.
// Se forjan en el arsenal del Rey (pide haber llegado a la zona). Lógica pura.
import * as MI from './minerales';
import { MINERALES as MIN_Z5 } from './z5';
import type { PiezaRey } from './arsenalRey';
import type { TipoDano } from './armasGuerra';

type Res = Partial<Record<TipoDano, number>>;
interface Juego { de: string; material: string; res: Res; espinas?: number; vel?: number; txt: string; biomas?: string[] }
interface Zona { zona: number; vida: [number, number]; nivel: [number, number]; oro: [number, number]; juegos: Juego[] }
const TIPOS: [string, string, number, number][] = [ // tipo | nombre | vida relativa | velocidad
  ['gambeson', 'Gambesón', 0.55, 0.04], ['cota', 'Cota', 0.7, 0.01], ['escamas', 'Loriga de escamas', 0.85, -0.01],
  ['brigantina', 'Brigantina', 0.8, 0], ['coraza', 'Coraza', 0.95, -0.02], ['placas', 'Arnés', 1.15, -0.05],
];
const ZONAS: Zona[] = [
  { zona: 1, vida: [70, 170], nivel: [3, 10], oro: [120, 700], juegos: [
    { de: 'de la guardia de la secuoya', material: 'cobre_de_secuoya', res: { veneno: 0.2, perforante: 0.06 }, vel: 0.02, txt: 'corteza curtida: para los venenos del bosque' },
    { de: 'de hierro de pantano', material: 'hierro_de_pantano', res: { veneno: 0.12, contundente: 0.12 }, txt: 'pesada y sufrida' },
    { de: 'de las colinas de plata', material: 'plata_de_las_colinas', res: { filo: 0.22 }, txt: 'anillas finas de plata: para las espadas' },
    { de: 'de ocre del desierto', material: 'ocre_rojo', res: { fuego: 0.22 }, txt: 'barro cocido y cuero: aguanta el fuego' },
    { de: 'de la corona', material: 'oro_de_la_corona', res: { filo: 0.08, contundente: 0.08, perforante: 0.08, fuego: 0.06 }, txt: 'la de los reyes del continente: un poco contra todo' },
  ] },
  { zona: 2, vida: [150, 250], nivel: [8, 13], oro: [600, 1400], juegos: [
    { de: 'de nácar', material: 'nacar', res: { perforante: 0.26 }, vel: 0.02, txt: 'concha brillante: desvía flechas y balas' },
    { de: 'de coral rojo', material: 'coral_rojo', res: { filo: 0.2 }, espinas: 0.06, txt: 'coral con púas: quien te corta, se corta' },
    { de: 'de basalto de isla', material: 'basalto_de_isla', res: { contundente: 0.28 }, vel: -0.02, txt: 'piedra volcánica: aguanta los golpes' },
    { de: 'de perla de tormenta', material: 'perla_de_tormenta', res: { eter: 0.24, filo: 0.05 }, txt: 'perlas que se tragan la magia' },
    { de: 'de escama de leviatán', material: 'escama_de_leviatan', res: { frio: 0.2, perforante: 0.1 }, txt: 'escamas del fondo del mar' },
  ] },
  { zona: 3, vida: [230, 340], nivel: [12, 16], oro: [1200, 2400], juegos: [
    { de: 'de ceniza fundida', material: 'ceniza_fundida', res: { fuego: 0.32 }, txt: 'forjada en el yermo: casi no quema' },
    { de: 'de brea fósil', material: 'brea_fosil', res: { veneno: 0.3 }, txt: 'brea endurecida: sella la piel' },
    { de: 'de chatarra real', material: 'chatarra_de_los_reyes', res: { perforante: 0.3, contundente: 0.06 }, vel: -0.02, txt: 'blindaje de las máquinas caídas' },
    { de: 'de escama de dragón joven', material: 'escama_de_dragon_joven', res: { fuego: 0.18, filo: 0.18 }, txt: 'escamas de dragón: fuego y filo' },
    { de: 'de los reyes caídos', material: 'oro_de_los_reyes_caidos', res: { filo: 0.1, contundente: 0.1, perforante: 0.1, eter: 0.1 }, espinas: 0.05, txt: 'la armadura de los reinos perdidos' },
  ] },
  { zona: 4, vida: [290, 410], nivel: [15, 19], oro: [1800, 3200], juegos: [
    { de: 'de hierro de escarcha', material: 'hierro_de_escarcha', res: { frio: 0.34 }, txt: 'no deja pasar el frío del norte' },
    { de: 'de marfil de mamut', material: 'marfil_de_mamut', res: { contundente: 0.3, filo: 0.06 }, txt: 'placas de marfil: aguanta las embestidas' },
    { de: 'de cristal de aurora', material: 'cristal_de_aurora', res: { eter: 0.32 }, vel: 0.02, txt: 'luz del cielo del norte: para la magia' },
    { de: 'del géiser', material: 'azufre_de_geiser', res: { fuego: 0.24, frio: 0.12 }, txt: 'templada por el agua hirviendo' },
    { de: 'boreal', material: 'acero_boreal', res: { filo: 0.12, contundente: 0.12, perforante: 0.12, frio: 0.12 }, espinas: 0.06, txt: 'el mejor acero del polo' },
  ] },
  { zona: 5, vida: [350, 490], nivel: [17, 21], oro: [2200, 4000], juegos: [
    { de: 'de la forja enana', material: 'acero', res: { filo: 0.2, contundente: 0.14 }, txt: 'forjada por los enanos de las galerías', biomas: ['forja_enana', 'galerias', 'ruinas', 'catacumbas'] },
    { de: 'de cristal bebedor', material: 'cristal', res: { eter: 0.3 }, vel: 0.02, txt: 'cristal que bebe la magia', biomas: ['cristales', 'luz_fria', 'tormenta', 'salinas'] },
    { de: 'de las setas gigantes', material: 'hueso', res: { veneno: 0.34 }, txt: 'láminas de hongo: inmune a casi todo veneno', biomas: ['hongos', 'selva', 'gusanos', 'nido'] },
    { de: 'del hielo profundo', material: 'cristal', res: { frio: 0.3, perforante: 0.1 }, txt: 'hielo que nunca se derrite', biomas: ['hielo', 'lago', 'geiseres'] },
    { de: 'del corazón de la Tierra', material: 'laton', res: { fuego: 0.36, contundente: 0.08 }, espinas: 0.07, txt: 'nacida en la lava: quema a quien la golpea', biomas: ['corazon', 'fundicion', 'humo', 'osario_dragon', 'abismo'] },
  ] },
];
const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
const r2 = (v: number) => Math.round(v * 100) / 100;
const pctVel = (v: number) => (v ? ` · ${v > 0 ? '+' : ''}${Math.round(v * 100)} % velocidad` : '');
const txtRes = (r: Res) => Object.entries(r).map(([k, v]) => `${Math.round(v! * 100)} % ${({ filo: 'filo', contundente: 'golpes', perforante: 'flechas y balas', fuego: 'fuego', eter: 'éter', frio: 'frío', veneno: 'veneno' } as Record<string, string>)[k]}`).join(', ');

function crear(): PiezaRey[] {
  const out: PiezaRey[] = [];
  for (const z of ZONAS) {
    const excl = z.zona <= 4 ? [...MI.exclusivosDe(z.zona)].sort((a, b) => MI.MINERALES[a].tier - MI.MINERALES[b].tier) : [];
    z.juegos.forEach((j, k) => TIPOS.forEach(([tipo, nombre, fv, vt], ti) => {
      const i = k * 6 + ti, t = i / 29, nivel = lerp(z.nivel[0], z.nivel[1], t), vida = Math.round(lerp(z.vida[0], z.vida[1], t) * fv);
      const vel = r2(vt + (j.vel ?? 0)), id = `rz_${z.zona}_${k}_${tipo}`, rareza = Math.min(5, 1 + z.zona - (ti < 2 ? 1 : 0) + (k === 4 ? 1 : 0));
      const res: Res = Object.fromEntries(Object.entries(j.res).map(([d, v]) => [d, r2(v! * (0.7 + fv * 0.35))]));
      const coste = { hierro: 30 + nivel * 6, piedra: 20 + nivel * 3, oro: lerp(z.oro[0], z.oro[1], t), ...(z.zona >= 3 ? { acero: 20 + nivel * 4 } : {}) };
      const base: PiezaRey = {
        id, hueco: 'armadura', nombre: `${nombre} ${j.de}`, nivel, coste, vida, vel: vel || undefined, rareza, material: j.material, tipo, soloBotin: false,
        resist: res, espinas: j.espinas, zona: z.zona >= 2 ? Math.min(4, z.zona) : undefined,
        desc: `+${vida} de vida${pctVel(vel)} · para ${txtRes(res)}${j.espinas ? ` · púas ${Math.round(j.espinas * 100)} %` : ''} · ${j.txt}`,
      };
      if (z.zona <= 4) {
        // el mineral exclusivo del juego en las dos primeras piezas; el resto, todos los exclusivos de la zona en orden de nivel
        const ex = ti < 2 ? j.material : excl[Math.floor(i * excl.length / 30)] ?? j.material;
        const gen = MI.minerales(Math.max(0, Math.min(9, MI.MINERALES[ex].tier - 1)))[i % 10], ex2 = excl[i % excl.length];
        base.mins = { [ex]: 2 + Math.floor(ti / 2), ...(ex2 !== ex ? { [ex2]: 2 } : {}), [gen]: 3 };
        base.desc += ` · pide ${MI.MINERALES[ex].nombre.toLowerCase()} de ${MI.NOMBRE_ZONA_MIN[z.zona]}`;
      } else {
        const ms = MIN_Z5.filter((m) => j.biomas!.includes(m.bioma)), rz = Math.min(5, 2 + Math.floor(ti / 2));
        const m = ms.filter((x) => x.rareza === rz)[ti % Math.max(1, ms.filter((x) => x.rareza === rz).length)] ?? ms[0];
        base.z5 = { [m.id]: 3 + Math.floor(ti / 2) };
        base.desc += ' · se forja con minerales de las cuevas de la Z5';
      }
      out.push(base);
    }));
  }
  return out;
}
export const ARMADURAS_ZONA: PiezaRey[] = crear();
/** Texto de los minerales (normales, del inventario del Rey) que pide una pieza. */
export const textoMins = (m: Record<string, number>) => Object.entries(m).map(([id, n]) => `${n} ${MI.MINERALES[id]?.nombre.toLowerCase() ?? id}`).join(', ');
export const faltaMins = (eq: MI.Equipo, m: Record<string, number>) => Object.entries(m).filter(([id, n]) => MI.tiene(eq, id) < n).map(([id, n]) => `${n - MI.tiene(eq, id)} ${MI.MINERALES[id]?.nombre.toLowerCase() ?? id}`);
export function gastarMins(eq: MI.Equipo, m: Record<string, number>) { for (const [id, n] of Object.entries(m)) eq.minerales[id] = Math.max(0, MI.tiene(eq, id) - n); }
