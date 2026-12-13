import React, {useId} from 'react';

interface WaxSealBadgeProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Sceau de cire bordeaux et or en forme de cœur, estampillé « Coup de cœur de Garance ».
 * Se pose élégamment sur le coin d'une couverture ou d'une notice d'ouvrage.
 */
export function WaxSealBadge({size = 'md', className = ''}: WaxSealBadgeProps) {
  const uid = useId();
  const dimensions =
    size === 'lg'
      ? 'w-20 h-20 sm:w-24 sm:h-24'
      : size === 'sm'
        ? 'w-12 h-12'
        : 'w-16 h-16 sm:w-[70px] sm:h-[70px]';

  return (
    <div
      className={`pointer-events-none select-none drop-shadow-[0_6px_12px_rgba(32,9,16,0.48)] ${dimensions} ${className}`}
      role="img"
      aria-label="Coup de cœur de Garance"
      title="Coup de cœur de Garance"
    >
      <svg
        viewBox="0 0 112 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <radialGradient id={`${uid}-wax`} cx="36%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#942C46" />
            <stop offset="48%" stopColor="#5D1C2E" />
            <stop offset="86%" stopColor="#3B0F1C" />
            <stop offset="100%" stopColor="#280912" />
          </radialGradient>
          <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5E1A8" />
            <stop offset="50%" stopColor="#D7B25E" />
            <stop offset="100%" stopColor="#A67E32" />
          </linearGradient>
          <radialGradient id={`${uid}-sheen`} cx="30%" cy="22%" r="48%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Organic melted burgundy wax heart rim */}
        <path
          d="M56 101C52.5 98.5 40 90 29 80C15 67 6 53 7 37.5C8 22 19.5 11.5 34 11.5C43.5 11.5 51 16.2 56 23.2C61 16.2 68.5 11.5 78 11.5C92.5 11.5 104 22 105 37.5C106 53 97 67 83 80C72 90 59.5 98.5 56 101Z"
          fill={`url(#${uid}-wax)`}
          stroke={`url(#${uid}-gold)`}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        {/* Irregular hand-pressed wax bevel ridge */}
        <path
          d="M56 94.5C47 88 21.5 68 15 49C10.8 36.5 15.8 20.5 32.5 18C42.5 16.5 51.2 22.8 56 30.2C60.8 22.8 69.5 16.5 79.5 18C96.2 20.5 101.2 36.5 97 49C90.5 68 65 88 56 94.5Z"
          fill="#4A1524"
          fillOpacity="0.58"
          stroke={`url(#${uid}-gold)`}
          strokeWidth="1.2"
          strokeOpacity="0.88"
        />

        {/* Subtle inner dotted gold filigree */}
        <path
          d="M56 89C48 83 25.5 64.5 19.8 48C16.2 37.5 20.4 24.5 34 22.5C43 21.2 51 27 56 34.5C61 27 69 21.2 78 22.5C91.6 24.5 95.8 37.5 92.2 48C86.5 64.5 64 83 56 89Z"
          stroke="#DFC07A"
          strokeWidth="0.7"
          strokeDasharray="2 2.4"
          strokeOpacity="0.72"
        />

        {/* Soft specular wax light */}
        <ellipse cx="36" cy="30" rx="16" ry="10" transform="rotate(-18 36 30)" fill={`url(#${uid}-sheen)`} />

        {/* Small embossed golden star above lettering */}
        <path
          d="M56 34.5L57.1 37.6L60.2 38.7L57.1 39.8L56 42.9L54.9 39.8L51.8 38.7L54.9 37.6L56 34.5Z"
          fill="#F2DCA2"
        />

        {/* Stamped golden typography — centered comfortably inside the dotted filigree */}
        <text
          x="56"
          y="50.5"
          textAnchor="middle"
          fill="#F5E1A8"
          fontSize="6.4"
          fontWeight="700"
          letterSpacing="0.45"
          style={{fontFamily: '"Playfair Display", Georgia, serif'}}
        >
          COUP DE CŒUR
        </text>
        <line
          x1="39"
          y1="54.8"
          x2="73"
          y2="54.8"
          stroke="#DFC07A"
          strokeWidth="0.65"
          strokeOpacity="0.78"
        />
        <text
          x="56"
          y="64.5"
          textAnchor="middle"
          fill="#F2DCA2"
          fontSize="7.4"
          fontStyle="italic"
          letterSpacing="0.15"
          style={{fontFamily: '"Playfair Display", Georgia, serif'}}
        >
          de Garance
        </text>

        {/* Bottom tiny golden wax pearl */}
        <circle cx="56" cy="73.5" r="1.4" fill="#DFC07A" />
      </svg>
    </div>
  );
}

export const CoupDeCoeurBadge = WaxSealBadge;

/**
 * Miniature burgundy & gold heart seal icon for filter buttons and editorial headings.
 */
export function WaxSealHeartIcon({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 21.2C10.5 20.1 3.5 14.9 3.5 9.1C3.5 5.8 6.1 3.5 9.1 3.5C10.9 3.5 12 4.5 12 5.7C12 4.5 13.1 3.5 14.9 3.5C17.9 3.5 20.5 5.8 20.5 9.1C20.5 14.9 13.5 20.1 12 21.2Z"
        fill="#6E2236"
        stroke="#DFC07A"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M12 8.2L12.7 10.3L14.8 11L12.7 11.7L12 13.8L11.3 11.7L9.2 11L11.3 10.3L12 8.2Z"
        fill="#F2DCA2"
      />
    </svg>
  );
}
