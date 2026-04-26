// Constantes adaptées au contexte béninois et francophone d'Afrique de l'Ouest.

import type { BookCategory, BookCondition, ListingType } from "./types";

export const SITE_NAME = "TrocLivres";
export const SITE_TAGLINE = "Des livres qui passent de main en main";

// Niveaux scolaires : système éducatif béninois (LMD pour le supérieur)
export const SCHOOL_LEVELS = {
  Maternelle: ["Petite section", "Moyenne section", "Grande section"],
  Primaire: ["CI", "CP", "CE1", "CE2", "CM1", "CM2"],
  Collège: ["6ème", "5ème", "4ème", "3ème"],
  Lycée: [
    "2nde A", "2nde C",
    "1ère A", "1ère C", "1ère D",
    "Terminale A1", "Terminale A2", "Terminale B",
    "Terminale C", "Terminale D",
  ],
  Supérieur: [
    "Licence 1", "Licence 2", "Licence 3",
    "Master 1", "Master 2",
    "Doctorat",
    "BTS 1", "BTS 2",
    "DUT 1", "DUT 2",
  ],
  Concours: ["BEPC", "BAC", "Concours d'entrée"],
} as const;

export const SUBJECTS = [
  "Mathématiques",
  "Français",
  "Anglais",
  "Espagnol",
  "Allemand",
  "Histoire-Géographie",
  "SVT",
  "Physique-Chimie",
  "Philosophie",
  "Économie",
  "Comptabilité",
  "Informatique",
  "Droit",
  "Médecine",
  "Éducation civique",
  "Arts plastiques",
  "EPS",
  "Autre",
] as const;

export const CATEGORY_LABELS: Record<BookCategory, string> = {
  manuel_scolaire: "Manuel scolaire",
  parascolaire: "Parascolaire (annales, exercices)",
  universitaire: "Universitaire",
  professionnel: "Professionnel / formation",
  jeunesse: "Jeunesse",
  litterature: "Littérature",
  autre: "Autre",
};

export const CONDITION_LABELS: Record<BookCondition, string> = {
  neuf: "Neuf",
  tres_bon: "Très bon état",
  bon: "Bon état",
  usage: "Usagé",
};

export const TYPE_LABELS: Record<ListingType, string> = {
  don: "Don",
  troc: "Troc",
  vente: "Vente à coût réduit",
};

export const TYPE_COLORS: Record<ListingType, string> = {
  don: "bg-secondary-100 text-secondary-700",
  troc: "bg-primary-100 text-primary-700",
  vente: "bg-amber-100 text-amber-800",
};

// Villes principales du Bénin (utilisées pour l'auto-complétion)
export const BENIN_CITIES = [
  "Cotonou",
  "Porto-Novo",
  "Parakou",
  "Abomey-Calavi",
  "Djougou",
  "Bohicon",
  "Natitingou",
  "Lokossa",
  "Ouidah",
  "Abomey",
  "Kandi",
  "Savé",
  "Pobè",
  "Kétou",
  "Sakété",
  "Aplahoué",
  "Comè",
  "Dassa-Zoumè",
  "Tanguiéta",
  "Malanville",
] as const;

// Indicatif téléphonique par défaut
export const DEFAULT_COUNTRY_CODE = "+229";

// Centre approximatif du Bénin pour fallback géoloc
export const BENIN_CENTER = { lat: 9.3077, lng: 2.3158 };

// Rayons de recherche (km)
export const SEARCH_RADII = [5, 10, 25, 50, 100, 250] as const;
