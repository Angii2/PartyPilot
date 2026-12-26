import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { loginAction } from "../actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const params = await searchParams;
  return (
    <div>
      <h1 className="mb-1 font-display text-xl font-semibold text-ink">Willkommen zurück</h1>
      <p className="mb-6 text-sm text-ink/60">Melde dich an, um deine Feiern zu planen.</p>
      <AuthForm
        action={loginAction}
        submitLabel="Anmelden"
        hidden={{ redirect: params.redirect ?? "/dashboard" }}
        fields={[
          { name: "email", label: "E-Mail", type: "email", autoComplete: "email" },
          { name: "password", label: "Passwort", type: "password", autoComplete: "current-password" },
        ]}
      />
      <p className="mt-6 text-center text-sm text-ink/60">
        Noch kein Konto?{" "}
        <Link href="/register" className="font-medium text-coral-600 hover:underline">
          Jetzt registrieren
        </Link>
      </p>
    </div>
  );
}
