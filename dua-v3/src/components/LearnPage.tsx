import React, { useState } from 'react';
import type { CanonicalDua } from '../schemas/dua.schema';
import type { BookDuaEntry } from '../schemas/book.schema';
import { RichUrduText } from './RichUrduText';
import { Dua01EatingSvg } from './Dua01EatingSvg';
import { Dua01EatingThree } from './Dua01EatingThree';

interface LearnPageProps {
  dua: CanonicalDua;
  entry: BookDuaEntry;
  index: number;
  pageNumber: number;
  isDraft: boolean;
}

function getArabicTier(arabic: string): 'short' | 'medium' | 'long' {
  if (arabic.length <= 22) return 'short';
  if (arabic.length <= 40) return 'medium';
  return 'long';
}

export const LearnPage: React.FC<LearnPageProps> = ({
  dua,
  entry,
  index,
  pageNumber,
  isDraft,
}) => {
  const [artMode, setArtMode] = useState<'compare' | 'svg' | 'three'>('compare');
  const isDua01Compare = dua.id === 'eating' && !entry.illustration.src;

  const tier = getArabicTier(dua.arabic);
  const themeVars = {
    '--theme-main': entry.theme.main,
    '--theme-dark': entry.theme.dark,
    '--theme-soft': entry.theme.soft,
    '--theme-mid': entry.theme.mid,
  } as React.CSSProperties;

  const countUr = dua.countLabel?.ur ?? 'دُعا';
  const genderLabel =
    entry.wardrobe.gender === 'boy'
      ? `BOY · ${entry.wardrobe.headwear === 'cap-forehead-covered' ? 'Cap (forehead covered)' : 'No cap'}`
      : 'GIRL · Head covered · Indian modest dress';

  return (
    <section
      className="page page--right page-learn"
      style={themeVars}
      data-page={pageNumber}
      data-dua={dua.id}
    >
      {isDraft && (
        <div className="draft-stamp">
          <span>DRAFT · {dua.id} · {genderLabel}</span>
          <span>Art: {entry.illustration.status}</span>
        </div>
      )}

      <div className="page-frame">
        {/* 1. RTL Header Bar (Urdu primary, English subtle) */}
        <header className="learn-header">
          <div className="learn-header-right">
            <span className="dua-badge">{index + 1}</span>
            <h2 className="learn-title-ur">
              <RichUrduText segments={dua.title.ur} />
            </h2>
          </div>
          <span className="learn-title-en font-latin">{dua.title.en}</span>
        </header>

        {/* 2. 70% Kid-First Story Zone */}
        <div className="story-zone">
          {isDua01Compare && (
            <div className="art-compare-bar" dir="ltr">
              <span>Dua 1 Art Comparison:</span>
              <button
                type="button"
                className={artMode === 'compare' ? 'is-active' : ''}
                onClick={() => setArtMode('compare')}
              >
                Split Compare (SVG vs Three.js)
              </button>
              <button
                type="button"
                className={artMode === 'svg' ? 'is-active' : ''}
                onClick={() => setArtMode('svg')}
              >
                Option A · Flat SVG Full
              </button>
              <button
                type="button"
                className={artMode === 'three' ? 'is-active' : ''}
                onClick={() => setArtMode('three')}
              >
                Option B · Three.js 3D Full
              </button>
            </div>
          )}

          <div className="story-canvas">
            {entry.illustration.src ? (
              <img src={entry.illustration.src} alt={entry.illustration.alt} />
            ) : isDua01Compare ? (
              artMode === 'compare' ? (
                <div className="art-compare-split" dir="ltr">
                  <div className="art-compare-pane">
                    <div className="art-compare-badge">Option A · Layered Flat-Cartoon SVG</div>
                    <Dua01EatingSvg />
                  </div>
                  <div className="art-compare-pane">
                    <div className="art-compare-badge art-compare-badge--three">Option B · Three.js 3D</div>
                    <Dua01EatingThree />
                  </div>
                </div>
              ) : artMode === 'svg' ? (
                <Dua01EatingSvg />
              ) : (
                <Dua01EatingThree />
              )
            ) : (
              <div className="art-placeholder" dir="ltr">
                <span className="art-placeholder-tag">{genderLabel}</span>
                <div className="art-placeholder-outfit">Outfit: {entry.wardrobe.outfit}</div>
                <p className="art-placeholder-brief">{entry.illustration.sceneBrief}</p>
              </div>
            )}
          </div>

          <ol className="steps-strip">
            {entry.steps.map((step, sIdx) => (
              <li key={sIdx} className="step-pill">
                <span className="step-num">{sIdx + 1}</span>
                <div>
                  <div className="step-ur">
                    <RichUrduText segments={step.ur} />
                  </div>
                  <span className="step-en font-latin">{step.en}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* 3. Quiet Parent / Teacher Strip (~28% height) */}
        <div className="parent-strip">
          {dua.contextNote && (
            <div className="context-note">
              <RichUrduText segments={dua.contextNote.ur} />
              <span className="font-latin">· {dua.contextNote.en}</span>
            </div>
          )}

          <div
            className={`font-arabic arabic-dua arabic-dua--${tier}`}
            lang="ar"
            dir="rtl"
          >
            {dua.arabic}
          </div>

          <div className="urdu-translation font-urdu" lang="ur" dir="rtl">
            ترجمہ: <RichUrduText segments={dua.translation.ur} />
          </div>

          <div className="en-sub-row font-latin">
            <span className="roman-pron">{dua.transliteration}</span>
            <span>·</span>
            <span>{dua.translation.en}</span>
          </div>

          <div className="ref-row">
            <span className="font-urdu" lang="ur" dir="rtl">
              {dua.reference.ur}
            </span>
            <span className="font-latin">{dua.reference.en}</span>
          </div>
        </div>

        <footer className="page-footer">
          <span className="font-urdu" lang="ur" dir="rtl">
            {countUr} {index + 1} — <RichUrduText segments={dua.title.ur} />
          </span>
          <span className="page-footer-num">Page {pageNumber}</span>
        </footer>
      </div>
    </section>
  );
};
