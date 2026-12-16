"use client";

import { useState, useTransition } from "react";
import { Music2, Check } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addGuestSongWishAction } from "./actions";

export function SongForm({ token, onSubmit }: { token: string; onSubmit?: (formData: FormData) => Promise<void> }) {
  const [isPending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Music2 className="h-4.5 w-4.5 text-plum-600" /> Songwunsch
        </CardTitle>
        <CardDescription>Welcher Song darf bei der Feier nicht fehlen?</CardDescription>
      </CardHeader>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const formData = new FormData(form);
          startTransition(async () => {
            await (onSubmit ? onSubmit(formData) : addGuestSongWishAction(token, formData));
            form.reset();
            setAdded(true);
            setTimeout(() => setAdded(false), 2500);
          });
        }}
      >
        <Input name="song_title" placeholder="Songtitel" required />
        <Input name="artist" placeholder="Künstler (optional)" />
        <Input name="message" placeholder="Nachricht (optional)" />
        <Button type="submit" className="w-full" disabled={isPending}>
          {added ? <Check className="h-4 w-4" /> : <Music2 className="h-4 w-4" />}
          {added ? "Hinzugefügt" : "Songwunsch senden"}
        </Button>
      </form>
    </Card>
  );
}
