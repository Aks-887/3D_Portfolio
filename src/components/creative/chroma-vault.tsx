"use client";

import React, { useMemo, useRef, useState } from "react";
import { Download, Expand, RotateCcw, Sliders, Sparkles } from "lucide-react";
import { SELF_PORTRAITS, type CreativePhoto } from "@/data/creative-archive";
import { usePalette } from "@/components/providers/palette-provider";
import {
  EditorialEyebrow,
  KineticSectionHeading,
} from "./creative-effects";

interface GradeState {
  exposure: number;
  contrast: number;
  saturate: number;
  warmth: number;
  vignette: number;
  gelHex: string;
  gelOpacity: number;
}

const RAW_GRADE: GradeState = {
  exposure: 100,
  contrast: 100,
  saturate: 100,
  warmth: 0,
  vignette: 12,
  gelHex: "transparent",
  gelOpacity: 0,
};

const VAULT_PRESETS: { name: string; grade: GradeState }[] = [
  { name: "Original RAW", grade: RAW_GRADE },
  {
    name: "Studio Amber",
    grade: {
      exposure: 103,
      contrast: 114,
      saturate: 110,
      warmth: 14,
      vignette: 26,
      gelHex: "#D97706",
      gelOpacity: 11,
    },
  },
  {
    name: "Editorial Contrast",
    grade: {
      exposure: 99,
      contrast: 118,
      saturate: 114,
      warmth: 6,
      vignette: 30,
      gelHex: "#6D28D9",
      gelOpacity: 12,
    },
  },
  {
    name: "Kodak 2383",
    grade: {
      exposure: 101,
      contrast: 118,
      saturate: 120,
      warmth: 14,
      vignette: 32,
      gelHex: "#F59E0B",
      gelOpacity: 10,
    },
  },
  {
    name: "Silver Halide",
    grade: {
      exposure: 103,
      contrast: 134,
      saturate: 0,
      warmth: 0,
      vignette: 42,
      gelHex: "transparent",
      gelOpacity: 0,
    },
  },
  {
    name: "Cool Cobalt",
    grade: {
      exposure: 101,
      contrast: 116,
      saturate: 108,
      warmth: 2,
      vignette: 28,
      gelHex: "#0284C7",
      gelOpacity: 13,
    },
  },
];

const GEL_SWATCHES = [
  { label: "None", hex: "transparent" },
  { label: "Cobalt", hex: "#0284C7" },
  { label: "Warm Amber", hex: "#D97706" },
  { label: "Deep Violet", hex: "#6D28D9" },
  { label: "Emerald", hex: "#059669" },
  { label: "Teal", hex: "#0E7490" },
];

interface ChromaVaultProps {
  onInspectPhoto: (photo: CreativePhoto, pool: CreativePhoto[]) => void;
}

export function ChromaVault({ onInspectPhoto }: ChromaVaultProps) {
  const { palette } = usePalette();
  const accent = palette.accentHex;

  const [selectedIdx, setSelectedIdx] = useState(0);
  const activePortrait = SELF_PORTRAITS[selectedIdx] ?? SELF_PORTRAITS[0];

  const [grade, setGrade] = useState<GradeState>(VAULT_PRESETS[1].grade);
  const [activePreset, setActivePreset] = useState<string>("Studio Amber");
  const [splitCompare, setSplitCompare] = useState(true);
  const [splitPos, setSplitPos] = useState(50);
  const [exporting, setExporting] = useState(false);
  const [mobileTab, setMobileTab] = useState<"presets" | "adjust" | "gels">("presets");

  const stageRef = useRef<HTMLDivElement>(null);
  const draggingSplitRef = useRef(false);

  const cssFilter = useMemo(
    () =>
      `brightness(${grade.exposure}%) contrast(${grade.contrast}%) saturate(${grade.saturate}%) sepia(${grade.warmth}%)`,
    [grade]
  );

  const applyPreset = (p: (typeof VAULT_PRESETS)[number]) => {
    setActivePreset(p.name);
    setGrade(p.grade);
  };

  const updateField = <K extends keyof GradeState>(
    key: K,
    val: GradeState[K]
  ) => {
    setActivePreset("Custom Grade");
    setGrade((prev) => ({ ...prev, [key]: val }));
  };

  const downloadGraded = () => {
    setExporting(true);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setExporting(false);
        return;
      }
      ctx.filter = cssFilter;
      ctx.drawImage(img, 0, 0);
      if (grade.gelHex !== "transparent" && grade.gelOpacity > 0) {
        ctx.filter = "none";
        ctx.globalAlpha = grade.gelOpacity / 100;
        ctx.fillStyle = grade.gelHex;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.download = `${activePortrait.slug}-chroma-vault.png`;
          a.href = url;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
        setExporting(false);
      }, "image/png");
    };
    img.onerror = () => setExporting(false);
    img.src = activePortrait.displaySrc;
  };

  const updateSplitFromClientX = (clientX: number) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPos(Math.min(95, Math.max(5, pct)));
  };

  return (
    <section
      id="chroma-vault"
      className="relative overflow-x-clip bg-[linear-gradient(180deg,transparent_0%,rgba(12,13,18,0.72)_8%,rgba(12,13,18,0.72)_92%,transparent_100%)] py-14 sm:py-24 lg:py-36 px-[clamp(1rem,4vw,3.5rem)] text-white"
    >
      <div className="relative mx-auto max-w-[min(95vw,96rem)]">
        {/* Mobile-only compact heading above sticky portrait so controls & image stay together */}
        <div className="mb-4 lg:hidden">
          <EditorialEyebrow
            label="Chroma Vault · Portrait Lab"
            ruleColor={accent}
            light
          />
          <KineticSectionHeading
            prefix="Edit. Enhance."
            highlight="Express."
            accentColor={accent}
            className="mt-2 font-display font-medium tracking-[-0.025em] text-white leading-[0.92]"
            style={{ fontSize: "clamp(2rem, 8vw, 3.8rem)" }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-14 items-start lg:items-center">
          {/* LEFT: Compact Sticky Preview on Mobile/Tablet, Full Portrait Viewport on Desktop */}
          <div className="lg:col-span-5 sticky top-[6.5rem] sm:top-[7.1rem] z-20 lg:static flex flex-col items-center bg-[#0c0d12]/92 backdrop-blur-md py-2 -mx-2 px-2 rounded-2xl lg:bg-transparent lg:backdrop-blur-none lg:p-0 lg:m-0">
            <div
              ref={stageRef}
              onPointerDown={(e) => {
                if (!splitCompare) return;
                draggingSplitRef.current = true;
                updateSplitFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (draggingSplitRef.current && splitCompare) {
                  updateSplitFromClientX(e.clientX);
                }
              }}
              onPointerUp={() => {
                draggingSplitRef.current = false;
              }}
              onPointerLeave={() => {
                draggingSplitRef.current = false;
              }}
              className="relative h-[32dvh] min-h-[205px] max-h-[275px] sm:h-[38dvh] sm:max-h-[340px] lg:h-auto lg:max-h-none lg:aspect-[4/4.85] w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[490px] overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] border border-white/20 bg-black shadow-[0_24px_70px_-18px_rgba(0,0,0,0.9)] select-none touch-pan-y"
              style={{ cursor: splitCompare ? "ew-resize" : "pointer" }}
            >
              <img
                src={activePortrait.displaySrc}
                alt={activePortrait.title}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-[50%_18%]"
                style={{ filter: cssFilter }}
              />

              {grade.gelHex !== "transparent" && grade.gelOpacity > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 mix-blend-color"
                  style={{
                    backgroundColor: grade.gelHex,
                    opacity: grade.gelOpacity / 100,
                  }}
                />
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle, transparent 50%, rgba(10,10,14,${
                    grade.vignette / 100
                  }) 100%)`,
                }}
              />

              {splitCompare && (
                <>
                  <div
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                  >
                    <img
                      src={activePortrait.displaySrc}
                      alt=""
                      className="h-full w-full object-cover object-[50%_18%]"
                    />
                  </div>
                  <div
                    className="pointer-events-none absolute inset-y-0 z-20 w-[1.5px] bg-white shadow"
                    style={{ left: `${splitPos}%` }}
                  >
                    <div
                      className="absolute left-1/2 top-1/2 flex h-8 w-8 sm:h-10 sm:w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border bg-[#111216] text-xs text-white shadow-lg"
                      style={{ borderColor: accent }}
                    >
                      ↔
                    </div>
                  </div>
                  <div className="pointer-events-none absolute top-2.5 sm:top-4 left-3 right-3 sm:left-4 sm:right-4 z-20 flex items-center justify-between">
                    <span className="rounded-full border border-white/30 bg-black/75 px-2.5 sm:px-3.5 py-0.5 sm:py-1 font-mono text-[0.62rem] sm:text-xs uppercase tracking-[0.14em] text-white backdrop-blur-md">
                      RAW
                    </span>
                    <span
                      className="rounded-full border px-2.5 sm:px-3.5 py-0.5 sm:py-1 font-mono text-[0.62rem] sm:text-xs uppercase tracking-[0.14em] text-white backdrop-blur-md"
                      style={{
                        backgroundColor: "rgba(17,18,22,0.8)",
                        borderColor: accent,
                      }}
                    >
                      {activePreset}
                    </span>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspectPhoto(activePortrait, SELF_PORTRAITS);
                }}
                className="absolute bottom-2.5 sm:bottom-4 left-2.5 right-2.5 sm:left-4 sm:right-4 z-30 flex items-center justify-between gap-2 rounded-xl sm:rounded-2xl border border-white/25 bg-black/80 px-3 py-2 sm:px-4 sm:py-3 text-left text-white backdrop-blur-md transition-colors hover:border-white/50 shadow-lg"
              >
                <div className="min-w-0">
                  <p
                    className="truncate font-mono text-[0.62rem] sm:text-xs uppercase tracking-[0.14em] font-semibold"
                    style={{ color: accent }}
                  >
                    {selectedIdx + 1} / {SELF_PORTRAITS.length} ·{" "}
                    {activePortrait.lookSpec}
                  </p>
                  <p className="truncate font-display text-sm sm:text-lg text-white">
                    {activePortrait.title}
                  </p>
                </div>
                <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-white/25 text-white">
                  <Expand className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
              </button>
            </div>

            {splitCompare && (
              <div className="mt-2 flex w-full max-w-[340px] sm:max-w-[440px] lg:hidden items-center gap-2.5 px-1">
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-neutral-400">
                  RAW
                </span>
                <input
                  type="range"
                  aria-label="Compare RAW vs graded split"
                  min={5}
                  max={95}
                  value={splitPos}
                  onChange={(e) => setSplitPos(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/20"
                  style={{ accentColor: accent }}
                />
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-neutral-400">
                  Grade
                </span>
              </div>
            )}
          </div>

          {/* RIGHT: Streamlined Single-Panel Darkroom Lab */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-7">
            <div className="hidden lg:block">
              <EditorialEyebrow
                label="The Creative Machine · Self Portraits Only"
                ruleColor={accent}
                light
              />
              <KineticSectionHeading
                prefix="Edit. Enhance."
                highlight="Express."
                accentColor={accent}
                className="mt-3 font-display font-medium tracking-[-0.025em] text-white leading-[0.9]"
                style={{ fontSize: "clamp(2.5rem, 7.6vw, 7.8rem)" }}
              />
              <p className="mt-4 max-w-xl font-editorial text-lg sm:text-[1.28rem] font-normal leading-relaxed text-neutral-100">
                Select any of my {SELF_PORTRAITS.length} portraits, apply bespoke studio lighting gels or presets, and scrub RAW against your custom colour grade.
              </p>
            </div>

            <div>
              <p
                className="mb-2 font-mono text-[0.68rem] sm:text-xs uppercase tracking-[0.18em] font-semibold"
                style={{ color: accent }}
              >
                1 · Choose Portrait ({SELF_PORTRAITS.length} Frames)
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1.5 sm:grid sm:grid-cols-7 sm:gap-2.5 sm:overflow-visible sm:pb-0">
                {SELF_PORTRAITS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`w-14 shrink-0 sm:w-auto aspect-[3/4] overflow-hidden rounded-xl border transition-all ${
                      idx === selectedIdx
                        ? "scale-[1.03] shadow-lg"
                        : "border-white/20 opacity-65 hover:opacity-100"
                    }`}
                    style={
                      idx === selectedIdx
                        ? {
                            borderColor: accent,
                            boxShadow: `0 0 0 2px ${accent}55`,
                          }
                        : undefined
                    }
                    title={p.title}
                  >
                    <img
                      src={p.texSrc}
                      alt={p.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-[50%_18%]"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl sm:rounded-3xl border border-white/15 bg-[#181A22]/92 p-4 sm:p-7 space-y-4 sm:space-y-6 backdrop-blur-xl">
              {/* Mobile Quick Tabs so every customization tool stays reachable right under the sticky photo */}
              <div className="flex sm:hidden items-center gap-1.5 rounded-full border border-white/15 bg-black/40 p-1">
                {(
                  [
                    { id: "presets", label: "Presets" },
                    { id: "adjust", label: "Adjust" },
                    { id: "gels", label: "Studio Gels" },
                  ] as const
                ).map((tab) => {
                  const active = mobileTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMobileTab(tab.id)}
                      className={`flex-1 min-h-[38px] rounded-full font-body text-xs font-medium transition-colors ${
                        active ? "text-[#111216] font-semibold" : "text-neutral-300"
                      }`}
                      style={active ? { backgroundColor: accent } : undefined}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className={mobileTab === "presets" ? "block" : "hidden sm:block"}>
                <div className="mb-2.5 sm:mb-3 flex items-center justify-between">
                  <span
                    className="font-mono text-[0.68rem] sm:text-xs uppercase tracking-[0.18em] font-semibold"
                    style={{ color: accent }}
                  >
                    2 · Colour Grade Presets
                  </span>
                  <button
                    type="button"
                    onClick={() => applyPreset(VAULT_PRESETS[0])}
                    className="inline-flex min-h-[32px] items-center gap-1 font-body text-xs text-neutral-300 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset RAW
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {VAULT_PRESETS.map((p) => {
                    const active = activePreset === p.name;
                    return (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => applyPreset(p)}
                        className={`min-h-[38px] rounded-full border px-3.5 sm:px-4 py-1.5 font-body text-xs sm:text-sm transition-all ${
                          active
                            ? "text-[#111216] font-semibold shadow-sm"
                            : "border-white/20 text-neutral-300 hover:border-white/50 hover:text-white"
                        }`}
                        style={
                          active
                            ? { backgroundColor: accent, borderColor: accent }
                            : undefined
                        }
                      >
                        {p.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className={`${
                  mobileTab === "adjust" ? "grid" : "hidden sm:grid"
                } grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 sm:gap-y-4`}
              >
                {[
                  { key: "exposure" as const, label: "Exposure", min: 75, max: 130 },
                  { key: "contrast" as const, label: "Contrast", min: 80, max: 145 },
                  { key: "saturate" as const, label: "Saturation", min: 0, max: 165 },
                  { key: "warmth" as const, label: "Warmth", min: 0, max: 40 },
                ].map((s) => (
                  <div key={s.key}>
                    <div className="mb-1.5 flex justify-between font-body text-xs sm:text-sm">
                      <span className="text-neutral-300">{s.label}</span>
                      <span className="tabular-nums text-white font-semibold">
                        {grade[s.key]}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={s.min}
                      max={s.max}
                      value={grade[s.key]}
                      onChange={(e) => updateField(s.key, Number(e.target.value))}
                      className="h-2.5 sm:h-2 w-full cursor-pointer appearance-none rounded-full bg-white/20"
                      style={{ accentColor: accent }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-t border-white/15 pt-4 sm:pt-5">
                <div
                  className={`${
                    mobileTab === "gels" ? "flex" : "hidden sm:flex"
                  } flex-wrap items-center gap-2.5`}
                >
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-400 mr-1">
                    Studio Gel:
                  </span>
                  {GEL_SWATCHES.map((g) => (
                    <button
                      key={g.label}
                      type="button"
                      onClick={() => {
                        updateField("gelHex", g.hex);
                        updateField(
                          "gelOpacity",
                          g.hex === "transparent" ? 0 : 14
                        );
                      }}
                      title={g.label}
                      aria-label={`Studio gel ${g.label}`}
                      className={`h-8 w-8 sm:h-7 sm:w-7 rounded-full border transition-transform ${
                        grade.gelHex === g.hex
                          ? "scale-110 border-white shadow-sm"
                          : "border-white/30"
                      }`}
                      style={{
                        background:
                          g.hex === "transparent"
                            ? "linear-gradient(135deg, #27272A, #52525B)"
                            : g.hex,
                        boxShadow:
                          grade.gelHex === g.hex
                            ? `0 0 0 2px ${accent}`
                            : undefined,
                      }}
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setSplitCompare((v) => !v)}
                    className={`min-h-[40px] rounded-full border px-3.5 sm:px-4 py-1.5 font-body text-xs sm:text-sm transition-colors ${
                      splitCompare
                        ? "bg-white/10 text-white font-medium"
                        : "border-white/20 text-neutral-400"
                    }`}
                    style={
                      splitCompare ? { borderColor: accent } : undefined
                    }
                  >
                    <Sparkles className="inline h-3.5 w-3.5 mr-1.5" />
                    {splitCompare ? "Split On" : "Split Off"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setMobileTab("adjust")}
                    className="sm:hidden min-h-[40px] inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-body text-xs text-neutral-200"
                  >
                    <Sliders className="h-3.5 w-3.5" style={{ color: accent }} />
                    Tune
                  </button>

                  <button
                    type="button"
                    onClick={downloadGraded}
                    disabled={exporting}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 sm:px-5 py-2 font-body text-xs sm:text-sm font-semibold text-[#111216] transition-opacity hover:opacity-90 shadow-sm"
                    style={{ backgroundColor: accent }}
                  >
                    <Download className="h-4 w-4" />
                    <span>{exporting ? "Saving..." : "Download"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
