import { notFound } from "next/navigation";
import { GuestPageView } from "@/components/guest/guest-page-view";
import {
  DemoGuestSections,
  DemoStoryReplay,
} from "@/components/demo/demo-guest-sections";
import {
  DEMO_TYPES,
  demoEvent,
  demoGuestInfo,
  demoReservations,
  demoWishItems,
} from "@/lib/demo/data";
import { offers } from "@/lib/events/occasions";
import { GuestInfo } from "@/components/guest/guest-info";
import { summarizeWishlist } from "@/lib/wishlist";
import type { EventType } from "@/types/database";
import { getOccasion } from "@/lib/events/occasions";

/** In the demo an optional module is shown when it is on by default. */
function getOccasionDefault(type: EventType): boolean {
  return getOccasion(type).modules.wishlist === "on";
}

export default async function DemoGuestPage({
  params,
}: {
  params: Promise<{ typ: string }>;
}) {
  const { typ } = await params;
  if (!DEMO_TYPES.includes(typ as EventType)) notFound();
  const event = demoEvent(typ as EventType);
  const storyKey = `pp-story-demo-${typ}`;
  const wish = summarizeWishlist(demoWishItems(), demoReservations());
  const type = typ as EventType;
  const showWishlist = offers(type, "wishlist") && getOccasionDefault(type);
  const { info, schedule } = demoGuestInfo(type);

  return (
    <GuestPageView
      event={event}
      guestName="Mia"
      motto={event.motto}
      wishlist={showWishlist ? { total: wish.total, open: wish.open } : null}
      storyKey={storyKey}
      banner={<DemoStoryReplay storyKey={storyKey} />}
    >
      <DemoGuestSections type={type} showWishlist={showWishlist}>
        <GuestInfo schedule={schedule} info={info} />
      </DemoGuestSections>
    </GuestPageView>
  );
}
