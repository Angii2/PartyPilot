import { cn } from "@/lib/utils";
import { OctivoMark } from "./octivo-mark";

type Size = "sm" | "md" | "lg" | "xl";
type Mood = "idle" | "thinking" | "happy";

const CHIP_SIZE: Record<Size, string> = {
  sm: "h-8 w-8",
  md: "h-11 w-11",
  lg: "h-16 w-16",
  xl: "h-24 w-24",
};

const MARK_SIZE: Record<Size, number> = { sm: 20, md: 28, lg: 42, xl: 62 };

/**
 * The face of Party Pilot, the app's AI planning assistant - the same mark used for the
 * logo, drawn in white on a solid teal chip with a gentle idle float. This is the one component every
 * assistant touchpoint (chat header, dashboard tips, empty states) should
 * render, so the mascot reads as one consistent character rather than a
 * different icon on every screen.
 */
export function OctivoAssistantAvatar({
  size = "md",
  mood = "idle",
  className,
}: {
  size?: Size;
  mood?: Mood;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-octivo-500 to-octivo-600 text-white shadow-soft",
        CHIP_SIZE[size],
        mood === "idle" && "animate-octivo-float",
        className
      )}
    >
      <OctivoMark size={MARK_SIZE[size]} variant="mono" trail={size !== "sm"} className="translate-x-[-4%]" />
      {mood === "thinking" && (
        <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-sunny-500 ring-2 ring-cream">
          <span className="h-1.5 w-1.5 animate-octivo-pulse rounded-full bg-ink/60" />
        </span>
      )}
    </span>
  );
}
