import React, {useMemo, useState} from 'react';
import {ArrowRight, Sparkles} from 'lucide-react';
import {
  CrownFolioDivider,
  GrimoireAstrolabeDivider,
} from '../components/ornaments/EngravedDividers';
import {MidnightArchTransition} from '../components/ornaments/MidnightArchTransition';
import {useLibrary} from '../context/LibraryContext';
import {useRouter} from '../context/RouterContext';
import {buildAbsoluteSiteUrl, useSEO} from '../hooks/useSEO';
import {CatalogueFilters} from '../types/library';
import {getBookGenres, normalizeText} from '../utils/libraryEngine';

type GrimoireFamily = 'tous' | 'mondes' | 'reel' | 'epoques';

interface GrimoireEntry {
  id: string;
  roman: string;
  nom: string;
  famille: Exclude<GrimoireFamily, 'tous'>;
  definition: string;
  atmosphere: string;
  marqueurs: string[];
  officialGenre: string;
  secondaryGenre?: string;
  parentNote?: string;
  emblem:
    | 'citadel'
    | 'key'
    | 'heart-crown'
    | 'moon-thorn'
    | 'teacup-leaf'
    | 'city-star'
    | 'gaslamp'
    | 'gear'
    | 'sword-banner'
    | 'castle'
    | 'fan-rose'
    | 'clock-lace'
    | 'compass-broken'
    | 'fang-moon'
    | 'pillar-star';
}

const GRIMOIRE_ENTRIES: readonly GrimoireEntry[] = [
  {
    id: 'high-fantasy',
    roman: 'Planche I',
    nom: 'High Fantasy',
    famille: 'mondes',
    definition:
      'La High Fantasy se déploie dans un monde secondaire entièrement inventé, doté de sa propre géographie, de ses royaumes, de son histoire et de ses lois magiques, totalement détaché de notre Terre.',
    atmosphere:
      'Dépaysante, vaste et immersive, propice aux quêtes initiatiques, aux cartes en début de roman et aux grandes fresques mythologiques.',
    marqueurs: [
      'Monde secondaire 100 % inventé',
      'Système de magie structuré',
      'Royaumes, lignées et prophéties',
      'Enjeux dépassant le destin individuel',
    ],
    officialGenre: 'High Fantasy',
    emblem: 'citadel',
  },
  {
    id: 'low-fantasy',
    roman: 'Planche II',
    nom: 'Low Fantasy',
    famille: 'reel',
    definition:
      'À l’inverse de la High Fantasy, la Low Fantasy ancre son récit dans notre monde réel — contemporain ou historique — où la magie, les créatures ou le surnaturel font irruption de manière secrète ou mesurée.',
    atmosphere:
      'Intimiste, réaliste et pleine de mystère, là où le merveilleux effleure le quotidien sans effacer les repères connus.',
    marqueurs: [
      'Ancrage dans notre monde réel',
      'Magie discrète, cachée ou dangereuse',
      'Enjeux humains et psychologiques',
      'Frontière poreuse entre réel et merveilleux',
    ],
    officialGenre: 'Low Fantasy',
    emblem: 'key',
  },
  {
    id: 'romantasy',
    roman: 'Planche III',
    nom: 'Romantasy',
    famille: 'mondes',
    definition:
      'Fusion assumée entre la romance et la fantasy, la Romantasy place l’histoire d’amour au cœur même de l’intrigue : les sentiments des protagonistes sont indissociables des complots politiques et de la magie.',
    atmosphere:
      'Passionnée, électrique et envoûtante, mêlant tension amoureuse, alliances fragiles et univers somptueux.',
    marqueurs: [
      'Romance centrale et structurante',
      'Tropes forts (Enemies to Lovers, Slow Burn, Soulmates)',
      'Intrigues de cour et enjeux magiques',
      'Intensité émotionnelle assumée',
    ],
    officialGenre: 'Romantasy',
    emblem: 'heart-crown',
  },
  {
    id: 'dark-fantasy',
    roman: 'Planche IV',
    nom: 'Dark Fantasy',
    famille: 'mondes',
    definition:
      'La Dark Fantasy explore la face crépusculaire de l’imaginaire : des mondes cruels, des héros moralement gris, des malédictions sanglantes et une tension constante où la victoire a toujours un prix.',
    atmosphere:
      'Sombre, gothique et vertigineuse, teintée de danger, de sacrifices et de beauté vénéneuse.',
    marqueurs: [
      'Personnages Morally Grey et anti-héros',
      'Magie interdite ou corruptrice',
      'Ambiance crépusculaire et menaçante',
      'Enjeux tragiques et dilemmes moraux',
    ],
    officialGenre: 'Dark Fantasy',
    emblem: 'moon-thorn',
  },
  {
    id: 'cozy-fantasy',
    roman: 'Planche V',
    nom: 'Cozy Fantasy',
    famille: 'mondes',
    definition:
      'Refuge doux et réconfortant de l’imaginaire, la Cozy Fantasy privilégie les enjeux du quotidien — tenir une librairie enchantée, ouvrir un salon de thé ou cultiver un jardin magique — loin des guerres apocalyptiques.',
    atmosphere:
      'Chaleureuse, apaisante et lumineuse, comme une tasse fumante lue sous un plaid au coin du feu.',
    marqueurs: [
      'Enjeux doux et bienveillants',
      'Found Family et entraide',
      'Artisanat, botanique, pâtisserie ou librairies',
      'Tendresse, humour subtil et apaisement',
    ],
    officialGenre: 'Cozy Fantasy',
    emblem: 'teacup-leaf',
  },
  {
    id: 'urban-fantasy',
    roman: 'Planche VI',
    nom: 'Urban Fantasy',
    famille: 'reel',
    definition:
      'L’Urban Fantasy transpose la magie, les sociétés secrètes et les créatures surnaturelles au cœur de nos métropoles modernes, entre ruelles nocturnes, gratte-ciel et enquêtes occultes.',
    atmosphere:
      'Rythmée, nocturne et contemporaine, mêlant frisson policier, néons et folklore dissimulé.',
    marqueurs: [
      'Cadre urbain contemporain',
      'Sociétés surnaturelles secrètes',
      'Enquêtes, pactes et rivalités de clans',
      'Héroïnes et héros débrouillards',
    ],
    officialGenre: 'Urban Fantasy',
    emblem: 'city-star',
  },
  {
    id: 'gaslamp-fantasy',
    roman: 'Planche VII',
    nom: 'Gaslamp Fantasy',
    famille: 'epoques',
    definition:
      'Proche cousine du Steampunk mais davantage tournée vers l’ésotérisme que vers la mécanique, la Gaslamp Fantasy plonge dans une époque victorienne ou édouardienne éclairée au gaz, peuplée de magiciens, de médiums et de mystères occultes.',
    atmosphere:
      'Brumeuse, feutrée et théâtrale, entre pavés luisants de pluie, salons spirites et grimoires anciens.',
    marqueurs: [
      'Esthétique XIXe siècle et lampes à gaz',
      'Magie rituelle et sociétés ésotériques',
      'Enquêtes mystérieuses dans le brouillard',
      'Moins technologique que le Steampunk pur',
    ],
    officialGenre: 'Victorian',
    secondaryGenre: 'Steampunk',
    parentNote: 'Rattaché aux rayons Victorian & Steampunk dans le catalogue',
    emblem: 'gaslamp',
  },
  {
    id: 'steampunk',
    roman: 'Planche VIII',
    nom: 'Steampunk',
    famille: 'epoques',
    definition:
      'Le Steampunk réinvente la révolution industrielle du XIXe siècle en imaginant une histoire alternative propulsée par la vapeur, les rouages en laiton, les dirigeables et des inventions prodigieuses.',
    atmosphere:
      'Aventureuse, inventive et cuivrée, portée par le souffle des machines, les voyages aériens et l’esprit d’exploration.',
    marqueurs: [
      'Machines à vapeur, automates et dirigeables',
      'Esthétique cuivre, laiton et horlogerie',
      'Savants audacieux et pirates des airs',
      'Sociétés industrielles uchroniques',
    ],
    officialGenre: 'Steampunk',
    emblem: 'gear',
  },
  {
    id: 'epic-fantasy',
    roman: 'Planche IX',
    nom: 'Epic Fantasy',
    famille: 'mondes',
    definition:
      'Sous-genre monumental de la fantasy, l’Epic Fantasy déploie des conflits à l’échelle d’un continent entier, souvent portés par plusieurs points de vue, des batailles décisives et le destin de civilisations entières.',
    atmosphere:
      'Grandiose, souffle héroïque et haletant, où chaque alliance peut faire basculer l’équilibre du monde.',
    marqueurs: [
      'Récit choral à grande échelle',
      'Guerres de royaumes et quêtes décisives',
      'Worldbuilding dense et politique',
      'Grandes sagas en plusieurs tomes',
    ],
    officialGenre: 'Epic Fantasy',
    emblem: 'sword-banner',
  },
  {
    id: 'medieval-fantasy',
    roman: 'Planche X',
    nom: 'Medieval Fantasy',
    famille: 'epoques',
    definition:
      'Inspirée par le Moyen Âge européen et ses légendes, la Medieval Fantasy met en scène châteaux forts, ordres de chevalerie, cours féodales, tournois et forêts enchantées.',
    atmosphere:
      'Chevaleresque, ancestrale et légendaire, au son des épées, des troubadours et des serments d’honneur.',
    marqueurs: [
      'Société féodale, rois et chevaliers',
      'Forteresses, tournois et guildes',
      'Inspiration arthurienne ou médiévale',
      'Armes blanches et magie ancienne',
    ],
    officialGenre: 'Medieval Fantasy',
    emblem: 'castle',
  },
  {
    id: 'regency-fantasy',
    roman: 'Planche XI',
    nom: 'Regency Fantasy',
    famille: 'epoques',
    definition:
      'À la croisée de Jane Austen et du merveilleux, la Regency Fantasy transpose la magie dans l’élégance des bals, des saisons mondaines et des manoirs de la Régence anglaise du début du XIXe siècle.',
    atmosphere:
      'Raffinée, spirituelle et romanesque, mêlant étiquette, joutes verbales, mariages arrangés et sortilèges de salon.',
    marqueurs: [
      'Bals, salons et saisons mondaines',
      'Mariages de convenance et réputation',
      'Magie intégrée à l’aristocratie',
      'Esprit, malice et romantisme délicat',
    ],
    officialGenre: 'Regency',
    emblem: 'fan-rose',
  },
  {
    id: 'victorian-fantasy',
    roman: 'Planche XII',
    nom: 'Victorian Fantasy',
    famille: 'epoques',
    definition:
      'La Victorian Fantasy puise dans les contrastes fascinants de l’ère victorienne — entre opulence aristocratique, bas-fonds inquiétants, progrès scientifiques et fascination pour l’occulte.',
    atmosphere:
      'Élégante, ombrageuse et dramatique, drapée de velours, de dentelle sombre et de secrets de famille.',
    marqueurs: [
      'Cadre inspiré du XIXe siècle victorien',
      'Manoirs, pensionnats et métropoles brumeuses',
      'Spiritisme, malédictions et mystères',
      'Tensions de classes et secrets aristocratiques',
    ],
    officialGenre: 'Victorian',
    emblem: 'clock-lace',
  },
  {
    id: 'dystopie',
    roman: 'Planche XIII',
    nom: 'Dystopie',
    famille: 'epoques',
    definition:
      'La Dystopie dépeint une société oppressante, fracturée ou totalitaire — parfois mêlée de pouvoirs ou d’épreuves mortelles — contre laquelle des héroïnes et héros se soulèvent pour conquérir leur liberté.',
    atmosphere:
      'Tendue, rebelle et urgente, animée par la survie, la résistance et l’espoir face à l’injustice.',
    marqueurs: [
      'Régime autoritaire ou société divisée en castes',
      'Épreuves, rébellion et résistance',
      'Critique sociale et quête d’émancipation',
      'Tension dramatique soutenue',
    ],
    officialGenre: 'Dystopie',
    emblem: 'compass-broken',
  },
  {
    id: 'bit-lit',
    roman: 'Planche XIV',
    nom: 'Bit-Lit',
    famille: 'reel',
    definition:
      'Branche iconique de l’Urban Fantasy née dans les années 2000, la Bit-Lit (« littérature qui mord ») met en scène une héroïne au tempérament affirmé confrontée aux vampires, loups-garous, métamorphes et démons dans un décor urbain.',
    atmosphere:
      'Mordante, sensuelle et nerveuse, mêlant action nocturne, répartie acérée et romances surnaturelles.',
    marqueurs: [
      'Héroïne combative et répartie incisive',
      'Vampires, loups-garous et meutes urbaines',
      'Enquêtes surnaturelles et action rapide',
      'Romance passionnelle et danger nocturne',
    ],
    officialGenre: 'Urban Fantasy',
    parentNote: 'Classé sous le genre parent Urban Fantasy dans le catalogue',
    emblem: 'fang-moon',
  },
  {
    id: 'urban-mythology',
    roman: 'Planche XV',
    nom: 'Urban Mythology',
    famille: 'reel',
    definition:
      'L’Urban Mythology réveille les dieux antiques, les panthéons oubliés et les créatures des grands mythes (grecs, nordiques, égyptiens ou celtes) pour les faire marcher dans notre monde contemporain.',
    atmosphere:
      'Mythique, vibrante et décalée, faisant dialoguer légendes millénaires et vie moderne.',
    marqueurs: [
      'Divinités et panthéons dans le monde moderne',
      'Réinterprétation de mythes fondateurs',
      'Artefacts sacrés et prophéties revisitées',
      'Choc savoureux entre antique et contemporain',
    ],
    officialGenre: 'Urban Fantasy',
    parentNote: 'Classé sous le genre parent Urban Fantasy dans le catalogue',
    emblem: 'pillar-star',
  },
];

const FAMILY_FILTERS: {id: GrimoireFamily; label: string}[] = [
  {id: 'tous', label: 'Toutes les planches (15)'},
  {id: 'mondes', label: 'Mondes imaginaires'},
  {id: 'reel', label: 'Monde réel & urbain'},
  {id: 'epoques', label: 'Époques & esthétiques'},
];

function PlateEmblem({type}: {type: GrimoireEntry['emblem']}) {
  const common = 'h-10 w-10 shrink-0';
  switch (type) {
    case 'citadel':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M13 31V20L17 16L22 10L27 16L31 20V31H13Z" stroke="#152238" strokeWidth="1.25" fill="#C8A252" fillOpacity="0.16" strokeLinejoin="round" />
          <path d="M19 31V24C19 22.3 20.3 21 22 21C23.7 21 25 22.3 25 24V31" stroke="#4E1D2B" strokeWidth="1.1" />
          <circle cx="22" cy="7" r="1.5" fill="#C8A252" />
        </svg>
      );
    case 'key':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <circle cx="22" cy="15" r="5" stroke="#1B3B2B" strokeWidth="1.3" fill="#C8A252" fillOpacity="0.16" />
          <path d="M22 20V34M22 27H27M22 31H26" stroke="#1B3B2B" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'heart-crown':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M22 33C18 30 12 25.5 12 20.5C12 17.5 14.4 15.5 17 15.5C19 15.5 20.8 16.8 22 18.5C23.2 16.8 25 15.5 27 15.5C29.6 15.5 32 17.5 32 20.5C32 25.5 26 30 22 33Z" stroke="#4E1D2B" strokeWidth="1.25" fill="#4E1D2B" fillOpacity="0.14" />
          <path d="M16 12L18 9L22 11.5L26 9L28 12" stroke="#C8A252" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'moon-thorn':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M27 12C21.5 13 17.5 17.8 17.5 23.2C17.5 28.2 21 31.8 26.2 32.5C20 33.8 13.5 29.5 13.5 22.5C13.5 15.8 19.5 10.8 27 12Z" stroke="#152238" strokeWidth="1.2" fill="#4E1D2B" fillOpacity="0.2" />
          <path d="M28 16L29 19L32 20L29 21L28 24L27 21L24 20L27 19L28 16Z" fill="#C8A252" />
        </svg>
      );
    case 'teacup-leaf':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M13 21H29V26C29 29.8 25.8 32.5 21 32.5C16.2 32.5 13 29.8 13 26V21Z" stroke="#1B3B2B" strokeWidth="1.25" fill="#1B3B2B" fillOpacity="0.14" />
          <path d="M29 22.5H31.5C33 22.5 34 23.5 34 25C34 26.5 33 27.5 31.5 27.5H29" stroke="#1B3B2B" strokeWidth="1.2" />
          <path d="M18 16C18 13.5 20 13 20 11M23 17C23 14.5 25 14 25 12" stroke="#C8A252" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );
    case 'city-star':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M12 32V21H17V32M18 32V15H25V32M26 32V19H32V32M10 32H34" stroke="#152238" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M29 9L30 11.8L32.8 12.8L30 13.8L29 16.6L28 13.8L25.2 12.8L28 11.8L29 9Z" fill="#C8A252" />
        </svg>
      );
    case 'gaslamp':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M17 16L22 12L27 16H17Z" stroke="#152238" strokeWidth="1.15" fill="#C8A252" fillOpacity="0.22" />
          <path d="M18 16L16.5 26H27.5L26 16M22 26V35M18 35H26" stroke="#152238" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="22" cy="21" r="2.2" fill="#C8A252" />
        </svg>
      );
    case 'gear':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <circle cx="22" cy="22" r="8" stroke="#4E1D2B" strokeWidth="1.3" fill="#C8A252" fillOpacity="0.16" />
          <circle cx="22" cy="22" r="3" stroke="#152238" strokeWidth="1.1" />
          <path d="M22 10V13M22 31V34M10 22H13M31 22H34M13.5 13.5L15.8 15.8M28.2 28.2L30.5 30.5M30.5 13.5L28.2 15.8M15.8 28.2L13.5 30.5" stroke="#4E1D2B" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'sword-banner':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M22 9L24.2 14V28H19.8V14L22 9Z" stroke="#152238" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.2" />
          <path d="M16 28H28M22 28V35" stroke="#152238" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'castle':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M13 32V16H17V19H20V14H24V19H27V16H31V32H13Z" stroke="#1B3B2B" strokeWidth="1.2" fill="#1B3B2B" fillOpacity="0.13" strokeLinejoin="round" />
          <path d="M19.5 32V26.5C19.5 25 20.6 24 22 24C23.4 24 24.5 25 24.5 26.5V32" stroke="#4E1D2B" strokeWidth="1.1" />
        </svg>
      );
    case 'fan-rose':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M22 30L11 19C14.5 14 29.5 14 33 19L22 30Z" stroke="#4E1D2B" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.18" strokeLinejoin="round" />
          <path d="M22 30V15.5M22 30L16 17M22 30L28 17" stroke="#C8A252" strokeWidth="0.9" />
        </svg>
      );
    case 'clock-lace':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <circle cx="22" cy="22" r="10.5" stroke="#152238" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.12" />
          <path d="M22 16V22L26.5 24.5" stroke="#4E1D2B" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="22" cy="22" r="1.4" fill="#152238" />
        </svg>
      );
    case 'compass-broken':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <circle cx="22" cy="22" r="10" stroke="#152238" strokeWidth="1.15" strokeDasharray="4 2.5" />
          <path d="M22 10L25 22L22 34L19 22L22 10Z" stroke="#4E1D2B" strokeWidth="1.1" fill="#4E1D2B" fillOpacity="0.18" />
        </svg>
      );
    case 'fang-moon':
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M13 18C18 14 26 14 31 18" stroke="#4E1D2B" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M16 17.5L18 28L20.5 17.5M23.5 17.5L26 28L28 17.5" stroke="#4E1D2B" strokeWidth="1.2" fill="#C8A252" fillOpacity="0.16" strokeLinejoin="round" />
        </svg>
      );
    case 'pillar-star':
    default:
      return (
        <svg viewBox="0 0 44 44" fill="none" className={common} aria-hidden="true">
          <circle cx="22" cy="22" r="19" stroke="#C8A252" strokeWidth="1" strokeOpacity="0.65" />
          <path d="M15 16H29M17 16V30M22 16V30M27 16V30M14 30H30" stroke="#1B3B2B" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M22 8.5L23.2 11.5L26.2 12.7L23.2 13.9L22 16.9L20.8 13.9L17.8 12.7L20.8 11.5L22 8.5Z" fill="#C8A252" />
        </svg>
      );
  }
}

const GRIMOIRE_ARTICLE_PREFIX: Record<string, string> = {
  'High Fantasy': 'la ',
  'Low Fantasy': 'la ',
  Romantasy: 'la ',
  'Dark Fantasy': 'la ',
  'Cozy Fantasy': 'la ',
  'Urban Fantasy': "l'",
  'Gaslamp Fantasy': 'la ',
  Steampunk: 'le ',
  'Epic Fantasy': "l'",
  'Medieval Fantasy': 'la ',
  'Regency Fantasy': 'la ',
  'Victorian Fantasy': 'la ',
  Dystopie: 'la ',
  'Bit-Lit': 'la ',
  'Urban Mythology': "l'",
};

export function GrimoirePage() {
  const {data} = useLibrary();
  const {openCatalogueWith} = useRouter();
  const [family, setFamily] = useState<GrimoireFamily>('tous');

  const grimoireJsonLd = useMemo(() => {
    const grimoireUrl = buildAbsoluteSiteUrl('grimoire.html');
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'DefinedTermSet',
          '@id': `${grimoireUrl}#defined-terms`,
          name: 'Le Grimoire des sous-genres de la Fantasy',
          description:
            'Définitions littéraires, atmosphères et marqueurs clés des 15 grands sous-genres de la fantasy et de la romantasy.',
          url: grimoireUrl,
          inLanguage: 'fr-FR',
          hasDefinedTerm: GRIMOIRE_ENTRIES.map((entry) => ({
            '@type': 'DefinedTerm',
            name: entry.nom,
            termCode: entry.id,
            description: `${entry.definition} Atmosphère : ${entry.atmosphere}`,
            url: `${grimoireUrl}#planche-${entry.id}`,
            inDefinedTermSet: `${grimoireUrl}#defined-terms`,
          })),
        },
        {
          '@type': 'FAQPage',
          '@id': `${grimoireUrl}#faq`,
          url: grimoireUrl,
          inLanguage: 'fr-FR',
          mainEntity: GRIMOIRE_ENTRIES.map((entry) => {
            const prefix = GRIMOIRE_ARTICLE_PREFIX[entry.nom] ?? '';
            return {
              '@type': 'Question',
              name: `Qu'est-ce que ${prefix}${entry.nom} ?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `${entry.definition} Atmosphère : ${entry.atmosphere} Marqueurs clés : ${entry.marqueurs.join(', ')}.`,
              },
            };
          }),
        },
      ],
    };
  }, []);

  useSEO({
    title:
      'Le Grimoire des sous-genres de la Fantasy (Romantasy, High Fantasy, Cozy, Dark Academia...) | Pick My Next Read',
    description:
      'Découvrez les définitions illustrées de 15 sous-genres de la fantasy : High Fantasy, Low Fantasy, Romantasy, Dark Fantasy, Cozy Fantasy, Urban Fantasy, Gaslamp et Steampunk.',
    path: 'grimoire.html',
    jsonLd: grimoireJsonLd,
  });

  const genreCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const livre of data.livres) {
      for (const g of getBookGenres(livre)) {
        const key = normalizeText(g);
        map.set(key, (map.get(key) ?? 0) + 1);
      }
    }
    return map;
  }, [data.livres]);

  const visibleEntries = useMemo(() => {
    if (family === 'tous') return GRIMOIRE_ENTRIES;
    return GRIMOIRE_ENTRIES.filter((entry) => entry.famille === family);
  }, [family]);

  const exploreGenre = (genreName: string) => {
    const preset: Partial<CatalogueFilters> = {genres: [genreName]};
    openCatalogueWith(preset);
  };

  return (
    <div className="min-h-screen parchment-paper-surface text-[#141A24]">
      {/* Midnight Blue Header Band with Sculpted Golden Arch */}
      <section className="midnight-header-surface relative overflow-hidden pt-12 sm:pt-16 text-[#F8F5EE]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 text-center">
          <p className="font-serif text-xs italic tracking-[0.18em] text-[#DFC07A]">
            Herbier littéraire de l’imaginaire
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EE]">
            Le Grimoire{' '}
            <span className="italic font-normal text-[#DFC07A]">des sous-genres</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-serif text-sm sm:text-base leading-relaxed text-[#EAE3D2]/85">
            Quinze planches illustrées pour apprivoiser les nuances de la fantasy — de la
            High Fantasy à la Gaslamp, de la Cozy Fantasy à la Bit-Lit — et ouvrir d’un
            clic les rayonnages correspondants.
          </p>

          <GrimoireAstrolabeDivider tone="gold" className="mt-7" />

          {/* Family Navigation Filter */}
          <div
            role="tablist"
            aria-label="Filtrer les planches du Grimoire"
            className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
          >
            {FAMILY_FILTERS.map((item) => {
              const active = family === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFamily(item.id)}
                  className={`min-h-[40px] rounded-full border px-4 py-1.5 font-serif text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#DFC07A] bg-[#C8A252] text-[#0D1626] font-semibold'
                      : 'border-[#C8A252]/45 bg-[#152238]/85 text-[#EAE3D2] hover:border-[#DFC07A] hover:text-[#F8F5EE]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
        <MidnightArchTransition bottomFill="#F8F5EE" />
      </section>

      {/* Quick Herbarium Index Ribbon */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-4">
        <div className="rounded-[20px] border border-[#C8A252]/45 bg-[#FAF7F0]/90 px-5 py-4 text-center">
          <p className="font-serif text-xs italic text-[#4A5362]">
            Accès rapide aux planches affichées
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {visibleEntries.map((entry) => (
              <a
                key={entry.id}
                href={`#planche-${entry.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById(`planche-${entry.id}`)
                    ?.scrollIntoView({behavior: 'smooth', block: 'start'});
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#DFD6C3] bg-[#F8F5EE] px-3 py-1 font-serif text-xs text-[#141A24] hover:border-[#C8A252] hover:text-[#4E1D2B] transition-colors whitespace-nowrap"
              >
                <span className="text-[10px] italic text-[#7A6B4F]">
                  {entry.roman.replace('Planche ', '')}.
                </span>
                <span>{entry.nom}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Herbarium / Grimoire Folio Plates */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 lg:gap-9">
          {visibleEntries.map((entry) => {
            const count = genreCounts.get(normalizeText(entry.officialGenre)) ?? 0;
            const secondaryCount = entry.secondaryGenre
              ? genreCounts.get(normalizeText(entry.secondaryGenre)) ?? 0
              : 0;

            return (
              <article
                key={entry.id}
                id={`planche-${entry.id}`}
                className="scroll-mt-24 relative flex flex-col justify-between rounded-[22px] border border-[#C8A252]/55 bg-[#FCFBF7] p-6 sm:p-8 shadow-[0_14px_32px_-22px_rgba(13,22,38,0.28),inset_0_0_0_5px_rgba(248,245,238,0.9),inset_0_0_0_6px_rgba(200,162,82,0.22)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  {/* Plate Header */}
                  <div className="flex items-start justify-between gap-4 border-b border-[#DFD6C3] pb-4">
                    <div>
                      <p className="font-serif text-xs italic tracking-[0.14em] text-[#7A6B4F]">
                        {entry.roman}
                      </p>
                      <h2 className="mt-1 font-display text-2xl sm:text-[26px] font-semibold text-[#141A24]">
                        {entry.nom}
                      </h2>
                    </div>
                    <PlateEmblem type={entry.emblem} />
                  </div>

                  {/* Accessible Literary Definition */}
                  <p className="mt-4 font-serif text-sm sm:text-[15px] leading-[1.75] text-[#1E2530]">
                    {entry.definition}
                  </p>

                  {/* Atmosphere & Key Markers */}
                  <dl className="mt-5 space-y-3.5 border-t border-[#DFD6C3]/80 pt-4">
                    <div>
                      <dt className="font-display text-xs font-semibold tracking-wide text-[#4E1D2B]">
                        Atmosphère
                      </dt>
                      <dd className="mt-1 font-serif text-xs sm:text-sm italic leading-relaxed text-[#4A5362]">
                        {entry.atmosphere}
                      </dd>
                    </div>

                    <div>
                      <dt className="font-display text-xs font-semibold tracking-wide text-[#1B3B2B]">
                        Marqueurs clés
                      </dt>
                      <dd className="mt-1 font-serif text-xs sm:text-sm leading-relaxed text-[#232B38]">
                        {entry.marqueurs.join(' · ')}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Explore CTA Footer */}
                <div className="mt-6 border-t border-[#DFD6C3] pt-4 space-y-2.5">
                  {entry.parentNote && (
                    <p className="font-serif text-[11px] italic text-[#7A6B4F]">
                      {entry.parentNote}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-serif text-xs text-[#4A5362] tabular-nums">
                      {count} {count > 1 ? 'romans' : 'roman'} en rayon ({entry.officialGenre})
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      {entry.secondaryGenre && (
                        <button
                          type="button"
                          onClick={() => exploreGenre(entry.secondaryGenre!)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#C8A252]/65 bg-[#F8F5EE] px-3.5 py-1.5 font-serif text-xs text-[#152238] hover:border-[#152238] hover:bg-[#152238] hover:text-[#F8F5EE] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>
                            {entry.secondaryGenre} ({secondaryCount})
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => exploreGenre(entry.officialGenre)}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#1B3B2B] bg-[#1B3B2B] px-4 py-2 font-serif text-xs sm:text-sm font-medium text-[#F8F5EE] hover:bg-[#4E1D2B] hover:border-[#4E1D2B] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Explorer ces romans</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#DFC07A]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Closing Colophon Invitation */}
        <div className="mt-14 text-center">
          <CrownFolioDivider tone="ink" className="mb-8 opacity-80" />
          <p className="mx-auto max-w-xl font-serif text-sm text-[#4A5362]">
            Un même roman peut appartenir à plusieurs familles à la fois — par exemple une{' '}
            <span className="italic text-[#4E1D2B]">Romantasy</span> au cœur d’un univers{' '}
            <span className="italic text-[#1B3B2B]">Victorian</span> ou{' '}
            <span className="italic text-[#152238]">High Fantasy</span>. Combinez-les
            librement dans le catalogue.
          </p>
          <button
            type="button"
            onClick={() => openCatalogueWith({})}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C8A252] bg-[#0D1626] px-6 py-2.5 font-serif text-sm font-medium text-[#F8F5EE] hover:bg-[#152238] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4 text-[#DFC07A]" aria-hidden="true" />
            <span>Ouvrir le catalogue complet</span>
          </button>
        </div>
      </section>
    </div>
  );
}
