import React from 'react';

interface DividerProps {
  className?: string;
  tone?: 'gold' | 'forest';
}

export function DragonCrestDivider({className = '', tone = 'gold'}: DividerProps) {
  const stroke = tone === 'gold' ? '#C29A45' : '#123D2A';
  const accent = tone === 'gold' ? '#D9B96C' : '#176B48';

  return (
    <div className={`w-full flex items-center justify-center ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 760 64"
        fill="none"
        className="w-full max-w-3xl h-auto overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left & Right engraved double rules */}
        <path d="M12 32H286" stroke={stroke} strokeWidth="0.9" strokeOpacity="0.65" />
        <path d="M44 36H272" stroke={stroke} strokeWidth="0.55" strokeOpacity="0.35" />
        <path d="M474 32H748" stroke={stroke} strokeWidth="0.9" strokeOpacity="0.65" />
        <path d="M488 36H716" stroke={stroke} strokeWidth="0.55" strokeOpacity="0.35" />

        {/* Botanical scroll tendrils flanking center */}
        <path
          d="M286 32C264 32 256 18 238 18C225 18 218 27 226 34C233 40 245 36 244 28"
          stroke={stroke}
          strokeWidth="1"
          strokeOpacity="0.8"
        />
        <path
          d="M256 26C247 16 232 10 212 14C224 19 233 25 239 32"
          stroke={accent}
          strokeWidth="0.85"
          strokeOpacity="0.65"
        />
        <path
          d="M474 32C496 32 504 18 522 18C535 18 542 27 534 34C527 40 515 36 516 28"
          stroke={stroke}
          strokeWidth="1"
          strokeOpacity="0.8"
        />
        <path
          d="M504 26C513 16 528 10 548 14C536 19 527 25 521 32"
          stroke={accent}
          strokeWidth="0.85"
          strokeOpacity="0.65"
        />

        {/* Central Heraldic Dragon Wings & Medallion */}
        <g stroke={accent} strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
          {/* Left dragon wing */}
          <path d="M352 32C334 15 310 10 292 17C306 23 313 30 315 39C325 32 338 30 352 32Z" fill={stroke} fillOpacity="0.08" />
          <path d="M342 27C328 21 314 19 302 22" strokeOpacity="0.65" strokeWidth="0.75" />
          <path d="M337 30C325 27 316 28 310 31" strokeOpacity="0.55" strokeWidth="0.75" />
          {/* Right dragon wing */}
          <path d="M408 32C426 15 450 10 468 17C454 23 447 30 445 39C435 32 422 30 408 32Z" fill={stroke} fillOpacity="0.08" />
          <path d="M418 27C432 21 446 19 458 22" strokeOpacity="0.65" strokeWidth="0.75" />
          <path d="M423 30C435 27 444 28 450 31" strokeOpacity="0.55" strokeWidth="0.75" />
          {/* Coiled Wyvern Crest */}
          <circle cx="380" cy="32" r="18" stroke={stroke} strokeWidth="1" />
          <circle cx="380" cy="32" r="13.5" stroke={stroke} strokeWidth="0.6" strokeDasharray="2 2.5" />
          <path d="M372 41C372 34 388 33 388 26C388 20 382 17 377 20C374 22 375 26 379 26" />
          <path d="M377 20L373 16M380 18L382 14" strokeWidth="0.9" />
          <path d="M380 7L383 13L380 15L377 13L380 7Z" fill={accent} fillOpacity="0.5" />
          <path d="M380 57L382.5 51L380 49L377.5 51L380 57Z" fill={accent} fillOpacity="0.5" />
        </g>

        {/* Outer finials */}
        <path d="M12 32L4 29L12 26L17 32L12 38L4 35L12 32Z" stroke={stroke} strokeWidth="0.8" fill={stroke} fillOpacity="0.2" />
        <path d="M748 32L756 29L748 26L743 32L748 38L756 35L748 32Z" stroke={stroke} strokeWidth="0.8" fill={stroke} fillOpacity="0.2" />
      </svg>
    </div>
  );
}

export function KeyAndVinesDivider({className = '', tone = 'gold'}: DividerProps) {
  const stroke = tone === 'gold' ? '#C29A45' : '#123D2A';
  const accent = tone === 'gold' ? '#D9B96C' : '#176B48';

  return (
    <div className={`w-full flex items-center justify-center ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 680 52"
        fill="none"
        className="w-full max-w-2xl h-auto"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M10 26H246" stroke={stroke} strokeWidth="0.85" strokeOpacity="0.6" />
        <path d="M434 26H670" stroke={stroke} strokeWidth="0.85" strokeOpacity="0.6" />

        {/* Intertwined forest vines */}
        <path
          d="M170 26C188 14 210 14 226 26C210 38 188 38 170 26Z"
          stroke={stroke}
          strokeWidth="0.85"
          strokeOpacity="0.7"
        />
        <path
          d="M510 26C492 14 470 14 454 26C470 38 492 38 510 26Z"
          stroke={stroke}
          strokeWidth="0.85"
          strokeOpacity="0.7"
        />
        <circle cx="198" cy="26" r="2.2" fill={accent} fillOpacity="0.75" />
        <circle cx="482" cy="26" r="2.2" fill={accent} fillOpacity="0.75" />

        {/* Engraved Antique Warded Key */}
        <g stroke={accent} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Ornate Bow */}
          <path d="M276 26C276 17 284 11 293 11C302 11 308 17 308 26C308 35 302 41 293 41C284 41 276 35 276 26Z" />
          <path d="M284 26C284 21 288 18 293 18C298 18 301 21 301 26C301 31 298 34 293 34C288 34 284 31 284 26Z" strokeWidth="0.8" />
          <path d="M266 26H276M293 6V11M293 41V46" strokeWidth="0.9" />
          {/* Collar */}
          <path d="M312 20V32M317 22V30" />
          {/* Shaft */}
          <path d="M308 26H406" strokeWidth="1.35" />
          {/* Key Bit (wards) */}
          <path d="M380 26V38H387V32H393V38H402V26" />
          <path d="M387 26V30M395 26V31" strokeWidth="0.85" />
          {/* Tip finial */}
          <path d="M406 26L414 23L419 26L414 29L406 26Z" fill={accent} fillOpacity="0.45" />
        </g>

        {/* Small engraved stars */}
        <path d="M248 16L250 20L254 22L250 24L248 28L246 24L242 22L246 20L248 16Z" fill={stroke} fillOpacity="0.65" />
        <path d="M432 16L434 20L438 22L434 24L432 28L430 24L426 22L430 20L432 16Z" fill={stroke} fillOpacity="0.65" />
      </svg>
    </div>
  );
}

export function CrownFolioDivider({className = '', tone = 'gold'}: DividerProps) {
  const stroke = tone === 'gold' ? '#C29A45' : '#123D2A';
  const accent = tone === 'gold' ? '#D9B96C' : '#176B48';

  return (
    <div className={`w-full flex items-center justify-center ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 640 54"
        fill="none"
        className="w-full max-w-xl h-auto"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M16 30H252" stroke={stroke} strokeWidth="0.85" strokeOpacity="0.6" />
        <path d="M388 30H624" stroke={stroke} strokeWidth="0.85" strokeOpacity="0.6" />

        {/* Hellebore botanical flourishes */}
        <path d="M252 30C240 20 226 17 212 24C224 27 234 32 244 38" stroke={stroke} strokeWidth="0.9" />
        <path d="M388 30C400 20 414 17 428 24C416 27 406 32 396 38" stroke={stroke} strokeWidth="0.9" />

        {/* Engraved Medieval Crown */}
        <g stroke={accent} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M286 38L278 19L297 27L320 11L343 27L362 19L354 38H286Z"
            fill={stroke}
            fillOpacity="0.1"
          />
          <path d="M284 42H356" strokeWidth="1.1" />
          <circle cx="320" cy="8" r="2.2" fill={accent} />
          <circle cx="277" cy="16" r="1.8" fill={accent} />
          <circle cx="363" cy="16" r="1.8" fill={accent} />
          <path d="M320 23L324 29L320 35L316 29L320 23Z" strokeWidth="0.9" fill={accent} fillOpacity="0.4" />
          <circle cx="301" cy="31" r="1.5" fill={stroke} />
          <circle cx="339" cy="31" r="1.5" fill={stroke} />
        </g>
      </svg>
    </div>
  );
}

export function GrimoireAstrolabeDivider({className = '', tone = 'gold'}: DividerProps) {
  const stroke = tone === 'gold' ? '#C29A45' : '#123D2A';
  const accent = tone === 'gold' ? '#D9B96C' : '#176B48';

  return (
    <div className={`w-full flex items-center justify-center ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 640 58"
        fill="none"
        className="w-full max-w-xl h-auto"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M18 32H250" stroke={stroke} strokeWidth="0.85" strokeOpacity="0.6" />
        <path d="M390 32H622" stroke={stroke} strokeWidth="0.85" strokeOpacity="0.6" />

        {/* Astrolabe arc behind open grimoire */}
        <path d="M276 34A44 44 0 0 1 364 34" stroke={stroke} strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.7" />
        <path d="M288 34A32 32 0 0 1 352 34" stroke={stroke} strokeWidth="0.7" strokeOpacity="0.55" />

        {/* Open Illuminated Grimoire */}
        <g stroke={accent} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M320 22C308 17 293 17 282 22V44C293 39 308 39 320 44C332 39 347 39 358 44V22C347 17 332 17 320 22Z" fill={stroke} fillOpacity="0.09" />
          <path d="M320 22V44" />
          <path d="M290 27H311M290 32H309M290 37H307" strokeWidth="0.7" strokeOpacity="0.7" />
          <path d="M329 27H350M331 32H350M333 37H350" strokeWidth="0.7" strokeOpacity="0.7" />
          {/* Rising star & crescent */}
          <path d="M320 4L322 10L328 12L322 14L320 20L318 14L312 12L318 10L320 4Z" fill={accent} fillOpacity="0.8" strokeWidth="0.6" />
        </g>
      </svg>
    </div>
  );
}
