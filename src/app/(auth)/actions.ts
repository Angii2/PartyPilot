"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface AuthFormState {
  error?: string;
  info?: string;
}

function supabaseConfigured(): boolean {
  return !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

const NOT_CONFIGURED =
  "Die Anmeldung ist auf dieser Umgebung noch nicht eingerichtet: NEXT_PUBLIC_SUPABASE_URL und NEXT_PUBLIC_SUPABASE_ANON_KEY fehlen in Vercel. Zum Ausprobieren gibt es die Demo unter /demo.";

/** Turns Supabase auth errors into messages a host can act on. */
function authMessage(error: { code?: string; message: string; status?: number }): string {
  const code = error.code ?? "";
  const msg = error.message.toLowerCase();
  if (code === "email_not_confirmed" || msg.includes("email not confirmed")) {
    return "Bitte bestätige zuerst deine E-Mail-Adresse – wir haben dir einen Link geschickt. Danach kannst du dich anmelden.";
  }
  if (code === "invalid_credentials" || msg.includes("invalid login credentials")) {
    return "E-Mail oder Passwort ist falsch.";
  }
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || error.status === 429) {
    return "Zu viele Versuche. Bitte warte kurz und versuche es dann noch einmal.";
  }
  if (code === "user_already_exists" || msg.includes("already registered")) {
    return "Für diese E-Mail existiert bereits ein Konto.";
  }
  if (code === "weak_password") return "Das Passwort ist zu schwach. Bitte wähle ein längeres Passwort.";
  if (msg.includes("fetch failed") || msg.includes("invalid api key") || error.status === 401) {
    return "Die Verbindung zur Datenbank klappt nicht. Bitte prüfe die Supabase-Zugangsdaten in Vercel.";
  }
  return `Das hat nicht geklappt (${error.message}).`;
}

export async function loginAction(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const redirectTo = String(formData.get("redirect") ?? "/dashboard");

  if (!supabaseConfigured()) return { error: NOT_CONFIGURED };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

  if (error) {
    console.error("[auth] login failed", error.code, error.status, error.message);
    return { error: authMessage(error) };
  }

  // Only allow redirects inside the app.
  redirect(redirectTo.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/dashboard");
}

export async function registerAction(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "");

  if (password.length < 8) {
    return { error: "Das Passwort muss mindestens 8 Zeichen lang sein." };
  }

  if (!supabaseConfigured()) return { error: NOT_CONFIGURED };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) {
    console.error("[auth] sign-up failed", error.code, error.status, error.message);
    return { error: authMessage(error) };
  }

  // With "Confirm email" switched on in Supabase there is no session yet:
  // tell the host to check their inbox instead of bouncing back to login.
  if (!data.session) {
    return {
      info: "Fast geschafft! Wir haben dir eine E-Mail geschickt. Klick auf den Link darin, um dein Konto zu bestätigen – danach kannst du dich anmelden.",
    };
  }

  redirect("/plan");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
