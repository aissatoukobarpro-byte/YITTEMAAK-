import type { Metadata } from "next";
import { Sora } from "next/font/google";
import "./globals.css";
import ClientBody from "./ClientBody";
import { ForfaitProvider } from "@/components/forfait-provider";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yittemaak — Proches malgré tout",
  description:
    "Offrez à vos parents restés au pays les soins qu'ils méritent. Visites médicales à domicile par des médecins qualifiés au Sénégal.",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={sora.variable}>
      <body suppressHydrationWarning className="antialiased">
        <ClientBody>
          <ForfaitProvider>{children}</ForfaitProvider>
        </ClientBody>
      </body>
    </html>
  );
}
