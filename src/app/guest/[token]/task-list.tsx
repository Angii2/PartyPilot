"use client";

import { useTransition } from "react";
import { HandHeart } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { TaskRow } from "@/types/database";
import { claimTaskAction } from "./actions";

export function GuestTaskList({ token, guestId, tasks }: { token: string; guestId: string; tasks: TaskRow[] }) {
  const [isPending, startTransition] = useTransition();

  if (tasks.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HandHeart className="h-4.5 w-4.5 text-coral-500" /> Wo du helfen kannst
        </CardTitle>
        <CardDescription>Trag dich ein, wenn du eine Aufgabe übernehmen möchtest.</CardDescription>
      </CardHeader>
      <ul className="space-y-2">
        {tasks.map((task) => {
          const claimedByMe = task.assignee_guest_id === guestId;
          const claimedByOther = !!task.assignee_guest_id && !claimedByMe;
          return (
            <li key={task.id} className="flex items-center justify-between rounded-xl2 bg-cream px-3.5 py-2.5 text-sm">
              <span className="text-ink/80">{task.title}</span>
              {claimedByOther ? (
                <span className="text-xs text-ink/40">{task.assignee_name}</span>
              ) : (
                <button
                  disabled={isPending}
                  onClick={() => startTransition(() => claimTaskAction(token, task.id, !claimedByMe))}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    claimedByMe ? "bg-mint-100 text-mint-600" : "bg-coral-100 text-coral-700 hover:bg-coral-500 hover:text-white"
                  }`}
                >
                  {claimedByMe ? "Ich helfe" : "Ich helfe mit"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
