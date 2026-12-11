import React from 'react';

interface EngravingProps {
  className?: string;
}

/** Genre: Crowned Open Codex & Quill-Sword */
export function GenreEngraving({className = 'w-14 h-14'}: EngravingProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="#C29A45" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="40" cy="40" r="31" stroke="#C29A45" strokeOpacity="0.25" strokeWidth="0.7" strokeDasharray="2 3" />
      {/* Crown above */}
      <path d="M27 29L24 19L33 24L40 15L47 24L56 19L53 29H27Z" stroke="#D9B96C" strokeWidth="1.25" fill="#C29A45" fillOpacity="0.14" strokeLinejoin="round" />
      {/* Open Book */}
      <path d="M40 37C33 34 24 34 18 37V58C24 55 33 55 40 58C47 55 56 55 62 58V37C56 34 47 34 40 37Z" stroke="#D9B96C" strokeWidth="1.25" fill="#176B48" fillOpacity="0.22" strokeLinejoin="round" />
      <path d="M40 37V58" stroke="#D9B96C" strokeWidth="1.1" />
      <path d="M24 43H35M24 48H34M45 43H56M46 48H56" stroke="#C29A45" strokeWidth="0.85" strokeLinecap="round" />
      {/* Vertical sword / quill spine */}
      <path d="M40 58V66M36 62H44" stroke="#D9B96C" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** Tropes: Interlocking Twin Antique Keys & Labyrinth Knot */
export function TropeEngraving({className = 'w-14 h-14'}: EngravingProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="#C29A45" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="40" cy="40" r="31" stroke="#C29A45" strokeOpacity="0.25" strokeWidth="0.7" strokeDasharray="2 3" />
      {/* Crossed Key 1 */}
      <g stroke="#D9B96C" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="26" cy="26" r="7.5" fill="#C29A45" fillOpacity="0.12" />
        <circle cx="26" cy="26" r="3.2" strokeWidth="0.8" />
        <path d="M31.5 31.5L56 56" />
        <path d="M49 49L53 45M53 53L58 48" />
      </g>
      {/* Crossed Key 2 */}
      <g stroke="#D9B96C" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="54" cy="26" r="7.5" fill="#176B48" fillOpacity="0.25" />
        <circle cx="54" cy="26" r="3.2" strokeWidth="0.8" />
        <path d="M48.5 31.5L24 56" />
        <path d="M31 49L27 45M27 53L22 48" />
      </g>
      {/* Central diamond knot */}
      <path d="M40 34L46 40L40 46L34 40L40 34Z" fill="#08291D" stroke="#D9B96C" strokeWidth="1.1" />
      <circle cx="40" cy="40" r="1.8" fill="#D9B96C" />
    </svg>
  );
}

/** Univers: Celestial Armillary Sphere & Forest Citadel */
export function UniversEngraving({className = 'w-14 h-14'}: EngravingProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="#C29A45" strokeOpacity="0.45" strokeWidth="1" />
      {/* Armillary orbital rings */}
      <ellipse cx="40" cy="40" rx="28" ry="11" transform="rotate(-24 40 40)" stroke="#C29A45" strokeOpacity="0.6" strokeWidth="0.9" />
      <ellipse cx="40" cy="40" rx="28" ry="11" transform="rotate(24 40 40)" stroke="#C29A45" strokeOpacity="0.6" strokeWidth="0.9" />
      {/* Engraved Citadel Spires */}
      <path
        d="M22 57H58M26 57V41L30 31L34 41V57M35 57V34L40 20L45 34V57M46 57V41L50 31L54 41V57"
        stroke="#D9B96C"
        strokeWidth="1.25"
        strokeLinejoin="round"
        fill="#176B48"
        fillOpacity="0.2"
      />
      {/* Crescent above central spire */}
      <path d="M42 12A4.5 4.5 0 1 0 42 20A3.4 3.4 0 1 1 42 12Z" fill="#D9B96C" />
      <circle cx="24" cy="24" r="1.4" fill="#D9B96C" />
      <circle cx="57" cy="23" r="1.4" fill="#D9B96C" />
    </svg>
  );
}

/** Ambiances: Enchanted Hanging Lantern & Moonlit Botanical Sprigs */
export function AmbianceEngraving({className = 'w-14 h-14'}: EngravingProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="#C29A45" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="40" cy="40" r="31" stroke="#C29A45" strokeOpacity="0.25" strokeWidth="0.7" strokeDasharray="2 3" />
      {/* Hanging ring & hood */}
      <circle cx="40" cy="17" r="3.5" stroke="#D9B96C" strokeWidth="1.15" />
      <path d="M31 28L40 21L49 28H31Z" stroke="#D9B96C" strokeWidth="1.25" fill="#C29A45" fillOpacity="0.18" strokeLinejoin="round" />
      {/* Lantern Glass Cage */}
      <path d="M32 28L29 50H51L48 28" stroke="#D9B96C" strokeWidth="1.25" fill="#176B48" fillOpacity="0.2" strokeLinejoin="round" />
      <path d="M40 28V50M30 50L34 56H46L50 50" stroke="#D9B96C" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M40 56V62" stroke="#D9B96C" strokeWidth="1.1" strokeLinecap="round" />
      {/* Inner starlight flame */}
      <path d="M40 32L42 37.5L47 39.5L42 41.5L40 47L38 41.5L33 39.5L38 37.5L40 32Z" fill="#D9B96C" fillOpacity="0.85" />
      {/* Radiating engraving rays */}
      <path d="M21 39H25M55 39H59M23 31L26 33M57 31L54 33M23 47L26 45M57 47L54 45" stroke="#C29A45" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}
