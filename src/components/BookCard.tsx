import React from 'react';
import {useRouter} from '../context/RouterContext';
import {Livre} from '../types/library';
import {formatFrenchDate} from '../utils/libraryEngine';
import {BookCover} from './BookCover';

interface BookCardProps {
  livre: Livre;
  subtitleNote?: string;
  showDate?: boolean;
}

export function BookCard({livre, subtitleNote, showDate = false}: BookCardProps) {
  const {openBook, hrefFor} = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    openBook(livre.id);
  };

  return (
    <article className="group flex flex-col">
      <a
        href={hrefFor('livre', livre.id)}
        onClick={handleClick}
        className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B96C]"
      >
        <div className="relative transition-transform duration-200 ease-out group-hover:-translate-y-1.5">
          <BookCover livre={livre} size="md" />
        </div>

        {/* Clean unboxed editorial metadata (zero-pill discipline) */}
        <div className="mt-4 flex flex-1 flex-col">
          <p className="font-serif text-xs tracking-wide text-[#D9B96C]">
            <span>{livre.genrePrincipal}</span>
            {livre.editeur && (
              <>
                <span aria-hidden="true" className="mx-1.5 text-[#C29A45]/60">
                  ·
                </span>
                <span className="text-[#E9DFC9]/70">{livre.editeur}</span>
              </>
            )}
          </p>

          <h3 className="mt-1.5 font-display text-base sm:text-[17px] font-medium leading-snug text-[#F7F1E3] group-hover:text-[#D9B96C] transition-colors line-clamp-2">
            {livre.titre}
          </h3>

          <p className="mt-1 font-serif text-sm italic text-[#E9DFC9]/80 line-clamp-1">
            {livre.auteur}
          </p>

          {subtitleNote ? (
            <p className="mt-2 border-t border-[#C29A45]/20 pt-2 font-serif text-xs text-[#E9DFC9]/65 line-clamp-2">
              {subtitleNote}
            </p>
          ) : (
            (livre.ambiances.length > 0 || livre.tropes.length > 0) && (
              <p className="mt-2 border-t border-[#C29A45]/20 pt-2 font-serif text-xs text-[#E9DFC9]/65 line-clamp-1">
                {[...livre.ambiances.slice(0, 1), ...livre.tropes.slice(0, 2)].join(' · ')}
              </p>
            )
          )}

          {(showDate || livre.exemple) && (
            <p className="mt-1.5 font-serif text-[11px] text-[#C29A45]/80 tabular-nums">
              {showDate && <span>Ajouté le {formatFrenchDate(livre.dateAjout)}</span>}
              {showDate && livre.exemple && <span className="mx-1.5">·</span>}
              {livre.exemple && <span>Livre d’exemple</span>}
            </p>
          )}
        </div>
      </a>
    </article>
  );
}
