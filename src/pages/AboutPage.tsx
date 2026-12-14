import React, {useState} from 'react';
import {ArrowRight, Edit3} from 'lucide-react';
import {
  CrownFolioDivider,
  KeyAndVinesDivider,
} from '../components/ornaments/EngravedDividers';
import {IlluminatedDropCap} from '../components/ornaments/IlluminatedDropCap';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {useSEO} from '../hooks/useSEO';

export function AboutPage() {
  const {data} = useLibrary();
  const {navigate, hrefFor} = useRouter();
  const [portraitFailed, setPortraitFailed] = useState(false);

  useSEO({
    title: 'À propos de Pick My Next Read — Catalogue littéraire imaginaire',
    description:
      "Découvrez l'histoire de Pick My Next Read, un catalogue littéraire indépendant dédié à la recommandation de romans Fantasy, Romantasy et imaginaire francophone.",
    path: 'a-propos.html',
  });

  const apropos = data.aPropos;
  const hasPortrait = Boolean(apropos.portraitUrl?.trim()) && !portraitFailed;

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* Midnight Blue Header Band with Sculpted Golden Arch */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 text-center">
          <p className="font-serif text-xs italic tracking-[0.16em] text-[#DFC07A]">
            L’histoire du lieu
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
            À propos <span className="italic font-normal text-[#DFC07A]">de la bibliothèque</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-serif text-base text-[#EAE3D2]/85">
            {apropos.sousTitre ||
              'Un catalogue littéraire personnel consacré aux romans fantasy.'}
          </p>
          <CrownFolioDivider tone="gold" className="mt-7" />
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* Main Content on Light Parchment */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Fairy-Arch Portrait Medallion Slot + Instagram */}
          <div className="lg:col-span-4 space-y-6">
            <div className="folio-frame-light bg-[#FAF7F0] p-6 pt-8 text-center">
              <div className="relative mx-auto w-full max-w-[276px]">
                {/* Delicate apex star ornament */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 z-20 -translate-x-1/2 flex h-6 w-6 items-center justify-center rounded-full border border-[#C8A252]/85 bg-[#FAF7F0] shadow-xs"
                >
                  <svg viewBox="0 0 12 12" fill="none" className="h-3.5 w-3.5">
                    <path
                      d="M6 0.8L7.2 4.8L11.2 6L7.2 7.2L6 11.2L4.8 7.2L0.8 6L4.8 4.8L6 0.8Z"
                      fill="#C8A252"
                    />
                  </svg>
                </span>
                <div className="fairy-arch-outer">
                  <div className="fairy-arch-inner relative aspect-[3/4] w-full bg-[#0D1626] text-[#F8F5EE]">
                    {hasPortrait ? (
                      <img
                        src={apropos.portraitUrl}
                        alt="Portrait de la créatrice de Pick My Next Read"
                        referrerPolicy="no-referrer"
                        onError={() => setPortraitFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                        <svg
                          viewBox="0 0 180 220"
                          fill="none"
                          className="w-36 h-auto mb-4"
                          aria-hidden="true"
                        >
                      <ellipse
                        cx="90"
                        cy="108"
                        rx="66"
                        ry="86"
                        stroke="#C8A252"
                        strokeWidth="1.2"
                      />
                      <ellipse
                        cx="90"
                        cy="108"
                        rx="58"
                        ry="78"
                        stroke="#C8A252"
                        strokeOpacity="0.45"
                        strokeWidth="0.75"
                        strokeDasharray="3 3"
                      />
                      <path
                        d="M72 22L69 12L80 17L90 7L100 17L111 12L108 22H72Z"
                        stroke="#DFC07A"
                        strokeWidth="1.15"
                        fill="#C8A252"
                        fillOpacity="0.16"
                      />
                      <path
                        d="M90 96C80 91 67 91 58 96V124C67 119 80 119 90 124C100 119 113 119 122 124V96C113 91 100 91 90 96Z"
                        stroke="#DFC07A"
                        strokeWidth="1.2"
                        fill="#4E1D2B"
                        fillOpacity="0.35"
                      />
                      <path d="M90 96V124" stroke="#DFC07A" strokeWidth="1" />
                      <path
                        d="M90 72L92.5 78.5L99 81L92.5 83.5L90 90L87.5 83.5L81 81L87.5 78.5L90 72Z"
                        fill="#DFC07A"
                        fillOpacity="0.85"
                      />
                      <path
                        d="M52 174C68 190 112 190 128 174"
                        stroke="#C8A252"
                        strokeWidth="0.95"
                      />
                    </svg>
                    <p className="font-display text-sm italic text-[#DFC07A]">
                      Emplacement portrait
                    </p>
                      <p className="mt-2 font-serif text-xs leading-relaxed text-[#EAE3D2]/75">
                          Ajoutez ultérieurement votre photo depuis l’onglet « Page À propos
                          » de l’Administration.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {apropos.portraitLegende && (
                <p className="mt-4 font-serif text-xs italic text-[#4A5362]">
                  {apropos.portraitLegende}
                </p>
              )}
            </div>

            {/* Instagram & Customization Quick Actions */}
            <div className="folio-frame-dark bg-[#0D1626] p-6 space-y-5 text-[#F8F5EE]">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#DFC07A]">
                  Retrouver Garance
                </h2>
                <p className="mt-2 font-serif text-sm text-[#EAE3D2]/85">
                  Échangez autour de vos lectures fantasy et découvrez les nouveautés
                  sur Instagram :
                </p>
                <a
                  href={
                    apropos.instagramUrl ||
                    'https://www.instagram.com/gxrxnce_reader/'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#DFC07A] bg-[#C8A252] px-4 py-2.5 font-serif text-sm font-semibold text-[#0D1626] hover:bg-[#DFC07A] transition-colors"
                >
                  <span>{apropos.instagramHandle || '@gxrxnce_reader'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="border-t border-[#C8A252]/25 pt-5">
                <p className="font-serif text-xs text-[#EAE3D2]/75">
                  Vous êtes la créatrice du site ? Personnalisez librement ces textes et
                  ajoutez votre portrait sans toucher au code.
                </p>
                <a
                  href={hrefFor('admin')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('admin');
                  }}
                  className="mt-3 inline-flex items-center gap-2 font-serif text-xs text-[#DFC07A] hover:text-[#F8F5EE] underline underline-offset-4"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Personnaliser cette page dans l’Administration</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Illuminated Manuscript Customizable Chapters */}
          <div className="lg:col-span-8 space-y-8">
            <article className="folio-frame-light bg-[#FCFBF7] p-7 sm:p-11">
              <p className="font-serif text-xs italic tracking-[0.14em] text-[#4E1D2B]">
                Chapitre I · Origine du projet
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#141A24]">
                L’histoire <span className="italic font-normal text-[#1B3B2B]">de la bibliothèque</span>
              </h2>
              <div className="mt-6 max-w-prose font-serif text-[15px] sm:text-base text-[#141A24]">
                <IlluminatedDropCap
                  variant="burgundy"
                  text={apropos.histoireProjet}
                />
              </div>

              <KeyAndVinesDivider tone="ink" className="my-9 opacity-70" />

              <p className="font-serif text-xs italic tracking-[0.14em] text-[#1B3B2B]">
                Chapitre II · La créatrice
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#141A24]">
                À propos <span className="italic font-normal text-[#4E1D2B]">de Garance</span>
              </h2>
              <p className="mt-4 max-w-prose font-serif text-[15px] sm:text-base leading-[1.85] text-[#232B38] whitespace-pre-line">
                {apropos.quiSuisJe}
              </p>
            </article>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="border border-[#DFD6C3] bg-[#F1ECE1] p-6 sm:p-7">
                <p className="font-serif text-xs italic tracking-[0.14em] text-[#1B3B2B]">
                  Chapitre III
                </p>
                <h2 className="mt-1.5 font-display text-xl font-semibold text-[#141A24]">
                  Univers de prédilection
                </h2>
                <p className="mt-3.5 font-serif text-sm leading-relaxed text-[#2B3340] whitespace-pre-line">
                  {apropos.universDePredilection}
                </p>
              </div>

              <div className="border border-[#DFD6C3] bg-[#F1ECE1] p-6 sm:p-7">
                <p className="font-serif text-xs italic tracking-[0.14em] text-[#4E1D2B]">
                  Chapitre IV
                </p>
                <h2 className="mt-1.5 font-display text-xl font-semibold text-[#141A24]">
                  Le mot de la créatrice
                </h2>
                <p className="mt-3.5 font-serif text-sm italic leading-relaxed text-[#2B3340] whitespace-pre-line">
                  {apropos.noteDeGarance}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
