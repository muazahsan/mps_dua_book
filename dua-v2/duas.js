/* ==========================================================================
   duas.js — THE single source of truth for every dua in the book.
   --------------------------------------------------------------------------
   Loaded with a normal <script src="duas.js"> (no module, no fetch) so the
   book still works when index.html is opened by double-click (file://).

   render.js reads window.DUAS and builds, for every entry, in array order:
     • 1 Learn page + 1 Play page
     • 1 row in the Table of Contents (page 2)
     • 1 row in the 7-Day Star Chart
     • 1 row on the final "For Parents: References" page
   Page numbers are computed from the position in this array.

   ADD A NEW DUA = add ONE object below + put its images in
   assets/illustrations/. Nothing else needs editing.

   ⚠️  Arabic, Urdu and reference strings are copied verbatim from the source
   booklet (dua-img/). Never retype or "fix" them.

   FIELDS
     id               unique slug (used for CSS theme class + SVG ids)
     theme            { main, dark, soft, mid } colours → --theme-* variables
     titleUrdu        Urdu occasion title (header bar, TOC)
     titleEn          English occasion title
     steps[]          2–4 items { imageSrc, labelUrdu, labelEn, icon? }
                      (icon = emoji shown only if the picture is missing)
     heroImage        big scene picture (16:9)
     heroAlt          (optional) alt text for the hero picture
     heroLayout       (optional) 'comic' = the hero is a 2×2 comic; numbered
                      badges 1-4 are drawn on it and the steps strip is hidden
     arabic           dua text (exact, with harakat)
     arabicIsLong     true → smaller Arabic size so long duas fit
     roman            syllable-split transliteration
     urduTranslation  Urdu meaning (exact). "ترجمہ: " is added by the template
     enTranslation    English meaning
     reference        hadith / Quran reference in Urdu (exact). Shown on Learn
                      pages and the parents' References page
     referenceEn      hadith / Quran reference in English. Shown alongside
                      reference on Learn pages and the parents' References page
     goodImage        "good habit" picture (4:3)   goodAlt (optional)
     badImage         "bad habit" picture (4:3)    badAlt  (optional)
     goodSide         'left' | 'right' — where the good picture is printed
     goodBubble       (optional) { en, ur } speech bubble over the good picture
     colorActivity    'apple' | 'flower' | 'butterfly' | 'book' | 'sun' |
                      'moon' | 'house'  (outline pictures live in render.js)
     extraNote        (optional) { urdu, en } note shown above the dua card
     footerUrdu       short Urdu label for the Learn-page footer
     circlePromptUrdu (optional) Urdu prompt for "Circle the good habit"
     countLabel       (optional) { ur, en } replaces "دُعا / Dua" before the
                      number (used for Kalima, which is not a dua)
   ========================================================================== */

window.DUAS = [
  /* ------------------------------------------------------------------ 1 */
  {
    id: 'eating',
    theme: { main: '#ff9f43', dark: '#c25e00', soft: '#fff6eb', mid: '#ffdcb3' },
    titleUrdu: 'کھاتے اور پیتے وقت پڑھنے کی دُعا',
    titleEn: 'Eating & Drinking',
    steps: [
      { imageSrc: 'assets/illustrations/dua-01-step1-wash.jpg?v=2', labelUrdu: 'پہلے ہاتھ دھوئیں', labelEn: 'Wash hands', icon: '🧼' },
      { imageSrc: 'assets/illustrations/dua-01-step2-bismillah.jpg?v=2', labelUrdu: 'بِسْمِ اللہِ پڑھیں', labelEn: 'Say Bismillah', icon: '🤲' },
      { imageSrc: 'assets/illustrations/dua-01-step3-righthand.jpg?v=2', labelUrdu: 'دائیں ہاتھ سے کھائیں', labelEn: 'Eat with right hand', icon: '✋' },
    ],
    heroImage: 'assets/illustrations/dua-01-eating.jpg?v=2',
    heroAlt: 'Little Muslim boy sitting on a floor mat eating with his right hand',
    arabic: 'بِسْمِ اللّٰهِ',
    arabicIsLong: false,
    roman: 'Bis-mil-lah',
    urduTranslation: 'اللہ کے نام سے (کھاتا اور پیتا ہوں / کھاتی اور پیتی ہوں)۔',
    enTranslation: 'In the name of Allah (I eat and drink).',
    reference: '(بخاری، حدیث 5376)',
    referenceEn: '(Sahih al-Bukhari, Hadith 5376)',
    goodImage: 'assets/illustrations/dua-01-step3-righthand.jpg?v=2',
    goodAlt: 'Boy sitting neatly on a floor mat eating with his right hand',
    badImage: 'assets/illustrations/dua-01-play-standing.jpg?v=2',
    badAlt: 'Boy walking around while eating, looking confused',
    goodSide: 'left',
    goodBubble: { en: 'Bismillah', ur: 'بسم اللہ' },
    colorActivity: 'apple',
    footerUrdu: 'کھاتے اور پیتے وقت',
    circlePromptUrdu: '⭕ کھانے کے صحیح طریقے پر دائرہ لگائیں!',
  },

  /* ------------------------------------------------------------------ 2 */
  {
    id: 'sneezing',
    theme: { main: '#2ed573', dark: '#15803d', soft: '#eefcf3', mid: '#bbf2cf' },
    titleUrdu: 'جب چھینک آئے تو یہ کہے',
    titleEn: 'When Sneezing',
    template: 'scene',
    bgImage: 'assets/illustrations/dua-02-scene.jpg?v=3',
    steps: [
      { labelUrdu: 'جب چھینک آئے', labelEn: 'When you sneeze', x: 31, y: 6.5 },
      { labelUrdu: 'رومال سے منہ ڈھانپیں', labelEn: 'Cover with tissue', x: 51, y: 27.5 },
      { labelUrdu: 'اَلْحَمْدُ لِلّٰہِ کہیں', labelEn: 'Say Alhamdulillah', x: 6.5, y: 41 },
    ],
    heroImage: 'assets/illustrations/dua-02-sneezing.jpg?v=3',
    heroAlt: 'Little Muslim boy with a soft, funny sneeze face covering his nose with a tissue',
    arabic: 'الْحَمْدُ لِلّٰهِ',
    arabicIsLong: false,
    roman: 'Al-ham-du lil-lah',
    urduTranslation: 'سب تعریف اللہ ہی کے لیے ہے۔',
    enTranslation: 'All praise is for Allah.',
    reference: '(بخاری، حدیث 6224)',
    referenceEn: '(Sahih al-Bukhari, Hadith 6224)',
    goodImage: 'assets/illustrations/dua-02-good.jpg?v=1',
    goodAlt: 'Boy politely covering his nose and mouth with a tissue',
    badImage: 'assets/illustrations/dua-02-play-open-sneeze.jpg?v=2',
    badAlt: 'Boy sneezing openly without covering his nose, looking confused',
    goodSide: 'right',
    colorActivity: 'flower',
    footerUrdu: 'جب چھینک آئے',
    circlePromptUrdu: '⭕ چھینک کے صحیح طریقے پر دائرہ لگائیں!',
  },

  /* ------------------------------------------------------------------ 3 */
  {
    id: 'meeting',
    theme: { main: '#3793ff', dark: '#1d4ed8', soft: '#eff6ff', mid: '#bfdbfe' },
    titleUrdu: 'جب دوسروں سے ملے، تو پہلے یہ کہے',
    titleEn: 'Meeting Others',
    template: 'scene',
    bgImage: 'assets/illustrations/dua-03-scene.jpg?v=1',
    steps: [
      { labelUrdu: 'مسکرائیں', labelEn: 'Smile warmly', x: 33, y: 7.5 },
      { labelUrdu: 'پہلے سلام کریں', labelEn: 'Say Salam first', x: 52, y: 31 },
      { labelUrdu: 'مصافحہ کریں', labelEn: 'Shake hands nicely', x: 7, y: 37 },
    ],
    heroImage: 'assets/illustrations/dua-03-greeting.jpg?v=2',
    heroAlt: 'Muslim boy greeting a friend with Salam',
    arabic: 'السَّلَامُ عَلَيْكُمْ',
    arabicIsLong: false,
    roman: 'As-sa-la-mu a-lai-kum',
    urduTranslation: 'تم پر سلامتی ہو۔',
    enTranslation: 'Peace be upon you.',
    reference: '(بخاری، حدیث 3326 / مسلم، حدیث 2841)',
    referenceEn: '(Sahih al-Bukhari, Hadith 3326 / Sahih Muslim, Hadith 2841)',
    goodImage: 'assets/illustrations/dua-03-step3-handshake.jpg?v=2',
    goodAlt: 'Two smiling boys shaking right hands and greeting each other',
    badImage: 'assets/illustrations/dua-03-play-ignore.jpg?v=2',
    badAlt: 'Boy walking past his friend without greeting, looking confused',
    goodSide: 'left',
    habitLayout: 'full-overlay',
    habitSceneImage: 'assets/illustrations/dua-03-play-scene.jpg?v=1',
    habitSceneAlt: 'Sunny garden path: left two smiling boys shaking right hands politely, right boy walking away with crossed arms ignoring his sad friend',
    colorActivity: 'butterfly',
    footerUrdu: 'دوسروں سے ملتے وقت',
    circlePromptUrdu: '⭕ ملنے کے صحیح طریقے پر دائرہ لگائیں!',
  },

  /* ------------------------------------------------------------------ 4 */
  {
    id: 'knowledge',
    theme: { main: '#8c7ae6', dark: '#5b21b6', soft: '#f5f3ff', mid: '#ddd6fe' },
    titleUrdu: 'علم حاصل کرنے کی دُعا',
    titleEn: 'Seeking Knowledge',
    template: 'scene',
    compareLabel: 'Option 1 · Classic 3-Step Scene (Right → Left → Center, like Dua 2 & 3)',
    bgImage: 'assets/illustrations/dua-04-scene.jpg?v=3',
    steps: [
      { labelUrdu: 'سبق مشکل لگے', labelEn: 'Find it tricky', x: 35, y: 5.5 },
      { labelUrdu: 'دُعا پڑھیں', labelEn: 'Say the dua', x: 56, y: 37 },
      { labelUrdu: 'سمجھ آ گیا!', labelEn: 'Aha! I get it!', x: 5, y: 45 },
    ],
    altScenes: [
      {
        template: 'story-flow',
        compareLabel: 'Option 2 · 3-Band Storybook Flow (Grid)',
        steps: [
          {
            imageSrc: 'assets/illustrations/dua-04-flow-1.jpg?v=1',
            imageAlt: 'Little Muslim boy sitting at a wooden study desk looking thoughtfully at a tricky picture book and puzzle pieces',
            labelUrdu: 'سبق مشکل لگے',
            labelEn: 'Find it tricky',
            icon: '🧩',
          },
          {
            imageSrc: 'assets/illustrations/dua-04-flow-2.jpg?v=1',
            imageAlt: 'Little Muslim boy with eyes peacefully closed raising both hands to make dua with a soft golden glow',
            labelUrdu: 'دُعا پڑھیں',
            labelEn: 'Say the dua',
            icon: '🤲',
          },
          {
            imageSrc: 'assets/illustrations/dua-04-flow-3.jpg?v=1',
            imageAlt: 'Joyful Muslim boy at his desk with a glowing lightbulb above his head happily writing in his notebook',
            labelUrdu: 'سمجھ آ گیا!',
            labelEn: 'Aha! I get it!',
            icon: '💡',
          },
        ],
      },
      {
        template: 'scene',
        sceneLayout: 'center-dua',
        compareLabel: 'Option 3 (v3) · Open Storybook Panorama (Center Dua)',
        bgImage: 'assets/illustrations/dua-04-scene-v3.jpg?v=4',
        steps: [
          { labelUrdu: 'سبق مشکل لگے', labelEn: 'Find it tricky', x: 35, y: 10 },
          { labelUrdu: 'دُعا پڑھیں', labelEn: 'Say the dua', x: 49, y: 21 },
          { labelUrdu: 'سمجھ آ گیا!', labelEn: 'Aha! I get it!', x: 68, y: 61.5 },
        ],
      },
    ],
    heroImage: 'assets/illustrations/dua-04-flow-3.jpg?v=1',
    heroAlt: 'Joyful Muslim boy at his desk with a glowing lightbulb above his head happily writing in his notebook',
    arabic: 'رَبِّ زِدْنِي عِلْمًا',
    arabicIsLong: false,
    roman: 'Rab-bi zid-ni il-ma',
    urduTranslation: 'اے میرے رب! میرے علم کو زیادہ کر دے۔',
    enTranslation: 'O my Lord! Increase me in knowledge.',
    reference: '(سورۃ طٰہٰ 20 : آیت 114)',
    referenceEn: '(Surah Taha 20:114)',
    goodImage: 'assets/illustrations/dua-04-good.jpg?v=2',
    goodAlt: 'Calm happy boy raising hands in dua over a neat open book',
    badImage: 'assets/illustrations/dua-04-bad.jpg?v=2',
    badAlt: 'Confused boy with a messy, tossed book and scattered puzzle pieces',
    goodSide: 'right',
    habitLayout: 'full-overlay',
    habitSceneImage: 'assets/illustrations/dua-04-play-scene.jpg?v=1',
    habitSceneAlt: 'Cozy study room: left puzzled boy over a messy book and scattered puzzle pieces, right calm smiling boy raising both hands in dua over a tidy book',
    colorActivity: 'book',
    footerUrdu: 'علم حاصل کرنے کی دُعا',
    circlePromptUrdu: '⭕ سیکھنے کے صحیح طریقے پر دائرہ لگائیں!',
  },

  /* ------------------------------------------------------------------ 5 */
  {
    id: 'kalima',
    theme: { main: '#f5a623', dark: '#b45309', soft: '#fffbeb', mid: '#fde68a' },
    titleUrdu: 'کلمۂ طیبہ',
    titleEn: 'Kalima Tayyibah',
    steps: [], // redesigned: ONE big image + 2-part Kalima meaning layout
    heroImage: 'assets/illustrations/dua-05-kalima.jpg?v=2',
    heroAlt: 'Two smiling Muslim children looking in wonder at Allah’s creation: sun, trees, birds, flowers and mountains',
    heroLayout: 'kalima',
    compareLabel: 'Old Layout · Original Kalima (2-Part)',
    altScene: {
      template: 'scene',
      compareLabel: 'New v2 · 3-Step Concept Scene (Like Dua 2 & 3)',
      bgImage: 'assets/illustrations/dua-05-scene-v2.jpg?v=1',
      heroAlt: 'Little Muslim boy wearing an embroidered cap hiding his forehead hair: top-right pointing at Allah’s creation, top-left smiling with hand on heart beside the Green Dome Mosque, and center raising his right index finger to say the Kalima',
      steps: [
        { labelUrdu: 'اللہ نے سب بنایا', labelEn: 'Allah made everything', x: 3.5, y: 31.5 },
        { labelUrdu: 'نبی ﷺ نے سکھایا', labelEn: 'Prophet (PBUH) taught us', x: 57, y: 31.5 },
        { labelUrdu: 'کلمہ پڑھیں', labelEn: 'Say the Kalima', x: 3.5, y: 46 },
      ],
    },
    playLayout: 'kalima-creation',
    playCompareLabel: 'Old Play · 6 Creations Grid',
    altPlay: {
      playLayout: 'kalima-creation-v2',
      compareLabel: 'New v2 Play · Full-Scene Allah’s World (Overlay Circles)',
    },
    parts: [
      {
        num: 1,
        icon: '☀️',
        arabic: 'لَا إِلَٰهَ إِلَّا اللّٰهُ',
        roman: 'La i-la-ha il-lal-lah',
        urdu: 'اللہ کے سوا کوئی عبادت کے لائق نہیں',
        en: 'Only Allah is worthy of worship — Allah made everything!',
      },
      {
        num: 2,
        icon: '🕌',
        arabic: 'مُحَمَّدٌ رَّسُولُ اللّٰهِ',
        roman: 'Mu-ham-ma-dur Ra-su-lul-lah',
        urdu: 'محمد اللہ کے رسول ہیں۔',
        en: 'Muhammad ﷺ is the Messenger of Allah who teaches us good.',
      },
    ],
    arabic: 'لَا إِلَٰهَ إِلَّا اللّٰهُ، مُحَمَّدٌ رَّسُولُ اللّٰهِ',
    arabicIsLong: true,
    roman: 'La i-la-ha il-lal-lah, Mu-ham-ma-dur Ra-su-lul-lah',
    urduTranslation: 'اللہ کے سوا کوئی عبادت کے لائق نہیں، محمد اللہ کے رسول ہیں۔',
    enTranslation: 'There is no god worthy of worship except Allah, and Muhammad is the Messenger of Allah.',
    reference: '(ماخوذ از بخاری، حدیث 8)',
    referenceEn: '(Adapted from Sahih al-Bukhari, Hadith 8)',
    goodImage: 'assets/illustrations/dua-05-good.jpg?v=2',
    goodAlt: 'Boy sitting nicely and reciting the Kalima with a happy face',
    badImage: 'assets/illustrations/dua-05-bad.jpg?v=2',
    badAlt: 'Boy distracted by a toy during Kalima time, looking confused',
    goodSide: 'left',
    colorActivity: 'sun',
    extraNote: { urdu: '(یہ دُعا تو نہیں لیکن ہمارا بنیادی عقیدہ ہے)', en: 'Our Foundational Belief' },
    footerUrdu: 'کلمۂ طیبہ',
    circlePromptUrdu: '⭕ اچھی عادت پر دائرہ لگائیں!',
    countLabel: { ur: 'نمبر', en: 'Item' },
  },

  /* ------------------------------------------------------------------ 6 */
  {
    id: 'sleeping',
    theme: { main: '#5f27cd', dark: '#431896', soft: '#f3efff', mid: '#d6c5ff' },
    titleUrdu: 'سوتے وقت پڑھنے کی دُعا',
    titleEn: 'Before Sleeping',
    template: 'scene',
    compareLabel: 'Old Layout · 5-Step Scene (Bottom Dua)',
    bgImage: 'assets/illustrations/dua-06-scene.jpg?v=2',
    steps: [
      { labelUrdu: 'دانت صاف کریں', labelEn: 'Brush teeth', x: 34, y: 6.5 },
      { labelUrdu: 'بستر 3 بار جھاڑیں', labelEn: 'Dust bed 3 times', x: 37, y: 17.5 },
      { labelUrdu: 'روشنی بند کریں', labelEn: 'Lights off', x: 36, y: 27.5 },
      { labelUrdu: 'دعا پڑھیں', labelEn: 'Say dua', x: 49, y: 36.5 },
      { labelUrdu: 'دائیں کروٹ لیٹیں', labelEn: 'Right side', x: 14, y: 56.5 },
    ],
    altScene: {
      template: 'scene',
      sceneLayout: 'center-dua',
      compareLabel: 'New v2 · 4-Step Scene (Center Dua, No Lights Off)',
      bgImage: 'assets/illustrations/dua-06-scene-v2.jpg?v=1',
      duaCardMascot: 'assets/illustrations/dua-06-praying-boy.png?v=1',
      duaCardMascotAlt: 'Little Muslim boy with eyes peacefully closed raising both hands to recite the bedtime dua',
      steps: [
        { labelUrdu: 'دانت صاف کریں', labelEn: 'Brush teeth', x: 34, y: 7 },
        { labelUrdu: 'بستر 3 بار جھاڑیں', labelEn: 'Dust bed 3 times', x: 57, y: 2.5 },
        { labelUrdu: 'دُعا پڑھیں', labelEn: 'Say the dua', x: 31, y: 27.5 },
        { labelUrdu: 'دائیں کروٹ لیٹیں', labelEn: 'Sleep on right side', x: 4, y: 77 },
      ],
    },
    heroImage: 'assets/illustrations/dua-06-sleeping.jpg?v=3',
    heroAlt: 'Muslim boy lying peacefully on his right side with his right hand under his right cheek under a starry quilt with crescent moon outside',
    arabic: 'اللّٰهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا',
    arabicIsLong: true,
    roman: 'Al-la-hum-ma bis-mi-ka a-mu-tu wa ah-ya',
    urduTranslation: 'اے اللہ! میں تیرے ہی نام سے مرتا ہوں اور جیتا ہوں / مرتی ہوں اور جیتی ہوں۔',
    enTranslation: 'O Allah! In Your name I die (sleep) and I live (wake up).',
    reference: '(بخاری، حدیث 6325)',
    referenceEn: '(Sahih al-Bukhari, Hadith 6325)',
    goodImage: 'assets/illustrations/dua-06-good.jpg?v=2',
    goodAlt: 'Boy lying calmly on his right side with a soft smile',
    badImage: 'assets/illustrations/dua-06-bad.jpg?v=2',
    badAlt: 'Boy jumping on the bed at bedtime, looking confused',
    goodSide: 'right',
    playCompareLabel: 'Old Play · Split Cards',
    altPlay: {
      compareLabel: 'New v2 Play · Seamless Bedtime Scene (Like Dua 2–4)',
      habitLayout: 'full-overlay',
      habitSceneImage: 'assets/illustrations/dua-06-play-scene.jpg?v=1',
      habitSceneAlt: 'Cozy starry bedroom: left boy playfully jumping on a messy bed with a bouncing pillow, right same boy sleeping calmly on his right side with his right hand under his cheek under a starry quilt',
    },
    colorActivity: 'moon',
    footerUrdu: 'سوتے وقت پڑھنے کی دُعا',
    circlePromptUrdu: '⭕ سونے کے صحیح طریقے پر دائرہ لگائیں!',
  },

  /* ------------------------------------------------------------------ 7 */
  {
    id: 'leaving',
    theme: { main: '#ff6b81', dark: '#be123c', soft: '#fff1f3', mid: '#fecdd3' },
    titleUrdu: 'گھر سے باہر نکلتے وقت یہ کہے',
    titleEn: 'Leaving Home',
    template: 'scene',
    compareLabel: 'Old Layout · 5-Step Scene (With Left Foot)',
    bgImage: 'assets/illustrations/dua-07-scene.jpg?v=2',
    steps: [
      { labelUrdu: 'جوتے پہنیں', labelEn: 'Wear shoes', x: 31, y: 4 },
      { labelUrdu: 'سلام کریں', labelEn: 'Say Salam', x: 43, y: 14.5 },
      { labelUrdu: 'بِسْمِ اللہِ پڑھیں', labelEn: 'Say Bismillah', x: 38, y: 26.5 },
      { labelUrdu: 'بایاں پاؤں باہر رکھیں', labelEn: 'Left foot first', x: 42, y: 36 },
      { labelUrdu: 'والدین کے ساتھ چلیں', labelEn: "Hold parent's hand", x: 4.5, y: 49 },
    ],
    altScene: {
      template: 'scene',
      sceneLayout: 'center-dua',
      compareLabel: 'New v2 · 4-Step Scene (Clear Shoes + Center Bismillah)',
      bgImage: 'assets/illustrations/dua-07-scene-v2.jpg?v=1',
      duaCardMascot: 'assets/illustrations/dua-06-praying-boy.png?v=1',
      duaCardMascotAlt: 'Little Muslim boy with eyes peacefully closed raising both hands to recite Bismillah',
      steps: [
        { labelUrdu: 'جوتے پہنیں', labelEn: 'Wear shoes', x: 3, y: 1.5 },
        { labelUrdu: 'سلام کریں', labelEn: 'Say Salam', x: 56, y: 1.5 },
        { labelUrdu: 'بِسْمِ اللہِ پڑھیں', labelEn: 'Say Bismillah', x: 34, y: 30.5 },
        { labelUrdu: 'والدین کے ساتھ چلیں', labelEn: "Hold parent's hand", x: 53, y: 74 },
      ],
    },
    heroImage: 'assets/illustrations/dua-07-leaving.jpg?v=2',
    heroAlt: 'Smiling Muslim boy with a backpack stepping out of the front door while mother waves goodbye',
    playLayout: 'leaving-path',
    arabic: 'بِسْمِ اللّٰهِ',
    arabicIsLong: false,
    roman: 'Bis-mil-lah',
    urduTranslation: 'میں اللہ کا نام لے کر نکلتا / نکلتی ہوں۔',
    enTranslation: 'In the name of Allah, I step out of my home.',
    reference: '(نسائی، حدیث 5486)',
    referenceEn: '(Sunan an-Nasa’i, Hadith 5486)',
    goodImage: 'assets/illustrations/dua-07-good.jpg?v=2',
    goodAlt: 'Boy at the front door with shoes on, calmly saying Bismillah',
    badImage: 'assets/illustrations/dua-07-bad.jpg?v=2',
    badAlt: 'Boy rushing out of the door without shoes, looking confused',
    goodSide: 'left',
    playCompareLabel: 'Old Play · Pack & Spot Scene',
    altPlay: {
      compareLabel: 'New v2 Play · Seamless Leaving-Home Scene (Like Dua 2–4 & 6)',
      playLayout: null,
      habitLayout: 'full-overlay',
      habitSceneImage: 'assets/illustrations/dua-07-play-scene.jpg?v=1',
      habitSceneAlt: 'Sunny home porch scene: left boy wearing brown shoes and backpack calmly walking out holding his mother’s hand with a warm smile, right same boy dashing out alone in white socks with his brown shoes left behind on the doormat looking surprised',
    },
    colorActivity: 'house',
    footerUrdu: 'گھر سے باہر نکلتے وقت',
    circlePromptUrdu: '⭕ گھر سے نکلنے کے صحیح طریقے پر دائرہ لگائیں!',
  },
];
