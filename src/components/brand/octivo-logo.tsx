import Link from "next/link";
import { cn } from "@/lib/utils";
import { OctivoMark } from "./octivo-mark";

type Size = "sm" | "md" | "lg";

const MARK_SIZE: Record<Size, number> = { sm: 22, md: 26, lg: 34 };
const TEXT_CLASS: Record<Size, string> = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-2xl",
};

export interface OctivoLogoProps {
  size?: Size;
  /** Link the logo to a destination (e.g. the landing page or wizard). Omit to render a plain, non-interactive lockup. */
  href?: string;
  className?: string;
  /** Hide the wordmark and show only the mark - for tight spaces like the mobile bottom nav. */
  markOnly?: boolean;
}

export function OctivoLogo({ size = "md", href, className, markOnly = false }: OctivoLogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2 text-octivo-600", className)}>
      <span className="flex items-center justify-center rounded-xl2 bg-octivo-50 p-1.5 text-octivo-600">
        <OctivoMark size={MARK_SIZE[size]} />
      </span>
      {!markOnly && (
        <span className={cn("font-display font-semibold text-ink", TEXT_CLASS[size])}>Party Pilot</span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex">
        {content}
      </Link>
    );
  }

  return content;
}
