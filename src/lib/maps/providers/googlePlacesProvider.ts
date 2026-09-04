import "server-only";
import { PLACE_CATEGORY_LABELS } from "../types";
import type { PlaceResult, PlacesProvider, PlacesSearchParams, PlacesSearchResult } from "../types";

const SEARCH_TEXT_URL = "https://places.googleapis.com/v1/places:searchText";

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.rating",
  "places.userRatingCount",
  "places.location",
  "places.googleMapsUri",
].join(",");

interface GooglePlace {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
  location?: { latitude: number; longitude: number };
  googleMapsUri?: string;
}

/**
 * Real Google Maps Platform (Places API New) integration. Only ever
 * instantiated when GOOGLE_MAPS_API_KEY is present - see placesService.ts.
 * All results come straight from Google; nothing here is invented.
 */
export class GooglePlacesProvider implements PlacesProvider {
  readonly name = "google" as const;

  constructor(private readonly apiKey: string) {}

  async search(params: PlacesSearchParams): Promise<PlacesSearchResult> {
    const categoryLabel = PLACE_CATEGORY_LABELS[params.category];
    const guestHint = params.guestCount ? ` für ${params.guestCount} Personen` : "";
    const locationHint = params.locationText ? ` in der Nähe von ${params.locationText}` : "";
    const textQuery = `${categoryLabel}${guestHint}${locationHint}`;

    const body: Record<string, unknown> = {
      textQuery,
      languageCode: "de",
      maxResultCount: 12,
    };

    if (params.latitude != null && params.longitude != null) {
      body.locationBias = {
        circle: {
          center: { latitude: params.latitude, longitude: params.longitude },
          radius: params.radiusMeters ?? 15000,
        },
      };
    }

    const res = await fetch(SEARCH_TEXT_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Goog-Api-Key": this.apiKey,
        "X-Goog-FieldMask": FIELD_MASK,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      return {
        provider: "google",
        configured: true,
        results: [],
        message: `Die Suche bei Google Places ist fehlgeschlagen (Status ${res.status}). Bitte versuche es später erneut.`,
      };
    }

    const data = (await res.json()) as { places?: GooglePlace[] };
    const results: PlaceResult[] = (data.places ?? []).map((p) => ({
      id: p.id,
      name: p.displayName?.text ?? "Unbenannter Ort",
      address: p.formattedAddress ?? "",
      rating: p.rating,
      userRatingsCount: p.userRatingCount,
      mapsUrl: p.googleMapsUri,
      location: p.location ? { lat: p.location.latitude, lng: p.location.longitude } : undefined,
    }));

    return { provider: "google", configured: true, results };
  }
}
