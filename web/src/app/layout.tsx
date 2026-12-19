import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Boucle · l'ingénieur IA autonome de Brévane",
  description: "Un agent qui trouve les problèmes de l'entreprise, construit la solution, la teste sur l'historique et la met en production. En boucle.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
