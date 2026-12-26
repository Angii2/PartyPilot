import { notFound } from "next/navigation";
import { Sidebar } from "@/components/dashboard/sidebar";
import { BottomNav } from "@/components/dashboard/bottom-nav";
import { PilotChatLauncher } from "@/components/dashboard/pilot-chat-launcher";
import { createClient } from "@/lib/supabase/server";
import { hiddenAreas } from "@/lib/events/occasions";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const supabase = await createClient();
  const { data: event } = await supabase.from("events").select("event_type").eq("id", eventId).maybeSingle();
  // RLS only returns the host's own events: anything else is "not found",
  // also for the sub-pages (guests, wishlist, ...).
  if (!event) notFound();
  const eventType = event.event_type;
  const { data: settings } = await supabase
    .from("event_settings")
    .select("enabled_areas")
    .eq("event_id", eventId)
    .maybeSingle();
  const enabledAreas = settings?.enabled_areas ?? null;
  const canAddAreas = eventType ? hiddenAreas(eventType, enabledAreas).length > 0 : false;

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar eventId={eventId} eventType={eventType} enabledAreas={enabledAreas} canAddAreas={canAddAreas} />
      <main className="min-w-0 flex-1 px-5 py-8 pb-24 sm:px-8 lg:px-10 lg:py-10 xl:px-12">
        <div className="mx-auto w-full max-w-5xl xl:max-w-6xl 2xl:max-w-7xl">{children}</div>
      </main>
      <BottomNav eventId={eventId} eventType={eventType} enabledAreas={enabledAreas} canAddAreas={canAddAreas} />
      <PilotChatLauncher eventId={eventId} />
    </div>
  );
}
