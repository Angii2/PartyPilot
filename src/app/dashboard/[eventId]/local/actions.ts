"use server";

import { createClient } from "@/lib/supabase/server";
import { PlacesService } from "@/lib/maps/placesService";
import type { PlaceCategory, PlacesSearchResult } from "@/lib/maps/types";

export async function searchPlacesAction(eventId: string, category: PlaceCategory): Promise<PlacesSearchResult> {
  const supabase = await createClient();
  const { data: event } = await supabase
    .from("events")
    .select("location, address, latitude, longitude, guest_count_estimate")
    .eq("id", eventId)
    .single();

  return PlacesService.search({
    category,
    guestCount: event?.guest_count_estimate ?? null,
    latitude: event?.latitude ?? null,
    longitude: event?.longitude ?? null,
    locationText: event?.address ?? event?.location ?? null,
  });
}
