import React, {useState} from 'react';
import {BookOpen, Feather, Lock, Plus, Search, Upload, X} from 'lucide-react';
import {BookCover} from '../BookCover';
import {SpicyIndicator} from '../SpicyIndicator';
import {WaxSealHeartIcon} from '../WaxSealBadge';
import {
  OFFICIAL_AMBIANCES,
  OFFICIAL_CREATURES,
  OFFICIAL_GENRES,
  OFFICIAL_GEOGRAPHIE,
  OFFICIAL_PUBLICS,
  OFFICIAL_TROPES,
  SPICY_LEVELS,
} from '../../data/defaultLibrary';
import {
  BindingMotif,
  Livre,
  TaxonomiePersonnalisee,
} from '../../types/library';
import {fetchAutoBookCover} from '../../utils/coverLookup';
import {fetchOfficialBookSummary} from '../../utils/summaryLookup';
import {
  filterToOfficialList,
  getBookExplicitSerie,
  getBookPublics,
  getBookTomeNumber,
  normalizeOfficialGenre,
  normalizeSpicyLevel,
  normalizeText,
  parseTomeNumber,
} from '../../utils/libraryEngine';

interface BookFormModalProps {
  initialBook?: Livre | null;
  taxonomy: TaxonomiePersonnalisee;
  onSave: (book: Omit<Livre, 'id'> & {id?: string}) => void;
  onClose: () => void;
}

const MOTIF_OPTIONS: {value: BindingMotif; label: string}[] = [
  {value: 'grimoire', label: 'Grimoire ouvert'},
  {value: 'couronne', label: 'Couronne royale'},
  {value: 'dragon', label: 'Dragon héraldique'},
  {value: 'cle', label: 'Clé ancienne'},
  {value: 'fleur', label: 'Fleur botanique'},
  {value: 'lanterne', label: 'Lanterne enchantée'},
  {value: 'epee', label: 'Épée chevaleresque'},
  {value: 'astrolabe', label: 'Astrolabe céleste'},
];

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format d’image non pris en charge.'));
      img.onload = () => {
        const maxWidth = 520;
        const maxHeight = 780;
        let {width, height} = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function MultiSelectField({
  label,
  values,
  suggestions,
  onChange,
  placeholder,
  locked = false,
  maxItems,
}: {
  label: string;
  values: string[];
  suggestions: readonly string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  locked?: boolean;
  maxItems?: number;
}) {
  const [draft, setDraft] = useState('');
  const limitReached = maxItems !== undefined && values.length >= maxItems;

  const addItem = (raw: string) => {
    if (locked) return;
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    const next = [...values];
    for (const part of parts) {
      if (maxItems !== undefined && next.length >= maxItems) break;
      if (!next.some((v) => normalizeText(v) === normalizeText(part))) {
        next.push(part);
      }
    }
    onChange(next);
    setDraft('');
  };

  const toggleItem = (item: string) => {
    const exists = values.some((v) => normalizeText(v) === normalizeText(item));
    if (exists) {
      onChange(values.filter((v) => normalizeText(v) !== normalizeText(item)));
    } else {
      if (maxItems !== undefined && values.length >= maxItems) return;
      onChange([...values, item]);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block font-display text-sm font-semibold text-[#141A24]">
          {label}
        </label>
        <div className="flex items-center gap-2 font-serif text-[11px] text-[#4A5362]">
          {locked && (
            <span className="inline-flex items-center gap-1 text-[#4E1D2B]">
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Liste officielle</span>
            </span>
          )}
          {maxItems !== undefined && (
            <span
              className={`tabular-nums ${
                limitReached ? 'font-semibold text-[#4E1D2B]' : 'text-[#4A5362]'
              }`}
            >
              {values.length} / {maxItems} max
            </span>
          )}
        </div>
      </div>

      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {values.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => toggleItem(val)}
              className="inline-flex items-center gap-1 border border-[#1B3B2B] bg-[#1B3B2B] px-2.5 py-1 font-serif text-xs text-[#F8F5EE] hover:bg-[#4E1D2B] hover:border-[#4E1D2B] cursor-pointer"
            >
              <span>{val}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {!locked && (
        <div className="flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addItem(draft);
              }
            }}
            placeholder={placeholder}
            className="h-10 flex-1 border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24] placeholder:text-[#4A5362]/60 focus:border-[#C8A252] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => addItem(draft)}
            className="inline-flex h-10 items-center gap-1 border border-[#152238] bg-[#152238] px-3 font-serif text-xs text-[#F8F5EE] hover:bg-[#1B3B2B] cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Ajouter</span>
          </button>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {suggestions.map((item) => {
            const active = values.some(
              (v) => normalizeText(v) === normalizeText(item),
            );
            if (active) return null;
            return (
              <button
                key={item}
                type="button"
                disabled={limitReached}
                onClick={() => toggleItem(item)}
                className={`border px-2 py-0.5 font-serif text-xs transition-colors ${
                  limitReached
                    ? 'border-[#DFD6C3]/60 bg-[#F1ECE1]/50 text-[#4A5362]/45 cursor-not-allowed'
                    : 'border-[#DFD6C3] bg-[#F1ECE1] text-[#2B3340] hover:border-[#C8A252] hover:bg-white cursor-pointer'
                }`}
              >
                + {item}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function BookFormModal({
  initialBook,
  taxonomy,
  onSave,
  onClose,
}: BookFormModalProps) {
  const isEditing = Boolean(initialBook);

  const [titre, setTitre] = useState(initialBook?.titre ?? '');
  const [auteur, setAuteur] = useState(initialBook?.auteur ?? '');
  const [editeur, setEditeur] = useState(initialBook?.editeur ?? '');
  const [dateAjout, setDateAjout] = useState(
    initialBook?.dateAjout ?? new Date().toISOString().slice(0, 10),
  );
  const [genrePrincipal, setGenrePrincipal] = useState(
    normalizeOfficialGenre(initialBook?.genrePrincipal ?? OFFICIAL_GENRES[0]),
  );
  const [couverture, setCouverture] = useState(initialBook?.couverture ?? '');
  const [motifReliure, setMotifReliure] = useState<BindingMotif>(
    initialBook?.motifReliure ?? 'grimoire',
  );
  const [resume, setResume] = useState(initialBook?.resume ?? '');
  const [tropes, setTropes] = useState<string[]>(() =>
    filterToOfficialList(initialBook?.tropes ?? [], OFFICIAL_TROPES),
  );
  const [ambiances, setAmbiances] = useState<string[]>(() =>
    filterToOfficialList(initialBook?.ambiances ?? [], OFFICIAL_AMBIANCES),
  );
  const [geographie, setGeographie] = useState<string[]>(() =>
    filterToOfficialList(
      [...(initialBook?.geographie ?? []), ...(initialBook?.ambiances ?? [])],
      OFFICIAL_GEOGRAPHIE,
    ),
  );
  const [creatures, setCreatures] = useState<string[]>(() =>
    filterToOfficialList(initialBook?.creatures ?? [], OFFICIAL_CREATURES),
  );
  const [spicy, setSpicy] = useState<number>(() =>
    normalizeSpicyLevel(initialBook?.spicy ?? 0),
  );
  const [tags, setTags] = useState<string[]>(initialBook?.tags ?? []);
  const [coupDeCoeur, setCoupDeCoeur] = useState<boolean>(
    initialBook?.coupDeCoeur ?? false,
  );
  const [fantasyFrancophone, setFantasyFrancophone] = useState<boolean>(
    initialBook?.fantasyFrancophone ?? false,
  );
  const [selection, setSelection] = useState<boolean>(initialBook?.selection ?? false);
  const [exemple, setExemple] = useState<boolean>(initialBook?.exemple ?? false);

  const info = initialBook?.infosComplementaires ?? {};
  const [serie, setSerie] = useState(
    initialBook ? (getBookExplicitSerie(initialBook) ?? '') : '',
  );
  const [tome, setTome] = useState(() => {
    if (!initialBook) return '';
    const num = getBookTomeNumber(initialBook);
    if (num !== undefined) return String(num);
    return info.tome ?? '';
  });
  const [pages, setPages] = useState(info.pages !== undefined ? String(info.pages) : '');
  const [anneeParution, setAnneeParution] = useState(info.anneeParution ?? '');
  const [langue, setLangue] = useState(info.langue ?? 'Français');
  const [format, setFormat] = useState(info.format ?? '');
  const [publicCible, setPublicCible] = useState(info.publicCible ?? '');
  const [selectedPublics, setSelectedPublics] = useState<string[]>(() =>
    initialBook ? getBookPublics(initialBook) : [],
  );
  const [avertissements, setAvertissements] = useState(info.avertissements ?? '');
  const [notePersonnelle, setNotePersonnelle] = useState(info.notePersonnelle ?? '');
  const [isbn, setIsbn] = useState(info.isbn ?? '');

  const toggleOfficialPublic = (value: string) => {
    setSelectedPublics((prev) => {
      const exists = prev.some((item) => normalizeText(item) === normalizeText(value));
      const next = exists
        ? prev.filter((item) => normalizeText(item) !== normalizeText(value))
        : OFFICIAL_PUBLICS.filter(
            (p) => prev.includes(p) || normalizeText(p) === normalizeText(value),
          );
      if (next.length === 2) {
        setPublicCible('Young Adult / Adulte');
      } else if (next.length === 1) {
        setPublicCible(next[0]);
      } else {
        setPublicCible('');
      }
      return next;
    });
  };

  const [uploadError, setUploadError] = useState('');
  const [coverLookupStatus, setCoverLookupStatus] = useState<string>('');
  const [isLookingUpCover, setIsLookingUpCover] = useState(false);
  const [summaryLookupStatus, setSummaryLookupStatus] = useState<string>('');
  const [isLookingUpSummary, setIsLookingUpSummary] = useState(false);
  const [formError, setFormError] = useState('');

  const handleAutoSummaryLookup = async () => {
    if (!titre.trim()) {
      setSummaryLookupStatus('Renseignez d’abord le titre du livre.');
      return;
    }
    setSummaryLookupStatus('');
    setIsLookingUpSummary(true);
    try {
      const found = await fetchOfficialBookSummary(titre.trim(), auteur.trim(), {
        force: true,
      });
      if (found) {
        setResume(found);
        setSummaryLookupStatus('Résumé officiel importé depuis Google Books.');
      } else {
        setSummaryLookupStatus(
          'Aucun résumé français officiel trouvé sur Google Books pour ce titre.',
        );
      }
    } catch {
      setSummaryLookupStatus(
        'La récupération du résumé officiel a échoué. Réessayez plus tard.',
      );
    } finally {
      setIsLookingUpSummary(false);
    }
  };

  const handleAutoCoverLookup = async () => {
    if (!titre.trim()) {
      setCoverLookupStatus('Renseignez d’abord le titre du livre.');
      return;
    }
    setUploadError('');
    setCoverLookupStatus('');
    setIsLookingUpCover(true);
    try {
      const found = await fetchAutoBookCover(titre.trim(), auteur.trim(), {
        editeur: editeur.trim(),
        tome: tome.trim(),
        force: true,
      });
      if (found) {
        setCouverture(found);
        setCoverLookupStatus('Couverture trouvée et ajoutée automatiquement.');
      } else {
        setCoverLookupStatus(
          'Aucune couverture trouvée sur Google Books ou Open Library pour ce titre.',
        );
      }
    } catch {
      setCoverLookupStatus('La recherche automatique a échoué. Réessayez plus tard.');
    } finally {
      setIsLookingUpCover(false);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setCouverture(dataUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Erreur lors du chargement de l’image.',
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titre.trim() || !auteur.trim()) {
      setFormError('Le titre et l’auteur sont obligatoires.');
      return;
    }

    const parsedTome = parseTomeNumber(tome);
    const cleanSerie = serie.trim() || undefined;
    const formattedInfoTome =
      parsedTome !== undefined
        ? parsedTome === 0
          ? 'Prélude'
          : `Tome ${parsedTome}`
        : tome.trim() || undefined;

    onSave({
      id: initialBook?.id,
      titre: titre.trim(),
      auteur: auteur.trim(),
      editeur: editeur.trim() || 'Éditeur non précisé',
      dateAjout: dateAjout || new Date().toISOString().slice(0, 10),
      genrePrincipal: normalizeOfficialGenre(genrePrincipal),
      couverture: couverture.trim(),
      motifReliure,
      resume: resume.trim(),
      tropes: filterToOfficialList(tropes, OFFICIAL_TROPES),
      ambiances: filterToOfficialList(ambiances, OFFICIAL_AMBIANCES),
      geographie: filterToOfficialList(geographie, OFFICIAL_GEOGRAPHIE),
      creatures: filterToOfficialList(creatures, OFFICIAL_CREATURES),
      spicy: normalizeSpicyLevel(spicy),
      tags,
      serie: cleanSerie,
      tome: parsedTome,
      univers: initialBook?.univers,
      coupDeCoeur,
      fantasyFrancophone,
      selection,
      exemple,
      infosComplementaires: {
        serie: cleanSerie,
        tome: formattedInfoTome,
        pages: pages.trim()
          ? !Number.isNaN(Number(pages))
            ? Number(pages)
            : pages.trim()
          : undefined,
        anneeParution: anneeParution.trim() || undefined,
        langue: langue.trim() || undefined,
        format: format.trim() || undefined,
        publicCible: publicCible.trim() || undefined,
        avertissements: avertissements.trim() || undefined,
        notePersonnelle: notePersonnelle.trim() || undefined,
        isbn: isbn.trim() || undefined,
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1626]/75 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Modifier un livre' : 'Ajouter un livre'}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col border border-[#C8A252]/65 bg-[#F8F5EE] text-[#141A24] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#C8A252]/35 bg-[#0D1626] px-6 py-4 text-[#F8F5EE]">
          <h2 className="font-display text-xl font-semibold">
            {isEditing ? 'Modifier la fiche du livre' : 'Ajouter un nouveau livre'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="inline-flex h-10 w-10 items-center justify-center border border-[#C8A252]/40 text-[#EAE3D2] hover:text-[#F8F5EE] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-8">
          {formError && (
            <div
              role="alert"
              className="border border-[#4E1D2B] bg-[#4E1D2B]/10 px-4 py-3 font-serif text-sm text-[#4E1D2B]"
            >
              {formError}
            </div>
          )}

          {/* Top Grid: Core Metadata + Cover Preview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-8 space-y-4">
              <div>
                <label className="block font-display text-sm font-semibold text-[#141A24]">
                  Titre du livre *
                </label>
                <input
                  type="text"
                  required
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                  placeholder="Ex. : La Couronne de Ronces"
                  className="mt-1.5 h-11 w-full border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-display text-sm font-semibold text-[#141A24]">
                    Auteur / Autrice *
                  </label>
                  <input
                    type="text"
                    required
                    value={auteur}
                    onChange={(e) => setAuteur(e.target.value)}
                    placeholder="Nom complet"
                    className="mt-1.5 h-11 w-full border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-display text-sm font-semibold text-[#141A24]">
                    Maison d’édition
                  </label>
                  <input
                    type="text"
                    value={editeur}
                    onChange={(e) => setEditeur(e.target.value)}
                    placeholder="Ex. : De Saxus, Bragelonne…"
                    className="mt-1.5 h-11 w-full border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-display text-sm font-semibold text-[#141A24]">
                    Genre principal
                  </label>
                  <select
                    value={genrePrincipal}
                    onChange={(e) => setGenrePrincipal(e.target.value)}
                    className="mt-1.5 h-11 w-full border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none cursor-pointer"
                  >
                    {OFFICIAL_GENRES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-display text-sm font-semibold text-[#141A24]">
                    Date d’ajout
                  </label>
                  <input
                    type="date"
                    value={dateAjout}
                    onChange={(e) => setDateAjout(e.target.value)}
                    className="mt-1.5 h-11 w-full border border-[#DFD6C3] bg-white px-3.5 font-serif text-sm text-[#141A24] focus:border-[#C8A252] focus:outline-none"
                  />
                </div>
              </div>

              {/* Cover URL + Auto Lookup + Upload */}
              <div className="border border-[#DFD6C3] bg-[#F1ECE1] p-4 space-y-3">
                <label className="block font-display text-sm font-semibold text-[#141A24]">
                  Couverture du livre
                </label>
                <input
                  type="text"
                  value={couverture}
                  onChange={(e) => setCouverture(e.target.value)}
                  placeholder="Laisser vide pour la recherche auto, ou coller une URL / ./covers/nom.jpg"
                  className="h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-xs text-[#141A24] placeholder:text-[#4A5362]/60 focus:border-[#C8A252] focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isLookingUpCover}
                    onClick={handleAutoCoverLookup}
                    className="inline-flex min-h-[40px] items-center gap-2 border border-[#4E1D2B] bg-[#4E1D2B] px-3.5 py-2 font-serif text-xs text-[#F8F5EE] hover:bg-[#612536] disabled:opacity-55 transition-colors cursor-pointer"
                  >
                    <Search className="h-3.5 w-3.5 text-[#DFC07A]" />
                    <span>
                      {isLookingUpCover
                        ? 'Recherche en cours…'
                        : 'Rechercher automatiquement la couverture'}
                    </span>
                  </button>

                  <label className="inline-flex min-h-[40px] items-center gap-2 border border-[#152238] bg-[#152238] px-3.5 py-2 font-serif text-xs text-[#F8F5EE] hover:bg-[#1B3B2B] cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-[#DFC07A]" />
                    <span>Importer une image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="sr-only"
                    />
                  </label>

                  {couverture && (
                    <button
                      type="button"
                      onClick={() => {
                        setCouverture('');
                        setCoverLookupStatus('');
                      }}
                      className="font-serif text-xs text-[#4E1D2B] underline underline-offset-4 cursor-pointer"
                    >
                      Retirer la couverture
                    </button>
                  )}
                </div>
                {coverLookupStatus && (
                  <p className="font-serif text-xs text-[#1B3B2B]">{coverLookupStatus}</p>
                )}
                {uploadError && (
                  <p className="font-serif text-xs text-[#4E1D2B]">{uploadError}</p>
                )}
                <p className="font-serif text-[11px] text-[#4A5362]">
                  Si le champ reste vide, le site recherche automatiquement la vraie
                  couverture via Google Books / Open Library (avec mise en cache locale).
                </p>
              </div>
            </div>

            {/* Live Cover Preview */}
            <div className="md:col-span-4 space-y-3">
              <p className="font-display text-sm font-semibold text-[#141A24]">
                Aperçu de la couverture
              </p>
              <div className="mx-auto max-w-[200px]">
                <BookCover
                  livre={{
                    titre: titre || 'Titre du livre',
                    auteur: auteur || 'Auteur',
                    editeur: editeur.trim(),
                    couverture,
                    genrePrincipal: genrePrincipal || 'Fantasy',
                    coupDeCoeur,
                    exemple,
                    motifReliure,
                    infosComplementaires: tome.trim() ? {tome: tome.trim()} : undefined,
                  }}
                  size="md"
                />
              </div>

              {!couverture && (
                <div>
                  <label className="block font-serif text-xs text-[#4A5362]">
                    Motif gravé si pas de couverture
                  </label>
                  <select
                    value={motifReliure}
                    onChange={(e) => setMotifReliure(e.target.value as BindingMotif)}
                    className="mt-1 h-9 w-full border border-[#DFD6C3] bg-white px-2.5 font-serif text-xs text-[#141A24]"
                  >
                    {MOTIF_OPTIONS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-2.5 pt-2">
                <label className="flex items-center gap-2.5 rounded-[8px] border border-[#C8A252]/55 bg-[#FAF7F0] px-3 py-2 font-serif text-xs font-medium text-[#4E1D2B] cursor-pointer hover:border-[#4E1D2B] transition-colors">
                  <input
                    type="checkbox"
                    checked={coupDeCoeur}
                    onChange={(e) => setCoupDeCoeur(e.target.checked)}
                    className="h-4 w-4 accent-[#4E1D2B]"
                  />
                  <WaxSealHeartIcon className="h-4 w-4 shrink-0" />
                  <span>Coup de cœur de Garance</span>
                </label>

                <label className="flex items-start gap-2.5 rounded-[8px] border border-[#152238]/35 bg-[#FAF7F0] px-3 py-2 font-serif text-xs font-medium text-[#152238] cursor-pointer hover:border-[#1B3B2B] transition-colors">
                  <input
                    type="checkbox"
                    checked={fantasyFrancophone}
                    onChange={(e) => setFantasyFrancophone(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#1B3B2B]"
                  />
                  <Feather className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B2B]" aria-hidden="true" />
                  <span className="leading-snug">
                    Fantasy francophone (France, Suisse, Belgique, Canada)
                  </span>
                </label>

                <label className="flex items-center gap-2.5 font-serif text-xs text-[#141A24] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selection}
                    onChange={(e) => setSelection(e.target.checked)}
                    className="h-4 w-4 accent-[#4E1D2B]"
                  />
                  <span>Mettre en avant sur l’accueil</span>
                </label>

                <label className="flex items-center gap-2.5 font-serif text-xs text-[#4A5362] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exemple}
                    onChange={(e) => setExemple(e.target.checked)}
                    className="h-4 w-4 accent-[#4E1D2B]"
                  />
                  <span>Marquer comme livre d’exemple</span>
                </label>
              </div>
            </div>
          </div>

          {/* Résumé */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block font-display text-sm font-semibold text-[#141A24]">
                Résumé
              </label>
              <button
                type="button"
                disabled={isLookingUpSummary}
                onClick={handleAutoSummaryLookup}
                className="inline-flex min-h-[36px] items-center gap-2 border border-[#152238] bg-[#152238] px-3 py-1.5 font-serif text-xs text-[#F8F5EE] hover:bg-[#1B3B2B] disabled:opacity-55 transition-colors cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#DFC07A]" />
                <span>
                  {isLookingUpSummary
                    ? 'Recherche du résumé…'
                    : 'Importer le résumé officiel'}
                </span>
              </button>
            </div>
            <textarea
              rows={5}
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              placeholder="Saisissez le résumé ou la quatrième de couverture du roman…"
              className="mt-2 w-full border border-[#DFD6C3] bg-white p-3.5 font-serif text-sm leading-relaxed text-[#141A24] focus:border-[#C8A252] focus:outline-none"
            />
            {summaryLookupStatus && (
              <p className="mt-1.5 font-serif text-xs text-[#1B3B2B]">
                {summaryLookupStatus}
              </p>
            )}
          </div>

          {/* Classification Multi-Selects & Niveau Spicy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#DFD6C3] pt-6">
            <MultiSelectField
              label="Tropes"
              values={tropes}
              suggestions={OFFICIAL_TROPES}
              onChange={setTropes}
              locked
            />
            <MultiSelectField
              label="Ambiances"
              values={ambiances}
              suggestions={OFFICIAL_AMBIANCES}
              onChange={setAmbiances}
              locked
            />
            <MultiSelectField
              label="Géographie"
              values={geographie}
              suggestions={OFFICIAL_GEOGRAPHIE}
              onChange={setGeographie}
              locked
            />
            <MultiSelectField
              label="Créatures"
              values={creatures}
              suggestions={OFFICIAL_CREATURES}
              onChange={setCreatures}
              locked
            />

            {/* Niveau Spicy Selector */}
            <div className="space-y-2.5">
              <label className="block font-display text-sm font-semibold text-[#141A24]">
                Niveau Spicy (romance explicite)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SPICY_LEVELS.map((item) => {
                  const active = spicy === item.level;
                  return (
                    <button
                      key={item.level}
                      type="button"
                      onClick={() => setSpicy(item.level)}
                      aria-pressed={active}
                      className={`flex items-center gap-2 border px-3 py-2.5 text-left font-serif text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-[#4E1D2B] bg-[#4E1D2B] text-[#F8F5EE]'
                          : 'border-[#DFD6C3] bg-white text-[#141A24] hover:border-[#C8A252]'
                      }`}
                    >
                      <SpicyIndicator
                        level={item.level}
                        size="xs"
                        showZero
                        tone={active ? 'dark' : 'parchment'}
                        className="shrink-0"
                      />
                      <span className="leading-snug">{item.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Public (Tranche d'âge officielle) */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block font-display text-sm font-semibold text-[#141A24]">
                  Public / Tranche d’âge
                </label>
                <span className="inline-flex items-center gap-1 font-serif text-[11px] text-[#4E1D2B]">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>Liste officielle</span>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {OFFICIAL_PUBLICS.map((pub) => {
                  const active = selectedPublics.some(
                    (item) => normalizeText(item) === normalizeText(pub),
                  );
                  return (
                    <button
                      key={pub}
                      type="button"
                      onClick={() => toggleOfficialPublic(pub)}
                      aria-pressed={active}
                      className={`flex min-h-[42px] items-center justify-center border px-3 py-2 font-serif text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#152238] bg-[#152238] text-[#F8F5EE]'
                          : 'border-[#DFD6C3] bg-white text-[#141A24] hover:border-[#C8A252]'
                      }`}
                    >
                      {pub}
                    </button>
                  );
                })}
              </div>
              <p className="font-serif text-[11px] text-[#4A5362]">
                Permet de distinguer clairement les romans Young Adult des romans Adultes
                dans les filtres du catalogue.
              </p>
            </div>

            <div className="md:col-span-2">
              <MultiSelectField
                label="Tags / Mots-clés"
                values={tags}
                suggestions={taxonomy.tags}
                onChange={setTags}
                placeholder="Ajouter un tag (Entrée)"
              />
            </div>
          </div>

          {/* Informations complémentaires */}
          <div className="border-t border-[#DFD6C3] pt-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#141A24]">
              Informations complémentaires
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-serif text-xs text-[#4A5362]">
                  Série / Saga (relie automatiquement les tomes)
                </label>
                <input
                  type="text"
                  value={serie}
                  onChange={(e) => setSerie(e.target.value)}
                  placeholder="Ex. : Le Serment des Sept Miroirs"
                  className="mt-1 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#4A5362]">
                  Numéro de tome (ex. 1, 2, 3)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={tome}
                  onChange={(e) => setTome(e.target.value)}
                  placeholder="Ex. : 1"
                  className="mt-1 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24] tabular-nums"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#4A5362]">
                  Nombre de pages
                </label>
                <input
                  type="text"
                  value={pages}
                  onChange={(e) => setPages(e.target.value)}
                  placeholder="Ex. : 520"
                  className="mt-1 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#4A5362]">
                  Année de parution
                </label>
                <input
                  type="text"
                  value={anneeParution}
                  onChange={(e) => setAnneeParution(e.target.value)}
                  placeholder="Ex. : 2025"
                  className="mt-1 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#4A5362]">
                  Format
                </label>
                <input
                  type="text"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  placeholder="Ex. : Relié, Broché, Poche"
                  className="mt-1 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#4A5362]">
                  Langue
                </label>
                <input
                  type="text"
                  value={langue}
                  onChange={(e) => setLangue(e.target.value)}
                  placeholder="Français"
                  className="mt-1 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#4A5362]">
                  Public cible (précision)
                </label>
                <input
                  type="text"
                  value={publicCible}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setPublicCible(nextVal);
                    const norm = normalizeText(nextVal);
                    const synced: string[] = [];
                    const withoutYa = norm.replace(/young\s+adult/g, '').trim();
                    if (
                      withoutYa.includes('adulte') ||
                      withoutYa.includes('adult') ||
                      norm.includes('new adult')
                    ) {
                      synced.push('Adulte');
                    }
                    if (norm.includes('young adult') || norm === 'ya') {
                      synced.push('Young Adult');
                    }
                    setSelectedPublics(synced);
                  }}
                  placeholder="Ex. : Adulte, Young Adult"
                  className="mt-1 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-serif text-xs text-[#4A5362]">
                  ISBN (facultatif)
                </label>
                <input
                  type="text"
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  placeholder="978-..."
                  className="mt-1 h-10 w-full border border-[#DFD6C3] bg-white px-3 font-serif text-sm text-[#141A24]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-serif text-xs text-[#4A5362]">
                  Note personnelle / Avis de lecture
                </label>
                <textarea
                  rows={2}
                  value={notePersonnelle}
                  onChange={(e) => setNotePersonnelle(e.target.value)}
                  placeholder="Votre impression personnelle sur ce roman…"
                  className="mt-1 w-full border border-[#DFD6C3] bg-white p-3 font-serif text-sm text-[#141A24]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#4A5362]">
                  Avertissements de contenu
                </label>
                <textarea
                  rows={2}
                  value={avertissements}
                  onChange={(e) => setAvertissements(e.target.value)}
                  placeholder="Thèmes sensibles éventuels…"
                  className="mt-1 w-full border border-[#DFD6C3] bg-white p-3 font-serif text-sm text-[#141A24]"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#DFD6C3] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] border border-[#DFD6C3] bg-white px-5 py-2 font-serif text-sm text-[#141A24] hover:bg-[#F1ECE1] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[44px] border border-[#0D1626] bg-[#0D1626] px-6 py-2 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#1B3B2B] hover:border-[#1B3B2B] cursor-pointer"
            >
              {isEditing ? 'Enregistrer les modifications' : 'Ajouter à la bibliothèque'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
