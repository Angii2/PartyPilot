"use client";

import { useTransition } from "react";
import { Plus, Sparkles, Trash2, Loader2, Check } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { TaskRow, TaskStatus } from "@/types/database";
import { createTaskAction, deleteTaskAction, generateMoreTasksAction, updateTaskStatusAction } from "./actions";

const STATUS_LABELS: Record<TaskStatus, string> = {
  offen: "Offen",
  in_bearbeitung: "In Bearbeitung",
  erledigt: "Erledigt",
};

const STATUS_ORDER: TaskStatus[] = ["offen", "in_bearbeitung", "erledigt"];

export function TaskBoard({ eventId, tasks }: { eventId: string; tasks: TaskRow[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Neue Aufgabe</CardTitle>
        </CardHeader>
        <form
          className="grid grid-cols-1 gap-3 sm:grid-cols-4"
          action={(formData) => startTransition(() => createTaskAction(eventId, formData))}
        >
          <Input name="title" placeholder="Titel, z. B. Kuchen bestellen" required className="sm:col-span-2" />
          <Input name="deadline" type="date" />
          <Input name="assignee_name" placeholder="Verantwortlicher (optional)" />
          <Input name="description" placeholder="Beschreibung (optional)" className="sm:col-span-3" />
          <Button type="submit" disabled={isPending} className="sm:col-span-1">
            <Plus className="h-4 w-4" /> Hinzufügen
          </Button>
        </form>
      </Card>

      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => startTransition(() => generateMoreTasksAction(eventId))}
          disabled={isPending}
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Weitere Aufgaben von der KI vorschlagen
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {STATUS_ORDER.map((status) => (
          <div key={status}>
            <h3 className="mb-3 text-sm font-semibold text-ink/60">{STATUS_LABELS[status]}</h3>
            <div className="space-y-3">
              {tasks
                .filter((t) => t.status === status)
                .map((task) => (
                  <Card key={task.id} className="p-4">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={task.status === "erledigt"}
                        aria-label={task.status === "erledigt" ? `${task.title}: wieder öffnen` : `${task.title}: als erledigt markieren`}
                        onClick={() =>
                          startTransition(() =>
                            updateTaskStatusAction(eventId, task.id, task.status === "erledigt" ? "offen" : "erledigt")
                          )
                        }
                        className="-m-1.5 flex min-w-0 flex-1 items-start gap-2.5 rounded-xl2 p-1.5 text-left hover:bg-black/[0.03]"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                            task.status === "erledigt" ? "border-mint-500 bg-mint-500 text-white" : "border-black/20 bg-white"
                          }`}
                        >
                          {task.status === "erledigt" && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span className={`text-sm font-medium ${task.status === "erledigt" ? "text-ink/45 line-through" : "text-ink"}`}>
                          {task.title}
                        </span>
                      </button>
                      <button
                        onClick={() => startTransition(() => deleteTaskAction(eventId, task.id))}
                        className="text-ink/30 hover:text-red-500"
                        aria-label="Löschen"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {task.description && <p className="mb-2 text-xs text-ink/50">{task.description}</p>}
                    <div className="mb-3 flex flex-wrap items-center gap-1.5">
                      {task.deadline && (
                        <Badge tone="neutral">
                          bis {new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit" }).format(new Date(task.deadline))}
                        </Badge>
                      )}
                      {task.assignee_name && <Badge tone="plum">{task.assignee_name}</Badge>}
                      {task.source === "ai" && <Badge tone="mint">KI-Vorschlag</Badge>}
                    </div>
                    <select
                      value={task.status}
                      onChange={(e) =>
                        startTransition(() =>
                          updateTaskStatusAction(eventId, task.id, e.target.value as TaskStatus)
                        )
                      }
                      className="w-full rounded-xl2 border border-black/10 bg-white px-2.5 py-1.5 text-xs font-medium text-ink/70"
                    >
                      {STATUS_ORDER.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </Card>
                ))}
              {tasks.filter((t) => t.status === status).length === 0 && (
                <p className="text-xs text-ink/35">Keine Aufgaben</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
