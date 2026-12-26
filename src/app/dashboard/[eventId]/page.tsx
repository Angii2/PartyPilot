import {
  Users,
  ListChecks,
  Wallet,
  UtensilsCrossed,
  AlertTriangle,
  Music2,
  CheckCircle2,
  Circle,
  Gift,
  CalendarClock,
} from "lucide-react";
import {
  hiddenAreas,
  offers,
  visibleAreas,
  type AreaKey,
} from "@/lib/events/occasions";
import { AddAreasCard } from "@/components/dashboard/menu-areas";
import { addMenuAreaAction } from "./settings/actions";
import { createClient } from "@/lib/supabase/server";
import { getEventForHost } from "@/lib/data/events";
import { getDashboardOverview } from "@/lib/data/overview";
import { EventHeader } from "@/components/dashboard/event-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { PilotChat } from "@/components/dashboard/pilot-chat";
import { RecommendationsList } from "@/components/dashboard/recommendations-list";
import { OctivoTip } from "@/components/dashboard/octivo-tip";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { computeOctivoTip, octivoTipLink } from "@/lib/octivoTip";
import Link from "next/link";

export default async function DashboardOverviewPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const event = await getEventForHost(eventId);
  const overview = await getDashboardOverview(eventId);

  const supabase = await createClient();
  const [
    { data: recommendations },
    { count: recommendationCount },
    { data: openTasks },
    { count: scheduleCount },
    { count: contributionCount },
  ] = await Promise.all([
    supabase
      .from("ai_recommendations")
      .select("*")
      .eq("event_id", eventId)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("ai_recommendations")
      .select("id", { count: "exact", head: true })
      .eq("event_id", eventId),
    supabase
      .from("tasks")
      .select("*")
      .eq("event_id", eventId)
      .neq("status", "erledigt")
      .order("deadline", { ascending: true, nullsFirst: false })
      .limit(5),
    supabase
      .from("event_schedule")
      .select("id", { count: "exact", head: true })
      .eq("event_id", eventId),
    supabase
      .from("program_contributions")
      .select("id", { count: "exact", head: true })
      .eq("event_id", eventId),
  ]);
  const type = event.event_type;
  const { data: menu } = await supabase
    .from("event_settings")
    .select("enabled_areas")
    .eq("event_id", eventId)
    .maybeSingle();
  const enabledAreas = menu?.enabled_areas ?? null;
  const visible = new Set(visibleAreas(type, enabledAreas));
  const show = (area: AreaKey) => visible.has(area);
  const addable = hiddenAreas(type, enabledAreas);

  // Allergies matter whatever areas are in the menu (kids' parties start
  // without "Essen"), so they are flagged right here.
  const [{ data: allergyRows }, { data: guestNames }] = await Promise.all([
    supabase.from("rsvp_responses").select("guest_id, allergies, attending").eq("event_id", eventId).not("allergies", "is", null),
    supabase.from("guests").select("id, name").eq("event_id", eventId),
  ]);
  const nameOf = new Map((guestNames ?? []).map((g) => [g.id, g.name]));
  const allergyList = (allergyRows ?? [])
    .filter((r) => r.attending !== false && r.allergies)
    .map((r) => `${nameOf.get(r.guest_id) ?? "Gast"} (${r.allergies})`);
  const tip = computeOctivoTip(overview, recommendationCount ?? 0);
  const tipLink = octivoTipLink(eventId, tip.action);

  return (
    <div>
      <EventHeader event={event} />
      <OctivoTip
        message={tip.message}
        href={tipLink.href}
        linkLabel={tipLink.label}
      />
      {allergyList.length > 0 && (
        <Link
          href={`/dashboard/${eventId}/food`}
          className="mb-6 flex items-start gap-3 rounded-2xl bg-coral-50 px-4 py-3 text-sm text-ink hover:bg-coral-100"
        >
          <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-coral-600" />
          <span>
            <span className="font-semibold">Allergien:</span> {allergyList.join(", ")}
          </span>
        </Link>
      )}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Gäste"
          icon={Users}
          href={`/dashboard/${eventId}/guests`}
          rows={[
            { label: "eingeladen", value: overview.guests.eingeladen },
            { label: "zugesagt", value: overview.guests.zugesagt },
            { label: "abgesagt", value: overview.guests.abgesagt },
            { label: "offen", value: overview.guests.offen },
          ]}
        />
        <StatCard
          title="Aufgaben"
          icon={ListChecks}
          href={`/dashboard/${eventId}/tasks`}
          rows={[
            { label: "offen", value: overview.tasks.offen },
            { label: "erledigt", value: overview.tasks.erledigt },
          ]}
        />
        {show("budget") && (
          <StatCard
            title="Budget"
            icon={Wallet}
            href={`/dashboard/${eventId}/budget`}
            rows={[
              {
                label: "geplant",
                value: formatCurrency(overview.budget.planned),
              },
              {
                label: "ausgegeben",
                value: formatCurrency(overview.budget.actual),
              },
              {
                label: "verfügbar",
                value:
                  overview.budget.available != null
                    ? formatCurrency(overview.budget.available)
                    : "–",
              },
            ]}
          />
        )}
        {show("essen") && (
          <StatCard
            title="Essen"
            icon={UtensilsCrossed}
            href={`/dashboard/${eventId}/food`}
            rows={[
              { label: "Gäste", value: overview.food.guestCount },
              {
                label: "Ernährungswünsche",
                value: overview.food.preferenceCount,
              },
              { label: "Allergien", value: overview.food.allergyCount },
            ]}
          />
        )}
        {show("ablauf") && (
          <StatCard
            title="Ablauf & Infos"
            icon={CalendarClock}
            href={`/dashboard/${eventId}/info`}
            rows={[
              { label: "Programmpunkte", value: scheduleCount ?? 0 },
              ...(offers(type, "contributions")
                ? [
                    {
                      label: "Beiträge von Gästen",
                      value: contributionCount ?? 0,
                    },
                  ]
                : []),
            ]}
          />
        )}
        {show("wunschliste") && (
          <StatCard
            title="Wunschliste"
            icon={Gift}
            href={`/dashboard/${eventId}/wishlist`}
            rows={[
              { label: "vergeben", value: overview.wishlist.taken },
              { label: "offen", value: overview.wishlist.open },
            ]}
          />
        )}
        {show("musik") && (
          <StatCard
            title="Musik"
            icon={Music2}
            href={`/dashboard/${eventId}/music`}
            rows={[{ label: "Songwünsche", value: overview.music.total }]}
          />
        )}
      </div>

      {addable.length > 0 && (
        <div className="mb-8">
          <AddAreasCard
            areas={addable}
            onAdd={addMenuAreaAction.bind(null, eventId)}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="min-w-0 space-y-6 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Noch zu erledigen</CardTitle>
            </CardHeader>
            {openTasks && openTasks.length > 0 ? (
              <ul className="space-y-2">
                {openTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center gap-2.5 text-sm"
                  >
                    {task.status === "in_bearbeitung" ? (
                      <Circle className="h-4 w-4 shrink-0 text-sunny-500" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-ink/25" />
                    )}
                    <span className="text-ink/80">{task.title}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="flex items-center gap-2 text-sm text-ink/50">
                <CheckCircle2 className="h-4 w-4 text-mint-500" /> Alles
                erledigt – aktuell keine offenen Aufgaben.
              </p>
            )}
            <Link
              href={`/dashboard/${eventId}/tasks`}
              className="mt-4 inline-block text-sm font-medium text-coral-600 hover:underline"
            >
              Alle Aufgaben ansehen →
            </Link>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Unsere Empfehlungen für deine Feier</CardTitle>
            </CardHeader>
            <RecommendationsList items={recommendations ?? []} />
            <Link
              href={`/dashboard/${eventId}/recommendations`}
              className="mt-4 inline-block text-sm font-medium text-coral-600 hover:underline"
            >
              Alle Empfehlungen ansehen →
            </Link>
          </Card>
        </div>

        <div className="min-w-0 lg:sticky lg:top-10 lg:col-span-2 lg:self-start">
          <PilotChat eventId={eventId} variant="inline" />
        </div>
      </div>
    </div>
  );
}
