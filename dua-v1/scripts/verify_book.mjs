import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const htmlPath = path.join(root, 'index.html');
const cssPath = path.join(root, 'styles.css');

const html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');

const errors = [];
const assert = (cond, msg) => {
  if (!cond) errors.push(msg);
};

// 1. Exactly 19 A4 pages
const pageMatches = html.match(/<section\s+class="page\b/g) || [];
assert(pageMatches.length === 19, `Expected 19 .page sections, found ${pageMatches.length}`);

// 2. All illustrations exist and are > 10KB
const imgMatches = [...html.matchAll(/<img\s+[^>]*src="([^"]+)"/g)].map((m) => m[1]);
assert(imgMatches.length >= 8, `Expected at least 8 <img> illustrations, found ${imgMatches.length}`);
for (const rel of imgMatches) {
  const cleanRel = rel.split('?')[0];
  const full = path.join(root, cleanRel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing illustration: ${cleanRel}`);
  } else {
    const size = fs.statSync(full).size;
    assert(size > 10_000, `Illustration too small (${size} bytes): ${cleanRel}`);
  }
}

// 3. Exact source content verbatim (Arabic, Urdu, References, Kalima note)
const requiredStrings = [
  // Arabic
  'بِسْمِ اللہِ',
  'اَلْحَمْدُ لِلّٰہِ',
  'اَلسَّلَامُ عَلَیْکُمْ',
  'رَبِّ زِدْنِیْ عِلْمًا',
  'لَا اِلٰہَ اِلَّا اللہُ، مُحَمَّدٌ رَّسُوْلُ اللہِ',
  'اَللّٰھُمَّ بِاسْمِکَ اَمُوْتُ وَاَحْیٰی۔',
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
  assert(html.includes(str), `Missing required source text: ${str}`);
}

// 4. Every .arabic-dua and .urdu-text tag includes dir="rtl"
const rtlTags = [...html.matchAll(/<[^>]+class="[^"]*\b(arabic-dua|urdu-text)\b[^"]*"[^>]*>/g)];
assert(rtlTags.length > 0, 'No .arabic-dua or .urdu-text elements found');
for (const m of rtlTags) {
  assert(m[0].includes('dir="rtl"'), `Missing dir="rtl" on element: ${m[0]}`);
}

// 5. Print CSS & Review Focus checks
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

if (errors.length > 0) {
  console.error('VERIFICATION FAILED:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(`ALL CHECKS PASSED (${pageMatches.length} pages, ${imgMatches.length} illustrations, 7 duas verified)`);
