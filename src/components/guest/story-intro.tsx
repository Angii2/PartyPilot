"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { OccasionTheme } from "@/lib/events/themes";
import { OccasionArt } from "./occasion-art";

export interface StorySlide {
  kicker: string;
  title: string;
  text?: string;
}

const SLIDE_MS = 3200;

/**
 * Instagram-style invitation shown the first time a guest opens their link:
 * a few full-screen slides with progress bars, tap to continue, and a skip
 * button. Remembered per event in localStorage, so it plays only once.
 */
export function StoryIntro({ storageKey, slides, theme }: { storageKey: string; slides: StorySlide[]; theme: OccasionTheme }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const skipRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // storage blocked - the story simply shows again next time
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      if (!localStorage.getItem(storageKey)) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!open) return;
    skipRef.current?.focus();
    const timer = setTimeout(() => {
      if (index < slides.length - 1) setIndex(index + 1);
      else close();
    }, SLIDE_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, slides.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, index, slides.length, close]);

  if (!open || slides.length === 0) return null;
  const slide = slides[index]!;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Einladung"
      className="fixed inset-0 z-50 flex flex-col p-5 sm:p-8"
      style={{ background: theme.hero, color: theme.heroInk }}
    >
      <div className="relative z-10 mx-auto flex w-full max-w-2xl gap-1.5">
        {slides.map((_, i) => (
          <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ background: `${theme.heroInk}33` }}>
            <span
              className={cn("block h-full rounded-full", i === index && "motion-safe:animate-storybar")}
              style={{
                background: theme.heroInk,
                width: i < index ? "100%" : i === index ? undefined : "0%",
                animationDuration: `${SLIDE_MS}ms`,
              }}
            />
          </span>
        ))}
      </div>
      <div className="relative z-10 mx-auto mt-4 flex w-full max-w-2xl items-center justify-between">
        <span className="text-sm font-medium" style={{ color: theme.heroMuted }}>
          Einladung
        </span>
        <button
          ref={skipRef}
          onClick={close}
          className="rounded-full px-4 py-2 text-sm font-semibold"
          style={{ background: theme.accent, color: theme.accentInk }}
        >
          Überspringen
        </button>
      </div>

      {/* Tap anywhere else to go on */}
      <button
        aria-label="Weiter"
        onClick={() => (index < slides.length - 1 ? setIndex(index + 1) : close())}
        className="absolute inset-0 z-0 cursor-pointer"
      />

      <div key={index} className="pointer-events-none relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center text-center motion-safe:animate-okti-pop">
        <OccasionArt art={theme.art} className="mb-6 h-40 w-48 sm:h-52 sm:w-60" />
        <p className="text-sm font-semibold uppercase tracking-[0.18em]" style={{ color: theme.heroMuted }}>
          {slide.kicker}
        </p>
        <h2 className={cn("mt-3 break-words text-5xl leading-[1.05] sm:text-6xl", theme.fontClass, theme.titleClass)}>{slide.title}</h2>
        {slide.text && <p className="mt-4 text-lg" style={{ color: theme.heroMuted }}>{slide.text}</p>}
      </div>
      <p className="relative z-10 text-center text-sm" style={{ color: theme.heroMuted }}>
        Tippen für weiter
      </p>
    </div>
  );
}
