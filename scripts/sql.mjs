// Aplica un .sql al proyecto de Supabase con la Management API (token sbp_ en %LOCALAPPDATA%\ce-tools\sbp.txt).
// Uso: node scripts/sql.mjs supabase/archivo.sql     ·   node scripts/sql.mjs -e "select 1"
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const REF = 'lnhuvgfnlydddorzuvzm';
const token = process.env.SUPABASE_TOKEN?.trim() || readFileSync(join(process.env.LOCALAPPDATA ?? '', 'ce-tools', 'sbp.txt'), 'utf8').trim();
const q = process.argv[2] === '-e' ? process.argv[3] : readFileSync(process.argv[2], 'utf8');
const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: q }),
});
console.log(r.status, (await r.text()).slice(0, 2000));
if (!r.ok) process.exit(1);
