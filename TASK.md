# SAT_CODEX — Task List for Claude Code

**PRD Reference:** `SAT_CODEX_PRD.md`
**Etymology Conventions:** `sat-vocab-conventions.md`
**Word Bank Source:** `WW_combined.csv`
**Morpheme Source:** `sat-vocab-roots.html` ⚠️ ABSENT — see T-00

---

## Prerequisites

Before executing any task, verify all required source artifacts exist at the listed paths. If an artifact is missing, follow the noted fallback before proceeding.

| Artifact | Path | Present? | Fallback |
|----------|------|----------|---------|
| Word bank CSV | `WW_combined.csv` | ✅ YES | None — required to proceed |
| Etymology conventions | `sat-vocab-conventions.md` | ✅ YES | None — required for LLM enrichment |
| Morpheme source app | `sat-vocab-roots.html` | ❌ ABSENT | Skip T-02; use `word_bank/morphemes.json` (see T-00) |
| Morpheme JSON (fallback) | `word_bank/morphemes.json` | ❌ ABSENT | Must be created by T-00 before Phase 1 can proceed |

**⚠️ BLOCKER:** Both `sat-vocab-roots.html` and `word_bank/morphemes.json` are absent. T-02 cannot run and the fallback file does not exist. Complete **T-00** first to create `word_bank/morphemes.json` manually before attempting any Phase 1 task. T-02 is permanently skipped.

---

## Current Status — 2026-03-07

No code has been built. All tasks are PENDING. T-00 is new (added due to missing morphemes.json). T-02 is permanently SKIPPED (sat-vocab-roots.html absent).

| Task | Status | Notes |
|------|--------|-------|
| T-00 | **PENDING** | ⚠️ BLOCKER — create morphemes.json before Phase 1 |
| T-01 | PENDING | scaffold + package.json |
| T-02 | **SKIPPED** | sat-vocab-roots.html absent; T-00 replaces it |
| T-03 | PENDING | depends on T-00 (morphemes.json) |
| T-04 | PENDING | |
| T-05 | PENDING | |
| T-05b | PENDING | validate_schema.js as a build script (new) |
| T-06 | PENDING | |
| T-07 | PENDING | |
| T-08 | PENDING | |
| T-09 | PENDING | |
| T-10 | PENDING | |
| T-11 | PENDING | |
| T-12 | PENDING | |
| T-13 | PENDING | |
| T-14 | PENDING | |
| T-15 | PENDING | |
| T-16 | PENDING | |
| T-17 | PENDING | |
| T-18 | PENDING | |
| T-19 | PENDING | |
| T-20 | PENDING | |
| T-21 | PENDING | |
| T-22 | PENDING | |
| T-23 | PENDING | |
| T-24 | PENDING | |
| T-25 | PENDING | |
| T-26 | PENDING | |
| T-27 | PENDING | |
| T-28 | PENDING | |
| T-29 | PENDING | runs validate_schema.js (written in T-05b) |
| T-30 | PENDING | |
| T-31 | PENDING | |

---

## How to use this file

Work through tasks in order. Each task is self-contained with a clear output and acceptance criteria. Do not skip tasks — each phase depends on the previous. Mark tasks complete before moving on.

Phases:
- **Phase 0** — Project setup & morpheme creation (run once)
- **Phase 1** — Build pipeline (scripts that produce the word bank data)
- **Phase 2** — App shell (HTML template, routing, storage layer)
- **Phase 3** — Study engine (mastery logic, session management)
- **Phase 4** — Study modes (all 6 modes)
- **Phase 5** — Views (all 5 tabs)
- **Phase 6** — Polish (mobile, settings, session config)
- **Phase 7** — Integration test

---

## Phase 0 — Project Setup

### T-00 · Create word_bank/morphemes.json ⚠️ BLOCKER

**Reason:** `sat-vocab-roots.html` is absent so T-02 cannot run. `word_bank/morphemes.json` does not exist. This file is a hard prerequisite for T-03 (morpheme enrichment of word entries) and the entire Etymology module. It must be created before any Phase 1 work begins.

**Source material:** `sat-vocab-conventions.md` contains the complete morpheme system — all 14 semantic groups, notation rules, and the full set of prefixes, roots, and suffixes used in SAT vocabulary.

**Task:** Use Claude to generate `word_bank/morphemes.json` by prompting it with `sat-vocab-conventions.md` and asking it to produce a JSON array of all morpheme entries. Each entry must conform to this schema:

```json
{
  "affix": "CRED",
  "meaning": "to believe, trust",
  "type": "root",
  "groups": ["knowledge"],
  "examples": ["credulous", "incredulous", "credence", "credulity", "discredit"]
}
```

Notation rules (from `sat-vocab-conventions.md`):
- Prefixes: trailing hyphen (`bene-`, `mal-`)
- Roots: ALL CAPS, no hyphen (`CRED`, `SPEC`)
- Suffixes: leading hyphen (`-tion`, `-able`)

The output must cover at minimum:
- All prefixes listed in `sat-vocab-conventions.md` Sections 2.1 and Groups 1–14 (target: ~57)
- All roots listed in Groups 1–14 (target: 130+)
- All suffixes listed in Section 5.2 and Groups 13–14 (target: ~35)

After generating, create the `word_bank/` directory and write the file there. Commit it — this is the canonical morpheme source of truth for the entire v1 build.

**Done when:** `word_bank/morphemes.json` exists, is valid JSON, and contains ≥ 200 entries covering all three types, with all affixes following the notation rules above.

---

### T-01 · Scaffold project structure

Create the following directory structure. Do not create placeholder files — only the directories and `package.json`.

```
SAT_CODEX/
  build/
  word_bank/
  SAT_CODEX_template.html   (empty for now)
  package.json
```

`package.json` should include:
- `"type": "module"`
- Dependencies: `@anthropic-ai/sdk`, `csv-parse`, `node-fetch` (if Node < 18), `uuid` (for UUID v5 generation)
- Scripts: `"extract"`, `"import"`, `"ingest"`, `"build"`, `"validate"` mapping to each build script

**Done when:** `npm install` runs without errors from the project root.

---

### T-02 · extract_morphemes.js — **SKIPPED**

> **`sat-vocab-roots.html` is absent. Do not attempt this task. `word_bank/morphemes.json` is created by T-00 instead. Every reference to `word_bank/morphemes.json` in subsequent tasks reads the file produced by T-00.**

~~**PRD ref:** Section 7.2~~

~~Write `build/extract_morphemes.js`. This script parses `sat-vocab-roots.html` (the existing morpheme reference app in the project directory) and writes `word_bank/morphemes.json`.~~

Parse the HTML to extract all morpheme entries. Each entry must conform to this schema:

```json
{
  "affix": "CRED",
  "meaning": "to believe, trust",
  "type": "root",
  "groups": ["knowledge"],
  "examples": ["credulous", "incredulous", "credence", "credulity", "discredit"]
}
```

Notation rules (from `sat-vocab-conventions.md`):
- Prefixes: trailing hyphen (`bene-`, `mal-`)
- Roots: ALL CAPS, no hyphen (`CRED`, `SPEC`)
- Suffixes: leading hyphen (`-tion`, `-able`)

Output: `word_bank/morphemes.json` — a single JSON array of all morpheme objects.

Log a count summary on completion: `Extracted: X prefixes, Y roots, Z suffixes → word_bank/morphemes.json`

**Done when:** `node build/extract_morphemes.js` runs without errors and `word_bank/morphemes.json` exists with at least 200 entries covering all three types.

**Fallback (if `sat-vocab-roots.html` is absent):** Skip this task. Ensure `word_bank/morphemes.json` is committed to the repository with valid morpheme entries before proceeding to Phase 1. See the Prerequisites section above.

---

## Phase 1 — Build Pipeline

### T-03 · import_words.js

**PRD ref:** Sections 6.3, 11, 13

Write `build/import_words.js`. This is the most complex build script — it converts `WW_combined.csv` into enriched per-lesson JSON files using the Claude API.

**Step 1 — Parse and normalize CSV**

Read `WW_combined.csv` (columns: `Source, ID, Word, Part of Speech, Definition, Sentence Example`).

Normalization rules:
- Trim all leading/trailing whitespace from every field
- `slug` = `word.trim().toLowerCase()`
- Normalize `pos` to canonical set: `n | v | adj | adv | conj | prep | pron` — map variants like `"v "`, `"adj."`, `"n."` accordingly; set to `null` if unrecognizable
**Row classification** — applied to each CSV row in sequence:
- `ID` present **and** `Word` present → **headword**: generate deterministic `id` UUID v5 from `source + word.toLowerCase() + pos` (using the hardcoded namespace UUID), `is_derived: false`, `base_slug: null`; initialize a new `Map<pos, entry>` for this headword group with this entry keyed by its normalized `pos`
- `ID` blank **and** `Word` present **and** the normalized word matches the current headword's normalized word → **alternate sense** of the current headword group. Maintain a `Map<pos, entry>` for the current headword group (the headword entry plus any POS siblings created so far):
  - if the row's normalized `pos` already exists in the group's pos map (whether that entry is the headword or an already-created sibling), append the row's `Definition` to that existing entry's definition, separated by `; `
  - if the row's normalized `pos` is new (not yet in the pos map), create a **POS sibling** entry using the current headword's `word` display value, add it to the pos map, assign a deterministic UUID as `id` (from `source + word.toLowerCase() + pos` using a hardcoded namespace UUID like `1b671a64-40d5-491e-99b0-da01ff1f3341`), `slug` = normalized word (convenience key, not unique), `is_derived: false`, `base_slug: null`
- `ID` blank **and** `Word` present **and** the normalized word differs from the current headword's normalized word → **derived form**: `is_derived: true`, `base_slug` = slug of the most recent headword with the same `Source` value
- `ID` blank **and** `Word` blank → legacy CSV edge case. Treat the row as if `Word` repeated the current headword, apply the alternate-sense rules above, and log a warning because the current working CSV should not contain blank-word rows.
- Deduplicate only exact duplicate normalized rows (`source + word + pos + definition`); do not treat same-word alternate-sense rows as duplicates
- Group rows by `Source` value — each unique source becomes one lesson file

**Implementation example:** if `Epidemic` is the current noun headword and the next row is `ID` blank, `Word = "Epidemic"`, `pos = adj`, keep the noun entry with its UUID and `slug = "epidemic"`, and create a sibling adjective entry with a new UUID, `slug = "epidemic"`, and `word = "Epidemic"`. The two entries are distinguished by `id`, not by slug.

**Step 2 — LLM enrichment**

For each word object, call the Claude API (`claude-sonnet-4-6` model) with:
- System prompt: contents of `sat-vocab-conventions.md` as context
- User prompt: instruct Claude to return a JSON object with these fields added: `synonyms[]`, `morpheme_breakdown{}`, `sat_trap`, `tags[]`, `difficulty` (1/2/3), and an enriched `example` sentence in SAT academic register

LLM output schema for each word (matches PRD Section 5 word entry object):
```json
{
  "synonyms": ["string"],
  "morpheme_breakdown": {
    "parts": [{ "affix": "string", "meaning": "string", "type": "prefix|root|suffix" }],
    "bridge": "string",
    "etymology_note": null
  },
  "sat_trap": null,
  "tags": ["string"],
  "difficulty": 2,
  "example": "string"
}
```

Validate each LLM response before saving (normalize `part_of_speech` → `pos` and `sentence_example` → `example` if the LLM uses those variants — see PRD Section 5.1):
- `synonyms` array length ≤ 8
- `difficulty` is 1, 2, or 3
- `morpheme_breakdown.parts` notation matches conventions (prefix = trailing hyphen, root = ALL CAPS, suffix = leading hyphen)
- If validation fails, log to `word_bank/import_errors.log` and retain the un-enriched word with original CSV data

**Retry / backoff:** On transient Claude API errors (rate limit, timeout, 5xx), retry up to 3 times with exponential backoff: 1 s → 2 s → 4 s. After 3 failures, log and advance to the next word.

**Error log format** — one JSON line per failure, appended to `word_bank/import_errors.log`:
```json
{ "key": "WW07:benevolent:adj", "error": "validation_failed", "reason": "difficulty not in [1,2,3]", "raw_response": "...", "timestamp": "2026-03-07T10:00:00Z" }
```

**Manual review path:** Failed words retain their un-enriched CSV data and are still written to the output JSON. After the run, review `word_bank/import_errors.log`, manually fix those entries in `word_bank/bank-*.json`, then re-run `build_html.js` — no re-enrichment needed.

**Release gate:** fallback un-enriched entries are allowed during import runs so progress is not blocked, but a release build is not clean until `build/validate_schema.js` passes. Generated `word_bank/bank-*.json` files must be manually corrected before final acceptance if validation fails.

**Step 3 — Resume support**

Write a progress checkpoint file `word_bank/.import_progress.json` after each successfully enriched word. The checkpoint key is `source:slug:pos` (e.g., `"WW07:benevolent:adj"`) — this is stable even if CSV row order changes between runs:

```json
{ "completed": ["WW07:benevolent:adj", "WW07:tenacious:adj"], "completed_count": 2 }
```

On `--resume` flag, read this file and skip all entries whose `source:slug:pos` key already appears in `completed`. This allows restarting after API failures without re-processing done words.

**Step 4 — Output**

Write one file per source group: `word_bank/bank-{SOURCE}.json` — a JSON array of enriched word objects.

**CLI flags:**
- `--input FILE` — optional alternate CSV path; defaults to `WW_combined.csv`
- `--dry-run` — log output to console, do not write files
- `--enrich-only` — skip CSV parsing, re-run enrichment on existing `word_bank/bank-*.json` files
- `--resume` — skip already-processed words using checkpoint file

**Done when:**
- `node build/import_words.js --dry-run` outputs valid word objects for the first 5 words without API errors
- `--resume` correctly skips already-completed words on a second run (verify via checkpoint file)
- `--enrich-only` re-enriches an existing `word_bank/bank-WW07.json` without re-parsing the CSV (verify by temporarily corrupting one `synonyms` field, running `--enrich-only`, and confirming it is corrected)

> **Note:** `build/validate_schema.js` (used as the release gate in T-03) is written in **T-05b**, not T-29. T-29 only runs it. Do not attempt to use it before T-05b is complete.

---

### T-04 · ingest_words.js

**PRD ref:** Sections 6.4, 11

Write `build/ingest_words.js`. Accepts a markdown file of new words and appends enriched entries to a target lesson JSON file.

Input format (`--input`):
```markdown
# New Words
tenacious
perfidious
loquacious
```

For each word:
1. Call Claude API (`claude-sonnet-4-6`) with a **full-schema enrichment prompt** — unlike T-03, there is no CSV to supply base fields, so the LLM must return the complete runtime schema: `word`, `slug`, `pos`, `definition`, `example`, `source`, `source_id` (always `null`), `difficulty`, `synonyms`, `sat_trap`, `morpheme_breakdown`, `tags`. Use the same `sat-vocab-conventions.md` system prompt and the same tag enum from PRD Section 5.3.
2. Validate response with the same field-level rules as T-03 (plus required non-empty: `word`, `slug`, `pos`, `definition`)
3. Set `is_derived: false` and `base_slug: null` on every ingest entry — the markdown ingest path does not support derived forms
4. Generate the deterministic `id` from `source + word.toLowerCase() + pos` (using the same hardcoded namespace UUID) and check whether that `id` already exists in `word_bank/bank-{SOURCE}.json` — if yes, skip and log
5. Append new entry to `word_bank/bank-{SOURCE}.json`

**CLI flags:**
- `--input FILE` — path to markdown word list (required)
- `--source LABEL` — lesson ID for output file, e.g. `CUSTOM01` (required)
- `--dry-run` — preview JSON output, do not write
- `--resume` — skip words already in the target file

**Done when:** `node build/ingest_words.js --input test_words.md --source TEST --dry-run` outputs valid enriched word objects.

---

### T-05 · build_html.js

**PRD ref:** Sections 6.1, 6.2, 15

Write `build/build_html.js`. Reads `SAT_CODEX_template.html` and all `word_bank/bank-*.json` and `word_bank/morphemes.json` files, then injects them as `<script type="application/json">` blocks and writes the final `SAT_CODEX.html`.

Injection target: the template must contain the comment `<!-- WORD_BANK_INJECT -->`. The script replaces this comment with one block per lesson file.
*CRITICAL: Before injecting the JSON strings, you must escape any occurrences of `</script>` (e.g., by replacing them with `<\\/script>`) to prevent premature script tag closure!*

```html
<script type="application/json" id="bank-WW07">[...json...]</script>
<script type="application/json" id="bank-WW08">[...json...]</script>
<script type="application/json" id="morphemes">[...json...]</script>
```

Also inject a `<script type="application/json" id="lesson-index">` block listing all available lesson IDs and their word counts. Define a `LESSON_LABELS` mapping at the top of `build_html.js` to provide human-readable labels; fall back to the raw source ID if a key is absent:

```js
// build/build_html.js — top of file
const LESSON_LABELS = {
  WW07: 'Word Within the Word — Book 7',
  WW08: 'Word Within the Word — Book 8',
  // add new entries here when new lesson sources are introduced
};
// Usage: label = LESSON_LABELS[id] ?? id
```

Example of the injected block (counts are computed from the actual loaded JSON arrays):
```json
[
  { "id": "WW07", "label": "Word Within the Word — Book 7", "count": 312 },
  { "id": "WW08", "label": "Word Within the Word — Book 8", "count": 298 }
]
```

Log file size of the final `SAT_CODEX.html` on completion.

**Done when:** `node build/build_html.js` produces a `SAT_CODEX.html` file that opens in Chrome without errors and whose source contains all expected `<script type="application/json">` blocks.

---

### T-05b · validate_schema.js (build tool)

**PRD ref:** Sections 11.4, 15

Write `build/validate_schema.js` as part of the build pipeline. This task is separated from T-29 (which only *runs* the script as an integration check) because T-03 references it as a release gate — it must exist before import runs complete.

**Checks per word object in every `word_bank/bank-*.json`:**
- `id` is present, valid UUID v5 format, and unique across all loaded `bank-*.json` files
- Required fields non-empty: `slug`, `word`, `pos`, `definition`, `example`, `source`
- `pos` is one of: `n`, `v`, `adj`, `adv`, `conj`, `prep`, `pron` (or null)
- `tags` array: each value is a valid slug from the 14-group canonical enum (PRD §5.3)
- `difficulty` is `1`, `2`, or `3`
- `is_derived` is a boolean
- `morpheme_breakdown.parts[].type` is `prefix`, `root`, or `suffix`
- `morpheme_breakdown.parts[].affix` follows notation rules (prefix = trailing hyphen, root = ALL CAPS no hyphen, suffix = leading hyphen)

Log all violations as `[FAIL] slug: field — reason`. Exit code 1 if any violations; exit 0 if clean.

**CLI:** `node build/validate_schema.js`

Add `"validate": "node build/validate_schema.js"` to `package.json` scripts.

**Done when:** Script exits 0 against a clean fixture file and exits 1 with specific violation messages against a fixture containing a word with `difficulty: 5` and a word with an invalid tag slug.

---

## Phase 2 — App Shell

### T-06 · HTML template & CSS

**PRD ref:** Sections 12.1, 12.2, 12.3

Write `SAT_CODEX_template.html`. This is the app shell — all CSS, JS structure, and routing. No word data yet (that comes from `build_html.js`).

**Design:**
- Palette: dark navy `#0f1b2d` / warm cream `#f5f0e8` / gold accent `#c8a84b`
- **No external font CDN** — the file must render correctly with network fully disabled. Use system font stacks: `Georgia, "Times New Roman", serif` for display words; `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` for UI chrome
- Mobile-first fluid layout; max-width 480px on mobile, 800px on desktop
- Touch targets ≥ 44×44px

**App structure:**
- Single `<div id="app">` that the JS router renders into
- Bottom navigation bar with 5 tabs (fixed to bottom): **Home · Study · Words · Etymology · Stats**
- Persistent header with app name left and "Save" button (floppy disk icon) pinned top-right
- `<!-- WORD_BANK_INJECT -->` comment placed at end of `<body>` before closing tag

**JS architecture:**
- Single-file vanilla JS (no frameworks, no imports)
- Router: `showView(viewName, opts)` function that hides all views and shows the target `<div data-view="...">`
  - `opts.returnTo` — optional view name to return to (used by "Study this word" → Word Detail flow, PRD §14). Store in `window.APP._returnView`. After a single-word session ends, `showView` must navigate to `_returnView` instead of `home`.
  - `opts.wordId` — optional UUID to pre-populate a view (e.g., passing a word ID to `word-detail`)
- All view `<div>` elements exist in the DOM but are hidden by default; only the active view is visible
- State object: `window.APP = { progress: {}, profile: {}, sessions: [], activeLesson: null, activeLessonWords: [], _returnView: null }`

**Done when:** Opening `SAT_CODEX_template.html` in a browser shows the nav bar, header with Save button, and switching tabs renders without errors (views can be empty placeholders at this stage).

---

### T-07 · Storage layer (localStorage + JSON file)

**PRD ref:** Sections 4.2–4.5

Write the storage module as a `<script>` block in the template. All storage operations go through this module — no direct `localStorage` access anywhere else in the app.

**Functions to implement:**

```js
Storage.load()         // reads localStorage → populates window.APP
Storage.save()         // writes window.APP → localStorage (called after every study event)
Storage.exportJSON()   // serializes ONLY { version, profile, progress, sessions } from window.APP → download or File System API write
Storage.importJSON(file) // reads a File object → merges with window.APP (JSON wins on conflict)
```

**Merge rules on import (PRD Section 4.5):**
- For each word in `progress`, keep the record with the higher `attempt_count`
- Sessions: merge by `id`, drop duplicates
- Profile: imported file wins

**File System Access API (Chrome desktop):**
- On first `exportJSON()` call, use `window.showSaveFilePicker()` to get a file handle and store it in `window.APP._fileHandle`
- On subsequent calls this session, write directly via the stored handle (no picker prompt)
- If `showSaveFilePicker` is unavailable, fall back to `<a download>` trigger
*(Note: localStorage cannot store FileSystemHandles. The handle will be lost on page reload. The user will be prompted with the save picker again on their first save of each new browser session. This is expected.)*

**Unclosed session cleanup (PRD Section 14):**
- In `Storage.load()`, after loading sessions from localStorage, find any session with `started_at` but no `ended_at`
- Set `ended_at = started_at` (zero duration) and re-save

**Done when:** `Storage.load()` populates `window.APP` correctly; `Storage.save()` persists changes; `Storage.exportJSON()` downloads a valid JSON file; `Storage.importJSON()` correctly merges a file.

---

### T-08 · First launch & profile setup

**PRD ref:** Sections 4.4, 4.5

**First-launch flow (no localStorage):**

On `Storage.load()`, if `window.APP.profile.name` is empty or null, render a first-launch screen instead of the dashboard:

- Full-screen centered card with app name and a single prompt: "What's your name?"
- Text input + "Start studying" button
- On submit: set `window.APP.profile = { name, daily_goal: 10, created_at: now }`, call `Storage.save()`, navigate to Home view

The daily goal is always configurable later in Settings (covered in T-23).

**Returning-user banner (profile exists in localStorage, PRD §4.5):**

On `Storage.load()`, if `window.APP.profile.name` is set (returning user), render a **non-blocking banner** at the top of the Home view (not a modal, does not block interaction):

- Text: "Load your progress file to sync from another device"
- A "Load file" button that triggers `Storage.importJSON()` via a hidden `<input type="file" accept=".json">`
- Banner dismisses after a file is loaded or after the user explicitly closes it (×)
- Banner only appears once per session — dismissed state is stored in `window.APP._bannerDismissed` (not persisted to localStorage)

**Done when:**
- Opening a fresh browser (no localStorage) shows the name prompt; submitting a name navigates to Home and persists on reload
- Opening with existing localStorage shows the Home view directly with the non-blocking sync banner visible
- Dismissing the banner hides it for the rest of the session but it reappears on the next page load

---

### T-09 · Lesson & morpheme loaders

**PRD ref:** Section 6.1

Write the lesson loader as a `<script>` block:

```js
Lessons.getIndex()        // parses <script id="lesson-index"> → array of {id, label, count}
Lessons.load(id)          // parses <script id="bank-{id}"> → array of word objects; caches in memory
Lessons.getWordById(id)   // finds a word by UUID across all currently loaded lessons (preferred — UUID is unique)
Lessons.getWord(slug)     // finds a word by slug — returns first match (convenience; slug not unique for POS siblings)
Lessons.getAllLoaded()     // returns flat array of all words across loaded lessons
Morphemes.load()          // parses <script id="morphemes"> → array of morpheme objects; caches in memory
Morphemes.getAllByAffix(affix) // returns array of morpheme objects matching exact affix (to handle homographs safely)
Morphemes.filter(opts)    // filters by { type?, group?, query? }
```

- Use `el._parsed` caching — parse each JSON block only once per session
- `Lessons.load()` and `Morphemes.load()` are the only places `JSON.parse` is called on embedded app data
- `Morphemes.filter()` must support case-insensitive search over affix and meaning

**Done when:** `Lessons.getIndex()` returns the correct lesson list; `Lessons.load('WW07')` returns an array of word objects; `Morphemes.load()` returns the morpheme array; repeated calls return cached data without re-parsing.

---

## Phase 3 — Study Engine

### T-10 · Mastery scoring engine

**PRD ref:** Sections 5 (mastery scoring), 14 (implementation notes)

Write the mastery module as a `<script>` block:

```js
Mastery.recordResult(id, result)  // prepends result to recent_results[], trims to 5, recalculates score; id = word entry UUID
Mastery.getScore(id)              // returns current mastery_score (0–100)
Mastery.getStatus(id)             // returns 'new' | 'learning' | 'reviewing' | 'mastered'
Mastery.getSummary()              // returns { new, learning, reviewing, mastered } counts
```

**Score formula:**
```
weights = [0.40, 0.25, 0.15, 0.10, 0.10]
values  = { correct: 100, easy: 100, hard: 50, again: 0, incorrect: 0 }
score   = sum(recent_results[i] mapped to value * weight[i])
```

**Status thresholds:**
- 0–19 → `new`
- 20–49 → `learning`
- 50–79 → `reviewing`
- 80–100 → `mastered` (set `mastered_at` timestamp if transitioning into mastered for first time)

After `recordResult()`, always call `Storage.save()`.

**Done when:** Unit-testable — call `Mastery.recordResult(word.id, 'correct')` five times (using a word object from the test bank) and verify `getStatus(word.id)` returns `'mastered'`; call with mixed results and verify score math is correct.

---

### T-11 · Session manager

**PRD ref:** Section 4.3 (Session object), Section 14

Write the session module:

```js
Session.start(mode)     // creates session object, stores in localStorage, returns session id
Session.recordEvent(sessionId, wordId, result, responseTimeMs)  // updates WordProgress keyed by word entry `id` (UUID) for vocabulary modes; etymology updates session stats only
Session.end(sessionId)  // sets ended_at, computes duration_sec, pushes to window.APP.sessions, calls Storage.save()
Session.getStreak()     // computes streak from sessions[].started_at (PRD Section 14)
```

**Streak logic (PRD Section 14):** Count consecutive calendar days (local time) ending with today that contain at least one session. Streak does not reset until a full day passes with no session.

**Etymology rule:** when `mode === 'etymology'`, `Session.recordEvent()` records the result only inside the active session summary/stat path. It must not call `Mastery.recordResult()`, must not create `_morpheme_*` keys, and must not write any `WordProgress` entry. Pass `null` as `wordId` for etymology events.

**Done when:** `Session.start('flashcard')` creates a valid session; `Session.end()` closes it with correct duration; `Session.getStreak()` returns 1 after one session today and 0 if the only session was 2 days ago.

---

## Phase 4 — Study Modes

All modes share this contract:
- Accept a `config` object: `{ words: WordObject[], sessionId: string }`
- Render into `<div data-view="study">`
- Call `Session.recordEvent()` after each answer
- Show etymology panel (collapsed by default in test modes, expanded in flashcard)
- On session complete, call `Session.end()` and show a results summary screen before returning to Home

---

### T-12 · Flashcard mode

**PRD ref:** Section 8.1

- Full-screen card: word on front (large serif font), definition + etymology panel + example + synonyms on back
- Tap anywhere / spacebar to flip
- After flip: three buttons — **Again** / **Hard** / **Easy** (map to result codes: `again`, `hard`, `easy`)
- Arrow keys: left = Again, down = Hard, right = Easy
- Swipe left/right on mobile (touch events) to rate
- Etymology panel: collapsed on front, expanded on back — tap to toggle
- Progress bar at top showing cards remaining in session

**Done when:** A full flashcard session completes, all results are recorded, and `Mastery.getScore()` updates correctly.

---

### T-13 · Multiple choice — definition

**PRD ref:** Sections 8.2, 8.7

- Word displayed at top
- 4 answer choices rendered as tappable buttons
- Distractor selection: follow priority order in PRD Section 8.7
- On tap: immediate feedback — correct answer turns green, selected wrong answer turns red, correct answer revealed if wrong
- After feedback: etymology panel auto-expands, "Next" button appears
- Result: `correct` or `incorrect`
- **Floor check:** if fewer than 4 words available, show fallback notice and switch to flashcard (PRD Section 8.7)

**Done when:** 10-word session completes without errors; distractors are never the correct answer; floor fallback triggers correctly with a 3-word lesson.

---

### T-14 · Fill in the blank

**PRD ref:** Section 8.3

- Display `word.example` sentence with the target word replaced by `_______`
- 4 answer choices (word forms, not definitions) — distractors from same lesson
- On answer: reveal correct word in sentence, show full definition + etymology
- Result: `correct` or `incorrect`

**Done when:** Blanked sentences display correctly; correct word is always one of the 4 choices.

---

### T-15 · Context clues drill

**PRD ref:** Section 8.4

- Display `word.example` sentence with the target word **present and visible** (not blanked)
- 4 answer choices are **definitions**, not words
- Student must pick the definition that matches the word as used in context
- After answer: etymology panel expands
- Result: `correct` or `incorrect`

**Done when:** Sentence displays with word intact; definition choices are plausible; correct answer is always included.

---

### T-16 · Synonym match

**PRD ref:** Section 8.5

- Word displayed at top
- A grid of 6–8 terms shown — some are synonyms from `word.synonyms[]`, others are non-synonyms pulled from other words in the loaded lesson
- Student taps all synonyms (multi-select), then confirms
- Correct synonyms that were missed are highlighted after submission
- Result: `correct` if all synonyms selected and no non-synonyms; `incorrect` otherwise
- **Graceful skip:** if `word.synonyms` is empty, skip this word silently in the session queue

**Done when:** Mode runs with a word that has synonyms; correctly skips words without synonyms.

---

### T-17 · Etymology drill

**PRD ref:** Section 7.3

Two sub-modes, randomly alternated:
1. Show morpheme affix (e.g., `circum-`) → student picks correct meaning from 4 choices
2. Show meaning (e.g., `"around"`) → student picks correct morpheme affix from 4 choices

Source data: `word_bank/morphemes.json` via `Morphemes.load()`.

Distractors: 3 other morphemes of the same `type` (all prefixes, or all roots, etc.).

Result: `correct` or `incorrect` — recorded in the active etymology session summary only. Do not create `_morpheme_*` progress keys and do not write to `window.APP.progress`.

**Done when:** Both sub-modes render correctly; distractors are always the same structural type as the correct answer.

---

## Phase 5 — Views

### T-18 · Home (dashboard)

**PRD ref:** Section 10.1

Render `<div data-view="home">` with:

- **Welcome line:** "Welcome back, [name]" or "Good morning/afternoon/evening, [name]"
- **Streak counter:** flame icon + number of consecutive study days (`Session.getStreak()`)
- **Daily progress ring:** SVG circle showing words studied today vs `profile.daily_goal`; label "X / Y words today"
- **Mastery donut chart:** four-segment donut (New/Learning/Reviewing/Mastered) with legend; data from `Mastery.getSummary()` (For the SVG arc paths, you will need to calculate coordinates using `Math.sin` and `Math.cos` for each arc segment.)
- **"Words to review" queue:** up to 20 words with status `learning` or `reviewing`, sorted by `last_seen_at` ASC; each word is tappable → goes to Word Detail; overflow badge "20 of N due" (PRD Section 14). Build this list by iterating `window.APP.progress` entries (UUID-keyed) and calling `Lessons.getWordById(id)` to resolve each word object for display — skip entries whose `id` is not found in any loaded lesson.
- **Last session summary:** mode name, score (X/Y correct), time elapsed, shown as a small card

**Done when:** All sections render with real data after completing one study session.

---

### T-19 · Word Detail page

**PRD ref:** Section 9

Accessible from any word tap in any view. Renders `<div data-view="word-detail">`.

Displays:
- Word (large serif) + part of speech badge + mastery status badge (color-coded)
- Definition
- Etymology panel: morpheme parts displayed as `[affix] (meaning)` chips connected by `+` signs, followed by bridge sentence in italics; if `etymology_note` is set, show note instead of bridge
- Example sentence
- Synonyms as tappable chips — tapping a synonym navigates to that word using `Lessons.getWord(slug)` (first-match); first match is correct behavior because `synonyms[]` stores plain word strings (not UUIDs), and synonyms refer to the canonical headword form, not a specific POS sibling
- SAT trap note (if present) in a highlighted warning box
- Personal notes textarea — auto-saves to `WordProgress.notes` on blur via `Storage.save()`
- "Study this word" button → launches single-word flashcard session (PRD Section 14: returns to this page after rating)
- Back button → returns to previous view

**Done when:** All fields render correctly for a word with a full morpheme breakdown; notes persist after page reload; "Study this word" returns to the detail page after the card is rated.

---

### T-20 · Words tab (full word list)

**PRD ref:** Section 12.2

Render `<div data-view="words">` with:

- Search bar (filters by word, definition, or synonym — client-side, searches loaded lessons only)
- Filter chips: All / New / Learning / Reviewing / Mastered / by lesson source
- Sorted list of matching words — each row shows word, POS, mastery status badge, mastery score bar
- Tapping any word → Word Detail page
- "Load lesson" prompt if no lessons are loaded yet — shows lesson index with word counts

Note: only words from **loaded lessons** are searchable. Words in unloaded `<script>` blocks are not in memory.

**Done when:** Search filters correctly; status filter works; lesson load prompt appears when no lessons loaded.

---

### T-21 · Etymology module

**PRD ref:** Section 7.3

Render `<div data-view="etymology">` with:

**Browse view:**
- Filter tabs: All / Prefixes / Roots / Suffixes
- Semantic group filter dropdown (14 groups from PRD Section 7.2)
- Search by affix or meaning
- Grid/list of morpheme cards — each shows affix, meaning, type badge

**Morpheme detail card (modal or sub-view):**
- Affix (large), meaning, type, semantic group(s)
- Example words list — each tappable if the word exists in the loaded bank (cross-reference by `word.morpheme_breakdown.parts[].affix`)
- Count: "Found in X words in your loaded lessons"

**"Drill this group" button:** launches Etymology drill mode (T-17) filtered to the current semantic group.

Use `Morphemes.filter()` for browse/search/filter behavior and `Morphemes.getAllByAffix()` for detail lookup.

**Done when:** Browse, filter, and search all work; morpheme detail shows correct example words; drill launches correctly.

---

### T-22 · Stats page

**PRD ref:** Section 10.2

Render `<div data-view="stats">` with:

- **Words mastered over time** — line chart (x = date, y = cumulative mastered count) — **inline SVG only**, no CDN chart library
- **Accuracy by mode** — bar chart: correct % per mode from session history — **inline SVG only**
- **Weakest words** — table of 20 words with lowest `mastery_score`, ascending; each row tappable → Word Detail
- **Strongest words** — 20 most recently mastered words, sorted by `mastered_at` DESC
- **Semantic group breakdown** — horizontal bar chart: average mastery score per `tag` group (slugs from PRD Section 5.3) — **inline SVG only**

`Words by status` is intentionally out of scope for the Stats page in v1; the Words tab is the canonical place for filterable word-status browsing.

All charts and tables built from `window.APP.progress` and `window.APP.sessions` — no external data fetch. When iterating `window.APP.progress` to build the Weakest/Strongest tables, call `Lessons.getWordById(id)` to resolve each progress entry's UUID to a word object for display — skip entries whose `id` is not found in any loaded lesson.

**Done when:** All 5 stat sections render with real data after completing 3+ study sessions.

---

## Phase 6 — Polish & Settings

### T-23 · Settings screen

Add a Settings option accessible from the Home view header or nav. Settings is not a nav tab — it is a modal or sub-page. Contains:

- **Name field** — editable, auto-saves on blur
- **Daily goal** — numeric stepper (range 5–50, step 5), default 10; saves to `profile.daily_goal`, immediately reflected on dashboard ring
- **Reset progress** — destructive action; requires confirmation ("Type RESET to confirm"); clears `window.APP.progress` and `window.APP.sessions` but preserves profile

**Done when:** Name and daily goal changes persist after page reload; reset clears progress correctly.

---

### T-24 · Session configuration screen

**PRD ref:** Section 8.8

Before any study mode launches, show a configuration screen:

- **Mode selector** — icon cards for each of the 6 modes; tapping selects it
- **Lesson selector** — shows `Lessons.getIndex()` list; at least one lesson must be selected; tapping loads the lesson if not already in memory
- **Word filter** — pill selector: All / New only / Weak (score < 50) / By semantic group
- Lesson selection already covers source scoping in v1; do not add a separate `By source` word-filter pill.
- **Session length** — segmented control: 10 / 20 / 30 words
- **Start** button — disabled until a mode and lesson are selected; validates distractor floor (PRD Section 8.7) and shows warning if mode falls back to flashcard

**Done when:** Configuration correctly filters word pool; session launches with the correct subset of words; distractor floor warning appears when needed.

---

### T-25 · Mobile polish

**PRD ref:** Section 12.3

Verify and fix the following on iPhone and iPad (Mobile Safari):

- All touch targets ≥ 44×44px
- No hover-only interactions (all interactive elements respond to `touchstart`/`click`)
- Flashcard swipe: implement `touchstart`/`touchend` swipe gesture — swipe left = Again, swipe right = Easy (with visual swipe indicator)
- Viewport meta tag: `<meta name="viewport" content="width=device-width, initial-scale=1">`
- Prevent double-tap zoom on buttons: `touch-action: manipulation` in CSS
- iOS Safari "Save" button: confirm download flow works (no `showSaveFilePicker` — falls back to `<a download>`)
- Test: open `SAT_CODEX.html` by AirDropping or emailing to an iPhone, or opening via Files app

**Done when:** Full flashcard session completable on iPhone without layout issues; swipe gesture works; Save produces a downloadable file.

---

## Phase 7 — Integration Test

### T-26 · End-to-end build and run test

Run the full pipeline from scratch and verify the complete user journey:

```bash
node build/extract_morphemes.js
node build/import_words.js --resume    # use --resume to continue from checkpoint if needed
node build/build_html.js
open SAT_CODEX.html
```

Complete the following user journey manually:

1. First launch → enter name → land on Home dashboard
2. Load lesson WW07 from the Words tab
3. Start a 10-word Multiple Choice session → complete it
4. Verify mastery scores updated for studied words (check Words tab)
5. Start a 10-word Flashcard session → complete it
6. Visit Stats page → verify session appears in history and charts update
7. Visit Etymology module → browse Negation group → tap a morpheme → tap an example word → verify Word Detail loads
8. Add a personal note to a word → reload page → verify note persisted
9. Click Save → confirm `SAT_CODEX_progress.json` downloaded
10. Clear localStorage in browser DevTools → reload → import saved JSON → verify progress restored

**Done when:** All 10 steps complete without errors or data loss.

---

### T-27 · Stale ID & edge case hardening

**PRD ref:** Section 14

Verify these edge cases work without crashing:

- Load a `progress.json` that contains `id` keys not present in any loaded lesson → app loads silently, unknown entries ignored
- Start a multiple choice session with exactly 4 words loaded → distractors work; with 3 words → falls back to flashcard with notice
- Open app after an unclosed session in localStorage → session is closed with zero duration, no error
- Synonym match with a word that has no synonyms → word is silently skipped in the session queue
- Etymology drill with a lesson loaded that has zero morpheme_breakdown data → falls back to morphemes.json as sole data source

**Done when:** All 5 edge cases handled gracefully — no unhandled exceptions, no blank screens.

---

### T-28 · CSV import classification fixture test

**PRD ref:** Section 6.3 (row classification)

Create a minimal fixture CSV `build/test/fixtures/classification_test.csv` with five rows covering same-POS merge, different-POS sibling creation, same-POS sibling re-merge, and a derived form:

```csv
Source,ID,Word,Part of Speech,Definition,Sentence Example
TEST,1.1,Testword,adj,A made-up headword.,The testword was clearly invented.
TEST,,Testword,adj,An alternate adjectival sense of testword.,The testword seemed newly nuanced.
TEST,,Testword,n,An alternate noun sense of testword.,The testword lingered as a concept.
TEST,,Testword,n,A second noun sense that should merge into the existing noun sibling.,The testword took on another dimension.
TEST,,Testwordly,adv,A derived adverb form.,He spoke testwordly.
```

Run `node build/import_words.js --input build/test/fixtures/classification_test.csv --dry-run` and assert:

1. Row 1 produces one headword entry (`is_derived: false`, `base_slug: null`)
2. Row 2 is merged into row 1's definition (same `pos = adj`) — definition is appended with `; `
3. Row 3 creates a separate noun sibling entry with `word = "Testword"`, `slug = "testword"`, and a distinct `id` (UUID) different from the adjective headword's `id`
4. Row 4 is merged into the noun sibling created in row 3 (same `pos = n`) — definition is appended with `; `; no new entry is created and no new UUID is generated
5. Row 5 produces one derived form entry (`is_derived: true`, `base_slug: "testword"`)

**Done when:** Dry-run output contains exactly 3 word objects (merged adjective headword, noun sibling with two definitions, derived form). An importer that incorrectly creates a fresh sibling on row 4 would produce 4 objects and fail this check.

---

### T-29 · Build output schema consistency check

**PRD ref:** Section 5 (canonical runtime schema), Section 5.3 (tag enum)

> **Note:** `build/validate_schema.js` was written in **T-05b**. This task only runs it against the fully enriched word bank as the final release gate.

After completing the full build pipeline, run `node build/validate_schema.js` against all `word_bank/bank-*.json` files. This script is the release gate for generated bank files. Import-time fallback rows may exist temporarily after failed enrichment, but the build is not release-ready until all such rows are manually corrected and this script exits 0.

**Checks per word object:**
- `id` is present, valid UUID v5 format, and unique across all loaded `bank-*.json` files
- Required fields present and non-empty: `slug`, `word`, `pos`, `definition`, `example`, `source`
- `tags` array: each value must be a valid slug from the canonical enum in PRD Section 5.3
- `difficulty` is `1`, `2`, or `3`
- `is_derived` is a boolean
- `morpheme_breakdown.parts[].type` is `prefix`, `root`, or `suffix`
- `morpheme_breakdown.parts[].affix` follows notation rules: prefix = trailing hyphen, root = ALL CAPS no hyphen, suffix = leading hyphen

Log all violations to console as `[FAIL] slug: field — reason`. Exit with code 1 if any violations found; exit 0 if clean.

**CLI:** `node build/validate_schema.js`

**Done when:** `node build/validate_schema.js` exits 0 against a fully enriched word bank; exits 1 and logs specific violations against a deliberately broken fixture file (e.g., a word with `difficulty: 5` or an invalid tag slug).

---

### T-30 · Export / import round-trip test

Verify that a full save-and-reload cycle preserves all user data without loss or corruption, and that Etymology Drill remains session-only.

Execute the following steps manually (or write as a scripted test):

**Part A — Clean import (empty localStorage):**
1. Complete at least one session covering: a word with a personal note saved, multiple choice mode, flashcard mode, and one Etymology Drill session
2. Click Save → download or write `SAT_CODEX_progress.json`
3. Open a fresh browser profile (or clear `localStorage` in DevTools)
4. Reload `SAT_CODEX.html` and import the saved JSON file
5. Assert all of the following match the pre-save state:
   - All word mastery scores and `recent_results[]` arrays
   - All session records (count, timestamps, `duration_sec`, `correct_count`)
   - Personal notes on any words where notes were saved
   - `profile.name` and `profile.daily_goal`
   - No `_morpheme_*` keys or other morpheme-progress records appear in exported/imported `progress`

**Part B — Merge-over-existing import (PRD §4.5 conflict resolution):**
6. Without clearing localStorage, study 3 words and raise their `attempt_count` higher than what is in the saved JSON file from Step 2
7. Import the same `SAT_CODEX_progress.json` from Step 2 (which has lower `attempt_count` values for those words)
8. Assert: localStorage values (higher `attempt_count`) win for the conflicting words — the imported file does not overwrite them
9. Then study a different word that exists in the JSON file but has NOT been touched in the current localStorage session (so the JSON file has higher `attempt_count`)
10. Import the file again. Assert: the JSON file value wins for that word (higher `attempt_count` takes precedence regardless of source)

**Done when:** All steps in both parts pass with no data loss, no type coercion errors, and correct conflict resolution (higher `attempt_count` wins in all cases).

---

### T-31 · Offline acceptance test

Verify the final `SAT_CODEX.html` runs completely with network fully disabled.

Steps:

1. Build `SAT_CODEX.html` with the full word bank (`node build/build_html.js`)
2. Disconnect from network (or enable system airplane mode)
3. Open `SAT_CODEX.html` directly from the filesystem — not via `localhost`
4. Assert all of the following work with network off:
   - Page loads and renders typography correctly (system fonts — no CDN font request)
   - Dashboard renders including the mastery donut chart (inline SVG — no CDN chart library)
   - Load lesson WW07 and complete a 10-word Flashcard session
   - Navigate to Stats page — all chart sections render without errors
   - Click Save — produces a valid downloadable `SAT_CODEX_progress.json`
5. Open browser DevTools → Network tab → confirm zero failed network requests
6. **Performance check (PRD §12.4):** Open DevTools → Performance tab → reload the file and confirm the page is interactive (dashboard fully rendered, nav bar responsive) within **2 seconds** of the file opening. Record the actual time in this task's completion note.

**Done when:** All 6 steps pass with network disabled, the Network tab shows no failed requests, and the page is confirmed interactive in under 2 seconds.
