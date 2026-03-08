# SAT Vocabulary App — Content & Grammar Conventions

> **Purpose:** These conventions govern how morphemes (prefixes, suffixes, roots) and vocabulary words are described, categorized, and presented in this application. A downstream app using this guide should apply the same rules when processing vocabulary lists to help students decode, remember, and recognize words on the Digital SAT.

---

## 1. Structural Overview

Every entry in the vocabulary database has exactly **three fields**:

| Field | Key | Description |
|-------|-----|-------------|
| Affix / Morpheme | `affix` | The morpheme itself, as it appears in words |
| Meaning | `meaning` | A short, plain-English definition of what the morpheme contributes |
| Examples | `ex` | An array of real SAT-level words that contain this morpheme |

Additionally, each entry belongs to one of three **structural types**:
- **Prefix** — attaches to the *beginning* of a word
- **Suffix** — attaches to the *end* of a word
- **Root** — the core semantic unit, may appear anywhere in a word

And optionally one or two **semantic groups** (see Section 6).

---

## 2. Affix / Morpheme Notation

### 2.1 Prefixes
- Written with a **trailing hyphen**: `a-`, `bene-`, `mal-`
- When a prefix has multiple common spelling variants, list them all separated by commas: `a-, an-` / `il-, im-, in-, ir-` / `co-, com-, con-`
- Order variants by frequency of use (most common first)
- Assimilation variants (where the prefix changes to match the following consonant) should be grouped together: `sub-, suc-, suf-, sup-`

### 2.2 Suffixes
- Written with a **leading hyphen**: `-able`, `-tion`, `-ous`
- Variant spellings grouped with commas: `-able, -ible` / `-ance, -ence` / `-tion, -sion`
- When variants have identical meaning, list the more common spelling first
- Do not list every possible variant — only those that recur frequently enough to aid SAT recognition

### 2.3 Roots
- Written in **ALL CAPS** with **no hyphen**: `CRED`, `DICT`, `SPEC`
- Multiple root forms joined with a comma: `CAP, CEPT` / `VOC, VOK` / `VERS, VERT`
- Forms represent the most common spelling variations students will encounter across SAT words
- Order variants by how commonly they appear at the start of example words

### 2.4 General Rules
- Commas between variants have a **space after** but not before: `a-, an-` ✓ / `a-,an-` ✗
- Hyphens in prefix/suffix notation are part of the name, not punctuation
- Never use a period at the end of an affix name

---

## 3. Meaning Conventions

The `meaning` field is a **brief, plain-English gloss** — not a dictionary definition. It should answer: *"What does this piece contribute to a word's meaning?"*

### 3.1 Length
- Aim for **1–4 words**; never exceed a single short phrase
- Multiple meanings separated by a comma: `"not, without"` / `"to do, make"` / `"faith, trust"`
- If a morpheme has two clearly distinct meanings (e.g., PEN = "punishment; almost"), separate with a **semicolon**, not a comma, to signal a stronger semantic break

### 3.2 Verb Forms
- Verb roots use the infinitive form: `"to say"`, `"to run"`, `"to believe"` — **not** `"saying"`, `"runs"`, `"believed"`
- Exception: suffix meanings that describe *becoming* or *being* may use present participle: `"becoming"`, `"full of"`, `"inclined to"`

### 3.3 Adjective / Noun Meanings
- Concrete meanings (nouns): `"heart"`, `"hand"`, `"light"`, `"time"`, `"death"`
- Abstract concepts: `"faith"`, `"truth"`, `"order"`, `"peace"`
- Relational meanings for suffixes: `"relating to"`, `"full of"`, `"state of"`, `"one who"`

### 3.4 Capitalization & Punctuation
- Meaning strings are **lowercase** (except proper nouns, which don't appear here)
- No trailing period
- No quotation marks in the data — quotes are added by the UI layer
- Example: `"to say, speak"` not `"To say, speak."` or `"'to say, speak'"`

### 3.5 Preferred Phrasings by Type

**For prefix meanings** — express directional or relational meaning:
- Movement: `"toward"`, `"away from"`, `"around"`, `"through"`, `"across"`
- Opposition: `"against"`, `"not"`, `"reverse"`
- Degree: `"over, excessive"`, `"under, below"`, `"beyond"`

**For suffix meanings** — express grammatical role or quality:
- Adjectival: `"capable of"`, `"relating to"`, `"full of"`, `"inclined to"`, `"having quality of"`
- Nominal: `"state of"`, `"quality"`, `"act, process"`, `"one who"`
- Verbal: `"to make"`, `"to perform"`

**For root meanings** — express core semantic concept:
- Action verbs: `"to run"`, `"to hold"`, `"to turn"`, `"to throw"`
- States or qualities: `"strong"`, `"clear"`, `"empty"`, `"new"`
- Nouns: `"time"`, `"body"`, `"death"`, `"light"`

---

## 4. Example Word Conventions

The `ex` array contains **real English words** that clearly demonstrate the morpheme in action.

### 4.1 Word Selection Criteria
Each example word should satisfy **all** of the following:

1. **Appears on the Digital SAT** or in official College Board vocabulary lists, OR is a high-frequency academic/literary word a student is likely to encounter
2. **The morpheme is clearly recognizable** in the word — avoid examples where the morpheme is so obscured by spelling change that students can't see the connection
3. **The morpheme contributes meaningfully** to the word's definition — avoid false cognates or purely etymological connections that don't help with meaning
4. **The word is useful in context** — prefer words students would encounter in reading passages (literary, science, social studies, history genres)

### 4.2 Quantity
- Minimum: **2 examples** per entry (only for rare morphemes with limited reach)
- Standard: **4–5 examples** per entry
- Maximum: **6 examples** — beyond this, the display becomes cluttered and pedagogical value diminishes
- Aim for variety: different word classes (nouns, verbs, adjectives) when possible

### 4.3 Form
- All lowercase in the data: `"tenacious"`, not `"Tenacious"` or `"TENACIOUS"`
- Base form of the word (uninflected): `"transgress"` not `"transgressing"` / `"captivate"` not `"captivated"`
- No phrases or multi-word expressions — single words only
- No proper nouns

### 4.4 Ordering
- Lead with the **most recognizable / highest-frequency SAT word** — the one students are most likely to have seen before
- Follow with progressively less common words
- Include at least one "challenge word" (a less common form that shows morpheme versatility): e.g., for SPEC: `specious, retrospect, circumspect, introspective, perspicacious`

### 4.5 Avoiding Pitfalls
- Do **not** use the same word across multiple root entries if it creates confusion (e.g., "verbose" appears under both VER and VERB — pick the stronger etymological home)
- Do **not** include words where the morpheme spelling is present but the etymology is unrelated (false cognates)
- Do **not** include a morpheme's own base word as an example (e.g., don't list "auditory" under AUD if the point is to show the root working in more complex words)

---

## 5. Structural Type Rules

### 5.1 Prefix vs. Root Ambiguity
Some morphemes function as both a prefix and a root in different scholarly traditions. In this app, the rule is:

- If the element **always** attaches to a pre-existing English base word, classify as **prefix**: `un-`, `re-`, `pre-`, `de-`
- If the element is a **Latin or Greek root** that requires other affixes to form English words, classify as **root**: `DICT`, `RUPT`, `FRAG`
- Borderline cases (e.g., `sub-`, `mal-`) are classified as **prefix** when they primarily appear before whole words, and **root** when they appear in Latin-derived forms that require additional suffixes to become words

### 5.2 Suffix Word-Class Tagging
Suffixes signal the **grammatical role** a word plays. When applying these conventions to new vocabulary, note which word class each suffix creates:

| Word Class | Key Suffixes |
|------------|-------------|
| **Adjective** | `-able/-ible`, `-ac/-ic`, `-acious/-icious`, `-al`, `-an/-ian`, `-ant/-ent`, `-ary/-ory`, `-ful`, `-ic/-ical`, `-ive`, `-less`, `-ose/-ous`, `-ulent/-olent`, `-y` |
| **Noun** | `-ance/-ence`, `-ation/-ion`, `-cy`, `-ism`, `-ity/-ty`, `-logy`, `-ment`, `-ness`, `-tude`, `-ure` |
| **Verb** | `-ate`, `-fy/-ify`, `-ize/-ise` |
| **Agent Noun** (person) | `-eer/-er/-ist`, `-ant/-ent` |
| **Process/State** | `-escent` (becoming), `-ward` (in direction of), `-age` (result of action) |

---

## 6. Semantic Grouping

Each morpheme is tagged with **1–2 semantic group labels** that describe the conceptual domain it belongs to. These groups cut across structural type — a prefix, suffix, and root can all share a group.

The 14 canonical semantic groups are:

### Group 1 — 🚫 Negation & Opposition
Morphemes that negate, reverse, or oppose meaning.
- Key prefixes: `a-/an-`, `anti-`, `contra-`, `dis-`, `il-/im-/in-/ir-`, `un-`, `ob-`
- Key roots: `NEG`, `FAL`
- Key suffixes: `-less`
- Test: Does this morpheme make a word mean its opposite, or remove a quality?

### Group 2 — ➡️ Movement & Direction
Morphemes expressing motion, path, or spatial relationship.
- Key prefixes: `ab-`, `ad-`, `circum-`, `e-/ex-`, `inter-`, `per-`, `trans-`
- Key roots: `CAD/CAS/CID` (fall), `CED/CESS` (go), `CUR/COUR` (run), `VEN/VENT` (come), `VERS/VERT` (turn), `GRAD/GRESS` (step), `JECT` (throw)
- Key suffixes: `-ward`

### Group 3 — 💬 Speech & Language
Morphemes related to speaking, writing, naming, or sound.
- Key roots: `DICT`, `LOG/LOQU`, `CLAIM/CLAM`, `SON`, `VOC/VOK`, `VERB`, `SCRIB/SCRIPT`, `AUD`, `GRAM/GRAPH`, `MON` (warn), `ROG` (ask), `NOM/ONYM` (name), `QUER/QUIS` (ask), `VULG`
- Test: Does this relate to communicating, naming, writing, or hearing?

### Group 4 — 🧠 Knowledge & Belief
Morphemes related to knowing, learning, trusting, or proving.
- Key roots: `COGN/GNOS`, `CRED`, `DOC/DOG`, `FID`, `DUB`, `PROB/PROV`, `PUT`, `VER`, `SPEC/SPECT`, `VID/VIS`, `LEG/LIG/LECT` (choose/read)
- Key suffixes: `-ism`, `-ist`, `-logy`

### Group 5 — ⚖️ Good & Bad / Moral Judgment
Morphemes that encode positive/negative valuation or ethical quality.
- Key prefixes: `bene-`, `eu-`, `mal-`, `mis-`, `pseudo-`
- Key roots: `BON/BEN`, `MAL`, `CULP`, `FAL/FALS`, `PUG/PUGN`, `RECT`, `SAC/SANCT`, `PAC/PEA`, `PLAC`, `GRAT`

### Group 6 — ❤️ Feeling & Mind
Morphemes related to emotion, sensation, thought, or desire.
- Key prefixes: `phil-`
- Key roots: `PATH/PASS`, `SENS/SENT`, `CARD/CORD`, `FERV`, `ACR`, `MENT`, `LUD/LUS`, `RID/RIS`, `TIM`, `TREM`, `TURB`, `LEV`, `TACT/TANG`, `VOL`

### Group 7 — ⏳ Time & Order
Morphemes relating to sequence, duration, or temporal position.
- Key prefixes: `ante-`, `post-`, `pre-`, `retro-`, `neo-`, `proto-`, `re-`
- Key roots: `CHRON`, `FINIS/FIN`, `MUT`, `NAT/NAS`, `NOV`, `SEC/SEQU`
- Key suffixes: `-escent`

### Group 8 — 📏 Size & Quantity
Morphemes expressing degree, number, or scale.
- Key prefixes: `ambi-`, `bi-`, `equi-`, `hyper-`, `hypo-`, `macro-`, `micro-`, `mono-`, `multi-`, `omni-`, `over-`, `pan-`, `poly-`, `semi-`, `uni-`, `ultra-`, `sub-`, `super-/sur-`
- Key roots: `ALT`, `AUG/AUX`, `COP/COPI`, `MAG/MAX/MAGN`, `MED`, `PAR`

### Group 9 — 🌱 Life, Death & Body
Morphemes relating to living things, biological processes, or physical existence.
- Key roots: `ANIM`, `CORP`, `GEN`, `MORT`, `NAT/NAS`, `SPIR`, `TER/TERR`, `VIG`, `VIT/VIV`

### Group 10 — 💡 Light & Clarity
Morphemes relating to illumination, visibility, or intellectual clarity.
- Key roots: `CLAR`, `LUC/LUX/LUMIN`, `UMBR`, `SPEC/SPECT`, `VID/VIS`

### Group 11 — 🔗 Together & Apart
Morphemes expressing connection, separation, or relationship between things.
- Key prefixes: `co-/com-/con-`, `dis-`, `se-`, `syn-/sym-`, `inter-`, `intra-`
- Key roots: `CLUD/CLUS`, `GREG`, `HER/HES`, `SIMIL/SIMUL`, `SOL`, `URB`

### Group 12 — 🏛️ Law, Rule & Power
Morphemes relating to authority, governance, justice, or social structure.
- Key prefixes: `vice-`
- Key roots: `DOM`, `JUD/JUR/JUS`, `REG`, `ORD`, `POT`, `PROP`, `COSM`, `CULP`, `PEN`, `ROG`, `SAC/SANCT`, `NOM/ONYM`, `RECT`

### Group 13 — 🏷️ States & Qualities *(primarily suffixes)*
Suffixes that form adjectives and abstract nouns describing persistent states.
- Key suffixes: `-able/-ible`, `-ac/-ic`, `-acious/-icious`, `-al`, `-an/-ian`, `-ance/-ence`, `-ant/-ent`, `-ary/-ory`, `-cy`, `-ful`, `-ic/-ical`, `-ity/-ty`, `-ive`, `-ness`, `-ose/-ous`, `-tion/-sion`, `-tude`, `-ulent/-olent`, `-y`
- Key roots: `FORT`, `MOD/MODUS`, `SAT/SATIS`, `VAC`, `MORPH`

### Group 14 — ⚙️ Actions & Process *(primarily suffixes)*
Suffixes that form verbs and process nouns; roots expressing fundamental actions.
- Key suffixes: `-ate`, `-ation/-ion`, `-eer/-er/-ist`, `-fy/-ify`, `-ize/-ise`, `-ment`, `-ure`
- Key roots: `AGO/ACT`, `ART`, `CAP/CEPT`, `CID/CIS`, `DON/DAT`, `DUC/DUCT`, `FAC/FEC/FIC`, `FLECT/FLEX`, `FUSE/FUS`, `MAN`, `MIT/MIS`, `PLI/PLEX`, `PON/POS`, `RUPT`, `SOLV/SOLUT`, `STRICT/STRAIN`, `STRUCT`, `TEN/TAIN`, `TEND/TENS`, `THESIS/THET`, `TORT`, `TRACT`

### Tagging Rules
- Assign **1 primary group** that best captures the morpheme's meaning
- Assign a **2nd group** only when the morpheme genuinely straddles two domains (e.g., SPEC/SPECT belongs to both Knowledge & Belief and Light & Clarity; GREG belongs to both Together & Apart and People/Society)
- When a morpheme could plausibly fit 3+ groups, default to 1 group (the most important for SAT vocabulary)
- Groups 13 and 14 are for suffixes only — do not assign roots or prefixes to these groups

---

## 7. SAT-Relevance Prioritization

When selecting or evaluating vocabulary entries for this app, apply these prioritization rules:

### 7.1 High Priority — Always Include
- Morphemes that appear in **College Board's official SAT word lists** (Words in Context)
- Roots/affixes that decode words marked "challenging" in official practice tests
- Morphemes that help distinguish **near-synonyms** frequently paired on the SAT (e.g., `PLAC` helps distinguish *placate* vs. *placid* vs. *complacent*)

### 7.2 Medium Priority — Include if Space Allows
- Morphemes common in **academic register** (science, history, social science writing)
- Morphemes that appear in **literary fiction** passages typically featured on the SAT

### 7.3 Lower Priority — Include Only if Highly Productive
- Morphemes that only appear in 1–2 common words
- Morphemes primarily found in technical or scientific terminology beyond SAT scope (e.g., medical prefixes like `brady-`, `tachy-`)

---

## 8. Applying These Rules to Vocabulary Lists

When a downstream app receives a list of vocabulary words and applies these conventions to generate morpheme-based memory aids, follow this pipeline:

### Step 1: Identify Active Morphemes
For each vocabulary word:
1. Identify any **prefixes** at the start of the word
2. Identify the **root** (core semantic unit)
3. Identify any **suffixes** at the end of the word
4. Note which morphemes are in the database (known) vs. unlisted (unlisted = skip or flag for review)

### Step 2: Generate the Memory Bridge
The memory bridge connects the morpheme meaning to the word's actual definition using a simple formula:

> **[prefix meaning] + [root meaning] + [suffix meaning] → word meaning**

Examples:
- `benevolent`: `bene-` (good) + `VOL` (will/wish) + `-ent` (inclined to) → *inclined toward goodwill* → **well-wishing, kindly**
- `circumspect`: `circum-` (around) + `SPEC` (to look) → *looking all around before acting* → **cautious, careful**
- `intractable`: `in-` (not) + `TRACT` (to pull) + `-able` (capable of) → *not capable of being pulled/led* → **stubborn, unmanageable**
- `magnanimous`: `MAG` (great) + `ANIM` (mind/soul) + `-ous` (full of) → *full of great-spiritedness* → **generous, noble**

### Step 3: Format the Memory Aid
Write the memory aid in this format:

```
WORD: [word]
MORPHEMES: [morpheme 1] ([meaning]) + [morpheme 2] ([meaning]) ...
BRIDGE: [plain-English connection between morphemes and definition]
DEFINITION: [actual definition]
EXAMPLE SENTENCE: [one sentence using the word in SAT-style context]
```

### Step 4: Choose the Right Morpheme Meaning
When a morpheme has multiple meanings (e.g., `PED` = "child; foot"), select the meaning that makes the bridge work for *this specific word*:
- `pedantic` → `PED` (child/student) + `-ant` (inclined to) → *acting overly teacher-like toward students* → overly focused on minor details
- `expedite` → `EX-` (out) + `PED` (foot) + `-ite` (to make) → *to free the foot / remove an obstacle* → to speed up

### Step 5: Flag Irregular or Opaque Etymologies
Some high-frequency SAT words have morphemes that are present but semantically misleading:
- Mark these with a note: `[etymology note: the root is present but the modern meaning has drifted]`
- Provide the modern definition directly without forcing the morpheme bridge
- Examples: `treachery` (from TRACT, but meaning drift is too great), `silly` (from Old English *sælig* = blessed — skip the morpheme bridge entirely)

---

## 9. Tone & Register of Definitions

All definitions and memory bridges written by the app should follow these register rules:

- **Plain, direct English** — no academic jargon in the definition itself
- **Active voice preferred**: "one who fights" not "characterized by a propensity toward belligerence"
- **Student-accessible** but not dumbed down — assume a 10th–11th grade reading level
- **Consistent verb forms** in lists: if you use "to" + infinitive for one meaning, use it for all in that set
- **No hedging language** in morpheme meanings: say `"not"` not `"possibly indicating negation"`

---

## 10. Data Format Reference

The canonical JSON format for a single entry:

```json
{
  "affix": "CRED",
  "meaning": "to believe, trust",
  "ex": ["credulous", "incredulous", "credence", "credulity", "discredit"],
  "type": "root",
  "groups": ["knowledge"]
}
```

For a prefix:
```json
{
  "affix": "mal-",
  "meaning": "bad, wrong",
  "ex": ["malevolent", "malign", "malicious", "malodorous", "malaise"],
  "type": "prefix",
  "groups": ["good-bad"]
}
```

For a suffix:
```json
{
  "affix": "-tude",
  "meaning": "state, quality",
  "ex": ["fortitude", "solicitude", "turpitude", "rectitude", "platitude"],
  "type": "suffix",
  "groups": ["states"]
}
```

---

## 11. Common Pitfalls to Avoid

| Pitfall | Wrong | Correct |
|---------|-------|---------|
| Capitalizing suffix/prefix notation | `-Able` | `-able` |
| Lowercase root notation | `cred` | `CRED` |
| Missing hyphen on prefix | `mal` | `mal-` |
| Meaning too long | `"indicating movement in the direction of something"` | `"toward"` |
| Meaning too vague | `"something to do with words"` | `"to say, speak"` |
| Example not SAT-level | `"malware"` under `mal-` | `"malevolent"` |
| Inflected example word | `"transgressing"` | `"transgress"` |
| Too many examples | 9 entries | max 6 |
| Forcing a morpheme bridge on opaque etymology | "mundane comes from MUND = world" (confusing for students) | flag and skip |
| Assigning root to suffix-only semantic groups | MORPH → Group 14 | MORPH → Group 13 (states/qualities) |

---

*These conventions were derived from the SAT Vocabulary Morpheme Reference app (sat-vocab-roots.html), which contains 57 prefixes, 35 suffixes, and 130+ roots organized by both structural type and semantic group. The app targets students preparing for the College Board Digital SAT.*
