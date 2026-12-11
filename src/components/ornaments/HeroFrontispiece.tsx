import React from 'react';

/**
 * Open Celestial-Botanical Hero Ornaments
 * Renders only fine brass engravings (gothic arch, crescent moons, central star,
 * night stars, and botanical foliage) directly over the midnight blue background,
 * without any rectangular double border.
 */
export function HeroFrontispiece({children}: {children: React.ReactNode}) {
  return (
    <div className="relative mx-auto max-w-6xl px-4 sm:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28">
      {/* Gothic Archway, Botanical Boughs & Celestial Brass Engravings */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1200 720"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M46 690V270C46 130 220 42 600 22C980 42 1154 130 1154 270V690"
          stroke="#C8A252"
          strokeOpacity="0.34"
          strokeWidth="1.2"
        />
        <path
          d="M64 680V278C64 148 232 62 600 42C968 62 1136 148 1136 278V680"
          stroke="#DFC07A"
          strokeOpacity="0.18"
          strokeWidth="0.85"
          strokeDasharray="4 4"
        />

        {/* Left botanical climbing bough */}
        <g stroke="#C8A252" strokeOpacity="0.36" strokeWidth="1.15" strokeLinecap="round">
          <path d="M46 580C76 520 58 450 92 382C118 330 88 260 124 196C150 150 202 112 268 84" />
          <path d="M92 382C122 365 138 342 146 318" strokeOpacity="0.28" />
          <path d="M74 468C104 462 122 444 132 426" strokeOpacity="0.28" />
          <path d="M124 196C156 196 184 182 204 162" strokeOpacity="0.3" />
          <path d="M76 510C96 502 106 490 112 478C96 486 84 494 76 510Z" fill="#1B3B2B" fillOpacity="0.45" />
          <path d="M96 364C116 348 128 332 132 316C116 328 104 342 96 364Z" fill="#1B3B2B" fillOpacity="0.45" />
          <path d="M148 168C172 162 192 148 206 134C184 140 166 150 148 168Z" fill="#4E1D2B" fillOpacity="0.4" />
          <circle cx="146" cy="314" r="7" stroke="#DFC07A" strokeOpacity="0.45" />
          <circle cx="146" cy="314" r="2.2" fill="#DFC07A" fillOpacity="0.6" />
        </g>

        {/* Right mirrored climbing bough */}
        <g stroke="#C8A252" strokeOpacity="0.36" strokeWidth="1.15" strokeLinecap="round">
          <path d="M1154 580C1124 520 1142 450 1108 382C1082 330 1112 260 1076 196C1050 150 998 112 932 84" />
          <path d="M1108 382C1078 365 1062 342 1054 318" strokeOpacity="0.28" />
          <path d="M1126 468C1096 462 1078 444 1068 426" strokeOpacity="0.28" />
          <path d="M1076 196C1044 196 1016 182 996 162" strokeOpacity="0.3" />
          <path d="M1124 510C1104 502 1094 490 1088 478C1104 486 1116 494 1124 510Z" fill="#1B3B2B" fillOpacity="0.45" />
          <path d="M1104 364C1084 348 1072 332 1068 316C1084 328 1096 342 1104 364Z" fill="#1B3B2B" fillOpacity="0.45" />
          <path d="M1052 168C1028 162 1008 148 994 134C1016 140 1034 150 1052 168Z" fill="#4E1D2B" fillOpacity="0.4" />
          <circle cx="1054" cy="314" r="7" stroke="#DFC07A" strokeOpacity="0.45" />
          <circle cx="1054" cy="314" r="2.2" fill="#DFC07A" fillOpacity="0.6" />
        </g>

        {/* Celestial Astrolabe & Crescents at Arch Apex */}
        <g transform="translate(600, 62)" stroke="#DFC07A" strokeOpacity="0.72">
          <circle cx="0" cy="0" r="26" strokeWidth="1" />
          <circle cx="0" cy="0" r="18" strokeWidth="0.65" strokeDasharray="2 3" />
          <path d="M0 -34V34M-34 0H34" strokeWidth="0.7" strokeOpacity="0.45" />
          <path d="M0 -13L3.5 -3.5L13 0L3.5 3.5L0 13L-3.5 3.5L-13 0L-3.5 -3.5L0 -13Z" fill="#DFC07A" fillOpacity="0.65" />
          <path d="M-56 -6A10 10 0 1 0 -56 12A7.5 7.5 0 1 1 -56 -6Z" fill="#C8A252" fillOpacity="0.56" stroke="none" />
          <path d="M56 -6A10 10 0 1 1 56 12A7.5 7.5 0 1 0 56 -6Z" fill="#C8A252" fillOpacity="0.56" stroke="none" />
        </g>

        {/* Engraved night-sky stars */}
        <g fill="#DFC07A" fillOpacity="0.55">
          <circle cx="164" cy="96" r="1.8" />
          <circle cx="212" cy="68" r="1.2" />
          <circle cx="315" cy="88" r="1.1" />
          <circle cx="885" cy="88" r="1.1" />
          <circle cx="1036" cy="96" r="1.8" />
          <circle cx="988" cy="68" r="1.2" />
          <circle cx="118" cy="248" r="1.5" />
          <circle cx="1082" cy="248" r="1.5" />
        </g>
      </svg>

      <div className="relative z-10 px-4 pt-12 sm:px-10 sm:pt-14">{children}</div>
    </div>
  );
}
