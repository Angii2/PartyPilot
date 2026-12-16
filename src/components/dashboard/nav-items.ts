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
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: (eventId: string) => string;
  label: string;
  icon: LucideIcon;
  matchExact?: boolean;
}

export const SIDEBAR_ITEMS: NavItem[] = [
  { href: (id) => `/dashboard/${id}`, label: "Dashboard", icon: LayoutDashboard, matchExact: true },
  { href: (id) => `/dashboard/${id}/guests`, label: "Gäste", icon: Users },
  { href: (id) => `/dashboard/${id}/tasks`, label: "Aufgaben", icon: ListChecks },
  { href: (id) => `/dashboard/${id}/wishlist`, label: "Wunschliste", icon: Gift },
  { href: (id) => `/dashboard/${id}/food`, label: "Essen", icon: UtensilsCrossed },
  { href: (id) => `/dashboard/${id}/budget`, label: "Budget", icon: Wallet },
  { href: (id) => `/dashboard/${id}/music`, label: "Musik", icon: Music2 },
  { href: (id) => `/dashboard/${id}/local`, label: "Lokale Suche", icon: MapPin },
  { href: (id) => `/dashboard/${id}/feed`, label: "Feed", icon: Rss },
  { href: (id) => `/dashboard/${id}/photos`, label: "Fotos", icon: Images },
  { href: (id) => `/dashboard/${id}/recommendations`, label: "Empfehlungen", icon: Sparkles },
  { href: (id) => `/dashboard/${id}/settings`, label: "Einstellungen", icon: Settings },
];

export const BOTTOM_NAV_ITEMS: NavItem[] = [
  { href: (id) => `/dashboard/${id}`, label: "Übersicht", icon: LayoutDashboard, matchExact: true },
  { href: (id) => `/dashboard/${id}/guests`, label: "Gäste", icon: Users },
  { href: (id) => `/dashboard/${id}/tasks`, label: "Aufgaben", icon: ListChecks },
  { href: (id) => `/dashboard/${id}/music`, label: "Musik", icon: Music2 },
];

export const MORE_NAV_ITEMS: NavItem[] = [
  { href: (id) => `/dashboard/${id}/wishlist`, label: "Wunschliste", icon: Gift },
  { href: (id) => `/dashboard/${id}/food`, label: "Essen", icon: UtensilsCrossed },
  { href: (id) => `/dashboard/${id}/budget`, label: "Budget", icon: Wallet },
  { href: (id) => `/dashboard/${id}/local`, label: "Lokale Suche", icon: MapPin },
  { href: (id) => `/dashboard/${id}/feed`, label: "Feed", icon: Rss },
  { href: (id) => `/dashboard/${id}/photos`, label: "Fotos", icon: Images },
  { href: (id) => `/dashboard/${id}/recommendations`, label: "Empfehlungen", icon: Sparkles },
  { href: (id) => `/dashboard/${id}/settings`, label: "Einstellungen", icon: Settings },
];
