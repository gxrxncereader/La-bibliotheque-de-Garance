import React, {useEffect, useRef} from 'react';
import {useRouter} from '../context/RouterContext';
import {Livre} from '../types/library';
import {formatFrenchDate, formatPublicAuthor} from '../utils/libraryEngine';
import {BookCover} from './BookCover';
import {SpicyIndicator} from './SpicyIndicator';

interface BookCardProps {
  livre: Livre;
  subtitleNote?: string;
  showDate?: boolean;
  shape?: 'classic' | 'arch';
  compact?: boolean;
}

let activeHoveredBookCount = 0;

function incrementBookHover() {
  activeHoveredBookCount += 1;
  document.documentElement.classList.add('book-hover-active');
}

function decrementBookHover() {
  activeHoveredBookCount = Math.max(0, activeHoveredBookCount - 1);
  if (activeHoveredBookCount === 0) {
    document.documentElement.classList.remove('book-hover-active');
  }
}

export function BookCard({
  livre,
  subtitleNote,
  showDate = false,
  shape = 'classic',
  compact = false,
}: BookCardProps) {
  const {openBook, hrefFor} = useRouter();
  const isHoveredRef = useRef(false);
  const publicAuthor = formatPublicAuthor(livre.auteur);
  const spicyLevel = livre.spicy ?? 0;

  useEffect(() => {
    return () => {
      if (isHoveredRef.current) {
        isHoveredRef.current = false;
        decrementBookHover();
      }
    };
  }, []);

  const handleMouseEnter = () => {
    if (!isHoveredRef.current) {
      isHoveredRef.current = true;
      incrementBookHover();
    }
  };

  const handleMouseLeave = () => {
    if (isHoveredRef.current) {
      isHoveredRef.current = false;
      decrementBookHover();
    }
  };

  // Limit displayed descriptive tags under each card to at most 2 concise tags
  // preferring short labels so tags stay readable without mid-word truncation
  const candidateHighlights = Array.from(
    new Set([
      ...(livre.ambiances ?? []),
      ...(livre.geographie ?? []),
      ...(livre.tropes ?? []),
    ]),
  )
    .map((tag) => tag.trim())
    .filter(Boolean);

  const shortFirst = [
    ...candidateHighlights.filter((tag) => tag.length <= 20),
    ...candidateHighlights.filter((tag) => tag.length > 20),
  ];

  const conciseHighlights: string[] = [];
  let charBudget = compact ? 30 : 38;
  for (const tag of shortFirst) {
    if (conciseHighlights.length >= 2) break;
    if (conciseHighlights.length === 0) {
      conciseHighlights.push(tag);
      charBudget -= tag.length;
    } else if (tag.length + 3 <= charBudget) {
      conciseHighlights.push(tag);
      break;
    }
  }

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    openBook(livre.id);
  };

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <a
        href={hrefFor('livre', livre.id)}
        onClick={handleClick}
        className={`flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A252] ${
          compact ? 'mx-auto w-full max-w-[195px]' : ''
        }`}
      >
        <div className="book-stage-3d relative w-full">
          {/* Local fairy twinkle sparkles appearing softly around the cover on hover */}
          <svg
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="card-sparkle pointer-events-none absolute -left-2.5 top-6 z-20 h-3.5 w-3.5 drop-shadow-[0_0_5px_rgba(200,162,82,0.8)]"
          >
            <path
              d="M8 0.5L9.5 6.5L15.5 8L9.5 9.5L8 15.5L6.5 9.5L0.5 8L6.5 6.5L8 0.5Z"
              fill="#DFC07A"
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="card-sparkle pointer-events-none absolute -right-2 bottom-10 z-20 h-3 w-3 drop-shadow-[0_0_5px_rgba(200,162,82,0.8)]"
            style={{animationDelay: '0.45s'}}
          >
            <path
              d="M8 0.5L9.5 6.5L15.5 8L9.5 9.5L8 15.5L6.5 9.5L0.5 8L6.5 6.5L8 0.5Z"
              fill="#C8A252"
            />
          </svg>

          <div className={shape === 'arch' ? 'book-tilt-3d fairy-arch-tilt' : 'book-tilt-3d rounded-[8px]'}>
            <BookCover livre={livre} size={compact ? 'sm' : 'md'} shape={shape} />
          </div>
        </div>

        {/* Clean editorial metadata on parchment ground */}
        <div className={`flex flex-1 flex-col ${compact ? 'mt-2.5' : 'mt-4'}`}>
          <div className="flex items-center justify-between gap-1.5">
            <p
              className={`font-serif text-[#4E1D2B] truncate ${
                compact ? 'text-[11px] leading-tight' : 'text-xs'
              }`}
            >
              <span className="font-medium">{livre.genrePrincipal}</span>
              {livre.editeur && (
                <>
                  <span aria-hidden="true" className="mx-1 text-[#C8A252]">
                    ·
                  </span>
                  <span className="text-[#4A5362]">{livre.editeur}</span>
                </>
              )}
            </p>
            {spicyLevel > 0 && (
              <SpicyIndicator level={spicyLevel} size="xs" className="shrink-0" />
            )}
          </div>

          <h3
            className={`font-display font-semibold leading-[1.28] text-[#141A24] group-hover:text-[#4E1D2B] transition-colors line-clamp-2 ${
              compact ? 'mt-1 text-[14.5px] sm:text-[15px]' : 'mt-1.5 text-lg sm:text-[19px]'
            }`}
          >
            {livre.titre}
          </h3>

          <p
            className={`font-serif italic text-[#4A5362] line-clamp-1 ${
              compact ? 'mt-0.5 text-xs' : 'mt-1 text-sm'
            }`}
          >
            {publicAuthor}
          </p>

          {subtitleNote ? (
            <p
              className={`border-t border-[#DFD6C3] font-serif text-[#4A5362] line-clamp-2 ${
                compact ? 'mt-2 pt-1.5 text-[11px] leading-snug' : 'mt-2.5 pt-2 text-xs'
              }`}
            >
              {subtitleNote}
            </p>
          ) : (
            conciseHighlights.length > 0 && (
              <div
                className={`border-t border-[#DFD6C3] font-serif text-[#4A5362] flex flex-wrap items-center gap-x-1.5 gap-y-0.5 ${
                  compact ? 'mt-2 pt-1.5 text-[11px] leading-snug' : 'mt-2.5 pt-2 text-xs leading-snug'
                }`}
              >
                {conciseHighlights.map((tag, idx) => (
                  <React.Fragment key={tag}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-[#C8A252]">
                        ·
                      </span>
                    )}
                    <span className="truncate max-w-full">{tag}</span>
                  </React.Fragment>
                ))}
              </div>
            )
          )}

          {showDate && (
            <p
              className={`font-serif text-[#7A6B4F] tabular-nums ${
                compact ? 'mt-1 text-[10.5px]' : 'mt-1.5 text-[11px]'
              }`}
            >
              Ajouté le {formatFrenchDate(livre.dateAjout)}
            </p>
          )}
        </div>
      </a>
    </article>
  );
}
