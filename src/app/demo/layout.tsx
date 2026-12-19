import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DemoBar } from "@/components/demo/demo-bar";
import { isDemoEnabled } from "@/lib/demo/data";

export const metadata: Metadata = { title: "Demo – Party Pilot", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  if (!isDemoEnabled()) notFound();
  return (
    <div className="min-h-screen bg-cream">
      <DemoBar />
      {children}
    </div>
  );
}
