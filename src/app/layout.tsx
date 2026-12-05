import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import { OfflineBanner } from "@/components/layout/offline-banner";
import { themeScript } from "@/components/layout/theme-script";
import "@/styles/globals.css";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted" });
/** Monospace is for code and addresses only. */
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: { default: "Stackbase — Your knowledge. Your stack. One place.", template: "%s · Stackbase" },
  description: "A private library for the snippets, bookmarks and technical notes you collect as a developer.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2438d8" },
    { media: "(prefers-color-scheme: dark)", color: "#1f2e9e" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        {children}
        <OfflineBanner />
      </body>
    </html>
  );
}
