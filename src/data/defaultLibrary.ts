import rawData from '../../public/data/bibliotheque.json';
import {BibliothequeData, OfficialGeographie, SpicyLevel} from '../types/library';

export const OFFICIAL_GENRES: readonly string[] = [
  'High Fantasy',
  'Dark Fantasy',
  'Cozy Fantasy',
  'Urban Fantasy',
  'Romantasy',
  'Medieval Fantasy',
  'Epic Fantasy',
  'Low Fantasy',
  'Steampunk',
  'Dystopie',
  'Regency',
  'Victorian',
  'Young Adult',
] as const;

export const OFFICIAL_PUBLICS: readonly string[] = [
  'Adulte',
  'Young Adult',
] as const;

export const OFFICIAL_TROPES: readonly string[] = [
  'Enemies to Lovers',
  'Friends to Lovers',
  'Slow Burn',
  'Forced Proximity',
  'Arranged Marriage',
  'Second Chance',
  'Grumpy / Sunshine',
  'Morally Grey',
  'Found Family',
  'Soulmates',
  'Forbidden Love',
  'Age Gap',
  'Fake Dating',
  'Small Town',
  'Reverse Harem',
  'Réécriture de conte',
] as const;

export const OFFICIAL_AMBIANCES: readonly string[] = [
  'Hivernale',
  'Automnale',
  'Printanière',
  'Botanique',
  'Cozy',
  'Humoristique',
  'Gothique',
  'Dark Academia',
  'Féerique',
  'Épique',
  'Maritime',
  'Mythologie grecque',
  'Mythologie nordique',
  'Mythologie égyptienne',
  'Antique',
] as const;

export const OFFICIAL_GEOGRAPHIE: readonly OfficialGeographie[] = [
  'Afrique du Nord & Égypte',
  'Moyen-Orient',
  'Perse & Asie centrale',
  "Afrique de l'Ouest",
  "Afrique de l'Est",
  "Asie de l'Est",
  'Asie du Sud',
  'Asie du Sud-Est',
  'Amérique du Sud',
  'Celte & Arthurienne',
  "Europe de l'Est & Slave",
] as const;

export const OFFICIAL_CREATURES: readonly string[] = [
  'Dragons',
  'Faes & Fées',
  'Vampires',
  'Loups-garous',
  'Métamorphes',
  'Sirènes & Tritons',
  'Démons & Anges',
  'Sorcières & Mages',
  'Dieux & Créatures mythiques',
  'Monstres',
  'Aliens',
  'Fantômes & Esprits',
] as const;

export const SPICY_LEVELS: readonly {
  level: SpicyLevel;
  shortLabel: string;
  description: string;
}[] = [
  {
    level: 0,
    shortLabel: 'Sans romance explicite',
    description: 'Sans romance explicite (Clean / Closed door)',
  },
  {
    level: 1,
    shortLabel: 'Romance douce',
    description: 'Romance douce (1 piment)',
  },
  {
    level: 2,
    shortLabel: 'Spicy modéré',
    description: 'Spicy modéré (2 piments)',
  },
  {
    level: 3,
    shortLabel: 'Très spicy',
    description: 'Très spicy (3 piments)',
  },
] as const;

const parsed = rawData as BibliothequeData;

export const DEFAULT_LIBRARY_DATA: BibliothequeData = {
  ...parsed,
  taxonomie: {
    ...parsed.taxonomie,
    genres: [...OFFICIAL_GENRES],
    publics: [...OFFICIAL_PUBLICS],
    tropes: [...OFFICIAL_TROPES],
    ambiances: [...OFFICIAL_AMBIANCES],
    geographie: [...OFFICIAL_GEOGRAPHIE],
    creatures: [...OFFICIAL_CREATURES],
  },
};
