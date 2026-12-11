import React, {useState} from 'react';
import {BindingMotif, Livre} from '../types/library';

interface BookCoverProps {
  livre: Pick<Livre, 'titre' | 'auteur' | 'couverture' | 'genrePrincipal' | 'exemple' | 'motifReliure'>;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const BINDING_PALETTES: Record<
  BindingMotif,
  {bg: string; glow: string; border: string}
> = {
  couronne: {
    bg: 'linear-gradient(155deg, #164C35 0%, #0D3323 55%, #072016 100%)',
    glow: 'radial-gradient(circle at 50% 42%, rgba(217,185,108,0.18), transparent 64%)',
    border: '#C29A45',
  },
  grimoire: {
    bg: 'linear-gradient(155deg, #0F3B29 0%, #09261B 58%, #051811 100%)',
    glow: 'radial-gradient(circle at 50% 42%, rgba(23,107,72,0.34), transparent 65%)',
    border: '#D9B96C',
  },
  dragon: {
    bg: 'linear-gradient(155deg, #1B4E37 0%, #103223 58%, #071C13 100%)',
    glow: 'radial-gradient(circle at 50% 40%, rgba(194,154,69,0.22), transparent 64%)',
    border: '#C29A45',
  },
  fleur: {
    bg: 'linear-gradient(155deg, #1D5E41 0%, #123D2A 56%, #082419 100%)',
    glow: 'radial-gradient(circle at 50% 42%, rgba(57,118,77,0.34), transparent 65%)',
    border: '#D9B96C',
  },
  cle: {
    bg: 'linear-gradient(155deg, #123E2D 0%, #0A281C 58%, #051610 100%)',
    glow: 'radial-gradient(circle at 50% 42%, rgba(194,154,69,0.2), transparent 64%)',
    border: '#C29A45',
  },
  lanterne: {
    bg: 'linear-gradient(155deg, #154B36 0%, #0C2F21 58%, #061D14 100%)',
    glow: 'radial-gradient(circle at 50% 38%, rgba(217,185,108,0.24), transparent 62%)',
    border: '#D9B96C',
  },
  epee: {
    bg: 'linear-gradient(155deg, #174631 0%, #0D2D1F 56%, #061B12 100%)',
    glow: 'radial-gradient(circle at 50% 42%, rgba(23,107,72,0.3), transparent 64%)',
    border: '#C29A45',
  },
  astrolabe: {
    bg: 'linear-gradient(155deg, #0E3D2B 0%, #08251A 56%, #04150F 100%)',
    glow: 'radial-gradient(circle at 50% 40%, rgba(217,185,108,0.22), transparent 64%)',
    border: '#D9B96C',
  },
};

function BindingEmblem({motif}: {motif: BindingMotif}) {
  switch (motif) {
    case 'dragon':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C29A45" strokeWidth="0.9" strokeOpacity="0.6" />
          <path d="M22 46C30 30 42 26 48 36C54 26 66 30 74 46C65 44 59 49 56 56C52 48 44 48 40 56C37 49 31 44 22 46Z" stroke="#D9B96C" strokeWidth="1.25" fill="#C29A45" fillOpacity="0.14" strokeLinejoin="round" />
          <path d="M48 22V74M43 66L48 74L53 66" stroke="#D9B96C" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="48" cy="40" r="3" fill="#D9B96C" />
        </svg>
      );
    case 'couronne':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C29A45" strokeWidth="0.9" strokeOpacity="0.6" />
          <path d="M25 56L20 34L35 43L48 25L61 43L76 34L71 56H25Z" stroke="#D9B96C" strokeWidth="1.3" fill="#C29A45" fillOpacity="0.15" strokeLinejoin="round" />
          <path d="M24 62H72" stroke="#D9B96C" strokeWidth="1.1" />
          <path d="M30 68C38 74 58 74 66 68" stroke="#C29A45" strokeWidth="0.9" />
          <circle cx="48" cy="21" r="2.5" fill="#D9B96C" />
          <path d="M48 41L52 47L48 53L44 47L48 41Z" fill="#D9B96C" fillOpacity="0.6" />
        </svg>
      );
    case 'cle':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C29A45" strokeWidth="0.9" strokeOpacity="0.6" />
          <circle cx="48" cy="30" r="11" stroke="#D9B96C" strokeWidth="1.35" fill="#C29A45" fillOpacity="0.12" />
          <circle cx="48" cy="30" r="5" stroke="#D9B96C" strokeWidth="0.9" />
          <path d="M48 41V74M43 46H53M48 60H58V65H53V71H59" stroke="#D9B96C" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M34 30H27M69 30H62" stroke="#C29A45" strokeWidth="0.9" />
        </svg>
      );
    case 'fleur':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C29A45" strokeWidth="0.9" strokeOpacity="0.6" />
          <path d="M48 22C54 32 54 42 48 48C42 42 42 32 48 22Z" stroke="#D9B96C" strokeWidth="1.2" fill="#C29A45" fillOpacity="0.14" />
          <path d="M48 48C58 42 68 42 74 48C68 54 58 54 48 48Z" stroke="#D9B96C" strokeWidth="1.2" fill="#C29A45" fillOpacity="0.12" />
          <path d="M48 48C38 42 28 42 22 48C28 54 38 54 48 48Z" stroke="#D9B96C" strokeWidth="1.2" fill="#C29A45" fillOpacity="0.12" />
          <path d="M48 48C53 56 52 67 48 75C44 67 43 56 48 48Z" stroke="#D9B96C" strokeWidth="1.2" fill="#39764D" fillOpacity="0.3" />
          <path d="M31 31C39 34 44 40 48 48M65 31C57 34 52 40 48 48" stroke="#C29A45" strokeWidth="0.9" />
          <circle cx="48" cy="48" r="3.2" fill="#D9B96C" />
        </svg>
      );
    case 'lanterne':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C29A45" strokeWidth="0.9" strokeOpacity="0.6" />
          <circle cx="48" cy="22" r="4" stroke="#D9B96C" strokeWidth="1.1" />
          <path d="M37 33L48 26L59 33H37Z" stroke="#D9B96C" strokeWidth="1.2" fill="#C29A45" fillOpacity="0.16" />
          <path d="M38 33L34 61H62L58 33M48 33V61M36 61L41 68H55L60 61" stroke="#D9B96C" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M48 39L50.5 45.5L56 48L50.5 50.5L48 57L45.5 50.5L40 48L45.5 45.5L48 39Z" fill="#D9B96C" fillOpacity="0.85" />
        </svg>
      );
    case 'epee':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C29A45" strokeWidth="0.9" strokeOpacity="0.6" />
          <path d="M48 16L52 24V58H44V24L48 16Z" stroke="#D9B96C" strokeWidth="1.2" fill="#C29A45" fillOpacity="0.14" strokeLinejoin="round" />
          <path d="M48 18V58M33 58H63M48 58V74M44 74H52" stroke="#D9B96C" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M34 38C26 42 26 52 35 55M62 38C70 42 70 52 61 55" stroke="#C29A45" strokeWidth="1" />
        </svg>
      );
    case 'astrolabe':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="36" stroke="#C29A45" strokeWidth="1" strokeOpacity="0.7" />
          <circle cx="48" cy="48" r="24" stroke="#D9B96C" strokeWidth="1.1" />
          <ellipse cx="48" cy="48" rx="33" ry="12" transform="rotate(-30 48 48)" stroke="#D9B96C" strokeWidth="0.95" />
          <ellipse cx="48" cy="48" rx="33" ry="12" transform="rotate(30 48 48)" stroke="#D9B96C" strokeWidth="0.95" />
          <path d="M48 12V84M12 48H84" stroke="#C29A45" strokeWidth="0.7" strokeOpacity="0.5" />
          <circle cx="48" cy="48" r="4" fill="#D9B96C" />
        </svg>
      );
    case 'grimoire':
    default:
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C29A45" strokeWidth="0.9" strokeOpacity="0.6" />
          <path d="M48 36C39 32 29 32 21 36V64C29 60 39 60 48 64C57 60 67 60 75 64V36C67 32 57 32 48 36Z" stroke="#D9B96C" strokeWidth="1.25" fill="#C29A45" fillOpacity="0.14" strokeLinejoin="round" />
          <path d="M48 36V64" stroke="#D9B96C" strokeWidth="1.1" />
          <path d="M48 19L50.5 25L56 27.5L50.5 30L48 35L45.5 30L40 27.5L45.5 25L48 19Z" fill="#D9B96C" fillOpacity="0.8" />
          <path d="M29 44H42M29 50H41M54 44H67M55 50H67" stroke="#C29A45" strokeWidth="0.85" strokeLinecap="round" />
        </svg>
      );
  }
}

export function BookCover({livre, size = 'md', className = ''}: BookCoverProps) {
  const [imageError, setImageError] = useState(false);
  const hasRealCover = Boolean(livre.couverture && livre.couverture.trim()) && !imageError;
  const motif: BindingMotif = livre.motifReliure ?? 'grimoire';
  const palette = BINDING_PALETTES[motif];

  const titleSize =
    size === 'lg'
      ? 'text-lg sm:text-xl leading-snug'
      : size === 'sm'
        ? 'text-xs leading-tight'
        : 'text-sm sm:text-base leading-snug';

  const emblemSize =
    size === 'lg' ? 'w-28 h-28' : size === 'sm' ? 'w-12 h-12' : 'w-20 h-20';

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-[2px] border border-[#C29A45]/40 bg-[#08291D] book-spine-shadow ${className}`}
    >
      {hasRealCover ? (
        <>
          <img
            src={livre.couverture}
            alt={`Couverture de ${livre.titre}`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {/* Subtle spine crease lighting over real book covers */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/45 via-white/10 to-transparent"
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          className="relative flex h-full w-full flex-col justify-between p-3.5 sm:p-4 text-center"
          style={{background: palette.bg}}
        >
          {/* Radial gilded depth */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{background: palette.glow}}
            aria-hidden="true"
          />
          {/* Raised spine crease */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/55 via-[#D9B96C]/15 to-transparent border-r border-[#C29A45]/20"
            aria-hidden="true"
          />
          {/* Blind-tooled antique folio border */}
          <div
            className="pointer-events-none absolute inset-2.5 border border-[#C29A45]/45"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-[14px] border border-[#C29A45]/20"
            aria-hidden="true"
          />

          {/* Top genre engraving line */}
          <div className="relative z-10 pl-2 pt-2">
            <p className="font-serif text-[10px] tracking-[0.14em] text-[#D9B96C]/85 truncate">
              {livre.genrePrincipal}
            </p>
          </div>

          {/* Center Engraved Emblem */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center pl-2">
            <div className={`${emblemSize} mb-2.5 opacity-95`}>
              <BindingEmblem motif={motif} />
            </div>
            <h4
              className={`font-display font-medium text-[#F7F1E3] line-clamp-3 px-1.5 ${titleSize}`}
            >
              {livre.titre}
            </h4>
            {size !== 'sm' && (
              <p className="mt-1.5 font-serif text-[11px] italic text-[#E9DFC9]/75 line-clamp-1 px-1">
                {livre.auteur.replace(/\s*\(Exemple\)\s*/i, '')}
              </p>
            )}
          </div>

          {/* Bottom colophon line */}
          <div className="relative z-10 pl-2 pb-1.5">
            <div className="mx-auto mb-1.5 h-px w-10 bg-[#C29A45]/45" />
            <p className="font-serif text-[10px] text-[#D9B96C]/75">
              {livre.exemple ? 'Couverture à ajouter' : 'Reliure de la bibliothèque'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
