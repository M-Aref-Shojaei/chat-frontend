import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Golden Chat",
  description: "Real-time chat powered by FastAPI and Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased font-sans text-amber-50 selection:bg-amber-400/30 selection:text-amber-950 bg-gradient-to-br from-[#0b0d12] via-[#0e111a] to-[#0b0d12]`}
      >
        {children}
      </body>
    </html>
  );
}
