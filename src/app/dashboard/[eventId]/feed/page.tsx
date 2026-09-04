import { createClient } from "@/lib/supabase/server";
import { FeedView } from "./feed-view";

export default async function FeedPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const supabase = await createClient();
  const { data: posts } = await supabase
    .from("event_posts")
    .select("*")
    .eq("event_id", eventId)
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Event-Feed</h1>
      <p className="mb-6 text-sm text-ink/60">Halte deine Gäste mit kurzen Updates auf dem Laufenden.</p>
      <FeedView eventId={eventId} posts={posts ?? []} />
    </div>
  );
}
