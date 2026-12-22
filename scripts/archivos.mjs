// Lista de archivos del juego compilado con su huella: la versión de escritorio la lee para bajar solo lo que cambia.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..'), d = join(raiz, 'dist'), archivos = {};
for (const f of readdirSync(d, { recursive: true, withFileTypes: true })) { if (!f.isFile() || f.name === 'archivos.json') continue; const p = join(f.parentPath, f.name), b = readFileSync(p); archivos[p.slice(d.length + 1).replaceAll('\\', '/')] = { h: createHash('sha256').update(b).digest('hex'), t: b.length }; }
writeFileSync(join(d, 'archivos.json'), JSON.stringify({ version: JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')).version, archivos })); console.log(`archivos.json: ${Object.keys(archivos).length} archivos`);
