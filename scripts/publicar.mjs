// Publica el juego en GitHub Pages (gratis): compila y sube SOLO la carpeta dist/ a la rama gh-pages
// del repositorio indicado. El código fuente no se sube.
// Uso: node scripts/publicar.mjs https://github.com/<usuario>/<repo>.git
// La primera vez, Git Credential Manager (o gh) gestiona el inicio de sesión en GitHub.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const repo = process.argv[2];
if (!repo) {
  console.error('Falta la URL del repositorio: node scripts/publicar.mjs https://github.com/<usuario>/<repo>.git');
  process.exit(1);
}

const run = (cmd, args, cwd = process.cwd()) => {
  // Solo npm necesita shell en Windows (es un .cmd); git va sin shell para no partir los argumentos.
  const r = spawnSync(cmd, args, { cwd, stdio: 'inherit', shell: cmd === 'npm' && process.platform === 'win32' });
  if (r.status !== 0) {
    console.error(`Falló: ${cmd} ${args.join(' ')}`);
    process.exit(1);
  }
};

run('npm', ['run', 'build']);
const dir = mkdtempSync(join(tmpdir(), 'era-pages-'));
try {
  cpSync('dist', dir, { recursive: true });
  writeFileSync(join(dir, '.nojekyll'), ''); // GitHub Pages: servir tal cual
  run('git', ['init', '-q', '-b', 'gh-pages'], dir);
  run('git', ['add', '-A'], dir);
  const who = (k) => spawnSync('git', ['config', k], { encoding: 'utf8' }).stdout.trim();
  run('git', ['-c', `user.name=${who('user.name') || 'Propietario'}`, '-c', `user.email=${who('user.email') || 'propietario@users.noreply.github.com'}`, 'commit', '-q', '-m', `Publicación ${new Date().toISOString()}`], dir);
  run('git', ['push', '--force', repo, 'gh-pages'], dir);
  console.log('\nPublicado en la rama gh-pages. Si es la primera vez: GitHub → Settings → Pages → Branch: gh-pages / (root).');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
