# My Little Book of Duas — Arabic & Urdu Typography Rules

## 1. Quranic Arabic (`lang="ar"`)
- **Pure Arabic Unicode only:** Never use Urdu keyboard codepoints in Arabic text (`ہ` `U+06C1`, `ھ` `U+06BE`, `ک` `U+06A9`, `ی` `U+06CC`, `۔` `U+06D4`). Always use Arabic `ه` (`U+0647`), `ك` (`U+0643`), `ي` (`U+064A`), `أ`, `إ`.
- **Full Quranic/Uthmanic Tashkeel:** Include complete diacritics (zabar, zer, pesh, jazm, tashdeed, khari zabar, tanween, hamzas) and proper *hamzat al-wasl* (no fatha on initial `ا` of `الْحَمْدُ`, `السَّلَامُ`, `اللّٰهُمَّ`).
- **Lafz-e-Jalalah in Arabic:** Always write with shadda (`ّ` `U+0651`) + vertical khari zabar (`ٰ` `U+0670`) + Arabic `ه` (`U+0647`): `اللّٰهِ`, `لِلّٰهِ`, `اللّٰهُ`, `اللّٰهُمَّ`.

## 2. Urdu Nastaleeq (`lang="ur"`)
- **Plain `اللہ` only (no explicit `ّٰ`):** Never add `ّٰ` (`U+0651 U+0670`) to Urdu `اللہ`. Keep plain Urdu `اللہ` (`U+0627 U+0644 U+0644 U+06C1`) so Jameel Noori Nastaleeq's built-in ligature renders a single crisp tashdeed + khari zabar (explicit `ّٰ` produces double marks).
- **Jameel Noori Nastaleeq CSS Normalization** (`html[data-urdu-font="jameel-noori"]` in `dua-v2/styles.css`, toggled via `document.documentElement.dataset.urduFont` in `dua-v2/index.html`):
  - Body Urdu text: `line-height: 1.8 !important; word-spacing: 0.05em; letter-spacing: 0; font-synthesis-weight: none;` (disables browser faux-bold smearing on single-weight Nastaleeq).
  - Large Urdu headings (`.cover-urdu-title`, `.cover-urdu-title--main`, `.learn-title-ur-main`, `.guide-title-ur`, `.play-header-ur`): `line-height: 1.55 !important;`.
  - SVG Urdu (`.svg-urdu`): `word-spacing: 0.05em; letter-spacing: 0;`.
- **Noto Nastaliq Urdu Fallback:** Base `.urdu-text` retains `line-height: 2.35` (≥ 2.0 required by `dua-v2/scripts/verify_book.mjs`).

## 3. Book & Workflow Constraints (`dua-v2/`)
- **Bilingual References:** Every dua in `dua-v2/duas.js` includes both Urdu `reference` and English `referenceEn`, rendered via `.dua-ref-row` on Learn pages and on the References page.
- **Direct CSS Sizing:** Do not add all-in-one toolbar text/card/step size steppers; tune font sizes directly per CSS selector in `dua-v2/styles.css`.
- **Offline `file://` & Print Compatibility:** No ES modules, no `fetch()`, no `backdrop-filter`, no inline `style=""`, and no `7pt` print text. Leave `dua-v1/` untouched.
- **No Auto-Running Servers/Browsers:** Never start a local HTTP server or launch the browser automatically; give the user the command (`python3 -m http.server 8080 --directory dua-v2`) instead.
