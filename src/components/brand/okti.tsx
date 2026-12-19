import { cn } from "@/lib/utils";
import { BRAND } from "./octivo-mark";

type Mood = "idle" | "thinking" | "happy";

/**
 * Okti, the octopus behind the Party Pilot chatbot: a round teal head with
 * pilot goggles pushed up on the forehead, big friendly eyes, pink cheeks
 * and six curly tentacles. `thinking` makes the tentacles wiggle while an
 * answer (or a web search) is on its way.
 */
export function Okti({
  size = 48,
  mood = "idle",
  className,
}: {
  size?: number;
  mood?: Mood;
  className?: string;
}) {
  const tentacles = [
    "M20 40 C16 46 12 47 10 52 C9 55 13 56 14 53",
    "M25 42 C23 48 21 52 22 57 C23 60 27 58 25 55",
    "M30 43 C30 49 29 54 31 58",
    "M34 43 C34 49 35 54 33 58",
    "M39 42 C41 48 43 52 42 57 C41 60 37 58 39 55",
    "M44 40 C48 46 52 47 54 52 C55 55 51 56 50 53",
  ];

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 overflow-visible", mood === "idle" && "animate-okti-bob", className)}
    >
      <g
        stroke={BRAND.teal}
        strokeWidth={4.2}
        strokeLinecap="round"
        className={cn("origin-[32px_42px]", mood === "thinking" && "animate-okti-wiggle")}
      >
        {tentacles.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {/* head */}
      <path d="M12 34 C12 18 21 8 32 8 C43 8 52 18 52 34 C52 41 45 44 32 44 C19 44 12 41 12 34 Z" fill={BRAND.teal} />
      <path d="M19 18 C22 13 26 11 30 11" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2.4} strokeLinecap="round" />
      {/* pilot goggles on the forehead */}
      <path d="M13.5 22 C22 18.5 42 18.5 50.5 22" stroke={BRAND.gold} strokeWidth={3} strokeLinecap="round" />
      <circle cx="25" cy="19.5" r="4.2" fill={BRAND.sky} stroke={BRAND.gold} strokeWidth={2.2} />
      <circle cx="39" cy="19.5" r="4.2" fill={BRAND.sky} stroke={BRAND.gold} strokeWidth={2.2} />
      {/* face */}
      {mood === "happy" ? (
        <g stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round">
          <path d="M22 31 C24 28 28 28 30 31" />
          <path d="M34 31 C36 28 40 28 42 31" />
        </g>
      ) : (
        <g>
          <ellipse cx="26" cy="31" rx="4.2" ry="4.8" fill="#FFFFFF" />
          <ellipse cx="38" cy="31" rx="4.2" ry="4.8" fill="#FFFFFF" />
          <circle cx={mood === "thinking" ? 27.5 : 26.8} cy={mood === "thinking" ? 29.5 : 32} r="2.2" fill="#211B2E" />
          <circle cx={mood === "thinking" ? 39.5 : 38.8} cy={mood === "thinking" ? 29.5 : 32} r="2.2" fill="#211B2E" />
        </g>
      )}
      <ellipse cx="20.5" cy="37" rx="2.6" ry="1.6" fill={BRAND.pink} opacity={0.85} />
      <ellipse cx="43.5" cy="37" rx="2.6" ry="1.6" fill={BRAND.pink} opacity={0.85} />
      <path d="M29.5 38 C31 39.6 33 39.6 34.5 38" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  );
}
