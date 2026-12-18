"use client";

import { useLayoutEffect, useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type Project = {
  icon: string;
  name: string;
  type: string;
  tech: string;
  note: string;
  status: string;
  station: string;
  problem: string;
  build: string;
  impact: string[];
  stack: string[];
  repo: string;
};

export const projects: Project[] = [
  {
    icon: "🖐️",
    name: "Hand Gesture Math Solver",
    type: "Computer Vision",
    tech: "Python · OpenCV · MediaPipe",
    note: "Real-time vision app detecting 21 hand landmarks to solve math via gestures without physical input.",
    status: "Featured",
    station: "Vision Junction",
    problem:
      "Conventional math input relies on keyboards, mice, or touchscreens, limiting natural hands-free human-computer interaction.",
    build:
      "Built a real-time computer vision pipeline with Python, OpenCV, and MediaPipe that tracks 21 hand landmarks to interpret finger gestures and perform mathematical calculations live.",
    impact: [
      "Detects 21 hand landmarks in real time",
      "Hands-free mathematical calculation from webcam input",
      "Applied MediaPipe & OpenCV for intuitive HCI",
    ],
    stack: ["Python", "OpenCV", "MediaPipe", "Computer Vision"],
    repo: "https://github.com/Aks-887",
  },
  {
    icon: "🍲",
    name: "Food Waste & Donation Platform",
    type: "Full-Stack MERN",
    tech: "React · Node.js · Express · MongoDB",
    note: "Full-stack app connecting food donors with people in need via secure auth and real-time listings.",
    status: "Full-Stack",
    station: "Impact Central",
    problem:
      "Surplus food often goes to waste while people in need lack a reliable, real-time way to discover and claim available donations.",
    build:
      "Engineered a full-stack web platform featuring secure user authentication, CRUD REST APIs powered by Express and MongoDB, and a responsive React frontend for intuitive donor and recipient workflows.",
    impact: [
      "Full CRUD REST APIs built with Express & MongoDB",
      "Secure user authentication for donors and recipients",
      "Real-time donation listing management in React",
    ],
    stack: ["React", "Node.js", "Express", "MongoDB"],
    repo: "https://github.com/Aks-887",
  },
  {
    icon: "🌐",
    name: "Interactive Portfolio Website",
    type: "Frontend & 3D Web",
    tech: "HTML · CSS · JavaScript",
    note: "Responsive portfolio featuring a 3D coverflow gallery, CV integration, custom cursor & interactive contact form.",
    status: "Shipped",
    station: "Studio Terminal",
    problem:
      "Traditional static pages fail to convey visual creativity, smooth motion design, and interactive engineering polish.",
    build:
      "Designed and developed a modern responsive portfolio site featuring a 3D coverflow gallery, integrated CV, interactive contact form, custom cursor effects, smooth animations, and dynamic visuals.",
    impact: [
      "3D coverflow gallery with dynamic visual effects",
      "Integrated CV showcase and interactive contact form",
      "Custom cursor tracking and smooth responsive animations",
    ],
    stack: ["HTML", "CSS", "JavaScript", "3D Gallery"],
    repo: "https://github.com/Aks-887",
  },
  {
    icon: "🐍",
    name: "Python Application Suite",
    type: "CodSoft Task Suite",
    tech: "Python · CLI · Data Structures",
    note: "Modular suite of Python CLI apps: To-Do Manager, Scientific Calculator, Password Generator & Contact Book.",
    status: "CodSoft",
    station: "Python Yard",
    problem:
      "Everyday productivity utilities benefit from clean CLI ergonomics, predictable data structures, and modular reusable Python code.",
    build:
      "Developed a suite of four structured Python CLI applications during CodSoft tasks — a To-Do List Manager, Scientific Calculator, Password Generator, and Contact Book — emphasizing modular design.",
    impact: [
      "4 Python CLI utilities built with modular architecture",
      "Strong application of Python fundamentals & data structures",
      "To-Do Manager, Scientific Calculator, Password Gen & Contact Book",
    ],
    stack: ["Python", "CLI Apps", "Data Structures", "Modular Design"],
    repo: "https://github.com/Aks-887",
  },
];

export default function TrainWork() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const trainRef = useRef<HTMLDivElement>(null);
  const smokeRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Project | null>(null);

  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const root = rootRef.current;
    if (!root) return;

    mm.add(
      {
        reduceMotion: "(prefers-reduced-motion: reduce)",
        narrowScreen: "(max-width: 520px)",
        runCinematic: "(min-width: 521px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { reduceMotion, narrowScreen } = context.conditions ?? {};

        if (reduceMotion || narrowScreen) {
          root.classList.add("tr-fallback");
          return;
        }

        root.classList.remove("tr-fallback");

        const track = trackRef.current!;
        const train = trainRef.current!;
        const wheels = gsap.utils.toArray<HTMLElement>(".tr-wheel");
        const cards = gsap.utils.toArray<HTMLElement>(".tr-card");
        const signs = gsap.utils.toArray<HTMLElement>(".tr-sign");
        const smoke = smokeRef.current!;

        const totalShift = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const wheelSpin = gsap.to(wheels, {
          rotation: 360,
          repeat: -1,
          ease: "none",
          duration: 1.2,
          transformOrigin: "50% 50%",
        });

        gsap.set(cards, { autoAlpha: 0, y: 42, scale: 0.92 });
        gsap.set(signs, { autoAlpha: 0, y: -16 });
        gsap.set(smoke, { autoAlpha: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => "+=" + (totalShift() * 1.15 + window.innerHeight),
            scrub: 0.85,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.to(track, { x: () => -totalShift(), ease: "none", duration: projects.length }, 0);

        const segment = projects.length;
        projects.forEach((_, i) => {
          const arrive = (i / (projects.length - 1)) * (segment - 0.001);
          tl.to(
            signs[i],
            { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" },
            Math.max(0, arrive - 0.28)
          );
          tl.to(cards[i], { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.5)" }, arrive);
          tl.to(train, { y: -6, duration: 0.12, ease: "power1.out" }, arrive).to(
            train,
            { y: 0, duration: 0.18, ease: "power1.in" },
            arrive + 0.12
          );
          tl.fromTo(
            smoke,
            { autoAlpha: 0.75, y: 0, scale: 0.6 },
            { autoAlpha: 0, y: -70, scale: 1.5, duration: 0.7, ease: "power1.out" },
            arrive
          );
        });

        const velTrigger = ScrollTrigger.create({
          trigger: root,
          start: "top top",
          end: () => "+=" + (totalShift() * 1.15 + window.innerHeight),
          onUpdate: (self) => {
            const v = Math.min(Math.abs(self.getVelocity()) / 800, 4) + 0.35;
            gsap.to(wheelSpin, { timeScale: v, duration: 0.28, overwrite: true });
          },
        });

        const ro = new ResizeObserver(() => ScrollTrigger.refresh());
        ro.observe(track);

        return () => {
          ro.disconnect();
          wheelSpin.kill();
          velTrigger.kill();
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      }
    );

    const t = setTimeout(() => ScrollTrigger.refresh(), 500);
    return () => {
      clearTimeout(t);
      mm.revert();
    };
  }, []);

  return (
    <section id="work" ref={rootRef} className="dark-section relative overflow-hidden">
      <div className="tr-viewport relative h-[100dvh] w-full flex flex-col justify-center overflow-hidden">
        <div className="absolute top-[clamp(1.25rem,3vh,2.25rem)] left-1/2 -translate-x-1/2 z-30 text-center px-4">
          <p className="font-[Gochi_Hand] text-[#e63946] text-lg">{"// all aboard"}</p>
          <h2 className="font-[Caveat] font-bold text-4xl sm:text-5xl md:text-6xl leading-none">
            shipped work
          </h2>
          <p className="font-[Architects_Daughter] text-neutral-300 text-xs sm:text-sm mt-1">
            scroll to ride through every station →
          </p>
        </div>

        <div className="tr-sky" />
        <div className="tr-hills" />

        <div ref={trackRef} className="tr-track">
          {projects.map((p, i) => (
            <div key={p.name} className="tr-station">
              <div className="tr-sign">
                <div className="tr-sign-board">
                  <span className="font-[Permanent_Marker] text-xs sm:text-sm">{p.station}</span>
                </div>
                <div className="tr-sign-pole" />
              </div>

              <div className="tr-card">
                <button
                  type="button"
                  className="tr-ticket tr-ticket-btn"
                  onClick={() => setActive(p)}
                  aria-label={`Read more about ${p.name}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="text-3xl sm:text-4xl">{p.icon}</div>
                    <span className="font-[Patrick_Hand] text-[10px] px-2 py-0.5 border border-black/40 rounded-full bg-[#ffd93d] text-[#1a1a1a]">
                      {p.status}
                    </span>
                  </div>
                  <h3 className="font-[Permanent_Marker] text-lg sm:text-xl leading-tight text-[#1a1a1a] text-left">
                    {p.name}
                  </h3>
                  <p className="font-[Architects_Daughter] text-xs sm:text-sm text-neutral-600 italic text-left">
                    {p.type}
                  </p>
                  <p className="font-[Kalam] text-sm mt-2.5 leading-snug text-[#2a2118] text-left">
                    {p.note}
                  </p>
                  <div className="mt-3 pt-2 border-t-2 border-dashed border-neutral-400 flex items-center justify-between">
                    <p className="font-[Patrick_Hand] text-xs text-neutral-600 text-left">
                      {p.tech}
                    </p>
                  </div>
                  <span className="tr-tap font-[Patrick_Hand]">tap to read →</span>
                  <span className="tr-punch tr-punch-l" />
                  <span className="tr-punch tr-punch-r" />
                </button>
                <div className="tr-card-stem" />
              </div>

              <div className="tr-platform">
                <div className="tr-station-num font-[Gochi_Hand]">{i + 1}</div>
              </div>
            </div>
          ))}

          <div className="tr-rails">
            <div className="tr-rail-line" />
            <div className="tr-rail-line tr-rail-line-2" />
            <div className="tr-sleepers" />
          </div>
        </div>

        {/* Train: outer node animated by GSAP y, inner scaler auto-scales by viewport */}
        <div ref={trainRef} className="tr-train">
          <div className="tr-consist-scaler">
            <div ref={smokeRef} className="tr-smoke" />
            <div className="tr-consist">
              <div className="tr-car tr-loco">
                <div className="tr-loco-nose" />
                <div className="tr-loco-body">
                  <div className="tr-stripe" />
                  <div className="tr-loco-window" />
                  <div className="tr-headlight" />
                  <span className="tr-loco-badge font-[Permanent_Marker]">A</span>
                </div>
                <div className="tr-bogie">
                  <div className="tr-wheel" />
                  <div className="tr-wheel" />
                </div>
              </div>

              <div className="tr-coupler" />

              <div className="tr-car tr-coach">
                <div className="tr-coach-body">
                  <div className="tr-stripe" />
                  <div className="tr-win-row">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
                <div className="tr-bogie">
                  <div className="tr-wheel" />
                  <div className="tr-wheel" />
                </div>
              </div>

              <div className="tr-coupler" />

              <div className="tr-car tr-coach">
                <div className="tr-coach-body">
                  <div className="tr-stripe" />
                  <div className="tr-win-row">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
                <div className="tr-bogie">
                  <div className="tr-wheel" />
                  <div className="tr-wheel" />
                </div>
              </div>
            </div>
            <p className="tr-train-label font-[Permanent_Marker]">
              A-Express · building &amp; learning
            </p>
          </div>
        </div>
      </div>

      {/* FALLBACK grid (small mobile / reduced motion) */}
      <div className="tr-fallback-grid mx-auto max-w-[var(--container-fluid)] px-6 py-20">
        <div className="text-center mb-10">
          <p className="font-[Gochi_Hand] text-[#e63946] text-base">{"// shipped work 🚄"}</p>
          <h2 className="font-[Caveat] font-bold text-5xl">every station, a project</h2>
          <p className="font-[Architects_Daughter] text-neutral-300 mt-1">
            the stuff that actually left my laptop.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <button
              type="button"
              key={p.name}
              className="tr-ticket tr-ticket-btn !static text-left"
              onClick={() => setActive(p)}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="text-3xl">{p.icon}</div>
                <span className="font-[Patrick_Hand] text-[10px] px-2 py-0.5 border border-black/40 rounded-full bg-[#ffd93d] text-[#1a1a1a]">
                  {p.status}
                </span>
              </div>
              <h3 className="font-[Permanent_Marker] text-lg text-[#1a1a1a]">{p.name}</h3>
              <p className="font-[Architects_Daughter] text-sm text-neutral-600 italic">{p.type}</p>
              <p className="font-[Kalam] text-sm mt-2 text-[#2a2118]">{p.note}</p>
              <div className="mt-2 pt-2 border-t-2 border-dashed border-neutral-400 flex items-center justify-between">
                <p className="font-[Patrick_Hand] text-xs text-neutral-600">{p.tech}</p>
                <span className="font-[Patrick_Hand] text-xs text-[#e63946]">tap →</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <ProjectModal project={active} onClose={() => setActive(null)} />
    </section>
  );
}

function ProjectModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  if (!project) return null;
  const p = project;
  return (
    <div className="pm-overlay" onClick={onClose}>
      <div
        className="pm-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={p.name}
      >
        <span className="pm-tape" />
        <button className="pm-close" onClick={onClose} aria-label="close">
          ✕
        </button>

        <div className="flex items-start gap-4 pr-8">
          <div className="pm-icon">{p.icon}</div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-[Patrick_Hand] text-[11px] px-2 py-0.5 border border-black/40 rounded-full bg-[#ffd93d] text-[#1a1a1a]">
                {p.status}
              </span>
              <span className="font-[Architects_Daughter] text-sm text-neutral-600 italic">
                {p.type}
              </span>
            </div>
            <h3 className="font-[Permanent_Marker] text-2xl md:text-3xl text-[#1a1a1a] leading-tight mt-1">
              {p.name}
            </h3>
          </div>
        </div>

        <div className="pm-divider" />

        <div className="pm-body">
          <div>
            <h4 className="pm-h">🎯 the problem</h4>
            <p className="pm-text">{p.problem}</p>
          </div>
          <div>
            <h4 className="pm-h">🔧 what i built</h4>
            <p className="pm-text">{p.build}</p>
          </div>
          <div>
            <h4 className="pm-h">🚀 impact</h4>
            <ul className="pm-list">
              {p.impact.map((it) => (
                <li key={it}>
                  <span className="pm-check">✓</span>
                  {it}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="pm-h">🧰 built with</h4>
            <div className="flex flex-wrap gap-2 mt-1">
              {p.stack.map((s) => (
                <span key={s} className="pm-chip">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        <a href={p.repo} target="_blank" rel="noopener noreferrer" className="pm-repo-btn">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
            <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.5-.3-5.2-1.3-5.2-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17 4.6 18 4.9 18 4.9c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.2 5.7.4.3.8 1 .8 2.1v3.1c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z" />
          </svg>
          view on github
          <span className="pm-arrow">↗</span>
        </a>
        <p className="pm-hint font-[Architects_Daughter]">
          press <kbd>esc</kbd> or click outside to close
        </p>
      </div>
    </div>
  );
}
