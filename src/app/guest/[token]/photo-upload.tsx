"use client";

import { useRef, useState, useTransition } from "react";
import { Camera, Check, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { uploadGuestPhotoAction } from "./actions";

export function GuestPhotoUpload({ token }: { token: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [uploaded, setUploaded] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-4.5 w-4.5 text-ink/50" /> Foto teilen
        </CardTitle>
        <CardDescription>Nach der Feier: Teile deine schönsten Schnappschüsse.</CardDescription>
      </CardHeader>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const formData = new FormData();
          formData.set("file", file);
          startTransition(async () => {
            await uploadGuestPhotoAction(token, formData);
            setUploaded(true);
            setTimeout(() => setUploaded(false), 2500);
            if (inputRef.current) inputRef.current.value = "";
          });
        }}
      />
      <Button variant="outline" className="w-full" onClick={() => inputRef.current?.click()} disabled={isPending}>
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : uploaded ? (
          <Check className="h-4 w-4" />
        ) : (
          <Camera className="h-4 w-4" />
        )}
        {uploaded ? "Hochgeladen" : "Foto hochladen"}
      </Button>
    </Card>
  );
}
