# Modos historia — plan aprobado por el usuario (16-12-2026)

Una historia larga por cada reino con NPC (14: 9 imperios + 5 reinos de las Tierras Reinadas).
- Cada una: 2 grandes decisiones → 4 finales + 1 final trágico = **5 finales; sólo 3 acaban en boda** (la dama se casa con el Rey).
- **Reina** (una a la vez): bono entero para todo el mandato; las demás esposas, ⅓; los finales sin boda dejan un legado pequeño.
- **Cuanto mayor el reino, mejor el bono**: pequeño ×1 (Escudo, Sal) · mediano ×1,3 (Marfil, Vapor, Jade, Clanes de la Ceniza, Brea, Legión) ·
  grande ×1,6 (Ámbar, Tormenta, Latón, Éter) · imperio ×2 (Draconiano, Corona del Confín).
- **Reinos hostiles: más difícil**. Se pueden empezar aunque te odien; 10 capítulos; piden mucho más; cada saqueo de tu
  ciudad o muerte del Rey durante la historia es un «golpe» y con 2 golpes llega el final trágico.
  En los amistosos, el trágico llega si el reino se vuelve hostil a mitad.
- **NADA de «se presentan en tu puerta»**: la historia se abre cuando el Rey llega a una ciudad de ese reino o a sus alrededores
  (un encuentro allí). Las misiones ocurren en sus ciudades o cerca.

## Las 4 dinámicas (repartidas para que cada reino sea distinto)
- **A · Ayuda militar** (amistosos): llevas parte de tu ejército a su reino; batallas reales allí (romper asedios, campamentos
  enemigos, guarniciones), más recursos por convoy y encargos. Tu ciudad queda menos defendida; las bajas se pierden.
- **B · Rey aventurero (RPG)**: el Rey vive solo en otra ciudad; fama, contactos y trabajos (peleas, robos, escoltas, duelos,
  banda/mafia o rebelión). Tu ciudad funciona sola mientras tanto.
- **C · Enemistad desde casa**: desde tu ciudad, guerra fría con otro reino: espías, sabotajes, bloqueos, alianzas; ellos
  responden con ataques, saboteadores y asesinos; acaba en un gran choque.
- **D · Mixta**: un poco de cada.

## Reparto
| Reino | Historia | Dinámica | Dama |
|---|---|---|---|
| Marfil | La Torre Blanca | A | Ysara (princesa guerrera; traición de su hermano Corvan) |
| Escudo | El Juramento Roto | A | Dama Elowen (caballera expulsada) |
| Jade | El Jardín de Seda | A | Suyin (sacerdotisa; fiebre verde, caravanas de la cura) |
| Sal | Lágrimas de Sal | A | Nerea (farera; sal envenenada con brea) |
| Vapor | Engranajes y Cenizas | A | Odalys (ingeniera; sabotaje de los Clanes de la Ceniza) |
| Clanes de la Ceniza | Hija del Fuego | B | Ashra (rebelión contra su padre Gharr) |
| Latón | El Corazón de Latón | B | Ferra (corazón mecánico; revuelta de obreros) |
| Brea | Oro Negro | B | Umbra (el Rey entra en la mafia de los barones) |
| Éter | El Velo de Éter | B | Lumbria (el Rey se hace aprendiz para robar el grimorio) |
| Tormenta | El Ojo del Huracán | C | Kaela (almirante náufraga; guerra contra Vharos) |
| Legión de Ceniza | La Última Legionaria | C | Pavesa (desertores; la Legión se vuelve enemiga) |
| Draconiano | El Corazón del Dragón | C | Vaelis (heredera; la más larga y difícil) |
| Ámbar | La Heredera del Ámbar | D (RPG + ayuda + enemistad) | Calista (naufragio falso, Mordaunt) |
| Corona del Confín | La Corona Rota | D (las tres; gran final) | Aurelia (el Gran Reloj) |

Tramas y decisiones detalladas: `apuntes/borrador_historias2.ts.txt` (las 9 nuevas) y `src/juego/historias.ts`.

## Orden de trabajo
1. ✓ Motor común (v0.99.116) + historias de Marfil, Escudo, Ámbar, Vapor y Jade (versión «clásica»).
2. ✓ (v0.99.117) Sistema A (ayuda militar): el encuentro en su reino, batallas allí (campamentos de historia), guarniciones. Rehacer Marfil,
   Escudo, Jade y Vapor con esta dinámica y añadir Sal.
3. ✓ (v0.99.118) Sistema B (Rey aventurero) + Ceniza, Latón, Brea, Éter.
4. ✓ (v0.99.119) Sistema C (enemistad desde casa: operaciones secretas, asaltos a tu ciudad, alianzas, gran choque) + Tormenta, Legión, Draconiano.
5. ✓ (v0.99.120) Mixtas: Ámbar (incógnito en Puerto Ámbar + flota de Calista + Mordaunt desde casa) y Corona del Confín (las tres; era 5; 13 capítulos, gran final).
