"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";

interface PortraitParticle {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  delay: number;
  isEmber?: boolean;
}

interface PortraitBucket {
  color: string;
  alpha: number;
  particles: PortraitParticle[];
}

interface SmokePuff {
  xNorm: number;
  yNorm: number;
  radius: number;
  speedY: number;
  speedX: number;
  alpha: number;
  phase: number;
  tinted: boolean;
}

interface CachedPortraitSample {
  compact: boolean;
  buckets: PortraitBucket[];
  ambient: PortraitParticle[];
  maskedCanvas: HTMLCanvasElement | null;
}

let cachedPortraitSample: CachedPortraitSample | null = null;

function makeSmokeSprite(hex: string, alphaCenter: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  if (!g) return c;

  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) || 210;
  const gr = parseInt(clean.slice(2, 4), 16) || 215;
  const b = parseInt(clean.slice(4, 6), 16) || 225;

  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, `rgba(${r},${gr},${b},${alphaCenter})`);
  grad.addColorStop(0.45, `rgba(${r},${gr},${b},${alphaCenter * 0.45})`);
  grad.addColorStop(1, `rgba(${r},${gr},${b},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return c;
}

export function ParticlePortraitHero({
  ready,
  particlesActive = true,
  isInitialLoad = true,
  accentHex,
  secondaryHex,
  onExploreClick,
}: {
  ready: boolean;
  particlesActive?: boolean;
  isInitialLoad?: boolean;
  accentHex: string;
  secondaryHex: string;
  onExploreClick: () => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleSlotRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [centerOffsetY, setCenterOffsetY] = useState<number>(-280);
  const accentRef = useRef(accentHex);
  const secondaryRef = useRef(secondaryHex);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Compute exact pixel offset from center of viewport down to hero H1 resting slot (untransformed wrapper)
  useEffect(() => {
    if (!isInitialLoad || ready) return;
    const measure = () => {
      const el = titleSlotRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const elCenter = rect.top + rect.height * 0.5;
      setCenterOffsetY(Math.round(window.innerHeight * 0.5 - elCenter));
    };
    measure();
    void document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, [isInitialLoad, ready]);
  const smokeSpritesRef = useRef<{
    silver: HTMLCanvasElement | null;
    tinted: HTMLCanvasElement | null;
  }>({ silver: null, tinted: null });

  useEffect(() => {
    accentRef.current = accentHex;
    secondaryRef.current = secondaryHex;
    if (typeof document !== "undefined") {
      smokeSpritesRef.current = {
        silver: makeSmokeSprite("#cdd2dc", 0.18),
        tinted: makeSmokeSprite(accentHex, 0.14),
      };
    }
  }, [accentHex, secondaryHex]);

  // Sample & animate particle portrait ONLY once the intro loader/slide-down settles (60fps intro!)
  useEffect(() => {
    if (!mounted || !particlesActive) return;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    smokeSpritesRef.current = {
      silver: makeSmokeSprite("#cdd2dc", 0.18),
      tinted: makeSmokeSprite(accentRef.current, 0.14),
    };

    let disposed = false;
    let raf = 0;
    let portraitBuckets: PortraitBucket[] = [];
    let ambientParticles: PortraitParticle[] = [];
    let maskedPortraitCanvas: HTMLCanvasElement | null = null;
    let formStart = 0;

    let seed = 9001;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const smokePuffs: SmokePuff[] = Array.from({ length: 8 }, (_, idx) => ({
      xNorm: 0.1 + rand() * 0.8,
      yNorm: 0.35 + rand() * 0.72,
      radius: 190 + rand() * 210,
      speedY: 0.018 + rand() * 0.025,
      speedX: (rand() - 0.5) * 0.018,
      alpha: 0.35 + rand() * 0.38,
      phase: rand() * Math.PI * 2,
      tinted: idx % 3 === 0,
    }));

    const pointer = { x: -9999, y: -9999, active: false };
    let scrollDisperse = 0;
    let scrollY = window.scrollY;
    let lastScrollY = window.scrollY;
    let scrollVel = 0;

    const isCompactDevice = window.innerWidth < 768;

    const applySample = (sample: CachedPortraitSample) => {
      portraitBuckets = sample.buckets.map((b) => ({
        ...b,
        particles: b.particles.map((p) => ({ ...p, vx: 0, vy: 0 })),
      }));
      ambientParticles = sample.ambient.map((p) => ({ ...p, vx: 0, vy: 0 }));
      maskedPortraitCanvas = sample.maskedCanvas;
      if (readyRef.current) formStart = performance.now();
    };

    const img = new Image();
    if (cachedPortraitSample && cachedPortraitSample.compact === isCompactDevice) {
      applySample(cachedPortraitSample);
    } else {
      img.src = encodeURI("/Landing Photos/02_formal_sunglasses.png");
      img.onload = () => {
        if (disposed) return;

        const sw = isCompactDevice ? 150 : 220;
        const sh = sw;
      const off = document.createElement("canvas");
      off.width = sw;
      off.height = sh;
      const octx = off.getContext("2d");
      if (!octx) return;

      octx.drawImage(img, 0, 0, sw, sh);
      const { data } = octx.getImageData(0, 0, sw, sh);

      // Build subtle feathered monochrome portrait under-glow layer for crisp facial readability
      const under = document.createElement("canvas");
      under.width = sw;
      under.height = sh;
      const uctx = under.getContext("2d");
      if (uctx) {
        const uImg = uctx.createImageData(sw, sh);
        const ud = uImg.data;
        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            const idx = (y * sw + x) * 4;
            const nx = (x / sw) * 2 - 1;
            const ny = (y / sh) * 2 - 1;
            const lum =
              (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;

            const headDist = Math.sqrt((nx * 2.15) ** 2 + ((ny + 0.25) * 1.85) ** 2);
            const torsoDist = Math.sqrt((nx * 1.15) ** 2 + ((ny - 0.65) * 1.8) ** 2);
            const mask = Math.max(
              Math.max(0, 1 - Math.pow(headDist, 2.2)),
              Math.max(0, 1 - Math.pow(torsoDist, 2.2))
            );
            const outerZone = Math.min(
              1,
              Math.max(0, Math.sqrt((nx * 1.6) ** 2 + (ny * 1.15) ** 2) - 0.36) * 2.5
            );
            const bgCut = Math.max(0, (lum - 0.52) / 0.24) * outerZone;
            const a = Math.max(0, Math.min(1, mask * (1 - bgCut))) * Math.max(0, (1 - ny) * 0.85);

            // Silver-monochrome subtle tint
            const mono = Math.min(255, Math.round(lum * 255 * 1.05));
            ud[idx] = mono;
            ud[idx + 1] = mono;
            ud[idx + 2] = Math.min(255, mono + 8);
            ud[idx + 3] = Math.round(a * 255);
          }
        }
        uctx.putImageData(uImg, 0, 0);
        maskedPortraitCanvas = under;
      }

      const getLum = (x: number, y: number) => {
        const idx = (y * sw + x) * 4;
        return (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
      };

      // 8 brightness levels x 2 alpha tiers = 16 batched draw calls/frame for ~12,000+ particles
      const TONE_LEVELS = 8;
      const ALPHA_TIERS = 2;
      const buckets: PortraitBucket[] = [];
      for (let t = 0; t < TONE_LEVELS; t++) {
        const lumVal = Math.round(52 + (t / (TONE_LEVELS - 1)) * 203);
        const r = lumVal;
        const g = lumVal;
        const b = Math.min(255, lumVal + 8);
        for (let aTier = 0; aTier < ALPHA_TIERS; aTier++) {
          buckets.push({
            color: `rgb(${r},${g},${b})`,
            alpha: aTier === 0 ? 0.5 : 0.92,
            particles: [],
          });
        }
      }

      for (let y = 2; y < sh - 2; y += 2) {
        for (let x = 2; x < sw - 2; x += 2) {
          const idx = (y * sw + x) * 4;
          const nx = (x / sw) * 2 - 1;
          const ny = (y / sh) * 2 - 1;

          // Tight bust mask matching Ayush's head + suit shoulders
          const headDist = Math.sqrt((nx * 2.15) ** 2 + ((ny + 0.25) * 1.85) ** 2);
          const torsoDist = Math.sqrt((nx * 1.15) ** 2 + ((ny - 0.65) * 1.8) ** 2);
          const mask = Math.max(
            Math.max(0, 1 - Math.pow(headDist, 2.2)),
            Math.max(0, 1 - Math.pow(torsoDist, 2.2))
          );
          if (mask <= 0.05) continue;

          const lum = getLum(x, y);
          // Key out bright outer wall background around his shoulders/head
          const outerZone = Math.min(
            1,
            Math.max(0, Math.sqrt((nx * 1.6) ** 2 + (ny * 1.15) ** 2) - 0.38) * 2.6
          );
          if (lum > 0.56 && outerZone > 0.45) continue;

          // Sobel-style directional gradient so glasses, eyes, mustache & lapels are razor sharp
          const gx =
            Math.abs(getLum(x + 1, y) - getLum(x - 1, y)) +
            Math.abs(getLum(x + 1, y - 1) - getLum(x - 1, y - 1));
          const gy =
            Math.abs(getLum(x, y + 1) - getLum(x, y - 1)) +
            Math.abs(getLum(x - 1, y + 1) - getLum(x - 1, y - 1));
          const edge = Math.min(1, (gx + gy) * 1.4);

          const isInnerFace = headDist < 0.72;
          const detailWeight = isInnerFace
            ? lum * 0.75 + edge * 1.45
            : lum * 0.45 + edge * 1.65;

          if (detailWeight * mask < 0.14 && rand() > 0.14) continue;

          // Blend photo luminance toward crisp silver-white monochrome for unmistakable likeness
          const avgTone = Math.min(
            1,
            ((data[idx] + data[idx + 1] + data[idx + 2]) / (3 * 255)) * 0.45 + lum * 0.55 + 0.1
          );
          const toneIdx = Math.min(TONE_LEVELS - 1, Math.max(0, Math.floor(avgTone * TONE_LEVELS)));
          const particleAlpha = Math.min(0.98, (0.34 + detailWeight * 0.85) * mask);
          const alphaTier = particleAlpha >= 0.68 ? 1 : 0;

          // Start scattered across the entire full-screen viewport, then fly inward to form Ayush's portrait
          const sxFull = (rand() * 2 - 1) * 1.06;
          const syFull = (rand() * 2 - 1) * 1.06;

          buckets[toneIdx * ALPHA_TIERS + alphaTier].particles.push({
            tx: nx,
            ty: ny,
            sx: sxFull,
            sy: syFull,
            vx: 0,
            vy: 0,
            size: isInnerFace
              ? 0.9 + Math.min(0.85, detailWeight * 0.9)
              : 1.0 + Math.min(1.15, detailWeight * 1.1),
            alpha: particleAlpha,
            phase: rand() * Math.PI * 2,
            delay: rand() * 0.28,
          });
        }
      }

      // Ambient starlight + ember sparks (scaled cleanly for mobile vs desktop)
      const builtAmbient: PortraitParticle[] = [];
      const ambientCount = isCompactDevice ? 160 : 320;
      const emberCount = isCompactDevice ? 30 : 55;
      for (let i = 0; i < ambientCount; i++) {
        const sx = (rand() - 0.5) * 2.1;
        const sy = (rand() - 0.5) * 2.1;
        builtAmbient.push({
          tx: sx,
          ty: sy,
          sx,
          sy,
          vx: 0,
          vy: 0,
          size: 0.8 + rand() * 1.4,
          alpha: 0.22 + rand() * 0.42,
          phase: rand() * Math.PI * 2,
          delay: 0,
          isEmber: i < emberCount,
        });
      }

      const builtBuckets = buckets.filter((b) => b.particles.length > 0);
      cachedPortraitSample = {
        compact: isCompactDevice,
        buckets: builtBuckets,
        ambient: builtAmbient,
        maskedCanvas: maskedPortraitCanvas,
      };
      portraitBuckets = builtBuckets;
      ambientParticles = builtAmbient;
      if (readyRef.current) formStart = performance.now();
      };
    }

    let cachedW = Math.max(1, window.innerWidth);
    let cachedH = Math.max(1, window.innerHeight);

    const resize = () => {
      cachedW = Math.max(1, window.innerWidth);
      cachedH = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, cachedW < 768 ? 1.25 : 1.5);
      canvas.width = Math.max(1, Math.round(cachedW * dpr));
      canvas.height = Math.max(1, Math.round(cachedH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const aimPointer = (clientX: number, clientY: number) => {
      pointer.x = clientX;
      pointer.y = clientY;
      pointer.active = true;
    };
    const onPointerMove = (e: PointerEvent) => aimPointer(e.clientX, e.clientY);
    const onPointerDown = (e: PointerEvent) => aimPointer(e.clientX, e.clientY);
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
      const dy = scrollY - lastScrollY;
      lastScrollY = scrollY;
      scrollVel = Math.max(-60, Math.min(60, scrollVel + dy * 0.35));
      const h = Math.max(1, cachedH);
      scrollDisperse = Math.min(1, Math.max(0, scrollY / (h * 0.68)));
      if (scrollDisperse < 1 && !raf && !document.hidden && !disposed) {
        lastTime = performance.now();
        raf = requestAnimationFrame(render);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastTime = performance.now();

    const scheduleNext = () => {
      if (!disposed && !raf && !document.hidden) {
        lastTime = performance.now();
        raf = requestAnimationFrame(render);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      } else {
        scheduleNext();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const render = (now: number) => {
      raf = 0;
      if (disposed || document.hidden) return;
      if (scrollDisperse >= 1) {
        ctx.clearRect(0, 0, cachedW, cachedH);
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const w = cachedW;
      const h = cachedH;
      ctx.clearRect(0, 0, w, h);

      // Frame-rate-independent exponential damping for scroll velocity and particle repulsion
      scrollVel *= Math.exp(-7 * dt);
      const velDamp = Math.exp(-9 * dt);

      const tSec = now * 0.001;
      const { silver, tinted } = smokeSpritesRef.current;

      // 1. Curling volumetric smoke plumes across viewport
      if (silver && tinted && scrollDisperse < 0.98) {
        for (let i = 0; i < smokePuffs.length; i++) {
          const puff = smokePuffs[i];
          if (!reduceMotion) {
            puff.yNorm -= puff.speedY * dt;
            puff.xNorm += (puff.speedX + Math.sin(tSec * 0.4 + puff.phase) * 0.008) * dt;
            if (puff.yNorm < 0.12) {
              puff.yNorm = 1.08;
              puff.xNorm = 0.08 + ((puff.xNorm + 0.37) % 0.84);
            }
          }

          const fadeY =
            Math.min(1, Math.max(0, (puff.yNorm - 0.12) * 2.2)) *
            Math.min(1, Math.max(0, (1.1 - puff.yNorm) * 2.4));
          const alpha = puff.alpha * fadeY * (1 - scrollDisperse * 0.85);
          if (alpha <= 0.01) continue;

          const px = puff.xNorm * w;
          const py = puff.yNorm * h - scrollY * 0.18;
          const r = puff.radius * (1 + Math.sin(tSec * 0.35 + puff.phase) * 0.08);
          ctx.globalAlpha = alpha;
          ctx.drawImage(puff.tinted ? tinted : silver, px - r, py - r, r * 2, r * 2);
        }
        ctx.globalAlpha = 1;
      }

      // 2. Viewport-decoupled full-density particle portrait (16 batched draw calls) + scroll-bound ambient field
      if ((portraitBuckets.length > 0 || ambientParticles.length > 0) && readyRef.current) {
        if (!formStart) formStart = now;
        const elapsed = (now - formStart) * 0.001;
        const rawProgress = reduceMotion ? 1 : Math.min(1, elapsed / 1.85);
        const globalEase = 1 - Math.pow(1 - rawProgress, 4);
        const form = Math.max(0, globalEase * (1 - scrollDisperse));

        const scale = Math.min(w * 0.48, h * 0.42, 360);
        const scaleW = scale;
        const scaleH = scale;
        const cx = w * 0.5;
        const cy = h * 0.45 - scrollY * 0.28;
        const halfW = w * 0.5;
        const halfH = h * 0.5;
        const scatterSpanW = w * 0.52;
        const scatterSpanH = h * 0.52;

        const portraitScrollFade = Math.max(0, 1 - scrollDisperse * 1.12);
        const renderPortrait = portraitScrollFade > 0.02;

        if (renderPortrait && maskedPortraitCanvas && form > 0.42) {
          ctx.globalAlpha = Math.max(0, (form - 0.42) / 0.58) * 0.22 * portraitScrollFade;
          ctx.drawImage(
            maskedPortraitCanvas,
            cx - scaleW,
            cy - scaleH,
            scaleW * 2,
            scaleH * 2
          );
          ctx.globalAlpha = 1;
        }

        const driftAmp = 0.7 + (1 - form) * 14;
        const ptrRadiusSq = 92 * 92;
        const ptrActive = pointer.active && !reduceMotion;

        // Draw all ~12,000+ portrait particles in just <=16 batched path fills
        if (renderPortrait) {
          for (let b = 0; b < portraitBuckets.length; b++) {
            const bucket = portraitBuckets[b];
            const list = bucket.particles;
            const twinkle = 0.88 + 0.12 * Math.sin(tSec * 2.2 + b);
            ctx.fillStyle = bucket.color;
            ctx.globalAlpha = bucket.alpha * twinkle * portraitScrollFade;
            ctx.beginPath();

            for (let i = 0; i < list.length; i++) {
              const p = list[i];
              const startX = halfW + p.sx * scatterSpanW;
              const startY = halfH + p.sy * scatterSpanH;
              const endX = cx + p.tx * scaleW;
              const endY = cy + p.ty * scaleH;
              const localProgress = reduceMotion
                ? 1
                : Math.min(1, Math.max(0, (rawProgress - p.delay) / (1 - p.delay)));
              const localEase = 1 - Math.pow(1 - localProgress, 4);
              const tForm = Math.max(0, localEase * (1 - scrollDisperse));
              const swirl = Math.sin(tForm * Math.PI) * Math.sin(p.phase) * 34;
              const targetX = startX + (endX - startX) * tForm + swirl;
              const targetY = startY + (endY - startY) * tForm - Math.sin(tForm * Math.PI) * 18;

              let px = targetX + Math.cos(tSec * 0.9 + p.phase) * driftAmp;
              let py = targetY + Math.sin(tSec * 0.8 + p.phase) * driftAmp;

              if (scrollDisperse > 0.01) {
                px += Math.cos(p.phase) * scrollDisperse * (w * 0.22) + scrollVel * 0.25;
                py -= scrollDisperse * (h * 0.14);
              }

              if (ptrActive) {
                const dx = px - pointer.x;
                const dy = py - pointer.y;
                const distSq = dx * dx + dy * dy;
                if (distSq < ptrRadiusSq && distSq > 1) {
                  const dist = Math.sqrt(distSq);
                  const force = ((92 - dist) / 92) * 26;
                  p.vx += (dx / dist) * force * 0.15;
                  p.vy += (dy / dist) * force * 0.15;
                }
              }

              p.vx *= velDamp;
              p.vy *= velDamp;
              px += p.vx;
              py += p.vy;

              ctx.rect(px, py, p.size, p.size);
            }

            ctx.fill();
          }
        }

        // Draw ambient stars + embers scattered freely across viewport & bound to window scroll
        const emberSplit = ambientParticles.findIndex((p) => !p.isEmber);
        const startStars = emberSplit === -1 ? ambientParticles.length : emberSplit;
        ctx.fillStyle = "#f4f5f8";
        ctx.globalAlpha = 0.42;
        ctx.beginPath();
        for (let i = startStars; i < ambientParticles.length; i++) {
          const p = ambientParticles[i];
          const startX = halfW + p.sx * scatterSpanW;
          const startY = halfH + p.sy * scatterSpanH;
          const parallaxFactor = 0.22 + (p.phase / (Math.PI * 2)) * 0.35;
          const rawY = reduceMotion
            ? startY
            : startY - scrollY * parallaxFactor - tSec * (18 + p.size * 8) - scrollVel * 0.85;
          const py = ((rawY % h) + h) % h;
          const px =
            startX + (reduceMotion ? 0 : Math.sin(tSec * 1.1 + p.phase + scrollY * 0.002) * 22);
          ctx.rect(px, py, p.size, p.size);
        }
        ctx.fill();

        ctx.fillStyle = secondaryRef.current;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        for (let i = 0; i < startStars; i++) {
          const p = ambientParticles[i];
          const startX = halfW + p.sx * scatterSpanW;
          const startY = halfH + p.sy * scatterSpanH;
          const parallaxFactor = 0.22 + (p.phase / (Math.PI * 2)) * 0.35;
          const rawY = reduceMotion
            ? startY
            : startY - scrollY * parallaxFactor - tSec * (18 + p.size * 8) - scrollVel * 0.85;
          const py = ((rawY % h) + h) % h;
          const px =
            startX + (reduceMotion ? 0 : Math.sin(tSec * 1.1 + p.phase + scrollY * 0.002) * 22);
          ctx.rect(px, py, p.size, p.size);
        }
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [mounted, particlesActive]);

  const roleWords = ["Coder", "·", "Photographer", "·", "Video", "Editor"];

  return (
    <section
      ref={sectionRef}
      id="origin"
      className="relative min-h-[100dvh] w-full overflow-x-clip bg-transparent flex flex-col justify-end pb-14 sm:pb-16 px-6 sm:px-12"
    >
      {/* Palette-reactive moody spotlight & floor haze (mysteriously fades in at handoff) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000 ease-out"
        style={{
          opacity: ready ? 1 : 0,
          background: `radial-gradient(ellipse 68% 44% at 50% 56%, rgba(255,255,255,0.11) 0%, ${accentHex}18 42%, transparent 74%), linear-gradient(180deg, transparent 58%, rgba(255,255,255,0.04) 88%, rgba(0,0,0,0.85) 100%)`,
        }}
      />

      {/* Decoupled Viewport Particle Canvas (portaled to document.body, free across entire viewport & bound to window scroll) */}
      {mounted &&
        createPortal(
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[5] h-[100dvh] w-full"
          />,
          document.body
        )}

      {/* Hero Foreground Typography */}
      <div className="relative z-20 mx-auto w-full max-w-6xl">
        <div className="relative flex flex-col items-center text-center">
          {/* Name settles directly above PORTFOLIO right as PORTFOLIO slides down from center */}
          <motion.div
            initial={isInitialLoad ? { y: 12, opacity: 0 } : { y: 0, opacity: 1 }}
            animate={ready ? { y: 0, opacity: 1 } : { y: 12, opacity: 0 }}
            transition={{
              duration: 0.65,
              delay: isInitialLoad ? 0.35 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mb-2 sm:mb-3 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/45 px-4 py-1 backdrop-blur-md"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: accentHex }}
            />
            <span className="font-mono text-[0.68rem] sm:text-xs font-medium uppercase tracking-[0.28em] text-white/90">
              AYUSH SINGH
            </span>
          </motion.div>

          {/* PORTFOLIO seamlessly takes over from exact center screen at loader handoff and slides down to final hero position */}
          <div ref={titleSlotRef} className="relative flex justify-center">
            <motion.h1
              initial={isInitialLoad ? { y: centerOffsetY, opacity: 0 } : { y: 0, opacity: 1 }}
              animate={ready ? { y: 0, opacity: 1 } : { y: centerOffsetY, opacity: 0 }}
              transition={{
                y: { duration: 0.95, ease: [0.16, 1, 0.3, 1] },
                opacity: { duration: 0.01 },
              }}
              className="font-display font-bold uppercase leading-[0.88] tracking-[-0.04em] select-none bg-gradient-to-b from-white via-[#eceef2] to-[#7f8491] bg-clip-text text-transparent drop-shadow-[0_12px_40px_rgba(0,0,0,0.9)] will-change-transform"
              style={{
                fontSize: "clamp(2.5rem, 9.8vw, 8.6rem)",
                textShadow: ready ? `0 0 28px ${accentHex}22` : "none",
              }}
            >
              PORTFOLIO
            </motion.h1>
          </div>
        </div>

        {/* Glow-Appear Role Strip & Action */}
        <div className="mt-4 sm:mt-5 pr-0 sm:pr-44 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="text-left">
            <p className="flex flex-wrap items-center gap-x-2 text-sm sm:text-lg font-medium tracking-tight text-white">
              {roleWords.map((word, idx) => (
                <motion.span
                  key={`${word}-${idx}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={
                    ready
                      ? {
                          opacity: 1,
                          y: 0,
                          textShadow: [
                            `0 0 18px ${accentHex}`,
                            "0 0 0px rgba(255,255,255,0)",
                          ],
                        }
                      : { opacity: 0, y: 10 }
                  }
                  transition={{
                    duration: 0.55,
                    delay: 0.15 + idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </p>
            <p className="mt-0.5 text-xs uppercase tracking-[0.22em] text-white/55">
              AI Systems &amp; Visual Storytelling
            </p>
          </div>

          <motion.div
            initial={isInitialLoad ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.65, delay: isInitialLoad ? 0.38 : 0, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-4"
          >
            <span className="text-[0.65rem] uppercase tracking-[0.24em] text-white/50">
              INDIA · 2026
            </span>
            <button
              type="button"
              onClick={onExploreClick}
              className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-4 py-1.5 text-[0.66rem] uppercase tracking-[0.2em] text-white/90 transition-all hover:text-white"
              style={{
                borderColor: `${accentHex}88`,
                boxShadow: `0 8px 24px -8px ${accentHex}80`,
              }}
            >
              <span>Explore</span>
              <span className="transition-transform group-hover:translate-y-0.5">↓</span>
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
