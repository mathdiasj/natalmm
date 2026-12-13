import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const requiredFiles = [
  'index.html',
  'styles.css',
  'app.js',
  'manifest.json',
  'sw.js',
  'netlify.toml',
  'netlify/functions/state.mjs'
];

for (const rel of requiredFiles) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    console.error(`Build falhou: arquivo obrigatorio ausente -> ${rel}`);
    process.exit(1);
  }
}

// Valida JSON do manifest.json
JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));

// Valida sintaxe JS do frontend, service worker e Netlify Function
for (const jsFile of ['app.js', 'sw.js', 'netlify/functions/state.mjs']) {
  execFileSync(process.execPath, ['--check', path.join(root, jsFile)], { stdio: 'inherit' });
}

console.log('Build Natal M&M concluido com sucesso! Todos os assets, PWA e funcoes Neon estao validos.');
