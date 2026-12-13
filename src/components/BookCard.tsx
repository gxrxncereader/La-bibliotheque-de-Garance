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

  // Limit displayed descriptive tags under each card to 2–3 max for airy editorial balance
  const conciseHighlights = [
    ...livre.ambiances.slice(0, 1),
    ...(livre.geographie ?? []).slice(0, 1),
    ...livre.tropes.slice(0, 2),
  ].slice(0, 3);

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
        className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A252]"
      >
        <div className="book-stage-3d relative">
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

          <div className="book-tilt-3d rounded-[8px]">
            <BookCover livre={livre} size="md" shape={shape} />
          </div>
        </div>

        {/* Clean editorial metadata on parchment ground */}
        <div className="mt-4 flex flex-1 flex-col">
          <div className="flex items-center justify-between gap-2">
            <p className="font-serif text-xs text-[#4E1D2B] truncate">
              <span className="font-medium">{livre.genrePrincipal}</span>
              {livre.editeur && (
                <>
                  <span aria-hidden="true" className="mx-1.5 text-[#C8A252]">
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

          <h3 className="mt-1.5 font-display text-lg sm:text-[19px] font-semibold leading-snug text-[#141A24] group-hover:text-[#4E1D2B] transition-colors line-clamp-2">
            {livre.titre}
          </h3>

          <p className="mt-1 font-serif text-sm italic text-[#4A5362] line-clamp-1">
            {publicAuthor}
          </p>

          {subtitleNote ? (
            <p className="mt-2.5 border-t border-[#DFD6C3] pt-2 font-serif text-xs text-[#4A5362] line-clamp-2">
              {subtitleNote}
            </p>
          ) : (
            conciseHighlights.length > 0 && (
              <p className="mt-2.5 border-t border-[#DFD6C3] pt-2 font-serif text-xs text-[#4A5362] line-clamp-1">
                {conciseHighlights.join(' · ')}
              </p>
            )
          )}

          {showDate && (
            <p className="mt-1.5 font-serif text-[11px] text-[#7A6B4F] tabular-nums">
              Ajouté le {formatFrenchDate(livre.dateAjout)}
            </p>
          )}
        </div>
      </a>
    </article>
  );
}
