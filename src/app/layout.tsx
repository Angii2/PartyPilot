import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, Nunito } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

// Rounded type for the "partypilot" wordmark from the logo.
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-logo",
  weight: ["800"],
});

export const metadata: Metadata = {
  applicationName: "Party Pilot",
  appleWebApp: { capable: true, title: "Party Pilot", statusBarStyle: "default" },
  title: "Party Pilot – Plan smart with Party Pilot.",
  description:
    "Party Pilot ist dein persönlicher KI-Planer für private Feiern: Kindergeburtstage, Geburtstage, Hochzeiten, Taufen und Partys – mit intelligenter Unterstützung und einem eigenen Bereich für deine Gäste.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#E1F7FD",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${fraunces.variable} ${inter.variable} ${nunito.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
