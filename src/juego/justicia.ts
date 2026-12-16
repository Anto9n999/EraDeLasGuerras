/** v0.99.88: JUSTICIA y ESPIONAJE (lógica pura): cárcel y juicios, contrabandistas, espías infiltrados y el reino entre el MIEDO y el AMOR.
 *  Todo se puede prevenir: guardias, comisarías, ayuntamiento (jueces) y buenas leyes. */
export interface Justicia {
  presos: number; /** detenidos totales ya contados (para ver los nuevos) */ vistos: number;
  condenados: number; absueltos: number; desterrados: number; fugas: number;
  contrabando: number; decomisos: number; espias: number; espiasCazados: number; juicioT: number;
  /** v0.99.91: peaje de las puertas (0 sin peaje · 3 muy alto) */ peaje: number;
}
export const nuevaJusticia = (): Justicia => ({ presos: 0, vistos: 0, condenados: 0, absueltos: 0, desterrados: 0, fugas: 0, contrabando: 0, decomisos: 0, espias: 0, espiasCazados: 0, juicioT: 0, peaje: 0 });
export const normalizarJus = (x?: Partial<Justicia>): Justicia => ({ ...nuevaJusticia(), ...(x ?? {}) });

export interface Ent { niv: Record<string, number>; detenidos: number; crimen: number; felicidad: number; policia: number; oro: number; era: number; poblacion: number }
const n = (c: Ent, ...t: string[]) => t.reduce((a, k) => a + (c.niv[k] ?? 0), 0);
export const capacidadCarcel = (c: Ent) => 2 + 4 * n(c, 'cuerpo_guardia') + 3 * n(c, 'comisaria') + 10 * n(c, 'jefatura');
export const hayJueces = (c: Ent) => n(c, 'ayuntamiento') > 0;
/** Vigilancia contra contrabandistas y espías (0-0,9). */
export const vigilancia = (c: Ent) => Math.min(0.9, 0.2 * Math.min(2.5, c.policia) + 0.08 * n(c, 'cuerpo_guardia') + 0.15 * n(c, 'jefatura') + 0.05 * n(c, 'puesto') + 0.12 * n(c, 'aduana') + 0.08 * n(c, 'puerta_ciudad'));

export interface Res { avisos: string[]; oro: number; crimen: number; /** un decomiso trae un mapa del tesoro */ mapa?: boolean }
export function tick(j: Justicia, c: Ent, dt: number, azar: () => number = Math.random): Res {
  const r: Res = { avisos: [], oro: 0, crimen: 0 };
  // nuevos detenidos entran a la cárcel
  if (c.detenidos > j.vistos) { j.presos += c.detenidos - j.vistos; }
  j.vistos = c.detenidos;
  const m = dt / 60;
  // cárcel llena: fugas
  const cap = capacidadCarcel(c);
  if (j.presos > cap) {
    const fuga = Math.ceil((j.presos - cap) / 2);
    if (azar() < 0.3 * m * 4) { j.presos -= fuga; j.fugas += fuga; r.crimen += 2 * fuga; r.avisos.push(`⛓ ¡Fuga! ${fuga} presos escapan de la cárcel abarrotada. Construye cuerpos de guardia o comisarías.`); }
  }
  // juicios cada 90 s
  j.juicioT += dt;
  if (j.juicioT >= 90 && j.presos > 0) {
    j.juicioT = 0;
    if (!hayJueces(c)) { if (j.presos > cap) r.avisos.push('⚖ Hay presos sin juzgar: construye un Ayuntamiento (jueces).'); }
    else {
      const k = Math.min(j.presos, 1 + Math.floor(c.era / 2));
      let o = 0, texto = '';
      for (let i = 0; i < k; i++) {
        const t = azar();
        if (t < 0.55) { j.condenados++; o += 12 * c.era; } else if (t < 0.8) { j.desterrados++; r.crimen -= 1; } else { j.absueltos++; }
      }
      j.presos -= k; r.oro += o; texto = `⚖ Juicio: ${k} acusado(s) juzgados${o ? ` · trabajos forzados: +${o} de oro` : ''}.`;
      r.avisos.push(texto);
    }
  }
  // contrabandistas: aparecen con crimen alto y comercio
  const vig = vigilancia(c), comercio = n(c, 'puerto', 'estacion', 'mercado', 'banco') > 0;
  if (comercio && c.crimen > 20 && azar() < 0.04 * m * (c.crimen / 40) * (1 + 0.8 * j.peaje)) {
    if (azar() < vig) { j.decomisos++; r.oro += 25 * c.era; r.avisos.push(`🕵 ¡Contrabandistas pillados! Decomisas su carga: +${25 * c.era} de oro.`); if (azar() < 0.5) { r.mapa = true; r.avisos.push('🗺 Entre su carga hay un mapa del tesoro: búscalo en el mapa.'); } }
    else { j.contrabando++; r.avisos.push('📦 Contrabandistas operan en tu ciudad: evaden impuestos. Más vigilancia los descubre.'); }
  }
  if (j.contrabando > 0) {
    r.oro -= j.contrabando * 3 * m * c.era; r.crimen += 0.2 * j.contrabando * m;
    if (azar() < vig * 0.1 * m * 4) { j.contrabando--; j.decomisos++; r.oro += 25 * c.era; r.avisos.push('🕵 Una red de contrabando cae. ¡Alijo decomisado!'); if (azar() < 0.5) { r.mapa = true; r.avisos.push('🗺 Entre su carga hay un mapa del tesoro: búscalo en el mapa.'); } }
  }
  // espías infiltrados
  if (c.era >= 2 && j.espias < 3 && azar() < 0.025 * m) {
    if (azar() < vig) { j.espiasCazados++; r.avisos.push('🕵 Los guardias cazan a un espía antes de que entre.'); }
    else { j.espias++; r.avisos.push('🕵 Un espía se ha infiltrado: tu ejército ataca menos. Más guardias lo cazarán.'); }
  }
  if (j.espias > 0 && azar() < vig * 0.15 * m * 4) { j.espias--; j.espiasCazados++; r.avisos.push('🕵 ¡Espía capturado! Tu información vuelve a estar a salvo.'); }
  return r;
}
/** Miedo y amor del pueblo 0-100. El miedo viene de la mano dura (condenas, policía); el amor, de la felicidad y las absoluciones. */
export function miedoAmor(j: Justicia, c: Ent) {
  const miedo = Math.max(0, Math.min(100, 10 * c.policia + 3 * j.condenados + 2 * j.desterrados + 6 * n(c, 'cuerpo_guardia') - 0.2 * c.felicidad));
  const amor = Math.max(0, Math.min(100, c.felicidad * 0.9 + 2 * j.absueltos - 0.2 * miedo));
  return { miedo: Math.round(miedo), amor: Math.round(amor) };
}
/** Efectos continuos: el amor llena las arcas; el miedo sin amor es tiranía. */
export function efectos(j: Justicia, c: Ent): { oro: number; prod: number; animo: number; ataque: number } {
  const { miedo, amor } = miedoAmor(j, c);
  let oro = 0, prod = 1, animo = 0;
  if (amor >= 70) oro += 0.06;
  if (miedo >= 70 && amor < 45) { prod *= 1.05; animo -= 6; }
  if (miedo < 25 && amor < 40) animo -= 3; // ni te temen ni te quieren
  oro += 0.04 * j.peaje * (1 + 0.5 * Math.min(2, n(c, 'aduana'))) + 0.03 * n(c, 'aduana'); if (j.peaje >= 2) animo -= 2 * (j.peaje - 1);
  return { oro, prod, animo, ataque: -0.05 * j.espias };
}
export function filas(j: Justicia, c: Ent) {
  const ma = miedoAmor(j, c), v = vigilancia(c);
  return [
    `⛓ Cárcel: <b>${j.presos}</b> presos de <b>${capacidadCarcel(c)}</b> plazas · fugas ${j.fugas}`,
    `⚖ Juicios: ${hayJueces(c) ? `condenados <b>${j.condenados}</b> · desterrados <b>${j.desterrados}</b> · absueltos <b>${j.absueltos}</b>` : 'sin jueces: construye un <b>Ayuntamiento</b>'}`,
    `🕵 Contrabandistas <b>${j.contrabando}</b> (decomisos ${j.decomisos}) · espías infiltrados <b>${j.espias}</b> (cazados ${j.espiasCazados}) · vigilancia <b>${Math.round(v * 100)} %</b>`,
    `🚪 Peaje en las puertas: ${['sin peaje','bajo','medio','alto'][j.peaje]} (oro +${4 * j.peaje} %, más contrabando${j.peaje >= 2 ? ', vecinos molestos' : ''}) ${[0, 1, 2, 3].map((k) => `<button class="mini${j.peaje === k ? ' primario' : ''}" data-peaje="${k}">${k}</button>`).join(' ')}`,
    `😨 Miedo <b>${ma.miedo}</b> · ❤ Amor <b>${ma.amor}</b> <small>· amor ≥70: +6 % oro · miedo ≥70 sin amor: tiranía (−ánimo)</small>`,
  ];
}
