"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Okti } from "@/components/brand/okti";
import { OKTI_NAME } from "@/lib/ai/pilot";
import { PilotChat } from "./pilot-chat";

/**
 * Floating Okti button on every dashboard page. Opens the chat as a
 * full-screen sheet on phones and as a window at the bottom right on larger
 * screens. Hidden on the overview page, which shows the chat inline.
 */
export function PilotChatLauncher({ eventId }: { eventId: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname === `/dashboard/${eventId}`) return null;

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label={`${OKTI_NAME} fragen`}
          className="group fixed bottom-[5.5rem] right-4 z-40 flex items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-4 shadow-lift ring-1 ring-black/5 transition hover:-translate-y-0.5 lg:bottom-8 lg:right-8"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-sky">
            <Okti size={40} />
          </span>
          <span className="text-sm font-semibold text-ink">Frag {OKTI_NAME}</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label={`Chat mit ${OKTI_NAME}`}
          className="fixed inset-0 z-50 flex flex-col bg-white animate-okti-pop sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(40rem,calc(100vh-3rem))] sm:w-[24rem] sm:overflow-hidden sm:rounded-3xl sm:shadow-lift sm:ring-1 sm:ring-black/5"
        >
          <PilotChat eventId={eventId} variant="panel" onClose={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}
