import * as React from "react";
import { cn } from "@/lib/utils";

export interface OctivoMarkProps extends React.SVGAttributes<SVGSVGElement> {
  /** Pixel size (square). Defaults to 24. */
  size?: number;
  /** Show the two dot eyes - on for the assistant mascot, off for the plain wordmark icon. */
  eyes?: boolean;
  /** Color the eyes are cut out in. Defaults to currentColor's usual background pairing (cream). */
  eyeColor?: string;
}

/**
 * The Party Pilot mark: a minimal, geometric octopus - a rounded dome "head" plus
 * six evenly-spaced, single-stroke tentacles. Deliberately simple (no
 * cartoon face, no shading) so it reads as a professional brand mark at
 * navbar sizes and doubles as a friendly mascot face when `eyes` is set.
 *
 * Built from a few consistent formulas rather than freehand art, so it
 * stays symmetric and legible at any size.
 */
export function OctivoMark({
  size = 24,
  eyes = false,
  eyeColor = "#FBF8F3",
  className,
  ...props
}: OctivoMarkProps) {
  const tentacleOffsets = [-14, -8.4, -2.8, 2.8, 8.4, 14];

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      className={cn("shrink-0", className)}
      {...props}
    >
      {tentacleOffsets.map((offset) => {
        const bx = 32 + offset;
        const x1 = bx + offset * 0.6;
        const x2 = bx + offset * 1.3;
        const x3 = bx + offset * 0.5;
        return (
          <path
            key={offset}
            d={`M${bx},34 C${x1},42 ${x2},50 ${x3},56`}
            stroke="currentColor"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
        );
      })}
      <path d="M14,36 L14,28 A18,18 0 0 1 50,28 L50,36 Z" fill="currentColor" />
      {eyes && (
        <>
          <circle cx="24.5" cy="24" r="2.8" fill={eyeColor} />
          <circle cx="39.5" cy="24" r="2.8" fill={eyeColor} />
        </>
      )}
    </svg>
  );
}
