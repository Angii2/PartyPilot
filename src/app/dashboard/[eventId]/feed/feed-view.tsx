"use client";

import { useTransition } from "react";
import { Trash2, Send } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type { EventPostRow } from "@/types/database";
import { createPostAction, deletePostAction } from "./actions";

const QUICK_EMOJIS = ["📍", "🍰", "🎵", "☂️", "🎉"];

export function FeedView({ eventId, posts }: { eventId: string; posts: EventPostRow[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Update posten</CardTitle>
          <CardDescription>Deine Gäste sehen neue Beiträge sofort auf ihrer Seite.</CardDescription>
        </CardHeader>
        <form
          className="flex gap-2"
          action={(formData) => startTransition(() => createPostAction(eventId, formData))}
        >
          <select
            name="emoji"
            defaultValue="📍"
            className="rounded-xl2 border border-black/10 bg-white px-2 text-lg"
          >
            {QUICK_EMOJIS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
          <Input name="message" placeholder="z. B. Neue Location-Adresse: ..." required className="flex-1" />
          <Button type="submit" disabled={isPending}>
            <Send className="h-4 w-4" /> Posten
          </Button>
        </form>
      </Card>

      {posts.length === 0 && (
        <EmptyState
          title="Noch keine Updates gepostet"
          description="Halte deine Gäste mit einer kurzen Nachricht auf dem Laufenden."
        />
      )}
      <div className="space-y-3">
        {posts.map((post) => (
          <Card key={post.id} className="flex items-start justify-between gap-3">
            <p className="text-sm text-ink/80">
              {post.emoji && <span className="mr-1.5">{post.emoji}</span>}
              {post.message}
              <span className="ml-2 text-xs text-ink/30">
                {new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(
                  new Date(post.created_at)
                )}
              </span>
            </p>
            <button
              onClick={() => startTransition(() => deletePostAction(eventId, post.id))}
              className="text-ink/25 hover:text-red-500"
              aria-label="Löschen"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}
