# My Little Book of Duas (جماعتِ ابتدائیہ) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 19-page, A4 print-ready, trilingual (Arabic + Urdu + English) cartoon-illustrated printable activity book for ages 3–5 covering the exact 7 entries from `dua-img/`, strictly inside `dua-v1/`.

**Architecture:** Static print-first HTML (`dua-v1/index.html`) + CSS (`dua-v1/styles.css`) with `@page { size: A4 portrait; margin: 0; }`, paired with 8 custom storybook cartoon illustrations in `dua-v1/assets/illustrations/` and inline SVG activity graphics (matching icons, plates, stars, checklists, mazes). A Node verification script (`dua-v1/scripts/verify_book.mjs`) validates page count, exact Arabic/Urdu/Hadith copy fidelity, and asset integrity.

**Tech Stack:** Semantic HTML5, Print CSS (`@page`, CSS Grid/Flexbox, Google Fonts `Amiri` + `Noto Nastaliq Urdu` + `Fredoka` + `Nunito` with local Arabic/Urdu fallbacks), inline SVG, AI-generated PNG illustrations (`image-generator`), Node.js verification script.

**Spec:** [`dua-v1/docs/design.md`](file:///home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v1/docs/design.md)

## Global Constraints
- All files must be created strictly inside `dua-v1/`.
- Only the 7 entries from `dua-img/` (pages 9–11 of *جماعتِ ابتدائیہ*); no extra duas.
- Exact Arabic (with harakat), original Urdu translations, and Hadith/Quran references preserved verbatim; Item 5 (*Kalima Tayyibah*) retains its *بنیادی عقیدہ* note.
- Trilingual presentation on every dua spread: Arabic + Urdu + English + syllable-spaced Roman pronunciation.
- A4 portrait (`210mm × 297mm`) with `12mm`–`15mm` safe margins, light ink-friendly pastel backgrounds, and zero content overflow across page boundaries.

## Review Focus
- **Urdu Nastaliq clipping:** `Noto Nastaliq Urdu` has tall vertical ligatures; line-height below `2.0` clips diacritics — pin `line-height >= 2.1` and generous padding on `.urdu-text` in `styles.css`.
- **BiDi / RTL mixing:** Mixing Arabic/Urdu with English/parentheses can scramble punctuation if `dir="rtl"` and `lang="ar"`/`lang="ur"` are omitted — pin explicit `dir="rtl"` attributes on every Arabic and Urdu element and assert them in `verify_book.mjs`.
- **A4 overflow / blank trailing page:** Fixed `height: 297mm` with `page-break-after: always` on the last page can create a blank 20th page in print — pin `.page:last-of-type { break-after: auto; page-break-after: auto; }` and `overflow: hidden` + careful vertical budgets on every page.
- **Missing or broken illustration paths:** All 8 illustration `<img>` tags must resolve to non-empty image files in `dua-v1/assets/illustrations/` — asserted in `verify_book.mjs`.
- **Print toolbar leaking onto paper:** Screen-only "Print / Save as PDF" bar must be hidden under `@media print` — asserted in `styles.css` and `verify_book.mjs`.

---

### Task 1: Generate 8 Consistent Storybook Cartoon Illustrations

**Files:**
- Create: `dua-v1/assets/illustrations/cover.png`
- Create: `dua-v1/assets/illustrations/dua-01-eating.png`
- Create: `dua-v1/assets/illustrations/dua-02-sneezing.png`
- Create: `dua-v1/assets/illustrations/dua-03-greeting.png`
- Create: `dua-v1/assets/illustrations/dua-04-knowledge.png`
- Create: `dua-v1/assets/illustrations/dua-05-kalima.png`
- Create: `dua-v1/assets/illustrations/dua-06-sleeping.png`
- Create: `dua-v1/assets/illustrations/dua-07-leaving.png`

**Interfaces:**
- Produces: 8 high-resolution PNG/JPEG storybook illustrations at the exact paths above, sharing one cohesive warm pastel watercolor/gouache children's picture-book art style featuring two cheerful 6-year-old Muslim kids (boy in knit kufi cap, girl in pastel hijab), clean light backgrounds, and zero embedded text.

- [ ] **Step 1: Generate all 8 illustrations via `image-generator` subagent**
  Use a consistent style prompt across all 8 scenes (no text in images, warm pastel picture-book illustration, soft outlines, friendly expressions, white/cream-tinted edges that blend cleanly into pastel cards):
  1. `cover.png` — Boy & girl smiling together holding an open glowing storybook surrounded by cute floating stars, crescent moon, open books, apple, and flowers on a soft cream/sky-blue pastel backdrop.
  2. `dua-01-eating.png` — Boy & girl sitting happily at a colorful dining table with healthy food (rice, fruit, glass of water), raising hands/smiling before eating, warm sunny orange/cream kitchen background.
  3. `dua-02-sneezing.png` — Cute cartoon boy sneezing politely into a tissue/elbow while smiling with sparkling clean mint-green stars around him, light mint pastel background.
  4. `dua-03-greeting.png` — Two cheerful Muslim kids waving warmly and smiling as they meet on a sunny park path with flowers, soft sky-blue pastel background.
  5. `dua-04-knowledge.png` — Girl & boy happily reading colorful books at a desk with a globe, pencils, and glowing lightbulb/stars above, soft lavender pastel background.
  6. `dua-05-kalima.png` — Kids looking joyfully out at Allah's beautiful creation: golden sun, fluffy clouds, lush green trees, mountains, flowers, and birds in a warm golden-amber pastel scene (no depictions of sacred figures).
  7. `dua-06-sleeping.png` — Child tucked cozily in bed lying on the right side under a starry quilt, peaceful smile, window showing a smiling crescent moon and twinkling stars, dreamy soft indigo/lavender night pastel background.
  8. `dua-07-leaving.png` — Child with a cute backpack stepping happily out of a cozy home doorway with right foot forward while mom waves warmly from the door, soft coral-pink/cream morning background.

- [ ] **Step 2: Verify all 8 files exist, are non-empty, and visually inspect them**
  Run: `ls -lh dua-v1/assets/illustrations/` and view generated images with `read_file` to confirm quality, no garbled text, and style consistency.

---

### Task 2: Create A4 Print Design System & Typography (`dua-v1/styles.css`)

**Files:**
- Create: `dua-v1/styles.css`

**Interfaces:**
- Produces: CSS classes used by `dua-v1/index.html`:
  - `.print-toolbar` (hidden in `@media print`)
  - `.page` (`width: 210mm; height: 297mm; padding: 13mm; break-after: page; overflow: hidden;` with `:last-of-type { break-after: auto; }`)
  - Theme modifiers: `.theme-1` through `.theme-7`, `.theme-cover`, `.theme-neutral`
  - Typography: `.arabic-dua` (`dir="rtl"`, large vowelized Naskh), `.urdu-text` (`dir="rtl"`, Nastaliq with `line-height: 2.2`), `.roman-text`, `.english-text`
  - Layout blocks: `.learn-header`, `.hero-frame`, `.infographic-strip`, `.dua-card`, `.belief-callout`, `.ref-pill`, `.play-header`, `.bubble-trace-box`, `.activity-card`, `.star-box`, `.page-footer`

- [ ] **Step 1: Write `dua-v1/styles.css`**
  Implement `@page { size: A4 portrait; margin: 0; }`, `print-color-adjust: exact; -webkit-print-color-adjust: exact;`, screen preview styling (centered A4 sheets on soft gray canvas with subtle drop shadows), `@media print` cleanup (remove shadows/gaps/toolbar), all 7 pastel color themes from `design.md`, typography rules, and reusable Learn/Play/Quiz/Tracker/Certificate components.

- [ ] **Step 2: Verify CSS syntax and print rules**
  Confirm `@page`, `@media print`, `.page:last-of-type`, and `.urdu-text` `line-height` rules are present in `dua-v1/styles.css`.

---

### Task 3: Build Cover, Guide/TOC, and Dua Spreads 1–4 (Pages 1–10)

**Files:**
- Create: `dua-v1/index.html`

**Interfaces:**
- Consumes: `dua-v1/styles.css`, `dua-v1/assets/illustrations/{cover,dua-01-eating,dua-02-sneezing,dua-03-greeting,dua-04-knowledge}.png`
- Produces: Pages 1–10 inside `dua-v1/index.html` with Google Fonts `<link>` (`Amiri`, `Noto Nastaliq Urdu`, `Fredoka`, `Nunito`), floating Print/Save-as-PDF toolbar, Cover (Page 1), Parent/Teacher Guide & Visual TOC (Page 2), and 2-page Learn+Play spreads for Duas 1–4 (Pages 3–10) with exact copy from `design.md` and custom inline SVG activities.

- [ ] **Step 1: Author `dua-v1/index.html` shell + Pages 1–10**
  - Page 1: Cover with `cover.png`, trilingual title, age 3–5 badge, *"This book belongs to:"* ribbon.
  - Page 2: 3-step parent/teacher guide + visual 7-item Table of Contents with page numbers.
  - Pages 3–4 (Dua 1 — Eating & Drinking): Learn page + Play page (bubble `Bis-mil-lah` trace/color + "Draw your favorite healthy meal on the plate" SVG plate + circle healthy foods + 3-star box).
  - Pages 5–6 (Dua 2 — Sneezing): Learn page + Play page (bubble `Al-ham-du lil-lah` + 3-Step Sneeze Manners coloring strip + Color the Happy Star + 3-star box).
  - Pages 7–8 (Dua 3 — Meeting Others): Learn page + Play page (bubble `As-sa-la-mu a-lai-kum` + Match-the-friends activity + "Who can I greet today?" checkbox list + 3-star box).
  - Pages 9–10 (Dua 4 — Seeking Knowledge): Learn page + Play page (bubble `Rab-bi zid-ni il-ma` + Find & circle 5 learning items SVG grid + "Draw what you love to learn!" box + 3-star box).

- [ ] **Step 2: Verify well-formed HTML for Pages 1–10**
  Check that 10 `.page` sections exist so far and all Arabic/Urdu blocks include `dir="rtl"`.

---

### Task 4: Build Dua Spreads 5–7 & Back-Matter Pages (Pages 11–19)

**Files:**
- Modify: `dua-v1/index.html`

**Interfaces:**
- Consumes: `dua-v1/styles.css`, `dua-v1/assets/illustrations/{dua-05-kalima,dua-06-sleeping,dua-07-leaving}.png`
- Produces: Complete 19-page `dua-v1/index.html`.

- [ ] **Step 1: Append Pages 11–19 to `dua-v1/index.html`**
  - Pages 11–12 (Item 5 — Kalima Tayyibah): Learn page with prominent *"Our Special Belief / یہ دُعا تو نہیں لیکن ہمارا بنیادی عقیدہ ہے"* callout + Play page ("Allah Made Everything!" nature coloring strip — sun, moon, tree, star — + trace both parts of the Kalima + 3-star box).
  - Pages 13–14 (Dua 6 — Before Sleeping): Learn page + Play page (bubble `Al-la-hum-ma...` + "Order My Bedtime Routine 1-2-3-4" boxes + count & color 7 stars + 3-star box).
  - Pages 15–16 (Dua 7 — Leaving Home): Learn page + Play page (bubble `Bis-mil-lah` + color the right-foot stepping-out badge + match where you go: School, Masjid, Park, Grandma's House + 3-star box).
  - Page 17: **Big Picture Matching Quiz** ("Which Dua Do I Say?") — 7 cute scene icons on the left, 7 scrambled Arabic+Roman duas on the right with dot anchors for drawing lines.
  - Page 18: **7-Day Dua Star Tracker** — colorful 7 duas × 7 days grid with outline stars to color each day.
  - Page 19: **Certificate of Achievement ("Super Dua Champion! / ماشاءاللہ")** — ornate pastel SVG frame, trophy badge, name/teacher/date lines.

- [ ] **Step 2: Verify all 19 pages are closed cleanly in `dua-v1/index.html`**

---

### Task 5: Automated Verification Script & Print/PDF Export Check

**Files:**
- Create: `dua-v1/scripts/verify_book.mjs`
- Optional Create: `dua-v1/My-Little-Book-of-Duas.pdf` (if headless PDF export is available)

**Interfaces:**
- Consumes: `dua-v1/index.html`, `dua-v1/styles.css`, `dua-v1/assets/illustrations/*`
- Produces: Passing verification output proving all spec & Review Focus checks pass.

- [ ] **Step 1: Write `dua-v1/scripts/verify_book.mjs`**
  Assert:
  1. Exactly 19 `<section class="page ...">` elements in `dua-v1/index.html`.
  2. All 8 illustration `<img>` src attributes exist on disk in `dua-v1/assets/illustrations/` and are > 10KB.
  3. All 7 exact Arabic texts, Urdu translations, Hadith/Quran references, and the Kalima *بنیادی عقیدہ* note appear verbatim in `index.html`.
  4. Every `.arabic-dua` and `.urdu-text` element carries `dir="rtl"`.
  5. `styles.css` defines `@page`, `210mm`, `297mm`, `@media print` hiding `.print-toolbar`, `.page:last-of-type` resetting page break, and `.urdu-text` `line-height >= 2.0`.

- [ ] **Step 2: Run `node dua-v1/scripts/verify_book.mjs`**
  Expected: `ALL CHECKS PASSED (19 pages, 8 illustrations, 7 duas verified)`.

- [ ] **Step 3: Check PDF rendering / visual check**
  Attempt PDF export if a headless renderer is available (or verify cleanly in browser-ready form) and report exact paths and print instructions to the user.
