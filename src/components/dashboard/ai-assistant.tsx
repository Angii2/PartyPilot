"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { OctivoAssistantAvatar } from "@/components/brand/octivo-assistant-avatar";
import type { ChatMessage } from "@/lib/ai/types";
import { askAssistantAction } from "@/app/dashboard/[eventId]/chat-actions";

const QUICK_ACTIONS = [
  "Was fehlt noch?",
  "Einkaufsliste erstellen",
  "Ablauf planen",
  "Essen planen",
  "Deko-Ideen",
];

export function AiAssistant({ eventId }: { eventId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hallo, ich bin Party Pilot! Wie kann ich dir bei deiner Feier helfen?" },
  ]);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const scrollRef = useRef<HTMLDivElement>(null);

  function send(text: string) {
    if (!text.trim() || isPending) return;
    const nextHistory = [...messages, { role: "user" as const, content: text }];
    setMessages(nextHistory);
    setInput("");
    startTransition(async () => {
      const answer = await askAssistantAction(eventId, text, messages);
      setMessages((prev) => [...prev, { role: "assistant", content: answer }]);
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
      });
    });
  }

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="items-center">
        <OctivoAssistantAvatar size="sm" mood={isPending ? "thinking" : "idle"} />
        <div>
          <CardTitle>Party Pilot</CardTitle>
          <CardDescription>Dein KI-Planungsassistent</CardDescription>
        </div>
      </CardHeader>

      <div ref={scrollRef} className="mb-3 flex max-h-72 flex-1 flex-col gap-2 overflow-y-auto pr-1 lg:max-h-[min(28rem,55vh)]">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
              m.role === "user"
                ? "self-end bg-coral-500 text-white"
                : "self-start bg-octivo-50 text-ink/80"
            }`}
          >
            {m.content}
          </div>
        ))}
        {isPending && (
          <div className="flex items-center gap-1.5 self-start rounded-2xl bg-octivo-50 px-3.5 py-2 text-sm text-ink/50">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> denkt nach …
          </div>
        )}
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action}
            onClick={() => send(action)}
            className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-medium text-ink/60 hover:bg-black/5"
          >
            {action}
          </button>
        ))}
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <Input
          placeholder="Frage stellen …"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          disabled={isPending}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl2 bg-coral-500 text-white transition hover:bg-coral-600 disabled:opacity-60"
          aria-label="Senden"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
      <p className="mt-2 flex items-center gap-1 text-xs text-ink/35">
        <Sparkles className="h-3 w-3" /> Antworten sind Vorschläge, keine verbindliche Zusage.
      </p>
    </Card>
  );
}
