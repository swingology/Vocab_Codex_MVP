/**
 * build_html.js — T-05
 * Injects all word_bank/*.json files + morphemes.json as <script type="application/json">
 * blocks into SAT_CODEX_template.html → writes SAT_CODEX.html.
 *
 * Usage: node build/build_html.js [--template PATH] [--out PATH]
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const WORD_BANK_DIR = path.join(ROOT, 'word_bank');

const args = process.argv.slice(2);
const tplIdx = args.indexOf('--template');
const outIdx = args.indexOf('--out');
const TEMPLATE_PATH = tplIdx !== -1 ? args[tplIdx + 1] : path.join(ROOT, 'SAT_CODEX_template.html');
const OUT_PATH = outIdx !== -1 ? args[outIdx + 1] : path.join(ROOT, 'SAT_CODEX.html');

// Escape </script> in JSON to prevent early script tag close
function safeJSON(obj) {
  return JSON.stringify(obj, null, 0).replace(/<\/script>/gi, '<\\/script>');
}

if (!existsSync(TEMPLATE_PATH)) {
  console.error(`[ERROR] Template not found: ${TEMPLATE_PATH}`);
  process.exit(1);
}

let html = readFileSync(TEMPLATE_PATH, 'utf8');

// Build bank blocks — sorted by filename for deterministic output
const bankFiles = readdirSync(WORD_BANK_DIR)
  .filter(f => f.startsWith('bank-') && f.endsWith('.json'))
  .sort();

const blocks = [];

for (const file of bankFiles) {
  const id = file.replace(/\.json$/, ''); // e.g. bank-WW07
  const data = JSON.parse(readFileSync(path.join(WORD_BANK_DIR, file), 'utf8'));
  blocks.push(`<script type="application/json" id="${id}">${safeJSON(data)}</script>`);
  console.log(`Injecting ${file} (${data.length} words)`);
}

// Morpheme block
const morphemePath = path.join(WORD_BANK_DIR, 'morphemes.json');
if (existsSync(morphemePath)) {
  const morphemes = JSON.parse(readFileSync(morphemePath, 'utf8'));
  blocks.push(`<script type="application/json" id="morphemes">${safeJSON(morphemes)}</script>`);
  console.log(`Injecting morphemes.json (${morphemes.length} entries)`);
} else {
  console.warn('[WARN] morphemes.json not found — etymology module will be empty');
  blocks.push(`<script type="application/json" id="morphemes">[]</script>`);
}

const injection = blocks.join('\n');

if (!html.includes('<!-- WORD_BANK_DATA -->')) {
  console.error('[ERROR] Template missing <!-- WORD_BANK_DATA --> placeholder');
  process.exit(1);
}

html = html.replace('<!-- WORD_BANK_DATA -->', injection);

writeFileSync(OUT_PATH, html, 'utf8');
console.log(`\nWrote ${OUT_PATH} (${(html.length / 1024).toFixed(0)} KB)`);
