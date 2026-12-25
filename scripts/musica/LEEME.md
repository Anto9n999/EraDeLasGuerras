# Música propia (24-12-2026)
Petición del usuario: la música encajaba más, pero sonaba disonante. Causas medidas: seis piezas ajenas que cambiaban mucho de tono (retiradas) y las notas
de menús y premios, siempre en do, sonando encima de piezas en otros tonos (ahora siguen a la pieza: `TONO` en `src/juego/musica.ts`).
- Grabaciones: VSCO 2 Community Edition (CC0, https://github.com/sgossner/VSCO-2-CE). En el PC: `D:\Creativicioneta\Musica_Era\muestras\<instrumento>`; `afina.py` mide la afinación de cada una y escribe `afinacion.json`.
- Python: el de Blender 5.2 (trae numpy). Partitura sin sonido y recuento de choques: `python componer.py D:/Creativicioneta/Musica_Era - todas`.
  Tocar: `python componer.py D:/Creativicioneta/Musica_Era CARPETA_WAV clave`.
- A mp3: `ffmpeg -i x.wav -af "bass=g=4:f=170:w=0.7,treble=g=-7:f=2600:w=0.6,volume=-3dB,alimiter=limit=0.89" -b:a 128k era-x.mp3`; medir LUFS (`ebur128`) y apuntarlo en `FUERTE`, y el tono en `TONO`.
- Reglas: notas largas o en tiempo fuerte, solo del acorde; las de paso entran y salen por grado; ninguna roza a un semitono más de una corchea; motivo que vuelve; acompañamiento con el mínimo movimiento.
- Pieza nueva: una línea en `P` (tono, modo, compás, velocidad, semilla, instrumentos). Si no gusta una, basta cambiar la semilla `s`.

# Canciones (25-12-2026): primero la letra, luego la música
Petición del usuario: las `era-*` se quedan, pero se parecen demasiado; quiere piezas con más chispa y variadas de estilo, algunas en latín (el idioma) y otras de
vapor y engranajes, y que el máximo de música sea propia. Las `cancion-*` NO usan `componer.py` ni su molde: cada una se escribe a mano en `canciones/<clave>.py`.
1. **Letra**: título, quién la canta y dónde; estrofas, estribillo y puente con rima y metro. En latín eclesiástico, original, con la traducción al lado. Acento: penúltima
   larga = tónica; si es breve, la antepenúltima. Las tónicas llevan `*` y la sinalefa `_`.
2. **Melodía**: `Seccion(C, [(letra en sílabas, notas), ...], acordes)`. Una nota por sílaba (`~` la alarga); el programa se para si sobran o faltan notas o si una barra no cuadra.
3. **Arreglo**: `canta` (un instrumento canta la letra), `linea` (contracanto), `bajo`, `rasgueo`, `arpegio`, `colchon`, `ritmo` (rejilla `X x o .`), `tiempo`, `crece`; `gracia` = balanceo del compás.
4. **Revisar** sin sonido: `python3 cantar.py revisa` (tónicas en su sitio, saltos, registro, notas fuera del acorde, choques, huecos). Letra con notas: `cantar.py letra clave`.
5. **Tocar**: clonar VSCO 2 CE (rama principal, sin historial), `python3 banco.py VSCO indice.json` (una vez, 30 s) y `python3 cantar.py toca VSCO indice.json CARPETA clave` (1-3 min).
   Solo hace falta numpy; `ffmpeg` para medir y pasar a mp3.
6. **Medir**, porque no se puede oír: `medir.py sonido`, `equilibrio` (la melodía debe quedar por encima de todo lo demás en casi todas las secciones), `parecido`, `dibujo`.
7. **Publicar**: `python3 cantar.py mp3 CARPETA ../../public/musica clave`; apuntar lo que diga en `FUERTE` y `TONO`, ponerla en su momento (`CALMA_ERA`, `BATALLA`, `MAR`, `FIESTA`, `ESCENAS`) y en `SALA`.
- No cambiar de tono dentro de una pieza (las notas de los menús siguen a `TONO`).
- Máquinas (síntesis en `orquesta.py`): `piston` (bombo), `escape`/`escape_l` (platos y caja), `engrane_a`/`engrane_b` (semicorcheas), `muelle`, `vapor`; afinadas: `tubo`, `yunquet`, `caliope`.
- No repetir combinación:

| Clave | Compás | Negra (o pulso) | Modo | Protagonistas | Ánimo |
|---|---|---|---|---|---|
| taberna | 6/8 | 110 | re mixolidio | violín, acordeón, flautín, laúd | baile de taberna |
| marcha | 4/4 | 122 | do menor / mi bemol mayor | trompeta, trombón, trompa, caja | marcha de guerra |
| forja | 7/8 | 131 | mi dórico | marimba, xilófono, fagot, yunques | taller |
| tren | 2/4 | 54 a 144 | si bemol lidio | calíope, clarinete, tubos, pistones | tren que arranca y frena |
| puerto | 4/4 con clave | 178 | la menor / do mayor | flauta, trompeta, piano, congas | baile de muelle |
| horda | 5/4 | 150 | re frigio | trombones, chelos, tambores, violín | tensión |
| boda | 3/4 | 172 | sol mayor / mi menor | violines, oboe, clarinete, arpa y campanillas | vals de boda |

Aún con música ajena y sin canción propia: `corte` (castillos y bodas de historia), `lamento` (templos, criptas, finales tristes), `noche` (mazmorras), `mercado` (almacenes) y las de historias.
