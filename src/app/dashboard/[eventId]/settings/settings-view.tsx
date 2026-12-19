"use client";

import { offers, type ModuleKey } from "@/lib/events/occasions";
import { MenuAreasCard } from "@/components/dashboard/menu-areas";
import type { EventType } from "@/types/database";

import { useTransition } from "react";
import { Save, Check, Trash2 } from "lucide-react";
import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { EventRow, EventSettingsRow } from "@/types/database";
import { deleteEventAction, setMenuAreasAction, updateEventDetailsAction, updateEventSettingsAction } from "./actions";

type ToggleName =
  | "guest_can_suggest_songs"
  | "guest_can_see_task_list"
  | "guest_can_upload_photos"
  | "guest_can_see_wishlist"
  | "guest_can_add_contributions"
  | "ask_meal_choice"
  | "ask_kids_pickup";

/** Only the switches that make sense for this occasion. */
function guestToggles(type: EventType): { name: ToggleName; label: string }[] {
  const all: { name: ToggleName; label: string; module: ModuleKey }[] = [
    { name: "guest_can_suggest_songs", label: "Gäste können Songwünsche schicken", module: "songs" },
    { name: "guest_can_see_task_list", label: "Gäste sehen offene Aufgaben und können etwas mitbringen", module: "guestTasks" },
    { name: "guest_can_upload_photos", label: "Gäste können Fotos hochladen", module: "photos" },
    { name: "guest_can_see_wishlist", label: "Gäste sehen die Wunschliste und können Geschenke reservieren", module: "wishlist" },
    { name: "guest_can_add_contributions", label: "Gäste können Reden, Spiele oder Überraschungen anmelden", module: "contributions" },
    { name: "ask_meal_choice", label: "Bei der Zusage nach der Menüwahl fragen", module: "mealChoice" },
    { name: "ask_kids_pickup", label: "Eltern geben Abholzeit und Notfallnummer an", module: "kidsPickup" },
  ];
  return all.filter((t) => offers(type, t.module));
}

export function SettingsView({
  eventId,
  event,
  settings,
  retention,
}: {
  eventId: string;
  event: EventRow;
  settings: EventSettingsRow | null;
  retention: { sensitiveDays: number; eventDays: number };
}) {
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState<string | null>(null);
  const [confirmTitle, setConfirmTitle] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <MenuAreasCard
        eventType={event.event_type}
        enabled={settings?.enabled_areas ?? null}
        onSave={(areas) => setMenuAreasAction(eventId, areas)}
      />
      <Card>
        <CardHeader>
          <CardTitle>Eventdetails</CardTitle>
          <CardDescription>Diese Angaben sieht auch dein Gäste-Dashboard.</CardDescription>
        </CardHeader>
        <form
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          action={(formData) =>
            startTransition(async () => {
              await updateEventDetailsAction(eventId, formData);
              setSaved("details");
              setTimeout(() => setSaved(null), 2000);
            })
          }
        >
          <div className="sm:col-span-2">
            <Label htmlFor="title">Titel</Label>
            <Input id="title" name="title" defaultValue={event.title} required />
          </div>
          <div>
            <Label htmlFor="date">Datum</Label>
            <Input id="date" name="date" type="date" defaultValue={event.date ?? ""} />
          </div>
          <div>
            <Label htmlFor="start_time">Uhrzeit</Label>
            <Input id="start_time" name="start_time" type="time" defaultValue={event.start_time ?? ""} />
          </div>
          <div>
            <Label htmlFor="location">Ort</Label>
            <Input id="location" name="location" defaultValue={event.location ?? ""} />
          </div>
          <div>
            <Label htmlFor="address">Adresse (für Kartenanzeige)</Label>
            <Input id="address" name="address" defaultValue={event.address ?? ""} />
          </div>
          <div>
            <Label htmlFor="guest_count_estimate">Erwartete Gäste</Label>
            <Input
              id="guest_count_estimate"
              name="guest_count_estimate"
              type="number"
              min={0}
              defaultValue={event.guest_count_estimate ?? ""}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={isPending}>
              {saved === "details" ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {saved === "details" ? "Gespeichert" : "Speichern"}
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Gäste-Berechtigungen</CardTitle>
          <CardDescription>Steuere, was Gäste über ihren persönlichen Link tun können.</CardDescription>
        </CardHeader>
        <form
          className="space-y-3"
          action={(formData) =>
            startTransition(async () => {
              await updateEventSettingsAction(eventId, formData);
              setSaved("settings");
              setTimeout(() => setSaved(null), 2000);
            })
          }
        >
          {guestToggles(event.event_type).map((t) => (
            <label key={t.name} className="flex items-center gap-2 text-sm text-ink/70">
              <input type="hidden" name="_fields" value={t.name} />
              <input
                type="checkbox"
                name={t.name}
                defaultChecked={Boolean(settings?.[t.name] ?? false)}
                className="h-4 w-4 rounded border-black/20"
              />
              {t.label}
            </label>
          ))}
          <Button type="submit" variant="outline" disabled={isPending}>
            {saved === "settings" ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {saved === "settings" ? "Gespeichert" : "Speichern"}
          </Button>
        </form>
      </Card>
      <Card className="border-red-100">
        <CardHeader className="flex-col items-start">
          <CardTitle>Feier löschen</CardTitle>
          <CardDescription>
            Löscht die Feier endgültig – mit allen Gästen, Zusagen, Fotos, Wünschen und Aufgaben. Ohne Löschung entfernt Party Pilot Allergien, Kontaktdaten und Gäste-Links automatisch {retention.sensitiveDays} Tage
            nach der Feier und die ganze Feier nach {retention.eventDays} Tagen.
          </CardDescription>
        </CardHeader>
        <form
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            setDeleteError(null);
            startTransition(async () => {
              try {
                await deleteEventAction(eventId, confirmTitle);
              } catch (err) {
                if (err instanceof Error && !err.message.includes("NEXT_REDIRECT")) setDeleteError(err.message);
                else throw err;
              }
            });
          }}
        >
          <div className="min-w-0 flex-1">
            <Label htmlFor="confirm-title">Zum Bestätigen den Titel eingeben: „{event.title}“</Label>
            <Input id="confirm-title" value={confirmTitle} onChange={(e) => setConfirmTitle(e.target.value)} autoComplete="off" />
          </div>
          <Button type="submit" variant="danger" disabled={isPending || confirmTitle.trim() !== event.title.trim()}>
            <Trash2 className="h-4 w-4" /> Endgültig löschen
          </Button>
        </form>
        {deleteError && <p className="mt-2 text-sm text-red-600" role="alert">{deleteError}</p>}
      </Card>
    </div>
  );
}
