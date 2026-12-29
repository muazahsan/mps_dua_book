# Dua Activity Book (`dua-v1`) — Project Notes & New-Chat Handoff

> **For a new chat session:** Read this file first before making any edits. Also inspect `dua-v1/index.html` (specifically Pages 3–6 for the finalized template) and `dua-v1/styles.css`.

---

## 1. Project Goal & Hard Rules
- **Goal:** Turn a black-and-white Urdu/Arabic dua booklet (`dua-img/`, 3 unique pages from *بہتر محمدی دُعائیں، پہلا حصہ — جماعتِ ابتدائیہ*) into a colorful, cartoon-illustrated, minimalistic **printable A4 portrait activity book** (`19 pages`) for **children ages 5–7**.
- **Workspace Boundary (STRICT):** Create and modify files **ONLY** inside `/home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v1/`.
- **Exact Scope:** Cover **ONLY the 7 entries** listed below — no extra duas. Preserve exact Arabic (with harakat), original Urdu translations, Hadith/Quran references, and the *بنیادی عقیدہ* note on Item 5 (Kalima Tayyibah).
- **Languages:** Trilingual — Arabic + **Urdu as main priority** + English helper & transliteration.
- **Step-by-Step Workflow (STRICT):**
  - Work **ONE dua at a time** — do **NOT** bulk-edit future duas until the user asks to move on.
  - For each dua:
    1. Build/upgrade the **Learn Page** first (matching Dua 1 & Dua 2).
    2. Once the Learn Page is approved, propose short **Play Page** ideas in text (following the Dua 1 & Dua 2 formula) and wait for the user to pick before building it.
  - For expressive/tricky illustrations (or whenever the user asks), show generated preview images first and only update `index.html` after user confirmation.

---

## 2. Current Progress

| Pages | Section | Status | Notes |
|---|---|---|---|
| Page 1 | Cover (`cover.jpg`) | Initial draft | Ready for optional polish after Dua 7 |
| Page 2 | Parent/Teacher Guide + Visual TOC | Initial draft | Ready for optional polish after Dua 7 |
| **Pages 3–4** | **Dua 1 — Eating & Drinking (`بِسْمِ اللہِ`)** | **FINALIZED & APPROVED** | Reference template for all other duas |
| **Pages 5–6** | **Dua 2 — When Sneezing (`اَلْحَمْدُ لِلّٰہِ`)** | **FINALIZED & APPROVED** | Hero + 2 steps (step 3 removed), Play page with half-colored flower SVG & updated open-sneeze droplets image |
| **Pages 7–8** | **Dua 3 — Meeting Others (`اَلسَّلَامُ عَلَیْکُمْ`)** | **FINALIZED** | Learn: 3 illustrated RTL steps + dual hero (right: grandfather, left: classmate); Play: bad-habit ignore vs handshake + half-colored butterfly SVG + 2-star bar |
| **Pages 9–10** | **Dua 4 — Seeking Knowledge (`رَبِّ زِدْنِیْ عِلْمًا`)** | **IN PROGRESS (Quota Wait)** | Learn: full-bleed 2×2 RTL comic (`dua-04-knowledge.jpg?v=3` — DONE); Play: half-colored Open Book SVG + simplified bilingual Parent/Teacher bar DONE; **PENDING after image quota resets (~5:20 PM):** generate 3 watercolor cartoons (`dua-04-play-habits.jpg`, `icon-parents.jpg`, `icon-teacher.jpg`) |
| **Pages 11–12** | **Item 5 — Kalima Tayyibah (`لَا اِلٰہَ اِلَّا اللہُ...`)** | **NEXT UP** | Initial draft exists; **must keep *بنیادی عقیدہ* note** |
| Pages 13–14 | Dua 6 — Before Sleeping (`اَللّٰھُمَّ بِاسْمِکَ...`) | Pending | Initial draft exists |
| Pages 15–16 | Dua 7 — Leaving Home (`بِسْمِ اللہِ`) | Pending | Initial draft exists |
| Pages 17–19 | Quiz, 7-Day Star Chart, Certificate | Initial draft | Optional polish after Dua 7 |

---

## 3. Exact 7 Source Entries (Verified from `dua-img/`)

1. **Eating & Drinking** (*کھاتے اور پیتے وقت پڑھنے کی دُعا*) — Theme 1: Orange `#ff9f43`
   - Arabic: `بِسْمِ اللہِ` (`Bis-mil-lah`)
   - Urdu: `اللہ کے نام سے (کھاتا اور پیتا ہوں / کھاتی اور پیتی ہوں)۔`
   - Ref: `(بخاری، حدیث 5376)`
2. **When Sneezing** (*جب چھینک آئے تو یہ کہے*) — Theme 2: Mint `#2ed573`
   - Arabic: `اَلْحَمْدُ لِلّٰہِ` (`Al-ham-du lil-lah`)
   - Urdu: `سب تعریف اللہ ہی کے لیے ہے۔`
   - Ref: `(بخاری، حدیث 6224)`
3. **Meeting Others** (*جب دوسروں سے ملے، تو پہلے یہ کہے*) — Theme 3: Sky Blue `#3793ff`
   - Arabic: `اَلسَّلَامُ عَلَیْکُمْ` (`As-sa-la-mu a-lai-kum`)
   - Urdu: `تم پر سلامتی ہو۔`
   - Ref: `(بخاری، حدیث 3326 / مسلم، حدیث 2841)`
4. **Seeking Knowledge** (*علم حاصل کرنے کی دُعا*) — Theme 4: Royal Purple `#8c7ae6`
   - Arabic: `رَبِّ زِدْنِیْ عِلْمًا` (`Rab-bi zid-ni il-ma`)
   - Urdu: `اے میرے رب! میرے علم کو زیادہ کر دے۔`
   - Ref: `(سورۃ طٰہٰ 20 : آیت 114)`
5. **Kalima Tayyibah** (*کلمۂ طیبہ — یہ دُعا تو نہیں لیکن ہمارا بنیادی عقیدہ ہے*) — Theme 5: Golden Amber `#f5a623`
   - Arabic: `لَا اِلٰہَ اِلَّا اللہُ، مُحَمَّدٌ رَّسُوْلُ اللہِ` (`La i-la-ha il-lal-lah, Mu-ham-ma-dur Ra-su-lul-lah`)
   - Urdu: `اللہ کے سوا کوئی عبادت کے لائق نہیں، محمد اللہ کے رسول ہیں۔`
   - Ref: `(ماخوذ از بخاری، حدیث 8)`
6. **Before Sleeping** (*سوتے وقت پڑھنے کی دُعا*) — Theme 6: Dreamy Indigo `#5f27cd`
   - Arabic: `اَللّٰھُمَّ بِاسْمِکَ اَمُوْتُ وَاَحْیٰی۔` (`Al-la-hum-ma bis-mi-ka a-mu-tu wa ah-ya`)
   - Urdu: `اے اللہ! میں تیرے ہی نام سے مرتا ہوں اور جیتا ہوں / مرتی ہوں اور جیتی ہوں۔`
   - Ref: `(بخاری، حدیث 6325)`
7. **Leaving Home** (*گھر سے باہر نکلتے وقت یہ کہے*) — Theme 7: Coral Pink `#ff6b81`
   - Arabic: `بِسْمِ اللہِ` (`Bis-mil-lah`)
   - Urdu: `میں اللہ کا نام لے کر نکلتا / نکلتی ہوں۔`
   - Ref: `(نسائی، حدیث 5486)`

---

## 4. Locked-In Character & Page Templates

### Recurring Character (Boy Only)
- Same 5-year-old Muslim boy across all illustrations:
  - Short dark brown hair, big friendly eyes, rosy cheeks
  - **Pastel mint-green knit kufi cap**
  - **Light sky-teal kurta/tunic**
- Art style: Soft gouache & watercolor children's picture-book illustration, warm cream/pastel background, **NO TEXT or letters anywhere inside generated images**.

### Minimalistic Learn Page Template (see Pages 3 & 5 in `index.html`)
1. **Page Header:** Number circle + Urdu title + English pill.
2. **Illustrated Step Cards + Big `78mm` Concept Hero Image** (order can be Steps → Hero like Dua 1, or Concept Hero → Steps like Dua 2):
   - 2 or 3 real cartoon `.step-img-card` items (`1 ⬅ 2 ⬅ 3` or `1 ⬅ 2`), **no extra section heading bar**.
   - Big `78mm` concept hero image, **no extra caption bar**.
3. **Minimalistic Dua Card ONLY:**
   - Giant Arabic (`46pt`), Roman transliteration (`16pt`), Urdu translation (`15pt`), large bold English translation (`13.5pt`) + Hadith/Quran ref pill.
   - **NO** extra explanation paragraphs, "What is...?" boxes, or checklist pills.

### Minimalistic Play Page Template (see Pages 4 & 6 in `index.html`)
1. **Page Header:** *🎨 کھیل اور مشق: ...*
2. **Top — Good Habit Picture Pick:** 2 cartoon cards side-by-side (wrong habit vs right habit) with a circle underneath (*⭕ ... کے صحیح طریقے پر دائرہ لگائیں!*).
3. **Middle — Huge Half-Colored SVG (`height="290"`):** Kid-friendly symmetrical object related to the dua (Dua 1 = smiling apple, Dua 2 = smiling flower). Left half colored, right half white outline with dotted center symmetry line + `🖍️ یہاں رنگ بھریں`.
4. **Bottom — 2-Star Home & School Practice Bar (`.dual-star-bar`):**
   - 🏠 Parent Star (*والدین کا ستارہ*)
   - 🏫 Teacher Star (*استاد کا ستارہ*)

---

## 5. Technical Rules & Gotchas
- **Browser Caching:** The user views `dua-v1/index.html` directly in their browser and hits `F5`. Whenever `styles.css` or an existing `.jpg` is modified/overwritten, **always bump the `?v=N` query string** in `index.html` (currently `styles.css?v=9`, `dua-02-sneezing.jpg?v=3`, `dua-02-play-open-sneeze.jpg?v=2`).
- **Live Font Switcher:** `.print-toolbar` includes 8 Arabic font options (`QPC Hafs`, `KFGQPC Nastaleeq`, `Digital Khatt IndoPak`, `Amiri`, `Scheherazade New`, `Noto Naskh Arabic`, `Lateef`, `Cairo`) and 10 Urdu font options (`Gulzar`, `Alvi Nastaleeq Regular`, `Jameel Noori Nastaleeq Regular`, `Faiz Lahori Nastaleeq`, `Urdu Khat-e-Naqsh Nastalique`, `Mehr Nastaleeq`, `Noto Nastaliq Urdu`, `Noto Naskh Arabic`, `Lateef`, `Mirza`) that update `--font-arabic` / `--font-urdu` live, persist in `localStorage`, and hide automatically on print.
- **Image Fitting:** `.step-img-box img` (`39mm`) and `.habit-pick-img img` (`56mm`) use `object-fit: contain; background: #fdf6ec;` so the boy's kufi cap and props never get cropped.
- **Image Generation:** The `image-generator` subagent saves `.jpg` files to the conversation artifact folder — copy them into `dua-v1/assets/illustrations/` using `cp`.
- **Verification Command:** Run after every edit batch:
  ```bash
  node /home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v1/scripts/verify_book.mjs
  ```
  *(Note: `dua-02-step3-clean.jpg` is currently unused in `assets/illustrations/` and can be cleaned up at the end if still unused.)*

---

## 6. Copy-Paste Starter Prompt for a New Chat
```
Read /home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v1/HANDOFF.md first. We are continuing our Dua Activity Book step by step. Let's work on Dua 3 (Meeting Others / اَلسَّلَامُ عَلَیْکُمْ) — Learn page first, matching Dua 1 and Dua 2.
```
