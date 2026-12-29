import React from 'react';
import { loadBookData } from './dataLoader';
import { LearnPage } from './components/LearnPage';
import { PlayPage } from './components/PlayPage';
import { CharacterStudio } from './components/CharacterStudio';
import {
  CoverPage,
  TocPage,
  ParentGuidePage,
  CertificatePage,
  ReferencesPage,
  type HydratedEntry,
} from './components/BookMatter';

export const App: React.FC = () => {
  const isStudio =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).has('studio') ||
      window.location.hash.startsWith('#studio'));

  if (isStudio) {
    return <CharacterStudio />;
  }

  const { manifest, duasById } = loadBookData();
  const isDraft =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('draft') === '1';

  // RTL Facing Spread pagination:
  // p.1 Cover | p.2 TOC (Right) | p.3 Parent Guide (Left)
  // p.4..2N+3 Dua Learn (Right, even) + Play (Left, odd)
  // Back matter: Certificate (Right) + References (Left)
  const items: HydratedEntry[] = manifest.entries.map((entry, idx) => {
    const dua = duasById.get(entry.duaId);
    if (!dua) {
      throw new Error(`Missing canonical dua JSON for id "${entry.duaId}"`);
    }
    const learnPage = 4 + idx * 2;
    const playPage = learnPage + 1;
    return { dua, entry, learnPage, playPage };
  });

  const certPage = 4 + items.length * 2;
  const refPage = certPage + 1;

  return (
    <main className="book" dir="rtl">
      <CoverPage manifest={manifest} />
      <TocPage manifest={manifest} items={items} certPage={certPage} refPage={refPage} />
      <ParentGuidePage manifest={manifest} />

      {items.map((item, idx) => (
        <React.Fragment key={item.dua.id}>
          <LearnPage
            dua={item.dua}
            entry={item.entry}
            index={idx}
            pageNumber={item.learnPage}
            isDraft={isDraft}
          />
          <PlayPage
            dua={item.dua}
            entry={item.entry}
            index={idx}
            pageNumber={item.playPage}
            isDraft={isDraft}
          />
        </React.Fragment>
      ))}

      <CertificatePage manifest={manifest} pageNumber={certPage} />
      <ReferencesPage items={items} pageNumber={refPage} />
    </main>
  );
};
