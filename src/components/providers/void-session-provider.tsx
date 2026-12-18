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
  "/Designer/_web/tex/self-raw-studio.webp",
  "/Designer/_web/tex/self-camera-canopy.webp",
  "/Designer/_web/tex/self-crimson-rim.webp",
  "/Designer/_web/tex/self-blueprint-collage.webp",
];

/**
 * Keeps the Kage 3D Kyoto background mounted across all route transitions
 * so returning from /developer or /creative to "/" has zero reload delay,
 * while pausing WebGL off-route and immediately pre-warming /developer & /creative
 * in the background while the initial loading page is displayed.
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

  // Immediately kick off background route compilation & asset warm-up at mount
  // so /developer and /creative process in the background during the loading screen.
  useEffect(() => {
    if (warmedRef.current) return;
    warmedRef.current = true;
    let cancelled = false;

    router.prefetch("/developer");
    router.prefetch("/creative");

    const warmAll = async () => {
      // Trigger parallel background compilation/caching of both sub-worlds right away
      await Promise.allSettled([
        fetch("/developer", { cache: "no-store" }),
        fetch("/creative", { cache: "no-store" }),
      ]);
      if (cancelled) return;

      for (const src of BACKGROUND_WARMUP_IMAGES) {
        if (cancelled) break;
        const im = new Image();
        im.decoding = "async";
        im.src = src;
      }

      // Warm the 3D lens GLB in browser cache on desktop/laptop without blocking mobile data
      if (window.innerWidth >= 768) {
        void fetch("/Designer/CanonEF800mmLens.glb").catch(() => {});
      }
    };

    const t = setTimeout(() => void warmAll(), 80);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [router]);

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
