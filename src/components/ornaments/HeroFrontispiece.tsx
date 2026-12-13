import React from 'react';

interface TwinkleSpec {
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  star?: boolean;
  bright?: boolean;
}

const HERO_TWINKLES: readonly TwinkleSpec[] = [
  // Left nocturnal canopy
  {left: '4%', top: '14%', size: 11, delay: '0s', duration: '4.4s', star: true, bright: true},
  {left: '8%', top: '34%', size: 3.5, delay: '1.1s', duration: '5.2s'},
  {left: '11%', top: '56%', size: 8, delay: '2.3s', duration: '4.8s', star: true},
  {left: '6%', top: '74%', size: 4, delay: '0.7s', duration: '5.6s'},
  {left: '14%', top: '22%', size: 3, delay: '2.9s', duration: '4.5s'},
  {left: '16%', top: '44%', size: 9, delay: '1.6s', duration: '5.1s', star: true},
  {left: '13%', top: '82%', size: 7.5, delay: '3.2s', duration: '4.7s', star: true},
  {left: '21%', top: '12%', size: 4, delay: '0.4s', duration: '5.9s'},
  {left: '20%', top: '66%', size: 3, delay: '2.0s', duration: '4.9s'},
  {left: '25%', top: '28%', size: 7, delay: '3.5s', duration: '5.3s', star: true},
  {left: '24%', top: '86%', size: 3.5, delay: '1.4s', duration: '6.0s'},

  // Upper & lower central celestial halo arc
  {left: '32%', top: '8%', size: 9.5, delay: '0.9s', duration: '4.6s', star: true, bright: true},
  {left: '38%', top: '13%', size: 3, delay: '2.6s', duration: '5.5s'},
  {left: '46%', top: '6%', size: 4, delay: '1.8s', duration: '4.3s'},
  {left: '54%', top: '7%', size: 8, delay: '3.0s', duration: '5.0s', star: true},
  {left: '62%', top: '12%', size: 3, delay: '0.5s', duration: '5.8s'},
  {left: '68%', top: '8%', size: 10, delay: '2.1s', duration: '4.5s', star: true, bright: true},
  {left: '35%', top: '91%', size: 3.5, delay: '1.2s', duration: '5.4s'},
  {left: '49%', top: '93%', size: 7, delay: '2.7s', duration: '4.9s', star: true},
  {left: '64%', top: '90%', size: 3.5, delay: '0.8s', duration: '5.7s'},

  // Right nocturnal canopy
  {left: '74%', top: '18%', size: 3.5, delay: '1.9s', duration: '5.1s'},
  {left: '76%', top: '72%', size: 8.5, delay: '0.6s', duration: '4.7s', star: true},
  {left: '79%', top: '36%', size: 3, delay: '3.3s', duration: '5.6s'},
  {left: '82%', top: '15%', size: 10.5, delay: '1.3s', duration: '4.4s', star: true, bright: true},
  {left: '84%', top: '54%', size: 4, delay: '2.5s', duration: '5.3s'},
  {left: '86%', top: '80%', size: 9, delay: '0.3s', duration: '4.8s', star: true},
  {left: '89%', top: '28%', size: 3.5, delay: '2.8s', duration: '5.8s'},
  {left: '91%', top: '44%', size: 8, delay: '1.0s', duration: '4.6s', star: true},
  {left: '94%', top: '16%', size: 9.5, delay: '2.2s', duration: '4.5s', star: true, bright: true},
  {left: '93%', top: '66%', size: 3.5, delay: '3.6s', duration: '5.5s'},
  {left: '96%', top: '78%', size: 3, delay: '1.5s', duration: '6.1s'},
  {left: '29%', top: '50%', size: 2.5, delay: '2.4s', duration: '5.0s'},
  {left: '71%', top: '48%', size: 2.5, delay: '0.9s', duration: '5.2s'},
];

/**
 * Delicate celestial constellation lines & star asterisms inhabiting the midnight hero sky.
 */
function HeroConstellations() {
  return (
    <svg
      viewBox="0 0 1200 620"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      aria-hidden="true"
    >
      {/* Left constellation: The Crown & Quill asterism */}
      <g stroke="#DFC07A" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M72 152L126 116L184 142L218 96L266 124"
          strokeOpacity="0.22"
          strokeWidth="0.8"
          strokeDasharray="2.5 3.5"
        />
        <path
          d="M126 116L146 196L94 236"
          strokeOpacity="0.18"
          strokeWidth="0.75"
          strokeDasharray="2 3.5"
        />
        {[
          {cx: 72, cy: 152, r: 2.2},
          {cx: 126, cy: 116, r: 2.8},
          {cx: 184, cy: 142, r: 2},
          {cx: 218, cy: 96, r: 2.6},
          {cx: 266, cy: 124, r: 1.8},
          {cx: 146, cy: 196, r: 2.1},
          {cx: 94, cy: 236, r: 2.4},
        ].map((node, i) => (
          <g key={`cl-${i}`}>
            <circle cx={node.cx} cy={node.cy} r={node.r * 2.4} fill="#DFC07A" fillOpacity="0.14" stroke="none" />
            <circle cx={node.cx} cy={node.cy} r={node.r} fill="#F5E1A8" fillOpacity="0.78" stroke="none" />
          </g>
        ))}

        {/* Lower-left crescent moon & fairy dipper */}
        <path
          d="M54 418L108 394L154 432L214 412L196 474L138 486"
          strokeOpacity="0.2"
          strokeWidth="0.75"
          strokeDasharray="2.5 3.5"
        />
        {[
          {cx: 54, cy: 418, r: 1.8},
          {cx: 108, cy: 394, r: 2.4},
          {cx: 154, cy: 432, r: 2},
          {cx: 214, cy: 412, r: 2.5},
          {cx: 196, cy: 474, r: 1.9},
          {cx: 138, cy: 486, r: 2.2},
        ].map((node, i) => (
          <g key={`clb-${i}`}>
            <circle cx={node.cx} cy={node.cy} r={node.r * 2.2} fill="#DFC07A" fillOpacity="0.12" stroke="none" />
            <circle cx={node.cx} cy={node.cy} r={node.r} fill="#F5E1A8" fillOpacity="0.72" stroke="none" />
          </g>
        ))}
      </g>

      {/* Right constellation: The Lantern & Dragon Wing asterism */}
      <g stroke="#DFC07A" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M936 112L992 92L1044 134L1104 108L1148 158"
          strokeOpacity="0.22"
          strokeWidth="0.8"
          strokeDasharray="2.5 3.5"
        />
        <path
          d="M1044 134L1016 204L1076 238"
          strokeOpacity="0.18"
          strokeWidth="0.75"
          strokeDasharray="2 3.5"
        />
        {[
          {cx: 936, cy: 112, r: 1.9},
          {cx: 992, cy: 92, r: 2.6},
          {cx: 1044, cy: 134, r: 2.8},
          {cx: 1104, cy: 108, r: 2.3},
          {cx: 1148, cy: 158, r: 2},
          {cx: 1016, cy: 204, r: 2.2},
          {cx: 1076, cy: 238, r: 2.5},
        ].map((node, i) => (
          <g key={`cr-${i}`}>
            <circle cx={node.cx} cy={node.cy} r={node.r * 2.4} fill="#DFC07A" fillOpacity="0.14" stroke="none" />
            <circle cx={node.cx} cy={node.cy} r={node.r} fill="#F5E1A8" fillOpacity="0.78" stroke="none" />
          </g>
        ))}

        {/* Lower-right starflower constellation */}
        <path
          d="M982 436L1042 406L1096 434L1146 398"
          strokeOpacity="0.2"
          strokeWidth="0.75"
          strokeDasharray="2.5 3.5"
        />
        <path
          d="M1042 406L1064 484L1122 496"
          strokeOpacity="0.17"
          strokeWidth="0.75"
          strokeDasharray="2 3.5"
        />
        {[
          {cx: 982, cy: 436, r: 2.1},
          {cx: 1042, cy: 406, r: 2.6},
          {cx: 1096, cy: 434, r: 2},
          {cx: 1146, cy: 398, r: 2.3},
          {cx: 1064, cy: 484, r: 2.1},
          {cx: 1122, cy: 496, r: 1.9},
        ].map((node, i) => (
          <g key={`crb-${i}`}>
            <circle cx={node.cx} cy={node.cy} r={node.r * 2.2} fill="#DFC07A" fillOpacity="0.12" stroke="none" />
            <circle cx={node.cx} cy={node.cy} r={node.r} fill="#F5E1A8" fillOpacity="0.72" stroke="none" />
          </g>
        ))}
      </g>

      {/* Whisper-faint celestial astrolabe arc sweeping high across the midnight vault */}
      <path
        d="M170 46C395 -6 805 -6 1030 46"
        stroke="#C8A252"
        strokeOpacity="0.16"
        strokeWidth="0.85"
        strokeDasharray="3 5"
      />
    </svg>
  );
}

/**
 * Corner botanical & hanging-star filigree inside the midnight hero banner
 * (visible on md/lg/xl so even screens narrower than 2xl enjoy rich organic corner drapery).
 */
function HeroCornerGarlands() {
  return (
    <>
      {/* Top-left organic hanging botanical sprig & stars */}
      <svg
        viewBox="0 0 260 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute left-0 top-0 hidden sm:block w-44 md:w-56 lg:w-64 h-auto opacity-85 select-none"
        aria-hidden="true"
      >
        <path
          d="M-6 18C42 22 92 42 152 24C186 14 214 6 244 -4"
          stroke="#3E7056"
          strokeOpacity="0.72"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M-4 58C38 48 80 68 124 54C152 44 176 26 206 10"
          stroke="#C8A252"
          strokeOpacity="0.46"
          strokeWidth="0.85"
          strokeLinecap="round"
        />
        <path
          d="M12 -4C30 42 54 78 36 134C24 168 8 190 -4 212"
          stroke="#3E7056"
          strokeOpacity="0.64"
          strokeWidth="1.15"
          strokeLinecap="round"
        />

        {/* Sage leaves along the sweeping arch */}
        <path d="M24 22C34 8 50 4 64 10C54 22 40 28 24 22Z" fill="#274E3B" fillOpacity="0.62" stroke="#C8A252" strokeOpacity="0.48" strokeWidth="0.7" />
        <path d="M62 32C74 18 90 14 106 20C95 31 79 37 62 32Z" fill="#325F49" fillOpacity="0.55" stroke="#DFC07A" strokeOpacity="0.44" strokeWidth="0.7" />
        <path d="M108 32C122 20 138 14 154 18C142 30 126 36 108 32Z" fill="#274E3B" fillOpacity="0.52" stroke="#C8A252" strokeOpacity="0.46" strokeWidth="0.7" />
        <path d="M164 18C178 8 194 4 208 8C196 18 180 22 164 18Z" fill="#DFC07A" fillOpacity="0.22" stroke="#DFC07A" strokeOpacity="0.52" strokeWidth="0.7" />
        <path d="M36 62C52 54 66 56 76 66C62 72 48 70 36 62Z" fill="#2F5B46" fillOpacity="0.55" stroke="#C8A252" strokeOpacity="0.42" strokeWidth="0.7" />
        <path d="M36 96C52 90 64 96 70 108C56 110 44 106 36 96Z" fill="#274E3B" fillOpacity="0.58" stroke="#C8A252" strokeOpacity="0.42" strokeWidth="0.7" />
        <path d="M28 134C42 134 52 142 56 154C42 154 32 146 28 134Z" fill="#325F49" fillOpacity="0.5" stroke="#DFC07A" strokeOpacity="0.38" strokeWidth="0.7" />

        {/* Small golden blossoms */}
        <g transform="translate(100 54)">
          <path d="M0 -6L1.6 -1.6L6 0L1.6 1.6L0 6L-1.6 1.6L-6 0L-1.6 -1.6L0 -6Z" fill="#DFC07A" fillOpacity="0.42" stroke="#DFC07A" strokeOpacity="0.82" strokeWidth="0.7" />
          <circle cx="0" cy="0" r="1.4" fill="#F8E7B9" />
        </g>
        <circle cx="54" cy="82" r="2.2" fill="#DFC07A" fillOpacity="0.72" />

        {/* Hanging golden stars on slender threads */}
        <line x1="176" y1="20" x2="176" y2="78" stroke="#DFC07A" strokeOpacity="0.45" strokeWidth="0.65" strokeDasharray="2 2.2" />
        <path className="vine-sparkle" d="M176 74L177.8 79.2L183 81L177.8 82.8L176 88L174.2 82.8L169 81L174.2 79.2L176 74Z" fill="#F5E1A8" />

        <line x1="126" y1="54" x2="126" y2="108" stroke="#DFC07A" strokeOpacity="0.4" strokeWidth="0.65" strokeDasharray="2 2.2" />
        <path className="vine-sparkle" d="M126 105L127.4 109.2L131.6 110.6L127.4 112L126 116.2L124.6 112L120.4 110.6L124.6 109.2L126 105Z" fill="#F2DCA2" />

        <line x1="68" y1="108" x2="68" y2="152" stroke="#DFC07A" strokeOpacity="0.38" strokeWidth="0.6" strokeDasharray="2 2.2" />
        <circle className="vine-sparkle" cx="68" cy="155" r="2.6" fill="#F5E1A8" />
      </svg>

      {/* Top-right asymmetrical hanging botanical sprig & crescent star */}
      <svg
        viewBox="0 0 260 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute right-0 top-0 hidden sm:block w-44 md:w-56 lg:w-64 h-auto opacity-85 select-none"
        aria-hidden="true"
      >
        <path
          d="M266 22C216 20 166 44 106 24C74 14 48 4 18 -4"
          stroke="#3E7056"
          strokeOpacity="0.72"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M264 62C222 50 182 70 134 52C106 42 82 24 54 10"
          stroke="#C8A252"
          strokeOpacity="0.46"
          strokeWidth="0.85"
          strokeLinecap="round"
        />
        <path
          d="M248 -4C230 48 206 86 226 142C238 174 252 194 264 214"
          stroke="#3E7056"
          strokeOpacity="0.64"
          strokeWidth="1.15"
          strokeLinecap="round"
        />

        {/* Sage leaves along the sweeping arch */}
        <path d="M234 24C224 10 208 6 194 12C204 24 218 30 234 24Z" fill="#274E3B" fillOpacity="0.62" stroke="#C8A252" strokeOpacity="0.48" strokeWidth="0.7" />
        <path d="M196 34C184 20 168 16 152 22C163 33 179 39 196 34Z" fill="#325F49" fillOpacity="0.55" stroke="#DFC07A" strokeOpacity="0.44" strokeWidth="0.7" />
        <path d="M148 34C134 22 118 16 102 20C114 32 130 38 148 34Z" fill="#274E3B" fillOpacity="0.52" stroke="#C8A252" strokeOpacity="0.46" strokeWidth="0.7" />
        <path d="M96 18C82 8 66 4 52 8C64 18 80 22 96 18Z" fill="#DFC07A" fillOpacity="0.22" stroke="#DFC07A" strokeOpacity="0.52" strokeWidth="0.7" />
        <path d="M224 68C208 60 194 62 184 72C198 78 212 76 224 68Z" fill="#2F5B46" fillOpacity="0.55" stroke="#C8A252" strokeOpacity="0.42" strokeWidth="0.7" />
        <path d="M222 104C206 98 194 104 188 116C202 118 214 114 222 104Z" fill="#274E3B" fillOpacity="0.58" stroke="#C8A252" strokeOpacity="0.42" strokeWidth="0.7" />
        <path d="M232 142C218 142 208 150 204 162C218 162 228 154 232 142Z" fill="#325F49" fillOpacity="0.5" stroke="#DFC07A" strokeOpacity="0.38" strokeWidth="0.7" />

        {/* Small golden starflower */}
        <g transform="translate(158 58)">
          <path d="M0 -6L1.6 -1.6L6 0L1.6 1.6L0 6L-1.6 1.6L-6 0L-1.6 -1.6L0 -6Z" fill="#DFC07A" fillOpacity="0.42" stroke="#DFC07A" strokeOpacity="0.82" strokeWidth="0.7" />
          <circle cx="0" cy="0" r="1.4" fill="#F8E7B9" />
        </g>
        <circle cx="204" cy="90" r="2.2" fill="#DFC07A" fillOpacity="0.72" />

        {/* Staggered hanging stars & delicate crescent */}
        <line x1="88" y1="22" x2="88" y2="70" stroke="#DFC07A" strokeOpacity="0.42" strokeWidth="0.65" strokeDasharray="2 2.2" />
        <path className="vine-sparkle" d="M88 67L89.4 71.2L93.6 72.6L89.4 74L88 78.2L86.6 74L82.4 72.6L86.6 71.2L88 67Z" fill="#F2DCA2" />

        <line x1="142" y1="54" x2="142" y2="114" stroke="#DFC07A" strokeOpacity="0.46" strokeWidth="0.65" strokeDasharray="2 2.2" />
        <g className="vine-sparkle" transform="translate(142 120)">
          <path d="M3 -7A7 7 0 1 0 3 7A5.4 5.4 0 1 1 3 -7Z" fill="#DFC07A" fillOpacity="0.55" stroke="#F5E1A8" strokeWidth="0.55" transform="translate(-5 -5) scale(0.65)" />
          <path d="M0 -7.5L1.8 -2L7.5 0L1.8 2L0 7.5L-1.8 2L-7.5 0L-1.8 -2L0 -7.5Z" fill="#F5E1A8" />
        </g>

        <line x1="192" y1="114" x2="192" y2="156" stroke="#DFC07A" strokeOpacity="0.38" strokeWidth="0.6" strokeDasharray="2 2.2" />
        <circle className="vine-sparkle" cx="192" cy="159" r="2.4" fill="#F5E1A8" />
      </svg>
    </>
  );
}

/**
 * Corner celestial-botanical filigree accent for the central hero frame.
 */
function FrameCornerFiligree({className = ''}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none absolute h-11 w-11 sm:h-14 sm:w-14 select-none ${className}`}
      aria-hidden="true"
    >
      {/* Delicate scrolled double corner hairline */}
      <path
        d="M4 46V16C4 9.4 9.4 4 16 4H46"
        stroke="#DFC07A"
        strokeOpacity="0.68"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M10 38V18C10 13.6 13.6 10 18 10H38"
        stroke="#C8A252"
        strokeOpacity="0.42"
        strokeWidth="0.75"
        strokeLinecap="round"
      />
      {/* Tiny corner botanical leaf pair & 4-point star */}
      <path
        d="M14 14C20 11 26 12 30 16C24 19 18 19 14 14Z"
        fill="#2E5B45"
        fillOpacity="0.6"
        stroke="#C8A252"
        strokeOpacity="0.58"
        strokeWidth="0.65"
      />
      <path
        d="M14 14C11 20 12 26 16 30C19 24 19 18 14 14Z"
        fill="#2E5B45"
        fillOpacity="0.6"
        stroke="#C8A252"
        strokeOpacity="0.58"
        strokeWidth="0.65"
      />
      <path
        d="M12 12L13.4 15.6L17 17L13.4 18.4L12 22L10.6 18.4L7 17L10.6 15.6L12 12Z"
        fill="#F2DCA2"
        fillOpacity="0.9"
        transform="translate(-1 -1) scale(0.85)"
      />
      <circle cx="48" cy="4" r="1.4" fill="#DFC07A" fillOpacity="0.75" />
      <circle cx="4" cy="48" r="1.4" fill="#DFC07A" fillOpacity="0.75" />
    </svg>
  );
}

/**
 * Living Celestial & Botanical Hero Frontispiece
 * Combines denser twinkle lights, fine golden constellations, organic corner garlands,
 * and a delicate celestial-botanical filigree frame enclosing the central hero masthead & search bar.
 */
export function HeroFrontispiece({children}: {children: React.ReactNode}) {
  return (
    <div className="relative mx-auto max-w-6xl px-4 sm:px-8 pt-10 pb-14 sm:pt-14 sm:pb-22 lg:pt-18 lg:pb-26">
      {/* Fine Golden Constellations across the midnight sky */}
      <HeroConstellations />

      {/* Organic Botanical & Hanging-Star Corner Garlands */}
      <HeroCornerGarlands />

      {/* Dense Soft Golden Twinkle Lights (CSS compositor-only opacity & scale) */}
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
            {/* Soft warm golden halo */}
            <span
              className={`fairy-halo absolute rounded-full blur-[3px] ${
                pt.bright ? 'bg-[#F2DCA2]/45' : 'bg-[#DFC07A]/32'
              }`}
              style={{
                width: `${pt.size * 2.25}px`,
                height: `${pt.size * 2.25}px`,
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
                  fill={pt.bright ? '#FFF4D2' : '#F2DCA2'}
                />
              </svg>
            ) : (
              <span
                className="fairy-twinkle relative block rounded-full bg-[#F5E1A8]"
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

      {/* Fine Celestial / Botanical Filigree Frame around the Central Hero Block */}
      <div className="relative z-10 mx-auto max-w-3xl">
        <div className="relative rounded-[28px] border border-[#C8A252]/32 bg-[#0A1221]/42 px-5 py-8 sm:px-11 sm:py-11 shadow-[0_24px_60px_-28px_rgba(4,8,16,0.78),inset_0_0_48px_rgba(200,162,82,0.05)] backdrop-blur-[1.5px]">
          {/* Inner subtle hairline border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[7px] rounded-[22px] border border-[#DFC07A]/16"
          />

          {/* Four celestial-botanical filigree corner ornaments */}
          <FrameCornerFiligree className="left-1.5 top-1.5" />
          <FrameCornerFiligree className="right-1.5 top-1.5 -scale-x-100" />
          <FrameCornerFiligree className="left-1.5 bottom-1.5 -scale-y-100" />
          <FrameCornerFiligree className="right-1.5 bottom-1.5 -scale-x-100 -scale-y-100" />

          {/* Top-center celestial star medallion resting on the frame border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full border border-[#C8A252]/40 bg-[#0D1626] px-3.5 py-1"
          >
            <span className="h-1 w-1 rounded-full bg-[#C8A252]/80" />
            <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
              <path
                d="M8 0.5L9.5 6.5L15.5 8L9.5 9.5L8 15.5L6.5 9.5L0.5 8L6.5 6.5L8 0.5Z"
                fill="#F2DCA2"
              />
            </svg>
            <span className="h-1 w-1 rounded-full bg-[#C8A252]/80" />
          </div>

          <div className="relative z-10">{children}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Refined Editorial Title Crest & Lower Botanical-Gold Filigree
 * Used directly above and below the main hero serif masthead.
 */
export function HeroEditorialCrest() {
  return (
    <div className="mx-auto mb-4 flex w-full max-w-sm items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 420 46" fill="none" className="w-full h-auto">
        {/* Fine golden filigree hairlines */}
        <path d="M18 24H148" stroke="#C8A252" strokeOpacity="0.5" strokeWidth="0.75" />
        <path d="M46 28H140" stroke="#DFC07A" strokeOpacity="0.24" strokeWidth="0.55" />
        <path d="M272 24H402" stroke="#C8A252" strokeOpacity="0.5" strokeWidth="0.75" />
        <path d="M280 28H374" stroke="#DFC07A" strokeOpacity="0.24" strokeWidth="0.55" />

        {/* Left delicate botanical sprig */}
        <path
          d="M148 24C162 24 174 18 186 22"
          stroke="#C8A252"
          strokeOpacity="0.72"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M152 24C158 15 168 11 178 13C170 19 162 23 152 24Z"
          fill="#2A5440"
          fillOpacity="0.65"
          stroke="#C8A252"
          strokeOpacity="0.68"
          strokeWidth="0.75"
        />
        <path
          d="M168 22C174 30 182 33 190 31C184 26 176 23 168 22Z"
          fill="#2A5440"
          fillOpacity="0.52"
          stroke="#C8A252"
          strokeOpacity="0.58"
          strokeWidth="0.7"
        />

        {/* Right delicate botanical sprig */}
        <path
          d="M272 24C258 24 246 18 234 22"
          stroke="#C8A252"
          strokeOpacity="0.72"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M268 24C262 15 252 11 242 13C250 19 258 23 268 24Z"
          fill="#2A5440"
          fillOpacity="0.65"
          stroke="#C8A252"
          strokeOpacity="0.68"
          strokeWidth="0.75"
        />
        <path
          d="M252 22C246 30 238 33 230 31C236 26 244 23 252 22Z"
          fill="#2A5440"
          fillOpacity="0.52"
          stroke="#C8A252"
          strokeOpacity="0.58"
          strokeWidth="0.7"
        />

        {/* Central celestial-botanical filigree diamond & star */}
        <path
          d="M210 7L212.8 20L226 23L212.8 26L210 39L207.2 26L194 23L207.2 20L210 7Z"
          fill="#F2DCA2"
          fillOpacity="0.88"
        />
        <circle cx="210" cy="23" r="9.5" stroke="#C8A252" strokeOpacity="0.45" strokeWidth="0.7" strokeDasharray="2 2.4" />
        <circle cx="192" cy="15" r="1.4" fill="#DFC07A" fillOpacity="0.72" />
        <circle cx="228" cy="15" r="1.4" fill="#DFC07A" fillOpacity="0.72" />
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
          fillOpacity="0.88"
        />
        <circle cx="122" cy="12" r="1.4" fill="#DFC07A" fillOpacity="0.62" />
        <circle cx="218" cy="12" r="1.4" fill="#DFC07A" fillOpacity="0.62" />
      </svg>
    </div>
  );
}
