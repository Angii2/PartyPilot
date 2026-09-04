"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { AiPlannerService, buildEventContext } from "@/lib/ai/aiPlannerService";
import { getEventAnswersMap } from "@/lib/data/events";
import type { TaskStatus } from "@/types/database";

export async function createTaskAction(eventId: string, formData: FormData) {
  const supabase = await createClient();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  await supabase.from("tasks").insert({
    event_id: eventId,
    title,
    description: String(formData.get("description") ?? "") || null,
    deadline: String(formData.get("deadline") ?? "") || null,
    assignee_name: String(formData.get("assignee_name") ?? "") || null,
    status: "offen",
    source: "manual",
  });

  revalidatePath(`/dashboard/${eventId}/tasks`);
}

export async function updateTaskStatusAction(eventId: string, taskId: string, status: TaskStatus) {
  const supabase = await createClient();
  await supabase.from("tasks").update({ status }).eq("id", taskId);
  revalidatePath(`/dashboard/${eventId}/tasks`);
  revalidatePath(`/dashboard/${eventId}`);
}

export async function deleteTaskAction(eventId: string, taskId: string) {
  const supabase = await createClient();
  await supabase.from("tasks").delete().eq("id", taskId);
  revalidatePath(`/dashboard/${eventId}/tasks`);
}

export async function generateMoreTasksAction(eventId: string) {
  const supabase = await createClient();
  const { data: event } = await supabase.from("events").select("*").eq("id", eventId).single();
  if (!event) return;

  const { data: existing } = await supabase.from("tasks").select("title").eq("event_id", eventId);
  const existingTitles = new Set((existing ?? []).map((t) => t.title.toLowerCase()));

  const answers = await getEventAnswersMap(eventId);
  const context = buildEventContext(event, answers);
  const suggestions = await AiPlannerService.generateTaskList(context);

  const eventDate = event.date ? new Date(event.date) : null;
  const newRows = suggestions
    .filter((s) => !existingTitles.has(s.title.toLowerCase()))
    .map((s) => {
      let deadline: string | null = null;
      if (eventDate && s.daysBeforeEvent != null) {
        const d = new Date(eventDate);
        d.setDate(d.getDate() - s.daysBeforeEvent);
        deadline = d.toISOString().slice(0, 10);
      }
      return {
        event_id: eventId,
        title: s.title,
        description: s.description ?? null,
        deadline,
        status: "offen" as const,
        source: "ai" as const,
      };
    });

  if (newRows.length > 0) {
    await supabase.from("tasks").insert(newRows);
  }
  revalidatePath(`/dashboard/${eventId}/tasks`);
}
