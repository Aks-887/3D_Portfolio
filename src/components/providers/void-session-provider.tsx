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
  introSettled: boolean;
  setIntroSettled: (v: boolean) => void;
}

const VoidSessionContext = createContext<VoidSessionContextValue>({
  kageReady: false,
  voidHeroVisible: false,
  setVoidHeroVisible: () => {},
  introSettled: false,
  setIntroSettled: () => {},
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
 * while strictly waiting until the Void intro animation settles before
 * mounting Kage WebGL or prefetching sub-routes so the opening plays at 60fps.
 */
export function VoidSessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { palette } = usePalette();
  const isVoid = pathname === "/";

  const [kageReady, setKageReady] = useState(false);
  const [voidHeroVisible, setVoidHeroVisible] = useState(false);
  const [introSettled, setIntroSettled] = useState(!isVoid);
  const [mountKage, setMountKage] = useState(!isVoid);
  const warmedRef = useRef(false);

  const handleKageReady = useCallback(() => {
    setKageReady(true);
  }, []);

  // Mount Kage only after the intro curtain & PORTFOLIO slide-down have settled (or immediately off-route)
  useEffect(() => {
    if (mountKage) return;
    if (!isVoid || introSettled) {
      setMountKage(true);
    }
  }, [isVoid, introSettled, mountKage]);

  // Warm /developer and /creative ONLY after the intro settles and Kage has booted
  useEffect(() => {
    if (warmedRef.current) return;
    if (isVoid && !introSettled) return;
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
        win.requestIdleCallback(warmAfterIdle, { timeout: 2000 });
      } else {
        warmAfterIdle();
      }
    }, 900);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isVoid, introSettled, router]);

  return (
    <VoidSessionContext.Provider
      value={{
        kageReady,
        voidHeroVisible,
        setVoidHeroVisible,
        introSettled,
        setIntroSettled,
      }}
    >
      {mountKage && (
        <KageBackground
          primaryColor={palette.accentHex}
          active={isVoid}
          visible={isVoid ? voidHeroVisible : false}
          onReady={handleKageReady}
        />
      )}
      <div className="relative z-10">{children}</div>
    </VoidSessionContext.Provider>
  );
}
