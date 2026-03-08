# SAT_CODEX — Product Requirements Document

**Beta Name:** SAT_CODEX  
**Version:** 1.0 (Beta)  
**Author:** JB  
**Last Updated:** 2026-03-07  
**Status:** Draft — for use by developer and Claude Code task generation

**Source Artifacts:**

| Artifact | Path | Required? |
|----------|------|-----------|
| Word bank CSV | `WW_combined.csv` | Required — must exist in project root |
| Etymology conventions | `sat-vocab-conventions.md` | Required — used as LLM system prompt |
| Morpheme source app | `sat-vocab-roots.html` | Optional — extract once; if absent, use committed `morphemes.json` |
| Morpheme JSON (committed fallback) | `word_bank/morphemes.json` | Required if `sat-vocab-roots.html` is unavailable |

If `sat-vocab-roots.html` is not present, skip `extract_morphemes.js` (T-02) and use a hand-curated or previously exported `word_bank/morphemes.json` as the v1 source of truth. That file must be committed to the repo so the build pipeline is not blocked by extraction tooling.

---

## 1. Overview

SAT_CODEX is a personal vocabulary study app for two students preparing for the Digital SAT. It is a single portable HTML file — no server, no backend, no internet connection required. All data is stored locally in the browser and in a portable `SAT_CODEX_progress.json` file the user owns. The app runs in any modern browser including mobile Safari (iPhone/iPad) and desktop Chrome/Safari.

The app has two primary learning strategies:

1. **Etymology-first learning** — students decode words by identifying prefixes, roots, and suffixes using a structured morpheme library. This gives students tools to infer meaning for unfamiliar words on the SAT.
2. **Word mastery training** — students train on a curated word bank using multiple practice modes (definition, fill-in-the-blank, synonyms, context clues). Progress and mastery are tracked per user per word.

Both strategies are unified by the same morpheme data — etymology breakdowns are surfaced throughout all study modes, not just the dedicated Etymology section.

---

## 2. Goals

- Give each student a clear, measurable path to mastering the SAT word bank
- Let students understand *why* a word means what it means using morpheme logic
- Train the SAT-specific skill of inferring word meaning from context clues
- Track mastery at the word level so effort is focused on weak words
- Make the word bank easily expandable via LLM-assisted ingestion
- Run fast and without friction on an iPad or iPhone browser

## 2.1 Non-Goals (v1)

- Spaced repetition algorithm (SM-2 or equivalent) — deferred to v2
- Supabase backend / cloud sync — deferred to v2 (see FUTURE_PLANS.md)
- OAuth or any account-based authentication — deferred to v2
- Passage-level reading comprehension drills
- Multiplayer, leaderboards, or social features
- Native mobile app (iOS/Android) — web only in v1
- Monetization — this is personal use only in v1

---

## 3. Users

Single user per device in v1. Each child uses the app on their own device (iPad or phone) — no user switching, no profiles, no login. The app opens directly into the study experience.

Each installation stores:
- Word progress records (mastery state per word)
- Study session history
- Personal notes per word
- Daily study goal (configurable in Settings)

---

## 4. Architecture

### 4.1 Frontend
- **Single portable HTML file** (`SAT_CODEX.html`)
- All CSS, JavaScript, and the full word bank bundled inline — no build tool, no server, no internet connection required after the file is created
- Open by double-clicking or dragging into any browser (Chrome, Safari, Firefox, Mobile Safari on iPhone/iPad)
- No external API calls in v1

### 4.2 Data Storage — JSON file + localStorage cache
- User progress is stored in a portable `SAT_CODEX_progress.json` file that the user owns and can keep in iCloud Drive, Dropbox, or anywhere they choose
- `localStorage` acts as a session cache — progress is written there continuously so work is never lost mid-session
- The word bank is embedded directly in the HTML file as inert `<script type="application/json">` blocks (generated from `WW_combined.csv` at build time by `import_words.js`) — one block per lesson source, parsed on demand by the app
- No backend, no network dependency, no accounts

### 4.3 progress.json Structure

The canonical data file the user loads and saves each session. Everything needed to reconstruct the full stats and mastery state is in this one file.

```json
{
  "version": 1,
  "profile": {
    "name": "Student Name",
    "daily_goal": 10,
    "created_at": "2026-03-07T00:00:00Z"
  },
  "progress": {
    "a3f2c1d4-5e6f-7890-ab12-cd34ef567890": { ... },
    "b7c8d9e0-1a2b-3c4d-5e6f-7890ab12cdef": { ... }
  },
  "sessions": [ ... ]
}
```

### 4.4 localStorage Key Schema

`localStorage` mirrors the JSON file and acts as a crash-safe session cache. Keys are namespaced with `sat_codex_`.

| Key | Value | Description |
|-----|-------|-------------|
| `sat_codex_profile` | `Profile` JSON | Display name, daily goal |
| `sat_codex_progress` | `Record<id, WordProgress>` JSON | Mastery state for every word, keyed by word entry `id` (UUID) |
| `sat_codex_sessions` | `Session[]` JSON (last 90 days) | Study session history for stats |

#### `WordProgress` object structure:
```json
{
  "status": "learning",
  "mastery_score": 45,
  "correct_count": 3,
  "attempt_count": 5,
  "recent_results": ["correct", "hard", "incorrect", "correct", "easy"],
  "notes": "remember: bene = good",
  "first_seen_at": "2026-03-07T10:00:00Z",
  "last_seen_at": "2026-03-08T14:22:00Z",
  "mastered_at": null
}
```

`recent_results` stores the last 5 attempt results, newest first (index 0 = most recent). This is the data source for the weighted mastery score formula. After every study event, prepend the new result and trim to 5 entries. Valid values: `correct`, `easy`, `hard`, `again`, `incorrect`. `skipped` is never stored — it is excluded from the array entirely.

#### `Session` object structure:
```json
{
  "id": "uuid",
  "mode": "multiple_choice",
  "started_at": "2026-03-08T14:00:00Z",
  "ended_at": "2026-03-08T14:18:00Z",
  "words_studied": 15,
  "correct_count": 12,
  "duration_sec": 1080
}
```

### 4.5 Session Flow

**On open:**
1. App checks `localStorage` for existing progress — if found, loads it silently (returning user on same device)
2. Shows a non-blocking banner: "Load your progress file to sync from another device" with a file picker button
3. If user loads a `progress.json`, it is merged with localStorage (JSON file wins on conflict)
4. If `localStorage` is empty and no file is loaded, app shows the "What's your name?" first-launch prompt

**During session:**
- Every study event writes to `localStorage` immediately (no data loss on accidental close)

**On session end / Save button:**
- **Desktop Chrome:** uses File System Access API to write directly back to the same `progress.json` in place — no download prompt
- **All other browsers (Safari, iOS):** downloads an updated `SAT_CODEX_progress.json` to the Downloads / Files app — user saves it over the old copy
- A persistent "Save progress" button is always visible in the header so users can save at any time

**Merge rules (when importing a JSON file over existing localStorage):**
- For each word, keep the record with the higher `attempt_count`
- Sessions are merged by `id` — duplicates are dropped
- Profile: JSON file wins (name, daily goal)

### 4.6 Backend / Auth — Deferred to v2
Supabase database sync and OAuth authentication are explicitly out of scope for v1. See `FUTURE_PLANS.md` for the migration plan. The `progress.json` schema is designed to map cleanly to Supabase table rows when that migration happens.

---

## 5. Word Bank Data Structure

### Design Principles
- The word bank is a JavaScript array embedded in the HTML file at build time
- Each entry is a plain JS object — no database queries, no latency
- Morpheme breakdown and synonyms are pre-computed by `import_words.js` during the build step so the app never calls an LLM at runtime
- The structure mirrors the future Supabase schema exactly so migration to v2 requires no data transformation

---

### Word entry object (embedded JS array in HTML)

```js
{
  id:         "a3f2c1d4-5e6f-7890-ab12-cd34ef567890",  // UUID v5 — authoritative unique key; used as progress record key
                                      // generated deterministically at build time from: source + word.toLowerCase() + pos
  slug:       "benevolent",          // human-readable convenience key, lowercase; NOT guaranteed unique (POS siblings share slug)
  word:       "Benevolent",          // display form
  pos:        "adj",                 // n | v | adj | adv | conj | prep | pron
  definition: "Well-meaning and kindly; disposed to do good",
  example:    "The benevolent donor funded the entire library renovation anonymously.",
  source:     "WW07",
  source_id:  "7.1.5",
  difficulty: 2,                     // 1 | 2 | 3
  is_derived: false,
  base_slug:  null,                  // slug of base word if is_derived = true
  synonyms:   ["charitable", "magnanimous", "philanthropic", "altruistic"],
  sat_trap:   null,
  tags:       ["good-bad", "feeling"],
  morpheme_breakdown: {
    parts: [
      { affix: "bene-", meaning: "good",         type: "prefix" },
      { affix: "VOL",   meaning: "will, wish",   type: "root"   },
      { affix: "-ent",  meaning: "inclined to",  type: "suffix" }
    ],
    bridge: "inclined toward goodwill — well-wishing, kindly",
    etymology_note: null
  }
}
```

If `etymology_note` is a non-null string, the morpheme bridge is unreliable for this word. The app displays the note instead of the bridge.

---

### 5.1 Canonical Field Name Reference

The runtime word object uses these exact field names everywhere — in the word bank, in the app, and in any LLM output before normalization. When in doubt, this table is the tie-breaker.

**CSV → Runtime mapping:**

| CSV Column | Runtime Field | Normalization |
|------------|--------------|---------------|
| `Source` | `source` | trim |
| `ID` | `source_id` | trim; `null` if blank |
| `Word` | `word` (display) + `slug` (convenience) | `word = trim(val)`; `slug = trim(val).toLowerCase()`; repeated-word alternate-sense rows reuse the current headword's normalized word/slug |
| *(build-generated)* | `id` | UUID v5 generated at build time from `source + word.toLowerCase() + pos` and a hardcoded namespace UUID (e.g., `1b671a64-40d5-491e-99b0-da01ff1f3341`) after same-word same-POS senses have been merged — stable across rebuilds; the authoritative unique key |
| `Part of Speech` | `pos` | trim; normalize to canonical set |
| `Definition` | `definition` | trim |
| `Sentence Example` | `example` | trim |

**LLM → Runtime mapping** (the LLM may return `part_of_speech` or `sentence_example`; always normalize to the runtime field names before writing):

| LLM Field (any variant) | Runtime Field | Validation |
|-------------------------|--------------|------------|
| `part_of_speech` or `pos` | `pos` | `n\|v\|adj\|adv\|conj\|prep\|pron` or `null` |
| `synonyms` | `synonyms` | array; length ≤ 8 |
| `sat_trap` | `sat_trap` | string or `null` |
| `tags` | `tags` | array; each value must be a valid slug from Section 5.3 |
| `difficulty` | `difficulty` | `1\|2\|3` |
| `sentence_example` or `example` | `example` | string; replaces CSV value |
| `morpheme_breakdown` | `morpheme_breakdown` | object with `parts[]`, `bridge`, `etymology_note` |

---

### Morpheme entry object (separate embedded JS array)

```js
{
  affix:   "CRED",
  meaning: "to believe, trust",
  type:    "root",                   // prefix | root | suffix
  groups:  ["knowledge"],
  examples: ["credulous", "incredulous", "credence", "credulity", "discredit"]
}
```

---

### Mastery scoring (computed in JS, stored in localStorage)

| `mastery_score` | `status`    | Weighted score band |
|-----------------|-------------|---------------------|
| 0–19            | `new`       | Score < 20 (e.g., all `again`/`incorrect`, or fewer than 2 attempts) |
| 20–49           | `learning`  | Score 20–49 (mix of correct and incorrect) |
| 50–79           | `reviewing` | Score 50–79 (mostly correct but not consistent) |
| 80–100          | `mastered`  | Score ≥ 80 (set `mastered_at` on first transition into this status) |

Score formula — weighted average of last 5 results (most recent weighted heaviest):

```
weights: [0.40, 0.25, 0.15, 0.10, 0.10]  (index 0 = most recent)
result values: correct/easy = 100  |  hard = 50  |  again/incorrect = 0  |  skipped = excluded
```

Mastery is recalculated and written to `localStorage` after every study event.

---

### 5.3 Canonical Tag Enum

All 14 semantic groups are defined here with exact slugs and labels. Use these exact slugs in `tags[]`, LLM enrichment prompts, distractor selection, morpheme grouping, and stats breakdowns — nowhere else. The LLM enrichment prompt must include this table.

| Slug | Label | Example words |
|------|-------|---------------|
| `negation` | Negation | abnormal, impossible, disavow |
| `movement` | Movement | circulate, propel, migrate |
| `speech` | Speech & Communication | loquacious, taciturn, articulate |
| `knowledge` | Knowledge & Thought | credulous, cogent, perceptive |
| `good-bad` | Good / Bad | benevolent, malevolent, virtuous |
| `feeling` | Feeling & Emotion | empathy, stoic, melancholy |
| `time` | Time | ephemeral, perpetual, contemporary |
| `size` | Size & Quantity | diminutive, prodigious, copious |
| `life-body` | Life & Body | vivacious, mortal, animate |
| `light` | Light & Appearance | lucid, opaque, translucent |
| `together-apart` | Together / Apart | confluence, segregate, cohesion |
| `law-power` | Law & Power | dictatorial, sovereign, litigious |
| `states` | States & Conditions | tenuous, volatile, dormant |
| `actions` | Actions | tenacious, industrious, diligent |

**Multi-tag rules:** A word may carry 1–3 tags. Tags must come from the enum above. No other tag values are valid.

---

## 6. Word Bank

### 6.1 Storage Format — `<script type="application/json">` blocks

The word bank is embedded in `SAT_CODEX.html` as a series of inert JSON data blocks — one per lesson source group. Browsers do not execute these blocks; the app parses only the lesson it needs, on demand.
*(Note: To prevent XSS and malformed HTML, the build script must escape `</script>` sequences in the JSON, e.g. replacing with `<\\/script>`, before injecting them.)*

```html
<!-- Lesson blocks — parsed only when that lesson is selected -->
<script type="application/json" id="bank-WW07">[
  { "id": "a3f2c1d4-5e6f-7890-ab12-cd34ef567890", "slug": "abate", "word": "Abate", ... },
  ...
]</script>

<script type="application/json" id="bank-WW08">[...]</script>

<!-- Morpheme library — parsed once on first visit to Etymology module -->
<script type="application/json" id="morphemes">[...]</script>
```

```js
// Only called when user selects a lesson — not on page load
function loadLesson(source) {
  const el = document.getElementById(`bank-${source}`);
  if (!el._parsed) el._parsed = JSON.parse(el.textContent);
  return el._parsed;
}
```

Parsed lesson arrays are cached in memory for the session. On next open, they are re-parsed from the HTML (instant — no network call).

### 6.2 Lesson Groups

The `Source` column in `WW_combined.csv` defines the natural lesson groupings. The build script generates one `<script>` block per unique source value:

| Block ID | Contents | Approx. word count |
|----------|----------|--------------------|
| `bank-WW07` | Words from WW_combined source WW07 | ~300 |
| `bank-WW08` | Words from WW_combined source WW08 | ~300 |
| *(additional sources as they exist in CSV)* | | |

New lessons can be added by appending new blocks — the existing lessons are never modified.

### 6.3 Initial Import

The initial word bank is sourced from `WW_combined.csv` (columns: `Source, ID, Word, Part of Speech, Definition, Sentence Example`).

`import_words.js` processes the CSV and produces the enriched lesson blocks:
- Trim all whitespace from every field
- Normalize `slug` = `LOWER(TRIM(word))`
- Normalize `pos` to canonical set: `n | v | adj | adv | conj | prep | pron`

**Row classification** — applied to each CSV row in sequence:
- `ID` present **and** `Word` present → **headword**: `is_derived: false`, `base_slug: null`
- `ID` blank **and** `Word` present **and** the normalized word matches the current headword's normalized word → **alternate sense** of the current headword group. Maintain a `Map<pos, entry>` for the current headword group (the headword entry plus any POS siblings created so far):
  - if the row's normalized `pos` already exists in the group's pos map (whether that entry is the headword or an already-created sibling), append the row's `Definition` to that existing entry's definition, separated by `; `
  - if the row's normalized `pos` is new (not yet in the pos map), create a **POS sibling** entry using the repeated word value, add it to the pos map, assign a deterministic UUID as `id` (from `source + word.toLowerCase() + pos` and the shared hardcoded namespace UUID — same formula as all other entries), `slug` = normalized word (convenience key, not unique), `is_derived: false`, `base_slug: null`
- `ID` blank **and** `Word` present **and** the normalized word differs from the current headword's normalized word → **derived form**: `is_derived: true`, `base_slug` = slug of the most recent headword with the same `Source` value
- `ID` blank **and** `Word` blank → legacy CSV edge case. Treat the row as if `Word` repeated the current headword, apply the alternate-sense rules above, and log a warning because the current working CSV should not use blank-word rows.
- LLM enrichment pass adds: `synonyms`, `morpheme_breakdown`, `sat_trap`, `tags`, `difficulty`, and enriched `example` sentence
- Supports `--resume` to restart from last processed word (required for ~1,580 word enrichment run)
- Outputs `word_bank/bank-WW07.json`, `bank-WW08.json`, etc. — one file per source group

**Example:** if `Epidemic` first appears as a noun headword and the next row is `ID` blank, `Word = "Epidemic"`, `pos = adj`, keep the noun entry with its UUID and `slug = "epidemic"`, and create a sibling adjective entry with a new UUID, `slug = "epidemic"`, and `word = "Epidemic"`. The two entries are distinguished by `id`, not by slug.

`build_html.js` reads those JSON files and injects them as `<script type="application/json">` blocks into the HTML template.

### 6.4 Adding New Lessons

To add new words in the future:
1. Create a markdown file with one word per line
2. Run `node build/ingest_words.js --input new_words.md --source CUSTOM01`
3. Script enriches each word via Claude API and writes `word_bank/bank-CUSTOM01.json`
4. Run `node build/build_html.js` to regenerate `SAT_CODEX.html` with the new block appended

The app automatically picks up the new lesson in the lesson selector — no other code changes needed.

---

## 7. Etymology Module

### 7.1 Purpose

The Etymology Module is a standalone study section where students learn morphemes (prefixes, roots, suffixes) as a system — not just as notes attached to words. The goal is for students to internalize enough morpheme patterns that they can decode unfamiliar words on the SAT by sight.

### 7.2 Source of Truth

The morpheme library (57 prefixes, 35 suffixes, 130+ roots) lives in `sat-vocab-roots.html` — a separate app already built by the developer. Before running `build_html.js`, this data must be extracted into `word_bank/morphemes.json` using `build/extract_morphemes.js`, which parses the morpheme entries out of `sat-vocab-roots.html` and writes them to the canonical JSON format below. This script runs once; the output file is then committed and used by the build pipeline going forward.

`morphemes.json` format — array of objects matching the morpheme entry schema in Section 5.

All morpheme data follows the rules in `sat-vocab-conventions.md`. Key rules:
- Prefixes: written with trailing hyphen (`bene-`, `mal-`)
- Roots: written in ALL CAPS, no hyphen (`CRED`, `SPEC`)
- Suffixes: written with leading hyphen (`-tion`, `-able`)
- Each morpheme has: `affix`, `meaning`, `type`, `groups[]`, `examples[]`
- 14 semantic groups (Negation, Movement, Speech, Knowledge, Good/Bad, Feeling, Time, Size, Life/Body, Light, Together/Apart, Law/Power, States, Actions)

### 7.3 Module Structure

**Browse view** — students can explore morphemes filtered by:
- Type (prefix / root / suffix)
- Semantic group (e.g., "show me all Negation morphemes")
- Search by affix or meaning

**Morpheme detail card** — tapping any morpheme shows:
- Affix, meaning, type, semantic group
- Example words (2–6) with tap-through to the word's full detail page
- A "words in your bank that use this morpheme" count (cross-referenced from `words.morpheme_breakdown`)

**Etymology drill mode** — a study mode where:
- Student is shown a morpheme (`circum-`) and must recall its meaning
- Or shown a meaning ("around") and must pick the correct morpheme from 4 choices
- Results are recorded via `Session.recordEvent()` (mode = `'etymology'`) for session summary and accuracy stats only

### 7.4 Etymology in Other Modes

In every study mode, whenever a word is displayed, the app optionally shows a collapsed **Etymology panel** beneath the word. This panel shows:
- The morpheme breakdown (prefix + root + suffix)
- The memory bridge sentence

Students can expand or collapse this panel. It is collapsed by default in test modes (multiple choice, fill-in-the-blank) to avoid giving hints, and expanded by default in Flashcard and Word Detail views.

### 7.5 Etymology Persistence (v1 Decision)

**Etymology Drill results are session-only in v1.** Each drill answer is recorded via `Session.recordEvent()` for session-level accuracy stats, but morpheme mastery is **not persisted** to `progress.json` or `localStorage`. There is no `morpheme_progress` key in the v1 data schema.

This keeps the v1 schema simple and avoids a separate mastery loop for morphemes. `Session.recordEvent()` must not call `Mastery.recordResult()` or write `WordProgress` for etymology answers. `morpheme_progress` tracking is deferred to v2 — see `FUTURE_PLANS.md`.

---

## 8. Study Modes

### 8.1 Flashcard Mode
- Full-screen card with word on front
- Tap/spacebar to flip — shows definition, etymology panel, example sentence, synonyms
- Student self-rates: **Easy** / **Hard** / **Again**
- Ratings map to result codes: `easy`, `hard`, `again`
- Session pulls words with status `new`, `learning`, or `reviewing` (not `mastered`)
- Daily goal shown as a progress ring on the dashboard

### 8.2 Multiple Choice — Definition
- Word shown at top
- 4 answer choices (1 correct definition + 3 distractors from same difficulty tier)
- Distractors pulled from words with similar `tags` for plausible confusion
- Tap to answer → immediate feedback (green/red)
- After answer: etymology panel expands automatically

### 8.3 Fill in the Blank
- A sentence is shown with the target word replaced by a blank (`_______`)
- Student selects the correct word from 4 choices
- Sentence comes from `word.example`
- After answer: full word detail (definition + etymology) shown

### 8.4 Context Clues Drill
- A sentence or short passage is shown containing the word
- The word is NOT blanked — it appears in context
- Student must select the correct definition from 4 choices
- This tests the SAT-specific skill of inferring meaning from surrounding text
- Sentences should be academic/literary register — the existing `example` field is used; higher-quality context sentences can be added to the word bank over time

### 8.5 Synonym Match
- Word is shown
- Student must identify the synonym(s) from a list that includes non-synonyms
- `words.synonyms[]` is the data source
- Falls back gracefully if a word has no synonyms loaded (skips that word in this mode)

### 8.6 Etymology Drill
- Described in Section 7.3 above

### 8.7 Distractor Generation

Multiple choice and fill-in-the-blank require 4 answer choices (1 correct + 3 distractors). Distractors are pulled from the currently loaded lesson's word array using this priority order:

1. Words sharing at least one `tag` with the target word (same semantic group — maximally confusing)
2. Words from the same `source` lesson
3. Any other loaded word

**Minimum word floor:** A mode requiring distractors needs at least 4 words in the loaded lesson. If fewer than 4 words are available, that mode is disabled for the session and the app falls back to Flashcard mode, showing a one-line notice: "Not enough words in this lesson for multiple choice — switched to flashcard mode."

### 8.8 Session Configuration
- Before starting any mode, student selects:
  - Word filter: All words / New only / Weak words (mastery < 50) / By semantic group
  - Session length: 10 / 20 / 30 words

---

## 9. Word Detail Page

Accessible by tapping any word from any list or result screen.

Displays:
- Word, part of speech, definition
- Etymology breakdown (morpheme parts + memory bridge)
- Example sentence
- Synonyms (tap any to view its own detail page if it exists in the bank)
- SAT trap note (if present)
- Personal notes field — user can type and save a custom mnemonic
- Mastery status badge (New / Learning / Reviewing / Mastered)
- "Study this word" button — launches a focused single-word session

---

## 10. Progress & Stats

This is a high-priority feature. Every stat must be per-user, not aggregate.

### 10.1 Dashboard
- Streak counter (consecutive days with at least 1 study event)
- Daily progress ring — words studied today vs. daily goal
- Mastery breakdown donut chart: New / Learning / Reviewing / Mastered word counts
- "Words to review today" queue (status = `learning` or `reviewing`, sorted by `last_seen_at ASC`)
- Last session summary (mode, score, date)

### 10.2 Stats Page

> **Offline constraint:** All charts must use **inline SVG** rendered from JavaScript — no CDN chart library, no `fetch()`. Build all chart elements (`<svg>`, `<path>`, `<rect>`, etc.) from `window.APP` data at render time.

- **Words mastered over time** — line chart (x = date, y = cumulative mastered count)
- **Accuracy by mode** — bar chart comparing correct % across study modes
- **Weakest words** — top 20 words with lowest `mastery_score`, sorted ascending
- **Strongest words** — top 20 mastered words, sorted by `mastered_at DESC`
- **Semantic group breakdown** — which tag groups are strong vs. weak (aggregate mastery score by tag)

### 10.3 Mastery Logic

Mastery score is recalculated after every study event:

```
new_score = weighted average of:
  - last 5 attempt results (most recent weighted more heavily: 40/25/15/10/10)
  - result mapping: correct=100, easy=100, hard=50, again=0, incorrect=0, skipped=null (excluded)

status update:
  score 0–19   → 'new'
  score 20–49  → 'learning'
  score 50–79  → 'reviewing'
  score 80–100 → 'mastered' (set mastered_at if transitioning from non-mastered)
```

---

## 11. LLM Ingestion Pipeline

### 11.1 Purpose

Allow the word bank to be expanded by sending a simple markdown list of words to a script that uses an LLM (Claude) to enrich each word to match the full runtime schema, then writes those entries into the local `word_bank/bank-{source}.json` files used by v1.

### 11.2 Input Format

A plain markdown file with one word per line:

```markdown
# New Words
tenacious
perfidious
loquacious
magnanimous
```

### 11.3 LLM Enrichment

For each word, the LLM (Claude) is prompted with the `sat-vocab-conventions.md` file as context and instructed to produce a JSON object matching the runtime word schema. The `id` field is **not** produced by the LLM — it is generated by the ingestion script after the LLM response is validated, using the same UUID v5 formula as `import_words.js` (`source + word.toLowerCase() + pos` and the shared namespace UUID):

```json
{
  "word": "Tenacious",
  "slug": "tenacious",
  "pos": "adj",
  "definition": "Holding firmly to a position, belief, or purpose; refusing to give up",
  "example": "The tenacious defense attorney refused to drop the case despite pressure from senior partners.",
  "source": "LLM_INGESTION",
  "source_id": null,
  "difficulty": 2,
  "synonyms": ["persistent", "resolute", "steadfast", "unyielding"],
  "sat_trap": null,
  "morpheme_breakdown": {
    "parts": [
      { "affix": "TEN, TAIN", "meaning": "to hold", "type": "root" },
      { "affix": "-acious", "meaning": "inclined to, full of", "type": "suffix" }
    ],
    "bridge": "full of holding on — refusing to let go",
    "etymology_note": null
  },
  "tags": ["actions", "states"]
}
```

### 11.4 Ingestion Script

A standalone Node.js script (`build/ingest_words.js`) that:
1. Reads the markdown word list
2. For each word, calls Claude API with the enrichment prompt
3. Validates the response against the schema rules in Section 11.5
4. Writes the enriched word objects to `word_bank/bank-{source}.json` (creating or appending)
5. Logs any failures or schema violations to `word_bank/ingest_errors.log` for manual review

The script supports `--dry-run` to preview output without writing, and `--resume` to restart from the last successfully processed word.

**Checkpoint identity:** The checkpoint key is `source:slug:pos` (e.g., `"CUSTOM01:tenacious:adj"`). This is stable even if the input word list is reordered between runs.

**Retry / backoff:** On transient Claude API errors (rate limit, timeout, 5xx), retry up to 3 times with exponential backoff: 1 s → 2 s → 4 s. After 3 failures, log the word and continue.

**Error log format** — one JSON line per failure, appended to `word_bank/ingest_errors.log`:
```json
{ "key": "CUSTOM01:tenacious:adj", "error": "validation_failed", "reason": "difficulty not in [1,2,3]", "raw_response": "...", "timestamp": "2026-03-07T10:00:00Z" }
```

**Manual review path:** Words that fail enrichment retain their un-enriched base data and are still written to the output JSON. The developer can manually correct entries in `word_bank/bank-{source}.json`, then re-run `build_html.js` without re-enriching.

**Release gate:** fallback un-enriched entries are allowed during an import run so work can continue, but they are not considered release-ready. Before shipping or committing generated bank files, run `build/validate_schema.js`; a clean release requires that validation pass with no schema violations.

### 11.5 Schema Validation Rules

Before any insert, the script checks:
- `id` is present and non-empty (script-generated UUID v5 — added after LLM validation; must be unique within the target bank file)
- `word` and `slug` are non-empty
- normalized `pos` is one of: `n`, `v`, `adj`, `adv`, `conj`, `prep`, `pron` (or null)
- `morpheme_breakdown.parts` follows notation rules from `sat-vocab-conventions.md` (prefix = trailing hyphen, root = ALL CAPS, suffix = leading hyphen)
- `synonyms` array length ≤ 8
- `difficulty` is 1, 2, or 3

---

## 12. UI/UX Requirements

### 12.1 Design Direction
- **Editorial aesthetic** — clean, literary magazine feel; not sterile, not gamified
- **Palette:** Dark navy (`#0f1b2d`) / warm cream (`#f5f0e8`) / gold accent (`#c8a84b`)
- **Typography:** Serif display font for words — use `Georgia, "Times New Roman", serif` system stack; **no external CDN fonts** — the file must render correctly with network fully disabled. Sans-serif system stack for UI chrome: `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- **No framework required** — vanilla JS + CSS is fine; or minimal library if needed for state management

### 12.2 Layout
- **Single-page application** with view routing handled in JS (no full page reloads)
- Views (as `data-view` attribute values): `home` → `study` → `word-detail` → `stats` → `etymology`
- Bottom navigation bar (mobile-first, 5 tabs): Home / Study / Words / Etymology / Stats
- Keyboard shortcuts for desktop: spacebar to flip, arrow keys to rate in flashcard mode

### 12.3 Mobile Requirements
- Touch targets ≥ 44×44px (Apple HIG minimum)
- No hover-only interactions
- Cards swipeable left/right in flashcard mode (touch gesture)
- No fixed-width layouts — fluid grid, max-width 480px on mobile, 800px on desktop
- Tested on: Mobile Safari (iPhone), Mobile Safari (iPad), Chrome desktop

### 12.4 Performance
- Initial page load < 2 seconds (local file — no network)
- Dashboard computes mastery summary from `localStorage` progress object on each render — no queries
- Word bank loaded lazily per lesson — only the selected `<script type="application/json">` block is parsed, not all lessons at once
- `morpheme_breakdown` is pre-computed at build time by `import_words.js` — never computed at runtime



---

## 13. Resolved Decisions

These were open questions; answers are now locked in and should be reflected in the implementation.

1. **Daily goal is user-configurable in the UI.** The profile screen must include a numeric input (range 5–50) to set `profile.daily_goal`. Default is 10. Change takes effect immediately on the dashboard progress ring.

2. **Retroactive context sentence enrichment required.** The existing `example` values sourced from the CSV are adequate as fallbacks but not sufficient for the Context Clues drill mode. A second LLM enrichment pass must generate a higher-quality, SAT-register academic sentence for every word and store it in `example` (overwriting the imported CSV sentence). This enrichment runs as part of `import_words.js` after the initial CSV import.

3. **Import script normalizes CSV data.** `import_words.js` must:
   - Trim all leading/trailing whitespace from every field
   - Normalize `pos` to the canonical set: `n`, `v`, `adj`, `adv`, `conj`, `prep`, `pron` (map CSV variants like `"v "`, `"adj."`, `"n."` accordingly)
   - Merge same-word same-POS alternate-sense rows into one entry instead of treating them as duplicates
   - Log only exact duplicate normalized rows (same `source`, `word`, `pos`, `definition`) as duplicates

4. **Retroactive full enrichment of all ~1,580 CSV words.** After CSV import, `import_words.js` (or a companion `enrich_words.js`) must run a retroactive LLM pass on every word to populate:
   - `synonyms`
   - `morpheme_breakdown` (parts array + bridge + etymology_note)
   - `sat_trap` (where applicable)
   - `tags` (semantic group slugs)
   - `difficulty` (LLM-estimated 1/2/3 based on SAT frequency)
   The script should support `--resume` mode to restart from the last successfully enriched word, since processing ~1,580 words will take multiple API calls.

---

## 14. Implementation Notes

Specific behaviors Claude Code must implement consistently. These are not optional — each resolves an edge case that would otherwise produce fragile or inconsistent code.

**Streak calculation.** The streak counter is computed from `sessions[].started_at`. Count the number of consecutive calendar days (in local time) ending with today that contain at least one session. If today has no session yet, the streak still shows the current streak from prior days — it does not reset until a full day passes with no session.

**"Study this word" button.** Launches a single-word Flashcard session containing only that word. The session is recorded normally in `sessions[]`. After rating the card, the app returns to the Word Detail page the user came from — not to the dashboard.

**Unclosed session handling.** On app open, check `localStorage` for any session object with `started_at` set but no `ended_at`. If found, set `ended_at = started_at + 0` (zero-duration) and mark it closed before starting a new session. Do not discard it — word events from that session are already written to individual `WordProgress` records and should be preserved.

**Bottom navigation tabs (5).** In order: Home (dashboard) / Study (mode selector) / Words (full word list + search) / Etymology (morpheme module) / Stats. These are the exact tab labels and order Claude Code should implement.

**"Words to review today" queue cap.** Show a maximum of 20 words in the dashboard review queue, sorted by `last_seen_at` ascending (longest unseen first). If more than 20 are due, show a count badge: "20 of [N] due." The full list is accessible from the Words tab filtered by status.

**Stale ID handling.** When loading `progress.json` or `localStorage`, silently ignore any `WordProgress` entry whose `id` does not match any word entry in the currently loaded word bank. Do not delete it — the word may appear in a lesson that hasn't been loaded yet. Only discard entries whose `id` is confirmed absent across all lesson blocks.

**Word identity is UUID-based.** Each word entry has a unique `id` field (UUID v5) generated deterministically at build time from `source + word.toLowerCase() + pos` and a hardcoded namespace UUID (see Section 6.3), after same-word same-POS senses have been merged. This is the authoritative unique key — used as the progress record key in `progress.json` and `localStorage`. The `slug` field (lowercase word string) is a human-readable convenience field and is not required to be unique. POS siblings — alternate-POS rows from the same headword — carry the same `slug` and `word` values as the headword but have distinct `id` values.

**"Save progress" button placement.** Pinned to the top-right of the header on every view. On iOS/Safari it triggers a file download. On Chrome desktop it uses the File System Access API if a file handle is already held from this session; otherwise it falls back to download. Label: "Save" with a floppy disk icon.

---

## 15. File Structure (expected deliverables)

```
SAT_CODEX.html                  # final app — open by double-clicking in any browser
SAT_CODEX_template.html         # HTML template (no word data — edited by developers)
build/
  extract_morphemes.js          # step 0: parses sat-vocab-roots.html → word_bank/morphemes.json (run once)
  import_words.js               # step 1: CSV + LLM enrichment → per-lesson JSON files
                                 #   --input FILE    optional alternate CSV path (used by fixtures/tests)
                                 #   --dry-run       preview without writing
                                 #   --enrich-only   re-enrich already-imported words
                                 #   --resume        restart from last processed word
  ingest_words.js               # step 2 (ongoing): markdown word list → new lesson JSON
                                 #   --input FILE    path to markdown word list
                                 #   --source LABEL  lesson ID, e.g. CUSTOM01
                                 #   --dry-run       preview without writing
  build_html.js                 # step 3: injects all word_bank/*.json into template → SAT_CODEX.html
  validate_schema.js            # release gate: fails if generated bank files are not schema-clean
word_bank/
  bank-WW07.json                # enriched word data per lesson (generated, do not edit manually)
  bank-WW08.json
  morphemes.json                # morpheme library (extracted from sat-vocab-roots.html by extract_morphemes.js)
sat-vocab-conventions.md        # etymology rules — LLM context for build scripts (existing)
WW_combined.csv                 # initial word bank source (existing)
FUTURE_PLANS.md                 # Supabase migration plan + monetization roadmap
```

#### Build process:

```bash
# First time setup
node build/extract_morphemes.js  # sat-vocab-roots.html → word_bank/morphemes.json (run once)
node build/import_words.js       # CSV → word_bank/bank-WW0*.json  (takes a while — LLM calls)
node build/build_html.js         # injects lesson blocks → SAT_CODEX.html
open SAT_CODEX.html              # done

# Adding new words later
node build/ingest_words.js --input new_words.md --source CUSTOM01
node build/build_html.js
```
