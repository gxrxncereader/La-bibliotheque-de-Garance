import React from 'react';

interface LeafProps {
  x: number;
  y: number;
  rotate: number;
  scale?: number;
  tone?: 'deep' | 'sage' | 'olive' | 'gold';
}

function SageLeaf({x, y, rotate, scale = 1, tone = 'sage'}: LeafProps) {
  const fills: Record<NonNullable<LeafProps['tone']>, {fill: string; fillOpacity: number; stroke: string; strokeOpacity: number}> = {
    deep: {fill: '#204433', fillOpacity: 0.3, stroke: '#234937', strokeOpacity: 0.68},
    sage: {fill: '#34634C', fillOpacity: 0.25, stroke: '#2B5340', strokeOpacity: 0.64},
    olive: {fill: '#4D7B61', fillOpacity: 0.2, stroke: '#35614B', strokeOpacity: 0.56},
    gold: {fill: '#DFC07A', fillOpacity: 0.22, stroke: '#B89143', strokeOpacity: 0.66},
  };
  const palette = fills[tone];

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M0 0C5.5 -8.5 16.5 -12.5 29 -9C23 0.5 12.5 6.5 0 0Z"
        fill={palette.fill}
        fillOpacity={palette.fillOpacity}
        stroke={palette.stroke}
        strokeOpacity={palette.strokeOpacity}
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      <path
        d="M1 -0.2C9.5 -3.6 17.8 -6 25.2 -7.9"
        stroke={tone === 'gold' ? '#C8A252' : '#2C5642'}
        strokeOpacity="0.45"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
    </g>
  );
}

interface FernProps {
  x: number;
  y: number;
  rotate: number;
  scale?: number;
  flip?: boolean;
}

function FernFrond({x, y, rotate, scale = 1, flip = false}: FernProps) {
  const pairs = [
    {t: 11, len: 11.5, w: 3.1, ang: -48},
    {t: 20, len: 13.5, w: 3.3, ang: -46},
    {t: 29, len: 13, w: 3.1, ang: -43},
    {t: 38, len: 11.5, w: 2.8, ang: -40},
    {t: 46, len: 9.5, w: 2.5, ang: -37},
    {t: 54, len: 7.5, w: 2.1, ang: -34},
    {t: 61, len: 5.2, w: 1.7, ang: -30},
  ];

  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale}, ${flip ? -scale : scale})`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Arching central fern rachis */}
      <path
        d="M0 0C20 -5 44 -4 70 4"
        stroke="#2C5642"
        strokeOpacity="0.6"
        strokeWidth="0.9"
      />
      {pairs.map((p, i) => {
        const cy = -3.4 + (i * 0.85);
        return (
          <g key={i} transform={`translate(${p.t} ${cy})`}>
            {/* Upper pinna */}
            <path
              d={`M0 0C${p.len * 0.35} ${-p.w} ${p.len * 0.78} ${-p.w * 0.85} ${p.len} ${-p.len * 0.52}C${p.len * 0.68} ${-p.len * 0.14} ${p.len * 0.3} ${0.4} 0 0Z`}
              fill="#35644D"
              fillOpacity="0.22"
              stroke="#2C5642"
              strokeOpacity="0.58"
              strokeWidth="0.65"
            />
            {/* Lower pinna */}
            <path
              d={`M0 0C${p.len * 0.38} ${p.w} ${p.len * 0.76} ${p.w * 0.9} ${p.len * 0.95} ${p.len * 0.44}C${p.len * 0.64} ${p.len * 0.16} ${p.len * 0.28} ${-0.3} 0 0Z`}
              fill="#2B523F"
              fillOpacity="0.18"
              stroke="#2C5642"
              strokeOpacity="0.54"
              strokeWidth="0.65"
            />
          </g>
        );
      })}
      {/* Delicately curled fern tip */}
      <path
        d="M68 3.5C73 5 75.5 8 72.5 10C70.2 11.4 68.2 9.4 69.8 7.8"
        stroke="#B89143"
        strokeOpacity="0.58"
        strokeWidth="0.7"
      />
    </g>
  );
}

function GoldenBlossom({
  x,
  y,
  scale = 1,
  variant = 'petal',
}: {
  x: number;
  y: number;
  scale?: number;
  variant?: 'petal' | 'star' | 'bud';
}) {
  if (variant === 'bud') {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <circle cx="0" cy="0" r="2.7" fill="#DFC07A" fillOpacity="0.55" stroke="#B89143" strokeWidth="0.75" />
        <circle cx="0" cy="0" r="1.1" fill="#F5E1A8" />
      </g>
    );
  }

  if (variant === 'star') {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <path
          d="M0 -7L1.8 -1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8 -1.8L0 -7Z"
          fill="#DFC07A"
          fillOpacity="0.34"
          stroke="#C8A252"
          strokeOpacity="0.85"
          strokeWidth="0.75"
        />
        <circle cx="0" cy="0" r="1.6" fill="#C8A252" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-4.2"
          rx="2.3"
          ry="3.4"
          transform={`rotate(${deg})`}
          fill="#DFC07A"
          fillOpacity="0.26"
          stroke="#C8A252"
          strokeOpacity="0.82"
          strokeWidth="0.75"
        />
      ))}
      <circle cx="0" cy="0" r="1.8" fill="#B89143" fillOpacity="0.92" />
      <circle cx="0" cy="0" r="0.8" fill="#F8E7B9" />
    </g>
  );
}

function HangingStarCharm({
  x,
  topY,
  length,
  starScale = 1,
  withCrescent = false,
}: {
  x: number;
  topY: number;
  length: number;
  starScale?: number;
  withCrescent?: boolean;
}) {
  const starY = topY + length;
  return (
    <g>
      {/* Whisper-thin golden hanging thread */}
      <line
        x1={x}
        y1={topY}
        x2={x}
        y2={starY - 4 * starScale}
        stroke="#C8A252"
        strokeOpacity="0.52"
        strokeWidth="0.65"
        strokeDasharray="1.8 2"
      />
      <circle cx={x} cy={topY + length * 0.45} r="1" fill="#DFC07A" fillOpacity="0.65" />
      <g className="vine-sparkle" transform={`translate(${x} ${starY}) scale(${starScale})`}>
        {withCrescent && (
          <path
            d="M2.8 -6.2A6.2 6.2 0 1 0 2.8 6.2A4.8 4.8 0 1 1 2.8 -6.2Z"
            fill="#DFC07A"
            fillOpacity="0.45"
            stroke="#C8A252"
            strokeOpacity="0.78"
            strokeWidth="0.65"
            transform="translate(-4.5 -5) scale(0.7)"
          />
        )}
        <path
          d="M0 -8L1.8 -2.1L7.8 0L1.8 2.1L0 8L-1.8 2.1L-7.8 0L-1.8 -2.1L0 -8Z"
          fill="#F2DCA2"
          fillOpacity="0.85"
          stroke="#C8A252"
          strokeOpacity="0.85"
          strokeWidth="0.55"
        />
        <circle cx="0" cy="0" r="1.3" fill="#FFF7DE" />
      </g>
    </g>
  );
}

/**
 * Left asymmetrical organic botanical & celestial garland:
 * sweeps luxuriously from the top-left corner and trails gracefully down the left margin.
 */
function LeftBotanicalGarlandSvg() {
  return (
    <svg
      viewBox="0 0 210 980"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
      preserveAspectRatio="xMinYMin slice"
      aria-hidden="true"
    >
      {/* Upper corner sweeping main bough curling in from the top-left */}
      <path
        d="M-8 14C34 20 82 32 132 22C158 16 178 6 196 -4"
        stroke="#274D3B"
        strokeOpacity="0.62"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M-6 46C28 38 66 56 108 48C136 42 158 26 178 14"
        stroke="#B89143"
        strokeOpacity="0.52"
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      {/* Sinuous primary trailing stem cascading organically down the left edge */}
      <path
        d="M4 -8C38 42 74 78 58 144C44 204 12 246 34 324C54 394 10 462 32 544C52 618 12 694 30 778C44 844 16 908 12 978"
        stroke="#274D3B"
        strokeOpacity="0.6"
        strokeWidth="1.35"
        strokeLinecap="round"
      />

      {/* Delicate golden companion tendril weaving loosely around the main stem */}
      <path
        d="M18 18C62 56 36 122 18 182C4 230 56 292 28 368C6 428 52 496 22 578C2 634 48 714 20 806C6 854 32 912 18 968"
        stroke="#C8A252"
        strokeOpacity="0.46"
        strokeWidth="0.85"
        strokeLinecap="round"
      />

      {/* Curled botanical spiral tendrils */}
      <path
        d="M58 134C74 124 88 130 88 142C88 151 78 153 74 146"
        stroke="#B89143"
        strokeOpacity="0.56"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      <path
        d="M36 334C54 322 68 332 64 345C61 353 52 351 52 344"
        stroke="#B89143"
        strokeOpacity="0.52"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M34 556C54 544 68 552 66 566C64 574 54 574 53 566"
        stroke="#B89143"
        strokeOpacity="0.5"
        strokeWidth="0.8"
        strokeLinecap="round"
      />

      {/* Top-left corner lush fern fronds & sage leaf clusters */}
      <FernFrond x={6} y={24} rotate={24} scale={1.08} />
      <FernFrond x={58} y={24} rotate={-4} scale={0.92} flip />
      <FernFrond x={18} y={92} rotate={46} scale={0.86} />

      <SageLeaf x={20} y={18} rotate={-14} scale={1.05} tone="deep" />
      <SageLeaf x={44} y={32} rotate={18} scale={0.95} tone="sage" />
      <SageLeaf x={78} y={34} rotate={-22} scale={1.0} tone="olive" />
      <SageLeaf x={110} y={30} rotate={14} scale={0.88} tone="deep" />
      <SageLeaf x={138} y={20} rotate={-16} scale={0.78} tone="gold" />
      <SageLeaf x={48} y={76} rotate={42} scale={1.02} tone="sage" />
      <SageLeaf x={56} y={114} rotate={12} scale={0.92} tone="deep" />
      <SageLeaf x={34} y={142} rotate={62} scale={0.88} tone="olive" />

      {/* Hanging golden stars from the upper corner sweep */}
      <HangingStarCharm x={144} topY={24} length={46} starScale={0.92} withCrescent />
      <HangingStarCharm x={96} topY={49} length={58} starScale={0.78} />
      <HangingStarCharm x={64} topY={140} length={44} starScale={0.72} />

      {/* Golden wildflowers & burgundy berries in top corner */}
      <GoldenBlossom x={84} y={48} scale={1.08} variant="petal" />
      <GoldenBlossom x={128} y={36} scale={0.82} variant="star" />
      <GoldenBlossom x={48} y={102} scale={0.9} variant="petal" />
      <circle cx={66} cy={62} r="2.2" fill="#5D1C2E" fillOpacity="0.65" />
      <circle cx={72} cy={68} r="1.7" fill="#5D1C2E" fillOpacity="0.55" />

      {/* Upper-mid trailing garland cluster (y: 220–420) */}
      <FernFrond x={22} y={248} rotate={52} scale={0.76} />
      <SageLeaf x={24} y={214} rotate={-18} scale={0.88} tone="sage" />
      <SageLeaf x={28} y={236} rotate={34} scale={0.94} tone="deep" />
      <SageLeaf x={26} y={292} rotate={-28} scale={0.82} tone="olive" />
      <SageLeaf x={34} y={318} rotate={24} scale={0.96} tone="sage" />
      <SageLeaf x={22} y={362} rotate={54} scale={0.85} tone="gold" />
      <GoldenBlossom x={56} y={286} scale={0.86} variant="petal" />
      <GoldenBlossom x={46} y={376} scale={0.78} variant="star" />
      <HangingStarCharm x={58} topY={330} length={48} starScale={0.74} />

      {/* Lower-mid trailing garland cluster (y: 440–680) */}
      <FernFrond x={20} y={492} rotate={38} scale={0.74} flip />
      <SageLeaf x={24} y={448} rotate={-12} scale={0.9} tone="deep" />
      <SageLeaf x={32} y={474} rotate={36} scale={0.88} tone="sage" />
      <SageLeaf x={28} y={536} rotate={-24} scale={0.86} tone="olive" />
      <SageLeaf x={36} y={584} rotate={44} scale={0.92} tone="deep" />
      <SageLeaf x={22} y={634} rotate={18} scale={0.84} tone="sage" />
      <GoldenBlossom x={60} y={520} scale={0.92} variant="petal" />
      <GoldenBlossom x={50} y={616} scale={0.82} variant="bud" />
      <HangingStarCharm x={56} topY={568} length={52} starScale={0.76} withCrescent />
      <circle cx={42} cy={464} r="2" fill="#5D1C2E" fillOpacity="0.58" />

      {/* Delicate tapering lower tendrils (y: 690–940) */}
      <FernFrond x={18} y={744} rotate={48} scale={0.68} />
      <SageLeaf x={24} y={712} rotate={-20} scale={0.82} tone="sage" />
      <SageLeaf x={30} y={780} rotate={30} scale={0.84} tone="olive" />
      <SageLeaf x={22} y={836} rotate={-16} scale={0.76} tone="deep" />
      <SageLeaf x={18} y={884} rotate={42} scale={0.7} tone="gold" />
      <GoldenBlossom x={52} y={764} scale={0.8} variant="star" />
      <GoldenBlossom x={42} y={862} scale={0.74} variant="petal" />
      <HangingStarCharm x={48} topY={806} length={44} starScale={0.68} />
    </svg>
  );
}

/**
 * Right asymmetrical organic botanical & celestial garland:
 * distinct organic choreography from the left side so the framing feels hand-drawn.
 */
function RightBotanicalGarlandSvg() {
  return (
    <svg
      viewBox="0 0 210 980"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden="true"
    >
      {/* Upper corner sweeping main bough curling in from the top-right */}
      <path
        d="M218 18C172 16 128 38 78 26C52 20 30 8 12 -4"
        stroke="#274D3B"
        strokeOpacity="0.62"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M216 54C178 46 142 64 98 52C70 44 48 30 28 16"
        stroke="#B89143"
        strokeOpacity="0.52"
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      {/* Sinuous primary trailing stem cascading organically down the right edge */}
      <path
        d="M204 -6C174 52 142 96 158 168C172 232 198 282 174 358C152 426 196 498 176 578C158 652 196 728 178 812C166 872 194 924 198 978"
        stroke="#274D3B"
        strokeOpacity="0.6"
        strokeWidth="1.35"
        strokeLinecap="round"
      />

      {/* Delicate golden companion tendril weaving loosely down the right edge */}
      <path
        d="M192 22C150 68 176 134 192 202C204 252 152 318 180 392C202 454 156 522 186 604C204 656 160 738 188 828C200 872 178 920 190 970"
        stroke="#C8A252"
        strokeOpacity="0.46"
        strokeWidth="0.85"
        strokeLinecap="round"
      />

      {/* Curled botanical tendrils */}
      <path
        d="M156 156C140 144 126 152 128 164C129 172 138 173 141 166"
        stroke="#B89143"
        strokeOpacity="0.56"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      <path
        d="M174 374C156 364 144 372 146 385C148 393 158 392 158 384"
        stroke="#B89143"
        strokeOpacity="0.52"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M174 606C156 594 142 604 146 616C149 624 158 622 159 615"
        stroke="#B89143"
        strokeOpacity="0.5"
        strokeWidth="0.8"
        strokeLinecap="round"
      />

      {/* Top-right corner lush fern fronds & sage clusters (flipped organically) */}
      <FernFrond x={202} y={26} rotate={154} scale={1.04} flip />
      <FernFrond x={148} y={28} rotate={186} scale={0.9} />
      <FernFrond x={188} y={108} rotate={132} scale={0.84} flip />

      <SageLeaf x={190} y={22} rotate={196} scale={1.04} tone="deep" />
      <SageLeaf x={164} y={38} rotate={162} scale={0.94} tone="sage" />
      <SageLeaf x={130} y={36} rotate={204} scale={0.98} tone="olive" />
      <SageLeaf x={96} y={30} rotate={168} scale={0.86} tone="deep" />
      <SageLeaf x={66} y={22} rotate={194} scale={0.78} tone="gold" />
      <SageLeaf x={164} y={88} rotate={142} scale={0.98} tone="sage" />
      <SageLeaf x={156} y={132} rotate={168} scale={0.9} tone="deep" />
      <SageLeaf x={176} y={164} rotate={118} scale={0.86} tone="olive" />

      {/* Staggered hanging golden stars (different heights from left side) */}
      <HangingStarCharm x={74} topY={28} length={54} starScale={0.86} />
      <HangingStarCharm x={118} topY={56} length={44} starScale={0.94} withCrescent />
      <HangingStarCharm x={148} topY={164} length={50} starScale={0.72} />

      {/* Golden blossoms & burgundy buds */}
      <GoldenBlossom x={126} y={54} scale={1.02} variant="petal" />
      <GoldenBlossom x={84} y={40} scale={0.84} variant="star" />
      <GoldenBlossom x={162} y={118} scale={0.88} variant="petal" />
      <circle cx={144} cy={72} r="2.2" fill="#5D1C2E" fillOpacity="0.65" />
      <circle cx={138} cy={78} r="1.6" fill="#5D1C2E" fillOpacity="0.52" />

      {/* Upper-mid trailing cluster (y: 230–440) */}
      <FernFrond x={188} y={272} rotate={128} scale={0.76} flip />
      <SageLeaf x={184} y={232} rotate={198} scale={0.86} tone="sage" />
      <SageLeaf x={180} y={258} rotate={148} scale={0.92} tone="deep" />
      <SageLeaf x={182} y={316} rotate={206} scale={0.84} tone="olive" />
      <SageLeaf x={172} y={352} rotate={154} scale={0.94} tone="sage" />
      <SageLeaf x={186} y={402} rotate={126} scale={0.82} tone="gold" />
      <GoldenBlossom x={152} y={312} scale={0.86} variant="star" />
      <GoldenBlossom x={162} y={412} scale={0.82} variant="petal" />
      <HangingStarCharm x={152} topY={370} length={44} starScale={0.74} />

      {/* Lower-mid trailing cluster (y: 460–710) */}
      <FernFrond x={190} y={524} rotate={142} scale={0.74} />
      <SageLeaf x={184} y={478} rotate={194} scale={0.88} tone="deep" />
      <SageLeaf x={176} y={508} rotate={146} scale={0.88} tone="sage" />
      <SageLeaf x={180} y={566} rotate={202} scale={0.84} tone="olive" />
      <SageLeaf x={174} y={622} rotate={138} scale={0.9} tone="deep" />
      <SageLeaf x={186} y={668} rotate={164} scale={0.82} tone="sage" />
      <GoldenBlossom x={148} y={556} scale={0.9} variant="petal" />
      <GoldenBlossom x={160} y={652} scale={0.8} variant="bud" />
      <HangingStarCharm x={154} topY={604} length={50} starScale={0.76} />
      <circle cx={166} cy={496} r="2" fill="#5D1C2E" fillOpacity="0.58" />

      {/* Tapering lower tendrils (y: 720–950) */}
      <FernFrond x={190} y={778} rotate={134} scale={0.68} flip />
      <SageLeaf x={184} y={742} rotate={200} scale={0.82} tone="sage" />
      <SageLeaf x={178} y={810} rotate={150} scale={0.82} tone="olive" />
      <SageLeaf x={186} y={862} rotate={196} scale={0.74} tone="deep" />
      <SageLeaf x={190} y={906} rotate={138} scale={0.68} tone="gold" />
      <GoldenBlossom x={156} y={796} scale={0.8} variant="star" />
      <GoldenBlossom x={166} y={888} scale={0.72} variant="petal" />
      <HangingStarCharm x={162} topY={834} length={46} starScale={0.68} withCrescent />
    </svg>
  );
}

/**
 * Artistic, asymmetrical botanical & celestial garlands draping organically from the upper corners
 * down the left and right edges of wide screens.
 */
export function BotanicalSideVines() {
  return (
    <>
      <div
        aria-hidden="true"
        className="botanical-vine-wrap botanical-vine-mask pointer-events-none fixed left-0 top-16 bottom-0 z-30 hidden xl:block w-[112px] min-[1400px]:w-[162px] 2xl:w-[202px] opacity-60 min-[1400px]:opacity-78 2xl:opacity-88 select-none"
      >
        <LeftBotanicalGarlandSvg />
      </div>
      <div
        aria-hidden="true"
        className="botanical-vine-wrap botanical-vine-mask pointer-events-none fixed right-0 top-16 bottom-0 z-30 hidden xl:block w-[112px] min-[1400px]:w-[162px] 2xl:w-[202px] opacity-60 min-[1400px]:opacity-78 2xl:opacity-88 select-none"
      >
        <RightBotanicalGarlandSvg />
      </div>
    </>
  );
}
