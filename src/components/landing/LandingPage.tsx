"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CuteLoader } from "./CuteLoader";
import { ParticlePortraitHero } from "./ParticlePortraitHero";
import { NoirPortfolioSections } from "./NoirPortfolioSections";
import { DualBookSelector } from "./DualBookSelector";
import { useSmoothScroll } from "@/components/providers/smooth-scroll-provider";
import {
  PaletteSwatches,
  usePalette,
} from "@/components/providers/palette-provider";
import { useVoidSession } from "@/components/providers/void-session-provider";

const MiniAyush3D = dynamic(
  () => import("./MiniAyush3D").then((m) => m.MiniAyush3D),
  { ssr: false }
);

const NAV_LINKS = [
  { id: "origin", label: "HOME" },
  { id: "about", label: "ABOUT" },
  { id: "services", label: "SERVICES" },
  { id: "worlds", label: "WORLDS" },
  { id: "contact", label: "CONTACT" },
];

// Strictly tracks initial app load so the intro sequence never replays on client-side navigation back to "/"
let hasCompletedInitialLoad = false;

export function LandingPage() {
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeNav, setActiveNav] = useState("origin");
  const [showAvatar, setShowAvatar] = useState(true);

  const [isInitialLoad] = useState(() => !hasCompletedInitialLoad);
  const [loadProgress, setLoadProgress] = useState(() => (hasCompletedInitialLoad ? 100 : 12));
  const [assetsReady, setAssetsReady] = useState(() => hasCompletedInitialLoad);
  const [heroReady, setHeroReady] = useState(() => hasCompletedInitialLoad);
  const [loaderDone, setLoaderDone] = useState(() => hasCompletedInitialLoad);
  const kageResolveRef = useRef<(() => void) | null>(null);
  const kageDoneRef = useRef(hasCompletedInitialLoad);

  const { palette } = usePalette();
  const { kageReady, setVoidHeroVisible } = useVoidSession();
  const kageReadyRef = useRef(kageReady);
  kageReadyRef.current = kageReady;
  const router = useRouter();
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    if (kageReady && !kageDoneRef.current) {
      kageDoneRef.current = true;
      kageResolveRef.current?.();
      kageResolveRef.current = null;
    }
  }, [kageReady]);

  useEffect(() => {
    setVoidHeroVisible(heroReady);
  }, [heroReady, setVoidHeroVisible]);

  const jumpTo = useCallback(
    (id: string) => {
      setActiveNav(id);
      scrollTo(`#${id}`, { duration: 1.05 });
    },
    [scrollTo]
  );

  // Lock scroll during CuteLoader -> Kinetic Name Intro curtain
  useEffect(() => {
    if (loaderDone) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [loaderDone]);

  // Wait for ALL webpage assets (images, fonts, and Kage 3D WebGL scene) during the Mini-Me loading screen
  useEffect(() => {
    router.prefetch("/developer");
    router.prefetch("/creative");

    if (!isInitialLoad) return;

    let cancelled = false;
    const loaderAssets = [
      "/Landing Photos/01_mini_me_loading.png",
      "/Landing Photos/02_formal_sunglasses.png",
      "/Landing Photos/06_thoughtful_portrait.png",
    ];
    const totalTasks = loaderAssets.length + 2; // +fonts +Kage3D
    let completed = 0;

    const markTask = () => {
      completed += 1;
      if (!cancelled) {
        setLoadProgress(Math.min(98, Math.round(12 + (completed / totalTasks) * 86)));
      }
    };

    const minBeat = new Promise<void>((res) => setTimeout(res, 250));
    const maxCap = new Promise<void>((res) => setTimeout(res, 900));

    const imagesPromise = Promise.all(
      loaderAssets.map(
        (src) =>
          new Promise<void>((res) => {
            const im = new Image();
            im.onload = im.onerror = () => {
              markTask();
              res();
            };
            im.src = src;
          })
      )
    );

    const fontsPromise = document.fonts.ready.then(() => markTask());

    const kagePromise =
      kageDoneRef.current || kageReadyRef.current
        ? Promise.resolve().then(() => markTask())
        : new Promise<void>((res) => {
            kageResolveRef.current = () => {
              markTask();
              res();
            };
          });

    void Promise.race([
      Promise.all([minBeat, imagesPromise, fontsPromise, kagePromise]),
      maxCap,
    ]).then(() => {
      if (cancelled) return;
      setLoadProgress(100);
      setAssetsReady(true);
    });

    return () => {
      cancelled = true;
      kageResolveRef.current = null;
    };
  }, [router, isInitialLoad]);

  const handleHandoff = useCallback(() => {
    setHeroReady(true);
    setVoidHeroVisible(true);
  }, [setVoidHeroVisible]);

  const handleFinish = useCallback(() => {
    hasCompletedInitialLoad = true;
    setHeroReady(true);
    setVoidHeroVisible(true);
    setLoaderDone(true);
  }, [setVoidHeroVisible]);

  // Lightweight RAF-throttled scroll progress & active nav tracking (cached section offsets)
  useEffect(() => {
    let rafId = 0;
    let sectionOffsets: Array<{ id: string; top: number }> = [];

    const measureOffsets = () => {
      sectionOffsets = NAV_LINKS.map((item) => {
        const el = document.getElementById(item.id);
        return { id: item.id, top: el ? el.offsetTop : Infinity };
      });
    };

    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      if (progressBarRef.current) {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        progressBarRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, y / maxScroll))})`;
      }

      const mid = y + window.innerHeight * 0.35;
      for (let i = sectionOffsets.length - 1; i >= 0; i--) {
        if (sectionOffsets[i].top <= mid) {
          setActiveNav(sectionOffsets[i].id);
          break;
        }
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateScroll);
    };

    const onResize = () => {
      measureOffsets();
      onScroll();
    };

    measureOffsets();
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      className="relative bg-transparent text-white"
      style={{ ["--accent" as string]: palette.accentHex }}
    >
      {!loaderDone && (
        <CuteLoader
          progress={loadProgress}
          ready={assetsReady}
          accentHex={palette.accentHex}
          secondaryHex={palette.secondaryHex}
          onHandoff={handleHandoff}
          onFinish={handleFinish}
        />
      )}

      {/* Top Hairline Scroll Progress */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-white/10">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left scale-x-0 transition-colors duration-500"
          style={{
            background: `linear-gradient(90deg, ${palette.accentHex}, #ffffff, ${palette.secondaryHex})`,
          }}
        />
      </div>

      {/* Minimalist Top Nav Bar + Color Palette Switcher (glides in smoothly at handoff) */}
      <motion.header
        initial={isInitialLoad ? { opacity: 0, y: -14 } : { opacity: 1, y: 0 }}
        animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
        transition={{ duration: 0.65, delay: isInitialLoad ? 0.22 : 0, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-x-0 top-0 z-40 px-4 sm:px-10 py-4 bg-gradient-to-b from-black/90 via-black/55 to-transparent"
      >
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-3">
          <a
            href="#origin"
            onClick={(e) => {
              e.preventDefault();
              jumpTo("origin");
            }}
            className="font-mono text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-white transition-colors"
          >
            AYUSH SINGH
          </a>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    jumpTo(item.id);
                  }}
                  className="font-mono text-[0.68rem] uppercase tracking-[0.22em] transition-colors"
                  style={{
                    color: isActive ? palette.accentHex : "rgba(255,255,255,0.58)",
                    fontWeight: isActive ? 600 : 400,
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Shared Color Palette Swatches + 3D Companion Toggle */}
          <div className="flex items-center gap-2">
            <PaletteSwatches variant="dark" />

            <button
              type="button"
              onClick={() => setShowAvatar((v) => !v)}
              aria-pressed={showAvatar}
              title="Toggle 3D Suit Overlay"
              className="rounded-full border px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-white/85 backdrop-blur-md transition-colors"
              style={{
                borderColor: showAvatar ? palette.accentHex : "rgba(255,255,255,0.2)",
                backgroundColor: showAvatar ? `${palette.accentHex}26` : "rgba(255,255,255,0.04)",
              }}
            >
              3D {showAvatar ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </motion.header>

      {/* 1. Particle Portrait Hero + Volumetric Smoke */}
      <ParticlePortraitHero
        ready={heroReady}
        isInitialLoad={isInitialLoad}
        accentHex={palette.accentHex}
        secondaryHex={palette.secondaryHex}
        onExploreClick={() => jumpTo("about")}
      />

      {/* 2. About Intro + Stack + What I Can Do (01-05) + Featured Craft */}
      <NoirPortfolioSections
        accentHex={palette.accentHex}
        secondaryHex={palette.secondaryHex}
      />

      {/* 3. Choose Your World (Transparent 3D Books: Developer & Creative Studio) */}
      <DualBookSelector
        primaryAccent={palette.accentHex}
        secondaryAccent={palette.secondaryHex}
      />

      {/* 4. Noir Contact & Footer */}
      <footer
        id="contact"
        className="scroll-mt-20 relative z-10 border-t border-white/10 bg-[#050608]/88 px-6 sm:px-12 py-20"
      >
        <div className="mx-auto max-w-6xl pr-0 sm:pr-48 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <p
              className="font-mono text-[0.65rem] uppercase tracking-[0.24em] mb-3 transition-colors duration-500"
              style={{ color: palette.accentHex }}
            >
              {"// GET IN TOUCH"}
            </p>
            <h2
              className="font-display font-bold uppercase leading-[0.92] tracking-[-0.03em] bg-gradient-to-b from-white via-[#e6e8ee] to-[#6e727e] bg-clip-text text-transparent"
              style={{ fontSize: "clamp(2.2rem, 5vw, 4.2rem)" }}
            >
              LET&apos;S BUILD
              <br />
              SOMETHING REAL.
            </h2>
          </div>

          <div className="flex flex-col items-start md:items-end gap-4">
            <a
              href="mailto:aks.140704@gmail.com"
              className="rounded-full bg-white text-black px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] transition-all hover:opacity-90"
              style={{ boxShadow: `0 12px 34px -10px ${palette.accentHex}` }}
            >
              aks.140704@gmail.com ↗
            </a>
            <div className="flex items-center gap-6 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-white/55">
              <a
                href="https://github.com/Aks-887"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/ayush-singh-770698338"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn
              </a>
              <span>© {new Date().getFullYear()} Ayush Singh</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Persistent 3D Depth-Sculpted Suit & Sunglasses Overlay */}
      {heroReady && showAvatar && (
        <MiniAyush3D
          accentHex={palette.accentHex}
          secondaryHex={palette.secondaryHex}
        />
      )}
    </div>
  );
}
