"use client";

import type { ReactElement } from "react";

type LogoProps = { className?: string };

export const PythonLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <path
      d="M24 6c-6 0-9 2-9 6v4h9M15 16h18c3 0 5 2 5 6v6c0 4-2 6-6 6h-4"
      stroke="#3776ab"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M33 42c6 0 9-2 9-6v-4h-9M33 32H15c-3 0-5-2-5-6v-6c0-4 2-6 6-6h4"
      stroke="#ffd43b"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="20" cy="12" r="1.6" fill="#3776ab" />
    <circle cx="28" cy="36" r="1.6" fill="#ffd43b" />
  </svg>
);

export const HTMLLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <path d="M9 8 L39 8 L36 37 L24 41 L12 37 Z" stroke="#e34f26" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M16 17 H32 M17 24 H31 L30 31 L24 33 L18 31" stroke="#e34f26" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CSSLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <path d="M9 8 L39 8 L36 37 L24 41 L12 37 Z" stroke="#264de4" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M16 17 H32 L29 24 H20 M31 24 L30 31 L24 33 L18 31" stroke="#264de4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const JSLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <rect x="7" y="7" width="34" height="34" rx="5" stroke="#d4a017" strokeWidth="2.4" />
    <path d="M21 18 V31 C21 34 18 35 15 33" stroke="#d4a017" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M33 21 C30 19 26 20 26 23 C26 26 34 25 34 29 C34 33 29 34 26 31" stroke="#d4a017" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const ReactLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <circle cx="24" cy="24" r="3" fill="#61dafb" />
    <ellipse cx="24" cy="24" rx="19" ry="8" stroke="#61dafb" strokeWidth="2.2" />
    <ellipse cx="24" cy="24" rx="19" ry="8" stroke="#61dafb" strokeWidth="2.2" transform="rotate(60 24 24)" />
    <ellipse cx="24" cy="24" rx="19" ry="8" stroke="#61dafb" strokeWidth="2.2" transform="rotate(120 24 24)" />
  </svg>
);

export const NodeLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <path d="M24 5 L40 14 V33 L24 43 L8 33 V14 Z" stroke="#3c873a" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M18 30c0 3 2 4 5 4 4 0 5-2 5-4 0-5-9-3-9-8 0-2 2-3 5-3s4 1 4 3" stroke="#3c873a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

export const MongoLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <path d="M24 6 C32 15, 34 26, 24 39 C14 26, 16 15, 24 6 Z" stroke="#47a248" strokeWidth="2.3" strokeLinejoin="round" />
    <path d="M24 14 V43" stroke="#47a248" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const OpenCVLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <circle cx="24" cy="12" r="6" stroke="#e63946" strokeWidth="2.4" />
    <circle cx="14" cy="30" r="6" stroke="#2a9d3f" strokeWidth="2.4" />
    <circle cx="34" cy="30" r="6" stroke="#3178c6" strokeWidth="2.4" />
  </svg>
);

export const MediaPipeLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <circle cx="13" cy="24" r="3.5" stroke="#00b4d8" strokeWidth="2.2" />
    <circle cx="24" cy="13" r="3.5" stroke="#00b4d8" strokeWidth="2.2" />
    <circle cx="35" cy="24" r="3.5" stroke="#00b4d8" strokeWidth="2.2" />
    <circle cx="24" cy="35" r="3.5" stroke="#00b4d8" strokeWidth="2.2" />
    <path d="M16 21 L21 16 M27 16 L32 21 M32 27 L27 32 M21 32 L16 27" stroke="#00b4d8" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const CloudLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <path
      d="M14 34 H35 C39 34, 42 31, 42 27 C42 23, 39 20, 35 20 C34 14, 29 10, 23 10 C17 10, 12 15, 12 21 C8 22, 6 25, 6 28 C6 31.5, 9.5 34, 14 34 Z"
      stroke="#4285f4"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
  </svg>
);

export const GitLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <path d="M24 6 L42 24 L24 42 L6 24 Z" stroke="#f05133" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M18 24 h10 M24 20 v12" stroke="#f05133" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="30" cy="18" r="2.4" stroke="#f05133" strokeWidth="2" />
  </svg>
);

export const VSCodeLogo = ({ className = "" }: LogoProps) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <path d="M10 16 L34 36 L40 33 V15 L34 12 L10 32" stroke="#007acc" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M34 12 V36" stroke="#007acc" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const techLogos: { name: string; C: (p: LogoProps) => ReactElement }[] = [
  { name: "Python", C: PythonLogo },
  { name: "HTML5", C: HTMLLogo },
  { name: "CSS3", C: CSSLogo },
  { name: "JavaScript", C: JSLogo },
  { name: "React", C: ReactLogo },
  { name: "Node.js", C: NodeLogo },
  { name: "MongoDB", C: MongoLogo },
  { name: "OpenCV", C: OpenCVLogo },
  { name: "MediaPipe", C: MediaPipeLogo },
  { name: "Google Cloud", C: CloudLogo },
  { name: "Git & GitHub", C: GitLogo },
  { name: "VS Code", C: VSCodeLogo },
];
