import React from 'react';

/**
 * Option A: Layered Flat-Cartoon Vector SVG for Dua 1 (Eating & Drinking).
 * Boy alone (4-5 yrs), cream modest jubba, mint knit prayer cap covering
 * forehead hair, sitting on a dastarkhwan floor mat, eating with his RIGHT hand.
 * Zero text inside art; prints razor-sharp at any DPI.
 */
export const Dua01EatingSvg: React.FC = () => {
  const INK = '#3b2c26';

  return (
    <svg
      viewBox="0 0 800 540"
      className="scene-svg-art"
      role="img"
      aria-label="Flat-cartoon illustration of a 4-year-old Muslim boy in a cream jubba and mint cap sitting on a floor mat eating with his right hand"
    >
      <defs>
        <linearGradient id="bgWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="100%" stopColor="#fef2dc" />
        </linearGradient>
        <linearGradient id="floorWood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f5dec0" />
          <stop offset="100%" stopColor="#eccba3" />
        </linearGradient>
        <linearGradient id="windowSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
      </defs>

      {/* Cozy Room Background */}
      <rect x="0" y="0" width="800" height="350" fill="url(#bgWall)" />
      <rect x="0" y="348" width="800" height="192" fill="url(#floorWood)" />
      <line x1="0" y1="348" x2="800" y2="348" stroke="#d9b991" strokeWidth="4" />

      {/* Arched Islamic Window (Background Left) */}
      <g>
        <path
          d="M78 240 L78 118 Q78 58 142 58 Q206 58 206 118 L206 240 Z"
          fill="url(#windowSky)"
          stroke="#d4a373"
          strokeWidth="8"
          strokeLinejoin="round"
        />
        <circle cx="166" cy="112" r="20" fill="#fde047" />
        <path d="M98 166 Q116 146 138 160 Q156 152 168 168 L94 168 Z" fill="#ffffff" opacity="0.9" />
        <line x1="142" y1="58" x2="142" y2="240" stroke="#d4a373" strokeWidth="5" />
        <line x1="78" y1="158" x2="206" y2="158" stroke="#d4a373" strokeWidth="5" />
        <rect x="68" y="236" width="148" height="14" rx="5" fill="#e6be94" stroke="#c09060" strokeWidth="3" />
      </g>

      {/* Cozy Wall Cushion (Background Right) */}
      <g>
        <rect x="612" y="238" width="130" height="108" rx="24" fill="#fed7aa" stroke={INK} strokeWidth="4" />
        <path d="M634 268 Q677 254 720 268" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M634 314 Q677 328 720 314" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      {/* Dastarkhwan Floor Mat */}
      <g>
        <path
          d="M110 385 L690 385 L748 518 L52 518 Z"
          fill="#86efac"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M138 402 L662 402 L710 500 L90 500 Z"
          fill="#dcfce7"
          stroke="#22c55e"
          strokeWidth="3.5"
          strokeDasharray="10 8"
          strokeLinejoin="round"
        />
      </g>

      {/* ===== 4-YEAR-OLD BOY (CREAM JUBBA + MINT CAP COVERING FOREHEAD HAIR) ===== */}
      <g>
        {/* Crossed Legs & Modest Cream Trousers */}
        <path
          d="M312 378 C264 378 242 406 266 426 C294 446 368 440 400 434 C432 440 506 446 534 426 C558 406 536 378 488 378 Z"
          fill="#f6ebd8"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        {/* Little Feet / Socks */}
        <ellipse cx="294" cy="424" rx="24" ry="13" fill="#ffffff" stroke={INK} strokeWidth="4" />
        <ellipse cx="506" cy="424" rx="24" ry="13" fill="#ffffff" stroke={INK} strokeWidth="4" />

        {/* Cream Modest Jubba Body */}
        <path
          d="M326 248 C326 226 360 214 400 214 C440 214 474 226 474 248 L496 392 C464 408 336 408 304 392 Z"
          fill="#fff8eb"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        {/* Subtle Gold Placket & Collar Trim on Cream Jubba */}
        <path d="M378 220 Q400 236 422 220" fill="none" stroke="#d97706" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="400" y1="229" x2="400" y2="296" stroke="#d97706" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="400" cy="248" r="3.5" fill="#d97706" />
        <circle cx="400" cy="268" r="3.5" fill="#d97706" />
        <circle cx="400" cy="286" r="3.5" fill="#d97706" />

        {/* Boy's LEFT Arm (resting politely on his lap — viewer's right) */}
        <path
          d="M466 254 C502 274 514 322 490 356 C476 374 452 368 446 352 C458 330 462 302 448 282"
          fill="#fff8eb"
          stroke={INK}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="458" cy="358" r="17" fill="#f6c7a0" stroke={INK} strokeWidth="4.5" />

        {/* Boy's RIGHT Arm (raised politely toward food/plate — viewer's left!) */}
        <path
          d="M334 254 C290 278 272 322 292 362 C304 384 334 386 352 370 C340 344 334 316 350 286"
          fill="#fff8eb"
          stroke={INK}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right Hand holding a small piece of flatbread / reaching cleanly to plate */}
        <g transform="translate(342 372)">
          <ellipse cx="0" cy="0" rx="20" ry="15" fill="#f6c7a0" stroke={INK} strokeWidth="4.5" />
          <ellipse cx="14" cy="-6" rx="10" ry="7" fill="#fde68a" stroke={INK} strokeWidth="3.5" />
        </g>

        {/* Neck */}
        <rect x="382" y="196" width="36" height="26" rx="12" fill="#f6c7a0" stroke={INK} strokeWidth="4.5" />

        {/* Ears */}
        <circle cx="322" cy="148" r="16" fill="#f6c7a0" stroke={INK} strokeWidth="4.5" />
        <circle cx="478" cy="148" r="16" fill="#f6c7a0" stroke={INK} strokeWidth="4.5" />

        {/* Round Friendly Face */}
        <circle cx="400" cy="142" r="76" fill="#f6c7a0" stroke={INK} strokeWidth="5" />

        {/* Side hair peeking ONLY at temples (forehead hair fully covered by cap) */}
        <path d="M324 128 Q326 112 336 114 L334 134 Z" fill="#4a3123" />
        <path d="M476 128 Q474 112 464 114 L466 134 Z" fill="#4a3123" />

        {/* Mint-Green Knit Prayer Cap (Kufi) covering forehead cleanly */}
        <path
          d="M322 120 C320 68 354 44 400 44 C446 44 480 68 478 120 Q400 106 322 120 Z"
          fill="#6ee7b7"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        {/* Subtle Knit Band Pattern on Cap */}
        <path d="M326 106 Q400 94 474 106" fill="none" stroke="#10b981" strokeWidth="4" strokeDasharray="8 6" />
        <path d="M342 84 Q400 74 458 84" fill="none" stroke="#34d399" strokeWidth="3" />

        {/* Soft Happy Eyebrows */}
        <path d="M352 126 Q366 118 380 126" fill="none" stroke="#4a3123" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M420 126 Q434 118 448 126" fill="none" stroke="#4a3123" strokeWidth="4.5" strokeLinecap="round" />

        {/* Big Warm Brown Eyes with Catchlights */}
        <circle cx="366" cy="146" r="11.5" fill="#3b2316" />
        <circle cx="362" cy="142" r="4" fill="#ffffff" />
        <circle cx="434" cy="146" r="11.5" fill="#3b2316" />
        <circle cx="430" cy="142" r="4" fill="#ffffff" />

        {/* Rosy Cheeks */}
        <ellipse cx="344" cy="166" rx="13" ry="8" fill="#fca5a5" opacity="0.65" />
        <ellipse cx="456" cy="166" rx="13" ry="8" fill="#fca5a5" opacity="0.65" />

        {/* Cute Small Nose & Big Joyful Smile */}
        <path d="M396 158 Q400 163 404 158" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        <path
          d="M374 176 Q400 202 426 176"
          fill="none"
          stroke={INK}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>

      {/* ===== FOOD PLATE & WATER CUP ON DASTARKHWAN ===== */}
      <g>
        {/* Main Plate */}
        <ellipse cx="385" cy="456" rx="108" ry="38" fill="#ffffff" stroke={INK} strokeWidth="5" />
        <ellipse cx="385" cy="454" rx="82" ry="26" fill="#fffbeb" stroke="#fbbf24" strokeWidth="3" />

        {/* Warm Flatbread (Roti) */}
        <ellipse cx="352" cy="452" rx="38" ry="18" fill="#fde68a" stroke={INK} strokeWidth="3.5" />
        <circle cx="342" cy="448" r="3" fill="#d97706" />
        <circle cx="362" cy="456" r="2.5" fill="#d97706" />

        {/* Red Apple & Dates on Plate */}
        <circle cx="418" cy="444" r="20" fill="#ef4444" stroke={INK} strokeWidth="4" />
        <path d="M418 424 Q422 414 428 412" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="430" cy="420" rx="8" ry="4" fill="#22c55e" stroke={INK} strokeWidth="2.5" />
        <ellipse cx="394" cy="462" rx="12" ry="7" fill="#92400e" stroke={INK} strokeWidth="3" />
        <ellipse cx="414" cy="466" rx="11" ry="6.5" fill="#78350f" stroke={INK} strokeWidth="3" />

        {/* Blue Cup of Water */}
        <g transform="translate(556 410)">
          <path d="M-24 0 L24 0 L18 54 L-18 54 Z" fill="#60a5fa" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <ellipse cx="0" cy="0" rx="24" ry="8" fill="#bfdbfe" stroke={INK} strokeWidth="4" />
          <path d="M22 12 C38 12 38 38 19 38" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        </g>

        {/* Small Bowl of Fruit (Left) */}
        <g transform="translate(222 430)">
          <path d="M-36 0 Q0 42 36 0 Z" fill="#fb923c" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <circle cx="-12" cy="-6" r="11" fill="#fde047" stroke={INK} strokeWidth="3.5" />
          <circle cx="10" cy="-8" r="12" fill="#4ade80" stroke={INK} strokeWidth="3.5" />
          <circle cx="0" cy="-14" r="10" fill="#f87171" stroke={INK} strokeWidth="3.5" />
        </g>
      </g>

      {/* Little Warm Sparkles around Boy (Storybook Joy Cue) */}
      <g fill="#f59e0b">
        <path d="M276 114 L281 126 L293 131 L281 136 L276 148 L271 136 L259 131 L271 126 Z" />
        <path d="M532 104 L536 113 L545 117 L536 121 L532 130 L528 121 L519 117 L528 113 Z" />
      </g>
    </svg>
  );
};
