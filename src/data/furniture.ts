export type FurnitureCategory = "All" | "Seating" | "Tables" | "Storage" | "Bedroom" | "Lighting";

export type ZoneId = "primary" | "frame" | "accent";

export type MaterialId =
  | "boucle"
  | "linen"
  | "velvet"
  | "leather"
  | "white-oak"
  | "smoked-walnut"
  | "travertine"
  | "matte-lacquer"
  | "brushed-brass"
  | "matte-black"
  | "chrome"
  | "natural-ash";

export interface SwatchOption {
  id: string;
  name: string;
  hex: string;
}

export interface MaterialOption {
  id: MaterialId;
  name: string;
  category: "fabric" | "wood-stone" | "metal-wood";
  roughness: number;
  metalness: number;
  priceDelta: number;
  swatches: SwatchOption[];
}

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface ZoneConfig {
  id: ZoneId;
  label: string;
  allowedMaterials: MaterialId[];
  defaultMaterial: MaterialId;
  defaultSwatchId: string;
}

export interface DesignerLook {
  id: string;
  name: string;
  subtitle: string;
  zones: Partial<Record<ZoneId, { material: MaterialId; swatchId: string }>>;
}

export type StudioMoodId = "daylight" | "golden" | "evening";

export interface StudioMoodConfig {
  id: StudioMoodId;
  label: string;
  bgHex: string;
  floorHex: string;
  rugHex: string;
  keyColor: string;
  keyIntensity: number;
  keyPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  fillColor: string;
  fillIntensity: number;
  envIntensity: number;
  shadowOpacity: number;
}

export const STUDIO_MOODS: Record<StudioMoodId, StudioMoodConfig> = {
  daylight: {
    id: "daylight",
    label: "Daylight",
    bgHex: "#EFECE4",
    floorHex: "#EFECE4",
    rugHex: "#E4DEC9",
    keyColor: "#FFF9EE",
    keyIntensity: 1.45,
    keyPosition: [4.5, 6.8, 4.2],
    hemiSky: "#FFFDF8",
    hemiGround: "#DFD8CC",
    hemiIntensity: 0.42,
    fillColor: "#E9EDF2",
    fillIntensity: 0.48,
    envIntensity: 0.55,
    shadowOpacity: 0.46,
  },
  golden: {
    id: "golden",
    label: "Golden Hour",
    bgHex: "#EAE0CE",
    floorHex: "#E8DEC9",
    rugHex: "#DDD1BA",
    keyColor: "#FFD49A",
    keyIntensity: 1.75,
    keyPosition: [6.4, 3.6, 3.4],
    hemiSky: "#FFF2DC",
    hemiGround: "#CBB89D",
    hemiIntensity: 0.38,
    fillColor: "#E4D7C8",
    fillIntensity: 0.4,
    envIntensity: 0.5,
    shadowOpacity: 0.52,
  },
  evening: {
    id: "evening",
    label: "Evening",
    bgHex: "#181715",
    floorHex: "#1E1C1A",
    rugHex: "#36322D",
    keyColor: "#FFE2B8",
    keyIntensity: 0.95,
    keyPosition: [3.4, 5.8, 3.6],
    hemiSky: "#8FA4C4",
    hemiGround: "#1F1D1B",
    hemiIntensity: 0.22,
    fillColor: "#7F94B8",
    fillIntensity: 0.34,
    envIntensity: 0.28,
    shadowOpacity: 0.65,
  },
};

export interface DimensionRanges {
  w: [number, number];
  d: [number, number];
  h: [number, number];
}

export interface PieceVariant {
  id: string;
  name: string;
  priceDelta: number;
}

export interface FurniturePiece {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<FurnitureCategory, "All">;
  basePrice: number;
  dimensions: string;
  /** Physical bounding dimensions [width, depth, height] in meters for 3D callouts */
  bounds: [number, number, number];
  /** Min/max customizable dimensions in cm */
  dimensionRanges: DimensionRanges;
  leadTime: string;
  description: string;
  variants: [PieceVariant, PieceVariant, PieceVariant];
  zones: ZoneConfig[];
  camera: {
    hero: CameraPose;
    front: CameraPose;
    side: CameraPose;
    top: CameraPose;
    detail: CameraPose;
  };
  /** Optional path to a drop-in .glb asset if replacing procedural geometry later */
  glbPath?: string;
}

export const FABRIC_SWATCHES: SwatchOption[] = [
  { id: "warm-sand", name: "Warm Sand", hex: "#E4DDD3" },
  { id: "ivory", name: "Alabaster", hex: "#F2EFE9" },
  { id: "sage", name: "Sage", hex: "#9AA899" },
  { id: "olive", name: "Olive", hex: "#6F7558" },
  { id: "terracotta", name: "Terracotta", hex: "#B86B4B" },
  { id: "charcoal", name: "Charcoal", hex: "#2F3032" },
];

export const LEATHER_SWATCHES: SwatchOption[] = [
  { id: "cognac", name: "Cognac", hex: "#9E5B3B" },
  { id: "saddle", name: "Saddle Tan", hex: "#C28A5B" },
  { id: "espresso", name: "Espresso", hex: "#46342A" },
  { id: "olive-hide", name: "Deep Olive", hex: "#4E5442" },
  { id: "obsidian-hide", name: "Obsidian", hex: "#232325" },
];

export const WOOD_STONE_SWATCHES: SwatchOption[] = [
  { id: "natural-oak", name: "Pale Oak", hex: "#D6C0A1" },
  { id: "warm-walnut", name: "Smoked Walnut", hex: "#694B37" },
  { id: "travertine-cream", name: "Travertine Cream", hex: "#E7DFD1" },
  { id: "warm-grey", name: "Pebble Grey", hex: "#B8B2A8" },
  { id: "chalk", name: "Chalk Matte", hex: "#EFECE6" },
  { id: "charcoal-ash", name: "Charred Ash", hex: "#2A2927" },
];

export const HARDWARE_SWATCHES: SwatchOption[] = [
  { id: "matte-black", name: "Matte Black", hex: "#222224" },
  { id: "brushed-brass", name: "Brushed Brass", hex: "#C6A467" },
  { id: "chrome", name: "Polished Chrome", hex: "#D8DCE0" },
  { id: "natural-ash", name: "Natural Ash", hex: "#D5BFA0" },
  { id: "bronze", name: "Smoked Bronze", hex: "#735C46" },
];

export const WALL_SWATCHES: SwatchOption[] = [
  { id: "warm-limewash", name: "Warm Limewash", hex: "#EAE5DC" },
  { id: "sage-plaster", name: "Sage Plaster", hex: "#BFC7BB" },
  { id: "clay-earth", name: "Terracotta Clay", hex: "#CCA08B" },
  { id: "greige-stone", name: "Greige Stone", hex: "#C8C0B4" },
  { id: "charcoal-gallery", name: "Charcoal Studio", hex: "#383633" },
];

export const MATERIALS: Record<MaterialId, MaterialOption> = {
  boucle: {
    id: "boucle",
    name: "Bouclé",
    category: "fabric",
    roughness: 0.94,
    metalness: 0.02,
    priceDelta: 0,
    swatches: FABRIC_SWATCHES,
  },
  linen: {
    id: "linen",
    name: "Belgian Linen",
    category: "fabric",
    roughness: 0.86,
    metalness: 0.02,
    priceDelta: 90,
    swatches: FABRIC_SWATCHES,
  },
  velvet: {
    id: "velvet",
    name: "Mohair Velvet",
    category: "fabric",
    roughness: 0.68,
    metalness: 0.06,
    priceDelta: 170,
    swatches: FABRIC_SWATCHES,
  },
  leather: {
    id: "leather",
    name: "Full-Grain Leather",
    category: "fabric",
    roughness: 0.42,
    metalness: 0.08,
    priceDelta: 250,
    swatches: LEATHER_SWATCHES,
  },
  "white-oak": {
    id: "white-oak",
    name: "White Oak",
    category: "wood-stone",
    roughness: 0.58,
    metalness: 0.02,
    priceDelta: 0,
    swatches: WOOD_STONE_SWATCHES,
  },
  "smoked-walnut": {
    id: "smoked-walnut",
    name: "Smoked Walnut",
    category: "wood-stone",
    roughness: 0.48,
    metalness: 0.04,
    priceDelta: 180,
    swatches: WOOD_STONE_SWATCHES,
  },
  travertine: {
    id: "travertine",
    name: "Honed Travertine",
    category: "wood-stone",
    roughness: 0.66,
    metalness: 0.03,
    priceDelta: 240,
    swatches: WOOD_STONE_SWATCHES,
  },
  "matte-lacquer": {
    id: "matte-lacquer",
    name: "Matte Lacquer",
    category: "wood-stone",
    roughness: 0.34,
    metalness: 0.05,
    priceDelta: 80,
    swatches: WOOD_STONE_SWATCHES,
  },
  "brushed-brass": {
    id: "brushed-brass",
    name: "Brushed Brass",
    category: "metal-wood",
    roughness: 0.28,
    metalness: 0.88,
    priceDelta: 110,
    swatches: HARDWARE_SWATCHES,
  },
  "matte-black": {
    id: "matte-black",
    name: "Matte Black Steel",
    category: "metal-wood",
    roughness: 0.55,
    metalness: 0.65,
    priceDelta: 0,
    swatches: HARDWARE_SWATCHES,
  },
  chrome: {
    id: "chrome",
    name: "Polished Chrome",
    category: "metal-wood",
    roughness: 0.12,
    metalness: 0.96,
    priceDelta: 85,
    swatches: HARDWARE_SWATCHES,
  },
  "natural-ash": {
    id: "natural-ash",
    name: "Natural Ash",
    category: "metal-wood",
    roughness: 0.6,
    metalness: 0.02,
    priceDelta: 40,
    swatches: HARDWARE_SWATCHES,
  },
};

export const FURNITURE_CATALOG: FurniturePiece[] = [
  {
    id: "lounge-chair",
    name: "Solis Lounge Chair",
    subtitle: "Sculpted wraparound shell",
    category: "Seating",
    basePrice: 1280,
    dimensions: "78 × 82 × 74 cm",
    bounds: [0.78, 0.82, 0.74],
    dimensionRanges: { w: [68, 96], d: [72, 98], h: [68, 88] },
    leadTime: "2–3 weeks",
    description:
      "A low-slung Scandinavian lounge silhouette with a sweeping curved backrest and tapered architectural legs.",
    variants: [
      { id: "shell", name: "Wraparound Shell", priceDelta: 0 },
      { id: "sling", name: "Mid-Century Sling", priceDelta: 120 },
      { id: "swivel", name: "Swivel Pedestal", priceDelta: 180 },
    ],
    zones: [
      {
        id: "primary",
        label: "Upholstery",
        allowedMaterials: ["boucle", "linen", "velvet", "leather"],
        defaultMaterial: "boucle",
        defaultSwatchId: "warm-sand",
      },
      {
        id: "frame",
        label: "Legs & Frame",
        allowedMaterials: ["natural-ash", "matte-black", "brushed-brass", "chrome"],
        defaultMaterial: "natural-ash",
        defaultSwatchId: "natural-ash",
      },
      {
        id: "accent",
        label: "Seat Cushion",
        allowedMaterials: ["boucle", "linen", "velvet", "leather"],
        defaultMaterial: "boucle",
        defaultSwatchId: "ivory",
      },
    ],
    camera: {
      hero: { position: [2.25, 1.35, 2.55], target: [0, 0.42, 0] },
      front: { position: [0, 1.05, 2.85], target: [0, 0.42, 0] },
      side: { position: [2.8, 1.05, 0.15], target: [0, 0.42, 0] },
      top: { position: [0, 3.1, 0.01], target: [0, 0.35, 0] },
      detail: { position: [1.15, 1.05, 1.35], target: [0.05, 0.48, 0.05] },
    },
  },
  {
    id: "modular-sofa",
    name: "Vesper 3-Seater Sofa",
    subtitle: "Deep modular architectural seating",
    category: "Seating",
    basePrice: 3450,
    dimensions: "238 × 98 × 76 cm",
    bounds: [2.38, 0.98, 0.76],
    dimensionRanges: { w: [190, 290], d: [86, 118], h: [68, 90] },
    leadTime: "3–4 weeks",
    description:
      "Generous three-bay cushions resting on a recessed architectural plinth with tailored bolster accents.",
    variants: [
      { id: "classic", name: "3-Seater Classic", priceDelta: 0 },
      { id: "chaise", name: "L-Shape Chaise", priceDelta: 650 },
      { id: "loveseat", name: "2-Seater Loveseat", priceDelta: -450 },
    ],
    zones: [
      {
        id: "primary",
        label: "Main Upholstery",
        allowedMaterials: ["boucle", "linen", "velvet", "leather"],
        defaultMaterial: "linen",
        defaultSwatchId: "warm-sand",
      },
      {
        id: "frame",
        label: "Plinth & Legs",
        allowedMaterials: ["natural-ash", "matte-black", "brushed-brass", "chrome"],
        defaultMaterial: "matte-black",
        defaultSwatchId: "matte-black",
      },
      {
        id: "accent",
        label: "Throw Cushions",
        allowedMaterials: ["boucle", "linen", "velvet", "leather"],
        defaultMaterial: "velvet",
        defaultSwatchId: "terracotta",
      },
    ],
    camera: {
      hero: { position: [2.8, 1.55, 3.35], target: [0, 0.42, 0] },
      front: { position: [0, 1.2, 3.85], target: [0, 0.42, 0] },
      side: { position: [3.6, 1.25, 0.2], target: [0, 0.42, 0] },
      top: { position: [0, 4.1, 0.01], target: [0, 0.35, 0] },
      detail: { position: [1.4, 1.1, 1.65], target: [0.45, 0.5, 0.1] },
    },
  },
  {
    id: "dining-table",
    name: "Aarhus Round Dining Table",
    subtitle: "Fluted pedestal gathering table",
    category: "Tables",
    basePrice: 2190,
    dimensions: "Ø 140 × 75 cm",
    bounds: [1.4, 1.4, 0.75],
    dimensionRanges: { w: [110, 180], d: [110, 180], h: [70, 82] },
    leadTime: "2–3 weeks",
    description:
      "Chamfered solid top balanced atop a sculptural ribbed cylinder pedestal for effortless 4-to-6 person dining.",
    variants: [
      { id: "pedestal", name: "Fluted Pedestal", priceDelta: 0 },
      { id: "trestle", name: "Architectural Trestle", priceDelta: 220 },
      { id: "oval", name: "Dual-Column Oval", priceDelta: 340 },
    ],
    zones: [
      {
        id: "primary",
        label: "Tabletop",
        allowedMaterials: ["white-oak", "smoked-walnut", "travertine", "matte-lacquer"],
        defaultMaterial: "white-oak",
        defaultSwatchId: "natural-oak",
      },
      {
        id: "frame",
        label: "Pedestal Base",
        allowedMaterials: ["natural-ash", "matte-black", "brushed-brass", "chrome"],
        defaultMaterial: "natural-ash",
        defaultSwatchId: "natural-ash",
      },
    ],
    camera: {
      hero: { position: [2.4, 1.65, 2.75], target: [0, 0.45, 0] },
      front: { position: [0, 1.35, 3.2], target: [0, 0.45, 0] },
      side: { position: [3.1, 1.35, 0], target: [0, 0.45, 0] },
      top: { position: [0, 3.5, 0.01], target: [0, 0.4, 0] },
      detail: { position: [1.25, 1.1, 1.35], target: [0, 0.65, 0] },
    },
  },
  {
    id: "coffee-table",
    name: "Kanso Coffee Table",
    subtitle: "Low-profile architectural surface",
    category: "Tables",
    basePrice: 980,
    dimensions: "130 × 72 × 36 cm",
    bounds: [1.3, 0.72, 0.36],
    dimensionRanges: { w: [100, 165], d: [58, 92], h: [30, 48] },
    leadTime: "1–2 weeks",
    description:
      "Softly radiused monolithic top with a lower gallery shelf and cylindrical legs.",
    variants: [
      { id: "gallery", name: "Gallery Tier", priceDelta: 0 },
      { id: "nesting", name: "Nesting Duo", priceDelta: 190 },
      { id: "monolith", name: "Monolith Plinth", priceDelta: 260 },
    ],
    zones: [
      {
        id: "primary",
        label: "Top & Shelf",
        allowedMaterials: ["travertine", "white-oak", "smoked-walnut", "matte-lacquer"],
        defaultMaterial: "travertine",
        defaultSwatchId: "travertine-cream",
      },
      {
        id: "frame",
        label: "Legs & Frame",
        allowedMaterials: ["matte-black", "brushed-brass", "chrome", "natural-ash"],
        defaultMaterial: "matte-black",
        defaultSwatchId: "matte-black",
      },
    ],
    camera: {
      hero: { position: [2.05, 1.25, 2.35], target: [0, 0.24, 0] },
      front: { position: [0, 1.05, 2.75], target: [0, 0.24, 0] },
      side: { position: [2.6, 1.05, 0], target: [0, 0.24, 0] },
      top: { position: [0, 2.95, 0.01], target: [0, 0.2, 0] },
      detail: { position: [1.1, 0.85, 1.2], target: [0.2, 0.28, 0.1] },
    },
  },
  {
    id: "credenza",
    name: "Lumen Media Credenza",
    subtitle: "Four-door architectural console",
    category: "Storage",
    basePrice: 2640,
    dimensions: "185 × 46 × 74 cm",
    bounds: [1.85, 0.46, 0.74],
    dimensionRanges: { w: [145, 230], d: [40, 58], h: [64, 90] },
    leadTime: "3–4 weeks",
    description:
      "Clean-lined media console with fluted panel doors, recessed top inlay, and slender metallic pulls.",
    variants: [
      { id: "fluted", name: "Fluted 4-Door", priceDelta: 0 },
      { id: "hybrid", name: "Open-Shelf Hybrid", priceDelta: 110 },
      { id: "lowboard", name: "Floating Lowboard", priceDelta: -180 },
    ],
    zones: [
      {
        id: "primary",
        label: "Body & Doors",
        allowedMaterials: ["smoked-walnut", "white-oak", "matte-lacquer", "travertine"],
        defaultMaterial: "smoked-walnut",
        defaultSwatchId: "warm-walnut",
      },
      {
        id: "frame",
        label: "Legs & Pulls",
        allowedMaterials: ["brushed-brass", "matte-black", "chrome", "natural-ash"],
        defaultMaterial: "brushed-brass",
        defaultSwatchId: "brushed-brass",
      },
      {
        id: "accent",
        label: "Top Inlay",
        allowedMaterials: ["travertine", "white-oak", "smoked-walnut", "matte-lacquer"],
        defaultMaterial: "travertine",
        defaultSwatchId: "travertine-cream",
      },
    ],
    camera: {
      hero: { position: [2.4, 1.35, 2.95], target: [0, 0.4, 0] },
      front: { position: [0, 1.1, 3.35], target: [0, 0.4, 0] },
      side: { position: [3.1, 1.1, 0.2], target: [0, 0.4, 0] },
      top: { position: [0, 3.55, 0.01], target: [0, 0.35, 0] },
      detail: { position: [1.25, 0.95, 1.45], target: [0.2, 0.45, 0.15] },
    },
  },
  {
    id: "platform-bed",
    name: "Noma Platform Bed",
    subtitle: "Low-slung upholstered sanctuary",
    category: "Bedroom",
    basePrice: 3180,
    dimensions: "176 × 216 × 104 cm",
    bounds: [1.76, 2.16, 1.04],
    dimensionRanges: { w: [145, 210], d: [195, 235], h: [92, 125] },
    leadTime: "3–5 weeks",
    description:
      "Wide wingback headboard paired with a floating perimeter platform and tailored linen bedding.",
    variants: [
      { id: "wingback", name: "Wingback Channel", priceDelta: 0 },
      { id: "floating", name: "Floating Deck", priceDelta: 240 },
      { id: "tall", name: "Tall Monolith", priceDelta: 180 },
    ],
    zones: [
      {
        id: "primary",
        label: "Headboard & Rail",
        allowedMaterials: ["boucle", "linen", "velvet", "leather"],
        defaultMaterial: "boucle",
        defaultSwatchId: "warm-sand",
      },
      {
        id: "frame",
        label: "Base & Legs",
        allowedMaterials: ["natural-ash", "matte-black", "brushed-brass", "chrome"],
        defaultMaterial: "natural-ash",
        defaultSwatchId: "natural-ash",
      },
      {
        id: "accent",
        label: "Bedding & Throw",
        allowedMaterials: ["linen", "boucle", "velvet", "leather"],
        defaultMaterial: "linen",
        defaultSwatchId: "sage",
      },
    ],
    camera: {
      hero: { position: [3.05, 1.75, 3.45], target: [0, 0.48, 0] },
      front: { position: [0, 1.35, 4.0], target: [0, 0.48, 0] },
      side: { position: [3.8, 1.35, 0.1], target: [0, 0.48, 0] },
      top: { position: [0, 4.35, 0.01], target: [0, 0.4, 0] },
      detail: { position: [1.5, 1.3, 1.65], target: [0, 0.72, -0.45] },
    },
  },
  {
    id: "arc-lamp",
    name: "Halo Floor Arc Lamp",
    subtitle: "Cantilevered studio luminaire",
    category: "Lighting",
    basePrice: 790,
    dimensions: "42 × 118 × 198 cm",
    bounds: [0.42, 1.18, 1.98],
    dimensionRanges: { w: [38, 54], d: [95, 145], h: [175, 225] },
    leadTime: "1 week",
    description:
      "Graceful sweeping arc stem anchored by a solid cylinder plinth, casting warm diffused light from a spun dome shade.",
    variants: [
      { id: "arc", name: "Sweeping Arc", priceDelta: 0 },
      { id: "tripod", name: "Tripod Atelier", priceDelta: 140 },
      { id: "column", name: "Linear Column", priceDelta: 190 },
    ],
    zones: [
      {
        id: "primary",
        label: "Spun Shade",
        allowedMaterials: ["matte-lacquer", "brushed-brass", "matte-black", "chrome"],
        defaultMaterial: "matte-lacquer",
        defaultSwatchId: "chalk",
      },
      {
        id: "frame",
        label: "Arc Stem",
        allowedMaterials: ["brushed-brass", "matte-black", "chrome", "natural-ash"],
        defaultMaterial: "brushed-brass",
        defaultSwatchId: "brushed-brass",
      },
      {
        id: "accent",
        label: "Weighted Plinth",
        allowedMaterials: ["travertine", "white-oak", "smoked-walnut", "matte-lacquer"],
        defaultMaterial: "travertine",
        defaultSwatchId: "travertine-cream",
      },
    ],
    camera: {
      hero: { position: [2.25, 1.55, 2.75], target: [0, 0.95, 0] },
      front: { position: [0, 1.35, 3.2], target: [0, 0.95, 0] },
      side: { position: [3.1, 1.35, 0], target: [0, 0.95, 0] },
      top: { position: [0, 3.7, 0.01], target: [0, 0.85, 0] },
      detail: { position: [1.2, 1.75, 1.3], target: [0.35, 1.45, 0] },
    },
  },
];

export const DESIGNER_LOOKS: DesignerLook[] = [
  {
    id: "nordic-oak",
    name: "Nordic Oak",
    subtitle: "Pale ash, warm sand bouclé & travertine",
    zones: {
      primary: { material: "boucle", swatchId: "warm-sand" },
      frame: { material: "natural-ash", swatchId: "natural-ash" },
      accent: { material: "linen", swatchId: "ivory" },
    },
  },
  {
    id: "mid-century-walnut",
    name: "Mid-Century Walnut",
    subtitle: "Cognac leather, smoked walnut & brushed brass",
    zones: {
      primary: { material: "leather", swatchId: "cognac" },
      frame: { material: "brushed-brass", swatchId: "brushed-brass" },
      accent: { material: "velvet", swatchId: "olive" },
    },
  },
  {
    id: "minimalist-monochrome",
    name: "Minimalist Monochrome",
    subtitle: "Charcoal linen, matte black steel & chalk",
    zones: {
      primary: { material: "linen", swatchId: "charcoal" },
      frame: { material: "matte-black", swatchId: "matte-black" },
      accent: { material: "boucle", swatchId: "ivory" },
    },
  },
  {
    id: "mediterranean-earth",
    name: "Mediterranean Earth",
    subtitle: "Terracotta velvet, travertine & bronze",
    zones: {
      primary: { material: "velvet", swatchId: "terracotta" },
      frame: { material: "brushed-brass", swatchId: "bronze" },
      accent: { material: "linen", swatchId: "warm-sand" },
    },
  },
];

export type CurrencyCode = "INR" | "USD";

const USD_TO_INR = 85;

export function formatPrice(usdAmount: number, currency: CurrencyCode): string {
  if (currency === "INR") {
    const inr = Math.round((usdAmount * USD_TO_INR) / 100) * 100;
    return `₹${inr.toLocaleString("en-IN")}`;
  }
  return `$${usdAmount.toLocaleString("en-US")}`;
}

export function resolveSwatch(materialId: MaterialId, swatchId: string): SwatchOption {
  const mat = MATERIALS[materialId];
  return mat.swatches.find((s) => s.id === swatchId) ?? mat.swatches[0];
}
