import {
  FABRIC_MOTIFS,
  type Fabric,
  type FabricDesign,
  type FabricMotif,
} from "../types";

export const DESIGN_SIZE_MIN = 6;
export const DESIGN_SIZE_MAX = 48;

export const DEFAULT_DESIGN: FabricDesign = {
  motif: "solid",
  size: 16,
  ground: "#476170",
  ink: "#F7F0DF",
  accent: "#C99A4E",
};

const HEX = /^#([0-9a-fA-F]{6})$/;

export function cloth(
  motif: FabricMotif,
  ground: string,
  ink: string,
  accent: string,
  size: number,
): FabricDesign {
  return normalizeDesign({ motif, ground, ink, accent, size });
}

export function defaultDesign(ground = DEFAULT_DESIGN.ground): FabricDesign {
  return normalizeDesign({ ...DEFAULT_DESIGN, ground });
}

export function normalizeDesign(input: Partial<FabricDesign> | undefined, ground?: string): FabricDesign {
  const motif = FABRIC_MOTIFS.includes(input?.motif as FabricMotif)
    ? (input?.motif as FabricMotif)
    : "solid";
  const size = clampSize(input?.size ?? DEFAULT_DESIGN.size);
  return {
    motif,
    size,
    ground: safeColor(input?.ground ?? ground ?? DEFAULT_DESIGN.ground, DEFAULT_DESIGN.ground),
    ink: safeColor(input?.ink ?? DEFAULT_DESIGN.ink, DEFAULT_DESIGN.ink),
    accent: safeColor(input?.accent ?? DEFAULT_DESIGN.accent, DEFAULT_DESIGN.accent),
  };
}

export function clampSize(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_DESIGN.size;
  return Math.min(DESIGN_SIZE_MAX, Math.max(DESIGN_SIZE_MIN, Math.round(value)));
}

export function safeColor(value: string, fallback: string): string {
  return HEX.test(value) ? value.toUpperCase() : fallback.toUpperCase();
}

export function fabricPatternId(id: string): string {
  return `cloth-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

export function fabricSvgMarkup(design: FabricDesign, patternId: string): string {
  const clothDesign = normalizeDesign(design);
  const size = clothDesign.size;
  const half = size / 2;
  const ground = clothDesign.ground;
  const ink = clothDesign.ink;
  const accent = clothDesign.accent;

  if (clothDesign.motif === "solid") {
    return `<rect width="100%" height="100%" fill="${ground}"/>`;
  }

  const tile = motifTile(clothDesign, size, half, ground, ink, accent);
  return `<defs><pattern id="${patternId}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${tile}</pattern></defs><rect width="100%" height="100%" fill="url(#${patternId})"/>`;
}

export function fabricSvgDocument(design: FabricDesign, patternId = "cloth"): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="96" viewBox="0 0 240 96">${fabricSvgMarkup(design, patternId)}</svg>`;
}

export function withArtwork(fabric: Omit<Fabric, "design" | "svg"> & Partial<Pick<Fabric, "design" | "svg">>): Fabric {
  const design = normalizeDesign(fabric.design, fabric.color);
  return {
    ...fabric,
    color: design.ground,
    design,
    svg: fabricSvgDocument(design, fabricPatternId(fabric.id)),
  };
}

function motifTile(
  design: FabricDesign,
  size: number,
  half: number,
  ground: string,
  ink: string,
  accent: string,
): string {
  if (design.motif === "stripes") {
    return `<rect width="${size}" height="${size}" fill="${ground}"/><rect width="${half}" height="${size}" fill="${ink}"/>`;
  }
  if (design.motif === "dots") {
    const radius = Math.max(1.5, size * 0.22);
    return `<rect width="${size}" height="${size}" fill="${ground}"/><circle cx="${half}" cy="${half}" r="${radius}" fill="${ink}"/>`;
  }
  if (design.motif === "checks") {
    return `<rect width="${size}" height="${size}" fill="${ground}"/><rect width="${size}" height="${half}" fill="${ink}" fill-opacity="0.55"/><rect width="${half}" height="${size}" fill="${ink}" fill-opacity="0.55"/>`;
  }
  const band = Math.max(2, size * 0.34);
  const stripe = Math.max(1.5, size * 0.12);
  return `<rect width="${size}" height="${size}" fill="${ground}"/><rect width="${band}" height="${size}" fill="${ink}" fill-opacity="0.72"/><rect x="${size * 0.18}" width="${stripe}" height="${size}" fill="${accent}" fill-opacity="0.86"/><rect width="${size}" height="${band}" fill="${ink}" fill-opacity="0.5"/><rect y="${size * 0.18}" width="${size}" height="${stripe}" fill="${accent}" fill-opacity="0.8"/>`;
}
