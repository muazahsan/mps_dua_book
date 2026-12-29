import React from 'react';
import type { CanonicalDua } from '../schemas/dua.schema';
import type { BookDuaEntry } from '../schemas/book.schema';
import { RichUrduText } from './RichUrduText';
import { ColoringArt } from './ColoringArt';

interface PlayPageProps {
  dua: CanonicalDua;
  entry: BookDuaEntry;
  index: number;
  pageNumber: number;
  isDraft: boolean;
}

const STAR_POINTS =
  '50,6 62,34 93,37 70,58 77,89 50,73 23,89 30,58 7,37 38,34';

export const PlayPage: React.FC<PlayPageProps> = ({
  dua,
  entry,
  index,
  pageNumber,
  isDraft,
}) => {
  const themeVars = {
    '--theme-main': entry.theme.main,
    '--theme-dark': entry.theme.dark,
    '--theme-soft': entry.theme.soft,
    '--theme-mid': entry.theme.mid,
  } as React.CSSProperties;

  const starLabels = ['پہلی بار', 'دوسری بار', 'تیسری بار'];

  return (
    <section
      className="page page--left page-play"
      style={themeVars}
      data-page={pageNumber}
      data-dua={dua.id}
    >
      {isDraft && (
        <div className="draft-stamp">
          <span>DRAFT · PLAY · {dua.id}</span>
          <span>Facing Spread Left Page (Gutter Right)</span>
        </div>
      )}

      <div className="page-frame">
        {/* 1. Preschool Prompt Banner (Urdu primary + inline Quranic Arabic) */}
        <header className="play-prompt-card">
          <div className="play-prompt-ur">
            <RichUrduText segments={entry.play.promptUr} />
          </div>
          <span className="play-prompt-en font-latin">{entry.play.promptEn}</span>
        </header>

        {/* 2. Big Bold Crayon-Ready Coloring Area */}
        <div className="coloring-card">
          <ColoringArt id={entry.play.coloringId} strokeColor={entry.theme.dark} />
        </div>

        {/* 3. Simple 3-Star RTL Practice Strip (Ages 3-5) */}
        <div className="practice-card">
          <div className="practice-header">
            <span className="practice-ur font-urdu" lang="ur" dir="rtl">
              آج میں نے یہ دُعا پڑھی! ہر بار ایک ستارے میں رنگ بھریں:
            </span>
            <span className="practice-en font-latin">Say it 3 times &amp; color a star!</span>
          </div>

          <div className="stars-row">
            {starLabels.map((label, sIdx) => (
              <div key={sIdx} className="star-slot">
                <svg
                  className="star-svg"
                  viewBox="0 0 100 96"
                  role="img"
                  aria-label={`Star ${sIdx + 1}`}
                >
                  <polygon
                    points={STAR_POINTS}
                    fill="#ffffff"
                    stroke={entry.theme.main}
                    strokeWidth="5"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="star-label-ur font-urdu" lang="ur" dir="rtl">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <footer className="page-footer">
          <span className="font-urdu" lang="ur" dir="rtl">
            سرگرمی {index + 1} — کھیل اور رنگ
          </span>
          <span className="page-footer-num">Page {pageNumber}</span>
        </footer>
      </div>
    </section>
  );
};
