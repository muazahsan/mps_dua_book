/* ==========================================================================
   render.js — builds every dua page of the book from window.DUAS (duas.js).
   --------------------------------------------------------------------------
   • Plain browser script (no modules, no fetch) → works from file://.
   • ONE Learn template + ONE Play template are used for all duas.
   • Also builds: the Table of Contents, every page number, the per-dua
     colour themes (as a <style> block — no inline styles) and image fallbacks.
   • The pure "string builder" functions are exported on window.DuaBook so
     scripts/verify_book.mjs can render the book in Node without a browser.
   ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------------
     Book structure — page numbers are computed, never typed by hand.
     Page 1 = cover, page 2 = guide + TOC, then 2 pages per dua, then extras.
     ------------------------------------------------------------------------ */
  var FIRST_DUA_PAGE = 3;
  var BACK_PAGES = ['quiz', 'tracker', 'certificate', 'references']; // order after the duas

  function learnPageNo(i) { return FIRST_DUA_PAGE + i * 2; }
  function playPageNo(i) { return FIRST_DUA_PAGE + i * 2 + 1; }

  /** Page number of every named page (cover, guide, back pages). */
  function pageNumbers(duas) {
    var pages = { cover: 1, guide: 2 };
    var next = FIRST_DUA_PAGE + duas.length * 2;
    BACK_PAGES.forEach(function (key) { pages[key] = next++; });
    pages.total = next - 1;
    return pages;
  }

  /* ------------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------------ */
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function themeClass(dua) { return 'dua-theme-' + dua.id; }

  /** "دُعا 1" / "Dua 1" — or the dua's own countLabel (e.g. Kalima = "نمبر 5"). */
  function countLabel(dua, i) {
    var label = dua.countLabel || { ur: 'دُعا', en: 'Dua' };
    return { ur: label.ur + ' ' + (i + 1), en: label.en + ' ' + (i + 1) };
  }

  /**
   * Picture inside a rounded frame. If the file is missing, mountBook() adds
   * .img-missing and the frame shows data-icon instead of a broken image.
   */
  function imageFrame(src, alt, extraClass, icon) {
    return '<div class="img-frame ' + (extraClass || '') + '" data-icon="' + esc(icon || '🖼️') + '">' +
      '<img src="' + esc(src) + '" alt="' + esc(alt) + '" />' +
      '</div>';
  }

  /**Per-dua colour theme + scene step coordinates → CSS custom properties (keeps HTML free of style=""). */
  function themeCss(duas) {
    return duas.map(function (d) {
      var t = d.theme;
      var vars = '--theme-main: ' + t.main + '; --theme-dark: ' + t.dark +
        '; --theme-soft: ' + t.soft + '; --theme-mid: ' + t.mid + ';';
      if (d.template === 'scene' && Array.isArray(d.steps)) {
        d.steps.forEach(function (s, idx) {
          var n = idx + 1;
          if (typeof s.x === 'number') vars += ' --s' + n + '-x: ' + s.x + '%;';
          if (typeof s.y === 'number') vars += ' --s' + n + '-y: ' + s.y + '%;';
        });
      }
      var rule = '.' + themeClass(d) + ' { ' + vars + ' }';
      var alts = Array.isArray(d.altScenes) ? d.altScenes : (d.altScene ? [d.altScene] : []);
      alts.forEach(function (alt, aIdx) {
        if (alt && alt.template === 'scene' && Array.isArray(alt.steps)) {
          var altVars = '';
          alt.steps.forEach(function (s, idx) {
            var n = idx + 1;
            if (typeof s.x === 'number') altVars += ' --s' + n + '-x: ' + s.x + '%;';
            if (typeof s.y === 'number') altVars += ' --s' + n + '-y: ' + s.y + '%;';
          });
          if (altVars) {
            rule += '\n.' + themeClass(d) + '.scene-page--alt-' + (aIdx + 1) + ' {' + altVars + ' }';
          }
        }
      });
      return rule;
    }).join('\n');
  }

  /* ------------------------------------------------------------------------
     "Colour the other half" outline pictures.
     Each picture is a list of parts [tag, attributes, fill]. The renderer
     draws every part three times: coloured (left half), white (right half)
     and a crisp outline on top. fill = null → outline-only stroke.
     viewBox is 0 0 460 230 and every picture is centred on x = 230.
     ------------------------------------------------------------------------ */
  function rays(cx, cy, inner, outer, count, halfAngleDeg) {
    var parts = [];
    for (var k = 0; k < count; k++) {
      var a = (-90 + (360 / count) * k) * Math.PI / 180;
      var h = halfAngleDeg * Math.PI / 180;
      var pts = [
        [cx + inner * Math.cos(a - h), cy + inner * Math.sin(a - h)],
        [cx + outer * Math.cos(a), cy + outer * Math.sin(a)],
        [cx + inner * Math.cos(a + h), cy + inner * Math.sin(a + h)],
      ].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
      parts.push(['polygon', 'points="' + pts + '"', '#ff9f43']);
    }
    return parts;
  }

  function star(cx, cy, r) {
    var pts = [];
    for (var k = 0; k < 10; k++) {
      var rad = k % 2 === 0 ? r : r * 0.45;
      var a = (-90 + 36 * k) * Math.PI / 180;
      pts.push((cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1));
    }
    return 'points="' + pts.join(' ') + '"';
  }

  var FACE_INK = '#232946';

  var COLOR_ACTIVITIES = {
    apple: {
      ur: '🖍️ آدھے سیب میں پیارا رنگ بھریں!', en: 'Color the other half of the apple!',
      aria: 'Big smiling apple: left half coloured, right half to colour', ink: '#991b1b',
      parts: [
        ['path', 'd="M230 62 Q232 30 244 18"', null],
        ['path', 'd="M222 36 Q180 12 168 44 Q196 60 222 36 Z"', '#2ed573'],
        ['path', 'd="M238 36 Q280 12 292 44 Q264 60 238 36 Z"', '#2ed573'],
        ['path', 'd="M230 62 C208 38 148 44 136 102 C124 162 168 212 208 206 C222 204 226 200 230 198 C234 200 238 204 252 206 C292 212 336 162 324 102 C312 44 252 38 230 62 Z"', '#ff5e57'],
      ],
      face: '<circle cx="198" cy="122" r="6.5"/><circle cx="262" cy="122" r="6.5"/>' +
        '<path d="M206 146 Q230 166 254 146" fill="none" stroke="' + FACE_INK + '" stroke-width="5" stroke-linecap="round"/>',
    },
    flower: {
      ur: '🖍️ آدھے پھول میں پیارا رنگ بھریں!', en: 'Color the other half of the flower!',
      aria: 'Big smiling flower: left half coloured, right half to colour', ink: '#be123c',
      parts: [
        ['rect', 'x="223" y="138" width="14" height="80" rx="5"', '#2ed573'],
        ['path', 'd="M223 182 Q174 160 164 190 Q196 210 223 192 Z"', '#2ed573'],
        ['path', 'd="M237 182 Q286 160 296 190 Q264 210 237 192 Z"', '#2ed573'],
        ['circle', 'cx="230" cy="40" r="28"', '#ff6b81'],
        ['circle', 'cx="182" cy="64" r="28"', '#ff6b81'],
        ['circle', 'cx="278" cy="64" r="28"', '#ff6b81'],
        ['circle', 'cx="182" cy="116" r="28"', '#ff6b81'],
        ['circle', 'cx="278" cy="116" r="28"', '#ff6b81'],
        ['circle', 'cx="230" cy="140" r="28"', '#ff6b81'],
        ['circle', 'cx="230" cy="90" r="40"', '#ffd43b'],
      ],
      face: '<circle cx="212" cy="84" r="5.5"/><circle cx="248" cy="84" r="5.5"/>' +
        '<path d="M214 102 Q230 116 246 102" fill="none" stroke="' + FACE_INK + '" stroke-width="4.5" stroke-linecap="round"/>',
    },
    butterfly: {
      ur: '🖍️ آدھی تتلی میں پیارا رنگ بھریں!', en: 'Color the other half of the butterfly!',
      aria: 'Big smiling butterfly: left half coloured, right half to colour', ink: '#1d4ed8',
      parts: [
        ['path', 'd="M222 52 Q206 22 190 26"', null],
        ['path', 'd="M238 52 Q254 22 270 26"', null],
        ['circle', 'cx="188" cy="26" r="6"', '#ff6b81'],
        ['circle', 'cx="272" cy="26" r="6"', '#ff6b81'],
        ['path', 'd="M222 96 C158 18, 88 42, 116 114 C134 138, 196 126, 222 112 Z"', '#3793ff'],
        ['path', 'd="M238 96 C302 18, 372 42, 344 114 C326 138, 264 126, 238 112 Z"', '#3793ff'],
        ['path', 'd="M222 116 C168 124, 124 166, 152 192 C176 206, 212 178, 224 146 Z"', '#ffd43b'],
        ['path', 'd="M238 116 C292 124, 336 166, 308 192 C284 206, 248 178, 236 146 Z"', '#ffd43b'],
        ['circle', 'cx="154" cy="82" r="16"', '#ffd43b'],
        ['circle', 'cx="306" cy="82" r="16"', '#ffd43b'],
        ['circle', 'cx="176" cy="162" r="11"', '#ff6b81'],
        ['circle', 'cx="284" cy="162" r="11"', '#ff6b81'],
        ['ellipse', 'cx="230" cy="136" rx="14" ry="44"', '#ff9f43'],
        ['circle', 'cx="230" cy="70" r="22"', '#ffd43b'],
      ],
      face: '<circle cx="221" cy="66" r="3.8"/><circle cx="239" cy="66" r="3.8"/>' +
        '<path d="M221 76 Q230 85 239 76" fill="none" stroke="' + FACE_INK + '" stroke-width="3.5" stroke-linecap="round"/>',
    },
    book: {
      ur: '🖍️ آدھی کتاب میں پیارا رنگ بھریں!', en: 'Color the other half of the book!',
      aria: 'Big smiling open book: left half coloured, right half to colour', ink: '#5b21b6',
      parts: [
        // chunky rounded purple cover
        ['path', 'd="M114 60 C114 52, 122 48, 134 48 Q182 48 230 64 L230 198 Q174 184 126 196 C118 198, 114 192, 114 184 Z"', '#a78bfa'],
        ['path', 'd="M346 60 C346 52, 338 48, 326 48 Q278 48 230 64 L230 198 Q286 184 334 196 C342 198, 346 192, 346 184 Z"', '#a78bfa'],
        // cute pink bookmark ribbon hanging at the bottom centre
        ['path', 'd="M216 174 L244 174 L244 220 L230 207 L216 220 Z"', '#ff6b81'],
        // big bright sunny-yellow open pages (easy for 3-5 yr olds to see & colour)
        ['path', 'd="M130 50 C130 42, 138 38, 148 38 Q190 38 230 58 L230 176 Q184 162 142 174 C134 176, 130 170, 130 162 Z"', '#ffe066'],
        ['path', 'd="M330 50 C330 42, 322 38, 312 38 Q270 38 230 58 L230 176 Q276 162 318 174 C326 176, 330 170, 330 162 Z"', '#ffe066'],
      ],
      face: '<circle cx="196" cy="102" r="6"/><circle cx="264" cy="102" r="6"/>' +
        '<ellipse cx="178" cy="118" rx="10" ry="6" fill="#ffb3c7"/>' +
        '<ellipse cx="282" cy="118" rx="10" ry="6" fill="#ffb3c7"/>' +
        '<path d="M208 122 Q230 142 252 122" fill="none" stroke="' + FACE_INK + '" stroke-width="5" stroke-linecap="round"/>',
    },
    sun: {
      ur: '🖍️ آدھے سورج میں پیارا رنگ بھریں!', en: 'Color the other half of the sun!',
      aria: 'Big smiling sun: left half coloured, right half to colour', ink: '#b45309',
      parts: rays(230, 115, 72, 108, 8, 13).concat([
        ['circle', 'cx="230" cy="115" r="64"', '#ffd43b'],
        ['ellipse', 'cx="198" cy="132" rx="10" ry="6"', '#ffb3c7'],
        ['ellipse', 'cx="262" cy="132" rx="10" ry="6"', '#ffb3c7'],
      ]),
      face: '<circle cx="208" cy="104" r="6.5"/><circle cx="252" cy="104" r="6.5"/>' +
        '<path d="M206 134 Q230 156 254 134" fill="none" stroke="' + FACE_INK + '" stroke-width="5" stroke-linecap="round"/>',
    },
    moon: {
      ur: '🖍️ آدھے چاند میں پیارا رنگ بھریں!', en: 'Color the other half of the moon!',
      aria: 'Big sleepy crescent moon with stars: left half coloured, right half to colour', ink: '#431896',
      parts: [
        ['polygon', star(230, 38, 28), '#c4b5fd'],
        ['polygon', star(118, 48, 18), '#c4b5fd'],
        ['polygon', star(342, 48, 18), '#c4b5fd'],
        ['path', 'd="M140 82 A90 90 0 0 0 320 82 A110 110 0 0 1 140 82 Z"', '#ffd43b'],
        ['path', 'd="M150 214 Q138 192 162 188 Q166 170 190 174 Q202 158 224 168 Q230 162 236 168 Q258 158 270 174 Q294 170 298 188 Q322 192 310 214 Z"', '#e0e7ff'],
      ],
      face: '<path d="M204 140 Q212 147 220 140 M240 140 Q248 147 256 140" fill="none" stroke="' + FACE_INK + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M222 154 Q230 160 238 154" fill="none" stroke="' + FACE_INK + '" stroke-width="4" stroke-linecap="round"/>',
    },
    house: {
      ur: '🖍️ آدھے گھر میں پیارا رنگ بھریں!', en: 'Color the other half of the house!',
      aria: 'Big friendly house: left half coloured, right half to colour', ink: '#be123c',
      parts: [
        ['path', 'd="M92 214 L368 214"', null],
        ['rect', 'x="116" y="100" width="228" height="114" rx="6"', '#ffd8a8'],
        ['polygon', 'points="94,104 230,22 366,104"', '#ff6b81'],
        ['rect', 'x="200" y="140" width="60" height="74" rx="10"', '#a78bfa'],
        ['rect', 'x="136" y="124" width="44" height="40" rx="6"', '#bfdbfe'],
        ['rect', 'x="280" y="124" width="44" height="40" rx="6"', '#bfdbfe'],
        ['path', 'd="M158 124 L158 164 M136 144 L180 144 M302 124 L302 164 M280 144 L324 144"', null],
      ],
      face: '<circle cx="248" cy="180" r="5"/>',
    },
  };

  function renderColorSvg(dua) {
    var act = COLOR_ACTIVITIES[dua.colorActivity];
    var L = 'clip-l-' + dua.id;
    var R = 'clip-r-' + dua.id;
    var STROKE = 'stroke="' + act.ink + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';

    var body = act.parts.map(function (part) {
      var el = function (fill, extra) { return '<' + part[0] + ' ' + part[1] + ' fill="' + fill + '"' + (extra ? ' ' + extra : '') + ' />'; };
      if (part[2] === null) return el('none', STROKE); // outline-only line
      return '<g clip-path="url(#' + L + ')">' + el(part[2]) + '</g>' +
        '<g clip-path="url(#' + R + ')">' + el('#ffffff') + '</g>' +
        el('none', STROKE);
    }).join('');

    var flowerFocus = dua.id === 'sneezing' && dua.colorActivity === 'flower';
    return '<svg class="color-svg' + (flowerFocus ? ' color-svg--flower-focus' : '') + '" viewBox="' + (flowerFocus ? '115 0 230 238' : '40 0 476 238') + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + esc(act.aria) + '">' +
      '<defs>' +
      '<clipPath id="' + L + '"><rect x="0" y="0" width="230" height="238" /></clipPath>' +
      '<clipPath id="' + R + '"><rect x="230" y="0" width="290" height="238" /></clipPath>' +
      '</defs>' +
      body +
      '<g fill="' + FACE_INK + '">' + act.face + '</g>' +
      // dashed centre (symmetry) line
      '<line x1="230" y1="6" x2="230" y2="230" stroke="' + act.ink + '" stroke-width="3" stroke-dasharray="8 7" />' +
      // big pencil + arrow pointing at the empty half (the icon carries the meaning)
      (flowerFocus ? '' : pencilWithArrow(act.ink)) +
      '</svg>';
  }

  /** Big pencil (top-right) with a curved arrow pointing at the white half. */
  function pencilWithArrow(ink) {
    return '<g class="pencil-cue" aria-hidden="true">' +
      // curved arrow from below the pencil tip pointing cleanly towards the white half (no overlap)
      '<path d="M434 140 Q430 176 382 176" fill="none" stroke="' + ink + '" stroke-width="6" stroke-linecap="round" />' +
      '<path d="M394 164 L378 176 L394 188" fill="none" stroke="' + ink + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />' +
      // pencil, tilted 35°
      '<g transform="translate(446 76) rotate(35)">' +
      '<rect x="-14" y="-58" width="28" height="78" rx="4" fill="#ffd43b" stroke="' + ink + '" stroke-width="5" />' +
      '<rect x="-14" y="-74" width="28" height="18" rx="5" fill="#ff9ff3" stroke="' + ink + '" stroke-width="5" />' +
      '<polygon points="-14,20 14,20 0,50" fill="#fde7c4" stroke="' + ink + '" stroke-width="5" stroke-linejoin="round" />' +
      '<polygon points="-5,36 5,36 0,50" fill="' + ink + '" />' +
      '</g>' +
      '<text class="svg-urdu" x="442" y="218" text-anchor="middle" font-size="19" font-weight="700" fill="' + ink + '">یہاں رنگ بھریں</text>' +
      '</g>';
  }

  /* ------------------------------------------------------------------------
     LEARN PAGE TEMPLATE
     1 header bar · 2 numbered steps strip · 3 hero picture · 4 dua card
     ------------------------------------------------------------------------ */
  function renderHeader(dua, i) {
    return '<header class="learn-header">' +
      '<div class="learn-header-right">' +
      '<div class="dua-num-circle">' + (i + 1) + '</div>' +
      '<h2 class="learn-title-ur-main" dir="rtl" lang="ur">' + esc(dua.titleUrdu) + '</h2>' +
      '</div>' +
      '<div class="learn-title-en-sub">' + esc(dua.titleEn) + '</div>' +
      '</header>';
  }

  function renderSteps(dua) {
    var items = [];
    dua.steps.forEach(function (step, k) {
      if (k > 0) items.push('<li class="step-arrow" aria-hidden="true">⬅</li>');
      items.push(
        '<li class="step-card">' +
        '<span class="step-badge">' + (k + 1) + '</span>' +
        imageFrame(step.imageSrc, step.labelEn, 'step-img', step.icon) +
        '<div class="step-overlay">' +
        '<div class="step-label-ur" dir="rtl" lang="ur">' + esc(step.labelUrdu) + '</div>' +
        '<div class="step-label-en" dir="ltr">' + esc(step.labelEn) + '</div>' +
        '</div>' +
        '</li>'
      );
    });
    // RTL strip: step 1 sits on the right, arrows point left to the next step
    return '<div class="steps-wrap"><ol class="steps-strip steps-' + dua.steps.length + '" dir="rtl">' +
      items.join('') + '</ol></div>';
  }

  function renderHero(dua) {
    if (dua.heroLayout === 'comic') {
      // 2×2 comic read right-to-left: 1 top-right, 2 top-left, 3 bottom-right, 4 bottom-left
      var badges = [1, 2, 3, 4].map(function (n) {
        return '<span class="comic-badge comic-badge--' + n + '">' + n + '</span>';
      }).join('');
      return '<div class="hero-frame hero-frame--comic">' +
        imageFrame(dua.heroImage, dua.heroAlt || dua.titleEn, 'hero-img', '📖') + badges + '</div>';
    }
    return '<div class="hero-frame">' + imageFrame(dua.heroImage, dua.heroAlt || dua.titleEn, 'hero-img') + '</div>';
  }

  function renderDuaRef(dua) {
    if (!dua.reference && !dua.referenceEn) return '';
    return '<div class="dua-ref-row">' +
      (dua.referenceEn ? '<span class="dua-ref-en" dir="ltr">' + esc(dua.referenceEn) + '</span>' : '') +
      (dua.reference ? '<span class="dua-ref-ur urdu-text" dir="rtl" lang="ur">' + esc(dua.reference) + '</span>' : '') +
      '</div>';
  }

  function renderDuaCard(dua) {
    var note = dua.extraNote
      ? '<div class="belief-callout">' +
        '<span class="urdu-text" dir="rtl" lang="ur">' + esc(dua.extraNote.urdu) + '</span>' +
        '<span class="belief-callout-en">⭐ ' + esc(dua.extraNote.en) + '</span>' +
        '</div>'
      : '';
    return '<div class="dua-card' + (dua.arabicIsLong ? ' dua-card--long' : '') + '">' +
      note +
      '<div class="arabic-dua' + (dua.arabicIsLong ? ' arabic-long' : '') + '" dir="rtl" lang="ar">' + esc(dua.arabic) + '</div>' +
      '<div class="roman-text">' + esc(dua.roman) + '</div>' +
      '<div class="meaning-box-primary-urdu">' +
      '<div class="urdu-text" dir="rtl" lang="ur">ترجمہ: ' + esc(dua.urduTranslation) + '</div>' +
      '</div>' +
      '<div class="meaning-sub-row">' +
      '<div class="english-text">' + esc(dua.enTranslation) + '</div>' +
      '</div>' +
      renderDuaRef(dua) +
      '</div>';
  }

  function renderFooter(textUrdu, pageNo) {
    return '<footer class="page-footer">' +
      '<span class="page-footer-num">Page ' + pageNo + '</span>' +
      '</footer>';
  }

  function renderKalimaPartsCard(dua) {
    var note = dua.extraNote
      ? '<div class="belief-callout">' +
        '<span class="urdu-text" dir="rtl" lang="ur">' + esc(dua.extraNote.urdu) + '</span>' +
        '<span class="belief-callout-en">⭐ ' + esc(dua.extraNote.en) + '</span>' +
        '</div>'
      : '';
    var partsHtml = (dua.parts || []).map(function (p, idx) {
      return '<div class="kalima-part kalima-part--' + (idx + 1) + '">' +
        '<div class="kalima-part-top">' +
        '<span class="kalima-part-num">' + esc(p.num || (idx + 1)) + '</span>' +
        '<span class="kalima-part-icon" aria-hidden="true">' + esc(p.icon) + '</span>' +
        '</div>' +
        '<div class="kalima-part-arabic arabic-dua" dir="rtl" lang="ar">' + esc(p.arabic) + '</div>' +
        '<div class="kalima-part-roman roman-text">' + esc(p.roman) + '</div>' +
        '<div class="kalima-part-ur urdu-text" dir="rtl" lang="ur">' + esc(p.urdu) + '</div>' +
        '<div class="kalima-part-en english-text">' + esc(p.en) + '</div>' +
        '</div>';
    }).join('');
    return '<div class="dua-card dua-card--kalima">' +
      note +
      '<div class="kalima-parts-grid" dir="rtl">' + partsHtml + '</div>' +
      '<div class="kalima-full-bar">' +
      '<div class="kalima-full-arabic arabic-dua" dir="rtl" lang="ar">' + esc(dua.arabic) + '</div>' +
      '<div class="kalima-full-ur urdu-text" dir="rtl" lang="ur">ترجمہ: ' + esc(dua.urduTranslation) + '</div>' +
      '</div>' +
      renderDuaRef(dua) +
      '</div>';
  }

  /** Full-bleed RTL Scene Learn Page (template === "scene", supports 2 to 6 steps) */
  function renderSceneLearnPage(dua, i, altIndex) {
    var pageNo = learnPageNo(i);
    var bgSrc = dua.bgImage || dua.heroImage;
    var stepItems = (dua.steps || []).slice(0, 6).map(function (step, idx) {
      var n = idx + 1;
      return '<li class="scene-step scene-step--' + n + '">' +
        '<span class="scene-badge">' + n + '</span>' +
        '<div class="scene-label">' +
        '<div class="scene-label-ur urdu-text" dir="rtl" lang="ur">' + esc(step.labelUrdu) + '</div>' +
        '<div class="scene-label-en" dir="ltr">' + esc(step.labelEn) + '</div>' +
        '</div>' +
        '</li>';
    }).join('');

    var note = dua.extraNote
      ? '<div class="belief-callout">' +
        '<span class="urdu-text" dir="rtl" lang="ur">' + esc(dua.extraNote.urdu) + '</span>' +
        '<span class="belief-callout-en">⭐ ' + esc(dua.extraNote.en) + '</span>' +
        '</div>'
      : '';

    var isMidDua = dua.sceneLayout === 'mid-dua';
    var isCenterDua = dua.sceneLayout === 'center-dua';
    var hasBottomFooter = isMidDua || isCenterDua;
    var cardFooterHtml = hasBottomFooter
      ? ''
      : '<footer class="page-footer scene-card-footer" dir="rtl">' +
        '<span class="page-footer-num" dir="ltr">Page ' + pageNo + '</span>' +
        '</footer>';
    var bottomFooterHtml = hasBottomFooter
      ? renderFooter(countLabel(dua, i).ur + ' · ' + dua.footerUrdu, pageNo)
      : '';
    var layoutClass = isMidDua ? ' scene-page--mid-dua' : (isCenterDua ? ' scene-page--center-dua' : '');
    var altClass = altIndex ? (' scene-page--alt scene-page--alt-' + altIndex) : '';

    var mascotHtml = dua.duaCardMascot
      ? '<div class="scene-dua-mascot">' +
        imageFrame(dua.duaCardMascot, dua.duaCardMascotAlt || 'Child reciting dua', 'scene-dua-mascot-img', '🤲') +
        '</div>'
      : '';

    return '\n<!-- ===== Dua ' + (i + 1) + ' · LEARN (' + esc(dua.titleEn) + ') — built by render.js ===== -->\n' +
      '<section class="page page-learn scene-page' + layoutClass + altClass + ' ' + themeClass(dua) + '" data-page="' + pageNo + '" data-dua="' + esc(dua.id) + '">' +
      '<div class="page-frame">' +
      renderHeader(dua, i) +
      '<div class="scene-stage" dir="rtl">' +
      imageFrame(bgSrc, dua.heroAlt || dua.titleEn, 'scene-bg', '🌙') +
      '<ol class="scene-steps scene-steps--' + (dua.steps ? dua.steps.length : 0) + '" dir="rtl">' +
      stepItems +
      '</ol>' +
      '<div class="dua-card scene-dua-card">' +
      mascotHtml +
      note +
      '<div class="arabic-dua scene-arabic" dir="rtl" lang="ar">' + esc(dua.arabic) + '</div>' +
      '<div class="roman-text" dir="ltr">' + esc(dua.roman) + '</div>' +
      '<div class="meaning-box-primary-urdu">' +
      '<div class="urdu-text" dir="rtl" lang="ur">ترجمہ: ' + esc(dua.urduTranslation) + '</div>' +
      '</div>' +
      '<div class="meaning-sub-row">' +
      '<div class="english-text" dir="ltr">' + esc(dua.enTranslation) + '</div>' +
      '</div>' +
      renderDuaRef(dua) +
      cardFooterHtml +
      '</div>' +
      '</div>' +
      bottomFooterHtml +
      '</div>' +
      '</section>';
  }

  /** Custom Learn trail for Dua 7 (Leaving Home): Doorway Stepping-Stones + Dua Card */
  function renderLeavingDoorCard(dua) {
    return '<div class="door-trail" dir="rtl">' +
      '<div class="door-stone">' +
      '<span class="door-stone-icon" aria-hidden="true">🚪</span>' +
      '<strong class="urdu-text" dir="rtl" lang="ur">دروازے پر رکیں</strong>' +
      '<span>Pause at door</span>' +
      '</div>' +
      '<div class="door-steps" aria-hidden="true">👣</div>' +
      '<div class="door-stone door-stone--highlight">' +
      '<span class="door-stone-icon" aria-hidden="true">✨</span>' +
      '<strong class="urdu-text" dir="rtl" lang="ur">بِسْمِ اللہِ کہیں</strong>' +
      '<span>Say Bismillah</span>' +
      '</div>' +
      '<div class="door-steps" aria-hidden="true">👣</div>' +
      '<div class="door-stone">' +
      '<span class="door-stone-icon" aria-hidden="true">🛡️</span>' +
      '<strong class="urdu-text" dir="rtl" lang="ur">محفوظ باہر نکلیں</strong>' +
      '<span>Step out safely</span>' +
      '</div>' +
      '</div>' +
      renderDuaCard(dua);
  }

  /** 3-Band Causal Storybook Flow Learn Page (template === "story-flow")
      Band 1: Challenge (Step 1) -> Band 2: Praying Boy + Hero Dua Card (Step 2) -> Band 3: Aha! Result (Step 3) */
  function renderStoryFlowLearnPage(dua, i) {
    var pageNo = learnPageNo(i);
    var s1 = dua.steps[0] || {};
    var s2 = dua.steps[1] || {};
    var s3 = dua.steps[2] || {};

    var arrowDownLeft = '<div class="story-connector" aria-hidden="true">' +
      '<svg class="story-connector-svg" viewBox="0 0 600 28" preserveAspectRatio="none">' +
      '<path d="M460 3 C410 18, 260 10, 145 22" fill="none" stroke="currentColor" stroke-width="3.5" stroke-dasharray="7 7" stroke-linecap="round" />' +
      '<path d="M158 13 L140 23 L160 27" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />' +
      '</svg>' +
      '</div>';

    var arrowDownRight = '<div class="story-connector" aria-hidden="true">' +
      '<svg class="story-connector-svg" viewBox="0 0 600 28" preserveAspectRatio="none">' +
      '<path d="M145 3 C240 16, 390 10, 460 22" fill="none" stroke="currentColor" stroke-width="3.5" stroke-dasharray="7 7" stroke-linecap="round" />' +
      '<path d="M446 13 L464 23 L444 27" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />' +
      '</svg>' +
      '</div>';

    return '\n<!-- ===== Dua ' + (i + 1) + ' · LEARN (' + esc(dua.titleEn) + ') — 3-Band Storybook Flow ===== -->\n' +
      '<section class="page page-learn story-flow-page ' + themeClass(dua) + '" data-page="' + pageNo + '" data-dua="' + esc(dua.id) + '">' +
      '<div class="page-frame">' +
      renderHeader(dua, i) +
      '<div class="story-flow-stage" dir="rtl">' +

      /* BAND 1: Step 1 — The Challenge */
      '<div class="story-band story-band--step story-band--step1">' +
      '<div class="story-art-card">' +
      imageFrame(s1.imageSrc, s1.imageAlt || s1.labelEn, 'story-art-img', s1.icon || '🧩') +
      '</div>' +
      '<div class="story-callout story-callout--1">' +
      '<span class="story-step-badge">1</span>' +
      '<div class="story-callout-copy">' +
      '<div class="story-callout-ur urdu-text" dir="rtl" lang="ur">' + esc(s1.labelUrdu) + '</div>' +
      '<div class="story-callout-en" dir="ltr">' + esc(s1.labelEn) + '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      arrowDownLeft +

      /* BAND 2: Step 2 — Say the Dua (Hero Centerpiece) */
      '<div class="story-band story-band--dua">' +
      '<div class="story-dua-ribbon">' +
      '<span class="story-step-badge story-step-badge--sm">2</span>' +
      '<span class="story-ribbon-ur urdu-text" dir="rtl" lang="ur">' + esc(s2.labelUrdu) + '</span>' +
      '<span class="story-ribbon-dot" aria-hidden="true">·</span>' +
      '<span class="story-ribbon-en" dir="ltr">' + esc(s2.labelEn) + '</span>' +
      '</div>' +
      '<div class="story-dua-grid">' +
      '<div class="dua-card story-dua-card">' +
      '<div class="arabic-dua story-arabic" dir="rtl" lang="ar">' + esc(dua.arabic) + '</div>' +
      '<div class="roman-text" dir="ltr">' + esc(dua.roman) + '</div>' +
      '<div class="meaning-box-primary-urdu">' +
      '<div class="urdu-text" dir="rtl" lang="ur">ترجمہ: ' + esc(dua.urduTranslation) + '</div>' +
      '</div>' +
      '<div class="meaning-sub-row">' +
      '<div class="english-text" dir="ltr">' + esc(dua.enTranslation) + '</div>' +
      '</div>' +
      renderDuaRef(dua) +
      '</div>' +
      '<div class="story-art-card story-art-card--dua">' +
      imageFrame(s2.imageSrc, s2.imageAlt || s2.labelEn, 'story-art-img', s2.icon || '🤲') +
      '</div>' +
      '</div>' +
      '</div>' +

      arrowDownRight +

      /* BAND 3: Step 3 — Aha! I get it! */
      '<div class="story-band story-band--step story-band--step3">' +
      '<div class="story-art-card story-art-card--aha">' +
      imageFrame(s3.imageSrc, s3.imageAlt || s3.labelEn, 'story-art-img', s3.icon || '💡') +
      '</div>' +
      '<div class="story-callout story-callout--3">' +
      '<span class="story-step-badge story-step-badge--gold">3</span>' +
      '<div class="story-callout-copy">' +
      '<div class="story-callout-ur urdu-text" dir="rtl" lang="ur">' + esc(s3.labelUrdu) + '</div>' +
      '<div class="story-callout-en" dir="ltr">' + esc(s3.labelEn) + '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '</div>' +
      renderFooter(countLabel(dua, i).ur + ' · ' + dua.footerUrdu, pageNo) +
      '</div>' +
      '</section>';
  }

  function renderLearnPage(dua, i) {
    if (dua.template === 'story-flow') {
      return renderStoryFlowLearnPage(dua, i);
    }
    if (dua.template === 'scene') {
      var primaryScene = renderSceneLearnPage(dua, i);
      var alts = Array.isArray(dua.altScenes) ? dua.altScenes : (dua.altScene ? [dua.altScene] : []);
      var validAlts = alts.filter(function (a) { return a && (a.template === 'scene' || a.template === 'story-flow'); });
      if (validAlts.length > 0) {
        var totalCols = 1 + validAlts.length;
        var colsHtml = '<div class="dua-compare-col">' +
          '<div class="dua-compare-label">' + esc(dua.compareLabel || 'Option 1 · Classic Storybook Scene') + '</div>' +
          primaryScene +
          '</div>';
        validAlts.forEach(function (alt, aIdx) {
          var altDua = Object.assign({}, dua, alt);
          var altHtml = alt.template === 'story-flow'
            ? renderStoryFlowLearnPage(altDua, i)
            : renderSceneLearnPage(altDua, i, aIdx + 1);
          var labelClass = aIdx === validAlts.length - 1 ? 'dua-compare-label dua-compare-label--v3' : 'dua-compare-label dua-compare-label--new';
          colsHtml += '<div class="dua-compare-col">' +
            '<div class="' + labelClass + '">' + esc(alt.compareLabel || ('Option ' + (aIdx + 2))) + '</div>' +
            altHtml +
            '</div>';
        });
        return '<div class="dua-compare-row dua-compare-row--' + totalCols + '" data-compare-dua="' + esc(dua.id) + '">' +
          colsHtml +
          '</div>';
      }
      return primaryScene;
    }
    var isComic = dua.heroLayout === 'comic';
    var isKalima = dua.heroLayout === 'kalima';
    var isLeaving = dua.heroLayout === 'leaving-door';
    var hideSteps = isComic || isKalima || isLeaving;
    var pageNo = learnPageNo(i);
    var extraClass = isComic ? ' page-learn--comic'
      : (isKalima ? ' page-learn--kalima'
      : (isLeaving ? ' page-learn--leaving' : ''));
    var heroHtml = isLeaving
      ? '<div class="hero-frame hero-frame--leaving">' +
        imageFrame(dua.heroImage, dua.heroAlt || dua.titleEn, 'hero-img') +
        '<div class="speech-bubble speech-bubble--door" aria-hidden="true">' +
        '<span class="speech-bubble-en">Bismillah</span>' +
        '<span class="speech-bubble-ur" dir="rtl" lang="ur">بِسْمِ اللہِ</span>' +
        '</div></div>'
      : renderHero(dua);
    var cardHtml = isKalima ? renderKalimaPartsCard(dua)
      : (isLeaving ? renderLeavingDoorCard(dua) : renderDuaCard(dua));
    var primaryHtml = '\n<!-- ===== Dua ' + (i + 1) + ' · LEARN (' + esc(dua.titleEn) + ') — built by render.js ===== -->\n' +
      '<section class="page page-learn ' + themeClass(dua) + extraClass + '" data-page="' + pageNo + '" data-dua="' + esc(dua.id) + '">' +
      '<div class="page-frame">' +
      '<div class="learn-body">' +
      renderHeader(dua, i) +
      (hideSteps ? '' : renderSteps(dua)) +
      heroHtml +
      cardHtml +
      '</div>' +
      renderFooter(countLabel(dua, i).ur + ' · ' + dua.footerUrdu, pageNo) +
      '</div>' +
      '</section>';

    if (dua.altScene && dua.altScene.template === 'scene') {
      var altDua = Object.assign({}, dua, dua.altScene);
      var existingLabel = dua.compareLabel || (isComic ? 'Existing Layout · 2×2 Comic' : 'Existing Layout · Steps + Hero');
      var newLabel = dua.altScene.compareLabel || 'New Layout · Scene (like Dua 6 & 7)';
      return '<div class="dua-compare-row" data-compare-dua="' + esc(dua.id) + '">' +
        '<div class="dua-compare-col">' +
        '<div class="dua-compare-label">' + esc(existingLabel) + '</div>' +
        primaryHtml +
        '</div>' +
        '<div class="dua-compare-col">' +
        '<div class="dua-compare-label dua-compare-label--new">' + esc(newLabel) + '</div>' +
        renderSceneLearnPage(altDua, i, 1) +
        '</div>' +
        '</div>';
    }
    return primaryHtml;
  }

  /* ------------------------------------------------------------------------
     PLAY PAGE TEMPLATE
     1 circle the good habit · 2 colour the other half · 3 parent/teacher stars
     ------------------------------------------------------------------------ */
  function renderHabitCard(src, alt, bubble) {
    var bubbleHtml = bubble
      ? '<div class="speech-bubble" aria-hidden="true"><span class="speech-bubble-en">' + esc(bubble.en) +
        '</span><span class="speech-bubble-ur" dir="rtl" lang="ur">' + esc(bubble.ur) + '</span></div>'
      : '';
    return '<div class="habit-pick-card">' +
      '<div class="habit-pick-img-wrap">' + imageFrame(src, alt, 'habit-pick-img') + bubbleHtml + '</div>' +
      '<div class="habit-pick-circle" aria-label="Draw a circle here"></div>' +
      '</div>';
  }

  function renderHabitPick(dua) {
    var bodyHtml;
    if (dua.habitSceneImage || dua.habitLayout === 'full-overlay') {
      var mediaHtml = dua.habitSceneImage
        ? imageFrame(dua.habitSceneImage, dua.habitSceneAlt || dua.titleEn, 'habit-scene-media')
        : '<div class="habit-scene-pair">' +
            (dua.goodSide === 'left'
              ? imageFrame(dua.goodImage, dua.goodAlt || 'Good habit', 'habit-scene-media') +
                imageFrame(dua.badImage, dua.badAlt || 'Not a good habit', 'habit-scene-media')
              : imageFrame(dua.badImage, dua.badAlt || 'Not a good habit', 'habit-scene-media') +
                imageFrame(dua.goodImage, dua.goodAlt || 'Good habit', 'habit-scene-media')) +
          '</div>';
      bodyHtml = '<div class="habit-scene-wrap">' +
        mediaHtml +
        '<div class="habit-scene-overlay">' +
        '<div class="habit-pick-circle" aria-label="Draw a circle here"></div>' +
        '<div class="habit-pick-circle" aria-label="Draw a circle here"></div>' +
        '</div>' +
        '</div>';
    } else {
      var good = renderHabitCard(dua.goodImage, dua.goodAlt || 'Good habit', dua.goodBubble);
      var bad = renderHabitCard(dua.badImage, dua.badAlt || 'Not a good habit', null);
      // grid is forced LTR in CSS, so "left" really means the left side of the paper
      var cards = dua.goodSide === 'left' ? good + bad : bad + good;
      bodyHtml = '<div class="habit-pick-grid">' + cards + '</div>';
    }
    return '<section class="kid-card habit-card">' +
      '<div class="kid-prompt">' +
      '<span class="kid-prompt-ur" dir="rtl" lang="ur">' + esc(dua.circlePromptUrdu || '⭕ اچھی عادت پر دائرہ لگائیں!') + '</span>' +
      '<span class="kid-prompt-en">Circle the good habit!</span>' +
      '</div>' +
      bodyHtml +
      '</section>';
  }

  function renderColorCard(dua) {
    var act = COLOR_ACTIVITIES[dua.colorActivity];
    return '<section class="kid-card kid-card-grow color-card">' +
      '<div class="kid-prompt">' +
      '<span class="kid-prompt-ur" dir="rtl" lang="ur">' + esc(act.ur) + '</span>' +
      '<span class="kid-prompt-en">' + esc(act.en) + '</span>' +
      '</div>' +
      '<div class="color-canvas">' + renderColorSvg(dua) + '</div>' +
      '</section>';
  }

  var STAR_POINTS = '14,2.2 17.5,10 26,10.7 19.6,16.3 21.5,24.6 14,20.2 6.5,24.6 8.4,16.3 2,10.7 10.5,10';

  var STAR_CARD_ICONS = {
    parent: '<svg class="star-card-icon-svg" viewBox="0 0 64 64" aria-hidden="true">' +
      '<rect x="6" y="52" width="52" height="5" rx="2.5" fill="#86efac" stroke="#166534" stroke-width="1.8" />' +
      '<rect x="42" y="14" width="8" height="14" rx="1.5" fill="#fb923c" stroke="#7c2d12" stroke-width="2" />' +
      '<rect x="13" y="28" width="38" height="25" rx="3" fill="#fef3c7" stroke="#7c2d12" stroke-width="2.2" />' +
      '<polygon points="8,31 32,11 56,31" fill="#f97316" stroke="#7c2d12" stroke-width="2.4" stroke-linejoin="round" />' +
      '<path d="M26 53 V39 A6 6 0 0 1 38 39 V53 Z" fill="#b45309" stroke="#7c2d12" stroke-width="2" />' +
      '<circle cx="35" cy="45" r="1.4" fill="#fde047" />' +
      '<rect x="17" y="34" width="7" height="7" rx="1.5" fill="#bae6fd" stroke="#7c2d12" stroke-width="1.8" />' +
      '<rect x="40" y="34" width="7" height="7" rx="1.5" fill="#bae6fd" stroke="#7c2d12" stroke-width="1.8" />' +
      '<path d="M32 25.5 C32 25.5 28.5 23 28.5 20.8 A1.8 1.8 0 0 1 32 20 A1.8 1.8 0 0 1 35.5 20.8 C35.5 23 32 25.5 32 25.5 Z" fill="#fef08a" stroke="#7c2d12" stroke-width="1.4" stroke-linejoin="round" />' +
      '</svg>',
    teacher: '<svg class="star-card-icon-svg" viewBox="0 0 64 64" aria-hidden="true">' +
      '<rect x="6" y="52" width="52" height="5" rx="2.5" fill="#86efac" stroke="#166534" stroke-width="1.8" />' +
      '<line x1="32" y1="6" x2="32" y2="15" stroke="#1e3a8a" stroke-width="2.2" stroke-linecap="round" />' +
      '<polygon points="32,7 44,10 32,13" fill="#facc15" stroke="#1e3a8a" stroke-width="1.6" stroke-linejoin="round" />' +
      '<rect x="9" y="32" width="46" height="21" rx="2.5" fill="#dbeafe" stroke="#1e3a8a" stroke-width="2.2" />' +
      '<polygon points="19,53 19,25 32,14 45,25 45,53" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2" stroke-linejoin="round" />' +
      '<polyline points="17,26 32,13 47,26" fill="none" stroke="#2563eb" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />' +
      '<circle cx="32" cy="27" r="5" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.8" />' +
      '<polyline points="32,24.2 32,27 34.4,27.8" fill="none" stroke="#1e3a8a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />' +
      '<rect x="26" y="38" width="12" height="15" rx="1.5" fill="#60a5fa" stroke="#1e3a8a" stroke-width="2" />' +
      '<line x1="32" y1="38" x2="32" y2="53" stroke="#1e3a8a" stroke-width="1.8" />' +
      '<rect x="12.5" y="37" width="5" height="7" rx="1" fill="#fef08a" stroke="#1e3a8a" stroke-width="1.6" />' +
      '<rect x="46.5" y="37" width="5" height="7" rx="1" fill="#fef08a" stroke="#1e3a8a" stroke-width="1.6" />' +
      '</svg>',
  };

  /** Same two-star bar on every dua: Parent Star (home) + Teacher Star (school). */
  function renderStarBar() {
    function card(kind, ur, en) {
      return '<div class="star-card star-card--' + kind + '">' +
        '<div class="star-card-who">' +
        '<div class="star-card-icon" aria-hidden="true">' + STAR_CARD_ICONS[kind] + '</div>' +
        '<div class="star-card-meta">' +
        '<div class="star-card-ur" dir="rtl" lang="ur">' + ur + '</div>' +
        '<div class="star-card-en">' + en + '</div>' +
        '</div>' +
        '</div>' +
        // big empty star: colour it in or put a sticker on it (kid-friendly 3-5 yrs)
        '<svg class="star-card-star" viewBox="0 0 28 27" role="img" aria-label="' + en + ' — colour or add a sticker">' +
        '<circle class="star-card-sparkle" cx="4.2" cy="4.2" r="1.2" />' +
        '<circle class="star-card-sparkle" cx="24.2" cy="4.8" r="1" />' +
        '<polygon points="' + STAR_POINTS + '" fill="#ffffff" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" />' +
        '</svg>' +
        '</div>';
    }
    return '<div class="star-bar">' +
      card('parent', 'والدین کا ستارہ', 'Parent Star') +
      card('teacher', 'استاد کا ستارہ', 'Teacher Star') +
      '</div>';
  }

  /** Custom Play activity for Kalima Tayyibah: full-page 2×3 — ALL 6 created by Allah (age 3 friendly, no trick options) */
  function renderKalimaCreationPick() {
    var items = [
      {
        ur: 'سورج', en: 'Sun', aria: 'Smiling sun',
        svg: '<circle cx="50" cy="50" r="22" fill="#ffd43b" stroke="#b45309" stroke-width="3.5"/>' +
          '<g stroke="#f59e0b" stroke-width="4" stroke-linecap="round">' +
          '<line x1="50" y1="12" x2="50" y2="21"/><line x1="50" y1="79" x2="50" y2="88"/>' +
          '<line x1="12" y1="50" x2="21" y2="50"/><line x1="79" y1="50" x2="88" y2="50"/>' +
          '<line x1="23" y1="23" x2="30" y2="30"/><line x1="70" y1="70" x2="77" y2="77"/>' +
          '<line x1="77" y1="23" x2="70" y2="30"/><line x1="30" y1="70" x2="23" y2="77"/></g>' +
          '<circle cx="43" cy="46" r="2.6" fill="#232946"/><circle cx="57" cy="46" r="2.6" fill="#232946"/>' +
          '<path d="M43 55 Q50 61 57 55" fill="none" stroke="#232946" stroke-width="2.8" stroke-linecap="round"/>',
      },
      {
        ur: 'چاند', en: 'Moon', aria: 'Cute smiling crescent moon with twinkling stars',
        svg: '<circle cx="50" cy="50" r="42" fill="#eef2ff" stroke="#c7d2fe" stroke-width="2.5"/>' +
          '<path d="M58 18 C32 22 20 46 28 68 C36 84 60 88 76 74 C56 76 42 62 44 42 C46 30 51 22 58 18 Z" fill="#ffd43b" stroke="#b45309" stroke-width="3.5" stroke-linejoin="round"/>' +
          '<circle cx="38" cy="52" r="2.6" fill="#232946"/>' +
          '<ellipse cx="35" cy="58" rx="3.5" ry="2" fill="#ff9f43" opacity="0.55"/>' +
          '<path d="M36 62 Q42 67 48 62" fill="none" stroke="#232946" stroke-width="2.5" stroke-linecap="round"/>' +
          '<polygon points="70,26 73,33 81,34 75,39 77,46 70,42 63,46 65,39 59,34 67,33" fill="#ffd43b" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>' +
          '<circle cx="76" cy="56" r="3" fill="#a78bfa"/>',
      },
      {
        ur: 'درخت', en: 'Tree', aria: 'Green leafy tree',
        svg: '<rect x="42" y="54" width="16" height="32" rx="4" fill="#b45309" stroke="#78350f" stroke-width="3.5"/>' +
          '<circle cx="50" cy="36" r="22" fill="#2ed573" stroke="#15803d" stroke-width="3.5"/>' +
          '<circle cx="34" cy="48" r="16" fill="#2ed573" stroke="#15803d" stroke-width="3.5"/>' +
          '<circle cx="66" cy="48" r="16" fill="#2ed573" stroke="#15803d" stroke-width="3.5"/>' +
          '<circle cx="44" cy="34" r="3.5" fill="#ff5e57"/><circle cx="59" cy="44" r="3.5" fill="#ff5e57"/>',
      },
      {
        ur: 'پھول', en: 'Flower', aria: 'Smiling pink flower',
        svg: '<rect x="46" y="56" width="8" height="30" rx="3" fill="#2ed573" stroke="#15803d" stroke-width="3"/>' +
          '<path d="M46 72 Q28 66 26 78 Q38 84 46 76 Z" fill="#2ed573" stroke="#15803d" stroke-width="2.8" stroke-linejoin="round"/>' +
          '<circle cx="50" cy="24" r="13" fill="#ff6b81" stroke="#be123c" stroke-width="3"/>' +
          '<circle cx="32" cy="38" r="13" fill="#ff6b81" stroke="#be123c" stroke-width="3"/>' +
          '<circle cx="68" cy="38" r="13" fill="#ff6b81" stroke="#be123c" stroke-width="3"/>' +
          '<circle cx="38" cy="54" r="13" fill="#ff6b81" stroke="#be123c" stroke-width="3"/>' +
          '<circle cx="62" cy="54" r="13" fill="#ff6b81" stroke="#be123c" stroke-width="3"/>' +
          '<circle cx="50" cy="40" r="14" fill="#ffd43b" stroke="#b45309" stroke-width="3"/>' +
          '<circle cx="45" cy="38" r="2.2" fill="#232946"/><circle cx="55" cy="38" r="2.2" fill="#232946"/>' +
          '<path d="M45 44 Q50 49 55 44" fill="none" stroke="#232946" stroke-width="2.4" stroke-linecap="round"/>',
      },
      {
        ur: 'پرندہ', en: 'Bird', aria: 'Cute blue bird',
        svg: '<ellipse cx="52" cy="56" rx="22" ry="16" fill="#3793ff" stroke="#1d4ed8" stroke-width="3.5"/>' +
          '<circle cx="36" cy="42" r="13" fill="#3793ff" stroke="#1d4ed8" stroke-width="3.5"/>' +
          '<polygon points="24,42 14,46 24,50" fill="#ff9f43" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle cx="33" cy="40" r="2.8" fill="#232946"/>' +
          '<path d="M46 52 Q62 42 74 52 Q62 64 46 52 Z" fill="#93c5fd" stroke="#1d4ed8" stroke-width="3"/>' +
          '<path d="M46 72 L46 82 M56 72 L56 82" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>',
      },
      {
        ur: 'مچھلی', en: 'Fish', aria: 'Happy orange fish',
        svg: '<polygon points="66,50 86,34 86,66" fill="#ff9f43" stroke="#c25e00" stroke-width="3.5" stroke-linejoin="round"/>' +
          '<ellipse cx="46" cy="50" rx="26" ry="18" fill="#ff9f43" stroke="#c25e00" stroke-width="3.5"/>' +
          '<path d="M48 34 Q54 50 48 66" fill="none" stroke="#ffd8a8" stroke-width="4" stroke-linecap="round"/>' +
          '<circle cx="33" cy="46" r="3" fill="#232946"/>' +
          '<path d="M26 55 Q32 59 38 55" fill="none" stroke="#232946" stroke-width="2.6" stroke-linecap="round"/>' +
          '<circle cx="16" cy="36" r="3.5" fill="#bfdbfe" stroke="#3793ff" stroke-width="2"/>' +
          '<circle cx="12" cy="26" r="2.5" fill="#bfdbfe" stroke="#3793ff" stroke-width="2"/>',
      },
    ];
    var cards = items.map(function (it) {
      return '<div class="creation-card">' +
        '<svg class="creation-svg" viewBox="0 0 100 100" role="img" aria-label="' + esc(it.aria) + '">' + it.svg + '</svg>' +
        '<div class="creation-label-ur urdu-text" dir="rtl" lang="ur">' + esc(it.ur) + '</div>' +
        '<div class="creation-label-en">' + esc(it.en) + '</div>' +
        '<div class="habit-pick-circle creation-circle" aria-label="Circle this creation of Allah"></div>' +
        '</div>';
    }).join('');
    return '<section class="kid-card kid-card-grow creation-section">' +
      '<div class="kid-prompt">' +
      '<span class="kid-prompt-ur" dir="rtl" lang="ur">🌟 یہ سب اللہ نے بنایا! سب پر دائرہ لگائیں!</span>' +
      '<span class="kid-prompt-en">Allah made all of these! Circle each one!</span>' +
      '</div>' +
      '<div class="creation-grid">' + cards + '</div>' +
      '</section>';
  }

  /** v2 Play activity for Kalima Tayyibah: ONE full-scene watercolor world with 6 overlaid tick/circle targets (all right answers) */
  function renderKalimaCreationPickV2() {
    var worldImg = imageFrame(
      'assets/illustrations/dua-05-play-world.jpg?v=1',
      'One full sunlit watercolor nature scene showing Allah’s creations: crescent moon, smiling sun, blue bird, apple tree, pink flower, and orange fish in a stream',
      'kalima-world-frame',
      '🌍'
    );
    var overlays = [
      { cls: 'kalima-mark--moon', ur: 'چاند', en: 'Moon' },
      { cls: 'kalima-mark--sun', ur: 'سورج', en: 'Sun' },
      { cls: 'kalima-mark--bird', ur: 'پرندہ', en: 'Bird' },
      { cls: 'kalima-mark--tree', ur: 'درخت', en: 'Tree' },
      { cls: 'kalima-mark--flower', ur: 'پھول', en: 'Flower' },
      { cls: 'kalima-mark--fish', ur: 'مچھلی', en: 'Fish' },
    ].map(function (item) {
      return '<div class="kalima-mark ' + item.cls + '">' +
        '<span class="kalima-mark-circle" aria-label="Tick or circle ' + esc(item.en) + '"></span>' +
        '<div class="kalima-mark-pill">' +
        '<span class="kalima-mark-ur urdu-text" dir="rtl" lang="ur">' + esc(item.ur) + '</span>' +
        '<span class="kalima-mark-en">' + esc(item.en) + '</span>' +
        '</div>' +
        '</div>';
    }).join('');
    return '<section class="kid-card kid-card-grow creation-section creation-section--v2">' +
      '<div class="kid-prompt">' +
      '<span class="kid-prompt-ur" dir="rtl" lang="ur">🌟 یہ سب اللہ تعالیٰ نے بنایا! ہر دائرے میں ✓ لگائیں!</span>' +
      '<span class="kid-prompt-en">Allah Ta’ala made all of these! Tick ✓ every circle!</span>' +
      '</div>' +
      '<div class="kalima-world-stage">' + worldImg + overlays + '</div>' +
      '</section>';
  }

  /** Custom Play page for Dua 6 (Before Sleeping): 3 Cozy Bedtime Checks + Big Moon & 3 Stars Coloring Sky */
  function renderSleepingSkyPlay() {
    var checks = [
      { num: 1, icon: '🪥', ur: 'دانت صاف کریں', en: 'Brush teeth' },
      { num: 2, icon: '🛏️', ur: 'دائیں کروٹ لیٹیں', en: 'Lie on right side' },
      { num: 3, icon: '🤲', ur: 'سونے کی دُعا پڑھیں', en: 'Say bedtime dua' },
    ];
    var checkCards = checks.map(function (c) {
      return '<div class="sleep-check-card">' +
        '<div class="sleep-check-icon" aria-hidden="true">' + c.icon + '</div>' +
        '<div class="sleep-check-ur urdu-text" dir="rtl" lang="ur">' + esc(c.ur) + '</div>' +
        '<div class="sleep-check-en">' + esc(c.en) + '</div>' +
        '<div class="habit-pick-circle" aria-label="Color or tick when done"></div>' +
        '</div>';
    }).join('');

    var nightSkySvg = '<svg class="sleep-sky-svg" viewBox="0 0 540 250" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Big smiling crescent moon on a fluffy cloud with 3 big numbered stars to color">' +
      // Soft night frame
      '<rect x="6" y="6" width="528" height="238" rx="22" fill="#f5f3ff" stroke="#c4b5fd" stroke-width="3" stroke-dasharray="9 7"/>' +
      // Big smiling crescent moon (thick white outline for 3-year-olds to color yellow!)
      '<path d="M188 30 C112 36 74 106 102 170 C128 222 198 230 244 190 C186 196 144 156 150 98 C154 64 168 42 188 30 Z" fill="#ffffff" stroke="#431896" stroke-width="5.5" stroke-linejoin="round"/>' +
      // Cute sleepy-happy face on the moon
      '<path d="M118 118 Q128 128 138 118" fill="none" stroke="#431896" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M126 144 Q140 156 156 142" fill="none" stroke="#431896" stroke-width="4.5" stroke-linecap="round"/>' +
      // Fluffy cloud under the moon
      '<path d="M72 226 L236 226 C252 226 262 214 260 198 C258 184 244 176 230 178 C222 162 200 158 184 168 C172 154 146 156 136 172 C120 166 100 174 96 190 C80 190 68 202 68 214 C68 221 70 226 72 226 Z" fill="#ffffff" stroke="#5f27cd" stroke-width="4.5" stroke-linejoin="round"/>' +
      // 3 Giant Numbered Stars to count & color (1, 2, 3)
      '<g transform="translate(322, 86)">' +
      '<polygon points="0,-46 13,-15 47,-12 21,10 29,43 0,25 -29,43 -21,10 -47,-12 -13,-15" fill="#ffffff" stroke="#5f27cd" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<text class="svg-display" x="0" y="9" text-anchor="middle" font-size="22" font-weight="700" fill="#431896">1</text>' +
      '</g>' +
      '<g transform="translate(454, 96)">' +
      '<polygon points="0,-46 13,-15 47,-12 21,10 29,43 0,25 -29,43 -21,10 -47,-12 -13,-15" fill="#ffffff" stroke="#5f27cd" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<text class="svg-display" x="0" y="9" text-anchor="middle" font-size="22" font-weight="700" fill="#431896">2</text>' +
      '</g>' +
      '<g transform="translate(388, 186)">' +
      '<polygon points="0,-46 13,-15 47,-12 21,10 29,43 0,25 -29,43 -21,10 -47,-12 -13,-15" fill="#ffffff" stroke="#5f27cd" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<text class="svg-display" x="0" y="9" text-anchor="middle" font-size="22" font-weight="700" fill="#431896">3</text>' +
      '</g>' +
      '</svg>';

    return '<section class="kid-card">' +
      '<div class="kid-prompt">' +
      '<span class="kid-prompt-ur" dir="rtl" lang="ur">🌙 سونے سے پہلے 3 پیارے کام! ہر دائرے میں رنگ بھریں!</span>' +
      '<span class="kid-prompt-en">3 Cozy Bedtime Steps — Color each circle!</span>' +
      '</div>' +
      '<div class="sleep-check-grid" dir="rtl">' + checkCards + '</div>' +
      '</section>' +
      '<section class="kid-card kid-card-grow">' +
      '<div class="kid-prompt">' +
      '<span class="kid-prompt-ur" dir="rtl" lang="ur">🖍️ مسکراتے چاند، بادل اور 3 ستاروں میں پیارے رنگ بھریں!</span>' +
      '<span class="kid-prompt-en">Color the moon, cloud &amp; 3 stars!</span>' +
      '</div>' +
      '<div class="color-canvas">' + nightSkySvg + '</div>' +
      '</section>';
  }

  /** Custom Play top activity for Dua 7 (Leaving Home): Full-scene spot & mark ✓ / ✗ (3 right things + 1 silly pillow) */
  function renderLeavingPathPlay(dua) {
    var packImg = imageFrame(
      'assets/illustrations/dua-07-play-pack.jpg?v=2',
      'Front doorway scene with shoes, backpack, smiling boy saying Bismillah, and one silly bedtime pillow to spot',
      'leaving-pack-frame',
      '🎒'
    );
    var overlays = [
      { cls: 'leaving-mark--shoes', ur: 'جوتے', en: 'Shoes' },
      { cls: 'leaving-mark--bag', ur: 'بستہ', en: 'Backpack' },
      { cls: 'leaving-mark--bismillah', ur: 'بِسْمِ اللہِ', en: 'Bismillah' },
      { cls: 'leaving-mark--pillow', ur: 'تکیہ', en: 'Pillow' },
    ].map(function (item) {
      return '<div class="leaving-mark ' + item.cls + '">' +
        '<span class="leaving-mark-circle" aria-hidden="true"></span>' +
        '<div class="leaving-mark-pill">' +
        '<span class="leaving-mark-ur urdu-text" dir="rtl" lang="ur">' + esc(item.ur) + '</span>' +
        '<span class="leaving-mark-en">' + esc(item.en) + '</span>' +
        '</div>' +
        '</div>';
    }).join('');
    return '<section class="kid-card">' +
      '<div class="kid-prompt">' +
      '<span class="kid-prompt-ur" dir="rtl" lang="ur">🎒 گھر سے نکلنے کے لیے صحیح پر ✓ اور غلط پر ✗ لگائیں!</span>' +
      '<span class="kid-prompt-en">Mark ✓ for right and ✗ for wrong!</span>' +
      '</div>' +
      '<div class="leaving-pack-stage">' + packImg + overlays + '</div>' +
      '</section>' +
      renderColorCard(dua);
  }

  function renderSinglePlayPage(dua, i) {
    var pageNo = playPageNo(i);
    var label = countLabel(dua, i);
    var headerKey = dua.arabicIsLong ? dua.titleUrdu : dua.arabic;
    var middleContent = dua.playLayout === 'kalima-creation'
      ? renderKalimaCreationPick()
      : (dua.playLayout === 'kalima-creation-v2'
        ? renderKalimaCreationPickV2()
        : (dua.playLayout === 'sleeping-sky'
          ? renderSleepingSkyPlay()
          : (dua.playLayout === 'leaving-path'
            ? renderLeavingPathPlay(dua)
            : (renderHabitPick(dua) + renderColorCard(dua)))));
    return '\n<!-- ===== Dua ' + (i + 1) + ' · PLAY (' + esc(dua.titleEn) + ') — built by render.js ===== -->\n' +
      '<section class="page page-play ' + themeClass(dua) + '" data-page="' + pageNo + '" data-dua="' + esc(dua.id) + '">' +
      '<div class="page-frame">' +
      '<div class="play-body">' +
      '<header class="play-header">' +
      '<div class="play-header-ur" dir="rtl" lang="ur">🎨 کھیل اور مشق: ' + esc(headerKey) + '</div>' +
      '<span class="play-tag">' + esc(label.en) + ' · Play</span>' +
      '</header>' +
      middleContent +
      renderStarBar() +
      '</div>' +
      renderFooter(label.ur + ' · سرگرمی کا صفحہ', pageNo) +
      '</div>' +
      '</section>';
  }

  function renderPlayPage(dua, i) {
    var primaryHtml = renderSinglePlayPage(dua, i);
    if (dua.altPlay) {
      var altDua = Object.assign({}, dua, dua.altPlay);
      var existingLabel = dua.playCompareLabel || 'Old Play Layout';
      var newLabel = dua.altPlay.compareLabel || 'New v2 Play Layout';
      return '<div class="dua-compare-row" data-compare-dua="' + esc(dua.id) + '-play">' +
        '<div class="dua-compare-col">' +
        '<div class="dua-compare-label">' + esc(existingLabel) + '</div>' +
        primaryHtml +
        '</div>' +
        '<div class="dua-compare-col">' +
        '<div class="dua-compare-label dua-compare-label--new">' + esc(newLabel) + '</div>' +
        renderSinglePlayPage(altDua, i) +
        '</div>' +
        '</div>';
    }
    return primaryHtml;
  }

  function renderAllDuaPages(duas) {
    return duas.map(function (d, i) { return renderLearnPage(d, i) + renderPlayPage(d, i); }).join('\n');
  }

  /* ------------------------------------------------------------------------
     Table of Contents (page 2 — Urdu-first, toddler-friendly, NO dua text)
     ------------------------------------------------------------------------ */
  var TOC_KID_ICONS = {
    eating: '🍽️',
    sneezing: '🤧',
    meeting: '👋',
    knowledge: '📚',
    kalima: '☀️',
    sleeping: '🌙',
    leaving: '🚪',
  };

  function renderToc(duas) {
    return duas.map(function (d, i) {
      var shortUr = d.footerUrdu || d.titleUrdu;
      return '<div class="toc-row ' + themeClass(d) + '" dir="rtl">' +
        '<div class="toc-badge">' + (i + 1) + '</div>' +
        '<div class="toc-titles">' +
        '<div class="urdu-text toc-main-ur" dir="rtl" lang="ur">' + esc(shortUr) + '</div>' +
        '<span class="toc-sub-en" dir="ltr">' + esc(d.titleEn) + '</span>' +
        '</div>' +
        '<div class="toc-page-num" dir="ltr">pp. ' + learnPageNo(i) + '–' + playPageNo(i) + '</div>' +
        '</div>';
    }).join('\n');
  }

  /* ------------------------------------------------------------------------
     Final Page: "For Parents: References" (lists all hadith / Quran refs)
     ------------------------------------------------------------------------ */
  function renderReferencesPage(duas) {
    var pages = pageNumbers(duas);
    var pageNo = pages.references;
    var rows = duas.map(function (d, i) {
      var noteHtml = d.extraNote
        ? '<div class="ref-row-note urdu-text" dir="rtl" lang="ur">' + esc(d.extraNote.urdu) + '</div>'
        : '';
      return '<div class="ref-row ' + themeClass(d) + '">' +
        '<div class="ref-row-badge">' + (i + 1) + '</div>' +
        '<div class="ref-row-main">' +
        '<div class="ref-row-top">' +
        '<strong class="ref-row-en">' + esc(d.titleEn) + '</strong>' +
        '<span class="ref-row-ur urdu-text" dir="rtl" lang="ur">' + esc(d.titleUrdu) + '</span>' +
        '</div>' +
        '<div class="ref-row-arabic" dir="rtl" lang="ar">' + esc(d.arabic) + '</div>' +
        noteHtml +
        '</div>' +
        '<div class="ref-row-source">' +
        '<div class="ref-pill" dir="rtl" lang="ur">' + esc(d.reference) + '</div>' +
        '<div class="ref-pill-en" dir="ltr">' + esc(d.referenceEn) + '</div>' +
        '<div class="ref-row-pages">pp. ' + learnPageNo(i) + '–' + playPageNo(i) + '</div>' +
        '</div>' +
        '</div>';
    }).join('\n');

    return '\n<!-- ===== FINAL PAGE · FOR PARENTS: REFERENCES — built by render.js ===== -->\n' +
      '<section class="page page-references theme-neutral" data-page="' + pageNo + '" data-page-role="references">' +
      '<div class="page-frame">' +
      '<div class="refs-body">' +
      '<div class="guide-banner banner-refs">' +
      '<div>' +
      '<h2>📚 For Parents: References</h2>' +
      '<div class="banner-sub">Authentic Quran &amp; Hadith sources for every dua in this book</div>' +
      '</div>' +
      '<div class="urdu-text banner-ur" dir="rtl" lang="ur">والدین کے لیے: مستند حوالہ جات</div>' +
      '</div>' +
      '<div class="refs-list">' + rows + '</div>' +
      '<div class="refs-source-box">' +
      '<span>Source booklet:</span> ' +
      '<span class="urdu-text" dir="rtl" lang="ur">بہتر محمدی دُعائیں، پہلا حصہ (جماعتِ ابتدائیہ)</span>' +
      '</div>' +
      '</div>' +
      '<footer class="page-footer">' +
      '<span class="page-footer-num">Page ' + pageNo + '</span>' +
      '</footer>' +
      '</div>' +
      '</section>';
  }

  /* ------------------------------------------------------------------------
     Big Picture Matching Quiz page (all-in-one scene + text overlays)
     ------------------------------------------------------------------------ */
  function renderQuizPage(duas) {
    var pageNo = pageNumbers(duas).quiz;

    // Left overlay: 7 compact bilingual label pills + dots aligned beside the 7 vignettes
    var leftPills = duas.map(function (d, i) {
      var shortUr = d.footerUrdu || d.titleUrdu;
      return '<div class="quiz-left-pill dua-theme-' + esc(d.id) + '">' +
        '<div class="quiz-scene-copy">' +
        '<div class="urdu-text quiz-scene-ur" dir="rtl" lang="ur">' + esc(shortUr) + '</div>' +
        '<div class="quiz-scene-en">' + (i + 1) + '. ' + esc(d.titleEn) + '</div>' +
        '</div>' +
        '<span class="match-dot" aria-hidden="true"></span>' +
        '</div>';
    }).join('\n');

    // Right overlay: all 7 duas as 7 separate cards (including both Bismillah cards,
    // without answer hints), scrambled so no card aligns directly across from its match.
    var preferredOrder = ['knowledge', 'eating', 'sleeping', 'sneezing', 'leaving', 'meeting', 'kalima'];
    var orderedRight = [];
    preferredOrder.forEach(function (id) {
      for (var k = 0; k < duas.length; k++) {
        if (duas[k].id === id) {
          orderedRight.push(duas[k]);
          break;
        }
      }
    });
    duas.forEach(function (d) {
      if (orderedRight.indexOf(d) === -1) orderedRight.push(d);
    });

    var rightCards = orderedRight.map(function (d) {
      var arCls = 'quiz-dua-ar' + (d.arabicIsLong ? ' quiz-dua-ar--long' : '');

      return '<div class="quiz-right-card">' +
        '<span class="match-dot" aria-hidden="true"></span>' +
        '<div class="quiz-dua-text">' +
        '<div class="' + arCls + '" dir="rtl" lang="ar">' + esc(d.arabic) + '</div>' +
        '<div class="quiz-dua-rom">' + esc(d.roman) + '</div>' +
        '</div>' +
        '</div>';
    }).join('\n');

    return '\n<!-- ===== BIG PICTURE MATCHING QUIZ — built by render.js ===== -->\n' +
      '<section class="page page-quiz theme-neutral" data-page="' + pageNo + '" data-page-role="quiz">' +
      '<div class="page-frame">' +
      '<div class="col-grow">' +
      '<div class="guide-banner banner-quiz">' +
      '<div class="quiz-banner-en">' +
      '<h2>🧩 Which Dua Do I Say?</h2>' +
      '<div class="fs-9-5">Draw a line from each picture to the right Dua!</div>' +
      '</div>' +
      '<div class="quiz-banner-ur" dir="rtl">' +
      '<div class="urdu-text quiz-banner-ur-main" dir="rtl" lang="ur">کون سی دُعا پڑھیں؟</div>' +
      '<div class="urdu-text quiz-banner-ur-sub" dir="rtl" lang="ur">ہر تصویر کو صحیح دُعا سے ملائیے!</div>' +
      '</div>' +
      '</div>' +
      '<div class="quiz-stage">' +
      '<img class="quiz-stage-bg" src="assets/illustrations/quiz-matching-scene.jpg?v=1" alt="Seven watercolor mini-scenes of a little Muslim boy: eating, sneezing with a tissue, greeting a friend, studying, admiring Allah’s creation, sleeping, and leaving home" />' +
      '<div class="quiz-left-overlay">' + leftPills + '</div>' +
      '<div class="quiz-right-overlay">' + rightCards + '</div>' +
      '</div>' +
      '</div>' +
      '<footer class="page-footer">' +
      '<span class="page-footer-num" data-page-of="quiz" data-prefix="Page ">Page ' + pageNo + '</span>' +
      '</footer>' +
      '</div>' +
      '</section>';
  }

  /* ------------------------------------------------------------------------
     Browser mounting
     ------------------------------------------------------------------------ */
  function attachImageFallbacks(doc) {
    var imgs = doc.querySelectorAll('.img-frame img');
    Array.prototype.forEach.call(imgs, function (img) {
      var markMissing = function () { img.parentNode.classList.add('img-missing'); };
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) markMissing();
      img.addEventListener('error', markMissing);
    });
  }

  function mountBook(doc, duas) {
    // 1. colour themes for every dua
    var style = doc.createElement('style');
    style.id = 'dua-themes';
    style.textContent = themeCss(duas);
    doc.head.appendChild(style);

    // 2. dua pages, inserted where the anchor sits (between guide and quiz)
    var anchor = doc.getElementById('dua-pages-anchor');
    anchor.insertAdjacentHTML('beforebegin', renderAllDuaPages(duas));
    anchor.parentNode.removeChild(anchor);

    // 2a. Big Picture Matching Quiz page
    var quizAnchor = doc.getElementById('quiz-page-anchor');
    if (quizAnchor) {
      quizAnchor.insertAdjacentHTML('beforebegin', renderQuizPage(duas));
      quizAnchor.parentNode.removeChild(quizAnchor);
    }

    // 2b. final "For Parents: References" page
    var refsAnchor = doc.getElementById('references-page-anchor');
    if (refsAnchor) {
      refsAnchor.insertAdjacentHTML('beforebegin', renderReferencesPage(duas));
      refsAnchor.parentNode.removeChild(refsAnchor);
    }

    // 3. table of contents
    var toc = doc.getElementById('toc-list');
    if (toc) toc.innerHTML = renderToc(duas);

    // 4. page numbers of the static pages: <el data-page-of="quiz" data-prefix="p. ">
    var pages = pageNumbers(duas);
    Array.prototype.forEach.call(doc.querySelectorAll('[data-page-of]'), function (el) {
      el.textContent = (el.getAttribute('data-prefix') || '') + pages[el.getAttribute('data-page-of')];
    });
    Array.prototype.forEach.call(doc.querySelectorAll('section[data-page-role]'), function (el) {
      el.setAttribute('data-page', pages[el.getAttribute('data-page-role')]);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-dua-count]'), function (el) {
      el.textContent = duas.length;
    });

    // 5. friendly placeholder instead of a broken-image icon
    attachImageFallbacks(doc);
  }

  global.DuaBook = {
    pageNumbers: pageNumbers,
    learnPageNo: learnPageNo,
    playPageNo: playPageNo,
    themeCss: themeCss,
    renderLearnPage: renderLearnPage,
    renderPlayPage: renderPlayPage,
    renderAllDuaPages: renderAllDuaPages,
    renderQuizPage: renderQuizPage,
    renderReferencesPage: renderReferencesPage,
    renderToc: renderToc,
    COLOR_ACTIVITIES: COLOR_ACTIVITIES,
  };

  if (global.document && global.DUAS) mountBook(global.document, global.DUAS);
})(window);
