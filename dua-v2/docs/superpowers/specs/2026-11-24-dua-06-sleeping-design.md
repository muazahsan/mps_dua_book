# Dua 6 (Before Sleeping) Full-Page Cartoon Illustration & Overlay Redesign

## Goal
Replace Dua 6's SVG-based 4-panel Learn layout and SVG Play checklist with **one big AI-generated cartoon illustration** (`dua-06-sleeping.jpg`) featuring clean HTML text overlays that teach a 3-year-old how to sleep and what to do before sleeping in Islam, plus two AI-generated Play page habit illustrations (`dua-06-good.jpg`, `dua-06-bad.jpg`).

## Constraints
- Work in `dua-v2/`.
- **No pixel/SVG character drawings** and **no 4-part split grid**: use one big AI-generated cartoon illustration (`assets/illustrations/dua-06-sleeping.jpg`) for the Learn page hero area.
- **No text baked inside any generated image**: all text is rendered via HTML/CSS overlays (`dir="rtl"` on all `.arabic-dua` and `.urdu-text` elements, no inline `style=""` attributes).
- Preserve the exact verbatim Arabic (`اَللّٰھُمَّ بِاسْمِکَ اَمُوْتُ وَاَحْیٰی۔`), Urdu translation (`اے اللہ! میں تیرے ہی نام سے مرتا ہوں اور جیتا ہوں / مرتی ہوں اور جیتی ہوں۔`), and reference (`(بخاری، حدیث 6325)`).

## Design
1. **Learn Page (`heroLayout: 'sleep-poster'`):**
   - **One Big AI-Generated Cartoon Hero (`dua-06-sleeping.jpg`):** Full-width/tall storybook bedroom scene showing our 4-year-old Muslim boy (pastel mint-green knit kufi, light sky-teal kurta pajamas, warm flat cartoon style) lying peacefully on his **right side** with his **right hand tucked under his right cheek** on a freshly dusted bed, a toothbrush in a cup on the bedside table, and a glowing crescent moon outside the window.
   - **HTML Text Overlays on Top of the Big Image:**
     - 3 kid-friendly Islamic bedtime Sunnah callout pills overlaid cleanly around the scene so a 3-year-old learns *what to do before sleeping* and *how to sleep*:
       1. `🪥 ۱. دانت صاف کریں اور بستر ۳ بار جھاڑیں` · `1. Brush teeth & dust bed 3 times`
       2. `🛏️ ۲. دائیں کروٹ لیٹیں، دایاں ہاتھ گال کے نیچے` · `2. Lie on right side, right hand under cheek`
       3. `🤲 ۳. سونے کی دُعا پڑھیں` · `3. Say the bedtime dua`
   - **Bottom Dua Card (`renderDuaCard`):** Displays the verbatim Arabic dua, Roman transliteration, Urdu translation, and English meaning at the bottom of the page.
2. **Play Page (Unified Play Layout):**
   - Remove `playLayout: 'sleeping-sky'` so Dua 6 uses the unified Play template (`renderHabitPick(dua) + renderColorCard(dua)`):
     - **Good Habit (`dua-06-good.jpg`):** AI-generated cartoon of the boy lying peacefully on his right side with his right hand under his right cheek.
     - **Bad Habit (`dua-06-bad.jpg`):** AI-generated cartoon in the same bedroom of the boy jumping/sitting wide awake on a messy bed looking confused.
     - **Color Activity (`colorActivity: 'moon'`):** Symmetrical half-colored sleepy crescent moon & stars + Parent/Teacher Star Bar.
