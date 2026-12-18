"use client";

import React, {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Grid, Orbit, Pause, Play, Volume2, VolumeX } from "lucide-react";
import {
  CREATIVE_VIDEOS,
  FOOD_FILTERS,
  FOOD_PHOTOS,
  type CreativePhoto,
  type FoodSubCategory,
} from "@/data/creative-archive";
import { usePalette } from "@/components/providers/palette-provider";
import {
  EditorialEyebrow,
  KineticSectionHeading,
} from "./creative-effects";

const FrameAtelierStage = dynamic(
  () => import("./frame-atelier-stage").then((m) => m.FrameAtelierStage),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger);

interface FrameAtelierProps {
  onInspectPhoto: (photo: CreativePhoto, pool: CreativePhoto[]) => void;
}

class AtelierErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function FrameAtelier({ onInspectPhoto }: FrameAtelierProps) {
  const { palette } = usePalette();
  const accent = palette.lightSurfaceAccent;

  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);
  const ringAngleRef = useRef(0);
  const draggingRef = useRef(false);
  const dragLastXRef = useRef(0);

  const foodReel = useMemo(
    () =>
      CREATIVE_VIDEOS.find((v) => v.category === "food") ?? CREATIVE_VIDEOS[0],
    []
  );
  const foodReelVideoRef = useRef<HTMLVideoElement>(null);
  const userPausedRef = useRef(false);
  const [reelPlaying, setReelPlaying] = useState(false);
  const [reelMuted, setReelMuted] = useState(true);
  const [reelErr, setReelErr] = useState(false);

  const [foodSub, setFoodSub] = useState<FoodSubCategory>("all");
  const [hoveredPhoto, setHoveredPhoto] = useState<CreativePhoto | null>(null);
  const [viewMode, setViewMode] = useState<"3d" | "grid">("grid");
  const [autoRotate, setAutoRotate] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [canvasNearViewport, setCanvasNearViewport] = useState(false);
  const [canvasInView, setCanvasInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    if (window.innerWidth >= 768) {
      setViewMode("3d");
    }
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const nearObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCanvasNearViewport(true);
          nearObs.disconnect();
        }
      },
      { rootMargin: "450px 0px" }
    );
    const activeObs = new IntersectionObserver(
      ([entry]) => setCanvasInView(entry.isIntersecting),
      { threshold: 0.02 }
    );
    nearObs.observe(el);
    activeObs.observe(el);
    return () => {
      nearObs.disconnect();
      activeObs.disconnect();
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    return () => trigger.kill();
  }, [reducedMotion]);

  // Auto-pause food reel whenever user scrolls away from Culinary Atelier
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const v = foodReelVideoRef.current;
        if (!v) return;
        if (!entry.isIntersecting) {
          if (!v.paused) {
            v.pause();
          }
          setReelPlaying(false);
        } else if (!userPausedRef.current) {
          void v
            .play()
            .then(() => setReelPlaying(true))
            .catch(() => setReelPlaying(false));
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dishes = useMemo(() => {
    if (foodSub === "all") return FOOD_PHOTOS;
    return FOOD_PHOTOS.filter((p) => p.foodGroup === foodSub);
  }, [foodSub]);

  const stepRing = (dir: -1 | 1) => {
    setAutoRotate(false);
    const step = (Math.PI * 2) / Math.max(dishes.length, 6);
    ringAngleRef.current += dir * step;
  };

  const toggleReelPlay = () => {
    const v = foodReelVideoRef.current;
    if (!v) return;
    if (v.paused) {
      userPausedRef.current = false;
      void v
        .play()
        .then(() => setReelPlaying(true))
        .catch(() => setReelPlaying(false));
    } else {
      userPausedRef.current = true;
      v.pause();
      setReelPlaying(false);
    }
  };

  const GridWall = (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {dishes.map((photo) => (
        <button
          key={photo.id}
          type="button"
          onClick={() => onInspectPhoto(photo, dishes)}
          className="group relative overflow-hidden rounded-2xl border border-black/10 bg-white/85 p-2 text-left transition-all duration-300 hover:-translate-y-1 hover:border-black/25 shadow-sm"
        >
          <div className="relative aspect-[4/4.5] w-full overflow-hidden rounded-xl bg-neutral-100">
            <img
              src={photo.displaySrc}
              alt={photo.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
            />
          </div>
          <div className="mt-2 px-1 pb-1">
            <p
              className="font-body text-[0.6rem] uppercase tracking-[0.18em] font-medium"
              style={{ color: accent }}
            >
              {photo.categoryLabel}
            </p>
            <h3 className="mt-0.5 truncate font-display text-base text-[#18171A]">
              {photo.title}
            </h3>
          </div>
        </button>
      ))}
    </div>
  );

  return (
    <section
      id="frame-atelier"
      ref={sectionRef}
      className="relative overflow-hidden bg-[linear-gradient(180deg,transparent_0%,rgba(236,232,224,0.72)_8%,rgba(236,232,224,0.72)_92%,transparent_100%)] py-14 sm:py-24 lg:py-36 px-[clamp(1rem,4vw,3.5rem)] text-[#141518]"
    >
      <div className="relative mx-auto max-w-[min(95vw,96rem)]">
        <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <EditorialEyebrow
              label="Culinary Rotunda · Food Only Exhibition"
              ruleColor={accent}
            />
            <KineticSectionHeading
              prefix="Culinary"
              highlight="Banquet."
              accentColor={accent}
              className="mt-3 font-display font-medium tracking-[-0.025em] text-[#111216] leading-[0.9]"
              style={{ fontSize: "clamp(2.5rem, 7.6vw, 7.8rem)" }}
            />
            <p className="mt-4 max-w-xl font-editorial text-lg sm:text-[1.28rem] font-normal leading-relaxed text-[#141518]">
              Elevated 3D amphitheater swirl of all{" "}
              <span className="font-medium text-[#18171A]">
                {FOOD_PHOTOS.length} food plates
              </span>{" "}
              alongside our continuously looping bistro reel while visible on screen.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FOOD_FILTERS.map((f) => {
              const active = foodSub === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFoodSub(f.id)}
                  className={`min-h-[38px] rounded-full border px-4 font-body text-xs transition-all ${
                    active
                      ? "text-white font-medium shadow-sm"
                      : "border-black/15 bg-white/80 text-neutral-600 hover:border-black/30 hover:text-[#18171A]"
                  }`}
                  style={
                    active
                      ? { backgroundColor: accent, borderColor: accent }
                      : undefined
                  }
                >
                  {f.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setViewMode((m) => (m === "3d" ? "grid" : "3d"))}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-black/15 bg-white/85 px-4 font-body text-xs text-[#18171A] hover:border-black/30 shadow-xs"
            >
              {viewMode === "3d" ? (
                <>
                  <Grid className="h-3.5 w-3.5" />
                  <span>Menu Wall</span>
                </>
              ) : (
                <>
                  <Orbit className="h-3.5 w-3.5" />
                  <span>3D Swirl</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Culinary Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-9 flex flex-col gap-3">
            {viewMode === "grid" || reducedMotion ? (
              GridWall
            ) : (
              <>
                <div
                  onPointerDown={(e) => {
                    draggingRef.current = true;
                    dragLastXRef.current = e.clientX;
                    setAutoRotate(false);
                  }}
                  onPointerMove={(e) => {
                    if (!draggingRef.current) return;
                    const dx = e.clientX - dragLastXRef.current;
                    dragLastXRef.current = e.clientX;
                    ringAngleRef.current += dx * 0.0055;
                  }}
                  onPointerUp={() => {
                    draggingRef.current = false;
                  }}
                  onPointerLeave={() => {
                    draggingRef.current = false;
                  }}
                  className="relative h-[360px] sm:h-[520px] lg:h-[620px] w-full cursor-grab active:cursor-grabbing overflow-hidden rounded-[2rem] border border-black/15 bg-[#F4F3F0]/90 backdrop-blur-md shadow-[0_32px_90px_-30px_rgba(24,23,26,0.2)] select-none"
                >
                  <AtelierErrorBoundary
                    fallback={
                      <div className="p-5 overflow-y-auto h-full">
                        {GridWall}
                      </div>
                    }
                  >
                    {canvasNearViewport ? (
                      <FrameAtelierStage
                        activeLoop={canvasInView && !tabHidden}
                        photos={dishes}
                        ringAngleRef={ringAngleRef}
                        scrollRef={scrollProgressRef}
                        autoRotate={autoRotate}
                        accentHex={palette.accentHex}
                        onHoverPhoto={setHoveredPhoto}
                        onSelectPhoto={(p) => onInspectPhoto(p, dishes)}
                      />
                    ) : null}
                  </AtelierErrorBoundary>
                </div>

                {/* Unobstructed Lower Orbit Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white/80 px-4 py-2.5 backdrop-blur-xl shadow-xs">
                  <div>
                    <p
                      className="font-body text-[0.6rem] uppercase tracking-[0.2em] font-medium"
                      style={{ color: accent }}
                    >
                      {hoveredPhoto
                        ? `${hoveredPhoto.categoryLabel} · ${hoveredPhoto.lookSpec}`
                        : `${dishes.length} Dishes in Elevated Studio Swirl`}
                    </p>
                    <p className="font-display text-base sm:text-lg text-[#18171A] leading-tight">
                      {hoveredPhoto
                        ? hoveredPhoto.title
                        : "Drag 3D stage to spin · Click any plate to inspect"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-black/10 bg-[#F8F7F4] p-1">
                    <button
                      type="button"
                      onClick={() => stepRing(-1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-sm text-[#18171A] hover:bg-black/5"
                      aria-label="Rotate food exhibition left"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoRotate((v) => !v)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 font-body text-[0.68rem] uppercase tracking-[0.14em] text-white"
                      style={{ backgroundColor: accent }}
                    >
                      {autoRotate ? (
                        <>
                          <Pause className="h-3 w-3" /> Orbiting
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" /> Orbit
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => stepRing(1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-sm text-[#18171A] hover:bg-black/5"
                      aria-label="Rotate food exhibition right"
                    >
                      →
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* RIGHT: Exclusive Continuous Looping Food Reel (auto-pauses offscreen) */}
          <aside className="lg:col-span-3 flex flex-col justify-between overflow-hidden rounded-[2rem] border border-black/10 bg-white/80 p-3.5 text-[#18171A] backdrop-blur-xl shadow-[0_24px_60px_-28px_rgba(24,23,26,0.16)]">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    reelPlaying ? "animate-pulse" : ""
                  }`}
                  style={{ backgroundColor: accent }}
                />
                <span
                  className="font-body text-[0.62rem] uppercase tracking-[0.2em] font-medium"
                  style={{ color: accent }}
                >
                  {reelPlaying ? "Playing in View" : "Paused Offscreen"}
                </span>
              </div>
              <span className="font-body text-[0.62rem] text-neutral-500 tabular-nums">
                {foodReel.durationLabel}
              </span>
            </div>

            <div className="relative flex-1 min-h-[250px] max-h-[340px] sm:max-h-none sm:min-h-[420px] w-full overflow-hidden rounded-[1.35rem] bg-black">
              {reelErr ? (
                <img
                  src={foodReel.posterImg}
                  alt={foodReel.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <video
                  ref={foodReelVideoRef}
                  src={foodReel.src}
                  poster={foodReel.posterImg}
                  loop
                  muted={reelMuted}
                  playsInline
                  preload="metadata"
                  onError={() => setReelErr(true)}
                  className="h-full w-full object-cover"
                />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/95 via-black/45 to-transparent" />

              <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                <div>
                  <p className="font-body text-[0.58rem] uppercase tracking-[0.18em] text-white/80">
                    Kookas Bistro
                  </p>
                  <p className="font-display text-base leading-tight text-white">
                    {foodReel.title}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setReelMuted((m) => !m)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/60 text-white backdrop-blur-md hover:border-white"
                    aria-label={reelMuted ? "Unmute food reel" : "Mute food reel"}
                  >
                    {reelMuted ? (
                      <VolumeX className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleReelPlay}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white shadow"
                    style={{ backgroundColor: accent }}
                    aria-label={reelPlaying ? "Pause food reel" : "Play food reel"}
                  >
                    {reelPlaying ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5 translate-x-[1px]" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <p className="mt-3 px-1 font-body text-[0.7rem] leading-relaxed text-neutral-600">
              Continuous restaurant spotlight reel paired with all {FOOD_PHOTOS.length} food plates. Pauses automatically when you scroll away.
            </p>
          </aside>
        </div>

        {/* Clickable Tasting Strip */}
        <div className="mt-5 flex items-center gap-2.5 overflow-x-auto pb-1">
          <span
            className="shrink-0 font-body text-[0.64rem] uppercase tracking-[0.2em] font-medium pr-1"
            style={{ color: accent }}
          >
            Dishes ({dishes.length}):
          </span>
          {dishes.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onInspectPhoto(p, dishes)}
              title={`${p.title} (${p.lookSpec})`}
              className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-black/15 bg-white transition-transform hover:scale-105 hover:border-black/40"
            >
              <img
                src={p.texSrc}
                alt={p.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
