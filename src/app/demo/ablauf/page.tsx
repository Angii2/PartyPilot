import { DemoInfo } from "@/components/demo/demo-info";
import { DemoTypePicker, demoTypeFrom } from "@/components/demo/demo-type-picker";
import { demoGuestInfo } from "@/lib/demo/data";
import { getOccasion } from "@/lib/events/occasions";
import type { EventSettingsRow } from "@/types/database";

export default async function DemoInfoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const type = demoTypeFrom((await searchParams).typ, "kindergeburtstag");
  const { info } = demoGuestInfo(type);
  const m = getOccasion(type).modules;
  const settings: EventSettingsRow = {
    event_id: "demo",
    timezone: "Europe/Vienna",
    guest_can_upload_photos: m.photos === "on",
    guest_can_suggest_songs: m.songs === "on",
    guest_can_see_task_list: m.guestTasks === "on",
    guest_can_see_wishlist: m.wishlist === "on",
    wishlist_surprise_mode: false,
    show_schedule: true,
    ask_meal_choice: m.mealChoice === "on",
    ask_kids_pickup: m.kidsPickup === "on",
    guest_can_add_contributions: m.contributions === "on",
    enabled_areas: null,
    updated_at: "",
    ...info,
  };
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 lg:py-10 xl:max-w-6xl">
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Ablauf & Infos für Gäste</h1>
      <p className="mb-4 text-sm text-ink/60">Was deine Gäste vorab wissen sollten – je nach Anlass verschieden.</p>
      <DemoTypePicker basePath="/demo/ablauf" active={type} />
      <DemoInfo key={type} type={type} settings={settings} />
    </main>
  );
}
