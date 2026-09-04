import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { registerAction } from "../actions";

export default function RegisterPage() {
  return (
    <div>
      <h1 className="mb-1 font-display text-xl font-semibold text-ink">Feier planen</h1>
      <p className="mb-6 text-sm text-ink/60">Erstelle ein kostenloses Konto und leg direkt los.</p>
      <AuthForm
        action={registerAction}
        submitLabel="Konto erstellen"
        fields={[
          { name: "full_name", label: "Dein Name", type: "text", autoComplete: "name" },
          { name: "email", label: "E-Mail", type: "email", autoComplete: "email" },
          { name: "password", label: "Passwort", type: "password", autoComplete: "new-password" },
        ]}
      />
      <p className="mt-6 text-center text-sm text-ink/60">
        Schon ein Konto?{" "}
        <Link href="/login" className="font-medium text-coral-600 hover:underline">
          Anmelden
        </Link>
      </p>
    </div>
  );
}
