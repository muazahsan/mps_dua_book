import { CanonicalDuaSchema, type CanonicalDua } from './schemas/dua.schema';
import { BookManifestSchema, type BookManifest } from './schemas/book.schema';
import rawManifest from '../books/ages-3-5/manifest.json';

const rawDuaModules = import.meta.glob<Record<string, unknown>>('../content/duas/*.json', {
  eager: true,
  import: 'default',
});

export function loadBookData(): {
  manifest: BookManifest;
  duasById: Map<string, CanonicalDua>;
} {
  const manifest = BookManifestSchema.parse(rawManifest);
  const duasById = new Map<string, CanonicalDua>();

  for (const raw of Object.values(rawDuaModules)) {
    const dua = CanonicalDuaSchema.parse(raw);
    duasById.set(dua.id, dua);
  }

  return { manifest, duasById };
}
