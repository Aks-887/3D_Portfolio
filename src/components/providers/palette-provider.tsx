"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface PortfolioPalette {
  id: string;
  label: string;
  accentHex: string;
  secondaryHex: string;
  /** Safe high-contrast text/fill color for buttons/links on light backgrounds */
  lightSurfaceAccent: string;
}

export const PORTFOLIO_PALETTES: PortfolioPalette[] = [
  {
    id: "obsidian",
    label: "Pure Black",
    accentHex: "#e5e7eb",
    secondaryHex: "#6b7280",
    lightSurfaceAccent: "#141418",
  },
  {
    id: "crimson",
    label: "Noir Crimson",
    accentHex: "#e63946",
    secondaryHex: "#ff7a45",
    lightSurfaceAccent: "#e63946",
  },
  {
    id: "cyber",
    label: "Cyber Cyan",
    accentHex: "#22d3ee",
    secondaryHex: "#818cf8",
    lightSurfaceAccent: "#0891b2",
  },
  {
    id: "gold",
    label: "Gangster Gold",
    accentHex: "#f59e0b",
    secondaryHex: "#fb7185",
    lightSurfaceAccent: "#d97706",
  },
  {
    id: "moss",
    label: "Forest Smoke",
    accentHex: "#34d399",
    secondaryHex: "#8fa87b",
    lightSurfaceAccent: "#059669",
  },
];

interface PaletteContextValue {
  palette: PortfolioPalette;
  paletteIdx: number;
  setPaletteIdx: (idx: number) => void;
}

const PaletteContext = createContext<PaletteContextValue>({
  palette: PORTFOLIO_PALETTES[1],
  paletteIdx: 1,
  setPaletteIdx: () => {},
});

export function usePalette() {
  return useContext(PaletteContext);
}

const STORAGE_KEY = "aks-portfolio-palette";

export function PaletteProvider({ children }: { children: ReactNode }) {
  const [paletteIdx, setPaletteIdxState] = useState(1);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const idx = PORTFOLIO_PALETTES.findIndex((p) => p.id === saved);
        if (idx !== -1) setPaletteIdxState(idx);
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  const palette = PORTFOLIO_PALETTES[paletteIdx] ?? PORTFOLIO_PALETTES[1];

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--palette-accent", palette.accentHex);
    root.style.setProperty("--palette-secondary", palette.secondaryHex);
    root.style.setProperty("--void-ember", palette.accentHex);
    root.style.setProperty("--dev-red", palette.lightSurfaceAccent);
    root.style.setProperty("--cre-orange", palette.accentHex);
    root.style.setProperty("--cre-red", palette.secondaryHex);
  }, [palette]);

  const setPaletteIdx = useCallback((idx: number) => {
    const safeIdx = Math.max(0, Math.min(PORTFOLIO_PALETTES.length - 1, idx));
    setPaletteIdxState(safeIdx);
    try {
      window.localStorage.setItem(STORAGE_KEY, PORTFOLIO_PALETTES[safeIdx].id);
    } catch {
      // ignore
    }
  }, []);

  return (
    <PaletteContext.Provider value={{ palette, paletteIdx, setPaletteIdx }}>
      {children}
    </PaletteContext.Provider>
  );
}

export function PaletteSwatches({
  variant = "dark",
  showLabel = false,
}: {
  variant?: "dark" | "light";
  showLabel?: boolean;
}) {
  const { palette, paletteIdx, setPaletteIdx } = usePalette();
  const isLight = variant === "light";

  return (
    <div
      role="group"
      aria-label="Color palette selector"
      className={`flex items-center gap-2 sm:gap-1.5 rounded-full border px-2.5 py-1.5 backdrop-blur-md transition-colors ${
        isLight
          ? "border-black/15 bg-[#fffdf7]/90 shadow-sm"
          : "border-white/15 bg-black/55"
      }`}
    >
      {PORTFOLIO_PALETTES.map((p, idx) => {
        const active = idx === paletteIdx;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => setPaletteIdx(idx)}
            title={p.label}
            aria-label={`Switch palette to ${p.label}`}
            aria-pressed={active}
            className={`relative h-5 w-5 sm:h-4 sm:w-4 rounded-full transition-all duration-300 ${
              active
                ? isLight
                  ? "scale-110 ring-2 ring-black/80 ring-offset-2 ring-offset-[#faf6ee]"
                  : "scale-110 ring-2 ring-white/85 ring-offset-2 ring-offset-black"
                : "opacity-70 hover:opacity-100 hover:scale-105"
            }`}
            style={{
              background:
                p.id === "obsidian"
                  ? "linear-gradient(135deg, #0b0b0e 0%, #3f3f46 60%, #e5e7eb 100%)"
                  : `linear-gradient(135deg, ${p.accentHex} 0%, ${p.secondaryHex} 100%)`,
            }}
          />
        );
      })}
      {showLabel && (
        <span
          className={`hidden sm:inline pl-1 font-mono text-[0.58rem] uppercase tracking-[0.16em] ${
            isLight ? "text-neutral-700" : "text-white/75"
          }`}
        >
          {palette.label}
        </span>
      )}
    </div>
  );
}
