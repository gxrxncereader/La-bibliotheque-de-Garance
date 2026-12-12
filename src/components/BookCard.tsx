import React from 'react';
import {useRouter} from '../context/RouterContext';
import {Livre} from '../types/library';
import {formatFrenchDate, formatPublicAuthor} from '../utils/libraryEngine';
import {BookCover} from './BookCover';
import {SpicyIndicator} from './SpicyIndicator';

interface BookCardProps {
  livre: Livre;
  subtitleNote?: string;
  showDate?: boolean;
}

export function BookCard({livre, subtitleNote, showDate = false}: BookCardProps) {
  const {openBook, hrefFor} = useRouter();
  const publicAuthor = formatPublicAuthor(livre.auteur);
  const spicyLevel = livre.spicy ?? 0;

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
    <article className="group flex flex-col">
      <a
        href={hrefFor('livre', livre.id)}
        onClick={handleClick}
        className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8A252]"
      >
        <div className="relative transition-transform duration-200 ease-out group-hover:-translate-y-1.5">
          <BookCover livre={livre} size="md" />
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
