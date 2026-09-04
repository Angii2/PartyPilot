export type PlaceCategory =
  | "catering"
  | "partyservice"
  | "restaurant"
  | "baeckerei"
  | "getraenkemarkt"
  | "deko_partyshop"
  | "spielzeug_indoor";

export const PLACE_CATEGORY_LABELS: Record<PlaceCategory, string> = {
  catering: "Catering",
  partyservice: "Partyservice",
  restaurant: "Restaurant",
  baeckerei: "Bäckerei",
  getraenkemarkt: "Getränkemarkt",
  deko_partyshop: "Deko & Partyshop",
  spielzeug_indoor: "Spielzeug & Indoor-Spielplatz",
};

export interface PlaceResult {
  id: string;
  name: string;
  address: string;
  rating?: number;
  userRatingsCount?: number;
  mapsUrl?: string;
  location?: { lat: number; lng: number };
}

export interface PlacesSearchParams {
  category: PlaceCategory;
  guestCount?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  locationText?: string | null;
  radiusMeters?: number;
}

export interface PlacesSearchResult {
  provider: "mock" | "google";
  configured: boolean;
  results: PlaceResult[];
  message?: string;
}

export interface PlacesProvider {
  readonly name: "mock" | "google";
  search(params: PlacesSearchParams): Promise<PlacesSearchResult>;
}
