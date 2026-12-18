"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { KageBackground } from "@/components/landing/KageBackground";
import { usePalette } from "@/components/providers/palette-provider";

interface VoidSessionContextValue {
  kageReady: boolean;
  voidHeroVisible: boolean;
  setVoidHeroVisible: (v: boolean) => void;
}

const VoidSessionContext = createContext<VoidSessionContextValue>({
  kageReady: false,
  voidHeroVisible: false,
  setVoidHeroVisible: () => {},
});

export function useVoidSession() {
  return useContext(VoidSessionContext);
}

const BACKGROUND_WARMUP_IMAGES = [
  "/image/photo1.png",
  "/image/photo3.png",
  "/Designer/_studio/museum-aperture-hero.webp",
  "/Designer/intro.png",
];

/**
 * Keeps the Kage 3D Kyoto background mounted across all route transitions
 * so returning from /developer or /creative to "/" has zero reload delay,
 * while pausing WebGL off-route and warming /developer & /creative after
 * the initial Void hero handoff so initial page load never stalls.
 */
export function VoidSessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { palette } = usePalette();
  const isVoid = pathname === "/";

  const [kageReady, setKageReady] = useState(false);
  const [voidHeroVisible, setVoidHeroVisible] = useState(false);
  const warmedRef = useRef(false);

  const handleKageReady = useCallback(() => {
    setKageReady(true);
  }, []);

  // Warm /developer and /creative ONLY after the hero handoff (or off-route)
  // so initial "/" hydration & Kage never fight with 13MB background fetches.
  useEffect(() => {
    if (warmedRef.current) return;
    if (isVoid && !voidHeroVisible) return;
    warmedRef.current = true;
    let cancelled = false;

    const warmAfterIdle = () => {
      if (cancelled) return;
      router.prefetch("/developer");
      router.prefetch("/creative");

      for (const src of BACKGROUND_WARMUP_IMAGES) {
        if (cancelled) break;
        const im = new Image();
        im.decoding = "async";
        im.src = src;
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const timer = setTimeout(() => {
      if (typeof win.requestIdleCallback === "function") {
        win.requestIdleCallback(warmAfterIdle, { timeout: 1500 });
      } else {
        warmAfterIdle();
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isVoid, voidHeroVisible, router]);

  return (
    <VoidSessionContext.Provider
      value={{ kageReady, voidHeroVisible, setVoidHeroVisible }}
    >
      <KageBackground
        primaryColor={palette.accentHex}
        active={isVoid}
        visible={isVoid ? voidHeroVisible : false}
        onReady={handleKageReady}
      />
      <div className="relative z-10">{children}</div>
    </VoidSessionContext.Provider>
  );
}
