"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  STUDIO_LUTS,
  type CreativePhoto,
  type StudioLutPreset,
} from "@/data/creative-archive";

interface CreativeLightboxProps {
  photos: CreativePhoto[];
  activePhoto: CreativePhoto | null;
  activeLut: StudioLutPreset;
  accentHex: string;
  onSelectLut: (lut: StudioLutPreset) => void;
  onSelectPhoto: (photo: CreativePhoto | null) => void;
}

export function CreativeLightbox({
  photos,
  activePhoto,
  activeLut,
  accentHex,
  onSelectLut,
  onSelectPhoto,
}: CreativeLightboxProps) {
  const [splitCompare, setSplitCompare] = useState(false);
  const [splitPos, setSplitPos] = useState(50);
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const currentIdx = activePhoto
    ? photos.findIndex((p) => p.id === activePhoto.id)
    : -1;

  useEffect(() => {
    setSplitCompare(false);
    setSplitPos(50);
  }, [activePhoto?.id]);

  useEffect(() => {
    if (!activePhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSelectPhoto(null);
      if (e.key === "ArrowRight" && currentIdx >= 0) {
        onSelectPhoto(photos[(currentIdx + 1) % photos.length]);
      }
      if (e.key === "ArrowLeft" && currentIdx >= 0) {
        onSelectPhoto(photos[(currentIdx - 1 + photos.length) % photos.length]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activePhoto, currentIdx, photos, onSelectPhoto]);

  // If user enters split mode while on Natural Raw, auto-select Kodak Ember so split shows a vivid compare
  const effectiveLut =
    splitCompare && activeLut.id === "natural" ? STUDIO_LUTS[1] : activeLut;

  const updateSplitFromPointer = (clientX: number) => {
    const el = stageBoxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    setSplitPos(Math.max(5, Math.min(95, pct)));
  };

  return (
    <AnimatePresence>
      {activePhoto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => onSelectPhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-black/92 p-4 sm:p-8 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-5xl flex-col gap-4"
          >
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p
                  className="font-body text-xs uppercase tracking-[0.18em]"
                  style={{ color: accentHex }}
                >
                  {currentIdx >= 0
                    ? `${String(currentIdx + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")} · `
                    : ""}
                  {activePhoto.categoryLabel} · {activePhoto.lookSpec}
                </p>
                <h3 className="mt-0.5 font-serif-accent text-3xl sm:text-4xl font-medium text-white">
                  {activePhoto.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={activePhoto.originalSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 font-body text-xs text-white/80 hover:border-white/45 hover:text-white"
                >
                  Full-Res ↗
                </a>
                <button
                  type="button"
                  onClick={() => onSelectPhoto(null)}
                  className="min-h-[38px] rounded-full border border-white/20 px-4 py-1.5 font-body text-xs text-white/85 hover:border-white hover:text-white"
                >
                  Close (Esc)
                </button>
              </div>
            </div>

            {/* Image Display Frame with Interactive Raw-vs-Grade Split Curtain */}
            <div
              ref={stageBoxRef}
              onPointerDown={(e) => {
                if (!splitCompare) return;
                draggingRef.current = true;
                updateSplitFromPointer(e.clientX);
              }}
              onPointerMove={(e) => {
                if (!splitCompare || !draggingRef.current) return;
                updateSplitFromPointer(e.clientX);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              onPointerLeave={() => {
                draggingRef.current = false;
              }}
              className={`relative flex max-h-[50dvh] sm:max-h-[65dvh] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#09090b] p-2 select-none ${
                splitCompare ? "cursor-ew-resize" : ""
              }`}
            >
              {/* Base Graded Image */}
              <div className="relative flex items-center justify-center">
                <img
                  src={activePhoto.displaySrc}
                  alt={activePhoto.title}
                  decoding="async"
                  draggable={false}
                  className="max-h-[46dvh] sm:max-h-[61dvh] w-auto rounded-xl object-contain transition-[filter] duration-300"
                  style={{ filter: effectiveLut.cssFilter }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-xl"
                  style={{ backgroundColor: effectiveLut.tintOverlay }}
                />

                {/* Raw Unfiltered Overlay Clipped to Split Position */}
                {splitCompare && (
                  <>
                    <img
                      src={activePhoto.displaySrc}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="pointer-events-none absolute inset-0 h-full w-full rounded-xl object-contain"
                      style={{
                        clipPath: `inset(0 ${100 - splitPos}% 0 0)`,
                      }}
                    />

                    {/* Vertical Split Divider Handle */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 z-20 w-[2px] bg-white shadow-[0_0_16px_rgba(255,255,255,0.9)]"
                      style={{ left: `${splitPos}%` }}
                    >
                      <span
                        className="absolute top-1/2 -left-3.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/85 font-mono text-[0.55rem] text-white shadow-lg"
                        style={{ borderColor: accentHex }}
                      >
                        ⇄
                      </span>
                    </div>

                    {/* Split Labels */}
                    <span className="pointer-events-none absolute top-3 left-3 z-20 rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[0.54rem] uppercase tracking-[0.18em] text-white/90">
                      RAW
                    </span>
                    <span
                      className="pointer-events-none absolute top-3 right-3 z-20 rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[0.54rem] uppercase tracking-[0.18em]"
                      style={{ color: accentHex }}
                    >
                      {effectiveLut.label}
                    </span>
                  </>
                )}
              </div>
            </div>

            {splitCompare && (
              <div className="flex items-center gap-3 px-2">
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-white/55">
                  Split
                </span>
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={splitPos}
                  onChange={(e) => setSplitPos(Number(e.target.value))}
                  aria-label="Raw versus graded split position"
                  className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/15"
                  style={{ accentColor: accentHex }}
                />
              </div>
            )}

            {/* Bottom Controls: LUT Switcher + Split Compare + Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {STUDIO_LUTS.map((lut) => {
                  const isActive = lut.id === effectiveLut.id;
                  return (
                    <button
                      key={lut.id}
                      type="button"
                      onClick={() => onSelectLut(lut)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-body text-xs transition-colors ${
                        isActive
                          ? "border-white bg-white text-black font-medium"
                          : "border-white/15 bg-white/[0.04] text-white/70 hover:text-white"
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: lut.swatchGradient }}
                      />
                      <span>{lut.label}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSplitCompare((v) => !v)}
                  aria-pressed={splitCompare}
                  className={`rounded-full border px-3.5 py-1 font-body text-xs transition-colors ${
                    splitCompare
                      ? "border-white bg-white/20 text-white"
                      : "border-white/15 text-white/70 hover:border-white/40 hover:text-white"
                  }`}
                >
                  {splitCompare ? "Exit Split" : "Split Raw | LUT"}
                </button>
              </div>

              {currentIdx >= 0 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectPhoto(
                        photos[(currentIdx - 1 + photos.length) % photos.length]
                      )
                    }
                    className="min-h-[38px] rounded-full border border-white/20 px-4 py-1.5 font-body text-xs text-white/85 hover:border-white"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectPhoto(photos[(currentIdx + 1) % photos.length])
                    }
                    className="min-h-[38px] rounded-full border border-white/20 px-4 py-1.5 font-body text-xs text-white/85 hover:border-white"
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
