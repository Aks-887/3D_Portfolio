"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { OTHER_PHOTOS, type CreativePhoto } from "@/data/creative-archive";
import { usePalette } from "@/components/providers/palette-provider";
import {
  EditorialEyebrow,
  KineticSectionHeading,
} from "./creative-effects";

interface HorizonSliderProps {
  onInspectPhoto: (photo: CreativePhoto, pool: CreativePhoto[]) => void;
}

function wrappedDelta(index: number, phase: number, total: number): number {
  let d = (index - phase) % total;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

/**
 * Interactive 3D Looping Filmstrip Perspective Deck (adapted directly from ThreeUI's Filmstrip physics)
 * populated exclusively with Ayush's 7 Still Horizons photographs (Travel, Heritage, Fashion & Vehicle).
 */
export function HorizonSlider({ onInspectPhoto }: HorizonSliderProps) {
  const { palette } = usePalette();
  const stills = OTHER_PHOTOS;
  const count = stills.length;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const inViewRef = useRef(false);

  const animRef = useRef({
    phase: 0,
    base: 0,
    target: 0,
    pointerX: 0,
    pointerY: 0,
    active: false,
    lastInput: 0,
    prevTime: 0,
  });

  const moveTo = useCallback(
    (index: number) => {
      const s = animRef.current;
      const current = ((Math.round(s.phase) % count) + count) % count;
      let delta = index - current;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      s.base += delta;
      s.target = s.base;
      s.active = false;
      s.lastInput = performance.now();
    },
    [count]
  );

  const stepDeck = useCallback(
    (dir: -1 | 1) => {
      const s = animRef.current;
      s.base += dir;
      s.target = s.base;
      s.active = false;
      s.lastInput = performance.now();
    },
    []
  );

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = animRef.current;
    s.lastInput = performance.now();
    s.prevTime = performance.now();

    let rafId = 0;

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!inViewRef.current || document.hidden) return;
      const dt = Math.min(32, now - s.prevTime);
      s.prevTime = now;
      const ease = reduced ? 1 : 1 - Math.pow(0.001, dt / 1000);

      if (!s.active && now - s.lastInput > 3200) {
        const idle = now - s.lastInput - 3200;
        s.target = s.base + Math.sin(idle * 0.00042) * 1.9;
      }

      s.phase += (s.target - s.phase) * ease;
      const w = stageRef.current?.clientWidth || 1000;
      const h = stageRef.current?.clientHeight || 520;
      const compact = w < 650;
      const hSpacing = Math.min(182, Math.max(118, w * 0.14));
      const vSpacing = Math.min(115, Math.max(82, h * 0.13));

      const nextActive = ((Math.round(s.phase) % count) + count) % count;
      setActiveIndex((prev) => (prev !== nextActive ? nextActive : prev));

      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const delta = wrappedDelta(idx, s.phase, count);
        const dist = Math.abs(delta);
        const focus = Math.exp(-dist * dist * 1.25);
        const side = Math.max(0, 1 - dist / 4.2);
        const dir = Math.sign(delta);

        const x = compact
          ? delta * 26 + Math.sin(delta * 0.9) * 24
          : delta * hSpacing;
        const y = compact
          ? delta * vSpacing
          : dist * 8 + s.pointerY * focus * 10;
        const z = focus * 140 - dist * 145;
        const scale = 0.56 + side * 0.16 + focus * 0.5;
        const rx = compact ? delta * 2 : -s.pointerY * focus * 3.5;
        const ry = compact
          ? -delta * 5
          : -dir * (dist > 0.2 ? 14 + Math.min(dist, 3) * 5 : 0) +
            s.pointerX * focus * 3;
        const rz = compact ? delta * -1.3 : delta * 0.7;

        card.style.zIndex = String(Math.round(1000 - dist * 100));
        card.style.opacity = String(Math.max(0.16, side * 0.78 + focus * 0.22));
        card.style.filter = `blur(${Math.max(0, dist - 1.5) * 0.35}px)`;
        card.style.transform = [
          "translate(-50%, -50%)",
          `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px)`,
          `rotateX(${rx.toFixed(2)}deg)`,
          `rotateY(${ry.toFixed(2)}deg)`,
          `rotateZ(${rz.toFixed(2)}deg)`,
          `scale(${scale.toFixed(4)})`,
        ].join(" ");
      });

      if (inViewRef.current && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const startLoop = () => {
      if (!rafId && inViewRef.current && !document.hidden) {
        s.prevTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const el = sectionRef.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    if (el) io.observe(el);

    const onVis = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden) {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [count]);

  const activePhoto = stills[activeIndex] ?? stills[0];

  return (
    <section
      id="horizon-stills"
      ref={sectionRef}
      className="relative z-10 overflow-hidden bg-[linear-gradient(180deg,transparent_0%,rgba(230,226,216,0.7)_8%,rgba(230,226,216,0.7)_92%,transparent_100%)] py-14 sm:py-24 lg:py-36 px-[clamp(1rem,4vw,3.5rem)] text-[#141518]"
    >
      <div className="mx-auto max-w-[min(95vw,96rem)]">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <EditorialEyebrow
              label={`The Frame Atelier · Still Horizons (${stills.length} Plates)`}
              ruleColor={palette.lightSurfaceAccent}
            />
            <KineticSectionHeading
              prefix="A Gallery"
              highlight="Beyond Time."
              accentColor={palette.lightSurfaceAccent}
              className="mt-3 font-display font-medium tracking-[-0.025em] text-[#111216] leading-[0.9]"
              style={{ fontSize: "clamp(2.5rem, 7.6vw, 7.8rem)" }}
            />
            <p className="mt-4 max-w-xl font-editorial text-lg sm:text-[1.28rem] font-normal leading-relaxed text-[#141518]">
              Glide across the 3D editorial filmstrip deck of my travel, heritage, RAW lantern, fashion, and automotive stills. Click any centered frame to inspect fullscreen.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepDeck(-1)}
              aria-label="Previous still frame"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white/85 text-[#18171A] shadow-sm transition-colors hover:border-black"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => stepDeck(1)}
              aria-label="Next still frame"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white/85 text-[#18171A] shadow-sm transition-colors hover:border-black"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Interactive 3D Filmstrip Deck (Daylight Pearl Stone Surface) */}
        <div
          ref={stageRef}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              stepDeck(1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              stepDeck(-1);
            }
          }}
          onPointerMove={(e) => {
            const box = stageRef.current?.getBoundingClientRect();
            if (!box) return;
            const nx = Math.max(
              -1,
              Math.min(1, ((e.clientX - box.left) / box.width - 0.5) * 2)
            );
            const ny = Math.max(
              -1,
              Math.min(1, ((e.clientY - box.top) / box.height - 0.5) * 2)
            );
            const s = animRef.current;
            s.pointerX = nx;
            s.pointerY = ny;
            s.active = true;
            s.target = s.base + (box.width < 650 ? ny * 2.1 : nx * 2.9);
            s.lastInput = performance.now();
            stageRef.current?.style.setProperty("--px", `${(nx + 1) * 50}%`);
          }}
          onPointerLeave={() => {
            const s = animRef.current;
            s.active = false;
            s.pointerX = 0;
            s.pointerY = 0;
            s.target = s.base;
            stageRef.current?.style.setProperty("--px", "50%");
          }}
          onWheel={(e) => {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
              e.preventDefault();
              stepDeck(Math.sign(e.deltaX) > 0 ? 1 : -1);
            }
          }}
          className="relative h-[350px] sm:h-[520px] w-full overflow-hidden rounded-[2rem] border border-black/10 bg-white/75 backdrop-blur-xl shadow-[0_28px_70px_-30px_rgba(0,0,0,0.16)] cursor-ew-resize select-none outline-none"
          style={{
            perspective: "1450px",
            backgroundImage: `
              linear-gradient(90deg, rgba(24,23,26,0.04) 1px, transparent 1px),
              repeating-linear-gradient(0deg, transparent 0, transparent 107px, rgba(24,23,26,0.05) 108px, transparent 109px),
              radial-gradient(circle at var(--px, 50%) 48%, rgba(255,255,255,0.9), transparent 40%)
            `,
            backgroundSize: "25% 100%, 100% 100%, 100% 100%",
          }}
        >
          <div
            className="absolute inset-0"
            style={{ transformStyle: "preserve-3d" }}
          >
            {stills.map((photo, idx) => {
              const focused = idx === activeIndex;
              return (
                <button
                  key={photo.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => {
                    if (focused) {
                      onInspectPhoto(photo, stills);
                    } else {
                      moveTo(idx);
                    }
                  }}
                  aria-current={focused ? "true" : "false"}
                  className="group absolute left-1/2 top-1/2 w-[clamp(145px,40vw,268px)] aspect-[0.74] overflow-hidden rounded-lg border border-black/15 bg-[#FBFBF9] p-2 text-left shadow-[0_24px_50px_-14px_rgba(0,0,0,0.22)] transition-shadow"
                  style={{
                    transformStyle: "preserve-3d",
                    willChange: "transform, opacity, filter",
                  }}
                >
                  <div className="relative h-[76%] w-full overflow-hidden rounded-[4px] bg-neutral-100">
                    <img
                      src={photo.displaySrc}
                      alt={photo.title}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover ${
                        photo.focalTop ? "object-[50%_18%]" : "object-center"
                      }`}
                    />
                    {focused && (
                      <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-[#18171A] shadow">
                        <Expand className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>

                  {/* Framed Editorial Identity Footer */}
                  <div className="flex h-[24%] flex-col justify-between pt-2 px-0.5">
                    <div className="flex items-center justify-between font-body text-[0.58rem] uppercase tracking-[0.16em] text-neutral-500">
                      <span>{String(idx + 1).padStart(2, "0")} / 0{count}</span>
                      <span style={{ color: focused ? palette.lightSurfaceAccent : undefined }}>
                        {photo.categoryLabel}
                      </span>
                    </div>
                    <p className="truncate font-display text-sm sm:text-base font-medium text-[#18171A]">
                      {photo.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Plate Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white/80 px-5 py-3 backdrop-blur-md">
          <div>
            <p
              className="font-body text-[0.62rem] uppercase tracking-[0.2em]"
              style={{ color: palette.lightSurfaceAccent }}
            >
              {activePhoto.categoryLabel} · {activePhoto.lookSpec}
            </p>
            <p className="font-display text-lg text-[#18171A]">
              {activePhoto.title}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onInspectPhoto(activePhoto, stills)}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#18171A] px-5 font-body text-xs text-white transition-colors hover:opacity-90"
          >
            <Expand className="h-3.5 w-3.5" />
            <span>Open Plate Fullscreen</span>
          </button>
        </div>
      </div>
    </section>
  );
}
