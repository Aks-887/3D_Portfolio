"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

export function ParticleTextHeading({
  lines,
  accentHex = "#e63946",
  align = "left",
  fontSize,
  className = "",
}: {
  lines: string[];
  accentHex?: string;
  align?: "left" | "center" | "right";
  fontSize: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });

  const alignItems =
    align === "right"
      ? "items-end text-right"
      : align === "center"
        ? "items-center text-center"
        : "items-start text-left";

  const ruleOrigin =
    align === "right" ? "origin-right" : align === "center" ? "origin-center" : "origin-left";

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex flex-col ${alignItems} ${className}`}
    >
      <h2
        className="relative font-display uppercase leading-[0.9] tracking-[-0.02em] select-none"
        style={{ fontSize }}
      >
        {lines.map((line, i) => (
          <span key={`${line}-${i}`} className="relative block overflow-hidden py-[0.04em]">
            <motion.span
              initial={{ y: "105%", opacity: 0 }}
              animate={isInView ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0 }}
              transition={{
                duration: 0.68,
                delay: i * 0.09,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block bg-gradient-to-b from-white via-[#eef0f5] to-[#7c8291] bg-clip-text text-transparent will-change-transform"
              style={{
                filter: isInView ? `drop-shadow(0 0 18px ${accentHex}28)` : "none",
              }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h2>

      {/* Crisp kinetic accent rule */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={isInView ? { scaleX: 1, opacity: 0.95 } : { scaleX: 0, opacity: 0 }}
        transition={{
          duration: 0.65,
          delay: 0.18 + (lines.length - 1) * 0.08,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={`mt-3 h-[2px] w-20 sm:w-28 ${ruleOrigin}`}
        style={{
          background:
            align === "right"
              ? `linear-gradient(270deg, ${accentHex}, rgba(255,255,255,0.45), transparent)`
              : align === "center"
                ? `linear-gradient(90deg, transparent, ${accentHex}, rgba(255,255,255,0.65), ${accentHex}, transparent)`
                : `linear-gradient(90deg, ${accentHex}, rgba(255,255,255,0.45), transparent)`,
        }}
      />
    </div>
  );
}
