import { z } from 'zod';
import { RichUrduSegmentSchema } from './dua.schema.js';

export const BoyWardrobeSchema = z.object({
  gender: z.literal('boy'),
  headwear: z.enum(['cap-forehead-covered', 'no-cap']),
  outfit: z.string().min(3),
});

export const GirlWardrobeSchema = z.object({
  gender: z.literal('girl'),
  headwear: z.literal('head-covered'),
  outfit: z.string().min(3),
});

export const WardrobeSchema = z.discriminatedUnion('gender', [
  BoyWardrobeSchema,
  GirlWardrobeSchema,
]);

export type Wardrobe = z.infer<typeof WardrobeSchema>;

export const BookDuaEntrySchema = z.object({
  duaId: z.string().min(1),
  theme: z.object({
    main: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    dark: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    soft: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    mid: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }),
  wardrobe: WardrobeSchema,
  illustration: z.object({
    src: z.string().optional(),
    alt: z.string().min(1),
    sceneBrief: z.string().min(10),
    status: z.enum(['placeholder', 'draft', 'approved']),
  }),
  steps: z
    .array(
      z.object({
        ur: z.array(RichUrduSegmentSchema).min(1),
        en: z.string().min(1),
      })
    )
    .min(2)
    .max(3),
  play: z.object({
    coloringId: z.enum(['apple', 'flower', 'butterfly', 'book', 'sun', 'moon', 'house']),
    promptUr: z.array(RichUrduSegmentSchema).min(1),
    promptEn: z.string().min(1),
  }),
});

export type BookDuaEntry = z.infer<typeof BookDuaEntrySchema>;

export const BookManifestSchema = z.object({
  schemaVersion: z.literal(1),
  bookId: z.string().min(1),
  ageTier: z.enum(['3-5', '6-9', '10-13', '14-18']),
  direction: z.literal('rtl'),
  titleUr: z.string().min(1),
  subtitleUr: z.string().min(1),
  titleEn: z.string().min(1),
  sourceNoteUr: z.string().min(1),
  sourceNoteEn: z.string().min(1),
  entries: z.array(BookDuaEntrySchema).min(1),
});

export type BookManifest = z.infer<typeof BookManifestSchema>;

const FORBIDDEN_GIRL_WESTERN_TERMS = /\b(jeans|skirt|shorts|t-?shirt|western|hoodie|denim|trouser|pants|blazer|jacket)\b/i;

export function validateWardrobeRules(entries: BookDuaEntry[]): string[] {
  const errors: string[] = [];
  const seenOutfits = new Set<string>();
  let boyWithCap = 0;
  let boyNoCap = 0;

  for (const entry of entries) {
    const key = `${entry.wardrobe.gender}:${entry.wardrobe.outfit.trim().toLowerCase()}`;
    if (seenOutfits.has(key)) {
      errors.push(`dua "${entry.duaId}": duplicate outfit "${entry.wardrobe.outfit}" — every dua must use a distinct outfit`);
    }
    seenOutfits.add(key);

    if (entry.wardrobe.gender === 'boy') {
      if (entry.wardrobe.headwear === 'cap-forehead-covered') boyWithCap++;
      else boyNoCap++;
    } else {
      if (FORBIDDEN_GIRL_WESTERN_TERMS.test(entry.wardrobe.outfit)) {
        errors.push(`dua "${entry.duaId}": girl outfit "${entry.wardrobe.outfit}" must be Indian modest dress only (no Western dress)`);
      }
    }
  }

  if (entries.some((e) => e.wardrobe.gender === 'boy') && (boyWithCap === 0 || boyNoCap === 0)) {
    errors.push('Boy entries must include both cap (forehead covered) and no-cap duas');
  }

  return errors;
}
