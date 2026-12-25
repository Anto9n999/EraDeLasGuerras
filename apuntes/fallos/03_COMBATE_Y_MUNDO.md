# Fallos en combate, mundo lejano y contenido tardío (0.99.453, 24-12-2026) — agente «era-combate»

**Cómo se ha probado.** Nada de esto sale de una partida seguida: son **estados preparados** con `window.era` (ciudad pequeña recién fundada, era puesta a mano, recursos a 5000, unidades creadas) en «Un jugador», con el servidor de datos bloqueado. Cada punto dice cómo se comprobó:
- **En el juego:** navegador real con estado preparado, adelantando el tiempo con `era.correr`.
- **Medido:** lógica pura en node, 6 semillas por caso. El equipo del Rey es **supuesto** por mí.
- **Leído:** solo código.

No se repite lo de `00_USUARIO`, `01_PARTIDA` ni `02_DIFICULTAD`. No se ha cambiado nada del juego.

## Resumen de lo más grave
1. C001 Las armadas y los jefes de mar no atacan: se quedan quietos.
2. C002 Si te acercas, el Rey muere en segundos: su barco no tiene vida propia.
3. C003 Recargar la página borra la horda que te está atacando.
4. C004 Las tropas lejanas se quedan perdidas para siempre si el Rey muere o se va.
5. C005 El Rey Rival saquea una vez; las siguientes no se lleva nada.
6. C006 Vencer al Rival no cuenta si antes han saqueado sus hombres.
7. C007 El asedio final deja pasar las fases 1 y 2 sin defenderse.
8. C008 Dejarse saquear por el último enemigo cuenta como «defensa perfecta».
9. C009 La pócima del toro no hace nada.
10. C010 Según el arma, el Rey gana siempre o muere siempre.

---
## A. Barcos

### C001 · HECHO en 0.99.459 · grave · Las armadas de la Z2 y la Z3 y los jefes de mar no atacan
- **HECHO (0.99.459):** los barcos de las armadas, los jefes de mar y los de las sagas van a por ti desde 18 casillas. Comprobado en el juego y con prueba.
- **Qué pasa:** aparecen a 10-11 casillas y se quedan en el sitio. Solo reaccionan a 7.
- **Comprobado en el juego:** Z3, Rey parado en el mar. Salieron el jefe del Latón y una escolta a 8,6 y 12,4 casillas; 60 s después seguían exactamente a 8,6 y 12,4 y el Rey no perdió vida. Los piratas normales de la Z1, el kraken y el leviatán sí van a por ti.
- **Consecuencia:** sin moverse, los cañones del Rey y la flota los hunden gratis. Medido con el Rey quieto: gana el 100 % contra los 10 jefes de mar en Era 4 y 5 (flota de 4 barcos).
- **Dónde:** `src/juego/combate.ts` 1018. El `aggro` 18 solo está para `pirata`, `fragata_pirata`, `kraken`, `leviatan` y `dragon_ancestral`; los barcos de `barcosEnemigos.ts` caen en el 7 de «campamento». Se crean en `actualizarMar`, `src/main.ts` 13197 y siguientes.
- **Arreglo:** 18 también para los barcos enemigos y jefes (`esBarcoEnemigo`). **Hacerlo junto con C002**, o la Z3 pasa de regalada a imposible.
- **Comprobar:** Rey parado 60 s en la Z3; deben llegar a tiro.

### C002 · HECHO en 0.99.459 · grave · En el mar, el Rey muere en segundos aunque su flota esté entera
- **HECHO (0.99.459):** el barco del Rey tiene casco (800/1500/3000/5000/8000 por era) con su barra; si se hunde, el Rey naufraga y vuelve vivo a puerto. Los cañones enemigos se reparten entre toda la flota. Simulado otra vez (12 peleas por caso): peligro 1-4 de la Z2 y Latón tier 1, 75-100 % con la flota normal desde la era 3; kraken 100 %; leviatán 0 % en era 3 y 100 % desde la 4; armadas de tier 2 y 3 y sus jefes piden 4 barcos; la Corona (tier 4) pide barcos polares (con ellos, 100 %). Más fácil de lo que pedía el objetivo (60-80 %) en lo de nivel bajo.
- **Qué pasa:** el barco del Rey no tiene vida: los cañonazos van a la vida del Rey (180-570), y es siempre el blanco más cercano.
- **Medido** (Rey que se acerca a 5 casillas; flota normal = 2 barcos en Era 3-4 y 3 en Era 5):

| Enemigo | Era 3 | Era 4 | Era 5 |
|---|---|---|---|
| Kraken | 0 %, muere en 11 s | 0 % con 2 barcos, 100 % con 4 | 100 % |
| Leviatán | 0 % | 0 % incluso con 4 | 0 % con 3, 100 % con 4 |
| Z2 peligro 1-2 | 100 % | 100 % | 100 % |
| Z2 peligro 3 | 0 % | 100 % | 100 % |
| Z2 peligro 4 | 0 % | 0 % | 67 % |
| Armada Z3 tier 1 (Latón) | — | 0 % con 2, 100 % con 4 | 100 % |
| Armada Z3 tier 2 y tier 4 (Latón y Corona) | — | 0 %, 6-9 s | 0 %, 8-11 s, también con 4 barcos |
| Jefes de mar Z2 | — | 0 % con 4 | 4 de 5 bien (83-100 %); «eter» 0 % |
| Jefes de mar Z3 | — | 0 %, 5-6 s | 0 %, 5-7 s, con 4 barcos |

- **En el juego:** Rey sin equipo (120 de vida) a 5 casillas de 2 escoltas del Latón: muerto en 0,5 s.
- **Arreglo propuesto (sin medir):** barco del Rey con vida propia y barra (por ejemplo 800 / 1500 / 3000 / 5000 / 8000 por era), reparable en puerto; al llegar a 0, el Rey naufraga y vuelve al puerto. Los barcos enemigos eligen blanco entre toda la flota, no solo el Rey. Después volver a pasar la tabla; objetivo 60-80 % con la flota normal de la era.
- **Archivos:** `combate.ts` 1518 (`herirRey`), `src/main.ts` 13078 (`canonesCosta`, que ya hiere menos al barco del Rey) y 12944.

### C011 · HECHO en 0.99.459 · leve · Morir en el mar es un viaje gratis a casa
- **HECHO (0.99.459):** al naufragar o morir el Rey en el mar se pierde 1 de cada 4 tropas de a bordo y los víveres de la bodega.
- **Leído.** `src/main.ts`, suceso `rey-muere` (~13620-13652): llama a `desembarcar` ya en el castillo, así que las tropas de a bordo y la flota vuelven enteras y al instante.
- **Arreglo:** perder una parte de la carga o de las tropas, o que la flota tarde en volver.

### C012 · HECHO en 0.99.459 · leve · Un jefe de mar hundido de un golpe muy grande podría no contar
- **HECHO (0.99.459):** se mira si el jefe murió, no su última vida.
- **Leído, y difícil que ocurra hoy.** `vigilarJefes` (`src/main.ts` ~13056) solo da el premio si la última vida vista era menor del 25 %. En la Z2 ese 25 % es 1087-1852; la salva más fuerte es 748 (destructor), así que harían falta varias a la vez.
- **Arreglo:** marcar si murió (`vida <= 0`) en vez de adivinarlo por la última vida vista.

---
## B. Hordas y Rey Rival

### C003 · HECHO en 0.99.458 · grave · Recargar la página borra la horda
- **HECHO (0.99.458):** la horda, el asalto de una historia y el Rival se guardan con lo robado hasta entonces; al volver sale «La horda que atacaba tu ciudad sigue aquí». Comprobado en el juego (20 enemigos, recarga, siguen 20 y al vencerlos sube la racha). Los monstruos de la noche también se guardan mientras sea de noche; el asedio final sigue repitiendo su fase, como antes.
- **En el juego:** horda de 13 en marcha → recargar → 0 enemigos y la siguiente a 830 s. Sin saqueo ni castigo. Vale para evitar cualquier horda, y al revés: quien cierra sin querer se queda sin su victoria.
- **Dónde:** `datosPartida`, `src/main.ts` 722: guarda solo `u.bando === 'rey'`; `hordaActiva`, `hordaImperio` y `hordaSaqueada` tampoco se guardan.
- **Arreglo:** guardar también las unidades con `u.horda` y esas variables. Más sencillo: guardar `hordaPendiente: true` y, al cargar, volver a poner `horda.proxima = 20` con la misma oleada.
- **Ojo:** lo mismo por lectura con los monstruos de la noche y la luna roja (no comprobado).

### C005 · HECHO en 0.99.458 · grave · Desde el segundo asalto, el Rey Rival no roba nada
- **HECHO (0.99.458):** todo ataque empieza en `empezarAtaque` con el tope de robo entero. Comprobado: 5000 de madera a 3244 en los tres asaltos seguidos.
- **En el juego:** primer asalto, madera de 5000 a 3246. Segundo y tercero seguidos: 5000 a 5000, aunque llegó al castillo y «ganó» las dos veces.
- **Por qué:** `quedaSaqueo` (tope de robo por horda) solo vuelve a 1 dentro de `if (hordaImperio)`, `src/main.ts` 13516, y el Rival no pone `hordaImperio`. También afecta a la **siguiente horda normal** (robó 300 en vez de unos 1750; esos 300 son del último saqueador, ver C008) y al asedio final (la fase 2 y la 3 no roban).
- **Arreglo:** poner `quedaSaqueo = 1; hordaSaqueada = false; hordaSaqueadaAviso = false; muertosHorda = 0` al **empezar** cada ataque: suceso `horda` (13608), `lanzarRival` (9822) y `lanzarFaseFinal`.

### C006 · HECHO en 0.99.458 · grave · Matar al Rival no cuenta si sus hombres ya habían saqueado
- **HECHO (0.99.458):** se mira si el Rival murió o se fue, no su última vida. Comprobado en los dos sentidos.
- **En el juego:** 12 enemigos; los guerreros saquean, luego el Rival (973 de vida) muere de un golpe. Resultado: «vencido» sigue en 0, «ganadas» sube a 1 y se marcha «riéndose». Nunca se le captura así.
- **Por qué:** `tickRival`, `src/main.ts` 9811, adivina el final con la última vida vista (`rivalVida > 0.2 && hordaSaqueada`). Por lectura también falla al revés: si llega al castillo con menos del 20 % de vida, cuenta como vencido.
- **Arreglo:** usar si murió o se fue: `C.salieron.has(rivalId)` o `u.fuera`.

### C008 · HECHO en 0.99.458 · grave · Si el último enemigo te saquea, cuenta como «defensa perfecta»
- **HECHO (0.99.458):** se mira el saqueo antes de cerrar la horda y el tope ya no se reinicia antes del último ladrón. Comprobado: racha de 2 a 0, sin premio.
- **En el juego:** 1 solo atacante llega al castillo sin que nadie lo pare: se lleva el 6 % de todo y a la vez la racha sube de 0 a 1 y el pueblo paga el premio (unos 206 de oro).
- **De paso:** ese último saqueador roba con el tope ya reiniciado, así que la horda puede pasar del 35 % (visto: de 5000 a 3051, un 39 %).
- **Por qué:** el bloque «fin de la horda» (`src/main.ts` 13508) va antes que el bucle que lee los sucesos (13536), así que `hordaSaqueada` aún es falso. Solo pasa si nadie había saqueado antes; las hordas pequeñas del principio son las más expuestas.
- **Arreglo:** mover el bloque detrás del bucle, o empezar con `if (sucesos.some((s) => s.tipo === 'saqueo')) hordaSaqueada = true;`.

### C009 · HECHO en 0.99.458 · media · La pócima «Sangre de toro» de los guardias se pierde al instante
- **HECHO (0.99.458):** la pócima va marcada aparte y se suma después de calcular lo del oficial.
- **En el juego:** guardia con `u.fa` puesto; tras un paso de 0,05 s ya no lo tiene. Se paga la pócima y no da el +60 % de ataque.
- **Por qué:** se pone en `src/main.ts` 3786, pero `aplicarMando` (13672) hace `delete u.fa` a toda la tropa en cada paso.
- **Arreglo:** guardarla aparte (`u.toro = true`) y sumarla en `aplicarMando` después de borrar.

### C013 · HECHO en 0.99.458 · media · Quien muere por la explosión del clan del Humo desaparece sin avisar
- **HECHO (0.99.458):** las explosiones van antes de contar las bajas (y encadenan).
- **Medido:** 3 arqueros y un raptor domado mueren por la explosión: no sale «ha caído un soldado», no cuentan en el informe de batalla y no hay `bestia-muere`, así que la bestia seguiría apuntada como viva en el establo (esto último, leído).
- **Dónde:** `src/juego/combate.ts` ~1385: la explosión resta vida después de haber hecho la lista de muertos.
- **Arreglo:** calcular las explosiones antes de la lista, o volver a hacerla después.

### C014 · HECHO en 0.99.458 · leve · Un monstruo nocturno muerto dice «¡La horda ha sido rechazada!»
- **HECHO (0.99.458):** los monstruos nocturnos ya no cuentan como horda.
- **Medido:** un `rey_noche` solo, sin horda, da el suceso `rechazada`, que toca la música de victoria. No llegué a ver el aviso en pantalla.
- **Dónde:** `combate.ts` 1504. **Arreglo:** no contar los que tengan `nocturno`.

### C015 · HECHO A MEDIAS en 0.99.460 · media · Una muralla sin torres solo retrasa unos segundos
- **HECHO (0.99.460):** a medias: al llegar una horda, si hay muralla pero ninguna torre, sale un aviso que lo explica. No he tocado la vida de los muros (medido aquí: da igual, basta un tramo) ni a la horda (repartirla en más brechas es una decisión de dificultad, ver D005).
- **Medido** (anillo cerrado, sin torres, tropas ni Rey; 3 semillas): basta con **un tramo roto** y entran todos por ahí. El saqueo medio pasa de unos 20 s a unos 20-60 s, y el primer saqueo casi no cambia (10-11 s sin muro, 11-13 s con él) por los escaladores y voladores. Es igual en Era 5, con muros de 1200.
- **Descartado:** temía que se cansaran pegando al muro y se marcharan solos; no pasa.
- **Propuesta:** que parte de la horda busque otra brecha, muros más duros en Eras 4-5, y avisar al jugador de que el muro necesita torres detrás. Tener en cuenta D005.

---
## C. El Rey y sus tropas

### C004 · HECHO en 0.99.459 · grave · Las tropas lejanas se quedan perdidas para siempre
- **HECHO (0.99.459):** una tropa a más de 150 casillas de su sitio que lleva 30 s sin acercarse vuelve al cuartel (tarda de 20 s a 4 min según la distancia), con aviso al salir y al llegar. No cuenta a las que están en su orden, en casa, ni mientras el Rey está en una cueva o bajo tierra.
- **En el juego:** 4 espadachines con el Rey en la Z3 (x 35924); el Rey vuelve al castillo. A los 2 minutos se atascan en (35982, 11686) y a los 10 minutos siguen ahí. Pasa también cuando el Rey muere lejos: él reaparece en casa y ellos no.
- **Dónde:** suceso `rey-muere` (`src/main.ts` ~13620); ruta con tope de 5000 casillas en `combate.ts` 690.
- **Arreglo:** si una tropa en «seguir» está a más de unas 150 casillas del Rey, ponerla «de regreso» y hacerla aparecer en el cuartel tras un tiempo según la distancia, con un aviso.

### C010 · HECHO en 0.99.459 · grave · Según la familia del arma, el Rey solo gana siempre o muere siempre
- **HECHO (0.99.459):** el barrido y el giro solo cortan el ataque a los 4 más cercanos, y mandoble, hacha y bisarma pegan y empujan algo menos; florete, ropera y estoque llegan más anchos y pegan y empujan más; mazas y martillos, círculo un 25 % mayor. Simulado (Rey solo, 5-6 peleas por era): el mandoble pasa de 80-100 % a 50-100 %, el florete de 0-80 % a 17-100 %, la maza de 0-60 % a 40-100 %. Pocas peleas: vale para comparar, no como número exacto.
- **Medido:** Rey solo, sin muros ni tropas, 50 % de golpes esquivados, arma del 60 % mejor que permite su era. «Muere» = veces de 6.

| Era y horda | Arco (espadas) | Barrido (mandoble) | Estocada (florete, estoque) | Aplastar (mazas, martillos) |
|---|---|---|---|---|
| 1, 20 enemigos | 0 % | 0 % | 17 % | 0 % |
| 2, 33 enemigos | 0 % | 17 % | 67 % | 50 % |
| 3, 46 enemigos | 17 % | 0 % | 100 % | 83 % |
| 4, 60 enemigos | 17 % | 0 % | 100 % | 100 % |
| 5, 74 enemigos | 33 % | 0 % | 100 % | 17 % |

- El barrido es inmortal porque cada golpe interrumpe a todos los que alcanza. Con él, un Rey solo limpia 74 enemigos en 53 s (aunque unos 34 llegan a saquear).
- **Límite de la medida:** mi Rey va siempre de frente; una persona retrocedería. La comparación entre armas vale; el número exacto, no.
- **Propuesta (sin medir):** que el barrido solo interrumpa a los 4 más cercanos; estocada con más empuje o 0,3 s de protección al acertar; aplastar con un círculo un 25 % mayor.
- **Dónde:** `src/juego/armasGuerra.ts` 53 y siguientes; la interrupción, en `jugoCombate`, `src/main.ts` ~6416.

### C016 · HECHO en 0.99.459 · media · El cañón de vapor rotativo deja viejas a las demás armas
- **HECHO (0.99.459):** el rotativo baja de 0,75 a 0,42 y el bumerán y el trabuco suben; hay prueba de que ninguna se dispara.
- **Medido (daño por segundo sobre el papel, 1612 armas):** es la más fuerte en **los 9 niveles de material**, entre 2 y 3 veces la mediana (por ejemplo 441 frente a 139 en el nivel 5), **y además dispara a 8 casillas**, sin gastar maná. La segunda es la katana (338).
- **Dónde:** `armasGuerra.ts` 105 (`mult 0.75`, `cd 0.12`). **Propuesta:** `mult 0.42`, o que se recaliente tras 3 s de ráfaga.
- Al otro lado, bumeranes y trabucos rinden la mitad que la mediana.

### C017 · HECHO en 0.99.460 · media · Las tropas cuestan mucho cálculo aunque estén quietas en casa
- **HECHO (0.99.460):** una tropa sin enemigos a menos de 2,5 casillas de su sitio ya no busca camino si no tiene paso recto. Con prueba; no he vuelto a medir los milisegundos en el juego.
- **En el juego, con medidor:** cada paso de la partida tarda 0,9 ms sin tropas y 3,5 ms con 12 mosqueteros parados junto al Rey. Alrededor de un tercio se va en buscar rutas (`ruta.ts`: `ok`, `seguir`, `pop`). Una parte puede ser dibujar sus retratos por primera vez. No medí 50 o 100 tropas, que es donde más importaría.
- **Arreglo:** no buscar ruta si la tropa ya está a menos de 2-3 casillas de su sitio.

---
## D. Final del juego y zonas lejanas

### C007 · HECHO en 0.99.458 · grave · El asedio final se puede pasar dejándose saquear
- **HECHO (0.99.458):** si más del 30 % de una fase saquea y se va, la fase se repite una vez; si vuelve a pasar, el asedio fracasa. Probado con pruebas, falta verlo en una partida.
- **En el juego:** sin defender nada, la fase 1 (32 enemigos) termina en 24 s y la fase 2 (17) en 29 s porque saquean y se van, y el juego las da por superadas. Solo la fase 3 comprueba si el Rey Saurio llegó. Además, por C005, solo roba la primera.
- **Dónde:** `FN.tick`, `src/juego/finale.ts` ~66 (`if (vivos > 0) return null`) y `tickAsedioFinal`, `src/main.ts` 18558.
- **Arreglo:** contar los que se van con `fuera`; si saquean más del 30 % de una fase, el asedio fracasa o hay que repetirla.

### C018 · HECHO en 0.99.460 · media · Fases 2 y 3 del asedio final: el ejército no las cierra
- **HECHO (0.99.460):** fase 1 de ×2,2 a ×3; en la 2, tricerátops ×2,4 y tiranosaurios ×2,2. La fase 3 no se ha tocado: en campo abierto sigue saliendo 0 %, pero en la partida (murallas, torres y 120 tropas) se ganó a la primera.
- **Medido, orientativo** (ejército en campo abierto, sin torres ni murallas y con el Rey detrás). Fase 1: 100 % en 10 s. Fase 2 (colosos): Era 4 con 30 fusileros + 4 tanques, 0 %, queda vivo el 32 % del ejército; Era 5 con 10 tanques + 20 fusileros + 4 mechas, 0 %, y con el doble, 83 %. Fase 3: 0 % en todos los casos, también con el doble.
- La fase 1 es un paseo y la 2 un muro. **Propuesta:** subir la 1 (×2,2 a ×3) y bajar un poco la 2 (tricerátops y tiranosaurios a ×2). Repetir la medida con torres y murallas antes de tocar la 3.

### C019 · HECHO en 0.99.460 · media · Bandas de la Z3: los valores de D015 mejoran, pero no bastan en las Eras 2 y 3
- **HECHO (0.99.460):** vuelto a medir sobre los valores de D015 (6 duelos por caso, con la escolta de la tabla y con otra igual de cara de cuerpo a cuerpo). Con ellos, grieta y chatarrera seguían en 0 % en la era 2 y la Hueste en 0 %. Ahora la fuerza por era es 0,7 / 0,75 / 1,3 / 1,8 / 2,3 y la Hueste ×0,33 y solo desde la era 5: ganan todas las escoltas, y quedan vivas entre el 17 y el 100 % de las tropas. La espera entre bandas, la de D015.
- **Medido** con la escolta de D015 y el Rey detrás:

| Era y escolta | Hoy | Valores de D015 | La mitad de D015 |
|---|---|---|---|
| 2, 12 ballesteros | 0 % | 0 % en las 5 | 67-100 %, menos la Hueste (0 %) |
| 3, 25 mosqueteros | 0 % | 100 % en 3 de 5 | 100 % en 4, Hueste 50 % |
| 4, 20 fusileros | 0 % | 67-100 % en 4, Hueste 0 % | 100 % en 4, Hueste 0 % |
| 5, 8 tanques | 0 % | 0 / 17 / 100 / 100 / 0 % | 50-100 % en 4, Hueste 17 % |

- **Recomendado:** la mitad de D015 en Eras 2, 3 y 5, D015 tal cual en Era 4, y la Hueste del señor caído solo desde la Era 5 y con la mitad. Con los rompemuros (llegan más lejos que tus tropas) muchos duelos quedan en tablas a 240 s: acortar su alcance.

### C020 · HECHO en 0.99.460 · media · Frío «mortal» que no mata a un Rey débil
- **HECHO (0.99.460):** el frío quita un 0,7 % por segundo y mientras tanto el Rey no se cura solo: unos 2,4 minutos para todos.
- **En el juego:** Z4 sin equipo. Con 120 de vida pierde 0,25 por segundo: tardaría unos 8 minutos. Con 234, 1,6 por segundo: unos 2,5 minutos. Cuanto **más fuerte** es el Rey, **antes** muere.
- **Por qué:** el frío quita un 1,2 % de la vida máxima por segundo (`z4.ts` 29) y el Rey se cura 1,2 fijos por segundo siempre (`combate.ts` 1263).
- **Arreglo:** sin curación natural mientras pase frío, y bajar el frío a 0,7 % por segundo (unos 2,4 minutos para todos).

### C021 · HECHO en 0.99.460 · leve · El dragón ancestral y las fortalezas de los clanes
- **HECHO (0.99.460):** la fuerza por era pasa a 0,7 / 1,7 / 2,9 / 4 / 5 (la fórmula propuesta hacía más duras las eras 2 y 3). Simulado con 24-30 tropas de su era: 100 / 83 / 100 / 83 / 92 %.
- **Medido, orientativo.** Dragón: Era 5, 100 % en 44 s; Eras 3 y 4, 0 % (en la 3 mueren todas las tropas). Correcto si se avisa de que es de Era 5.
- Fortalezas con un ejército de unas 12-30 tropas de su era: Eras 1, 2 y 3, 0 %; Eras 4 y 5, 100 % en 12 s. Está al revés de lo esperable. **Propuesta:** `mult` de `fortalezas.ts` ~33 de `1,6 + 0,5·era` a `1,0 + 0,9·era`.

### C022 · HECHO en 0.99.460 · idea · Mientras estás en una mazmorra, la ciudad se saquea sola
- **HECHO (0.99.460):** dentro de una mazmorra, aviso fijo con los enemigos que quedan y botón «Salir a defender», que te deja en la entrada y te dice hacia dónde está la ciudad.
- **En el juego:** dentro de la cripta llegó una horda de 6 y a los 60 s ya se habían ido. Hay contador de enemigos dentro, pero no comprobé si se ve bien.
- **Propuesta:** aviso grande con botón «Volver a defender».

---
## E. Rendimiento al alejar la cámara (U002)
PC del usuario: RTX 3060, navegador Edge, sin límite de fotogramas. Ciudad preparada.

| Zoom | 1366×768, ciudad mediana: quieta / moviendo | 1920×1080, ciudad grande, moviendo | Lo mismo con el procesador frenado 6 veces |
|---|---|---|---|
| 34 (cerca) | 208 / 160 fps | 66 fps, un tirón de 287 ms | 5 fps |
| 8 | 179 / 117 | 84 | 10 |
| 5 | 394 / 241 | 191 | 23 |
| 2 (1,5 en la primera) | 332 / 306 | 199 | 9 |
| 0,7 | 449 / 327 | 246 | 5 |
| 0,2 (0,3 en la primera) | 360 / 275 | 241 | 23 |

### C023 · media · U002 no se reproduce en este PC; en un equipo lento sí
- Alejando con la rueda de 40 a 0,19: 1655 fotogramas, el peor de 28,5 ms y ninguno por encima de 40. **En este PC ahora va fluido**, pero era un navegador sin ventana y una ciudad preparada: falta que el usuario lo confirme en su partida.
- Con el procesador frenado, lo que más cuesta de nuestro código es `plantar` (`src/tres/lejos.ts` 176), que vuelve a colocar todos los árboles al mover la cámara: 20 % del tiempo a zoom 2, 11 % a zoom 8 y 5 % a zoom 0,2. Entre el 39 y el 62 % es trabajo interno del navegador, que no se puede desglosar.
- **Arreglo:** plantar por trozos guardados (solo la franja nueva) o en un hilo aparte, y subir el margen para replantar de 0,12 a 0,25 de la pantalla.
- `medirPartes` y `medirDibujo` **no sirven para esto**: miden el dibujo 2D antiguo, no el 3D. Convendría hacerlos medir `dibujar3D` y `dibujarLejos3D`.

---
## H. Segunda pasada (0.99.456, 24-12-2026)

**Repaso de los graves en la 0.99.456 (leído en los cambios, no vuelto a jugar):** C001 a C010 siguen igual; ninguno de los cambios hechos desde el móvil toca esas líneas. C017 puede haber mejorado un poco (bucles más baratos en `combate.ts`), sin medir.

### C026 · HECHO en 0.99.462 · grave · En las misiones «de incógnito», las torres matan al Rey aunque vaya disfrazado
- **Qué pasa:** seis capítulos piden vivir de 3 a 5 minutos junto a la taberna de una ciudad hostil. La guardia desaparece, pero las torres siguen disparando.
- **Comprobado en el juego** (estado preparado, vida real, sin tropas, Rey a pie). Tiempo que aguanta quieto junto a la taberna:

| Ciudad | Rey nuevo (120 de vida) | Rey con 60.000 de experiencia (234) |
|---|---|---|
| Ceniza, aldea | 5,5-6 s | 11 s |
| Ceniza, capital | 5 s | 10 s |
| Latón, Válruedo | 1,5 s | 3,5 s |
| Brea, Bettrán | 3 s | 5 s |
| Brea, capital | 1 s | 2,5 s |
| Éter, capital | 0,5 s | 2,5 s |

  En las capitales de la Brea y del Éter muere incluso antes de llegar a la puerta.
- **Consecuencia:** las historias de Ceniza, Latón, Brea, Éter y Corona se atascan. En Puerto Ámbar, que no es hostil, el daño fue 0.
- **Dónde:** `src/main.ts`, `filtrarIncognito` (15731) quita la guardia, pero `ciudadesEnemigasCerca` (16552) solo excluye la ciudad de las sagas (`plazaInfC`, línea 16568). Que son las torres se deduce de ahí: en la prueba no quedaba ningún enemigo vivo cerca.
- **Arreglo:** en 16568, excluir también la aldea y la capital de la historia activa si es `rpg` o `mixta` y `reySinEscolta()`, con la misma regla que `filtrarIncognito`.
- **Comprobar:** Rey sin tropas 60 s junto a la taberna de Betbrea: no debe perder vida.

<!-- fin segunda pasada -->

---
## F. Lo que funciona bien
- Pausa y velocidad con vista aérea: se para y se acelera de verdad.
- Guardar y cargar con el Rey muerto: conserva la cuenta atrás y reaparece en el castillo.
- Mazmorra: entran las 6 tropas; al recargar dentro, Rey y tropas vuelven a la puerta; morir dentro no cuesta la corona. Cueva y Z5: se entra y se ve bien.
- Piratas de la Z1: la dificultad está bien desde la Era 2; en la Era 1, si te acercas, mueres 4 de cada 6.
- 1946 pulsaciones al azar en menús (Eras 3 y 5) y todas las pruebas: **0 errores de consola**.

## G. Lo que queda sin probar
- **Sin probar:** colonias y minas en marcha, trenes, capitales enemigas, ciudades de los topos y bombas de la Z5, cruzar la barrera de la Z5 en barco, armadas que asaltan los muelles, luna roja, órdenes tácticas una a una, pociones y habilidades del Rey, `precioContrato`.
- **A medias:** sagas (arrancan las 3; no se siguieron), historias (solo arrancó la del Latón, las otras 13 piden visitar antes su reino), asalto a un puesto de la Z3 (se rompieron las 3 piezas; recargar en pleno asalto dejó 8 enemigos y no aclaré en qué estado queda la ciudad), pantalla de victoria final (no se llegó a ganar).
- **Partida larga:** se intentaron 30 minutos seguidos en Era 5 y solo dio tiempo a 4,5, sin errores.
- Las tablas de combate no incluyen torres, héroes, oficiales ni mejoras del Saber.

Guiones y salidas, por si hay que repetir: `C:\Users\Propietario\AppData\Local\Temp\claude\s\887103303902\scratchpad\era-combate\` (`p1.ts`, `p4.ts`, `p5.ts` para node; `n1` a `n10` para navegador).

### C024 · HECHO en 0.99.460 · grave · Los enemigos que disparan retrocedían sin fin y los de espada no los alcanzaban nunca
- **HECHO (0.99.460):** retroceden 2,5 s como mucho y luego plantan cara otro tanto. Con prueba.
- **Medido** al repasar D017: 22 guardias reales persiguieron 60 s a un solo chamán sin tocarlo.

### C025 · HECHO en 0.99.460 · grave · Los heridos retirados junto al Rey se dejaban matar sin defenderse
- **HECHO (0.99.460):** si el enemigo llega hasta el Rey y lo tienen encima, pelean. Con prueba.
- **Medido:** 25 coraceros cayeron ante 18 enemigos con 680 de vida entre todos, sin devolver un golpe.
- **Con C024 y C025, los de choque quedan a la par de los que disparan** (mismo gasto, 5 duelos por tropa): espadachín 90 %, guardia real 100 %, autómata 100 %, coracero de acero 100 %, caballero de éter 100 %. Por debajo del 50 % solo quedan el agente de la sombra (40 %) y el ingeniero (0 %), que no son tropas de línea. Mecha, oso de guerra y guardia del rayo salen casi sin bajas, igual que los mejores tiradores: si se quiere apretar, bajar `CHOQUE.vida` (1,35).
