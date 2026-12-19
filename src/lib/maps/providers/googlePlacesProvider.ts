import "server-only";
import { VENDOR_QUERIES } from "@/lib/events/occasions";
import type {
  PlaceDetailsResult,
  PlaceResult,
  PlacesProvider,
  PlacesSearchParams,
  PlacesSearchResult,
} from "../types";

const SEARCH_TEXT_URL = "https://places.googleapis.com/v1/places:searchText";
const DETAILS_URL = "https://places.googleapis.com/v1/places/";

// Rating, opening hours, phone and website put the request in Google's
// "Text Search Enterprise" price tier (see README → Kosten).
const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.rating",
  "places.userRatingCount",
  "places.location",
  "places.googleMapsUri",
  "places.websiteUri",
  "places.nationalPhoneNumber",
  "places.currentOpeningHours.openNow",
  "places.regularOpeningHours.weekdayDescriptions",
].join(",");

interface GooglePlace {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
  location?: { latitude: number; longitude: number };
  googleMapsUri?: string;
  websiteUri?: string;
  nationalPhoneNumber?: string;
  currentOpeningHours?: { openNow?: boolean };
  regularOpeningHours?: { weekdayDescriptions?: string[] };
}

interface GoogleReview {
  rating?: number;
  relativePublishTimeDescription?: string;
  text?: { text?: string };
  originalText?: { text?: string };
  authorAttribution?: { displayName?: string };
}

function httpsOnly(url: string | undefined): string | undefined {
  return url && /^https?:\/\//i.test(url) ? url : undefined;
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
    const base = VENDOR_QUERIES[params.category];
    const extra = params.extra?.trim() ? ` ${params.extra.trim().slice(0, 80)}` : "";
    const locationHint = params.locationText ? ` in der Nähe von ${params.locationText}` : "";
    const textQuery = `${base}${extra}${locationHint}`;

    const body: Record<string, unknown> = {
      textQuery,
      languageCode: "de",
      regionCode: "AT",
      pageSize: 10,
    };
    if (params.minRating) body.minRating = params.minRating;
    if (params.openNow) body.openNow = true;

    if (params.latitude != null && params.longitude != null) {
      body.locationBias = {
        circle: {
          center: { latitude: params.latitude, longitude: params.longitude },
          radius: params.radiusMeters ?? 20000,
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
        message: `Die Suche bei Google ist fehlgeschlagen (Status ${res.status}). Bitte versuche es später erneut.`,
      };
    }

    const data = (await res.json()) as { places?: GooglePlace[] };
    const results: PlaceResult[] = (data.places ?? []).map((p) => ({
      id: p.id,
      name: p.displayName?.text ?? "Unbenannter Ort",
      address: p.formattedAddress ?? "",
      rating: p.rating,
      userRatingsCount: p.userRatingCount,
      mapsUrl: httpsOnly(p.googleMapsUri),
      website: httpsOnly(p.websiteUri),
      phone: p.nationalPhoneNumber,
      openNow: p.currentOpeningHours?.openNow,
      openingHours: p.regularOpeningHours?.weekdayDescriptions,
      location: p.location ? { lat: p.location.latitude, lng: p.location.longitude } : undefined,
    }));

    return { provider: "google", configured: true, results };
  }

  /** Up to five Google reviews, loaded only when the host taps "Bewertungen". */
  async reviews(placeId: string): Promise<PlaceDetailsResult> {
    if (!/^[A-Za-z0-9_-]{10,300}$/.test(placeId)) return { reviews: [], message: "Unbekannter Anbieter." };
    const res = await fetch(`${DETAILS_URL}${encodeURIComponent(placeId)}?languageCode=de`, {
      headers: { "X-Goog-Api-Key": this.apiKey, "X-Goog-FieldMask": "reviews" },
    });
    if (!res.ok) return { reviews: [], message: `Bewertungen konnten nicht geladen werden (Status ${res.status}).` };
    const data = (await res.json()) as { reviews?: GoogleReview[] };
    return {
      reviews: (data.reviews ?? []).slice(0, 5).map((r) => ({
        author: r.authorAttribution?.displayName ?? "Google-Nutzer",
        rating: r.rating ?? null,
        relativeTime: r.relativePublishTimeDescription ?? null,
        text: (r.text?.text ?? r.originalText?.text ?? "").slice(0, 600),
      })),
    };
  }
}
