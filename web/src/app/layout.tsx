import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Forge · l'ingénieur IA qui reconstruit votre entreprise",
  description: "Forge trouve ce qui coûte, vous validez, il construit et teste l'agent IA qui le résout.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
