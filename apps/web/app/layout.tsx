import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Le Musée des Inventions — 2006 à 2046",
  description: "Un musée numérique pour explorer les grandes innovations de 2006 à aujourd'hui et les inventions possibles jusqu'en 2046.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "Le Musée des Inventions",
    description: "Quarante ans d'innovation, une collection vivante et un musée accessible aux intelligences artificielles.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
