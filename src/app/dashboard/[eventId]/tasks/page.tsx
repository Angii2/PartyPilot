import { createClient } from "@/lib/supabase/server";
import { TaskBoard } from "./task-board";

export default async function TasksPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const supabase = await createClient();
  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .eq("event_id", eventId)
    .order("deadline", { ascending: true, nullsFirst: false });

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Aufgaben</h1>
      <p className="mb-6 text-sm text-ink/60">Behalte alles im Blick – von der Einladung bis zum großen Tag.</p>
      <TaskBoard eventId={eventId} tasks={tasks ?? []} />
    </div>
  );
}
