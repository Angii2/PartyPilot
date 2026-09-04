import type { ReactNode } from "react";
import { OctivoAssistantAvatar } from "@/components/brand/octivo-assistant-avatar";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 py-10 text-center", className)}>
      <OctivoAssistantAvatar size="lg" />
      <div>
        <p className="text-sm font-medium text-ink">{title}</p>
        {description && <p className="mx-auto mt-1 max-w-xs text-sm text-ink/50">{description}</p>}
      </div>
      {action}
    </div>
  );
}
