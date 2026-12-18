"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface KageLight {
  color: { set: (hex: string) => void; setRGB: (r: number, g: number, b: number) => void };
  intensity?: number;
}

interface KageMaterial {
  color?: { set: (hex: string) => void; setRGB: (r: number, g: number, b: number) => void };
  map?: { image?: unknown; needsUpdate?: boolean };
  needsUpdate?: boolean;
}

interface KageHandle {
  fallback?: boolean;
  setPaused?: (paused: boolean) => void;
  WORD?: {
    group?: unknown;
    glyphs?: Array<{ visible?: boolean }>;
  };
  WORLD?: {
    moon?: { material?: KageMaterial };
    moonHalo?: { material?: KageMaterial };
    hallHalo?: { material?: KageMaterial };
    moonLight?: KageLight;
    hallLight?: KageLight;
    lanternLights?: KageLight[];
  };
  scene?: {
    remove: (obj: unknown) => void;
    fog?: { color?: { setRGB: (r: number, g: number, b: number) => void } };
    traverse?: (cb: (obj: unknown) => void) => void;
  };
  RIG?: {
    prog?: number;
    smooth?: number;
  };
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.88, 0.14, 0.11];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function paintRadialCanvas(
  canvas: HTMLCanvasElement,
  r: number,
  g: number,
  b: number,
  innerAlpha: number,
  midAlpha: number
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const R = Math.round(r * 255);
  const G = Math.round(g * 255);
  const B = Math.round(b * 255);
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.5);
  grad.addColorStop(0, `rgba(${R},${G},${B},${innerAlpha})`);
  grad.addColorStop(0.38, `rgba(${R},${G},${B},${midAlpha})`);
  grad.addColorStop(1, `rgba(${R},${G},${B},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function syncKageScene(win: Window & { __kage?: KageHandle }, primaryColor: string) {
  const kage = win.__kage;
  if (!kage || kage.fallback) return false;

  // 1. Completely remove the 3D "KAGE" wordmark from the Three.js scene
  if (kage.WORD?.group && kage.scene) {
    kage.scene.remove(kage.WORD.group);
    kage.WORD.glyphs?.forEach((g) => {
      g.visible = false;
    });
  }

  // 2. Apply active portfolio palette to moon, halo, lights, and atmospheric fog
  const [r, g, b] = hexToRgbNorm(primaryColor);
  const world = kage.WORLD;

  if (world?.moon?.material?.color) {
    world.moon.material.color.setRGB(0.2 + r * 3.3, 0.2 + g * 3.3, 0.22 + b * 3.3);
  }

  if (world?.moonHalo?.material) {
    const img = world.moonHalo.material.map?.image;
    if (img instanceof HTMLCanvasElement) {
      paintRadialCanvas(img, Math.min(1, r * 0.85 + 0.15), Math.min(1, g * 0.85 + 0.15), Math.min(1, b * 0.85 + 0.15), 0.9, 0.28);
      if (world.moonHalo.material.map) {
        world.moonHalo.material.map.needsUpdate = true;
      }
    }
    world.moonHalo.material.color?.setRGB(1, 1, 1);
  }

  if (world?.hallHalo?.material) {
    const img = world.hallHalo.material.map?.image;
    if (img instanceof HTMLCanvasElement) {
      paintRadialCanvas(img, r * 0.7 + 0.25, g * 0.7 + 0.25, b * 0.7 + 0.25, 0.72, 0.2);
      if (world.hallHalo.material.map) {
        world.hallHalo.material.map.needsUpdate = true;
      }
    }
  }

  if (world?.moonLight?.color) {
    world.moonLight.color.setRGB(r * 0.9 + 0.1, g * 0.9 + 0.1, b * 0.9 + 0.1);
  }

  if (world?.hallLight?.color) {
    world.hallLight.color.setRGB(0.35 + r * 0.65, 0.32 + g * 0.65, 0.28 + b * 0.65);
  }

  if (world?.lanternLights) {
    world.lanternLights.forEach((lt) => {
      lt.color.setRGB(0.4 + r * 0.6, 0.35 + g * 0.6, 0.26 + b * 0.65);
    });
  }

  if (kage.scene?.fog?.color) {
    kage.scene.fog.color.setRGB(0.018 + r * 0.032, 0.022 + g * 0.032, 0.028 + b * 0.04);
  }

  return true;
}

export function KageBackground({
  primaryColor = "#e0231c",
  active = true,
  visible = true,
  onReady,
}: {
  primaryColor?: string;
  active?: boolean;
  visible?: boolean;
  onReady?: () => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const colorRef = useRef(primaryColor);
  colorRef.current = primaryColor;
  const activeRef = useRef(active);
  activeRef.current = active;
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const readyFiredRef = useRef(false);
  const lastSizeRef = useRef({ w: 0, h: 0 });
  const [mounted, setMounted] = useState(false);
  const [frameReady, setFrameReady] = useState(false);
  const [hasRevealedOnce, setHasRevealedOnce] = useState(false);

  useEffect(() => {
    setMounted(true);
    lastSizeRef.current = { w: window.innerWidth, h: window.innerHeight };
  }, []);

  useEffect(() => {
    if (active && visible && frameReady && !hasRevealedOnce) {
      const t = setTimeout(() => setHasRevealedOnce(true), 520);
      return () => clearTimeout(t);
    }
  }, [active, visible, frameReady, hasRevealedOnce]);

  const syncScrollNow = useCallback(() => {
    if (!activeRef.current) return;
    const frame = iframeRef.current;
    const win = frame?.contentWindow as (Window & { __kage?: KageHandle }) | null;
    const doc = frame?.contentDocument;
    if (!win || !doc) return;

    const parentMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / parentMax));
    const childMax = Math.max(0, doc.documentElement.scrollHeight - win.innerHeight);

    if (childMax > 10) {
      win.scrollTo(0, ratio * childMax);
    } else if (win.__kage?.RIG) {
      win.__kage.RIG.prog = ratio * 4;
    }
  }, []);

  // Pause/resume Kage WebGL loop immediately when leaving or returning to "/"
  useEffect(() => {
    const win = iframeRef.current?.contentWindow as (Window & { __kage?: KageHandle }) | null;
    if (!win?.__kage) return;
    win.__kage.setPaused?.(!active);
    if (active) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w !== lastSizeRef.current.w || h !== lastSizeRef.current.h) {
        lastSizeRef.current = { w, h };
        win.dispatchEvent(new Event("resize"));
      }
      syncScrollNow();
      requestAnimationFrame(() => syncScrollNow());
    }
  }, [active, syncScrollNow]);

  // Sync parent smooth scroll & pointer movement cleanly into Kage's Three.js background scene
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let pointerRaf = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const syncScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        syncScrollNow();
      });
    };

    const syncPointer = (e: PointerEvent) => {
      if (reduceMotion || document.hidden || e.pointerType === "touch") return;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      if (pointerRaf) return;
      pointerRaf = requestAnimationFrame(() => {
        pointerRaf = 0;
        const win = iframeRef.current?.contentWindow;
        if (!win) return;
        win.dispatchEvent(
          new MouseEvent("pointermove", {
            clientX: lastPointerX,
            clientY: lastPointerY,
            bubbles: true,
          })
        );
      });
    };

    syncScrollNow();
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("pointermove", syncPointer, { passive: true });
    window.addEventListener("resize", syncScroll, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (pointerRaf) cancelAnimationFrame(pointerRaf);
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("pointermove", syncPointer);
      window.removeEventListener("resize", syncScroll);
    };
  }, [active, syncScrollNow]);

  // Re-apply palette colors to Kage's 3D scene immediately whenever the user switches palettes
  useEffect(() => {
    const win = iframeRef.current?.contentWindow as (Window & { __kage?: KageHandle }) | null;
    if (win) {
      syncKageScene(win, primaryColor);
    }
  }, [primaryColor]);

  const applyScene = useCallback(
    (frame: HTMLIFrameElement) => {
      iframeRef.current = frame;
      const doc = frame.contentDocument;
      const win = frame.contentWindow as (Window & { __kage?: KageHandle }) | null;
      if (!doc || !win) return;

      // Isolate Kage's WebGL canvas layer and preserve natural document height so Kage's
      // scroll chapters & camera spline work smoothly while hiding any iframe scrollbar.
      const canvas = doc.querySelector<HTMLElement>("canvas");
      if (canvas) {
        canvas.setAttribute("data-threeui-background-layer", "");
        canvas.setAttribute("data-threeui-background-fill", "");
      }
      doc.documentElement.setAttribute("data-threeui-presentation", "background");

      doc.getElementById("kage-bg-scroll-override")?.remove();
      const style = doc.createElement("style");
      style.id = "kage-bg-scroll-override";
      style.textContent = `
        html[data-threeui-presentation="background"],
        html[data-threeui-presentation="background"] body {
          width: 100% !important;
          height: auto !important;
          min-height: 100% !important;
          overflow-y: auto !important;
          overflow-x: hidden !important;
          scrollbar-width: none !important;
        }
        html[data-threeui-presentation="background"] body::-webkit-scrollbar {
          display: none !important;
        }
        #pre, #grain, #vignette, #nav, #cursor, .fg {
          display: none !important;
        }
        html[data-threeui-presentation="background"] body * {
          visibility: hidden !important;
          pointer-events: none !important;
        }
        html[data-threeui-presentation="background"] [data-threeui-background-layer],
        html[data-threeui-presentation="background"] [data-threeui-background-layer] * {
          visibility: visible !important;
        }
        html[data-threeui-presentation="background"] [data-threeui-background-fill] {
          position: fixed !important;
          inset: 0 !important;
          width: 100vw !important;
          height: 100dvh !important;
          max-width: none !important;
          max-height: none !important;
          margin: 0 !important;
          transform: none !important;
        }
      `;
      doc.head?.appendChild(style);

      doc.body?.classList.remove("is-locked");

      // Wait for Kage's async WebGL boot sequence to populate window.__kage, then strip "KAGE",
      // apply the active palette, recompute chapter scroll anchors, and sync scroll position.
      let tries = 0;
      const pollReady = () => {
        tries += 1;
        if (syncKageScene(win, colorRef.current)) {
          win.dispatchEvent(new Event("resize"));
          syncScrollNow();
          if (!activeRef.current) {
            win.__kage?.setPaused?.(true);
          }
          if (!readyFiredRef.current) {
            readyFiredRef.current = true;
            onReadyRef.current?.();
          }
          return;
        }
        if (tries < 240) {
          win.requestAnimationFrame(pollReady);
        } else if (!readyFiredRef.current) {
          readyFiredRef.current = true;
          onReadyRef.current?.();
        }
      };
      win.requestAnimationFrame(pollReady);
    },
    [syncScrollNow]
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#05070a] ${
        hasRevealedOnce ? "" : "transition-opacity duration-500 ease-out"
      }`}
      style={{
        opacity: active && visible ? 1 : 0,
        visibility: active ? "visible" : "hidden",
      }}
    >
      <div className="relative h-full w-full overflow-hidden bg-[#080808]">
        {mounted && (
          <iframe
            title="Kage 3D Background"
            src="/landing-pages/kage.html?q=low&post=0&shadow=0&dpr=1.15&bg=1"
            sandbox="allow-scripts allow-same-origin"
            referrerPolicy="no-referrer"
            loading="eager"
            onLoad={(e) => {
              applyScene(e.currentTarget);
              setFrameReady(true);
            }}
            className="absolute inset-0 block h-full w-full border-0 bg-[#080808]"
            style={{
              opacity: frameReady ? 1 : 0,
              pointerEvents: "none",
              transition: "opacity 400ms ease",
            }}
          />
        )}
      </div>
      {/* Palette-reactive atmospheric glow + subtle darkening veil so foreground typography stays crisp */}
      <div
        className="pointer-events-none absolute inset-0 transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at 72% 22%, ${primaryColor}22 0%, transparent 56%), rgba(0, 0, 0, 0.34)`,
        }}
      />
    </div>
  );
}
