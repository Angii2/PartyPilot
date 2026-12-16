"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { AuthFormState } from "@/app/(auth)/actions";

interface Field {
  name: string;
  label: string;
  type: string;
  autoComplete?: string;
}

export function AuthForm({
  action,
  fields,
  submitLabel,
  hidden,
}: {
  action: (prevState: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  fields: Field[];
  submitLabel: string;
  hidden?: Record<string, string>;
}) {
  const [error, setError] = useState<string | undefined>();
  const [info, setInfo] = useState<string | undefined>();
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        setError(undefined);
        setInfo(undefined);
        startTransition(async () => {
          try {
            const result = await action({}, formData);
            if (result?.error) setError(result.error);
            if (result?.info) setInfo(result.info);
          } catch (err) {
            // A successful login ends in a redirect, which must pass through.
            if (err && typeof err === "object" && "digest" in err && String((err as { digest?: string }).digest).startsWith("NEXT_REDIRECT")) {
              throw err;
            }
            setError("Der Server hat nicht geantwortet. Bitte versuche es gleich noch einmal.");
          }
        });
      }}
    >
      {hidden &&
        Object.entries(hidden).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
      {fields.map((field) => (
        <div key={field.name}>
          <Label htmlFor={field.name}>{field.label}</Label>
          <Input
            id={field.name}
            name={field.name}
            type={field.type}
            autoComplete={field.autoComplete}
            required
          />
        </div>
      ))}
      {error && (
        <p role="alert" className="rounded-xl2 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}
      {info && (
        <p role="status" className="rounded-xl2 bg-mint-50 px-3 py-2 text-sm text-mint-600">{info}</p>
      )}
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Einen Moment …" : submitLabel}
      </Button>
    </form>
  );
}
