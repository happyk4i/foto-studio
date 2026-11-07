import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "./providers";

// Self-hosted variable fonts (latin subset) pulled from Google Fonts —
// keeps the build offline-safe instead of fetching at compile time.
const manrope = localFont({
  src: "./fonts/manrope-latin.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
});

const fraunces = localFont({
  src: "./fonts/fraunces-latin.woff2",
  weight: "100 900",
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Studioin — Booking studio foto tanpa ribet",
  description:
    "Temukan studio foto untuk prewedding, wisuda, keluarga, dan produk. Bandingkan paket, cek jadwal, dan booking dalam satu alur.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={cn(manrope.variable, fraunces.variable, "font-sans")}>
      <body className="font-sans bg-background text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
