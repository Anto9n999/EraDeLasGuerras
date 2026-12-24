# Música propia (24-12-2026)
Petición del usuario: la música encajaba más, pero sonaba disonante. Causas medidas: seis piezas ajenas que cambiaban mucho de tono (retiradas) y las notas
de menús y premios, siempre en do, sonando encima de piezas en otros tonos (ahora siguen a la pieza: `TONO` en `src/juego/musica.ts`).
- Grabaciones: VSCO 2 Community Edition (CC0, https://github.com/sgossner/VSCO-2-CE). En el PC: `D:\Creativicioneta\Musica_Era\muestras\<instrumento>`; `afina.py` mide la afinación de cada una y escribe `afinacion.json`.
- Python: el de Blender 5.2 (trae numpy). Partitura sin sonido y recuento de choques: `python componer.py D:/Creativicioneta/Musica_Era - todas`.
  Tocar: `python componer.py D:/Creativicioneta/Musica_Era CARPETA_WAV clave`.
- A mp3: `ffmpeg -i x.wav -af "bass=g=4:f=170:w=0.7,treble=g=-7:f=2600:w=0.6,volume=-3dB,alimiter=limit=0.89" -b:a 128k era-x.mp3`; medir LUFS (`ebur128`) y apuntarlo en `FUERTE`, y el tono en `TONO`.
- Reglas: notas largas o en tiempo fuerte, solo del acorde; las de paso entran y salen por grado; ninguna roza a un semitono más de una corchea; motivo que vuelve; acompañamiento con el mínimo movimiento.
- Pieza nueva: una línea en `P` (tono, modo, compás, velocidad, semilla, instrumentos). Si no gusta una, basta cambiar la semilla `s`.
