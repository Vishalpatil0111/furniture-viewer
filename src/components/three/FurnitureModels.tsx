"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import gsap from "gsap";
import type { ZoneId } from "@/data/furniture";

interface ModelProps {
  materials: Record<ZoneId, THREE.MeshPhysicalMaterial>;
  variantIndex?: number;
  lampOn?: boolean;
  onToggleLamp?: () => void;
}

const ferruleMaterial = new THREE.MeshStandardMaterial({
  color: "#C8A96E",
  roughness: 0.28,
  metalness: 0.88,
});

const innerShadeMaterial = new THREE.MeshStandardMaterial({
  color: "#FFF6E5",
  roughness: 0.45,
  metalness: 0.05,
  side: THREE.BackSide,
});

export function LoungeChairModel({ materials, variantIndex = 0 }: ModelProps) {
  const legPositions: Array<{
    pos: [number, number, number];
    footPos: [number, number, number];
    rot: [number, number, number];
  }> = [
    { pos: [-0.28, 0.16, 0.25], footPos: [-0.296, 0.022, 0.272], rot: [0.14, 0, -0.1] },
    { pos: [0.28, 0.16, 0.25], footPos: [0.296, 0.022, 0.272], rot: [0.14, 0, 0.1] },
    { pos: [-0.27, 0.16, -0.25], footPos: [-0.286, 0.022, -0.275], rot: [-0.16, 0, -0.1] },
    { pos: [0.27, 0.16, -0.25], footPos: [0.286, 0.022, -0.275], rot: [-0.16, 0, 0.1] },
  ];

  // Variant 1: Mid-Century Sling Chair (Open A-frame + suspended sling + brass joints)
  if (variantIndex === 1) {
    return (
      <group>
        {/* Left & Right A-frame rails */}
        {[-0.32, 0.32].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            {/* Front leg */}
            <mesh position={[0, 0.28, 0.26]} rotation={[-0.14, 0, 0]} material={materials.frame} castShadow receiveShadow>
              <cylinderGeometry args={[0.02, 0.016, 0.56, 20]} />
            </mesh>
            {/* Rear leg */}
            <mesh position={[0, 0.27, -0.26]} rotation={[0.18, 0, 0]} material={materials.frame} castShadow receiveShadow>
              <cylinderGeometry args={[0.02, 0.016, 0.54, 20]} />
            </mesh>
            {/* Sculpted flat armrest */}
            <RoundedBox
              args={[0.06, 0.032, 0.62]}
              radius={0.014}
              position={[0, 0.55, 0]}
              rotation={[0.04, 0, 0]}
              material={materials.frame}
              castShadow
              receiveShadow
            />
            {/* Brass joint pins */}
            <mesh position={[0, 0.55, 0.23]} rotation={[0, 0, Math.PI / 2]} material={ferruleMaterial}>
              <cylinderGeometry args={[0.012, 0.012, 0.068, 16]} />
            </mesh>
          </group>
        ))}

        {/* Cross stretchers */}
        <mesh position={[0, 0.22, 0.22]} rotation={[0, 0, Math.PI / 2]} material={materials.frame} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.64, 16]} />
        </mesh>
        <mesh position={[0, 0.2, -0.22]} rotation={[0, 0, Math.PI / 2]} material={materials.frame} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.64, 16]} />
        </mesh>

        {/* Suspended sling seat */}
        <RoundedBox
          args={[0.58, 0.065, 0.56]}
          radius={0.028}
          smoothness={3}
          position={[0, 0.34, 0.04]}
          rotation={[-0.18, 0, 0]}
          material={materials.primary}
          castShadow
          receiveShadow
        />
        {/* Suspended sling backrest */}
        <RoundedBox
          args={[0.58, 0.44, 0.065]}
          radius={0.028}
          smoothness={3}
          position={[0, 0.54, -0.23]}
          rotation={[-0.28, 0, 0]}
          material={materials.primary}
          castShadow
          receiveShadow
        />
        {/* Bolster headrest pillow */}
        <RoundedBox
          args={[0.48, 0.12, 0.1]}
          radius={0.048}
          smoothness={3}
          position={[0, 0.7, -0.24]}
          rotation={[-0.22, 0, 0]}
          material={materials.accent}
          castShadow
        />
      </group>
    );
  }

  // Variant 2: Swivel Pedestal Lounge Chair
  if (variantIndex === 2) {
    return (
      <group>
        {/* 4-star architectural swivel base */}
        {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang, i) => (
          <RoundedBox
            key={i}
            args={[0.045, 0.028, 0.36]}
            radius={0.012}
            position={[Math.sin(ang) * 0.18, 0.024, Math.cos(ang) * 0.18]}
            rotation={[0, ang, 0]}
            material={materials.frame}
            castShadow
            receiveShadow
          />
        ))}
        {/* Central swivel column */}
        <mesh position={[0, 0.16, 0]} material={materials.frame} castShadow>
          <cylinderGeometry args={[0.035, 0.042, 0.28, 28]} />
        </mesh>
        <mesh position={[0, 0.28, 0]} material={ferruleMaterial}>
          <cylinderGeometry args={[0.046, 0.046, 0.025, 28]} />
        </mesh>

        {/* Deep curved egg shell */}
        <RoundedBox
          args={[0.76, 0.11, 0.7]}
          radius={0.05}
          smoothness={3}
          position={[0, 0.34, 0.02]}
          rotation={[-0.08, 0, 0]}
          material={materials.primary}
          castShadow
          receiveShadow
        />
        <RoundedBox
          args={[0.74, 0.48, 0.13]}
          radius={0.06}
          smoothness={3}
          position={[0, 0.62, -0.27]}
          rotation={[-0.18, 0, 0]}
          material={materials.primary}
          castShadow
          receiveShadow
        />
        {/* Wrap wings */}
        {[-0.34, 0.34].map((x, i) => (
          <RoundedBox
            key={i}
            args={[0.1, 0.34, 0.5]}
            radius={0.045}
            smoothness={3}
            position={[x, 0.54, -0.02]}
            rotation={[-0.1, 0, x < 0 ? 0.12 : -0.12]}
            material={materials.primary}
            castShadow
            receiveShadow
          />
        ))}
        {/* Plush seat cushion */}
        <RoundedBox
          args={[0.64, 0.12, 0.56]}
          radius={0.055}
          smoothness={3}
          position={[0, 0.43, 0.05]}
          rotation={[-0.06, 0, 0]}
          material={materials.accent}
          castShadow
          receiveShadow
        />
      </group>
    );
  }

  // Variant 0: Wraparound Shell (Default)
  return (
    <group>
      {legPositions.map((leg, idx) => (
        <group key={idx}>
          <mesh
            position={leg.pos}
            rotation={leg.rot}
            material={materials.frame}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.023, 0.014, 0.34, 24]} />
          </mesh>
          <mesh position={leg.footPos} rotation={leg.rot} material={ferruleMaterial} castShadow>
            <cylinderGeometry args={[0.015, 0.014, 0.045, 20]} />
          </mesh>
        </group>
      ))}
      <RoundedBox
        args={[0.56, 0.032, 0.5]}
        radius={0.012}
        position={[0, 0.31, 0]}
        material={materials.frame}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[0.72, 0.1, 0.68]}
        radius={0.045}
        smoothness={3}
        position={[0, 0.36, 0.02]}
        rotation={[-0.06, 0, 0]}
        material={materials.primary}
        castShadow
        receiveShadow
      />
      <group position={[0, 0.44, 0.04]} rotation={[-0.05, 0, 0]}>
        <RoundedBox
          args={[0.64, 0.105, 0.58]}
          radius={0.05}
          smoothness={3}
          material={materials.accent}
          castShadow
          receiveShadow
        />
        <RoundedBox
          args={[0.56, 0.03, 0.5]}
          radius={0.015}
          smoothness={5}
          position={[0, 0.048, 0]}
          material={materials.accent}
          castShadow
        />
        <RoundedBox
          args={[0.648, 0.016, 0.588]}
          radius={0.008}
          position={[0, 0.032, 0]}
          material={materials.primary}
        />
      </group>
      <mesh
        position={[0, 0.58, -0.04]}
        rotation={[-0.14, 0, 0]}
        material={materials.primary}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.38, 0.36, 0.34, 40, 1, true, Math.PI * 0.62, Math.PI * 0.76]} />
      </mesh>
      <RoundedBox
        args={[0.68, 0.34, 0.12]}
        radius={0.055}
        smoothness={3}
        position={[0, 0.58, -0.28]}
        rotation={[-0.16, 0, 0]}
        material={materials.primary}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[0.11, 0.24, 0.48]}
        radius={0.045}
        smoothness={3}
        position={[-0.33, 0.52, -0.02]}
        rotation={[-0.08, 0, 0.08]}
        material={materials.primary}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[0.11, 0.24, 0.48]}
        radius={0.045}
        smoothness={3}
        position={[0.33, 0.52, -0.02]}
        rotation={[-0.08, 0, -0.08]}
        material={materials.primary}
        castShadow
        receiveShadow
      />
    </group>
  );
}

export function ModularSofaModel({ materials, variantIndex = 0 }: ModelProps) {
  // Variant 1: L-Shape Chaise Sofa
  if (variantIndex === 1) {
    return (
      <group>
        {[
          [-1.08, 0.06, 0.78],
          [-0.44, 0.06, 0.78],
          [1.08, 0.06, 0.36],
          [-1.08, 0.06, -0.36],
          [1.08, 0.06, -0.36],
        ].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]} material={materials.frame} castShadow>
            <cylinderGeometry args={[0.022, 0.017, 0.12, 20]} />
          </mesh>
        ))}

        {/* Main base + extended left chaise base */}
        <RoundedBox args={[2.32, 0.14, 0.92]} radius={0.045} position={[0, 0.22, 0]} material={materials.primary} castShadow receiveShadow />
        <RoundedBox args={[0.78, 0.14, 0.72]} radius={0.045} position={[-0.76, 0.22, 0.56]} material={materials.primary} castShadow receiveShadow />

        {/* Extended chaise cushion + 2 regular seat cushions */}
        <RoundedBox args={[0.74, 0.15, 1.48]} radius={0.055} smoothness={3} position={[-0.76, 0.36, 0.28]} material={materials.primary} castShadow receiveShadow />
        {[0, 0.72].map((x, idx) => (
          <RoundedBox key={idx} args={[0.68, 0.15, 0.8]} radius={0.055} smoothness={3} position={[x, 0.36, 0.04]} material={materials.primary} castShadow receiveShadow />
        ))}

        {/* Backrest + cushions */}
        <RoundedBox args={[2.34, 0.44, 0.18]} radius={0.05} position={[0, 0.5, -0.37]} rotation={[-0.08, 0, 0]} material={materials.primary} castShadow receiveShadow />
        {[-0.74, 0, 0.72].map((x, idx) => (
          <RoundedBox key={idx} args={[0.66, 0.34, 0.16]} radius={0.06} position={[x, 0.55, -0.25]} rotation={[-0.14, 0, 0]} material={materials.primary} castShadow receiveShadow />
        ))}

        {/* Armrests */}
        <RoundedBox args={[0.18, 0.34, 0.9]} radius={0.05} position={[-1.12, 0.44, 0]} material={materials.primary} castShadow receiveShadow />
        <RoundedBox args={[0.18, 0.34, 0.9]} radius={0.05} position={[1.12, 0.44, 0]} material={materials.primary} castShadow receiveShadow />

        {/* Accent throw pillows */}
        <RoundedBox args={[0.36, 0.32, 0.11]} radius={0.045} position={[-0.84, 0.54, -0.1]} rotation={[-0.2, 0.34, -0.1]} material={materials.accent} castShadow />
        <RoundedBox args={[0.36, 0.32, 0.11]} radius={0.045} position={[0.84, 0.54, -0.1]} rotation={[-0.2, -0.34, 0.1]} material={materials.accent} castShadow />
      </group>
    );
  }

  // Variant 2: 2-Seater Loveseat
  if (variantIndex === 2) {
    return (
      <group>
        {[
          [-0.72, 0.06, 0.34],
          [0.72, 0.06, 0.34],
          [-0.72, 0.06, -0.34],
          [0.72, 0.06, -0.34],
        ].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]} material={materials.frame} castShadow>
            <cylinderGeometry args={[0.022, 0.017, 0.12, 20]} />
          </mesh>
        ))}
        <RoundedBox args={[1.64, 0.08, 0.82]} radius={0.02} position={[0, 0.15, 0]} material={materials.frame} castShadow receiveShadow />
        <RoundedBox args={[1.72, 0.14, 0.88]} radius={0.045} position={[0, 0.25, 0]} material={materials.primary} castShadow receiveShadow />
        {[-0.36, 0.36].map((x, idx) => (
          <RoundedBox key={idx} args={[0.7, 0.15, 0.76]} radius={0.055} smoothness={3} position={[x, 0.38, 0.04]} material={materials.primary} castShadow receiveShadow />
        ))}
        <RoundedBox args={[1.72, 0.44, 0.18]} radius={0.05} position={[0, 0.52, -0.35]} rotation={[-0.08, 0, 0]} material={materials.primary} castShadow receiveShadow />
        {[-0.36, 0.36].map((x, idx) => (
          <RoundedBox key={idx} args={[0.68, 0.34, 0.16]} radius={0.06} position={[x, 0.57, -0.23]} rotation={[-0.14, 0, 0]} material={materials.primary} castShadow receiveShadow />
        ))}
        <RoundedBox args={[0.18, 0.36, 0.86]} radius={0.055} position={[-0.78, 0.46, 0]} material={materials.primary} castShadow receiveShadow />
        <RoundedBox args={[0.18, 0.36, 0.86]} radius={0.055} position={[0.78, 0.46, 0]} material={materials.primary} castShadow receiveShadow />
        <RoundedBox args={[0.32, 0.3, 0.1]} radius={0.045} position={[-0.55, 0.55, -0.08]} rotation={[-0.2, 0.32, -0.1]} material={materials.accent} castShadow />
        <RoundedBox args={[0.32, 0.3, 0.1]} radius={0.045} position={[0.55, 0.55, -0.08]} rotation={[-0.2, -0.32, 0.1]} material={materials.accent} castShadow />
      </group>
    );
  }

  // Variant 0: 3-Seater Classic (Default)
  const legOffsets: [number, number, number][] = [
    [-1.02, 0.06, 0.36],
    [1.02, 0.06, 0.36],
    [-1.02, 0.06, -0.36],
    [1.02, 0.06, -0.36],
    [0, 0.06, 0.36],
    [0, 0.06, -0.36],
  ];

  return (
    <group>
      {legOffsets.map((pos, i) => (
        <group key={i}>
          <mesh position={pos} material={materials.frame} castShadow receiveShadow>
            <cylinderGeometry args={[0.022, 0.017, 0.12, 20]} />
          </mesh>
          <mesh position={[pos[0], 0.015, pos[2]]} material={ferruleMaterial} castShadow>
            <cylinderGeometry args={[0.018, 0.017, 0.03, 20]} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[2.24, 0.08, 0.86]} radius={0.02} position={[0, 0.15, 0]} material={materials.frame} castShadow receiveShadow />
      <RoundedBox args={[2.32, 0.14, 0.92]} radius={0.045} smoothness={3} position={[0, 0.25, 0]} material={materials.primary} castShadow receiveShadow />
      {[-0.66, 0, 0.66].map((x, idx) => (
        <group key={idx} position={[x, 0.38, 0.04]}>
          <RoundedBox args={[0.64, 0.145, 0.78]} radius={0.055} smoothness={3} material={materials.primary} castShadow receiveShadow />
          <RoundedBox args={[0.56, 0.035, 0.7]} radius={0.018} smoothness={5} position={[0, 0.068, 0]} material={materials.primary} castShadow />
        </group>
      ))}
      <RoundedBox args={[2.32, 0.44, 0.18]} radius={0.05} smoothness={3} position={[0, 0.52, -0.37]} rotation={[-0.08, 0, 0]} material={materials.primary} castShadow receiveShadow />
      {[-0.66, 0, 0.66].map((x, idx) => (
        <RoundedBox key={idx} args={[0.63, 0.34, 0.16]} radius={0.06} smoothness={3} position={[x, 0.57, -0.25]} rotation={[-0.14, 0, 0]} material={materials.primary} castShadow receiveShadow />
      ))}
      <RoundedBox args={[0.2, 0.36, 0.9]} radius={0.055} smoothness={3} position={[-1.08, 0.46, 0]} material={materials.primary} castShadow receiveShadow />
      <RoundedBox args={[0.2, 0.36, 0.9]} radius={0.055} smoothness={3} position={[1.08, 0.46, 0]} material={materials.primary} castShadow receiveShadow />
      {[
        { x: -0.82, rotY: 0.36, rotZ: -0.12 },
        { x: 0.82, rotY: -0.36, rotZ: 0.12 },
      ].map((p, idx) => (
        <group key={idx} position={[p.x, 0.56, -0.1]} rotation={[-0.22, p.rotY, p.rotZ]}>
          <RoundedBox args={[0.34, 0.32, 0.11]} radius={0.045} smoothness={3} material={materials.accent} castShadow receiveShadow />
          <RoundedBox args={[0.346, 0.326, 0.014]} radius={0.007} material={materials.primary} />
        </group>
      ))}
    </group>
  );
}

export function DiningTableModel({ materials, variantIndex = 0 }: ModelProps) {
  const fluteAngles = useMemo(
    () => Array.from({ length: 22 }, (_, i) => (i / 22) * Math.PI * 2),
    []
  );

  // Variant 1: Architectural Trestle Dining Table
  if (variantIndex === 1) {
    return (
      <group>
        {/* Twin sculpted slab trestle legs */}
        {[-0.58, 0.58].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <RoundedBox args={[0.08, 0.71, 0.72]} radius={0.025} position={[0, 0.355, 0]} material={materials.frame} castShadow receiveShadow />
            <RoundedBox args={[0.1, 0.03, 0.76]} radius={0.01} position={[0, 0.015, 0]} material={ferruleMaterial} castShadow />
          </group>
        ))}
        {/* Center stretcher beam */}
        <RoundedBox args={[1.18, 0.06, 0.08]} radius={0.02} position={[0, 0.24, 0]} material={materials.frame} castShadow receiveShadow />
        {/* Rectangular chamfered tabletop */}
        <RoundedBox args={[1.72, 0.048, 0.96]} radius={0.022} smoothness={3} position={[0, 0.74, 0]} material={materials.primary} castShadow receiveShadow />
      </group>
    );
  }

  // Variant 2: Dual-Column Oval Dining Table
  if (variantIndex === 2) {
    return (
      <group>
        {[-0.44, 0.44].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, 0.02, 0]} material={ferruleMaterial} castShadow>
              <cylinderGeometry args={[0.24, 0.25, 0.04, 40]} />
            </mesh>
            <mesh position={[0, 0.37, 0]} material={materials.frame} castShadow receiveShadow>
              <cylinderGeometry args={[0.16, 0.18, 0.68, 36]} />
            </mesh>
          </group>
        ))}
        {/* Stadium / Oval top */}
        <mesh position={[0, 0.74, 0]} scale={[1.35, 1, 0.85]} material={materials.primary} castShadow receiveShadow>
          <cylinderGeometry args={[0.68, 0.65, 0.046, 64]} />
        </mesh>
      </group>
    );
  }

  // Variant 0: Fluted Pedestal (Default)
  return (
    <group>
      <mesh position={[0, 0.02, 0]} material={materials.frame} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.385, 0.04, 56]} />
      </mesh>
      <mesh position={[0, 0.006, 0]} material={ferruleMaterial} castShadow>
        <cylinderGeometry args={[0.388, 0.39, 0.012, 56]} />
      </mesh>
      <mesh position={[0, 0.38, 0]} material={materials.frame} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.23, 0.68, 40]} />
      </mesh>
      {fluteAngles.map((angle, i) => (
        <mesh
          key={i}
          position={[Math.cos(angle) * 0.215, 0.38, Math.sin(angle) * 0.215]}
          material={materials.frame}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.02, 0.022, 0.66, 14]} />
        </mesh>
      ))}
      <mesh position={[0, 0.71, 0]} material={materials.frame} castShadow receiveShadow>
        <cylinderGeometry args={[0.44, 0.26, 0.045, 56]} />
      </mesh>
      <mesh position={[0, 0.736, 0]} material={materials.primary} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.66, 0.024, 64]} />
      </mesh>
      <mesh position={[0, 0.755, 0]} material={materials.primary} castShadow receiveShadow>
        <cylinderGeometry args={[0.718, 0.72, 0.018, 64]} />
      </mesh>
    </group>
  );
}

export function CoffeeTableModel({ materials, variantIndex = 0 }: ModelProps) {
  // Variant 1: Nesting Duo Round Coffee Tables
  if (variantIndex === 1) {
    return (
      <group>
        {/* Larger lower table */}
        <group position={[-0.22, 0, 0]}>
          {[
            [-0.26, 0.16, 0.22],
            [0.26, 0.16, 0.22],
            [0, 0.16, -0.28],
          ].map((pos, i) => (
            <mesh key={i} position={pos as [number, number, number]} material={materials.frame} castShadow>
              <cylinderGeometry args={[0.02, 0.016, 0.32, 20]} />
            </mesh>
          ))}
          <mesh position={[0, 0.33, 0]} material={materials.primary} castShadow receiveShadow>
            <cylinderGeometry args={[0.46, 0.45, 0.036, 56]} />
          </mesh>
        </group>
        {/* Smaller taller nesting side table */}
        <group position={[0.34, 0, 0.1]}>
          {[
            [-0.18, 0.2, 0.16],
            [0.18, 0.2, 0.16],
            [0, 0.2, -0.2],
          ].map((pos, i) => (
            <mesh key={i} position={pos as [number, number, number]} material={materials.frame} castShadow>
              <cylinderGeometry args={[0.018, 0.014, 0.4, 20]} />
            </mesh>
          ))}
          <mesh position={[0, 0.41, 0]} material={materials.primary} castShadow receiveShadow>
            <cylinderGeometry args={[0.34, 0.33, 0.036, 48]} />
          </mesh>
        </group>
      </group>
    );
  }

  // Variant 2: Monolith Plinth Coffee Table
  if (variantIndex === 2) {
    return (
      <group>
        <mesh position={[-0.38, 0.14, 0]} material={materials.frame} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.28, 36]} />
        </mesh>
        <mesh position={[0.38, 0.14, 0]} material={materials.frame} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.28, 36]} />
        </mesh>
        <RoundedBox
          args={[1.34, 0.075, 0.74]}
          radius={0.03}
          smoothness={3}
          position={[0, 0.315, 0]}
          material={materials.primary}
          castShadow
          receiveShadow
        />
      </group>
    );
  }

  // Variant 0: Gallery Tier (Default)
  const legOffsets: [number, number, number][] = [
    [-0.5, 0.16, 0.24],
    [0.5, 0.16, 0.24],
    [-0.5, 0.16, -0.24],
    [0.5, 0.16, -0.24],
  ];

  return (
    <group>
      {legOffsets.map((pos, i) => (
        <group key={i}>
          <mesh position={pos} material={materials.frame} castShadow receiveShadow>
            <cylinderGeometry args={[0.036, 0.032, 0.32, 24]} />
          </mesh>
          <mesh position={[pos[0], 0.015, pos[2]]} material={ferruleMaterial} castShadow>
            <cylinderGeometry args={[0.033, 0.032, 0.03, 24]} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[1.08, 0.028, 0.54]} radius={0.014} smoothness={3} position={[0, 0.13, 0]} material={materials.primary} castShadow receiveShadow />
      <RoundedBox args={[1.06, 0.03, 0.52]} radius={0.012} position={[0, 0.31, 0]} material={materials.frame} castShadow receiveShadow />
      <RoundedBox args={[1.3, 0.048, 0.72]} radius={0.024} smoothness={3} position={[0, 0.346, 0]} material={materials.primary} castShadow receiveShadow />
    </group>
  );
}

export function CredenzaModel({ materials, variantIndex = 0 }: ModelProps) {
  // Variant 1: Open-Shelf Hybrid Console
  if (variantIndex === 1) {
    return (
      <group>
        {[
          [-0.82, 0.1, 0.17],
          [0.82, 0.1, 0.17],
          [-0.82, 0.1, -0.17],
          [0.82, 0.1, -0.17],
        ].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]} material={materials.frame} castShadow>
            <cylinderGeometry args={[0.016, 0.012, 0.2, 18]} />
          </mesh>
        ))}
        {/* Top & bottom horizontal slabs */}
        <RoundedBox args={[1.85, 0.035, 0.45]} radius={0.012} position={[0, 0.22, 0]} material={materials.primary} castShadow receiveShadow />
        <RoundedBox args={[1.85, 0.035, 0.45]} radius={0.012} position={[0, 0.68, 0]} material={materials.primary} castShadow receiveShadow />
        <RoundedBox args={[1.79, 0.02, 0.4]} radius={0.008} position={[0, 0.705, 0]} material={materials.accent} castShadow />
        {/* End cabinet boxes */}
        {[-0.66, 0.66].map((x, i) => (
          <group key={i} position={[x, 0.45, 0]}>
            <RoundedBox args={[0.52, 0.44, 0.44]} radius={0.012} material={materials.primary} castShadow receiveShadow />
            <RoundedBox args={[0.014, 0.13, 0.02]} radius={0.006} position={[i === 0 ? 0.18 : -0.18, 0.04, 0.23]} material={materials.frame} castShadow />
          </group>
        ))}
        {/* Center open gallery shelf */}
        <RoundedBox args={[0.8, 0.025, 0.42]} radius={0.008} position={[0, 0.45, 0]} material={materials.primary} castShadow receiveShadow />
      </group>
    );
  }

  // Variant 2: Floating Lowboard
  if (variantIndex === 2) {
    return (
      <group>
        <RoundedBox args={[1.65, 0.08, 0.36]} radius={0.015} position={[0, 0.04, 0]} material={materials.frame} castShadow receiveShadow />
        <RoundedBox args={[1.92, 0.36, 0.46]} radius={0.018} smoothness={5} position={[0, 0.26, 0]} material={materials.primary} castShadow receiveShadow />
        <RoundedBox args={[1.86, 0.022, 0.41]} radius={0.008} position={[0, 0.45, 0]} material={materials.accent} castShadow />
        {[-0.62, 0, 0.62].map((x, i) => (
          <group key={i} position={[x, 0.26, 0.235]}>
            <RoundedBox args={[0.6, 0.32, 0.02]} radius={0.008} material={materials.primary} castShadow />
            <RoundedBox args={[0.14, 0.014, 0.02]} radius={0.005} position={[0, 0.08, 0.016]} material={materials.frame} />
          </group>
        ))}
      </group>
    );
  }

  // Variant 0: Fluted 4-Door (Default)
  const legOffsets: [number, number, number][] = [
    [-0.82, 0.1, 0.17],
    [0.82, 0.1, 0.17],
    [-0.82, 0.1, -0.17],
    [0.82, 0.1, -0.17],
  ];
  const doorXs = [-0.675, -0.225, 0.225, 0.675];

  return (
    <group>
      {legOffsets.map((pos, i) => (
        <group key={i}>
          <mesh position={pos} material={materials.frame} castShadow receiveShadow>
            <cylinderGeometry args={[0.016, 0.012, 0.2, 18]} />
          </mesh>
          <mesh position={[pos[0], 0.015, pos[2]]} material={ferruleMaterial} castShadow>
            <cylinderGeometry args={[0.013, 0.012, 0.03, 18]} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[1.72, 0.025, 0.38]} radius={0.01} position={[0, 0.2, 0]} material={materials.frame} castShadow receiveShadow />
      <RoundedBox args={[1.85, 0.48, 0.45]} radius={0.018} smoothness={5} position={[0, 0.45, 0]} material={materials.primary} castShadow receiveShadow />
      <RoundedBox args={[1.79, 0.026, 0.4]} radius={0.01} position={[0, 0.7, 0]} material={materials.accent} castShadow receiveShadow />
      {doorXs.map((x, idx) => (
        <group key={idx} position={[x, 0.45, 0.232]}>
          <RoundedBox args={[0.425, 0.43, 0.022]} radius={0.008} material={materials.primary} castShadow receiveShadow />
          {[-0.14, -0.07, 0, 0.07, 0.14].map((fx, fIdx) => (
            <RoundedBox key={fIdx} args={[0.018, 0.38, 0.008]} radius={0.004} position={[fx, 0, 0.012]} material={materials.primary} castShadow />
          ))}
          <RoundedBox args={[0.014, 0.13, 0.02]} radius={0.006} position={[idx % 2 === 0 ? 0.155 : -0.155, 0.04, 0.02]} material={materials.frame} castShadow />
        </group>
      ))}
    </group>
  );
}

export function PlatformBedModel({ materials, variantIndex = 0 }: ModelProps) {
  // Variant 1: Floating Deck Platform Bed
  if (variantIndex === 1) {
    return (
      <group>
        <RoundedBox args={[1.45, 0.12, 1.85]} radius={0.02} position={[0, 0.06, 0]} material={materials.frame} castShadow receiveShadow />
        <RoundedBox args={[1.92, 0.1, 2.24]} radius={0.03} position={[0, 0.16, 0]} material={materials.primary} castShadow receiveShadow />
        <RoundedBox args={[1.92, 0.54, 0.14]} radius={0.045} position={[0, 0.46, -1.03]} material={materials.primary} castShadow receiveShadow />
        <RoundedBox args={[1.56, 0.2, 1.94]} radius={0.055} smoothness={3} position={[0, 0.31, 0.04]} material={materials.accent} castShadow receiveShadow />
        <RoundedBox args={[1.6, 0.09, 1.24]} radius={0.04} smoothness={3} position={[0, 0.39, 0.39]} material={materials.accent} castShadow receiveShadow />
        {[-0.36, 0.36].map((x, i) => (
          <RoundedBox key={i} args={[0.64, 0.12, 0.38]} radius={0.05} position={[x, 0.46, -0.7]} rotation={[0.16, 0, 0]} material={materials.accent} castShadow />
        ))}
      </group>
    );
  }

  // Variant 2: Tall Monolith Bed
  if (variantIndex === 2) {
    return (
      <group>
        <RoundedBox args={[1.76, 0.22, 2.14]} radius={0.04} position={[0, 0.16, 0]} material={materials.primary} castShadow receiveShadow />
        {/* Tall monolithic headboard */}
        <RoundedBox args={[1.86, 1.15, 0.16]} radius={0.045} smoothness={3} position={[0, 0.62, -1.0]} material={materials.primary} castShadow receiveShadow />
        <RoundedBox args={[1.88, 0.025, 0.17]} radius={0.01} position={[0, 0.72, -1.0]} material={materials.frame} />
        <RoundedBox args={[1.56, 0.2, 1.94]} radius={0.055} smoothness={3} position={[0, 0.35, 0.04]} material={materials.accent} castShadow receiveShadow />
        <RoundedBox args={[1.6, 0.09, 1.24]} radius={0.04} smoothness={3} position={[0, 0.43, 0.39]} material={materials.accent} castShadow receiveShadow />
        {[-0.36, 0.36].map((x, i) => (
          <RoundedBox key={i} args={[0.64, 0.12, 0.38]} radius={0.05} position={[x, 0.5, -0.7]} rotation={[0.16, 0, 0]} material={materials.accent} castShadow />
        ))}
      </group>
    );
  }

  // Variant 0: Wingback Channel (Default)
  const legOffsets: [number, number, number][] = [
    [-0.78, 0.06, 0.96],
    [0.78, 0.06, 0.96],
    [-0.78, 0.06, -0.96],
    [0.78, 0.06, -0.96],
  ];

  return (
    <group>
      {legOffsets.map((pos, i) => (
        <group key={i}>
          <mesh position={pos} material={materials.frame} castShadow receiveShadow>
            <cylinderGeometry args={[0.024, 0.018, 0.12, 20]} />
          </mesh>
          <mesh position={[pos[0], 0.015, pos[2]]} material={ferruleMaterial} castShadow>
            <cylinderGeometry args={[0.019, 0.018, 0.03, 20]} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[1.66, 0.05, 2.04]} radius={0.02} position={[0, 0.13, 0]} material={materials.frame} castShadow receiveShadow />
      <RoundedBox args={[1.76, 0.16, 2.14]} radius={0.04} smoothness={3} position={[0, 0.22, 0]} material={materials.primary} castShadow receiveShadow />
      <RoundedBox args={[1.82, 0.86, 0.14]} radius={0.055} smoothness={3} position={[0, 0.58, -1.0]} material={materials.primary} castShadow receiveShadow />
      {[-0.45, 0, 0.45].map((cx, idx) => (
        <RoundedBox key={idx} args={[0.42, 0.72, 0.04]} radius={0.02} position={[cx, 0.61, -0.925]} material={materials.primary} castShadow />
      ))}
      <RoundedBox args={[0.11, 0.78, 0.24]} radius={0.045} position={[-0.87, 0.54, -0.92]} material={materials.primary} castShadow receiveShadow />
      <RoundedBox args={[0.11, 0.78, 0.24]} radius={0.045} position={[0.87, 0.54, -0.92]} material={materials.primary} castShadow receiveShadow />
      <RoundedBox args={[1.56, 0.2, 1.94]} radius={0.055} smoothness={3} position={[0, 0.36, 0.04]} material={materials.accent} castShadow receiveShadow />
      <RoundedBox args={[1.6, 0.09, 1.24]} radius={0.04} smoothness={3} position={[0, 0.44, 0.39]} material={materials.accent} castShadow receiveShadow />
      <RoundedBox args={[0.64, 0.12, 0.38]} radius={0.05} smoothness={3} position={[-0.36, 0.51, -0.7]} rotation={[0.16, 0, 0]} material={materials.accent} castShadow receiveShadow />
      <RoundedBox args={[0.64, 0.12, 0.38]} radius={0.05} smoothness={3} position={[0.36, 0.51, -0.7]} rotation={[0.16, 0, 0]} material={materials.accent} castShadow receiveShadow />
    </group>
  );
}

function HangingPullCord({
  position,
  lampOn,
  onToggle,
}: {
  position: [number, number, number];
  lampOn: boolean;
  onToggle?: () => void;
}) {
  const cordRef = useRef<THREE.Group>(null);
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    const g = cordRef.current;
    if (!g) return;
    gsap.fromTo(
      g.position,
      { y: position[1] - 0.065 },
      { y: position[1], duration: 0.55, ease: "elastic.out(1, 0.4)" }
    );
  }, [lampOn, position]);

  return (
    <group
      ref={cordRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onToggle?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {/* Invisible generous hit-target cylinder for easy clicking */}
      <mesh position={[0, -0.22, 0]} visible={false}>
        <cylinderGeometry args={[0.08, 0.08, 0.5, 12]} />
        <meshBasicMaterial />
      </mesh>
      {/* Hanging woven cord */}
      <mesh position={[0, -0.18, 0]} castShadow>
        <cylinderGeometry args={[0.005, 0.005, 0.36, 12]} />
        <meshStandardMaterial color="#2A2826" roughness={0.8} />
      </mesh>
      {/* Big tactile pull-switch knob */}
      <mesh position={[0, -0.39, 0]} castShadow>
        <capsuleGeometry args={[0.032, 0.045, 12, 24]} />
        <meshStandardMaterial
          color={lampOn ? "#C8A96E" : "#3A3733"}
          roughness={0.28}
          metalness={0.85}
        />
      </mesh>
      {/* Subtle ring collar on knob */}
      <mesh position={[0, -0.345, 0]}>
        <torusGeometry args={[0.016, 0.004, 10, 24]} />
        <meshStandardMaterial color="#E6D2A2" roughness={0.25} metalness={0.9} />
      </mesh>
    </group>
  );
}

export function ArcLampModel({
  materials,
  variantIndex = 0,
  lampOn = true,
  onToggleLamp,
}: ModelProps) {
  const arcGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.38, 0.22, 0),
      new THREE.Vector3(-0.38, 1.15, 0),
      new THREE.Vector3(-0.22, 1.72, 0),
      new THREE.Vector3(0.14, 1.92, 0),
      new THREE.Vector3(0.46, 1.78, 0),
      new THREE.Vector3(0.54, 1.56, 0),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.016, 20, false);
  }, []);

  // Variant 1: Tripod Atelier Lamp
  if (variantIndex === 1) {
    return (
      <group>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.sin(ang) * 0.16, 0.72, Math.cos(ang) * 0.16]}
            rotation={[Math.cos(ang) * -0.18, 0, Math.sin(ang) * 0.18]}
            material={materials.frame}
            castShadow
          >
            <cylinderGeometry args={[0.014, 0.018, 1.48, 18]} />
          </mesh>
        ))}
        <mesh position={[0, 1.44, 0]} material={ferruleMaterial} castShadow>
          <cylinderGeometry args={[0.045, 0.05, 0.06, 24]} />
        </mesh>
        <group position={[0, 1.66, 0]}>
          <mesh material={materials.primary} castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.26, 0.34, 48, 1, true]} />
          </mesh>
          <mesh material={innerShadeMaterial}>
            <cylinderGeometry args={[0.216, 0.256, 0.335, 48, 1, true]} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.065, 24, 24]} />
            <meshStandardMaterial
              color={lampOn ? "#FFF4DF" : "#C8C2B8"}
              emissive="#FFDFAA"
              emissiveIntensity={lampOn ? 2.2 : 0.04}
            />
          </mesh>
          <HangingPullCord position={[0.08, -0.14, 0.06]} lampOn={lampOn} onToggle={onToggleLamp} />
        </group>
      </group>
    );
  }

  // Variant 2: Linear Column Lamp
  if (variantIndex === 2) {
    return (
      <group>
        <mesh position={[0, 0.1, 0]} material={materials.accent} castShadow receiveShadow>
          <cylinderGeometry args={[0.18, 0.19, 0.2, 48]} />
        </mesh>
        <mesh position={[0, 0.96, 0]} material={materials.frame} castShadow>
          <cylinderGeometry args={[0.02, 0.024, 1.56, 24]} />
        </mesh>
        {/* Twin glowing architectural opal orbs */}
        <group position={[0, 1.76, 0]}>
          <mesh material={materials.primary} castShadow>
            <sphereGeometry args={[0.17, 36, 36]} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.135, 24, 24]} />
            <meshStandardMaterial
              color={lampOn ? "#FFF4DF" : "#C8C2B8"}
              emissive="#FFDFAA"
              emissiveIntensity={lampOn ? 2.1 : 0.04}
            />
          </mesh>
        </group>
        <HangingPullCord position={[0.08, 1.58, 0.06]} lampOn={lampOn} onToggle={onToggleLamp} />
      </group>
    );
  }

  // Variant 0: Sweeping Arc (Default)
  return (
    <group>
      <mesh position={[-0.38, 0.11, 0]} material={materials.accent} castShadow receiveShadow>
        <cylinderGeometry args={[0.195, 0.205, 0.22, 56]} />
      </mesh>
      <mesh position={[-0.38, 0.23, 0]} material={materials.accent} castShadow receiveShadow>
        <cylinderGeometry args={[0.175, 0.195, 0.02, 56]} />
      </mesh>
      <mesh position={[-0.38, 0.25, 0]} material={materials.frame} castShadow>
        <cylinderGeometry args={[0.04, 0.05, 0.03, 28]} />
      </mesh>
      <mesh geometry={arcGeometry} material={materials.frame} castShadow />
      <group position={[0.54, 1.46, 0]}>
        <mesh material={materials.primary} castShadow receiveShadow>
          <sphereGeometry args={[0.2, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        </mesh>
        <mesh material={innerShadeMaterial}>
          <sphereGeometry args={[0.196, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        </mesh>
        <mesh position={[0, 0.205, 0]} material={ferruleMaterial} castShadow>
          <cylinderGeometry args={[0.018, 0.024, 0.035, 24]} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.065, 24, 24]} />
          <meshStandardMaterial
            color={lampOn ? "#FFF4DF" : "#C8C2B8"}
            emissive="#FFDFAA"
            emissiveIntensity={lampOn ? 2.2 : 0.04}
            roughness={0.18}
          />
        </mesh>
        <HangingPullCord position={[0.06, -0.06, 0.06]} lampOn={lampOn} onToggle={onToggleLamp} />
      </group>
    </group>
  );
}

export function ProceduralFurniture({
  pieceId,
  materials,
  variantIndex = 0,
  lampOn = true,
  onToggleLamp,
}: {
  pieceId: string;
  materials: Record<ZoneId, THREE.MeshPhysicalMaterial>;
  variantIndex?: number;
  lampOn?: boolean;
  onToggleLamp?: () => void;
}) {
  switch (pieceId) {
    case "lounge-chair":
      return <LoungeChairModel materials={materials} variantIndex={variantIndex} />;
    case "modular-sofa":
      return <ModularSofaModel materials={materials} variantIndex={variantIndex} />;
    case "dining-table":
      return <DiningTableModel materials={materials} variantIndex={variantIndex} />;
    case "coffee-table":
      return <CoffeeTableModel materials={materials} variantIndex={variantIndex} />;
    case "credenza":
      return <CredenzaModel materials={materials} variantIndex={variantIndex} />;
    case "platform-bed":
      return <PlatformBedModel materials={materials} variantIndex={variantIndex} />;
    case "arc-lamp":
      return (
        <ArcLampModel
          materials={materials}
          variantIndex={variantIndex}
          lampOn={lampOn}
          onToggleLamp={onToggleLamp}
        />
      );
    default:
      return <LoungeChairModel materials={materials} variantIndex={variantIndex} />;
  }
}
