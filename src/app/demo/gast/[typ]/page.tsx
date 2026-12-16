import { notFound } from "next/navigation";
import { GuestPageView } from "@/components/guest/guest-page-view";
import { DemoGuestSections, DemoStoryReplay } from "@/components/demo/demo-guest-sections";
import { DEMO_TYPES, demoEvent, demoReservations, demoWishItems } from "@/lib/demo/data";
import { summarizeWishlist } from "@/lib/wishlist";
import type { EventType } from "@/types/database";

export default async function DemoGuestPage({ params }: { params: Promise<{ typ: string }> }) {
  const { typ } = await params;
  if (!DEMO_TYPES.includes(typ as EventType)) notFound();
  const event = demoEvent(typ as EventType);
  const storyKey = `pp-story-demo-${typ}`;
  const wish = summarizeWishlist(demoWishItems(), demoReservations());

  return (
    <GuestPageView
      event={event}
      guestName="Mia"
      motto={event.motto}
      wishlist={{ total: wish.total, open: wish.open }}
      storyKey={storyKey}
      banner={<DemoStoryReplay storyKey={storyKey} />}
    >
      <DemoGuestSections />
    </GuestPageView>
  );
}
