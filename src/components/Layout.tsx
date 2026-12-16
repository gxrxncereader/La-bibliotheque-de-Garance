import React, {useEffect, useState} from 'react';
import {Menu, X} from 'lucide-react';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {PageId} from '../types/library';
import {BotanicalSideVines} from './ornaments/BotanicalSideVines';
import {KeyAndVinesDivider} from './ornaments/EngravedDividers';

const NAV_ITEMS: {id: PageId; label: string}[] = [
  {id: 'accueil', label: 'Accueil'},
  {id: 'catalogue', label: 'Catalogue'},
  {id: 'nouveautes', label: 'Nouveautés'},
  {id: 'grimoire', label: 'Grimoire'},
  {id: 'editeurs', label: 'Maisons d’édition'},
  {id: 'coulisses', label: 'Coulisses du livre'},
  {id: 'a-propos', label: 'À propos'},
];

export function Layout({children}: {children: React.ReactNode}) {
  const {route, navigate, hrefFor} = useRouter();
  const {data} = useLibrary();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [route.page, route.bookId]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleNav = (e: React.MouseEvent, page: PageId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate(page);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EE] text-[#141A24]">
      {/* Clean Editorial Top Bar in Midnight Blue & Aged Brass */}
      <header className="sticky top-0 z-40 border-b border-[#C8A252]/35 bg-[#0D1626]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 lg:gap-6 px-4 sm:px-6 lg:px-8">
          {/* Brand Wordmark */}
          <a
            href={hrefFor('accueil')}
            onClick={(e) => handleNav(e, 'accueil')}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#F8F5EE] hover:text-[#DFC07A] transition-colors whitespace-nowrap shrink-0"
          >
            Pick My <span className="italic font-normal text-[#DFC07A]">Next Read</span>
          </a>

          {/* Primary Desktop Navigation (7 links on lg+ so nothing ever overflows on tablet) */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center lg:gap-5 xl:gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                route.page === item.id ||
                (item.id === 'catalogue' && route.page === 'livre');
              return (
                <a
                  key={item.id}
                  href={hrefFor(item.id)}
                  onClick={(e) => handleNav(e, item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 font-serif text-[13.5px] xl:text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#DFC07A]'
                      : 'text-[#EAE3D2]/85 hover:text-[#F8F5EE]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#C8A252]"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Mobile & Tablet Hamburger Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="inline-flex lg:hidden h-11 items-center gap-2 rounded-[6px] border border-[#C8A252]/45 bg-[#152238]/60 px-3 text-[#F8F5EE] hover:border-[#DFC07A] hover:bg-[#152238] transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline font-serif text-xs tracking-wide text-[#EAE3D2]">
              {mobileMenuOpen ? 'Fermer' : 'Menu'}
            </span>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Airy Mobile & Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-x-0 top-16 bottom-0 z-30 bg-[#09101D]/65 backdrop-blur-[2px] lg:hidden"
            />
            <nav
              id="mobile-navigation-drawer"
              aria-label="Navigation mobile et tablette"
              className="relative z-40 lg:hidden border-t border-[#C8A252]/30 bg-[#0D1626] px-5 sm:px-8 py-5 shadow-[0_24px_48px_-16px_rgba(9,16,29,0.75)]"
            >
              <div className="mx-auto max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    route.page === item.id ||
                    (item.id === 'catalogue' && route.page === 'livre');
                  return (
                    <a
                      key={item.id}
                      href={hrefFor(item.id)}
                      onClick={(e) => handleNav(e, item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-[46px] items-center justify-between rounded-[8px] px-4 font-serif text-[15px] transition-colors ${
                        isActive
                          ? 'bg-[#152238] text-[#DFC07A] border border-[#C8A252]/45 font-medium'
                          : 'border border-transparent text-[#EAE3D2] hover:bg-[#152238]/75 hover:text-[#F8F5EE]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rotate-45 bg-[#C8A252]"
                        />
                      )}
                    </a>
                  );
                })}
              </div>
            </nav>
          </>
        )}
      </header>

      {/* Delicate botanical vines along desktop viewport margins */}
      <BotanicalSideVines />

      {/* Main Page Content */}
      <main className="relative z-20 flex-1">{children}</main>

      {/* Editorial Colophon Footer in Midnight Blue & Brass */}
      <footer className="relative z-20 border-t border-[#C8A252]/35 bg-[#0D1626] text-[#EAE3D2]/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <KeyAndVinesDivider tone="gold" className="mb-10 opacity-85" />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:items-start">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#F8F5EE]">
                Pick My <span className="italic font-normal text-[#DFC07A]">Next Read</span>
              </h2>
              <p className="mt-2.5 max-w-sm font-serif text-sm leading-relaxed text-[#EAE3D2]/75">
                Catalogue littéraire personnel consacré à la fantasy, à la romantasy et
                aux mondes imaginaires, classé par genres, tropes, ambiances et géographie.
              </p>
            </div>

            <div className="md:justify-self-center">
              <h3 className="font-display text-base font-medium text-[#DFC07A]">
                Navigation
              </h3>
              <ul className="mt-3 space-y-2 font-serif text-sm">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={hrefFor(item.id)}
                      onClick={(e) => handleNav(e, item.id)}
                      className="text-[#EAE3D2]/80 hover:text-[#DFC07A] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:justify-self-end">
              <h3 className="font-display text-base font-medium text-[#DFC07A]">
                Suivre les lectures
              </h3>
              <p className="mt-3 font-serif text-sm text-[#EAE3D2]/75">
                Retrouvez les chroniques et lectures du moment sur Instagram :
              </p>
              <a
                href={data.aPropos.instagramUrl || 'https://www.instagram.com/gxrxnce_reader/'}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 border-b border-[#C8A252]/65 pb-0.5 font-serif text-sm font-medium text-[#DFC07A] hover:text-[#F8F5EE] hover:border-[#F8F5EE] transition-colors"
              >
                {data.aPropos.instagramHandle || '@gxrxnce_reader'}
              </a>
            </div>
          </div>

          <div className="mt-10 border-t border-[#C8A252]/20 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#EAE3D2]/60">
            <p>© {new Date().getFullYear()} Pick My Next Read</p>
            <div className="flex items-center gap-4">
              <span className="tabular-nums">
                {data.livres.length.toLocaleString('fr-FR')}{' '}
                {data.livres.length > 1 ? 'ouvrages répertoriés' : 'ouvrage répertorié'}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
