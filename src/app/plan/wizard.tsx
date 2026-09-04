"use client";

import { useMemo, useState, useTransition } from "react";
import { ChevronLeft, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { QuestionField } from "@/components/wizard/question-field";
import {
  EVENT_TYPES,
  EVENT_TYPE_QUESTIONS,
  GENERAL_QUESTIONS,
  type QuestionDef,
} from "@/lib/events/eventTypes";
import type { EventType } from "@/types/database";
import { createEventAction, generateSonstigesQuestionsAction } from "./actions";

type Step = "select" | "sonstiges-intro" | "form";

interface GeneratedQ {
  question: string;
  type: QuestionDef["type"];
  options?: string[];
}

export function PlanWizard() {
  const [step, setStep] = useState<Step>("select");
  const [eventType, setEventType] = useState<EventType | null>(null);
  const [customDescription, setCustomDescription] = useState("");
  const [aiQuestions, setAiQuestions] = useState<GeneratedQ[]>([]);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [isPending, startTransition] = useTransition();
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  const questions: QuestionDef[] = useMemo(() => {
    if (!eventType) return [];
    const base = [...GENERAL_QUESTIONS, ...EVENT_TYPE_QUESTIONS[eventType]];
    const dynamic = aiQuestions.map((q, i) => ({
      key: `ai_${i}`,
      label: q.question,
      type: q.type,
      options: q.options,
    }));
    return eventType === "sonstiges"
      ? [...base.filter((q) => q.key !== "occasion_description"), ...dynamic]
      : [...base, ...dynamic];
  }, [eventType, aiQuestions]);

  function selectType(type: EventType) {
    setEventType(type);
    if (type === "sonstiges") {
      setStep("sonstiges-intro");
    } else {
      setStep("form");
    }
  }

  async function proceedFromSonstiges() {
    if (!customDescription.trim()) return;
    setLoadingQuestions(true);
    try {
      const generated = await generateSonstigesQuestionsAction(customDescription);
      setAiQuestions(generated);
    } finally {
      setLoadingQuestions(false);
      setStep("form");
    }
  }

  function submit() {
    if (!eventType) return;
    startTransition(async () => {
      await createEventAction({
        eventType,
        customLabel: eventType === "sonstiges" ? customDescription : undefined,
        answers,
        aiQuestions,
      });
    });
  }

  if (step === "select") {
    return (
      <div>
        <h1 className="mb-2 font-display text-2xl font-semibold text-ink">
          Welche Feier möchtest du planen?
        </h1>
        <p className="mb-8 text-ink/60">Wähle einen Anlass – der Rest passt sich automatisch an.</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {EVENT_TYPES.map((t) => (
            <button
              key={t.type}
              onClick={() => selectType(t.type)}
              className="flex flex-col items-center gap-2 rounded-3xl border border-black/[0.04] bg-white p-6 text-center shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="text-3xl">{t.emoji}</span>
              <span className="font-medium text-ink">{t.label}</span>
              <span className="text-xs text-ink/50">{t.description}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (step === "sonstiges-intro") {
    return (
      <div className="mx-auto max-w-lg">
        <button
          onClick={() => setStep("select")}
          className="mb-6 flex items-center gap-1 text-sm text-ink/50 hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" /> Zurück
        </button>
        <h1 className="mb-2 font-display text-2xl font-semibold text-ink">Was möchtest du feiern?</h1>
        <p className="mb-4 text-ink/60">
          Beschreib kurz deinen Anlass, z. B. „Jubiläum“, „Familienfest“ oder „50. Geburtstag im Garten“.
        </p>
        <Textarea
          rows={3}
          placeholder="z. B. Gartenparty zum 50. Geburtstag meines Mannes"
          value={customDescription}
          onChange={(e) => setCustomDescription(e.target.value)}
        />
        <Button
          className="mt-4 w-full"
          onClick={proceedFromSonstiges}
          disabled={!customDescription.trim() || loadingQuestions}
        >
          {loadingQuestions ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Die KI überlegt sich passende Fragen …
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" /> Weiter
            </>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <button
        onClick={() => setStep(eventType === "sonstiges" ? "sonstiges-intro" : "select")}
        className="mb-6 flex items-center gap-1 text-sm text-ink/50 hover:text-ink"
      >
        <ChevronLeft className="h-4 w-4" /> Zurück
      </button>
      <h1 className="mb-2 font-display text-2xl font-semibold text-ink">Erzähl uns mehr</h1>
      <p className="mb-6 text-ink/60">
        Deine Antworten helfen der KI, einen individuellen Plan für dich zu erstellen.
      </p>
      {aiQuestions.length > 0 && (
        <p className="mb-4 flex items-center gap-1.5 rounded-xl2 bg-plum-50 px-3 py-2 text-sm text-plum-700">
          <Sparkles className="h-4 w-4 shrink-0" /> Ein paar Fragen hat die KI passend zu deiner Beschreibung ergänzt.
        </p>
      )}
      <div className="space-y-5">
        {questions.map((q) => (
          <QuestionField
            key={q.key}
            question={q}
            value={answers[q.key]}
            onChange={(value) => setAnswers((prev) => ({ ...prev, [q.key]: value }))}
          />
        ))}
      </div>
      <Button className="mt-8 w-full" size="lg" onClick={submit} disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Dein Plan wird erstellt …
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" /> Plan erstellen
          </>
        )}
      </Button>
    </div>
  );
}
