import React from 'react';

interface MidnightArchTransitionProps {
  /** Color of the lower surface the arch transitions into (defaults to parchment canvas #F8F5EE) */
  bottomFill?: string;
  className?: string;
}

/**
 * Sculpted curved/arched transition between midnight-blue headers and the warm parchment canvas,
 * bordered by a delicate double aged-gold fillet and a central celestial-botanical diamond.
 */
export function MidnightArchTransition({
  bottomFill = '#F8F5EE',
  className = '',
}: MidnightArchTransitionProps) {
  return (
    <div
      className={`pointer-events-none relative -mt-px w-full overflow-hidden leading-none select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 84"
        fill="none"
        preserveAspectRatio="none"
        className="block h-10 sm:h-14 lg:h-[68px] w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Sculpted parchment arch rising gently toward the center */}
        <path
          d="M0 16C260 66 510 74 720 34C930 74 1180 66 1440 16V84H0V16Z"
          fill={bottomFill}
        />

        {/* Outer fine aged-gold hairline along the sculpted curve */}
        <path
          d="M0 16C260 66 510 74 720 34C930 74 1180 66 1440 16"
          stroke="#C8A252"
          strokeWidth="1.8"
          strokeOpacity="0.88"
        />

        {/* Inner companion brass double-fillet */}
        <path
          d="M0 22C260 72 510 80 720 40C930 80 1180 72 1440 22"
          stroke="#DFC07A"
          strokeWidth="0.9"
          strokeOpacity="0.48"
        />
      </svg>

      {/* Non-stretched central golden star finial anchored at the arch apex */}
      <div className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2">
        <svg
          viewBox="0 0 40 40"
          fill="none"
          className="h-7 w-7 sm:h-8 sm:w-8 drop-shadow-[0_2px_6px_rgba(13,22,38,0.45)]"
        >
          <circle
            cx="20"
            cy="20"
            r="11"
            fill="#0D1626"
            stroke="#C8A252"
            strokeWidth="1.1"
          />
          <circle
            cx="20"
            cy="20"
            r="8"
            stroke="#DFC07A"
            strokeWidth="0.6"
            strokeDasharray="1.8 2"
            strokeOpacity="0.7"
          />
          <path
            d="M20 12.5L21.7 18.3L27.5 20L21.7 21.7L20 27.5L18.3 21.7L12.5 20L18.3 18.3L20 12.5Z"
            fill="#F2DCA2"
          />
        </svg>
      </div>
    </div>
  );
}
