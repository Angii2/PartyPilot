import { Sidebar } from "@/components/dashboard/sidebar";
import { BottomNav } from "@/components/dashboard/bottom-nav";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar eventId={eventId} />
      <main className="flex-1 px-5 py-8 pb-24 sm:px-8 lg:pb-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
      <BottomNav eventId={eventId} />
    </div>
  );
}
