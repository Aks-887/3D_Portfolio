"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Building2,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Film,
  Flame,
  Maximize2,
  Pause,
  Play,
  Type,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CREATIVE_VIDEOS, type CreativeVideo } from "@/data/creative-archive";
import { usePalette } from "@/components/providers/palette-provider";
import {
  EditorialEyebrow,
  KineticSectionHeading,
} from "./creative-effects";

gsap.registerPlugin(ScrollTrigger);

type ShowcaseBayId = "edu" | "vehicle" | "events" | "rooms";

interface ShowcaseBaySpec {
  id: ShowcaseBayId;
  num: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  craftNote: string;
  badgeText: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const SHOWCASE_BAYS: ShowcaseBaySpec[] = [
  {
    id: "edu",
    num: "Bay 01",
    title: "Text & Educational Reels",
    shortTitle: "Educational",
    subtitle: "Kinetic Captions · Retention Hooks",
    craftNote:
      "Rhythmic cut pacing, animated typography, torn-paper motion overlays, and high-retention storytelling.",
    badgeText: "Motion Typography",
    Icon: Type,
  },
  {
    id: "vehicle",
    num: "Bay 02",
    title: "Automotive & Night Drives",
    shortTitle: "Automotive",
    subtitle: "Highway Rolls · Speed Ramps",
    craftNote:
      "Night highway rolling frames, headlamp reflections, speed-ramped road sequences, and motorcycle POV cuts.",
    badgeText: "Automotive Cinema",
    Icon: CarFront,
  },
  {
    id: "events",
    num: "Bay 03",
    title: "Concerts, Campus & Runway",
    shortTitle: "Events & Stage",
    subtitle: "Live Pyro · Crowds · Runway",
    craftNote:
      "Music festival pyro highlights, auditorium orientations, beat-matched crowds, and editorial runway reels.",
    badgeText: "Events & Stage",
    Icon: Flame,
  },
  {
    id: "rooms",
    num: "Bay 04",
    title: "Architecture, Resorts & Landscapes",
    shortTitle: "Resorts & Spaces",
    subtitle: "Luxury Suites · 2.5K Horizons",
    craftNote:
      "Stabilized property walkthroughs, Nimbal Dhani courtyard storytelling, and 1440p twilight horizon cinema.",
    badgeText: "Spaces & Skylines",
    Icon: Building2,
  },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function matchesBay(video: CreativeVideo, bay: ShowcaseBayId): boolean {
  if (bay === "edu") return video.category === "edu";
  if (bay === "vehicle") return video.category === "vehicle";
  if (bay === "events") {
    return (
      video.category === "events" ||
      video.category === "collage" ||
      video.category === "fashion"
    );
  }
  return video.category === "rooms" || video.category === "landscape";
}

export function MotionArchive() {
  const { palette } = usePalette();
  const accent = palette.accentHex;

  const sectionRef = useRef<HTMLElement>(null);
  const reelListRef = useRef<HTMLDivElement>(null);

  const reelCatalog = useMemo(
    () => CREATIVE_VIDEOS.filter((v) => v.category !== "food"),
    []
  );

  const [activeBay, setActiveBay] = useState<ShowcaseBayId>("edu");
  const [activeVideo, setActiveVideo] = useState<CreativeVideo>(
    () => reelCatalog.find((v) => v.category === "edu") ?? reelCatalog[0]
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [rate, setRate] = useState<0.5 | 1 | 1.5>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(activeVideo.durationSec);
  const [videoErr, setVideoErr] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".motion-reveal",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  // Auto-pause active cinema video when scrolling out of #motion-archive
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const bayVideos = useMemo(
    () => reelCatalog.filter((v) => matchesBay(v, activeBay)),
    [activeBay, reelCatalog]
  );

  const currentBaySpec =
    SHOWCASE_BAYS.find((b) => b.id === activeBay) ?? SHOWCASE_BAYS[0];

  const activeIdxInBay = Math.max(
    0,
    bayVideos.findIndex((v) => v.id === activeVideo.id)
  );

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    setVideoErr(false);
    setCurrentTime(0);
    setDuration(activeVideo.durationSec);
    v.playbackRate = rate;
    if (isPlaying) {
      void v.play().catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeVideo.id]);

  // Keep selected reel visible inside the side reel selector without scrolling the whole page
  useEffect(() => {
    const container = reelListRef.current;
    if (!container) return;
    const activeBtn = container.querySelector<HTMLElement>(
      `[data-reel-id="${activeVideo.id}"]`
    );
    if (!activeBtn) return;
    const btnTop = activeBtn.offsetTop;
    const btnBottom = btnTop + activeBtn.offsetHeight;
    const viewTop = container.scrollTop;
    const viewBottom = viewTop + container.clientHeight;
    if (btnTop < viewTop) {
      container.scrollTo({ top: Math.max(0, btnTop - 8), behavior: "smooth" });
    } else if (btnBottom > viewBottom) {
      container.scrollTo({
        top: btnBottom - container.clientHeight + 8,
        behavior: "smooth",
      });
    }
  }, [activeVideo.id]);

  const switchBay = (bay: ShowcaseBayId) => {
    setActiveBay(bay);
    const firstInBay = reelCatalog.find((v) => matchesBay(v, bay));
    if (firstInBay) {
      setActiveVideo(firstInBay);
      setIsPlaying(false);
    }
  };

  const selectAndPlay = (video: CreativeVideo) => {
    if (video.id === activeVideo.id) {
      togglePlay();
      return;
    }
    setActiveVideo(video);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const stepReel = (dir: -1 | 1) => {
    const list = bayVideos.length ? bayVideos : reelCatalog;
    const idx = list.findIndex((v) => v.id === activeVideo.id);
    const next = list[(Math.max(0, idx) + dir + list.length) % list.length];
    setActiveVideo(next);
    setIsPlaying(true);
  };

  const openNativeFullscreen = () => {
    const v = videoRef.current;
    if (v?.requestFullscreen) void v.requestFullscreen();
  };

  return (
    <section
      id="motion-archive"
      ref={sectionRef}
      className="relative overflow-hidden bg-[linear-gradient(180deg,transparent_0%,rgba(14,15,20,0.78)_8%,rgba(14,15,20,0.78)_92%,transparent_100%)] py-14 sm:py-24 lg:py-32 px-[clamp(1rem,4vw,3.5rem)] text-white"
    >
      <div className="relative mx-auto max-w-[min(95vw,96rem)]">
        <div className="motion-reveal mb-6 sm:mb-9 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <EditorialEyebrow
              label={`The Motion Archive · ${reelCatalog.length} Films`}
              ruleColor={accent}
              light
            />
            <KineticSectionHeading
              prefix="Watch. Frame."
              highlight="Experience."
              accentColor={accent}
              className="mt-2.5 font-display font-medium tracking-[-0.025em] text-white leading-[0.9]"
              style={{ fontSize: "clamp(2.25rem, 6.8vw, 6.8rem)" }}
            />
            <p className="mt-3 max-w-xl font-editorial text-sm sm:text-lg font-normal leading-relaxed text-neutral-200">
              Select a bay below and pick any reel from the side queue — instant screening with zero back-and-forth scrolling.
            </p>
          </div>
        </div>

        {/* 4 Screening Bays Switcher (compact horizontal strip on mobile, 4-col grid on md+) */}
        <div className="motion-reveal mb-5 sm:mb-6 flex gap-2.5 overflow-x-auto pb-1.5 md:grid md:grid-cols-4 md:gap-3.5 md:overflow-visible md:pb-0">
          {SHOWCASE_BAYS.map((bay) => {
            const active = activeBay === bay.id;
            const Icon = bay.Icon;
            const count = reelCatalog.filter((v) => matchesBay(v, bay.id)).length;
            return (
              <button
                key={bay.id}
                type="button"
                onClick={() => switchBay(bay.id)}
                className={`group shrink-0 min-w-[165px] md:min-w-0 relative overflow-hidden rounded-2xl border p-3.5 sm:p-4 text-left backdrop-blur-xl transition-all duration-200 ${
                  active
                    ? "bg-[#1D202A] shadow-xl"
                    : "border-white/15 bg-[#161820]/80 hover:border-white/35 hover:bg-[#1B1D27]"
                }`}
                style={active ? { borderColor: accent } : undefined}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono text-[0.65rem] sm:text-xs uppercase tracking-[0.18em] font-semibold"
                    style={{ color: accent }}
                  >
                    {bay.num} · {count}
                  </span>
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                      active
                        ? "text-[#111216]"
                        : "border-white/15 bg-white/5 text-neutral-300"
                    }`}
                    style={
                      active
                        ? { backgroundColor: accent, borderColor: accent }
                        : undefined
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base sm:text-lg text-white leading-tight">
                  <span className="md:hidden">{bay.shortTitle}</span>
                  <span className="hidden md:inline">{bay.title}</span>
                </h3>
                <p className="mt-0.5 font-body text-[0.68rem] text-neutral-400 line-clamp-1">
                  {bay.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* SIDE-BY-SIDE CINEMA CONSOLE: Video Player (Left) + Reel Selections (Right) */}
        <div
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              stepReel(1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              stepReel(-1);
            }
          }}
          className="motion-reveal grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6 items-stretch outline-none"
        >
          {/* LEFT: Video Player Panel */}
          <div className="md:col-span-7 lg:col-span-8 flex flex-col overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] border border-white/15 bg-[#161820] backdrop-blur-xl shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#1B1D26] px-4 sm:px-5 py-2.5 sm:py-3">
              <div className="flex items-center gap-2 min-w-0">
                <Film className="h-4 w-4 shrink-0" style={{ color: accent }} />
                <span className="truncate font-mono text-[0.65rem] sm:text-xs uppercase tracking-[0.16em] text-white font-semibold">
                  {activeVideo.categoryLabel} · {activeVideo.resolution}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[0.65rem] sm:text-xs uppercase tracking-[0.14em] text-neutral-400 tabular-nums">
                {String(activeIdxInBay + 1).padStart(2, "0")} /{" "}
                {String(bayVideos.length).padStart(2, "0")}
              </span>
            </div>

            <div className="relative flex h-[34dvh] min-h-[210px] max-h-[310px] sm:h-[380px] sm:max-h-none md:h-[440px] lg:h-[500px] w-full items-center justify-center bg-[#0D0D10]">
              {videoErr ? (
                <img
                  src={activeVideo.posterImg}
                  alt={activeVideo.title}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <video
                  ref={videoRef}
                  key={activeVideo.src}
                  src={activeVideo.src}
                  poster={activeVideo.posterImg}
                  loop
                  muted={isMuted}
                  playsInline
                  preload="metadata"
                  onTimeUpdate={(e) =>
                    setCurrentTime(e.currentTarget.currentTime)
                  }
                  onLoadedMetadata={(e) => {
                    const d = e.currentTarget.duration;
                    if (Number.isFinite(d) && d > 0) setDuration(d);
                  }}
                  onError={() => setVideoErr(true)}
                  className="h-full w-full object-contain"
                />
              )}

              {!videoErr && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                  className={`group absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                    isPlaying
                      ? "opacity-0 hover:opacity-100"
                      : "bg-black/30 opacity-100"
                  }`}
                >
                  <span
                    className="flex h-13 w-13 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-white/40 bg-black/70 text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-110"
                    style={{ borderColor: accent }}
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5 sm:h-6 sm:w-6" />
                    ) : (
                      <Play className="h-5 w-5 sm:h-6 sm:w-6 translate-x-0.5" />
                    )}
                  </span>
                </button>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-3.5 sm:px-5 pt-8 pb-2.5 sm:pb-3.5">
                <input
                  type="range"
                  aria-label="Seek timeline"
                  min={0}
                  max={Math.max(1, duration)}
                  step={0.1}
                  value={Math.min(currentTime, Math.max(1, duration))}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setCurrentTime(next);
                    if (videoRef.current) videoRef.current.currentTime = next;
                  }}
                  className="mb-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25"
                  style={{ accentColor: accent }}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: accent }}
                      aria-label={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5 translate-x-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => stepReel(-1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white hover:border-white"
                      aria-label="Previous reel"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepReel(1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white hover:border-white"
                      aria-label="Next reel"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white hover:border-white"
                      aria-label={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted ? (
                        <VolumeX className="h-3.5 w-3.5" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <span className="ml-1 font-body text-[0.68rem] sm:text-[0.72rem] tabular-nums text-white/85">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next: 0.5 | 1 | 1.5 =
                          rate === 1 ? 1.5 : rate === 1.5 ? 0.5 : 1;
                        setRate(next);
                        if (videoRef.current) videoRef.current.playbackRate = next;
                      }}
                      className="rounded-full border border-white/20 px-2.5 py-1 font-body text-[0.65rem] tabular-nums text-white"
                    >
                      {rate}×
                    </button>
                    <button
                      type="button"
                      onClick={openNativeFullscreen}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white hover:border-white"
                      aria-label="Fullscreen"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 bg-[#1B1D26] px-4 sm:px-5 py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3">
              <span className="font-display text-base sm:text-lg text-white">
                {activeVideo.title}
              </span>
              <span className="font-body text-[0.72rem] sm:text-xs text-neutral-300 line-clamp-1">
                {activeVideo.note}
              </span>
            </div>
          </div>

          {/* RIGHT: Side-by-Side Reel Selections Queue */}
          <aside className="md:col-span-5 lg:col-span-4 flex flex-col overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 bg-white/90 text-[#18171A] backdrop-blur-xl shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)]">
            <div className="border-b border-black/10 px-4 sm:px-5 py-3 sm:py-3.5 bg-white/75">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono text-[0.65rem] uppercase tracking-[0.18em] font-semibold"
                  style={{ color: palette.lightSurfaceAccent }}
                >
                  {currentBaySpec.badgeText}
                </span>
                <span className="rounded-full bg-black/5 px-2.5 py-0.5 font-mono text-[0.62rem] font-medium text-neutral-700">
                  {bayVideos.length} Reels
                </span>
              </div>
              <h3 className="mt-1 font-display text-lg sm:text-xl text-[#18171A] leading-tight">
                {currentBaySpec.title}
              </h3>
              <p className="mt-1 font-body text-[0.72rem] text-neutral-600 line-clamp-2">
                {currentBaySpec.craftNote}
              </p>
            </div>

            {/* Scrollable Reel List right beside the player (zero page scroll needed!) */}
            <div
              ref={reelListRef}
              className="flex-1 max-h-[32dvh] sm:max-h-[360px] md:max-h-[470px] lg:max-h-[530px] overflow-y-auto p-2.5 sm:p-3 space-y-2"
            >
              {bayVideos.map((vid, idx) => {
                const active = vid.id === activeVideo.id;
                return (
                  <button
                    key={vid.id}
                    data-reel-id={vid.id}
                    type="button"
                    onClick={() => selectAndPlay(vid)}
                    className={`group w-full flex items-center gap-3 rounded-xl sm:rounded-2xl border p-2 text-left transition-all ${
                      active
                        ? "bg-white shadow-md"
                        : "border-black/10 bg-white/65 hover:border-black/30 hover:bg-white"
                    }`}
                    style={
                      active
                        ? {
                            borderColor: palette.lightSurfaceAccent,
                            boxShadow: `0 0 0 1px ${palette.lightSurfaceAccent}40`,
                          }
                        : undefined
                    }
                  >
                    <div className="relative h-14 w-22 sm:h-16 sm:w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-900">
                      <img
                        src={vid.posterImg}
                        alt={vid.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <span className="absolute right-1 bottom-1 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[0.55rem] tabular-nums text-white">
                        {vid.durationLabel}
                      </span>
                      {active && (
                        <span
                          className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full text-white shadow"
                          style={{ backgroundColor: palette.lightSurfaceAccent }}
                        >
                          {isPlaying ? (
                            <Pause className="h-2.5 w-2.5" />
                          ) : (
                            <Play className="h-2.5 w-2.5 translate-x-[0.5px]" />
                          )}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-mono text-[0.58rem] uppercase tracking-[0.14em] font-semibold"
                          style={{
                            color: active
                              ? palette.lightSurfaceAccent
                              : "#6b7280",
                          }}
                        >
                          {active
                            ? isPlaying
                              ? "● Playing"
                              : "● Selected"
                            : `Cut ${String(idx + 1).padStart(2, "0")}`}
                        </span>
                        <span className="font-mono text-[0.58rem] uppercase text-neutral-500">
                          {vid.orientation === "landscape" ? "16:9" : "9:16"}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate font-display text-sm sm:text-base text-[#18171A]">
                        {vid.title}
                      </p>
                      <p className="truncate font-body text-[0.68rem] text-neutral-500">
                        {vid.resolution} · {vid.categoryLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
