"use client";

import { useState, useTransition } from "react";
import { Check, Clock, Plus, Save, Trash2, Wand2 } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { getOccasion, offers } from "@/lib/events/occasions";
import type { EventScheduleRow, EventSettingsRow, EventType } from "@/types/database";
import {
  addScheduleItemAction,
  applyScheduleTemplateAction,
  deleteScheduleItemAction,
  saveGuestInfoAction,
} from "./actions";

const CONTRIBUTION_LABELS: Record<string, string> = {
  rede: "Rede",
  spiel: "Spiel",
  musik: "Musik",
  video: "Video",
  ueberraschung: "Überraschung",
  sonstiges: "Sonstiges",
};

export interface InfoHandlers {
  saveInfo: (formData: FormData) => Promise<void>;
  addItem: (time: string, title: string) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  applyTemplate: (items: { time: string; title: string }[]) => Promise<void>;
}

export function InfoView({
  eventId,
  eventType,
  settings,
  schedule,
  contributions,
  mealCounts,
  handlers,
}: {
  eventId: string;
  eventType: EventType;
  settings: EventSettingsRow | null;
  schedule: EventScheduleRow[];
  contributions: { id: string; kind: string; description: string; duration: number | null; guestName: string | null }[];
  mealCounts: Record<string, number>;
  handlers?: InfoHandlers;
}) {
  const occasion = getOccasion(eventType);
  const h: InfoHandlers = handlers ?? {
    saveInfo: (fd) => saveGuestInfoAction(eventId, fd),
    addItem: (time, title) => addScheduleItemAction(eventId, time, title),
    deleteItem: (id) => deleteScheduleItemAction(eventId, id),
    applyTemplate: (items) => applyScheduleTemplateAction(eventId, items),
  };
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [time, setTime] = useState("");
  const [title, setTitle] = useState("");

  const infoFields = [
    offers(eventType, "giftNote") && {
      name: "gift_note",
      label: eventType === "hochzeit" ? "Hinweis zu Geschenken" : "Hinweis zu Geschenken (optional)",
      hint:
        eventType === "hochzeit"
          ? "Statt Wunschliste: z. B. Beitrag zur Hochzeitsreise oder „Eure Anwesenheit ist Geschenk genug“."
          : "Z. B. „Bitte keine Geschenke“ oder ein Sammelgeschenk.",
      value: settings?.gift_note ?? "",
      placeholder: occasion.giftNoteExample,
      long: true,
    },
    offers(eventType, "dresscode") && {
      name: "dresscode",
      label: "Dresscode",
      hint: eventType === "hochzeit" ? "Z. B. „Festlich – bitte kein Weiß“ oder „Tracht willkommen“." : "",
      value: settings?.dresscode ?? "",
      placeholder: eventType === "hochzeit" ? "Festlich, Tracht willkommen – bitte kein Weiß" : "Z. B. 80er-Jahre",
      long: false,
    },
    offers(eventType, "accommodation") && {
      name: "accommodation_note",
      label: "Übernachtung",
      hint: "Zimmerkontingent, Hotels in der Nähe, bis wann buchen.",
      value: settings?.accommodation_note ?? "",
      placeholder: "Im Hotel … ist bis 1. Mai ein Kontingent unter „Hochzeit Anna & Lukas“ reserviert.",
      long: true,
    },
    {
      name: "arrival_note",
      label: eventType === "taufe" ? "Anfahrt (Kirche und Gasthaus)" : "Anfahrt & Parken",
      hint: eventType === "hochzeit" ? "Parkplätze, Shuttle, letzter Bus nach Hause." : "",
      value: settings?.arrival_note ?? "",
      placeholder:
        eventType === "taufe"
          ? "Pfarrkirche …, danach geht's gemeinsam ins Gasthaus … (5 Minuten zu Fuß)."
          : "Parkplätze direkt vor der Location.",
      long: true,
    },
  ].filter(Boolean) as { name: string; label: string; hint: string; value: string; placeholder: string; long: boolean }[];

  const mealEntries = Object.entries(mealCounts);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card className="min-w-0">
        <CardHeader className="flex-col items-start">
          <CardTitle>Ablauf des Tages</CardTitle>
          <CardDescription>Deine Gäste sehen den Ablauf auf ihrer Einladungsseite.</CardDescription>
        </CardHeader>
        {schedule.length === 0 && occasion.scheduleTemplate.length > 0 && (
          <Button
            variant="outline"
            className="mb-4"
            disabled={isPending}
            onClick={() => startTransition(() => h.applyTemplate(occasion.scheduleTemplate))}
          >
            <Wand2 className="h-4 w-4" /> Typischen Ablauf übernehmen
          </Button>
        )}
        <ol className="space-y-2">
          {schedule.map((item) => (
            <li key={item.id} className="flex items-center gap-3 rounded-xl2 bg-cream px-3 py-2.5">
              <span className="flex w-16 shrink-0 items-center gap-1 text-sm font-semibold text-ink/70">
                <Clock className="h-3.5 w-3.5" /> {item.time_label}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-ink">{item.title}</span>
              <button
                aria-label={`${item.title} entfernen`}
                className="text-ink/30 hover:text-red-500"
                onClick={() => startTransition(() => h.deleteItem(item.id))}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ol>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            const t = time;
            const n = title;
            setTime("");
            setTitle("");
            startTransition(() => h.addItem(t, n));
          }}
        >
          <Input
            aria-label="Uhrzeit"
            placeholder="14:00"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-20 shrink-0"
          />
          <Input
            aria-label="Programmpunkt"
            placeholder={eventType === "taufe" ? "Mittagessen im Gasthaus" : "Programmpunkt"}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="min-w-0 flex-1"
          />
          <Button type="submit" disabled={isPending} aria-label="Hinzufügen">
            <Plus className="h-4 w-4" />
          </Button>
        </form>
      </Card>

      <Card className="min-w-0">
        <CardHeader className="flex-col items-start">
          <CardTitle>Infos für Gäste</CardTitle>
          <CardDescription>Nur ausgefüllte Felder erscheinen auf der Gästeseite.</CardDescription>
        </CardHeader>
        <form
          className="space-y-4"
          action={(fd) =>
            startTransition(async () => {
              await h.saveInfo(fd);
              setSaved(true);
              setTimeout(() => setSaved(false), 2000);
            })
          }
        >
          {infoFields.map((f) => (
            <div key={f.name}>
              <input type="hidden" name="_fields" value={f.name} />
              <Label htmlFor={f.name}>{f.label}</Label>
              {f.long ? (
                <Textarea id={f.name} name={f.name} defaultValue={f.value} placeholder={f.placeholder} rows={3} />
              ) : (
                <Input id={f.name} name={f.name} defaultValue={f.value} placeholder={f.placeholder} />
              )}
              {f.hint && <p className="mt-1 text-xs text-ink/45">{f.hint}</p>}
            </div>
          ))}
          {eventType === "hochzeit" && (
            <label className="flex items-center gap-2 text-sm text-ink/70">
              <input type="hidden" name="_fields" value="unplugged_ceremony" />
              <input
                type="checkbox"
                name="unplugged_ceremony"
                defaultChecked={settings?.unplugged_ceremony ?? false}
                className="h-4 w-4 rounded border-black/20"
              />
              Handyfreie Trauung – Gäste bitten, während der Zeremonie nicht zu fotografieren
            </label>
          )}
          <Button type="submit" variant="outline" disabled={isPending}>
            {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {saved ? "Gespeichert" : "Speichern"}
          </Button>
        </form>
      </Card>

      {offers(eventType, "mealChoice") && (
        <Card className="min-w-0">
          <CardHeader className="flex-col items-start">
            <CardTitle>Menüwahl</CardTitle>
            <CardDescription>
              {settings?.ask_meal_choice
                ? `Gäste wählen bei der Zusage: ${occasion.mealOptions.join(", ")}.`
                : "Aus – in den Einstellungen kannst du die Menüwahl bei der Zusage einschalten."}
            </CardDescription>
          </CardHeader>
          {mealEntries.length > 0 ? (
            <ul className="space-y-1.5 text-sm">
              {mealEntries.map(([meal, n]) => (
                <li key={meal} className="flex justify-between">
                  <span className="text-ink/70">{meal}</span>
                  <span className="font-semibold text-ink">{n}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink/50">Noch keine Auswahl eingegangen.</p>
          )}
        </Card>
      )}

      {offers(eventType, "contributions") && (
        <Card className="min-w-0">
          <CardHeader className="flex-col items-start">
            <CardTitle>Programmbeiträge von Gästen</CardTitle>
            <CardDescription>Reden, Spiele und Überraschungen – damit nichts doppelt geplant wird.</CardDescription>
          </CardHeader>
          {contributions.length > 0 ? (
            <ul className="space-y-2">
              {contributions.map((c) => (
                <li key={c.id} className="rounded-xl2 bg-cream px-3 py-2.5 text-sm">
                  <span className="font-semibold text-ink">{CONTRIBUTION_LABELS[c.kind] ?? c.kind}</span>
                  {c.duration ? <span className="text-ink/45"> · ca. {c.duration} Min.</span> : null}
                  {c.guestName ? <span className="text-ink/45"> · {c.guestName}</span> : null}
                  <p className="mt-0.5 text-ink/70">{c.description}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink/50">Noch keine Beiträge angemeldet.</p>
          )}
        </Card>
      )}
    </div>
  );
}
