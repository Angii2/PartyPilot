import { DemoVendors } from "@/components/demo/demo-vendors";
import { DemoTypePicker, demoTypeFrom } from "@/components/demo/demo-type-picker";
import { demoEvent } from "@/lib/demo/data";
import { formatDateLong } from "@/lib/utils";

export default async function DemoVendorsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const type = demoTypeFrom((await searchParams).typ, "kindergeburtstag");
  const event = demoEvent(type);
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 lg:py-10 xl:max-w-6xl">
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Dienstleister</h1>
      <p className="mb-4 max-w-3xl text-sm text-ink/60">
        Je nach Anlass zeigt Party Pilot andere Kategorien. In der echten App kommen die Ergebnisse mit Öffnungszeiten und Bewertungen
        von Google – hier siehst du Beispiele.
      </p>
      <DemoTypePicker basePath="/demo/dienstleister" active={type} />
      <DemoVendors
        key={type}
        type={type}
        inquiry={{ eventTitle: event.title, date: formatDateLong(event.date), guests: type === "hochzeit" ? 80 : 20, location: event.location }}
      />
    </main>
  );
}
