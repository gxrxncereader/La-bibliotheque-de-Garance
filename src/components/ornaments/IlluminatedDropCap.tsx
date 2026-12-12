import React from 'react';

interface IlluminatedDropCapProps {
  text: string;
  className?: string;
  variant?: 'midnight' | 'burgundy' | 'forest';
}

/**
 * Illuminated publishing-house drop cap (lettrine) in Playfair Display.
 */
export function IlluminatedDropCap({
  text,
  className = '',
  variant = 'midnight',
}: IlluminatedDropCapProps) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const paragraphs = trimmed
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const firstParagraph = paragraphs[0] ?? trimmed;
  const remainingParagraphs = paragraphs.slice(1);

  const firstChar = firstParagraph.charAt(0).toUpperCase();
  const rest = firstParagraph.slice(1);

  const boxStyle =
    variant === 'burgundy'
      ? 'border-[#C8A252]/70 bg-[#4E1D2B] text-[#F8F5EE]'
      : variant === 'forest'
        ? 'border-[#C8A252]/70 bg-[#1B3B2B] text-[#F8F5EE]'
        : 'border-[#C8A252]/70 bg-[#0D1626] text-[#DFC07A]';

  return (
    <div className={className}>
      <p className="leading-[1.85] whitespace-pre-line">
        <span
          className={`relative float-left mr-3.5 mt-1.5 mb-1 flex h-14 w-14 select-none items-center justify-center border font-display text-[2rem] font-semibold italic ${boxStyle}`}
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
              stroke="#C8A252"
              strokeOpacity="0.5"
              strokeWidth="0.75"
            />
            <path
              d="M6 16C12 14 14 12 16 6M50 16C44 14 42 12 40 6M6 40C12 42 14 44 16 50M50 40C44 42 42 44 40 50"
              stroke="#C8A252"
              strokeOpacity="0.55"
              strokeWidth="0.85"
            />
          </svg>
          <span className="relative z-10 leading-none">{firstChar}</span>
        </span>
        <span className="sr-only">{firstChar}</span>
        {rest}
      </p>
      {remainingParagraphs.map((paragraph, idx) => (
        <p key={idx} className="mt-3.5 leading-[1.85] whitespace-pre-line">
          {paragraph}
        </p>
      ))}
    </div>
  );
}
