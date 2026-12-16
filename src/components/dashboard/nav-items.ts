import {
  LayoutDashboard,
  Users,
  ListChecks,
  UtensilsCrossed,
  Wallet,
  Music2,
  Sparkles,
  Settings,
  Rss,
  Images,
  Gift,
  MapPin,
  CalendarClock,
  type LucideIcon,
} from "lucide-react";
import type { EventType } from "@/types/database";
import { offers, type ModuleKey } from "@/lib/events/occasions";

export interface NavItem {
  href: (eventId: string) => string;
  label: string;
  icon: LucideIcon;
  matchExact?: boolean;
  /** Only shown when the occasion offers this module */
  module?: ModuleKey;
}

export const SIDEBAR_ITEMS: NavItem[] = [
  { href: (id) => `/dashboard/${id}`, label: "Dashboard", icon: LayoutDashboard, matchExact: true },
  { href: (id) => `/dashboard/${id}/guests`, label: "Gäste", icon: Users },
  { href: (id) => `/dashboard/${id}/tasks`, label: "Aufgaben", icon: ListChecks },
  { href: (id) => `/dashboard/${id}/info`, label: "Ablauf & Infos", icon: CalendarClock },
  { href: (id) => `/dashboard/${id}/wishlist`, label: "Wunschliste", icon: Gift, module: "wishlist" },
  { href: (id) => `/dashboard/${id}/food`, label: "Essen", icon: UtensilsCrossed },
  { href: (id) => `/dashboard/${id}/budget`, label: "Budget", icon: Wallet },
  { href: (id) => `/dashboard/${id}/music`, label: "Musik", icon: Music2, module: "songs" },
  { href: (id) => `/dashboard/${id}/local`, label: "Dienstleister", icon: MapPin, module: "vendors" },
  { href: (id) => `/dashboard/${id}/feed`, label: "Feed", icon: Rss },
  { href: (id) => `/dashboard/${id}/photos`, label: "Fotos", icon: Images, module: "photos" },
  { href: (id) => `/dashboard/${id}/recommendations`, label: "Empfehlungen", icon: Sparkles },
  { href: (id) => `/dashboard/${id}/settings`, label: "Einstellungen", icon: Settings },
];

/** Sidebar entries that make sense for this occasion. */
export function navItemsFor(type: EventType | null | undefined): NavItem[] {
  if (!type) return SIDEBAR_ITEMS;
  return SIDEBAR_ITEMS.filter((item) => !item.module || offers(type, item.module));
}

/**
 * Mobile bottom bar: overview, guests, tasks and the one area that matters
 * most for this occasion (music for parties, the programme for weddings and
 * christenings). Everything else sits behind "Mehr".
 */
export function bottomNavFor(type: EventType | null | undefined): { main: NavItem[]; more: NavItem[] } {
  const items = navItemsFor(type);
  const byLabel = (label: string) => items.find((i) => i.label === label);
  const fourth =
    type === "hochzeit" || type === "taufe" || type === "sonstiges"
      ? byLabel("Ablauf & Infos")
      : type === "kindergeburtstag"
        ? byLabel("Wunschliste")
        : byLabel("Musik");
  const main = [
    { ...items[0], label: "Übersicht" },
    byLabel("Gäste"),
    byLabel("Aufgaben"),
    fourth,
  ].filter((i): i is NavItem => Boolean(i));
  const mainHrefs = new Set(main.map((i) => i.href("x")));
  return { main, more: items.filter((i) => !mainHrefs.has(i.href("x"))) };
}
