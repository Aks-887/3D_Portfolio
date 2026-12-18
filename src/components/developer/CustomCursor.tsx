"use client";

import { useEffect, useRef } from "react";

/**
 * 120fps lerp-smoothed custom cursor using direct DOM transforms (zero React re-renders).
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const target = { x: -100, y: -100 };
    const dot = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let hovered = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
    };

    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      hovered = !!t?.closest(
        "a, button, .btn-hand, .sketch-card, .tag-pill, .nav-link, .photo-frame"
      );
    };

    const tick = () => {
      rafId = 0;
      if (document.hidden) return;
      dot.x += (target.x - dot.x) * 0.45;
      dot.y += (target.y - dot.y) * 0.45;
      ring.x += (target.x - ring.x) * 0.16;
      ring.y += (target.y - ring.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dot.x - 4}px, ${dot.y - 4}px, 0) scale(${hovered ? 2.2 : 1})`;
        dotRef.current.style.background = hovered ? "#e63946" : "#1a1a1a";
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x - 17}px, ${ring.y - 17}px, 0) scale(${hovered ? 1.45 : 1})`;
        ringRef.current.style.borderColor = hovered
          ? "#e63946"
          : "rgba(26, 26, 26, 0.35)";
      }
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("mouseover", onOver);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
    </>
  );
}
