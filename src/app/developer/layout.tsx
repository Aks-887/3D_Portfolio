import type { Metadata } from "next";
import {
  Architects_Daughter,
  Caveat,
  Gochi_Hand,
  Kalam,
  Patrick_Hand,
  Permanent_Marker,
  Shadows_Into_Light,
} from "next/font/google";
import "./developer.css";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dev-caveat",
  display: "swap",
  preload: false,
});

const kalam = Kalam({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-dev-kalam",
  display: "swap",
  preload: false,
});

const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dev-patrick",
  display: "swap",
  preload: false,
});

const permanentMarker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dev-marker",
  display: "swap",
  preload: false,
});

const architectsDaughter = Architects_Daughter({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dev-arch",
  display: "swap",
  preload: false,
});

const gochiHand = Gochi_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dev-gochi",
  display: "swap",
  preload: false,
});

const shadowsIntoLight = Shadows_Into_Light({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dev-shadows",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Ayush Singh — Developer Portfolio",
  description:
    "B.Tech Computer Science Engineering | AI, Cloud & Cybersecurity Enthusiast. Projects, internships, skills, and certifications.",
};

export default function DeveloperLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`developer-theme ${caveat.variable} ${kalam.variable} ${patrickHand.variable} ${permanentMarker.variable} ${architectsDaughter.variable} ${gochiHand.variable} ${shadowsIntoLight.variable}`}
    >
      {children}
    </div>
  );
}
