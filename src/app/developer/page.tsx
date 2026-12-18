"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  useReveal,
  useTypewriter,
  useCountUp,
  useMagnetic,
} from "@/components/developer/hooks";
import { CustomCursor } from "@/components/developer/CustomCursor";
import { ScrollProgressBar } from "@/components/developer/ScrollProgressBar";
import { techLogos } from "@/components/developer/TechLogos";
import { useSmoothScroll } from "@/components/providers/smooth-scroll-provider";
import { PaletteSwatches } from "@/components/providers/palette-provider";
import { WorldSwitcher } from "@/components/ui/world-switcher";

const Notebook = dynamic(() => import("@/components/developer/Notebook"), {
  ssr: true,
});
const TrainWork = dynamic(() => import("@/components/developer/TrainWork"), {
  ssr: true,
});

const heroPortrait = "/image/photo1.png";
const aboutPortrait = "/image/photo3.png";

/* =============== SVG DOODLES =============== */
const Wavy = ({
  color = "#e63946",
  w = "100%",
  h = "8px",
  className = "",
}: {
  color?: string;
  w?: string;
  h?: string;
  className?: string;
}) => (
  <svg
    viewBox="0 0 300 12"
    style={{ width: w, height: h }}
    className={className}
    fill="none"
    preserveAspectRatio="none"
  >
    <path
      d="M2 7 Q 40 2, 80 7 T 160 6 T 240 8 T 298 5"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  </svg>
);

const Star = ({
  className = "",
  color = "#f4a261",
}: {
  className?: string;
  color?: string;
}) => (
  <svg viewBox="0 0 50 50" className={className} fill={color} stroke="#1a1a1a" strokeWidth={1.5}>
    <path d="M25 2 L 31 18 L 48 19 L 35 30 L 39 47 L 25 38 L 11 47 L 15 30 L 2 19 L 19 18 Z" />
  </svg>
);

const Sparkle = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 30 30" className={className} fill="currentColor">
    <path d="M15 2 L 17 13 L 28 15 L 17 17 L 15 28 L 13 17 L 2 15 L 13 13 Z" />
  </svg>
);

const Scribble = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 100 20"
    className={className}
    fill="none"
    stroke="#1a1a1a"
    strokeWidth={2}
    strokeLinecap="round"
  >
    <path d="M2 10 Q 15 2, 25 10 T 50 10 T 75 10 T 98 10" />
  </svg>
);

const DoodleArrow = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 60 60"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 10 C 15 35, 25 50, 50 50" />
    <path d="M40 44 L 50 50 L 42 55" />
  </svg>
);

const CheckMark = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={3}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 12 L 10 18 L 20 6" />
  </svg>
);

let hasCompletedDevIntro = false;

/* =============== LOADER (processes fonts & portraits in background once per session) =============== */
function Loader({ onDone }: { onDone: () => void }) {
  const [exit, setExit] = useState(false);

  const dismiss = useCallback(() => {
    setExit(true);
    setTimeout(onDone, 360);
  }, [onDone]);

  useEffect(() => {
    let cancelled = false;
    const minBeat = new Promise<void>((res) => setTimeout(res, 420));
    const maxCap = new Promise<void>((res) => setTimeout(res, 1400));

    const imgs = Promise.all(
      [heroPortrait, aboutPortrait].map(
        (src) =>
          new Promise<void>((res) => {
            const im = new Image();
            im.onload = im.onerror = () => res();
            im.src = src;
          })
      )
    );
    const fonts = document.fonts.ready;

    void Promise.race([Promise.all([minBeat, imgs, fonts]), maxCap]).then(() => {
      if (cancelled) return;
      setExit(true);
      setTimeout(() => {
        if (!cancelled) onDone();
      }, 360);
    });

    return () => {
      cancelled = true;
    };
  }, [onDone]);

  return (
    <div
      className={`loader-screen ${exit ? "loader-exit" : ""}`}
      onClick={dismiss}
      role="status"
      aria-label="Loading developer portfolio"
    >
      <div className="loader-card">
        <div className="loader-doodles" aria-hidden="true">
          <span className="loader-scribble" />
          <span className="loader-scribble loader-scribble-two" />
          <span className="loader-scribble loader-scribble-three" />
        </div>

        <p className="loader-name loader-fade">
          Ayush Singh<span className="text-[#e63946]">.</span>
        </p>
        <div className="loader-line" />
        <p className="loader-fade loader-subtitle" style={{ animationDelay: "0.15s" }}>
          unfolding the notebook...
        </p>
        <div className="loader-fade loader-tags" style={{ animationDelay: "0.25s" }}>
          <span>AI</span>
          <span>cloud</span>
          <span>cybersecurity</span>
        </div>
      </div>
    </div>
  );
}

/* =============== NAV =============== */
function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "about", href: "#about" },
    { label: "notebook", href: "#notebook" },
    { label: "certs", href: "#certifications" },
    { label: "work", href: "#work" },
    { label: "skills", href: "#skills" },
    { label: "journey", href: "#journey" },
    { label: "contact", href: "#contact" },
  ];

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setOpen(false);
    scrollTo(href, { duration: 1.1 });
  };

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 px-4 py-3 md:px-8 transition-all duration-400 ${
        scrolled
          ? "bg-[#faf6ee]/92 backdrop-blur-md shadow-sm border-b border-black/10"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-[var(--container-fluid)] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a
            href="#top"
            onClick={(e) => handleAnchor(e, "#top")}
            className="flex items-center gap-2 group text-[#1a1a1a]"
          >
            <span
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border-[2.5px] border-black bg-[#fffef7] text-[#1a1a1a] font-[Permanent_Marker] text-lg group-hover:bg-[#e63946] group-hover:text-white group-hover:border-[#e63946] transition-all duration-300"
              style={{ transform: "rotate(-4deg)" }}
            >
              A
            </span>
            <span className="hidden md:block font-[Caveat] font-bold text-2xl text-[#1a1a1a] group-hover:text-[#e63946] transition-colors">
              ayush.
            </span>
          </a>
          <Link
            href="/"
            className="hidden sm:inline-block font-[Patrick_Hand] text-sm text-neutral-600 hover:text-[#e63946] transition-colors"
          >
            ← void
          </Link>
        </div>

        <div className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => handleAnchor(e, l.href)}
              className="nav-link"
            >
              {l.label}
            </a>
          ))}
          <div className="ml-2">
            <PaletteSwatches variant="light" />
          </div>
          <a
            href="https://github.com/Aks-887"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-3 btn-hand btn-filled !py-1.5 !px-5 !text-sm"
          >
            github ↗
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <PaletteSwatches variant="light" />
          <button
            type="button"
            className="w-10 h-10 border-2 border-black rounded-lg bg-[#fffef7] flex flex-col items-center justify-center gap-1.5"
          onClick={() => setOpen((o) => !o)}
          aria-label="menu"
        >
          <span
            className={`w-5 h-[2.5px] bg-black rounded transition-all ${
              open ? "rotate-45 translate-y-[5px]" : ""
            }`}
          />
          <span
            className={`w-5 h-[2.5px] bg-black rounded transition-all ${
              open ? "opacity-0" : ""
            }`}
          />
          <span
            className={`w-5 h-[2.5px] bg-black rounded transition-all ${
              open ? "-rotate-45 -translate-y-[5px]" : ""
            }`}
          />
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden mt-3 mx-auto max-w-[var(--container-fluid)] wiggle-box bg-[#fffef7] text-[#1a1a1a] p-5 space-y-1 shadow-xl">
          <Link
            href="/"
            className="block font-[Patrick_Hand] text-xl px-3 py-2 text-neutral-600 hover:text-[#e63946] transition-colors"
            onClick={() => setOpen(false)}
          >
            ← back to void
          </Link>
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => handleAnchor(e, l.href)}
              className="block font-[Patrick_Hand] text-xl px-3 py-2 text-[#1a1a1a] hover:text-[#e63946] transition-colors"
            >
              → {l.label}
            </a>
          ))}
          <a
            href="https://github.com/Aks-887"
            target="_blank"
            rel="noopener noreferrer"
            className="block font-[Patrick_Hand] text-xl px-3 py-2 text-[#e63946] font-bold"
          >
            github ↗
          </a>
        </div>
      )}
    </nav>
  );
}

const HERO_ROLES = [
  "CSE engineer.",
  "AI & CV builder.",
  "Python developer.",
  "cloud enthusiast.",
  "cybersecurity learner.",
];

/* =============== HERO =============== */
function Hero() {
  const typed = useTypewriter(HERO_ROLES, 85, 1600);
  const mag = useMagnetic(0.24);
  const { scrollTo } = useSmoothScroll();

  return (
    <section
      id="top"
      className="relative min-h-[100dvh] pt-[clamp(6rem,11vh,8rem)] pb-[clamp(3rem,6vh,5rem)] px-[clamp(1rem,3.5vw,2.5rem)] flex items-center overflow-hidden"
    >
      <Star className="absolute top-24 right-[14%] w-9 h-9 float-slow opacity-40 hidden md:block" color="#ffd93d" />
      <Sparkle className="absolute top-40 left-[9%] w-6 h-6 text-[#f4a261] float-fast opacity-40 hidden md:block" />
      <Sparkle className="absolute bottom-36 right-[24%] w-5 h-5 text-[#2a9d8f] float-slow opacity-35 hidden md:block" />

      <div className="mx-auto max-w-[var(--container-fluid)] w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="reveal inline-flex items-center gap-2 mb-6 bg-green-100 text-green-800 px-3.5 py-1 rounded-full border border-green-300 font-[Patrick_Hand] text-base">
              <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse" />
              B.Tech CSE @ Apex University · Jaipur, India
            </div>

            <h1
              className="reveal font-[Caveat] font-bold leading-[0.92] tracking-tight"
              style={{ fontSize: "clamp(3rem, 7.6vw, 7.5rem)" }}
            >
              hey, i&apos;m
              <br />
              <span className="relative inline-block">
                <span className="relative z-10">Ayush Singh</span>
                <Wavy className="absolute left-0 right-0 -bottom-1 z-0" h="10px" />
              </span>
              <span className="text-[#e63946]">.</span>
            </h1>

            <div className="reveal mt-4 font-[Permanent_Marker] text-xl md:text-3xl text-neutral-700">
              i&apos;m a <span className="text-[#e63946]">{typed}</span>
              <span className="tw-cursor" />
            </div>

            <p className="reveal font-[Kalam] text-lg md:text-xl max-w-xl mt-5 leading-relaxed">
              <span className="hl-yellow font-bold">B.Tech Computer Science Engineering</span>{" "}
              student building{" "}
              <span className="underline-hand" style={{ textDecorationColor: "#2a9d8f" }}>
                Python &amp; AI systems
              </span>
              , computer vision apps &amp; full-stack web solutions — focused on{" "}
              <span className="hl-pink">AI, cloud &amp; cybersecurity</span>.
            </p>

            <div className="reveal mt-8 flex flex-wrap gap-4 items-center">
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#work", { duration: 1.2 });
                }}
                className="btn-hand btn-filled"
                ref={mag.ref as React.RefObject<HTMLAnchorElement>}
                onMouseMove={mag.onMove as React.MouseEventHandler<HTMLAnchorElement>}
                onMouseLeave={mag.onLeave}
              >
                see my projects →
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#contact", { duration: 1.2 });
                }}
                className="btn-hand btn-red"
              >
                let&apos;s connect
              </a>
              <a
                href="https://www.linkedin.com/in/ayush-singh-770698338"
                target="_blank"
                rel="noopener noreferrer"
                className="font-[Patrick_Hand] text-lg underline-hand"
                style={{ textDecorationColor: "#e63946" }}
              >
                linkedin ↗
              </a>
            </div>

            <div className="reveal mt-10 flex flex-wrap gap-8 md:gap-10">
              <MetricCounter end={8} suffix="+" label="certifications" />
              <MetricCounter end={2} suffix="" label="internships" />
              <MetricCounter end={4} suffix="" label="featured projects" />
              <MetricCounter end={92} suffix="%" label="Class X merit" />
            </div>
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center lg:justify-end">
            <div className="reveal-scale photo-wrap float-slow" style={{ ["--rot" as string]: "-2deg" }}>
              <svg
                viewBox="0 0 400 480"
                className="absolute -inset-6 w-[calc(100%+3rem)] h-[calc(100%+3rem)] -z-10 opacity-60 hidden md:block"
                fill="none"
              >
                <ellipse
                  cx="200"
                  cy="240"
                  rx="185"
                  ry="225"
                  stroke="#e63946"
                  strokeWidth={2.5}
                  strokeDasharray="8 10"
                  opacity="0.4"
                />
              </svg>

              <div
                className="photo-frame w-[clamp(14rem,56vw,22rem)] sm:w-[clamp(15rem,24vw,22rem)]"
                style={{ transform: "rotate(-3deg)" }}
              >
                <div className="tape absolute -top-4 left-1/2 -translate-x-1/2 w-24 h-7 rotate-[-2deg]" />
                <img
                  src={heroPortrait}
                  alt="Ayush Singh"
                  className="w-full aspect-[4/5] object-cover object-top"
                />
                <div className="photo-inner-border" />
                <p className="photo-caption">that&apos;s me 👋 — Jaipur, India</p>
              </div>

              <div
                className="sticky-note sticky-pink absolute -bottom-5 -left-2 sm:-left-6 md:-left-12 w-[clamp(7.5rem,30vw,10rem)] float"
                style={{ transform: "rotate(-6deg)", ["--rot" as string]: "-6deg" }}
              >
                <p className="font-[Gochi_Hand] text-sm sm:text-base leading-tight">
                  specializing in:
                  <br />
                  <b>AI &amp; Cloud</b> ☁️
                </p>
                <p className="font-[Kalam] text-xs mt-1">+ cybersecurity</p>
              </div>

              <div
                className="sticky-note sticky-blue absolute -top-5 -right-2 sm:-right-4 md:-right-10 w-[clamp(6.8rem,26vw,9rem)] float-slow"
                style={{ transform: "rotate(6deg)", ["--rot" as string]: "6deg" }}
              >
                <p className="font-[Gochi_Hand] text-sm leading-tight">
                  B.Tech CSE
                  <br />
                  mode: <span className="text-[#e63946]">ON</span> 🔥
                </p>
              </div>

              <Star className="absolute -bottom-10 right-6 w-9 h-9 float-fast" color="#ffd93d" />
            </div>
          </div>
        </div>

        <div className="reveal mt-12 text-center">
          <p className="font-[Architects_Daughter] text-neutral-600 text-sm mb-2">
            scroll to explore
          </p>
          <div className="bounce-arrow mx-auto w-6 text-neutral-600">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
              <path d="M12 4 L12 20 M5 13 L12 20 L19 13" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricCounter({ end, suffix, label }: { end: number; suffix: string; label: string }) {
  const { count, ref } = useCountUp(end, 1600);
  return (
    <div ref={ref}>
      <div className="font-[Permanent_Marker] text-3xl md:text-4xl text-[#e63946]">
        {count.toLocaleString()}
        {suffix}
      </div>
      <div className="font-[Patrick_Hand] text-sm text-neutral-600 -mt-1">{label}</div>
    </div>
  );
}

/* =============== MARQUEE =============== */
function Marquee() {
  const items = [
    "Python",
    "★",
    "Generative AI",
    "★",
    "OpenCV",
    "★",
    "MediaPipe",
    "★",
    "React",
    "★",
    "Node.js",
    "★",
    "Express",
    "★",
    "MongoDB",
    "★",
    "Microsoft Copilot",
    "★",
    "Google Cloud",
    "★",
    "Cybersecurity",
    "★",
    "Git & GitHub",
    "★",
  ];
  return (
    <div className="overflow-hidden border-y-[2.5px] border-black py-3 bg-[#fffdf5] text-[#1a1a1a]">
      <div className="flex marquee-track whitespace-nowrap gap-6 font-[Permanent_Marker] text-xl md:text-2xl uppercase">
        {[0, 1].map((i) => (
          <div key={i} className="flex gap-6 items-center shrink-0">
            {items.map((item, j) => (
              <span key={j} className={item === "★" ? "text-[#e63946]" : ""}>
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* =============== SECTION HEADER =============== */
function SectionHeader({
  num,
  label,
  note,
  dark = false,
}: {
  num: string;
  label: string;
  note?: string;
  dark?: boolean;
}) {
  return (
    <div className="reveal flex flex-col md:flex-row md:items-end md:justify-between gap-2 mb-4">
      <div className="flex items-end gap-4">
        <span className="section-num">{num}</span>
        <h2 className="font-[Caveat] font-bold text-5xl md:text-7xl leading-none relative inline-block">
          {label}
          <Wavy
            className="absolute left-0 right-0 -bottom-2"
            color={dark ? "#e63946" : "#1a1a1a"}
            h="8px"
          />
        </h2>
      </div>
      {note && (
        <p
          className={`font-[Architects_Daughter] md:text-right max-w-sm ${
            dark ? "text-neutral-300" : "text-neutral-600"
          }`}
        >
          <span className="text-[#e63946]">{"//"}</span> {note}
        </p>
      )}
    </div>
  );
}

/* =============== ABOUT =============== */
function About() {
  return (
    <section id="about" className="relative py-[var(--section-py)] px-[clamp(1rem,3.5vw,2.5rem)]">
      <div className="absolute top-6 left-6 ghost-num text-[14rem] hidden lg:block">02</div>
      <div className="mx-auto max-w-[var(--container-fluid)] relative z-10">
        <SectionHeader num="01" label="about me" note="the unfiltered version." />

        <div className="grid md:grid-cols-12 gap-12 mt-10 items-start">
          <div className="md:col-span-5 space-y-8">
            <div className="reveal-left photo-wrap mx-auto md:mx-0 block w-fit">
              <div
                className="photo-frame w-[clamp(14rem,22vw,19rem)]"
                style={{ transform: "rotate(2deg)" }}
              >
                <div className="tape absolute -top-4 right-6 w-20 h-6 rotate-[4deg]" />
                <div className="overflow-hidden rounded-[2px]">
                  <img
                    src={aboutPortrait}
                    alt="Ayush Singh"
                    className="w-full aspect-square object-cover object-top scale-[1.12]"
                  />
                </div>
                <div className="photo-inner-border" />
                <p className="photo-caption">always learning, always building</p>
              </div>
              <DoodleArrow className="absolute -bottom-8 -right-10 w-16 h-16 text-neutral-500 hidden md:block" />
            </div>

            <div
              className="reveal-left wiggle-box bg-[#fffef7] text-[#1a1a1a] p-5 relative"
              style={{ transform: "rotate(-1deg)" }}
            >
              <div className="tape absolute -top-3 left-8 w-16 h-5 rotate-[-3deg]" />
              <p className="font-[Shadows_Into_Light] text-2xl md:text-3xl text-center leading-snug">
                &quot;building impactful solutions in
                <br />
                <span className="text-[#e63946]">AI, cybersecurity &amp; cloud</span>.&quot;
              </p>
            </div>
          </div>

          <div className="md:col-span-7 space-y-5 font-[Kalam] text-lg md:text-xl leading-relaxed">
            <p className="reveal">
              i&apos;m <b>Ayush Singh</b>, a motivated{" "}
              <span className="font-bold">Computer Science Engineering</span> student at{" "}
              <b>Apex University, Sitapura, Jaipur</b> (
              <span className="hl-yellow font-bold">2023 – Present</span>), pursuing a
              specialization in{" "}
              <span className="hl-pink">Artificial Intelligence, Cloud Computing, and Cybersecurity</span>.
            </p>
            <p className="reveal">
              i have hands-on experience in <span className="hl-blue">Python development</span>,{" "}
              <span className="hl-blue">Generative AI</span>,{" "}
              <span className="hl-blue">Computer Vision (OpenCV &amp; MediaPipe)</span>, cloud
              productivity tools, and modern web technologies including React, Node.js, Express,
              and MongoDB.
            </p>
            <p className="reveal">
              having completed internships at <b>Prodigy InfoTech</b> and <b>CodSoft</b> focused on
              software development best practices and educational programming, i bring strong
              communication, teamwork, and a proven track record of continuous self-learning
              through industry-recognized certifications.
            </p>

            <div className="reveal sketch-card !mt-8" style={{ transform: "rotate(-1deg)" }}>
              <h3 className="font-[Permanent_Marker] text-lg mb-3 flex items-center gap-2">
                <Sparkle className="w-5 h-5 text-[#f4a261]" /> core strengths &amp; languages
              </h3>
              <ul className="grid sm:grid-cols-2 gap-2 stagger font-[Patrick_Hand] text-base">
                {[
                  ["Teamwork", "Collaborative agile mindset"],
                  ["Advanced Communication", "Clear & effective"],
                  ["Problem-Solving", "Analytical debugging"],
                  ["Motivated Self-Learner", "8+ verified certs"],
                  ["English (Fluent)", "Professional proficiency"],
                  ["Hindi (Native)", "Native fluency"],
                ].map(([g, b]) => (
                  <li key={g} className="flex items-start gap-2">
                    <CheckMark className="w-4 h-4 text-green-700 shrink-0 mt-1" />
                    <span>
                      <b className="text-green-800">{g}</b>{" "}
                      <span className="text-neutral-600 text-sm">· {b}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="reveal sticky-note sticky-orange !p-4 !mt-4"
              style={{ transform: "rotate(1.5deg)" }}
            >
              <p className="font-[Gochi_Hand] text-lg">🎓 Education snapshot:</p>
              <p className="font-[Kalam] text-sm mt-1">
                B.Tech CSE @ Apex University, Jaipur (2023–Present) · Class XII: 78.2% &amp; Class
                X: 92% (MGM Higher Secondary School, Bokaro)
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =============== CERTIFICATIONS =============== */
function Certifications() {
  const certs = [
    { name: "Career Essentials in Generative AI", emoji: "✨", issuer: "Microsoft & LinkedIn", date: "Jul 2024", color: "sticky-pink", rot: -1.5, area: "Generative AI" },
    { name: "Introduction to Artificial Intelligence", emoji: "🤖", issuer: "LinkedIn Learning", date: "Jul 2024", color: "sticky-blue", rot: 1.2, area: "AI Foundations" },
    { name: "What Is Generative AI?", emoji: "🧠", issuer: "LinkedIn Learning", date: "Jul 2024", color: "sticky-green", rot: -1, area: "Generative AI" },
    { name: "Generative AI: Evolution of Thoughtful Online Search", emoji: "🔍", issuer: "LinkedIn Learning", date: "Jul 2024", color: "sticky-purple", rot: 1.5, area: "AI Search" },
    { name: "Ethics in the Age of Generative AI (Standard & PMI)", emoji: "⚖️", issuer: "LinkedIn Learning", date: "Jun–Jul 2024", color: "sticky-orange", rot: -1.2, area: "AI Ethics" },
    { name: "Learning Microsoft 365 Copilot", emoji: "☁️", issuer: "LinkedIn Learning", date: "Jul 2024", color: "sticky-blue", rot: 1, area: "Cloud & Copilot" },
    { name: "Streamlining Your Work with Microsoft Copilot", emoji: "⚡", issuer: "LinkedIn Learning", date: "Jul 2025", color: "sticky-pink", rot: -1.5, area: "Productivity AI" },
    { name: "Building YouTube Clone API (HTML, CSS & JS)", emoji: "🌐", issuer: "LetsUpgrade", date: "Aug 2024", color: "sticky-green", rot: 1.2, area: "Web Bootcamp" },
  ];

  return (
    <section
      id="certifications"
      className="relative py-[var(--section-py)] px-[clamp(1rem,3.5vw,2.5rem)] crosshatch-bg"
    >
      <div className="absolute top-6 right-6 ghost-num text-[14rem] hidden lg:block">03</div>
      <div className="mx-auto max-w-[var(--container-fluid)] relative z-10">
        <SectionHeader num="02" label="certifications" note="continuous learning, verified." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {certs.map((c, i) => (
            <div key={c.name} className="reveal" style={{ transitionDelay: `${i * 55}ms` }}>
              <div
                className={`sticky-note ${c.color} !p-5 relative min-h-[215px] flex flex-col justify-between card-3d glow-hover`}
                style={{ transform: `rotate(${c.rot}deg)` }}
              >
                <div
                  className="tape absolute -top-3 left-6 w-14 h-5"
                  style={{ transform: `rotate(${-c.rot * 2}deg)` }}
                />
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-3xl">{c.emoji}</div>
                    <span className="font-[Patrick_Hand] text-xs px-2.5 py-0.5 border-2 border-black rounded-full bg-white/85 text-[#1a1a1a]">
                      {c.date}
                    </span>
                  </div>
                  <h3 className="font-[Permanent_Marker] text-lg leading-snug text-[#1a1a1a]">
                    {c.name}
                  </h3>
                </div>
                <div className="mt-4 pt-2 border-t border-black/15 flex items-center justify-between gap-2">
                  <span className="font-[Kalam] text-sm font-bold text-neutral-800">{c.issuer}</span>
                  <span className="tag-pill !text-[11px] !py-0.5 !px-2 !m-0 !bg-white/80 !text-[#1a1a1a]">
                    {c.area}
                  </span>
                </div>
                <div className="absolute bottom-2 right-3 font-[Caveat] text-2xl font-bold text-black/15">
                  0{i + 1}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =============== SKILLS =============== */
function Skills() {
  const groups = [
    { title: "Languages", items: ["Python", "HTML", "CSS", "JavaScript"], color: "#e63946", icon: "⌨️" },
    { title: "AI & ML", items: ["Generative AI", "Computer Vision", "OpenCV", "MediaPipe", "AI for Business"], color: "#6a4c93", icon: "🧠" },
    { title: "Web Stack", items: ["React", "Node.js", "Express", "MongoDB", "REST APIs"], color: "#2a9d8f", icon: "🌐" },
    { title: "Cloud & Copilot", items: ["Microsoft 365", "Microsoft Copilot", "Google Cloud (Fundamentals)"], color: "#264653", icon: "☁️" },
    { title: "Tools & Soft Skills", items: ["Git", "GitHub", "VS Code", "Teamwork", "Problem-Solving"], color: "#f4a261", icon: "🔧" },
  ];

  return (
    <section id="skills" className="relative py-[var(--section-py)] px-[clamp(1rem,3.5vw,2.5rem)]">
      <div className="absolute bottom-6 right-6 ghost-num text-[14rem] hidden lg:block">05</div>
      <div className="mx-auto max-w-[var(--container-fluid)] relative z-10">
        <SectionHeader num="04" label="tech i wield" note="weapons of mass creation." />

        <div className="reveal mt-10 relative overflow-hidden border-y-2 border-dashed border-black/25 py-5">
          <div className="flex logo-marquee whitespace-nowrap gap-10 items-center">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex gap-10 items-center shrink-0">
                {techLogos.map(({ name, C }) => (
                  <div key={name + dup} className="flex flex-col items-center gap-1 group shrink-0">
                    <C className="w-11 h-11 transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6" />
                    <span className="font-[Patrick_Hand] text-xs text-neutral-600 group-hover:text-[#e63946] transition-colors">
                      {name}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6 mt-12">
          {groups.map((g, i) => (
            <div
              key={g.title}
              className="reveal wiggle-box bg-[#fffef7] text-[#1a1a1a] p-5 relative card-3d"
              style={{
                transitionDelay: `${i * 65}ms`,
                transform: `rotate(${i % 2 ? -0.8 : 0.8}deg)`,
              }}
            >
              <div className="text-2xl mb-2">{g.icon}</div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-3 h-3 rounded-full" style={{ background: g.color }} />
                <h3 className="font-[Permanent_Marker] text-base leading-none">{g.title}</h3>
              </div>
              <ul className="space-y-1.5 font-[Patrick_Hand] text-base">
                {g.items.map((it) => (
                  <li key={it} className="flex items-center gap-2 group">
                    <span className="text-[#e63946] text-xs group-hover:translate-x-1 transition-transform">
                      ▸
                    </span>
                    <span className="group-hover:text-[#e63946] transition-colors">{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 reveal">
          <p className="font-[Gochi_Hand] text-2xl mb-3 flex items-center gap-2">
            <Sparkle className="w-5 h-5 text-[#f4a261]" /> also pretty good at:
          </p>
          <div className="flex flex-wrap stagger">
            {[
              "Teamwork",
              "Advanced Communication",
              "Problem-Solving",
              "Motivated Self-Learner",
              "English (Fluent)",
              "Hindi (Native)",
              "Code Quality Reviews",
              "Responsive UI",
              "CLI Design",
            ].map((t) => (
              <span key={t} className="tag-pill">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =============== JOURNEY =============== */
function Journey() {
  const timeline = [
    {
      year: "2023 – Present",
      role: "B.Tech — Computer Science Engineering",
      company: "Apex University, Sitapura, Jaipur",
      desc: "Pursuing specialization in Artificial Intelligence, Cloud Computing, and Cybersecurity while building full-stack and computer vision projects.",
      tags: ["AI & ML", "Cloud Computing", "Cybersecurity"],
      note: "currently pursuing 🎓",
      highlight: true,
    },
    {
      year: "Nov – Dec 2024",
      role: "Software Development Intern",
      company: "Prodigy InfoTech, Jaipur",
      desc: "Identified and implemented software development best practices, contributing to a measurable reduction in development time. Collaborated on code quality reviews and workflow improvements.",
      tags: ["Best Practices", "Code Reviews", "Workflows"],
      note: "measurable dev-time uplift ⚡",
    },
    {
      year: "Nov – Dec 2024",
      role: "Educational Technology Intern",
      company: "CodSoft, Jaipur",
      desc: "Designed and incorporated structured educational Python activities into programming camp curriculum; created task-based projects (Calculator, To-Do List, Password Generator) to reinforce core programming concepts.",
      tags: ["Python", "Curriculum Design", "CLI Projects"],
    },
    {
      year: "2021 – 2023",
      role: "Higher Secondary Certificate (Class XII)",
      company: "MGM Higher Secondary School, Bokaro",
      desc: "Completed Higher Secondary education with 78.2%, building a strong analytical foundation in science and computing.",
      tags: ["Class XII", "78.2%"],
    },
    {
      year: "2021",
      role: "Secondary School Certificate (Class X)",
      company: "MGM Higher Secondary School, Bokaro",
      desc: "Completed Secondary School education with 92% merit score.",
      tags: ["Class X", "92%"],
      note: "92% merit ✨",
    },
  ];

  return (
    <section
      id="journey"
      className="relative py-[var(--section-py)] px-[clamp(1rem,3.5vw,2.5rem)] crosshatch-bg"
    >
      <div className="absolute top-6 left-6 ghost-num text-[14rem] hidden lg:block">06</div>
      <div className="mx-auto max-w-[var(--container-fluid)] relative z-10">
        <SectionHeader num="05" label="experience & education" note="internships & academic path." />
        <div className="mt-12 relative">
          <div className="absolute left-[18px] md:left-[22px] top-2 bottom-2 w-[3px] bg-black/20 rounded-full" />
          <div className="space-y-10">
            {timeline.map((t, i) => (
              <div
                key={`${t.role}-${t.year}`}
                className="reveal relative pl-14 md:pl-16"
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="timeline-dot absolute left-[9px] md:left-[13px] top-3" />
                <div
                  className={`sketch-card !p-6 ${
                    t.highlight ? "!border-[#e63946] !border-[2.5px]" : ""
                  }`}
                  style={{ transform: `rotate(${i % 2 ? -1 : 0.5}deg)` }}
                >
                  <div className="flex flex-wrap items-baseline gap-3 mb-2">
                    <span className="font-[Gochi_Hand] text-2xl text-[#e63946]">{t.year}</span>
                    <h3 className="font-[Permanent_Marker] text-xl md:text-2xl text-[#1a1a1a]">
                      {t.role}
                    </h3>
                    <span className="font-[Patrick_Hand] text-lg text-neutral-600">
                      @ {t.company}
                    </span>
                  </div>
                  <p className="font-[Kalam] text-base md:text-lg leading-snug text-[#1a1a1a]">
                    {t.desc}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {t.tags.map((tag) => (
                      <span key={tag} className="tag-pill !text-xs !py-0 !px-2">
                        {tag}
                      </span>
                    ))}
                  </div>
                  {t.note && (
                    <div className="mt-3 inline-block font-[Architects_Daughter] text-sm italic bg-[#fff9b0] text-[#1a1a1a] px-2 py-0.5 rotate-[-1deg]">
                      {t.note}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =============== CURRENTLY =============== */
function Currently() {
  const focuses = [
    { emoji: "🤖", label: "Generative AI", desc: "prompting, AI for business & real-world apps", progress: 85, tag: "certified", color: "#ff6b78" },
    { emoji: "👁️", label: "Computer Vision", desc: "OpenCV & MediaPipe 21-landmark detection", progress: 80, tag: "built", color: "#4fd1c5" },
    { emoji: "🌐", label: "MERN Full-Stack", desc: "React, Node.js, Express & MongoDB REST APIs", progress: 78, tag: "shipping", color: "#b79ced" },
    { emoji: "☁️", label: "Cloud & Copilot", desc: "Google Cloud fundamentals & Microsoft 365 Copilot", progress: 75, tag: "exploring", color: "#f6ad55" },
    { emoji: "🛡️", label: "Cybersecurity", desc: "authentication, secure flows & specialization", progress: 70, tag: "learning", color: "#6bb3ff" },
  ];
  const ticker = [
    "🎓 B.Tech CSE @ Apex University, Jaipur",
    "👁️ tracking 21 hand landmarks in OpenCV",
    "☁️ exploring Google Cloud & Copilot",
    "🛡️ studying Cybersecurity fundamentals",
    "📸 framing portraits behind the lens",
    "🎬 editing visual stories",
    "🍳 experimenting with culinary adventures",
  ];

  return (
    <section className="relative py-[var(--section-py)] px-[clamp(1rem,3.5vw,2.5rem)] dark-section overflow-hidden">
      <div className="absolute top-20 left-[8%] w-40 h-40 rounded-full bg-[#e63946]/10 blur-3xl" />
      <div className="absolute bottom-24 right-[10%] w-52 h-52 rounded-full bg-[#2a9d8f]/10 blur-3xl" />
      <Sparkle className="absolute top-24 right-[15%] w-6 h-6 text-[#f4a261]/50 float-slow hidden md:block" />

      <div className="mx-auto max-w-[var(--container-fluid)] relative z-10">
        <div className="reveal text-center mb-4">
          <span className="inline-flex items-center gap-2 font-[Patrick_Hand] text-sm bg-white/10 border border-white/15 px-4 py-1.5 rounded-full">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400" />
            </span>
            live · focus &amp; specialization
          </span>
        </div>

        <div className="reveal text-center mb-3">
          <h2 className="font-[Caveat] font-bold text-5xl md:text-7xl">
            right <span className="text-[#e63946]">now</span>
          </h2>
          <p className="font-[Architects_Daughter] text-neutral-300 mt-1">
            what i&apos;m specializing in &amp; building at my desk.
          </p>
        </div>

        <div className="reveal mt-6 overflow-hidden border-y border-white/10 py-2.5">
          <div className="flex marquee-track whitespace-nowrap gap-8 font-[Patrick_Hand] text-sm text-neutral-300">
            {[0, 1].map((d) => (
              <div key={d} className="flex gap-8 shrink-0">
                {ticker.map((t, j) => (
                  <span key={j} className="flex items-center gap-8">
                    {t}
                    <span className="text-[#e63946]">•</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5 mt-12">
          {focuses.map((f, i) => (
            <div
              key={f.label}
              className="reveal now-card group"
              style={{ transitionDelay: `${i * 75}ms` }}
            >
              <div className="flex items-start justify-between">
                <div className="text-3xl transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6">
                  {f.emoji}
                </div>
                <span className="now-tag" style={{ borderColor: f.color, color: f.color }}>
                  {f.tag}
                </span>
              </div>
              <h3 className="font-[Permanent_Marker] text-base mt-3">{f.label}</h3>
              <p className="font-[Patrick_Hand] text-sm text-neutral-300 mt-1 leading-snug">
                {f.desc}
              </p>
              <div className="mt-4">
                <div className="flex justify-between font-[Patrick_Hand] text-[11px] text-neutral-400 mb-1">
                  <span>progress</span>
                  <span style={{ color: f.color }}>{f.progress}%</span>
                </div>
                <div className="now-bar">
                  <div
                    className="now-bar-fill"
                    style={{ ["--w" as string]: `${f.progress}%`, background: f.color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6 mt-12 items-stretch">
          <div className="reveal lg:col-span-3">
            <div className="bg-black/60 border border-white/10 rounded-lg p-6 font-mono text-sm h-full">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-3 h-3 rounded-full bg-[#e63946]" />
                <span className="w-3 h-3 rounded-full bg-[#ffd93d]" />
                <span className="w-3 h-3 rounded-full bg-[#2a9d8f]" />
                <span className="ml-2 text-neutral-400 font-[Patrick_Hand] text-xs">
                  ayush@jaipur:~
                </span>
              </div>
              <div className="space-y-1 text-neutral-200 overflow-x-auto">
                <p>
                  <span className="text-[#2a9d8f]">$</span> cat profile.txt
                </p>
                <p>
                  <span className="text-[#ffd93d]">degree</span> ={" "}
                  <span className="text-[#ff6b78]">
                    &quot;B.Tech CSE @ Apex University (2023–Present)&quot;
                  </span>
                </p>
                <p>
                  <span className="text-[#ffd93d]">focus</span> ={" "}
                  <span className="text-[#ff6b78]">
                    [&quot;AI&quot;, &quot;Cloud Computing&quot;, &quot;Cybersecurity&quot;]
                  </span>
                </p>
                <p>
                  <span className="text-[#ffd93d]">stack</span> ={" "}
                  <span className="text-[#ff6b78]">
                    [&quot;Python&quot;, &quot;OpenCV&quot;, &quot;React&quot;, &quot;Node.js&quot;, &quot;MongoDB&quot;]
                  </span>
                </p>
                <p>
                  <span className="text-[#ffd93d]">location</span> ={" "}
                  <span className="text-[#ff6b78]">&quot;Jaipur, India&quot;</span>
                </p>
                <p className="mt-2">
                  <span className="text-[#2a9d8f]">$</span> <span className="tw-cursor !bg-white" />
                </p>
              </div>
            </div>
          </div>

          <div className="reveal lg:col-span-2 space-y-6" style={{ transitionDelay: "100ms" }}>
            <div className="now-vibe">
              <div className="flex items-center gap-3">
                <div className="now-eq">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div>
                  <p className="font-[Patrick_Hand] text-xs text-neutral-300">creative side</p>
                  <p className="font-[Permanent_Marker] text-base">
                    photography &amp; video editing 🎬
                  </p>
                </div>
              </div>
              <div className="mt-4 now-bar">
                <div
                  className="now-bar-fill"
                  style={{ ["--w" as string]: "68%", background: "#2a9d8f" }}
                />
              </div>
              <div className="flex justify-between font-[Patrick_Hand] text-[11px] text-neutral-400 mt-1">
                <span>code</span>
                <span>create</span>
              </div>
            </div>

            <div className="now-mood">
              <p className="font-[Gochi_Hand] text-lg text-[#ffd93d]">today&apos;s mindset</p>
              <p className="font-[Shadows_Into_Light] text-xl mt-1 leading-snug">
                &quot;continuous self-learning, clean software practices, and building impactful tech.&quot;
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =============== INTERESTS & ROADMAP =============== */
function FunFacts() {
  const facts = [
    { emoji: "📸", title: "photography", desc: "framing light, portraits & visual storytelling behind the lens." },
    { emoji: "🎬", title: "video editing", desc: "crafting pacing, cuts & visual flow frame by frame." },
    { emoji: "🔌", title: "emerging tech & gadgets", desc: "exploring the latest AI tools, hardware & next-gen gadgets." },
    { emoji: "🍳", title: "culinary adventures", desc: "experimenting in the kitchen & trying new flavors." },
    { emoji: "🗣️", title: "languages", desc: "fluent in English, native in Hindi — confident communicator & team player." },
    { emoji: "📚", title: "continuous learner", desc: "8+ certifications across Microsoft, LinkedIn Learning & LetsUpgrade." },
  ];
  const colors = ["sticky-pink", "sticky-blue", "sticky-green", "sticky-orange", "sticky-purple", ""];
  const rots = [-2, 1.5, -1, 2, -1.5, 1];

  return (
    <section id="fun" className="relative py-[var(--section-py)] px-[clamp(1rem,3.5vw,2.5rem)]">
      <div className="absolute bottom-6 left-6 ghost-num text-[14rem] hidden lg:block">07</div>
      <div className="mx-auto max-w-[var(--container-fluid)] relative z-10">
        <SectionHeader num="06" label="interests & beyond" note="when i'm away from the IDE." />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {facts.map((f, i) => (
            <div key={f.title} className="reveal" style={{ transitionDelay: `${i * 65}ms` }}>
              <div
                className={`sticky-note ${colors[i]} !p-5 card-3d min-h-[160px]`}
                style={{ transform: `rotate(${rots[i]}deg)` }}
              >
                <div
                  className="tape absolute -top-3 left-6 w-14 h-5"
                  style={{ transform: `rotate(${-rots[i]}deg)` }}
                />
                <div className="text-3xl mb-2">{f.emoji}</div>
                <h3 className="font-[Permanent_Marker] text-xl">{f.title}</h3>
                <p className="font-[Kalam] text-base mt-2 leading-snug">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="reveal mt-16 max-w-xl mx-auto">
          <div
            className="wiggle-box bg-[#fffef7] text-[#1a1a1a] p-8 relative"
            style={{ transform: "rotate(-1deg)" }}
          >
            <div className="tape absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5" />
            <p className="font-[Shadows_Into_Light] text-3xl text-center mb-4">
              milestones &amp; roadmap
            </p>
            <ul className="space-y-3 font-[Kalam] text-lg">
              {[
                { t: "Class X (92%) & Class XII (78.2%) at MGM Bokaro", d: true },
                { t: "internships @ Prodigy InfoTech & CodSoft", d: true },
                { t: "8+ certifications in GenAI, Copilot & Web Dev", d: true },
                { t: "build Computer Vision & MERN full-stack apps", d: true },
                { t: "graduate B.Tech CSE (AI, Cloud & Cyber)", d: false },
                { t: "ship impactful AI & cloud solutions at scale", d: false },
              ].map((item) => (
                <li key={item.t} className="flex items-center gap-3">
                  <span
                    className={`w-5 h-5 border-2 border-black rounded flex items-center justify-center shrink-0 ${
                      item.d ? "bg-green-200" : ""
                    }`}
                  >
                    {item.d && <CheckMark className="w-4 h-4 text-green-800" />}
                  </span>
                  <span className={item.d ? "line-through text-neutral-500" : "text-[#1a1a1a]"}>
                    {item.t}
                  </span>
                </li>
              ))}
            </ul>
            <Star className="absolute -bottom-4 -right-4 w-8 h-8" color="#ffd93d" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* =============== GITHUB STATS =============== */
function GitHubStats() {
  const [statsFailed, setStatsFailed] = useState(false);
  const [langsFailed, setLangsFailed] = useState(false);

  return (
    <section className="relative py-20 px-[clamp(1rem,3.5vw,2.5rem)] crosshatch-bg">
      <div className="mx-auto max-w-[var(--container-fluid)] relative z-10">
        <div className="reveal text-center mb-10">
          <h2 className="font-[Caveat] font-bold text-4xl md:text-6xl">
            github <span className="text-[#e63946]">analytics</span>
          </h2>
          <p className="font-[Patrick_Hand] text-neutral-600 mt-1">
            repositories, languages &amp; coding activity (@Aks-887).
          </p>
        </div>
        <div className="reveal grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <div className="sketch-card !p-4 text-center" style={{ transform: "rotate(-1deg)" }}>
            {statsFailed ? (
              <a
                href="https://github.com/Aks-887"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center py-8 font-[Patrick_Hand] text-neutral-700 hover:text-[#e63946]"
              >
                <span className="font-[Caveat] text-2xl font-bold">GitHub Stats · @Aks-887</span>
                <span className="text-sm mt-1">View live repositories &amp; activity on GitHub ↗</span>
              </a>
            ) : (
              <img
                src="https://github-readme-stats.vercel.app/api?username=Aks-887&show_icons=true&hide_border=true&bg_color=fffef7&title_color=e63946&icon_color=e63946&text_color=1a1a1a"
                alt="GitHub Stats"
                className="w-full"
                loading="lazy"
                decoding="async"
                onError={() => setStatsFailed(true)}
              />
            )}
          </div>
          <div className="sketch-card !p-4 text-center" style={{ transform: "rotate(1deg)" }}>
            {langsFailed ? (
              <a
                href="https://github.com/Aks-887?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center py-8 font-[Patrick_Hand] text-neutral-700 hover:text-[#e63946]"
              >
                <span className="font-[Caveat] text-2xl font-bold">Top Languages</span>
                <span className="text-sm mt-1">Python · TypeScript · JavaScript · OpenCV ↗</span>
              </a>
            ) : (
              <img
                src="https://github-readme-stats.vercel.app/api/top-langs/?username=Aks-887&layout=compact&hide_border=true&bg_color=fffef7&title_color=e63946&text_color=1a1a1a"
                alt="Top Languages"
                className="w-full"
                loading="lazy"
                decoding="async"
                onError={() => setLangsFailed(true)}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =============== CONTACT =============== */
function Contact() {
  const [copied, setCopied] = useState(false);
  const email = "aks.140704@gmail.com";
  const copy = () => {
    navigator.clipboard?.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="relative py-[var(--section-py)] px-[clamp(1rem,3.5vw,2.5rem)]">
      <div className="absolute top-6 right-6 ghost-num text-[14rem] hidden lg:block">08</div>
      <div className="mx-auto max-w-5xl relative z-10 text-center">
        <SectionHeader num="07" label="let's connect" note="" />
        <div className="reveal mt-8 relative inline-block">
          <h2
            className="font-[Caveat] font-bold leading-tight"
            style={{ fontSize: "clamp(2.5rem, 7.5vw, 5.8rem)" }}
          >
            let&apos;s build something
            <br />
            <span className="hl-yellow">impactful</span>{" "}
            <span className="text-[#e63946]">together</span>?
          </h2>
          <Star className="absolute -top-6 -right-10 w-10 h-10 float hidden md:block" color="#ffd93d" />
          <Sparkle className="absolute bottom-2 -left-8 w-6 h-6 text-[#f4a261] float-slow hidden md:block" />
        </div>
        <p className="reveal font-[Kalam] text-lg md:text-xl mt-6 max-w-2xl mx-auto leading-relaxed">
          open to internships, entry-level roles &amp; collaborations in Python, AI, cloud
          computing, cybersecurity, and full-stack web development.{" "}
          <span className="hl-pink">based in Jaipur, India.</span>
        </p>
        <div className="reveal mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a href={`mailto:${email}?subject=Let's connect`} className="btn-hand btn-filled text-xl">
            ✉️ drop me an email →
          </a>
          <button type="button" onClick={copy} className="btn-hand text-xl">
            {copied ? "✓ copied!" : "📋 copy email"}
          </button>
        </div>
        <div className="reveal mt-6 font-[Patrick_Hand] text-neutral-600">or reach out here ↓</div>
        <div className="reveal mt-3 flex justify-center gap-4 flex-wrap">
          <a href="tel:06201742678" className="tag-pill !text-lg !px-5 !py-2">
            📞 06201742678
          </a>
          <span className="tag-pill !text-lg !px-5 !py-2">📍 Jaipur, India</span>
          <a
            href="https://github.com/Aks-887"
            target="_blank"
            rel="noopener noreferrer"
            className="tag-pill !text-lg !px-5 !py-2"
          >
            🐙 github ↗
          </a>
          <a
            href="https://www.linkedin.com/in/ayush-singh-770698338"
            target="_blank"
            rel="noopener noreferrer"
            className="tag-pill !text-lg !px-5 !py-2"
          >
            💼 linkedin ↗
          </a>
        </div>
        <div className="reveal mt-16 relative inline-block">
          <p
            className="font-[Caveat] font-bold text-4xl md:text-5xl"
            style={{ transform: "rotate(-3deg)" }}
          >
            — Ayush Singh
          </p>
          <Scribble className="w-40 h-5 absolute -bottom-3 left-1/2 -translate-x-1/2 opacity-60" />
        </div>
        <div className="reveal mt-12 inline-block">
          <div className="sticky-note sticky-pink !p-4 !inline-block" style={{ transform: "rotate(3deg)" }}>
            <p className="font-[Gochi_Hand] text-lg">
              p.s. — thanks for reading my notebook!
              <br />
              let&apos;s connect soon. 😄
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =============== FOOTER =============== */
function Footer() {
  const { scrollTo } = useSmoothScroll();
  return (
    <footer className="relative px-[clamp(1rem,3.5vw,2.5rem)] py-10 border-t-[2.5px] border-black/80">
      <div className="mx-auto max-w-[var(--container-fluid)]">
        <div className="text-center mb-6">
          <p className="font-[Shadows_Into_Light] text-xl text-neutral-700">
            &quot;curiosity and continuous self-learning turn ideas into{" "}
            <span className="text-[#e63946]">impact</span>.&quot;
          </p>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 font-[Patrick_Hand] text-base">
          <p className="flex items-center gap-2">
            <span className="font-[Permanent_Marker]">⚡</span> Jaipur, India · B.Tech CSE
          </p>
          <p>
            focus:{" "}
            <span className="inline-flex items-center gap-1 bg-[#e63946] text-white px-2 py-0.5 rounded text-sm font-bold">
              AI · CLOUD · CYBER{" "}
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
            </span>
          </p>
          <p className="text-neutral-600">© {new Date().getFullYear()} Ayush Singh</p>
        </div>
        <div className="text-center mt-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#top", { duration: 1.2 });
            }}
            className="inline-flex items-center gap-2 font-[Patrick_Hand] text-sm text-neutral-600 hover:text-[#e63946] transition-colors"
          >
            ↑ back to top
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function DeveloperPage() {
  const [loaded, setLoaded] = useState(() => hasCompletedDevIntro);
  const handleLoaded = useCallback(() => {
    hasCompletedDevIntro = true;
    setLoaded(true);
  }, []);

  useReveal([loaded]);

  return (
    <>
      {!loaded && <Loader onDone={handleLoaded} />}
      <CustomCursor />
      <ScrollProgressBar />
      <WorldSwitcher variant="light" />
      <div className="paper-bg paper-noise margin-line relative min-h-[100dvh] text-[#1a1a1a]">
        <Nav />
        <main>
          <Hero />
          <Marquee />
          <About />
          <Notebook />
          <Certifications />
          <TrainWork />
          <Skills />
          <Journey />
          <Currently />
          <FunFacts />
          <GitHubStats />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
}
