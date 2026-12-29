"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  DESIGNER_LOOKS,
  FURNITURE_CATALOG,
  MATERIALS,
  STUDIO_MOODS,
  WALL_SWATCHES,
  formatPrice,
  resolveSwatch,
  type CameraPose,
  type CurrencyCode,
  type DesignerLook,
  type FurnitureCategory,
  type FurniturePiece,
  type MaterialId,
  type StudioMoodId,
  type ZoneId,
} from "@/data/furniture";
import type { ZoneSelections } from "./three/useAnimatedMaterial";
import type { StageMode } from "./three/StudioStage";
import {
  CameraViewIcon,
  FormaLogo,
  FurnitureSilhouette,
  MoodIcon,
  PlayTourIcon,
  ResetIcon,
  RotateIcon,
  RulerIcon,
} from "./ui/FurnitureIcons";
import { QuoteDrawer, type CartItem } from "./ui/QuoteDrawer";

const ShowroomCanvas = dynamic(
  () => import("./three/ShowroomCanvas").then((mod) => mod.ShowroomCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#EFECE4]">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-stone-900/20 border-t-stone-900" />
        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-stone-600">
          Loading 3D Showroom…
        </span>
      </div>
    ),
  }
);

type CameraPresetKey = "hero" | "front" | "side" | "top" | "detail";

function buildDefaultSelections(piece: FurniturePiece): ZoneSelections {
  const result: ZoneSelections = {};
  for (const zone of piece.zones) {
    result[zone.id] = {
      material: zone.defaultMaterial,
      swatchId: zone.defaultSwatchId,
    };
  }
  return result;
}

function buildDefaultDims(piece: FurniturePiece): [number, number, number] {
  return [
    Math.round(piece.bounds[0] * 100),
    Math.round(piece.bounds[1] * 100),
    Math.round(piece.bounds[2] * 100),
  ];
}

export function ShowroomClient() {
  const [activeCategory, setActiveCategory] = useState<FurnitureCategory>("All");
  const [activePieceId, setActivePieceId] = useState<string>(FURNITURE_CATALOG[0].id);
  const [selectionsByPiece, setSelectionsByPiece] = useState<Record<string, ZoneSelections>>(() => {
    const initial: Record<string, ZoneSelections> = {};
    for (const piece of FURNITURE_CATALOG) {
      initial[piece.id] = buildDefaultSelections(piece);
    }
    return initial;
  });
  const [dimsByPiece, setDimsByPiece] = useState<Record<string, [number, number, number]>>(() => {
    const initial: Record<string, [number, number, number]> = {};
    for (const piece of FURNITURE_CATALOG) {
      initial[piece.id] = buildDefaultDims(piece);
    }
    return initial;
  });

  const filteredCatalog = useMemo(() => {
    if (activeCategory === "All") return FURNITURE_CATALOG;
    return FURNITURE_CATALOG.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const activeIndex = useMemo(() => {
    const idx = filteredCatalog.findIndex((p) => p.id === activePieceId);
    return idx >= 0 ? idx : 0;
  }, [filteredCatalog, activePieceId]);

  const activePiece = filteredCatalog[activeIndex] ?? FURNITURE_CATALOG[0];
  const prevPieces = filteredCatalog.slice(0, activeIndex);
  const nextPieces = filteredCatalog.slice(activeIndex + 1);

  const [activeZoneId, setActiveZoneId] = useState<ZoneId>(activePiece.zones[0].id);
  const [activeLookId, setActiveLookId] = useState<string | null>(null);
  const [cameraAngle, setCameraAngle] = useState<CameraPresetKey>("hero");
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [moodId, setMoodId] = useState<StudioMoodId>("daylight");
  const [showDimensions, setShowDimensions] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [slideDirection, setSlideDirection] = useState<"next" | "prev">("next");
  const [stageMode, setStageMode] = useState<StageMode>("room");
  const [wallId, setWallId] = useState<string>(WALL_SWATCHES[0].id);
  const [variantByPiece, setVariantByPiece] = useState<Record<string, number>>({});
  const [currency, setCurrency] = useState<CurrencyCode>("INR");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const hudRef = useRef<HTMLDivElement>(null);
  const stageHeaderRef = useRef<HTMLDivElement>(null);

  const activeMood = STUDIO_MOODS[moodId];
  const isEvening = moodId === "evening";
  const activeWall = WALL_SWATCHES.find((w) => w.id === wallId) ?? WALL_SWATCHES[0];

  // Staggered GSAP UI entrance on mount
  useEffect(() => {
    const container = hudRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".hud-reveal", {
        y: 14,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, container);

    return () => ctx.revert();
  }, []);

  // Keyboard shortcut: Shift + R toggles Director Auto-Tour, Escape stops it
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && (e.key === "R" || e.key === "r")) {
        e.preventDefault();
        setTourActive((prev) => !prev);
      } else if (e.key === "Escape" && tourActive) {
        setTourActive(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tourActive]);

  // Choreographed Director Auto-Tour sequence for 60fps reel recording
  useEffect(() => {
    if (!tourActive) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    const scheduleStep = (delayMs: number, fn: () => void) => {
      timers.push(setTimeout(fn, delayMs));
    };

    const findPiece = (id: string) => FURNITURE_CATALOG.find((p) => p.id === id);

    // Beat 0: Solis Lounge Chair in Daylight
    const chair = findPiece("lounge-chair");
    scheduleStep(0, () => {
      if (chair) {
        setActiveCategory("All");
        setActivePieceId(chair.id);
        setActiveZoneId(chair.zones[0].id);
        setMoodId("daylight");
        setShowDimensions(false);
        setCameraAngle("hero");
        setCameraTrigger((n) => n + 1);
        setAutoRotate(true);
      }
    });

    // Beat 1: Mid-Century Walnut + Detail camera
    scheduleStep(2600, () => {
      if (chair) {
        setActiveLookId("mid-century-walnut");
        setSelectionsByPiece((prev) => ({
          ...prev,
          [chair.id]: {
            primary: { material: "leather", swatchId: "cognac" },
            frame: { material: "brushed-brass", swatchId: "brushed-brass" },
            accent: { material: "velvet", swatchId: "olive" },
          },
        }));
      }
      setCameraAngle("detail");
      setCameraTrigger((n) => n + 1);
    });

    // Beat 2: Vesper Sofa + Golden Hour + Dimensions
    scheduleStep(5800, () => {
      const sofa = findPiece("modular-sofa");
      if (sofa) {
        setActivePieceId(sofa.id);
        setActiveZoneId(sofa.zones[0].id);
        setMoodId("golden");
        setCameraAngle("hero");
        setCameraTrigger((n) => n + 1);
        setShowDimensions(true);
      }
    });

    // Beat 3: Halo Arc Lamp + Evening Gallery
    scheduleStep(9600, () => {
      const lamp = findPiece("arc-lamp");
      if (lamp) {
        setShowDimensions(false);
        setActivePieceId(lamp.id);
        setActiveZoneId(lamp.zones[0].id);
        setMoodId("evening");
        setCameraAngle("hero");
        setCameraTrigger((n) => n + 1);
      }
    });

    // Beat 4: Aarhus Dining Table + Top View + Daylight
    scheduleStep(13400, () => {
      const table = findPiece("dining-table");
      if (table) {
        setActivePieceId(table.id);
        setActiveZoneId(table.zones[0].id);
        setMoodId("daylight");
        setCameraAngle("top");
        setCameraTrigger((n) => n + 1);
      }
    });

    scheduleStep(17200, () => {
      setTourActive(false);
    });

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [tourActive]);

  const currentSelections = useMemo(
    () => selectionsByPiece[activePiece.id] ?? buildDefaultSelections(activePiece),
    [selectionsByPiece, activePiece]
  );

  const currentDims = useMemo(
    () => dimsByPiece[activePiece.id] ?? buildDefaultDims(activePiece),
    [dimsByPiece, activePiece]
  );

  const customScale: [number, number, number] = useMemo(
    () => [
      currentDims[0] / (activePiece.bounds[0] * 100),
      currentDims[1] / (activePiece.bounds[1] * 100),
      currentDims[2] / (activePiece.bounds[2] * 100),
    ],
    [currentDims, activePiece]
  );

  const resolvedZone = useMemo(
    () => activePiece.zones.find((z) => z.id === activeZoneId) ?? activePiece.zones[0],
    [activePiece, activeZoneId]
  );

  const currentZoneSel = currentSelections[resolvedZone.id] ?? {
    material: resolvedZone.defaultMaterial,
    swatchId: resolvedZone.defaultSwatchId,
  };

  const activeVariantIndex = variantByPiece[activePiece.id] ?? 0;
  const activeVariant = activePiece.variants[activeVariantIndex] ?? activePiece.variants[0];

  // Live price calculation (base + variant + material deltas + custom size adjustment)
  const livePrice = useMemo(() => {
    let total = activePiece.basePrice + activeVariant.priceDelta;
    for (const zone of activePiece.zones) {
      const sel = currentSelections[zone.id];
      if (sel) {
        total += MATERIALS[sel.material].priceDelta;
      }
    }
    const avgScale = (customScale[0] + customScale[1] + customScale[2]) / 3;
    const sizeFactor = 1 + (avgScale - 1) * 0.45;
    return Math.round((total * sizeFactor) / 10) * 10;
  }, [activePiece, activeVariant, currentSelections, customScale]);

  const formattedDimensions = `${currentDims[0]} × ${currentDims[1]} × ${currentDims[2]} cm`;
  const activeCameraPose: CameraPose = activePiece.camera[cameraAngle];

  const handleSelectPiece = (piece: FurniturePiece, direction: "next" | "prev" = "next") => {
    if (piece.id === activePiece.id) return;

    setSlideDirection(direction);
    const headerEl = stageHeaderRef.current;
    if (headerEl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(
        headerEl,
        { x: direction === "next" ? 110 : -110, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6, ease: "power3.out", clearProps: "transform,opacity" }
      );
    }

    setActivePieceId(piece.id);
    setActiveZoneId(piece.zones[0].id);
    setActiveLookId(null);
    setCameraAngle("hero");
    setCameraTrigger((n) => n + 1);
  };

  const handleSelectMaterial = (materialId: MaterialId) => {
    const newMat = MATERIALS[materialId];
    const prevSwatchId = currentZoneSel.swatchId;
    const validSwatch =
      newMat.swatches.find((s) => s.id === prevSwatchId)?.id ?? newMat.swatches[0].id;

    setActiveLookId(null);
    setSelectionsByPiece((prev) => ({
      ...prev,
      [activePiece.id]: {
        ...prev[activePiece.id],
        [resolvedZone.id]: {
          material: materialId,
          swatchId: validSwatch,
        },
      },
    }));
  };

  const handleSelectSwatch = (swatchId: string) => {
    setActiveLookId(null);
    setSelectionsByPiece((prev) => ({
      ...prev,
      [activePiece.id]: {
        ...prev[activePiece.id],
        [resolvedZone.id]: {
          material: currentZoneSel.material,
          swatchId,
        },
      },
    }));
  };

  const handleApplyLook = (look: DesignerLook) => {
    setActiveLookId(look.id);
    setSelectionsByPiece((prev) => {
      const nextPieceSel: ZoneSelections = { ...prev[activePiece.id] };

      for (const zone of activePiece.zones) {
        const lookZone = look.zones[zone.id];
        if (!lookZone) continue;

        if (zone.allowedMaterials.includes(lookZone.material)) {
          nextPieceSel[zone.id] = {
            material: lookZone.material,
            swatchId: resolveSwatch(lookZone.material, lookZone.swatchId).id,
          };
        } else {
          const fallbackMat = zone.allowedMaterials[0];
          nextPieceSel[zone.id] = {
            material: fallbackMat,
            swatchId: MATERIALS[fallbackMat].swatches[0].id,
          };
        }
      }

      return {
        ...prev,
        [activePiece.id]: nextPieceSel,
      };
    });
  };

  const handleDimChange = (axis: 0 | 1 | 2, val: number) => {
    setDimsByPiece((prev) => {
      const current = prev[activePiece.id] ?? buildDefaultDims(activePiece);
      const next: [number, number, number] = [...current] as [number, number, number];
      next[axis] = val;
      // Keep round dining table circular on W/D
      if (activePiece.id === "dining-table" && (axis === 0 || axis === 1)) {
        next[0] = val;
        next[1] = val;
      }
      return { ...prev, [activePiece.id]: next };
    });
  };

  const handleCameraPreset = (preset: CameraPresetKey) => {
    setCameraAngle(preset);
    setCameraTrigger((n) => n + 1);
    if (preset !== "hero") {
      setAutoRotate(false);
    }
  };

  const handleResetView = () => {
    setCameraAngle("hero");
    setCameraTrigger((n) => n + 1);
    setAutoRotate(true);
  };

  const handleAddToQuote = () => {
    const item: CartItem = {
      uid: `${activePiece.id}-${activeVariant.id}-${Date.now()}`,
      pieceId: activePiece.id,
      pieceName: `${activePiece.name} (${activeVariant.name})`,
      dimensions: formattedDimensions,
      price: livePrice,
      selections: { ...currentSelections },
    };
    setCart((prev) => [...prev, item]);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const activeMaterialSpec = MATERIALS[currentZoneSel.material];

  return (
    <div
      ref={hudRef}
      className="min-h-screen overflow-x-hidden bg-[#EFECE4] text-stone-900 selection:bg-stone-900 selection:text-stone-50"
    >
      {/* FULL-VIEWPORT HERO SHOWROOM */}
      <section
        aria-label="3D Furniture Showroom"
        className="relative flex h-dvh w-full overflow-hidden"
      >
        {/* Full-bleed 3D Canvas */}
        <ShowroomCanvas
          piece={activePiece}
          selections={currentSelections}
          cameraPose={activeCameraPose}
          cameraTrigger={cameraTrigger}
          autoRotate={autoRotate}
          mood={activeMood}
          showDimensions={showDimensions}
          customScale={customScale}
          slideDirection={slideDirection}
          stageMode={stageMode}
          wallHex={activeWall.hex}
          variantIndex={activeVariantIndex}
        />

        {/* Full-Width Frosted Navbar on Mobile, Transparent Floating Pills on Laptop/Desktop */}
        <header className="hud-reveal pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 border-b border-stone-900/10 bg-[#FAF8F4]/90 px-4 py-2.5 backdrop-blur-md md:border-b-0 md:bg-transparent md:px-7 md:py-4 md:backdrop-blur-none">
          <div className="pointer-events-auto flex items-center gap-2.5 md:rounded-full md:border md:border-stone-900/10 md:bg-[#FAF8F4]/90 md:py-1.5 md:pl-2 md:pr-4 md:shadow-sm md:backdrop-blur-md">
            <FormaLogo className="h-6 w-6 shrink-0" />
            <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.2em] text-stone-900">
              Forma &amp; Co.
            </span>
          </div>

          {/* Room/Studio Toggle + Lighting Mood Icon Toggles + Quote Counter */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            <div
              role="group"
              aria-label="Stage environment"
              className="hidden items-center gap-0.5 rounded-full border border-stone-900/10 bg-white/80 p-0.5 sm:flex sm:p-1"
            >
              {(["room", "studio"] as const).map((mode) => {
                const active = stageMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setStageMode(mode)}
                    aria-pressed={active}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 ${
                      active
                        ? "bg-stone-900 text-stone-50"
                        : "text-stone-700 hover:bg-stone-200/70 hover:text-stone-950"
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Studio lighting mood"
              className="hidden items-center gap-0.5 rounded-full border border-stone-900/10 bg-white/80 p-0.5 sm:flex sm:p-1"
            >
              {(Object.keys(STUDIO_MOODS) as StudioMoodId[]).map((id) => {
                const m = STUDIO_MOODS[id];
                const active = moodId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMoodId(id)}
                    aria-label={`${m.label} lighting`}
                    aria-pressed={active}
                    title={m.label}
                    className={`flex items-center justify-center rounded-full p-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 sm:p-2 ${
                      active
                        ? "bg-stone-900 text-stone-50"
                        : "text-stone-700 hover:bg-stone-200/70 hover:text-stone-950"
                    }`}
                  >
                    <MoodIcon mood={id} className="h-3.5 w-3.5" />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-2 rounded-full border border-stone-900/10 bg-white/90 px-3 py-1.5 text-xs font-medium text-stone-900 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 sm:px-4"
            >
              <span>Quote</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-stone-900 px-1.5 text-[11px] font-semibold tabular-nums text-stone-50">
                {cart.length}
              </span>
            </button>
          </div>
        </header>

        {/* LEFT COMPRESSED SIDEBAR RAIL (Previously viewed pieces compressed left) */}
        {prevPieces.length > 0 && (
          <nav
            aria-label="Previous furniture pieces"
            className="pointer-events-auto relative z-20 hidden h-full shrink-0 items-stretch pt-20 pb-6 pl-3 md:flex"
          >
            {prevPieces.map((piece) => {
              const globalIdx = FURNITURE_CATALOG.findIndex((p) => p.id === piece.id) + 1;
              return (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => handleSelectPiece(piece, "prev")}
                  title={`Return to ${piece.name}`}
                  className={`group flex w-10 flex-col items-center justify-between rounded-2xl border py-4 backdrop-blur-md transition-all duration-300 hover:w-12 focus-visible:outline-2 focus-visible:outline-stone-900 mr-1.5 ${
                    isEvening
                      ? "border-stone-200/15 bg-stone-900/75 text-stone-200 hover:bg-stone-800/90"
                      : "border-stone-900/10 bg-[#FAF8F4]/80 text-stone-800 hover:bg-white"
                  }`}
                >
                  <span className="text-[10px] font-semibold tabular-nums opacity-60">
                    {String(globalIdx).padStart(2, "0")}
                  </span>
                  <span className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap text-[11px] font-medium tracking-wide">
                    {piece.name}
                  </span>
                  <FurnitureSilhouette pieceId={piece.id} className="h-4 w-4 opacity-75" />
                </button>
              );
            })}
          </nav>
        )}

        {/* MAIN ACTIVE STAGE OVERLAY */}
        <div className="pointer-events-none relative z-10 flex min-w-0 flex-1 flex-col justify-between px-3 pt-16 pb-3 sm:px-7 sm:pt-20 sm:pb-6">
          {/* Active Piece Title & Variants (Top-left on mobile & large desktop, compact bottom-right on tablet/small laptop) */}
          <div
            ref={stageHeaderRef}
            className={`hud-reveal pointer-events-auto max-w-xs rounded-2xl border border-stone-900/10 bg-[#FAF8F4]/85 p-3 shadow-sm backdrop-blur-md md:mt-auto md:mb-2 md:max-w-[235px] md:self-end md:p-2.5 xl:mt-0 xl:mb-0 xl:max-w-xs xl:self-start xl:p-4 ${
              customizerOpen ? "md:hidden xl:block" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-stone-900/15 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-stone-700">
                {String(FURNITURE_CATALOG.findIndex((p) => p.id === activePiece.id) + 1).padStart(
                  2,
                  "0"
                )}{" "}
                / 07
              </span>
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-stone-600 xl:text-[11px]">
                {activePiece.category} · {activePiece.leadTime}
              </p>
            </div>
            <h1 className="mt-1 text-lg font-medium tracking-tight text-stone-950 md:text-base xl:mt-1.5 xl:text-2xl">
              {activePiece.name}
            </h1>
            <p className="mt-1 hidden text-xs leading-relaxed text-stone-700 xl:block">
              {activePiece.description}
            </p>

            {/* 3 Architectural Silhouette Variants per Piece */}
            <div
              role="group"
              aria-label="Piece silhouette variants"
              className="mt-2 flex flex-wrap gap-1 xl:mt-2.5 xl:gap-1.5"
            >
              {activePiece.variants.map((variant, vIdx) => {
                const isSelected = activeVariantIndex === vIdx;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() =>
                      setVariantByPiece((prev) => ({ ...prev, [activePiece.id]: vIdx }))
                    }
                    aria-pressed={isSelected}
                    className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 xl:px-2.5 xl:py-1 xl:text-[11px] ${
                      isSelected
                        ? "border-stone-900 bg-stone-900 text-stone-50"
                        : "border-stone-900/12 bg-white/85 text-stone-800 hover:bg-white"
                    }`}
                  >
                    {variant.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER-BOTTOM MOBILE/TABLET SWITCHER + CURATED LOOKS + CAMERA DOCK */}
          <div className="hud-reveal pointer-events-auto mx-auto flex w-full max-w-full flex-col items-center gap-1.5 sm:w-auto sm:gap-2">
            {/* Mobile Lighting + Stage Quick Toggle (shown < sm since navbar stays minimal) */}
            <div className="flex w-full items-center justify-between gap-2 sm:hidden">
              <div
                role="group"
                aria-label="Stage environment"
                className="flex items-center gap-0.5 rounded-full border border-stone-900/10 bg-[#FAF8F4]/90 p-0.5 shadow-sm backdrop-blur-md"
              >
                {(["room", "studio"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setStageMode(mode)}
                    aria-pressed={stageMode === mode}
                    className={`rounded-full px-2.5 py-1 text-[10.5px] font-medium capitalize transition ${
                      stageMode === mode
                        ? "bg-stone-900 text-stone-50"
                        : "text-stone-700"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <div
                role="group"
                aria-label="Studio lighting mood"
                className="flex items-center gap-0.5 rounded-full border border-stone-900/10 bg-[#FAF8F4]/90 p-0.5 shadow-sm backdrop-blur-md"
              >
                {(Object.keys(STUDIO_MOODS) as StudioMoodId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMoodId(id)}
                    aria-label={`${STUDIO_MOODS[id].label} lighting`}
                    aria-pressed={moodId === id}
                    className={`rounded-full p-1.5 transition ${
                      moodId === id ? "bg-stone-900 text-stone-50" : "text-stone-700"
                    }`}
                  >
                    <MoodIcon mood={id} className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile & Tablet Left/Right Piece Navigator with Current Piece Name (< md) */}
            <nav
              aria-label="Mobile furniture navigation"
              className="flex w-full max-w-[calc(100vw-1.5rem)] items-center justify-between gap-2 rounded-full border border-stone-900/10 bg-[#FAF8F4]/92 px-2 py-1 shadow-sm backdrop-blur-md md:hidden"
            >
              <button
                type="button"
                onClick={() => {
                  const prevIdx =
                    (activeIndex - 1 + filteredCatalog.length) % filteredCatalog.length;
                  handleSelectPiece(filteredCatalog[prevIdx], "prev");
                }}
                aria-label="Previous furniture piece"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-stone-900/10 bg-white text-sm font-medium text-stone-900 transition active:scale-95"
              >
                ‹
              </button>

              <div className="flex min-w-0 items-center gap-2">
                <FurnitureSilhouette pieceId={activePiece.id} className="h-3.5 w-3.5 shrink-0 text-stone-700" />
                <span className="truncate text-xs font-medium text-stone-950">
                  {activePiece.name}
                </span>
                <span className="shrink-0 text-[10px] font-semibold tabular-nums text-stone-500">
                  {String(activeIndex + 1).padStart(2, "0")}/
                  {String(filteredCatalog.length).padStart(2, "0")}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextIdx = (activeIndex + 1) % filteredCatalog.length;
                  handleSelectPiece(filteredCatalog[nextIdx], "next");
                }}
                aria-label="Next furniture piece"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-stone-900/10 bg-white text-sm font-medium text-stone-900 transition active:scale-95"
              >
                ›
              </button>
            </nav>

            {/* Compact 1-Click Curated Looks + Room Wall Color Strip */}
            <div className="no-scrollbar flex w-full max-w-[calc(100vw-1.5rem)] flex-nowrap items-center justify-start gap-1.5 overflow-x-auto sm:w-auto sm:flex-wrap sm:justify-center sm:gap-2">
              <div
                role="group"
                aria-label="Curated designer looks"
                className="flex shrink-0 items-center gap-1 rounded-full border border-stone-900/10 bg-[#FAF8F4]/88 p-1 shadow-sm backdrop-blur-md"
              >
                {DESIGNER_LOOKS.map((look) => {
                  const isSelected = activeLookId === look.id;
                  const pHex = look.zones.primary
                    ? resolveSwatch(look.zones.primary.material, look.zones.primary.swatchId).hex
                    : "#E4DDD3";
                  const fHex = look.zones.frame
                    ? resolveSwatch(look.zones.frame.material, look.zones.frame.swatchId).hex
                    : "#222224";
                  const aHex = look.zones.accent
                    ? resolveSwatch(look.zones.accent.material, look.zones.accent.swatchId).hex
                    : "#B86B4B";
                  const shortName = look.name.split(" ")[0];

                  return (
                    <button
                      key={look.id}
                      type="button"
                      onClick={() => handleApplyLook(look)}
                      aria-pressed={isSelected}
                      title={`${look.name} — ${look.subtitle}`}
                      className={`flex items-center gap-1.5 rounded-full px-2 py-1 text-[10.5px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 sm:px-2.5 sm:text-[11px] ${
                        isSelected
                          ? "bg-stone-900 text-stone-50"
                          : "text-stone-700 hover:bg-stone-200/70 hover:text-stone-950"
                      }`}
                    >
                      <span className="flex items-center -space-x-1">
                        {[pHex, fHex, aHex].map((hex, i) => (
                          <span
                            key={i}
                            className="h-2.5 w-2.5 rounded-full border border-white/80"
                            style={{ backgroundColor: hex, forcedColorAdjust: "none" }}
                          />
                        ))}
                      </span>
                      <span className="hidden sm:inline">{shortName}</span>
                    </button>
                  );
                })}
              </div>

              {stageMode === "room" && (
                <div
                  role="group"
                  aria-label="Room wall color"
                  className="flex shrink-0 items-center gap-1.5 rounded-full border border-stone-900/10 bg-[#FAF8F4]/88 px-2.5 py-1.5 shadow-sm backdrop-blur-md"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-500">
                    Wall
                  </span>
                  {WALL_SWATCHES.map((w) => {
                    const active = wallId === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setWallId(w.id)}
                        aria-label={`Wall color: ${w.name}`}
                        aria-pressed={active}
                        title={w.name}
                        className={`h-4 w-4 rounded-full border transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 ${
                          active
                            ? "scale-115 border-stone-900 ring-1 ring-stone-900 ring-offset-1 ring-offset-[#FAF8F4]"
                            : "border-stone-900/20 hover:scale-110"
                        }`}
                        style={{ backgroundColor: w.hex, forcedColorAdjust: "none" }}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Camera Views + Stage Controls + Standalone Customize CTA */}
            <div className="flex w-full max-w-[calc(100vw-1.5rem)] items-center justify-between gap-2 sm:w-auto sm:justify-center">
              <div className="no-scrollbar flex min-w-0 flex-1 flex-nowrap items-center justify-start gap-0.5 overflow-x-auto rounded-full border border-stone-900/12 bg-[#FAF8F4]/92 p-1 shadow-lg backdrop-blur-xl sm:flex-initial sm:gap-1 sm:justify-center sm:p-1.5">
                {(
                  [
                    { id: "hero", label: "3D", showLabel: true },
                    { id: "front", label: "Front", showLabel: true },
                    { id: "side", label: "Side", showLabel: true },
                    { id: "top", label: "Top", showLabel: true },
                    { id: "detail", label: "Detail", showLabel: false },
                  ] as const
                ).map((view) => {
                  const active = cameraAngle === view.id;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      onClick={() => handleCameraPreset(view.id)}
                      aria-pressed={active}
                      title={`${view.id.charAt(0).toUpperCase() + view.id.slice(1)} View`}
                      className={`flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1.5 text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 sm:px-2.5 ${
                        active
                          ? "bg-stone-900 text-stone-50"
                          : "text-stone-700 hover:bg-stone-200/70 hover:text-stone-950"
                      }`}
                    >
                      <CameraViewIcon view={view.id} className="h-3.5 w-3.5" />
                      {view.showLabel && <span className="hidden sm:inline">{view.label}</span>}
                    </button>
                  );
                })}

                <span className="mx-0.5 h-4 w-px shrink-0 bg-stone-900/15" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() => setShowDimensions((v) => !v)}
                  aria-pressed={showDimensions}
                  title="Toggle 3D Dimensions"
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1.5 text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 sm:px-2.5 ${
                    showDimensions
                      ? "bg-stone-900 text-stone-50"
                      : "text-stone-700 hover:bg-stone-200/70 hover:text-stone-950"
                  }`}
                >
                  <RulerIcon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Measure</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  aria-pressed={autoRotate}
                  title={autoRotate ? "Pause Auto-Rotate" : "Enable Auto-Rotate"}
                  className={`flex shrink-0 items-center justify-center rounded-full p-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 sm:p-2 ${
                    autoRotate
                      ? "bg-stone-900/12 text-stone-950"
                      : "text-stone-600 hover:bg-stone-200/70"
                  }`}
                >
                  <RotateIcon className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleResetView}
                  title="Reset Camera View"
                  className="flex shrink-0 items-center justify-center rounded-full p-1.5 text-stone-700 transition hover:bg-stone-200/70 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 sm:p-2"
                >
                  <ResetIcon className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setTourActive((v) => !v)}
                  aria-pressed={tourActive}
                  title="Play Choreographed Reel Tour (Shift+R)"
                  className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 sm:px-3 ${
                    tourActive
                      ? "bg-amber-900 text-amber-50"
                      : "bg-stone-900/8 text-stone-900 hover:bg-stone-900/15"
                  }`}
                >
                  <PlayTourIcon playing={tourActive} className="h-3 w-3" />
                  <span>{tourActive ? "Stop" : "Tour"}</span>
                </button>
              </div>

              {/* Standalone Always-Visible Customize CTA */}
              <button
                type="button"
                onClick={() => setCustomizerOpen((v) => !v)}
                aria-pressed={customizerOpen}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-stone-900 px-3.5 py-2.5 text-[11px] font-semibold text-stone-50 shadow-lg transition hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 sm:gap-2 sm:px-4"
              >
                <span>{customizerOpen ? "Done" : "Customize"}</span>
                <span className="tabular-nums opacity-85">{formatPrice(livePrice, currency)}</span>
              </button>
            </div>
          </div>
        </div>

        {/* COLLAPSIBLE CUSTOMIZER (Compact 42dvh Bottom Sheet on Mobile so Model Stays Visible) */}
        {customizerOpen && (
          <aside
            aria-label="Material, look, and dimension customizer"
            className="pointer-events-auto fixed inset-x-3 bottom-3 z-40 max-h-[42dvh] overflow-y-auto rounded-2xl border border-stone-900/10 bg-[#FAF8F4]/96 p-3.5 shadow-2xl backdrop-blur-xl sm:relative sm:inset-auto sm:z-20 sm:my-auto sm:mr-3 sm:max-h-[calc(100dvh-7rem)] sm:w-[320px] sm:shrink-0 sm:p-4"
          >
            {/* Header with Close button */}
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-700">
                Customize Piece
              </span>
              <button
                type="button"
                onClick={() => setCustomizerOpen(false)}
                aria-label="Close customizer"
                className="rounded-full border border-stone-900/12 px-2.5 py-0.5 text-[11px] font-medium text-stone-700 transition hover:bg-stone-200/70"
              >
                Close ✕
              </button>
            </div>

            {/* Single-Line Zone Tabs */}
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-600">
                Zone
              </span>
              <div
                className={`mt-1.5 grid gap-1 rounded-xl bg-stone-900/5 p-1 ${
                  activePiece.zones.length === 3 ? "grid-cols-3" : "grid-cols-2"
                }`}
              >
                {activePiece.zones.map((zone) => {
                  const isSelected = zone.id === resolvedZone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setActiveZoneId(zone.id)}
                      aria-pressed={isSelected}
                      title={zone.label}
                      className={`truncate rounded-lg px-1.5 py-1.5 text-[10.5px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 ${
                        isSelected
                          ? "bg-white text-stone-950 shadow-xs"
                          : "text-stone-600 hover:text-stone-900"
                      }`}
                    >
                      {zone.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Material Type */}
            <div className="mt-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-600">
                  Material
                </span>
                <span className="text-[11px] text-stone-600">
                  {activeMaterialSpec.priceDelta > 0
                    ? `+${formatPrice(activeMaterialSpec.priceDelta, currency)}`
                    : "Included"}
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {resolvedZone.allowedMaterials.map((matId) => {
                  const mat = MATERIALS[matId];
                  const isSelected = currentZoneSel.material === matId;
                  return (
                    <button
                      key={matId}
                      type="button"
                      onClick={() => handleSelectMaterial(matId)}
                      aria-pressed={isSelected}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 ${
                        isSelected
                          ? "border-stone-900 bg-stone-900 text-stone-50"
                          : "border-stone-900/12 bg-white/75 text-stone-800 hover:bg-white"
                      }`}
                    >
                      <span className="truncate">{mat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Curated Color Swatches */}
            <div className="mt-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-600">
                  Palette
                </span>
                <span className="text-[11px] font-medium text-stone-800">
                  {resolveSwatch(currentZoneSel.material, currentZoneSel.swatchId).name}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeMaterialSpec.swatches.map((swatch) => {
                  const isSelected = currentZoneSel.swatchId === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => handleSelectSwatch(swatch.id)}
                      aria-label={`${swatch.name} swatch`}
                      aria-pressed={isSelected}
                      title={swatch.name}
                      className={`relative h-6 w-6 rounded-full border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 ${
                        isSelected
                          ? "scale-110 border-stone-900 ring-2 ring-stone-900 ring-offset-2 ring-offset-[#FAF8F4]"
                          : "border-stone-900/20 hover:scale-105"
                      }`}
                      style={{
                        backgroundColor: swatch.hex,
                        forcedColorAdjust: "none",
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <hr className="my-3 border-stone-900/10" />

            {/* Custom Dimensions Sliders */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-600">
                  Custom Dimensions
                </span>
                <button
                  type="button"
                  onClick={() => setShowDimensions((v) => !v)}
                  className="text-[10px] font-medium text-stone-700 underline underline-offset-2 hover:text-stone-950"
                >
                  {showDimensions ? "Hide 3D" : "Show 3D"}
                </button>
              </div>
              <div className="mt-2 space-y-1.5">
                {(
                  [
                    { idx: 0 as const, label: "W", range: activePiece.dimensionRanges.w },
                    { idx: 1 as const, label: "D", range: activePiece.dimensionRanges.d },
                    { idx: 2 as const, label: "H", range: activePiece.dimensionRanges.h },
                  ] as const
                ).map((dim) => (
                  <div key={dim.label} className="flex items-center gap-2.5">
                    <label
                      htmlFor={`dim-${dim.label}`}
                      className="w-4 text-[11px] font-semibold text-stone-700"
                    >
                      {dim.label}
                    </label>
                    <input
                      id={`dim-${dim.label}`}
                      type="range"
                      min={dim.range[0]}
                      max={dim.range[1]}
                      value={currentDims[dim.idx]}
                      onChange={(e) => handleDimChange(dim.idx, Number(e.target.value))}
                      className="h-1.5 flex-1 cursor-pointer accent-stone-900"
                    />
                    <span className="w-12 text-right text-[11px] font-medium tabular-nums text-stone-800">
                      {currentDims[dim.idx]} cm
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Price, Currency Switcher & Add to Quote */}
            <div className="mt-3.5 border-t border-stone-900/10 pt-3">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] text-stone-500">Configured Size</p>
                  <p className="text-xs font-medium tabular-nums text-stone-800">
                    {formattedDimensions}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <p className="text-[10px] text-stone-500">Price</p>
                    <button
                      type="button"
                      onClick={() => setCurrency((c) => (c === "INR" ? "USD" : "INR"))}
                      title="Switch currency (₹ / $)"
                      className="rounded-full border border-stone-900/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-stone-700 hover:bg-stone-200/70"
                    >
                      {currency === "INR" ? "₹ INR" : "$ USD"}
                    </button>
                  </div>
                  <p className="text-xl font-semibold tabular-nums tracking-tight text-stone-950">
                    {formatPrice(livePrice, currency)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToQuote}
                className="mt-3 w-full rounded-full bg-stone-900 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-stone-50 transition hover:bg-stone-800 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
              >
                {justAdded ? "Added to Quote ✓" : "Add to Quote"}
              </button>
            </div>
          </aside>
        )}

        {/* RIGHT NEXT-PRODUCT VERTICAL SPINES (Click to slide in & compress current left) */}
        {nextPieces.length > 0 && (
          <nav
            aria-label="Next furniture pieces"
            className="pointer-events-auto relative z-20 hidden h-full shrink-0 items-stretch pt-20 pb-6 pr-3 md:flex"
          >
            {nextPieces.map((piece) => {
              const globalIdx = FURNITURE_CATALOG.findIndex((p) => p.id === piece.id) + 1;
              return (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => handleSelectPiece(piece, "next")}
                  title={`Open ${piece.name}`}
                  className={`group ml-1.5 flex w-10 flex-col items-center justify-between rounded-2xl border py-4 backdrop-blur-md transition-all duration-300 hover:w-12 focus-visible:outline-2 focus-visible:outline-stone-900 ${
                    isEvening
                      ? "border-stone-200/15 bg-stone-900/75 text-stone-200 hover:bg-stone-800/90"
                      : "border-stone-900/10 bg-[#FAF8F4]/80 text-stone-800 hover:bg-white"
                  }`}
                >
                  <span className="text-[10px] font-semibold tabular-nums opacity-60">
                    {String(globalIdx).padStart(2, "0")}
                  </span>
                  <span className="[writing-mode:vertical-rl] whitespace-nowrap text-[11px] font-medium tracking-wide">
                    {piece.name}
                  </span>
                  <FurnitureSilhouette pieceId={piece.id} className="h-4 w-4 opacity-75" />
                </button>
              );
            })}
          </nav>
        )}
      </section>

      {/* Concept Project Capabilities Strip Below Hero */}
      <section
        aria-label="Concept project overview"
        className="border-t border-stone-900/10 bg-[#FAF8F4] px-6 py-8 sm:px-10"
      >
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-stone-500">
            Concept Project · Interactive 3D Showroom Demo
          </p>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                3D Catalog
              </p>
              <p className="mt-1 text-sm font-medium text-stone-900">
                7 Pieces · 21 Silhouettes
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                Real-Time PBR
              </p>
              <p className="mt-1 text-sm font-medium text-stone-900">
                Multi-Zone Fabrics, Wood &amp; Metal
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                Custom Sizing
              </p>
              <p className="mt-1 text-sm font-medium text-stone-900">
                Live W × D × H &amp; 3D Callouts
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                Direct Inquiry
              </p>
              <p className="mt-1 text-sm font-medium text-stone-900">
                WhatsApp &amp; Email Quote Export
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quote / Cart Modal */}
      <QuoteDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        items={cart}
        currency={currency}
        onRemove={(uid) => setCart((prev) => prev.filter((i) => i.uid !== uid))}
        onClear={() => setCart([])}
      />
    </div>
  );
}
