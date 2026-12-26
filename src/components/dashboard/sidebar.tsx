"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, LogOut, Plus } from "lucide-react";
import { navItemsFor } from "./nav-items";
import type { EventType } from "@/types/database";
import { logoutAction } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";
import { OctivoLogo } from "@/components/brand/octivo-logo";
import { LegalLinks } from "@/components/legal/legal-links";

export function Sidebar({
  eventId,
  eventType,
  enabledAreas,
  canAddAreas,
}: {
  eventId: string;
  eventType?: EventType | null;
  enabledAreas?: string[] | null;
  canAddAreas?: boolean;
}) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto border-r border-black/5 bg-white px-4 py-6 lg:flex xl:w-64 xl:px-5">
      <OctivoLogo href="/dashboard" size="md" className="mb-4 px-2" />
      <Link
        href="/dashboard"
        className="mb-6 flex items-center gap-2 rounded-xl2 px-3 py-2 text-xs font-semibold text-ink/45 hover:bg-black/5 hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" /> Meine Feiern
      </Link>
      <nav className="flex-1 space-y-1" aria-label="Bereiche der Feier">
        {navItemsFor(eventType, enabledAreas).map((item) => {
          const href = item.href(eventId);
          const active = item.matchExact ? pathname === href : pathname.startsWith(href);
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={href}
              className={cn(
                "flex min-w-0 items-center gap-3 rounded-xl2 px-3 py-2.5 text-sm font-medium transition",
                active ? "bg-coral-50 text-coral-700" : "text-ink/60 hover:bg-black/5 hover:text-ink"
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={2} />
              {item.label}
            </Link>
          );
        })}
        {canAddAreas && (
          <Link
            href={`/dashboard/${eventId}/settings#bereiche`}
            className="mt-2 flex items-center gap-3 rounded-xl2 px-3 py-2.5 text-sm font-medium text-octivo-600 transition hover:bg-octivo-50"
          >
            <Plus className="h-4.5 w-4.5 shrink-0" /> Bereich hinzufügen
          </Link>
        )}
      </nav>
      <form action={logoutAction}>
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-xl2 px-3 py-2.5 text-sm font-medium text-ink/50 transition hover:bg-black/5 hover:text-ink"
        >
          <LogOut className="h-4.5 w-4.5" /> Abmelden
        </button>
      </form>
      <LegalLinks className="mt-3 justify-start px-3 text-ink/40" />
    </aside>
  );
}
