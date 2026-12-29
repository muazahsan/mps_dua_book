# My Little Book of Duas (جماعتِ ابتدائیہ) — Design Document

## 1. Intent & Why
Transform the classic black-and-white *جماعتِ ابتدائیہ* (Beginner Class) pages from *بہتر محمدی دُعائیں، پہلا حصہ* (located in `dua-img/`) into a joyful, colorful, cartoon-illustrated, infographic-style **printable activity book** for children **ages 5–7**. Young kids struggle to engage with dense monochrome text; pairing each authentic dua with warm storybook art, visual "when to say it" cues, and hands-on paper activities makes memorization natural, memorable, and fun in both classrooms and homes.

## 2. Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Faithfully preserve all **7 entries** from `dua-img/` (exact Arabic with harakat/vowels, original Urdu translations, and Hadith/Quran references).
  - Present every entry in **3 languages**: large vowelized Arabic, original Urdu (Nastaliq), and simple kid-friendly English + phonetic Roman pronunciation.
  - Create a **19-page A4 print-ready workbook** with consistent storybook cartoon illustrations and hands-on activities designed for 5–7 year olds (coloring, tracing, matching, circling, star tracking).
  - Keep everything self-contained inside `dua-v1/` (HTML/CSS source + custom illustrations + printable layout).
- **Non-Goals:**
  - Adding extra duas beyond the 7 items in `dua-img/`.
  - Building an interactive web app with audio/JavaScript games (this is a print-first book).
  - Designing a complex CMS or database.
- **Anti-Goals:**
  - Cluttered walls of text or tiny unreadable Arabic/Urdu diacritics.
  - Generic clip-art or inconsistent illustration styles across pages.
  - Print-breaking layouts (content cut across A4 page boundaries, dark heavy ink backgrounds that ruin home/school printing, or missing margins for binding).

## 3. Constraints
- **Workspace boundary:** All created files (docs, HTML, CSS, images, scripts, PDF) must live strictly inside `dua-v1/`.
- **Source fidelity:** Only the 7 entries from `dua-img/` (pages 9–11 of *جماعتِ ابتدائیہ*). Item 5 (*Kalima Tayyibah*) must keep its note clarifying that it is our foundational belief (*بنیادی عقیدہ*) rather than a dua.
- **Paper format:** Standard **A4 portrait (210mm × 297mm)** with safe print margins (`12mm`–`15mm`), light pastel backgrounds (ink-friendly for color printers), and `break-after: page` / `@page` rules so every page prints as one exact A4 sheet.
- **Typography:** Proper RTL rendering for Arabic (`Amiri` / `Noto Naskh Arabic`) and Urdu (`Noto Nastaliq Urdu` with generous line-height so Nastaliq ligatures never clip), paired with rounded child-friendly English display/body fonts (`Fredoka` + `Nunito`).

## 4. Approaches Considered
1. **Storybook + Activity Spreads (~19 A4 pages, AI-illustrated cartoons)** — *Selected.* Dedicated 2-page spread per dua (Learn page + Play page) plus cover, guide, review quiz, and 7-day star tracker/certificate. Best hands-on value for ages 5–7.
2. **Compact 1-Page-Per-Dua Infographic Booklet (~10 A4 pages)** — Uses half the paper and doubles as posters, but leaves too little room for kids to color, trace, and do paper activities.
3. **Pure Vector (SVG) Flat-Cartoon Workbook (~19 A4 pages)** — Lightweight and sharp, but flat geometric vectors lack the warmth and storybook appeal of illustrated children's book art.

## 5. Exact Source Content (7 Entries)
| # | Occasion (English) | Occasion (Urdu) | Arabic | Roman | Urdu Translation | English Meaning | Reference | Theme Color |
|---|---|---|---|---|---|---|---|---|
| 1 | Eating & Drinking | کھاتے اور پیتے وقت پڑھنے کی دُعا | بِسْمِ اللہِ | Bis-mil-lah | اللہ کے نام سے (کھاتا اور پیتا ہوں / کھاتی اور پیتی ہوں)۔ | In the name of Allah (I eat and drink). | بخاری، حدیث 5376 | Sunny Orange (`#FF9F43`) |
| 2 | When Sneezing | جب چھینک آئے تو یہ کہے | اَلْحَمْدُ لِلّٰہِ | Al-ham-du lil-lah | سب تعریف اللہ ہی کے لیے ہے۔ | All praise is for Allah. | بخاری، حدیث 6224 | Fresh Mint (`#2ED573`) |
| 3 | Meeting Others | جب دوسروں سے ملے، تو پہلے یہ کہے | اَلسَّلَامُ عَلَیْکُمْ | As-sa-la-mu a-lai-kum | تم پر سلامتی ہو۔ | Peace be upon you. | بخاری، حدیث 3326 / مسلم، حدیث 2841 | Sky Blue (`#3793FF`) |
| 4 | Seeking Knowledge | علم حاصل کرنے کی دُعا | رَبِّ زِدْنِیْ عِلْمًا | Rab-bi zid-ni il-ma | اے میرے رب! میرے علم کو زیادہ کر دے۔ | O my Lord! Increase me in knowledge. | سورۃ طٰہٰ 20 : آیت 114 | Royal Purple (`#8C7AE6`) |
| 5 | Kalima Tayyibah *(Foundational Belief)* | کلمۂ طیبہ *(یہ دُعا تو نہیں لیکن ہمارا بنیادی عقیدہ ہے)* | لَا اِلٰہَ اِلَّا اللہُ، مُحَمَّدٌ رَّسُوْلُ اللہِ | La i-la-ha il-lal-lah, Mu-ham-ma-dur Ra-su-lul-lah | اللہ کے سوا کوئی عبادت کے لائق نہیں، محمد اللہ کے رسول ہیں۔ | There is no god worthy of worship except Allah, and Muhammad is the Messenger of Allah. | ماخوذ از بخاری، حدیث 8 | Golden Amber (`#F5A623`) |
| 6 | Before Sleeping | سوتے وقت پڑھنے کی دُعا | اَللّٰھُمَّ بِاسْمِکَ اَمُوْتُ وَاَحْیٰی۔ | Al-la-hum-ma bis-mi-ka a-mu-tu wa ah-ya | اے اللہ! میں تیرے ہی نام سے مرتا ہوں اور جیتا ہوں / مرتی ہوں اور جیتی ہوں۔ | O Allah! In Your name I die (sleep) and I live (wake up). | بخاری، حدیث 6325 | Dreamy Indigo (`#5F27CD`) |
| 7 | Leaving Home | گھر سے باہر نکلتے وقت یہ کہے | بِسْمِ اللہِ | Bis-mil-lah | میں اللہ کا نام لے کر نکلتا / نکلتی ہوں۔ | In the name of Allah, I step out of my home. | نسائی، حدیث 5486 | Coral Pink (`#FF6B81`) |

## 6. Page-by-Page Architecture (19 A4 Pages)
- **Page 1 — Front Cover:** Full-color storybook cover illustration featuring our two recurring cartoon kids (boy in cap & girl in cute hijab, warm pastel palette), title **"My Little Book of Duas / جماعتِ ابتدائیہ"**, subtitle *"7 Daily Duas & Activities for Ages 5–7"*, and a **"This book belongs to: ____________"** name ribbon.
- **Page 2 — Parent & Teacher Guide + Table of Contents:** Friendly visual roadmap of all 7 duas with icons/page numbers, plus a short 3-step tip box ("Read Together → Act It Out → Color & Earn a Star!").
- **Pages 3–16 — 7 Dua Spreads (2 pages each):**
  - **Odd Page (Learn Page):**
    1. Colorful header banner with Dua number badge, English + Urdu occasion title, and color-coded theme.
    2. **Hero Cartoon Illustration** (custom-generated warm children's picture-book art showing the exact moment in daily life).
    3. **3-Step Visual Infographic Strip** (*"When do I say it?"* — e.g., Wash hands → Say Bismillah → Eat with right hand).
    4. **Giant Dua Card:** Large vowelized Arabic (colored harakat/clean high contrast), syllable-spaced Roman pronunciation, original Urdu translation, simple English meaning, and a neat bottom pill with the Hadith/Quran reference. *(For Page 11 / Item 5, includes a special "Our Special Belief / ہمارا بنیادی عقیدہ" callout badge.)*
  - **Even Page (Play & Practice Page):** Each dua gets tailored, age-appropriate (5–7) paper activities:
    - **Bubble-Word Color & Trace Box:** Giant outlined bubble-text of the Roman/key phrase (or Arabic outline) to color in.
    - **Unique Mini-Activity per Dua:**
      1. *Eating:* "Circle the foods & draw your favorite healthy meal on the plate!"
      2. *Sneezing:* "3-Step Sneeze Manners" (cover mouth → say Alhamdulillah → wash hands) + "Color the Happy Germ-Free Star!"
      3. *Greeting:* "Draw a line to match the friends greeting each other" + "Who can you say Assalamu Alaikum to today?" checklist.
      4. *Knowledge:* "Find & circle 5 learning items" (book, pencil, apple, globe, backpack) + "Draw what you love to learn!"
      5. *Kalima Tayyibah:* "Allah Made Everything!" — color the sun, moon, trees, and stars + trace the 2 parts of the Kalima.
      6. *Sleeping:* "Bedtime Routine Maze / Order 1-2-3-4" (brush teeth → lie on right side → say Dua → sweet dreams) + count & color the stars.
      7. *Leaving Home:* "Step Out Safely!" — color the right foot stepping out the door + match where you go (school, masjid, park, grandma's house).
    - **Bottom "I Said My Dua!" Star Box:** 3 outline stars to color each time the child recites it from memory + teacher/parent signature line.
- **Page 17 — Big Picture Matching Quiz ("Which Dua Do I Say?"):** Left column shows 7 cute mini-scene icons; right column shows the 7 duas (Arabic + Roman) in scrambled order for kids to draw connecting lines.
- **Page 18 — 7-Day Dua Star Tracker:** A colorful grid (7 duas × 7 days of the week) where kids color a star or place a sticker every time they practice a dua.
- **Page 19 — Certificate of Achievement ("Super Dua Champion!"):** Decorative border, trophy/star cartoon badge, blank lines for Child's Name, Teacher/Parent Name, and Date, plus a congratulatory message in English & Urdu (*ماشاءاللہ!*).

## 7. Illustration & Visual System (Builder Decisions)
- **Art style:** Warm, friendly children's storybook watercolor/gouache-digital cartoon style with soft outlines, cheerful pastel backgrounds, and two consistent Muslim kid characters (ages 5–7) across all 8 custom illustrations (1 cover + 7 dua scenes).
- **Generation:** Use the `image-generator` subagent to produce 8 high-resolution PNG/JPEG illustrations stored in `dua-v1/assets/illustrations/`.
- **Print-to-PDF workflow:**
  - Build clean semantic HTML + CSS (`dua-v1/index.html` + `dua-v1/styles.css`) using `@page { size: A4 portrait; margin: 0; }` and `.page { width: 210mm; height: 297mm; page-break-after: always; }`.
  - Include a floating screen-only toolbar ("Print / Save as PDF") that hides automatically in `@media print` so teachers can open `index.html` in any browser and print or save as PDF immediately.
  - Also export a ready-to-print `dua-v1/My-Little-Book-of-Duas.pdf` (via headless browser/Playwright if available, or document the 1-click browser print step) and visually inspect rendered pages to verify zero overflow, clipping, or broken Urdu/Arabic shaping.

## 8. What's Left to the Builder
- Exact CSS spacing, decorative SVG borders/stars/activity graphics (plates, mazes, matching icons, checklists), and fine-tuning font sizes so every single page fits cleanly inside 210mm × 297mm with comfortable whitespace.
- Generating the 8 consistent cartoon illustrations and verifying visual quality and cultural appropriateness.
- Verifying rendered page layout (no text overflow, crisp Arabic harakat, clean Urdu Nastaliq rendering).
