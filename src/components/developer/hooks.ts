"use client";

import { useEffect, useRef, useState, useCallback } from "react";

/* ===== Scroll reveal observer (single pass, GPU-friendly) ===== */
export function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    const selectors =
      ".reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-rotate, .stagger, .draw-line";
    const els = Array.from(document.querySelectorAll(selectors));
    if (els.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    for (const el of els) io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/* ===== Typewriter effect (leak-free cleanup) ===== */
export function useTypewriter(words: string[], speed = 85, pause = 1600) {
  const [text, setText] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[wordIdx] ?? "";
    let pauseTimer: ReturnType<typeof setTimeout> | null = null;

    const stepTimer = setTimeout(
      () => {
        if (!deleting) {
          const next = charIdx + 1;
          setText(word.slice(0, next));
          if (next >= word.length) {
            pauseTimer = setTimeout(() => setDeleting(true), pause);
          } else {
            setCharIdx(next);
          }
        } else {
          const next = charIdx - 1;
          setText(word.slice(0, Math.max(0, next)));
          if (next <= 0) {
            setDeleting(false);
            setWordIdx((w) => (w + 1) % words.length);
            setCharIdx(0);
          } else {
            setCharIdx(next);
          }
        }
      },
      deleting ? speed / 2 : speed
    );

    return () => {
      clearTimeout(stepTimer);
      if (pauseTimer) clearTimeout(pauseTimer);
    };
  }, [charIdx, deleting, wordIdx, words, speed, pause]);

  return text;
}

/* ===== Smooth eased counter animation ===== */
export function useCountUp(end: number, duration = 1600, trigger = true) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!trigger || started) return;
    const node = ref.current;
    if (!node) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [trigger, started]);

  useEffect(() => {
    if (!started) return;
    let rafId = 0;
    let startTime = 0;

    const tick = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const t = Math.min((timestamp - startTime) / duration, 1);
      // easeOutCubic for natural deceleration
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * end));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [started, end, duration]);

  return { count, ref };
}

/* ===== Magnetic element (GPU translate3d, desktop hover) ===== */
export function useMagnetic(strength = 0.26) {
  const ref = useRef<HTMLElement>(null);

  const onMove = useCallback(
    (e: React.MouseEvent) => {
      if (!ref.current) return;
      if (window.matchMedia("(pointer: coarse)").matches) return;
      const rect = ref.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * strength;
      const dy = (e.clientY - cy) * strength;
      ref.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    },
    [strength]
  );

  const onLeave = useCallback(() => {
    if (!ref.current) return;
    ref.current.style.transform = "translate3d(0, 0, 0)";
  }, []);

  return { ref, onMove, onLeave };
}
