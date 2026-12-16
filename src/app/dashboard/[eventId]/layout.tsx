import { Sidebar } from "@/components/dashboard/sidebar";
import { BottomNav } from "@/components/dashboard/bottom-nav";
import { PilotChatLauncher } from "@/components/dashboard/pilot-chat-launcher";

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
      <main className="min-w-0 flex-1 px-5 py-8 pb-24 sm:px-8 lg:px-10 lg:py-10 xl:px-12">
        <div className="mx-auto w-full max-w-5xl xl:max-w-6xl 2xl:max-w-7xl">{children}</div>
      </main>
      <BottomNav eventId={eventId} />
      <PilotChatLauncher eventId={eventId} />
    </div>
  );
}
