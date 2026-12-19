import type { Metadata } from "next";
import { Pixelify_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-px" });
const sans = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-gr" });

export const metadata: Metadata = {
  title: "BOB · l'AI Factory qui bâtit votre entreprise",
  description: "BOB remplace le goulot des forward deployed engineers : il connecte vos outils, diagnostique l'entreprise et assemble, brique par brique, les logiciels qui la transforment.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${pixel.variable} ${sans.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
