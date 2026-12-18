"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { useSmoothScroll } from "@/components/providers/smooth-scroll-provider";
import { usePalette } from "@/components/providers/palette-provider";
import {
  EditorialEyebrow,
  KineticSectionHeading,
  TiltCreativeCard,
} from "./creative-effects";

gsap.registerPlugin(ScrollTrigger);

interface RealmSpec {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  description: string;
  previewSrc: string;
  focalTop?: boolean;
  stats: string;
  actionLabel: string;
  onAction: () => void;
}

export function RealmsBridge() {
  const { scrollTo } = useSmoothScroll();
  const { palette } = usePalette();
  const accent = palette.accentHex;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".realm-card",
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const realms: RealmSpec[] = [
    {
      id: "chroma-vault",
      num: "01",
      title: "THE CHROMA VAULT",
      subtitle: "Portrait Editing & Colour Lab",
      description:
        "Inspect all 7 RAW & graded Self portraits inside a streamlined darkroom lab — tweak contrast, exposure, studio light gels, and before/after splits.",
      previewSrc: "/Designer/_web/display/self-raw-studio.webp",
      focalTop: true,
      stats: "7 Portraits · Studio Colour Lab",
      actionLabel: "Enter Chroma Vault",
      onAction: () => scrollTo("#chroma-vault", { duration: 1.05 }),
    },
    {
      id: "frame-atelier",
      num: "02",
      title: "CULINARY ATELIER",
      subtitle: "Food Photography & Looping Reel",
      description:
        "Dedicated showcase of 25 food plates on an interactive 3D-tilt tasting stage paired beside our continuously looping restaurant highlight reel.",
      previewSrc: "/Designer/_web/display/food-hakka-noodles.webp",
      stats: "25 Dishes · Looping 4K Reel",
      actionLabel: "Enter Food Gallery",
      onAction: () => scrollTo("#frame-atelier", { duration: 1.05 }),
    },
    {
      id: "motion-archive",
      num: "03",
      title: "MOTION SHOWCASE",
      subtitle: "Educational · Automotive · Events · Estates",
      description:
        "Explore 36 video edits organized into four clear rooms covering text/educational reels, night drives, live concerts, and resort walkthroughs.",
      previewSrc: "/Designer/_studio/poster-rooms-lounge.webp",
      stats: "36 Films · 4 Screening Bays",
      actionLabel: "Watch All Reels",
      onAction: () => scrollTo("#motion-archive", { duration: 1.05 }),
    },
  ];

  return (
    <section
      id="realms"
      ref={sectionRef}
      className="relative overflow-hidden bg-[linear-gradient(180deg,transparent_0%,rgba(14,15,20,0.72)_8%,rgba(14,15,20,0.72)_92%,transparent_100%)] py-14 sm:py-24 lg:py-36 px-[clamp(1rem,4vw,3.5rem)] text-white"
    >
      <div className="relative mx-auto max-w-[min(95vw,96rem)]">
        <div className="mb-8 sm:mb-14 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
          <div>
            <EditorialEyebrow label="Creative Chambers" ruleColor={accent} light />
            <KineticSectionHeading
              prefix="Enter My Creative"
              highlight="Universe."
              accentColor={accent}
              className="mt-3 font-display font-medium tracking-[-0.025em] text-white leading-[0.9]"
              style={{ fontSize: "clamp(2.5rem, 7.6vw, 7.8rem)" }}
            />
          </div>

          <p className="max-w-lg font-editorial text-lg sm:text-[1.28rem] font-normal leading-relaxed text-neutral-100">
            Four focused worlds spanning portrait color science, culinary still-life photography, horizontal travel frames, and multi-genre video editing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-9">
          {realms.map((realm) => (
            <TiltCreativeCard
              key={realm.id}
              onClick={realm.onAction}
              glowHex={accent}
              className="realm-card group relative flex cursor-pointer flex-col overflow-hidden rounded-[2rem] border border-white/15 bg-[#1B1D26]/86 p-5 sm:p-6 backdrop-blur-xl shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] hover:border-white/40"
            >
              <div className="mb-3.5 flex items-center justify-between px-1">
                <span
                  className="font-mono text-xs uppercase tracking-[0.22em] font-semibold"
                  style={{ color: accent }}
                >
                  Chamber {realm.num}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-400">
                  {realm.stats}
                </span>
              </div>

              <div className="relative aspect-[16/10] sm:aspect-[4/3] lg:aspect-[4/4.3] w-full overflow-hidden rounded-t-[1.25rem] sm:rounded-t-[1.5rem] rounded-b-xl border border-white/15 bg-black">
                <img
                  src={realm.previewSrc}
                  alt={realm.title}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] ${
                    realm.focalTop ? "object-[50%_18%]" : "object-center"
                  }`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
                  <div>
                    <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-white/80">
                      {realm.subtitle}
                    </p>
                    <h3 className="mt-1 font-display text-2xl sm:text-3xl lg:text-[2.2rem] tracking-[-0.01em] text-white leading-tight">
                      {realm.title}
                    </h3>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/35 bg-white/90 text-[#111216] transition-all duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="h-4.5 w-4.5" />
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-1 flex-col justify-between px-1 pb-1">
                <p className="font-body text-base sm:text-lg font-normal leading-relaxed text-neutral-100">
                  {realm.description}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="font-body text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-white transition-colors">
                    {realm.actionLabel}
                  </span>
                  <span
                    className="font-body text-base transition-transform duration-300 group-hover:translate-x-1"
                    style={{ color: accent }}
                  >
                    →
                  </span>
                </div>
              </div>
            </TiltCreativeCard>
          ))}
        </div>
      </div>
    </section>
  );
}
