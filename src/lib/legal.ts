/**
 * Details for Impressum and Datenschutzerklärung. Set them as environment
 * variables (e.g. in Vercel) - until then the pages show clearly marked
 * placeholders, so nothing invented ever goes live.
 */
const placeholder = (label: string) => `[${label} – bitte ergänzen]`;

export const LEGAL = {
  name: process.env.NEXT_PUBLIC_LEGAL_NAME || placeholder("Name bzw. Firma"),
  address: process.env.NEXT_PUBLIC_LEGAL_ADDRESS || placeholder("Anschrift"),
  email: process.env.NEXT_PUBLIC_LEGAL_EMAIL || placeholder("E-Mail-Adresse"),
  phone: process.env.NEXT_PUBLIC_LEGAL_PHONE || "",
  businessPurpose: process.env.NEXT_PUBLIC_LEGAL_PURPOSE || "Betrieb der Web-App Party Pilot zur Planung privater Feiern",
  uid: process.env.NEXT_PUBLIC_LEGAL_UID || "",
  register: process.env.NEXT_PUBLIC_LEGAL_REGISTER || "",
  authority: process.env.NEXT_PUBLIC_LEGAL_AUTHORITY || "",
  hostingRegion: process.env.NEXT_PUBLIC_LEGAL_HOSTING_REGION || placeholder("Serverstandort der Datenbank, z. B. EU (Frankfurt)"),
  lastUpdated: "16. Dezember 2026",
};

export function isPlaceholder(value: string): boolean {
  return value.startsWith("[") && value.endsWith("]");
}
