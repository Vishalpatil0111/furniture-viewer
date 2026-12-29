"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import gsap from "gsap";
import {
  FURNITURE_CATALOG,
  type CameraPose,
  type FurniturePiece,
  type StudioMoodConfig,
} from "@/data/furniture";
import { DimensionGuides } from "./DimensionGuides";
import { ProceduralFurniture } from "./FurnitureModels";
import { StudioStage, type StageMode } from "./StudioStage";
import { useAnimatedZoneMaterials, type ZoneSelections } from "./useAnimatedMaterial";

interface ShowroomCanvasProps {
  piece: FurniturePiece;
  selections: ZoneSelections;
  cameraPose: CameraPose;
  cameraTrigger: number;
  autoRotate: boolean;
  mood: StudioMoodConfig;
  showDimensions: boolean;
  /** Scale multipliers [widthRatio, depthRatio, heightRatio] */
  customScale: [number, number, number];
  slideDirection: "next" | "prev";
  stageMode: StageMode;
  wallHex: string;
  variantIndex: number;
  lampOn: boolean;
  onToggleLamp: () => void;
  onReady?: () => void;
}

const VignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    offset: { value: 1.08 },
    darkness: { value: 0.24 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float offset;
    uniform float darkness;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
      float vig = clamp(1.0 - dot(uv, uv) * darkness, 0.0, 1.0);
      gl_FragColor = vec4(texel.rgb * vig, texel.a);
    }
  `,
};

function PostProcessingEffects() {
  const { gl, scene, camera, size } = useThree();

  const composer = useMemo(() => {
    const comp = new EffectComposer(gl);
    comp.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    comp.setSize(size.width, size.height);

    const renderPass = new RenderPass(scene, camera);
    comp.addPass(renderPass);

    // Subtle bloom for warm lamp diffuser & brass specular highlights
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.16,
      0.45,
      1.02
    );
    comp.addPass(bloomPass);

    // Subtle photographic vignette
    const vignettePass = new ShaderPass(VignetteShader);
    comp.addPass(vignettePass);

    // ACES Filmic + sRGB output pass
    const outputPass = new OutputPass();
    comp.addPass(outputPass);

    return comp;
  }, [gl, scene, camera]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    composer.setSize(size.width, size.height);
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  }, [composer, size]);

  useEffect(() => {
    return () => {
      composer.dispose();
    };
  }, [composer]);

  useFrame(() => {
    composer.render();
  }, 1);

  return null;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function CameraRig({
  cameraPose,
  cameraTrigger,
  autoRotate,
  stageMode,
}: {
  cameraPose: CameraPose;
  cameraTrigger: number;
  autoRotate: boolean;
  stageMode: StageMode;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const activeTweenRef = useRef<gsap.core.Timeline | null>(null);
  const isFirstMount = useRef(true);
  const isTweeningRef = useRef(false);

  // Pull camera back on mobile & tablet/small-laptop screens so furniture fits with breathing room
  const responsiveZoomFactor =
    size.width < 640 ? 1.42 : size.width < 1280 ? 1.28 : 1.0;

  useFrame(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = !isTweeningRef.current && autoRotate;
    }
  });

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const [rawPx, rawPy, rawPz] = cameraPose.position;
    const [tx, ty, tz] = cameraPose.target;

    const px = tx + (rawPx - tx) * responsiveZoomFactor;
    const py = ty + (rawPy - ty) * responsiveZoomFactor;
    const pz = tz + (rawPz - tz) * responsiveZoomFactor;

    if (isFirstMount.current || prefersReducedMotion()) {
      isFirstMount.current = false;
      if (prefersReducedMotion()) {
        camera.position.set(px, py, pz);
        controls.target.set(tx, ty, tz);
        controls.update();
        return;
      }

      // Smooth cinematic pan-in on initial load
      camera.position.set(px * 1.24 + 0.38, py + 0.3, pz * 1.22);
      controls.target.set(tx - 0.15, ty + 0.08, tz);
      controls.update();
      isTweeningRef.current = true;

      const introTl = gsap.timeline({
        onUpdate: () => controls.update(),
        onComplete: () => {
          isTweeningRef.current = false;
        },
      });

      introTl
        .to(camera.position, { x: px, y: py, z: pz, duration: 1.35, ease: "power3.out" }, 0)
        .to(controls.target, { x: tx, y: ty, z: tz, duration: 1.35, ease: "power3.out" }, 0);

      activeTweenRef.current = introTl;
      return () => {
        introTl.kill();
        isTweeningRef.current = false;
      };
    }

    activeTweenRef.current?.kill();
    isTweeningRef.current = true;
    controls.autoRotate = false;

    const tl = gsap.timeline({
      onUpdate: () => {
        controls.update();
      },
      onComplete: () => {
        isTweeningRef.current = false;
      },
    });

    tl.to(
      camera.position,
      {
        x: px,
        y: py,
        z: pz,
        duration: 0.78,
        ease: "power3.inOut",
      },
      0
    ).to(
      controls.target,
      {
        x: tx,
        y: ty,
        z: tz,
        duration: 0.78,
        ease: "power3.inOut",
      },
      0
    );

    activeTweenRef.current = tl;

    return () => {
      tl.kill();
      isTweeningRef.current = false;
    };
  }, [camera, cameraPose, cameraTrigger, responsiveZoomFactor]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      minDistance={1.25}
      maxDistance={6.5}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2 - 0.04}
      minAzimuthAngle={stageMode === "room" ? -0.32 : -Infinity}
      maxAzimuthAngle={stageMode === "room" ? Math.PI * 0.65 : Infinity}
      autoRotateSpeed={0.85}
      onStart={() => {
        activeTweenRef.current?.kill();
        isTweeningRef.current = false;
      }}
    />
  );
}

function StageFurniture({
  pieceId,
  selections,
  customScale,
  slideDirection,
  variantIndex,
  lampOn,
  onToggleLamp,
}: {
  pieceId: string;
  selections: ZoneSelections;
  customScale: [number, number, number];
  slideDirection: "next" | "prev";
  variantIndex: number;
  lampOn: boolean;
  onToggleLamp: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [displayedId, setDisplayedId] = useState(pieceId);
  const [prewarmed, setPrewarmed] = useState(false);
  const displayedIdRef = useRef(pieceId);
  const materials = useAnimatedZoneMaterials(selections);
  const isInitial = useRef(true);
  const swapTlRef = useRef<gsap.core.Timeline | null>(null);

  const [sx, sz, sy] = customScale;
  const scaleRef = useRef({ sx, sy, sz });
  const dirRef = useRef(slideDirection);

  useEffect(() => {
    scaleRef.current = { sx, sy, sz };
  }, [sx, sy, sz]);

  useEffect(() => {
    dirRef.current = slideDirection;
  }, [slideDirection]);

  // Smoothly scale 3D model when user customizes dimensions
  useEffect(() => {
    const group = groupRef.current;
    if (!group || isInitial.current) return;
    gsap.to(group.scale, {
      x: sx,
      y: sy,
      z: sz,
      duration: 0.35,
      ease: "power2.out",
    });
  }, [sx, sy, sz]);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    if (isInitial.current) {
      isInitial.current = false;
      const cur = scaleRef.current;
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          group.scale,
          { x: cur.sx * 0.9, y: cur.sy * 0.9, z: cur.sz * 0.9 },
          { x: cur.sx, y: cur.sy, z: cur.sz, duration: 0.75, ease: "power3.out" }
        );
      } else {
        group.scale.set(cur.sx, cur.sy, cur.sz);
      }
      return;
    }

    if (pieceId === displayedIdRef.current) return;

    if (prefersReducedMotion()) {
      displayedIdRef.current = pieceId;
      group.position.set(0, 0.005, 0);
      const rafId = requestAnimationFrame(() => setDisplayedId(pieceId));
      return () => cancelAnimationFrame(rafId);
    }

    swapTlRef.current?.kill();
    gsap.killTweensOf(group.scale);
    gsap.killTweensOf(group.position);

    const cur = scaleRef.current;
    const exitX = dirRef.current === "next" ? -0.95 : 0.95;
    const enterX = dirRef.current === "next" ? 1.05 : -1.05;

    const tl = gsap.timeline();
    swapTlRef.current = tl;

    tl.to(group.position, {
      x: exitX,
      duration: 0.22,
      ease: "power2.in",
    })
      .to(
        group.scale,
        {
          x: cur.sx * 0.88,
          y: cur.sy * 0.88,
          z: cur.sz * 0.88,
          duration: 0.22,
          ease: "power2.in",
        },
        0
      )
      .call(() => {
        group.position.set(enterX, 0.005, 0);
        group.scale.set(cur.sx * 0.92, cur.sy * 0.92, cur.sz * 0.92);
        displayedIdRef.current = pieceId;
        setDisplayedId(pieceId);
      })
      .to(group.position, {
        x: 0,
        duration: 0.62,
        ease: "expo.out",
      })
      .to(
        group.scale,
        {
          x: scaleRef.current.sx,
          y: scaleRef.current.sy,
          z: scaleRef.current.sz,
          duration: 0.62,
          ease: "expo.out",
        },
        "<"
      );
  }, [pieceId]);

  useEffect(() => {
    // Pre-warm remaining models after initial paint so first load stays fast
    // while subsequent transitions (like #5 <-> #6) have zero geometry compile jerk.
    const timer = setTimeout(() => {
      setPrewarmed(true);
    }, 1200);
    return () => {
      clearTimeout(timer);
      swapTlRef.current?.kill();
    };
  }, []);

  // Subtle pop animation when switching silhouette variant
  useEffect(() => {
    const group = groupRef.current;
    if (!group || isInitial.current || prefersReducedMotion()) return;
    const cur = scaleRef.current;
    gsap.fromTo(
      group.scale,
      { x: cur.sx * 0.92, y: cur.sy * 0.92, z: cur.sz * 0.92 },
      { x: cur.sx, y: cur.sy, z: cur.sz, duration: 0.42, ease: "back.out(1.4)" }
    );
  }, [variantIndex]);

  return (
    <group ref={groupRef} position={[0, 0.005, 0]}>
      {prewarmed ? (
        FURNITURE_CATALOG.map((p) => (
          <group key={p.id} visible={displayedId === p.id}>
            <ProceduralFurniture
              pieceId={p.id}
              materials={materials}
              variantIndex={displayedId === p.id ? variantIndex : 0}
              lampOn={lampOn}
              onToggleLamp={onToggleLamp}
            />
          </group>
        ))
      ) : (
        <ProceduralFurniture
          pieceId={displayedId}
          materials={materials}
          variantIndex={displayedId === pieceId ? variantIndex : 0}
          lampOn={lampOn}
          onToggleLamp={onToggleLamp}
        />
      )}
    </group>
  );
}

function MoodLightingRig({
  mood,
  stageMode,
}: {
  mood: StudioMoodConfig;
  stageMode: StageMode;
}) {
  const { scene } = useThree();
  const bgRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);
  const interiorRef = useRef<THREE.PointLight>(null);

  useEffect(() => {
    const dur = 0.75;
    const ease = "power2.out";

    const targetBg = new THREE.Color(mood.bgHex);
    if (bgRef.current) {
      gsap.to(bgRef.current, { r: targetBg.r, g: targetBg.g, b: targetBg.b, duration: dur, ease });
    }
    if (fogRef.current) {
      gsap.to(fogRef.current.color, {
        r: targetBg.r,
        g: targetBg.g,
        b: targetBg.b,
        duration: dur,
        ease,
      });
    }

    if (hemiRef.current) {
      const sky = new THREE.Color(mood.hemiSky);
      const ground = new THREE.Color(mood.hemiGround);
      gsap.to(hemiRef.current.color, { r: sky.r, g: sky.g, b: sky.b, duration: dur, ease });
      gsap.to(hemiRef.current.groundColor, {
        r: ground.r,
        g: ground.g,
        b: ground.b,
        duration: dur,
        ease,
      });
      gsap.to(hemiRef.current, { intensity: mood.hemiIntensity, duration: dur, ease });
    }

    // In Room mode, place the sun outside the left window so real mullion shadows pour across the room
    const keyPos: [number, number, number] =
      stageMode === "room"
        ? mood.id === "golden"
          ? [-6.8, 2.55, 1.1]
          : mood.id === "evening"
            ? [-5.2, 3.8, 0.9]
            : [-5.8, 4.3, 0.9]
        : mood.keyPosition;

    const keyInt =
      stageMode === "room"
        ? mood.id === "evening"
          ? 0.65
          : mood.keyIntensity * 1.18
        : mood.keyIntensity;

    if (keyRef.current) {
      const kColor = new THREE.Color(
        stageMode === "room" && mood.id === "evening" ? "#7C96C9" : mood.keyColor
      );
      gsap.to(keyRef.current.color, { r: kColor.r, g: kColor.g, b: kColor.b, duration: dur, ease });
      gsap.to(keyRef.current, { intensity: keyInt, duration: dur, ease });
      gsap.to(keyRef.current.position, {
        x: keyPos[0],
        y: keyPos[1],
        z: keyPos[2],
        duration: dur,
        ease,
      });
    }

    if (fillRef.current) {
      const fColor = new THREE.Color(mood.fillColor);
      gsap.to(fillRef.current.color, { r: fColor.r, g: fColor.g, b: fColor.b, duration: dur, ease });
      gsap.to(fillRef.current, { intensity: mood.fillIntensity, duration: dur, ease });
    }

    if (interiorRef.current) {
      gsap.to(interiorRef.current, {
        intensity: stageMode === "room" ? (mood.id === "evening" ? 2.4 : 0.6) : 0,
        duration: dur,
        ease,
      });
    }

    gsap.to(scene, { environmentIntensity: mood.envIntensity, duration: dur, ease });
  }, [mood, stageMode, scene]);

  return (
    <>
      <color ref={bgRef} attach="background" args={[mood.bgHex]} />
      <fog ref={fogRef} attach="fog" args={[mood.bgHex, 9.5, 22]} />

      <hemisphereLight
        ref={hemiRef}
        args={[mood.hemiSky, mood.hemiGround, mood.hemiIntensity]}
      />
      <directionalLight
        ref={keyRef}
        position={mood.keyPosition}
        intensity={mood.keyIntensity}
        color={mood.keyColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
      />
      <directionalLight
        ref={fillRef}
        position={[4.2, 3.2, 3.5]}
        intensity={mood.fillIntensity}
        color={mood.fillColor}
      />
      {/* Warm interior ceiling bounce light for Room mode */}
      <pointLight
        ref={interiorRef}
        position={[0.6, 3.1, 0.4]}
        intensity={stageMode === "room" ? 0.6 : 0}
        distance={10}
        color="#FFE5C4"
      />
    </>
  );
}

export function ShowroomCanvas({
  piece,
  selections,
  cameraPose,
  cameraTrigger,
  autoRotate,
  mood,
  showDimensions,
  customScale,
  slideDirection,
  stageMode,
  wallHex,
  variantIndex,
  lampOn,
  onToggleLamp,
  onReady,
}: ShowroomCanvasProps) {
  const scaledBounds: [number, number, number] = [
    piece.bounds[0] * customScale[0],
    piece.bounds[1] * customScale[1],
    piece.bounds[2] * customScale[2],
  ];

  return (
    <div className="absolute inset-0 h-full w-full">
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={[1, 1.5]}
        camera={{ fov: 38, near: 0.1, far: 40, position: piece.camera.hero.position }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02,
        }}
        onCreated={() => {
          setTimeout(() => onReady?.(), 320);
        }}
      >
        <MoodLightingRig mood={mood} stageMode={stageMode} />

        {/* Real Studio HDRI environment reflections */}
        <Environment files="/hdri/studio.hdr" environmentIntensity={mood.envIntensity} />

        <StudioStage mood={mood} stageMode={stageMode} wallHex={wallHex} />
        <StageFurniture
          pieceId={piece.id}
          selections={selections}
          customScale={customScale}
          slideDirection={slideDirection}
          variantIndex={variantIndex}
          lampOn={lampOn}
          onToggleLamp={onToggleLamp}
        />
        {/* Persistent lamp pool light (intensity 0 when inactive so shaders never recompile) */}
        <pointLight
          position={[0.45, 1.4, 0]}
          intensity={piece.id === "arc-lamp" && lampOn ? 2.0 : 0}
          distance={5}
          color="#FFE5BF"
        />
        <DimensionGuides
          bounds={scaledBounds}
          visible={showDimensions}
          isDark={mood.id === "evening"}
        />

        <ContactShadows
          position={[0, 0.006, 0]}
          opacity={mood.shadowOpacity}
          scale={7.5}
          blur={2.0}
          far={3.0}
          frames={1}
          resolution={128}
          color="#1D1915"
        />

        <CameraRig
          cameraPose={cameraPose}
          cameraTrigger={cameraTrigger}
          autoRotate={autoRotate}
          stageMode={stageMode}
        />

        <PostProcessingEffects />
      </Canvas>
    </div>
  );
}
