import { Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RecommendationsList } from "@/components/dashboard/recommendations-list";

export default async function RecommendationsPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const supabase = await createClient();
  const { data: recommendations } = await supabase
    .from("ai_recommendations")
    .select("*")
    .eq("event_id", eventId)
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">
        Unsere Empfehlungen für deine Feier
      </h1>
      <p className="mb-6 flex items-center gap-1.5 text-sm text-ink/60">
        <Sparkles className="h-4 w-4 text-plum-500" /> Alle Empfehlungen sind Vorschläge der KI – keine
        Garantie und keine feste Zusage.
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Empfehlungen</CardTitle>
          <CardDescription>{recommendations?.length ?? 0} Vorschläge</CardDescription>
        </CardHeader>
        <RecommendationsList items={recommendations ?? []} />
      </Card>
    </div>
  );
}
