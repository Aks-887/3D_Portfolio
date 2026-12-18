"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CuteLoaderProps {
  progress: number; // 0..100
  ready: boolean;
  accentHex?: string;
  secondaryHex?: string;
  onHandoff?: () => void;
  onFinish: () => void;
}

type Stage = "loading" | "ayush" | "glitch" | "portfolio" | "exiting";

const GLITCH_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*";
const TARGET_WORD = "PORTFOLIO";
const AYUSH_LETTERS = ["A", "Y", "U", "S", "H"];
const PORTFOLIO_LETTERS = TARGET_WORD.split("");

export function CuteLoader({
  progress,
  ready,
  accentHex = "#e63946",
  secondaryHex = "#ff7a45",
  onHandoff,
  onFinish,
}: CuteLoaderProps) {
  const [stage, setStage] = useState<Stage>("loading");
  const [glitchText, setGlitchText] = useState("AYUSH");
  const startedRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const onHandoffRef = useRef(onHandoff);
  onHandoffRef.current = onHandoff;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const clearAllTimers = () => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current = [];
  };

  // Single-run entry sequence: Cute Photo Loader (waits for full webpage load) -> AYUSH drops from top -> Glitch to PORTFOLIO -> Slide-down handoff
  useEffect(() => {
    if (!ready || startedRef.current) return;
    startedRef.current = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onHandoffRef.current?.();
      setStage("exiting");
      timersRef.current.push(setTimeout(() => onFinishRef.current(), 200));
      return clearAllTimers;
    }

    timersRef.current = [
      setTimeout(() => setStage("ayush"), 180),
      setTimeout(() => setStage("glitch"), 980),
      setTimeout(() => setStage("portfolio"), 1480),
      setTimeout(() => {
        onHandoffRef.current?.();
        setStage("exiting");
      }, 1820),
      setTimeout(() => onFinishRef.current(), 2480),
    ];

    return clearAllTimers;
  }, [ready]);

  // Real-time character scramble morphing AYUSH -> PORTFOLIO
  useEffect(() => {
    if (stage !== "glitch") return;

    let frame = 0;
    const totalFrames = 13;
    const id = setInterval(() => {
      frame += 1;
      const ratio = frame / totalFrames;
      const next = TARGET_WORD.split("")
        .map((ch, idx) => {
          if (ratio > (idx + 1) / (TARGET_WORD.length + 2)) return ch;
          return GLITCH_CHARS[(frame * 7 + idx * 13) % GLITCH_CHARS.length];
        })
        .join("");
      setGlitchText(next);
      if (frame >= totalFrames) {
        clearInterval(id);
        setGlitchText(TARGET_WORD);
      }
    }, 32);

    return () => clearInterval(id);
  }, [stage]);

  const skipNow = () => {
    if (stage === "exiting") return;
    clearAllTimers();
    onHandoffRef.current?.();
    setStage("exiting");
    timersRef.current.push(setTimeout(() => onFinishRef.current(), 280));
  };

  const pct = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <div
      onClick={skipNow}
      className={`fixed inset-0 flex cursor-pointer flex-col items-center justify-center bg-black px-6 transition-opacity duration-650 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        stage === "exiting"
          ? "z-[15] opacity-0 pointer-events-none"
          : "z-[100] opacity-100"
      }`}
      role="status"
      aria-label={`Loading portfolio ${pct}%`}
    >
      <AnimatePresence mode="wait">
        {stage === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-80 w-80 rounded-full opacity-25 blur-[110px]"
              style={{ backgroundColor: accentHex }}
            />

            <div className="relative mb-6 flex flex-col items-center">
              <div
                className="relative w-[min(68vw,240px)] aspect-square overflow-hidden rounded-3xl border border-white/15 bg-black"
                style={{
                  boxShadow: `0 28px 80px rgba(0,0,0,0.9), 0 0 42px -12px ${accentHex}66`,
                }}
              >
                <img
                  src="/Landing Photos/01_mini_me_loading.png"
                  alt="Ayush Singh Mini-Me Loading"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <span className="pointer-events-none absolute bottom-3 left-3 right-3 text-center font-mono text-[0.6rem] uppercase tracking-[0.26em] text-white/85">
                  Dream Big · Ayush Singh
                </span>
              </div>
            </div>

            <p className="font-mono text-[0.68rem] uppercase tracking-[0.28em] text-white/75">
              {pct < 100 ? "Preparing Universe" : "Entering"}
            </p>

            <div className="mt-3.5 w-[min(78vw,18rem)]">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10 p-[1px] ring-1 ring-white/15">
                <div
                  className="h-full rounded-full transition-[width] duration-200 ease-out"
                  style={{
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${accentHex}, ${secondaryHex}, #ffffff)`,
                  }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-[0.64rem] tracking-[0.2em] text-white/55">
                <span>AYUSH SINGH</span>
                <span className="tabular-nums text-white/90">{pct}%</span>
              </div>
            </div>
          </motion.div>
        )}

        {stage === "ayush" && (
          <motion.div
            key="ayush"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center justify-center select-none"
          >
            <div className="flex items-center justify-center gap-1 sm:gap-2">
              {AYUSH_LETTERS.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{ opacity: 0, y: -88, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.048,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="font-display text-[clamp(2.6rem,10vw,8.8rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em] bg-gradient-to-b from-white via-[#eef0f5] to-[#7c818d] bg-clip-text text-transparent will-change-transform"
                  style={{ filter: `drop-shadow(0 0 24px ${accentHex}66)` }}
                >
                  {char}
                </motion.span>
              ))}
            </div>
            <motion.span
              initial={{ opacity: 0, y: -18, letterSpacing: "0.45em" }}
              animate={{ opacity: 0.78, y: 0, letterSpacing: "0.34em" }}
              transition={{ duration: 0.38, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 font-mono text-[0.68rem] uppercase text-white/75"
            >
              SINGH
            </motion.span>
          </motion.div>
        )}

        {stage === "glitch" && (
          <motion.div
            key="glitch"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.08 }}
            className="relative flex items-center justify-center select-none"
          >
            <motion.span
              aria-hidden="true"
              animate={{
                x: [-6, 8, -4, 5, -2, 0],
                y: [2, -3, 1, -2, 0],
                skewX: [8, -10, 6, -4, 0],
              }}
              transition={{ duration: 0.42, ease: "linear" }}
              className="pointer-events-none absolute font-display text-[clamp(2.5rem,9.8vw,8.6rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em] opacity-80 mix-blend-screen"
              style={{
                color: accentHex,
                clipPath: "inset(14% 0 42% 0)",
              }}
            >
              {glitchText}
            </motion.span>

            <motion.span
              aria-hidden="true"
              animate={{
                x: [6, -9, 5, -6, 2, 0],
                y: [-2, 3, -1, 2, 0],
                skewX: [-7, 9, -5, 3, 0],
              }}
              transition={{ duration: 0.42, ease: "linear" }}
              className="pointer-events-none absolute font-display text-[clamp(2.5rem,9.8vw,8.6rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em] opacity-80 mix-blend-screen"
              style={{
                color: secondaryHex,
                clipPath: "inset(52% 0 12% 0)",
              }}
            >
              {glitchText}
            </motion.span>

            <motion.span
              animate={{
                x: [0, -3, 4, -2, 0],
                scale: [1.03, 0.98, 1.02, 1],
              }}
              transition={{ duration: 0.42, ease: "linear" }}
              className="relative font-display text-[clamp(2.5rem,9.8vw,8.6rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em] text-white"
              style={{ textShadow: `0 0 28px ${accentHex}aa` }}
            >
              {glitchText}
            </motion.span>

            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0.9 }}
              animate={{ scaleX: [0, 1.15, 0.4, 1], opacity: [0.9, 0.7, 0.9, 0] }}
              transition={{ duration: 0.42 }}
              className="pointer-events-none absolute inset-x-[-10vw] h-[2px]"
              style={{
                background: `linear-gradient(90deg, transparent, ${accentHex}, #ffffff, ${secondaryHex}, transparent)`,
                boxShadow: `0 0 20px ${accentHex}`,
              }}
            />
          </motion.div>
        )}

        {stage === "portfolio" && (
          <motion.div
            key="portfolio"
            initial={{ opacity: 0.92, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center select-none"
          >
            <div className="flex items-center justify-center overflow-hidden">
              {PORTFOLIO_LETTERS.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{ y: idx % 2 === 0 ? -12 : 12, opacity: 0.65 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.24,
                    delay: idx * 0.016,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="font-display text-[clamp(2.5rem,9.8vw,8.6rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em] bg-gradient-to-b from-white via-[#eceef2] to-[#7f8491] bg-clip-text text-transparent"
                  style={{ filter: `drop-shadow(0 0 26px ${accentHex}55)` }}
                >
                  {char}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {stage !== "exiting" && (
        <span className="pointer-events-none fixed bottom-6 font-mono text-[0.58rem] uppercase tracking-[0.26em] text-white/35">
          Click anywhere to skip
        </span>
      )}
    </div>
  );
}
