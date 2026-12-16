import "server-only";
import type { PlacesProvider, PlacesSearchParams } from "./types";
import { MockPlacesProvider } from "./providers/mockPlacesProvider";
import { GooglePlacesProvider } from "./providers/googlePlacesProvider";

function getProvider(): PlacesProvider {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (process.env.PLACES_PROVIDER === "google" && key) {
    return new GooglePlacesProvider(key);
  }
  return new MockPlacesProvider();
}

export const PlacesService = {
  providerName(): string {
    return getProvider().name;
  },
  search(params: PlacesSearchParams) {
    return getProvider().search(params);
  },
  reviews(placeId: string) {
    return getProvider().reviews(placeId);
  },
};
