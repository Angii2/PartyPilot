import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OctivoAssistantAvatar } from "@/components/brand/octivo-assistant-avatar";

export function OctivoTip({ message, href, linkLabel }: { message: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex items-center gap-3 rounded-3xl border border-octivo-100 bg-octivo-50 px-4 py-3.5">
      <OctivoAssistantAvatar size="sm" />
      <p className="flex-1 text-sm text-ink/80">
        <span className="font-medium text-octivo-700">Party Pilot: </span>
        {message}
      </p>
      {href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 text-sm font-medium text-octivo-600 hover:underline"
        >
          {linkLabel ?? "Ansehen"} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
