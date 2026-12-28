"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Html, Line } from "@react-three/drei";
import gsap from "gsap";

interface DimensionGuidesProps {
  bounds: [number, number, number];
  visible: boolean;
  isDark: boolean;
}

export function DimensionGuides({ bounds, visible, isDark }: DimensionGuidesProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [w, d, h] = bounds;

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    if (visible) {
      gsap.fromTo(
        group.scale,
        { x: 0.94, y: 0.94, z: 0.94 },
        { x: 1, y: 1, z: 1, duration: 0.4, ease: "power2.out" }
      );
    }
  }, [visible, bounds]);

  if (!visible) return null;

  const halfW = w / 2;
  const halfD = d / 2;
  const pad = 0.16;
  const tick = 0.045;
  const floorY = 0.018;
  const lineColor = isDark ? "#D6CFC3" : "#3E3A35";

  const badgeClass = `pointer-events-none select-none whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium tabular-nums tracking-wide shadow-xs backdrop-blur-md ${
    isDark
      ? "border-stone-200/20 bg-stone-900/85 text-stone-100"
      : "border-stone-900/15 bg-[#FAF8F4]/90 text-stone-900"
  }`;

  const wCm = Math.round(w * 100);
  const dCm = Math.round(d * 100);
  const hCm = Math.round(h * 100);

  return (
    <group ref={groupRef}>
      {/* WIDTH (X-axis along front) */}
      <Line
        points={[
          [-halfW, floorY, halfD + pad],
          [halfW, floorY, halfD + pad],
        ]}
        color={lineColor}
        lineWidth={1.25}
      />
      <Line
        points={[
          [-halfW, floorY, halfD + pad - tick],
          [-halfW, floorY, halfD + pad + tick],
        ]}
        color={lineColor}
        lineWidth={1.25}
      />
      <Line
        points={[
          [halfW, floorY, halfD + pad - tick],
          [halfW, floorY, halfD + pad + tick],
        ]}
        color={lineColor}
        lineWidth={1.25}
      />
      <Html position={[0, floorY + 0.04, halfD + pad]} center distanceFactor={5}>
        <span className={badgeClass}>W {wCm} cm</span>
      </Html>

      {/* DEPTH (Z-axis along right) */}
      <Line
        points={[
          [halfW + pad, floorY, -halfD],
          [halfW + pad, floorY, halfD],
        ]}
        color={lineColor}
        lineWidth={1.25}
      />
      <Line
        points={[
          [halfW + pad - tick, floorY, -halfD],
          [halfW + pad + tick, floorY, -halfD],
        ]}
        color={lineColor}
        lineWidth={1.25}
      />
      <Line
        points={[
          [halfW + pad - tick, floorY, halfD],
          [halfW + pad + tick, floorY, halfD],
        ]}
        color={lineColor}
        lineWidth={1.25}
      />
      <Html position={[halfW + pad, floorY + 0.04, 0]} center distanceFactor={5}>
        <span className={badgeClass}>D {dCm} cm</span>
      </Html>

      {/* HEIGHT (Y-axis along back-left) */}
      <Line
        points={[
          [-halfW - pad, floorY, -halfD],
          [-halfW - pad, h, -halfD],
        ]}
        color={lineColor}
        lineWidth={1.25}
      />
      <Line
        points={[
          [-halfW - pad - tick, floorY, -halfD],
          [-halfW - pad + tick, floorY, -halfD],
        ]}
        color={lineColor}
        lineWidth={1.25}
      />
      <Line
        points={[
          [-halfW - pad - tick, h, -halfD],
          [-halfW - pad + tick, h, -halfD],
        ]}
        color={lineColor}
        lineWidth={1.25}
      />
      <Html position={[-halfW - pad, h / 2, -halfD]} center distanceFactor={5}>
        <span className={badgeClass}>H {hCm} cm</span>
      </Html>
    </group>
  );
}
