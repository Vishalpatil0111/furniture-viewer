import * as THREE from "three";
import type { MaterialId } from "@/data/furniture";

export type PbrKind =
  | "boucle"
  | "linen"
  | "velvet"
  | "leather"
  | "wood"
  | "stone"
  | "brushed-metal"
  | "none";

export interface PbrTextureSet {
  albedoMap: THREE.CanvasTexture | null;
  normalMap: THREE.CanvasTexture | null;
  roughnessMap: THREE.CanvasTexture | null;
  normalScale: number;
}

const pbrCache = new Map<PbrKind, PbrTextureSet>();

function hash2(ix: number, iy: number, period: number, seed: number): number {
  const px = ((ix % period) + period) % period;
  const py = ((iy % period) + period) % period;
  const n = Math.sin(px * 127.1 + py * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** Seamless tileable value noise with integer period */
function tileNoise(u: number, v: number, period: number, seed = 1): number {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy, period, seed);
  const b = hash2(ix + 1, iy, period, seed);
  const c = hash2(ix, iy + 1, period, seed);
  const d = hash2(ix + 1, iy + 1, period, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function tileFbm(u: number, v: number, basePeriod: number, octaves = 4, seed = 1): number {
  let val = 0;
  let amp = 0.5;
  let period = basePeriod;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    val += amp * tileNoise(u, v, period, seed + i * 17);
    norm += amp;
    period *= 2;
    amp *= 0.5;
  }
  return val / norm;
}

function makeCanvasTexture(
  canvas: HTMLCanvasElement,
  colorSpace: THREE.ColorSpace,
  repeat = 2
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = colorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function heightToNormalCanvas(height: Float32Array, size: number, strength: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return height[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;

      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const nx = -dx / len;
      const ny = -dy / len;
      const nz = dz / len;

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

function buildPbrSet(kind: PbrKind): PbrTextureSet {
  if (typeof document === "undefined" || kind === "none") {
    return { albedoMap: null, normalMap: null, roughnessMap: null, normalScale: 0 };
  }

  const cached = pbrCache.get(kind);
  if (cached) return cached;

  const isMicro =
    kind === "boucle" ||
    kind === "linen" ||
    kind === "velvet" ||
    kind === "leather" ||
    kind === "brushed-metal";
  const size = isMicro ? 64 : 128;
  const height = new Float32Array(size * size);

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const albedoCtx = albedoCanvas.getContext("2d")!;
  const albedoImg = albedoCtx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext("2d")!;
  const roughImg = roughCtx.createImageData(size, size);

  let normalStrength = 1.6;
  let normalScale = 0.3;
  let repeat = 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      let h = 0.5;
      let albedoFactor = 1.0;
      let roughFactor = 0.85;

      if (kind === "boucle") {
        // Isotropic organic wool tufts (no grid banding)
        const coarse = tileFbm(u, v, 16, 3, 11);
        const fine = tileFbm(u, v, 48, 2, 37);
        h = coarse * 0.6 + fine * 0.4;
        albedoFactor = 0.92 + h * 0.1;
        roughFactor = 0.85 + (1 - h) * 0.15;
        normalStrength = 1.8;
        normalScale = 0.32;
        repeat = 3;
      } else if (kind === "linen") {
        // Fine orthogonal warp & weft weave + natural slub
        const warp = Math.sin(u * Math.PI * 96) * 0.5 + 0.5;
        const weft = Math.sin(v * Math.PI * 96) * 0.5 + 0.5;
        const slub = tileFbm(u, v, 12, 2, 5);
        const weave = (warp * 0.5 + weft * 0.5) * 0.65 + slub * 0.35;
        h = weave;
        albedoFactor = 0.93 + weave * 0.08;
        roughFactor = 0.82 + (1 - weave) * 0.16;
        normalStrength = 1.4;
        normalScale = 0.26;
        repeat = 3;
      } else if (kind === "velvet") {
        // Soft plush nap
        const nap = tileFbm(u, v, 18, 3, 17);
        const micro = tileNoise(u, v, 64, 43);
        h = nap * 0.7 + micro * 0.3;
        albedoFactor = 0.92 + h * 0.09;
        roughFactor = 0.78 + (1 - h) * 0.2;
        normalStrength = 0.9;
        normalScale = 0.18;
        repeat = 2;
      } else if (kind === "leather") {
        // Natural pebble hide grain
        const cell = tileFbm(u, v, 32, 3, 71);
        const crease = tileFbm(u, v, 8, 2, 19);
        const pebble = Math.pow(cell, 1.25);
        h = pebble * 0.76 + crease * 0.24;
        albedoFactor = 0.91 + h * 0.1;
        roughFactor = 0.72 + (1 - pebble) * 0.26;
        normalStrength = 1.9;
        normalScale = 0.34;
        repeat = 3;
      } else if (kind === "wood") {
        // Fine longitudinal timber grain with subtle organic variation
        const warp = tileFbm(u, v, 2, 2, 33) * 0.06;
        const grain = tileFbm((u + warp) * 1.0, v * 0.15, 18, 3, 47);
        const pores = tileNoise(u, v * 0.25, 96, 61);
        h = grain * 0.68 + pores * 0.32;
        albedoFactor = 0.89 + grain * 0.12 + pores * 0.03;
        roughFactor = 0.76 + (1 - pores) * 0.2;
        normalStrength = 1.1;
        normalScale = 0.2;
        repeat = 2;
      } else if (kind === "stone") {
        // Honed travertine strata + mineral pits
        const strata = tileFbm(u, v, 6, 4, 83);
        const pitNoise = tileNoise(u, v, 40, 97);
        const pit = pitNoise < 0.22 ? pitNoise * 1.4 : 0.76 + strata * 0.24;
        h = pit * 0.65 + strata * 0.35;
        albedoFactor = 0.87 + strata * 0.13 - (pitNoise < 0.22 ? 0.07 : 0);
        roughFactor = pitNoise < 0.22 ? 0.96 : 0.72 + strata * 0.18;
        normalStrength = 1.8;
        normalScale = 0.3;
        repeat = 2;
      } else if (kind === "brushed-metal") {
        // Fine linear brushed satin
        const streak = tileNoise(u * 4, v * 0.25, 48, 51);
        h = 0.42 + streak * 0.22;
        albedoFactor = 0.96 + streak * 0.05;
        roughFactor = 0.84 + streak * 0.16;
        normalStrength = 0.7;
        normalScale = 0.12;
        repeat = 2;
      }

      const clampedH = Math.max(0, Math.min(1, h));
      height[y * size + x] = clampedH;

      const idx = (y * size + x) * 4;
      const aByte = Math.max(0, Math.min(255, Math.round(albedoFactor * 255)));
      albedoImg.data[idx] = aByte;
      albedoImg.data[idx + 1] = aByte;
      albedoImg.data[idx + 2] = aByte;
      albedoImg.data[idx + 3] = 255;

      const rByte = Math.max(0, Math.min(255, Math.round(roughFactor * 255)));
      roughImg.data[idx] = rByte;
      roughImg.data[idx + 1] = rByte;
      roughImg.data[idx + 2] = rByte;
      roughImg.data[idx + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  const normalCanvas = heightToNormalCanvas(height, size, normalStrength);

  const set: PbrTextureSet = {
    albedoMap: makeCanvasTexture(albedoCanvas, THREE.SRGBColorSpace, repeat),
    normalMap: makeCanvasTexture(normalCanvas, THREE.NoColorSpace, repeat),
    roughnessMap: makeCanvasTexture(roughCanvas, THREE.NoColorSpace, repeat),
    normalScale,
  };

  pbrCache.set(kind, set);
  return set;
}

export function getPbrForMaterial(materialId: MaterialId): PbrTextureSet {
  switch (materialId) {
    case "boucle":
      return buildPbrSet("boucle");
    case "linen":
      return buildPbrSet("linen");
    case "velvet":
      return buildPbrSet("velvet");
    case "leather":
      return buildPbrSet("leather");
    case "white-oak":
    case "smoked-walnut":
    case "natural-ash":
      return buildPbrSet("wood");
    case "travertine":
      return buildPbrSet("stone");
    case "brushed-brass":
    case "matte-black":
      return buildPbrSet("brushed-metal");
    case "chrome":
    case "matte-lacquer":
    default:
      return buildPbrSet("none");
  }
}

let plankFloorCache: PbrTextureSet | null = null;

/** Generates a 128x128 seamless wide-plank oak floor PBR texture set */
export function getPlankFloorTextures(): PbrTextureSet {
  if (typeof document === "undefined") {
    return { albedoMap: null, normalMap: null, roughnessMap: null, normalScale: 0 };
  }
  if (plankFloorCache) return plankFloorCache;

  const size = 128;
  const height = new Float32Array(size * size);

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const albedoCtx = albedoCanvas.getContext("2d")!;
  const albedoImg = albedoCtx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext("2d")!;
  const roughImg = roughCtx.createImageData(size, size);

  const plankRows = 5;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;

      const row = Math.floor(v * plankRows);
      const rowV = (v * plankRows) % 1;
      const stagger = (row * 0.37) % 1;
      const colU = (u + stagger) % 1;

      // Crisp plank seam grooves
      const seamV = rowV < 0.018 || rowV > 0.982;
      const seamU = colU < 0.008 || colU > 0.992;
      const isSeam = seamV || seamU;

      // Subtle per-plank tone variation
      const plankSeed = hash2(row, Math.floor((u + stagger) * 2), 16, 99);
      const grain = tileFbm(u * 0.25, v * 1.4, 24, 3, 21 + row * 7);
      const pores = tileNoise(u * 0.5, v * 2.0, 96, 61);

      const h = isSeam ? 0.12 : 0.65 + grain * 0.25 + pores * 0.1;
      const albedoFactor = isSeam
        ? 0.58
        : 0.86 + plankSeed * 0.09 + grain * 0.08;
      const roughFactor = isSeam ? 0.98 : 0.72 + (1 - grain) * 0.18;

      height[y * size + x] = h;
      const idx = (y * size + x) * 4;
      const aByte = Math.max(0, Math.min(255, Math.round(albedoFactor * 255)));
      albedoImg.data[idx] = aByte;
      albedoImg.data[idx + 1] = aByte;
      albedoImg.data[idx + 2] = aByte;
      albedoImg.data[idx + 3] = 255;

      const rByte = Math.max(0, Math.min(255, Math.round(roughFactor * 255)));
      roughImg.data[idx] = rByte;
      roughImg.data[idx + 1] = rByte;
      roughImg.data[idx + 2] = rByte;
      roughImg.data[idx + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  const normalCanvas = heightToNormalCanvas(height, size, 1.4);

  plankFloorCache = {
    albedoMap: makeCanvasTexture(albedoCanvas, THREE.SRGBColorSpace, 4),
    normalMap: makeCanvasTexture(normalCanvas, THREE.NoColorSpace, 4),
    roughnessMap: makeCanvasTexture(roughCanvas, THREE.NoColorSpace, 4),
    normalScale: 0.26,
  };

  return plankFloorCache;
}

let limewashCache: PbrTextureSet | null = null;

/** Generates a 128x128 seamless Venetian limewash plaster PBR texture set */
export function getLimewashWallTextures(): PbrTextureSet {
  if (typeof document === "undefined") {
    return { albedoMap: null, normalMap: null, roughnessMap: null, normalScale: 0 };
  }
  if (limewashCache) return limewashCache;

  const size = 128;
  const height = new Float32Array(size * size);

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const albedoCtx = albedoCanvas.getContext("2d")!;
  const albedoImg = albedoCtx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext("2d")!;
  const roughImg = roughCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;

      const cloud = tileFbm(u, v, 3, 4, 13);
      const trowel = tileFbm(u * 1.4, v * 0.7, 9, 3, 41);
      const grain = tileNoise(u, v, 48, 77);

      const h = cloud * 0.55 + trowel * 0.35 + grain * 0.1;
      const albedoFactor = 0.89 + cloud * 0.08 + trowel * 0.04;
      const roughFactor = 0.84 + (1 - trowel) * 0.14;

      height[y * size + x] = h;
      const idx = (y * size + x) * 4;
      const aByte = Math.max(0, Math.min(255, Math.round(albedoFactor * 255)));
      albedoImg.data[idx] = aByte;
      albedoImg.data[idx + 1] = aByte;
      albedoImg.data[idx + 2] = aByte;
      albedoImg.data[idx + 3] = 255;

      const rByte = Math.max(0, Math.min(255, Math.round(roughFactor * 255)));
      roughImg.data[idx] = rByte;
      roughImg.data[idx + 1] = rByte;
      roughImg.data[idx + 2] = rByte;
      roughImg.data[idx + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  const normalCanvas = heightToNormalCanvas(height, size, 0.9);

  limewashCache = {
    albedoMap: makeCanvasTexture(albedoCanvas, THREE.SRGBColorSpace, 2),
    normalMap: makeCanvasTexture(normalCanvas, THREE.NoColorSpace, 2),
    roughnessMap: makeCanvasTexture(roughCanvas, THREE.NoColorSpace, 2),
    normalScale: 0.16,
  };

  return limewashCache;
}
