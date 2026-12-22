import { defineConfig } from 'vite';
export default defineConfig({ base: './', server: { watch: { ignored: ['**/e2e-out/**'] } } });
