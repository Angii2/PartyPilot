"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, X } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import type { RsvpResponseRow } from "@/types/database";
import { submitRsvpAction } from "./actions";

export function RsvpForm({
  token,
  plusOneAllowed,
  existing,
  onSubmit,
  mealOptions = [],
  askPickup = false,
  isKidsParty = false,
}: {
  token: string;
  plusOneAllowed: boolean;
  existing: RsvpResponseRow | null;
  /** Wedding / christening: guests pick a menu when they accept. */
  mealOptions?: string[];
  /** Kids' party: parents leave a pick-up time and an emergency number. */
  askPickup?: boolean;
  isKidsParty?: boolean;
  /** Demo mode: handle the form locally instead of saving it. */
  onSubmit?: (formData: FormData) => Promise<void>;
}) {
  const [attending, setAttending] = useState<"yes" | "no" | null>(
    existing?.attending === true ? "yes" : existing?.attending === false ? "no" : null
  );
  const [saved, setSaved] = useState(false);
  // What the guest last saved - shown as a lasting confirmation, not just a button flash.
  const [confirmed, setConfirmed] = useState<"yes" | "no" | null>(
    existing?.attending === true ? "yes" : existing?.attending === false ? "no" : null
  );
  const [error, setError] = useState<string | null>(null);
  const [allergies, setAllergies] = useState(existing?.allergies ?? "");
  const [isPending, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Deine Rückmeldung</CardTitle>
      </CardHeader>
      {confirmed && (
        <div
          role="status"
          className={`mb-4 flex items-start gap-2 rounded-xl2 px-3.5 py-3 text-sm ${
            confirmed === "yes" ? "bg-mint-50 text-mint-600" : "bg-black/5 text-ink/70"
          }`}
        >
          <Check className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {confirmed === "yes"
              ? "Danke! Deine Zusage ist gespeichert."
              : "Deine Absage ist gespeichert – schade, vielleicht beim nächsten Mal."}{" "}
            Über diesen Link kannst du sie jederzeit ändern.
          </span>
        </div>
      )}
      {error && (
        <p role="alert" className="mb-4 rounded-xl2 bg-red-50 px-3.5 py-3 text-sm text-red-600">
          {error}
        </p>
      )}
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          formData.set("attending", attending ?? "");
          setError(null);
          startTransition(async () => {
            try {
              await (onSubmit ? onSubmit(formData) : submitRsvpAction(token, formData));
              setSaved(true);
              setConfirmed(attending);
              setTimeout(() => setSaved(false), 2500);
            } catch {
              setError("Das hat nicht geklappt. Bitte versuch es gleich noch einmal.");
            }
          });
        }}
      >
        <div>
          <Label>Bist du dabei?</Label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAttending("yes")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl2 border px-4 py-2.5 text-sm font-medium transition ${
                attending === "yes" ? "border-mint-500 bg-mint-50 text-mint-600" : "border-black/10 text-ink/60"
              }`}
            >
              <Check className="h-4 w-4" /> Ich komme
            </button>
            <button
              type="button"
              onClick={() => setAttending("no")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl2 border px-4 py-2.5 text-sm font-medium transition ${
                attending === "no" ? "border-red-400 bg-red-50 text-red-600" : "border-black/10 text-ink/60"
              }`}
            >
              <X className="h-4 w-4" /> Ich kann nicht
            </button>
          </div>
        </div>

        {plusOneAllowed && attending === "yes" && (
          <div>
            <Label htmlFor="plus_one_name">Begleitperson (optional)</Label>
            <Input id="plus_one_name" name="plus_one_name" defaultValue={existing?.plus_one_name ?? ""} />
          </div>
        )}

        {attending === "yes" && mealOptions.length > 0 && (
          <div>
            <Label>Deine Menüwahl</Label>
            <div className="flex flex-wrap gap-2">
              {mealOptions.map((meal) => (
                <label
                  key={meal}
                  className="flex cursor-pointer items-center gap-1.5 rounded-full border border-black/10 px-3.5 py-2 text-sm text-ink/70 has-[:checked]:border-coral-500 has-[:checked]:bg-coral-50 has-[:checked]:text-coral-700"
                >
                  <input
                    type="radio"
                    name="meal_choice"
                    value={meal}
                    defaultChecked={existing?.meal_choice === meal}
                    className="sr-only"
                  />
                  {meal}
                </label>
              ))}
            </div>
          </div>
        )}

        {attending === "yes" && askPickup && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="pickup_info">Wer holt ab und wann?</Label>
              <Input id="pickup_info" name="pickup_info" defaultValue={existing?.pickup_info ?? ""} placeholder="Mama, 18:00" />
            </div>
            <div>
              <Label htmlFor="emergency_contact">Notfallnummer</Label>
              <Input
                id="emergency_contact"
                name="emergency_contact"
                type="tel"
                defaultValue={existing?.emergency_contact ?? ""}
                placeholder="0664 …"
              />
            </div>
            <p className="text-xs text-ink/45 sm:col-span-2">
              Nur für den Gastgeber sichtbar und wird kurz nach der Feier automatisch gelöscht.
            </p>
          </div>
        )}

        <div>
          <Label htmlFor="food_preference">{isKidsParty ? "Isst dein Kind etwas nicht?" : "Essenswünsche"}</Label>
          <Input id="food_preference" name="food_preference" defaultValue={existing?.food_preference ?? ""} placeholder="z. B. vegetarisch" />
        </div>
        <div>
          <Label htmlFor="allergies">Allergien</Label>
          <Input
            id="allergies"
            name="allergies"
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            placeholder="z. B. Nüsse"
          />
          {allergies.trim() && (
            <label className="mt-2 flex items-start gap-2 text-xs text-ink/60">
              <input type="checkbox" name="health_consent" required defaultChecked={!!existing?.allergies} className="mt-0.5 h-4 w-4 shrink-0 rounded border-black/20" />
              <span>
                Ich bin einverstanden, dass diese Angaben zu Allergien an den Gastgeber gehen, nur für die Planung des Essens
                genutzt und kurz nach der Feier automatisch gelöscht werden.{" "}
                <a href="/datenschutz" target="_blank" className="underline">
                  Datenschutz
                </a>
              </span>
            </label>
          )}
        </div>
        <div>
          <Label htmlFor="message">Nachricht an den Gastgeber (optional)</Label>
          <Textarea id="message" name="message" rows={2} defaultValue={existing?.message ?? ""} />
        </div>

        <Button type="submit" className="w-full" disabled={isPending || attending === null}>
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : null}
          {saved ? "Gespeichert" : "Rückmeldung speichern"}
        </Button>
      </form>
    </Card>
  );
}
