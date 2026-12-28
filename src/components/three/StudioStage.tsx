"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Sky, Stars } from "@react-three/drei";
import gsap from "gsap";
import type { StudioMoodConfig } from "@/data/furniture";
import {
  getLimewashWallTextures,
  getPbrForMaterial,
  getPlankFloorTextures,
} from "./proceduralTextures";

export type StageMode = "room" | "studio";

const ROOM_FLOOR_COLORS: Record<StudioMoodConfig["id"], string> = {
  daylight: "#D7C3A5",
  golden: "#CFAF87",
  evening: "#43392E",
};

const LightShaftShader = {
  uniforms: {
    uColor: { value: new THREE.Color("#FFF5E0") },
    uOpacity: { value: 0.085 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform float uOpacity;
    varying vec2 vUv;
    void main() {
      float edgeFade = sin(vUv.x * 3.14159265);
      float lengthFade = pow(1.0 - vUv.y, 1.6) * smoothstep(0.0, 0.15, vUv.y);
      float alpha = edgeFade * lengthFade * uOpacity;
      gl_FragColor = vec4(uColor, alpha);
    }
  `,
};

export function StudioStage({
  mood,
  stageMode,
  wallHex,
}: {
  mood: StudioMoodConfig;
  stageMode: StageMode;
  wallHex: string;
}) {
  const rugPbr = useMemo(() => getPbrForMaterial("linen"), []);
  const plasterPbr = useMemo(() => getLimewashWallTextures(), []);
  const plankPbr = useMemo(() => getPlankFloorTextures(), []);
  const oakPbr = useMemo(() => getPbrForMaterial("white-oak"), []);

  const studioFloorMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#EFECE4"),
        roughness: 0.92,
        metalness: 0.0,
      }),
    []
  );

  const roomFloorMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#D7C3A5"),
        roughness: 0.56,
        metalness: 0.02,
        map: plankPbr.albedoMap,
        normalMap: plankPbr.normalMap,
        roughnessMap: plankPbr.roughnessMap,
        normalScale: new THREE.Vector2(plankPbr.normalScale, plankPbr.normalScale),
      }),
    [plankPbr]
  );

  const rugMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#E4DEC9"),
        roughness: 0.96,
        metalness: 0.0,
        map: rugPbr.albedoMap,
        normalMap: rugPbr.normalMap,
        normalScale: new THREE.Vector2(0.32, 0.32),
      }),
    [rugPbr]
  );

  const wallMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#EAE5DC"),
        roughness: 0.9,
        metalness: 0.0,
        map: plasterPbr.albedoMap,
        normalMap: plasterPbr.normalMap,
        roughnessMap: plasterPbr.roughnessMap,
        normalScale: new THREE.Vector2(plasterPbr.normalScale, plasterPbr.normalScale),
      }),
    [plasterPbr]
  );

  const slatOakMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#C9B08E"),
        roughness: 0.58,
        metalness: 0.02,
        map: oakPbr.albedoMap,
        normalMap: oakPbr.normalMap,
        roughnessMap: oakPbr.roughnessMap,
        normalScale: new THREE.Vector2(oakPbr.normalScale, oakPbr.normalScale),
      }),
    [oakPbr]
  );

  const mullionMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#1E1D1B",
        roughness: 0.48,
        metalness: 0.65,
      }),
    []
  );

  const curtainMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#F6F2EA"),
        roughness: 0.92,
        metalness: 0.0,
        transparent: true,
        opacity: 0.52,
        sheen: 0.5,
        sheenRoughness: 0.8,
        side: THREE.DoubleSide,
      }),
    []
  );

  const shaftMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.clone(LightShaftShader.uniforms),
        vertexShader: LightShaftShader.vertexShader,
        fragmentShader: LightShaftShader.fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    []
  );

  useEffect(() => {
    return () => {
      studioFloorMaterial.dispose();
      roomFloorMaterial.dispose();
      rugMaterial.dispose();
      wallMaterial.dispose();
      slatOakMaterial.dispose();
      mullionMaterial.dispose();
      curtainMaterial.dispose();
      shaftMaterial.dispose();
    };
  }, [
    studioFloorMaterial,
    roomFloorMaterial,
    rugMaterial,
    wallMaterial,
    slatOakMaterial,
    mullionMaterial,
    curtainMaterial,
    shaftMaterial,
  ]);

  useEffect(() => {
    const targetStudioFloor = new THREE.Color(mood.floorHex);
    const targetRoomFloor = new THREE.Color(ROOM_FLOOR_COLORS[mood.id]);
    const targetRug = new THREE.Color(mood.rugHex);
    const baseWall = new THREE.Color(wallHex);
    const targetWall =
      mood.id === "evening"
        ? baseWall.clone().multiplyScalar(0.28)
        : mood.id === "golden"
          ? baseWall.clone().lerp(new THREE.Color("#F5D8B5"), 0.14)
          : baseWall;

    gsap.to(studioFloorMaterial.color, {
      r: targetStudioFloor.r,
      g: targetStudioFloor.g,
      b: targetStudioFloor.b,
      duration: 0.75,
      ease: "power2.out",
    });

    gsap.to(roomFloorMaterial.color, {
      r: targetRoomFloor.r,
      g: targetRoomFloor.g,
      b: targetRoomFloor.b,
      duration: 0.75,
      ease: "power2.out",
    });

    gsap.to(rugMaterial.color, {
      r: targetRug.r,
      g: targetRug.g,
      b: targetRug.b,
      duration: 0.75,
      ease: "power2.out",
    });

    gsap.to(wallMaterial.color, {
      r: targetWall.r,
      g: targetWall.g,
      b: targetWall.b,
      duration: 0.75,
      ease: "power2.out",
    });

    const shaftColor = new THREE.Color(
      mood.id === "golden" ? "#FFCC88" : "#FFF8EA"
    );
    gsap.to(shaftMaterial.uniforms.uColor.value, {
      r: shaftColor.r,
      g: shaftColor.g,
      b: shaftColor.b,
      duration: 0.75,
      ease: "power2.out",
    });
    gsap.to(shaftMaterial.uniforms.uOpacity, {
      value: mood.id === "evening" ? 0.0 : mood.id === "golden" ? 0.11 : 0.065,
      duration: 0.75,
      ease: "power2.out",
    });
  }, [
    studioFloorMaterial,
    roomFloorMaterial,
    rugMaterial,
    wallMaterial,
    shaftMaterial,
    mood,
    wallHex,
  ]);

  const sunPosition: [number, number, number] =
    mood.id === "golden" ? [-60, 4.5, 14] : [-60, 26, 12];

  const isEvening = mood.id === "evening";

  return (
    <group>
      {/* Floor (Wide-plank oak in Room mode, seamless studio limestone in Studio mode) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.002, 0]}
        material={stageMode === "room" ? roomFloorMaterial : studioFloorMaterial}
        receiveShadow
      >
        <circleGeometry args={[18, 64]} />
      </mesh>

      {/* Subtle woven studio rug anchoring scale */}
      <mesh position={[0, 0.002, 0]} material={rugMaterial} receiveShadow>
        <cylinderGeometry args={[1.65, 1.66, 0.006, 72]} />
      </mesh>

      {/* ARCHITECTURAL ROOM WITH FLOOR-TO-CEILING WINDOW */}
      {stageMode === "room" && (
        <group>
          {/* Physical Atmospheric Sky (Daylight / Golden Hour) or Night Sky + Stars */}
          {!isEvening ? (
            <Sky
              distance={450}
              sunPosition={sunPosition}
              turbidity={mood.id === "golden" ? 8.5 : 3.2}
              rayleigh={mood.id === "golden" ? 2.4 : 0.85}
              mieCoefficient={0.005}
              mieDirectionalG={0.82}
            />
          ) : (
            <group>
              <mesh position={[-10, 4, -0.5]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[28, 16]} />
                <meshBasicMaterial color="#0D1426" />
              </mesh>
              <Stars radius={30} depth={18} count={700} factor={2.2} fade speed={0.4} />
            </group>
          )}

          {/* Back plaster wall */}
          <mesh position={[1.2, 2.1, -2.45]} material={wallMaterial} receiveShadow>
            <boxGeometry args={[10.5, 4.4, 0.16]} />
          </mesh>

          {/* Back wall baseboard & top crown molding */}
          <mesh position={[1.2, 0.05, -2.36]} material={mullionMaterial} receiveShadow>
            <boxGeometry args={[10.5, 0.1, 0.025]} />
          </mesh>
          <mesh position={[1.2, 4.24, -2.35]} material={wallMaterial} receiveShadow>
            <boxGeometry args={[10.5, 0.12, 0.05]} />
          </mesh>
          <mesh position={[-2.54, 4.24, 0.2]} material={wallMaterial} receiveShadow>
            <boxGeometry args={[0.05, 0.12, 5.4]} />
          </mesh>

          {/* Architectural Oak Slat Feature Wall behind artwork */}
          <group position={[1.15, 2.15, -2.355]}>
            {/* Dark acoustic felt backing */}
            <mesh receiveShadow>
              <boxGeometry args={[1.64, 4.1, 0.015]} />
              <meshStandardMaterial color="#23211F" roughness={0.95} />
            </mesh>
            {/* 18 vertical oak slats */}
            {Array.from({ length: 18 }, (_, i) => {
              const x = -0.765 + i * 0.09;
              return (
                <mesh
                  key={i}
                  position={[x, 0, 0.018]}
                  material={slatOakMaterial}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[0.048, 4.1, 0.024]} />
                </mesh>
              );
            })}
          </group>

          {/* Minimalist framed architectural print mounted on oak slat panel */}
          <group position={[1.15, 1.85, -2.31]}>
            <mesh material={mullionMaterial} castShadow>
              <boxGeometry args={[0.92, 1.18, 0.03]} />
            </mesh>
            <mesh position={[0, 0, 0.016]}>
              <planeGeometry args={[0.84, 1.1]} />
              <meshStandardMaterial color="#F3EFE6" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.04, 0.018]}>
              <circleGeometry args={[0.24, 40]} />
              <meshStandardMaterial color="#C8B9A6" roughness={0.95} />
            </mesh>
          </group>

          {/* Warm architectural wall sconce on back wall */}
          <group position={[-0.75, 1.92, -2.32]}>
            <mesh material={mullionMaterial} castShadow>
              <cylinderGeometry args={[0.045, 0.045, 0.02, 24]} />
            </mesh>
            <mesh position={[0, 0.06, 0.05]} castShadow>
              <cylinderGeometry args={[0.06, 0.085, 0.14, 24]} />
              <meshStandardMaterial
                color="#F5EFE2"
                emissive="#FFCF91"
                emissiveIntensity={isEvening ? 1.8 : 0.15}
                roughness={0.5}
              />
            </mesh>
            <pointLight
              position={[0, 0.08, 0.16]}
              intensity={isEvening ? 1.65 : 0.1}
              distance={4.5}
              color="#FFD6A0"
            />
          </group>

          {/* Left wall segments framing floor-to-ceiling window */}
          <mesh position={[-2.65, 0.125, 0.2]} material={wallMaterial} castShadow receiveShadow>
            <boxGeometry args={[0.18, 0.25, 5.4]} />
          </mesh>
          <mesh position={[-2.65, 4.025, 0.2]} material={wallMaterial} castShadow receiveShadow>
            <boxGeometry args={[0.18, 0.75, 5.4]} />
          </mesh>
          <mesh position={[-2.65, 1.95, -2.025]} material={wallMaterial} castShadow receiveShadow>
            <boxGeometry args={[0.18, 3.4, 0.95]} />
          </mesh>
          <mesh position={[-2.65, 1.95, 2.125]} material={wallMaterial} castShadow receiveShadow>
            <boxGeometry args={[0.18, 3.4, 1.55]} />
          </mesh>

          {/* Window perimeter frame */}
          <mesh position={[-2.64, 0.26, -0.1]} material={mullionMaterial} castShadow>
            <boxGeometry args={[0.2, 0.04, 2.94]} />
          </mesh>
          <mesh position={[-2.64, 3.64, -0.1]} material={mullionMaterial} castShadow>
            <boxGeometry args={[0.2, 0.04, 2.94]} />
          </mesh>
          <mesh position={[-2.64, 1.95, -1.54]} material={mullionMaterial} castShadow>
            <boxGeometry args={[0.2, 3.4, 0.04]} />
          </mesh>
          <mesh position={[-2.64, 1.95, 1.34]} material={mullionMaterial} castShadow>
            <boxGeometry args={[0.2, 3.4, 0.04]} />
          </mesh>

          {/* Window mullions */}
          <mesh position={[-2.64, 1.95, -0.58]} material={mullionMaterial} castShadow>
            <boxGeometry args={[0.06, 3.38, 0.035]} />
          </mesh>
          <mesh position={[-2.64, 1.95, 0.38]} material={mullionMaterial} castShadow>
            <boxGeometry args={[0.06, 3.38, 0.035]} />
          </mesh>
          <mesh position={[-2.64, 1.45, -0.1]} material={mullionMaterial} castShadow>
            <boxGeometry args={[0.06, 0.035, 2.9]} />
          </mesh>
          <mesh position={[-2.64, 2.6, -0.1]} material={mullionMaterial} castShadow>
            <boxGeometry args={[0.06, 0.035, 2.9]} />
          </mesh>

          {/* Sheer pleated linen curtains flanking window */}
          {[-1.35, -1.25, -1.15].map((z, idx) => (
            <mesh
              key={`c-left-${idx}`}
              position={[-2.48 + (idx % 2) * 0.025, 1.92, z]}
              rotation={[0, Math.PI / 2, 0]}
              material={curtainMaterial}
            >
              <planeGeometry args={[0.18, 3.34]} />
            </mesh>
          ))}
          {[0.95, 1.05, 1.15].map((z, idx) => (
            <mesh
              key={`c-right-${idx}`}
              position={[-2.48 + (idx % 2) * 0.025, 1.92, z]}
              rotation={[0, Math.PI / 2, 0]}
              material={curtainMaterial}
            >
              <planeGeometry args={[0.18, 3.34]} />
            </mesh>
          ))}

          {/* Window glass */}
          <mesh position={[-2.64, 1.95, -0.1]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[2.88, 3.36]} />
            <meshPhysicalMaterial
              color="#FFFFFF"
              transparent
              opacity={0.07}
              roughness={0.06}
              metalness={0.1}
            />
          </mesh>

          {/* Exterior stone terrace sill & distant Nordic tree silhouettes */}
          <mesh position={[-3.25, 0.16, -0.1]} receiveShadow>
            <boxGeometry args={[1.1, 0.08, 4.4]} />
            <meshStandardMaterial color="#8E8980" roughness={0.9} />
          </mesh>
          {[
            { pos: [-5.4, 1.6, -1.1] as [number, number, number], r: 0.9, h: 3.4 },
            { pos: [-6.2, 2.0, 0.4] as [number, number, number], r: 1.1, h: 4.1 },
            { pos: [-5.8, 1.4, 1.6] as [number, number, number], r: 0.8, h: 2.9 },
          ].map((tree, idx) => (
            <mesh key={idx} position={tree.pos}>
              <coneGeometry args={[tree.r, tree.h, 12]} />
              <meshStandardMaterial
                color={isEvening ? "#141D29" : "#5D6B58"}
                roughness={0.95}
              />
            </mesh>
          ))}

          {/* Soft volumetric-style window light shafts */}
          {[-0.65, 0.25].map((z, idx) => (
            <mesh
              key={`shaft-${idx}`}
              position={[-1.05, 1.25, z]}
              rotation={[0, 0, -0.68]}
              material={shaftMaterial}
            >
              <planeGeometry args={[1.35, 3.8]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
