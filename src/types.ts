export const STAGES = [
  "To do",
  "Planning",
  "Fit testing",
  "Cutting",
  "Sewing",
  "Hemming",
  "Done",
] as const;

export type Stage = (typeof STAGES)[number];

export type FabricKind = "woven" | "knit";

export const FABRIC_MOTIFS = ["solid", "stripes", "dots", "checks", "plaid"] as const;

export type FabricMotif = (typeof FABRIC_MOTIFS)[number];

export type FabricDesign = {
  motif: FabricMotif;
  size: number;
  ground: string;
  ink: string;
  accent: string;
};

export type Project = {
  id: string;
  name: string;
  fabricId: string | null;
  patternId: string | null;
  yardsNeeded: number | null;
  stage: Stage;
  nextStep: string;
  stuckReason: string;
};

export type Pattern = {
  id: string;
  name: string;
  kind: FabricKind;
  yardage: number;
  widthIn: number;
  fitNotes: string;
};

export type Fabric = {
  id: string;
  name: string;
  kind: FabricKind;
  widthIn: number;
  pieces: number[];
  color: string;
  design: FabricDesign;
  svg: string;
};

export type CanvasItem = {
  id: string;
  kind: "fabric" | "pattern";
  refId: string;
  x: number;
  y: number;
};

export type Chest = {
  projects: Project[];
  patterns: Pattern[];
  fabrics: Fabric[];
  canvas: CanvasItem[];
};
