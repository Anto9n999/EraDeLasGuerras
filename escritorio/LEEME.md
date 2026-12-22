# Versión de PC

- `principal.cjs`: la ventana (Electron). Usa la gráfica potente, sirve el juego desde el disco con la dirección `era://juego/` y, al abrir, baja de la web solo los archivos que han cambiado (`archivos.json`, lo crea `scripts/archivos.mjs` en cada `npm run build`).
- `puente.cjs`: lo que el juego puede pedir a la ventana (`window.escritorio`: salir, pantalla completa).
- El `.exe` lo compila GitHub (`.github/workflows/escritorio.yml`) cuando cambia esta carpeta, y queda en la página de descargas (release `pc`). Las versiones normales del juego NO necesitan un `.exe` nuevo.
- Probar aquí: `npm install` y `npx electron . --no-sandbox --sin-actualizar --prueba=foto.png` (con `xvfb-run` en la nube).
