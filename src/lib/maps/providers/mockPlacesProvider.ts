import type { PlacesProvider, PlacesSearchParams, PlacesSearchResult } from "../types";

/**
 * No API key configured. Per spec §38 ("Baue keine Fake-Integrationen ...
 * Erfinde niemals lokale Anbieter"), this returns an empty, clearly-labeled
 * result instead of inventing businesses, addresses or prices - the UI
 * shows the `message` and explains how to enable the real search.
 */
export class MockPlacesProvider implements PlacesProvider {
  readonly name = "mock" as const;

  async search(_params: PlacesSearchParams): Promise<PlacesSearchResult> {
    return {
      provider: "mock",
      configured: false,
      results: [],
      message:
        "Die lokale Suche ist noch nicht verbunden. Sobald ein GOOGLE_MAPS_API_KEY hinterlegt ist, erscheinen hier echte Anbieter in deiner Nähe - Party Pilot erfindet keine Anbieter.",
    };
  }
}
