import React from 'react';

interface TwinkleSpec {
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  star?: boolean;
}

const HERO_TWINKLES: readonly TwinkleSpec[] = [
  {left: '7%', top: '18%', size: 10, delay: '0s', duration: '4.6s', star: true},
  {left: '14%', top: '42%', size: 4, delay: '1.2s', duration: '5.4s'},
  {left: '19%', top: '76%', size: 8, delay: '2.1s', duration: '4.9s', star: true},
  {left: '24%', top: '22%', size: 3.5, delay: '0.6s', duration: '6.2s'},
  {left: '31%', top: '12%', size: 9, delay: '2.8s', duration: '5.1s', star: true},
  {left: '11%', top: '64%', size: 3.5, delay: '3.3s', duration: '4.4s'},
  {left: '37%', top: '84%', size: 4, delay: '1.7s', duration: '5.8s'},
  {left: '44%', top: '10%', size: 3.5, delay: '0.4s', duration: '4.7s'},
  {left: '58%', top: '11%', size: 8, delay: '2.4s', duration: '5.3s', star: true},
  {left: '66%', top: '86%', size: 4, delay: '0.9s', duration: '6.0s'},
  {left: '71%', top: '16%', size: 3.5, delay: '3.1s', duration: '4.5s'},
  {left: '78%', top: '26%', size: 10, delay: '1.5s', duration: '5.2s', star: true},
  {left: '83%', top: '74%', size: 8, delay: '0.3s', duration: '4.8s', star: true},
  {left: '87%', top: '44%', size: 4, delay: '2.6s', duration: '5.6s'},
  {left: '92%', top: '20%', size: 9, delay: '1.1s', duration: '4.3s', star: true},
  {left: '90%', top: '64%', size: 3.5, delay: '3.6s', duration: '6.1s'},
  {left: '27%', top: '58%', size: 3, delay: '2.0s', duration: '5.0s'},
  {left: '73%', top: '56%', size: 3, delay: '0.8s', duration: '5.5s'},
];

/**
 * Refined Editorial-Botanical Hero Composition
 * Pairs delicate golden twinkle lights, crisp non-stretched corner botanical boughs,
 * and an open editorial serif crest with golden filigrees and fine foliage sprigs.
 */
export function HeroFrontispiece({children}: {children: React.ReactNode}) {
  return (
    <div className="relative mx-auto max-w-6xl px-4 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
      {/* Soft Golden Twinkle Lights (CSS compositor-only opacity & scale) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {HERO_TWINKLES.map((pt, idx) => (
          <span
            key={idx}
            className="absolute inline-flex items-center justify-center"
            style={{left: pt.left, top: pt.top}}
          >
            {/* Subtle warm golden glow halo */}
            <span
              className="fairy-halo absolute rounded-full bg-[#DFC07A]/35 blur-[3px]"
              style={{
                width: `${pt.size * 2.1}px`,
                height: `${pt.size * 2.1}px`,
                animationDelay: pt.delay,
                animationDuration: pt.duration,
              }}
            />
            {pt.star ? (
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="fairy-twinkle relative"
                style={{
                  width: `${pt.size}px`,
                  height: `${pt.size}px`,
                  animationDelay: pt.delay,
                  animationDuration: pt.duration,
                }}
              >
                <path
                  d="M8 0.5L9.4 6.6L15.5 8L9.4 9.4L8 15.5L6.6 9.4L0.5 8L6.6 6.6L8 0.5Z"
                  fill="#F2DCA2"
                />
              </svg>
            ) : (
              <span
                className="fairy-twinkle relative block rounded-full bg-[#F2DCA2]"
                style={{
                  width: `${pt.size}px`,
                  height: `${pt.size}px`,
                  animationDelay: pt.delay,
                  animationDuration: pt.duration,
                }}
              />
            )}
          </span>
        ))}
      </div>

      {/* Delicate aspect-preserved upper botanical sprays (left & right corners, hidden on narrow mobile) */}
      <svg
        viewBox="0 0 220 260"
        fill="none"
        className="pointer-events-none absolute left-2 top-3 hidden md:block w-36 lg:w-48 h-auto opacity-75 select-none"
        aria-hidden="true"
      >
        <path
          d="M12 246C22 186 44 134 84 90C118 52 162 28 208 16"
          stroke="#C8A252"
          strokeOpacity="0.45"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M46 154C74 146 96 130 112 108"
          stroke="#3B6952"
          strokeOpacity="0.65"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <path
          d="M78 100C106 96 130 84 150 64"
          stroke="#C8A252"
          strokeOpacity="0.38"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M40 162C58 148 70 132 76 116C58 128 46 144 40 162Z"
          fill="#264D3B"
          fillOpacity="0.55"
          stroke="#C8A252"
          strokeOpacity="0.42"
          strokeWidth="0.75"
        />
        <path
          d="M74 108C96 98 112 84 124 68C104 76 86 90 74 108Z"
          fill="#264D3B"
          fillOpacity="0.48"
          stroke="#DFC07A"
          strokeOpacity="0.4"
          strokeWidth="0.75"
        />
        <path
          d="M126 52C148 48 168 38 184 26C162 28 142 38 126 52Z"
          fill="#4E1D2B"
          fillOpacity="0.42"
          stroke="#C8A252"
          strokeOpacity="0.42"
          strokeWidth="0.75"
        />
        <path
          d="M24 202C42 194 56 184 64 172C48 178 34 188 24 202Z"
          fill="#264D3B"
          fillOpacity="0.48"
          stroke="#C8A252"
          strokeOpacity="0.36"
          strokeWidth="0.75"
        />
        <circle cx="114" cy="106" r="4.5" stroke="#DFC07A" strokeOpacity="0.58" strokeWidth="0.85" />
        <circle cx="114" cy="106" r="1.6" fill="#DFC07A" fillOpacity="0.82" />
        <circle cx="152" cy="62" r="2.2" fill="#DFC07A" fillOpacity="0.65" />
      </svg>

      <svg
        viewBox="0 0 220 260"
        fill="none"
        className="pointer-events-none absolute right-2 top-3 hidden md:block w-36 lg:w-48 h-auto -scale-x-100 opacity-75 select-none"
        aria-hidden="true"
      >
        <path
          d="M12 246C22 186 44 134 84 90C118 52 162 28 208 16"
          stroke="#C8A252"
          strokeOpacity="0.45"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M46 154C74 146 96 130 112 108"
          stroke="#3B6952"
          strokeOpacity="0.65"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <path
          d="M78 100C106 96 130 84 150 64"
          stroke="#C8A252"
          strokeOpacity="0.38"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M40 162C58 148 70 132 76 116C58 128 46 144 40 162Z"
          fill="#264D3B"
          fillOpacity="0.55"
          stroke="#C8A252"
          strokeOpacity="0.42"
          strokeWidth="0.75"
        />
        <path
          d="M74 108C96 98 112 84 124 68C104 76 86 90 74 108Z"
          fill="#264D3B"
          fillOpacity="0.48"
          stroke="#DFC07A"
          strokeOpacity="0.4"
          strokeWidth="0.75"
        />
        <path
          d="M126 52C148 48 168 38 184 26C162 28 142 38 126 52Z"
          fill="#4E1D2B"
          fillOpacity="0.42"
          stroke="#C8A252"
          strokeOpacity="0.42"
          strokeWidth="0.75"
        />
        <path
          d="M24 202C42 194 56 184 64 172C48 178 34 188 24 202Z"
          fill="#264D3B"
          fillOpacity="0.48"
          stroke="#C8A252"
          strokeOpacity="0.36"
          strokeWidth="0.75"
        />
        <circle cx="114" cy="106" r="4.5" stroke="#DFC07A" strokeOpacity="0.58" strokeWidth="0.85" />
        <circle cx="114" cy="106" r="1.6" fill="#DFC07A" fillOpacity="0.82" />
        <circle cx="152" cy="62" r="2.2" fill="#DFC07A" fillOpacity="0.65" />
      </svg>

      <div className="relative z-10 px-2 sm:px-8">{children}</div>
    </div>
  );
}

/**
 * Refined Editorial Title Crest & Lower Botanical-Gold Filigree
 * Used directly above and below the main hero serif masthead.
 */
export function HeroEditorialCrest() {
  return (
    <div className="mx-auto mb-5 flex w-full max-w-md items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 420 52" fill="none" className="w-full h-auto">
        {/* Fine golden filigree hairlines */}
        <path d="M10 28H146" stroke="#C8A252" strokeOpacity="0.55" strokeWidth="0.8" />
        <path d="M36 32H138" stroke="#DFC07A" strokeOpacity="0.28" strokeWidth="0.55" />
        <path d="M274 28H410" stroke="#C8A252" strokeOpacity="0.55" strokeWidth="0.8" />
        <path d="M282 32H384" stroke="#DFC07A" strokeOpacity="0.28" strokeWidth="0.55" />

        {/* Left delicate botanical sprig */}
        <path
          d="M146 28C160 28 172 22 184 26"
          stroke="#C8A252"
          strokeOpacity="0.75"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <path
          d="M150 28C156 19 166 15 176 17C168 23 160 27 150 28Z"
          fill="#2A5440"
          fillOpacity="0.65"
          stroke="#C8A252"
          strokeOpacity="0.7"
          strokeWidth="0.75"
        />
        <path
          d="M166 26C172 34 180 37 188 35C182 30 174 27 166 26Z"
          fill="#2A5440"
          fillOpacity="0.55"
          stroke="#C8A252"
          strokeOpacity="0.6"
          strokeWidth="0.7"
        />
        <path
          d="M122 28C130 22 138 20 144 23C138 27 130 28 122 28Z"
          fill="#DFC07A"
          fillOpacity="0.22"
          stroke="#C8A252"
          strokeOpacity="0.6"
          strokeWidth="0.7"
        />

        {/* Right delicate botanical sprig */}
        <path
          d="M274 28C260 28 248 22 236 26"
          stroke="#C8A252"
          strokeOpacity="0.75"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <path
          d="M270 28C264 19 254 15 244 17C252 23 260 27 270 28Z"
          fill="#2A5440"
          fillOpacity="0.65"
          stroke="#C8A252"
          strokeOpacity="0.7"
          strokeWidth="0.75"
        />
        <path
          d="M254 26C248 34 240 37 232 35C238 30 246 27 254 26Z"
          fill="#2A5440"
          fillOpacity="0.55"
          stroke="#C8A252"
          strokeOpacity="0.6"
          strokeWidth="0.7"
        />
        <path
          d="M298 28C290 22 282 20 276 23C282 27 290 28 298 28Z"
          fill="#DFC07A"
          fillOpacity="0.22"
          stroke="#C8A252"
          strokeOpacity="0.6"
          strokeWidth="0.7"
        />

        {/* Central celestial-botanical filigree diamond & star */}
        <path
          d="M210 9L213 23L227 26L213 29L210 43L207 29L193 26L207 23L210 9Z"
          fill="#DFC07A"
          fillOpacity="0.82"
        />
        <circle cx="210" cy="26" r="10" stroke="#C8A252" strokeOpacity="0.48" strokeWidth="0.75" strokeDasharray="2 2.5" />
        <circle cx="192" cy="18" r="1.4" fill="#DFC07A" fillOpacity="0.7" />
        <circle cx="228" cy="18" r="1.4" fill="#DFC07A" fillOpacity="0.7" />
      </svg>
    </div>
  );
}

export function HeroEditorialFlourishBottom() {
  return (
    <div className="mx-auto mt-5 flex w-full max-w-sm items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 340 24" fill="none" className="w-full h-auto">
        <path d="M8 12H138" stroke="#C8A252" strokeOpacity="0.52" strokeWidth="0.75" />
        <path d="M202 12H332" stroke="#C8A252" strokeOpacity="0.52" strokeWidth="0.75" />
        <path
          d="M142 12C150 6 158 6 164 12C158 18 150 18 142 12Z"
          fill="#2A5440"
          fillOpacity="0.55"
          stroke="#C8A252"
          strokeOpacity="0.7"
          strokeWidth="0.75"
        />
        <path
          d="M198 12C190 6 182 6 176 12C182 18 190 18 198 12Z"
          fill="#2A5440"
          fillOpacity="0.55"
          stroke="#C8A252"
          strokeOpacity="0.7"
          strokeWidth="0.75"
        />
        <path
          d="M170 6L173.5 12L170 18L166.5 12L170 6Z"
          fill="#DFC07A"
          fillOpacity="0.85"
        />
        <circle cx="122" cy="12" r="1.4" fill="#DFC07A" fillOpacity="0.6" />
        <circle cx="218" cy="12" r="1.4" fill="#DFC07A" fillOpacity="0.6" />
      </svg>
    </div>
  );
}
