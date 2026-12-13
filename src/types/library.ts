export type BindingMotif =
  | 'dragon'
  | 'cle'
  | 'couronne'
  | 'astrolabe'
  | 'lanterne'
  | 'grimoire'
  | 'epee'
  | 'fleur';

export type SpicyLevel = 0 | 1 | 2 | 3;

export interface InfosComplementaires {
  serie?: string;
  tome?: string;
  pages?: number | string;
  anneeParution?: string;
  langue?: string;
  format?: string;
  publicCible?: string;
  avertissements?: string;
  notePersonnelle?: string;
  isbn?: string;
}

export interface Livre {
  id: string;
  titre: string;
  auteur: string;
  couverture: string;
  resume: string;
  editeur: string;
  dateAjout: string;
  genrePrincipal: string;
  tags: string[];
  tropes: string[];
  ambiances: string[];
  geographie?: string[];
  creatures?: string[];
  spicy?: number;
  infosComplementaires: InfosComplementaires;
  serie?: string;
  tome?: number;
  coupDeCoeur?: boolean;
  selection?: boolean;
  exemple?: boolean;
  motifReliure?: BindingMotif;
}

export interface TaxonomiePersonnalisee {
  genres: string[];
  publics: string[];
  tropes: string[];
  ambiances: string[];
  geographie: string[];
  creatures: string[];
  tags: string[];
}

export interface ContenuAPropos {
  sousTitre: string;
  portraitUrl: string;
  portraitLegende: string;
  histoireProjet: string;
  quiSuisJe: string;
  universDePredilection: string;
  noteDeGarance: string;
  instagramHandle: string;
  instagramUrl: string;
}

export interface BibliothequeData {
  version: string;
  misAJourLe: string;
  taxonomie: TaxonomiePersonnalisee;
  aPropos: ContenuAPropos;
  livres: Livre[];
}

export interface CatalogueFilters {
  recherche: string;
  genres: string[];
  publics: string[];
  tropes: string[];
  ambiances: string[];
  geographie: string[];
  creatures: string[];
  spicy: number | null;
  coupDeCoeurUniquement?: boolean;
  tags: string[];
  tri: 'recent' | 'ancien' | 'titre' | 'auteur';
}

export type TaxonomyKey =
  | 'genres'
  | 'publics'
  | 'tropes'
  | 'ambiances'
  | 'geographie'
  | 'creatures'
  | 'tags';

export type PageId =
  | 'accueil'
  | 'catalogue'
  | 'livre'
  | 'nouveautes'
  | 'grimoire'
  | 'a-propos'
  | 'admin';
