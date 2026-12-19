import {
  LayoutDashboard,
  Users,
  ListChecks,
  UtensilsCrossed,
  Wallet,
  Music2,
  Settings,
  Rss,
  Images,
  Gift,
  MapPin,
  CalendarClock,
  type LucideIcon,
} from "lucide-react";
import type { EventType } from "@/types/database";
import { mainArea, visibleAreas, type AreaKey } from "@/lib/events/occasions";

export interface NavItem {
  href: (eventId: string) => string;
  label: string;
  icon: LucideIcon;
  matchExact?: boolean;
  /** Optional area: only shown when it is in the host's menu */
  area?: AreaKey;
}

export const SIDEBAR_ITEMS: NavItem[] = [
  { href: (id) => `/dashboard/${id}`, label: "Dashboard", icon: LayoutDashboard, matchExact: true },
  { href: (id) => `/dashboard/${id}/guests`, label: "Gäste", icon: Users },
  { href: (id) => `/dashboard/${id}/tasks`, label: "Aufgaben", icon: ListChecks },
  { href: (id) => `/dashboard/${id}/info`, label: "Ablauf & Infos", icon: CalendarClock, area: "ablauf" },
  { href: (id) => `/dashboard/${id}/wishlist`, label: "Wunschliste", icon: Gift, area: "wunschliste" },
  { href: (id) => `/dashboard/${id}/music`, label: "Musik", icon: Music2, area: "musik" },
  { href: (id) => `/dashboard/${id}/food`, label: "Essen", icon: UtensilsCrossed, area: "essen" },
  { href: (id) => `/dashboard/${id}/budget`, label: "Budget", icon: Wallet, area: "budget" },
  { href: (id) => `/dashboard/${id}/local`, label: "Dienstleister", icon: MapPin, area: "dienstleister" },
  { href: (id) => `/dashboard/${id}/photos`, label: "Fotos", icon: Images, area: "fotos" },
  { href: (id) => `/dashboard/${id}/feed`, label: "Neuigkeiten", icon: Rss, area: "neuigkeiten" },
  { href: (id) => `/dashboard/${id}/settings`, label: "Einstellungen", icon: Settings },
];

/**
 * Menu entries for this event: the core (overview, guests, tasks, settings),
 * the occasion's main area and the areas the host added. Areas follow the
 * order of offeredAreas, so the main area sits right after the tasks.
 */
export function navItemsFor(type: EventType | null | undefined, enabled?: readonly string[] | null): NavItem[] {
  if (!type) return SIDEBAR_ITEMS;
  const areas = visibleAreas(type, enabled);
  const core = SIDEBAR_ITEMS.filter((i) => !i.area);
  const byArea = new Map(SIDEBAR_ITEMS.filter((i) => i.area).map((i) => [i.area!, i]));
  const areaItems = areas.map((a) => byArea.get(a)).filter((i): i is NavItem => Boolean(i));
  const settings = core[core.length - 1]!;
  return [...core.slice(0, -1), ...areaItems, settings];
}

/**
 * Mobile bottom bar: overview, guests, tasks and the occasion's main area.
 * Everything else sits behind "Mehr".
 */
export function bottomNavFor(
  type: EventType | null | undefined,
  enabled?: readonly string[] | null
): { main: NavItem[]; more: NavItem[] } {
  const items = navItemsFor(type, enabled);
  const fourth = type ? items.find((i) => i.area === mainArea(type)) : undefined;
  const main = [{ ...items[0]!, label: "Übersicht" }, items[1]!, items[2]!, ...(fourth ? [fourth] : [])];
  const mainHrefs = new Set(main.map((i) => i.href("x")));
  return { main, more: items.filter((i) => !mainHrefs.has(i.href("x"))) };
}
