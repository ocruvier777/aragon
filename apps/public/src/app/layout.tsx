import type { Metadata } from "next";
import { Montserrat, Inter } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aragón Logistics — Transporte de Carga ZMVM y Nacional",
  description:
    "Servicio de autotransporte federal de carga general. Flota con rastreo GPS, cobertura ZMVM y nacional. Cotización sin compromiso.",
  metadataBase: new URL("https://aragonlogistics.com"),
  openGraph: {
    title: "Aragón Logistics — Transporte de Carga ZMVM y Nacional",
    description:
      "Servicio de autotransporte federal de carga general. Flota con rastreo GPS, cobertura ZMVM y nacional.",
    images: ["/images/hero-highway.jpg"],
    locale: "es_MX",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${montserrat.variable} ${inter.variable}`}>
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
