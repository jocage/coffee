import type { Metadata, Viewport } from "next";
import "./globals.css";
import "../tokens.css";
import "./steep.css";
import "./mobile.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://coffee-journey.example"),
  title: {
    default: "STEEP",
    template: "%s | STEEP"
  },
  description:
    "Good coffee. A brighter day. Recipes, guided brewing and your personal coffee journal.",
  openGraph: {
    title: "STEEP",
    description: "A more mindful way to brew.",
    type: "website"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#141210" }
  ]
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
