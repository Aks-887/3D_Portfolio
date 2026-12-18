"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ParticleTextHeading } from "./ParticleTextHeading";

export type IdentityVolume = {
  id: "developer" | "creative";
  volume: string;
  title: string;
  subtitle: string;
  tagline: string;
  coverBg: string;
  glowColor: string;
  accent: string;
  inkColor: string;
  href: string;
  chapters: string[];
  stack: string[];
  image: string;
};

const IDENTITIES: IdentityVolume[] = [
  {
    id: "developer",
    volume: "Identity 01 · Engineering",
    title: "Developer",
    subtitle: "AI, Computer Vision & Full-Stack",
    tagline: "Build · Engineer · Innovate",
    coverBg:
      "linear-gradient(155deg, rgba(225,68,52,0.22) 0%, rgba(14,14,18,0.52) 55%, rgba(7,8,12,0.68) 100%)",
    glowColor: "rgba(225, 68, 52, 0.28)",
    accent: "#e14434",
    inkColor: "#f7ece0",
    href: "/developer",
    chapters: [
      "Hand Gesture Math Solver (OpenCV + MediaPipe)",
      "Food Waste & Donation MERN Platform",
      "Prodigy InfoTech & CodSoft Internships",
      "8+ Microsoft, LinkedIn & LetsUpgrade Certs",
    ],
    stack: ["Python", "Generative AI", "OpenCV", "React", "Node.js", "MongoDB"],
    image: "/Landing Photos/02_formal_sunglasses.png",
  },
  {
    id: "creative",
    volume: "Identity 02 · Visuals",
    title: "Creative Studio",
    subtitle: "Videography, Photography & Video Editing",
    tagline: "Capture · Create · Inspire",
    coverBg:
      "linear-gradient(155deg, rgba(255,122,69,0.22) 0%, rgba(14,14,18,0.52) 55%, rgba(7,8,12,0.68) 100%)",
    glowColor: "rgba(255, 122, 69, 0.28)",
    accent: "#ff7a45",
    inkColor: "#f7ece0",
    href: "/creative",
    chapters: [
      "Videography & Visual Storytelling",
      "Portrait & Editorial Photography (01–07)",
      "Video Editing, Pacing & Color Grading",
      "Showreel 2026 — Curated Cuts",
    ],
    stack: [
      "Videography",
      "Photography",
      "Video Editing",
      "Color Grading",
      "Visual Storytelling",
    ],
    image: "/Landing Photos/06_thoughtful_portrait.png",
  },
];

export function DualBookSelector({
  primaryAccent,
  secondaryAccent,
}: {
  primaryAccent?: string;
  secondaryAccent?: string;
}) {
  const router = useRouter();
  const [hovered, setHovered] = useState<"developer" | "creative" | null>(null);
  const [inspected, setInspected] = useState<IdentityVolume | null>(null);
  const [enteringId, setEnteringId] = useState<"developer" | "creative" | null>(null);
  const bookRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const spotlightRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const tiltRafRef = useRef(0);

  useEffect(() => {
    if (!inspected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspected]);

  useEffect(() => {
    return () => {
      if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
    };
  }, []);

  const handleBookPointerMove = (
    e: React.PointerEvent<HTMLButtonElement>,
    id: "developer" | "creative",
    glowColor: string
  ) => {
    if (e.pointerType === "touch") return;
    const target = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (tiltRafRef.current) return;
    tiltRafRef.current = requestAnimationFrame(() => {
      tiltRafRef.current = 0;
      const rect = target.getBoundingClientRect();
      const nx = (clientX - rect.left) / Math.max(rect.width, 1);
      const ny = (clientY - rect.top) / Math.max(rect.height, 1);
      const rx = (0.5 - ny) * 13;
      const ry = (nx - 0.5) * 15;
      const sx = nx * 100;
      const sy = ny * 100;

      const btn = bookRefs.current[id];
      if (btn) {
        btn.style.transition = "transform 140ms ease-out";
        btn.style.transform = `translate3d(0, -18px, 28px) rotate(0deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.03)`;
      }
      const spot = spotlightRefs.current[id];
      if (spot) {
        spot.style.background = `radial-gradient(260px circle at ${sx.toFixed(1)}% ${sy.toFixed(1)}%, ${glowColor}, transparent 68%)`;
      }
    });
  };

  return (
    <section
      id="worlds"
      className="scroll-mt-20 relative z-10 border-t border-white/10 bg-transparent py-24 sm:py-32 px-4 sm:px-8"
    >
      <div className="mx-auto max-w-5xl" style={{ perspective: "1500px" }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-14 sm:mb-18"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1 text-[0.65rem] uppercase tracking-[0.24em] text-white/80">
            <span
              className="h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: primaryAccent ?? "#e63946" }}
            />
            Choose Your World
          </span>
          <div className="mt-4 flex justify-center">
            <ParticleTextHeading
              lines={["Developer & Creative"]}
              accentHex={primaryAccent ?? "#e63946"}
              align="center"
              fontSize="clamp(2.1rem, 5.2vw, 4.2rem)"
            />
          </div>
          <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base font-light text-white/65">
            Two different personalities in one portfolio — inspect a 3D volume or
            enter directly.
          </p>
        </motion.div>

        {/* Clean Translucent 3D Books */}
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto grid max-w-4xl grid-cols-1 gap-12 sm:grid-cols-2 sm:gap-10 lg:gap-16 items-center justify-items-center"
          style={{ perspective: "1500px" }}
        >
          {IDENTITIES.map((vol, i) => {
            const activeAccent =
              i === 0 ? (primaryAccent ?? vol.accent) : (secondaryAccent ?? vol.accent);
            const isHovered = hovered === vol.id;
            const isDimmed = hovered !== null && !isHovered;
            const restRot = i === 0 ? -4 : 4;
            const restYaw = i === 0 ? -6 : 6;

            const restTransform = `translate3d(0, 0, 0) rotate(${restRot}deg) rotateY(${restYaw}deg)`;

            return (
              <div
                key={vol.id}
                onMouseEnter={() => setHovered(vol.id)}
                onMouseLeave={() => {
                  setHovered(null);
                  const btn = bookRefs.current[vol.id];
                  if (btn) {
                    btn.style.transition = "transform 600ms cubic-bezier(0.2, 0.78, 0.2, 1)";
                    btn.style.transform = restTransform;
                  }
                }}
                className="relative flex flex-col items-center w-full max-w-[320px]"
                style={{
                  opacity: isDimmed ? 0.5 : 1,
                  transition: "opacity 400ms cubic-bezier(0.2, 0.78, 0.2, 1)",
                }}
              >
                <button
                  ref={(el) => {
                    bookRefs.current[vol.id] = el;
                  }}
                  type="button"
                  onClick={() => setInspected(vol)}
                  onPointerMove={(e) => handleBookPointerMove(e, vol.id, vol.glowColor)}
                  aria-label={`Inspect ${vol.title} identity`}
                  className="group relative w-[clamp(225px,24vw,300px)] aspect-[0.68/1] cursor-pointer bg-transparent border-0 p-0 text-left focus:outline-none"
                  style={{
                    transformStyle: "preserve-3d",
                    transform: isHovered
                      ? "translate3d(0, -18px, 28px) rotate(0deg) scale(1.03)"
                      : restTransform,
                    transition: "transform 600ms cubic-bezier(0.2, 0.78, 0.2, 1)",
                  }}
                >
                  {/* Back cover */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[4px_12px_12px_4px] border border-white/10"
                    style={{
                      background: vol.coverBg,
                      transform: "translate3d(8px, 2px, -22px)",
                    }}
                  />
                  {/* 3D page edges */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-[1.8%_1.2%_1.8%_3.6%] rounded-[2px_8px_8px_2px] border border-white/15"
                    style={{
                      background:
                        "repeating-linear-gradient(0deg, rgba(255,255,255,0.14) 0, rgba(255,255,255,0.14) 1px, transparent 1px, transparent 3px), linear-gradient(90deg, rgba(190,180,165,0.4) 0%, rgba(242,232,210,0.62) 14%, rgba(220,210,195,0.5) 87%, rgba(180,170,155,0.4) 100%)",
                      transform: "translate3d(6px, 1px, -10px)",
                    }}
                  />

                  {/* Frosted Transparent 3D Cover */}
                  <div
                    className="relative h-full w-full overflow-hidden rounded-[4px_12px_12px_4px] border border-white/20 p-6 flex flex-col justify-between transition-shadow duration-300"
                    style={{
                      background: vol.coverBg,
                      color: vol.inkColor,
                      boxShadow: isHovered
                        ? `0 24px 55px rgba(0,0,0,0.55), 0 0 32px -4px ${vol.glowColor}, inset 0 1px 1px rgba(255,255,255,0.25)`
                        : "0 20px 45px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.14)",
                    }}
                  >
                    {/* Pointer spotlight */}
                    <div
                      ref={(el) => {
                        spotlightRefs.current[vol.id] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                      style={{
                        opacity: isHovered ? 1 : 0,
                        background: `radial-gradient(260px circle at 50% 50%, ${vol.glowColor}, transparent 68%)`,
                      }}
                    />

                    {/* Book spine */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/45 via-white/10 to-transparent"
                    />

                    <div className="relative z-10 pl-2 flex items-center justify-between text-[0.62rem] uppercase tracking-[0.22em] text-white/75">
                      <span>{vol.volume}</span>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: activeAccent }}
                      />
                    </div>

                    <div className="relative z-10 mx-2 my-2 overflow-hidden rounded-lg border border-white/15 aspect-[5/4] bg-black/30">
                      <img
                        src={vol.image}
                        alt={vol.title}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover object-[50%_18%] opacity-90 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-100"
                      />
                    </div>

                    <div className="relative z-10 pl-2">
                      <p
                        className="text-[0.65rem] uppercase tracking-[0.2em]"
                        style={{ color: activeAccent }}
                      >
                        {vol.tagline}
                      </p>
                      <h3
                        className="mt-1 text-3xl sm:text-4xl font-medium leading-none tracking-tight text-white"
                        style={{ fontFamily: "var(--font-shippori), serif" }}
                      >
                        {vol.title}
                      </h3>
                      <p
                        className="mt-2 text-xs font-light text-white/75"
                        style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                      >
                        {vol.subtitle}
                      </p>
                    </div>
                  </div>
                </button>

                <div className="mt-7 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setInspected(vol)}
                    className="rounded-full border border-white/20 bg-black/60 px-4 py-2 text-[0.68rem] uppercase tracking-[0.18em] text-[#eadfc7] transition-all duration-300 hover:border-white/45 hover:bg-white/10"
                  >
                    Preview Index
                  </button>
                  <Link
                    href={vol.href}
                    prefetch={true}
                    onMouseEnter={() => router.prefetch(vol.href)}
                    onTouchStart={() => router.prefetch(vol.href)}
                    onClick={() => setEnteringId(vol.id)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 py-2 pl-4 pr-2 text-[0.68rem] font-medium uppercase tracking-[0.18em] transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
                    style={{
                      backgroundColor:
                        activeAccent.toLowerCase() === "#e5e7eb" ? "#16171d" : activeAccent,
                      color: "#ffffff",
                    }}
                  >
                    <span>{enteringId === vol.id ? `Opening...` : `Enter ${vol.title}`}</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/25 text-xs">
                      {enteringId === vol.id ? "···" : "↗"}
                    </span>
                  </Link>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* Modal Preview */}
      <AnimatePresence>
        {inspected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={inspected.title}
          >
            <motion.div
              initial={{ y: 20, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 14, scale: 0.97, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-[2rem] bg-white/[0.06] p-2 ring-1 ring-white/20"
            >
              <div className="rounded-[calc(2rem-0.5rem)] bg-[#111014]/90 backdrop-blur-xl p-7 sm:p-9 text-[#eee5d6]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[0.68rem] uppercase tracking-[0.22em] text-[#c3a47b]">
                      {inspected.volume}
                    </span>
                    <h3
                      className="mt-1 text-3xl sm:text-4xl font-medium"
                      style={{ fontFamily: "var(--font-shippori), serif" }}
                    >
                      {inspected.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#c5b79e]">{inspected.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspected(null)}
                    aria-label="Close preview"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-sm text-white/75 hover:border-white/45 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="my-6 h-px bg-white/10" />

                <p className="text-[0.68rem] uppercase tracking-[0.2em] text-[#c3a47b]">
                  Inside This Volume
                </p>
                <ul className="mt-3 space-y-2.5 text-sm text-[#eee5d6]/85">
                  {inspected.chapters.map((c) => (
                    <li key={c} className="flex items-start gap-2.5">
                      <span style={{ color: inspected.accent }}>▸</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap gap-2">
                  {inspected.stack.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[0.7rem] uppercase tracking-[0.14em] text-[#dbc39c]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setInspected(null)}
                    className="rounded-full border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.16em] text-white/75 hover:text-white"
                  >
                    Close
                  </button>
                  <Link
                    href={inspected.href}
                    prefetch={true}
                    onClick={() => setEnteringId(inspected.id)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-white transition-transform hover:scale-[1.02]"
                    style={{ backgroundColor: inspected.accent }}
                  >
                    <span>{enteringId === inspected.id ? "Opening..." : `Enter ${inspected.title}`}</span>
                    <span>{enteringId === inspected.id ? "···" : "↗"}</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
