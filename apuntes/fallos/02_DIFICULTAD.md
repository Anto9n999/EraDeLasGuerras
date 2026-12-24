# 02 · Dificultad, ritmo y economía (24-12-2026, versión 0.99.453)

Solo apuntes: no se ha cambiado nada de `src/`. Códigos D001… Gravedad: grave, media, leve, idea.
Lo que dijo el usuario (`00_USUARIO.md`) va primero: D001 (vecinos) y D002 (terreno).

Cómo leer la procedencia de cada dato:
- **Medido**: sale de ejecutar las funciones reales del juego en node con un jugador simulado o un duelo.
- **Leído**: deducido leyendo el código, sin ejecutarlo.
- **Opinión**: criterio mío o comparación con otros juegos.
- Nada de este documento está comprobado jugando. Los guardados de la partida real que había al escribir esto (`era-partida`) solo llegaban al minuto 1, así que no sirven para calibrar.

## 1. Qué supone el simulador y qué NO representa

Hecho con las funciones reales de `economia`, `arbolSaber`, `ritmo`, `imperios`, `combate`, `fuerzaHorda`, `refugio`, `emergencias`, `calamidades` y `crisis`.
Cinco jugadores × 3 semillas × 7,5 horas de juego activo:

| Jugador | Decide cada | Errores | Torres por vecino | Soldados por vecino |
|---|---|---|---|---|
| novato | 75 s | 35 % | 0,02 | 0,10 (casi nunca los llega a tener) |
| normal | 30 s | 12 % | 0,04 | 0,16 |
| experto | 8 s | 0 | 0,05 | 0,18 |
| pacífico | 20 s | 5 % | 0 | 0 |
| solo ejército | 20 s | 5 % | 0,03 | 0,45 |

Simplificaciones que hacen la partida simulada **más fácil** que la real:
- Lo producido va directo al almacén, sin transportistas. Los obreros son un retraso fijo de 18 s por obra.
- Terreno llano y con todos los recursos a mano; granjas de 20 campos; edificios siempre reparados.
- No hay noches, luna roja, Rey Rival, espías, traiciones, bandas, volcanes ni enemigos del mar.

Simplificaciones que la hacen **más difícil** que la real:
- El Rey simulado no esquiva, no para, no usa pociones ni habilidades y lleva el arma inicial. **Sus muertes no valen como dato.**
- Las murallas solo cuentan para robar la mitad: no frenan a nadie. No hay fosos, trampas, héroes ni preparativos.
- El jugador no apaga fuegos a mano, no paga los remedios de las crisis y construye pocos vertederos y un número fijo de comisarías por vecino.

Los minutos absolutos pueden variar. Lo fiable es la **comparación** entre perfiles y entre valores.

## 2. Lo medido hoy

| Perfil (3 semillas) | Era 2 | Era 3 | Era 4 | Vecinos 60 / 120 / 240 / 449 min | Hordas que roban | Oro robado por ladrones |
|---|---|---|---|---|---|---|
| novato | 63-72 min | 340 min en 1 de 3; las otras 2, nunca | nunca | 41 / 80 / 183 / 559 | 24-27 de 31 | 55.000-90.000 |
| normal | 65-78 | 252-267 | 433-443 | 40 / 77 / 184 / 681 | 0 de 31 | 42.000-52.000 |
| experto | 65-86 | 241-269 | 407-449 | 39 / 74 / 189 / 692 | 0 de 31 | 36.000-79.000 |
| pacífico | 58-60 | nunca | nunca | 49 / 104 / 235 / 737 | 31 de 31 | 80.000-109.000 |
| solo ejército | 62-65 | 341-350 | nunca | 30 / 57 / 122 / 325 | 0 de 31 | 22.000-44.000 |

(Vecinos: media de las 3 semillas.) Ningún perfil llega a la Era del Éter en 7,5 horas.
El pacífico no pasa de era porque el castillo 5 le pide una torre y no la hace: no es un fallo del juego.
Hambre: 0 casos en las 15 partidas.

---

## 3. Lo que ha pedido el usuario

### D001 · HECHO en 0.99.458 (los hitos se han puesto a la MISMA hora de reloj que antes, no con la tabla de abajo, para no perder el triángulo suave) · grave · Los vecinos llegan demasiado rápido (U003)

**Qué lo gobierna** (`src/juego/economia.ts`):
- l. 418 `ritmoLlegada` = min(84, 12 + 72·exp((20 − vecinos)/130)): segundos entre un vecino y el siguiente.
- l. 1084: suma un vecino cada vez que pasa ese tiempo, si hay casa, comida y ánimo de 30 o más.
- l. 1087: con las casas llenas llega gente sin casa cada **90 s fijos**.
- l. 423: se empieza con 4 vecinos. l. 396: el castillo da 8 plazas, y 14 a nivel 2 (de ahí los «14 al empezar»: se alcanzan hacia el minuto 14).
- `src/main.ts` l. 707-712: **con el juego cerrado también llegan vecinos**, hasta 8 horas, mientras que el reloj de peligros (`tActivo`) está parado. Quien cierra y vuelve encuentra la ciudad llena de golpe. Puede ser parte de esa sensación de «demasiado rápido» (leído, no medido).

**El problema de verdad es la aceleración**, no solo el principio: 84 s por vecino al empezar, 51 s con 100, 30 s con 200, 16 s con 400 y 12 s desde unos 800.

| | VALOR ACTUAL | VALOR PROPUESTO |
|---|---|---|
| `ritmoLlegada` | min(84, 12 + 72·exp((20−v)/130)) | **min(118, 17 + 101·exp((20−v)/130))** (un 40 % más lento) |
| Segundos por vecino con 20 / 100 / 200 / 400 | 84 / 51 / 30 / 16 | 118 / 72 / 42 / 22 |
| Sin casa (l. 1087) | 90 s fijos | `1,5 × ritmoLlegada(vecinos)`. Si se deja en 90, llegaría antes el que no tiene casa que el que sí |
| Juego cerrado | hasta 8 h de llegadas | como mucho +10 % de vecinos por ausencia; los recursos, igual que hoy |

Vecinos posibles si nunca faltan casas (cálculo directo de la fórmula):

| Vecinos | 14 | 26 | 62 | 114 | 200 | 345 | 850 |
|---|---|---|---|---|---|---|---|
| Minuto hoy | 14 | 31 | 74 | 122 | 176 | 231 | 345 |
| Minuto propuesto | 20 | 43 | 104 | 171 | 247 | 325 | 486 |

**No se puede cambiar solo esa línea.** Medido con el jugador normal (2 semillas, 5 h):

| Prueba | Vecinos a 60 / 120 / 240 min | Era 3 | Hordas que roban entre 60 y 200 min |
|---|---|---|---|
| Hoy | 40 / 79 / 188 | 252 min | 0 de 20 |
| Solo vecinos 40 % más lentos | 29 / 62 / 86 | no llega en 5 h | 8 de 20 |
| Vecinos aún más lentos: min(120, 24+96·exp((20−v)/160)) | 26 / 55 / 67 | no llega | 11 de 20; una partida se queda **atascada en unos 50 vecinos** |
| Paquete recomendado (abajo), con el factor de fuerza aún en 1,15 | 28 / 53 / 120 | 314-327 min | 2 de 16 |

Por qué se atasca: cada soldado cuesta un vecino, las hordas van por reloj y siguen creciendo, y se pierden vecinos más deprisa de lo que llegan.

**Trampa escondida:** `topeOleada` (`fuerzaHorda.ts` l. 7) se calcula con `segundosHasta`, o sea, con el ritmo de llegada. Al frenar a los vecinos, las hordas se hacen **más fuertes** para la misma ciudad:

| Tope de oleada con estos vecinos | 60 | 100 | 200 | 400 |
|---|---|---|---|---|
| Hoy | 7 | 10 | 16 | 21 |
| Vecinos lentos sin tocar nada más | 9 | 14 | 21 | 30 |
| Con las hordas a 1800 / 1080 s | 8 | 11 | 17 | 23 |
| Con el paquete entero (factor 0,9) | 6 | 9 | 14 | 19 |

**PAQUETE RECOMENDADO: hacerlo todo junto o no hacerlo**

| Qué | Archivo | Actual | Propuesto |
|---|---|---|---|
| Llegada de vecinos | `economia.ts` 418 | ver arriba | min(118, 17 + 101·exp((20−v)/130)) |
| Primera horda | `combate.ts` 503 `PRIMERA_HORDA` y `ritmo.ts` fila `hordas` | 1500 s / min 25 | 1800 s / min 30 |
| Entre hordas | `combate.ts` 503 `ENTRE_HORDAS` | 840 s | 1080 s |
| Factor de fuerza | `fuerzaHorda.ts` 7 | 1,15 | 0,9 |
| Vecinos de cada hito | `arbolSaber.ts` 257 `LISTA_HITOS` | ver tabla | hasta 52 vecinos: ×(1 − 0,2·v/52); después: ×(0,72 + 0,08·52/v) |
| Peligros (`ritmo.ts` l. 13-32) | minutos y vecinos | | minutos ×1,15 y vecinos ×0,75, comprobando que el edificio que previene siga llegando antes |

Hitos con el paquete (vecinos y minuto ideal):

| Hito | Hoy | Propuesto |
|---|---|---|
| Cuartel | 12 vec., min 11 | 11 vec., min 14 |
| Torre y farola | 26, min 31 | 23, min 37 |
| Mina y fuente | 62, min 74 | 49, min 84 |
| Bomberos y biblioteca | 73, min 85 | 57, min 96 |
| Comisaría y hospital | 114, min 122 | 86, min 138 |
| Muralla | 135, min 137 | 101, min 156 |
| Embajada (abre la Era 3) | 200, min 176 | 148, min 205 |
| Forja (Era 3) | 345, min 231 | 253, min 281 |
| Era 4 | 850, min 345 | 616, min 418 |
| Era 5 | 1250, min 425 | 904, min 501 |

Hay que subir `VERSION_HITOS` y `VERSION_RITMO` para no estropear partidas empezadas, y repasar `lineaTiempo.test.ts`.
En las simulaciones los peligros se dejaron en sus minutos y vecinos de hoy (menos las hordas): esa fila de la tabla **no está medida**.

Efecto del paquete entero, medido junto con el arreglo de D003 (3 semillas, 7,5 h):
- **Normal:** 28 / 54 / 121 / 345 vecinos a 60 / 120 / 240 / 449 min; Era 3 entre 278 y 333 min; pierde como mucho 2 hordas, todas antes del minuto 200. Es la curva buscada: algún susto al principio y luego se domina.
- **Novato:** 30 / 58 / 110 / 252 vecinos; Era 3 entre 282 y 350 min (hoy casi nunca llega). Dos de cada tres siguen perdiendo casi todas las hordas desde la hora 5: hace falta el nivel fácil (D020).
- **Economía:** hay menos manos, pero también menos bocas: no aparece hambre. Lo que se alarga es la espera de piedra y madera (ver D008).
- **Riesgo:** más ratos vacíos. El jugador normal pasa de 0-3 a 4-11 esperas de más de 5 minutos por partida. Hay que rellenarlos con cosas que hacer, no con más peligros (ver D009).

### D002 · HECHO en 0.99.458 · grave · Poco terreno para construir (U001)

**Qué lo gobierna:** `economia.ts` l. 396 `CASTILLO[].radio`; se comprueba en `main.ts` l. 7828 `dentroTerritorio`.

Medido, jugador normal: parte del círculo ocupada **solo por edificios con su acera y campos**, sin contar castillo, calles, árboles, agua ni desniveles.

| Minuto | 30 | 60 | 120 | 240 | 300 | 360 | 449 |
|---|---|---|---|---|---|---|---|
| Radio | 16 | 18 | 18 | 22 | 24 | 26 | 30 |
| Edificios | 8 | 19 | 35 | 77 | 108 | 150 | 245 |
| Ocupado | 11 % | 16 % | 27 % | 42 % | 47 % | 54 % | 64 % |

Con calles, castillo y terreno malo, por encima del 45-50 % en la práctica ya no cabe nada (opinión). Eso pasa desde la hora 4-5, y antes si hay agua o cuestas.

| Nivel de castillo | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Radio ACTUAL | 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28 | 30 | 32 | 34 | 36 | 38 | 40 | 42 |
| Radio PROPUESTO | 18 | 21 | 24 | 26 | 29 | 32 | 34 | 37 | 39 | 42 | 44 | 47 | 50 | 52 | 55 |

Es un 30 % más de radio y **un 70 % más de superficie** (nivel 1: de 616 a 1.018 casillas; nivel 5: de 1.521 a 2.642). El 64 % ocupado bajaría a un 38 %.

Lo que arrastra (leído, sin medir):
- **Muralla:** el contorno crece un 30 % (nivel 1: de 88 a 113 casillas; empalizada de 6 de madera por casilla, de 528 a 678 de madera). Compensar bajando `COSTE_MURO` (`muros.ts` l. 17) de 6 a 5 de madera y de 8 a 6 de piedra.
- **Torres:** alcance 9 + nivel + mejora de era (`combate.ts` l. 1329). Con radio 18 una torre en el centro ya no cubre el borde. Subir el alcance base de 9 a 11.
- **Bomberos, comisaría y hospital:** su radio es `10 + 2·valor + 1,5·nivel` (`emergencias.ts`, función `radio`). Subir el 10 a 13, o harán falta más edificios de servicio para lo mismo.
- **Hordas:** salen a una distancia que depende del radio, así que avisan igual, pero andan más. No hace falta tocarlo.
- **Partidas hechas:** el radio se guarda en `ciudad.radio`; hay que ponerlo al día al cargar. Mirar que no pise colonias (`radio + 25`), puestos (`radio + 10`) ni vecinos en el mundo compartido (`vecinos.test.ts` usa el radio máximo).
- **Rendimiento:** más ciudad en pantalla. Medir a la vez que U002 (alejar la cámara).

---

## 4. Economía

### D003 · HECHO en 0.99.458 · grave · Los ladrones se llevan más oro que las hordas, y la policía casi no se nota
Medido: con ánimo 100 y comisarías a razón de una por cada 150 vecinos, la delincuencia sube a 78-100 entre las horas 4 y 5 en los perfiles normal, experto y novato (después baja si se siguen construyendo comisarías) y se llevan entre 22.000 y 109.000 de oro por partida. A los 300 min el normal cobra 340 de oro/min y los ladrones le quitan unos 250 al minuto (delincuencia 89, 279 vecinos).
Causa (leído): `emergencias.ts` l. 188 suma **0,8 por cada vecino**, sin tope, y cada punto de policía solo resta 18. Con ánimo 100 y sin policía la delincuencia pasa de 20 desde los 90 vecinos; con 300 vecinos harían falta entre 5 y 7 comisarías que cubrieran bien **todas** las casas (sin contar farolas).

| | ACTUAL | PROPUESTO |
|---|---|---|
| l. 188 | `8 + v·0,8 + (50 − ánimo)·1,2 − 18·policía` | `8 + min(70, v·0,25) + (50 − ánimo)·0,6 − 18·policía` |
| l. 225 robo | `delincuentes·3` oro/min, hasta el 20 % del oro | `delincuentes·1` |
| asalto con delincuencia de 60 o más | 8 % del oro guardado | 4 %, y nunca más de 5 minutos de impuestos |

Medido con el cambio: la delincuencia se queda entre 0 y 23 en el jugador normal. Va **junto con D004**, porque al normal (1 semilla) le quedan 90.900 de oro al final en vez de 52.200.

### D004 · HECHO en 0.99.458 (sueldos, servicios y precio de las eras; sin volver a medir) · grave · Desde la Era 2 sobra oro y no hay en qué gastarlo
Medido, jugador normal, oro guardado (3 semillas): 4.500-4.800 a los 180 min, 6.800-9.400 a los 240, 24.000-43.000 a los 420 y 38.000-52.000 a los 449, **a pesar** de los robos. Lo más caro que se puede pagar en esas eras: 2.500 (Era 4) o 2.400 (castillo 9).
Causa: impuestos de 0,6 por vecino y minuto (`economia.ts` l. 923) sin gastos fijos, y el oro no tiene tope de almacén.

| Propuesta | ACTUAL | PROPUESTO |
|---|---|---|
| Sueldo de soldado (Era 2 en adelante) | 0,3 de comida/min | además 0,5 × era de oro/min |
| Mantenimiento de edificios de servicio | nada | 1 × era de oro/min cada uno |
| Oro de las eras (`ERAS` l. 69-75) | 500 / 1.200 / 2.500 / 5.000 | 500 / 2.500 / 8.000 / 20.000 |
| Lujos (estatuas, fiestas, héroes) | pocos | gastos grandes que den ánimo o fama |

Referencias: Cities: Skylines y Kingdoms and Castles cobran mantenimiento por edificio de servicio; They Are Billions cobra oro continuo por soldado.
Si el oro llega a 0, que baje el ánimo o se vayan soldados poco a poco; nunca una bancarrota sin salida. Sin medir.

### D005 · A MEDIAS en 0.99.458 (botín por rechazar una horda; falta lo del soldado que cuenta como vecino y los edificios dañados) · grave · Defenderse no compensa: el pacífico crece más que nadie
Medido: sin torres ni soldados pierde **las 31 hordas**, y aun así es el perfil con más vecinos: 104 a los 120 min frente a 77 del normal, y 737 al final frente a 681. El que pone el 45 % en el ejército se queda en 325.
Causa: una horda solo se lleva hasta el 35 % de lo guardado (`fuerzaHorda.ts` l. 9 `DEJA = 0.65`), eso se recupera en pocos minutos, mueren pocos vecinos antes de la hora 3 (hasta 45 en una partida) y cada soldado cuesta un vecino para siempre.

| | ACTUAL | PROPUESTO |
|---|---|---|
| Soldado | gasta 1 vecino | sigue contando como vecino con casa y come, pero no trabaja; si muere, se pierde |
| Botín de rechazar una horda | casi nada | 20 + 10 × oleada de oro, y fama |
| Horda perdida sin defensa | −35 % de recursos | igual, y además 1-3 edificios dañados (no destruidos) que hay que reparar |

No subir el robo: castigaría al novato, que ya pierde 24-27 de 31.

### D006 · HECHO en 0.99.458 · media · Con los almacenes llenos no pasa nada
Medido: desde el minuto 210-240 el normal y el experto tienen comida, madera, piedra e hierro al tope muchas veces, esperando a tener los 200 vecinos de la embajada. La subida a la Era 3 (medida entre 241 y 269 min) **no depende de jugar bien**: normal y experto llegan con pocos minutos de diferencia.
- ACTUAL: castillo 6 pide `fundicion, muralla, embajada` (`economia.ts` l. 396); la embajada llega con 200 vecinos.
- PROPUESTO: quitar la embajada de ese requisito y pedirla en el castillo 7. Así manda la fundición (175 vecinos; 130 con el paquete).

### D007 · HECHO en 0.99.458 · media · El experto casi no saca ventaja al normal
Medido: era 2 a los 65-86 min frente a 65-78; vecinos a 449 min, 692 frente a 681. Decidir cuatro veces más rápido no se nota, porque el único límite es la llegada de vecinos.
- PROPUESTO: que el ánimo mueva la llegada. `ritmoLlegada × (1,25 − 0,5·ánimo/100)`: con ánimo 50 queda igual, con 100 llega un 25 % antes y con 30 un 10 % más tarde. Es lo que hacen Kingdoms and Castles y Cities: Skylines.

### D008 · HECHO en 0.99.459 · media · Piedra y madera son el tapón de las dos primeras horas; el latón, el de la Era 3
Medido, normal: de las veces que espera por algo, 76 son piedra, 71 madera, 57 hierro y 51 latón. Entre los minutos 60 y 150 tiene a menudo menos de 150 de madera mientras le sobra comida (1.300, al tope).
- ACTUAL → PROPUESTO: cantera 28 → 32 por minuto; empezar con 300 → 350 de madera y 150 → 200 de piedra (l. 423); almacén 80 madera + 40 piedra → 60 + 30.
- Latón: revisar `latoneria` cuando se cambien los costes de la Era 3; sin propuesta medida.

### D009 · A MEDIAS en 0.99.459 (mejoras más baratas; faltan los encargos cortos) · media · Ratos sin nada que decidir
Medido: en el normal, entre 122 y 130 decisiones acaban en «no hay nada útil que hacer» y unas 190 en «esperar material», de unas 880. Con vecinos más lentos sube.
- PROPUESTO: encargos cortos del pueblo (entregar 100 de madera, limpiar un nido, una ruta de comercio) cada 6-8 min si no hay horda cerca; mejoras de nivel 2 y 3 más baratas (`costeMejora`: 1,8^nivel → 1,6^nivel).

### D010 · HECHO en 0.99.458 · media · Posible oro infinito en el mercado
Leído, sin medir: `ventaMercado` (`tecnologia.ts` l. 163) suma sin tope 0,65 (gremios) + 0,10 (mercaderes) + 0,05 (Torre de los Vientos) + 0,08 (habilidad mercader) + bonos de padres + rama Mercados, y `precioMercado` (`economia.ts` l. 1098) añade 0,15 en la Era 5. Ya son 1,03 sin contar padres ni rama: se vendería **más caro de lo que se compra**.
- PROPUESTO: tope de 0,85 a la suma en `precioMercado`. La oferta y demanda (`ofertaDemanda.ts`) lo frena un poco, pero no se ha comprobado cuánto.

---

## 5. Hordas

### D011 · HECHO en 0.99.458 · grave · Dificultad al revés: al que pierde le mandan más y al que gana le mandan menos
Leído y visto en las medidas: `imperios.ts` l. 258: rechazar una horda baja el poder 4 puntos y al llegar a 55 el enemigo pide tregua; l. 270: saquearte lo sube 3, hasta 140. El normal juega contra hordas de poder 97 → 55 y el novato contra poder 140.

| | ACTUAL | PROPUESTO |
|---|---|---|
| l. 270, te saquean | +3 (máx. 140) | **−10 (mín. 56)**: se van contentos y tardan en volver con fuerza |
| l. 258, los rechazas | −4 | **+2 (máx. 140)** |
| Tregua | a 55 de poder | a las 6 rechazadas seguidas |

Medido sobre el paquete, novato en 3 semillas: de 33 hordas perdidas a 28, de 72. Ayuda **poco por sí solo**; lo que le falta al novato es tener soldados. Hay que cambiar también el texto «pierde fuerza».

### D012 · HECHO en 0.99.459 · grave · Desde la hora 2 las hordas son un paseo para quien se defiende
Medido, normal: desde la hora 5 llegan entre 26 y 64 enemigos (4.100-9.100 de vida en la semilla 1) y caen en 19-37 s, casi siempre con 0-3 bajas (la peor, 16). No pierde ninguna de las 31 hordas en ninguna de las 3 semillas.
Causa: el tamaño lo limita `topeOleada` y la vida solo sube con `1 + 0,04·(fuerza − 5)` y el poder, mientras que las tropas cambian de era.
- PROPUESTO: no más cantidad, sino hordas distintas. A partir de la Era 3, una de cada 4 hordas «grande» (×1,6 de vida, un jefe con nombre y 5 min de aviso) y el resto como hoy. Subir la vida +12 % por era.
- They Are Billions y Rimworld funcionan así: oleadas normales asumibles y una grande anunciada.

### D013 · HECHO en 0.99.459 · media · Salto brusco cuando aparecen los globos y las torres de asedio
Medido: el normal ve de 19 a 26 enemigos hasta el minuto 263 y **62 en el 277**, al cambiar de era. Más adelante alternan 26 y 64. Al novato le pasa antes: de 7 enemigos en el minuto 53-67 a **18 en el 81**, y justo ahí empieza a perder.
Causa (leído): `asedio.ts planAsedio` da un globo por cada 9 atacantes, con 3-6 dentro.
- PROPUESTO: contar a los que van dentro en el tamaño total, con un aumento máximo del 35 % entre una horda y la siguiente.

### D014 · HECHO en 0.99.458 (menos la empalizada como media muralla) · media · Los primeros robos son desproporcionados
Medido: sin defensa, la primera horda quita el 12 %, la segunda del 17 al 31 % y **desde la tercera (minuto 53) siempre el máximo, 35 %**. El robo es del 6 % por enemigo que llega: con 8 ya se alcanza el tope, y la muralla que lo reduce a la mitad no llega hasta los 135 vecinos.
- PROPUESTO: `DEJA` según la oleada: 0,85 en las dos primeras, 0,75 hasta la quinta y 0,65 después. Que la empalizada cerrada cuente como media muralla para el robo.

---

## 6. Enemigos fuera de casa

### D015 · HECHO en 0.99.459 (valores puestos; falta volver a medir los duelos) · grave · Las bandas de la Z3 son imposibles
Medido en duelos (6 por casilla, con equipo del Rey **supuesto** por mí para cada era):

| Era | El Rey solo contra las 5 bandas de la Z3 | Con tropas y el Rey detrás |
|---|---|---|
| 2 | muere en 1-3 s, 0 % | 12 ballesteros: 0 % en las 5 |
| 3 | muere en 1-3 s, 0 % | 25 mosqueteros: 0 % en las 5 |
| 4 | muere en 2-3 s, 0 % | 30 fusileros + 4 tanques: desertores 83 %, ceniza 17 %, el resto 0 % |
| 5 | muere en 2-3 s, 0 % | 8 tanques: 0 % en las 5 |

Parando el 60 % de los golpes aguanta de 3 a 9 s. Además salen **cada 3-6 minutos** (`asaltadores.ts` l. 56) y crecen con tu era (l. 65: +25 % por era), así que mejorar no ayuda. En la Z1 están bien: 100 % de victorias del Rey solo, menos contra el Cabecilla.

| | ACTUAL | PROPUESTO |
|---|---|---|
| `mult` de las bandas Z3 | 1,2 / 1,2 / 1,3 / 1,3 / 1,4 | 0,5 / 0,5 / 0,6 / 0,6 / 0,8 |
| `multEra` Z3 | +25 % por era | +12 % por era |
| `espera` Z3 | 180-360 s | 420-720 s |
| Hueste del señor caído | desde la Era 1 | desde la Era 4 |

Volver a pasar los duelos con estos valores: no están medidos. Objetivo: 60-80 % de victorias con una escolta normal de la era.

### D016 · HECHO en 0.99.459 (falta el aviso de fuerza recomendada en el mapa) · media · Ciudades enemigas: las normales, bien; las capitales del este, imposibles
Medido solo contra la guarnición (sin murallas ni torres enemigas, que lo ponen más difícil), con el Rey detrás:

| Objetivo | Era 3 (20 mosq. + 10 espad.) | Era 4 (30 fusil. + 4 tanq.) | Era 5 (10 tanq. + 20 fusil. + 4 mechas) |
|---|---|---|---|
| Z3 puestos y ciudades, dureza 1 | 83-100 % | 100 % | 100 % |
| Z3 ciudades, dureza 4 | 0-33 % | 0-100 % (la Corona, 0) | 100 % |
| Z3 capitales, dureza 1 | 0 % | 0-83 % | 67-100 % (la Corona, 0) |
| Z3 capitales, dureza 4, sello puesto | 0 % | 0 % | **0 % en las 5** |
| Z4 ciudades, dureza 4 | 0 % | 0 % | 0 % en 3 reinos, 67 % en Escarcha |
| Z4 capitales, dureza 4 | 0 % | 0 % | 0 % en los 4 reinos |

- La progresión de las fáciles es buena. El sello multiplica por 3 sobre una dureza que ya es 2,35: total 7,05 (`reinos.ts` l. 152).
- ACTUAL → PROPUESTO: sello ×3 → ×1,8; dureza +0,45 por nivel → +0,35 (l. 64); en Z4, guarnición doble (`reinosHielo.ts` l. 136) → ×1,5.
- Avisar en el mapa: «Fuerza recomendada: 40 tropas de la Era 5».
- Nota: el ejército de prueba es pequeño para la Era 5; con 80-100 tropas puede cambiar.

---

## 7. Tropas y torres

### D017 · HECHO en 0.99.459 (falta volver a medir y mirar el obús) · grave · Los que disparan ganan a todos los demás por el mismo precio
Medido: mismo gasto (precios del mercado; comida y oro a 1), con un máximo de 60 soldados, contra el mismo grupo enemigo de cada era, sin el Rey. Con ese máximo las tropas baratas salen perjudicadas en las Eras 3 y 4 (el espadachín no llega a gastar su presupuesto); el coracero, sí. Victorias / tropas vivas:

| Presupuesto | Dispara | Cuerpo a cuerpo |
|---|---|---|
| Era 1 (900) | arquero 100 % / 100 %; hondero 100 / 92 | lancero 100 / 54; rodelero 100 / 40 |
| Era 2 (2.200) | ballestero 100 / 100; arponero 100 / 98 | espadachín 100 / 54; alabardero 100 / 53; montero 0 / 0 |
| Era 3 (6.000) | mosquetero 100 / 100; arcabucero 100 / 99 | autómata 100 / 69; guardia real 100 / 52 |
| Era 4 (14.000) | fusilero 100 / 97; infante de línea 100 / 94; tanque 100 / 90 | espadachín 67 / 17; coracero de acero **0 / 0** |

- Dominan: arquero, ballestero, mosquetero, fusilero, patrulla y montura «jinete tirano».
- **No sirven en este duelo** (0 % en la Era 4): coracero de acero, caballero de éter, guardia del rayo, guardia de la aurora, desguazador y ornitóptero. También pierden zapador, ariete, obús e ingeniero, pero su papel es otro y no cuenta.
- El caso del obús (0 % con 11 unidades) puede ser un fallo de comportamiento y no de números: mirarlo.
- PROPUESTO: cuerpo a cuerpo de Era 2 en adelante, +35 % de vida y 30 % menos de daño recibido a distancia; tiradores, −25 % de daño si tienen un enemigo a menos de 1,5 casillas. Coracero de acero 180 → 300 de vida; caballero de éter 220 → 420; guardia del rayo 260 → 480; ornitóptero 90 → 170.

### D018 · HECHO en 0.99.459 (cañón 40; la trampa se queda como está: rearmarla a mano sería un trabajo pesado) · leve · Torres
Leído, por cada 100 de material: a nivel 1 y sin mejoras de era: torre 6,1 de daño/s, trampa 9,2 (en área y sin trabajadores), cañón 2,2 y tesla 5,8 si toca a 3. El cañón compensa algo con más alcance (13 + nivel frente a 9 + nivel). En las partidas medidas las torres más unos pocos soldados bastan.
- PROPUESTO: cañón 26 → 40 de daño. Trampa: que se gaste a los 15 usos y haya que rearmarla.

### Equipo del Rey
Leído: `arsenalRey.ts` va de bronce ×1 a éter ×4,2 y las armas únicas dan +24 a +70 de ataque, frente a los 10 de base. Con +70 el Rey pega 8 veces más que al empezar: puede dejar inútil al ejército. **Sin medir.**

---

## 8. Desgracias: ¿se pueden prevenir y arreglar todas?

Regla del usuario: todas, las dos cosas.

| Desgracia | Se previene | Se arregla en el momento | ¿Cumple? |
|---|---|---|---|
| Incendio | bomberos, cerca | bomberos | Sí, pero ver D019 |
| Delincuencia | comisaría, farolas, ánimo | policía detiene | A medias (D003) |
| Crisis de temporada (5) | un edificio la deja a la mitad | pagar el remedio | Sí |
| Basura y mendigos | vertedero, lavadero, baños / hospicio, templo | lo mismo | Sí, pero 100 vecinos piden 2-3 vertederos |
| Huelga | policía, taberna, teatro | subir el ánimo a 70 | Sí |
| **Sequía y plaga de `calamidades.ts`** | hasta el 90 % | **nada: esperar 4 min** | **No** |
| **Inundación** | hasta el 90 % | **nada: se pierde al instante** | **No** |
| **Peste** | **nada baja la probabilidad del brote** | hospital, herbolario | **No** |

### D019 · HECHO en 0.99.459 (peste y fuego, en la 0.99.458) · grave · Cuatro desgracias incumplen la regla y el fuego llega demasiado fuerte
1. **Peste** (`emergencias.ts` l. 239): sale con más de 25 vecinos, un brote cada 67 min de media, pero el primer remedio (herbolario) llega con 82 y el hospital con 114. PROPUESTO: no antes de tener el herbolario; probabilidad 0,015 × (1 − 0,8·cobertura sanitaria).
2. **Sequía y plaga repetidas**: están en `crisis.ts` y en `calamidades.ts`, y si coinciden se multiplican. PROPUESTO: dejar solo las de `crisis.ts`, que tienen remedio.
3. **Inundación** (`calamidades.ts` l. 34 y siguientes): quita de golpe el 20 % de comida y el 15 % de madera. PROPUESTO: aviso 60 s antes con un botón para poner sacos (50 de madera × era) que la evita.
4. **Fuego**: medido, entre 8 y 60 edificios quemados por partida. En las peores, la mayoría arde de golpe entre los minutos 106 y 180, cuando aún no hay bomberos o no llegan (experto, semilla 1: 36 antes del 180 y ninguno después). Sin bomberos un edificio dura 62 s (l. 208). PROPUESTO: 1,3 → 0,7 (dos minutos); que no empiece hasta 10 minutos después de poder construir bomberos; que el Rey y los vecinos puedan echar cubos (hoy no he encontrado ninguna forma de apagarlo a mano; sin confirmar jugando).
   Aviso: el simulador coloca los edificios muy juntos y pone los bomberos cuando le toca, así que la cifra puede ser mayor que en una partida real.

---

## 9. Niveles de dificultad y curva propuesta

### D020 · HECHO en 0.99.459 · media · Falta un nivel fácil
Leído: `modos.ts` no tiene dificultad. `retos.ts` tiene 6 reglas, y **todas la hacen más difícil**. El novato medido pierde 24-27 de 31 hordas y no tiene a dónde ir.

| Qué toca | Tranquilo | Normal | Difícil |
|---|---|---|---|
| Fuerza de las hordas | ×0,6 | ×1 | ×1,35 |
| Tiempo entre hordas | ×1,4 | ×1 | ×0,85 |
| Máximo que roban | 15 % | 35 % | 45 % |
| Probabilidad de desgracias | ×0,5 | ×1 | ×1,3 |
| Fuego y enfermedad | la mitad de rápidos | ×1 | ×1,2 |
| Daño al Rey | ×0,6 | ×1 | ×1,25 |
| El Rey muere soltero | nunca acaba la partida | como hoy | como hoy |

- Que se elija al fundar y se pueda bajar en cualquier momento. Rimworld y They Are Billions lo hacen con porcentajes parecidos.
- Hacerlo con una sola tabla (`dificultad.ts`) que consulten `combate`, `emergencias`, `crisis` y `calamidades`.
- En el mundo compartido, siempre Normal.

### Curva propuesta (opinión, apoyada en el paquete de D001)

| Rato | Qué debería sentir el jugador | Hordas que debería perder un normal |
|---|---|---|
| 0-30 min | aprender, sin peligro | ninguna |
| 30-90 | primeras hordas pequeñas, se arreglan con 3-6 soldados | 0-1 |
| 90-200 | llegan fuego, crisis y ladrones, de uno en uno y con remedio a mano | 1-2 |
| 200-330 | Era 3: una horda grande anunciada cada hora | 1 de cada 6 |
| 330 en adelante | salir a conquistar la Z3 y la Z4; en casa manda la gestión del oro | 1 de cada 8 |

### D021 · HECHO en 0.99.459 · leve · Se juntan muchas novedades entre los minutos 94 y 170
Leído (`ritmo.ts` l. 13-32): 9 mecánicas nuevas en 76 minutos, una cada 8. PROPUESTO: con el ×1,15 de D001, dejar al menos 12 minutos entre dos seguidas y pasar el Rey Rival de 138 a 175.

---

## 10. Orden recomendado para arreglarlo

1. D001 y D002 juntos (vecinos, hordas, hitos y territorio): es lo que ha pedido el usuario y todo está enganchado.
2. D003 con D004 (ladrones y gasto de oro).
3. D019 (desgracias que incumplen la regla).
4. D015 (bandas de la Z3), que hoy cierran esa zona.
5. D005, D011 y D014 (que defenderse compense y que perder no te hunda).
6. D020 (niveles), D017 (tropas), D012 y D013 (hordas), D016 (capitales).
7. El resto.

## 11. Lo que queda sin medir

- Una partida real con transportistas, cuestas, noches, luna roja, Rey Rival, espías y traiciones. Cuando `01_PARTIDA.md` tenga tiempos reales, compararlos con la tabla del punto 2.
- El territorio ampliado (D002) jugando: distancias, torres, muralla y rendimiento.
- Casi todos los valores propuestos. Medidos solo: vecinos 40 % más lentos, hitos rebajados, hordas a 30/18 min, factor 0,9, poder al revés y fórmula de delincuencia.
- Barcos piratas y armadas, jefes de mar, dragón, kraken y leviatán.
- Z5, fortalezas de los clanes y asedio final del Rey Saurio.
- Asaltos con murallas y torres enemigas.
- El equipo real del Rey por era, sus pociones, habilidades y esquiva.
- Cuánto tarda en amortizarse cada edificio, y si pagar soldados con el oro que sobra (`precioContrato`, `combate.ts` l. 1533) rompe la partida.
- Si perder población en cadena acaba en fin de partida (la paciencia baja 10 puntos por minuto con menos de la mitad del máximo de vecinos).
- Las Eras 4 y 5 completas: ningún jugador simulado pasó de la Era 4 en 7,5 horas.
