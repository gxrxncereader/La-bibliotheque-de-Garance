import React, {useEffect, useId, useRef, useState} from 'react';
import {BindingMotif, Livre} from '../types/library';
import {
  COVER_CACHE_CLEARED_EVENT,
  COVER_CACHE_KEY,
  fetchAutoBookCover,
  getCachedCoverUrl,
  normalizeFullTitleForCoverSearch,
  removeCoverCacheEntry,
} from '../utils/coverLookup';
import {formatPublicAuthor, normalizeText} from '../utils/libraryEngine';
import {WaxSealBadge} from './WaxSealBadge';

interface BookCoverProps {
  livre: Pick<
    Livre,
    'titre' | 'auteur' | 'couverture' | 'genrePrincipal' | 'exemple' | 'motifReliure'
  > & {
    id?: string;
    editeur?: string;
    coupDeCoeur?: boolean;
    infosComplementaires?: Livre['infosComplementaires'];
  };
  size?: 'sm' | 'md' | 'lg';
  shape?: 'classic' | 'arch';
  showWaxSeal?: boolean;
  className?: string;
}

interface BindingTheme {
  bg: string;
  glow: string;
  foil: string;
  foilSoft: string;
  starry?: boolean;
}

const GENRE_BINDING_THEMES: Record<string, BindingTheme> = {
  // Bordeaux cuir profond — Romantasy
  burgundy: {
    bg: 'linear-gradient(155deg, #642637 0%, #4E1D2B 52%, #2B0D16 100%)',
    glow: 'radial-gradient(circle at 50% 40%, rgba(223,192,122,0.2), transparent 64%)',
    foil: '#DFC07A',
    foilSoft: 'rgba(200,162,82,0.48)',
  },
  // Bleu nuit étoilé — High Fantasy & Fantasy Gothique
  midnight: {
    bg: 'linear-gradient(155deg, #1D3050 0%, #132138 54%, #091120 100%)',
    glow: 'radial-gradient(circle at 50% 38%, rgba(200,162,82,0.22), transparent 64%)',
    foil: '#DFC07A',
    foilSoft: 'rgba(200,162,82,0.48)',
    starry: true,
  },
  // Vert émeraude sombre — Fantasy Botanique
  emerald: {
    bg: 'linear-gradient(155deg, #244F39 0%, #1B3B2B 54%, #0D2017 100%)',
    glow: 'radial-gradient(circle at 50% 42%, rgba(223,192,122,0.18), transparent 64%)',
    foil: '#DFC07A',
    foilSoft: 'rgba(200,162,82,0.45)',
  },
  // Prune profond — Dark Fantasy
  plum: {
    bg: 'linear-gradient(155deg, #3D224A 0%, #2B1636 54%, #170A1F 100%)',
    glow: 'radial-gradient(circle at 50% 40%, rgba(223,192,122,0.2), transparent 64%)',
    foil: '#DFC07A',
    foilSoft: 'rgba(200,162,82,0.46)',
  },
  // Brun reliure cuir ancien — Fantasy Médiévale
  leather: {
    bg: 'linear-gradient(155deg, #563726 0%, #3E2619 54%, #22130B 100%)',
    glow: 'radial-gradient(circle at 50% 40%, rgba(223,192,122,0.22), transparent 64%)',
    foil: '#E3C685',
    foilSoft: 'rgba(200,162,82,0.48)',
  },
};

const FALLBACK_THEME_KEYS = [
  'midnight',
  'burgundy',
  'emerald',
  'plum',
  'leather',
] as const;

function pickBindingTheme(genre: string, titre: string): BindingTheme {
  const g = normalizeText(genre);
  if (g.includes('romantasy') || g.includes('romance') || g.includes('regency')) {
    return GENRE_BINDING_THEMES.burgundy;
  }
  if (g.includes('dark') || g.includes('sombre') || g.includes('dystopie')) {
    return GENRE_BINDING_THEMES.plum;
  }
  if (g.includes('cozy') || g.includes('botanique') || g.includes('low')) {
    return GENRE_BINDING_THEMES.emerald;
  }
  if (g.includes('medieval') || g.includes('steampunk') || g.includes('victorian')) {
    return GENRE_BINDING_THEMES.leather;
  }
  if (g.includes('high') || g.includes('epic') || g.includes('urban') || g.includes('young adult')) {
    return GENRE_BINDING_THEMES.midnight;
  }

  // Deterministic variety across all 5 palettes
  const seed = (g + titre)
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const key = FALLBACK_THEME_KEYS[seed % FALLBACK_THEME_KEYS.length];
  return GENRE_BINDING_THEMES[key];
}

function BindingEmblem({motif}: {motif: BindingMotif}) {
  switch (motif) {
    case 'dragon':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C8A252" strokeWidth="0.9" strokeOpacity="0.65" />
          <path d="M22 46C30 30 42 26 48 36C54 26 66 30 74 46C65 44 59 49 56 56C52 48 44 48 40 56C37 49 31 44 22 46Z" stroke="#DFC07A" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.14" strokeLinejoin="round" />
          <path d="M48 22V74M43 66L48 74L53 66" stroke="#DFC07A" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="48" cy="40" r="3" fill="#DFC07A" />
        </svg>
      );
    case 'couronne':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C8A252" strokeWidth="0.9" strokeOpacity="0.65" />
          <path d="M25 56L20 34L35 43L48 25L61 43L76 34L71 56H25Z" stroke="#DFC07A" strokeWidth="1.25" fill="#C8A252" fillOpacity="0.16" strokeLinejoin="round" />
          <path d="M24 62H72" stroke="#DFC07A" strokeWidth="1.1" />
          <path d="M30 68C38 74 58 74 66 68" stroke="#C8A252" strokeWidth="0.9" />
          <circle cx="48" cy="21" r="2.5" fill="#DFC07A" />
          <path d="M48 41L52 47L48 53L44 47L48 41Z" fill="#DFC07A" fillOpacity="0.6" />
        </svg>
      );
    case 'cle':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C8A252" strokeWidth="0.9" strokeOpacity="0.65" />
          <circle cx="48" cy="30" r="11" stroke="#DFC07A" strokeWidth="1.3" fill="#C8A252" fillOpacity="0.14" />
          <circle cx="48" cy="30" r="5" stroke="#DFC07A" strokeWidth="0.9" />
          <path d="M48 41V74M43 46H53M48 60H58V65H53V71H59" stroke="#DFC07A" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M34 30H27M69 30H62" stroke="#C8A252" strokeWidth="0.9" />
        </svg>
      );
    case 'fleur':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C8A252" strokeWidth="0.9" strokeOpacity="0.65" />
          <path d="M48 22C54 32 54 42 48 48C42 42 42 32 48 22Z" stroke="#DFC07A" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.15" />
          <path d="M48 48C58 42 68 42 74 48C68 54 58 54 48 48Z" stroke="#DFC07A" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.13" />
          <path d="M48 48C38 42 28 42 22 48C28 54 38 54 48 48Z" stroke="#DFC07A" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.13" />
          <path d="M48 48C53 56 52 67 48 75C44 67 43 56 48 48Z" stroke="#DFC07A" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.18" />
          <path d="M31 31C39 34 44 40 48 48M65 31C57 34 52 40 48 48" stroke="#C8A252" strokeWidth="0.9" />
          <circle cx="48" cy="48" r="3.2" fill="#DFC07A" />
        </svg>
      );
    case 'lanterne':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C8A252" strokeWidth="0.9" strokeOpacity="0.65" />
          <circle cx="48" cy="22" r="4" stroke="#DFC07A" strokeWidth="1.1" />
          <path d="M37 33L48 26L59 33H37Z" stroke="#DFC07A" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.16" />
          <path d="M38 33L34 61H62L58 33M48 33V61M36 61L41 68H55L60 61" stroke="#DFC07A" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M48 39L50.5 45.5L56 48L50.5 50.5L48 57L45.5 50.5L40 48L45.5 45.5L48 39Z" fill="#DFC07A" fillOpacity="0.88" />
        </svg>
      );
    case 'epee':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C8A252" strokeWidth="0.9" strokeOpacity="0.65" />
          <path d="M48 16L52 24V58H44V24L48 16Z" stroke="#DFC07A" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.15" strokeLinejoin="round" />
          <path d="M48 18V58M33 58H63M48 58V74M44 74H52" stroke="#DFC07A" strokeWidth="1.25" strokeLinecap="round" />
          <path d="M34 38C26 42 26 52 35 55M62 38C70 42 70 52 61 55" stroke="#C8A252" strokeWidth="1" />
        </svg>
      );
    case 'astrolabe':
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="36" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.72" />
          <circle cx="48" cy="48" r="24" stroke="#DFC07A" strokeWidth="1.1" />
          <ellipse cx="48" cy="48" rx="33" ry="12" transform="rotate(-30 48 48)" stroke="#DFC07A" strokeWidth="0.95" />
          <ellipse cx="48" cy="48" rx="33" ry="12" transform="rotate(30 48 48)" stroke="#DFC07A" strokeWidth="0.95" />
          <path d="M48 12V84M12 48H84" stroke="#C8A252" strokeWidth="0.7" strokeOpacity="0.5" />
          <circle cx="48" cy="48" r="4" fill="#DFC07A" />
        </svg>
      );
    case 'grimoire':
    default:
      return (
        <svg viewBox="0 0 96 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="48" cy="48" r="38" stroke="#C8A252" strokeWidth="0.9" strokeOpacity="0.65" />
          <path d="M48 36C39 32 29 32 21 36V64C29 60 39 60 48 64C57 60 67 60 75 64V36C67 32 57 32 48 36Z" stroke="#DFC07A" strokeWidth="1.25" fill="#C8A252" fillOpacity="0.15" strokeLinejoin="round" />
          <path d="M48 36V64" stroke="#DFC07A" strokeWidth="1.1" />
          <path d="M48 19L50.5 25L56 27.5L50.5 30L48 35L45.5 30L40 27.5L45.5 25L48 19Z" fill="#DFC07A" fillOpacity="0.85" />
          <path d="M29 44H42M29 50H41M54 44H67M55 50H67" stroke="#C8A252" strokeWidth="0.85" strokeLinecap="round" />
        </svg>
      );
  }
}

export function resolveCoverSrc(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:|data:|blob:|\/)/i.test(trimmed)) return trimmed;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${trimmed.replace(/^\.\//, '')}`;
}

export function BookCover({
  livre,
  size = 'md',
  shape = 'classic',
  showWaxSeal = true,
  className = '',
}: BookCoverProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const grainId = useId();
  const cleanAuthor = formatPublicAuthor(livre.auteur);
  const fullVolumeTitle = normalizeFullTitleForCoverSearch(livre.titre);
  const volumeHint = livre.infosComplementaires?.tome;
  const explicitCover = (livre.couverture ?? '').trim();

  const [autoCoverUrl, setAutoCoverUrl] = useState<string | null>(() => {
    if (explicitCover) return null;
    const cached = getCachedCoverUrl(fullVolumeTitle, cleanAuthor);
    return cached.hit ? cached.url : null;
  });
  const [imageError, setImageError] = useState(false);

  const effectiveCoverUrl = resolveCoverSrc(explicitCover || autoCoverUrl || '');

  useEffect(() => {
    setImageError(false);
  }, [effectiveCoverUrl]);

  const [refreshNonce, setRefreshNonce] = useState(0);

  useEffect(() => {
    const handleCacheCleared = () => {
      if (!explicitCover) {
        setAutoCoverUrl(null);
        setImageError(false);
        setRefreshNonce((n) => n + 1);
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === COVER_CACHE_KEY && !event.newValue) {
        handleCacheCleared();
      }
    };

    window.addEventListener(COVER_CACHE_CLEARED_EVENT, handleCacheCleared);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(COVER_CACHE_CLEARED_EVENT, handleCacheCleared);
      window.removeEventListener('storage', handleStorage);
    };
  }, [explicitCover]);

  useEffect(() => {
    if (explicitCover) {
      setAutoCoverUrl(null);
      setImageError(false);
      return;
    }

    const cached = getCachedCoverUrl(fullVolumeTitle, cleanAuthor);
    if (cached.hit && cached.url) {
      setImageError(false);
      setAutoCoverUrl(cached.url);
      return;
    }

    // Immediately clear any previous book's cover so navigating between volumes never shows a stale image
    setAutoCoverUrl(null);
    setImageError(false);

    if (!fullVolumeTitle || fullVolumeTitle === 'Titre du livre') {
      return;
    }

    let cancelled = false;
    let started = false;

    const triggerLookup = () => {
      if (started || cancelled) return;
      started = true;
      fetchAutoBookCover(fullVolumeTitle, cleanAuthor, {
        editeur: livre.editeur,
        tome: volumeHint,
      }).then((found) => {
        if (!cancelled && found) {
          setImageError(false);
          setAutoCoverUrl(found);
        }
      });
    };

    // Detail view fetches immediately; grid covers fetch lazily as they approach the viewport
    if (size === 'lg' || typeof IntersectionObserver === 'undefined') {
      triggerLookup();
      return () => {
        cancelled = true;
      };
    }

    const el = containerRef.current;
    if (!el) {
      triggerLookup();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          triggerLookup();
        }
      },
      {rootMargin: '260px 0px'},
    );
    observer.observe(el);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [
    explicitCover,
    fullVolumeTitle,
    cleanAuthor,
    livre.editeur,
    volumeHint,
    size,
    refreshNonce,
  ]);

  const handleImageFailure = () => {
    // If an upgraded Google Books zoom=2 fails, step back to zoom=1 once before fallback
    if (!explicitCover && autoCoverUrl && /[?&]zoom=2\b/i.test(autoCoverUrl)) {
      setAutoCoverUrl(autoCoverUrl.replace(/([?&])zoom=2\b/i, '$1zoom=1'));
      return;
    }
    if (!explicitCover) {
      removeCoverCacheEntry(fullVolumeTitle, cleanAuthor);
    }
    setImageError(true);
  };

  const hasRealCover = Boolean(effectiveCoverUrl) && !imageError;
  const motif: BindingMotif = livre.motifReliure ?? 'grimoire';
  const theme = pickBindingTheme(livre.genrePrincipal, livre.titre);

  const titleSize =
    size === 'lg'
      ? 'text-xl sm:text-2xl leading-snug'
      : size === 'sm'
        ? 'text-xs leading-tight'
        : 'text-base sm:text-[17px] leading-snug';

  const emblemSize =
    size === 'lg' ? 'w-26 h-26' : size === 'sm' ? 'w-11 h-11' : 'w-18 h-18';

  const isArch = shape === 'arch';
  const showSeal = Boolean(showWaxSeal && livre.coupDeCoeur);
  const sealSize = size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md';

  const coverBody = (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#0D1626] ${
        isArch
          ? 'aspect-[100/154] fairy-arch-inner'
          : 'aspect-[2/3] rounded-[6px] border border-[#C8A252]/45 book-spine-shadow'
      } ${!isArch ? className : ''}`}
    >
      {hasRealCover ? (
        <>
          <img
            src={effectiveCoverUrl}
            alt={`Couverture de ${livre.titre}`}
            loading={size === 'lg' ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onLoad={(e) => {
              // Guard against tiny broken/blank placeholder pixels (< 10px wide)
              if (e.currentTarget.naturalWidth < 10 || e.currentTarget.naturalHeight < 10) {
                handleImageFailure();
              }
            }}
            onError={handleImageFailure}
            className={`h-full w-full object-cover transition-transform duration-300 ${
              isArch
                ? 'fairy-arch-img object-top group-hover:scale-[1.03]'
                : 'object-center group-hover:scale-[1.03]'
            }`}
          />
          {!isArch && (
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/45 via-white/10 to-transparent"
              aria-hidden="true"
            />
          )}
          {/* Animated diagonal golden reflection sheen on hover */}
          <div
            className="book-gold-sheen pointer-events-none absolute inset-0 z-10"
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          className="relative flex h-full w-full flex-col justify-between p-3.5 sm:p-4 text-center"
          style={{background: theme.bg}}
        >
          {/* Subtle cloth / fine-paper grain SVG texture */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14] mix-blend-overlay"
            aria-hidden="true"
          >
            <filter id={grainId}>
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.85"
                numOctaves="3"
                stitchTiles="stitch"
              />
            </filter>
            <rect width="100%" height="100%" filter={`url(#${grainId})`} />
          </svg>

          {/* Subtle starry dots for midnight blue bindings */}
          {theme.starry && (
            <svg
              viewBox="0 0 200 300"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
              fill="#DFC07A"
              aria-hidden="true"
            >
              <circle cx="42" cy="48" r="1.2" />
              <circle cx="158" cy="56" r="1.4" />
              <circle cx="166" cy="92" r="0.9" />
              <circle cx="36" cy="112" r="0.9" />
              <circle cx="162" cy="224" r="1.2" />
              <circle cx="44" cy="242" r="1.1" />
              <circle cx="144" cy="254" r="0.8" />
            </svg>
          )}

          {/* Warm brass radial vignette */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{background: theme.glow}}
            aria-hidden="true"
          />

          {/* Book spine groove & raised bands */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/55 via-[#DFC07A]/16 to-transparent border-r border-[#C8A252]/22"
            aria-hidden="true"
          />

          {/* Fine brass double-rule gilding */}
          <div
            className="pointer-events-none absolute inset-2.5 border"
            style={{borderColor: theme.foilSoft}}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-[14px] border border-[#C8A252]/20"
            aria-hidden="true"
          />

          {/* Top genre foil stamp */}
          <div className="relative z-10 pl-2 pt-2">
            <p className="font-serif text-[10px] italic tracking-[0.08em] text-[#DFC07A]/90 truncate">
              {livre.genrePrincipal}
            </p>
          </div>

          {/* Center engraved emblem & Playfair Display title */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center pl-2">
            <div className={`${emblemSize} mb-2.5 opacity-95`}>
              <BindingEmblem motif={motif} />
            </div>
            <h4
              className={`font-display font-medium text-[#F8F5EE] line-clamp-3 px-1.5 ${titleSize}`}
            >
              {livre.titre}
            </h4>
            {size !== 'sm' && (
              <p className="mt-1.5 font-serif text-[11px] italic text-[#E9DFC9]/80 line-clamp-1 px-1">
                {cleanAuthor}
              </p>
            )}
          </div>

          {/* Bottom gilded colophon rule */}
          <div className="relative z-10 pl-2 pb-2">
            <div className="mx-auto h-px w-10 bg-[#C8A252]/55" />
          </div>

          {/* Animated diagonal golden sheen on hover */}
          <div
            className="book-gold-sheen pointer-events-none absolute inset-0 z-20"
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );

  return (
    <div className={`relative ${isArch ? `fairy-arch-outer ${className}` : ''}`}>
      {/* Delicate apex star ornament on fairy-arch frames */}
      {isArch && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 z-20 -translate-x-1/2 flex h-5 w-5 items-center justify-center rounded-full border border-[#C8A252]/80 bg-[#F8F5EE] shadow-xs"
        >
          <svg viewBox="0 0 12 12" fill="none" className="h-3 w-3">
            <path
              d="M6 0.8L7.2 4.8L11.2 6L7.2 7.2L6 11.2L4.8 7.2L0.8 6L4.8 4.8L6 0.8Z"
              fill="#C8A252"
            />
          </svg>
        </span>
      )}

      {coverBody}

      {/* Burgundy & Gold Heart Wax Seal for Coups de cœur de Garance */}
      {showSeal && (
        <div
          className={`pointer-events-none absolute z-30 ${
            isArch
              ? 'right-0.5 top-2 sm:-right-2 sm:top-3'
              : size === 'sm'
                ? '-right-1.5 -top-1.5'
                : '-right-2 -top-2 sm:-right-3 sm:-top-3'
          }`}
        >
          <WaxSealBadge size={sealSize} />
        </div>
      )}
    </div>
  );
}
