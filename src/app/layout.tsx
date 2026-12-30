import type { Metadata } from "next";
import { Handjet, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const body = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
});

// Handjet is built from modules, and its ELSH axis changes their shape.
const handjet = Handjet({
  variable: "--font-handjet",
  subsets: ["latin"],
  axes: ["ELGR", "ELSH"],
});

export const metadata: Metadata = {
  title: "makemyqr: a QR code studio",
  description:
    "Design QR codes with 3D blocks, photo halftones, chrome, neon and custom shapes. Every design is test-scanned as you make it.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${body.variable} ${handjet.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
