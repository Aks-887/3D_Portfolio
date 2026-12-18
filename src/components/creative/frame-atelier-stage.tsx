"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { CreativePhoto } from "@/data/creative-archive";

function FoodAmphitheaterCamera({
  scrollRef,
}: {
  scrollRef: React.MutableRefObject<number>;
}) {
  const { camera, size } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const isNarrow = size.width < 640;
    const p = scrollRef.current;

    target.set(
      0,
      THREE.MathUtils.lerp(4.05, 3.35, p),
      THREE.MathUtils.lerp(isNarrow ? 12.2 : 10.6, isNarrow ? 11.0 : 9.4, p)
    );
    camera.position.lerp(target, dt * 3.5);
    camera.lookAt(0, -0.05, 0);
  });

  return null;
}

function RoyalDishFrame({
  photo,
  index,
  total,
  radius,
  accentHex,
  onHover,
  onSelect,
}: {
  photo: CreativePhoto;
  index: number;
  total: number;
  radius: number;
  accentHex: string;
  onHover: (photo: CreativePhoto | null) => void;
  onSelect: (photo: CreativePhoto) => void;
}) {
  const texture = useTexture(photo.texSrc);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const holderRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const theta = (index / Math.max(total, 1)) * Math.PI * 2;
  const tierOffset = index % 2 === 0 ? 0.55 : -0.45;
  const r = radius + tierOffset;
  const x = Math.sin(theta) * r;
  const z = Math.cos(theta) * r;
  const waveY = (index % 2 === 0 ? 0.42 : -0.18) + Math.sin(theta * 2) * 0.14;

  const h = total > 14 ? 0.96 : 1.18;
  const w = Math.min(1.48, Math.max(0.84, h * photo.ratio));

  useFrame((_, delta) => {
    if (!holderRef.current) return;
    const dt = Math.min(delta, 0.05);
    holderRef.current.scale.setScalar(
      THREE.MathUtils.lerp(holderRef.current.scale.x, hovered ? 1.15 : 1, dt * 8)
    );
    holderRef.current.position.y = THREE.MathUtils.lerp(
      holderRef.current.position.y,
      waveY + (hovered ? 0.24 : 0),
      dt * 8
    );
  });

  return (
    <group position={[x, 0, z]} rotation={[0, theta, 0]}>
      <group
        ref={holderRef}
        position={[0, waveY, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(photo);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(null);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(photo);
        }}
      >
        <mesh>
          <boxGeometry args={[w + 0.09, h + 0.09, 0.025]} />
          <meshStandardMaterial
            color={hovered ? accentHex : "#D6D3CD"}
            metalness={0.82}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial map={texture} roughness={0.28} metalness={0.02} />
        </mesh>
        <mesh position={[0, 0, -0.015]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial map={texture} roughness={0.4} metalness={0.02} />
        </mesh>
      </group>
    </group>
  );
}

function FoodRoyalSwirlStage({
  photos,
  ringAngleRef,
  scrollRef,
  autoRotate,
  accentHex,
  onHoverPhoto,
  onSelectPhoto,
}: {
  photos: CreativePhoto[];
  ringAngleRef: React.MutableRefObject<number>;
  scrollRef: React.MutableRefObject<number>;
  autoRotate: boolean;
  accentHex: string;
  onHoverPhoto: (photo: CreativePhoto | null) => void;
  onSelectPhoto: (photo: CreativePhoto) => void;
}) {
  const carouselRef = useRef<THREE.Group>(null);

  const radius = useMemo(() => {
    if (photos.length >= 20) return 4.55;
    if (photos.length >= 10) return 3.8;
    return 3.0;
  }, [photos.length]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (autoRotate) {
      ringAngleRef.current += dt * 0.14;
    }
    const scrollOffset = scrollRef.current * Math.PI * 0.65;
    if (carouselRef.current) {
      carouselRef.current.rotation.y = THREE.MathUtils.lerp(
        carouselRef.current.rotation.y,
        ringAngleRef.current + scrollOffset,
        dt * 5.2
      );
    }
  });

  return (
    <>
      <ambientLight intensity={1.3} color="#FFFFFF" />
      <directionalLight position={[4, 10, 6]} intensity={1.7} color="#FFFFFF" />
      <pointLight position={[0, 4, 2]} intensity={1.1} color={accentHex} />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFFFFF"
          scale={[10, 4, 1]}
          position={[0, 8, 4]}
          target={[0, 0, 0]}
        />
      </Environment>

      <FoodAmphitheaterCamera scrollRef={scrollRef} />

      <group position={[0, -1.05, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[9, 96]} />
          <meshPhysicalMaterial
            color="#EBE9E4"
            metalness={0.08}
            roughness={0.28}
            clearcoat={0.6}
            clearcoatRoughness={0.18}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
          <ringGeometry args={[radius + 0.85, radius + 0.89, 96]} />
          <meshStandardMaterial color={accentHex} metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
          <ringGeometry args={[1.45, 1.49, 96]} />
          <meshStandardMaterial color="#C8C4BC" metalness={0.7} roughness={0.28} />
        </mesh>
      </group>

      <group ref={carouselRef}>
        {photos.map((photo, idx) => (
          <RoyalDishFrame
            key={photo.id}
            photo={photo}
            index={idx}
            total={photos.length}
            radius={radius}
            accentHex={accentHex}
            onHover={onHoverPhoto}
            onSelect={onSelectPhoto}
          />
        ))}
      </group>
    </>
  );
}

export function FrameAtelierStage({
  activeLoop,
  photos,
  ringAngleRef,
  scrollRef,
  autoRotate,
  accentHex,
  onHoverPhoto,
  onSelectPhoto,
}: {
  activeLoop: boolean;
  photos: CreativePhoto[];
  ringAngleRef: React.MutableRefObject<number>;
  scrollRef: React.MutableRefObject<number>;
  autoRotate: boolean;
  accentHex: string;
  onHoverPhoto: (photo: CreativePhoto | null) => void;
  onSelectPhoto: (photo: CreativePhoto) => void;
}) {
  return (
    <Canvas
      frameloop={activeLoop ? "always" : "never"}
      dpr={[1, 1.35]}
      camera={{ position: [0, 4.05, 10.6], fov: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
    >
      <Suspense fallback={null}>
        <FoodRoyalSwirlStage
          photos={photos}
          ringAngleRef={ringAngleRef}
          scrollRef={scrollRef}
          autoRotate={autoRotate}
          accentHex={accentHex}
          onHoverPhoto={onHoverPhoto}
          onSelectPhoto={onSelectPhoto}
        />
      </Suspense>
    </Canvas>
  );
}
