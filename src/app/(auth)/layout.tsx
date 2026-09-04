import { OctivoLogo } from "@/components/brand/octivo-logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <OctivoLogo href="/" size="lg" className="mb-8" />
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-card">{children}</div>
    </div>
  );
}
