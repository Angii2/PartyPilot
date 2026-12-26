"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Menu, Plus, X } from "lucide-react";
import { bottomNavFor } from "./nav-items";
import type { EventType } from "@/types/database";
import { cn } from "@/lib/utils";

export function BottomNav({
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
  const { main: BOTTOM_NAV_ITEMS, more: MORE_NAV_ITEMS } = bottomNavFor(eventType, enabledAreas);
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      {moreOpen && (
        <div className="fixed inset-0 z-40 flex items-end bg-black/30 lg:hidden" onClick={() => setMoreOpen(false)}>
          <div
            className="w-full rounded-t-3xl bg-white p-4 pb-8 shadow-lift"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between px-2">
              <span className="font-display font-semibold text-ink">Mehr</span>
              <button onClick={() => setMoreOpen(false)} aria-label="Schließen">
                <X className="h-5 w-5 text-ink/50" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {MORE_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href(eventId)}
                    onClick={() => setMoreOpen(false)}
                    className="flex flex-col items-center gap-1.5 rounded-2xl bg-cream px-2 py-4 text-center text-xs font-medium text-ink/70"
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/dashboard"
                onClick={() => setMoreOpen(false)}
                className="flex flex-col items-center gap-1.5 rounded-2xl bg-cream px-2 py-4 text-center text-xs font-medium text-ink/70"
              >
                <LayoutGrid className="h-5 w-5" />
                Meine Feiern
              </Link>
              {canAddAreas && (
                <Link
                  href={`/dashboard/${eventId}/settings#bereiche`}
                  onClick={() => setMoreOpen(false)}
                  className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-octivo-300 px-2 py-4 text-center text-xs font-medium text-octivo-600"
                >
                  <Plus className="h-5 w-5" />
                  Bereich hinzufügen
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-30 flex border-t border-black/5 bg-white/95 backdrop-blur lg:hidden">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const href = item.href(eventId);
          const active = item.matchExact ? pathname === href : pathname.startsWith(href);
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium",
                active ? "text-coral-600" : "text-ink/50"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
        <button
          onClick={() => setMoreOpen(true)}
          className="flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium text-ink/50"
        >
          <Menu className="h-5 w-5" />
          Mehr
        </button>
      </nav>
    </>
  );
}
