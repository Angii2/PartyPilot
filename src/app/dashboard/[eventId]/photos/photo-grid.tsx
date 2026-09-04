"use client";

import { useTransition } from "react";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { deletePhotoAction } from "./actions";

export function PhotoGrid({
  eventId,
  photos,
}: {
  eventId: string;
  photos: { id: string; url: string; storagePath: string }[];
}) {
  const [isPending, startTransition] = useTransition();

  if (photos.length === 0) {
    return (
      <EmptyState
        title="Noch keine Fotos hochgeladen"
        description="Nach der Feier könnt ihr hier gemeinsam eure schönsten Momente sammeln."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {photos.map((photo) => (
        <div key={photo.id} className="group relative aspect-square overflow-hidden rounded-2xl bg-black/5">
          <Image src={photo.url} alt="" fill className="object-cover" unoptimized />
          <button
            onClick={() => startTransition(() => deletePhotoAction(eventId, photo.id, photo.storagePath))}
            disabled={isPending}
            className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
            aria-label="Foto löschen"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
