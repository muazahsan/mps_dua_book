import React from 'react';
import type { RichUrduSegment } from '../schemas/dua.schema';

interface RichUrduTextProps {
  segments: RichUrduSegment[];
  className?: string;
}

/**
 * Renders Urdu text with embedded Quranic Arabic spans (`lang="ar"`).
 * Ensures any Arabic dua quoted inside an Urdu sentence uses the locked
 * Quranic Arabic font and pure Arabic Unicode, while surrounding Urdu prose
 * uses Urdu Nastaleeq.
 */
export const RichUrduText: React.FC<RichUrduTextProps> = ({ segments, className }) => {
  return (
    <span className={className ? `font-urdu ${className}` : 'font-urdu'} dir="rtl" lang="ur">
      {segments.map((seg, idx) =>
        seg.type === 'ar' ? (
          <span key={idx} className="font-arabic-inline" lang="ar" dir="rtl">
            {seg.text}
          </span>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </span>
  );
};
