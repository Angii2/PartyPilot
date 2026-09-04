import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PhotoUploader } from "./photo-uploader";
import { PhotoGrid } from "./photo-grid";

export default async function PhotosPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const supabase = await createClient();
  const { data: photoRows } = await supabase
    .from("photos")
    .select("*")
    .eq("event_id", eventId)
    .order("created_at", { ascending: false });

  const photos = await Promise.all(
    (photoRows ?? []).map(async (row) => {
      const { data } = await supabase.storage.from("event-photos").createSignedUrl(row.storage_path, 3600);
      return { id: row.id, storagePath: row.storage_path, url: data?.signedUrl ?? "" };
    })
  );

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Fotoalbum</h1>
      <p className="mb-6 text-sm text-ink/60">
        Erinnerungen an eure Feier – auch Gäste können über ihren Link Fotos beisteuern.
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Fotos</CardTitle>
          <CardDescription>Nur für dich und berechtigte Gäste dieses Events sichtbar.</CardDescription>
        </CardHeader>
        <div className="mb-4">
          <PhotoUploader eventId={eventId} />
        </div>
        <PhotoGrid eventId={eventId} photos={photos.filter((p) => p.url)} />
      </Card>
    </div>
  );
}
