// v0.99.222 — ESTADOS ALTERADOS (pedido del usuario: «quemar, veneno, sangrado y todos los efectos de los juegos»).
// Lo que le hacen al REY las armas de los enemigos. Los enemigos pueden usarlos SIEMPRE, pero cuanto más difícil
// la zona (Z1 → Z4), más a menudo y más fuerte. Lógica pura.
//  · Quemadura: daño rápido 4 s.        · Veneno: daño lento 10 s y no se recupera aguante tan deprisa.
//  · Sangrado: se acumula; a las 3 cargas, desgarro (15 % de la vida de golpe).
//  · Congelación: vas mucho más lento 3 s.  · Aturdimiento: ni te mueves ni golpeas 0,7 s (luego 3 s inmune).
//  · Descarga (rayo): daño al momento y te vacía la mitad del aguante.
export type IdEstado = 'quemadura' | 'veneno' | 'sangrado' | 'congelar' | 'aturdir' | 'rayo';
export const ORDEN_ESTADOS: IdEstado[] = ['quemadura', 'veneno', 'sangrado', 'congelar', 'aturdir', 'rayo'];
export const DEF_ESTADO: Record<IdEstado, { nombre: string; color: string; desc: string; cura: string }> = {
  quemadura: { nombre: 'Quemadura', color: '#ff8a3a', desc: 'Pierdes vida deprisa unos segundos.', cura: 'Se apaga solo; rodar por el suelo (esquivar) lo apaga antes.' },
  veneno: { nombre: 'Veneno', color: '#7ad84a', desc: 'Pierdes vida poco a poco y recuperas peor el aguante.', cura: 'Antídoto (Laboratorio) o se pasa con el tiempo.' },
  sangrado: { nombre: 'Sangrado', color: '#d8283a', desc: 'Cada herida suma una carga; a las 3, desgarro: pierdes de golpe un 15 % de la vida.', cura: 'Una venda lo corta.' },
  congelar: { nombre: 'Congelación', color: '#8ad0ff', desc: 'Te mueves mucho más lento.', cura: 'Se pasa en unos segundos.' },
  aturdir: { nombre: 'Aturdimiento', color: '#f2d870', desc: 'Ni te mueves ni golpeas un instante.', cura: 'Después eres inmune unos segundos.' },
  rayo: { nombre: 'Descarga', color: '#c8a0ff', desc: 'Daño al momento y pierdes la mitad del aguante.', cura: '—' },
};
export interface EstadoRey { t: Partial<Record<IdEstado, number>>; dps: Partial<Record<IdEstado, number>>; cargas: number; inmuneAturdir: number }
export const nuevoEstado = (): EstadoRey => ({ t: {}, dps: {}, cargas: 0, inmuneAturdir: 0 });
const DUR: Record<IdEstado, number> = { quemadura: 4, veneno: 10, sangrado: 8, congelar: 3, aturdir: 0.7, rayo: 0 };

/** Zona del mundo de una casilla (como las define el usuario): 1 continente, 2 Poniente (oeste), 3 Tierras Reinadas (este), 4 Norte helado. */
export const zonaEn = (x: number, y: number, anchoViejo: number) => (y < 0 ? 4 : x < 0 ? 2 : x >= anchoViejo ? 3 : 1);
/** Probabilidad por golpe de que un enemigo con arma de efecto lo aplique, según la zona. */
export const PROB_ZONA = [0, 0.08, 0.16, 0.24, 0.32];
/** Fuerza del efecto según la zona. */
export const FUERZA_ZONA = [0, 0.7, 1, 1.35, 1.75];

/** Efecto propio de su naturaleza (veneno de basilisco, fuego de dragón…), o null. */
export function efectoNatural(tipo: string, desc = ''): IdEstado | null {
  const t = `${tipo} ${desc}`.toLowerCase();
  if (/venen|basilisc|arañ|escorp|serpien|varano|sapo|miasma|pantano|ciénaga/.test(t)) return 'veneno';
  // el nombre manda sobre «dragón»: el de hielo congela y el de tormenta suelta rayos (antes todos quemaban)
  if (/hielo|escarcha/.test(tipo)) return 'congelar';
  if (/dragon_tormenta/.test(tipo)) return 'rayo';
  if (/fuego|brasa|llama|dragon|dragón|volc|lava|ígne|igne|incendi/.test(t)) return 'quemadura';
  if (/hielo|escarcha|polar|nieve|glaci|frío|frio|ventisca/.test(t)) return 'congelar';
  if (/rayo|tesla|éter|eter|tormenta|eléctr|electr/.test(t)) return 'rayo';
  if (/maza|martillo|garrote|ogro|gigante|carnero|coloso|golem|gólem/.test(t)) return 'aturdir';
  if (/garra|colmillo|lobo|raptor|sable|cuchill|filo|espada|hacha|tiburón|tiburon/.test(t)) return 'sangrado';
  return null;
}
/** Qué efecto lleva el arma de un tipo de enemigo: el de su naturaleza y si no, uno fijo por su nombre. */
export function efectoDeEnemigo(tipo: string, desc = ''): IdEstado {
  const n = efectoNatural(tipo, desc); if (n) return n;
  let h = 0; for (let i = 0; i < tipo.length; i++) h = (h * 31 + tipo.charCodeAt(i)) >>> 0;
  return ORDEN_ESTADOS[h % ORDEN_ESTADOS.length];
}
/** ¿Aplica el efecto este golpe? (rnd en [0,1)) */
export const aplica = (zona: number, rnd: number, natural: boolean) => rnd < PROB_ZONA[zona] * (natural ? 1.5 : 1) || (zona === 1 && natural && rnd < 0.06);

/** Aplica un efecto al Rey. `dano` = daño del golpe; devuelve el daño inmediato extra y el aguante que quita (fracción). */
export function aplicar(e: EstadoRey, id: IdEstado, dano: number, zona: number, vidaMax: number): { inmediato: number; aguante: number; desgarro: boolean } {
  const f = FUERZA_ZONA[zona] || 1;
  if (id === 'rayo') return { inmediato: dano * 0.4 * f, aguante: 0.5, desgarro: false };
  if (id === 'aturdir') { if (e.inmuneAturdir > 0) return { inmediato: 0, aguante: 0, desgarro: false }; e.t.aturdir = DUR.aturdir * Math.min(1.6, f); e.inmuneAturdir = 3; return { inmediato: 0, aguante: 0, desgarro: false }; }
  if (id === 'sangrado') {
    e.cargas++; e.t.sangrado = DUR.sangrado;
    if (e.cargas >= 3) { e.cargas = 0; delete e.t.sangrado; return { inmediato: vidaMax * 0.15 * Math.min(1.4, f), aguante: 0, desgarro: true }; }
    return { inmediato: 0, aguante: 0, desgarro: false };
  }
  e.t[id] = Math.max(e.t[id] ?? 0, DUR[id] * Math.min(1.5, f));
  if (id === 'quemadura') e.dps.quemadura = Math.max(e.dps.quemadura ?? 0, vidaMax * 0.02 * f);
  if (id === 'veneno') e.dps.veneno = Math.max(e.dps.veneno ?? 0, vidaMax * 0.008 * f);
  return { inmediato: 0, aguante: 0, desgarro: false };
}
/** Avanza dt: daño de los que hacen daño, y cómo te deja (lento, aturdido, aguante más lento). */
export function actualizar(e: EstadoRey, dt: number): { dano: number; vel: number; aturdido: boolean; regenAguante: number } {
  let dano = 0;
  for (const id of ORDEN_ESTADOS) {
    const t = e.t[id]; if (!t) continue;
    if (e.dps[id]) dano += (e.dps[id] ?? 0) * Math.min(dt, t);
    const n = t - dt; if (n <= 0) { delete e.t[id]; delete e.dps[id]; if (id === 'sangrado') e.cargas = 0; } else e.t[id] = n;
  }
  e.inmuneAturdir = Math.max(0, e.inmuneAturdir - dt);
  return { dano, vel: e.t.aturdir ? 0 : e.t.congelar ? 0.45 : 1, aturdido: !!e.t.aturdir, regenAguante: e.t.veneno ? 0.5 : 1 };
}
/** Quita estados (remedios). */
export function limpiar(e: EstadoRey, ids: IdEstado[]) { for (const id of ids) { delete e.t[id]; delete e.dps[id]; if (id === 'sangrado') e.cargas = 0; } }
/** Estados activos (para el HUD). */
export const activos = (e: EstadoRey) => ORDEN_ESTADOS.filter((id) => (e.t[id] ?? 0) > 0);
