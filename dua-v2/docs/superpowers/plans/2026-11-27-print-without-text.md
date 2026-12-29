# Print Without Text (Option A & Option B) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add live preview and print support in `dua-v2` for exporting A4 pages without any text in both Photoshop modes — Option A (`blank-pills`, keeping all boxes & pills blank at exact size) and Option B (`clean-scenes`, also hiding floating pills & speech bubbles over artwork) — alongside normal With-Text printing.

**Architecture:** Drive No-Text rendering from `data-text-mode` on `<html>` (`full` | `blank-pills` | `clean-scenes`) controlled by a `.font-picker` dropdown (`#text-mode-select`) and a one-click `#print-no-text-btn` in `dua-v2/index.html`. Implement exact-dimension text hiding in `dua-v2/styles.css` (`visibility: hidden` on leaf text nodes so color emojis inside strings also disappear without collapsing layout, `color: transparent` on bordered direct-text badges/pills, and `visibility: hidden` on SVG `<text>`), while preserving dedicated artwork icons, SVGs, and `☆` tracker stars.

**Tech Stack:** Vanilla HTML5, CSS3 (`@media print` A4), Vanilla JS (`file://`-compatible), Node.js (`scripts/verify_book.mjs`).

**Spec:** `dua-v2/docs/superpowers/specs/2026-11-27-print-without-text-design.md`

## Global Constraints

- Work strictly inside `dua-v2/`; never touch `dua-v1/` or `duas.js` verbatim strings.
- Zero inline `style=""` attributes in rendered HTML; every `.arabic-dua` and `.urdu-text` element keeps `dir="rtl"`.
- Must work offline via `file://` (no ES modules, no `fetch()`).
- Toolbar controls must maintain `min-height: 48px`; no `7pt` font sizes or `backdrop-filter` in `styles.css`.

## Review Focus

- Color emojis embedded inside text strings (`.cert-ribbon`, `.cover-name-label`, `.play-header-ur`, `.kid-prompt-ur`, `.star-box-text strong`, `.belief-callout-en`) still painting if only `color: transparent` is used instead of `visibility: hidden` on an inner text child.
- Bordered/filled containers with direct text (`.cover-bismillah`, `.cover-pill`, `.dua-num-circle`, `.step-badge`, `.comic-badge`, `.scene-badge`, `.toc-badge`, `.toc-page-num`, `.play-tag`, `.page-footer-num`, `.ref-row-badge`, `.ref-pill`, `.kalima-part-num`, `.guide-kid-badge`, `.tracker-table th`) losing their background/border if `visibility: hidden` were applied to the container itself rather than `color: transparent`.
- The 49 `☆` stars in `.tracker-table td:not(:first-child)` or dedicated emoji icon boxes (`.toc-kid-icon`, `.quiz-emoji`, `.step-arrow`, `.img-frame.img-missing::after`) accidentally disappearing in No-Text mode.
- Clicking `#print-no-text-btn` while in `full` mode leaving `data-text-mode` stuck in `blank-pills` after printing instead of restoring `full` on `afterprint`.
- SVG `<text>` inside `COLOR_ACTIVITIES` pencil cue (`یہاں رنگ بھریں`) and Dua 6 night-sky stars (`1`, `2`, `3`) remaining visible in No-Text mode.

---

### Task 1: Add Failing Verification Assertions & Implement Toolbar + CSS No-Text Modes (Option A & Option B)

**Files:**
- Modify: `dua-v2/scripts/verify_book.mjs`
- Modify: `dua-v2/index.html`
- Modify: `dua-v2/styles.css`

**Interfaces:**
- Produces:
  - `<select id="text-mode-select">` with values `full`, `blank-pills`, `clean-scenes` in `dua-v2/index.html`
  - `<button id="print-no-text-btn" class="print-btn print-btn--outline" type="button">` in `dua-v2/index.html`
  - `html[data-text-mode="blank-pills"]` and `html[data-text-mode="clean-scenes"]` CSS rules in `dua-v2/styles.css`

- [x] **Step 1: Add failing assertions in `dua-v2/scripts/verify_book.mjs`**
  - Assert `indexHtml` contains `id="text-mode-select"`, options `value="full"`, `value="blank-pills"`, `value="clean-scenes"`, and `id="print-no-text-btn"`, plus `afterprint` state restoration.
  - Assert `.cert-ribbon` wraps its text+emoji content in an inner `<span>` so its gradient pill stays visible when inner text is hidden.
  - Assert `css` defines `html[data-text-mode="blank-pills"]` and `html[data-text-mode="clean-scenes"]`, hides `svg text`, hides floating overlays (`.scene-steps`, `.speech-bubble`, `.leaving-mark-pill`) only in `clean-scenes`, does not hide `.tracker-table td:not(:first-child)`, and hides `#print-no-text-btn` via `.print-toolbar` in `@media print`.

- [x] **Step 2: Run `verify_book.mjs` to confirm it fails before implementation**
  - Run: `node /home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v2/scripts/verify_book.mjs`
  - Expected: FAIL with missing `text-mode-select` / `data-text-mode` rules.

- [x] **Step 3: Implement toolbar controls & JS mode switcher in `dua-v2/index.html` and CSS rules in `dua-v2/styles.css`**
  - In `dua-v2/index.html`:
    - Wrap `.cert-ribbon` inner text in `<span>🌟 CERTIFICATE OF ACHIEVEMENT 🌟</span>` and `.cover-bismillah` / `.cover-pill` text or handle via CSS cleanly without inline styles.
    - Add `<label class="font-picker" for="text-mode-select">` with options `full` ("With Text (Normal)"), `blank-pills` ("No Text · Keep Pills (Option A)"), and `clean-scenes` ("No Text · Clean Art (Option B)").
    - Add `<button class="print-btn print-btn--alt" type="button" id="print-no-text-btn">🖨️ Print Without Text</button>` alongside `🖨️ Print / Save PDF`.
    - Add an IIFE script persisting `duaBookTextMode` in `localStorage`, setting `document.documentElement.setAttribute('data-text-mode', mode)`, and wiring `#print-no-text-btn` so if current mode is `full`, it temporarily switches to `blank-pills` (or last chosen No-Text mode), calls `window.print()`, and restores `full` on `afterprint`.
    - Bump `styles.css?v=43` cache-buster.
  - In `dua-v2/styles.css`:
    - Add `.print-btn--alt` styling (`min-height: 48px`).
    - Under `html[data-text-mode="blank-pills"], html[data-text-mode="clean-scenes"]`:
      - Hide all pure text / text+emoji leaf elements with `visibility: hidden !important` so layout boxes keep exact width & height while hiding both glyphs and inline color emojis.
      - Set `color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important;` on bordered/filled direct-text pills & badges (`.cover-bismillah`, `.cover-pill`, `.dua-num-circle`, `.guide-kid-badge`, `.toc-badge`, `.toc-page-num`, `.step-badge`, `.comic-badge`, `.scene-badge`, `.kalima-part-num`, `.play-tag`, `.page-footer-num`, `.ref-row-badge`, `.ref-pill`, `.tracker-table th`) so their borders and backgrounds remain crisp and empty.
      - Hide all SVG `<text>` (`svg text { visibility: hidden !important; }`).
      - Keep dedicated visual icons/emojis and `☆` tracker stars visible (`visibility: visible !important; color: initial` where needed).
    - Under `html[data-text-mode="clean-scenes"]`:
      - Hide floating overlays over illustrations: `.scene-steps`, `.speech-bubble`, and `.leaving-mark-pill` (`visibility: hidden !important;`).

- [x] **Step 4: Run `verify_book.mjs` and inspect computed visibility across all 20 pages**
  - Run: `node /home/muaz/MAP/02-Clients/01-MPS-school/01-dua/dua-v2/scripts/verify_book.mjs`
  - Expected: `ALL CHECKS PASSED`
