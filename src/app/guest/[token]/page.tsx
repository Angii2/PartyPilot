import { notFound } from "next/navigation";
import { getGuestByToken } from "@/lib/guest/getGuestByToken";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { summarizeWishlist } from "@/lib/wishlist";
import { GuestPageView, GuestPosts } from "@/components/guest/guest-page-view";
import { RsvpForm } from "./rsvp-form";
import { SongForm } from "./song-form";
import { GuestTaskList } from "./task-list";
import { GuestPhotoUpload } from "./photo-upload";
import { GuestWishlist } from "./wishlist";
import { ContributionForm } from "./contribution-form";
import { GuestInfo } from "@/components/guest/guest-info";
import { getOccasion, offers } from "@/lib/events/occasions";

export default async function GuestPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const session = await getGuestByToken(token);
  if (!session) notFound();

  const { guest, event } = session;
  const supabase = createServiceRoleClient();

  const [
    { data: settings },
    { data: rsvp },
    { data: posts },
    { data: tasks },
    { data: wishItems },
    { data: wishReservations },
    { data: mottoRow },
    { data: schedule },
  ] = await Promise.all([
    supabase.from("event_settings").select("*").eq("event_id", event.id).single(),
    supabase.from("rsvp_responses").select("*").eq("guest_id", guest.id).maybeSingle(),
    supabase.from("event_posts").select("*").eq("event_id", event.id).order("created_at", { ascending: false }).limit(10),
    supabase.from("tasks").select("*").eq("event_id", event.id).neq("status", "erledigt").order("created_at"),
    supabase.from("wishlist_items").select("*").eq("event_id", event.id).order("sort_order").order("created_at"),
    supabase.from("wishlist_reservations").select("*").eq("event_id", event.id),
    supabase.from("event_answers").select("answer").eq("event_id", event.id).eq("question_key", "motto").maybeSingle(),
    supabase.from("event_schedule").select("id, time_label, title, description").eq("event_id", event.id).order("sort_order"),
  ]);

  const motto = typeof mottoRow?.answer === "string" && mottoRow.answer.trim() ? mottoRow.answer.trim() : null;
  // Each section needs both: the occasion offers it (no song requests at a
  // christening, no wishlist at a wedding) and the host switched it on.
  const type = event.event_type;
  const occasion = getOccasion(type);
  const showTasks = offers(type, "guestTasks") && (settings?.guest_can_see_task_list ?? false);
  const showSongs = offers(type, "songs") && (settings?.guest_can_suggest_songs ?? false);
  const showPhotoUpload = offers(type, "photos") && (settings?.guest_can_upload_photos ?? false);
  const showWishlist = offers(type, "wishlist") && (settings?.guest_can_see_wishlist ?? false);
  const showContributions = offers(type, "contributions") && (settings?.guest_can_add_contributions ?? false);
  const showSchedule = offers(type, "schedule") && (settings?.show_schedule ?? true);
  // Guests only learn whether a wish is taken - never who took it.
  const wishlist = summarizeWishlist(wishItems ?? [], wishReservations ?? [], { viewerGuestId: guest.id });

  return (
    <GuestPageView
      event={event}
      guestName={guest.name}
      motto={motto}
      wishlist={showWishlist ? { total: wishlist.total, open: wishlist.open } : null}
      storyKey={`pp-story-${event.id}`}
    >
      <RsvpForm
        token={token}
        plusOneAllowed={guest.plus_one_allowed}
        existing={rsvp ?? null}
        mealOptions={offers(type, "mealChoice") && settings?.ask_meal_choice ? occasion.mealOptions : []}
        askPickup={offers(type, "kidsPickup") && Boolean(settings?.ask_kids_pickup)}
        isKidsParty={type === "kindergeburtstag"}
      />
      <GuestInfo schedule={showSchedule ? schedule ?? [] : []} info={settings ?? null} />
      {showWishlist && <GuestWishlist token={token} summary={wishlist} />}
      {showSongs && <SongForm token={token} />}
      {showTasks && tasks && tasks.length > 0 && (
        <GuestTaskList token={token} guestId={guest.id} tasks={tasks} />
      )}
      {showContributions && <ContributionForm token={token} />}
      {showPhotoUpload && <GuestPhotoUpload token={token} />}
      <GuestPosts posts={posts ?? []} />
    </GuestPageView>
  );
}
