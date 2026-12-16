import type { VendorCategory } from "@/lib/events/occasions";

export type PlaceCategory = VendorCategory;

export interface PlaceReview {
  author: string;
  rating: number | null;
  relativeTime: string | null;
  text: string;
}

export interface PlaceResult {
  id: string;
  name: string;
  address: string;
  rating?: number;
  userRatingsCount?: number;
  mapsUrl?: string;
  website?: string;
  phone?: string;
  /** Open right now, as reported by Google */
  openNow?: boolean;
  /** "Montag: 09:00–18:00", ... */
  openingHours?: string[];
  location?: { lat: number; lng: number };
}

export interface PlacesSearchParams {
  category: PlaceCategory;
  /** Free text from the host, e.g. "vegan" or "mit Garten" */
  extra?: string | null;
  guestCount?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  locationText?: string | null;
  radiusMeters?: number;
  /** "Nur gut bewertete": minimum rating 4.0 */
  minRating?: number | null;
  openNow?: boolean;
}

export interface PlacesSearchResult {
  provider: "mock" | "google";
  configured: boolean;
  results: PlaceResult[];
  message?: string;
}

export interface PlaceDetailsResult {
  reviews: PlaceReview[];
  message?: string;
}

export interface PlacesProvider {
  readonly name: "mock" | "google";
  search(params: PlacesSearchParams): Promise<PlacesSearchResult>;
  reviews(placeId: string): Promise<PlaceDetailsResult>;
}
