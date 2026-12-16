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

export default async function GuestPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const session = await getGuestByToken(token);
  if (!session) notFound();

  const { guest, event } = session;
  const supabase = createServiceRoleClient();

  const [{ data: settings }, { data: rsvp }, { data: posts }, { data: tasks }, { data: wishItems }, { data: wishReservations }, { data: mottoRow }] = await Promise.all([
    supabase.from("event_settings").select("*").eq("event_id", event.id).single(),
    supabase.from("rsvp_responses").select("*").eq("guest_id", guest.id).maybeSingle(),
    supabase.from("event_posts").select("*").eq("event_id", event.id).order("created_at", { ascending: false }).limit(10),
    supabase.from("tasks").select("*").eq("event_id", event.id).neq("status", "erledigt").order("created_at"),
    supabase.from("wishlist_items").select("*").eq("event_id", event.id).order("sort_order").order("created_at"),
    supabase.from("wishlist_reservations").select("*").eq("event_id", event.id),
    supabase.from("event_answers").select("answer").eq("event_id", event.id).eq("question_key", "motto").maybeSingle(),
  ]);

  const motto = typeof mottoRow?.answer === "string" && mottoRow.answer.trim() ? mottoRow.answer.trim() : null;
  const showTasks = settings?.guest_can_see_task_list ?? true;
  const showSongs = settings?.guest_can_suggest_songs ?? true;
  const showPhotoUpload = settings?.guest_can_upload_photos ?? true;
  const showWishlist = settings?.guest_can_see_wishlist ?? true;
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
      <RsvpForm token={token} plusOneAllowed={guest.plus_one_allowed} existing={rsvp ?? null} />
      {showWishlist && <GuestWishlist token={token} summary={wishlist} />}
      {showSongs && <SongForm token={token} />}
      {showTasks && tasks && tasks.length > 0 && (
        <GuestTaskList token={token} guestId={guest.id} tasks={tasks} />
      )}
      {showPhotoUpload && <GuestPhotoUpload token={token} />}
      <GuestPosts posts={posts ?? []} />
    </GuestPageView>
  );
}
