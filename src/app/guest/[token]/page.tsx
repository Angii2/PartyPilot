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
import { getOccasionTheme } from "@/lib/events/themes";
import { OccasionArt } from "@/components/guest/occasion-art";
import { Countdown } from "@/components/guest/countdown";
import { StoryIntro, type StorySlide } from "@/components/guest/story-intro";
import { cn } from "@/lib/utils";
import { LegalLinks } from "@/components/legal/legal-links";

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

  const typeDef = getEventTypeDef(event.event_type);
  const theme = getOccasionTheme(event.event_type);
  const motto = typeof mottoRow?.answer === "string" && mottoRow.answer.trim() ? mottoRow.answer.trim() : null;
  const timeText = event.start_time ? `${event.start_time.slice(0, 5)} Uhr` : null;
  const slides: StorySlide[] = [
    { kicker: `Hallo ${guest.name}!`, title: "Du bist eingeladen!", text: event.title },
    ...(event.date ? [{ kicker: "Wann", title: formatDateLong(event.date), text: timeText ?? undefined }] : []),
    ...(event.location ? [{ kicker: "Wo", title: event.location }] : []),
    ...(motto ? [{ kicker: "Motto", title: motto }] : []),
  ];
  const showTasks = settings?.guest_can_see_task_list ?? true;
  const showSongs = settings?.guest_can_suggest_songs ?? true;
  const showPhotoUpload = settings?.guest_can_upload_photos ?? true;
  const showWishlist = settings?.guest_can_see_wishlist ?? true;
  // Guests only learn whether a wish is taken - never who took it.
  const wishlist = summarizeWishlist(wishItems ?? [], wishReservations ?? [], { viewerGuestId: guest.id });

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-10 lg:py-14" style={{ background: theme.bg }}>
      <StoryIntro storageKey={`pp-story-${event.id}`} slides={slides} theme={theme} />
      {/* Phones: one column. Desktop: the invitation stays pinned on the left
          while RSVP, wishlist, songs, tasks and photos scroll on the right. */}
      <div className="mx-auto max-w-2xl lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-10 xl:gap-14">
        <section
          aria-label="Einladung"
          className="relative mb-6 overflow-hidden rounded-3xl p-6 shadow-card sm:p-8 lg:sticky lg:top-10 lg:mb-0"
          style={{ background: theme.hero, color: theme.heroInk }}
        >
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex rounded-full bg-white/90 px-2.5 py-1">
                <OctivoLogo size="sm" />
              </span>
              <OccasionArt art={theme.art} className="pointer-events-none -mr-2 -mt-2 h-24 w-28 shrink-0 sm:h-28 sm:w-32" />
            </div>
            <p className="mt-1 text-sm font-semibold" style={{ color: theme.heroMuted }}>
              {typeDef.emoji} {event.custom_type_label ?? typeDef.label}
            </p>
            <h1 className={cn("mt-1 break-words text-4xl leading-tight sm:text-5xl", theme.fontClass, theme.titleClass)}>
              {event.title}
            </h1>
            <p className="mt-3" style={{ color: theme.heroMuted }}>
              Hallo {guest.name}, schön dass du dabei bist!
            </p>
            <div className="mt-4 flex flex-col gap-1.5 text-sm" style={{ color: theme.heroMuted }}>
              {event.date && (
                <span className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 shrink-0" /> {formatDateLong(event.date)}
                  {timeText ? ` · ${timeText}` : ""}
                </span>
              )}
              {event.location && (
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0" /> {event.location}
                </span>
              )}
              {motto && <span>Motto: {motto}</span>}
            </div>
            <div className="mt-6">
              <Countdown date={event.date} startTime={event.start_time} theme={theme} />
            </div>
            {showWishlist && wishlist.total > 0 && (
              <a
                href="#wunschliste"
                className="mt-5 inline-flex rounded-full px-5 py-2.5 text-sm font-semibold transition hover:opacity-90"
                style={{ background: theme.accent, color: theme.accentInk }}
              >
                {wishlist.open > 0 ? `${wishlist.open} Geschenke noch offen` : "Zur Wunschliste"}
              </a>
            )}
          </div>
        </section>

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

      <p className="mt-10 text-center text-xs text-ink/40">Geplant mit Party Pilot</p>
      <LegalLinks className="mt-2 text-ink/40" />
    </div>
  );
}
