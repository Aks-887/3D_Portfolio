"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface KineticHeadlineProps {
  lines: { text: string; accent?: boolean }[];
  accentColor: string;
  className?: string;
  style?: React.CSSProperties;
  delayBase?: number;
}

/**
 * Editorial clipped serif + italic typography reveal matching museum reference concepts.
 */
export function KineticHeadline({
  lines,
  accentColor,
  className = "",
  style,
  delayBase = 0,
}: KineticHeadlineProps) {
  return (
    <span className={className} style={style}>
      {lines.map((line, lineIdx) => {
        const words = line.text.split(" ");
        return (
          <span key={lineIdx} className="block">
            {words.map((word, wordIdx) => (
              <span
                key={`${lineIdx}-${wordIdx}`}
                className="inline-block overflow-hidden align-bottom mr-[0.24em] last:mr-0"
              >
                <motion.span
                  initial={{ y: "85%", opacity: 0.25 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.78,
                    delay: delayBase + lineIdx * 0.08 + wordIdx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`inline-block will-change-transform ${
                    line.accent
                      ? "font-serif-accent italic font-normal"
                      : "font-display font-medium"
                  }`}
                  style={line.accent ? { color: accentColor } : undefined}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </span>
        );
      })}
    </span>
  );
}

interface KineticInlineHeadingProps {
  prefix: string;
  highlight: string;
  accentColor: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Commanding, always-visible editorial serif section heading with italic accent sweep.
 */
export function KineticSectionHeading({
  prefix,
  highlight,
  accentColor,
  className = "",
  style,
}: KineticInlineHeadingProps) {
  const words = prefix.trim().split(/\s+/);
  return (
    <h2 className={className} style={style}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block align-bottom mr-[0.24em]"
        >
          <motion.span
            initial={{ y: 20, opacity: 1 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{
              duration: 0.6,
              delay: idx * 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block font-display font-medium"
          >
            {word}
          </motion.span>
        </span>
      ))}
      <span className="relative inline-block align-bottom pb-[0.06em]">
        <motion.span
          initial={{ y: 20, opacity: 1 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{
            duration: 0.68,
            delay: words.length * 0.04,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="inline-block font-serif-accent italic font-normal"
          style={{ color: accentColor }}
        >
          {highlight}
        </motion.span>
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{
            duration: 0.72,
            delay: words.length * 0.04 + 0.1,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="pointer-events-none absolute inset-x-0 bottom-[0.02em] h-[2.5px] origin-left opacity-80"
          style={{ backgroundColor: accentColor }}
        />
      </span>
    </h2>
  );
}

/**
 * Larger (+0.5 step) readable section eyebrow banner + metallic rule line.
 */
export function EditorialEyebrow({
  label,
  ruleColor,
  light = false,
}: {
  label: string;
  ruleColor: string;
  light?: boolean;
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-3 sm:gap-4">
      <span
        className={`font-editorial text-sm sm:text-2xl md:text-[1.7rem] font-semibold uppercase tracking-[0.14em] ${
          light
            ? "text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
            : "text-[#111216]"
        }`}
      >
        {label}
      </span>
      <span
        className="h-[2.5px] w-14 sm:w-32 rounded-full opacity-90"
        style={{ backgroundColor: ruleColor }}
      />
    </div>
  );
}

/**
 * Interactive 3D perspective tilt + specular sheen wrapper for creative portfolio cards.
 */
export function TiltCreativeCard({
  children,
  className = "",
  onClick,
  glowHex = "#B08A55",
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  glowHex?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [5, -5]), {
    stiffness: 220,
    damping: 22,
  });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-5.5, 5.5]), {
    stiffness: 220,
    damping: 22,
  });
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mx.set(nx);
    my.set(ny);
    setSpot({ x: (nx + 0.5) * 100, y: (ny + 0.5) * 100, active: true });
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
    setSpot((s) => ({ ...s, active: false }));
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        rotateX: rx,
        rotateY: ry,
        transformPerspective: 1000,
      }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`relative will-change-transform ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, ${glowHex}24, transparent 70%)`,
        }}
      />
      {children}
    </motion.div>
  );
}

const TICKER_ITEMS = [
  "CANON EF 800MM L-SERIES",
  "18MM · 35MM · 70MM · 125MM OPTICS",
  "COMMERCIAL SHOOTS & DIRECTION",
  "CHROMA VAULT COLOUR LAB",
  "CULINARY BANQUET ROTUNDA",
  "4K CINEMA & MOTION REELS",
];

/**
 * Clean architectural marquee strip separating sections with legible studio specs.
 */
export function OpticalMarqueeTicker({
  accentColor,
  dark = false,
}: {
  accentColor: string;
  dark?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`relative z-10 overflow-hidden border-y py-4 backdrop-blur-md select-none ${
        dark
          ? "border-white/15 bg-[#121318]/75 text-neutral-100"
          : "border-black/15 bg-[#EAE6DC]/75 text-[#111216]"
      }`}
    >
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="flex w-max items-center gap-10 whitespace-nowrap"
      >
        {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
          <div key={i} className="flex items-center gap-10">
            <span className="font-editorial text-sm sm:text-base uppercase tracking-[0.24em] font-medium">
              {item}
            </span>
            <span
              className="h-2 w-2 rounded-full opacity-90"
              style={{ backgroundColor: accentColor }}
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Subtle ambient pointer illumination halo across the studio.
 */
export function CursorLightHalo({ accentColor }: { accentColor: string }) {
  const [pos, setPos] = useState({ x: -500, y: -500 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let latestX = -500;
    let latestY = -500;
    const onMove = (e: PointerEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          setPos({ x: latestX, y: latestY });
        });
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] hidden md:block transition-opacity duration-300"
      style={{
        background: `radial-gradient(480px circle at ${pos.x}px ${pos.y}px, ${accentColor}18, transparent 70%)`,
      }}
    />
  );
}

const FILMSTRIP_FRAMES = Array.from({ length: 12 }, (_, i) => i);

/**
 * Animated Background Cinema Overlay (z-[1] / behind content & lens):
 * Brings the Museum background to life with an opening/closing 10-blade mechanical aperture iris,
 * revolving golden museum spiral ellipses, and continuously flowing vintage 35mm / 85mm filmstrips.
 */
export function AnimatedMuseumCinemaLayer({
  accentColor,
}: {
  accentColor: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 hidden md:block overflow-hidden select-none"
    >
      {/* 1. Opening & Closing Mechanical Camera Lens Aperture Iris (Aligned Over Museum Aperture) */}
      <div className="absolute right-[8%] top-[24%] h-[26rem] w-[26rem] sm:h-[34rem] sm:w-[34rem] opacity-[0.44]">
        <motion.svg
          animate={{ rotate: 360 }}
          transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
          viewBox="0 0 400 400"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="museumIrisGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF7DC" />
              <stop offset="50%" stopColor="#D8C0A2" />
              <stop offset="100%" stopColor={accentColor} />
            </linearGradient>
          </defs>
          <circle
            cx="200"
            cy="200"
            r="182"
            fill="none"
            stroke="url(#museumIrisGold)"
            strokeWidth="2.2"
            strokeDasharray="16 10"
          />
          <circle
            cx="200"
            cy="200"
            r="152"
            fill="none"
            stroke="#FAF5EB"
            strokeWidth="1.1"
            opacity="0.7"
          />
          {/* Breathing Opening & Closing Iris Ring & 10 Shutter Blades */}
          <motion.g
            style={{ originX: "200px", originY: "200px" }}
            animate={{
              scale: [0.68, 1.06, 0.68],
              rotate: [-22, 18, -22],
            }}
            transition={{
              duration: 7.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <circle
              cx="200"
              cy="200"
              r="98"
              fill="none"
              stroke="url(#museumIrisGold)"
              strokeWidth="2.4"
            />
            {Array.from({ length: 10 }).map((_, i) => (
              <path
                key={i}
                d="M200 46 L278 168 L220 190 Z"
                fill="rgba(216, 192, 162, 0.14)"
                stroke="#D8C0A2"
                strokeWidth="1.2"
                transform={`rotate(${i * 36} 200 200)`}
              />
            ))}
          </motion.g>
        </motion.svg>
      </div>

      {/* 2. Revolving Golden Museum Spiral Arcs Rising Through Sky Arches */}
      <div className="absolute left-[22%] -top-[6%] h-[32rem] w-[32rem] opacity-[0.34]">
        <motion.svg
          animate={{ rotate: -360 }}
          transition={{ duration: 64, repeat: Infinity, ease: "linear" }}
          viewBox="0 0 400 400"
          className="h-full w-full"
        >
          <ellipse
            cx="200"
            cy="200"
            rx="168"
            ry="66"
            fill="none"
            stroke="#D8C0A2"
            strokeWidth="2"
            transform="rotate(-24 200 200)"
          />
          <ellipse
            cx="200"
            cy="200"
            rx="132"
            ry="48"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.4"
            strokeDasharray="10 8"
            transform="rotate(28 200 200)"
          />
        </motion.svg>
      </div>

      {/* 3. Continuous Flowing 35mm / 85mm Vintage Filmstrip Ribbon Sweeping Across Museum Hall */}
      <div className="absolute -left-[15%] top-[44%] w-[135vw] -rotate-[8deg] opacity-[0.36]">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          className="flex w-max items-center gap-3 border-y-2 border-[#D8C0A2]/75 bg-[#15120F]/55 py-2.5 px-4 shadow-xl"
        >
          {[...FILMSTRIP_FRAMES, ...FILMSTRIP_FRAMES].map((idx, k) => (
            <div
              key={k}
              className="flex h-16 w-28 shrink-0 flex-col justify-between rounded-[2px] border border-[#D8C0A2]/65 bg-[#1F1A15]/75 px-2 py-1"
            >
              <div className="flex justify-between gap-1">
                {Array.from({ length: 5 }).map((__, dot) => (
                  <span
                    key={dot}
                    className="h-1.5 w-2.5 rounded-[1px] bg-[#D8C0A2]/85"
                  />
                ))}
              </div>
              <span className="text-center font-mono text-[0.6rem] tracking-[0.18em] text-[#FAF5EB]">
                {idx % 2 === 0 ? "35MM · FILM" : "85MM · FILM"}
              </span>
              <div className="flex justify-between gap-1">
                {Array.from({ length: 5 }).map((__, dot) => (
                  <span
                    key={dot}
                    className="h-1.5 w-2.5 rounded-[1px] bg-[#D8C0A2]/85"
                  />
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/**
 * Clean, royal, non-blocking foreground perimeter overlays ABOVE website sections (`z-[18]`):
 * revolving champagne-gold orbital halo + smoothly circling/gliding 35mm / 85mm filmstrip ribbon.
 */
export function MuseumForegroundOverlays({
  accentColor,
}: {
  accentColor: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[18] hidden md:block overflow-hidden select-none"
    >
      {/* Revolving Royal Brushed Champagne-Gold Orbital Rings */}
      <motion.svg
        animate={{ rotate: 360 }}
        transition={{ duration: 72, repeat: Infinity, ease: "linear" }}
        viewBox="0 0 600 600"
        className="absolute -right-36 -top-32 h-[30rem] w-[30rem] sm:h-[40rem] sm:w-[40rem] opacity-[0.48]"
      >
        <defs>
          <linearGradient id="royalGoldSweep" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF7DC" />
            <stop offset="45%" stopColor="#D8C0A2" />
            <stop offset="85%" stopColor={accentColor} />
            <stop offset="100%" stopColor="#8A6A3E" />
          </linearGradient>
        </defs>
        <circle
          cx="300"
          cy="300"
          r="260"
          fill="none"
          stroke="url(#royalGoldSweep)"
          strokeWidth="2.4"
          strokeDasharray="28 14"
        />
        <circle
          cx="300"
          cy="300"
          r="214"
          fill="none"
          stroke="url(#royalGoldSweep)"
          strokeWidth="1.4"
        />
        <circle
          cx="300"
          cy="300"
          r="164"
          fill="none"
          stroke="#FAF5EB"
          strokeWidth="0.9"
          strokeDasharray="4 14"
          opacity="0.7"
        />
      </motion.svg>

      {/* Smooth Continuous Looping 35mm / 85mm Filmstrip Ribbon Gliding Along Bottom Edge */}
      <div className="hidden lg:block absolute -left-16 bottom-10 w-[44rem] rotate-[8deg] overflow-hidden opacity-[0.46]">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="flex w-max items-center gap-2.5 rounded-sm border-y-2 border-[#D8C0A2]/85 bg-[#161310]/72 px-3 py-2 shadow-2xl backdrop-blur-xs"
        >
          {[...FILMSTRIP_FRAMES, ...FILMSTRIP_FRAMES].map((idx, i) => (
            <div
              key={i}
              className="flex h-12 w-20 shrink-0 flex-col justify-between rounded-[2px] border border-[#D8C0A2]/65 bg-[#231D17]/88 px-1.5 py-1"
            >
              <div className="flex justify-between gap-0.5">
                {Array.from({ length: 5 }).map((__, k) => (
                  <span
                    key={k}
                    className="h-1 w-2 rounded-[1px] bg-[#D8C0A2]/90"
                  />
                ))}
              </div>
              <span className="text-center font-mono text-[0.55rem] tracking-[0.16em] text-[#FAF5EB]">
                {idx % 2 === 0 ? "35MM" : "85MM"}
              </span>
              <div className="flex justify-between gap-0.5">
                {Array.from({ length: 5 }).map((__, k) => (
                  <span
                    key={k}
                    className="h-1 w-2 rounded-[1px] bg-[#D8C0A2]/90"
                  />
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
