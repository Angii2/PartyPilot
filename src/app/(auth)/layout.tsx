import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <Link href="/" className="mb-8 font-display text-2xl font-semibold text-ink">
        🎈 PartyPilot
      </Link>
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-card">{children}</div>
    </div>
  );
}
