import * as THREE from "three";
import type { MaterialId } from "@/data/furniture";

export interface PbrTextureSet {
  albedoMap: THREE.Texture | null;
  normalMap: THREE.Texture | null;
  roughnessMap: THREE.Texture | null;
  normalScale: number;
}

const loader = typeof window !== "undefined" ? new THREE.TextureLoader() : null;
const texCache = new Map<string, THREE.Texture>();

function loadCachedTexture(
  url: string,
  colorSpace: THREE.ColorSpace,
  repeat = 2
): THREE.Texture | null {
  if (!loader) return null;
  const cacheKey = `${url}:${repeat}`;
  const existing = texCache.get(cacheKey);
  if (existing) return existing;

  const tex = loader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = colorSpace;
  tex.anisotropy = 4;
  texCache.set(cacheKey, tex);
  return tex;
}

const setCache = new Map<string, PbrTextureSet>();

function getHostedPbrSet(
  folder: "oak" | "walnut" | "fabric" | "leather" | "plaster",
  options: { includeAlbedo: boolean; repeat: number; normalScale: number }
): PbrTextureSet {
  const key = `${folder}:${options.includeAlbedo}:${options.repeat}`;
  const cached = setCache.get(key);
  if (cached) return cached;

  const set: PbrTextureSet = {
    albedoMap: options.includeAlbedo
      ? loadCachedTexture(`/textures/${folder}/diff.jpg`, THREE.SRGBColorSpace, options.repeat)
      : null,
    normalMap: loadCachedTexture(`/textures/${folder}/nor.jpg`, THREE.NoColorSpace, options.repeat),
    roughnessMap: loadCachedTexture(
      `/textures/${folder}/rough.jpg`,
      THREE.NoColorSpace,
      options.repeat
    ),
    normalScale: options.normalScale,
  };

  setCache.set(key, set);
  return set;
}

const EMPTY_SET: PbrTextureSet = {
  albedoMap: null,
  normalMap: null,
  roughnessMap: null,
  normalScale: 0,
};

export function getPbrForMaterial(materialId: MaterialId): PbrTextureSet {
  switch (materialId) {
    case "boucle":
      return getHostedPbrSet("fabric", { includeAlbedo: false, repeat: 4, normalScale: 0.45 });
    case "linen":
      return getHostedPbrSet("fabric", { includeAlbedo: false, repeat: 5, normalScale: 0.32 });
    case "velvet":
      return getHostedPbrSet("fabric", { includeAlbedo: false, repeat: 3, normalScale: 0.16 });
    case "leather":
      return getHostedPbrSet("leather", { includeAlbedo: false, repeat: 3, normalScale: 0.38 });
    case "white-oak":
    case "natural-ash":
      return getHostedPbrSet("oak", { includeAlbedo: false, repeat: 2, normalScale: 0.28 });
    case "smoked-walnut":
      return getHostedPbrSet("walnut", { includeAlbedo: false, repeat: 2, normalScale: 0.28 });
    case "travertine":
      return getHostedPbrSet("plaster", { includeAlbedo: false, repeat: 2, normalScale: 0.34 });
    case "brushed-brass":
    case "matte-black":
    case "chrome":
    case "matte-lacquer":
    default:
      return EMPTY_SET;
  }
}

/** Real photographed wide-plank oak floor PBR texture set */
export function getPlankFloorTextures(): PbrTextureSet {
  return getHostedPbrSet("oak", { includeAlbedo: true, repeat: 4, normalScale: 0.3 });
}

/** Real photographed plaster wall PBR texture set */
export function getLimewashWallTextures(): PbrTextureSet {
  return getHostedPbrSet("plaster", { includeAlbedo: true, repeat: 2, normalScale: 0.18 });
}
