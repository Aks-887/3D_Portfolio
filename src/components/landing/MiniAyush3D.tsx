"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MiniAyushProps {
  accentHex: string;
  secondaryHex: string;
}

interface PointerTarget {
  x: number;
  y: number;
  scrollBob: number;
  pulse: number;
}

function SuitMiniMe({
  accentHex,
  pointerRef,
  waveTrigger,
}: {
  accentHex: string;
  pointerRef: React.MutableRefObject<PointerTarget>;
  waveTrigger: number;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const waveClockRef = useRef(0);
  const lastWaveTrigger = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (waveTrigger !== lastWaveTrigger.current) {
      lastWaveTrigger.current = waveTrigger;
      waveClockRef.current = 1.5;
    }
    if (waveClockRef.current > 0) {
      waveClockRef.current = Math.max(0, waveClockRef.current - dt);
    }

    const tx = pointerRef.current.x;
    const ty = pointerRef.current.y;
    const scrollBob = pointerRef.current.scrollBob;
    const pulse = pointerRef.current.pulse;
    pointerRef.current.scrollBob *= 0.9;
    pointerRef.current.pulse *= 0.88;

    if (rootRef.current) {
      rootRef.current.position.y =
        -1.36 + Math.sin(t * 1.45) * 0.035 + scrollBob * 0.07 + pulse * 0.06;
      const targetSpin =
        waveClockRef.current > 0
          ? Math.sin(waveClockRef.current * Math.PI * 1.3) * 0.35
          : 0;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        tx * 0.18 + targetSpin,
        dt * 6.5
      );
    }

    if (torsoRef.current) {
      torsoRef.current.rotation.y = THREE.MathUtils.lerp(
        torsoRef.current.rotation.y,
        tx * 0.22,
        dt * 6
      );
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(
        torsoRef.current.rotation.x,
        -ty * 0.08,
        dt * 6
      );
    }

    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        tx * 0.56,
        dt * 8.5
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        -ty * 0.32 + pulse * 0.18,
        dt * 8.5
      );
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        -tx * 0.06,
        dt * 6
      );
    }

    if (rightArmRef.current) {
      if (waveClockRef.current > 0) {
        const wave = Math.sin(t * 13) * 0.32;
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          2.05 + wave,
          dt * 11
        );
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          -0.25,
          dt * 10
        );
      } else {
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          0,
          dt * 6
        );
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          0,
          dt * 6
        );
      }
    }

    if (ringRef.current) {
      const s = 1 + Math.sin(t * 2) * 0.03 + pulse * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  const blackSuit = "#161820";
  const lapelMat = "#282b36";
  const darkShirt = "#0c0e14";
  const skin = "#c5825e";
  const skinLight = "#d99b78";
  const hair = "#111015";
  const sole = "#ebe8e2";
  const gold = "#d4a65e";

  return (
    <group ref={rootRef} position={[0, -1.36, 0]} scale={0.78}>
      {/* Display Plinth & Ring */}
      <group>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[1.03, 1.03, 0.18, 36]} />
          <meshStandardMaterial color="#161820" roughness={0.25} metalness={0.65} />
        </mesh>
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.115, 0]}>
          <torusGeometry args={[0.94, 0.024, 12, 64]} />
          <meshStandardMaterial
            color={gold}
            emissive={accentHex}
            emissiveIntensity={0.6}
            roughness={0.25}
            metalness={0.8}
          />
        </mesh>
      </group>

      {/* Legs & White Sneakers with Laces */}
      <group>
        {([-0.23, 0.23] as const).map((x) => (
          <group key={x}>
            <mesh position={[x, 0.83, 0]}>
              <cylinderGeometry args={[0.145, 0.18, 0.92, 20]} />
              <meshStandardMaterial color={blackSuit} roughness={0.42} metalness={0.2} />
            </mesh>
            <mesh position={[x, 0.42, 0.03]} scale={[0.17, 0.18, 0.22]}>
              <sphereGeometry args={[1, 20, 20]} />
              <meshStandardMaterial color={blackSuit} roughness={0.42} metalness={0.2} />
            </mesh>
            <mesh position={[x, 0.2, 0.12]} rotation={[-0.04, 0, 0]}>
              <boxGeometry args={[0.34, 0.18, 0.56]} />
              <meshStandardMaterial color={sole} roughness={0.75} />
            </mesh>
            <mesh position={[x, 0.29, 0.15]}>
              <boxGeometry args={[0.25, 0.035, 0.36]} />
              <meshStandardMaterial color="#ffffff" roughness={0.6} />
            </mesh>
            {[0, 1, 2, 3].map((idx) => (
              <mesh key={idx} position={[x, 0.31, 0.03 + idx * 0.07]}>
                <boxGeometry args={[0.19, 0.012, 0.018]} />
                <meshStandardMaterial color="#b9b7b2" roughness={0.7} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Suit Trousers Hip */}
      <mesh position={[0, 1.34, 0]} scale={[0.48, 0.64, 0.27]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial color={blackSuit} roughness={0.42} metalness={0.2} />
      </mesh>

      {/* Torso, Lapels, Gold Buttons & Arms */}
      <group ref={torsoRef} position={[0, 1.85, 0]}>
        <mesh scale={[0.59, 0.66, 0.31]}>
          <sphereGeometry args={[1, 26, 26]} />
          <meshStandardMaterial color={blackSuit} roughness={0.42} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.05, 0.292]} scale={[0.28, 0.55, 0.035]}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshStandardMaterial color={darkShirt} roughness={0.5} />
        </mesh>

        {/* Lapels */}
        <mesh position={[-0.19, 0.23, 0.31]} rotation={[0, 0, -0.24]}>
          <boxGeometry args={[0.23, 0.67, 0.055]} />
          <meshStandardMaterial color={lapelMat} roughness={0.38} metalness={0.25} />
        </mesh>
        <mesh position={[0.19, 0.23, 0.31]} rotation={[0, 0, 0.24]}>
          <boxGeometry args={[0.23, 0.67, 0.055]} />
          <meshStandardMaterial color={lapelMat} roughness={0.38} metalness={0.25} />
        </mesh>

        {/* Gold Shirt Buttons */}
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0.3 - i * 0.16, 0.335]} scale={[0.025, 0.025, 0.012]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshStandardMaterial color={gold} roughness={0.25} metalness={0.8} />
          </mesh>
        ))}

        {/* Left Arm + Watch */}
        <group position={[-0.53, 0.35, 0]}>
          <mesh position={[-0.08, -0.2, 0]} rotation={[0, 0, 0.18]} scale={[0.18, 0.38, 0.19]}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshStandardMaterial color={blackSuit} roughness={0.42} metalness={0.2} />
          </mesh>
          <mesh position={[-0.12, -0.53, 0.04]} rotation={[0, 0, -0.1]} scale={[0.16, 0.35, 0.17]}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshStandardMaterial color={blackSuit} roughness={0.42} metalness={0.2} />
          </mesh>
          <mesh position={[-0.12, -0.62, 0.03]} rotation={[0, 0, -0.1]}>
            <cylinderGeometry args={[0.17, 0.17, 0.08, 18]} />
            <meshStandardMaterial color="#2e3038" roughness={0.55} />
          </mesh>
          <mesh position={[-0.12, -0.78, 0.09]} scale={[0.13, 0.14, 0.13]}>
            <sphereGeometry args={[1, 18, 18]} />
            <meshStandardMaterial color={skin} roughness={0.72} />
          </mesh>
          {/* Gold Watch */}
          <group position={[-0.13, -0.53, 0.14]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.07, 20]} />
              <meshStandardMaterial color={blackSuit} roughness={0.4} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.045]} scale={[0.075, 0.075, 0.018]}>
              <sphereGeometry args={[1, 16, 16]} />
              <meshStandardMaterial color={gold} roughness={0.25} metalness={0.8} />
            </mesh>
          </group>
        </group>

        {/* Right Arm (waves on click) */}
        <group ref={rightArmRef} position={[0.53, 0.35, 0]}>
          <mesh position={[0.08, -0.2, 0]} rotation={[0, 0, -0.18]} scale={[0.18, 0.38, 0.19]}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshStandardMaterial color={blackSuit} roughness={0.42} metalness={0.2} />
          </mesh>
          <mesh position={[0.12, -0.53, 0.04]} rotation={[0, 0, 0.1]} scale={[0.16, 0.35, 0.17]}>
            <sphereGeometry args={[1, 20, 20]} />
            <meshStandardMaterial color={blackSuit} roughness={0.42} metalness={0.2} />
          </mesh>
          <mesh position={[0.12, -0.62, 0.03]} rotation={[0, 0, 0.1]}>
            <cylinderGeometry args={[0.17, 0.17, 0.08, 18]} />
            <meshStandardMaterial color="#2e3038" roughness={0.55} />
          </mesh>
          <mesh position={[0.12, -0.78, 0.09]} scale={[0.13, 0.14, 0.13]}>
            <sphereGeometry args={[1, 18, 18]} />
            <meshStandardMaterial color={skin} roughness={0.72} />
          </mesh>
        </group>
      </group>

      {/* Neck */}
      <mesh position={[0, 2.55, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.28, 20]} />
        <meshStandardMaterial color={skin} roughness={0.72} />
      </mesh>

      {/* Head (Follows Mouse, Click & Touch!) */}
      <group ref={headRef} position={[0, 3.02, 0]}>
        <mesh scale={[0.43, 0.53, 0.37]}>
          <sphereGeometry args={[1, 28, 28]} />
          <meshStandardMaterial color={skin} roughness={0.72} />
        </mesh>

        {([-1, 1] as const).map((s) => (
          <mesh key={s} position={[s * 0.42, -0.02, 0]} scale={[0.1, 0.16, 0.1]}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshStandardMaterial color={skinLight} roughness={0.7} />
          </mesh>
        ))}

        {/* Hair */}
        <mesh position={[0, 0.34, -0.015]} scale={[0.44, 0.27, 0.39]}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial color={hair} roughness={0.45} />
        </mesh>
        <mesh position={[-0.02, 0.48, 0.16]} rotation={[0, 0, 0.15]} scale={[0.38, 0.22, 0.24]}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshStandardMaterial color={hair} roughness={0.45} />
        </mesh>
        {([-1, 1] as const).map((s) => (
          <mesh key={s} position={[s * 0.34, 0.19, 0.02]} scale={[0.12, 0.23, 0.31]}>
            <sphereGeometry args={[1, 18, 18]} />
            <meshStandardMaterial color={hair} roughness={0.45} />
          </mesh>
        ))}

        {/* Eyes & Brows */}
        {([-1, 1] as const).map((s) => (
          <group key={s}>
            <mesh position={[s * 0.16, 0.03, 0.326]} scale={[0.085, 0.045, 0.025]}>
              <sphereGeometry args={[1, 14, 14]} />
              <meshStandardMaterial color="#f0e8dc" roughness={0.6} />
            </mesh>
            <mesh position={[s * 0.16, 0.03, 0.35]} scale={[0.027, 0.03, 0.012]}>
              <sphereGeometry args={[1, 12, 12]} />
              <meshStandardMaterial color="#211915" roughness={0.4} />
            </mesh>
            <mesh position={[s * 0.16, 0.12, 0.34]} rotation={[0, 0, s * -0.1]}>
              <boxGeometry args={[0.15, 0.035, 0.035]} />
              <meshStandardMaterial color={hair} roughness={0.45} />
            </mesh>
          </group>
        ))}

        {/* Nose, Mustache & Smile */}
        <mesh position={[0, -0.06, 0.37]} scale={[0.065, 0.12, 0.08]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color={skinLight} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.155, 0.358]} rotation={[0.15, 0, 0]} scale={[1.15, 0.55, 0.8]}>
          <torusGeometry args={[0.072, 0.013, 8, 18, Math.PI]} />
          <meshStandardMaterial color={hair} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.19, 0.345]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.105, 0.012, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#512d2a" roughness={0.6} />
        </mesh>

        {/* Gold-Rimmed Sunglasses */}
        {([-1, 1] as const).map((s) => (
          <group key={s}>
            <mesh position={[s * 0.15, 0.045, 0.365]}>
              <boxGeometry args={[0.22, 0.13, 0.045]} />
              <meshStandardMaterial color={gold} roughness={0.25} metalness={0.8} />
            </mesh>
            <mesh position={[s * 0.15, 0.045, 0.394]}>
              <boxGeometry args={[0.195, 0.105, 0.035]} />
              <meshStandardMaterial
                color="#111923"
                roughness={0.18}
                metalness={0.35}
                transparent
                opacity={0.92}
              />
            </mesh>
            <mesh position={[s * 0.34, 0.055, 0.19]} rotation={[0, s * -0.2, 0]}>
              <boxGeometry args={[0.2, 0.035, 0.035]} />
              <meshStandardMaterial color={blackSuit} roughness={0.42} metalness={0.2} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.045, 0.39]}>
          <boxGeometry args={[0.075, 0.025, 0.035]} />
          <meshStandardMaterial color={gold} roughness={0.25} metalness={0.8} />
        </mesh>

        {/* Forehead Tilak */}
        <mesh position={[0, 0.23, 0.355]} scale={[0.045, 0.065, 0.018]}>
          <sphereGeometry args={[1, 14, 14]} />
          <meshStandardMaterial color="#e7a52c" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

export function MiniAyush3D({ accentHex, secondaryHex }: MiniAyushProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<PointerTarget>({
    x: -0.22,
    y: 0.08,
    scrollBob: 0,
    pulse: 0,
  });
  const [waveCount, setWaveCount] = useState(0);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    let lastY = window.scrollY;
    let cachedRect = containerRef.current?.getBoundingClientRect() ?? null;
    let cachedW = Math.max(window.innerWidth, 1);
    let cachedH = Math.max(window.innerHeight, 1);

    const onResize = () => {
      cachedRect = containerRef.current?.getBoundingClientRect() ?? null;
      cachedW = Math.max(window.innerWidth, 1);
      cachedH = Math.max(window.innerHeight, 1);
    };

    const aimAt = (clientX: number, clientY: number, isInteraction = false) => {
      if (!cachedRect) {
        pointerRef.current.x = (clientX / cachedW - 0.5) * 2;
        pointerRef.current.y = -(clientY / cachedH - 0.5) * 2;
      } else {
        const cx = cachedRect.left + cachedRect.width * 0.5;
        const cy = cachedRect.top + cachedRect.height * 0.36;
        pointerRef.current.x = THREE.MathUtils.clamp(
          (clientX - cx) / Math.max(cachedW * 0.52, 200),
          -1,
          1
        );
        pointerRef.current.y = THREE.MathUtils.clamp(
          -(clientY - cy) / Math.max(cachedH * 0.52, 200),
          -1,
          1
        );
      }
      if (isInteraction) pointerRef.current.pulse = 1;
    };

    const onPointerMove = (e: PointerEvent) => aimAt(e.clientX, e.clientY, false);
    const onPointerDown = (e: PointerEvent) => aimAt(e.clientX, e.clientY, true);
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) aimAt(t.clientX, t.clientY, true);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) aimAt(t.clientX, t.clientY, false);
    };
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      pointerRef.current.scrollBob = THREE.MathUtils.clamp(
        pointerRef.current.scrollBob + dy * 0.004,
        -1,
        1
      );
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.9, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => setWaveCount((c) => c + 1)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setWaveCount((c) => c + 1);
        }
      }}
      aria-label="3D Mini-Me in suit and sunglasses — follows mouse, clicks and touch; click to wave"
      className="group fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 sm:bottom-5 sm:right-5 z-40 h-[120px] w-[96px] sm:h-[168px] sm:w-[130px] md:h-[225px] md:w-[172px] lg:h-[270px] lg:w-[205px] cursor-pointer select-none rounded-2xl sm:rounded-3xl border border-white/12 bg-black/45"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full opacity-30 blur-2xl transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${accentHex} 0%, ${secondaryHex} 60%, transparent 80%)`,
        }}
      />

      <Canvas
        frameloop={tabVisible ? "always" : "demand"}
        dpr={[1, 1.25]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0.15, 0.35, 5.0], fov: 38 }}
        fallback={
          <div className="flex h-full w-full items-center justify-center p-2">
            <img
              src="/Landing Photos/02_formal_sunglasses.png"
              alt="Ayush Singh"
              className="h-24 w-24 rounded-full border border-white/25 object-cover shadow-lg"
            />
          </div>
        }
      >
        <hemisphereLight args={["#d8e2f0", "#221a1e", 2.2]} />
        <directionalLight position={[4, 7, 5]} intensity={2.8} color="#fff1dc" />
        <pointLight position={[-3, 2.5, 2]} intensity={8} color={accentHex} />
        <pointLight position={[3, 1.5, 3]} intensity={6} color={secondaryHex} />

        <Suspense fallback={null}>
          <SuitMiniMe
            accentHex={accentHex}
            pointerRef={pointerRef}
            waveTrigger={waveCount}
          />
        </Suspense>
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 bottom-1.5 flex justify-center">
        <span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.16em] text-white/80">
          3D Mini-Me · Wave
        </span>
      </div>
    </motion.div>
  );
}
