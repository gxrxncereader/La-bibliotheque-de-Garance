import React from 'react';
import {SPICY_LEVELS} from '../data/defaultLibrary';

interface SpicyIndicatorProps {
  level?: number;
  size?: 'xs' | 'sm' | 'md';
  showLabel?: boolean;
  showZero?: boolean;
  tone?: 'parchment' | 'dark';
  className?: string;
}

export function getSpicyMeta(level?: number) {
  const clamped =
    typeof level === 'number' && !Number.isNaN(level)
      ? Math.max(0, Math.min(3, Math.round(level)))
      : 0;
  return SPICY_LEVELS.find((item) => item.level === clamped) ?? SPICY_LEVELS[0];
}

/** Refined botanical chili pepper engraving in Burgundy & Aged Brass */
export function ChiliIcon({
  filled = true,
  tone = 'parchment',
  className = 'w-3.5 h-3.5',
}: {
  filled?: boolean;
  tone?: 'parchment' | 'dark';
  className?: string;
}) {
  const bodyFill = filled
    ? tone === 'dark'
      ? '#DFC07A'
      : '#6A2336'
    : 'none';
  const bodyStroke = filled
    ? tone === 'dark'
      ? '#DFC07A'
      : '#4E1D2B'
    : tone === 'dark'
      ? 'rgba(223,192,122,0.35)'
      : 'rgba(78,29,43,0.28)';
  const stemStroke = tone === 'dark' ? '#C8A252' : '#9E7D38';

  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Curved botanical stem & calyx */}
      <path
        d="M12.5 3.2C13.6 2.6 15 3.1 15.6 4.4M12.5 5.6C12.9 4.5 13.7 3.7 14.5 3.4"
        stroke={stemStroke}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M10.4 6.2C11.4 5.3 13 5.5 13.9 6.6"
        stroke={stemStroke}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Slender curved chili silhouette */}
      <path
        d="M13.6 6.7C14.7 8.4 14.2 11.4 12.1 13.8C10.1 16.1 7.1 17.3 4.5 17.1C3.9 17.05 3.6 16.5 4.1 16.1C5.9 14.9 7.4 13.6 8.5 11.8C9.5 10.1 9.6 8.2 10.4 6.6C11.2 5.7 12.8 5.6 13.6 6.7Z"
        fill={bodyFill}
        stroke={bodyStroke}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {filled && (
        <path
          d="M11.6 8.3C11.4 10.1 10.5 11.9 9 13.4"
          stroke={tone === 'dark' ? '#0D1626' : '#DFC07A'}
          strokeOpacity="0.65"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function SpicyIndicator({
  level = 0,
  size = 'sm',
  showLabel = false,
  showZero = false,
  tone = 'parchment',
  className = '',
}: SpicyIndicatorProps) {
  const meta = getSpicyMeta(level);
  if (meta.level === 0 && !showZero) return null;

  const iconSize =
    size === 'xs'
      ? 'w-3.5 h-3.5'
      : size === 'md'
        ? 'w-4 h-4'
        : 'w-3.5 h-3.5';

  return (
    <span
      title={meta.description}
      aria-label={`Niveau spicy : ${meta.description}`}
      className={`inline-flex items-center gap-1 ${className}`}
    >
      {meta.level > 0 ? (
        <span className="inline-flex items-center -space-x-0.5">
          {Array.from({length: meta.level}).map((_, idx) => (
            <ChiliIcon key={idx} filled tone={tone} className={iconSize} />
          ))}
        </span>
      ) : (
        <ChiliIcon filled={false} tone={tone} className={iconSize} />
      )}
      {showLabel && (
        <span
          className={`font-serif text-xs ${
            tone === 'dark' ? 'text-[#DFC07A]' : 'text-[#4E1D2B]'
          }`}
        >
          {meta.shortLabel}
        </span>
      )}
    </span>
  );
}
