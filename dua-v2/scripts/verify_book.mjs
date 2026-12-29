import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const htmlPath = path.join(root, 'index.html');
const cssPath = path.join(root, 'styles.css');
const duasPath = path.join(root, 'duas.js');
const renderPath = path.join(root, 'render.js');

const indexHtml = fs.readFileSync(htmlPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');
const duasSrc = fs.readFileSync(duasPath, 'utf8');
const renderSrc = fs.readFileSync(renderPath, 'utf8');

const errors = [];
const assert = (cond, msg) => {
  if (!cond) errors.push(msg);
};

// Load duas.js and render.js in a clean VM context (no browser / no module required)
const sandbox = { window: {} };
sandbox.globalThis = sandbox;
vm.runInNewContext(duasSrc, sandbox, { filename: 'duas.js' });
vm.runInNewContext(renderSrc, sandbox, { filename: 'render.js' });

const duas = sandbox.window.DUAS;
const DuaBook = sandbox.window.DuaBook;

assert(Array.isArray(duas) && duas.length === 7, `Expected 7 entries in duas.js, found ${Array.isArray(duas) ? duas.length : 'none'}`);
assert(DuaBook && typeof DuaBook.renderAllDuaPages === 'function', 'render.js did not expose window.DuaBook.renderAllDuaPages');

// Verify required data fields on every dua object
const requiredFields = [
  'id', 'theme', 'titleUrdu', 'titleEn', 'steps', 'heroImage',
  'arabic', 'arabicIsLong', 'roman', 'urduTranslation', 'enTranslation',
  'reference', 'referenceEn', 'goodImage', 'badImage', 'goodSide', 'colorActivity',
];
for (const [idx, d] of duas.entries()) {
  for (const field of requiredFields) {
    assert(d[field] !== undefined && d[field] !== null, `Dua #${idx + 1} (${d.id}) missing field: ${field}`);
  }
  assert(d.goodSide === 'left' || d.goodSide === 'right', `Dua #${idx + 1} invalid goodSide: ${d.goodSide}`);
  assert(DuaBook.COLOR_ACTIVITIES[d.colorActivity], `Dua #${idx + 1} unknown colorActivity: ${d.colorActivity}`);
}

// Render the full book HTML as the browser does
const renderedDuas = DuaBook.renderAllDuaPages(duas);
const renderedToc = DuaBook.renderToc(duas);
const renderedQuiz = typeof DuaBook.renderQuizPage === 'function' ? DuaBook.renderQuizPage(duas) : '';
const renderedRefs = typeof DuaBook.renderReferencesPage === 'function' ? DuaBook.renderReferencesPage(duas) : '';
const fullHtml = indexHtml
  .replace('<div id="dua-pages-anchor"></div>', renderedDuas)
  .replace(/<div id="toc-list" class="toc-list"[^>]*><\/div>/, `<div id="toc-list" class="toc-list" dir="rtl">${renderedToc}</div>`)
  .replace('<div id="quiz-page-anchor"></div>', renderedQuiz)
  .replace('<div id="references-page-anchor"></div>', renderedRefs);

// Page 2 ("How to Use This Book" + TOC) checks: Urdu-first, no Arabic dua text on Page 2
assert(!renderedToc.includes('toc-arabic'), 'Page 2 TOC must not print Arabic dua text');
for (const d of duas) {
  assert(!renderedToc.includes(d.arabic), `Page 2 TOC must not reveal dua text: ${d.arabic}`);
}
const page2Match = fullHtml.match(/<section class="page page-guide[\s\S]*?<\/section>/);
assert(page2Match, 'Missing redesigned .page-guide section for Page 2');
assert(!page2Match[0].includes('lang="ar"'), 'Page 2 must not contain Arabic dua elements');
assert(page2Match[0].includes('یہ پیاری کتاب کیسے پڑھیں؟'), 'Page 2 Urdu main heading missing');

// 1. Page count matches DuaBook.pageNumbers(duas).total (+ any side-by-side altScene / altPlay comparison pages)
const altSceneCount = duas.reduce((sum, d) => {
  const alts = Array.isArray(d.altScenes) ? d.altScenes : (d.altScene ? [d.altScene] : []);
  return sum + alts.filter((a) => a && (a.template === 'scene' || a.template === 'story-flow')).length;
}, 0);
const altPlayCount = duas.reduce((sum, d) => sum + (d.altPlay ? 1 : 0), 0);
const expectedPages = DuaBook.pageNumbers(duas).total + altSceneCount + altPlayCount;
const pageMatches = fullHtml.match(/<section\s+class="page\b/g) || [];
assert(pageMatches.length === expectedPages, `Expected ${expectedPages} .page sections, found ${pageMatches.length}`);

// 2. Check illustrations: existing ones must be > 10KB; record pending images separately
const imgMatches = [...fullHtml.matchAll(/<img\s+[^>]*src="([^"]+)"/g)].map((m) => m[1]);
assert(imgMatches.length >= 8, `Expected at least 8 <img> illustrations, found ${imgMatches.length}`);
const missingImgs = new Set();
const presentImgs = new Set();
for (const rel of imgMatches) {
  const cleanRel = rel.split('?')[0];
  const full = path.join(root, cleanRel);
  if (!fs.existsSync(full)) {
    missingImgs.add(cleanRel);
  } else {
    presentImgs.add(cleanRel);
    const size = fs.statSync(full).size;
    assert(size > 10_000, `Illustration too small (${size} bytes): ${cleanRel}`);
  }
}
assert(presentImgs.size >= 18, `Expected at least 18 existing illustrations on disk, found ${presentImgs.size}`);

// 3. Exact source content verbatim (Arabic, Urdu, References, Kalima note)
const requiredStrings = [
  // Arabic (Quranic Uthmanic/Hafs script)
  'بِسْمِ اللّٰهِ',
  'الْحَمْدُ لِلّٰهِ',
  'السَّلَامُ عَلَيْكُمْ',
  'رَبِّ زِدْنِي عِلْمًا',
  'لَا إِلَٰهَ إِلَّا اللّٰهُ، مُحَمَّدٌ رَّسُولُ اللّٰهِ',
  'اللّٰهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا',
  // Urdu translations
  'اللہ کے نام سے (کھاتا اور پیتا ہوں / کھاتی اور پیتی ہوں)۔',
  'سب تعریف اللہ ہی کے لیے ہے۔',
  'تم پر سلامتی ہو۔',
  'اے میرے رب! میرے علم کو زیادہ کر دے۔',
  'اللہ کے سوا کوئی عبادت کے لائق نہیں، محمد اللہ کے رسول ہیں۔',
  'اے اللہ! میں تیرے ہی نام سے مرتا ہوں اور جیتا ہوں / مرتی ہوں اور جیتی ہوں۔',
  'میں اللہ کا نام لے کر نکلتا / نکلتی ہوں۔',
  // Kalima note
  'یہ دُعا تو نہیں لیکن ہمارا بنیادی عقیدہ ہے',
  // References
  '(بخاری، حدیث 5376)',
  '(بخاری، حدیث 6224)',
  '(بخاری، حدیث 3326 / مسلم، حدیث 2841)',
  '(سورۃ طٰہٰ 20 : آیت 114)',
  '(ماخوذ از بخاری، حدیث 8)',
  '(بخاری، حدیث 6325)',
  '(نسائی، حدیث 5486)',
];

for (const str of requiredStrings) {
  assert(fullHtml.includes(str), `Missing required source text: ${str}`);
}

// 3b. Quranic Arabic script purity: no Urdu-only letters/punctuation in dua.arabic / part.arabic, and shadda on Allah
const urduOnlyInArabic = /[\u06C1\u06BE\u06A9\u06CC\u06D4]/;
for (const [idx, d] of duas.entries()) {
  const arabicStrings = [d.arabic, ...(Array.isArray(d.parts) ? d.parts.map((p) => p.arabic) : [])];
  for (const ar of arabicStrings) {
    assert(!urduOnlyInArabic.test(ar), `Dua #${idx + 1} (${d.id}) Arabic contains Urdu-only codepoint: ${ar}`);
    if (ar.includes('لله') || ar.includes('الل')) {
      assert(/\u0651/.test(ar), `Dua #${idx + 1} (${d.id}) Arabic missing shadda (\\u0651) on Allah: ${ar}`);
    }
  }
}

// 4. Every .arabic-dua and .urdu-text tag includes dir="rtl"
const rtlTags = [...fullHtml.matchAll(/<[^>]+class="[^"]*\b(arabic-dua|urdu-text)\b[^"]*"[^>]*>/g)];
assert(rtlTags.length > 0, 'No .arabic-dua or .urdu-text elements found');
for (const m of rtlTags) {
  assert(m[0].includes('dir="rtl"'), `Missing dir="rtl" on element: ${m[0]}`);
}

// 5. Print CSS & typography checks
assert(css.includes('@page'), 'Missing @page rule in styles.css');
assert(css.includes('210mm') && css.includes('297mm'), 'Missing A4 dimensions (210mm x 297mm)');
assert(css.includes('@media print'), 'Missing @media print block in styles.css');
assert(css.includes('.print-toolbar') && css.includes('display: none !important'), 'Print toolbar not hidden in @media print');
assert(css.includes('.page:last-of-type'), 'Missing .page:last-of-type trailing page-break reset');
const urduLineHeightMatch = css.match(/\.urdu-text\s*\{[^}]*line-height:\s*([0-9.]+)/);
assert(
  urduLineHeightMatch && parseFloat(urduLineHeightMatch[1]) >= 2.0,
  `Expected .urdu-text line-height >= 2.0, got ${urduLineHeightMatch ? urduLineHeightMatch[1] : 'none'}`
);

// 6. Phase 1 & 2 regression checks
assert(!/\sstyle="/.test(fullHtml), 'Inline style="" attributes found (move them into CSS classes)');
assert(!/<text[^>]*font-family=/.test(fullHtml), 'SVG <text> with hard-coded font-family (use .svg-urdu / .svg-display)');
assert(!fullHtml.includes('بِسْمِ اللَّٰه بِسْمِ اللہِ'), 'Page 3 duplicate Arabic bug is back');
assert(!fs.existsSync(path.join(root, 'assets/illustrations/dua-02-step3-clean.jpg')), 'Unused dua-02-step3-clean.jpg still present');
assert(!/5[–-]7/.test(fullHtml.replace(/Page 5[–-]7/g, '')), 'Old age range 5–7 still written in rendered HTML');
assert(!/\bAges?\s*\d|عمر|\d+\+\s*Years/i.test(fullHtml), 'Age information must be removed from rendered HTML');
assert(!indexHtml.includes('type="module"'), 'Must not use ES modules (must work via file://)');
assert(!renderSrc.includes('fetch('), 'Must not use fetch() (must work via file://)');

// 7. Phase 3 unified layout checks
const expectedSides = ['left', 'right', 'left', 'right', 'left', 'right', 'left'];
duas.forEach((d, i) => {
  assert(d.goodSide === expectedSides[i], `Dua ${i + 1} goodSide must be ${expectedSides[i]}, got ${d.goodSide}`);
});
duas.forEach((d, i) => {
  const learnHtml = DuaBook.renderLearnPage(d, i);
  assert(learnHtml.includes('class="dua-ref-row"'), `Dua ${i + 1} Learn page missing .dua-ref-row`);
  assert(learnHtml.includes(d.reference), `Dua ${i + 1} Learn page missing Urdu reference: ${d.reference}`);
  assert(learnHtml.includes(d.referenceEn), `Dua ${i + 1} Learn page missing English reference: ${d.referenceEn}`);
  assert(renderedRefs.includes(d.reference), `References page missing Urdu reference: ${d.reference}`);
  assert(renderedRefs.includes(d.referenceEn), `References page missing English reference: ${d.referenceEn}`);
});
assert(renderedRefs.includes('For Parents: References'), 'Missing "For Parents: References" final page');
assert(renderedQuiz.includes('class="quiz-stage"'), 'Missing dynamically rendered all-in-one .quiz-stage on Page 17');
assert(renderedQuiz.includes('assets/illustrations/quiz-matching-scene.jpg'), 'Quiz page must use the dedicated all-in-one quiz-matching-scene.jpg illustration');
assert((renderedQuiz.match(/class="quiz-left-pill\b/g) || []).length === duas.length, `Quiz page must show ${duas.length} left overlay pills`);
assert((renderedQuiz.match(/class="quiz-right-card\b/g) || []).length === duas.length, `Quiz page must show ${duas.length} separate right-side dua cards (including 2 separate Bismillah cards)`);
assert(!renderedQuiz.includes('(Eating)') && !renderedQuiz.includes('(Leaving Home)'), 'Quiz page must not leak parenthetical answer hints');
assert(fullHtml.includes('class="page page-learn scene-page dua-theme-knowledge"'), 'Dua 4 Option 1 classic scene-page learn layout missing');
assert(fullHtml.includes('class="page page-learn story-flow-page dua-theme-knowledge"'), 'Dua 4 Option 2 story-flow-page learn layout missing');
assert(fullHtml.includes('class="page page-learn scene-page scene-page--center-dua scene-page--alt scene-page--alt-2 dua-theme-knowledge"'), 'Dua 4 Option 3 (v3) center-dua scene-page learn layout missing');
const dua4LearnHtml = DuaBook.renderLearnPage(duas[3], 3);
assert(dua4LearnHtml.includes('dua-compare-row--3'), 'Dua 4 must render a 3-way comparison row');
assert(dua4LearnHtml.includes('scene-step--3') && !dua4LearnHtml.includes('scene-step--4'), 'Dua 4 Option 1/3 must render 3 scene steps');
assert(dua4LearnHtml.includes('story-band--step1') && dua4LearnHtml.includes('story-band--dua') && dua4LearnHtml.includes('story-band--step3'), 'Dua 4 Option 2 must render all 3 story-flow bands');
assert(!dua4LearnHtml.includes('steps-strip'), 'Dua 4 must hide the steps strip');
assert(fullHtml.includes('class="page page-learn scene-page dua-theme-sleeping"'), 'Dua 6 scene-page learn layout missing');
assert(fullHtml.includes('class="scene-stage" dir="rtl"'), 'Dua 6 scene-stage RTL container missing');
assert(fullHtml.includes('assets/illustrations/dua-06-scene.jpg?v='), 'Dua 6 bgImage dua-06-scene.jpg missing');
assert(DuaBook.renderLearnPage(duas[5], 5).includes('class="learn-header"'), 'Dua 6 standard learn-header missing');
assert(fullHtml.includes('scene-step--5'), 'Dua 6 5th step overlay missing');
assert(fullHtml.includes('scene-dua-card'), 'Dua 6 bottom scene dua card missing');
assert(fullHtml.includes('scene-card-footer'), 'Dua 6 footer inside dua card missing');
assert(!css.includes('backdrop-filter'), 'backdrop-filter found in styles.css (fails in print; use solid rgba backgrounds)');
assert(
  css.includes('--s1-x') && css.includes('--s1-y') &&
  css.includes('--s2-x') && css.includes('--s2-y') &&
  css.includes('--s3-x') && css.includes('--s3-y') &&
  css.includes('--s4-x') && css.includes('--s4-y') &&
  css.includes('--s5-x') && css.includes('--s5-y'),
  'Dua 6 CSS overlay position variables (--s1-x..--s5-y) missing'
);
assert(
  css.includes('width: 12mm') && css.includes('height: 12mm'),
  'Dua 6 number badges must be 12mm round'
);
const dua6LearnHtml = DuaBook.renderLearnPage(duas[5], 5);
const dua6ExpectedArabic = 1 + (duas[5].altScene ? 1 : 0);
const dua6ArabicCount = dua6LearnHtml.split(duas[5].arabic).length - 1;
assert(dua6ArabicCount === dua6ExpectedArabic, `Dua 6 Learn page must render Arabic ONCE per layout (${dua6ExpectedArabic} total), found ${dua6ArabicCount} times`);
assert(!dua6LearnHtml.includes('sleep-overlay-bubble'), 'Old Dua 6 Arabic bubble must be removed');
assert(!dua6LearnHtml.includes('sleep-overlay-pill'), 'Old Dua 6 3 step cards must be removed');
assert(duas[5].template === 'scene' && Array.isArray(duas[5].steps) && duas[5].steps.length === 5, 'Dua 6 data must use template: "scene" with 5 steps');
for (const [sIdx, s] of duas[5].steps.entries()) {
  const urWords = s.labelUrdu.trim().split(/\s+/).length;
  const enWords = s.labelEn.trim().split(/\s+/).length;
  assert(urWords <= 4 && enWords <= 4, `Dua 6 step ${sIdx + 1} label too long (${urWords} ur words, ${enWords} en words)`);
  assert(typeof s.x === 'number' && typeof s.y === 'number', `Dua 6 step ${sIdx + 1} missing x/y % coordinates`);
}
// Verify reusable scene template supports 2 to 6 steps
for (const count of [2, 3, 4, 5, 6]) {
  const sampleDua = {
    ...duas[5],
    steps: Array.from({ length: count }, (_, k) => ({ labelUrdu: 'دعا پڑھیں', labelEn: 'Say dua', x: 10 * (k + 1), y: 10 * (k + 1) })),
  };
  const sampleHtml = DuaBook.renderLearnPage(sampleDua, 5);
  assert(sampleHtml.includes(`scene-steps--${count}`), `Scene renderer failed for ${count} steps`);
  assert(sampleHtml.includes(`scene-step--${count}`), `Scene step ${count} badge missing`);
}
assert(!fullHtml.includes('story-svg'), 'Dua 6 must not use pixel/SVG drawn story panels');
assert(fullHtml.includes('speech-bubble-en">Bismillah<'), 'Dua 1 Bismillah speech bubble overlay missing');
assert(
  (renderedDuas.match(/class="star-bar"/g) || []).length === duas.length + altPlayCount,
  'Every Play page must have the unified two-star bar'
);
const expectedColorSvgs = duas.reduce((sum, d) => {
  let count = (!d.playLayout || d.playLayout === 'leaving-path') ? 1 : 0;
  if (d.altPlay && (!d.altPlay.playLayout || d.altPlay.playLayout === 'leaving-path')) count += 1;
  return sum + count;
}, 0);
assert(
  (renderedDuas.match(/class="color-svg"/g) || []).length === expectedColorSvgs,
  `Expected ${expectedColorSvgs} "Colour the other half" SVGs`
);
assert(
  (renderedDuas.match(/class="creation-card"/g) || []).length === 6,
  'Kalima Play page must have 6 "Circle what Allah created" cards'
);

// 8. Phase 4 design clean-up checks
assert(!/font-size:\s*7(\.\d+)?pt/.test(css), 'Found 7pt text in styles.css (minimum print sizes must be respected)');
assert(css.includes('min-height: 48px'), 'Toolbar controls must be at least 48px tall');
assert(css.includes('min-width: 20mm') && css.includes('min-height: 20mm'), 'Circle & star targets must be min 20mm');
assert(css.includes('--theme-main') && css.includes('--theme-dark') && css.includes('--theme-soft') && css.includes('--theme-mid'), 'Missing --theme-* CSS variables');
assert(css.includes('@media screen'), 'Missing narrow-screen responsive scaling');
const footerSizeMatch = css.match(/\.page-footer\s*\{[^}]*font-size:\s*([0-9.]+)pt/);
assert(footerSizeMatch && parseFloat(footerSizeMatch[1]) >= 10, `Expected .page-footer font-size >= 10pt, got ${footerSizeMatch ? footerSizeMatch[1] : 'none'}`);
const stepLabelMatch = css.match(/\.step-label-en\s*\{[^}]*font-size:\s*([0-9.]+)pt/);
assert(stepLabelMatch && parseFloat(stepLabelMatch[1]) >= 11, `Expected .step-label-en font-size >= 11pt, got ${stepLabelMatch ? stepLabelMatch[1] : 'none'}`);

// 9. No-Text Print / Export Modes (Option A: blank-pills & Option B: clean-scenes)
assert(indexHtml.includes('id="text-mode-select"'), 'Missing #text-mode-select in toolbar');
assert(
  indexHtml.includes('value="full"') &&
  indexHtml.includes('value="blank-pills"') &&
  indexHtml.includes('value="clean-scenes"'),
  'Missing full / blank-pills / clean-scenes options in #text-mode-select'
);
assert(indexHtml.includes('id="print-no-text-btn"'), 'Missing quick #print-no-text-btn button in toolbar');
assert(indexHtml.includes('afterprint'), 'Missing afterprint listener to restore mode after quick No-Text print');
assert(/<div class="cert-ribbon"><span>[\s\S]*?<\/span><\/div>/.test(indexHtml), '.cert-ribbon text must be wrapped in <span> so pill background stays visible in No-Text mode');
assert(
  css.includes('html[data-text-mode="blank-pills"]') &&
  css.includes('html[data-text-mode="clean-scenes"]'),
  'Missing html[data-text-mode="blank-pills"] / html[data-text-mode="clean-scenes"] rules in styles.css'
);
assert(
  /html\[data-text-mode="clean-scenes"\][\s\S]*?\.scene-steps[\s\S]*?\.speech-bubble[\s\S]*?\.leaving-mark-pill/.test(css),
  'Option B (clean-scenes) must hide floating overlays (.scene-steps, .speech-bubble, .leaving-mark-pill)'
);
assert(
  /data-text-mode[\s\S]*?svg text\s*\{\s*visibility:\s*hidden\s*!important/.test(css),
  'No-Text modes must hide SVG <text> labels without hiding SVG shapes'
);

if (errors.length > 0) {
  console.error('VERIFICATION FAILED:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `ALL CHECKS PASSED (${pageMatches.length} pages, ${presentImgs.size} existing images verified, ${missingImgs.size} pending images, ${duas.length} duas from duas.js)`
);
