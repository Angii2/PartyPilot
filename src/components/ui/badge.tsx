import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "coral" | "plum" | "mint" | "sunny" | "danger";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-black/5 text-ink/70",
  coral: "bg-coral-100 text-coral-700",
  plum: "bg-plum-100 text-plum-700",
  mint: "bg-mint-100 text-mint-600",
  sunny: "bg-sunny-100 text-ink/80",
  danger: "bg-red-100 text-red-700",
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
