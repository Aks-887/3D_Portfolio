import type { Metadata, Viewport } from "next";
import {
  Bodoni_Moda,
  Cormorant_Garamond,
  Pinyon_Script,
  Tenor_Sans,
  Manrope,
  Caveat,
  Shippori_Mincho_B1,
  Lexend,
} from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll-provider";
import { PaletteProvider } from "@/components/providers/palette-provider";
import { VoidSessionProvider } from "@/components/providers/void-session-provider";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

const italiana = Cormorant_Garamond({
  variable: "--font-italiana",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

const pinyon = Pinyon_Script({
  variable: "--font-pinyon",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

const tenor = Tenor_Sans({
  variable: "--font-tenor",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  preload: false,
});

const shippori = Shippori_Mincho_B1({
  variable: "--font-shippori",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
  preload: false,
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Ayush Singh — Developer & Creative",
  description:
    "Two different worlds in one person: software & AI developer, and visual creator behind videography, photography & video editing.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#070709",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${bodoni.variable} ${italiana.variable} ${pinyon.variable} ${tenor.variable} ${manrope.variable} ${caveat.variable} ${shippori.variable} ${lexend.variable} antialiased`}
        suppressHydrationWarning
      >
        <PaletteProvider>
          <VoidSessionProvider>
            <SmoothScrollProvider>{children}</SmoothScrollProvider>
          </VoidSessionProvider>
        </PaletteProvider>
      </body>
    </html>
  );
}
