"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { MATERIALS, resolveSwatch, type MaterialId, type ZoneId } from "@/data/furniture";
import { getPbrForMaterial } from "./proceduralTextures";

export interface ZoneSelection {
  material: MaterialId;
  swatchId: string;
}

export type ZoneSelections = Partial<Record<ZoneId, ZoneSelection>>;

function getPhysicalProps(materialId: MaterialId, baseColor: THREE.Color) {
  switch (materialId) {
    case "boucle":
      return {
        sheen: 0.65,
        sheenRoughness: 0.85,
        sheenColor: baseColor.clone().lerp(new THREE.Color("#ffffff"), 0.35),
        clearcoat: 0,
        clearcoatRoughness: 0.5,
        envMapIntensity: 0.72,
      };
    case "linen":
      return {
        sheen: 0.45,
        sheenRoughness: 0.8,
        sheenColor: baseColor.clone().lerp(new THREE.Color("#ffffff"), 0.28),
        clearcoat: 0,
        clearcoatRoughness: 0.5,
        envMapIntensity: 0.75,
      };
    case "velvet":
      return {
        sheen: 0.95,
        sheenRoughness: 0.52,
        sheenColor: baseColor.clone().lerp(new THREE.Color("#ffffff"), 0.48),
        clearcoat: 0,
        clearcoatRoughness: 0.5,
        envMapIntensity: 0.85,
      };
    case "leather":
      return {
        sheen: 0.15,
        sheenRoughness: 0.6,
        sheenColor: baseColor.clone(),
        clearcoat: 0.22,
        clearcoatRoughness: 0.42,
        envMapIntensity: 1.05,
      };
    case "white-oak":
    case "smoked-walnut":
    case "natural-ash":
      return {
        sheen: 0,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color("#ffffff"),
        clearcoat: 0.28,
        clearcoatRoughness: 0.38,
        envMapIntensity: 0.95,
      };
    case "matte-lacquer":
      return {
        sheen: 0,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color("#ffffff"),
        clearcoat: 0.55,
        clearcoatRoughness: 0.22,
        envMapIntensity: 1.15,
      };
    case "chrome":
    case "brushed-brass":
      return {
        sheen: 0,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color("#ffffff"),
        clearcoat: 0.1,
        clearcoatRoughness: 0.2,
        envMapIntensity: 1.35,
      };
    default:
      return {
        sheen: 0,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color("#ffffff"),
        clearcoat: 0,
        clearcoatRoughness: 0.5,
        envMapIntensity: 0.95,
      };
  }
}

/**
 * Creates persistent THREE.MeshPhysicalMaterial instances for each zone
 * and smoothly morphs color, roughness, metalness, sheen, and clearcoat via GSAP.
 */
export function useAnimatedZoneMaterials(selections: ZoneSelections) {
  const materials = useMemo(() => {
    const createMat = () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#E4DDD3"),
        roughness: 0.85,
        metalness: 0.02,
        envMapIntensity: 0.9,
        normalScale: new THREE.Vector2(0.4, 0.4),
      });

    return {
      primary: createMat(),
      frame: createMat(),
      accent: createMat(),
    } satisfies Record<ZoneId, THREE.MeshPhysicalMaterial>;
  }, []);

  useEffect(() => {
    return () => {
      materials.primary.dispose();
      materials.frame.dispose();
      materials.accent.dispose();
    };
  }, [materials]);

  useEffect(() => {
    const zones: ZoneId[] = ["primary", "frame", "accent"];

    zones.forEach((zoneId) => {
      const sel = selections[zoneId];
      if (!sel) return;

      const matSpec = MATERIALS[sel.material];
      const swatch = resolveSwatch(sel.material, sel.swatchId);
      const targetColor = new THREE.Color(swatch.hex);
      const mat = materials[zoneId];
      const phys = getPhysicalProps(sel.material, targetColor);

      const pbr = getPbrForMaterial(sel.material);
      if (
        mat.map !== pbr.albedoMap ||
        mat.normalMap !== pbr.normalMap ||
        mat.roughnessMap !== pbr.roughnessMap
      ) {
        mat.map = pbr.albedoMap;
        mat.normalMap = pbr.normalMap;
        mat.roughnessMap = pbr.roughnessMap;
        mat.needsUpdate = true;
      }

      gsap.to(mat.normalScale, {
        x: pbr.normalScale,
        y: pbr.normalScale,
        duration: 0.45,
        ease: "power2.out",
      });

      gsap.to(mat.color, {
        r: targetColor.r,
        g: targetColor.g,
        b: targetColor.b,
        duration: 0.55,
        ease: "power2.out",
      });

      gsap.to(mat.sheenColor, {
        r: phys.sheenColor.r,
        g: phys.sheenColor.g,
        b: phys.sheenColor.b,
        duration: 0.55,
        ease: "power2.out",
      });

      gsap.to(mat, {
        roughness: matSpec.roughness,
        metalness: matSpec.metalness,
        sheen: phys.sheen,
        sheenRoughness: phys.sheenRoughness,
        clearcoat: phys.clearcoat,
        clearcoatRoughness: phys.clearcoatRoughness,
        envMapIntensity: phys.envMapIntensity,
        duration: 0.55,
        ease: "power2.out",
      });
    });
  }, [materials, selections]);

  return materials;
}
