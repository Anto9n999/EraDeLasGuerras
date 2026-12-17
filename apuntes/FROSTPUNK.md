# Ideas tipo Frostpunk — APROBADAS por el usuario (17-12-2026)

Respuesta del usuario a la propuesta de v0.99.170 (resumida fielmente):

1. **Gran Caldera del Dragón** — SÍ, pero:
   - El dragón es inicialmente de la **Z3**; luego puedes **capturar uno de la Z4** que es más óptimo y da más calor.
   - **Solo para las colonias en la nieve.**
   - **Dos especies** iguales de forma; la de la Z4 es **blanca y más grande**.
   - Cabeza rara: **como un triángulo invertido por la mitad** (forma de cabeza propia).
   - **Imagen en grande** como la del harén, pero con sitio para 1 dragón, con **decorado de la caldera**.
   - Sprite del bicho en el juego + en grande **durmiendo** y **enfadado**, cuerpo completo, bien detallado.
   - **Calidad = cuántos píxeles amarillos tiene la cabeza**. Varios recolores de cada especie: cabeza del color del dragón;
     un poco rojiza; rojiza-anaranjada (caliente); degradado rojo-naranja-amarillo; solo naranja y amarillo; amarillo…
     y el pintado ocupa 10 %, 20 %, 30 %, 50 %, 60 %, 70 %, 80 %, 90 %, 100 % de la cabeza. Más pintado y más amarillo = mejor.
2. **Mapa de temperatura** — SÍ y además mapas tipo **Cities: Skylines**: topografía, calles más usadas, calidad del aire,
   zonas más bonitas, precio del suelo, etc. **Aplicable a todas las colonias** (igual que el 3).
3. **Turnos alargados** — SÍ pero **solo en las colonias**. Los accidentes **no se evitan**: se **curan en hospitales** para que no
   mueran. Si mueren muchos o hay demasiados descontentos, **la colonia se rebela y se independiza, quedándose todas las tropas
   de la colonia**. Aplicable a todas las colonias.
4. Autómatas — NO (el usuario lo descarta, 17-12-2026).
5. **La Gran Ventisca** — SÍ.
6. **Exploradores del hielo** — SÍ, también supervivientes y más cosas que se me ocurran, **pero los exploradores pueden morir**.
7. **Refugiados** — SÍ, pero **con control: que no se sobrepueble**.
8. Leyes del frío — «si eso dame más ideas» → proponer más leyes/ideas, sin programar aún.

## Orden de trabajo
v0.99.173 dragón de la caldera (especies, calidades, sprites, retratos grandes, edificio caldera en colonias de nieve) →
mapas de colonia (temperatura + capas tipo Skylines) → turnos/accidentes/hospital/revuelta e independencia → ventisca →
exploradores/supervivientes → refugiados con tope → proponer leyes del frío.

## Ideas nuevas propuestas (17-12-2026, ESPERAN APROBACIÓN del usuario)
A. Crías de dragón: dos dragones en el Criadero ponen un huevo; la cría hereda y mezcla la cabeza de los padres (puede salir más amarilla). Incubar = calor.
B. Estufas de colonia: torrecitas con un dragoncito joven que alargan el calor a casas lejanas de la caldera grande.
C. Libro de Leyes del Norte (dos ramas): Adaptación (sopa de serrín, turnos de 24 h, prótesis de latón, refugio comunal, cementerio de hielo/fosa común) y al final elegir camino: Guardia del Vapor (orden) o Culto de la Llama Dracónica (fe al dragón). Cada ley con ventaja y desventaja.
D. Congelación y prótesis: colonos heridos por frío pierden un brazo; el Taller de Prótesis de latón les devuelve el trabajo.
E. Invernadero de vapor: comida en la nieve si tiene calor; cazadores de focas y mamuts.
F. Termómetro que baja: cada semana de juego el norte se enfría un poco más hasta «La Gran Helada»; hay que mejorar las calderas a tiempo (con aviso).
G. Decisiones morales en las colonias: el niño perdido en la ventisca, los ancianos que piden calor, el ladrón de carbón… con consecuencias en esperanza y descontento.
H. Facciones de colonos: los Ardientes (más dragones y fuego) y los Escarchados (adaptarse al frío) piden cosas; si las ignoras crece el descontento (enlaza con las revueltas).
I. Faros de calor entre colonias: postas con fuego en el camino para que exploradores y caravanas no mueran de frío.
J. Bóveda de semillas y archivos: conservarlos con calor da bonos permanentes; si se congelan se pierden (avisado antes).
K. Ruinas heladas: ciudades antiguas congeladas para saquear carbón, latón y supervivientes.
L. Dragón legendario dorado: cabeza 100 % amarilla, rarísimo; calienta dos colonias a la vez.

## Respuesta del usuario a las ideas A-L (17-12-2026)
APROBADAS:
- **C. Libro de Leyes del Norte**, pero que las leyes se hagan **modificando el HORARIO**: cada colonia, metrópoli, etc. tiene su
  **propio horario** (turnos, horas de trabajo, de descanso, de comer…) y las leyes lo cambian. El horario actual de los vecinos
  está en `src/juego/habitantes.ts` / `economia.ts` (test: `horario.test.ts`).
- **G. Decisiones morales**, pero **solo mientras el Rey visita esa colonia o tiene la cámara encima** de ella.
- **H. Facciones de colonos** (Ardientes / Escarchados).
- **D. Congelación y prótesis** (Taller de Prótesis de latón).
No aprobadas (por ahora): A, B, E, F, I, J, K, L. Autómatas (punto 4): NO.

## Orden actualizado
mapas de colonia tipo Skylines (HECHO v0.99.175) → turnos/accidentes/hospital/revueltas (HECHO v0.99.176) → horario propio por colonia + Libro de Leyes (C) (HECHO v0.99.177)
→ facciones (H) → decisiones morales con el Rey/cámara presentes (G) → congelación y prótesis (D) → ventisca → exploradores → refugiados.
