import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Forge · l'AI Factory des dirigeants",
  description: "Forge remplace le goulot des forward deployed engineers : il connecte vos outils, diagnostique l'entreprise et assemble les logiciels qui la transforment.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
