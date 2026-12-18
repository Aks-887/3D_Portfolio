"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const Wavy = ({ color = "#e63946", className = "" }: { color?: string; className?: string }) => (
  <svg viewBox="0 0 300 12" className={className} fill="none" preserveAspectRatio="none">
    <path
      d="M2 7 Q 40 2, 80 7 T 160 6 T 240 8 T 298 5"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
    />
  </svg>
);

const Star = ({ className = "", color = "#f4a261" }: { className?: string; color?: string }) => (
  <svg viewBox="0 0 50 50" className={className} fill={color} stroke="#1a1a1a" strokeWidth={1.5}>
    <path d="M25 2 L 31 18 L 48 19 L 35 30 L 39 47 L 25 38 L 11 47 L 15 30 L 2 19 L 19 18 Z" />
  </svg>
);

const Arrow = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 60 60"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 12 C 16 38, 26 50, 50 48" />
    <path d="M40 42 L 50 48 L 42 55" />
  </svg>
);

export default function Notebook() {
  const rootRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const root = rootRef.current;
    if (!root) return;

    mm.add(
      {
        isDesktop: "(min-width: 821px) and (prefers-reduced-motion: no-preference)",
        isMobileAnimated: "(max-width: 820px) and (min-width: 520px) and (prefers-reduced-motion: no-preference)",
        isFallback: "(max-width: 519px), (prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { isFallback, isMobileAnimated } = context.conditions ?? {};

        if (isFallback) {
          root.classList.add("nb-fallback");
          return;
        }

        root.classList.remove("nb-fallback");

        const camera = cameraRef.current!;
        const cover = coverRef.current!;
        const shadow = shadowRef.current!;
        const band = bandRef.current!;
        const cue = cueRef.current!;

        const rightItems = gsap.utils.toArray<HTMLElement>(".nb-page-right .nb-item");
        const leftItems = gsap.utils.toArray<HTMLElement>(".nb-page-left .nb-item");

        gsap.set(cover, { rotationY: 0, z: 2, autoAlpha: 1, transformOrigin: "left center" });
        gsap.set(camera, { scale: 0.84, xPercent: 0, yPercent: 0, rotationX: 8 });
        gsap.set(band, { autoAlpha: 1, z: 3 });
        gsap.set([...rightItems, ...leftItems], { autoAlpha: 0, y: 24, rotation: -1 });

        const RIGHT_TOP = 17;
        const RIGHT_BOTTOM = -18;
        const FOCUS_SCALE = isMobileAnimated ? 1.72 : 1.38;
        const SHIFT = isMobileAnimated ? 26 : 22;

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 6.2)}`,
            scrub: 0.85,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // 1 & 2: Remove band & open cover smoothly
        tl.to(band, { autoAlpha: 0, x: 40, duration: 0.3 }, 0);
        tl.to(cue, { autoAlpha: 0, duration: 0.3 }, 0.15);
        tl.to(cover, { rotationY: -180, duration: 1.5, ease: "power3.inOut" }, 0.2);
        tl.to(camera, { rotationX: 0, scale: 0.92, duration: 1.5, ease: "power3.inOut" }, 0.2);
        tl.to(shadow, { opacity: 0.9, scaleX: 1.15, duration: 1.5 }, 0.2);
        tl.to(cover, { autoAlpha: 0, duration: 0.4, ease: "power1.out" }, ">-0.15");

        // 3: Zoom into TOP of RIGHT page
        tl.to(
          camera,
          { scale: FOCUS_SCALE, xPercent: -SHIFT, yPercent: RIGHT_TOP, rotationX: 0, duration: 1.35 },
          ">-0.1"
        );

        // 4: Read DOWN right page
        tl.addLabel("right");
        const rightTravel = rightItems.length * 0.55 + 0.6;
        rightItems.forEach((el, i) => {
          tl.to(
            el,
            { autoAlpha: 1, y: 0, rotation: 0, duration: 0.5, ease: "power2.out" },
            `right+=${i * 0.55 + 0.15}`
          );
        });
        tl.fromTo(
          camera,
          { yPercent: RIGHT_TOP },
          { yPercent: RIGHT_BOTTOM, duration: rightTravel, ease: "none" },
          "right"
        );
        tl.addLabel("rightDone");

        // 5: Pan across spine to TOP of LEFT page
        tl.to(camera, { xPercent: SHIFT, yPercent: RIGHT_TOP, duration: 1.35 }, "rightDone+=0.1");
        tl.addLabel("leftTop");

        // 6: Read DOWN left page
        tl.addLabel("left", "leftTop+=0.05");
        const leftTravel = leftItems.length * 0.55 + 0.6;
        leftItems.forEach((el, i) => {
          tl.to(
            el,
            { autoAlpha: 1, y: 0, rotation: 0, duration: 0.5, ease: "power2.out" },
            `left+=${i * 0.55 + 0.15}`
          );
        });
        tl.fromTo(
          camera,
          { yPercent: RIGHT_TOP },
          { yPercent: RIGHT_BOTTOM, duration: leftTravel, ease: "none" },
          "left"
        );
        tl.addLabel("leftDone");

        // 7: Zoom out to reveal full spread
        tl.to(
          camera,
          { scale: 0.92, xPercent: 0, yPercent: 0, rotationX: 3, duration: 1.4, ease: "power3.inOut" },
          "leftDone+=0.15"
        );
        tl.to({}, { duration: 0.35 });

        // 8: Notebook rises & fades out
        tl.to(
          camera,
          { yPercent: -14, scale: 0.82, autoAlpha: 0, rotationX: 9, duration: 1.0, ease: "power2.in" },
          ">"
        );
        tl.to(shadow, { opacity: 0, duration: 0.85 }, "<");
      }
    );

    const fontTimer = setTimeout(() => ScrollTrigger.refresh(), 500);
    return () => {
      clearTimeout(fontTimer);
      mm.revert();
    };
  }, []);

  return (
    <section id="notebook" ref={rootRef} className="relative">
      <div className="nb-pin">
        <div className="nb-cue" ref={cueRef}>
          <p className="font-[Patrick_Hand] text-[#6a4a25] text-lg">
            keep scrolling to open the notebook
          </p>
          <div className="mt-1 mx-auto w-6 text-[#6a4a25] bounce-arrow">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
              <path d="M12 4 L12 20 M5 13 L12 20 L19 13" />
            </svg>
          </div>
        </div>

        <div className="nb-mobile-head text-center mb-6">
          <p className="font-[Gochi_Hand] text-[#e63946] text-base">{"// from my notebook"}</p>
          <h2 className="font-[Caveat] font-bold text-4xl leading-none text-[#3a2d1a]">
            The Notebook 📓
          </h2>
          <p className="font-[Architects_Daughter] text-[#6a4a25] text-sm mt-1">
            stories, sketches &amp; scribbles
          </p>
        </div>

        <div className="nb-camera-wrap">
          <div className="nb-camera" ref={cameraRef}>
            <div className="nb-book">
              <div className="nb-shadow" ref={shadowRef} />
              <div className="nb-backcover" />

              <div className="nb-spread">
                {/* LEFT PAGE */}
                <div className="nb-page nb-page-left">
                  <div className="nb-page-content flex flex-col">
                    <div className="nb-item">
                      <p className="font-[Gochi_Hand] text-[#e63946] nb-label">{"// chapter two"}</p>
                      <h3 className="font-[Caveat] font-bold text-[#1a1a1a] nb-h leading-none relative inline-block">
                        how i work
                        <Wavy className="absolute left-0 right-0 -bottom-1 h-2" color="#1a1a1a" />
                      </h3>
                    </div>

                    <div className="nb-item font-[Kalam] text-[#2a2118] nb-body">
                      my process starts with understanding the problem cleanly. i sketch flows first,
                      then build <span className="hl-yellow">modular Python &amp; web solutions</span> — focusing on
                      best practices, clean code reviews, and real usability.
                    </div>

                    <div className="nb-item nb-sketch">
                      <p className="font-[Permanent_Marker] text-[#1a1a1a] nb-mark mb-2">
                        my build loop ↻
                      </p>
                      <div className="flex flex-wrap gap-2 items-center font-[Patrick_Hand] nb-chip text-[#2a2118]">
                        <span className="px-2 py-0.5 bg-white/70 border border-black/30 rounded">learn</span>→
                        <span className="px-2 py-0.5 bg-white/70 border border-black/30 rounded">prototype</span>→
                        <span className="px-2 py-0.5 bg-white/70 border border-black/30 rounded">review</span>→
                        <span className="px-2 py-0.5 bg-white/70 border border-black/30 rounded">ship</span>
                      </div>
                    </div>

                    <div className="nb-item font-[Kalam] text-[#2a2118] nb-body">
                      from tracking 21 hand landmarks in OpenCV to writing REST APIs with Express &amp; MongoDB,
                      every project sharpens my foundation.{" "}
                      <span className="hl-pink">curiosity drives the craft.</span>
                    </div>

                    <div className="nb-item flex items-center gap-3">
                      <Star className="w-[7cqw] max-w-9 min-w-6 shrink-0" color="#ffd93d" />
                      <p className="font-[Shadows_Into_Light] text-[#3a2d1a] nb-quote">
                        &quot;continuous self-learning turns complex ideas into working software.&quot;
                      </p>
                    </div>
                  </div>
                </div>

                {/* SPINE */}
                <div className="nb-spine" />

                {/* RIGHT PAGE */}
                <div className="nb-page nb-page-right">
                  <div className="nb-page-content flex flex-col">
                    <div className="nb-item">
                      <p className="font-[Gochi_Hand] text-[#e63946] nb-label">{"// chapter one"}</p>
                      <h3 className="font-[Caveat] font-bold text-[#1a1a1a] nb-h leading-none relative inline-block">
                        my story
                        <Wavy className="absolute left-0 right-0 -bottom-1 h-2" color="#e63946" />
                      </h3>
                    </div>

                    <div className="nb-item font-[Kalam] text-[#2a2118] nb-body">
                      from <b>MGM Bokaro</b> (92% in Class X) to pursuing B.Tech CSE at{" "}
                      <b>Apex University, Jaipur</b> — i found my spark building software that solves
                      real human problems.
                    </div>

                    <div className="nb-item flex items-start gap-3">
                      <div className="nb-photo shrink-0" style={{ transform: "rotate(-3deg)" }}>
                        <div className="w-[20cqw] max-w-20 aspect-[5/6] bg-gradient-to-br from-[#7b1e26] to-[#a12d38] rounded-sm flex items-center justify-center text-[6cqw] md:text-3xl">
                          🧑‍💻
                        </div>
                        <p className="font-[Shadows_Into_Light] text-[#555] nb-chip text-center pt-1">
                          jaipur
                        </p>
                      </div>
                      <p className="font-[Kalam] text-[#2a2118] nb-body">
                        specializing in <span className="hl-blue">AI, Cloud &amp; Cybersecurity</span> while
                        shipping computer vision, Python tools, and full-stack MERN apps.
                      </p>
                    </div>

                    <div className="nb-item">
                      <p className="font-[Permanent_Marker] text-[#1a1a1a] nb-mark mb-1">
                        internships &amp; growth 🚀
                      </p>
                      <p className="font-[Kalam] text-[#2a2118] nb-body">
                        interned at <b>Prodigy InfoTech</b> &amp; <b>CodSoft</b> in Jaipur — improving workflows,
                        code quality, and{" "}
                        <span className="hl-green">teaching Python through real tasks.</span>
                      </p>
                    </div>

                    <div className="nb-item relative">
                      <p className="font-[Shadows_Into_Light] text-[#3a2d1a] nb-quote">
                        today: 8+ industry certifications, 4 core projects, and always exploring what&apos;s next.
                      </p>
                      <Arrow className="w-[12cqw] max-w-12 text-[#6a4a25] absolute -right-1 -bottom-7 rotate-12" />
                    </div>
                  </div>
                </div>
              </div>

              {/* FRONT COVER */}
              <div className="nb-band" ref={bandRef} />
              <div className="nb-cover" ref={coverRef}>
                <div className="nb-cover-front">
                  <div className="nb-cover-band" style={{ top: "14%" }} />
                  <div className="nb-cover-band" style={{ bottom: "14%" }} />
                  <div className="nb-cover-face">
                    <div className="w-14 h-14 rounded-full border-2 border-[#ffdcb4]/60 flex items-center justify-center font-[Permanent_Marker] text-2xl text-[#ffe8d0]">
                      A
                    </div>
                    <h3 className="font-[Caveat] font-bold text-4xl md:text-5xl text-[#ffe8d0] leading-none">
                      The Notebook
                    </h3>
                    <p className="font-[Patrick_Hand] text-[#ffdcb4]/80 text-base">
                      notes, code &amp; milestones
                    </p>
                    <p className="font-[Shadows_Into_Light] text-[#ffdcb4]/85 text-sm mt-2">
                      — Ayush Singh
                    </p>
                  </div>
                </div>
                <div className="nb-cover-back" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
