# Dua 6 (Before Sleeping) Full-Page Cartoon & Overlay Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Recreate Dua 6 ("Before Sleeping") in `dua-v2` with one big AI-generated cartoon hero illustration, floating HTML text overlays teaching a 3-year-old the Islamic bedtime Sunnahs, and AI-generated Good/Bad habit illustrations on the Play page.

**Architecture:** Delegate AI cartoon generation (`dua-06-sleeping.jpg`, `dua-06-good.jpg`, `dua-06-bad.jpg`) to the `image-generator` subagent, update `dua-v2/duas.js` with structured `sleepSteps` overlay data and standard Play layout, and replace the old 4-panel SVG story renderer in `dua-v2/render.js` + `dua-v2/styles.css` with a single full-bleed poster hero (`renderSleepPosterHero`) containing HTML overlay badges.

**Tech Stack:** Vanilla HTML5, CSS3 (A4 print layout), Vanilla JS (`duas.js`, `render.js`), Node.js (`scripts/verify_book.mjs`).

**Spec:** `dua-v2/docs/superpowers/specs/2026-11-24-dua-06-sleeping-design.md`

## Global Constraints

- Exact Arabic text: `اَللّٰھُمَّ بِاسْمِکَ اَمُوْتُ وَاَحْیٰی۔`
- Exact Urdu translation: `اے اللہ! میں تیرے ہی نام سے مرتا ہوں اور جیتا ہوں / مرتی ہوں اور جیتی ہوں۔`
- Exact reference: `(بخاری، حدیث 6325)`
- Zero inline `style=""` attributes in rendered HTML; every `.arabic-dua` and `.urdu-text` element must include `dir="rtl"`.
- Zero text, letters, or numbers baked inside AI-generated images.

## Review Focus

- Missing `dir="rtl"` on Urdu overlay text elements in `renderSleepPosterHero` causing `scripts/verify_book.mjs` to fail.
- Inline `style=""` attributes accidentally used for overlay positioning instead of CSS classes `.sleep-overlay-pill--1`, `--2`, `--3`.
- Generated image files under 10KB or missing from `dua-v2/assets/illustrations/`.
- Overlay pills obscuring the boy's face in the center of `dua-06-sleeping.jpg`.

---

### Task 1: Generate AI Cartoon Illustrations for Dua 6

**Files:**
- Modify: `dua-v2/assets/illustrations/dua-06-sleeping.jpg`
- Create: `dua-v2/assets/illustrations/dua-06-good.jpg`
- Create: `dua-v2/assets/illustrations/dua-06-bad.jpg`

**Interfaces:**
- Produces:
  - `dua-v2/assets/illustrations/dua-06-sleeping.jpg` (16:9 or 4:3 wide single-scene cartoon bedroom illustration, >10KB)
  - `dua-v2/assets/illustrations/dua-06-good.jpg` (4:3 cartoon good bedtime habit illustration, >10KB)
  - `dua-v2/assets/illustrations/dua-06-bad.jpg` (4:3 cartoon bad bedtime habit illustration, >10KB)

- [ ] **Step 1: Invoke `image-generator` subagent to generate all 3 AI cartoon illustrations**
  - Reference `dua-v2/assets/illustrations/dua-06-sleeping.jpg` and `dua-v2/assets/illustrations/dua-04-knowledge.jpg` for the exact 4-year-old Muslim boy character (round face, big brown eyes, rosy cheeks, pastel mint-green knit kufi prayer cap, light sky-teal kurta pajamas, soft flat children's book cartoon illustration style, clean dark-brown outlines, NO text/letters/numbers anywhere in the image).
  - `dua-06-sleeping.jpg`: ONE single large wide scene (not split into panels) of a cozy warm cream & lavender bedroom at night. In the center-left on a neat wooden bed, the 4-year-old Muslim boy is lying peacefully on his **right side** with his **right hand tucked under his right cheek**, smiling softly with eyes closed under a pastel starry quilt. On the wooden bedside table is a warm lamp and a small cup holding a toothbrush (showing he brushed his teeth). Through the bedroom window on the right, a friendly glowing yellow crescent moon and twinkling stars shine in a soft indigo night sky. Keep top corners and bottom margin clear for HTML overlay badges.
  - `dua-06-good.jpg`: Same boy in the same bedroom lying calmly and neatly on his **right side** with his right hand under his right cheek under his blanket, soft happy sleeping smile.
  - `dua-06-bad.jpg`: Exact same bedroom and bed colors as `dua-06-good.jpg`, but the boy is standing/jumping on a messy unmade bed with pillow tossed aside at night, looking confused (never angry).

- [ ] **Step 2: Verify generated image files exist and are > 10KB**
  - Run: `ls -lh /home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v2/assets/illustrations/dua-06-*.jpg`
  - Expected: All 3 `.jpg` files exist and are > 10KB.

---

### Task 2: Update Dua 6 Data, Full-Page Poster Overlay Renderer, and CSS

**Files:**
- Modify: `dua-v2/duas.js:212-238`
- Modify: `dua-v2/render.js:357-495`
- Modify: `dua-v2/styles.css:2178-2419`
- Modify: `dua-v2/scripts/verify_book.mjs:148-165`

**Interfaces:**
- Consumes: `assets/illustrations/dua-06-sleeping.jpg?v=3`, `assets/illustrations/dua-06-good.jpg?v=3`, `assets/illustrations/dua-06-bad.jpg?v=3`
- Produces: `heroLayout: 'sleep-poster'` in `window.DUAS[5]` and `renderSleepPosterHero(dua)` in `window.DuaBook`

- [ ] **Step 1: Add assertion in `dua-v2/scripts/verify_book.mjs` for Dua 6 full-page poster + HTML overlays**
  - Assert that `fullHtml` includes `page-learn--sleep-poster`, `sleep-overlay-pill`, and does NOT include `story-svg` (no pixel/SVG drawn panels on Dua 6).

- [ ] **Step 2: Run verification script to confirm it fails before implementation**
  - Run: `node /home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v2/scripts/verify_book.mjs`
  - Expected: FAIL with missing `page-learn--sleep-poster` and `sleep-overlay-pill`.

- [ ] **Step 3: Update `dua-v2/duas.js`, `dua-v2/render.js`, and `dua-v2/styles.css`**
  - In `dua-v2/duas.js` (Dua 6 `sleeping`):
    - Set `heroImage: 'assets/illustrations/dua-06-sleeping.jpg?v=3'`, `goodImage: 'assets/illustrations/dua-06-good.jpg?v=3'`, `badImage: 'assets/illustrations/dua-06-bad.jpg?v=3'`.
    - Set `heroLayout: 'sleep-poster'` and remove `playLayout: 'sleeping-sky'` so the Play page uses the unified AI-illustrated Good/Bad Habit Pick + Moon coloring activity.
    - Add `sleepOverlays`:
      1. `{ num: 1, icon: '🪥', ur: 'دانت صاف کریں اور بستر ۳ بار جھاڑیں', en: 'Brush teeth & dust bed 3 times' }`
      2. `{ num: 2, icon: '🛏️', ur: 'دائیں کروٹ لیٹیں، دایاں ہاتھ گال کے نیچے', en: 'Lie on right side, right hand under cheek' }`
      3. `{ num: 3, icon: '🤲', ur: 'آنکھیں بند کر کے سونے کی دُعا پڑھیں', en: 'Close eyes & say the bedtime dua' }`
  - In `dua-v2/render.js`:
    - Replace `renderSleepStoryHero(dua)` with `renderSleepPosterHero(dua)` which renders one big `.hero-frame--sleep-poster` containing `imageFrame(dua.heroImage, ...)` plus the `.sleep-overlay-header` banner and `.sleep-overlay-strip` of 3 floating HTML overlay cards on top of the image.
  - In `dua-v2/styles.css`:
    - Style `.page-learn--sleep-poster .hero-frame--sleep-poster` as a large full-bleed single image container (`flex: 1; min-height: 132mm; position: relative;`) with glassmorphic/clean kid-friendly floating overlay badges positioned at the top and bottom of the big image so the sleeping boy remains completely visible.

- [ ] **Step 4: Run verification script to verify all checks pass**
  - Run: `node /home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v2/scripts/verify_book.mjs`
  - Expected: `ALL CHECKS PASSED`
