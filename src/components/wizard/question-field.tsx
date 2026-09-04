"use client";

import type { QuestionDef } from "@/lib/events/eventTypes";
import { Input, Label, Select, Textarea } from "@/components/ui/input";

export function QuestionField({
  question,
  value,
  onChange,
}: {
  question: QuestionDef;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const commonProps = {
    id: question.key,
    required: question.required,
  };

  return (
    <div>
      <Label htmlFor={question.key}>
        {question.label}
        {question.required && <span className="text-coral-500"> *</span>}
      </Label>
      {question.type === "text" && question.key.includes("description") ? (
        <Textarea
          {...commonProps}
          rows={3}
          placeholder={question.placeholder}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : question.type === "text" ? (
        <Input
          {...commonProps}
          type="text"
          placeholder={question.placeholder}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : question.type === "number" ? (
        <Input
          {...commonProps}
          type="number"
          min={0}
          placeholder={question.placeholder}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        />
      ) : question.type === "date" ? (
        <Input
          {...commonProps}
          type="date"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : question.type === "time" ? (
        <Input
          {...commonProps}
          type="time"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : question.type === "boolean" ? (
        <div className="flex gap-2 pt-1">
          {["Ja", "Nein"].map((opt) => (
            <button
              type="button"
              key={opt}
              onClick={() => onChange(opt === "Ja")}
              className={`rounded-xl2 border px-4 py-2 text-sm font-medium transition ${
                value === (opt === "Ja")
                  ? "border-coral-500 bg-coral-50 text-coral-700"
                  : "border-black/10 bg-white text-ink/60 hover:bg-black/5"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      ) : question.type === "select" ? (
        <Select
          {...commonProps}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Bitte wählen …</option>
          {question.options?.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </Select>
      ) : question.type === "multiselect" ? (
        <div className="flex flex-wrap gap-2 pt-1">
          {question.options?.map((opt) => {
            const selected = Array.isArray(value) && value.includes(opt);
            return (
              <button
                type="button"
                key={opt}
                onClick={() => {
                  const current = Array.isArray(value) ? (value as string[]) : [];
                  onChange(selected ? current.filter((v) => v !== opt) : [...current, opt]);
                }}
                className={`rounded-full border px-3 py-1.5 text-sm transition ${
                  selected
                    ? "border-coral-500 bg-coral-50 text-coral-700"
                    : "border-black/10 bg-white text-ink/60 hover:bg-black/5"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      ) : null}
      {question.helpText && <p className="mt-1 text-xs text-ink/40">{question.helpText}</p>}
    </div>
  );
}
