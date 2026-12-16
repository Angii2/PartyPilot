import { notFound } from "next/navigation";
import { CalendarDays, MapPin, Rss } from "lucide-react";
import { getGuestByToken } from "@/lib/guest/getGuestByToken";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getEventTypeDef } from "@/lib/events/eventTypes";
import { formatDateLong } from "@/lib/utils";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { RsvpForm } from "./rsvp-form";
import { SongForm } from "./song-form";
import { GuestTaskList } from "./task-list";
import { GuestPhotoUpload } from "./photo-upload";
import { GuestWishlist } from "./wishlist";
import { summarizeWishlist } from "@/lib/wishlist";
import { OctivoLogo } from "@/components/brand/octivo-logo";

export default async function GuestPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const session = await getGuestByToken(token);
  if (!session) notFound();

  const { guest, event } = session;
  const supabase = createServiceRoleClient();

  const [{ data: settings }, { data: rsvp }, { data: posts }, { data: tasks }, { data: wishItems }, { data: wishReservations }] = await Promise.all([
    supabase.from("event_settings").select("*").eq("event_id", event.id).single(),
    supabase.from("rsvp_responses").select("*").eq("guest_id", guest.id).maybeSingle(),
    supabase.from("event_posts").select("*").eq("event_id", event.id).order("created_at", { ascending: false }).limit(10),
    supabase.from("tasks").select("*").eq("event_id", event.id).neq("status", "erledigt").order("created_at"),
    supabase.from("wishlist_items").select("*").eq("event_id", event.id).order("sort_order").order("created_at"),
    supabase.from("wishlist_reservations").select("*").eq("event_id", event.id),
  ]);

  const typeDef = getEventTypeDef(event.event_type);
  const showTasks = settings?.guest_can_see_task_list ?? true;
  const showSongs = settings?.guest_can_suggest_songs ?? true;
  const showPhotoUpload = settings?.guest_can_upload_photos ?? true;
  const showWishlist = settings?.guest_can_see_wishlist ?? true;
  // Guests only learn whether a wish is taken - never who took it.
  const wishlist = summarizeWishlist(wishItems ?? [], wishReservations ?? [], { viewerGuestId: guest.id });

  return (
    <div className="min-h-screen bg-cream px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      {/* Phones: one centred column. Desktop: the invitation stays pinned on the
          left while RSVP, songs, tasks and photos scroll on the right. */}
      <div className="mx-auto max-w-2xl lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-10 xl:gap-14">
        <div className="mb-8 flex flex-col items-center text-center lg:sticky lg:top-10 lg:mb-0 lg:items-start lg:rounded-3xl lg:border lg:border-black/[0.04] lg:bg-white lg:p-8 lg:text-left lg:shadow-card">
          <OctivoLogo size="sm" className="mb-4" />
          <span className="text-sm font-medium text-coral-600">
            {typeDef.emoji} {event.custom_type_label ?? typeDef.label}
          </span>
          <h1 className="mt-1 break-words font-display text-3xl font-semibold text-ink lg:text-4xl">{event.title}</h1>
          <p className="mt-2 text-ink/60">Hallo {guest.name}, schön dass du dabei bist!</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-ink/50 lg:flex-col lg:items-start lg:gap-y-2">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" /> {formatDateLong(event.date)}
              {event.start_time ? ` · ${event.start_time.slice(0, 5)} Uhr` : ""}
            </span>
            {event.location && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" /> {event.location}
              </span>
            )}
          </div>
        </div>

        <div className="min-w-0 space-y-6">
          <RsvpForm token={token} plusOneAllowed={guest.plus_one_allowed} existing={rsvp ?? null} />
          {showWishlist && <GuestWishlist token={token} summary={wishlist} />}
          {showSongs && <SongForm token={token} />}
          {showTasks && tasks && tasks.length > 0 && (
            <GuestTaskList token={token} guestId={guest.id} tasks={tasks} />
          )}
          {showPhotoUpload && <GuestPhotoUpload token={token} />}

          {posts && posts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Rss className="h-4.5 w-4.5 text-ink/40" /> Neuigkeiten
                </CardTitle>
              </CardHeader>
              <ul className="space-y-3">
                {posts.map((post) => (
                  <li key={post.id} className="text-sm text-ink/70">
                    {post.emoji && <span className="mr-1.5">{post.emoji}</span>}
                    {post.message}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>

      <p className="mt-10 text-center text-xs text-ink/30">Geplant mit Party Pilot</p>
    </div>
  );
}
