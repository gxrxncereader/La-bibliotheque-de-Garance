import React from 'react';

interface IlluminatedDropCapProps {
  text: string;
  className?: string;
  variant?: 'dark' | 'vellum';
}

/**
 * Authentic medieval illuminated drop cap (lettrine) with fine botanical filigree box.
 */
export function IlluminatedDropCap({
  text,
  className = '',
  variant = 'dark',
}: IlluminatedDropCapProps) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const firstChar = trimmed.charAt(0).toUpperCase();
  const rest = trimmed.slice(1);

  const isVellum = variant === 'vellum';

  return (
    <p className={`leading-[1.82] ${className}`}>
      <span
        className={`relative float-left mr-3.5 mt-1 mb-1 flex h-14 w-14 select-none items-center justify-center border font-display text-3xl font-semibold ${
          isVellum
            ? 'border-[#123D2A]/60 bg-[#123D2A] text-[#D9B96C]'
            : 'border-[#C29A45]/70 bg-[#061E15] text-[#D9B96C]'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 56 56"
          fill="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <rect
            x="3.5"
            y="3.5"
            width="49"
            height="49"
            stroke="#C29A45"
            strokeOpacity="0.45"
            strokeWidth="0.75"
          />
          {/* Subtle botanical filigree inside drop cap */}
          <path
            d="M6 16C12 14 14 12 16 6M50 16C44 14 42 12 40 6M6 40C12 42 14 44 16 50M50 40C44 42 42 44 40 50"
            stroke="#C29A45"
            strokeOpacity="0.48"
            strokeWidth="0.85"
          />
        </svg>
        <span className="relative z-10 leading-none">{firstChar}</span>
      </span>
      <span className="sr-only">{firstChar}</span>
      {rest}
    </p>
  );
}
