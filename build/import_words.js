/**
 * import_words.js — T-03
 * Converts WW_combined.csv → word_bank/bank-{SOURCE}.json
 * MVP mode: CSV parsing + UUID generation only, no LLM enrichment.
 * LLM enrichment can be run later with --enrich-only flag.
 *
 * CLI flags:
 *   --input FILE      alternate CSV path (default: WW_combined.csv)
 *   --dry-run         log to console, do not write files
 *   --enrich-only     re-enrich existing bank-*.json (requires ANTHROPIC_API_KEY)
 *   --resume          skip already-processed words using checkpoint
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { createRequire } from 'module';
import { v5 as uuidv5 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { parse } = require('csv-parse/sync');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const WORD_BANK_DIR = path.join(ROOT, 'word_bank');
const CHECKPOINT_FILE = path.join(WORD_BANK_DIR, '.import_progress.json');

// Deterministic UUID v5 namespace — must never change
const NAMESPACE_UUID = '1b671a64-40d5-491e-99b0-da01ff1f3341';

const VALID_POS = new Set(['n', 'v', 'adj', 'adv', 'conj', 'prep', 'pron']);
const VALID_TAGS = new Set([
  'negation','movement','speech','knowledge','good-bad','feeling',
  'time','size','life-body','light','together-apart','law-power','states','actions'
]);

// Parse CLI args
const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const RESUME = args.includes('--resume');
const inputIdx = args.indexOf('--input');
const CSV_PATH = inputIdx !== -1 ? args[inputIdx + 1] : path.join(ROOT, 'WW_combined.csv');

// POS normalization map
function normalizePos(raw) {
  if (!raw) return null;
  const s = raw.trim().toLowerCase().replace(/[.\s]+$/, '');
  const map = {
    'n': 'n', 'noun': 'n',
    'v': 'v', 'verb': 'v',
    'adj': 'adj', 'adjective': 'adj',
    'adv': 'adv', 'adverb': 'adv',
    'conj': 'conj', 'conjunction': 'conj',
    'prep': 'prep', 'preposition': 'prep',
    'pron': 'pron', 'pronoun': 'pron',
  };
  return map[s] || null;
}

function makeId(source, word, pos) {
  return uuidv5(`${source}${word.toLowerCase()}${pos || ''}`, NAMESPACE_UUID);
}

function trim(s) { return (s || '').trim(); }

function loadCheckpoint() {
  if (!RESUME || !existsSync(CHECKPOINT_FILE)) return new Set();
  try {
    const data = JSON.parse(readFileSync(CHECKPOINT_FILE, 'utf8'));
    return new Set(data.completed || []);
  } catch { return new Set(); }
}

function saveCheckpoint(completed) {
  if (DRY_RUN) return;
  writeFileSync(CHECKPOINT_FILE, JSON.stringify({ completed: [...completed], completed_count: completed.size }, null, 2));
}

function parseCSV(csvPath) {
  const raw = readFileSync(csvPath, 'utf8');
  return parse(raw, { columns: true, skip_empty_lines: true, relax_quotes: true, trim: true });
}

function processRows(rows) {
  // Groups rows by source, applying row classification rules from PRD §6.3
  const lessonMap = new Map(); // source → Map<id, entry>
  let currentHeadword = null;   // { source, slug, word }
  let currentPosMap = null;     // Map<pos, entry>

  for (const row of rows) {
    const source = trim(row['Source']);
    const id = trim(row['ID']);
    const wordRaw = trim(row['Word']);
    const posRaw = row['Part of Speech'] || row['pos'] || '';
    const def = trim(row['Definition']);
    const example = trim(row['Sentence Example']);

    if (!source) continue;

    if (!lessonMap.has(source)) lessonMap.set(source, new Map());
    const lesson = lessonMap.get(source);

    const pos = normalizePos(posRaw);
    const slug = wordRaw ? wordRaw.toLowerCase() : (currentHeadword ? currentHeadword.slug : '');
    const displayWord = wordRaw || (currentHeadword ? currentHeadword.word : '');

    // Determine row classification
    if (id && wordRaw) {
      // HEADWORD — has ID + Word
      const entryId = makeId(source, wordRaw, pos);
      const entry = {
        id: entryId,
        slug,
        word: displayWord,
        pos,
        definition: def || displayWord,
        example,
        source,
        source_id: id || null,
        difficulty: 2,
        is_derived: false,
        base_slug: null,
        synonyms: [],
        sat_trap: null,
        tags: [],
        morpheme_breakdown: null,
      };
      lesson.set(entryId, entry);
      currentHeadword = { source, slug, word: displayWord };
      currentPosMap = new Map([[pos, entry]]);
    } else if (!id && wordRaw && currentHeadword && wordRaw.toLowerCase() === currentHeadword.slug) {
      // ALTERNATE SENSE — same normalized word as current headword
      if (currentPosMap.has(pos)) {
        // Same POS — append definition (skip if blank)
        if (def) {
          const existing = currentPosMap.get(pos);
          existing.definition += `; ${def}`;
        }
      } else {
        // New POS sibling
        const siblingId = makeId(source, displayWord, pos);
        const sibling = {
          id: siblingId,
          slug,
          word: currentHeadword.word,
          pos,
          definition: def || currentHeadword.word,
          example,
          source,
          source_id: null,
          difficulty: 2,
          is_derived: false,
          base_slug: null,
          synonyms: [],
          sat_trap: null,
          tags: [],
          morpheme_breakdown: null,
        };
        lesson.set(siblingId, sibling);
        currentPosMap.set(pos, sibling);
      }
    } else if (!id && !wordRaw && currentHeadword) {
      // BLANK WORD — treat as current headword repeat (legacy CSV edge case)
      console.warn(`[WARN] Blank Word row in ${source}, treating as repeat of "${currentHeadword.word}"`);
      if (def && currentPosMap && pos && currentPosMap.has(pos)) {
        currentPosMap.get(pos).definition += `; ${def}`;
      }
    } else if (!id && wordRaw && currentHeadword && wordRaw.toLowerCase() !== currentHeadword.slug) {
      // DERIVED FORM — different word, no ID
      const derivedId = makeId(source, wordRaw, pos);
      const derived = {
        id: derivedId,
        slug,
        word: displayWord,
        pos,
        definition: def || `Derived form of ${currentHeadword.slug}`,
        example,
        source,
        source_id: null,
        difficulty: 2,
        is_derived: true,
        base_slug: currentHeadword.slug,
        synonyms: [],
        sat_trap: null,
        tags: [],
        morpheme_breakdown: null,
      };
      lesson.set(derivedId, derived);
      // Do NOT update currentHeadword — derived forms don't become the new headword
    }
  }

  return lessonMap;
}

async function main() {
  if (!existsSync(CSV_PATH)) {
    console.error(`[ERROR] CSV not found: ${CSV_PATH}`);
    process.exit(1);
  }

  if (!DRY_RUN) mkdirSync(WORD_BANK_DIR, { recursive: true });

  console.log(`Reading CSV: ${CSV_PATH}`);
  const rows = parseCSV(CSV_PATH);
  console.log(`Parsed ${rows.length} rows`);

  const checkpoint = loadCheckpoint();
  const lessonMap = processRows(rows);

  let totalWords = 0;
  const summaryLines = [];

  for (const [source, entries] of lessonMap) {
    const words = [...entries.values()];
    totalWords += words.length;
    summaryLines.push(`  ${source}: ${words.length} words`);

    if (DRY_RUN) {
      console.log(`\n--- DRY RUN: ${source} (${words.length} words) ---`);
      words.slice(0, 3).forEach(w => console.log(JSON.stringify(w, null, 2)));
      if (words.length > 3) console.log(`  ... and ${words.length - 3} more`);
    } else {
      const outPath = path.join(WORD_BANK_DIR, `bank-${source}.json`);
      writeFileSync(outPath, JSON.stringify(words, null, 2));
      console.log(`Wrote ${words.length} words → ${outPath}`);
    }
  }

  console.log(`\nSummary:`);
  summaryLines.forEach(l => console.log(l));
  console.log(`Total: ${totalWords} word entries`);

  if (DRY_RUN) console.log('\n[DRY RUN] No files written.');
}

main().catch(err => { console.error(err); process.exit(1); });
