import { z } from 'zod';

/**
 * Rich Urdu text segment so any Arabic dua/phrase inside an Urdu sentence
 * renders with the locked Quranic Arabic font (`lang="ar"`) rather than
 * mixing Urdu Nastaleeq glyphs into Quranic script.
 */
export const RichUrduSegmentSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('ur'),
    text: z.string().min(1),
  }),
  z.object({
    type: z.literal('ar'),
    text: z.string().min(1),
  }),
]);

export type RichUrduSegment = z.infer<typeof RichUrduSegmentSchema>;

export const CanonicalDuaSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().regex(/^[a-z0-9-]+$/, 'Dua id must be lowercase alphanumeric with hyphens'),
  ageTier: z.enum(['3-5', '6-9', '10-13', '14-18']),
  category: z.string().min(1),
  countLabel: z
    .object({
      ur: z.string().min(1),
      en: z.string().min(1),
    })
    .optional(),
  title: z.object({
    ur: z.array(RichUrduSegmentSchema).min(1),
    en: z.string().min(1),
  }),
  arabic: z.string().min(1),
  transliteration: z.string().min(1),
  translation: z.object({
    ur: z.array(RichUrduSegmentSchema).min(1),
    en: z.string().min(1),
  }),
  reference: z.object({
    ur: z.string().min(1),
    en: z.string().min(1),
  }),
  contextNote: z
    .object({
      ur: z.array(RichUrduSegmentSchema).min(1),
      en: z.string().min(1),
    })
    .optional(),
  // Reserved for future interactive web/mobile app (unused in Phase 1 print book)
  audio: z
    .object({
      recitationUrl: z.string().optional(),
      wordTimingsMs: z.array(z.number()).optional(),
    })
    .optional(),
});

export type CanonicalDua = z.infer<typeof CanonicalDuaSchema>;

/**
 * Unicode & typography validator enforcing GEMINI.md rules:
 * 1. Quranic Arabic (`lang="ar"`): pure Arabic Unicode only (forbids Urdu
 *    ہ U+06C1, ھ U+06BE, ک U+06A9, ی U+06CC, ۔ U+06D4) and requires Lafz-e-Jalalah
 *    with shadda + khari zabar + Arabic heh (اللّٰه / لِلّٰه).
 * 2. Urdu Nastaleeq (`lang="ur"`): plain Urdu اللہ (forbids explicit ّٰ U+0651 U+0670
 *    on اللہ so Nastaleeq ligature does not double-mark).
 */
const FORBIDDEN_IN_ARABIC = /[\u06C1\u06BE\u06A9\u06CC\u06D4]/g;
const FORBIDDEN_URDU_ALLAH_MARKS = /الل\u0651\u0670[ہه]/g;
const PLAIN_ARABIC_ALLAH_WITHOUT_MARKS = /(?:^|[\s،۔])(?:ال|لِ?ل)له(?=[\u064E\u064F\u0650\u0651\u0652\s،۔]|$)/g;

export function validateArabicString(text: string, fieldPath: string): string[] {
  const errors: string[] = [];
  const badChars = text.match(FORBIDDEN_IN_ARABIC);
  if (badChars) {
    const codes = [...new Set(badChars)].map((c) => `${c} (U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')})`);
    errors.push(`${fieldPath}: Arabic text contains Urdu codepoints: ${codes.join(', ')}`);
  }
  if (PLAIN_ARABIC_ALLAH_WITHOUT_MARKS.test(text)) {
    errors.push(`${fieldPath}: Lafz-e-Jalalah in Arabic must include shadda + khari zabar (اللّٰه / لِلّٰه)`);
  }
  return errors;
}

export function validateUrduString(text: string, fieldPath: string): string[] {
  const errors: string[] = [];
  if (FORBIDDEN_URDU_ALLAH_MARKS.test(text)) {
    errors.push(`${fieldPath}: Urdu اللہ must not include explicit ّٰ (U+0651 U+0670); keep plain اللہ`);
  }
  return errors;
}

export function validateRichUrdu(segments: RichUrduSegment[], fieldPath: string): string[] {
  const errors: string[] = [];
  segments.forEach((seg, idx) => {
    const path = `${fieldPath}[${idx}]`;
    if (seg.type === 'ar') {
      errors.push(...validateArabicString(seg.text, path));
    } else {
      errors.push(...validateUrduString(seg.text, path));
    }
  });
  return errors;
}
