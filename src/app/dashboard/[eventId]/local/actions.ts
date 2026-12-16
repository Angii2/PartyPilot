"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { PlacesService } from "@/lib/maps/placesService";
import { VENDOR_LABELS, type VendorCategory } from "@/lib/events/occasions";
import type { PlaceDetailsResult, PlaceResult, PlacesSearchResult } from "@/lib/maps/types";
import type { VendorStatus } from "@/types/database";

const STATUSES: VendorStatus[] = ["gemerkt", "angefragt", "angebot", "gebucht", "abgesagt"];

function isCategory(value: string): value is VendorCategory {
  return value in VENDOR_LABELS;
}

export async function searchPlacesAction(
  eventId: string,
  category: string,
  options: { extra?: string; goodRatingsOnly?: boolean; openNow?: boolean } = {}
): Promise<PlacesSearchResult> {
  if (!isCategory(category)) return { provider: "mock", configured: true, results: [], message: "Unbekannte Kategorie." };
  const supabase = await createClient();
  // RLS: only finds the event when the signed-in host owns it.
  const { data: event } = await supabase
    .from("events")
    .select("location, address, latitude, longitude, guest_count_estimate")
    .eq("id", eventId)
    .single();
  if (!event) return { provider: "mock", configured: true, results: [], message: "Feier nicht gefunden." };

  return PlacesService.search({
    category,
    extra: options.extra ?? null,
    guestCount: event.guest_count_estimate ?? null,
    latitude: event.latitude ?? null,
    longitude: event.longitude ?? null,
    locationText: event.address ?? event.location ?? null,
    minRating: options.goodRatingsOnly ? 4 : null,
    openNow: options.openNow ?? false,
  });
}

export async function loadReviewsAction(eventId: string, placeId: string): Promise<PlaceDetailsResult> {
  const supabase = await createClient();
  const { data: event } = await supabase.from("events").select("id").eq("id", eventId).maybeSingle();
  if (!event) return { reviews: [], message: "Feier nicht gefunden." };
  return PlacesService.reviews(placeId);
}

export async function saveVendorAction(eventId: string, category: string, place: PlaceResult) {
  if (!isCategory(category)) return;
  const supabase = await createClient();
  await supabase.from("vendor_shortlist").upsert(
    {
      event_id: eventId,
      category,
      place_id: place.id.slice(0, 300),
      name: place.name.slice(0, 200),
      address: place.address?.slice(0, 300) || null,
      phone: place.phone?.slice(0, 60) || null,
      website: place.website && /^https?:\/\//i.test(place.website) ? place.website.slice(0, 500) : null,
      maps_url: place.mapsUrl && /^https?:\/\//i.test(place.mapsUrl) ? place.mapsUrl.slice(0, 500) : null,
      rating: typeof place.rating === "number" ? Math.round(place.rating * 10) / 10 : null,
      rating_count: place.userRatingsCount ?? null,
    },
    { onConflict: "event_id,place_id", ignoreDuplicates: true }
  );
  revalidatePath(`/dashboard/${eventId}/local`);
}

export async function addVendorManuallyAction(eventId: string, formData: FormData) {
  const category = String(formData.get("category") ?? "");
  const name = String(formData.get("name") ?? "").trim().slice(0, 200);
  if (!name || !isCategory(category)) return;
  const website = String(formData.get("website") ?? "").trim();
  const supabase = await createClient();
  await supabase.from("vendor_shortlist").insert({
    event_id: eventId,
    category,
    name,
    phone: String(formData.get("phone") ?? "").trim().slice(0, 60) || null,
    website: /^https?:\/\//i.test(website) ? website.slice(0, 500) : null,
  });
  revalidatePath(`/dashboard/${eventId}/local`);
}

export async function updateVendorAction(
  eventId: string,
  vendorId: string,
  patch: { status?: string; note?: string }
) {
  const update: { status?: VendorStatus; note?: string | null } = {};
  if (patch.status && (STATUSES as string[]).includes(patch.status)) update.status = patch.status as VendorStatus;
  if (patch.note !== undefined) update.note = patch.note.trim().slice(0, 1000) || null;
  const supabase = await createClient();
  await supabase.from("vendor_shortlist").update(update).eq("id", vendorId).eq("event_id", eventId);
  revalidatePath(`/dashboard/${eventId}/local`);
}

export async function removeVendorAction(eventId: string, vendorId: string) {
  const supabase = await createClient();
  await supabase.from("vendor_shortlist").delete().eq("id", vendorId).eq("event_id", eventId);
  revalidatePath(`/dashboard/${eventId}/local`);
}
