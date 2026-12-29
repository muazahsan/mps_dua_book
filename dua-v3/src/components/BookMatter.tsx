import React from 'react';
import type { CanonicalDua } from '../schemas/dua.schema';
import type { BookManifest } from '../schemas/book.schema';
import { RichUrduText } from './RichUrduText';

export interface HydratedEntry {
  dua: CanonicalDua;
  entry: BookManifest['entries'][number];
  learnPage: number;
  playPage: number;
}

export const CoverPage: React.FC<{ manifest: BookManifest }> = ({ manifest }) => (
  <section className="page page--cover" data-page={1}>
    <div className="cover-frame">
      <div className="cover-bismillah font-arabic" lang="ar" dir="rtl">
        بِسْمِ اللّٰهِ الرَّحْمَٰنِ الرَّحِيمِ
      </div>

      <div>
        <h1 className="cover-title-ur font-urdu" lang="ur" dir="rtl">
          {manifest.titleUr}
        </h1>
        <div className="cover-title-en font-latin">{manifest.titleEn}</div>
        <div className="cover-pills">
          <span className="cover-pill font-urdu" lang="ur" dir="rtl">
            {manifest.entries.length} پیاری دُعائیں
          </span>
          <span className="cover-pill font-urdu" lang="ur" dir="rtl">
            عربی · اُردو · English
          </span>
          <span className="cover-pill font-urdu" lang="ur" dir="rtl">
            عمر: 3 تا 5 سال
          </span>
        </div>
      </div>

      <div className="cover-art-placeholder">
        <span className="art-placeholder-tag">COVER ART PLACEHOLDER</span>
        <p className="art-placeholder-brief">
          Warm 2D storybook cover illustration (single-gender or joyful Islamic nature &amp; storybook scene — warm cream background, no text inside art).
        </p>
      </div>

      <div className="cover-name-box">
        <div className="cover-name-label font-urdu" lang="ur" dir="rtl">
          یہ پیاری کتاب کس کی ہے؟
        </div>
        <div className="cover-name-line" />
      </div>

      <div className="cover-source">
        <div className="font-urdu" lang="ur" dir="rtl">
          ماخذ: {manifest.sourceNoteUr}
        </div>
        <div className="font-latin" style={{ fontSize: '9pt', marginTop: '1mm' }}>
          {manifest.sourceNoteEn}
        </div>
      </div>
    </div>
  </section>
);

export const TocPage: React.FC<{
  manifest: BookManifest;
  items: HydratedEntry[];
  certPage: number;
  refPage: number;
}> = ({ manifest, items, certPage, refPage }) => (
  <section
    className="page page--right"
    style={
      {
        '--theme-main': '#0d9488',
        '--theme-dark': '#115e59',
        '--theme-soft': '#f0fdfa',
        '--theme-mid': '#99f6e4',
      } as React.CSSProperties
    }
    data-page={2}
  >
    <div className="page-frame">
      <header className="matter-header">
        <h2 className="matter-title-ur font-urdu" lang="ur" dir="rtl">
          فہرستِ اسباق
        </h2>
        <span className="matter-title-en font-latin">
          Table of Contents · {manifest.entries.length} Duas
        </span>
      </header>

      <ol className="toc-list">
        {items.map((item, idx) => (
          <li
            key={item.dua.id}
            className="toc-row"
            style={
              {
                '--theme-main': item.entry.theme.main,
                '--theme-dark': item.entry.theme.dark,
                '--theme-soft': item.entry.theme.soft,
                '--theme-mid': item.entry.theme.mid,
              } as React.CSSProperties
            }
          >
            <div className="toc-row-right">
              <span className="toc-num">{idx + 1}</span>
              <div>
                <div className="toc-ur">
                  <RichUrduText segments={item.dua.title.ur} />
                </div>
                <span className="toc-en font-latin">{item.dua.title.en}</span>
              </div>
            </div>
            <span className="toc-page-pill">
              p. {item.learnPage}–{item.playPage}
            </span>
          </li>
        ))}
      </ol>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '3.5mm',
          marginTop: '3mm',
        }}
      >
        <div className="toc-row">
          <span className="toc-ur font-urdu" lang="ur" dir="rtl">
            شاباش انعام (سرٹیفکیٹ)
          </span>
          <span className="toc-page-pill">p. {certPage}</span>
        </div>
        <div className="toc-row">
          <span className="toc-ur font-urdu" lang="ur" dir="rtl">
            حوالہ جات (والدین کے لیے)
          </span>
          <span className="toc-page-pill">p. {refPage}</span>
        </div>
      </div>

      <footer className="page-footer">
        <span className="font-urdu" lang="ur" dir="rtl">
          فہرستِ اسباق
        </span>
        <span className="page-footer-num">Page 2</span>
      </footer>
    </div>
  </section>
);

export const ParentGuidePage: React.FC<{ manifest: BookManifest }> = ({ manifest }) => (
  <section
    className="page page--left"
    style={
      {
        '--theme-main': '#0d9488',
        '--theme-dark': '#115e59',
        '--theme-soft': '#f0fdfa',
        '--theme-mid': '#99f6e4',
      } as React.CSSProperties
    }
    data-page={3}
  >
    <div className="page-frame">
      <header className="matter-header">
        <h2 className="matter-title-ur font-urdu" lang="ur" dir="rtl">
          والدین اور اساتذہ کے لیے رہنمائی
        </h2>
        <span className="matter-title-en font-latin">How to Use This Book</span>
      </header>

      <div className="guide-cards">
        <div className="guide-card">
          <div className="guide-card-ur font-urdu" lang="ur" dir="rtl">
            1. پہلے دائیں صفحے کی تصویر دکھائیں اور پیار سے کہانی سنائیں۔
          </div>
          <div className="guide-card-en font-latin">
            Start on the Right (Learn) page: look at the big picture together and talk about the moment.
          </div>
        </div>

        <div className="guide-card">
          <div className="guide-card-ur font-urdu" lang="ur" dir="rtl">
            2. نیچے دی گئی عربی دُعا آہستہ آہستہ پڑھیں اور بچے سے پیار سے دُہروائیں۔
          </div>
          <div className="guide-card-en font-latin">
            Read the Arabic dua slowly from the quiet Parent Strip and invite your child to repeat it gently.
          </div>
        </div>

        <div className="guide-card">
          <div className="guide-card-ur font-urdu" lang="ur" dir="rtl">
            3. بائیں صفحے پر رنگ بھریں اور جب بچہ دُعا پڑھے تو ایک ستارے میں رنگ بھروائیں!
          </div>
          <div className="guide-card-en font-latin">
            On the facing Left (Play) page, let the child color the big shape and fill a star each time they say the dua.
          </div>
        </div>

        <div className="guide-card">
          <div className="guide-card-ur font-urdu" lang="ur" dir="rtl">
            نوٹ: یہ کتاب دائیں سے بائیں (اُردو ترتیب) کے مطابق چھاپی گئی ہے۔
          </div>
          <div className="guide-card-en font-latin">
            Book direction: Full Right-to-Left (RTL) Urdu-first layout · {manifest.entries.length} Duas (Ages 3–5).
          </div>
        </div>
      </div>

      <footer className="page-footer">
        <span className="font-urdu" lang="ur" dir="rtl">
          والدین اور اساتذہ کے لیے
        </span>
        <span className="page-footer-num">Page 3</span>
      </footer>
    </div>
  </section>
);

export const CertificatePage: React.FC<{
  manifest: BookManifest;
  pageNumber: number;
}> = ({ manifest, pageNumber }) => (
  <section className="page page--right" data-page={pageNumber}>
    <div className="cert-frame">
      <div className="cert-arabic font-arabic" lang="ar" dir="rtl">
        مَا شَاءَ اللّٰهُ تَبَارَكَ اللّٰهُ
      </div>

      <div>
        <h2 className="cert-title-ur font-urdu" lang="ur" dir="rtl">
          شاباش! پیاری دُعاؤں کا انعام
        </h2>
        <div className="cert-title-en font-latin">Certificate of Achievement</div>
      </div>

      <svg width="110" height="110" viewBox="0 0 110 110" role="img" aria-label="Golden Star Award">
        <circle cx="55" cy="55" r="50" fill="#fffbeb" stroke="#f59e0b" strokeWidth="4" />
        <polygon
          points="55,16 66,40 92,43 72,60 78,86 55,73 32,86 38,60 18,43 44,40"
          fill="#fde047"
          stroke="#d97706"
          strokeWidth="3"
        />
      </svg>

      <div>
        <div className="font-urdu" lang="ur" dir="rtl" style={{ fontSize: '15pt' }}>
          یہ انعام پیار سے پیش کیا جاتا ہے:
        </div>
        <div className="cert-name-line" />
        <div className="font-urdu" lang="ur" dir="rtl" style={{ fontSize: '13.5pt', color: '#4b5568' }}>
          {manifest.entries.length} پیاری دُعائیں سیکھنے اور روزانہ پڑھنے کی خوشی میں
        </div>
        <div className="font-latin" style={{ fontSize: '10pt', color: '#4b5568', marginTop: '1mm' }}>
          For lovingly learning and practicing {manifest.entries.length} Daily Duas!
        </div>
      </div>

      <div className="cert-sigs">
        <div>
          <div className="cert-sig-line" />
          <div className="font-urdu" lang="ur" dir="rtl" style={{ fontSize: '12pt' }}>
            والدین / استاد کے دستخط
          </div>
        </div>
        <div>
          <div className="cert-sig-line" />
          <div className="font-urdu" lang="ur" dir="rtl" style={{ fontSize: '12pt' }}>
            تاریخ
          </div>
        </div>
      </div>
    </div>
  </section>
);

export const ReferencesPage: React.FC<{
  items: HydratedEntry[];
  pageNumber: number;
}> = ({ items, pageNumber }) => (
  <section
    className="page page--left"
    style={
      {
        '--theme-main': '#475569',
        '--theme-dark': '#1e293b',
        '--theme-soft': '#f1f5f9',
        '--theme-mid': '#cbd5e1',
      } as React.CSSProperties
    }
    data-page={pageNumber}
  >
    <div className="page-frame">
      <header className="matter-header">
        <h2 className="matter-title-ur font-urdu" lang="ur" dir="rtl">
          حوالہ جات — والدین کے لیے
        </h2>
        <span className="matter-title-en font-latin">Hadith &amp; Quran References</span>
      </header>

      <table className="ref-table">
        <thead>
          <tr>
            <th>#</th>
            <th className="font-urdu" lang="ur" dir="rtl">دُعا کا عنوان</th>
            <th className="font-urdu" lang="ur" dir="rtl">حوالہ (اُردو)</th>
            <th className="font-latin">Reference (English)</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={item.dua.id}>
              <td className="font-latin" style={{ fontWeight: 700 }}>{idx + 1}</td>
              <td>
                <RichUrduText segments={item.dua.title.ur} />
              </td>
              <td className="font-urdu" lang="ur" dir="rtl">
                {item.dua.reference.ur}
              </td>
              <td className="font-latin" style={{ fontSize: '9pt' }}>
                {item.dua.reference.en}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <footer className="page-footer">
        <span className="font-urdu" lang="ur" dir="rtl">
          حوالہ جات — والدین اور اساتذہ کے لیے
        </span>
        <span className="page-footer-num">Page {pageNumber}</span>
      </footer>
    </div>
  </section>
);
