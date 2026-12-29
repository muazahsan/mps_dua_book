import React from 'react';
import type { BookDuaEntry } from '../schemas/book.schema';

interface ColoringArtProps {
  id: BookDuaEntry['play']['coloringId'];
  strokeColor: string;
}

/**
 * Full-shape, thick-outline (strokeWidth 5) preschool coloring SVGs.
 * Designed for 3-5-year-olds using chunky crayons — no mirror-symmetry tasks.
 */
export const ColoringArt: React.FC<ColoringArtProps> = ({ id, strokeColor }) => {
  const stroke = {
    fill: '#ffffff',
    stroke: strokeColor,
    strokeWidth: 5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  const face = (cx: number, cy: number) => (
    <g>
      <circle cx={cx - 26} cy={cy - 6} r="6" fill={strokeColor} />
      <circle cx={cx + 26} cy={cy - 6} r="6" fill={strokeColor} />
      <path
        d={`M ${cx - 22} ${cy + 16} Q ${cx} ${cy + 36} ${cx + 22} ${cy + 16}`}
        fill="none"
        stroke={strokeColor}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  );

  switch (id) {
    case 'apple':
      return (
        <svg className="coloring-svg" viewBox="0 0 400 340" role="img" aria-label="Big apple to color">
          <path d="M200 84 Q205 42 224 28" fill="none" stroke={strokeColor} strokeWidth="6" strokeLinecap="round" />
          <path d="M206 58 Q266 26 284 64 Q244 88 206 58 Z" {...stroke} />
          <path
            d="M200 94 C162 60 80 76 74 164 C68 258 134 316 184 306 C194 304 198 298 200 296 C202 298 206 304 216 306 C266 316 332 258 326 164 C320 76 238 60 200 94 Z"
            {...stroke}
          />
          {face(200, 195)}
        </svg>
      );

    case 'flower':
      return (
        <svg className="coloring-svg" viewBox="0 0 400 340" role="img" aria-label="Big smiling flower to color">
          <rect x="190" y="210" width="20" height="114" rx="8" {...stroke} />
          <path d="M190 265 Q122 235 110 278 Q154 304 190 282 Z" {...stroke} />
          <path d="M210 265 Q278 235 290 278 Q246 304 210 282 Z" {...stroke} />
          <circle cx="200" cy="68" r="44" {...stroke} />
          <circle cx="132" cy="108" r="44" {...stroke} />
          <circle cx="268" cy="108" r="44" {...stroke} />
          <circle cx="132" cy="184" r="44" {...stroke} />
          <circle cx="268" cy="184" r="44" {...stroke} />
          <circle cx="200" cy="222" r="44" {...stroke} />
          <circle cx="200" cy="146" r="56" {...stroke} />
          {face(200, 146)}
        </svg>
      );

    case 'butterfly':
      return (
        <svg className="coloring-svg" viewBox="0 0 400 340" role="img" aria-label="Big butterfly to color">
          <path d="M188 78 Q166 34 142 40" fill="none" stroke={strokeColor} strokeWidth="5" strokeLinecap="round" />
          <path d="M212 78 Q234 34 258 40" fill="none" stroke={strokeColor} strokeWidth="5" strokeLinecap="round" />
          <circle cx="140" cy="40" r="9" {...stroke} />
          <circle cx="260" cy="40" r="9" {...stroke} />
          <path d="M188 136 C96 28 24 68 62 176 C84 212 158 194 188 168 Z" {...stroke} />
          <path d="M212 136 C304 28 376 68 338 176 C316 212 242 194 212 168 Z" {...stroke} />
          <path d="M188 174 C112 186 58 248 96 288 C128 308 176 266 190 218 Z" {...stroke} />
          <path d="M212 174 C288 186 342 248 304 288 C272 308 224 266 210 218 Z" {...stroke} />
          <circle cx="106" cy="126" r="22" {...stroke} />
          <circle cx="294" cy="126" r="22" {...stroke} />
          <ellipse cx="200" cy="204" rx="20" ry="72" {...stroke} />
          <circle cx="200" cy="108" r="30" {...stroke} />
          <circle cx="188" cy="102" r="4.5" fill={strokeColor} />
          <circle cx="212" cy="102" r="4.5" fill={strokeColor} />
          <path d="M188 118 Q200 128 212 118" fill="none" stroke={strokeColor} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'book':
      return (
        <svg className="coloring-svg" viewBox="0 0 400 340" role="img" aria-label="Open book to color">
          <path d="M46 92 C46 78 58 70 76 70 Q138 70 200 94 L200 282 Q128 262 64 280 C52 282 46 274 46 262 Z" {...stroke} />
          <path d="M354 92 C354 78 342 70 324 70 Q262 70 200 94 L200 282 Q272 262 336 280 C348 282 354 274 354 262 Z" {...stroke} />
          <path d="M182 252 L218 252 L218 320 L200 302 L182 320 Z" {...stroke} />
          <path d="M68 74 C68 62 78 56 92 56 Q146 56 200 84 L200 250 Q140 232 84 248 C72 250 68 242 68 232 Z" {...stroke} />
          <path d="M332 74 C332 62 322 56 308 56 Q254 56 200 84 L200 250 Q260 232 316 248 C328 250 332 242 332 232 Z" {...stroke} />
          {face(200, 158)}
        </svg>
      );

    case 'sun': {
      const rays = Array.from({ length: 8 }, (_, k) => {
        const a = ((-90 + 45 * k) * Math.PI) / 180;
        const h = (15 * Math.PI) / 180;
        const p1 = `${(200 + 96 * Math.cos(a - h)).toFixed(1)},${(170 + 96 * Math.sin(a - h)).toFixed(1)}`;
        const p2 = `${(200 + 148 * Math.cos(a)).toFixed(1)},${(170 + 148 * Math.sin(a)).toFixed(1)}`;
        const p3 = `${(200 + 96 * Math.cos(a + h)).toFixed(1)},${(170 + 96 * Math.sin(a + h)).toFixed(1)}`;
        return <polygon key={k} points={`${p1} ${p2} ${p3}`} {...stroke} />;
      });
      return (
        <svg className="coloring-svg" viewBox="0 0 400 340" role="img" aria-label="Smiling sun to color">
          {rays}
          <circle cx="200" cy="170" r="88" {...stroke} />
          {face(200, 170)}
        </svg>
      );
    }

    case 'moon':
      return (
        <svg className="coloring-svg" viewBox="0 0 400 340" role="img" aria-label="Crescent moon and stars to color">
          <path
            d="M214 36 C112 46 66 142 104 228 C138 298 234 312 296 256 C216 264 160 208 168 130 C172 86 190 54 214 36 Z"
            {...stroke}
          />
          <polygon
            points="300,56 314,90 350,94 322,118 331,154 300,134 269,154 278,118 250,94 286,90"
            {...stroke}
          />
          <polygon
            points="324,188 333,210 357,212 339,228 345,252 324,239 303,252 309,228 291,212 315,210"
            {...stroke}
          />
          <path d="M126 164 Q138 176 150 164" fill="none" stroke={strokeColor} strokeWidth="5" strokeLinecap="round" />
          <path d="M138 198 Q156 214 176 196" fill="none" stroke={strokeColor} strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'house':
      return (
        <svg className="coloring-svg" viewBox="0 0 400 340" role="img" aria-label="Friendly house to color">
          <line x1="36" y1="308" x2="364" y2="308" stroke={strokeColor} strokeWidth="5" strokeLinecap="round" />
          <rect x="76" y="148" width="248" height="160" rx="10" {...stroke} />
          <polygon points="48,154 200,40 352,154" {...stroke} />
          <rect x="166" y="206" width="68" height="102" rx="12" {...stroke} />
          <circle cx="220" cy="260" r="5" fill={strokeColor} />
          <rect x="98" y="182" width="48" height="48" rx="8" {...stroke} />
          <line x1="122" y1="182" x2="122" y2="230" stroke={strokeColor} strokeWidth="4" />
          <line x1="98" y1="206" x2="146" y2="206" stroke={strokeColor} strokeWidth="4" />
          <rect x="254" y="182" width="48" height="48" rx="8" {...stroke} />
          <line x1="278" y1="182" x2="278" y2="230" stroke={strokeColor} strokeWidth="4" />
          <line x1="254" y1="206" x2="302" y2="206" stroke={strokeColor} strokeWidth="4" />
        </svg>
      );
  }
};
