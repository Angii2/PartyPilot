import type { MetadataRoute } from "next";

/**
 * Makes Party Pilot installable ("App installieren" in Chrome/Edge on the
 * desktop, "Zum Home-Bildschirm" on phones). Opens in its own window.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Party Pilot",
    short_name: "Party Pilot",
    description: "Feiern planen mit KI – Gäste, Wunschliste, Aufgaben, Musik und Budget an einem Ort.",
    lang: "de",
    start_url: "/plan",
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    orientation: "any",
    background_color: "#FBF8F3",
    theme_color: "#E1F7FD",
    categories: ["lifestyle", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [{ name: "Neue Feier planen", url: "/plan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] }],
  };
}
