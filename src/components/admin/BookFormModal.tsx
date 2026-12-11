import React, {useState} from 'react';
import {Plus, Upload, X} from 'lucide-react';
import {BookCover} from '../BookCover';
import {
  BindingMotif,
  Livre,
  TaxonomiePersonnalisee,
} from '../../types/library';
import {normalizeText} from '../../utils/libraryEngine';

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
}: {
  label: string;
  values: string[];
  suggestions: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState('');

  const addItem = (raw: string) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    const next = [...values];
    for (const part of parts) {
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
      onChange([...values, item]);
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
        {label}
      </label>

      {/* Selected active values */}
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {values.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => toggleItem(val)}
              className="inline-flex items-center gap-1 border border-[#D9B96C] bg-[#176B48] px-2.5 py-1 font-serif text-xs text-[#F7F1E3] hover:bg-[#123D2A] cursor-pointer"
            >
              <span>{val}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {/* Input to add new value */}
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
          className="h-10 flex-1 border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-sm text-[#F7F1E3] placeholder:text-[#E9DFC9]/45 focus:border-[#D9B96C] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => addItem(draft)}
          className="inline-flex h-10 items-center gap-1 border border-[#C29A45]/60 bg-[#123D2A] px-3 font-serif text-xs text-[#F7F1E3] hover:bg-[#176B48] cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Ajouter</span>
        </button>
      </div>

      {/* Existing suggestions */}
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
                onClick={() => toggleItem(item)}
                className="border border-[#C29A45]/25 bg-[#08291D] px-2 py-0.5 font-serif text-xs text-[#E9DFC9]/75 hover:border-[#D9B96C] hover:text-[#F7F1E3] cursor-pointer"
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
    initialBook?.genrePrincipal ?? taxonomy.genres[0] ?? 'Romantasy',
  );
  const [couverture, setCouverture] = useState(initialBook?.couverture ?? '');
  const [motifReliure, setMotifReliure] = useState<BindingMotif>(
    initialBook?.motifReliure ?? 'grimoire',
  );
  const [resume, setResume] = useState(initialBook?.resume ?? '');
  const [tropes, setTropes] = useState<string[]>(initialBook?.tropes ?? []);
  const [univers, setUnivers] = useState<string[]>(initialBook?.univers ?? []);
  const [ambiances, setAmbiances] = useState<string[]>(initialBook?.ambiances ?? []);
  const [tags, setTags] = useState<string[]>(initialBook?.tags ?? []);
  const [selection, setSelection] = useState<boolean>(initialBook?.selection ?? false);
  const [exemple, setExemple] = useState<boolean>(initialBook?.exemple ?? false);

  const info = initialBook?.infosComplementaires ?? {};
  const [serie, setSerie] = useState(info.serie ?? '');
  const [tome, setTome] = useState(info.tome ?? '');
  const [pages, setPages] = useState(info.pages !== undefined ? String(info.pages) : '');
  const [anneeParution, setAnneeParution] = useState(info.anneeParution ?? '');
  const [langue, setLangue] = useState(info.langue ?? 'Français');
  const [format, setFormat] = useState(info.format ?? '');
  const [publicCible, setPublicCible] = useState(info.publicCible ?? '');
  const [avertissements, setAvertissements] = useState(info.avertissements ?? '');
  const [notePersonnelle, setNotePersonnelle] = useState(info.notePersonnelle ?? '');
  const [isbn, setIsbn] = useState(info.isbn ?? '');

  const [uploadError, setUploadError] = useState('');
  const [formError, setFormError] = useState('');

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

    onSave({
      id: initialBook?.id,
      titre: titre.trim(),
      auteur: auteur.trim(),
      editeur: editeur.trim() || 'Éditeur non précisé',
      dateAjout: dateAjout || new Date().toISOString().slice(0, 10),
      genrePrincipal: genrePrincipal.trim() || 'Fantasy',
      couverture: couverture.trim(),
      motifReliure,
      resume: resume.trim(),
      tropes,
      univers,
      ambiances,
      tags,
      selection,
      exemple,
      infosComplementaires: {
        serie: serie.trim() || undefined,
        tome: tome.trim() || undefined,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Modifier un livre' : 'Ajouter un livre'}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col border border-[#C29A45]/60 bg-[#08291D] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#C29A45]/30 bg-[#061E15] px-6 py-4">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F7F1E3]">
            {isEditing ? 'Modifier la fiche du livre' : 'Ajouter un nouveau livre'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="inline-flex h-10 w-10 items-center justify-center border border-[#C29A45]/40 text-[#E9DFC9] hover:text-[#F7F1E3] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-8">
          {formError && (
            <div
              role="alert"
              className="border border-[#D9B96C] bg-[#3B1D14] px-4 py-3 font-serif text-sm text-[#F7F1E3]"
            >
              {formError}
            </div>
          )}

          {/* Top Grid: Core Metadata + Cover Preview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-8 space-y-4">
              <div>
                <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                  Titre du livre *
                </label>
                <input
                  type="text"
                  required
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                  placeholder="Ex. : La Couronne de Ronces"
                  className="mt-1.5 h-11 w-full border border-[#C29A45]/45 bg-[#061E15] px-3.5 font-serif text-sm text-[#F7F1E3] focus:border-[#D9B96C] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                    Auteur / Autrice *
                  </label>
                  <input
                    type="text"
                    required
                    value={auteur}
                    onChange={(e) => setAuteur(e.target.value)}
                    placeholder="Nom complet"
                    className="mt-1.5 h-11 w-full border border-[#C29A45]/45 bg-[#061E15] px-3.5 font-serif text-sm text-[#F7F1E3] focus:border-[#D9B96C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                    Maison d’édition
                  </label>
                  <input
                    type="text"
                    value={editeur}
                    onChange={(e) => setEditeur(e.target.value)}
                    placeholder="Ex. : De Saxus, Bragelonne…"
                    className="mt-1.5 h-11 w-full border border-[#C29A45]/45 bg-[#061E15] px-3.5 font-serif text-sm text-[#F7F1E3] focus:border-[#D9B96C] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                    Genre principal
                  </label>
                  <input
                    type="text"
                    list="genres-datalist"
                    value={genrePrincipal}
                    onChange={(e) => setGenrePrincipal(e.target.value)}
                    placeholder="Ex. : Romantasy, Dark Fantasy…"
                    className="mt-1.5 h-11 w-full border border-[#C29A45]/45 bg-[#061E15] px-3.5 font-serif text-sm text-[#F7F1E3] focus:border-[#D9B96C] focus:outline-none"
                  />
                  <datalist id="genres-datalist">
                    {taxonomy.genres.map((g) => (
                      <option key={g} value={g} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                    Date d’ajout
                  </label>
                  <input
                    type="date"
                    value={dateAjout}
                    onChange={(e) => setDateAjout(e.target.value)}
                    className="mt-1.5 h-11 w-full border border-[#C29A45]/45 bg-[#061E15] px-3.5 font-serif text-sm text-[#F7F1E3] focus:border-[#D9B96C] focus:outline-none"
                  />
                </div>
              </div>

              {/* Cover URL + Upload */}
              <div className="border border-[#C29A45]/30 bg-[#0A2E20] p-4 space-y-3">
                <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
                  Couverture du livre
                </label>
                <input
                  type="text"
                  value={couverture}
                  onChange={(e) => setCouverture(e.target.value)}
                  placeholder="Chemin ./covers/mon-livre.jpg ou adresse URL de l’image"
                  className="h-10 w-full border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-xs text-[#F7F1E3] placeholder:text-[#E9DFC9]/45 focus:border-[#D9B96C] focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex min-h-[40px] items-center gap-2 border border-[#C29A45]/60 bg-[#123D2A] px-3.5 py-2 font-serif text-xs text-[#F7F1E3] hover:bg-[#176B48] cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-[#D9B96C]" />
                    <span>Importer une image depuis l’ordinateur</span>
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
                      onClick={() => setCouverture('')}
                      className="font-serif text-xs text-[#D9B96C] underline underline-offset-4 cursor-pointer"
                    >
                      Retirer la couverture
                    </button>
                  )}
                </div>
                {uploadError && (
                  <p className="font-serif text-xs text-amber-300">{uploadError}</p>
                )}
                <p className="font-serif text-[11px] text-[#E9DFC9]/65">
                  Astuce GitHub Pages : vous pouvez soit importer l’image ici (compressée
                  automatiquement), soit déposer vos couvertures dans{' '}
                  <code>public/covers/</code> et indiquer <code>./covers/nom.jpg</code>.
                </p>
              </div>
            </div>

            {/* Live Cover Preview */}
            <div className="md:col-span-4 space-y-3">
              <p className="font-display text-xs tracking-wider text-[#D9B96C]">
                Aperçu de la couverture
              </p>
              <div className="mx-auto max-w-[200px]">
                <BookCover
                  livre={{
                    titre: titre || 'Titre du livre',
                    auteur: auteur || 'Auteur',
                    couverture,
                    genrePrincipal: genrePrincipal || 'Fantasy',
                    exemple,
                    motifReliure,
                  }}
                  size="md"
                />
              </div>

              {!couverture && (
                <div>
                  <label className="block font-serif text-xs text-[#E9DFC9]/75">
                    Motif gravé si pas de couverture
                  </label>
                  <select
                    value={motifReliure}
                    onChange={(e) => setMotifReliure(e.target.value as BindingMotif)}
                    className="mt-1 h-9 w-full border border-[#C29A45]/40 bg-[#061E15] px-2.5 font-serif text-xs text-[#F7F1E3]"
                  >
                    {MOTIF_OPTIONS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2.5 font-serif text-xs text-[#F7F1E3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selection}
                    onChange={(e) => setSelection(e.target.checked)}
                    className="h-4 w-4 accent-[#C29A45]"
                  />
                  <span>Mettre en avant sur l’accueil</span>
                </label>

                <label className="flex items-center gap-2.5 font-serif text-xs text-[#E9DFC9]/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exemple}
                    onChange={(e) => setExemple(e.target.checked)}
                    className="h-4 w-4 accent-[#C29A45]"
                  />
                  <span>Marquer comme livre d’exemple</span>
                </label>
              </div>
            </div>
          </div>

          {/* Résumé */}
          <div>
            <label className="block font-display text-xs tracking-wider text-[#D9B96C]">
              Résumé
            </label>
            <textarea
              rows={4}
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              placeholder="Saisissez le résumé ou la quatrième de couverture du roman…"
              className="mt-1.5 w-full border border-[#C29A45]/45 bg-[#061E15] p-3.5 font-serif text-sm leading-relaxed text-[#F7F1E3] focus:border-[#D9B96C] focus:outline-none"
            />
          </div>

          {/* Classification Multi-Selects */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#C29A45]/25 pt-6">
            <MultiSelectField
              label="Tropes"
              values={tropes}
              suggestions={taxonomy.tropes}
              onChange={setTropes}
              placeholder="Ajouter un trope (Entrée)"
            />
            <MultiSelectField
              label="Univers"
              values={univers}
              suggestions={taxonomy.univers}
              onChange={setUnivers}
              placeholder="Ajouter un univers (Entrée)"
            />
            <MultiSelectField
              label="Ambiances"
              values={ambiances}
              suggestions={taxonomy.ambiances}
              onChange={setAmbiances}
              placeholder="Ajouter une ambiance (Entrée)"
            />
            <MultiSelectField
              label="Tags / Mots-clés"
              values={tags}
              suggestions={taxonomy.tags}
              onChange={setTags}
              placeholder="Ajouter un tag (Entrée)"
            />
          </div>

          {/* Informations complémentaires */}
          <div className="border-t border-[#C29A45]/25 pt-6 space-y-4">
            <h3 className="font-display text-sm font-semibold tracking-wider text-[#D9B96C]">
              Informations complémentaires
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-serif text-xs text-[#E9DFC9]/75">
                  Série / Saga
                </label>
                <input
                  type="text"
                  value={serie}
                  onChange={(e) => setSerie(e.target.value)}
                  placeholder="Ex. : Roman indépendant"
                  className="mt-1 h-10 w-full border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#E9DFC9]/75">
                  Tome
                </label>
                <input
                  type="text"
                  value={tome}
                  onChange={(e) => setTome(e.target.value)}
                  placeholder="Ex. : Tome 1, One-shot"
                  className="mt-1 h-10 w-full border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#E9DFC9]/75">
                  Nombre de pages
                </label>
                <input
                  type="text"
                  value={pages}
                  onChange={(e) => setPages(e.target.value)}
                  placeholder="Ex. : 520"
                  className="mt-1 h-10 w-full border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#E9DFC9]/75">
                  Année de parution
                </label>
                <input
                  type="text"
                  value={anneeParution}
                  onChange={(e) => setAnneeParution(e.target.value)}
                  placeholder="Ex. : 2025"
                  className="mt-1 h-10 w-full border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#E9DFC9]/75">
                  Format
                </label>
                <input
                  type="text"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  placeholder="Ex. : Relié, Broché, Poche"
                  className="mt-1 h-10 w-full border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#E9DFC9]/75">
                  Langue
                </label>
                <input
                  type="text"
                  value={langue}
                  onChange={(e) => setLangue(e.target.value)}
                  placeholder="Français"
                  className="mt-1 h-10 w-full border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#E9DFC9]/75">
                  Public cible
                </label>
                <input
                  type="text"
                  value={publicCible}
                  onChange={(e) => setPublicCible(e.target.value)}
                  placeholder="Ex. : Adulte, Young Adult"
                  className="mt-1 h-10 w-full border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-serif text-xs text-[#E9DFC9]/75">
                  ISBN (facultatif)
                </label>
                <input
                  type="text"
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  placeholder="978-..."
                  className="mt-1 h-10 w-full border border-[#C29A45]/40 bg-[#061E15] px-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-serif text-xs text-[#E9DFC9]/75">
                  Note personnelle / Avis de lecture
                </label>
                <textarea
                  rows={2}
                  value={notePersonnelle}
                  onChange={(e) => setNotePersonnelle(e.target.value)}
                  placeholder="Votre impression personnelle sur ce roman…"
                  className="mt-1 w-full border border-[#C29A45]/40 bg-[#061E15] p-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
              <div>
                <label className="block font-serif text-xs text-[#E9DFC9]/75">
                  Avertissements de contenu
                </label>
                <textarea
                  rows={2}
                  value={avertissements}
                  onChange={(e) => setAvertissements(e.target.value)}
                  placeholder="Thèmes sensibles éventuels…"
                  className="mt-1 w-full border border-[#C29A45]/40 bg-[#061E15] p-3 font-serif text-sm text-[#F7F1E3]"
                />
              </div>
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#C29A45]/30 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] border border-[#C29A45]/45 px-5 py-2 font-serif text-sm text-[#E9DFC9] hover:bg-[#123D2A] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[44px] border border-[#D9B96C] bg-[#C29A45] px-6 py-2 font-display text-sm font-semibold tracking-wider text-[#061E15] hover:bg-[#D9B96C] cursor-pointer"
            >
              {isEditing ? 'Enregistrer les modifications' : 'Ajouter à la bibliothèque'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
