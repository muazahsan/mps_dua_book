# My Little Book of Duas (`dua-v2`) — Handover

## Handover Summary
1. `dua-v2/` is a clean, data-driven A4 print book for **ages 3–5** (20 pages total); `dua-v1/` is completely untouched.
2. Works offline by double-clicking `index.html` (`file://`) — plain HTML, CSS, and vanilla JS with no frameworks, build step, ES modules, or `fetch()`.
3. All 7 duas live in `duas.js` and are rendered by `render.js` into one unified Learn layout and one unified Play layout, plus dynamic TOC and page numbers.
4. All Arabic text, Urdu translations, Kalima *بنیادی عقیدہ* note, and hadith/Quran references are preserved verbatim (with the Page 3 duplicate `بِسْمِ اللہِ` bug fixed).
5. Bilingual Urdu + English Hadith/Quran references (`reference` + `referenceEn`) are rendered via `.dua-ref-row` on each Learn page as well as on the final **"For Parents: References"** page.
6. All 109 inline `style=""` overrides were moved into CSS classes; SVG `<text>` now uses `var(--font-urdu)` / `var(--font-display)` so the screen-only font switcher works everywhere.
7. Print typography meets minimums (step labels ≥ 11pt, footer ≥ 10pt, no 7pt text), circles & stars are ≥ 20mm, toolbar controls are ≥ 48px, and narrow screens scale cleanly while print stays exact A4.
8. Image generation hit an `HTTP 429 RESOURCE_EXHAUSTED` quota limit (~2.5h cooldown), so Phase 5 generation was skipped; existing 19 images still display and missing slots show clean icon placeholders.
9. Run `node scripts/verify_book.mjs` after any edit — currently **ALL CHECKS PASSED** (23 pages, 7 duas).
10. Next action: once image quota resets, generate `character-sheet.jpg` first, then the missing/redo illustrations listed below, and update `duas.js` paths with `?v=2`.

---

## 1. Files in `dua-v2/`

| File | Purpose |
|---|---|
| `index.html` | Book shell: screen-only font switcher toolbar, Cover (p. 1), Parent Guide + dynamic TOC slot (p. 2), `#dua-pages-anchor`, Quiz (p. 17), 7-Day Star Chart (p. 18), Certificate (p. 19), `#references-page-anchor` (p. 20). Loads `duas.js` and `render.js`. |
| `duas.js` | Single source of truth (`window.DUAS` array of 7 dua objects). |
| `render.js` | Pure vanilla JS renderer (`window.DuaBook`). Builds all Learn pages, Play pages, TOC rows, per-dua CSS `--theme-*` variables, final References page, dynamic page numbers, and `.img-missing` fallbacks. |
| `styles.css` | A4 portrait print stylesheet (`@page`, `210mm × 297mm`, `print-color-adjust: exact`), unified card tokens, Learn/Play/References styles, Bismillah speech bubble overlay, ≥48px toolbar controls, and narrow-screen zoom scaling. |
| `scripts/verify_book.mjs` | Node verification script. Executes `duas.js` + `render.js` in a VM sandbox and checks page count, verbatim Arabic/Urdu/references, RTL attributes, CSS print rules, no inline styles, and image sizes. |
| `assets/illustrations/` | 19 existing `.jpg` illustrations copied from `dua-v1/` (unused `dua-02-step3-clean.jpg` deleted). |
| `docs/design.md`, `docs/plan.md`, `HANDOFF.md` | Original project notes (updated to ages 3–5). |
| `HANDOVER.md` | This handover document. |

---

## 2. Data Fields (`duas.js`)

Every object in `window.DUAS` uses these fields:

| Field | Required | Description |
|---|---|---|
| `id` | Yes | Unique slug (e.g. `'eating'`). Used for CSS theme class and SVG clip IDs. |
| `theme` | Yes | `{ main, dark, soft, mid }` hex colours mapped to `--theme-main`, `--theme-dark`, `--theme-soft`, `--theme-mid`. |
| `titleUrdu` | Yes | Urdu occasion title shown in the Learn header, TOC, and References page. |
| `titleEn` | Yes | English occasion title. |
| `template` | Optional | Set `'scene'` for the full-bleed RTL scene layout (`scene-page`) with 2–6 positioned step overlays. Otherwise uses the standard Learn layout. |
| `bgImage` | Optional | Full-bleed portrait background image (`1536 × 2304`, 2:3) used when `template === 'scene'`. |
| `steps` | Yes | Array of 2–4 step objects `{ imageSrc, labelUrdu, labelEn, icon? }` (or 2–6 positioned items `{ labelUrdu, labelEn, x, y }` in `%` when `template === 'scene'`, where `x` is measured from the RIGHT edge; empty `[]` when `heroLayout: 'comic'`). |
| `heroImage` | Yes | Path to the main scene illustration (16:9). |
| `heroAlt` | Optional | Alt text for the hero image. |
| `heroLayout` | Optional | Set `'comic'` for a 2×2 RTL comic hero (hides the steps strip and adds 1–4 badges). |
| `arabic` | Yes | Pure Quranic/Uthmanic Arabic dua text with full harakat (no Urdu codepoints). |
| `arabicIsLong` | Yes | `true` for longer duas (uses smaller Arabic font size so it fits cleanly). |
| `roman` | Yes | Syllable-split phonetic transliteration. |
| `urduTranslation` | Yes | Exact Urdu translation (`ترجمہ: ` is prepended automatically). |
| `enTranslation` | Yes | Kid-friendly English meaning. |
| `reference` | Yes | Exact Urdu Hadith/Quran reference (rendered in `.dua-ref-row` on Learn pages and on the References page). |
| `referenceEn` | Yes | English Hadith/Quran reference paired with `reference` in `.dua-ref-row` and on the References page. |
| `goodImage` / `badImage` | Yes | Paths to the good-habit and bad-habit Play page illustrations (4:3). |
| `goodAlt` / `badAlt` | Optional | Alt text for the good/bad pictures. |
| `goodSide` | Yes | `'left'` or `'right'` — physical side of the page for the good-habit card. |
| `goodBubble` | Optional | `{ en, ur }` HTML speech bubble overlay on the good picture (used on Dua 1). |
| `colorActivity` | Yes | Key in `COLOR_ACTIVITIES` (`'apple' \| 'flower' \| 'butterfly' \| 'book' \| 'sun' \| 'moon' \| 'house'`). |
| `extraNote` | Optional | `{ urdu, en }` banner above the dua text (used for Kalima *بنیادی عقیدہ* note). |
| `footerUrdu` | Yes | Short Urdu label for the Learn-page footer. |
| `circlePromptUrdu` | Optional | Custom Urdu prompt for "Circle the good habit". |
| `countLabel` | Optional | `{ ur, en }` label override (e.g. `{ ur: 'نمبر', en: 'Item' }` for Kalima). |

---

## 3. How to Add a New Dua (3 Steps)

1. **Add images** to `dua-v2/assets/illustrations/` (`dua-08-hero.jpg`, `dua-08-step1.jpg`, `dua-08-step2.jpg`, `dua-08-step3.jpg`, `dua-08-good.jpg`, `dua-08-bad.jpg`).
2. **Add one object** to `window.DUAS` in `dua-v2/duas.js` using the fields above (choose an existing `colorActivity` key, or add a new symmetrical shape in `render.js` → `COLOR_ACTIVITIES`).
3. **Verify**: open `index.html` in a browser (TOC, Learn page, Play page, References page, and all page numbers update automatically) and run `node scripts/verify_book.mjs` (updating the expected count if needed).

---

## 3.5 Arabic & Urdu Font Rules

See [`../GEMINI.md`](../GEMINI.md) for the authoritative workspace rules:

- **Quranic Arabic (`lang="ar"`):** Use pure Arabic Unicode letters only (`ه` `U+0647`, `ك` `U+0643`, `ي` `U+064A`, `أ`, `إ` — never Urdu `ہ`/`ھ`/`ک`/`ی`/`۔`), full Uthmanic tashkeel with proper *hamzat al-wasl*, and `اللّٰهِ` / `لِلّٰهِ` / `اللّٰهُ` / `اللّٰهُمَّ` (`ّ` `U+0651` + `ٰ` `U+0670`).
- **Urdu Nastaleeq (`lang="ur"`):** Keep plain Urdu **`اللہ`** (`U+0627 U+0644 U+0644 U+06C1`) without explicit `ّٰ` so Jameel Noori Nastaleeq's built-in ligature does not double-mark. `html[data-urdu-font="jameel-noori"]` normalizes spacing (`line-height: 1.8` body, `1.55` headings, `word-spacing: 0.05em`, `letter-spacing: 0`, `font-synthesis-weight: none`), while base `.urdu-text` keeps `line-height: 2.35` for `Noto Nastaliq Urdu`.
- **Direct CSS Sizing:** No toolbar text/card/step size steppers; tune font sizes directly per CSS selector in `styles.css`.

---

## 4. Image Rules (for Phase 5 Regeneration)

- **Character Sheet FIRST (`character-sheet.jpg`):** 4-year-old Muslim boy — round face, big brown eyes, rosy cheeks, short dark-brown hair, pastel mint-green knit prayer cap (kufi), light sky-teal kurta & matching trousers. Front view, side view, and happy face close-up on plain warm cream `#fdf6ec`. Use this file as the reference for **every** illustration.
- **Style:** Soft **flat cartoon**, clean even dark-brown outlines, warm cream `#fdf6ec` background. **No watercolour mix.** **No text, letters, or numbers inside any image.**
- **Expressions & Hands:** Always soft or happy face. In bad-habit pictures, the boy looks **confused, never angry**. Right hand must be clearly shown when eating or shaking hands.
- **Backgrounds:** Modest, simple background, no extra clutter. Good and bad pairs must share the **exact same background and colours** — only the action changes.
- **Sizes:**
  - Hero images: `1376 × 768` (16:9)
  - Step images: `1024 × 1024` (1:1)
  - Good / Bad habit images: `1024 × 768` (4:3)
  - Parent / Teacher icons: `512 × 512` (1:1, simple)
- **Naming & Cache Busting:** `dua-NN-hero.jpg`, `dua-NN-step1.jpg`, `dua-NN-step2.jpg`, `dua-NN-step3.jpg`, `dua-NN-good.jpg`, `dua-NN-bad.jpg`, `icon-parents.jpg`, `icon-teacher.jpg`. Append `?v=2` to every image `src` in `duas.js` and `render.js`.

---

## 5. Missing & To-Regenerate Images List

> **Why skipped:** Image generation returned `HTTP 429 RESOURCE_EXHAUSTED` during this session. Once quota resets, generate in the order below starting with `character-sheet.jpg`.

### Step A — Reference Sheet (Generate First)
| File | Size | Status | What It Must Show |
|---|---|---|---|
| `character-sheet.jpg` | 1376×768 | **Missing (NEW)** | 3 views of the 4-year-old boy on plain warm cream `#fdf6ec`: full-body front view, full-body side view, and happy face close-up. Round face, big brown eyes, mint-green kufi, sky-teal kurta. Flat cartoon, no text. |

### Step B — Redo for Duas 1–4 (Consistent Flat Style, Single-Scene Heroes, Matching Good/Bad Pairs)
| File | Size | Status | What It Must Show |
|---|---|---|---|
| `dua-01-hero.jpg` | 1376×768 | **Redo** (replaces `dua-01-eating.jpg`) | ONE single scene (no vertical seam): boy sitting happily on a simple floor mat with plate of food & cup of water, eating with his **right hand**. |
| `dua-01-good.jpg` | 1024×768 | **New pair** (replaces `dua-01-step3-righthand.jpg` on Play) | Boy sitting neatly on floor mat eating with his **right hand**, happy smile, simple cream dining room background (leave small clear space top-right for HTML "Bismillah" speech bubble). |
| `dua-01-bad.jpg` | 1024×768 | **Redo** (replaces `dua-01-play-standing.jpg`) | **Same room background & colours as `dua-01-good.jpg`**: boy standing/walking while holding food, looking **confused** (not angry). |
| `dua-02-hero.jpg` | 1376×768 | **Redo** (replaces `dua-02-sneezing.jpg`) | ONE single scene: boy mid-sneeze with a **soft, funny sneeze face** (not angry), holding a tissue to his nose. |
| `dua-02-good.jpg` | 1024×768 | **New pair** (replaces `dua-02-step1-cover.jpg` on Play) | Boy gently covering nose & mouth with a tissue, soft happy eyes, simple cream room background. |
| `dua-02-bad.jpg` | 1024×768 | **Redo** (replaces `dua-02-play-open-sneeze.jpg`) | **Same background & colours as `dua-02-good.jpg`**: boy sneezing openly without a tissue (tiny cartoon droplets), looking **confused** (not angry). |
| `dua-03-hero.jpg` | 1376×768 | **Redo** (replaces `dua-03-greeting.jpg`) | ONE single scene (no vertical seam): boy smiling warmly and greeting a friend (or grandfather) at a garden path with his **right hand** raised/extended. |
| `dua-03-good.jpg` | 1024×768 | **New pair** (replaces `dua-03-step3-handshake.jpg` on Play) | Boy and a friend smiling and shaking **right hands** nicely on a simple garden path. |
| `dua-03-bad.jpg` | 1024×768 | **Redo** (replaces `dua-03-play-ignore.jpg`) | **Same garden path & colours as `dua-03-good.jpg`**: boy walking past his friend without greeting, looking **confused** (not angry). |
| `dua-04-good.jpg` | 1024×768 | **Missing (NEW)** | Boy sitting calmly at a wooden desk with a neat open picture book, raising both hands in dua with a gentle smile. |
| `dua-04-bad.jpg` | 1024×768 | **Missing (NEW)** | **Same wooden desk & room colours as `dua-04-good.jpg`**: boy looking **confused** (not angry) with a tilted book and scattered puzzle pieces. |

### Step C — New Images for Duas 5, 6, 7 & Icons
| File | Size | Status | What It Must Show |
|---|---|---|---|
| `dua-05-hero.jpg` | 1376×768 | **Redo** (replaces `dua-05-kalima.jpg`) | Single scene: boy smiling in wonder outdoors looking at bright sun, green tree, and little birds in a warm pastel sky. |
| `dua-05-step1.jpg` | 1024×1024 | **Missing (NEW)** | Boy smiling and pointing up toward a bright sun and soft clouds (Allah is One Creator). |
| `dua-05-step2.jpg` | 1024×1024 | **Missing (NEW)** | Boy smiling peacefully next to a simple pastel masjid dome silhouette (Muhammad ﷺ is Allah's Messenger). |
| `dua-05-step3.jpg` | 1024×1024 | **Missing (NEW)** | Boy placing his right hand gently over his heart with a warm smile (Believe with your heart). |
| `dua-05-good.jpg` | 1024×768 | **Missing (NEW)** | Boy sitting neatly on a rug with a calm, happy smile reciting the Kalima. |
| `dua-05-bad.jpg` | 1024×768 | **Missing (NEW)** | **Same rug & room background as `dua-05-good.jpg`**: boy looking distracted/confused playing with a toy car instead of listening. |
| `dua-06-scene.jpg` | 1536×2304 | **DONE (A4 2:3)** | Full-bleed RTL bedtime story scene (1 top-right brush teeth, 2 top-left dust bed 3 times, 3 row-2 right switch off lamp, 4 row-2 left lie on right side, 5 middle-to-bottom sleeping peacefully on right side under star blanket with moon in window, top 8% sky for title pill, bottom 25% dark blanket/floor for dua card). |
| `dua-06-good.jpg` | 1024×768 | **Missing (NEW)** | Boy lying calmly on his **right side** under his blanket with a soft smile. |
| `dua-06-bad.jpg` | 1024×768 | **Missing (NEW)** | **Same bedroom & bed colours as `dua-06-good.jpg`**: boy jumping/sitting wide awake on the messy bed looking **confused** (not angry). |
| `dua-07-hero.jpg` | 1376×768 | **Redo** (replaces `dua-07-leaving.jpg`) | Single scene: smiling boy with a small backpack stepping calmly out of the front doorway. |
| `dua-07-step1.jpg` | 1024×1024 | **Missing (NEW)** | Boy sitting by the doorway neatly putting on his shoes. |
| `dua-07-step2.jpg` | 1024×1024 | **Missing (NEW)** | Boy pausing calmly at the open front door with a happy smile to say Bismillah. |
| `dua-07-step3.jpg` | 1024×1024 | **Missing (NEW)** | Boy stepping outside onto a sunny garden path with his backpack, smiling safely. |
| `dua-07-good.jpg` | 1024×768 | **Missing (NEW)** | Boy at the front door wearing shoes and backpack, pausing calmly with a smile to say Bismillah. |
| `dua-07-bad.jpg` | 1024×768 | **Missing (NEW)** | **Same front door & colours as `dua-07-good.jpg`**: boy rushing out the door without shoes, looking **confused** (not angry). |
| `icon-parents.jpg` | 512×512 | **Missing (NEW)** | Small, simple flat-cartoon icon of a warm cozy home / smiling parent silhouette on cream `#fdf6ec`. |
| `icon-teacher.jpg` | 512×512 | **Missing (NEW)** | Small, simple flat-cartoon icon of a friendly classroom / book & apple on cream `#fdf6ec`. |

---

## 6. Urdu Step Labels Log (Dua 6 `scene-page` Redesign)

The Dua 6 (`sleeping`) Learn page uses `template: "scene"` with 5 short RTL step labels (max 3 words each). Existing book phrasing was reused where available; new short Urdu labels are marked below as **needs Alim/teacher check**:

| Step | Urdu Label (`labelUrdu`) | English Label (`labelEn`) | Source / Review Status |
|---|---|---|---|
| 1 | `دانت صاف کریں` | `Brush teeth` | Reused from existing book (`dua-v2`) |
| 2 | `بستر 3 بار جھاڑیں` | `Dust bed 3 times` | Reused from existing book (`بستر ۳ بار جھاڑیں` with digit `3`) — **needs Alim/teacher check** |
| 3 | `روشنی بند کریں` | `Lights off` | New short label — **needs Alim/teacher check** |
| 4 | `دعا پڑھیں` | `Say dua` | Shortened from existing book (`سونے کی دُعا پڑھیں`) — **needs Alim/teacher check** |
| 5 | `دائیں کروٹ لیٹیں` | `Right side` | Reused from existing book (`dua-v2`) |

### Dua 7 (`leaving`) `scene-page` Redesign (`dua-07-scene.jpg`)

| Step | Urdu Label (`labelUrdu`) | English Label (`labelEn`) | Source / Review Status |
|---|---|---|---|
| 1 | `جوتے پہنیں` | `Wear shoes` | New short label — **needs Alim/teacher check** |
| 2 | `سلام کریں` | `Say Salam` | New short label — **needs Alim/teacher check** |
| 3 | `بِسْمِ اللہِ پڑھیں` | `Say Bismillah` | Reused from existing book (`dua-v2`) |
| 4 | `بایاں پاؤں باہر رکھیں` | `Left foot first` | New short label — **needs Alim/teacher check** |
| 5 | `والدین کے ساتھ چلیں` | `Hold parent's hand` | New short label — **needs Alim/teacher check** |

---

## 7. TODO List

- [ ] Wait for image-generation quota reset and generate `character-sheet.jpg` first.
- [ ] Generate all missing & redo illustrations from Section 5 using `character-sheet.jpg` as reference.
- [ ] Update `duas.js` to point every dua to the standardized `dua-NN-hero/step/good/bad.jpg?v=2` filenames (and delete replaced v1-named images if no longer referenced).
- [ ] Open `dua-v2/index.html` in Chrome/Edge via `file://`, test the font switcher, and do a print-preview (`Ctrl+P` → A4 Portrait, Margins: None, Background graphics: On) across all 20 pages.
- [ ] Run `node scripts/verify_book.mjs` and confirm `0 pending images`.
