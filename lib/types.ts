export type ListingType = "don" | "troc" | "vente";
export type BookCondition = "neuf" | "tres_bon" | "bon" | "usage";
export type ListingStatus = "actif" | "reserve" | "cloture" | "masque";
export type BookCategory =
  | "manuel_scolaire"
  | "parascolaire"
  | "universitaire"
  | "professionnel"
  | "jeunesse"
  | "litterature"
  | "autre";

export interface Profile {
  id: string;
  display_name: string;
  whatsapp_number: string;
  avatar_url: string | null;
  city: string | null;
  bio: string | null;
  reputation_avg: number;
  reputation_count: number;
  created_at: string;
}

export interface Listing {
  id: string;
  user_id: string;
  title: string;
  author: string | null;
  category: BookCategory;
  subject: string | null;
  level: string | null;
  description: string | null;
  type: ListingType;
  condition: BookCondition;
  price_xof: number | null;
  trade_for: string | null;
  city: string;
  status: ListingStatus;
  views: number;
  contact_count: number;
  created_at: string;
  updated_at: string;
}

export interface NearbyListing {
  id: string;
  title: string;
  author: string | null;
  category: BookCategory;
  subject: string | null;
  level: string | null;
  type: ListingType;
  condition: BookCondition;
  price_xof: number | null;
  city: string;
  distance_km: number | null;
  created_at: string;
  user_id: string;
  display_name: string;
  reputation_avg: number;
  cover_photo: string | null;
}

export interface ListingPhoto {
  id: string;
  listing_id: string;
  storage_path: string;
  position: number;
}

export interface SearchFilters {
  query?: string;
  type?: ListingType;
  category?: BookCategory;
  level?: string;
  radiusKm?: number;
  lat?: number;
  lng?: number;
}
