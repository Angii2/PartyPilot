import type { OccasionArt as ArtKind } from "@/lib/events/themes";
import { OctivoMark } from "@/components/brand/octivo-mark";

/**
 * Small line illustrations per occasion for the invitation card and the
 * story intro. Decorative only (aria-hidden).
 */
export function OccasionArt({ art, className }: { art: ArtKind; className?: string }) {
  const common = { viewBox: "0 0 240 200", "aria-hidden": true as const, className, fill: "none" };

  switch (art) {
    case "balloons":
      return (
        <svg {...common} stroke="#2B1B33" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <g className="motion-safe:animate-okti-bob">
            <ellipse cx="80" cy="62" rx="30" ry="36" fill="#F59BBE" />
            <path d="M75 98l5 6 5-6z" fill="#F59BBE" />
            <path d="M80 104c-8 18 10 30 0 52" />
            <path d="M68 46c4-8 10-10 14-10" stroke="#FFFFFF" strokeWidth={4} />
          </g>
          <g className="motion-safe:animate-okti-bob [animation-delay:-1.2s]">
            <ellipse cx="134" cy="48" rx="30" ry="36" fill="#8ED3F0" />
            <path d="M129 84l5 6 5-6z" fill="#8ED3F0" />
            <path d="M134 90c10 20-8 34 0 66" />
            <path d="M122 32c4-8 10-10 14-10" stroke="#FFFFFF" strokeWidth={4} />
          </g>
          <g className="motion-safe:animate-okti-bob [animation-delay:-2.2s]">
            <ellipse cx="182" cy="80" rx="26" ry="31" fill="#F5C86B" />
            <path d="M178 111l4 5 4-5z" fill="#F5C86B" />
            <path d="M182 116c-6 14 6 22 0 40" />
          </g>
          <path d="M30 150l26-56 26 56z" fill="#B9A3F0" />
          <circle cx="56" cy="92" r="7" fill="#F5C86B" />
          <rect x="200" y="30" width="10" height="10" rx="2" fill="#5CC9A7" transform="rotate(20 205 35)" />
          <circle cx="214" cy="140" r="5" fill="#C2366D" />
        </svg>
      );
    case "night":
      return (
        <svg {...common} stroke="#E8C77A" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <g className="motion-safe:animate-okti-bob">
            <ellipse cx="96" cy="60" rx="30" ry="36" fill="rgba(232,199,122,0.15)" />
            <path d="M91 96l5 6 5-6z" />
            <path d="M96 102c-10 18 12 34 2 64" />
          </g>
          <g className="motion-safe:animate-okti-bob [animation-delay:-1.6s]">
            <ellipse cx="150" cy="72" rx="28" ry="34" fill="rgba(255,255,255,0.08)" stroke="#FFFFFF" />
            <path d="M145 106l5 6 5-6z" stroke="#FFFFFF" />
            <path d="M150 112c10 16-10 30 0 54" stroke="#FFFFFF" />
          </g>
          <path d="M200 36v20M190 46h20" className="motion-safe:animate-pulse" />
          <path d="M40 40v12M34 46h12" className="motion-safe:animate-pulse" />
          <path d="M206 120v10M201 125h10" />
          <circle cx="30" cy="120" r="2" fill="#E8C77A" />
          <circle cx="60" cy="160" r="1.6" fill="#FFFFFF" />
        </svg>
      );
    case "rings":
      return (
        <svg {...common} stroke="#3A2F2A" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="98" cy="122" r="44" />
          <circle cx="98" cy="122" r="38" strokeWidth={1} />
          <circle cx="146" cy="122" r="44" />
          <circle cx="146" cy="122" r="38" strokeWidth={1} />
          <path d="M84 70l6-10h16l6 10-14 16z" fill="#FFFDFA" />
          <path d="M84 70h28M92 70l6 16M104 70l-6 16" />
          <path d="M188 44c-10 14-10 30 0 44" />
          <path d="M188 56c-8-2-12-8-12-14 6 0 12 6 12 14zM188 72c8-2 12-8 12-14-6 0-12 6-12 14zM188 86c-7-1-11-6-11-11 5 0 10 4 11 11z" fill="#D9C7B4" />
          <path d="M50 52v10M45 57h10M206 120v8M202 124h8" />
        </svg>
      );
    case "candle":
      return (
        <svg {...common} stroke="#1F2A37" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="120" cy="62" r="34" stroke="#36607E" strokeWidth={1} strokeDasharray="3 6" />
          <path d="M120 38c10 12 12 22 0 34-12-12-10-22 0-34z" fill="#F2E3BD" className="origin-[120px_72px] motion-safe:animate-okti-wiggle" />
          <rect x="102" y="78" width="36" height="92" rx="6" fill="#FFFFFF" />
          <path d="M120 72v6M110 104h20M120 94v22" />
          <path d="M70 176h100M36 120c10-8 22-8 32 0M172 110c10-8 22-8 32 0" />
          <path d="M178 46c8-6 18-6 24 2-8 2-12 8-12 8-4-6-12-10-12-10z" fill="#FFFFFF" />
        </svg>
      );
    case "confetti":
      return (
        <svg {...common} strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 60c60 50 150 50 212 6" stroke="#FFFFFF" strokeWidth={2} />
          {[
            [44, 82, "#F5C86B"],
            [82, 98, "#F59BBE"],
            [124, 103, "#FFFFFF"],
            [166, 94, "#F5C86B"],
            [204, 76, "#F59BBE"],
          ].map(([x, y, c]) => (
            <path key={`${x}`} d={`M${x} ${y}l-8 16h16z`} fill={c as string} />
          ))}
          {[
            [40, 150, "#F5C86B", 20],
            [80, 170, "#F59BBE", -30],
            [130, 150, "#FFFFFF", 45],
            [180, 168, "#F5C86B", -15],
            [212, 140, "#F59BBE", 30],
            [100, 130, "#8ED3F0", 10],
          ].map(([x, y, c, r]) => (
            <rect key={`${x}-${y}`} x={x as number} y={y as number} width="10" height="16" rx="3" fill={c as string} transform={`rotate(${r} ${x} ${y})`} className="motion-safe:animate-okti-bob" />
          ))}
        </svg>
      );
    default:
      return (
        <div className={className} aria-hidden="true">
          <OctivoMark size={160} className="h-full w-full" />
        </div>
      );
  }
}
