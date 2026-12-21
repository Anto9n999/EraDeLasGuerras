/** v0.99.358 (idea 16 de PROPUESTA_EXPLORAR): PESCA DEL REY. Junto al agua (río, lago, costa o mar hondo) el Rey
 *  lanza la caña con E; al rato PICA y hay que volver a pulsar E a tiempo. Cada zona y cada agua tiene sus peces
 *  (36 especies, de comunes a legendarias), que se anotan en el Libro (capítulo Peces) y dan comida u oro. En la costa
 *  salen a veces PERLAS (oro) y BOTELLAS con un mapa del tesoro. Las cañas se compran en la Pesquería: las mejores
 *  pican antes, dan más margen y pescan peces más raros. Lógica pura. */
export type Agua = 'rio' | 'costa' | 'hondo';
export type FormaPez = 'pez' | 'largo' | 'plano' | 'redondo' | 'pulpo' | 'cangrejo' | 'bota';
export interface DefPez { nombre: string; agua: Agua[]; zona: 0 | 1 | 2 | 3 | 4; rareza: 0 | 1 | 2 | 3 | 4; cana: 1 | 2 | 3 | 4; comida: number; oro: number; c1: string; c2: string; forma: FormaPez; desc: string }
const P = (nombre: string, agua: Agua[], zona: DefPez['zona'], rareza: DefPez['rareza'], cana: DefPez['cana'], comida: number, oro: number, c1: string, c2: string, forma: FormaPez, desc: string): DefPez => ({ nombre, agua, zona, rareza, cana, comida, oro, c1, c2, forma, desc });
export const PECES = {
  // ---- en cualquier zona ----
  bota_vieja: P('Bota vieja', ['rio', 'costa'], 0, 0, 1, 0, 0, '#6a4a2a', '#3a2a1a', 'bota', 'Alguien la perdió hace mucho. No se come.'),
  cangrejo: P('Cangrejo', ['costa'], 0, 0, 1, 6, 0, '#d0502a', '#8a2a1a', 'cangrejo', 'Pellizca, pero se deja pescar.'),
  pez_globo: P('Pez globo', ['costa', 'hondo'], 0, 1, 1, 4, 6, '#e8d070', '#8a7a3a', 'redondo', 'Se hincha si se asusta. Lo compran los boticarios.'),
  // ---- el Continente (zona 1) ----
  trucha: P('Trucha', ['rio'], 1, 0, 1, 10, 0, '#8aa870', '#4a6a3a', 'pez', 'La reina de los ríos fríos.'),
  carpa: P('Carpa', ['rio'], 1, 0, 1, 12, 0, '#c8a050', '#7a5a2a', 'pez', 'Gorda y paciente. Vive en lagos tranquilos.'),
  barbo: P('Barbo', ['rio'], 1, 1, 1, 12, 2, '#a89070', '#5a4a30', 'pez', 'Tiene bigotes y mala uva.'),
  perca: P('Perca', ['rio'], 1, 1, 2, 10, 4, '#a8b84a', '#3a4a1a', 'pez', 'Rayada como un soldado de la guardia.'),
  lucio: P('Lucio', ['rio'], 1, 2, 2, 18, 10, '#6a8a5a', '#2a3a2a', 'largo', 'El lobo de los ríos: muerde los sedales.'),
  anguila: P('Anguila', ['rio', 'costa'], 1, 2, 2, 14, 12, '#4a5a3a', '#2a2a1a', 'largo', 'Se escurre entre los dedos.'),
  esturion_dorado: P('Esturión dorado', ['rio'], 1, 4, 3, 40, 120, '#f0c040', '#8a6010', 'largo', 'Dicen que solo se deja ver por los reyes.'),
  sardina: P('Sardina', ['costa'], 1, 0, 1, 6, 0, '#b8c8d8', '#5a6a8a', 'pez', 'Van en bancos de miles.'),
  dorada: P('Dorada', ['costa'], 1, 1, 1, 12, 4, '#d8d0a0', '#a88a30', 'pez', 'Con una ceja de oro.'),
  lubina: P('Lubina', ['costa'], 1, 1, 2, 14, 5, '#a8b8c0', '#4a5a6a', 'pez', 'Plateada y lista.'),
  pulpo: P('Pulpo', ['costa', 'hondo'], 1, 2, 2, 18, 8, '#c86a7a', '#7a2a3a', 'pulpo', 'Ocho brazos y ninguna gana de salir.'),
  raya: P('Raya', ['costa', 'hondo'], 1, 2, 3, 16, 14, '#8a8a7a', '#4a4a3a', 'plano', 'Planea por el fondo como una cometa.'),
  pez_espada: P('Pez espada', ['hondo'], 1, 3, 3, 30, 40, '#5a7aa8', '#2a3a5a', 'largo', 'Su espada no corta, pero asusta.'),
  // ---- el Mar del Poniente (zona 2) ----
  pez_loro: P('Pez loro coralino', ['costa'], 2, 1, 2, 12, 8, '#4ad0b0', '#e86a8a', 'pez', 'Muerde el coral y lo vuelve arena.'),
  caballito: P('Caballito de coral', ['costa'], 2, 2, 2, 2, 20, '#f0a060', '#a85a20', 'pez', 'Nada de pie. Muy buscado por los coleccionistas.'),
  morena: P('Morena de arrecife', ['costa', 'hondo'], 2, 2, 3, 18, 16, '#6a7a2a', '#e8d060', 'largo', 'Vive en un agujero y no lo comparte.'),
  pez_linterna: P('Pez linterna', ['hondo'], 2, 3, 3, 10, 50, '#2a3a5a', '#a0f0ff', 'redondo', 'Lleva su propia luz al fondo del mar.'),
  atun_vela: P('Atún de vela', ['hondo'], 2, 2, 3, 40, 12, '#3a5a8a', '#c8d8e8', 'pez', 'Corre más que los barcos de vapor.'),
  pez_sirena: P('Pez sirena', ['hondo'], 2, 4, 4, 20, 260, '#a0e8ff', '#f080c0', 'largo', 'Canta de noche. Pocos lo han visto y nadie lo cree.'),
  // ---- las Tierras Reinadas (zona 3) ----
  carpa_ambar: P('Carpa de ámbar', ['rio'], 3, 1, 2, 16, 10, '#e8a040', '#8a4a10', 'pez', 'Brilla como una piedra preciosa al sol.'),
  siluro_brea: P('Siluro de brea', ['rio'], 3, 2, 3, 30, 14, '#2a2a2a', '#5a4a3a', 'largo', 'Enorme, negro y con bigotes de un palmo.'),
  pez_dragon: P('Pez dragón', ['rio', 'costa'], 3, 3, 3, 20, 60, '#c83a2a', '#f0c040', 'pez', 'Echa burbujas calientes.'),
  anguila_fuego: P('Anguila de fuego', ['costa', 'hondo'], 3, 3, 3, 16, 50, '#f06a2a', '#ffe060', 'largo', 'Quema el sedal si tardas.'),
  koi_real: P('Koi real', ['rio'], 3, 4, 4, 10, 300, '#f0f0f0', '#e04a2a', 'pez', 'Vive cien años y trae fortuna a quien lo suelta.'),
  // ---- el Norte helado (zona 4) ----
  bacalao: P('Bacalao polar', ['costa', 'hondo'], 4, 0, 1, 20, 0, '#a8a090', '#5a5040', 'pez', 'El pan de los pueblos del hielo.'),
  salmon_hielo: P('Salmón de hielo', ['rio', 'costa'], 4, 1, 2, 22, 6, '#e8806a', '#8a3a2a', 'pez', 'Remonta ríos que están congelados.'),
  pez_hielo: P('Pez de hielo', ['costa', 'hondo'], 4, 2, 3, 12, 30, '#d0f0ff', '#8ab0d0', 'pez', 'Transparente: se le ve el corazón.'),
  lumbrera: P('Lumbrera boreal', ['hondo'], 4, 4, 4, 20, 280, '#80f0c0', '#a080ff', 'largo', 'Tiene los colores de la aurora.'),
  // ---- más raros en cualquier sitio ----
  pez_luna: P('Pez luna', ['hondo'], 0, 3, 3, 40, 40, '#c8c8d0', '#7a7a8a', 'redondo', 'Enorme y redondo, se tumba a tomar el sol.'),
  calamar: P('Calamar gigante', ['hondo'], 0, 3, 4, 50, 60, '#d86a5a', '#7a2a2a', 'pulpo', 'Dicen que hunde barcos. Este era pequeño.'),
  cangrejo_real: P('Cangrejo real', ['costa', 'hondo'], 0, 2, 2, 20, 18, '#e8602a', '#ffd060', 'cangrejo', 'Patas largas y carne buena.'),
  tortuguita: P('Tortuga de río', ['rio'], 0, 1, 1, 0, 8, '#6a8a4a', '#3a5a2a', 'redondo', 'La sueltas con cuidado. El Libro la anota igual.'),
  pez_gato: P('Pez gato', ['rio'], 0, 1, 1, 12, 2, '#8a7a6a', '#4a3a2a', 'pez', 'Maúlla. O eso dicen los pescadores.'),
} satisfies Record<string, DefPez>;
export type IdPez = keyof typeof PECES;
export const IDS_PECES = Object.keys(PECES) as IdPez[];
export const NOMBRE_RAREZA = ['Común', 'Poco común', 'Raro', 'Muy raro', 'Legendario'] as const;
export const clavePez = (id: string) => 'pz:' + id;

/** Cañas: se compran en la Pesquería (cada una sustituye a la anterior). */
export const CANAS: { nivel: 1 | 2 | 3 | 4; nombre: string; coste: Record<string, number>; espera: number; margen: number; suerte: number; desc: string }[] = [
  { nivel: 1, nombre: 'Caña de rama', coste: {}, espera: 1, margen: 1.1, suerte: 1, desc: 'Un palo, un hilo y paciencia. La lleva el Rey desde el principio.' },
  { nivel: 2, nombre: 'Caña de junco', coste: { madera: 60, oro: 80 }, espera: 0.85, margen: 1.35, suerte: 1.3, desc: 'Flexible: pican antes y hay más margen. Saca peces raros.' },
  { nivel: 3, nombre: 'Caña de latón', coste: { laton: 40, oro: 300 }, espera: 0.7, margen: 1.6, suerte: 1.7, desc: 'Con carrete de latón: llega a los muy raros.' },
  { nivel: 4, nombre: 'Caña de éter', coste: { eter: 40, oro: 900 }, espera: 0.55, margen: 1.9, suerte: 2.3, desc: 'El sedal brilla en el agua: los legendarios se acercan.' },
];
export const cana = (nivel: number) => CANAS[Math.max(1, Math.min(4, nivel)) - 1];

/** Qué peces hay en un agua de una zona con una caña. */
export const posibles = (agua: Agua, zona: number, nivelCana: number) => IDS_PECES.filter((id) => {
  const p: DefPez = PECES[id]; return p.agua.includes(agua) && (p.zona === 0 || p.zona === zona) && p.cana <= nivelCana;
});
const PESO_RAREZA = [10, 5, 2.2, 0.8, 0.22];
/** Elige el pez que pica. Con mejor caña, los raros pesan más. */
export function elegir(agua: Agua, zona: number, nivelCana: number, r: number): IdPez | null {
  const l = posibles(agua, zona, nivelCana); if (!l.length) return null;
  const s = cana(nivelCana).suerte, pesos = l.map((id) => PESO_RAREZA[PECES[id].rareza] * (PECES[id].rareza >= 2 ? s : 1));
  let t = r * pesos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < l.length; i++) { t -= pesos[i]; if (t < 0) return l[i]; }
  return l[l.length - 1];
}
/** Segundos hasta que pica (de 2,5 a 7 s con la caña básica). */
export const espera = (nivelCana: number, r: number) => (2.5 + r * 4.5) * cana(nivelCana).espera;
/** Segundos que da para tirar cuando pica (más corto con los raros). */
export const margen = (id: IdPez, nivelCana: number) => (1.25 - PECES[id].rareza * 0.12) * cana(nivelCana).margen;
/** Extras de la costa: perla (oro) o botella con mapa (un cofre enterrado). */
export function extra(agua: Agua, r: number): 'perla' | 'botella' | null { if (agua === 'rio') return null; return r < 0.035 ? 'botella' : r < 0.1 ? 'perla' : null; }
export const ORO_PERLA = 60;
export type Fase = 'espera' | 'pica';
export interface Lance { x: number; y: number; agua: Agua; fase: Fase; t: number; pez: IdPez | null }
/** Avanza un lance: de «espera» a «pica» al acabar el tiempo; si pica y se acaba el margen, se escapa (devuelve 'escapa'). */
export function avanzar(l: Lance, dt: number, nivelCana: number, zona: number, r: () => number): 'pica' | 'escapa' | null {
  l.t -= dt; if (l.t > 0) return null;
  if (l.fase === 'espera') {
    l.pez = elegir(l.agua, zona, nivelCana, r()); if (!l.pez) { l.t = espera(nivelCana, r()); return null; }
    l.fase = 'pica'; l.t = margen(l.pez, nivelCana); return 'pica';
  }
  return 'escapa';
}
