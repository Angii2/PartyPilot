import { OctivoLogo } from "@/components/brand/octivo-logo";
import { LegalLinks } from "./legal-links";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <OctivoLogo href="/" size="sm" />
        <article className="mt-8 rounded-3xl bg-white p-6 shadow-card sm:p-10 [&_a]:text-octivo-600 [&_a]:underline [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_li]:mt-1 [&_p]:mt-3 [&_p]:leading-relaxed [&_p]:text-ink/80 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-ink/80">
          <h1 className="font-display text-3xl font-semibold text-ink">{title}</h1>
          {children}
        </article>
        <LegalLinks className="mt-8 text-ink/50" />
      </div>
    </div>
  );
}
