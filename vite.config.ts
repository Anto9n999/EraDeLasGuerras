import { defineConfig } from 'vite';
// dos páginas: el juego de siempre (index.html) y el juego 3D (3d.html)
export default defineConfig({ base: './', build: { rollupOptions: { input: { main: 'index.html', tres: '3d.html' } } }, server: { watch: { ignored: ['**/e2e-out/**'] } } });
