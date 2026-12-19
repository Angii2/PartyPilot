import Link from "next/link";
import { cn } from "@/lib/utils";
import { BRAND, OctivoMark } from "./octivo-mark";

type Size = "sm" | "md" | "lg";

const MARK_SIZE: Record<Size, number> = { sm: 28, md: 36, lg: 48 };
const TEXT_CLASS: Record<Size, string> = {
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-4xl",
};

export interface OctivoLogoProps {
  size?: Size;
  /** Link the logo to a destination (e.g. the landing page or wizard). Omit to render a plain, non-interactive lockup. */
  href?: string;
  className?: string;
  /** Hide the wordmark and show only the mark - for tight spaces like the mobile bottom nav. */
  markOnly?: boolean;
}

/**
 * The "partypilot" wordmark as in the logo: lowercase, rounded type,
 * "party" in teal, "pil" and "t" in pink, the "o" in gold, with a small
 * gold spark above the "l".
 */
export function PartyPilotWordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn("font-logo font-extrabold lowercase leading-none tracking-tight", className)}
      aria-label="Party Pilot"
    >
      <span aria-hidden="true" style={{ color: BRAND.teal }}>
        party
      </span>
      <span aria-hidden="true" style={{ color: BRAND.pink }}>
        pi
      </span>
      <span aria-hidden="true" className="relative" style={{ color: BRAND.pink }}>
        l
        <svg
          viewBox="0 0 20 12"
          className="absolute -top-[0.42em] left-1/2 h-[0.38em] w-[0.62em] -translate-x-1/2"
          fill="none"
          stroke={BRAND.gold}
          strokeWidth={2.6}
          strokeLinecap="round"
        >
          <path d="M10 1.5 V6 M3 4 L6 7.5 M17 4 L14 7.5" />
        </svg>
      </span>
      <span aria-hidden="true" style={{ color: BRAND.gold }}>
        o
      </span>
      <span aria-hidden="true" style={{ color: BRAND.pink }}>
        t
      </span>
    </span>
  );
}

export function OctivoLogo({ size = "md", href, className, markOnly = false }: OctivoLogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <OctivoMark size={MARK_SIZE[size]} />
      {!markOnly && <PartyPilotWordmark className={TEXT_CLASS[size]} />}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex" aria-label="Party Pilot – zur Startseite">
        {content}
      </Link>
    );
  }

  return content;
}
