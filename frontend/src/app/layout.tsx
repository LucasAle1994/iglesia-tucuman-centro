import type { Metadata } from "next";
import localFont from "next/font/local";

import "./globals.css";

const adamd = localFont({
  src: "../../public/fonts/adamd.otf",
  variable: "--font-adamd",
});

export const metadata: Metadata = {
  title: "Iglesia Tucumán Centro",
  description:
    "Plataforma web de la Iglesia Tucumán Centro para eventos, actividades y experiencias interactivas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${adamd.variable} min-h-screen antialiased`}>
        {children}
      </body>
    </html>
  );
}