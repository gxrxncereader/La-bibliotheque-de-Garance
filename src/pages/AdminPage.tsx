import React, {useMemo, useState} from 'react';
import {
  Check,
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  FileText,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {BookCover} from '../components/BookCover';
import {BookFormModal} from '../components/admin/BookFormModal';
import {KeyAndVinesDivider} from '../components/ornaments/EngravedDividers';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {
  ContenuAPropos,
  Livre,
  TaxonomyKey,
} from '../types/library';
import {
  createCsvTemplate,
  exportBooksToCsv,
  importBooksFromCsv,
  matchesSearch,
  normalizeText,
  triggerFileDownload,
  validateImportedJson,
} from '../utils/libraryEngine';

type AdminTab = 'livres' | 'categories' | 'import-export' | 'a-propos';

const TAXONOMY_META: {key: TaxonomyKey; label: string; singular: string}[] = [
  {key: 'genres', label: 'Genres principaux', singular: 'un genre'},
  {key: 'tropes', label: 'Tropes', singular: 'un trope'},
  {key: 'univers', label: 'Univers', singular: 'un univers'},
  {key: 'ambiances', label: 'Ambiances', singular: 'une ambiance'},
  {key: 'tags', label: 'Tags', singular: 'un tag'},
];

export function AdminPage() {
  const {
    data,
    taxonomy,
    hasLocalDraft,
    addBook,
    updateBook,
    deleteBook,
    deleteAllSampleBooks,
    addTaxonomyItem,
    renameTaxonomyItem,
    deleteTaxonomyItem,
    updateAPropos,
    replaceAllData,
    mergeImportedBooks,
    resetLocalDraft,
  } = useLibrary();
  const {openBook} = useRouter();

  const [activeTab, setActiveTab] = useState<AdminTab>('livres');
  const [search, setSearch] = useState('');
  const [editingBook, setEditingBook] = useState<Livre | null | undefined>(undefined);
  const [confirmDeleteBook, setConfirmDeleteBook] = useState<Livre | null>(null);
  const [confirmDeleteSamples, setConfirmDeleteSamples] = useState(false);
  const [confirmResetDraft, setConfirmResetDraft] = useState(false);

  // Feedback banner
  const [notice, setNotice] = useState<{type: 'success' | 'error'; message: string} | null>(
    null,
  );

  // Taxonomy management state
  const [selectedTax, setSelectedTax] = useState<TaxonomyKey>('genres');
  const [newTaxValue, setNewTaxValue] = useState('');
  const [renamingItem, setRenamingItem] = useState<{oldVal: string; draft: string} | null>(
    null,
  );

  // Import preview state
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [csvPreview, setCsvPreview] = useState<{
    livres: Livre[];
    errors: string[];
  } | null>(null);

  // À propos local editable form
  const [aProposForm, setAProposForm] = useState<ContenuAPropos>(data.aPropos);

  const sampleBookCount = useMemo(
    () => data.livres.filter((b) => b.exemple).length,
    [data.livres],
  );

  const visibleBooks = useMemo(() => {
    return data.livres.filter((b) => matchesSearch(b, search));
  }, [data.livres, search]);

  const showNotice = (message: string, type: 'success' | 'error' = 'success') => {
    setNotice({type, message});
  };

  const countUsage = (category: TaxonomyKey, value: string): number => {
    const norm = normalizeText(value);
    if (category === 'genres') {
      return data.livres.filter((b) => normalizeText(b.genrePrincipal) === norm).length;
    }
    return data.livres.filter((b) =>
      b[category].some((item) => normalizeText(item) === norm),
    ).length;
  };

  /* ---------------- JSON & CSV Handlers ---------------- */

  const handleExportJson = () => {
    const jsonString = JSON.stringify(data, null, 2);
    triggerFileDownload(
      jsonString,
      'bibliotheque.json',
      'application/json;charset=utf-8',
    );
    showNotice(
      'Fichier bibliotheque.json téléchargé. Remplacez public/data/bibliotheque.json dans votre dépôt GitHub pour publier ces modifications.',
    );
  };

  const handleExportCsv = () => {
    const csv = exportBooksToCsv(data.livres);
    triggerFileDownload(
      csv,
      'bibliotheque-de-garance.csv',
      'text/csv;charset=utf-8',
    );
    showNotice('Fichier CSV exporté avec succès (compatible Excel et LibreOffice).');
  };

  const handleDownloadCsvTemplate = () => {
    const csv = createCsvTemplate();
    triggerFileDownload(
      csv,
      'modele-bibliotheque.csv',
      'text/csv;charset=utf-8',
    );
    showNotice('Modèle CSV téléchargé.');
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = validateImportedJson(JSON.parse(text));
      if (!parsed) {
        showNotice(
          'Ce fichier JSON ne correspond pas au format attendu de la bibliothèque.',
          'error',
        );
        return;
      }

      if (importMode === 'replace') {
        replaceAllData(parsed);
        setAProposForm(parsed.aPropos);
        showNotice(
          `Catalogue remplacé avec succès (${parsed.livres.length} livres importés).`,
        );
      } else {
        const count = mergeImportedBooks(parsed.livres, 'merge');
        showNotice(`${count} livre(s) fusionnés depuis le fichier JSON.`);
      }
    } catch {
      showNotice('Impossible de lire ce fichier JSON (syntaxe invalide).', 'error');
    }
  };

  const handleSelectCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const existingIds = new Set(data.livres.map((b) => b.id));
      const result = importBooksFromCsv(text, existingIds);
      setCsvPreview(result);
    } catch {
      showNotice('Erreur lors de la lecture du fichier CSV.', 'error');
    }
  };

  const handleConfirmCsvImport = () => {
    if (!csvPreview || csvPreview.livres.length === 0) return;
    const count = mergeImportedBooks(csvPreview.livres, importMode);
    setCsvPreview(null);
    showNotice(`${count} livre(s) importés depuis le fichier CSV.`);
  };

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 540;
        const maxH = 720;
        const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setAProposForm((prev) => ({
            ...prev,
            portraitUrl: canvas.toDataURL('image/jpeg', 0.85),
          }));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen">
      {/* Header Band */}
      <section className="border-b border-[#C29A45]/25 bg-gradient-to-b from-[#061E15] to-[#0D3424] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="font-serif text-xs tracking-[0.22em] text-[#D9B96C]">
                Espace de gestion statique
              </p>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F7F1E3]">
                Administration de la bibliothèque
              </h1>
              <p className="mt-2 max-w-2xl font-serif text-sm text-[#E9DFC9]/80">
                Ajoutez vos livres, gérez les catégories et exportez le fichier{' '}
                <code className="text-[#D9B96C]">bibliotheque.json</code> pour mettre à
                jour votre site hébergé sur GitHub Pages.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#D9B96C] bg-[#C29A45] px-5 py-2.5 font-display text-xs font-semibold tracking-wider text-[#061E15] hover:bg-[#D9B96C] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Exporter bibliotheque.json</span>
              </button>

              <button
                type="button"
                onClick={() => setEditingBook(null)}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#C29A45]/60 bg-[#176B48] px-5 py-2.5 font-serif text-sm font-medium text-[#F7F1E3] hover:bg-[#39764D] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Ajouter un livre</span>
              </button>
            </div>
          </div>

          {/* Honest Static-Site / Local Draft Explanation Banner */}
          <div className="mt-7 border border-[#C29A45]/40 bg-[#061E15]/85 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="font-serif text-xs sm:text-sm text-[#E9DFC9]/90 leading-relaxed">
              <strong className="font-semibold text-[#D9B96C]">
                Fonctionnement GitHub Pages (site statique) :
              </strong>{' '}
              {hasLocalDraft
                ? 'Des modifications locales sont enregistrées en brouillon dans ce navigateur. Pour les rendre visibles à tous les visiteurs sur GitHub Pages, cliquez sur « Exporter bibliotheque.json » puis remplacez le fichier data/bibliotheque.json dans votre dépôt.'
                : 'Vous consultez actuellement les données du fichier bibliotheque.json. Toute modification effectuée ici sera enregistrée localement en brouillon dans votre navigateur jusqu’à exportation.'}
            </div>

            {hasLocalDraft && (
              <button
                type="button"
                onClick={() => setConfirmResetDraft(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#C29A45]/45 px-3.5 py-1.5 font-serif text-xs text-[#D9B96C] hover:bg-[#123D2A] cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Annuler les brouillons</span>
              </button>
            )}
          </div>

          {/* Admin Section Tabs */}
          <div
            className="mt-7 flex flex-wrap gap-2 border-b border-[#C29A45]/25 pb-px"
            role="tablist"
            aria-label="Sections d’administration"
          >
            {[
              {id: 'livres' as AdminTab, label: `Livres (${data.livres.length})`},
              {id: 'categories' as AdminTab, label: 'Catégories & Tags'},
              {id: 'import-export' as AdminTab, label: 'Import & Export (JSON / CSV)'},
              {id: 'a-propos' as AdminTab, label: 'Page À propos'},
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'a-propos') setAProposForm(data.aPropos);
                  }}
                  className={`min-h-[44px] px-5 py-2.5 font-serif text-sm transition-colors cursor-pointer whitespace-nowrap border-t border-x ${
                    active
                      ? 'border-[#C29A45]/55 bg-[#08291D] text-[#D9B96C] -mb-px'
                      : 'border-transparent bg-transparent text-[#E9DFC9]/75 hover:text-[#F7F1E3]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Admin Workspace */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {notice && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-4 border px-4 py-3 font-serif text-sm ${
              notice.type === 'error'
                ? 'border-amber-400/70 bg-[#3B1D14] text-[#F7F1E3]'
                : 'border-[#D9B96C]/70 bg-[#176B48]/45 text-[#F7F1E3]'
            }`}
          >
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs underline underline-offset-4 cursor-pointer shrink-0"
            >
              Fermer
            </button>
          </div>
        )}

        {/* TAB 1: LIVRES */}
        {activeTab === 'livres' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C29A45]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filtrer les livres par titre, auteur ou éditeur…"
                  className="h-11 w-full border border-[#C29A45]/45 bg-[#061E15] pl-10 pr-3 font-serif text-sm text-[#F7F1E3] placeholder:text-[#E9DFC9]/45 focus:border-[#D9B96C] focus:outline-none"
                />
              </div>

              {sampleBookCount > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteSamples(true)}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-[#C29A45]/50 bg-[#0A2E20] px-4 py-2 font-serif text-xs sm:text-sm text-[#D9B96C] hover:bg-[#123D2A] cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Supprimer les {sampleBookCount} livres d’exemple</span>
                </button>
              )}
            </div>

            {visibleBooks.length === 0 ? (
              <div className="folio-frame bg-[#0A2E20] p-12 text-center">
                <p className="font-display text-lg text-[#F7F1E3]">
                  Aucun livre à afficher
                </p>
                <p className="mt-2 font-serif text-sm text-[#E9DFC9]/75">
                  Ajoutez votre premier roman ou importez un fichier CSV / JSON.
                </p>
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 bg-[#C29A45] px-5 py-2.5 font-display text-xs font-semibold tracking-wider text-[#061E15] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Ajouter un livre</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#C29A45]/20 border border-[#C29A45]/30 bg-[#0A2E20]/85">
                {visibleBooks.map((livre) => (
                  <div
                    key={livre.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 sm:p-5 hover:bg-[#123D2A]/45 transition-colors"
                  >
                    <div className="w-14 shrink-0">
                      <BookCover livre={livre} size="sm" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-serif text-xs text-[#D9B96C]">
                        <span>{livre.genrePrincipal}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#E9DFC9]/70">{livre.editeur}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#E9DFC9]/65 tabular-nums">
                          {livre.dateAjout}
                        </span>
                        {livre.selection && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#F7F1E3]">Sélection accueil</span>
                          </>
                        )}
                        {livre.exemple && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="italic text-[#D9B96C]/85">Exemple</span>
                          </>
                        )}
                      </div>

                      <h2 className="mt-1 font-display text-base sm:text-lg font-medium text-[#F7F1E3] truncate">
                        {livre.titre}
                      </h2>
                      <p className="font-serif text-sm italic text-[#E9DFC9]/80">
                        {livre.auteur}
                      </p>

                      {(livre.tropes.length > 0 || livre.univers.length > 0) && (
                        <p className="mt-1.5 font-serif text-xs text-[#E9DFC9]/60 truncate">
                          {[...livre.tropes, ...livre.univers].join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openBook(livre.id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#C29A45]/35 bg-[#061E15] px-3 py-1.5 font-serif text-xs text-[#E9DFC9] hover:border-[#D9B96C] hover:text-[#F7F1E3] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Voir</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingBook(livre)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#C29A45]/50 bg-[#123D2A] px-3 py-1.5 font-serif text-xs text-[#F7F1E3] hover:bg-[#176B48] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Modifier</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteBook(livre)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 border border-amber-300/35 bg-[#061E15] px-3 py-1.5 font-serif text-xs text-amber-200 hover:bg-[#3B1D14] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Supprimer</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CATÉGORIES & TAGS */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-2">
              <p className="font-serif text-xs text-[#E9DFC9]/75 mb-3">
                Les catégories et filtres du site se mettent à jour automatiquement.
                Renommer une entrée la met à jour sur toutes les fiches concernées.
              </p>
              {TAXONOMY_META.map((cat) => {
                const active = selectedTax === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => {
                      setSelectedTax(cat.key);
                      setRenamingItem(null);
                    }}
                    className={`flex w-full min-h-[44px] items-center justify-between border px-4 py-2.5 font-serif text-sm transition-colors cursor-pointer ${
                      active
                        ? 'border-[#D9B96C] bg-[#176B48] text-[#F7F1E3]'
                        : 'border-[#C29A45]/30 bg-[#0A2E20] text-[#E9DFC9] hover:border-[#C29A45]/60'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="text-xs tabular-nums text-[#D9B96C]">
                      {taxonomy[cat.key].length}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 folio-frame bg-[#0A2E20]/90 p-6">
              <h2 className="font-display text-xl font-semibold text-[#F7F1E3]">
                {TAXONOMY_META.find((c) => c.key === selectedTax)?.label}
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newTaxValue.trim()) return;
                  addTaxonomyItem(selectedTax, newTaxValue);
                  setNewTaxValue('');
                  showNotice('Catégorie ajoutée.');
                }}
                className="mt-4 flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={newTaxValue}
                  onChange={(e) => setNewTaxValue(e.target.value)}
                  placeholder={`Ajouter ${TAXONOMY_META.find((c) => c.key === selectedTax)?.singular}…`}
                  className="h-11 flex-1 border border-[#C29A45]/45 bg-[#061E15] px-3.5 font-serif text-sm text-[#F7F1E3] focus:border-[#D9B96C] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center gap-1.5 border border-[#D9B96C] bg-[#C29A45] px-5 font-display text-xs font-semibold tracking-wider text-[#061E15] hover:bg-[#D9B96C] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" />
                  <span>Ajouter</span>
                </button>
              </form>

              <div className="mt-6 divide-y divide-[#C29A45]/20 border-t border-[#C29A45]/25">
                {taxonomy[selectedTax].map((item) => {
                  const usedCount = countUsage(selectedTax, item);
                  const isRenaming = renamingItem?.oldVal === item;

                  return (
                    <div
                      key={item}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3"
                    >
                      {isRenaming ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            renameTaxonomyItem(
                              selectedTax,
                              item,
                              renamingItem.draft,
                            );
                            setRenamingItem(null);
                            showNotice('Catégorie renommée sur l’ensemble du catalogue.');
                          }}
                          className="flex flex-1 items-center gap-2"
                        >
                          <input
                            type="text"
                            value={renamingItem.draft}
                            onChange={(e) =>
                              setRenamingItem({
                                oldVal: item,
                                draft: e.target.value,
                              })
                            }
                            className="h-9 flex-1 border border-[#D9B96C] bg-[#061E15] px-3 font-serif text-sm text-[#F7F1E3]"
                            autoFocus
                          />
                          <button
                            type="submit"
                            className="inline-flex h-9 items-center gap-1 bg-[#176B48] px-3 font-serif text-xs text-[#F7F1E3] cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Valider</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setRenamingItem(null)}
                            className="h-9 border border-[#C29A45]/40 px-3 font-serif text-xs text-[#E9DFC9] cursor-pointer"
                          >
                            Annuler
                          </button>
                        </form>
                      ) : (
                        <>
                          <div>
                            <span className="font-serif text-sm text-[#F7F1E3]">
                              {item}
                            </span>
                            <span className="ml-2.5 font-serif text-xs text-[#C29A45]/80 tabular-nums">
                              ({usedCount} {usedCount > 1 ? 'livres' : 'livre'})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setRenamingItem({oldVal: item, draft: item})
                              }
                              className="border border-[#C29A45]/35 px-3 py-1 font-serif text-xs text-[#E9DFC9] hover:border-[#D9B96C] hover:text-[#F7F1E3] cursor-pointer"
                            >
                              Renommer
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                deleteTaxonomyItem(selectedTax, item);
                                showNotice(`« ${item} » a été retiré.`);
                              }}
                              className="border border-amber-300/30 px-3 py-1 font-serif text-xs text-amber-200 hover:bg-[#3B1D14] cursor-pointer"
                            >
                              Supprimer
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: IMPORT & EXPORT (JSON & CSV) */}
        {activeTab === 'import-export' && (
          <div className="space-y-8">
            <div className="border border-[#C29A45]/35 bg-[#0A2E20] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-sm font-semibold tracking-wider text-[#D9B96C]">
                  Mode d’importation
                </h2>
                <p className="mt-1 font-serif text-xs text-[#E9DFC9]/80">
                  Choisissez si les fichiers importés (JSON ou CSV) doivent s’ajouter
                  aux livres existants ou remplacer tout le catalogue.
                </p>
              </div>
              <div className="flex border border-[#C29A45]/45 bg-[#061E15] p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setImportMode('merge')}
                  className={`px-3.5 py-2 font-serif text-xs cursor-pointer transition-colors whitespace-nowrap ${
                    importMode === 'merge'
                      ? 'bg-[#176B48] text-[#F7F1E3]'
                      : 'text-[#E9DFC9]/70 hover:text-[#F7F1E3]'
                  }`}
                >
                  Ajouter / Fusionner
                </button>
                <button
                  type="button"
                  onClick={() => setImportMode('replace')}
                  className={`px-3.5 py-2 font-serif text-xs cursor-pointer transition-colors whitespace-nowrap ${
                    importMode === 'replace'
                      ? 'bg-[#C29A45] text-[#061E15] font-medium'
                      : 'text-[#E9DFC9]/70 hover:text-[#F7F1E3]'
                  }`}
                >
                  Tout remplacer
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* JSON Card */}
              <div className="folio-frame bg-[#123D2A]/80 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-[#D9B96C]" aria-hidden="true" />
                    <h2 className="font-display text-xl font-semibold text-[#F7F1E3]">
                      Fichier JSON (Base complète)
                    </h2>
                  </div>
                  <p className="mt-3 font-serif text-sm leading-relaxed text-[#E9DFC9]/85">
                    Le fichier <code className="text-[#D9B96C]">bibliotheque.json</code>{' '}
                    contient l’intégralité de vos livres, vos catégories, vos couvertures
                    et votre page À propos. C’est ce fichier qu’il faut déposer dans votre
                    dépôt GitHub Pages pour publier vos mises à jour.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#D9B96C] bg-[#C29A45] px-5 py-2.5 font-display text-xs font-semibold tracking-wider text-[#061E15] hover:bg-[#D9B96C] cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Exporter JSON</span>
                  </button>

                  <label className="inline-flex min-h-[44px] items-center gap-2 border border-[#C29A45]/60 bg-[#08291D] px-5 py-2.5 font-serif text-sm text-[#F7F1E3] hover:bg-[#176B48] cursor-pointer">
                    <Upload className="h-4 w-4 text-[#D9B96C]" aria-hidden="true" />
                    <span>Importer un JSON</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleImportJsonFile}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* CSV Card */}
              <div className="folio-frame bg-[#0A2E20]/90 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center gap-3">
                    <FileSpreadsheet
                      className="h-6 w-6 text-[#D9B96C]"
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-xl font-semibold text-[#F7F1E3]">
                      Fichier CSV (Tableur Excel / Sheets)
                    </h2>
                  </div>
                  <p className="mt-3 font-serif text-sm leading-relaxed text-[#E9DFC9]/85">
                    Idéal pour préparer une liste de dizaines de livres dans Excel,
                    Numbers ou Google Sheets. Séparez plusieurs tropes, univers, ambiances
                    ou tags par le symbole <code className="text-[#D9B96C]">|</code>.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#C29A45]/60 bg-[#176B48] px-5 py-2.5 font-serif text-sm text-[#F7F1E3] hover:bg-[#39764D] cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Exporter CSV</span>
                  </button>

                  <label className="inline-flex min-h-[44px] items-center gap-2 border border-[#C29A45]/60 bg-[#08291D] px-5 py-2.5 font-serif text-sm text-[#F7F1E3] hover:bg-[#123D2A] cursor-pointer">
                    <Upload className="h-4 w-4 text-[#D9B96C]" aria-hidden="true" />
                    <span>Importer un CSV</span>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleSelectCsvFile}
                      className="sr-only"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleDownloadCsvTemplate}
                    className="inline-flex min-h-[44px] items-center gap-1.5 border-b border-[#C29A45]/50 px-2 font-serif text-xs text-[#D9B96C] hover:text-[#F7F1E3] cursor-pointer"
                  >
                    Télécharger un modèle CSV
                  </button>
                </div>
              </div>
            </div>

            {/* CSV Import Preview */}
            {csvPreview && (
              <div className="border border-[#D9B96C]/60 bg-[#061E15] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h3 className="font-display text-lg font-semibold text-[#F7F1E3]">
                    Aperçu de l’import CSV ({csvPreview.livres.length} livre(s) détecté(s))
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCsvPreview(null)}
                      className="border border-[#C29A45]/45 px-4 py-2 font-serif text-xs text-[#E9DFC9] cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      disabled={csvPreview.livres.length === 0}
                      onClick={handleConfirmCsvImport}
                      className="bg-[#C29A45] px-5 py-2 font-display text-xs font-semibold tracking-wider text-[#061E15] disabled:opacity-40 cursor-pointer"
                    >
                      Confirmer l’import ({importMode === 'merge' ? 'Fusionner' : 'Remplacer'})
                    </button>
                  </div>
                </div>

                {csvPreview.errors.length > 0 && (
                  <ul className="space-y-1 border border-amber-400/40 bg-[#3B1D14]/60 p-3 font-serif text-xs text-amber-200">
                    {csvPreview.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                )}

                {csvPreview.livres.length > 0 && (
                  <div className="max-h-60 overflow-y-auto divide-y divide-[#C29A45]/15 border-t border-[#C29A45]/25">
                    {csvPreview.livres.map((book) => (
                      <div key={book.id} className="py-2.5 flex justify-between gap-4 text-xs">
                        <div>
                          <span className="font-medium text-[#F7F1E3]">{book.titre}</span>{' '}
                          <span className="italic text-[#E9DFC9]/75">— {book.auteur}</span>
                        </div>
                        <span className="text-[#D9B96C]">{book.genrePrincipal}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PERSONNALISER LA PAGE À PROPOS */}
        {activeTab === 'a-propos' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateAPropos(aProposForm);
              showNotice(
                'Page À propos enregistrée dans votre brouillon local. Pensez à exporter bibliotheque.json pour publier.',
              );
            }}
            className="folio-frame bg-[#0A2E20]/90 p-6 sm:p-8 space-y-6 max-w-4xl"
          >
            <div>
              <h2 className="font-display text-xl font-semibold text-[#F7F1E3]">
                Personnaliser la page À propos
              </h2>
              <p className="mt-1 font-serif text-sm text-[#E9DFC9]/80">
                Rédigez librement votre présentation et ajoutez votre portrait quand
                vous le souhaiterez.
              </p>
            </div>

            <KeyAndVinesDivider className="opacity-65" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                  Sous-titre de la page
                </label>
                <input
                  type="text"
                  value={aProposForm.sousTitre}
                  onChange={(e) =>
                    setAProposForm((p) => ({...p, sousTitre: e.target.value}))
                  }
                  className="mt-1.5 h-11 w-full border border-[#C29A45]/45 bg-[#061E15] px-3.5 font-serif text-sm text-[#F7F1E3]"
                />
              </div>

              <div>
                <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                  Compte Instagram
                </label>
                <input
                  type="text"
                  value={aProposForm.instagramHandle}
                  onChange={(e) =>
                    setAProposForm((p) => ({...p, instagramHandle: e.target.value}))
                  }
                  className="mt-1.5 h-11 w-full border border-[#C29A45]/45 bg-[#061E15] px-3.5 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
            </div>

            {/* Portrait slot */}
            <div className="border border-[#C29A45]/30 bg-[#061E15]/60 p-4 space-y-3">
              <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                Portrait de la créatrice (facultatif)
              </label>
              <input
                type="text"
                value={aProposForm.portraitUrl}
                onChange={(e) =>
                  setAProposForm((p) => ({...p, portraitUrl: e.target.value}))
                }
                placeholder="Chemin ./portrait.jpg ou lien vers votre photo"
                className="h-10 w-full border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-xs text-[#F7F1E3]"
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex min-h-[40px] items-center gap-2 border border-[#C29A45]/55 bg-[#123D2A] px-4 py-2 font-serif text-xs text-[#F7F1E3] hover:bg-[#176B48] cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-[#D9B96C]" />
                  <span>Importer un portrait</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePortraitUpload}
                    className="sr-only"
                  />
                </label>
                {aProposForm.portraitUrl && (
                  <button
                    type="button"
                    onClick={() => setAProposForm((p) => ({...p, portraitUrl: ''}))}
                    className="font-serif text-xs text-[#D9B96C] underline underline-offset-4 cursor-pointer"
                  >
                    Retirer le portrait
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                L’histoire du projet
              </label>
              <textarea
                rows={4}
                value={aProposForm.histoireProjet}
                onChange={(e) =>
                  setAProposForm((p) => ({...p, histoireProjet: e.target.value}))
                }
                className="mt-1.5 w-full border border-[#C29A45]/45 bg-[#061E15] p-3.5 font-serif text-sm leading-relaxed text-[#F7F1E3]"
              />
            </div>

            <div>
              <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                À propos de la créatrice
              </label>
              <textarea
                rows={4}
                value={aProposForm.quiSuisJe}
                onChange={(e) =>
                  setAProposForm((p) => ({...p, quiSuisJe: e.target.value}))
                }
                className="mt-1.5 w-full border border-[#C29A45]/45 bg-[#061E15] p-3.5 font-serif text-sm leading-relaxed text-[#F7F1E3]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                  Univers de prédilection
                </label>
                <textarea
                  rows={3}
                  value={aProposForm.universDePredilection}
                  onChange={(e) =>
                    setAProposForm((p) => ({
                      ...p,
                      universDePredilection: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full border border-[#C29A45]/45 bg-[#061E15] p-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>

              <div>
                <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                  Le mot de la créatrice
                </label>
                <textarea
                  rows={3}
                  value={aProposForm.noteDeGarance}
                  onChange={(e) =>
                    setAProposForm((p) => ({...p, noteDeGarance: e.target.value}))
                  }
                  className="mt-1.5 w-full border border-[#C29A45]/45 bg-[#061E15] p-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="min-h-[44px] border border-[#D9B96C] bg-[#C29A45] px-6 py-2.5 font-display text-xs font-semibold tracking-wider text-[#061E15] hover:bg-[#D9B96C] cursor-pointer"
              >
                Enregistrer la page À propos
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Book Add / Edit Modal */}
      {editingBook !== undefined && (
        <BookFormModal
          initialBook={editingBook}
          taxonomy={taxonomy}
          onClose={() => setEditingBook(undefined)}
          onSave={(bookData) => {
            if (editingBook) {
              updateBook(editingBook.id, {...bookData, id: editingBook.id});
              showNotice(`« ${bookData.titre} » a été mis à jour.`);
            } else {
              const created = addBook(bookData);
              showNotice(`« ${created.titre} » a été ajouté à la bibliothèque.`);
            }
            setEditingBook(undefined);
          }}
        />
      )}

      {/* Confirmation Modal: Delete Single Book */}
      {confirmDeleteBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-[#C29A45]/60 bg-[#08291D] p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#F7F1E3]">
              Supprimer ce livre ?
            </h3>
            <p className="font-serif text-sm text-[#E9DFC9]/85">
              Voulez-vous vraiment retirer{' '}
              <strong className="text-[#F7F1E3]">« {confirmDeleteBook.titre} »</strong>{' '}
              de votre catalogue local ?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteBook(null)}
                className="min-h-[40px] border border-[#C29A45]/45 px-4 py-2 font-serif text-xs text-[#E9DFC9] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteBook(confirmDeleteBook.id);
                  showNotice(`« ${confirmDeleteBook.titre} » a été supprimé.`);
                  setConfirmDeleteBook(null);
                }}
                className="min-h-[40px] bg-[#7A2E1D] border border-amber-300/40 px-4 py-2 font-serif text-xs font-medium text-[#F7F1E3] cursor-pointer"
              >
                Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Delete All Sample Books */}
      {confirmDeleteSamples && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-[#C29A45]/60 bg-[#08291D] p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#F7F1E3]">
              Supprimer tous les livres d’exemple ?
            </h3>
            <p className="font-serif text-sm text-[#E9DFC9]/85">
              Cette action retirera les {sampleBookCount} livres fictifs d’exemple afin
              de laisser place uniquement à vos véritables lectures.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteSamples(false)}
                className="min-h-[40px] border border-[#C29A45]/45 px-4 py-2 font-serif text-xs text-[#E9DFC9] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  const removed = deleteAllSampleBooks();
                  showNotice(`${removed} livre(s) d’exemple supprimés.`);
                  setConfirmDeleteSamples(false);
                }}
                className="min-h-[40px] bg-[#7A2E1D] border border-amber-300/40 px-4 py-2 font-serif text-xs font-medium text-[#F7F1E3] cursor-pointer"
              >
                Supprimer les exemples
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Reset Local Draft */}
      {confirmResetDraft && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-[#C29A45]/60 bg-[#08291D] p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#F7F1E3]">
              Annuler les brouillons locaux ?
            </h3>
            <p className="font-serif text-sm text-[#E9DFC9]/85">
              Toutes les modifications non exportées enregistrées dans ce navigateur
              seront effacées et remplacées par le fichier publié{' '}
              <code>bibliotheque.json</code>.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetDraft(false)}
                className="min-h-[40px] border border-[#C29A45]/45 px-4 py-2 font-serif text-xs text-[#E9DFC9] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  resetLocalDraft();
                  setConfirmResetDraft(false);
                  showNotice('Les brouillons locaux ont été réinitialisés.');
                }}
                className="min-h-[40px] bg-[#C29A45] px-4 py-2 font-display text-xs font-semibold text-[#061E15] cursor-pointer"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
