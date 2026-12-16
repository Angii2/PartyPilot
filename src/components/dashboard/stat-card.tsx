import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";

export function StatCard({
  title,
  icon: Icon,
  href,
  rows,
}: {
  title: string;
  icon: LucideIcon;
  href: string;
  rows: { label: string; value: string | number }[];
}) {
  return (
    <Link href={href}>
      <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-lift">
        <div className="mb-3 flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Icon className="h-4.5 w-4.5 text-coral-500" /> {title}
          </CardTitle>
          <ArrowRight className="h-4 w-4 text-ink/30" />
        </div>
        <dl className="grid grid-cols-2 gap-y-2">
          {rows.map((row) => (
            <div key={row.label} className="min-w-0">
              <dd className="break-words font-display text-xl font-semibold text-ink">{row.value}</dd>
              <dt className="text-xs text-ink/50">{row.label}</dt>
            </div>
          ))}
        </dl>
      </Card>
    </Link>
  );
}
