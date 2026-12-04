import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');

function loadEnvFile() {
  const file = path.join(root, '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in process.env) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
function copyTree(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', '.git', 'dist', 'database', 'scripts'].includes(entry.name)) continue;
      copyTree(from, to);
    } else {
      if (entry.name === 'config.js' || entry.name === 'tailwind-input.css' || entry.name === '.DS_Store') continue;
      if (entry.name.endsWith('.map') || entry.name.endsWith('.log')) continue;
      fs.copyFileSync(from, to);
    }
  }
}
function fail(message) { console.error(`\nBUILD ERROR: ${message}\n`); process.exit(1); }

loadEnvFile();
const url = (process.env.SUPABASE_URL || '').trim();
const key = (process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || '').trim();
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)) {
  fail('SUPABASE_URL wajib diisi dengan URL Project Supabase HTTPS yang valid.');
}
if (!key || /service[_-]?role|sb_secret/i.test(key)) {
  fail('SUPABASE_ANON_KEY harus berupa anon/publishable key. Jangan gunakan service_role atau secret key.');
}
// If a legacy JWT anon key is used, reject JWTs whose role is not anon.
if (key.split('.').length === 3) {
  try {
    const payload = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8'));
    if (payload.role && payload.role !== 'anon') fail('JWT key bukan ber-role anon. Jangan gunakan service_role key di frontend.');
  } catch (e) {
    if (String(e.message).includes('BUILD ERROR')) throw e;
    fail('Format JWT Supabase tidak valid. Gunakan anon/publishable key dari Dashboard.');
  }
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  const from = path.join(root, entry.name);
  const to = path.join(out, entry.name);
  if (entry.isDirectory()) {
    if (['node_modules', '.git', 'dist', 'database', 'scripts'].includes(entry.name)) continue;
    copyTree(from, to);
  } else {
    if (!entry.name.endsWith('.html')) continue;
    fs.copyFileSync(from, to);
  }
}
const jsDir = path.join(out, 'assets', 'js');
fs.mkdirSync(jsDir, { recursive: true });
fs.writeFileSync(path.join(jsDir, 'config.js'), `/* Generated at build time from Vercel Environment Variables. Public browser key only. */\nwindow.OUR_JOURNEY_CONFIG = ${JSON.stringify({ SUPABASE_URL: url.replace(/\/$/, ''), SUPABASE_ANON_KEY: key, DEMO_MODE: false }, null, 2)};\n`);
const tailwindCli = path.join(root, 'node_modules', 'tailwindcss', 'lib', 'cli.js');
if (!fs.existsSync(tailwindCli)) fail('Tailwind belum terpasang. Jalankan npm install sebelum npm run build.');
execFileSync(process.execPath, [tailwindCli, '-c', path.join(root, 'tailwind.config.cjs'), '-i', path.join(root, 'assets/css/tailwind-input.css'), '-o', path.join(out, 'assets/css/tailwind.css'), '--minify'], { cwd: root, stdio: 'inherit' });
console.log(`\nBuild selesai: ${out}`);
console.log('Catatan: anon/publishable key memang tersedia di browser. Keamanan data tetap wajib ditegakkan dengan RLS dan pengujian akses Supabase.');
