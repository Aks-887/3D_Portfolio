"use client";

import React from "react";
import { motion } from "framer-motion";
import { usePalette } from "@/components/providers/palette-provider";
import {
  EditorialEyebrow,
  KineticSectionHeading,
  TiltCreativeCard,
} from "./creative-effects";

export function CreativeStory() {
  const { palette } = usePalette();
  const accent = palette.lightSurfaceAccent;

  return (
    <section
      id="creative-journey"
      className="relative overflow-hidden bg-[linear-gradient(180deg,transparent_0%,rgba(236,231,221,0.74)_8%,rgba(236,231,221,0.74)_92%,transparent_100%)] py-14 sm:py-24 lg:py-36 px-[clamp(1rem,4vw,3.5rem)] text-[#141518]"
    >
      <div className="mx-auto max-w-[min(95vw,96rem)]">
        {/* WHO I AM BEHIND THE LENS — Featuring /Designer/intro.png */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 max-w-[360px] sm:max-w-[440px] lg:max-w-none mx-auto w-full">
            <TiltCreativeCard
              glowHex={accent}
              className="rounded-[1.5rem] sm:rounded-[2.25rem] border border-black/15 bg-white/90 p-2 sm:p-3 shadow-[0_32px_80px_-24px_rgba(15,17,24,0.32)] backdrop-blur-xl"
            >
              <div className="relative aspect-[16/11] sm:aspect-[4/3.6] lg:aspect-[4/4.45] max-h-[260px] sm:max-h-[360px] lg:max-h-none w-full overflow-hidden rounded-[1.15rem] sm:rounded-[1.75rem] bg-neutral-900">
                <img
                  src="/Designer/intro.png"
                  alt="Ayush Singh — Creative Director"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute inset-x-5 sm:inset-x-6 bottom-4 sm:bottom-5">
                  <p className="font-editorial text-[0.7rem] sm:text-xs uppercase tracking-[0.22em] text-white/80">
                    Jaipur, India · Visual Creator
                  </p>
                  <p className="mt-1 font-display text-2xl sm:text-3xl font-normal text-white">
                    Ayush{" "}
                    <span
                      className="font-serif-accent italic"
                      style={{ color: palette.accentHex }}
                    >
                      Singh
                    </span>
                  </p>
                </div>
              </div>
            </TiltCreativeCard>
          </div>

          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div>
              <EditorialEyebrow label="About The Creator" ruleColor={accent} />
              <KineticSectionHeading
                prefix="Introducing Myself &"
                highlight="My Vision."
                accentColor={accent}
                className="mt-3 font-display font-medium tracking-[-0.025em] text-[#111216] leading-[0.9]"
                style={{ fontSize: "clamp(2.5rem, 7.6vw, 7.8rem)" }}
              />
            </div>

            <motion.div
              initial={{ opacity: 0.2, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-[1.75rem] sm:rounded-[2rem] border border-black/15 bg-white/90 p-5 sm:p-10 shadow-md backdrop-blur-xl space-y-4 sm:space-y-5"
            >
              <p className="font-editorial text-lg sm:text-2xl font-normal leading-relaxed text-[#141518]">
                I&apos;m <strong className="font-display font-semibold">Ayush Singh</strong> — a photographer, videographer, and post-production editor based in{" "}
                <strong className="font-display font-semibold">Jaipur, India</strong>. Over the years, I&apos;ve produced{" "}
                <strong className="font-display font-semibold">tons of videos</strong>, cut{" "}
                <strong className="font-display font-semibold">tons of edits</strong>, and gone out on{" "}
                <strong className="font-display font-semibold">tons of real-world shoots</strong> across hospitality, portraits, automotive runs, concerts, and estates.
              </p>
              <p className="font-body text-sm sm:text-lg lg:text-[1.18rem] font-normal leading-relaxed text-neutral-900">
                From multi-course restaurant campaigns to high-retention motion reels and fine studio portraiture, my focus stays on expressive framing, rhythmic pacing in Premiere Pro &amp; DaVinci Resolve, and rich bespoke colour grades.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
