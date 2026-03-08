/**
 * validate_schema.js — T-05b
 * Release gate: validates every word object in every word_bank/bank-*.json.
 * Exit 0 = clean. Exit 1 = violations found.
 */

import { readFileSync, readdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORD_BANK_DIR = path.join(__dirname, '..', 'word_bank');

const VALID_POS = new Set(['n', 'v', 'adj', 'adv', 'conj', 'prep', 'pron']);
const VALID_TAGS = new Set([
  'negation','movement','speech','knowledge','good-bad','feeling',
  'time','size','life-body','light','together-apart','law-power','states','actions'
]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PREFIX_RE = /-$/;
const SUFFIX_RE = /^-/;
const ROOT_RE = /^[A-Z0-9,/ ]+$/;

let failures = 0;
let totalWords = 0;
const allIds = new Map(); // id → file it first appeared in

function fail(slug, field, reason) {
  console.log(`[FAIL] ${slug}: ${field} — ${reason}`);
  failures++;
}

const bankFiles = readdirSync(WORD_BANK_DIR).filter(f => f.startsWith('bank-') && f.endsWith('.json'));

for (const file of bankFiles) {
  const filePath = path.join(WORD_BANK_DIR, file);
  let words;
  try {
    words = JSON.parse(readFileSync(filePath, 'utf8'));
  } catch (e) {
    console.log(`[FAIL] ${file}: parse error — ${e.message}`);
    failures++;
    continue;
  }

  for (const w of words) {
    totalWords++;
    const slug = w.slug || w.word || '(unknown)';

    // id
    if (!w.id) { fail(slug, 'id', 'missing'); continue; }
    if (!UUID_RE.test(w.id)) fail(slug, 'id', `invalid UUID format: ${w.id}`);
    if (allIds.has(w.id)) fail(slug, 'id', `duplicate UUID also in ${allIds.get(w.id)}`);
    else allIds.set(w.id, file);

    // required non-empty fields
    for (const field of ['slug', 'word', 'definition', 'source']) {
      if (!w[field] || String(w[field]).trim() === '') fail(slug, field, 'required but empty');
    }

    // pos — allowed to be null (un-enriched), but if present must be valid
    if (w.pos !== null && w.pos !== undefined && !VALID_POS.has(w.pos)) {
      fail(slug, 'pos', `invalid value "${w.pos}"`);
    }

    // tags
    if (!Array.isArray(w.tags)) {
      fail(slug, 'tags', 'must be array');
    } else {
      for (const tag of w.tags) {
        if (!VALID_TAGS.has(tag)) fail(slug, 'tags', `invalid slug "${tag}"`);
      }
    }

    // difficulty — allowed to be null, but if present must be 1/2/3
    if (w.difficulty !== null && w.difficulty !== undefined && ![1,2,3].includes(w.difficulty)) {
      fail(slug, 'difficulty', `must be 1, 2, or 3; got ${w.difficulty}`);
    }

    // is_derived
    if (typeof w.is_derived !== 'boolean') fail(slug, 'is_derived', 'must be boolean');

    // morpheme_breakdown — null is fine (un-enriched), otherwise validate
    if (w.morpheme_breakdown !== null && w.morpheme_breakdown !== undefined) {
      const mb = w.morpheme_breakdown;
      if (!Array.isArray(mb.parts)) {
        fail(slug, 'morpheme_breakdown.parts', 'must be array');
      } else {
        for (const part of mb.parts) {
          if (!['prefix','root','suffix'].includes(part.type)) {
            fail(slug, 'morpheme_breakdown.parts[].type', `invalid: "${part.type}"`);
          }
          const a = part.affix || '';
          if (part.type === 'prefix' && !PREFIX_RE.test(a)) {
            fail(slug, 'morpheme_breakdown.parts[].affix', `prefix must end with hyphen: "${a}"`);
          }
          if (part.type === 'root' && !ROOT_RE.test(a)) {
            fail(slug, 'morpheme_breakdown.parts[].affix', `root must be ALL CAPS: "${a}"`);
          }
          if (part.type === 'suffix' && !SUFFIX_RE.test(a)) {
            fail(slug, 'morpheme_breakdown.parts[].affix', `suffix must start with hyphen: "${a}"`);
          }
        }
      }
    }
  }
}

console.log(`\nValidated ${totalWords} words across ${bankFiles.length} file(s).`);
if (failures === 0) {
  console.log('✓ All checks passed.');
  process.exit(0);
} else {
  console.log(`✗ ${failures} violation(s) found.`);
  process.exit(1);
}
