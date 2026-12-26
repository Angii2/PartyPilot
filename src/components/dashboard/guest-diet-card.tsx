import { AlertTriangle, Utensils } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface GuestDiet {
  name: string;
  allergies: string | null;
  food: string | null;
  meal: string | null;
}

/** Allergies and food wishes from the guests' RSVPs, for planning the menu. */
export function GuestDietCard({ guests }: { guests: GuestDiet[] }) {
  const withAllergy = guests.filter((g) => g.allergies);
  const withFood = guests.filter((g) => g.food || g.meal);
  return (
    <Card className="mb-6">
      <CardHeader className="flex-col items-start">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-4.5 w-4.5 text-coral-500" /> Allergien & Essenswünsche der Gäste
        </CardTitle>
        <CardDescription>Aus den Zusagen deiner Gäste. Wird kurz nach der Feier automatisch gelöscht.</CardDescription>
      </CardHeader>
      {withAllergy.length === 0 && withFood.length === 0 ? (
        <p className="text-sm text-ink/50">Noch keine Angaben – sie erscheinen hier, sobald Gäste zusagen.</p>
      ) : (
        <ul className="space-y-2">
          {withAllergy.map((g) => (
            <li key={`a-${g.name}`} className="flex items-start gap-2 rounded-xl2 bg-coral-50 px-3 py-2 text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-coral-600" />
              <span>
                <span className="font-semibold text-ink">{g.name}:</span> <span className="text-ink/80">{g.allergies}</span>
              </span>
            </li>
          ))}
          {withFood.map((g) => (
            <li key={`f-${g.name}`} className="flex items-start gap-2 rounded-xl2 bg-cream px-3 py-2 text-sm">
              <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" />
              <span>
                <span className="font-semibold text-ink">{g.name}:</span>{" "}
                <span className="text-ink/70">{[g.meal, g.food].filter(Boolean).join(" · ")}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
