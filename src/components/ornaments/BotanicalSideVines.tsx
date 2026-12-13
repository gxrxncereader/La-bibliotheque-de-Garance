import React from 'react';

function BotanicalVineSvg({mirrored = false}: {mirrored?: boolean}) {
  return (
    <svg
      viewBox="0 0 116 980"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-full w-full ${mirrored ? '-scale-x-100' : ''}`}
      preserveAspectRatio="xMinYMid slice"
      aria-hidden="true"
    >
      {/* Main slender climbing stem in deep sage green */}
      <path
        d="M14 -10C26 52 10 118 28 184C44 244 16 308 32 374C48 438 14 504 30 572C46 638 14 704 28 770C42 832 16 902 22 990"
        stroke="#2F5241"
        strokeOpacity="0.62"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Secondary fine aged-gold companion tendril */}
      <path
        d="M8 24C22 92 38 134 24 204C10 272 44 334 24 406C8 468 42 536 22 608C6 672 40 738 22 810C10 864 32 918 16 988"
        stroke="#B89143"
        strokeOpacity="0.48"
        strokeWidth="0.85"
        strokeLinecap="round"
      />

      {/* Upper botanical cluster (y: 40–210) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M21 76C39 66 54 68 68 56"
          stroke="#2F5241"
          strokeOpacity="0.58"
          strokeWidth="1"
        />
        <path
          d="M36 69C45 55 56 50 67 51C59 61 48 68 36 69Z"
          fill="#2F5241"
          fillOpacity="0.22"
          stroke="#2F5241"
          strokeOpacity="0.65"
          strokeWidth="0.9"
        />
        <path
          d="M25 94C40 94 52 100 60 112C46 112 34 106 25 94Z"
          fill="#3E6852"
          fillOpacity="0.18"
          stroke="#2F5241"
          strokeOpacity="0.6"
          strokeWidth="0.85"
        />
        {/* Delicate aged-gold 5-petal wildflower */}
        <g transform="translate(69 55)">
          <circle cx="0" cy="-4.5" r="2.6" stroke="#C8A252" strokeOpacity="0.78" strokeWidth="0.8" fill="#DFC07A" fillOpacity="0.22" />
          <circle cx="4.3" cy="-1.4" r="2.6" stroke="#C8A252" strokeOpacity="0.78" strokeWidth="0.8" fill="#DFC07A" fillOpacity="0.22" />
          <circle cx="2.7" cy="3.6" r="2.6" stroke="#C8A252" strokeOpacity="0.78" strokeWidth="0.8" fill="#DFC07A" fillOpacity="0.22" />
          <circle cx="-2.7" cy="3.6" r="2.6" stroke="#C8A252" strokeOpacity="0.78" strokeWidth="0.8" fill="#DFC07A" fillOpacity="0.22" />
          <circle cx="-4.3" cy="-1.4" r="2.6" stroke="#C8A252" strokeOpacity="0.78" strokeWidth="0.8" fill="#DFC07A" fillOpacity="0.22" />
          <circle cx="0" cy="0" r="1.7" fill="#C8A252" fillOpacity="0.85" />
        </g>

        <path
          d="M28 164C46 154 62 158 76 146"
          stroke="#B89143"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
        <path
          d="M44 157C52 142 64 136 74 138C67 149 56 156 44 157Z"
          fill="#2F5241"
          fillOpacity="0.16"
          stroke="#2F5241"
          strokeOpacity="0.55"
          strokeWidth="0.85"
        />
        <path
          d="M32 186C48 188 58 198 64 210C50 208 38 199 32 186Z"
          fill="#2F5241"
          fillOpacity="0.22"
          stroke="#2F5241"
          strokeOpacity="0.62"
          strokeWidth="0.85"
        />
        <circle cx="78" cy="145" r="2.2" fill="#C8A252" fillOpacity="0.72" />
        <circle cx="62" cy="176" r="1.6" fill="#C8A252" fillOpacity="0.55" />
      </g>

      {/* Mid-upper cluster (y: 250–440) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M27 268C45 256 64 260 80 248"
          stroke="#2F5241"
          strokeOpacity="0.58"
          strokeWidth="1"
        />
        <path
          d="M40 261C48 245 60 239 72 241C63 252 53 260 40 261Z"
          fill="#2F5241"
          fillOpacity="0.2"
          stroke="#2F5241"
          strokeOpacity="0.64"
          strokeWidth="0.9"
        />
        <path
          d="M46 263C59 266 70 274 76 286C62 284 52 275 46 263Z"
          fill="#3E6852"
          fillOpacity="0.16"
          stroke="#2F5241"
          strokeOpacity="0.58"
          strokeWidth="0.85"
        />
        {/* Golden bud & curl */}
        <path
          d="M80 248C86 243 88 236 82 232C77 229 73 234 76 239"
          stroke="#B89143"
          strokeOpacity="0.6"
          strokeWidth="0.85"
        />
        <circle cx="80" cy="248" r="2.4" fill="#DFC07A" fillOpacity="0.65" stroke="#B89143" strokeWidth="0.75" />

        <path
          d="M28 352C44 342 58 344 70 332"
          stroke="#2F5241"
          strokeOpacity="0.55"
          strokeWidth="0.95"
        />
        <path
          d="M36 346C46 333 56 329 66 330C58 339 48 346 36 346Z"
          fill="#2F5241"
          fillOpacity="0.2"
          stroke="#2F5241"
          strokeOpacity="0.6"
          strokeWidth="0.85"
        />
        <path
          d="M33 380C50 382 62 392 70 406C54 403 42 394 33 380Z"
          fill="#2F5241"
          fillOpacity="0.22"
          stroke="#2F5241"
          strokeOpacity="0.62"
          strokeWidth="0.9"
        />
        {/* Tiny golden 4-petal star blossom */}
        <g transform="translate(73 330)">
          <path
            d="M0 -6L1.7 -1.7L6 0L1.7 1.7L0 6L-1.7 1.7L-6 0L-1.7 -1.7L0 -6Z"
            fill="#DFC07A"
            fillOpacity="0.34"
            stroke="#C8A252"
            strokeOpacity="0.82"
            strokeWidth="0.8"
          />
          <circle cx="0" cy="0" r="1.4" fill="#B89143" />
        </g>
        <circle cx="52" cy="414" r="1.7" fill="#C8A252" fillOpacity="0.6" />
      </g>

      {/* Mid-lower cluster (y: 470–690) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M24 494C44 480 62 484 78 470"
          stroke="#2F5241"
          strokeOpacity="0.58"
          strokeWidth="1"
        />
        <path
          d="M39 485C49 471 61 466 72 468C63 478 52 485 39 485Z"
          fill="#2F5241"
          fillOpacity="0.21"
          stroke="#2F5241"
          strokeOpacity="0.64"
          strokeWidth="0.9"
        />
        <path
          d="M44 489C58 492 68 502 74 514C60 512 50 503 44 489Z"
          fill="#3E6852"
          fillOpacity="0.17"
          stroke="#2F5241"
          strokeOpacity="0.58"
          strokeWidth="0.85"
        />
        {/* Aged-gold blossom */}
        <g transform="translate(79 469)">
          <circle cx="0" cy="-4.2" r="2.4" stroke="#C8A252" strokeOpacity="0.76" strokeWidth="0.8" fill="#DFC07A" fillOpacity="0.2" />
          <circle cx="4" cy="-1.3" r="2.4" stroke="#C8A252" strokeOpacity="0.76" strokeWidth="0.8" fill="#DFC07A" fillOpacity="0.2" />
          <circle cx="2.5" cy="3.4" r="2.4" stroke="#C8A252" strokeOpacity="0.76" strokeWidth="0.8" fill="#DFC07A" fillOpacity="0.2" />
          <circle cx="-2.5" cy="3.4" r="2.4" stroke="#C8A252" strokeOpacity="0.76" strokeWidth="0.8" fill="#DFC07A" fillOpacity="0.2" />
          <circle cx="-4" cy="-1.3" r="2.4" stroke="#C8A252" strokeOpacity="0.76" strokeWidth="0.8" fill="#DFC07A" fillOpacity="0.2" />
          <circle cx="0" cy="0" r="1.6" fill="#C8A252" fillOpacity="0.85" />
        </g>

        <path
          d="M30 578C48 568 62 572 74 560"
          stroke="#B89143"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
        <path
          d="M42 572C50 558 61 553 71 555C63 565 53 571 42 572Z"
          fill="#2F5241"
          fillOpacity="0.18"
          stroke="#2F5241"
          strokeOpacity="0.58"
          strokeWidth="0.85"
        />
        <path
          d="M27 616C45 618 57 628 65 642C50 640 37 630 27 616Z"
          fill="#2F5241"
          fillOpacity="0.22"
          stroke="#2F5241"
          strokeOpacity="0.62"
          strokeWidth="0.85"
        />
        <circle cx="76" cy="559" r="2.1" fill="#C8A252" fillOpacity="0.7" />
        <circle cx="58" cy="596" r="1.5" fill="#B89143" fillOpacity="0.55" />
      </g>

      {/* Lower botanical cluster (y: 700–940) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M23 726C42 714 60 718 76 704"
          stroke="#2F5241"
          strokeOpacity="0.58"
          strokeWidth="1"
        />
        <path
          d="M38 718C47 704 59 698 70 700C61 711 51 717 38 718Z"
          fill="#2F5241"
          fillOpacity="0.2"
          stroke="#2F5241"
          strokeOpacity="0.64"
          strokeWidth="0.9"
        />
        <path
          d="M44 722C57 725 68 734 74 746C60 744 50 735 44 722Z"
          fill="#3E6852"
          fillOpacity="0.16"
          stroke="#2F5241"
          strokeOpacity="0.58"
          strokeWidth="0.85"
        />
        <g transform="translate(78 703)">
          <path
            d="M0 -5.5L1.5 -1.5L5.5 0L1.5 1.5L0 5.5L-1.5 1.5L-5.5 0L-1.5 -1.5L0 -5.5Z"
            fill="#DFC07A"
            fillOpacity="0.32"
            stroke="#C8A252"
            strokeOpacity="0.8"
            strokeWidth="0.8"
          />
          <circle cx="0" cy="0" r="1.4" fill="#B89143" />
        </g>

        <path
          d="M29 824C46 814 60 818 72 806"
          stroke="#2F5241"
          strokeOpacity="0.55"
          strokeWidth="0.95"
        />
        <path
          d="M38 818C47 805 57 800 68 802C60 811 50 818 38 818Z"
          fill="#2F5241"
          fillOpacity="0.2"
          stroke="#2F5241"
          strokeOpacity="0.6"
          strokeWidth="0.85"
        />
        <path
          d="M25 866C42 868 54 878 62 892C47 890 35 880 25 866Z"
          fill="#2F5241"
          fillOpacity="0.22"
          stroke="#2F5241"
          strokeOpacity="0.62"
          strokeWidth="0.85"
        />
        <path
          d="M72 806C78 801 79 794 74 791C69 788 65 793 68 797"
          stroke="#B89143"
          strokeOpacity="0.58"
          strokeWidth="0.8"
        />
        <circle cx="72" cy="806" r="2.2" fill="#DFC07A" fillOpacity="0.68" stroke="#B89143" strokeWidth="0.7" />
        {/* Subtle golden fairy firefly motes nestled along the vine */}
        <g className="vine-sparkle">
          <path d="M56 122L57.5 126.5L62 128L57.5 129.5L56 134L54.5 129.5L50 128L54.5 126.5L56 122Z" fill="#F2DCA2" fillOpacity="0.82" />
          <path d="M62 296L63.3 300L67.3 301.3L63.3 302.6L62 306.6L60.7 302.6L56.7 301.3L60.7 300L62 296Z" fill="#F2DCA2" fillOpacity="0.82" />
          <path d="M52 528L53.5 532.5L58 534L53.5 535.5L52 540L50.5 535.5L46 534L50.5 532.5L52 528Z" fill="#F2DCA2" fillOpacity="0.82" />
          <path d="M64 768L65.4 772.2L69.6 773.6L65.4 775L64 779.2L62.6 775L58.4 773.6L62.6 772.2L64 768Z" fill="#F2DCA2" fillOpacity="0.82" />
          <circle cx="78" cy="145" r="2.6" fill="#F2DCA2" fillOpacity="0.72" />
          <circle cx="73" cy="330" r="2.6" fill="#F2DCA2" fillOpacity="0.72" />
          <circle cx="79" cy="469" r="2.6" fill="#F2DCA2" fillOpacity="0.72" />
          <circle cx="78" cy="703" r="2.6" fill="#F2DCA2" fillOpacity="0.72" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Delicate deep-sage & aged-gold botanical vines framing the left and right viewport
 * margins on large screens (hidden on mobile/tablet to preserve full content breathing room).
 */
export function BotanicalSideVines() {
  return (
    <>
      <div
        aria-hidden="true"
        className="botanical-vine-wrap botanical-vine-mask pointer-events-none fixed left-0 top-16 bottom-0 z-30 hidden xl:block w-[52px] min-[1400px]:w-[84px] 2xl:w-[112px] opacity-45 min-[1400px]:opacity-70 2xl:opacity-80 select-none"
      >
        <BotanicalVineSvg />
      </div>
      <div
        aria-hidden="true"
        className="botanical-vine-wrap botanical-vine-mask pointer-events-none fixed right-0 top-16 bottom-0 z-30 hidden xl:block w-[52px] min-[1400px]:w-[84px] 2xl:w-[112px] opacity-45 min-[1400px]:opacity-70 2xl:opacity-80 select-none"
      >
        <BotanicalVineSvg mirrored />
      </div>
    </>
  );
}
