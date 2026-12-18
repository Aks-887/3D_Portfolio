"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  X,
} from "lucide-react";
import {
  SELF_PORTRAITS,
  STUDIO_LUTS,
  type CreativePhoto,
  type StudioLutPreset,
} from "@/data/creative-archive";
import { useSmoothScroll } from "@/components/providers/smooth-scroll-provider";
import {
  PaletteSwatches,
  usePalette,
} from "@/components/providers/palette-provider";
import { WorldSwitcher } from "@/components/ui/world-switcher";
import { CreativeOpeningLoader } from "./opening-loader";
import {
  AnimatedMuseumCinemaLayer,
  CursorLightHalo,
  EditorialEyebrow,
  KineticSectionHeading,
  MuseumForegroundOverlays,
  OpticalMarqueeTicker,
} from "./creative-effects";
import { CreativeHero3D } from "./hero-3d";
import { CreativeStory } from "./creative-story";
import { RealmsBridge } from "./realms-bridge";
import { CreativeLightbox } from "./photo-lightbox";

const LensScrollCanvas = dynamic(
  () => import("./lens-scroll-canvas").then((m) => m.LensScrollCanvas),
  { ssr: false }
);
const ChromaVault = dynamic(
  () => import("./chroma-vault").then((m) => m.ChromaVault),
  { ssr: true }
);
const FrameAtelier = dynamic(
  () => import("./frame-atelier").then((m) => m.FrameAtelier),
  { ssr: true }
);
const HorizonSlider = dynamic(
  () => import("./horizon-slider").then((m) => m.HorizonSlider),
  { ssr: true }
);
const MotionArchive = dynamic(
  () => import("./motion-archive").then((m) => m.MotionArchive),
  { ssr: true }
);

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6Z" />
    </svg>
  );
}

function LinkedinGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

let hasCompletedCreativeIntro = false;

const STUDIO_CHAPTERS = [
  { id: "studio-top", label: "Entrance" },
  { id: "creative-journey", label: "Profile" },
  { id: "realms", label: "Chambers" },
  { id: "chroma-vault", label: "Portraits" },
  { id: "frame-atelier", label: "Banquet" },
  { id: "horizon-stills", label: "Horizons" },
  { id: "motion-archive", label: "Films" },
  { id: "creative-contact", label: "Contact" },
];

export function CreativeStudio() {
  const { scrollTo } = useSmoothScroll();
  const { palette } = usePalette();
  const accent = palette.lightSurfaceAccent;

  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapter] = useState("studio-top");
  const [show3DLens, setShow3DLens] = useState(false);

  const [showLoader, setShowLoader] = useState(() => !hasCompletedCreativeIntro);
  const [loadProgress, setLoadProgress] = useState(() =>
    hasCompletedCreativeIntro ? 100 : 18
  );
  const [assetsReady, setAssetsReady] = useState(() => hasCompletedCreativeIntro);
  const [heroReady, setHeroReady] = useState(() => hasCompletedCreativeIntro);

  const sceneResolveRef = useRef<(() => void) | null>(null);
  const sceneReadyRef = useRef(hasCompletedCreativeIntro);

  const [activeLut, setActiveLut] = useState<StudioLutPreset>(STUDIO_LUTS[0]);
  const [lightboxState, setLightboxState] = useState<{
    photo: CreativePhoto;
    pool: CreativePhoto[];
  } | null>(null);

  const [contactOpen, setContactOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [channelNote, setChannelNote] = useState<string | null>(null);
  const [inquirySubject, setInquirySubject] = useState(
    "Commercial Shoot / Video Direction"
  );
  const [inquiryNote, setInquiryNote] = useState("");

  useEffect(() => {
    if (!showLoader) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showLoader]);

  // Mount 3D Lens on desktop/laptop immediately during loader so it warms up in the background
  useEffect(() => {
    if (window.innerWidth < 768) {
      sceneReadyRef.current = true;
      sceneResolveRef.current?.();
      sceneResolveRef.current = null;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sceneReadyRef.current = true;
      sceneResolveRef.current?.();
      sceneResolveRef.current = null;
      return;
    }
    setShow3DLens(true);
  }, []);

  // Process studio images, fonts & 3D lens in the background while CreativeOpeningLoader displays
  useEffect(() => {
    if (!showLoader) return;

    let cancelled = false;
    const preloadUrls = [
      "/Designer/_studio/museum-aperture-hero.webp",
      "/Designer/intro.png",
      ...SELF_PORTRAITS.map((p) => p.texSrc),
      ...SELF_PORTRAITS.slice(0, 2).map((p) => p.displaySrc),
    ];
    const total = preloadUrls.length + 2;
    let done = 0;

    const tick = () => {
      done += 1;
      if (!cancelled) {
        setLoadProgress(Math.min(97, Math.round(20 + (done / total) * 77)));
      }
    };

    const minBeat = new Promise<void>((res) => setTimeout(res, 380));
    const maxCap = new Promise<void>((res) => setTimeout(res, 2200));

    const imgs = Promise.all(
      preloadUrls.map(
        (src) =>
          new Promise<void>((res) => {
            const im = new Image();
            im.onload = im.onerror = () => {
              tick();
              res();
            };
            im.src = src;
          })
      )
    );

    const fonts = document.fonts.ready.then(() => tick());

    const scene =
      sceneReadyRef.current || window.innerWidth < 768
        ? Promise.resolve().then(() => tick())
        : new Promise<void>((res) => {
            sceneResolveRef.current = () => {
              tick();
              res();
            };
          });

    void Promise.race([
      Promise.all([minBeat, imgs, fonts, scene]),
      maxCap,
    ]).then(() => {
      if (cancelled) return;
      setLoadProgress(100);
      setAssetsReady(true);
    });

    return () => {
      cancelled = true;
      sceneResolveRef.current = null;
    };
  }, [showLoader]);

  const handleSceneReady = useCallback(() => {
    sceneReadyRef.current = true;
    sceneResolveRef.current?.();
    sceneResolveRef.current = null;
  }, []);

  const handleLoaderHandoff = useCallback(() => {
    setHeroReady(true);
  }, []);

  const handleLoaderFinish = useCallback(() => {
    hasCompletedCreativeIntro = true;
    setHeroReady(true);
    setShowLoader(false);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      if (!progressBarRef.current) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      progressBarRef.current.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 }
    );
    for (const ch of STUDIO_CHAPTERS) {
      const el = document.getElementById(ch.id);
      if (el) io.observe(el);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  const openScopedLightbox = useCallback(
    (photo: CreativePhoto, pool: CreativePhoto[]) => {
      setLightboxState({ photo, pool });
    },
    []
  );

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("aks.140704@gmail.com");
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleSendMailto = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Frame//Shift Creative Inquiry — ${inquirySubject}`
    );
    const body = encodeURIComponent(
      inquiryNote.trim() ||
        "Hi Ayush,\n\nI explored Frame//Shift and would love to collaborate on a creative shoot / film project."
    );
    window.location.href = `mailto:aks.140704@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <main className="relative flex min-h-[100dvh] flex-col bg-[#E5E2DA] text-[#111216]">
      {/* Unified Museum Backdrop (static on mobile for 60fps battery/scroll, subtle drift on desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#1D1B1A]"
      >
        <img
          src="/Designer/_studio/museum-aperture-hero.webp"
          alt=""
          className="h-full w-full object-cover opacity-[0.92] brightness-[1.06] contrast-[1.04]"
        />
        {/* Soft peripheral vignette blending the sunlit museum hall smoothly behind sections & 3D lens */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 65% 44%, transparent 18%, rgba(16,14,17,0.32) 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.22]"
          style={{
            background: `radial-gradient(circle at 20% 22%, ${palette.accentHex}38 0%, transparent 48%), radial-gradient(circle at 80% 74%, ${palette.secondaryHex}30 0%, transparent 50%)`,
          }}
        />
      </div>

      {/* Animated Opening/Closing Iris Lens Blades, Revolving Golden Spirals & Flowing Filmstrips */}
      <AnimatedMuseumCinemaLayer accentColor={palette.accentHex} />

      {/* Royal Revolving Golden Halo & Flowing 35mm/85mm Celluloid Filmstrip Perimeter Overlays */}
      <MuseumForegroundOverlays accentColor={palette.accentHex} />

      {/* Interactive Full-Screen 3D Exploded Canon EF 800mm Lens (warms in background on desktop, opt-in on mobile) */}
      {show3DLens && (
        <LensScrollCanvas
          accentHex={palette.accentHex}
          onReady={handleSceneReady}
        />
      )}

      {/* Subtle Pointer Light Aura */}
      <CursorLightHalo accentColor={palette.accentHex} />

      {/* Top Scroll Progress */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-black/10">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left scale-x-0"
          style={{
            background: `linear-gradient(90deg, ${palette.accentHex}, ${palette.secondaryHex})`,
          }}
        />
      </div>

      {showLoader && (
        <CreativeOpeningLoader
          progress={loadProgress}
          ready={assetsReady}
          accentHex={palette.accentHex}
          secondaryHex={palette.secondaryHex}
          onHandoff={handleLoaderHandoff}
          onFinish={handleLoaderFinish}
        />
      )}

      {/* High-Contrast Editorial Floating Header + Mobile Quick-Jump Bar */}
      <header className="fixed top-3 sm:top-4 inset-x-0 z-50 px-3 sm:px-8 pointer-events-none">
        <div className="pointer-events-auto mx-auto flex w-full max-w-[var(--container-fluid)] items-center justify-between gap-2 sm:gap-3 rounded-full border border-black/15 bg-white/92 px-3.5 sm:px-6 py-2 sm:py-2.5 text-[#111216] backdrop-blur-xl shadow-[0_14px_40px_-14px_rgba(15,17,24,0.22)]">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => scrollTo("#studio-top", { duration: 1 })}
              className="flex items-center gap-2.5 text-left"
            >
              <span
                className="font-display text-lg font-bold tracking-[0.04em]"
                style={{ color: accent }}
              >
                AV
              </span>
              <span className="max-[420px]:hidden h-3.5 w-[1px] bg-black/20" />
              <span className="max-[420px]:hidden font-body text-xs font-semibold tracking-[0.12em] uppercase text-[#111216]">
                Ayush Singh
              </span>
            </button>
          </div>

          <nav
            aria-label="Creative Universe Navigation"
            className="hidden xl:flex items-center gap-4 font-body text-xs font-medium tracking-[0.06em]"
          >
            {STUDIO_CHAPTERS.map((ch) => {
              const active = activeChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollTo(`#${ch.id}`, { duration: 1.05 })}
                  className={`relative py-0.5 transition-colors ${
                    active
                      ? "text-[#111216] font-semibold"
                      : "text-neutral-600 hover:text-[#111216]"
                  }`}
                >
                  {ch.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <PaletteSwatches variant="light" />

            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 sm:px-4 font-body text-xs font-semibold uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-90 shadow-sm"
              style={{ backgroundColor: accent }}
            >
              <span className="hidden sm:inline">Let&apos;s Talk</span>
              <span className="sm:hidden">Talk</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Quick-Jump Chapter Strip */}
        <div className="pointer-events-auto xl:hidden mx-auto mt-2 flex w-full max-w-[var(--container-fluid)] items-center gap-1.5 overflow-x-auto rounded-full border border-black/10 bg-white/88 px-2 py-1 text-[#111216] backdrop-blur-xl shadow-sm">
          {STUDIO_CHAPTERS.filter((c) => c.id !== "studio-top").map((ch) => {
            const active = activeChapter === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => scrollTo(`#${ch.id}`, { duration: 0.9 })}
                className={`shrink-0 rounded-full px-3 py-1 font-body text-[0.68rem] font-medium transition-colors ${
                  active ? "text-white font-semibold" : "text-neutral-700 hover:text-black"
                }`}
                style={active ? { backgroundColor: accent } : undefined}
              >
                {ch.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Stack */}
      <div className="relative z-10">
        {/* SECTION 01 — HERO OVER FULL-SCREEN ROTATABLE & SCROLL-JOINING 800MM LENS */}
        <CreativeHero3D
          ready={heroReady}
          onInspectPhoto={openScopedLightbox}
          show3DLens={show3DLens}
          onToggle3DLens={() => setShow3DLens((v) => !v)}
        />

        {/* SECTION 02 — INTRODUCING MYSELF (/Designer/intro.png) & FLAGSHIP PRODUCTIONS */}
        <CreativeStory />

        {/* SECTION 03 — ENTER MY CREATIVE CHAMBERS */}
        <RealmsBridge />

        <OpticalMarqueeTicker accentColor={accent} dark />

        {/* SECTION 04 — SELF PORTRAITS ONLY // THE CHROMA VAULT */}
        <ChromaVault onInspectPhoto={openScopedLightbox} />

        {/* SECTION 05 — CULINARY BANQUET (ORBITING DISHES + LOOPING REEL) */}
        <FrameAtelier onInspectPhoto={openScopedLightbox} />

        {/* SECTION 06 — STILL HORIZONS FILMSTRIP */}
        <HorizonSlider onInspectPhoto={openScopedLightbox} />

        <OpticalMarqueeTicker accentColor={accent} dark />

        {/* SECTION 07 — WATCH. FRAME. EXPERIENCE. (VIDEO SHOWCASE BAYS) */}
        <MotionArchive />

        {/* SECTION 08 — FOOTER & CONTACT */}
        <footer
          id="creative-contact"
          className="relative overflow-hidden bg-[linear-gradient(180deg,transparent_0%,rgba(255,255,255,0.88)_14%)] backdrop-blur-md pt-28 pb-20 sm:pt-36 sm:pb-24 px-[clamp(1.25rem,4vw,3.5rem)] text-[#111216]"
        >
          <div className="relative mx-auto max-w-[var(--container-fluid)] flex flex-col items-center text-center">
            <EditorialEyebrow label="The Final Horizon" ruleColor={accent} />

            <KineticSectionHeading
              prefix="LET'S CREATE SOMETHING"
              highlight="EXTRAORDINARY."
              accentColor={accent}
              className="mt-4 max-w-5xl font-display font-medium tracking-[-0.025em] text-[#111216] leading-[0.9]"
              style={{ fontSize: "clamp(2.25rem, 7.5vw, 7.8rem)" }}
            />

            <p className="mt-5 max-w-2xl font-editorial text-lg sm:text-[1.28rem] font-normal leading-relaxed text-neutral-900">
              Available for visual direction, hospitality &amp; culinary shoots, editorial portraiture, automotive reels, and bespoke film colour grading.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="group inline-flex min-h-[50px] items-center gap-3.5 rounded-full py-2 pl-7 pr-2.5 font-body text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-white shadow-lg transition-opacity hover:opacity-95"
                style={{ backgroundColor: accent }}
              >
                <span>Get In Touch</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm text-white transition-transform duration-300 group-hover:translate-x-0.5">
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full border-2 border-black/15 bg-white px-5 font-body text-xs sm:text-sm font-medium text-[#111216] transition-colors hover:border-black shadow-xs"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-4 w-4" style={{ color: accent }} />
                    <span>Copied aks.140704@gmail.com</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" style={{ color: accent }} />
                    <span>aks.140704@gmail.com</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setChannelNote(
                    "Instagram reels & shoots are showcased directly inside Culinary Banquet & Motion Bays — reach out via email for handle/collabs."
                  );
                  setContactOpen(true);
                }}
                aria-label="Instagram"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-black/15 bg-white px-4 font-body text-xs font-medium text-[#111216] transition-all hover:border-black hover:-translate-y-0.5 shadow-xs"
              >
                <InstagramGlyph className="h-4 w-4 text-neutral-700" />
                <span>Instagram</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setChannelNote(
                    "Full cinema films are screening inside the Motion Showcase above — contact me for extended master cuts."
                  );
                  setContactOpen(true);
                }}
                aria-label="YouTube"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-black/15 bg-white px-4 font-body text-xs font-medium text-[#111216] transition-all hover:border-black hover:-translate-y-0.5 shadow-xs"
              >
                <YoutubeGlyph className="h-4 w-4 text-neutral-700" />
                <span>YouTube</span>
              </button>

              <a
                href="https://www.linkedin.com/in/ayush-singh-770698338"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-black/15 bg-white px-4 font-body text-xs font-medium text-[#111216] transition-all hover:border-black hover:-translate-y-0.5 shadow-xs"
              >
                <LinkedinGlyph className="h-4 w-4 text-neutral-700" />
                <span>LinkedIn</span>
              </a>

              <a
                href="mailto:aks.140704@gmail.com"
                aria-label="Email Ayush Singh"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-black/15 bg-white px-4 font-body text-xs font-medium text-[#111216] transition-all hover:border-black hover:-translate-y-0.5 shadow-xs"
              >
                <Mail className="h-4 w-4 text-neutral-700" />
                <span>Email</span>
              </a>
            </div>

            <div className="mt-14 flex w-full flex-col sm:flex-row items-center justify-between gap-4 border-t border-black/15 pt-7 font-body text-xs text-neutral-700">
              <div className="flex items-center gap-3">
                <span
                  className="font-display text-sm font-bold"
                  style={{ color: accent }}
                >
                  AV
                </span>
                <span>Ayush Singh · Creative Studio &amp; Film Archive</span>
              </div>

              <div className="flex items-center gap-6">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-neutral-800 transition-colors hover:text-black font-medium"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Portal Home</span>
                </Link>
                <span>© {new Date().getFullYear()}</span>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Right-Edge Chapter Navigation Dots */}
      <aside
        aria-label="Creative chapter progress"
        className="hidden 2xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-3"
      >
        {STUDIO_CHAPTERS.map((ch) => {
          const active = activeChapter === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollTo(`#${ch.id}`, { duration: 1 })}
              className="group flex items-center gap-2.5 font-body text-xs transition-all"
            >
              <span
                className={`transition-opacity duration-300 ${
                  active
                    ? "opacity-100 text-[#111216] font-semibold"
                    : "opacity-0 group-hover:opacity-80 text-neutral-700"
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active ? "h-2.5 w-6" : "h-2 w-2 bg-black/25 group-hover:bg-black/55"
                }`}
                style={active ? { backgroundColor: accent } : undefined}
              />
            </button>
          );
        })}
      </aside>

      {/* World Switcher Pill (Void / Developer / Studio) */}
      <WorldSwitcher variant="light" />

      <AnimatePresence>
        {contactOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setContactOpen(false);
              setChannelNote(null);
            }}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-black/45 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-[2rem] border border-black/15 bg-white p-6 sm:p-8 text-[#111216] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => {
                  setContactOpen(false);
                  setChannelNote(null);
                }}
                aria-label="Close contact dialog"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-black/15 text-neutral-600 hover:border-black hover:text-[#111216]"
              >
                <X className="h-4 w-4" />
              </button>

              <p
                className="font-mono text-xs uppercase tracking-[0.2em] font-semibold"
                style={{ color: accent }}
              >
                Studio Commissions
              </p>
              <h3 className="mt-1 font-display text-3xl text-[#111216]">
                Start a Creative Project
              </h3>

              {channelNote && (
                <p
                  className="mt-3 rounded-2xl border px-4 py-2.5 font-body text-xs text-[#111216]"
                  style={{
                    borderColor: `${accent}40`,
                    backgroundColor: `${accent}14`,
                  }}
                >
                  {channelNote}
                </p>
              )}

              <form onSubmit={handleSendMailto} className="mt-5 space-y-4">
                <div>
                  <label className="block font-body text-xs uppercase tracking-[0.14em] text-neutral-600 mb-1.5 font-medium">
                    Project Discipline
                  </label>
                  <select
                    value={inquirySubject}
                    onChange={(e) => setInquirySubject(e.target.value)}
                    className="w-full rounded-xl border border-black/15 bg-[#F4F3EF] px-3.5 py-2.5 font-body text-sm text-[#111216] outline-none focus:border-black/40"
                  >
                    <option>Commercial Shoot / Video Direction</option>
                    <option>Food &amp; Hospitality Production</option>
                    <option>Editorial Portrait &amp; Retouching</option>
                    <option>Automotive / Event Aftermovie</option>
                    <option>Color Grading / Post-Production</option>
                  </select>
                </div>

                <div>
                  <label className="block font-body text-xs uppercase tracking-[0.14em] text-neutral-600 mb-1.5 font-medium">
                    Project Brief
                  </label>
                  <textarea
                    rows={3}
                    value={inquiryNote}
                    onChange={(e) => setInquiryNote(e.target.value)}
                    placeholder="Share your vision, timeline, or location..."
                    className="w-full rounded-xl border border-black/15 bg-[#F4F3EF] p-3.5 font-body text-sm text-[#111216] outline-none focus:border-black/40"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="font-body text-xs font-semibold hover:underline"
                    style={{ color: accent }}
                  >
                    {copiedEmail ? "Copied Email ✓" : "Copy aks.140704@gmail.com"}
                  </button>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 font-body text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-90 shadow-sm"
                    style={{ backgroundColor: accent }}
                  >
                    Send Inquiry ↗
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scoped Fullscreen Lightbox */}
      <CreativeLightbox
        photos={lightboxState?.pool ?? SELF_PORTRAITS}
        activePhoto={lightboxState?.photo ?? null}
        activeLut={activeLut}
        accentHex={accent}
        onSelectLut={setActiveLut}
        onSelectPhoto={(next) =>
          setLightboxState((prev) =>
            next && prev ? { photo: next, pool: prev.pool } : null
          )
        }
      />
    </main>
  );
}
