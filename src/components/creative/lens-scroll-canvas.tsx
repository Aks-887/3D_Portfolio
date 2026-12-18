"use client";

import React, {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const LENS800_URL = "/Designer/CanonEF800mmLens.glb";
const normName = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

// Deep multi-axis Canon EF 800mm separation — starts wide at top & joins slowly as user scrolls through portfolio
const LENS800_EXPLODE: Record<string, [number, number, number]> = {
  highlens013: [0, 0.16, 3.85], // front hood bezel
  highlens012: [0, 0.08, 2.75], // brushed metallic trim collar
  highlens011: [0, -0.05, 1.85], // focus helicoid ring
  highlens010: [0, 0.05, 1.05], // forward optical sleeve
  highlens006: [0, 1.32, 0.58], // upper mount plate
  highlens004: [0, 1.48, -0.35], // distance scale glass
  highlens005: [0, 1.18, -0.82], // AF control housing
  highlens009: [0, 1.58, -0.98], // switch slider deck
  highlens007: [0, 1.88, -0.98], // upper switch cap
  highlens008: [1.45, 0.38, -0.18], // side control panel
  highlens002: [1.48, -0.24, -0.55], // right lug
  highlens003: [-1.48, -0.24, -0.55], // left lug
  highlens001: [0, -1.55, 0.14], // tripod collar foot
  cylinder002: [1.02, 0.98, 0.48], // fastener A
  cylinder004: [0, -1.04, -1.08], // tripod lock bolt
  cylinder005: [0, -1.32, -1.38], // lock knob cylinder
  highlens014: [0, 0, -2.05], // rear EF mount flange
  bolt001: [0, 0, -2.95], // rear bayonet screws
};

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode },
  { err: boolean }
> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    if (this.state.err) return null;
    return this.props.children;
  }
}

function ExplodingJoiningLensScene({
  scrollRef,
  userRotRef,
  pointerRef,
  focalZoomRef,
  accentHex,
  onReady,
}: {
  scrollRef: React.MutableRefObject<number>;
  userRotRef: React.MutableRefObject<{ x: number; y: number }>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  focalZoomRef: React.MutableRefObject<18 | 35 | 70 | 125>;
  accentHex: string;
  onReady?: () => void;
}) {
  const gltf = useGLTF(LENS800_URL);
  const { size, camera } = useThree();
  const pivotRef = useRef<THREE.Group>(null);
  const wire1Ref = useRef<THREE.Mesh>(null);
  const wire2Ref = useRef<THREE.Mesh>(null);
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  const lensClone = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat && typeof mat === "object" && mat.isMeshStandardMaterial) {
          const clonedMat = mat.clone();
          clonedMat.envMapIntensity = 0.78;
          if (clonedMat.name.toLowerCase() === "glass") {
            clonedMat.color = new THREE.Color("#2563EB");
            clonedMat.emissive = new THREE.Color("#0EA5E9");
            clonedMat.emissiveIntensity = 0.25;
            clonedMat.metalness = 0.2;
            clonedMat.roughness = 0.08;
            clonedMat.transparent = true;
            clonedMat.opacity = 0.72;
          } else if (clonedMat.name.toLowerCase() === "redline") {
            clonedMat.color = new THREE.Color("#DC2626");
            clonedMat.emissive = new THREE.Color("#991B1B");
            clonedMat.emissiveIntensity = 0.18;
          }
          m.material = clonedMat;
        }
      }
    });
    return clone;
  }, [gltf.scene]);

  const partsRef = useRef<
    { obj: THREE.Object3D; orig: THREE.Vector3; offset: [number, number, number] }[]
  >([]);

  useEffect(() => {
    const list: {
      obj: THREE.Object3D;
      orig: THREE.Vector3;
      offset: [number, number, number];
    }[] = [];
    lensClone.traverse((obj) => {
      if (!obj.name) return;
      const vec = LENS800_EXPLODE[normName(obj.name)];
      if (vec) {
        list.push({ obj, orig: obj.position.clone(), offset: vec });
      }
    });
    partsRef.current = list;
    onReady?.();

    return () => {
      list.forEach((p) => p.obj.position.copy(p.orig));
    };
  }, [lensClone, onReady]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollRef.current; // 0..1 across entire portfolio
    const isNarrow = size.width < 768;

    // Starts 100% EXPLODED at top, slowly joins together piece by piece as you scroll down (0 -> 0.85)
    const explodeFactor = Math.max(0, 1 - THREE.MathUtils.smoothstep(p, 0.02, 0.85));

    partsRef.current.forEach((part) => {
      part.obj.position.x = THREE.MathUtils.lerp(
        part.obj.position.x,
        part.orig.x + part.offset[0] * explodeFactor,
        dt * 4.5
      );
      part.obj.position.y = THREE.MathUtils.lerp(
        part.obj.position.y,
        part.orig.y + part.offset[1] * explodeFactor,
        dt * 4.5
      );
      part.obj.position.z = THREE.MathUtils.lerp(
        part.obj.position.z,
        part.orig.z + part.offset[2] * explodeFactor,
        dt * 4.5
      );
    });

    const joinedPct = Math.round((1 - explodeFactor) * 100);
    const hudEl = document.getElementById("lens-join-readout");
    if (hudEl) {
      hudEl.textContent =
        joinedPct >= 97
          ? "100% JOINED · PRODUCT LOCKED"
          : `${String(joinedPct).padStart(2, "0")}% JOINED · SCROLL TO ASSEMBLE`;
    }
    const barEl = document.getElementById("lens-join-bar");
    if (barEl) {
      barEl.style.transform = `scaleX(${Math.max(0.05, joinedPct / 100)})`;
    }

    if (pivotRef.current) {
      // Positioned cleanly in open space right-center in Hero, drifting gently along scroll without crowding center text
      const targetX = isNarrow
        ? 0
        : 1.75 - Math.sin(p * Math.PI) * 0.45;
      const targetY =
        (isNarrow ? -0.55 : -0.05) +
        Math.sin(t * 0.6) * 0.05 -
        pointerRef.current.y * 0.08;
      const targetZ = THREE.MathUtils.lerp(0.65, -0.2, p);

      targetPos.set(targetX, targetY, targetZ);
      pivotRef.current.position.lerp(targetPos, dt * 4);

      // Combine gentle scroll/base angle + direct user pointer drag rotation 360°!
      pivotRef.current.rotation.y = THREE.MathUtils.lerp(
        pivotRef.current.rotation.y,
        -0.82 + userRotRef.current.y + p * 0.8 + pointerRef.current.x * 0.14,
        dt * 5.2
      );
      pivotRef.current.rotation.x = THREE.MathUtils.lerp(
        pivotRef.current.rotation.x,
        0.22 + userRotRef.current.x + Math.sin(p * Math.PI) * 0.12,
        dt * 5.2
      );
      pivotRef.current.rotation.z = THREE.MathUtils.lerp(
        pivotRef.current.rotation.z,
        0.08,
        dt * 5.2
      );
    }

    if (wire1Ref.current) {
      wire1Ref.current.rotation.z = t * 0.14 + userRotRef.current.y * 0.4;
      wire1Ref.current.scale.setScalar(1 + explodeFactor * 0.25);
    }
    if (wire2Ref.current) {
      wire2Ref.current.rotation.z = -t * 0.1 - userRotRef.current.y * 0.3;
      wire2Ref.current.scale.setScalar(1 + explodeFactor * 0.15);
    }

    // Smooth Focal Length Camera Zoom (18mm Ultra-Wide / 35mm Wide / 70mm Medium / 125mm Telephoto Close-Up)
    const baseCamZ =
      focalZoomRef.current === 18
        ? 11.4
        : focalZoomRef.current === 35
        ? 8.5
        : focalZoomRef.current === 125
        ? 4.25
        : 6.4;
    const targetCamZ = isNarrow ? baseCamZ * 1.18 : baseCamZ;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, dt * 4.5);
  });

  const isNarrow = size.width < 768;

  return (
    <>
      <ambientLight intensity={0.48} color="#E2E8F0" />
      <directionalLight position={[6, 8, 7]} intensity={1.95} color="#FFFFFF" />
      <directionalLight position={[-6, -3, 4]} intensity={1.15} color={accentHex} />
      <pointLight position={[0, 4, -5]} intensity={1.35} color="#93C5FD" />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={1.7}
          color="#FFFFFF"
          scale={[8, 2.5, 1]}
          position={[3, 7, 4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.15}
          color={accentHex}
          scale={[6, 4, 1]}
          position={[-6, 1, 2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={0.75}
          color="#64748B"
          scale={[7, 7, 1]}
          position={[0, -5, -4]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Clean Precision Wire Schematic Rings Only */}
      <mesh
        ref={wire1Ref}
        rotation={[0.85, 0.35, 0]}
        position={[isNarrow ? 0 : 1.75, -0.05, -0.25]}
      >
        <torusGeometry args={[2.55, 0.008, 12, 120]} />
        <meshBasicMaterial color={accentHex} transparent opacity={0.42} />
      </mesh>
      <mesh
        ref={wire2Ref}
        rotation={[-0.75, 0.55, 0]}
        position={[isNarrow ? 0 : 1.75, -0.05, -0.45]}
      >
        <torusGeometry args={[3.4, 0.006, 12, 120]} />
        <meshBasicMaterial color="#94A3B8" transparent opacity={0.3} />
      </mesh>

      <group
        ref={pivotRef}
        position={[isNarrow ? 0 : 1.75, isNarrow ? -0.55 : -0.05, 0.65]}
        scale={isNarrow ? 0.44 : 0.94}
      >
        <primitive object={lensClone} />
      </group>
    </>
  );
}

export function LensScrollCanvas({
  accentHex,
  onReady,
}: {
  accentHex: string;
  onReady?: () => void;
}) {
  const scrollRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const userRotRef = useRef({ x: 0, y: 0 });
  const focalZoomRef = useRef<18 | 35 | 70 | 125>(70);
  const draggingRef = useRef(false);
  const lastDragRef = useRef({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    if (mq.matches) onReady?.();

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          "button, a, input, select, textarea, video, canvas, [role='button']"
        )
      ) {
        return;
      }
      draggingRef.current = true;
      lastDragRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
      if (!draggingRef.current) return;
      const dx = e.clientX - lastDragRef.current.x;
      const dy = e.clientY - lastDragRef.current.y;
      lastDragRef.current = { x: e.clientX, y: e.clientY };
      userRotRef.current.y += dx * 0.0065;
      userRotRef.current.x = THREE.MathUtils.clamp(
        userRotRef.current.x + dy * 0.004,
        -0.9,
        0.9
      );
    };

    const onPointerUp = () => {
      draggingRef.current = false;
    };

    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        scrollRef.current = self.progress;
      },
    });

    const onLensZoom = (e: Event) => {
      const mm = (e as CustomEvent<18 | 35 | 70 | 125>).detail;
      if (mm === 18 || mm === 35 || mm === 70 || mm === 125) {
        focalZoomRef.current = mm;
      }
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("creative-lens-zoom", onLensZoom);
    return () => {
      mq.removeEventListener("change", onChange);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("creative-lens-zoom", onLensZoom);
      st.kill();
    };
  }, [onReady]);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
    >
      <CanvasErrorBoundary>
        <Canvas
          frameloop={tabVisible ? "always" : "demand"}
          dpr={[1, 1.35]}
          camera={{ position: [0, 0.15, 6.4], fov: 40 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMappingExposure: 0.92,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <ExplodingJoiningLensScene
              scrollRef={scrollRef}
              userRotRef={userRotRef}
              pointerRef={pointerRef}
              focalZoomRef={focalZoomRef}
              accentHex={accentHex}
              onReady={onReady}
            />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
