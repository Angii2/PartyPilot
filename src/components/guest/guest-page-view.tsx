import { CalendarDays, MapPin, Rss } from "lucide-react";
import { getEventTypeDef } from "@/lib/events/eventTypes";
import { cn, formatDateLong } from "@/lib/utils";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { OctivoLogo } from "@/components/brand/octivo-logo";
import { getOccasionTheme } from "@/lib/events/themes";
import { OccasionArt } from "@/components/guest/occasion-art";
import { Countdown } from "@/components/guest/countdown";
import { StoryIntro, type StorySlide } from "@/components/guest/story-intro";
import { LegalLinks } from "@/components/legal/legal-links";
import type { EventPostRow, EventRow } from "@/types/database";

export interface GuestPageViewProps {
  event: Pick<EventRow, "id" | "event_type" | "custom_type_label" | "title" | "date" | "start_time" | "location">;
  guestName: string;
  motto: string | null;
  wishlist: { total: number; open: number } | null;
  storyKey: string;
  /** The interactive cards on the right (RSVP, wishlist, songs, ...). */
  children: React.ReactNode;
  banner?: React.ReactNode;
}

/**
 * The guest page layout: invitation card in the occasion's look (with story
 * intro and countdown) next to the interactive sections. Used by the real
 * guest link and by the demo.
 */
export function GuestPageView({ event, guestName, motto, wishlist, storyKey, children, banner }: GuestPageViewProps) {
  const guest = { name: guestName };
  const showWishlist = !!wishlist;
  const typeDef = getEventTypeDef(event.event_type);
  const theme = getOccasionTheme(event.event_type);
  const timeText = event.start_time ? `${event.start_time.slice(0, 5)} Uhr` : null;
  const slides: StorySlide[] = [
    { kicker: `Hallo ${guest.name}!`, title: "Du bist eingeladen!", text: event.title },
    ...(event.date ? [{ kicker: "Wann", title: formatDateLong(event.date), text: timeText ?? undefined }] : []),
    ...(event.location ? [{ kicker: "Wo", title: event.location }] : []),
    ...(motto ? [{ kicker: "Motto", title: motto }] : []),
  ];
  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-10 lg:py-14" style={{ background: theme.bg }}>
      <StoryIntro storageKey={storyKey} slides={slides} theme={theme} />
      {banner}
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
            {showWishlist && wishlist && wishlist.total > 0 && (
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
          {children}
        </div>
      </div>

      <p className="mt-10 text-center text-xs text-ink/40">Geplant mit Party Pilot</p>
      <LegalLinks className="mt-2 text-ink/40" />
    </div>
  );
}

export function GuestPosts({ posts }: { posts: Pick<EventPostRow, "id" | "emoji" | "message">[] }) {
  if (posts.length === 0) return null;
  return (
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
  );
}
