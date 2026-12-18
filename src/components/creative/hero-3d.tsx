"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RotateCw, ZoomIn } from "lucide-react";
import { SELF_PORTRAITS, type CreativePhoto } from "@/data/creative-archive";
import { usePalette } from "@/components/providers/palette-provider";
import { useSmoothScroll } from "@/components/providers/smooth-scroll-provider";
import { EditorialEyebrow, KineticHeadline } from "./creative-effects";

interface CreativeHero3DProps {
  ready: boolean;
  onInspectPhoto: (photo: CreativePhoto, pool: CreativePhoto[]) => void;
  show3DLens?: boolean;
  onToggle3DLens?: () => void;
}

const FOCAL_STOPS: { mm: 18 | 35 | 70 | 125; tag: string }[] = [
  { mm: 18, tag: "Ultra Wide" },
  { mm: 35, tag: "Wide" },
  { mm: 70, tag: "Mid" },
  { mm: 125, tag: "Tele" },
];

export function CreativeHero3D({
  ready,
  onInspectPhoto,
  show3DLens = true,
  onToggle3DLens,
}: CreativeHero3DProps) {
  const { palette } = usePalette();
  const { scrollTo } = useSmoothScroll();
  const fourPortraits = useMemo(() => SELF_PORTRAITS.slice(0, 4), []);
  const [activeZoom, setActiveZoom] = useState<18 | 35 | 70 | 125>(70);

  const selectZoom = (mm: 18 | 35 | 70 | 125) => {
    setActiveZoom(mm);
    window.dispatchEvent(new CustomEvent("creative-lens-zoom", { detail: mm }));
  };

  return (
    <section
      id="studio-top"
      className="relative flex min-h-[100dvh] w-full items-center overflow-hidden pt-20 pb-14 sm:pt-28 sm:pb-16 px-[clamp(1rem,4vw,3.5rem)] text-white select-none md:cursor-grab md:active:cursor-grabbing"
    >
      {/* Subtle left readability shade leaving open space crystal bright behind the exploded 3D lens */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[56%] bg-gradient-to-r from-[#0E1015]/78 via-[#0E1015]/38 to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[min(95vw,96rem)] flex-col justify-between gap-10">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={ready ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
            transition={{ duration: 0.6 }}
          >
            <EditorialEyebrow
              label="Creative Portfolio"
              ruleColor={palette.accentHex}
              light
            />
          </motion.div>

          <h1
            className="mt-4 sm:mt-5 font-display font-normal tracking-[-0.025em] text-[#FAF7F2] leading-[0.87] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
            style={{ fontSize: "clamp(3.15rem, 9.2vw, 9.4rem)" }}
          >
            {ready ? (
              <KineticHeadline
                lines={[
                  { text: "Capture." },
                  { text: "Create." },
                  { text: "Inspire.", accent: true },
                ]}
                accentColor={palette.accentHex}
                delayBase={0.05}
              />
            ) : (
              <>
                <span className="block opacity-0">Capture.</span>
                <span className="block opacity-0">Create.</span>
                <span className="block opacity-0">Inspire.</span>
              </>
            )}
          </h1>

          <p className="mt-3 sm:mt-6 max-w-xl font-editorial text-sm sm:text-[1.3rem] font-normal leading-relaxed text-[#F5EFE6]">
            A journey through my lens, my edits and my vision.{" "}
            <span className="hidden md:inline">
              Drag anywhere open to rotate the exploded 800mm lens 360°, zoom between focal lengths, and scroll to assemble.
            </span>
            <span className="md:hidden">
              Curated portrait darkroom, culinary banquet, and side-by-side cinema reels.
            </span>
          </p>

          <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => scrollTo("#creative-journey", { duration: 1.05 })}
              className="group inline-flex min-h-[46px] sm:min-h-[54px] items-center gap-3 rounded-full border border-white/30 bg-white/95 py-2 pl-5 pr-2.5 sm:py-2.5 sm:pl-7 sm:pr-3 font-editorial text-xs sm:text-base font-medium uppercase tracking-[0.14em] text-[#111216] shadow-xl transition-all hover:bg-white"
            >
              <span>Explore Universe</span>
              <span
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-sm sm:text-base text-white transition-transform group-hover:translate-x-0.5"
                style={{ backgroundColor: palette.accentHex }}
              >
                →
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollTo("#chroma-vault", { duration: 1.05 })}
              className="inline-flex min-h-[46px] sm:min-h-[54px] items-center gap-2 rounded-full border border-white/30 bg-black/45 px-5 sm:px-6 font-editorial text-xs sm:text-base font-medium uppercase tracking-[0.14em] text-white backdrop-blur-md transition-colors hover:border-white hover:bg-black/70"
            >
              Chroma Vault ↗
            </button>
          </div>

          {/* 4 Matched Portraits Floating Shelf */}
          <div className="mt-6 sm:mt-10 flex items-center gap-2.5 sm:gap-4">
            {fourPortraits.map((p, idx) => (
              <motion.button
                key={p.id}
                type="button"
                onClick={() => onInspectPhoto(p, SELF_PORTRAITS)}
                title={`${p.title} (${p.lookSpec})`}
                animate={{ y: [0, idx % 2 === 0 ? -4 : 4, 0] }}
                transition={{
                  duration: 4.5 + idx * 0.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="group relative h-16 w-12 sm:h-24 sm:w-18 overflow-hidden rounded-xl border border-white/35 bg-black/50 p-0.5 shadow-lg transition-colors duration-300 hover:border-white"
              >
                <img
                  src={p.texSrc}
                  alt={p.title}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full rounded-[9px] object-cover object-[50%_18%] transition-transform duration-500 group-hover:scale-105"
                />
              </motion.button>
            ))}
            <div className="ml-1 hidden sm:block">
              <p
                className="font-editorial text-xs sm:text-sm uppercase tracking-[0.2em]"
                style={{ color: palette.accentHex }}
              >
                Self Portrait Series
              </p>
              <p className="font-body text-sm sm:text-base text-white/85">
                Click any frame to inspect fullscreen
              </p>
            </div>
          </div>
        </div>

        {/* Bottom HUD: Assembly Progress + Interactive 35mm / 70mm / 125mm Focal Length Zoom Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2.5">
            {onToggle3DLens && (
              <button
                type="button"
                onClick={onToggle3DLens}
                aria-pressed={show3DLens}
                className="md:hidden inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/25 bg-black/65 px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-white backdrop-blur-xl"
                style={show3DLens ? { borderColor: palette.accentHex } : undefined}
              >
                <RotateCw className="h-3.5 w-3.5" style={{ color: palette.accentHex }} />
                <span>{show3DLens ? "Hide 3D Lens" : "Load 3D Lens"}</span>
              </button>
            )}

            <div className={`${show3DLens ? "inline-flex" : "hidden md:inline-flex"} flex-wrap items-center gap-3 rounded-full border border-white/25 bg-black/60 px-4 py-2 backdrop-blur-xl`}>
              <RotateCw
                className="h-4 w-4 shrink-0"
                style={{ color: palette.accentHex }}
              />
              <span
                id="lens-join-readout"
                className="font-mono text-[0.68rem] sm:text-[0.8rem] uppercase tracking-[0.14em] text-white tabular-nums"
              >
                00% JOINED · SCROLL TO ASSEMBLE
              </span>
              <span className="h-1.5 w-20 sm:w-32 overflow-hidden rounded-full bg-white/15">
                <span
                  id="lens-join-bar"
                  className="block h-full w-full origin-left scale-x-[0.05] rounded-full"
                  style={{ backgroundColor: palette.accentHex }}
                />
              </span>
            </div>
          </div>

          <div
            role="group"
            aria-label="Lens focal zoom controls"
            className={`${show3DLens ? "inline-flex" : "hidden md:inline-flex"} flex-wrap items-center gap-1 sm:gap-1.5 rounded-full border border-white/25 bg-black/65 p-1 sm:p-1.5 backdrop-blur-xl shadow-lg`}
          >
            <span className="inline-flex items-center gap-1.5 px-2 sm:px-3 font-editorial text-[0.7rem] sm:text-xs uppercase tracking-[0.14em] text-white/80">
              <ZoomIn className="h-3.5 w-3.5" style={{ color: palette.accentHex }} />
              Zoom
            </span>
            {FOCAL_STOPS.map((stop) => {
              const active = activeZoom === stop.mm;
              return (
                <button
                  key={stop.mm}
                  type="button"
                  onClick={() => selectZoom(stop.mm)}
                  aria-pressed={active}
                  className={`rounded-full px-2.5 sm:px-3.5 py-1.5 font-mono text-[0.7rem] sm:text-sm font-semibold transition-all ${
                    active
                      ? "text-[#111216] shadow-sm"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                  style={
                    active ? { backgroundColor: palette.accentHex } : undefined
                  }
                >
                  {stop.mm}mm
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
