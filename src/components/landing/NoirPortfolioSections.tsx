"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ParticleTextHeading } from "./ParticleTextHeading";

const STACK_ROW_1 = [
  "Python",
  "Generative AI",
  "OpenCV",
  "MediaPipe",
  "Next.js 15",
  "React",
  "TypeScript",
  "Node.js",
  "MongoDB",
  "Three.js",
];

const STACK_ROW_2 = [
  "Videography",
  "Photography",
  "Video Editing",
  "Color Grading",
  "Premiere Pro",
  "DaVinci Resolve",
  "Visual Storytelling",
  "Cloud",
  "Cybersecurity",
];

const CAPABILITIES = [
  {
    num: "01",
    title: "GENERATIVE AI & COMPUTER VISION SYSTEMS",
    detail:
      "Building real-time vision pipelines with OpenCV & MediaPipe (such as Hand Gesture Math Solver) alongside practical AI applications.",
    href: "/developer",
  },
  {
    num: "02",
    title: "FULL-STACK WEB PLATFORMS (MERN & NEXT.JS)",
    detail:
      "Architecting production web apps from backend APIs and MongoDB schemas to responsive React & Next.js interfaces.",
    href: "/developer",
  },
  {
    num: "03",
    title: "PORTRAIT & EDITORIAL PHOTOGRAPHY",
    detail:
      "Composing mood-driven natural light portraits, golden-hour depth, and high-contrast visual frames.",
    href: "/creative",
  },
  {
    num: "04",
    title: "CINEMATIC VIDEO EDITING & COLOR GRADING",
    detail:
      "Cutting rhythm-driven timelines, speed ramps, sound design, and filmic LUT color grades.",
    href: "/creative",
  },
  {
    num: "05",
    title: "CLOUD, CYBERSECURITY & INTERACTIVE 3D",
    detail:
      "Combining B.Tech CSE fundamentals, 8+ Microsoft/LinkedIn certifications, and interactive WebGL experiences.",
    href: "/developer",
  },
];

export function NoirPortfolioSections({
  accentHex = "#e63946",
}: {
  accentHex?: string;
  secondaryHex?: string;
}) {
  const [activeRow, setActiveRow] = useState<number>(4);

  return (
    <div className="relative z-10 bg-transparent text-white">
      {/* ============================================================
          SECTION 2: ABOUT ME / INTRO
         ============================================================ */}
      <section
        id="about"
        className="scroll-mt-20 border-t border-white/10 py-24 sm:py-32 px-6 sm:px-12"
      >
        <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <p
              className="text-[0.65rem] uppercase tracking-[0.26em] mb-3 transition-colors duration-500"
              style={{ color: accentHex }}
            >
              About Me
            </p>
            <ParticleTextHeading
              lines={["Intro"]}
              accentHex={accentHex}
              align="left"
              fontSize="clamp(3rem, 7.5vw, 6.2rem)"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl border border-white/12 bg-[#0a0b0e]/88 p-7 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.8)]">
              <p className="text-base sm:text-xl font-light leading-relaxed text-white/88">
                I&apos;m <span className="font-medium text-white">Ayush Singh</span> —
                a B.Tech Computer Science engineer building AI systems, computer
                vision pipelines, and full-stack software, paired with a parallel
                life behind the camera in{" "}
                <span className="text-white font-normal">
                  photography, videography, and cinema-grade video editing
                </span>
                .
              </p>
              <p className="mt-4 text-sm font-light leading-relaxed text-white/55">
                Based in Jaipur, India · Internships at Prodigy InfoTech &amp; CodSoft ·
                8+ certifications across Microsoft, LinkedIn &amp; LetsUpgrade.
              </p>
            </div>
          </motion.div>
        </div>

        {/* THE STACK Ticker Strip */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-6xl mt-20 pt-10 border-t border-white/10"
        >
          <p className="text-[0.62rem] uppercase tracking-[0.26em] text-white/45 mb-6">
            The Stack
          </p>
          <div className="space-y-4 overflow-hidden">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm sm:text-base font-medium tracking-wide text-white/80">
              {STACK_ROW_1.map((item) => (
                <span
                  key={item}
                  className="transition-colors duration-200 hover:text-white"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-xs sm:text-sm tracking-wider text-white/45">
              {STACK_ROW_2.map((item) => (
                <span
                  key={item}
                  className="transition-colors duration-200 hover:text-white"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ============================================================
          SECTION 3: WHAT I CAN DO (01–05 Curl-Roll Rows)
         ============================================================ */}
      <section
        id="services"
        className="scroll-mt-20 border-t border-white/10 py-24 sm:py-32 px-6 sm:px-12"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex justify-end mb-12 sm:mb-16 text-right">
            <ParticleTextHeading
              lines={["WHAT I", "CAN DO"]}
              accentHex={accentHex}
              align="right"
              fontSize="clamp(2.4rem, 5.8vw, 4.8rem)"
            />
          </div>

          <div className="border-t border-white/15">
            {CAPABILITIES.map((cap, idx) => {
              const isActive = activeRow === idx;
              return (
                <motion.div
                  key={cap.num}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  onMouseEnter={() => setActiveRow(idx)}
                  onClick={() => setActiveRow(idx)}
                  className={`border-b border-white/15 transition-colors duration-300 cursor-pointer ${
                    isActive
                      ? "bg-[#ececec] text-black"
                      : "bg-[#090a0d]/72 text-white hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-5 sm:py-6">
                    <div className="flex items-baseline gap-6 sm:gap-12">
                      <span
                        className={`font-mono text-xs sm:text-sm tracking-widest ${
                          isActive ? "text-black/60" : "text-white/45"
                        }`}
                      >
                        {cap.num}
                      </span>
                      <h3 className="font-display text-base sm:text-xl md:text-2xl font-semibold tracking-tight uppercase">
                        {cap.title}
                      </h3>
                    </div>

                    <Link
                      href={cap.href}
                      prefetch={true}
                      aria-label={`Explore ${cap.title}`}
                      className={`shrink-0 text-lg sm:text-xl transition-transform duration-300 ${
                        isActive ? "translate-x-1 text-black" : "text-white/50"
                      }`}
                    >
                      →
                    </Link>
                  </div>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 sm:px-6 pb-5 pl-[3.25rem] sm:pl-[5.5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <p className="max-w-2xl text-xs sm:text-sm text-black/75 leading-relaxed">
                            {cap.detail}
                          </p>
                          <Link
                            href={cap.href}
                            prefetch={true}
                            className="shrink-0 text-[0.65rem] font-semibold uppercase tracking-[0.2em] hover:underline"
                            style={{
                              color:
                                accentHex.toLowerCase() === "#e5e7eb" ? "#111115" : accentHex,
                            }}
                          >
                            Enter World ↗
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
