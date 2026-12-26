import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, ChevronRight, LogOut, MapPin, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getEventTypeDef } from "@/lib/events/eventTypes";
import { formatDateLong } from "@/lib/utils";
import { OctivoLogo } from "@/components/brand/octivo-logo";
import { LegalLinks } from "@/components/legal/legal-links";
import { logoutAction } from "@/app/(auth)/actions";

/**
 * "Meine Feiern": where a signed-in host lands. Upcoming celebrations first,
 * past ones below. With no celebration yet, the wizard opens straight away.
 */
export default async function MyEventsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/dashboard");

  const { data: events } = await supabase
    .from("events")
    .select("id, title, event_type, date, location")
    .eq("owner_id", user.id)
    .order("date", { ascending: true, nullsFirst: false });

  const list = events ?? [];
  if (list.length === 0) redirect("/plan");

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = list.filter((e) => !e.date || e.date >= today);
  const past = list.filter((e) => e.date && e.date < today).reverse();

  const card = (e: (typeof list)[number], muted = false) => {
    const def = getEventTypeDef(e.event_type);
    return (
      <li key={e.id}>
        <Link
          href={`/dashboard/${e.id}`}
          className={`flex items-center gap-4 rounded-3xl bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift ${muted ? "opacity-70" : ""}`}
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-coral-50 text-2xl" aria-hidden="true">
            {def.emoji}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-lg font-semibold text-ink">{e.title}</span>
            <span className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-sm text-ink/55">
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" /> {e.date ? formatDateLong(e.date) : "Datum offen"}
              </span>
              {e.location && (
                <span className="inline-flex min-w-0 items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{e.location}</span>
                </span>
              )}
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-ink/30" />
        </Link>
      </li>
    );
  };

  return (
    <div className="min-h-screen bg-cream px-5 py-8 sm:px-8 lg:py-12">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-10 flex items-center justify-between gap-3">
          <OctivoLogo href="/dashboard" size="md" />
          <form action={logoutAction}>
            <button type="submit" className="flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-ink/55 hover:bg-black/5 hover:text-ink">
              <LogOut className="h-4 w-4" /> Abmelden
            </button>
          </form>
        </div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h1 className="font-display text-3xl font-semibold text-ink">Meine Feiern</h1>
          <Link
            href="/plan"
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-coral-500 px-5 text-sm font-semibold text-white shadow-soft hover:bg-coral-600"
          >
            <Plus className="h-4 w-4" /> Neue Feier planen
          </Link>
        </div>
        {upcoming.length > 0 && <ul className="space-y-3">{upcoming.map((e) => card(e))}</ul>}
        {past.length > 0 && (
          <>
            <h2 className="mb-3 mt-10 text-sm font-semibold text-ink/50">Vergangene Feiern</h2>
            <ul className="space-y-3">{past.map((e) => card(e, true))}</ul>
          </>
        )}
        <LegalLinks className="mt-12 justify-center text-ink/40" />
      </div>
    </div>
  );
}
