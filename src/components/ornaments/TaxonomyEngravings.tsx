import React from 'react';

interface EngravingProps {
  className?: string;
}

/** Genre: Crowned Open Codex & Quill-Sword (Burgundy & Brass) */
export function GenreEngraving({className = 'w-14 h-14'}: EngravingProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="#C8A252" strokeOpacity="0.65" strokeWidth="1" />
      <circle cx="40" cy="40" r="31" stroke="#4E1D2B" strokeOpacity="0.28" strokeWidth="0.7" strokeDasharray="2 3" />
      <path d="M27 29L24 19L33 24L40 15L47 24L56 19L53 29H27Z" stroke="#4E1D2B" strokeWidth="1.25" fill="#C8A252" fillOpacity="0.22" strokeLinejoin="round" />
      <path d="M40 37C33 34 24 34 18 37V58C24 55 33 55 40 58C47 55 56 55 62 58V37C56 34 47 34 40 37Z" stroke="#152238" strokeWidth="1.25" fill="#4E1D2B" fillOpacity="0.1" strokeLinejoin="round" />
      <path d="M40 37V58" stroke="#152238" strokeWidth="1.1" />
      <path d="M24 43H35M24 48H34M45 43H56M46 48H56" stroke="#9E7D38" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M40 58V66M36 62H44" stroke="#4E1D2B" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** Tropes: Interlocking Twin Antique Keys & Labyrinth Knot (Midnight & Brass) */
export function TropeEngraving({className = 'w-14 h-14'}: EngravingProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="#C8A252" strokeOpacity="0.65" strokeWidth="1" />
      <circle cx="40" cy="40" r="31" stroke="#152238" strokeOpacity="0.28" strokeWidth="0.7" strokeDasharray="2 3" />
      <g stroke="#152238" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="26" cy="26" r="7.5" fill="#C8A252" fillOpacity="0.18" />
        <circle cx="26" cy="26" r="3.2" strokeWidth="0.8" />
        <path d="M31.5 31.5L56 56" />
        <path d="M49 49L53 45M53 53L58 48" />
      </g>
      <g stroke="#1B3B2B" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="54" cy="26" r="7.5" fill="#1B3B2B" fillOpacity="0.12" />
        <circle cx="54" cy="26" r="3.2" strokeWidth="0.8" />
        <path d="M48.5 31.5L24 56" />
        <path d="M31 49L27 45M27 53L22 48" />
      </g>
      <path d="M40 34L46 40L40 46L34 40L40 34Z" fill="#F8F5EE" stroke="#9E7D38" strokeWidth="1.15" />
      <circle cx="40" cy="40" r="1.9" fill="#4E1D2B" />
    </svg>
  );
}

/** Univers: Celestial Armillary Sphere & Citadel (Forest & Midnight) */
export function UniversEngraving({className = 'w-14 h-14'}: EngravingProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="#C8A252" strokeOpacity="0.65" strokeWidth="1" />
      <ellipse cx="40" cy="40" rx="28" ry="11" transform="rotate(-24 40 40)" stroke="#9E7D38" strokeOpacity="0.65" strokeWidth="0.95" />
      <ellipse cx="40" cy="40" rx="28" ry="11" transform="rotate(24 40 40)" stroke="#9E7D38" strokeOpacity="0.65" strokeWidth="0.95" />
      <path
        d="M22 57H58M26 57V41L30 31L34 41V57M35 57V34L40 20L45 34V57M46 57V41L50 31L54 41V57"
        stroke="#1B3B2B"
        strokeWidth="1.25"
        strokeLinejoin="round"
        fill="#1B3B2B"
        fillOpacity="0.12"
      />
      <path d="M42 12A4.5 4.5 0 1 0 42 20A3.4 3.4 0 1 1 42 12Z" fill="#9E7D38" />
      <circle cx="24" cy="24" r="1.4" fill="#152238" />
      <circle cx="57" cy="23" r="1.4" fill="#152238" />
    </svg>
  );
}

/** Ambiances: Enchanted Hanging Lantern (Burgundy, Midnight & Brass) */
export function AmbianceEngraving({className = 'w-14 h-14'}: EngravingProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="#C8A252" strokeOpacity="0.65" strokeWidth="1" />
      <circle cx="40" cy="40" r="31" stroke="#4E1D2B" strokeOpacity="0.25" strokeWidth="0.7" strokeDasharray="2 3" />
      <circle cx="40" cy="17" r="3.5" stroke="#152238" strokeWidth="1.15" />
      <path d="M31 28L40 21L49 28H31Z" stroke="#152238" strokeWidth="1.25" fill="#4E1D2B" fillOpacity="0.16" strokeLinejoin="round" />
      <path d="M32 28L29 50H51L48 28" stroke="#152238" strokeWidth="1.25" fill="#C8A252" fillOpacity="0.14" strokeLinejoin="round" />
      <path d="M40 28V50M30 50L34 56H46L50 50" stroke="#152238" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M40 56V62" stroke="#152238" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M40 32L42 37.5L47 39.5L42 41.5L40 47L38 41.5L33 39.5L38 37.5L40 32Z" fill="#9E7D38" />
      <path d="M21 39H25M55 39H59M23 31L26 33M57 31L54 33M23 47L26 45M57 47L54 45" stroke="#9E7D38" strokeWidth="0.95" strokeLinecap="round" />
    </svg>
  );
}

/** Créatures: Winged Heraldic Dragon & Crescent Moon (Burgundy, Forest & Brass) */
export function CreatureEngraving({className = 'w-14 h-14'}: EngravingProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="#C8A252" strokeOpacity="0.65" strokeWidth="1" />
      <circle cx="40" cy="40" r="31" stroke="#1B3B2B" strokeOpacity="0.28" strokeWidth="0.7" strokeDasharray="2 3" />
      <path
        d="M17 39C24 25 34 22 40 31C46 22 56 25 63 39C55 37 49 41 46 48C43 41 37 41 34 48C31 41 25 37 17 39Z"
        stroke="#4E1D2B"
        strokeWidth="1.25"
        fill="#4E1D2B"
        fillOpacity="0.14"
        strokeLinejoin="round"
      />
      <path
        d="M40 20V60M35 53L40 61L45 53"
        stroke="#152238"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M42 12A4.2 4.2 0 1 0 42 19.5A3.2 3.2 0 1 1 42 12Z" fill="#9E7D38" />
      <circle cx="40" cy="34" r="2.6" fill="#C8A252" />
    </svg>
  );
}

/** Géographie: Antique Compass Rose & Celestial Globe (Sage Forest, Midnight & Aged Gold) */
export function GeographieEngraving({className = 'w-14 h-14'}: EngravingProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="36" stroke="#C8A252" strokeOpacity="0.65" strokeWidth="1" />
      <circle cx="40" cy="40" r="31" stroke="#1B3B2B" strokeOpacity="0.28" strokeWidth="0.7" strokeDasharray="2 3" />
      {/* Delicate latitude/longitude arcs */}
      <circle cx="40" cy="40" r="22" stroke="#152238" strokeOpacity="0.45" strokeWidth="1" fill="#1B3B2B" fillOpacity="0.08" />
      <ellipse cx="40" cy="40" rx="11" ry="22" stroke="#9E7D38" strokeOpacity="0.55" strokeWidth="0.8" />
      <path d="M18 40H62M21 31C28 34 52 34 59 31M21 49C28 46 52 46 59 49" stroke="#9E7D38" strokeOpacity="0.5" strokeWidth="0.75" />
      {/* Cardinal compass star */}
      <path
        d="M40 13L43.5 36.5L67 40L43.5 43.5L40 67L36.5 43.5L13 40L36.5 36.5L40 13Z"
        stroke="#152238"
        strokeWidth="1.15"
        fill="#C8A252"
        fillOpacity="0.28"
        strokeLinejoin="round"
      />
      <path
        d="M27 27L38 38M53 27L42 38M27 53L38 42M53 53L42 42"
        stroke="#4E1D2B"
        strokeOpacity="0.65"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <circle cx="40" cy="40" r="2.8" fill="#1B3B2B" stroke="#DFC07A" strokeWidth="0.9" />
    </svg>
  );
}


