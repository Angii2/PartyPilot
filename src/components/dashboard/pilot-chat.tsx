"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ExternalLink, Globe, Send, X } from "lucide-react";
import { Okti } from "@/components/brand/okti";
import { cn } from "@/lib/utils";
import { OKTI_NAME, looksLikeWebQuestion } from "@/lib/ai/pilot";
import type { ChatMessage, PilotChatAnswer, PilotSource } from "@/lib/ai/types";
import { askPilotAction } from "@/app/dashboard/[eventId]/chat-actions";

interface UiMessage extends ChatMessage {
  sources?: PilotSource[];
  web?: boolean;
}

const GREETING: UiMessage = {
  role: "assistant",
  content: `Hallo, ich bin ${OKTI_NAME}! Frag mich nach dem Stand deiner Feier – Zusagen, Aufgaben, Budget, Allergien – oder lass mich im Web nachsehen, z. B. nach Öffnungszeiten.`,
};

const QUICK_PROMPTS = [
  "Wer hat schon zugesagt?",
  "Welche Aufgaben sind offen?",
  "Wie steht das Budget?",
  "Gibt es Allergien?",
  "Öffnungszeiten einer Konditorei in der Nähe?",
];

function storageKey(eventId: string) {
  return `okti-chat-${eventId}`;
}

/**
 * The Okti chat itself. `inline` sits in the dashboard grid; `panel` is the
 * floating window opened from the launcher. Both keep the conversation in
 * sessionStorage per event, so switching pages does not lose it.
 */
export function PilotChat({
  eventId,
  variant = "inline",
  onClose,
  ask,
}: {
  eventId: string;
  variant?: "inline" | "panel";
  onClose?: () => void;
  /** Demo mode: answer with sample data instead of a real event. */
  ask?: (question: string, history: ChatMessage[]) => Promise<PilotChatAnswer>;
}) {
  const [messages, setMessages] = useState<UiMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [pendingWeb, setPendingWeb] = useState(false);
  const [isPending, startTransition] = useTransition();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey(eventId));
      if (saved) {
        const parsed = JSON.parse(saved) as UiMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) setMessages(parsed);
      }
    } catch {
      // storage unavailable - start fresh
    }
    if (variant === "panel") inputRef.current?.focus();
  }, [eventId, variant]);

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey(eventId), JSON.stringify(messages.slice(-30)));
    } catch {
      // ignore
    }
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    });
  }, [messages, isPending, eventId]);

  function send(text: string) {
    const question = text.trim();
    if (!question || isPending) return;
    const history: ChatMessage[] = messages.filter((m) => m !== GREETING).map(({ role, content }) => ({ role, content }));
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    setPendingWeb(looksLikeWebQuestion(question));
    startTransition(async () => {
      try {
        const res = await (ask ? ask(question, history) : askPilotAction(eventId, question, history));
        setMessages((prev) => [...prev, { role: "assistant", content: res.answer, sources: res.sources, web: res.usedWebSearch }]);
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Hoppla, da ist etwas schiefgelaufen. Versuch es bitte noch einmal." },
        ]);
      }
    });
  }

  const showQuickPrompts = messages.length <= 1;

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col bg-white",
        variant === "inline"
          ? "h-[34rem] rounded-3xl border border-black/[0.04] shadow-card lg:h-[min(38rem,calc(100vh-6rem))]"
          : "h-full"
      )}
    >
      <div className="flex items-center gap-3 border-b border-black/5 px-4 py-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-sky">
          <Okti size={36} mood={isPending ? "thinking" : "idle"} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-semibold text-ink">{OKTI_NAME}</p>
          <p className="truncate text-xs text-ink/50">
            {isPending ? (pendingWeb ? "sucht im Web …" : "schaut nach …") : "Dein Party-Oktopus · Status & Websuche"}
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Chat schließen"
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink/50 transition hover:bg-black/5 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={cn("flex max-w-[88%] flex-col gap-1.5", m.role === "user" ? "self-end items-end" : "self-start")}>
            <div
              className={cn(
                "whitespace-pre-line break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                m.role === "user" ? "rounded-br-md bg-coral-500 text-white" : "rounded-bl-md bg-brand-sky text-ink"
              )}
            >
              {m.content}
            </div>
            {m.sources && m.sources.length > 0 && (
              <div className="flex flex-col gap-1 pl-1">
                <span className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-ink/40">
                  <Globe className="h-3 w-3" /> Quellen
                </span>
                {m.sources.slice(0, 4).map((s) => (
                  <a
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 items-center gap-1.5 text-xs text-octivo-600 hover:underline"
                  >
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span className="truncate">{s.title}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
        {isPending && (
          <div className="flex items-center gap-2 self-start rounded-2xl rounded-bl-md bg-brand-sky px-3.5 py-2.5 text-sm text-ink/60">
            <span className="flex gap-1" aria-hidden="true">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-octivo-500 [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-pink [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-gold" />
            </span>
            {pendingWeb ? "Ich suche im Web …" : "Ich schaue nach …"}
          </div>
        )}
      </div>

      {showQuickPrompts && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              onClick={() => send(q)}
              className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-ink/70 transition hover:border-octivo-300 hover:bg-octivo-50"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2 border-t border-black/5 p-3"
      >
        <label htmlFor={`okti-input-${variant}`} className="sr-only">
          Frage an {OKTI_NAME}
        </label>
        <input
          id={`okti-input-${variant}`}
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={1000}
          placeholder="Frag Okti …"
          className="h-11 min-w-0 flex-1 rounded-xl2 border border-black/10 bg-cream px-3.5 text-sm text-ink placeholder:text-ink/40 focus:border-octivo-300 focus:outline-none focus:ring-2 focus:ring-octivo-100"
        />
        <button
          type="submit"
          disabled={isPending || !input.trim()}
          aria-label="Senden"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl2 bg-coral-500 text-white transition hover:bg-coral-600 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
