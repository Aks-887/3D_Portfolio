"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface CreativeOpeningLoaderProps {
  progress: number;
  ready: boolean;
  accentHex: string;
  secondaryHex: string;
  onHandoff?: () => void;
  onFinish: () => void;
}

type LoaderStage = "preparing" | "title" | "curtain" | "done";

export function CreativeOpeningLoader({
  progress,
  ready,
  accentHex,
  secondaryHex,
  onHandoff,
  onFinish,
}: CreativeOpeningLoaderProps) {
  const [stage, setStage] = useState<LoaderStage>("preparing");
  const startedRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const onHandoffRef = useRef(onHandoff);
  onHandoffRef.current = onHandoff;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const clearTimers = () => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(() => {
    if (!ready || startedRef.current) return;
    startedRef.current = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onHandoffRef.current?.();
      setStage("curtain");
      timersRef.current.push(
        setTimeout(() => {
          setStage("done");
          onFinishRef.current();
        }, 140)
      );
      return clearTimers;
    }

    timersRef.current = [
      setTimeout(() => setStage("title"), 150),
      setTimeout(() => {
        onHandoffRef.current?.();
        setStage("curtain");
      }, 780),
      setTimeout(() => {
        setStage("done");
        onFinishRef.current();
      }, 1260),
    ];

    return clearTimers;
  }, [ready]);

  const skipIntro = () => {
    if (stage === "curtain" || stage === "done") return;
    clearTimers();
    onHandoffRef.current?.();
    setStage("curtain");
    timersRef.current.push(
      setTimeout(() => {
        setStage("done");
        onFinishRef.current();
      }, 220)
    );
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skipIntro();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  if (stage === "done") return null;

  const pct = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading Creative Studio ${pct}%`}
      onClick={skipIntro}
      className={`fixed inset-0 z-[110] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#F8F7F4] px-6 text-[#18171A] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        stage === "curtain"
          ? "pointer-events-none opacity-0 -translate-y-4"
          : "opacity-100 translate-y-0"
      }`}
    >
      {/* Crisp Daylight Diffused Studio Accent Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[130px]"
        style={{
          background: `radial-gradient(circle, ${accentHex}, ${secondaryHex}, transparent 75%)`,
        }}
      />

      {/* Minimal Top Signature */}
      <div className="pointer-events-none absolute top-7 inset-x-7 sm:inset-x-12 flex items-center justify-between text-xs tracking-[0.2em] text-neutral-500">
        <div className="flex items-center gap-3">
          <span className="font-display text-lg tracking-[0.06em] text-[#18171A]">
            AV
          </span>
          <span className="h-3.5 w-[1px] bg-black/15" />
          <span className="font-script text-2xl text-[#18171A] tracking-normal">
            Ayush Singh
          </span>
        </div>
        <span className="hidden sm:inline font-body uppercase text-[0.65rem] text-neutral-500">
          Creative Direction &amp; Visual Studio
        </span>
      </div>

      <AnimatePresence mode="wait">
        {stage === "preparing" && (
          <motion.div
            key="preparing"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            <div className="relative mb-7 flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-full border border-black/10"
              />
              <div
                className="relative h-[min(52vw,220px)] w-[min(42vw,174px)] overflow-hidden rounded-t-full rounded-b-2xl border border-black/15 bg-white p-1.5 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.22)]"
              >
                <div className="relative h-full w-full overflow-hidden rounded-t-full rounded-b-xl">
                  <img
                    src="/Designer/_web/display/self-camera-canopy.webp"
                    alt="Ayush Singh"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_18%] scale-105"
                  />
                </div>
              </div>
            </div>

            <p className="font-script text-3xl sm:text-4xl text-[#18171A]">
              Preparing Lenses &amp; Frames
            </p>

            <div className="mt-5 w-[min(74vw,17.5rem)]">
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-black/10">
                <div
                  className="h-full transition-[width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${accentHex}, #18171A, ${secondaryHex})`,
                  }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between font-body text-[0.68rem] uppercase tracking-[0.18em] text-neutral-500">
                <span>{pct < 100 ? "Loading Studio Assets" : "Ready"}</span>
                <span className="tabular-nums text-[#18171A]">{pct}%</span>
              </div>
            </div>
          </motion.div>
        )}

        {(stage === "title" || stage === "curtain") && (
          <motion.div
            key="title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center text-center select-none"
          >
            <p className="mb-3 font-body text-[0.7rem] uppercase tracking-[0.32em] text-neutral-500">
              Lens · Frame · Motion
            </p>
            <h1
              className="font-display font-medium tracking-[-0.02em] text-[#18171A] leading-[0.96]"
              style={{ fontSize: "clamp(2.5rem, 7.6vw, 6.2rem)" }}
            >
              Ayush{" "}
              <span
                className="font-serif-accent italic font-normal"
                style={{ color: accentHex }}
              >
                Studio.
              </span>
            </h1>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.4, delay: 0.06 }}
              className="mt-5 h-[1.5px] w-44 sm:w-64 origin-center opacity-75"
              style={{
                background: `linear-gradient(90deg, transparent, ${accentHex}, #18171A, ${secondaryHex}, transparent)`,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          skipIntro();
        }}
        className="fixed bottom-7 right-7 z-20 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-black/15 bg-white/85 px-4 py-1.5 font-body text-xs uppercase tracking-[0.16em] text-[#18171A] backdrop-blur-md transition-colors hover:border-black"
      >
        Skip →
      </button>
    </div>
  );
}
