import type { ReactNode } from "react";
import { Outfit, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";

/*
 * Display / headings — Outfit
 * Geometric, confident, great weight range (100–900).
 * Used for page titles, section headers, and hero text.
 */
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

/*
 * Body / UI — Plus Jakarta Sans
 * Refined and readable with subtle warmth.
 * Used for all body copy, labels, buttons, and navigation.
 */
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

/*
 * Monospace — JetBrains Mono
 * Used for due-date timestamps, task IDs, or any code-like values.
 */
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
