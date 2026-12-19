"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, Mic } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { addContributionAction } from "./actions";

/** Wedding: guests register a speech, game or surprise with the organisers. */
export function ContributionForm({
  token,
  onSubmit,
}: {
  token: string;
  onSubmit?: (formData: FormData) => Promise<void>;
}) {
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useState(false);

  return (
    <Card>
      <CardHeader className="flex-col items-start">
        <CardTitle className="flex items-center gap-2">
          <Mic className="h-4.5 w-4.5 text-ink/40" /> Rede, Spiel oder Überraschung?
        </CardTitle>
        <CardDescription>
          Melde deinen Programmpunkt hier an, damit sich nichts überschneidet und Zeit dafür eingeplant wird. Der
          Gastgeber sieht alle Anmeldungen.
        </CardDescription>
      </CardHeader>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fd = new FormData(form);
          startTransition(async () => {
            await (onSubmit ? onSubmit(fd) : addContributionAction(token, fd));
            form.reset();
            setDone(true);
            setTimeout(() => setDone(false), 2500);
          });
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="kind">Art</Label>
            <Select id="kind" name="kind" defaultValue="rede">
              <option value="rede">Rede</option>
              <option value="spiel">Spiel</option>
              <option value="musik">Musik</option>
              <option value="video">Video / Fotoshow</option>
              <option value="ueberraschung">Überraschung</option>
              <option value="sonstiges">Sonstiges</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="duration_minutes">Dauer (Min.)</Label>
            <Input id="duration_minutes" name="duration_minutes" type="number" min={1} max={120} placeholder="10" />
          </div>
        </div>
        <div>
          <Label htmlFor="description">Kurz beschrieben</Label>
          <Textarea id="description" name="description" rows={2} required placeholder="Rede der Trauzeugin" />
        </div>
        <Button type="submit" variant="outline" disabled={isPending}>
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : done ? <Check className="h-4 w-4" /> : null}
          {done ? "Angemeldet" : "Anmelden"}
        </Button>
      </form>
    </Card>
  );
}
