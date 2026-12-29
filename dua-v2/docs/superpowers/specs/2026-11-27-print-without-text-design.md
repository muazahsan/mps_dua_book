# Print Without Text (Photoshop Template Modes) — Short Design

## Intent & Why
Allow exporting all A4 pages of `dua-v2` to PDF / print either **with text (normal)** or **without any text** in **both** Photoshop-ready styles, keeping all illustrations, frames, cards, coloring shapes, and activity targets intact so custom Arabic, Urdu, and English text with custom fonts can be added in **Photoshop**.

## Size
A small change in `dua-v2/` (`index.html`, `styles.css`, `scripts/verify_book.mjs`).

## Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Add a **Text / Export Mode** selector (`#text-mode-select`) in `.print-toolbar` supporting **all three modes** live on screen and in print:
    1. `full` — **With Text (Normal)**
    2. `blank-pills` — **No Text · Keep Pills (Option A)**: every card, box, round badge, speech bubble, and floating scene pill stays blank at its exact size and position.
    3. `clean-scenes` — **No Text · Clean Artwork (Option B)**: main cards/frames stay blank at exact size, AND floating pills/speech bubbles over illustrations (`.scene-steps`, `.speech-bubble`, `.leaving-mark-pill`) are hidden so the artwork underneath is unobstructed.
  - Keep `🖨️ Print / Save PDF` printing whichever mode is currently selected, plus add a quick `🖨️ Print No Text` button that prints immediately in No-Text mode (using the selected or default Option A `blank-pills`, then restoring `full` afterward if `full` was active).
  - Hide all Arabic, Urdu, Roman, and English words, badge/page numbers, inline prompt emojis (`⭕`, `🖍️`, `🌟`, `🎨`), and SVG `<text>` labels without collapsing structural containers.
  - Keep visual artwork symbols visible: illustrations, coloring SVGs (pencil/arrow without text, moon/cloud/stars without numbers), dedicated icon boxes/circles (`🌈`, `🍽️`, `🪥`, `⬅`, missing-image fallback icons), circle targets, Parent/Teacher stars, quiz match dots, and the 49 `☆` stars on the 7-Day Star Chart.
- **Non-Goals:** Changing `dua-v1/`, editing `duas.js` source strings, or adding build tools / external libraries.
- **Anti-Goals:**
  - Never use `display: none` on structural text boxes (headers, dua cards, inner translation boxes, step frames, quiz cards, certificate, TOC rows, or footers must not collapse).
  - Never leave color emojis embedded inside text strings floating inside blank boxes.
  - Never leave normal `Print / Save PDF` stuck in No-Text mode after clicking quick `Print No Text`.

## Constraints
- Work strictly inside `dua-v2/`.
- Must work offline over `file://` (plain HTML, CSS, vanilla JS — no ES modules or `fetch()`).
- No inline `style=""` attributes in rendered HTML; toolbar controls must maintain `min-height: 48px`.
- All existing checks in `node scripts/verify_book.mjs` must pass, plus new checks for both No-Text modes.

## Approaches Included (Both Supported via Selector)
1. **Option A (`data-text-mode="blank-pills"`) — Keep every box, card & pill blank at its exact size:** Hides text and numbers in-place (`visibility: hidden` on inner text elements / `color: transparent` on bordered text pills / hidden SVG `<text>`) so every container, badge, speech bubble, and scene pill stays ready to type inside in Photoshop.
2. **Option B (`data-text-mode="clean-scenes"`) — Blank cards + clean artwork without floating pills:** Inherits all Option A rules and additionally hides floating overlays over illustrations (`.scene-steps`, `.speech-bubble`, `.leaving-mark-pill`) so the user has unobstructed scene illustrations where needed.
