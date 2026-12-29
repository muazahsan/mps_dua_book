import fs from 'node:fs';
import path from 'node:path';
import {
  CanonicalDuaSchema,
  validateArabicString,
  validateRichUrdu,
  validateUrduString,
  type CanonicalDua,
} from '../src/schemas/dua.schema.js';
import {
  BookManifestSchema,
  validateWardrobeRules,
} from '../src/schemas/book.schema.js';

const ROOT = process.cwd();
const DUAS_DIR = path.join(ROOT, 'content', 'duas');
const MANIFEST_PATH = path.join(ROOT, 'books', 'ages-3-5', 'manifest.json');

const errors: string[] = [];

// 1. Validate all canonical dua JSON files
const duaFiles = fs
  .readdirSync(DUAS_DIR)
  .filter((f) => f.endsWith('.json'))
  .sort();

const duasById = new Map<string, CanonicalDua>();

for (const file of duaFiles) {
  const fullPath = path.join(DUAS_DIR, file);
  const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  const parsed = CanonicalDuaSchema.safeParse(raw);
  if (!parsed.success) {
    errors.push(`${file}: schema error -> ${parsed.error.message}`);
    continue;
  }
  const dua = parsed.data;
  if (duasById.has(dua.id)) {
    errors.push(`${file}: duplicate dua id "${dua.id}"`);
  }
  duasById.set(dua.id, dua);

  // Unicode & typography checks (GEMINI.md)
  errors.push(...validateArabicString(dua.arabic, `${file}#arabic`));
  errors.push(...validateRichUrdu(dua.title.ur, `${file}#title.ur`));
  errors.push(...validateRichUrdu(dua.translation.ur, `${file}#translation.ur`));
  errors.push(...validateUrduString(dua.reference.ur, `${file}#reference.ur`));
  if (dua.contextNote) {
    errors.push(...validateRichUrdu(dua.contextNote.ur, `${file}#contextNote.ur`));
  }
}

// 2. Validate book manifest & cross-references
const rawManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const parsedManifest = BookManifestSchema.safeParse(rawManifest);

if (!parsedManifest.success) {
  errors.push(`manifest.json: schema error -> ${parsedManifest.error.message}`);
} else {
  const manifest = parsedManifest.data;
  errors.push(...validateUrduString(manifest.titleUr, 'manifest#titleUr'));
  errors.push(...validateUrduString(manifest.subtitleUr, 'manifest#subtitleUr'));
  errors.push(...validateUrduString(manifest.sourceNoteUr, 'manifest#sourceNoteUr'));
  errors.push(...validateWardrobeRules(manifest.entries));

  for (const entry of manifest.entries) {
    if (!duasById.has(entry.duaId)) {
      errors.push(`manifest.json: entry references missing duaId "${entry.duaId}"`);
    }
    entry.steps.forEach((step, idx) => {
      errors.push(...validateRichUrdu(step.ur, `manifest#${entry.duaId}.steps[${idx}].ur`));
    });
    errors.push(...validateRichUrdu(entry.play.promptUr, `manifest#${entry.duaId}.play.promptUr`));
  }
}

// 3. Check local bundled fonts exist
const requiredFonts = [
  'public/fonts/al-qalam-quran-majeed-1.woff2',
  'public/fonts/MehrNastaleeq.ttf',
];
for (const fontRel of requiredFonts) {
  if (!fs.existsSync(path.join(ROOT, fontRel))) {
    errors.push(`Missing bundled local font: ${fontRel}`);
  }
}

if (errors.length > 0) {
  console.error('❌ Verification failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(
  `✅ verify-data passed: ${duasById.size} canonical duas, ${parsedManifest.data!.entries.length} book entries, Unicode rules, wardrobe rules, and local fonts verified.`
);
