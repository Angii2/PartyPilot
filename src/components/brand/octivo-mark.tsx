import * as React from "react";
import { cn } from "@/lib/utils";

export interface OctivoMarkProps extends React.SVGAttributes<SVGSVGElement> {
  /** Pixel size (square). Defaults to 24. */
  size?: number;
  /**
   * `color` draws the brand colors from the logo (teal plane, pink and gold
   * confetti). `mono` draws everything in currentColor - for use on a solid
   * colored chip such as the assistant avatar.
   */
  variant?: "color" | "mono";
  /** Show the confetti trail behind the plane. Turn off at very small sizes. */
  trail?: boolean;
}

export const BRAND = {
  teal: "#22807F",
  pink: "#DC447D",
  gold: "#E0A03A",
  sky: "#E1F7FD",
} as const;

/**
 * The Party Pilot mark: a paper plane pulling a confetti trail, redrawn from
 * the logo as a single-stroke icon so it stays crisp at navbar sizes.
 * (Component keeps its original name so existing imports keep working.)
 */
export function OctivoMark({
  size = 24,
  variant = "color",
  trail = true,
  className,
  ...props
}: OctivoMarkProps) {
  const mono = variant === "mono";
  const plane = mono ? "currentColor" : BRAND.teal;
  const pink = mono ? "currentColor" : BRAND.pink;
  const gold = mono ? "currentColor" : BRAND.gold;
  const teal = mono ? "currentColor" : BRAND.teal;

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <g stroke={plane} strokeWidth={3.6}>
        <path d="M24 22 L61 10 L48 40 Z" />
        <path d="M24 22 L35 30 L61 10" />
        <path d="M35 30 L48 40" />
        <path d="M35 30 V43 L42 38" />
      </g>
      {trail && (
        <g strokeWidth={3}>
          <path d="M14 46 L28 39 M24 37.5 L28 39 L26.5 43" stroke={pink} />
          <path d="M3 50 l2.5 3.5" stroke={teal} />
          <path d="M8 45 l3.5 0.5" stroke={teal} />
          <path d="M8 55 l3.5 -1.5" stroke={gold} />
          <path d="M13 51 l2 2.5" stroke={gold} />
          <path d="M18 52 l3.5 -1" stroke={pink} />
          <path d="M4 41 l2.5 -2" stroke={gold} />
        </g>
      )}
    </svg>
  );
}
