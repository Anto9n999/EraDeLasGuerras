# Z5 — desierto nevado del sur y sus cuevas (diseño aprobado por el usuario; etapa 1 hecha en v0.99.305)

## Diseño (palabras del usuario, resumido)
- Al SUR de la Z1, muy lejos (más que la Z4). Arriba: bioma aún más helado que la Z4, un desierto nevado.
- Protegida por hielo grueso: el primer rompehielos (el de la Z4) NO lo rompe; hace falta un rompehielos pesado. Turbulencias aéreas como en la Z4.
- Superficie: se puede construir, pero cada poco sale una ventisca que lo destruye todo.
- Bocas de cueva: solo se abren con bombas, hechas con materiales nuevos de la Z4. Las cuevas se enlazan y llevan a grandes cavernas construibles.
- 20 biomas subterráneos, cada uno con monstruos, animales y vegetación.
- Minerales de las otras zonas (sin petróleo) están dentro; 100 minerales exclusivos para amuletos (estadísticas) y grandes estatuas (producción y bonos). Nada se teletransporta.

## Hecho (etapa 1, datos y reglas, con tests): `src/juego/z5.ts`
- 20 biomas (nombre, colores, luz, calor, vegetación, animales, monstruos), 100 minerales (5 por bioma, rareza 1-5, estadística).
- Bombas (materiales Z4: salitre, azufre, resina de hielo, cristal polar), abrir cuevas, rompehielos pesado (nivel 2), ventisca (fases y destrucción).
- Amuletos (máx. 6, bono por rareza) y 40 estatuas (minerales de rareza 4-5).

## Hecho (etapa 2, v0.99.306): región sur de superficie
- `mundo.ts`: SUR, Y_MAX, BANQUISA_SUR, `continenteSur`, `biomaSur`, tipos HIELO_GRUESO y DESIERTO_NEVADO. Fuera: x<0 en el sur es mar.
- Rompehielos pesado en el panel del Puerto; frío y turbulencias al sur; los generadores del mundo viejo no entran (test).

## Hecho (etapa 3, v0.99.307): bombas
- Las bombas usan materiales que YA dan las colonias del norte (petróleo, antracita azul, gas de las grietas, hierro meteórico). Edificio Fábrica de bombas, bocas de cueva selladas en la superficie del sur, abrirlas con E.

## Hecho (etapa 4, v0.99.308): capa subterránea
- Zona del mundo bajo el sur (y de Y_SUP a Y_MAX, x de 0 a 1600), generada en `mundo/subterraneo.ts`. Se baja por las bocas abiertas y se sube por la escalera de cada sala de entrada.

## PENDIENTE (etapas siguientes)
4b. Criaturas (monstruos y animales), plantas y minerales de los 20 biomas; colonia y edificios en las grandes cavernas (suelo llano); luz de cristales/lava; dibujo de columnas/estalactitas.
3b. Ventisca real en superficie (destruye lo construido); fauna y flora de superficie del desierto nevado.
4. Capa subterránea: generación de galerías, enlaces, cavernas construibles, entrada/salida del Rey.
5. Sprites de fauna, monstruos y vegetación de los 20 biomas (con el estándar de animar.ts).
6. Minerales en el juego (minado), amuletos y estatuas con edificio y menú, bonos aplicados.

- v0.99.309 HECHO: criaturas y plantas de los 20 biomas (`vidaZ5.ts`). Pendiente: minerales/amuletos/estatuas, colonia en cavernas, ventisca real, fauna de la superficie.
- PEDIDO del usuario (pendiente): las cuevas y la superficie de la Z5 deben tener relieve (alturas, desniveles, paredes y estalactitas), no todo plano.
- v0.99.310 HECHO: relieve en cavernas (nivelSubt). Falta: dibujo de paredes/estalactitas y luz mas clara para ver los desniveles.
- v0.99.311 HECHO: memoria de cuevas recorridas (negro hasta pasar). Pendiente: mostrarlo tambien en el mapa/minimapa.
- v0.99.312 HECHO: filones y minería (E). Siguiente: taller de amuletos y estatuas con sus bonos aplicados.
- v0.99.313 HECHO: taller de amuletos y estatuas con bonos aplicados. Pendiente: suerte (no aplicada), colonia en cavernas, ventisca real, fauna superficie, mapa de lo explorado.
- v0.99.314 HECHO: ventisca real del sur que arrasa la superficie. Pendiente: colonia en cavernas, fauna superficie, mapa de lo explorado, suerte.
- v0.99.315 HECHO: colonias bajo tierra (regla en motivoNoColocar). Falta probarlo fundando una de verdad. Pendiente: fauna superficie, mapa de lo explorado, suerte.
- v0.99.316 HECHO: fauna y flora de la superficie. Pendiente: mapa de lo explorado, suerte, probar colonia subterranea, paredes/estalactitas.
- v0.99.317 HECHO: minimapa con memoria de cuevas. Pendiente: suerte, probar colonia subterranea, paredes/estalactitas, luz en cristales.
- Colonia subterranea PROBADA en el navegador (v0.99.317+).
- v0.99.318 HECHO: suerte aplicada. Pendiente: paredes/estalactitas, luz de cristales/lava, saberes de la Z5 en el arbol, Z5 en el libro del mundo.
- v0.99.322 HECHO: luz de cristales raros y lava; panel del taller probado. Pendiente opcional: estalactitas/paredes con mas detalle, saberes de la Z5 en el arbol, Z5 en el libro del mundo.
- v0.99.323: armas (8 + 4 armaduras) y 5 vehículos de mina con módulo Galería de minas (armasZ5.ts).
- v0.99.324: produccion por bioma en cuevas (solo setas) y temperatura extrema en hielo/fundicion/corazon.
- v0.99.325: libro del mundo con minerales Z5, estalactitas/estalagmitas; saberes ya automaticos. Z5 completa salvo sonidos propios.
- v0.99.326: cuevas rehechas como paisaje de superficie (rios, lagos, relieve, tuneles estrechos, mas luz).
- v0.99.327: camaras pequeñas con biomas al azar y repetidos; Gran Imperio Topo (capital central + 15 pueblos fortin en 3 anillos que cierran el paso), tropas topo y conquista.
- v0.99.328: Imperio Topo: tributo y tregua (E junto a sus murallas), patrullas, sonidos propios, casas de montículo, capital mas asequible.
- v0.99.329: el Imperio Topo asalta las colonias bajo tierra (aviso, saqueo, fortaleza colonial), se ven venir y el panel lo avisa; la tregua lo para.
- v0.99.330: probado fundar colonias en las cuevas nuevas; incursiones topo mas suaves; lo explorado con otro mapa se olvida. Z5 completa.
- v0.99.331: sonidos de los vehículos de mina (vagoneta, taladro, araña, oruga, coloso): ataque y motor propios.
- v0.99.332: princesa arcana Aelira (liberada al vencer al emperador topo), prado de los unicornios y glaciar de cristal rosa en el extremo sur de la superficie.
- v0.99.334: Pozo de mina: montacargas entre la ciudad y las colonias de las cuevas, +30 % de producción en la colonia unida.

## v0.99.403: las cuevas en 3D
Los 20 biomas, las paredes en terrazas, la lava, los filones, las salidas y la vista de lejos ya son 3D (con la vista 3D activada). Detalle en el LEEME, «CUEVAS DE LA Z5 EN 3D».
