"use client";

import { useState, useTransition } from "react";
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  MapPin,
  MessageSquareQuote,
  Phone,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { VENDOR_LABELS, type VendorCategory } from "@/lib/events/occasions";
import type { PlaceDetailsResult, PlaceResult, PlacesSearchResult } from "@/lib/maps/types";
import type { VendorShortlistRow, VendorStatus } from "@/types/database";
import {
  addVendorManuallyAction,
  loadReviewsAction,
  removeVendorAction,
  saveVendorAction,
  searchPlacesAction,
  updateVendorAction,
} from "./actions";

export const VENDOR_STATUS_LABELS: Record<VendorStatus, string> = {
  gemerkt: "Gemerkt",
  angefragt: "Angefragt",
  angebot: "Angebot da",
  gebucht: "Gebucht",
  abgesagt: "Abgesagt",
};

const STATUS_STYLE: Record<VendorStatus, string> = {
  gemerkt: "bg-black/5 text-ink/60",
  angefragt: "bg-sunny-100 text-ink/70",
  angebot: "bg-sky-100 text-sky-800",
  gebucht: "bg-mint-50 text-mint-600",
  abgesagt: "bg-red-50 text-red-500 line-through",
};

export interface VendorHandlers {
  search: (category: VendorCategory, options: { extra?: string; goodRatingsOnly?: boolean; openNow?: boolean }) => Promise<PlacesSearchResult>;
  reviews: (placeId: string) => Promise<PlaceDetailsResult>;
  save: (category: VendorCategory, place: PlaceResult) => Promise<void>;
  addManual: (formData: FormData) => Promise<void>;
  update: (id: string, patch: { status?: string; note?: string }) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

interface InquiryInfo {
  eventTitle: string;
  date: string | null;
  guests: number | null;
  location: string | null;
}

export function inquiryText(category: string, info: InquiryInfo): string {
  const what = VENDOR_LABELS[category as VendorCategory] ?? "Ihre Leistung";
  return [
    "Guten Tag,",
    "",
    `wir planen „${info.eventTitle}“${info.date ? ` am ${info.date}` : ""}${info.location ? ` in ${info.location}` : ""}${info.guests ? ` mit etwa ${info.guests} Gästen` : ""}.`,
    `Wir interessieren uns für: ${what}. Sind Sie an diesem Termin verfügbar, und können Sie uns ein unverbindliches Angebot schicken?`,
    "",
    "Vielen Dank und freundliche Grüße",
  ].join("\n");
}

function Stars({ rating, count }: { rating?: number | null; count?: number | null }) {
  if (rating == null) return null;
  return (
    <span className="inline-flex items-center gap-1 text-sm text-ink/70">
      <Star className="h-3.5 w-3.5 fill-sunny-500 text-sunny-500" /> {rating.toFixed(1)}
      {count != null && <span className="text-ink/40">({count})</span>}
    </span>
  );
}

function PlaceCard({
  place,
  saved,
  onSave,
  loadReviews,
  fromGoogle,
}: {
  place: PlaceResult;
  fromGoogle: boolean;
  saved: boolean;
  onSave: () => void;
  loadReviews: () => Promise<PlaceDetailsResult>;
}) {
  const [hoursOpen, setHoursOpen] = useState(false);
  const [reviews, setReviews] = useState<PlaceDetailsResult | null>(null);
  const [loading, startLoading] = useTransition();

  return (
    <Card className="flex min-w-0 flex-col">
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 font-medium text-ink">{place.name}</p>
        <button
          onClick={onSave}
          disabled={saved}
          aria-label={saved ? "Gemerkt" : "Merken"}
          className={cn(
            "flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition",
            saved ? "bg-mint-50 text-mint-600" : "bg-coral-50 text-coral-700 hover:bg-coral-100"
          )}
        >
          {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
          {saved ? "Gemerkt" : "Merken"}
        </button>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
        <Stars rating={place.rating} count={place.userRatingsCount} />
        {place.openNow != null && (
          <span className={cn("text-xs font-semibold", place.openNow ? "text-mint-600" : "text-red-500")}>
            {place.openNow ? "Jetzt geöffnet" : "Jetzt geschlossen"}
          </span>
        )}
      </div>
      {place.address && (
        <p className="mt-1.5 flex items-start gap-1.5 text-sm text-ink/60">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {place.address}
        </p>
      )}
      {place.openingHours && place.openingHours.length > 0 && (
        <div className="mt-1.5">
          <button
            onClick={() => setHoursOpen((v) => !v)}
            className="flex items-center gap-1.5 text-sm text-ink/60 hover:text-ink"
            aria-expanded={hoursOpen}
          >
            <Clock className="h-3.5 w-3.5" /> Öffnungszeiten
            <ChevronDown className={cn("h-3.5 w-3.5 transition", hoursOpen && "rotate-180")} />
          </button>
          {hoursOpen && (
            <ul className="mt-1 space-y-0.5 pl-5 text-xs text-ink/60">
              {place.openingHours.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
        {place.phone && (
          <a href={`tel:${place.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 font-medium text-coral-600 hover:underline">
            <Phone className="h-3.5 w-3.5" /> Anrufen
          </a>
        )}
        {place.website && (
          <a href={place.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-coral-600 hover:underline">
            <Globe className="h-3.5 w-3.5" /> Website
          </a>
        )}
        {place.mapsUrl && (
          <a href={place.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-coral-600 hover:underline">
            Google Maps <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
        {place.userRatingsCount ? (
          <button
            onClick={() => startLoading(async () => setReviews(await loadReviews()))}
            className="inline-flex items-center gap-1 font-medium text-coral-600 hover:underline"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MessageSquareQuote className="h-3.5 w-3.5" />}
            Bewertungen lesen
          </button>
        ) : null}
      </div>
      {reviews && (
        <div className="mt-3 space-y-3 border-t border-black/5 pt-3">
          {reviews.reviews.length === 0 && <p className="text-xs text-ink/50">{reviews.message ?? "Keine Bewertungen gefunden."}</p>}
          {reviews.reviews.map((r, i) => (
            <div key={i} className="text-sm">
              <p className="flex flex-wrap items-center gap-2 text-xs text-ink/50">
                <span className="font-semibold text-ink/70">{r.author}</span>
                {r.rating != null && <Stars rating={r.rating} />}
                {r.relativeTime && <span>{r.relativeTime}</span>}
              </p>
              {r.text && <p className="mt-0.5 line-clamp-4 text-ink/70">{r.text}</p>}
            </div>
          ))}
          {reviews.reviews.length > 0 && fromGoogle && <p className="text-[11px] text-ink/40">Bewertungen von Google</p>}
        </div>
      )}
    </Card>
  );
}

export function VendorSearch({
  eventId,
  categories,
  shortlist,
  inquiry,
  locationKnown,
  providerConnected,
  handlers,
  initialResult,
}: {
  eventId: string;
  categories: VendorCategory[];
  shortlist: VendorShortlistRow[];
  inquiry: InquiryInfo;
  locationKnown: boolean;
  providerConnected: boolean;
  handlers?: VendorHandlers;
  initialResult?: { category: VendorCategory; result: PlacesSearchResult };
}) {
  const h: VendorHandlers = handlers ?? {
    search: (category, options) => searchPlacesAction(eventId, category, options),
    reviews: (placeId) => loadReviewsAction(eventId, placeId),
    save: (category, place) => saveVendorAction(eventId, category, place),
    addManual: (fd) => addVendorManuallyAction(eventId, fd),
    update: (id, patch) => updateVendorAction(eventId, id, patch),
    remove: (id) => removeVendorAction(eventId, id),
  };
  const [active, setActive] = useState<VendorCategory | null>(initialResult?.category ?? null);
  const [result, setResult] = useState<PlacesSearchResult | null>(initialResult?.result ?? null);
  const [extra, setExtra] = useState("");
  const [goodOnly, setGoodOnly] = useState(false);
  const [openNow, setOpenNow] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [, startSaving] = useTransition();

  const savedIds = new Set(shortlist.map((v) => v.place_id).filter(Boolean));

  function runSearch(category: VendorCategory) {
    setActive(category);
    startTransition(async () => {
      setResult(await h.search(category, { extra, goodRatingsOnly: goodOnly, openNow }));
    });
  }

  async function copyInquiry(id: string, category: string) {
    try {
      await navigator.clipboard.writeText(inquiryText(category, inquiry));
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      /* clipboard not available */
    }
  }

  const booked = shortlist.filter((v) => v.status === "gebucht").length;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
      <div className="min-w-0 space-y-5 xl:col-span-3">
        <Card>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => runSearch(cat)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                  active === cat ? "border-coral-500 bg-coral-50 text-coral-700" : "border-black/10 bg-white text-ink/60 hover:bg-black/5"
                )}
              >
                {VENDOR_LABELS[cat]}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
              <Input
                aria-label="Zusätzliche Wünsche"
                placeholder="Zusatz, z. B. „mit Garten“ oder „vegan“"
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && active) runSearch(active);
                }}
                className="pl-9"
              />
            </div>
            <label className="flex items-center gap-1.5 text-sm text-ink/60">
              <input type="checkbox" checked={goodOnly} onChange={(e) => setGoodOnly(e.target.checked)} className="h-4 w-4 rounded border-black/20" />
              ab 4 ★
            </label>
            <label className="flex items-center gap-1.5 text-sm text-ink/60">
              <input type="checkbox" checked={openNow} onChange={(e) => setOpenNow(e.target.checked)} className="h-4 w-4 rounded border-black/20" />
              jetzt offen
            </label>
          </div>
          {!locationKnown && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-ink/50">
              <Info className="h-3.5 w-3.5" /> Trag in den Einstellungen Ort oder Adresse der Feier ein, dann suche ich in der Nähe.
            </p>
          )}
        </Card>

        {isPending && (
          <p className="flex items-center gap-2 text-sm text-ink/50">
            <Loader2 className="h-4 w-4 animate-spin" /> Suche nach Anbietern …
          </p>
        )}

        {!isPending && result && !result.configured && (
          <Card className="flex items-start gap-3 bg-sunny-100/60">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-ink/50" />
            <div>
              <p className="text-sm font-medium text-ink">Suche noch nicht verbunden</p>
              <p className="mt-1 text-sm text-ink/60">{result.message}</p>
            </div>
          </Card>
        )}

        {!isPending && result?.configured && result.results.length === 0 && (
          <p className="text-sm text-ink/50">{result.message ?? "Keine Anbieter in dieser Kategorie gefunden."}</p>
        )}

        {!isPending && result && result.results.length > 0 && active && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {result.results.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  saved={savedIds.has(place.id)}
                  onSave={() => startSaving(() => h.save(active, place))}
                  loadReviews={() => h.reviews(place.id)}
                  fromGoogle={result.provider === "google"}
                />
              ))}
            </div>
            <p className="text-[11px] text-ink/40">
              {result.provider === "google" ? "Daten von Google Maps. Öffnungszeiten können sich ändern." : "Beispieldaten im Demo-Modus."}
            </p>
          </>
        )}

        {!active && (
          <Card className="text-center">
            <p className="font-medium text-ink">Welche Anbieter brauchst du?</p>
            <p className="mt-1 text-sm text-ink/55">
              Tipp oben auf eine Kategorie. {providerConnected ? "Ich zeige dir Anbieter in der Nähe mit Öffnungszeiten und Bewertungen." : ""}
            </p>
          </Card>
        )}
      </div>

      <div className="min-w-0 xl:col-span-2">
        <Card className="xl:sticky xl:top-10">
          <CardHeader className="flex-col items-start">
            <CardTitle>Deine Merkliste</CardTitle>
            <CardDescription>
              {shortlist.length === 0
                ? "Merk dir Anbieter und halte fest, wen du angefragt oder gebucht hast."
                : `${shortlist.length} gemerkt · ${booked} gebucht`}
            </CardDescription>
          </CardHeader>
          <ul className="space-y-3">
            {shortlist.map((v) => (
              <li key={v.id} className="rounded-xl2 bg-cream p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{v.name}</p>
                    <p className="text-xs text-ink/50">
                      {VENDOR_LABELS[v.category as VendorCategory] ?? v.category}
                      {v.rating != null && ` · ★ ${Number(v.rating).toFixed(1)}`}
                    </p>
                  </div>
                  <button aria-label={`${v.name} entfernen`} onClick={() => startSaving(() => h.remove(v.id))} className="text-ink/30 hover:text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Select
                    aria-label="Status"
                    value={v.status}
                    onChange={(e) => startSaving(() => h.update(v.id, { status: e.target.value }))}
                    className={cn("h-8 w-auto rounded-full border-0 py-0 pl-3 pr-8 text-xs font-semibold", STATUS_STYLE[v.status])}
                  >
                    {(Object.keys(VENDOR_STATUS_LABELS) as VendorStatus[]).map((s) => (
                      <option key={s} value={s}>
                        {VENDOR_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </Select>
                  <button
                    onClick={() => copyInquiry(v.id, v.category)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-coral-600 hover:underline"
                  >
                    <Copy className="h-3.5 w-3.5" /> {copied === v.id ? "Kopiert!" : "Anfrage kopieren"}
                  </button>
                  {v.phone && (
                    <a href={`tel:${v.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 text-xs font-medium text-coral-600 hover:underline">
                      <Phone className="h-3.5 w-3.5" /> {v.phone}
                    </a>
                  )}
                  {v.website && (
                    <a href={v.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-coral-600 hover:underline">
                      <Globe className="h-3.5 w-3.5" /> Website
                    </a>
                  )}
                </div>
                <Textarea
                  aria-label="Notiz"
                  rows={1}
                  defaultValue={v.note ?? ""}
                  placeholder="Notiz, z. B. Angebot € 1.200"
                  onBlur={(e) => {
                    if ((e.target.value || null) !== (v.note || null)) {
                      const note = e.target.value;
                      startSaving(() => h.update(v.id, { note }));
                    }
                  }}
                  className="mt-2 min-h-0 bg-white text-sm"
                />
              </li>
            ))}
          </ul>

          {showManual ? (
            <form
              className="mt-4 space-y-3 border-t border-black/5 pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const fd = new FormData(form);
                startSaving(async () => {
                  await h.addManual(fd);
                  form.reset();
                  setShowManual(false);
                });
              }}
            >
              <div>
                <Label htmlFor="vendor-name">Name</Label>
                <Input id="vendor-name" name="name" required placeholder="Fotostudio Müller" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="vendor-category">Kategorie</Label>
                  <Select id="vendor-category" name="category" defaultValue={categories[0]}>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {VENDOR_LABELS[c]}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="vendor-phone">Telefon</Label>
                  <Input id="vendor-phone" name="phone" type="tel" />
                </div>
              </div>
              <div>
                <Label htmlFor="vendor-website">Website</Label>
                <Input id="vendor-website" name="website" type="url" placeholder="https://" />
              </div>
              <Button type="submit" variant="outline">
                <Plus className="h-4 w-4" /> Hinzufügen
              </Button>
            </form>
          ) : (
            <button
              onClick={() => setShowManual(true)}
              className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-coral-600 hover:underline"
            >
              <Plus className="h-4 w-4" /> Anbieter selbst eintragen (z. B. eine Empfehlung)
            </button>
          )}
        </Card>
      </div>
    </div>
  );
}
